(() => {
'use strict';

const T = window.TEMA, M = window.Motor;
const DIC = window.DICCIONARIO || [], NIV = window.NIVELES || [];
const DICSET = new Set(DIC);
const CATS = { boca: 'Boca Juniors', barca: 'FC Barcelona', futbol: 'Fútbol', idolos: 'Ídolos' };
const GLOS = new Map(Object.entries(window.GLOSARIO || {})
  .map(([t, [c, d, k]]) => [M.norm(t), { t, c, d, k }]));
const E = Object.assign({
  inicial: 300, pista: 100, martillo: 200, porNivel: 25, porExtra: 5, extrasParaPremio: 10, porPremioExtras: 100,
  porCapitulo: 300, regaloMinutos: 15, porRegalo: 75, diario: [100, 150, 200, 250, 300, 400, 600], porInfinito: 15
}, T.economia);
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const GEMA = '<i class="gema"></i>';

// ---------- Capítulos ----------
const CAPS = [];
T.sagas.forEach((saga, si) => saga.capitulos.forEach(c => CAPS.push({ ...c, si, saga, niveles: [] })));
NIV.forEach((n, i) => { if (CAPS[n.k]) CAPS[n.k].niveles.push(i); });
// ---------- Figuritas: una camiseta por nivel (camisetas.js) ----------
const CAM = window.CAMISETAS || [];
const figuSVG = i => CAM[i] ? Figurita.camiseta(CAM[i], i + 1) : '';
const CLUB_NOMBRE = { boca: 'Boca Juniors', barca: 'FC Barcelona', ambos: 'Boca Juniors y FC Barcelona' };
// Línea «faltan N niveles» para la próxima dorada (vacía si ya no quedan)
function faltaDoradaHTML() {
  const p = Figurita.proximaDorada(S.avance, CAM);
  if (p === null) return '';
  const n = p - S.avance;
  return `<small class="ayuda">${n === 1 ? 'Falta 1 nivel' : `Faltan ${n} niveles`} para la próxima figurita dorada</small>`;
}
const TEMA_PALABRAS = [...new Set([
  ...String(T.palabrasTema || '').split(/\s+/),
  ...CAPS.flatMap(c => String(c.semillas || '').split(/\s+/))
].map(M.norm).filter(Boolean))];

// ---------- Guardado ----------
const KEY = 'gambeta-palabras-v1';
// Reinicio general: al abrir el juego, borra UNA sola vez el progreso de todos los jugadores
// de ese celular (los nombres de los jugadores se mantienen). Para volver a reiniciar a todos,
// cambia esta fecha.
const REINICIO = '2026-12-23';
try {
  if (localStorage.getItem('gambeta-reinicio') !== REINICIO) {
    Object.keys(localStorage).filter(k => k === KEY || k.startsWith(KEY + ':')).forEach(k => localStorage.removeItem(k));
    localStorage.setItem('gambeta-reinicio', REINICIO);
  }
} catch (e) {}
// Jugadores: el primero usa la clave original (así nadie pierde su progreso); los demás, KEY:id
const PKEY = 'gambeta-perfiles';
const PERF = (() => {
  let p = null;
  try { p = JSON.parse(localStorage.getItem(PKEY)); } catch (e) {}
  if (!p || !Array.isArray(p.lista) || !p.lista.length) p = { activo: 'p0', lista: [{ id: 'p0', nombre: T.para || 'Jugador 1' }] };
  if (!p.lista.some(j => j.id === p.activo)) p.activo = p.lista[0].id;
  return p;
})();
const guardarPerfiles = () => { try { localStorage.setItem(PKEY, JSON.stringify(PERF)); } catch (e) {} };
const claveDe = id => id === 'p0' ? KEY : KEY + ':' + id;
const CLAVE = claveDe(PERF.activo);
const JUGADOR = PERF.lista.find(j => j.id === PERF.activo);
const S = (() => {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) {}
  if (!s || typeof s !== 'object') s = {};
  const def = {
    gemas: E.inicial, avance: 0, parcial: null, sonido: true, regalo: 0,
    diario: { ultimo: '', racha: 0 }, bolsa: 0, extrasTotal: 0,
    infinito: { n: 0, parcial: null }, bienvenida: false, capsHechos: [], figus: [], musica: true
  };
  for (const k in def) if (s[k] === undefined || s[k] === null && k !== 'parcial') s[k] = def[k];
  return s;
})();
// Figuritas de los niveles ya jugados (por si el progreso es anterior al álbum)
for (let i = 0; i < Math.min(S.avance, NIV.length); i++) if (!S.figus.includes(i)) S.figus.push(i);
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) {} };

// ---------- Música de fondo ----------
// Suena desde el primer toque (los celulares no dejan sonar audio antes). «Sonido» apaga todo.
function musicaSegunAjustes() {
  if (!window.Musica) return;
  if (S.musica && S.sonido) Musica.encender(); else Musica.apagar();
}
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, musicaSegunAjustes, { once: true, capture: true }));

// ---------- Utilidades de interfaz ----------
function mostrar(id) { $$('.pantalla').forEach(p => p.classList.toggle('activa', p.id === id)); }
$$('[data-ir]').forEach(b => b.addEventListener('click', () => { sonar('clic'); irA(b.dataset.ir); }));
function irA(id) {
  if (id === 'portada') pintarPortada();
  else if (id === 'mapa') pintarMapa();
  else if (id === 'album') pintarAlbum();
  else if (id === 'figuritas') pintarFiguritas();
  else if (id === 'diccionario') pintarDiccionario('portada');
  else mostrar(id);
}

function pintarGemas(sube) {
  $$('.txt-gemas').forEach(e => { e.textContent = S.gemas; });
  if (sube) $$('.txt-gemas').forEach(e => { const p = e.parentElement; p.classList.remove('sube'); void p.offsetWidth; p.classList.add('sube'); });
  $('#txtCopas').textContent = S.capsHechos.length;
}
function ganar(n) { S.gemas += n; guardar(); pintarGemas(true); }

let avisoT = null;
function aviso(t, abajo) {
  const a = $('#aviso');
  a.textContent = t; a.classList.toggle('abajo', !!abajo); a.classList.add('on');
  clearTimeout(avisoT);
  avisoT = setTimeout(() => a.classList.remove('on'), 1700);
}

