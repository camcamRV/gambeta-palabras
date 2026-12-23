// =====================================================================
//  FIGURITAS: dibuja cada camiseta del álbum en SVG (sin escudos, logos ni fotos).
//  Figurita.camiseta(jugador, numero) → texto SVG de 150 × 200.
//  Figurita.paginas(lista) → [{ titulo, sub, items }] (páginas del álbum).
//  Figurita.proximaDorada(avance, lista) → número de nivel o null.
//  El formato de cada jugador está en camisetas.js.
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
const ESTRELLA = 'M75 108 l5 10 11 1.5 -8 7.5 2 11 -10 -5.5 -10 5.5 2 -11 -8 -7.5 11 -1.5z';

function telaBoca() {
  return `<rect x="30" y="48" width="90" height="104" fill="#1d47a8"/><rect x="30" y="92" width="90" height="16" fill="#f2c230"/>`;
}
function telaBarca() {
  let s = '';
  for (let i = 0; i < 7; i++) s += `<rect x="${32 + i * 13}" y="48" width="13" height="104" fill="${i % 2 ? '#8c1d40' : '#1d47a8'}"/>`;
  return s;
}
// tema: 'boca' | 'barca' | 'ambos' (mitad y mitad) | 'oro' (lisa, para las Leyendas)
function tela(tema, id) {
  if (tema === 'oro') return `<rect x="30" y="48" width="90" height="104" fill="url(#oro${id})"/>`;
  if (tema === 'barca') return telaBarca();
  if (tema === 'ambos') return `<clipPath id="izq${id}"><rect x="30" y="48" width="45" height="104"/></clipPath>
    <clipPath id="der${id}"><rect x="75" y="48" width="45" height="104"/></clipPath>
    <g clip-path="url(#izq${id})">${telaBoca()}</g><g clip-path="url(#der${id})">${telaBarca()}</g>`;
  return telaBoca();
}
function prenda(tema, nombre, dorsal, id) {
  const tinta = tema === 'oro' ? '#12245a' : '#fff';
  const corto = String(nombre).toUpperCase();
  const tamN = corto.length > 9 ? 8 : corto.length > 7 ? 9.5 : 11;
  return `<defs><clipPath id="cam${id}"><path d="${CAMISETA}"/></clipPath></defs>
    <g filter="url(#sombra${id})"><g clip-path="url(#cam${id})">${tela(tema, id)}
      <path d="M63 50 Q75 62 87 50" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="4"/></g>
      <path d="${CAMISETA}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/></g>
    <text x="75" y="76" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="${tamN}" fill="${tinta}" letter-spacing="1"${corto.length > 9 ? ' textLength="62" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(corto)}</text>
    ${dorsal
      ? `<text x="75" y="134" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="40" fill="${tinta}" stroke="rgba(0,0,0,.3)" stroke-width="1">${esc(dorsal)}</text>`
      : `<path d="${ESTRELLA}" fill="${tinta}" opacity=".9"/>`}`;
}

// ---------- Figurita ----------
const LEYENDA = { boca: 'BOCA', barca: 'BARÇA', ambos: 'BOCA Y BARÇA' };

