// Motor del juego: normalización de palabras, crucigrama y generación de niveles.
// Lo usan el navegador (modo infinito) y Node (herramientas/generar-niveles.js).
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Motor = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Mayúsculas, sin tildes ni signos, conservando la Ñ
  const norm = s => String(s).toUpperCase()
    .replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0001/g, 'Ñ').replace(/[^A-ZÑ]/g, '');

  const contar = w => { const m = {}; for (const ch of w) m[ch] = (m[ch] || 0) + 1; return m; };
  const cabe = (w, pool) => {
    const m = contar(w);
    for (const k in m) if ((pool[k] || 0) < m[k]) return false;
    return true;
  };

  function aleatorio(seed) {
    let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // ---------- Crucigrama ----------
  function intento(lista, rnd) {
    const g = new Map(), puestas = [];
    const at = (r, c) => g.get(r + ',' + c);
    let minR = 0, maxR = 0, minC = 0, maxC = 0, cruces = 0;
    const valida = (w, r, c, d) => {
      const dr = d, dc = 1 - d;
      if (at(r - dr, c - dc) || at(r + dr * w.length, c + dc * w.length)) return -1;
      let x = 0;
      for (let i = 0; i < w.length; i++) {
        const rr = r + dr * i, cc = c + dc * i, v = at(rr, cc);
        if (v) { if (v !== w[i]) return -1; x++; }
        else if (at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) return -1;
      }
      return x === w.length ? -1 : x;
    };
    const poner = (w, r, c, d) => {
      for (let i = 0; i < w.length; i++) {
        const rr = r + d * i, cc = c + (1 - d) * i;
        g.set(rr + ',' + cc, w[i]);
        minR = Math.min(minR, rr); maxR = Math.max(maxR, rr);
        minC = Math.min(minC, cc); maxC = Math.max(maxC, cc);
      }
      puestas.push({ w, r, c, d });
    };
    for (const w of lista) {
      if (!puestas.length) { poner(w, 0, 0, rnd() < 0.5 ? 0 : 1); continue; }
      let mejor = null;
      for (const [key, v] of g) {
        const [pr, pc] = key.split(',').map(Number);
        for (let i = 0; i < w.length; i++) {
          if (w[i] !== v) continue;
          for (const d of [0, 1]) {
            const r = pr - d * i, c = pc - (1 - d) * i, x = valida(w, r, c, d);
            if (x < 1) continue;
            const filas = Math.max(maxR, r + d * (w.length - 1)) - Math.min(minR, r) + 1;
            const cols = Math.max(maxC, c + (1 - d) * (w.length - 1)) - Math.min(minC, c) + 1;
            // Preferimos formas más altas que anchas (pantalla de móvil vertical)
            const p = x * 10 - filas * cols * 0.3 - Math.max(0, cols - filas - 2) * 2 + rnd();
            if (!mejor || p > mejor.p) mejor = { r, c, d, p, x };
          }
        }
      }
      if (mejor) { poner(w, mejor.r, mejor.c, mejor.d); cruces += mejor.x; }
    }
    return { puestas, cruces, filas: maxR - minR + 1, cols: maxC - minC + 1, minR, minC };
  }

  // Devuelve { filas, cols, palabras: [[palabra, fila, col, dir]] }  dir 0 = horizontal, 1 = vertical
  function crucigrama(palabras, seed, maxCols = 10, maxFilas = 10, intentos = 120) {
    if (!palabras.length) return { filas: 0, cols: 0, palabras: [] };
    const rnd = aleatorio(seed);
    let best = null;
    for (let t = 0; t < intentos; t++) {
      const lista = palabras
        .map((w, i) => ({ w, k: (i === 0 ? 100 : w.length) + (t ? rnd() * 2.5 : 0) }))
        .sort((a, b) => b.k - a.k).map(o => o.w);
      const res = intento(lista, rnd);
      const s = res.puestas.length * 1000 + res.cruces * 15 - res.filas * res.cols
        - Math.max(0, res.cols - maxCols) * 400 - Math.max(0, res.filas - maxFilas) * 400;
      if (!best || s > best.s) best = { ...res, s };
    }
    return {
      filas: best.filas, cols: best.cols,
      palabras: best.puestas.map(p => [p.w, p.r - best.minR, p.c - best.minC, p.d])
    };
  }

  // ---------- Generación de niveles ----------
  // dic: array de palabras normalizadas ordenadas de más a menos comunes
  function generarNivel(op) {
    const semilla = norm(op.semilla);
    const letras = norm(op.letras || op.semilla);
    const pool = contar(letras);
    const rnd = aleatorio(op.numero || 1);
    const tema = new Set((op.tema || []).map(norm));
    const objetivo = op.objetivo || 6;
    const limiteComun = op.limiteComun || 9000;
    const maxCols = op.maxCols || 9, maxFilas = op.maxFilas || 9;

    // Todas las palabras que se pueden formar con las letras
    const posibles = [];
    op.dic.forEach((w, rank) => {
      if (w.length >= 3 && w.length <= letras.length && w !== semilla && cabe(w, pool)) posibles.push({ w, rank });
    });
    const delTema = [...tema].filter(w => w !== semilla && w.length >= 3 && w.length <= letras.length && cabe(w, pool));

    // Candidatas para la cuadrícula: primero las del tema, luego las comunes (con algo de azar)
    const comunes = posibles.filter(p => p.rank < limiteComun && !tema.has(p.w))
      .map(p => ({ w: p.w, k: p.rank * (0.6 + rnd() * 0.8) - p.w.length * 300 }))
      .sort((a, b) => a.k - b.k).map(p => p.w);
    let elegidas = [semilla, ...delTema.slice(0, 5), ...comunes].slice(0, objetivo);

    let lay = null;
    for (let vuelta = 0; vuelta < 8; vuelta++) {
      lay = crucigrama(elegidas, op.numero || 1, maxCols, maxFilas, op.intentos || 120);
      const cabeEnPantalla = lay.cols <= maxCols && lay.filas <= maxFilas;
      if (cabeEnPantalla && lay.palabras.length >= Math.min(elegidas.length, objetivo)) break;
      if (!cabeEnPantalla) { elegidas = elegidas.slice(0, -1); continue; }
      // Alguna no entró: probamos con la siguiente candidata
      const puestas = new Set(lay.palabras.map(p => p[0]));
      const siguiente = comunes.find(w => !elegidas.includes(w));
      elegidas = elegidas.filter(w => puestas.has(w));
      if (siguiente) elegidas.push(siguiente); else break;
    }
    if (lay.cols > maxCols || lay.filas > maxFilas) return null;

    const enGrid = new Set(lay.palabras.map(p => p[0]));
    const extras = [...new Set([...delTema, ...posibles.map(p => p.w)])].filter(w => !enGrid.has(w));
    return {
      letras,
      filas: lay.filas, cols: lay.cols,
      grid: lay.palabras.map(p => (tema.has(p[0]) || p[0] === semilla) ? [...p, 1] : p),
      extras
    };
  }

  return { norm, contar, cabe, aleatorio, crucigrama, generarNivel };
});