const colaModal = [];
function modal(op) { colaModal.push(op); if (colaModal.length === 1) abrirModal(); }
function abrirModal() {
  const op = colaModal[0];
  $('#aviso').classList.remove('on');
  $('#modalTitulo').textContent = op.titulo || '';
  const cuerpo = $('#modalCuerpo');
  if (op.html !== undefined) cuerpo.innerHTML = op.html; else cuerpo.textContent = op.texto || '';
  const bs = $('#modalBotones');
  bs.innerHTML = '';
  (op.botones || [{ txt: 'Aceptar' }]).forEach(b => {
    const el = document.createElement('button');
    el.className = 'btn ' + (b.clase || '');
    el.textContent = b.txt;
    el.onclick = () => {
      sonar('clic');
      colaModal.shift();
      $('#modal').hidden = true;
      if (b.fn) b.fn();
      if (colaModal.length) abrirModal();
    };
    bs.appendChild(el);
  });
  if (op.alAbrir) op.alAbrir(cuerpo);
  $('#modal').hidden = false;
}
const premioHTML = n => `<div class="premio">+${n} ${GEMA}</div>`;

// ---------- Portada ----------
function pintarPortada() {
  $('#tituloJuego').textContent = T.titulo;
  document.title = T.titulo;
  $('#paraQuien').textContent = `Para ti, ${T.para}`;
  const foto = (T.dedicatoria || {}).foto, fp = $('#fotoPortada');
  if (foto) { fp.querySelector('img').src = foto; fp.hidden = false; fp.querySelector('img').onerror = () => { fp.hidden = true; }; } else fp.hidden = true;
  $('#txtFigus').textContent = `${S.figus.length}/${NIV.length}`;
  $('#txtJugador').textContent = JUGADOR.nombre;
  const terminado = S.avance >= NIV.length;
  $('#btnJugar').textContent = terminado ? 'JUGAR' : `JUGAR · NIVEL ${S.avance + 1}`;
  const n = NIV[Math.min(S.avance, NIV.length - 1)];
  if (n) Escena.pintar(T.sagas[n.s].escena, T.sagas[n.s].fondo);
  pintarGemas();
  mostrar('portada');
}
$('#btnJugar').onclick = () => {
  sonar('clic');
  if (S.avance < NIV.length) abrirNivel(S.avance); else abrirFinal(false);
};
$('#btnMapa').onclick = () => { sonar('clic'); pintarMapa(); };
$('#btnAlbum').onclick = () => { sonar('clic'); pintarAlbum(); };
$('#btnFiguritas').onclick = () => { sonar('clic'); pintarFiguritas(); };
$('#btnDiccionario').onclick = () => { sonar('clic'); pintarDiccionario('portada'); };
$('#btnInfinito').onclick = () => { sonar('clic'); abrirInfinito(); };
$('#btnFinalInfinito').onclick = () => { sonar('clic'); abrirInfinito(); };
$('#btnMenu').onclick = () => { sonar('clic'); pintarMapa(); };
$('#btnAjustes').onclick = ajustes;
$('#btnJugador').onclick = jugadores;

// ---------- Jugadores y copia de seguridad ----------
function jugadores() {
  sonar('clic');
  const filas = PERF.lista.map(j => `<button class="jugador-fila${j.id === PERF.activo ? ' activo' : ''}" data-id="${esc(j.id)}">
    <span class="avatar">${esc(j.nombre.charAt(0).toUpperCase())}</span><b>${esc(j.nombre)}</b>${j.id === PERF.activo ? '<small>Jugando</small>' : '<small>Cambiar</small>'}</button>`).join('');
  modal({
    titulo: 'Jugadores',
    html: `<p class="ayuda-txt">Cada jugador tiene su propio progreso, gemas y figuritas.</p><div class="lista-jugadores">${filas}</div>` +
      `<div class="nuevo-jugador"><input id="nombreNuevo" maxlength="18" placeholder="Nombre del nuevo jugador" autocomplete="off"><button class="btn chico oro" id="btnCrearJugador">Agregar</button></div>`,
    alAbrir: c => {
      c.querySelectorAll('.jugador-fila').forEach(b => b.onclick = () => {
        if (b.dataset.id === PERF.activo) return;
        PERF.activo = b.dataset.id; guardarPerfiles(); location.reload();
      });
      c.querySelector('#btnCrearJugador').onclick = () => {
        const nombre = c.querySelector('#nombreNuevo').value.trim().slice(0, 18);
        if (!nombre) { c.querySelector('#nombreNuevo').focus(); return; }
        const id = 'p' + Date.now().toString(36);
        PERF.lista.push({ id, nombre }); PERF.activo = id; guardarPerfiles(); location.reload();
      };
    },
    botones: [{ txt: 'Cerrar', clase: 'oro' }, { txt: 'Copia de seguridad', fn: copiaSeguridad }]
  });
}
const aCodigo = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const deCodigo = t => JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g, '')))));
function copiaSeguridad() {
  const codigo = aCodigo({ v: 1, nombre: JUGADOR.nombre, s: S });
  modal({
    titulo: 'Copia de seguridad',
    html: `<p class="ayuda-txt">Guarda este código (por ejemplo, mándatelo por WhatsApp). Con él recuperas tu progreso en otro celular o si se borra el navegador.</p>` +
      `<textarea id="codigoCopia" readonly rows="4">${esc(codigo)}</textarea>` +
      `<button class="btn chico" id="btnCopiar">Copiar código</button>` +
      `<p class="ayuda-txt">¿Tienes un código? Pégalo aquí para recuperar tu progreso:</p>` +
      `<textarea id="codigoPegar" rows="3" placeholder="Pega tu código"></textarea>`,
    alAbrir: c => {
      c.querySelector('#btnCopiar').onclick = async e => {
        const t = c.querySelector('#codigoCopia');
        try { await navigator.clipboard.writeText(t.value); } catch (err) { t.select(); document.execCommand('copy'); }
        e.target.textContent = '¡Copiado!';
      };
    },
    botones: [
      { txt: 'Recuperar progreso', clase: 'oro', fn: () => {
        const t = document.querySelector('#codigoPegar');
        const valor = t ? t.value.trim() : '';
        if (!valor) return;
        let datos = null;
        try { datos = deCodigo(valor); } catch (e) {}
        if (!datos || !datos.s || typeof datos.s !== 'object') { aviso('Ese código no es válido'); return; }
        localStorage.setItem(CLAVE, JSON.stringify(datos.s));
        location.reload();
      } },
      { txt: 'Cerrar' }
    ]
  });
}
$('#btnAjustesPortada').onclick = ajustes;