function camiseta(j, numero) {
  const id = ++uid;
  const dorada = !!j.dorada;
  const temaFondo = dorada || j.c === 'ambos' ? 'dorada' : j.c;
  const p = PALETA[temaFondo] || PALETA.dorada;
  const largo = j.n.length;
  const tamT = largo <= 9 ? 13 : largo <= 12 ? 11 : largo <= 16 ? 9 : 8;
  const espalda = j.cam || j.n.split(/\s+/).pop();
  return `<svg class="figu-svg" viewBox="0 0 150 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(j.n)}">
  <defs>
    <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.b}"/><stop offset="1" stop-color="${p.a}"/></linearGradient>
    <linearGradient id="brillo${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient>
    <linearGradient id="oro${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c9"/><stop offset=".45" stop-color="#e2b85a"/><stop offset="1" stop-color="#9c7424"/></linearGradient>
    <filter id="sombra${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-opacity=".4"/></filter>
    <radialGradient id="halo${id}"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <clipPath id="borde${id}"><rect x="6" y="6" width="138" height="188" rx="10"/></clipPath>
  </defs>
  <rect width="150" height="200" rx="14" fill="${dorada ? `url(#oro${id})` : '#fff'}"/>
  <g clip-path="url(#borde${id})">${fondo(temaFondo, p, id)}<circle cx="75" cy="98" r="58" fill="url(#halo${id})"/>${prenda(dorada ? 'oro' : j.c, espalda, j.num, id)}</g>
  <rect x="6" y="6" width="138" height="188" rx="10" fill="none" stroke="rgba(0,0,0,.25)"/>
  ${numero ? `<circle cx="24" cy="24" r="13" fill="rgba(10,20,55,.88)" stroke="${dorada ? '#f6dc93' : '#fff'}" stroke-width="2"/>
  <text x="24" y="28.5" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="${numero > 99 ? 10 : 12}" fill="#fff">${esc(numero)}</text>` : ''}
  ${dorada ? `<path d="M126 14 l3.5 7 7.5 1 -5.5 5 1.5 7.5 -7 -3.7 -7 3.7 1.5 -7.5 -5.5 -5 7.5 -1z" fill="#f6dc93" stroke="#9c7424" stroke-width="1"/>
  <text x="75" y="157.5" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="7" fill="${p.acento}" letter-spacing="1">LEYENDA · ${LEYENDA[j.c]}</text>` : ''}
  <rect x="14" y="160" width="122" height="26" rx="6" fill="${dorada ? `url(#oro${id})` : 'rgba(10,20,55,.9)'}" stroke="${dorada ? '#fff3c9' : p.acento}" stroke-width="1.5"/>
  <text x="75" y="${(177.5 - (13 - tamT) / 3).toFixed(1)}" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="900" font-size="${tamT}" fill="${dorada ? '#12245a' : '#fff'}" letter-spacing=".5"${largo > 18 ? ' textLength="114" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(j.n.toUpperCase())}</text>
</svg>`;
}

// ---------- Álbum ----------
// Cada época empieza donde termina la anterior y llega hasta «hasta» (incluido).
const EPOCAS = [
  { hasta: 1939 },
  { hasta: 1969, sub: '1940–1969' },
  { hasta: 1989, sub: '1970–1989' },
  { hasta: 2009, sub: '1990–2009' },
  { hasta: Infinity, sub: '2010–hoy' }
];
const CLUBES = [
  { titulo: 'Boca Juniors', clubes: ['boca', 'ambos'], primera: '1905–1939' },
  { titulo: 'FC Barcelona', clubes: ['barca'], primera: '1899–1939' }
];

function paginas(lista) {
  const orden = lista.map((_, i) => i).sort((a, b) => lista[a].desde - lista[b].desde || a - b);
  const todas = [{ titulo: 'Leyendas', sub: 'Figuritas doradas', items: lista.map((_, i) => i).filter(i => lista[i].dorada) }];
  for (const club of CLUBES) {
    const delClub = orden.filter(i => !lista[i].dorada && club.clubes.includes(lista[i].c));
    EPOCAS.forEach((e, k) => {
      const desde = k ? EPOCAS[k - 1].hasta : -Infinity;
      todas.push({
        titulo: club.titulo,
        sub: e.sub || club.primera,
        items: delClub.filter(i => lista[i].desde > desde && lista[i].desde <= e.hasta)
      });
    });
  }
  return todas.filter(pag => pag.items.length);
}

// Nivel (base 1) de la próxima dorada que falta conseguir.
function proximaDorada(avance, lista) {
  const i = lista.findIndex((j, k) => k >= avance && j.dorada);
  return i < 0 ? null : i + 1;
}

const api = { camiseta, paginas, proximaDorada };
if (typeof module === 'object' && module.exports) module.exports = api; else r.Figurita = api;
})(typeof self !== 'undefined' ? self : this);
