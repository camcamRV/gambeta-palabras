// =====================================================================
//  MÚSICA DE FONDO: una melodía alegre y liviana generada con Web Audio, sin archivos.
//  Do mayor, 112 pulsos por minuto, 16 compases (Do, Sol, Lam, Fa…) con bajo saltarín,
//  acordes cortos a contratiempo y percusión suave. Se repite sin cortes (unos 34 s).
//
//  Musica.encender()  → empieza con un fundido suave (llamar después de un toque:
//                       los celulares no dejan sonar audio antes).
//  Musica.apagar()    → se apaga con un fundido.
//  Musica.secuencia() → las notas de una vuelta (para las pruebas).
// =====================================================================
(function (r) {
'use strict';

const PULSO = 60 / 112;           // segundos por negra
const CORCHEA = PULSO / 2;
const COMPAS = PULSO * 4;
const COMPASES = 16;
const VUELTA = COMPAS * COMPASES;
const VOLUMEN = 0.06;

// Melodía en corcheas (número MIDI; null = silencio), un renglón por compás.
const _ = null;
const MELODIA = [
  [72, _, 76, 79, _, 76, 79, _], [79, _, 74, 79, _, 83, 81, 79],
  [76, _, 72, 76, _, 81, 79, 76], [77, _, _, 76, 74, _, 72, _],
  [72, _, 76, 79, _, 84, _, 79], [81, 79, _, 74, _, 79, _, _],
  [77, _, 81, _, 79, _, 77, 76], [74, _, 79, _, 71, _, 74, _],
  [84, _, 79, _, 76, 79, 84, _], [83, _, 79, _, 74, 79, 83, _],
  [81, _, 76, _, 72, 76, 81, _], [77, 79, 81, _, 84, _, 81, _],
  [79, _, 76, 79, 84, _, 79, _], [83, 81, 79, _, 74, _, 79, _],
  [81, _, 77, _, 79, _, 74, _], [74, _, 71, 74, 79, _, _, _]
];
// Acordes (notas del golpe a contratiempo), bajo (tónica y quinta)
const DO = { acorde: [60, 64, 67], bajo: [48, 55] };
const SOL = { acorde: [59, 62, 67], bajo: [43, 50] };
const LAM = { acorde: [57, 60, 64], bajo: [45, 52] };
const FA = { acorde: [57, 60, 65], bajo: [41, 48] };
const ACORDES = [DO, SOL, LAM, FA, DO, SOL, FA, SOL, DO, SOL, LAM, FA, DO, SOL, FA, SOL];

// Todas las notas de una vuelta: { t (segundos), midi (null en la percusión), dur, vol, tipo }
function secuencia() {
  const notas = [];
  for (let c = 0; c < COMPASES; c++) {
    const t0 = c * COMPAS, ac = ACORDES[c];
    MELODIA[c].forEach((m, i) => { if (m !== null) notas.push({ t: t0 + i * CORCHEA, midi: m, dur: 0.45, vol: 0.5, tipo: 'melodia' }); });
    [1, 3, 5, 7].forEach(i => ac.acorde.forEach(m => notas.push({ t: t0 + i * CORCHEA, midi: m, dur: 0.16, vol: 0.13, tipo: 'acorde' })));
    [0, 1, 2, 3].forEach(p => notas.push({ t: t0 + p * PULSO, midi: ac.bajo[p % 2], dur: 0.32, vol: 0.4, tipo: 'bajo' }));
    [0, 2].forEach(p => notas.push({ t: t0 + p * PULSO, midi: null, dur: 0.18, vol: 0.45, tipo: 'bombo' }));
    [1, 3, 5, 7].forEach(i => notas.push({ t: t0 + i * CORCHEA, midi: null, dur: 0.05, vol: 0.07, tipo: 'shaker' }));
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
  filtro.type = 'lowpass'; filtro.frequency.value = 3200;
  // Un eco suave para que suene con más aire
  const eco = ctx.createDelay(1), vuelta = ctx.createGain(), mezcla = ctx.createGain();
  eco.delayTime.value = CORCHEA * 1.5; vuelta.gain.value = 0.2; mezcla.gain.value = 0.25;
  salida.connect(filtro);
  filtro.connect(ctx.destination);
  filtro.connect(eco); eco.connect(vuelta); vuelta.connect(eco); eco.connect(mezcla); mezcla.connect(ctx.destination);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (encendida) ctx.resume();
  });
}

let ruido = null;
// Instrumentos: melodía tipo marimba, acordes cortitos, bajo redondo y percusión suave
function tocar(n, t) {
  const g = ctx.createGain();
  g.connect(salida);
  if (n.tipo === 'shaker') {
    if (!ruido) {
      ruido = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    src.buffer = ruido; f.type = 'highpass'; f.frequency.value = 6000;
    g.gain.setValueAtTime(n.vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
    src.connect(f).connect(g); src.start(t); src.stop(t + n.dur + 0.02);
    return;
  }
  const o = ctx.createOscillator();
  if (n.tipo === 'bombo') {
    o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + n.dur);
  } else {
    o.type = n.tipo === 'bajo' ? 'sine' : n.tipo === 'acorde' ? 'square' : 'triangle';
    o.frequency.value = hz(n.midi);
  }
  const pico = n.tipo === 'acorde' ? n.vol * 0.5 : n.vol;   // la onda cuadrada suena más fuerte
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pico, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
  o.connect(g);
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