// ---------- Mapa ----------
function pintarMapa() {
  const cont = $('#listaMapa');
  cont.innerHTML = '';
  let sagaPrevia = -1;
  CAPS.forEach(c => {
    if (!c.niveles.length) return;
    if (c.si !== sagaPrevia) {
      sagaPrevia = c.si;
      const h = document.createElement('div');
      h.className = 'saga-titulo' + (c.saga.ilustracion ? ' con-ilus' : ' sin-ilus ' + c.saga.escena);
      if (c.saga.ilustracion) h.style.backgroundImage = `url("${c.saga.ilustracion}")`;
      h.innerHTML = `<span>${esc(c.saga.nombre)}</span>`;
      cont.appendChild(h);
    }
    const hechos = c.niveles.filter(i => i < S.avance).length;
    const div = document.createElement('div');
    div.className = 'cap';
    div.innerHTML = `<div class="cap-cab"><div><b>${esc(c.titulo)}</b><small>${esc(c.subtitulo || '')}</small></div>
      <span class="prog">${hechos}/${c.niveles.length}</span></div><div class="botones-niveles"></div>`;
    const grid = div.querySelector('.botones-niveles');
    c.niveles.forEach(i => {
      const b = document.createElement('button');
      b.className = 'bn' + (i < S.avance ? ' hecho' : '') + (i === S.avance ? ' actual' : '');
      b.textContent = i + 1;
      b.disabled = i > S.avance;
      b.onclick = () => { sonar('clic'); abrirNivel(i); };
      grid.appendChild(b);
    });
    cont.appendChild(div);
  });
  const nota = $('#notaDorada');
  nota.innerHTML = faltaDoradaHTML();
  nota.hidden = !nota.innerHTML;
  pintarGemas();
  mostrar('mapa');
  const act = cont.querySelector('.bn.actual');
  if (act) act.scrollIntoView({ block: 'center' });
}

// ---------- Álbum ----------
function pintarAlbum() {
  const cont = $('#listaAlbum');
  cont.innerHTML = '';
  CAPS.forEach(c => {
    if (!c.niveles.length) return;
    const ok = S.capsHechos.includes(CAPS.indexOf(c));
    const d = document.createElement('div');
    d.className = 'carta' + (ok ? '' : ' bloq');
    d.innerHTML = ok
      ? `<h3>${esc(c.titulo)}</h3><small>${esc(c.saga.nombre)}</small><p>${esc(c.dato || '')}</p>`
      : `<h3>🔒 ${esc(c.titulo)}</h3><small>${esc(c.saga.nombre)}</small><p>Completa este capítulo para desbloquear el dato.</p>`;
    cont.appendChild(d);
  });
  mostrar('album');
}

// ---------- Álbum de figuritas ----------
function pintarFiguritas() {
  const cont = $('#listaFigus');
  $('#txtFigusAlbum').textContent = `${S.figus.filter(i => CAM[i]).length} / ${NIV.length}`;
  const tengo = new Set(S.figus);
  let html = '', tituloPrevio = '';
  Figurita.paginas(CAM).forEach(pag => {
    if (pag.titulo !== tituloPrevio) { tituloPrevio = pag.titulo; html += `<div class="saga-titulo chico"><span>${esc(pag.titulo)}</span></div>`; }
    const n = pag.items.filter(i => tengo.has(i)).length;
    html += `<div class="pagina"><div class="cap-cab"><div><b>${esc(pag.titulo)}</b><small>${esc(pag.sub)}</small></div><span class="prog">${n}/${pag.items.length}</span></div><div class="grilla-figus">`;
    pag.items.forEach(i => {
      html += tengo.has(i)
        ? `<button class="figu" data-i="${i}" aria-label="Figurita ${i + 1}: ${esc(CAM[i].n)}">${figuSVG(i)}</button>`
        : `<div class="figu vacia${CAM[i].dorada ? ' oro' : ''}"><span>Nivel ${i + 1}</span></div>`;
    });
    html += '</div></div>';
  });
  cont.innerHTML = html;
  cont.querySelectorAll('.figu[data-i]').forEach(b => b.onclick = () => { sonar('clic'); verFigurita(+b.dataset.i); });
  mostrar('figuritas');
}
function caraFigurita(i) {
  const j = CAM[i];
  if (!j) return '';
  return `<div class="flip" role="button" tabindex="0" aria-label="Dar vuelta la figurita"><div class="cara frente">${figuSVG(i)}</div>` +
    `<div class="cara dorso"><small>Nº ${i + 1} · ${esc(CLUB_NOMBRE[j.c])}</small><h3>${esc(j.n)}</h3><p>${esc(j.pos)} · ${esc(j.pais)}<br>${esc(j.anios)}</p>` +
    `<p>${esc(j.dato)}</p>${j.dorada ? '<small class="leyenda">★ Leyenda</small>' : ''}<small class="pista-flip">Toca para dar vuelta</small></div></div>`;
}
function activarFlip(c) {
  const f = c.querySelector('.flip');
  if (f) f.onclick = () => { sonar('clic'); f.classList.toggle('girada'); };
}
function verFigurita(i) {
  modal({ titulo: '', html: caraFigurita(i) + '<small class="ayuda">Toca la figurita para ver su historia</small>', alAbrir: activarFlip,
    botones: [{ txt: 'Cerrar', clase: 'oro' }] });
}
// Sobre que se abre al ganar una figurita
const sobreHTML = i => {
  if (!CAM[i]) return '';
  const oro = !!CAM[i].dorada;
  return `<div class="sobre-zona" data-i="${i}"><button class="sobre${oro ? ' dorado' : ''}" aria-label="Abrir sobre"><span class="sobre-solapa"></span><span class="sobre-txt">${oro ? '¡Figurita dorada!' : '¡Figurita nueva!'}<small>Toca para abrir</small></span></button></div>`;
};
function activarSobre(c) {
  const z = c.querySelector('.sobre-zona');
  if (!z) return;
  z.querySelector('.sobre').onclick = () => {
    const i = +z.dataset.i;
    if (CAM[i]?.dorada) { confeti(); sonar('nivel'); } else sonar('tema');
    if (navigator.vibrate) navigator.vibrate(30);
    z.classList.add('abriendo');
    setTimeout(() => { z.innerHTML = caraFigurita(i); z.classList.add('abierta'); activarFlip(z); }, 450);
  };
}

