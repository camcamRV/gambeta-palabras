// =====================================================================
//  MÚSICA DE FONDO: una melodía tranquila generada con Web Audio, sin archivos.
//  Do mayor, 66 pulsos por minuto, 8 compases (Do, Do, Lam, Lam, Fa, Fa, Sol, Sol)
//  que se repiten sin cortes (unos 29 segundos).
//
//  Musica.encender()  → empieza con un fundido suave (llamar después de un toque:
//                       los celulares no dejan sonar audio antes).
//  Musica.apagar()    → se apaga con un fundido.
//  Musica.secuencia() → las notas de una vuelta (para las pruebas).
// =====================================================================
(function (r) {
'use strict';

const PULSO = 60 / 66;            // segundos por negra
const CORCHEA = PULSO / 2;
const COMPAS = PULSO * 4;
const VUELTA = COMPAS * 8;
const VOLUMEN = 0.06;

// Melodía en corcheas (número MIDI; null = silencio), un renglón por compás.
const MELODIA = [
  [76, null, 79, null, 84, null, 79, null],
  [81, null, 79, null, 76, null, null, null],
  [76, null, 72, null, 76, null, 81, null],
  [79, null, 76, null, null, null, null, null],
  [77, null, 81, null, 84, null, 81, null],
  [79, null, 77, null, 76, null, null, null],
  [74, null, 79, null, 83, null, 79, null],
  [77, null, 74, null, 71, null, null, null]
];
// Acordes: notas del arpegio (una por negra) y la nota del bajo.
const ACORDES = [
  { arpegio: [60, 64, 67, 64], bajo: 48 },
  { arpegio: [60, 64, 67, 64], bajo: 48 },
  { arpegio: [57, 60, 64, 60], bajo: 45 },
  { arpegio: [57, 60, 64, 60], bajo: 45 },
  { arpegio: [53, 57, 60, 57], bajo: 41 },
  { arpegio: [53, 57, 60, 57], bajo: 41 },
  { arpegio: [55, 59, 62, 59], bajo: 43 },
  { arpegio: [55, 59, 62, 59], bajo: 43 }
];

// Todas las notas de una vuelta: { t (segundos desde el inicio), midi, dur, vol, tipo }
function secuencia() {
  const notas = [];
  for (let c = 0; c < 8; c++) {
    const t0 = c * COMPAS;
    MELODIA[c].forEach((m, i) => { if (m !== null) notas.push({ t: t0 + i * CORCHEA, midi: m, dur: 1.4, vol: 0.55, tipo: 'melodia' }); });
    ACORDES[c].arpegio.forEach((m, i) => notas.push({ t: t0 + i * PULSO, midi: m, dur: 1.1, vol: 0.22, tipo: 'arpegio' }));
    [0, 2].forEach(p => notas.push({ t: t0 + p * PULSO, midi: ACORDES[c].bajo, dur: PULSO * 1.8, vol: 0.4, tipo: 'bajo' }));
  }
  return notas.sort((a, b) => a.t - b.t);
}

const hz = m => 440 * Math.pow(2, (m - 69) / 12);

let ctx = null, salida = null, reloj = null, inicio = 0, proxima = 0, encendida = false;
const NOTAS = secuencia();

function preparar() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  salida = ctx.createGain();
  salida.gain.value = 0.0001;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass'; filtro.frequency.value = 2400;
  // Un eco suave para que suene con más aire
  const eco = ctx.createDelay(1), vuelta = ctx.createGain(), mezcla = ctx.createGain();
  eco.delayTime.value = 0.34; vuelta.gain.value = 0.28; mezcla.gain.value = 0.35;
  salida.connect(filtro);
  filtro.connect(ctx.destination);
  filtro.connect(eco); eco.connect(vuelta); vuelta.connect(eco); eco.connect(mezcla); mezcla.connect(ctx.destination);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (encendida) ctx.resume();
  });
}

// Sonido suave tipo caja de música / guitarra: ataque rápido y caída larga
function tocar(n, t) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = n.tipo === 'bajo' ? 'sine' : 'triangle';
  o.frequency.value = hz(n.midi);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(n.vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
  o.connect(g).connect(salida);
  o.start(t); o.stop(t + n.dur + 0.05);
}

// Programa las notas de los próximos segundos (se llama cada 200 ms)
function programar() {
  const hasta = ctx.currentTime + 1.2;
  while (true) {
    const vuelta = Math.floor(proxima / NOTAS.length), n = NOTAS[proxima % NOTAS.length];
    const t = inicio + vuelta * VUELTA + n.t;
    if (t > hasta) break;
    if (t >= ctx.currentTime - 0.05) tocar(n, t);
    proxima++;
  }
}

function encender() {
  try {
    preparar();
    if (ctx.state === 'suspended') ctx.resume();
    if (encendida) return;
    encendida = true;
    inicio = ctx.currentTime + 0.1; proxima = 0;
    salida.gain.cancelScheduledValues(ctx.currentTime);
    salida.gain.setValueAtTime(Math.max(salida.gain.value, 0.0001), ctx.currentTime);
    salida.gain.exponentialRampToValueAtTime(VOLUMEN, ctx.currentTime + 2.5);
    programar();
    reloj = setInterval(programar, 200);
  } catch (e) {}
}

function apagar() {
  if (!ctx || !encendida) return;
  encendida = false;
  clearInterval(reloj); reloj = null;
  salida.gain.cancelScheduledValues(ctx.currentTime);
  salida.gain.setValueAtTime(Math.max(salida.gain.value, 0.0001), ctx.currentTime);
  salida.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
}

const api = { encender, apagar, secuencia, VUELTA, VOLUMEN, get encendida() { return encendida; } };
if (typeof module === 'object' && module.exports) module.exports = api; else r.Musica = api;
})(typeof self !== 'undefined' ? self : this);
