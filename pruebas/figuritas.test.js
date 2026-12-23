// Valida figuritas.js: el dibujo de cada camiseta y las páginas del álbum.
const test = require('node:test');
const assert = require('node:assert/strict');
const Figurita = require('../figuritas.js');
const L = require('../camisetas.js');

const jugador = (extra) => ({ n: 'Román Riquelme', cam: 'Riquelme', c: 'boca', num: 10, desde: 1996, ...extra });
const cuenta = (s, parte) => s.split(parte).length - 1;
const etiqueta = (s, texto) => s.match(new RegExp(`<text [^>]*font-family="Cinzel[^>]*>${texto}</text>`))[0];

test('camiseta de Boca: nombre, número y franja, sin imágenes', () => {
  const s = Figurita.camiseta(jugador(), 5);
  assert.ok(s.includes('viewBox="0 0 150 200"'));
  assert.ok(s.includes('RIQUELME'));
  assert.ok(s.includes('>10<'));
  assert.ok(s.includes('>5<'));
  assert.ok(s.includes('#f2c230'));
  assert.ok(!s.includes('<image'));
  assert.ok(!s.includes('LEYENDA'));
});

test('sin cam, la espalda lleva la última palabra del nombre', () => {
  const s = Figurita.camiseta(jugador({ n: 'Martín Palermo', cam: undefined }), 1);
  assert.ok(s.includes('>PALERMO</text>'));
});

test('camiseta del Barça y camiseta partida de «ambos»', () => {
  assert.ok(Figurita.camiseta(jugador({ c: 'barca' }), 1).includes('#8c1d40'));
  const s = Figurita.camiseta(jugador({ c: 'ambos' }), 1);
  assert.ok(s.includes('#1d47a8'));
  assert.ok(s.includes('#8c1d40'));
  assert.ok(s.includes('#f2c230'));
});

test('dorada: lisa, sin colores de club', () => {
  for (const c of ['boca', 'barca', 'ambos']) {
    const s = Figurita.camiseta(jugador({ c, dorada: true }), 10);
    assert.ok(s.includes('url(#oro'), c);
    assert.ok(s.includes('fill="#12245a"'), c);
    assert.ok(!s.includes('#f2c230'), c);
    assert.ok(!s.includes('#8c1d40'), c);
  }
});

test('dorada: línea de leyenda según el club', () => {
  const linea = (c) => Figurita.camiseta(jugador({ c, dorada: true }), 10);
  assert.ok(linea('boca').includes('>LEYENDA · BOCA</text>'));
  assert.ok(linea('barca').includes('>LEYENDA · BARÇA</text>'));
  assert.ok(linea('ambos').includes('>LEYENDA · BOCA Y BARÇA</text>'));
});

test('sin dorsal lleva una estrella', () => {
  const s = Figurita.camiseta(jugador({ num: undefined }), 1);
  assert.ok(s.includes('M75 108'));
  assert.ok(!s.includes('font-size="40"'));
});

test('los textos van escapados', () => {
  const s = Figurita.camiseta(jugador({ n: 'Tom & "Jerry"', cam: undefined }), 1);
  assert.ok(s.includes('&amp;'));
  assert.ok(s.includes('&quot;'));
  assert.ok(!s.includes('& "'));
  assert.equal(cuenta(s, '<svg'), 1);
  assert.equal(cuenta(s, '</svg>'), 1);
});

test('tamaño de la etiqueta según el largo del nombre', () => {
  for (const [largo, tam] of [[9, 13], [10, 11], [12, 11], [13, 9], [16, 9], [17, 8], [20, 8]]) {
    const n = 'A'.repeat(largo);
    const s = Figurita.camiseta(jugador({ n, cam: 'X' }), 1);
    assert.ok(etiqueta(s, n).includes(`font-size="${tam}"`), `${largo} letras`);
  }
});

test('los nombres muy largos se ajustan al ancho de la etiqueta', () => {
  for (const [largo, ajusta] of [[18, false], [19, true], [20, true]]) {
    const n = 'A'.repeat(largo);
    const s = Figurita.camiseta(jugador({ n, cam: 'X' }), 1);
    assert.equal(etiqueta(s, n).includes('textLength="114"'), ajusta, `${largo} letras`);
  }
});

test('dos figuritas no comparten ids', () => {
  const ids = (s) => [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const a = ids(Figurita.camiseta(jugador(), 1));
  const b = ids(Figurita.camiseta(jugador(), 1));
  assert.ok(a.every((id) => !b.includes(id)));
});

test('páginas del álbum', () => {
  const paginas = Figurita.paginas(L);
  assert.equal(paginas[0].titulo, 'Leyendas');
  assert.equal(paginas[0].sub, 'Figuritas doradas');
  // Leyendas: en orden de nivel (10, 20, … 250), para leerse como una escalera
  assert.deepEqual(paginas[0].items, Array.from({ length: 25 }, (_, k) => k * 10 + 9));
  const todos = paginas.flatMap((p) => p.items).sort((a, b) => a - b);
  assert.deepEqual(todos, L.map((_, i) => i));
  const epocas = ['1940–1969', '1970–1989', '1990–2009', '2010–hoy'];
  assert.deepEqual(paginas.slice(1).map((p) => `${p.titulo} ${p.sub}`), [
    ...['1905–1939', ...epocas].map((e) => `Boca Juniors ${e}`),
    ...['1899–1939', ...epocas].map((e) => `FC Barcelona ${e}`)
  ]);
  for (const p of paginas.slice(1)) {
    assert.ok(p.items.length > 0, p.titulo);
    const orden = [...p.items].sort((a, b) => L[a].desde - L[b].desde || a - b);
    assert.deepEqual(p.items, orden, `${p.titulo} ${p.sub}`);
  }
});

test('las páginas vacías se omiten', () => {
  const paginas = Figurita.paginas([jugador({ desde: 1975 })]);
  assert.deepEqual(paginas, [{ titulo: 'Boca Juniors', sub: '1970–1989', items: [0] }]);
});

test('próxima dorada', () => {
  assert.equal(Figurita.proximaDorada(0, L), 10);
  assert.equal(Figurita.proximaDorada(9, L), 10);
  assert.equal(Figurita.proximaDorada(10, L), 20);
  assert.equal(Figurita.proximaDorada(250, L), null);
});

test('los apellidos largos se ajustan al cuerpo de la camiseta', () => {
  const espalda = (cam) => Figurita.camiseta(jugador({ cam }), 1).match(new RegExp(`<text [^>]*>${cam}</text>`))[0];
  assert.ok(espalda('ARRUABARRENA').includes('textLength="62" lengthAdjust="spacingAndGlyphs"'));
  assert.ok(!espalda('RIQUELME').includes('textLength'));
});