// ---------- Palabra estrella del nivel ----------
// Oculta la palabra (y su plural) dentro de su propia definición para usarla como pista
function ocultarEn(texto, w) {
  return texto.replace(/[\p{L}']+/gu, t => {
    const n = M.norm(t);
    return n === w || n === w + 'S' || n === w + 'ES' ? '_ '.repeat(w.length).trim() : t;
  });
}
function pintarEstrella() {
  const b = $('#btnEstrella'), w = L && L.estrella, g = w && GLOS.get(w);
  if (!g) { b.hidden = true; return; }
  const ok = L.prog.enc.includes(w);
  b.hidden = false;
  b.classList.toggle('encontrada', ok);
  b.innerHTML = ok
    ? `⭐ <b>${esc(g.t.toUpperCase())}</b> <span>· ¿Qué tiene que ver?</span>`
    : `⭐ <b>Palabra estrella</b> <span>· ${w.length} letras<span class="ver"> · Ver pista</span></span>`;
}
$('#btnEstrella').onclick = () => {
  sonar('clic');
  const w = L.estrella, g = GLOS.get(w), ok = L.prog.enc.includes(w);
  modal({
    titulo: ok ? `⭐ ${g.t}` : '⭐ Palabra estrella',
    html: ok
      ? `<div class="dato">${esc(g.d)}</div><small class="ayuda">Es la palabra del capítulo «${esc(L.cap.titulo)}». Las demás palabras se forman con sus letras.</small>`
      : `<div class="dato"><b>Pista:</b> ${esc(ocultarEn(g.d, w))}</div><small class="ayuda">Tiene ${w.length} letras y es la palabra del capítulo «${esc(L.cap.titulo)}». Encuéntrala para completar el nivel.</small>`,
    botones: [{ txt: 'Seguir jugando', clase: 'oro' }]
  });
};

// ---------- Diccionario ----------
let dicVuelta = 'portada', dicCat = '';
const sinTildes = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function pintarDiccionario(vuelta) {
  if (vuelta) dicVuelta = vuelta;
  const f = $('#dicFiltros');
  if (!f.children.length) {
    [['', 'Todas'], ...Object.entries(CATS)].forEach(([c, nombre]) => {
      const b = document.createElement('button');
      b.textContent = nombre; b.dataset.c = c;
      b.onclick = () => { sonar('clic'); dicCat = c; listarDiccionario(); };
      f.appendChild(b);
    });
    $('#dicBuscar').addEventListener('input', listarDiccionario);
  }
  $('#dicBuscar').value = '';
  listarDiccionario();
  mostrar('diccionario');
  $('#listaDic').scrollTop = 0;
}
function listarDiccionario() {
  $$('#dicFiltros button').forEach(b => b.classList.toggle('on', b.dataset.c === dicCat));
  const q = sinTildes($('#dicBuscar').value.trim());
  const items = [...GLOS.values()]
    .filter(g => !dicCat || g.c === dicCat)
    .filter(g => !q || sinTildes(g.t).includes(q) || sinTildes(g.d).includes(q))
    .sort((a, b) => a.t.localeCompare(b.t, 'es'));
  const cont = $('#listaDic');
  if (!items.length) { cont.innerHTML = '<p class="nota">No encontramos esa palabra.</p>'; return; }
  let html = '', ini = '';
  items.forEach(g => {
    const l = sinTildes(g.t)[0].toUpperCase();
    if (!q && l !== ini) { ini = l; html += `<div class="letra-indice">${esc(l)}</div>`; }
    const img = String(g.k).startsWith('img:') ? `<img class="termino-img" src="${esc(g.k.slice(4))}" alt="" loading="lazy">` : '';
    html += `<div class="carta termino">${img}<h3>${esc(g.t)}</h3><small>${esc(CATS[g.c] || '')}</small><p>${esc(g.d)}</p></div>`;
  });
  cont.innerHTML = html;
}
$('#btnVolverDic').onclick = () => {
  sonar('clic');
  if (dicVuelta === 'juego' && L) mostrar('juego'); else pintarPortada();
};
$('#btnLibro').onclick = () => {
  sonar('clic');
  const vistas = new Set();
  const defs = [...L.prog.enc, ...L.prog.ext]
    .filter(w => GLOS.has(w) && !vistas.has(w) && vistas.add(w))
    .map(w => GLOS.get(w));
  modal({
    titulo: '📖 Palabras de este nivel',
    html: defs.length
      ? `<div class="defs">${defs.map(g => `<div><b>${esc(g.t)}</b>${esc(g.d)}</div>`).join('')}</div>`
      : 'Cuando encuentres palabras del tema, aquí verás qué significan.',
    botones: [{ txt: 'Seguir jugando', clase: 'oro' }, { txt: 'Diccionario completo', fn: () => pintarDiccionario('juego') }]
  });
};

// ---------- Ajustes ----------
function ajustes() {
  sonar('clic');
  modal({
    titulo: 'Ajustes',
    html: `<div class="ajuste"><span>Sonido</span><button class="btn chico" id="ajSonido">${S.sonido ? 'Activado' : 'Apagado'}</button></div>
      <div class="ajuste"><span>Música</span><button class="btn chico" id="ajMusica">${S.musica ? 'Activada' : 'Apagada'}</button></div>
      <div class="ajuste"><span>Niveles completados</span><b>${S.avance} / ${NIV.length}</b></div>
      <div class="ajuste"><span>Partidos infinitos</span><b>${S.infinito.n}</b></div>
      <div class="ajuste"><span>Palabras extra encontradas</span><b>${S.extrasTotal}</b></div>`,
    alAbrir: c => {
      c.querySelector('#ajSonido').onclick = e => {
        S.sonido = !S.sonido; guardar();
        e.target.textContent = S.sonido ? 'Activado' : 'Apagado';
        sonar('ok');
        musicaSegunAjustes();
      };
      c.querySelector('#ajMusica').onclick = e => {
        S.musica = !S.musica; guardar();
        e.target.textContent = S.musica ? 'Activada' : 'Apagada';
        musicaSegunAjustes();
      };
    },
    botones: [
      { txt: 'Seguir jugando', clase: 'oro' },
      { txt: 'Cómo jugar', fn: comoJugar },
      { txt: 'Volver al inicio', fn: pintarPortada },
      { txt: 'Reiniciar progreso', clase: 'peligro', fn: confirmarReinicio }
    ]
  });
}
function comoJugar() {
  modal({
    titulo: 'Cómo jugar',
    texto: '• Desliza el dedo por las letras de la rueda para formar palabras.\n' +
      '• ⭐ Cada nivel tiene una palabra estrella del capítulo: toca la pista de arriba para saber de qué se trata.\n' +
      '• Las demás palabras se forman con sus letras. Las doradas son de fútbol.\n' +
      '• Las palabras que no están en el crucigrama son extra: te dan gemas.\n' +
      `• Lamparita (${E.pista}): muestra una letra al azar.\n` +
      `• Martillo (${E.martillo}): toca la casilla que quieras revelar.\n` +
      '• Cada nivel completado te da un sobre con una camiseta para tu álbum. Cada 10 niveles, una figurita dorada de una leyenda.\n' +
      `• W: cada ${E.extrasParaPremio} palabras extra ganas ${E.porPremioExtras} gemas.\n` +
      '• 📖 Diccionario: explica las palabras de fútbol, de Boca y del Barça.\n' +
      `• Regalo gratis cada ${E.regaloMinutos} minutos y premio por cada día que juegues.\n` +
      '• Todo se gana jugando: no hay compras.',
    botones: [{ txt: '¡Entendido!', clase: 'oro' }]
  });
}
function confirmarReinicio() {
  modal({
    titulo: '¿Reiniciar?',
    texto: 'Se borrará todo el progreso y las gemas. No se puede deshacer.',
    botones: [
      { txt: 'Cancelar', clase: 'oro' },
      { txt: 'Sí, borrar todo', clase: 'peligro', fn: () => { localStorage.removeItem(CLAVE); location.reload(); } }
    ]
  });
}

