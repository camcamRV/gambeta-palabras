// Valida camisetas.js: la lista de 252 figuritas de camisetas (una por nivel).
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../camisetas.js');

const APROBADAS = [
  'Maradona', 'Riquelme',
  'Palermo', 'Tevez', 'Rattín', 'Roma', 'Gatti', 'Marzolini', 'Varallo', 'Cherro', 'Barros Schelotto', 'Córdoba',
  'Messi', 'Cruyff', 'Kubala', 'Xavi', 'Iniesta', 'Puyol', 'Ronaldinho', 'Koeman', 'Samitier', 'Suárez',
  'Stoichkov', 'Busquets', 'Rivaldo'
];

const esDorada = (i) => i % 10 === 9 && i <= 249;
const textoCamiseta = (j) => j.cam || j.n.split(' ').pop();

test('hay 252 camisetas', () => {
  assert.equal(L.length, 252);
});

test('doradas exactas', () => {
  let total = 0;
  L.forEach((j, i) => {
    assert.equal(!!j.dorada, esDorada(i), `índice ${i} (${j.n})`);
    if (j.dorada) total++;
  });
  assert.equal(total, 25);
});

test('Messi, Riquelme y Maradona en su lugar', () => {
  assert.ok(L[99].n.includes('Messi'), L[99].n);
  assert.ok(L[199].n.includes('Riquelme'), L[199].n);
});

test('Maradona cierra en el nivel 250', () => {
  assert.ok(L[249].n.includes('Maradona'), L[249].n);
  assert.equal(L[249].c, 'ambos');
});

test('las 25 doradas son las aprobadas', () => {
  const doradas = L.filter((j) => j.dorada);
  for (const ap of APROBADAS) {
    const hay = doradas.filter((j) => j.n.includes(ap));
    assert.equal(hay.length, 1, `${ap} aparece ${hay.length} veces entre las doradas`);
  }
  for (const j of doradas) {
    assert.ok(APROBADAS.some((ap) => j.n.includes(ap)), `${j.n} no está aprobada`);
  }
});

test('campos válidos', () => {
  L.forEach((j, i) => {
    const q = `índice ${i} (${j.n})`;
    assert.ok(['boca', 'barca', 'ambos'].includes(j.c), q);
    assert.equal(typeof j.n, 'string', q);
    assert.ok(j.n.length >= 1 && j.n.length <= 20, `${q}: n tiene ${j.n.length}`);
    assert.ok(textoCamiseta(j).length <= 12, `${q}: camiseta «${textoCamiseta(j)}»`);
    if (j.cam !== undefined) assert.ok(typeof j.cam === 'string' && j.cam.length >= 1, q);
    if (j.num !== undefined) assert.ok(Number.isInteger(j.num) && j.num >= 1 && j.num <= 99, `${q}: num`);
    assert.ok(Number.isInteger(j.desde) && j.desde >= 1899 && j.desde <= 2026, `${q}: desde`);
    for (const k of ['anios', 'pos', 'pais', 'dato']) {
      assert.ok(typeof j[k] === 'string' && j[k].trim().length > 0, `${q}: ${k} vacío`);
    }
    assert.ok(j.dato.length <= 140, `${q}: dato tiene ${j.dato.length}`);
    assert.ok(!/\d+\s*(partidos|goles)/i.test(j.dato), `${q}: dato con estadística`);
  });
});

test('sin repetidos', () => {
  const vistos = new Set();
  for (const j of L) {
    assert.ok(!vistos.has(j.n), `repetido: ${j.n}`);
    vistos.add(j.n);
  }
});

test('reparto parejo', () => {
  const boca = L.filter((j) => j.c !== 'barca').length;
  const barca = L.filter((j) => j.c === 'barca').length;
  assert.ok(Math.abs(boca - barca) <= 12, `Boca ${boca} / Barça ${barca}`);
  for (let b = 0; b * 10 < L.length; b++) {
    const bloque = L.slice(b * 10, b * 10 + 10);
    assert.ok(bloque.some((j) => j.c === 'boca' || j.c === 'ambos'), `bloque ${b} sin Boca`);
    assert.ok(bloque.some((j) => j.c === 'barca' || j.c === 'ambos'), `bloque ${b} sin Barça`);
  }
});

test('épocas mezcladas', () => {
  let buenos = 0;
  for (let b = 0; b < 25; b++) {
    const bloque = L.slice(b * 10, b * 10 + 10);
    if (bloque.some((j) => j.desde < 1970) && bloque.some((j) => j.desde >= 1990)) buenos++;
  }
  assert.ok(buenos >= 20, `solo ${buenos} bloques mezclan épocas`);
});

test('hay una camiseta por cada nivel', () => {
  global.window = {};
  require('../niveles.js');
  const niveles = global.window.NIVELES;
  delete global.window;
  assert.equal(niveles.length, L.length);
});
