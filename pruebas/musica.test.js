const test = require('node:test');
const assert = require('node:assert/strict');
const Musica = require('../musica.js');

const DO_MAYOR = new Set([0, 2, 4, 5, 7, 9, 11]);

test('la vuelta dura entre 25 y 40 segundos', () => {
  assert.ok(Musica.VUELTA >= 25 && Musica.VUELTA <= 40, `dura ${Musica.VUELTA}`);
});

test('todas las notas son de Do mayor (menos la percusión) y entran en la vuelta', () => {
  const notas = Musica.secuencia();
  assert.ok(notas.length > 50);
  for (const n of notas) {
    assert.ok(['melodia', 'acorde', 'bajo', 'bombo', 'shaker'].includes(n.tipo), `tipo raro: ${n.tipo}`);
    if (n.midi !== null) assert.ok(DO_MAYOR.has(n.midi % 12), `nota fuera de escala: ${n.midi}`);
    assert.ok(n.t >= 0 && n.t < Musica.VUELTA, `nota fuera de tiempo: ${n.t}`);
    assert.ok(n.vol > 0 && n.vol <= 0.6);
  }
});

test('las notas están en orden y la melodía no es aguda de más', () => {
  const notas = Musica.secuencia();
  for (let i = 1; i < notas.length; i++) assert.ok(notas[i].t >= notas[i - 1].t);
  assert.ok(Math.max(...notas.filter(n => n.midi !== null).map(n => n.midi)) <= 84);
});

test('el volumen general es bajo', () => {
  assert.ok(Musica.VOLUMEN > 0 && Musica.VOLUMEN <= 0.1);
});

test('es alegre: tempo rápido y con percusión', () => {
  const notas = Musica.secuencia();
  assert.ok(notas.some(n => n.tipo === 'bombo') && notas.some(n => n.tipo === 'shaker'));
  const melodia = notas.filter(n => n.tipo === 'melodia');
  assert.ok(melodia.length / Musica.VUELTA > 2, 'al menos 2 notas de melodía por segundo');
});