// ---------- Niveles ----------
let L = null;               // nivel en juego
const celdasEl = new Map();
let letraEls = [], orden = [], sel = [], arrastrando = false, puntero = null, bloqueado = false, martillo = false;

function abrirNivel(i) {
  if (i > S.avance || !NIV[i]) return;
  const d = NIV[i];
  const modo = i === S.avance ? 'campana' : 'repaso';
  let prog;
  if (modo === 'campana') {
    if (!S.parcial || S.parcial.i !== i) S.parcial = { i, enc: [], rev: [], ext: [] };
    prog = S.parcial;
  } else prog = { i, enc: [], rev: [], ext: [] };
  const cap = CAPS[d.k] || { titulo: '', subtitulo: '' };
  iniciar({ modo, i, d, prog, cap, saga: T.sagas[d.s], nivelTxt: `NIVEL ${i + 1}` });
}

const ESCENAS = ['boca', 'barca', 'cancha', 'dorada'];
let candidatasInf = null;
const cacheInf = {};
function nivelInfinito(n) {
  if (cacheInf[n]) return cacheInf[n];
  if (!candidatasInf) {
    const semillas = new Set(NIV.map(x => x.l));
    candidatasInf = DIC.slice(0, 8000).filter(w => w.length >= 6 && w.length <= 8 && !semillas.has(w));
  }
  const rnd = M.aleatorio(7777 + n);
  let mejor = null;
  for (let t = 0; t < 20; t++) {
    const w = candidatasInf[Math.floor(rnd() * candidatasInf.length)];
    const niv = M.generarNivel({
      semilla: w, numero: 5000 + n * 31 + t, dic: DIC, tema: TEMA_PALABRAS,
      objetivo: 6 + Math.min(3, Math.floor(n / 15)), limiteComun: 9000, intentos: 60
    });
    if (niv && (!mejor || niv.grid.length > mejor.grid.length)) mejor = niv;
    if (mejor && mejor.grid.length >= 6) break;
  }
  return (cacheInf[n] = { l: mejor.letras, f: mejor.filas, c: mejor.cols, g: mejor.grid, x: [] });
}

function abrirInfinito() {
  const n = S.infinito.n;
  if (!S.infinito.parcial || S.infinito.parcial.n !== n) S.infinito.parcial = { n, enc: [], rev: [], ext: [] };
  const d = nivelInfinito(n);
  iniciar({
    modo: 'infinito', i: -1, d, prog: S.infinito.parcial,
    cap: { titulo: 'Infinito', subtitulo: `Partido infinito · número ${n + 1}` },
    saga: { nombre: 'Entrenamiento sin fin', escena: ESCENAS[n % ESCENAS.length] },
    nivelTxt: `∞ ${n + 1}`
  });
}

function iniciar(nivel) {
  L = nivel;
  const { d, prog } = L;
  L.palabras = d.g.map(([w, r, c, dir, t]) => ({
    w, tema: !!t, celdas: [...w].map((_, k) => (r + dir * k) + ',' + (c + (1 - dir) * k))
  }));
  L.letraEn = new Map();
  L.palabras.forEach(p => p.celdas.forEach((k, j) => L.letraEn.set(k, p.w[j])));
  L.extrasTema = new Set(d.x || []);
  const validas = new Set(L.palabras.map(p => p.w));
  prog.enc = prog.enc.filter(w => validas.has(w));
  prog.rev = prog.rev.filter(k => L.letraEn.has(k));
  completarCubiertas();
  guardar();

  $('#txtNivel').textContent = L.nivelTxt;
  $('#txtCapitulo').textContent = L.cap.titulo;
  $('#txtSubtitulo').textContent = L.cap.subtitulo || '';
  L.estrella = d.w || '';
  pintarEstrella();
  $('#txtSaga').textContent = L.saga.nombre;
  $('#costoPista').textContent = E.pista;
  $('#costoMartillo').textContent = E.martillo;
  Escena.pintar(L.saga.escena, L.saga.fondo);
  bloqueado = false;
  ponerMartillo(false);
  $('#actual').innerHTML = '';
  mostrar('juego');
  dibujarCuadricula();
  dibujarRueda();
  pintarGemas();
  pintarBolsa();
  tick();
  if (L.palabras.every(p => prog.enc.includes(p.w))) revisarFin();
}

// ---------- Cuadrícula ----------
function dibujarCuadricula() {
  const cont = $('#cuadricula');
  cont.innerHTML = ''; celdasEl.clear();
  for (const [k, l] of L.letraEn) {
    const el = document.createElement('div');
    el.className = 'celda'; el.textContent = l;
    const [r, c] = k.split(',').map(Number);
    el.dataset.r = r; el.dataset.c = c; el.dataset.k = k;
    el.addEventListener('click', () => usarMartillo(k));
    cont.appendChild(el); celdasEl.set(k, el);
  }
  ajustarCuadricula();
  actualizarCeldas();
}

