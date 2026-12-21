// Genera niveles.js a partir de tema.js y diccionario.js
// Uso:  npm run niveles
'use strict';
const fs = require('fs');
const path = require('path');
const Motor = require('../motor.js');
const TEMA = require('../tema.js');
const DIC = require('../diccionario.js');

const lista = s => String(s || '').split(/\s+/).map(Motor.norm).filter(Boolean);

const tema = new Set(lista(TEMA.palabrasTema));
TEMA.sagas.forEach(s => s.capitulos.forEach(c => lista(c.semillas).forEach(w => tema.add(w))));
const temaArr = [...tema];
const DICSET = new Set(DIC);

const niveles = [], vistas = new Set(), avisos = [];
let cap = 0;
TEMA.sagas.forEach((saga, si) => {
  saga.capitulos.forEach((c, ci) => {
    const semillas = lista(c.semillas).filter(w => {
      if (vistas.has(w)) { avisos.push(`"${w}" está repetida; se usa solo la primera vez`); return false; }
      if (w.length < 4 || w.length > 9) { avisos.push(`"${w}" debe tener de 4 a 9 letras`); return false; }
      vistas.add(w); return true;
    });
    // Dentro de cada capítulo, de más corta a más larga
    semillas.sort((a, b) => a.length - b.length);
    let enCapitulo = 0;
    for (const semilla of semillas) {
      const n = niveles.length;
      const base = Math.round(semilla.length * 0.8) + Math.floor(n / 60);
      const probar = letras => {
        let nivel = null;
        for (const [objetivo, limiteComun] of [[base, 9000], [base, 16000], [base - 1, 25000]]) {
          nivel = Motor.generarNivel({
            semilla, letras, numero: n + 1, dic: DIC, tema: temaArr,
            objetivo: Math.max(3, Math.min(9, objetivo)), limiteComun
          });
          if (nivel && nivel.grid.length >= Math.min(4, Math.max(3, base))) break;
        }
        return nivel;
      };
      let nivel = probar(semilla);
      // Pocas palabras: probamos añadiendo 1 o 2 letras a la rueda
      if (!nivel || nivel.grid.length < 4) {
        const extra = ['A', 'E', 'O', 'S', 'R', 'N', 'L', 'I'];
        const opciones = [...extra, ...extra.flatMap((a, i) => extra.slice(i).map(b => a + b))]
          .filter(e => semilla.length + e.length <= 9);
        for (const e of opciones) {
          const otro = probar(semilla + e);
          const n1 = nivel ? nivel.grid.length : 0, n2 = otro ? otro.grid.length : 0;
          if (n2 > n1 + (e.length - 1)) nivel = otro;
          if (nivel && nivel.grid.length >= 4) break;
        }
        if (nivel && nivel.letras.length > semilla.length) avisos.push(`"${semilla}" usa letras extra: ${nivel.letras}`);
      }
      if (!nivel || nivel.grid.length < 3) { avisos.push(`"${semilla}" no da suficientes palabras; se omite`); continue; }
      niveles.push({
        s: si, k: cap, w: semilla, l: nivel.letras, f: nivel.filas, c: nivel.cols,
        g: nivel.grid,
        // Las palabras del diccionario se aceptan solas; aquí solo van las del tema que no están en él
        x: nivel.extras.filter(w => !DICSET.has(w))
      });
      enCapitulo++;
    }
    if (!enCapitulo) avisos.push(`El capítulo "${c.titulo}" quedó sin niveles`);
    cap++;
  });
});

const salida = '// Generado por herramientas/generar-niveles.js a partir de tema.js. No editar a mano.\n' +
  'window.NIVELES = ' + JSON.stringify(niveles) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'niveles.js'), salida);

avisos.forEach(a => console.warn('Aviso:', a));
const palabras = niveles.reduce((t, n) => t + n.g.length, 0);
console.log(`niveles.js: ${niveles.length} niveles, ${palabras} palabras en crucigramas`);
if (process.argv.includes('--detalle')) {
  niveles.forEach((n, i) => console.log(String(i + 1).padStart(3), n.l.padEnd(10), `${n.c}x${n.f}`, n.g.map(g => g[0] + (g[4] ? '*' : '')).join(' ')));
}
