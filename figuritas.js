// =====================================================================
//  FIGURITAS: dibuja cada figurita del álbum en SVG (sin escudos ni logos).
//  Figurita.svg({ t, d, k, foto }, tema, numero) → texto SVG de 150 × 200.
//  tema: 'boca' | 'barca' | 'cancha' | 'dorada' | 'especial'
// =====================================================================
(function (r) {
'use strict';
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
let uid = 0;

const PALETA = {
  boca:     { a: '#0f2a6e', b: '#1d47a8', acento: '#f2c230' },
  barca:    { a: '#14275e', b: '#8c1d40', acento: '#f2c230' },
  cancha:   { a: '#1d6b35', b: '#2f8f47', acento: '#ffffff' },
  dorada:   { a: '#12245a', b: '#24418f', acento: '#f6dc93' },
  especial: { a: '#5a1f6e', b: '#c2416b', acento: '#ffd27a' }
};

// ---------- Fondos ----------
function estrellas(color, n) {
  let s = '', x = 7;
  for (let i = 0; i < n; i++) {
    x = (x * 37 + 11) % 97;
    const cx = 8 + (x * 1.43) % 134, cy = 8 + ((x * 7 + i * 29) % 184), t = 1 + (i % 3) * .8;
    s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${t}" fill="${color}" opacity="${.25 + (i % 4) * .15}"/>`;
  }
  return s;
}
function fondo(tema, p, id) {
  if (tema === 'boca') return `<rect width="150" height="200" fill="url(#g${id})"/>
    <rect y="78" width="150" height="34" fill="${p.acento}" opacity=".9"/>
    <rect width="150" height="200" fill="url(#brillo${id})"/>`;
  if (tema === 'barca') {
    let s = '';
    for (let i = 0; i < 6; i++) s += `<rect x="${i * 25}" width="25" height="200" fill="${i % 2 ? p.b : p.a}"/>`;
    return s + `<rect width="150" height="200" fill="url(#brillo${id})"/>`;
  }
  if (tema === 'cancha') {
    let s = `<rect width="150" height="200" fill="${p.a}"/>`;
    for (let i = 0; i < 8; i++) s += `<rect y="${i * 25}" width="150" height="12.5" fill="${p.b}"/>`;
    return s + `<g fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2">
      <rect x="10" y="10" width="130" height="180"/><line x1="10" y1="100" x2="140" y2="100"/>
      <circle cx="75" cy="100" r="22"/><rect x="40" y="10" width="70" height="28"/><rect x="40" y="162" width="70" height="28"/></g>`;
  }
  return `<rect width="150" height="200" fill="url(#g${id})"/>` + estrellas(p.acento, tema === 'especial' ? 14 : 18);
}

// ---------- Camiseta (jugadores) ----------
const CAMISETA = 'M47 58 L63 50 Q75 58 87 50 L103 58 L118 80 L104 90 L101 86 L101 150 L49 150 L49 86 L46 90 L32 80 Z';
function camiseta(tema, nombre, numero, id, lisa) {
  let tela;
  if (tema === 'barca') {
    tela = '';
    for (let i = 0; i < 7; i++) tela += `<rect x="${32 + i * 13}" y="48" width="13" height="104" fill="${i % 2 ? '#8c1d40' : '#1d47a8'}"/>`;
  } else if (tema === 'cancha') {
    tela = `<rect x="30" y="48" width="90" height="104" fill="#f4f4f4"/><rect x="30" y="48" width="90" height="10" fill="#2f8f47"/>`;
  } else {
    tela = `<rect x="30" y="48" width="90" height="104" fill="#1d47a8"/><rect x="30" y="92" width="90" height="16" fill="#f2c230"/>`;
  }
  const tinta = tema === 'cancha' ? '#12245a' : '#fff';
  const corto = String(nombre).toUpperCase();
  const tamN = corto.length > 9 ? 8 : corto.length > 7 ? 9.5 : 11;
  return `<defs><clipPath id="cam${id}"><path d="${CAMISETA}"/></clipPath></defs>
    <g filter="url(#sombra${id})"><g clip-path="url(#cam${id})">${tela}
      <path d="M63 50 Q75 62 87 50" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="4"/></g>
      <path d="${CAMISETA}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/></g>
    <text x="75" y="76" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="${tamN}" fill="${tinta}" letter-spacing="1">${esc(corto)}</text>
    ${lisa ? '' : numero
      ? `<text x="75" y="134" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="40" fill="${tinta}" stroke="rgba(0,0,0,.3)" stroke-width="1">${esc(numero)}</text>`
      : `<path d="M75 108 l5 10 11 1.5 -8 7.5 2 11 -10 -5.5 -10 5.5 2 -11 -8 -7.5 11 -1.5z" fill="${tinta}" opacity=".9"/>`}`;
}

// ---------- Íconos ----------
const O = '#f6dc93';
const ICONOS = {
  pelota: `<circle cx="75" cy="95" r="36" fill="#fff" stroke="#12245a" stroke-width="3"/>
    <path d="M75 76 l13 9 -5 15 h-16 l-5 -15z" fill="#12245a"/>
    <path d="M75 59 v17 M88 85 l18 -6 M83 100 l10 15 M67 100 l-10 15 M62 85 l-18 -6" stroke="#12245a" stroke-width="3"/>`,
  copa: `<path d="M52 56 h46 v14 q0 30 -23 36 q-23 -6 -23 -36z" fill="${O}" stroke="#9c7424" stroke-width="2.5"/>
    <path d="M52 62 q-16 0 -14 14 q2 12 18 14 M98 62 q16 0 14 14 q-2 12 -18 14" fill="none" stroke="${O}" stroke-width="5"/>
    <rect x="70" y="106" width="10" height="16" fill="${O}"/><rect x="56" y="122" width="38" height="12" rx="2" fill="#9c7424"/>
    <rect x="50" y="134" width="50" height="8" rx="2" fill="${O}"/><path d="M75 66 l4 8 9 1 -7 6 2 9 -8 -4 -8 4 2 -9 -7 -6 9 -1z" fill="#fff" opacity=".85"/>`,
  estadio: `<ellipse cx="75" cy="100" rx="56" ry="30" fill="#12245a" stroke="${O}" stroke-width="3"/>
    <ellipse cx="75" cy="100" rx="44" ry="21" fill="#e9e3d0" opacity=".25"/><ellipse cx="75" cy="102" rx="34" ry="14" fill="#2f8f47"/>
    <path d="M45 102 h60 M75 89 v26" stroke="#fff" stroke-width="1.5" opacity=".8"/><circle cx="75" cy="102" r="5" fill="none" stroke="#fff" stroke-width="1.5"/>
    <path d="M28 70 v-14 M122 70 v-14" stroke="${O}" stroke-width="3"/><rect x="22" y="48" width="12" height="8" fill="#fff"/><rect x="116" y="48" width="12" height="8" fill="#fff"/>`,
  ciudad: `<path d="M30 140 v-40 h14 v-18 h12 v28 h10 v-46 h18 v30 h10 v-20 h14 v34 h12 v32z" fill="#12245a" stroke="${O}" stroke-width="2.5"/>
    <g fill="${O}" opacity=".9"><rect x="70" y="72" width="4" height="5"/><rect x="78" y="72" width="4" height="5"/><rect x="70" y="84" width="4" height="5"/><rect x="78" y="84" width="4" height="5"/><rect x="48" y="90" width="4" height="5"/><rect x="98" y="96" width="4" height="5"/><rect x="112" y="108" width="4" height="5"/></g>
    <circle cx="108" cy="60" r="9" fill="${O}"/>`,
  tarjeta: `<rect x="44" y="58" width="36" height="52" rx="4" fill="#f2c230" transform="rotate(-12 62 84)" stroke="#fff" stroke-width="2"/>
    <rect x="70" y="66" width="36" height="52" rx="4" fill="#d62f2f" transform="rotate(10 88 92)" stroke="#fff" stroke-width="2"/>`,
  silbato: `<path d="M42 92 a22 22 0 1 0 44 0 h22 v-16 h-44 a22 22 0 0 0 -22 16z" fill="#e9eef7" stroke="#12245a" stroke-width="3"/>
    <circle cx="64" cy="92" r="8" fill="#12245a"/><path d="M108 76 q14 -8 18 -22" fill="none" stroke="${O}" stroke-width="3"/>
    <path d="M100 58 l6 -8 M112 64 l9 -3 M93 54 l1 -9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  bombo: `<ellipse cx="75" cy="78" rx="36" ry="12" fill="#e9eef7" stroke="#12245a" stroke-width="3"/>
    <path d="M39 78 v36 q36 20 72 0 v-36 q-36 22 -72 0z" fill="#1d47a8" stroke="#12245a" stroke-width="3"/>
    <path d="M39 90 q36 20 72 0 M39 102 q36 20 72 0" fill="none" stroke="#f2c230" stroke-width="4"/>
    <path d="M50 52 l22 22 M100 52 l-22 22" stroke="${O}" stroke-width="4" stroke-linecap="round"/><circle cx="48" cy="50" r="5" fill="#fff"/><circle cx="102" cy="50" r="5" fill="#fff"/>`,
  bandera: `<path d="M48 50 v92" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 54 q20 -8 34 0 t34 0 v40 q-17 -8 -34 0 t-34 0z" fill="#1d47a8" stroke="#fff" stroke-width="2"/>
    <path d="M50 70 q20 -8 34 0 t34 0 v10 q-17 -8 -34 0 t-34 0z" fill="#f2c230"/>`,
  barco: `<path d="M30 112 h90 l-14 20 h-62z" fill="#12245a" stroke="${O}" stroke-width="2.5"/>
    <rect x="58" y="88" width="34" height="24" fill="#e9eef7"/><rect x="66" y="66" width="10" height="22" fill="#d62f2f"/><rect x="66" y="66" width="10" height="5" fill="#12245a"/>
    <path d="M100 74 v38" stroke="#fff" stroke-width="2"/><rect x="100" y="76" width="18" height="12" fill="#1d47a8"/><path d="M100 81 h18 M106 76 v12" stroke="#f2c230" stroke-width="3"/>
    <path d="M24 142 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#9fd0ff" stroke-width="3"/>`,
  casas: `<g stroke="#12245a" stroke-width="2">
    <path d="M28 140 v-46 l14 -12 14 12 v46z" fill="#e8475f"/><path d="M56 140 v-58 l16 -14 16 14 v58z" fill="#f2c230"/>
    <path d="M88 140 v-40 l14 -12 14 12 v40z" fill="#2f8f47"/><path d="M116 140 v-50 l8 -8 8 8 v50z" fill="#1d47a8"/></g>
    <g fill="#fff" opacity=".9"><rect x="36" y="100" width="12" height="10"/><rect x="66" y="90" width="12" height="10"/><rect x="66" y="112" width="12" height="10"/><rect x="96" y="106" width="12" height="10"/><rect x="120" y="98" width="8" height="10"/></g>
    <g fill="#12245a"><rect x="38" y="122" width="8" height="18"/><rect x="68" y="128" width="8" height="12"/><rect x="98" y="124" width="8" height="16"/></g>`,
  arco: `<path d="M30 130 v-62 h90 v62" fill="none" stroke="#fff" stroke-width="5"/>
    <g stroke="#fff" stroke-opacity=".45" stroke-width="1.5"><path d="M42 70 v58 M54 70 v58 M66 70 v58 M78 70 v58 M90 70 v58 M102 70 v58 M114 70 v58"/><path d="M32 80 h86 M32 92 h86 M32 104 h86 M32 116 h86"/></g>
    <circle cx="96" cy="112" r="12" fill="#fff" stroke="#12245a" stroke-width="2"/><path d="M96 105 l6 4 -2 7 h-8 l-2 -7z" fill="#12245a"/>
    <path d="M22 136 h106" stroke="#fff" stroke-width="3"/>`,
  botin: `<path d="M36 74 q8 -4 16 0 l14 28 q20 0 40 8 q12 6 10 16 h-80 q-6 -26 0 -52z" fill="#12245a" stroke="${O}" stroke-width="3"/>
    <path d="M44 80 l10 4 M46 88 l11 4 M48 96 l11 4" stroke="#fff" stroke-width="2.5"/>
    <path d="M60 112 l24 2 q14 2 26 6" fill="none" stroke="#f2c230" stroke-width="4"/>
    <g fill="${O}"><rect x="42" y="126" width="6" height="7"/><rect x="62" y="126" width="6" height="7"/><rect x="84" y="126" width="6" height="7"/><rect x="104" y="126" width="6" height="7"/></g>
    <circle cx="112" cy="70" r="13" fill="#fff" stroke="#12245a" stroke-width="2"/><path d="M112 62 l7 5 -3 8 h-8 l-3 -8z" fill="#12245a"/>`,
  estrella: `<path d="M75 50 l12 26 28 3 -21 19 6 28 -25 -15 -25 15 6 -28 -21 -19 28 -3z" fill="${O}" stroke="#9c7424" stroke-width="2.5"/>
    <path d="M75 64 l6 13 14 1.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  corazon: `<path d="M75 136 q-44 -28 -44 -58 q0 -22 22 -22 q14 0 22 14 q8 -14 22 -14 q22 0 22 22 q0 30 -44 58z" fill="#e8475f" stroke="#fff" stroke-width="3"/>
    <path d="M52 74 q2 -8 10 -9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
  mapa: `<path d="M32 66 l28 -10 30 10 28 -10 v74 l-28 10 -30 -10 -28 10z" fill="#e9e3d0" stroke="${O}" stroke-width="2.5"/>
    <path d="M60 56 v74 M90 66 v74" stroke="#9c7424" stroke-width="1.5" opacity=".6"/>
    <path d="M38 112 q20 -14 40 -2 t36 -10" fill="none" stroke="#1d47a8" stroke-width="4"/>
    <path d="M78 104 c-12 -14 -14 -20 -14 -26 a14 14 0 0 1 28 0 c0 6 -2 12 -14 26z" fill="#d62f2f" stroke="#fff" stroke-width="2"/><circle cx="78" cy="78" r="5" fill="#fff"/>`,
  nota: `<path d="M62 120 v-58 l42 -10 v56" fill="none" stroke="${O}" stroke-width="5"/>
    <ellipse cx="54" cy="122" rx="12" ry="9" fill="${O}"/><ellipse cx="96" cy="110" rx="12" ry="9" fill="${O}"/>
    <path d="M62 72 l42 -10" stroke="${O}" stroke-width="7"/>`,
  libro: `<path d="M75 66 q-18 -10 -40 -6 v68 q22 -4 40 6 q18 -10 40 -6 v-68 q-22 -4 -40 6z" fill="#e9e3d0" stroke="${O}" stroke-width="3"/>
    <path d="M75 66 v68" stroke="#9c7424" stroke-width="2"/>
    <path d="M44 76 q12 -2 22 2 M44 88 q12 -2 22 2 M44 100 q12 -2 22 2 M84 78 q10 -4 22 -2 M84 90 q10 -4 22 -2 M84 102 q10 -4 22 -2" fill="none" stroke="#12245a" stroke-width="2" opacity=".55"/>`,
  dt: `<rect x="44" y="54" width="62" height="84" rx="6" fill="#2f8f47" stroke="${O}" stroke-width="3"/>
    <rect x="64" y="48" width="22" height="10" rx="3" fill="${O}"/>
    <g stroke="#fff" stroke-width="2" fill="none" opacity=".8"><rect x="52" y="64" width="46" height="66"/><line x1="52" y1="97" x2="98" y2="97"/><circle cx="75" cy="97" r="8"/></g>
    <g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M58 74 l6 6 M64 74 l-6 6 M86 112 l6 6 M92 112 l-6 6"/></g>
    <circle cx="88" cy="78" r="4" fill="none" stroke="#f2c230" stroke-width="3"/><circle cx="62" cy="116" r="4" fill="none" stroke="#f2c230" stroke-width="3"/>
    <path d="M66 80 q14 4 18 26" fill="none" stroke="#f2c230" stroke-width="2" stroke-dasharray="4 3"/>`
};

function svg(g, tema, numero) {
  const id = ++uid;
  const p = PALETA[tema] || PALETA.dorada;
  const k = String(g.k || '');
  const tipo = k.split(':')[0], num = k.split(':')[1];
  const nombre = g.t;
  const tamT = nombre.length > 12 ? 9 : nombre.length > 9 ? 11 : 13;
  const conImg = tipo === 'img' || tipo === 'foto';
  // Las ilustraciones de Firefly (fig-*.jpg) llevan el marco del equipo; las demás, marco dorado.
  const dorada = conImg && !k.includes('/fig-');
  let base = fondo(tema, p, id), centro = '';
  if (conImg) {
    const src = tipo === 'foto' ? (g.foto || '') : k.slice(4);
    base = `<rect width="150" height="200" fill="#12245a"/><image href="${esc(src)}" x="0" y="0" width="150" height="200" preserveAspectRatio="xMidYMid slice"/>
      <rect width="150" height="200" fill="url(#vineta${id})"/>`;
  } else {
    const temaCam = tema === 'dorada' || tema === 'especial' ? 'boca' : tema;
    centro = `<circle cx="75" cy="98" r="58" fill="url(#halo${id})"/>` + (
      tipo === 'jugador' ? camiseta(temaCam, nombre.split(/\s+/).pop(), num, id)
      : tipo === 'camiseta' ? camiseta(temaCam, '', '', id, true)
      : `<g filter="url(#sombra${id})">${ICONOS[tipo] || ICONOS.pelota}</g>`);
  }
  return `<svg class="figu-svg" viewBox="0 0 150 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(nombre)}">
  <defs>
    <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.b}"/><stop offset="1" stop-color="${p.a}"/></linearGradient>
    <linearGradient id="brillo${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient>
    <linearGradient id="vineta${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></linearGradient>
    <linearGradient id="oro${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c9"/><stop offset=".45" stop-color="#e2b85a"/><stop offset="1" stop-color="#9c7424"/></linearGradient>
    <filter id="sombra${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-opacity=".4"/></filter>
    <radialGradient id="halo${id}"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <clipPath id="borde${id}"><rect x="6" y="6" width="138" height="188" rx="10"/></clipPath>
  </defs>
  <rect width="150" height="200" rx="14" fill="${dorada ? `url(#oro${id})` : conImg ? `url(#g${id})` : '#fff'}"/>
  <g clip-path="url(#borde${id})">${base}${centro}</g>
  <rect x="6" y="6" width="138" height="188" rx="10" fill="none" stroke="rgba(0,0,0,.25)"/>
  ${numero ? `<circle cx="24" cy="24" r="13" fill="rgba(10,20,55,.88)" stroke="${dorada ? '#f6dc93' : '#fff'}" stroke-width="2"/>
  <text x="24" y="28.5" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="${numero > 99 ? 10 : 12}" fill="#fff">${numero}</text>` : ''}
  ${dorada ? `<path d="M126 14 l3.5 7 7.5 1 -5.5 5 1.5 7.5 -7 -3.7 -7 3.7 1.5 -7.5 -5.5 -5 7.5 -1z" fill="#f6dc93" stroke="#9c7424" stroke-width="1"/>` : ''}
  <rect x="14" y="160" width="122" height="26" rx="6" fill="${dorada ? `url(#oro${id})` : 'rgba(10,20,55,.9)'}" stroke="${dorada ? '#fff3c9' : p.acento}" stroke-width="1.5"/>
  <text x="75" y="${(177.5 - (13 - tamT) / 3).toFixed(1)}" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="900" font-size="${tamT}" fill="${dorada ? '#12245a' : '#fff'}" letter-spacing=".5">${esc(nombre.toUpperCase())}</text>
</svg>`;
}

const api = { svg };
if (typeof module === 'object' && module.exports) module.exports = api; else r.Figurita = api;
})(typeof self !== 'undefined' ? self : this);