function ajustarCuadricula() {
  if (!L) return;
  const t = $('#tablero');
  const W = t.clientWidth - 20, H = t.clientHeight - 12;
  const s = Math.max(16, Math.min(W / L.d.c, H / L.d.f, 60));
  const cont = $('#cuadricula');
  cont.style.width = s * L.d.c + 'px'; cont.style.height = s * L.d.f + 'px';
  const m = s * 0.05;
  for (const el of celdasEl.values()) {
    Object.assign(el.style, {
      left: el.dataset.c * s + m + 'px', top: el.dataset.r * s + m + 'px',
      width: s - 2 * m + 'px', height: s - 2 * m + 'px', fontSize: s * 0.56 + 'px'
    });
  }
}

function celdasEncontradas() {
  const v = new Set(), tema = new Set();
  for (const p of L.palabras) if (L.prog.enc.includes(p.w)) p.celdas.forEach(k => { v.add(k); if (p.tema) tema.add(k); });
  return { v, tema };
}
function visibles() { const { v } = celdasEncontradas(); L.prog.rev.forEach(k => v.add(k)); return v; }
// Si todas las casillas de una palabra ya están a la vista (por ejemplo ACA dentro de ACABO), cuenta como encontrada.
function completarCubiertas() {
  let v = visibles(), cambio = false, otra = true;
  while (otra) {
    otra = false;
    for (const q of L.palabras) if (!L.prog.enc.includes(q.w) && q.celdas.every(c => v.has(c))) { L.prog.enc.push(q.w); cambio = otra = true; }
    if (otra) v = visibles();
  }
  return cambio;
}

function actualizarCeldas(nuevas) {
  const { v: enc, tema } = celdasEncontradas(), vis = visibles();
  for (const [k, el] of celdasEl) {
    el.classList.toggle('visible', vis.has(k));
    el.classList.toggle('tema', tema.has(k));
    el.classList.toggle('pista', vis.has(k) && !enc.has(k));
  }
  (nuevas || []).forEach((k, i) => {
    const el = celdasEl.get(k);
    if (!el) return;
    el.classList.remove('pop'); void el.offsetWidth;
    el.style.animationDelay = i * 70 + 'ms';
    el.classList.add('pop');
  });
}

// ---------- Rueda ----------
const rueda = $('#rueda'), svgL = $('#lineas');

function dibujarRueda() {
  rueda.querySelectorAll('.letra').forEach(e => e.remove());
  letraEls = [...L.d.l].map(l => {
    const el = document.createElement('div');
    el.className = 'letra'; el.textContent = l;
    rueda.appendChild(el);
    return el;
  });
  orden = letraEls.map((_, i) => i);
  mezclar(false);
}

function mezclar(conSonido) {
  const antes = orden.join();
  for (let t = 0; t < 10 && orden.join() === antes; t++) {
    for (let i = orden.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [orden[i], orden[j]] = [orden[j], orden[i]];
    }
  }
  colocarLetras();
  if (conSonido) sonar('clic');
}
$('#btnMezclar').onclick = () => { if (!arrastrando) mezclar(true); };

function colocarLetras() {
  if (!L) return;
  const n = letraEls.length;
  const R = n <= 4 ? 31 : n <= 6 ? 34 : 36;
  const tam = n <= 5 ? 25 : n <= 7 ? 22 : 19;
  orden.forEach((li, j) => {
    const a = -Math.PI / 2 + j * 2 * Math.PI / n;
    const el = letraEls[li];
    el.dataset.x = 50 + R * Math.cos(a);
    el.dataset.y = 50 + R * Math.sin(a);
    el.dataset.tam = tam;
    el.style.left = el.dataset.x + '%';
    el.style.top = el.dataset.y + '%';
    el.style.width = tam + '%';
  });
  dibujarLineas();
}

function dibujarLineas() {
  const pts = sel.map(i => `${letraEls[i].dataset.x},${letraEls[i].dataset.y}`);
  if (arrastrando && puntero && sel.length) pts.push(`${puntero.x},${puntero.y}`);
  svgL.innerHTML = pts.length > 1 ? `<polyline points="${pts.join(' ')}"/>` : '';
}

function letraEnPunto(e) {
  const b = rueda.getBoundingClientRect();
  const x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100;
  let i = -1;
  letraEls.forEach((el, k) => { if (Math.hypot(x - el.dataset.x, y - el.dataset.y) < el.dataset.tam * 0.5) i = k; });
  return { i, x, y };
}

function palabraSel() { return sel.map(k => L.d.l[k]).join(''); }
function refrescarSel() {
  letraEls.forEach((el, k) => el.classList.toggle('sel', sel.includes(k)));
  const w = palabraSel(), a = $('#actual');
  a.className = '';
  a.innerHTML = w ? `<span>${esc(w)}</span>` : '';
  dibujarLineas();
}

rueda.addEventListener('pointerdown', e => {
  if (!L || bloqueado) return;
  const h = letraEnPunto(e);
  if (h.i < 0) return;
  e.preventDefault();
  try { rueda.setPointerCapture(e.pointerId); } catch (err) {}
  clearTimeout(limpiarT);
  if (martillo) ponerMartillo(false);
  arrastrando = true; puntero = h; sel = [h.i];
  sonar('letra'); refrescarSel();
});
rueda.addEventListener('pointermove', e => {
  if (!arrastrando) return;
  const h = letraEnPunto(e);
  puntero = h;
  if (h.i >= 0) {
    if (sel.length > 1 && h.i === sel[sel.length - 2]) { sel.pop(); refrescarSel(); }
    else if (!sel.includes(h.i)) { sel.push(h.i); sonar('letra'); refrescarSel(); }
  }
  dibujarLineas();
});
function soltar() {
  if (!arrastrando) return;
  arrastrando = false; puntero = null;
  const w = palabraSel();
  sel = [];
  letraEls.forEach(el => el.classList.remove('sel'));
  dibujarLineas();
  comprobar(w);
}
rueda.addEventListener('pointerup', soltar);
rueda.addEventListener('pointercancel', soltar);

let limpiarT = null;
function resultado(clase) {
  const a = $('#actual');
  a.className = clase;
  clearTimeout(limpiarT);
  limpiarT = setTimeout(() => { a.className = ''; a.innerHTML = ''; }, 750);
}

const conPremio = () => L.modo !== 'repaso';

function comprobar(w) {
  if (w.length < 3) { resultado(''); return; }
  const p = L.palabras.find(q => q.w === w);
  if (p) {
    if (L.prog.enc.includes(w)) { resultado('ya'); aviso('Ya la encontraste'); return; }
    L.prog.enc.push(w); completarCubiertas(); guardar();
    resultado('ok'); sonar(p.tema ? 'tema' : 'ok');
    if (w === L.estrella) { aviso('⭐ ¡Encontraste la palabra estrella!'); pintarEstrella(); }
    else if (p.tema) aviso(GLOS.has(w) ? '⭐ ¡Palabra del tema! Mira su significado en 📖' : '⭐ ¡Palabra del tema!');
    actualizarCeldas(p.celdas);
    revisarFin();
  } else if (DICSET.has(w) || L.extrasTema.has(w)) {
    if (L.prog.ext.includes(w)) { resultado('ya'); aviso('Ya tienes esa palabra extra'); return; }
    L.prog.ext.push(w);
    resultado('ok'); sonar('extra');
    if (conPremio()) {
      S.extrasTotal++;
      S.bolsa++;
      S.gemas += E.porExtra;
      if (S.bolsa >= E.extrasParaPremio) {
        S.bolsa = 0;
        S.gemas += E.porPremioExtras;
        setTimeout(() => { sonar('nivel'); aviso(`🎉 ¡${E.extrasParaPremio} palabras extra! +${E.porPremioExtras}`); }, 400);
      } else aviso(`Palabra extra +${E.porExtra}`);
      pintarGemas(true);
    } else aviso('Palabra extra');
    guardar();
    pintarBolsa();
  } else {
    resultado('mal'); sonar('mal');
  }
}

function pintarBolsa() {
  $('#anilloExtras').style.setProperty('--p', Math.round(S.bolsa / E.extrasParaPremio * 100));
}

$('#btnExtras').onclick = () => {
  sonar('clic');
  const lista = L.prog.ext.length ? L.prog.ext.join(' · ') : 'Todavía ninguna en este nivel.';
  modal({
    titulo: 'Palabras extra',
    html: `Encontradas en este nivel: <b>${L.prog.ext.length}</b>\n<div class="lista">${esc(lista)}</div>\n` +
      `Llevas <b>${S.bolsa} de ${E.extrasParaPremio}</b> para el próximo premio de ${E.porPremioExtras} ${GEMA}\n` +
      `<small>Cada palabra extra te da ${E.porExtra} gemas.</small>`,
    botones: [{ txt: 'Cerrar', clase: 'oro' }]
  });
};

// ---------- Ayudas ----------
function revelar(k) {
  L.prog.rev.push(k);
  completarCubiertas();
  guardar();
  actualizarCeldas([k]);
  revisarFin();
}

$('#btnPista').onclick = () => {
  if (!L || bloqueado) return;
  if (S.gemas < E.pista) { sinGemas(); return; }
  const v = visibles();
  const pendientes = L.palabras.filter(p => !L.prog.enc.includes(p.w) && p.celdas.some(k => !v.has(k)));
  if (!pendientes.length) return;
  const p = pendientes[Math.floor(Math.random() * pendientes.length)];
  const k = p.celdas.find(c => !v.has(c));
  S.gemas -= E.pista; pintarGemas();
  sonar('pista');
  revelar(k);
};

function ponerMartillo(on) {
  martillo = on;
  $('#btnMartillo').classList.toggle('activo', on);
  $('#cuadricula').classList.toggle('martillando', on);
  $('#tablero').classList.toggle('martillando', on);
}
$('#btnMartillo').onclick = () => {
  if (!L || bloqueado) return;
  if (martillo) { ponerMartillo(false); return; }
  if (S.gemas < E.martillo) { sinGemas(); return; }
  sonar('clic');
  ponerMartillo(true);
  aviso('Toca la casilla que quieras revelar', true);
};
function usarMartillo(k) {
  if (!martillo || bloqueado || visibles().has(k)) return;
  ponerMartillo(false);
  S.gemas -= E.martillo; pintarGemas();
  sonar('pista');
  revelar(k);
}

function sinGemas() {
  sonar('mal');
  const falta = Math.max(0, S.regalo - Date.now());
  modal({
    titulo: 'Te faltan gemas',
    texto: 'Consigue más sin pagar nada:\n• Busca palabras extra (+' + E.porExtra + ' cada una).\n• Completa niveles (+' + E.porNivel + ').\n' +
      (falta ? `• Tu regalo gratis estará listo en ${mmss(falta)}.` : '• ¡Tu regalo gratis ya está listo! Tócalo abajo a la derecha.'),
    botones: [{ txt: 'Seguir buscando', clase: 'oro' }]
  });
}

// ---------- Fin de nivel ----------
function revisarFin() {
  if (!L.palabras.every(p => L.prog.enc.includes(p.w))) return;
  bloqueado = true;
  ponerMartillo(false);
  const nivel = L;
  setTimeout(() => {
    if (L !== nivel) return;
    sonar('nivel');
    if (nivel.modo === 'campana') finCampana(nivel);
    else if (nivel.modo === 'infinito') finInfinito();
    else finRepaso(nivel);
  }, 850);
}

function finCampana(nivel) {
  const i = nivel.i;
  S.avance = Math.max(S.avance, i + 1);
  S.parcial = null;
  S.gemas += E.porNivel;
  const figuNueva = !!CAM[i] && !S.figus.includes(i); // sin camiseta, no hay sobre
  if (figuNueva) S.figus.push(i);
  const sobre = figuNueva ? sobreHTML(i) : '';
  const falta = figuNueva && CAM[i].dorada ? '' : faltaDoradaHTML();
  const k = NIV[i].k, cap = CAPS[k];
  const cierraCap = cap && cap.niveles[cap.niveles.length - 1] === i && !S.capsHechos.includes(k);
  if (cierraCap) { S.capsHechos.push(k); S.gemas += E.porCapitulo; }
  guardar();
  pintarGemas(true);
  const terminado = S.avance >= NIV.length;
  const seguir = () => terminado ? abrirFinal(true) : abrirNivel(S.avance);
  if (!cierraCap) {
    modal({ titulo: '¡Nivel completado!', html: premioHTML(E.porNivel) + sobre + falta, alAbrir: activarSobre,
      botones: [{ txt: terminado ? 'Continuar' : 'Siguiente nivel', clase: 'oro', fn: seguir }, { txt: 'Ver álbum', fn: pintarFiguritas }] });
    return;
  }
  confeti();
  modal({
    titulo: '¡Capítulo completado!',
    html: `<b>${esc(cap.titulo)}</b>\n${premioHTML(E.porNivel + E.porCapitulo)}${sobre}<div class="dato">📖 <b>Dato desbloqueado</b>\n${esc(cap.dato || '')}</div>${falta}`,
    alAbrir: activarSobre,
    botones: [{ txt: terminado ? 'Continuar' : 'Siguiente capítulo', clase: 'oro', fn: seguir }, { txt: 'Ver álbum', fn: pintarFiguritas }]
  });
}

function finInfinito() {
  S.infinito.n++;
  S.infinito.parcial = null;
  S.gemas += E.porInfinito;
  guardar();
  pintarGemas(true);
  modal({ titulo: '¡Partido ganado!', html: premioHTML(E.porInfinito), botones: [{ txt: 'Siguiente partido', clase: 'oro', fn: abrirInfinito }, { txt: 'Volver al inicio', fn: pintarPortada }] });
}

function finRepaso(nivel) {
  const sig = nivel.i + 1;
  const botones = [];
  if (sig <= S.avance && NIV[sig]) botones.push({ txt: 'Siguiente nivel', clase: 'oro', fn: () => abrirNivel(sig) });
  botones.push({ txt: 'Mapa de niveles', fn: pintarMapa });
  modal({ titulo: '¡Nivel repasado!', texto: 'Los niveles repetidos no dan gemas, pero ¡qué buena práctica!', botones });
}

function abrirFinal(celebrar) {
  const D = T.dedicatoria || {};
  $('#tituloFinal').textContent = D.titulo || '¡Felicidades!';
  $('#textoFinal').textContent = D.texto || '';
  $('#firmaFinal').textContent = D.firma || '';
  const img = $('#fotoFinal');
  if (D.foto) { img.src = D.foto; img.hidden = false; img.onerror = () => { img.hidden = true; }; } else img.hidden = true;
  Escena.pintar('dorada');
  mostrar('final');
  if (celebrar) { sonar('nivel'); confeti(); }
}

// ---------- Regalo y premio diario ----------
const mmss = ms => { const t = Math.ceil(ms / 1000); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
function tick() {
  const falta = S.regalo - Date.now();
  const b = $('#btnRegalo');
  b.classList.toggle('listo', falta <= 0);
  $('#txtRegalo').textContent = falta <= 0 ? '¡Listo!' : mmss(falta);
}
setInterval(tick, 1000);
$('#btnRegalo').onclick = () => {
  const falta = S.regalo - Date.now();
  if (falta > 0) { aviso(`Tu próximo regalo estará listo en ${mmss(falta)}`); return; }
  S.regalo = Date.now() + E.regaloMinutos * 60000;
  S.gemas += E.porRegalo;
  guardar(); tick();
  sonar('nivel');
  modal({ titulo: '🎁 ¡Regalo!', html: premioHTML(E.porRegalo) + `\n<small>El próximo llega en ${E.regaloMinutos} minutos.</small>`, botones: [{ txt: '¡Genial!', clase: 'oro', fn: () => pintarGemas(true) }] });
};

const fechaLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function premioDiario() {
  const hoy = fechaLocal(new Date());
  if (S.diario.ultimo === hoy) return;
  const ayer = fechaLocal(new Date(Date.now() - 864e5));
  const racha = S.diario.ultimo === ayer ? (S.diario.racha % E.diario.length) + 1 : 1;
  const premio = E.diario[racha - 1];
  S.diario = { ultimo: hoy, racha };
  S.gemas += premio;
  guardar();
  const dias = E.diario.map((g, i) => `<span class="${i + 1 === racha ? 'hoy' : i + 1 < racha ? 'pasado' : ''}">Día ${i + 1}<br>${g}</span>`).join('');
  modal({
    titulo: '¡Premio del día!',
    html: `Día ${racha} seguido jugando\n${premioHTML(premio)}<div class="dias">${dias}</div>`,
    botones: [{ txt: '¡A jugar!', clase: 'oro', fn: () => pintarGemas(true) }]
  });
}

// ---------- Sonido ----------
let ac = null;
function sonar(tipo) {
  if (!S.sonido) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const notas = {
      clic: [700], letra: [440 + sel.length * 55], ok: [660, 880, 1100], tema: [660, 880, 1100, 1320],
      mal: [220, 170], extra: [880, 1320], pista: [990, 1320], nivel: [523, 659, 784, 1047]
    }[tipo] || [600];
    notas.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = tipo === 'mal' ? 'triangle' : 'sine';
      o.frequency.value = f;
      const t = ac.currentTime + i * 0.09, vol = tipo === 'clic' ? 0.06 : 0.14;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + 0.22);
    });
  } catch (e) {}
}

// ---------- Confeti ----------
let cuadroConfeti = 0;
function confeti() {
  cancelAnimationFrame(cuadroConfeti);
  const cv = $('#confeti'), ctx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight; cv.style.display = 'block';
  const colores = ['#f6dc93', '#e2b85a', '#1d3a85', '#ffffff', '#a50044', '#39c34f'];
  const ps = Array.from({ length: 170 }, () => ({
    x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.6,
    vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, r: 5 + Math.random() * 6,
    a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, c: colores[Math.random() * colores.length | 0]
  }));
  const t0 = performance.now();
  (function cuadro(t) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (const p of ps) {
      p.x += p.vx; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      ctx.restore();
    }
    if (t - t0 < 5000) cuadroConfeti = requestAnimationFrame(cuadro);
    else { ctx.clearRect(0, 0, cv.width, cv.height); cv.style.display = 'none'; }
  })(t0);
}

// ---------- Arranque ----------
window.addEventListener('resize', () => { ajustarCuadricula(); colocarLetras(); });
pintarPortada();
if (!S.bienvenida && PERF.activo !== 'p0') {
  modal({
    titulo: `⚽ ¡Bienvenido, ${JUGADOR.nombre}!`,
    texto: 'Une las letras de la rueda, encuentra la palabra estrella de cada nivel y llena tu álbum de figuritas.',
    botones: [{ txt: '¡A jugar!', clase: 'oro', fn: () => { S.bienvenida = true; guardar(); premioDiario(); } }]
  });
} else if (!S.bienvenida) {
  modal({
    titulo: `⚽ ¡Hola, ${T.para}!`,
    html: ((T.dedicatoria || {}).foto ? `<img class="foto-bienvenida" src="${esc(T.dedicatoria.foto)}" alt="">` : '') +
      esc((T.dedicatoria && T.dedicatoria.bienvenida) || `Este juego es para ti, ${T.para}.`),
    botones: [{ txt: '¡A jugar!', clase: 'oro', fn: () => { S.bienvenida = true; guardar(); premioDiario(); } }]
  });
} else premioDiario();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
})();
