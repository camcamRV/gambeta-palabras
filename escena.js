// Fondos ilustrados (SVG) para cada saga: cielo, ciudad y un estadio.
// Si prefieres una foto propia, pon "fondo": "fotos/mi-fondo.jpg" en la saga dentro de tema.js.
(function () {
  'use strict';
  const P = {
    boca: {
      cielo: ['#3d5fa8', '#8f8fc0', '#f3b27a', '#f7c98b'], astro: '#fff2c4', brillo: '#ffd38a', noche: false,
      nube: '#ffe1c4', ciudad: '#8c7b93', ciudad2: '#6d6280', ventanas: '#ffe6b0',
      grada1: '#1d3d8f', grada2: '#f2c230', techo: '#132a66', casas: true, suelo: '#4f6b45'
    },
    barca: {
      cielo: ['#060d26', '#1a1748', '#4a1d5c', '#8a2b5c'], astro: '#f4f1ff', brillo: '#b9b4ff', noche: true,
      nube: '#3a2c66', ciudad: '#1f1a3d', ciudad2: '#2b2350', ventanas: '#ffd76a',
      grada1: '#a50044', grada2: '#004d98', techo: '#2a1238', casas: false, suelo: '#18243a'
    },
    cancha: {
      cielo: ['#2f86d6', '#5aa7e6', '#9fd1f5', '#d8efff'], astro: '#fffbe0', brillo: '#fff3a0', noche: false,
      nube: '#ffffff', ciudad: '#8fb2cf', ciudad2: '#7598b8', ventanas: '#e9f5ff',
      grada1: '#d8dde6', grada2: '#3a77c9', techo: '#9aa6b8', casas: false, suelo: '#4d8a3f'
    },
    dorada: {
      cielo: ['#24184a', '#6a2f6b', '#d96a3c', '#f7c063'], astro: '#fff0b8', brillo: '#ffc65c', noche: false,
      nube: '#f6b38a', ciudad: '#6b4a6a', ciudad2: '#523a5c', ventanas: '#ffe1a0',
      grada1: '#1d3d8f', grada2: '#e2b85a', techo: '#3a2550', casas: true, suelo: '#5a5a3a'
    }
  };

  function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  function svg(tipo) {
    const c = P[tipo] || P.boca, r = rnd(tipo.length * 7919 + 11);
    const W = 400, H = 860, horizonte = 470;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs>
  <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${c.cielo[0]}"/><stop offset=".35" stop-color="${c.cielo[1]}"/>
    <stop offset=".62" stop-color="${c.cielo[2]}"/><stop offset=".75" stop-color="${c.cielo[3]}"/></linearGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="${c.brillo}" stop-opacity=".9"/><stop offset="1" stop-color="${c.brillo}" stop-opacity="0"/></radialGradient>
  <linearGradient id="pasto" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2f8a3a"/><stop offset=".5" stop-color="#3fa34a"/><stop offset="1" stop-color="#2f8a3a"/></linearGradient>
  <pattern id="franjas" width="24" height="10" patternUnits="userSpaceOnUse"><rect width="12" height="10" fill="#000" fill-opacity=".08"/></pattern>
  <linearGradient id="velo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#08143a" stop-opacity=".55"/><stop offset=".2" stop-color="#08143a" stop-opacity="0"/>
    <stop offset=".8" stop-color="#08143a" stop-opacity="0"/><stop offset="1" stop-color="#08143a" stop-opacity=".45"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#cielo)"/>`;
    // Estrellas
    if (c.noche) for (let i = 0; i < 70; i++)
      s += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * 380).toFixed(1)}" r="${(r() * 1.3 + .3).toFixed(2)}" fill="#fff" opacity="${(r() * .7 + .3).toFixed(2)}"/>`;
    // Sol o luna
    const ax = c.noche ? 310 : 300, ay = c.noche ? 120 : 400;
    s += `<circle cx="${ax}" cy="${ay}" r="110" fill="url(#halo)"/><circle cx="${ax}" cy="${ay}" r="${c.noche ? 26 : 34}" fill="${c.astro}"/>`;
    // Nubes
    for (let i = 0; i < 7; i++) {
      const x = r() * W, y = 90 + r() * 300, k = .6 + r() * .9;
      s += `<g fill="${c.nube}" opacity="${c.noche ? .35 : .75}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k.toFixed(2)})">
<ellipse cx="0" cy="0" rx="46" ry="14"/><ellipse cx="-16" cy="-9" rx="22" ry="14"/><ellipse cx="14" cy="-12" rx="26" ry="17"/></g>`;
    }
    // Ciudad (dos planos)
    for (const [col, alto, ancho] of [[c.ciudad, 110, 26], [c.ciudad2, 70, 34]]) {
      let x = -10;
      while (x < W + 10) {
        const w = 12 + r() * ancho, h = 25 + r() * alto;
        s += `<rect x="${x.toFixed(1)}" y="${(horizonte - h).toFixed(1)}" width="${w.toFixed(1)}" height="${(h + 40).toFixed(1)}" fill="${col}"/>`;
        if (h > 50) for (let wy = horizonte - h + 8; wy < horizonte - 6; wy += 10)
          for (let wx = x + 3; wx < x + w - 4; wx += 6)
            if (r() < (c.noche ? .45 : .25)) s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="2.4" height="3.6" fill="${c.ventanas}" opacity=".8"/>`;
        x += w + r() * 3;
      }
    }
    // Suelo
    s += `<rect y="${horizonte + 20}" width="${W}" height="${H - horizonte}" fill="${c.suelo}"/>`;
    // Estadio
    const cx = 200, cy = 590;
    s += `<ellipse cx="${cx}" cy="${cy + 30}" rx="215" ry="96" fill="#000" opacity=".25"/>
<ellipse cx="${cx}" cy="${cy}" rx="205" ry="92" fill="${c.techo}"/>
<ellipse cx="${cx}" cy="${cy - 4}" rx="196" ry="84" fill="${c.grada1}"/>
<ellipse cx="${cx}" cy="${cy + 2}" rx="172" ry="70" fill="${c.grada2}"/>
<ellipse cx="${cx}" cy="${cy + 6}" rx="150" ry="58" fill="${c.grada1}"/>`;
    // Público (puntitos)
    for (let i = 0; i < 260; i++) {
      const a = r() * Math.PI * 2, d = .78 + r() * .2;
      const x = cx + Math.cos(a) * 196 * d, y = cy - 4 + Math.sin(a) * 84 * d;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3" fill="${r() < .5 ? '#fff' : c.grada2}" opacity=".55"/>`;
    }
    s += `<ellipse cx="${cx}" cy="${cy + 10}" rx="124" ry="44" fill="url(#pasto)"/>
<ellipse cx="${cx}" cy="${cy + 10}" rx="124" ry="44" fill="url(#franjas)"/>
<g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.4">
  <rect x="${cx - 92}" y="${cy - 16}" width="184" height="52" rx="3"/>
  <line x1="${cx}" y1="${cy - 16}" x2="${cx}" y2="${cy + 36}"/>
  <ellipse cx="${cx}" cy="${cy + 10}" rx="16" ry="7"/>
  <rect x="${cx - 92}" y="${cy - 2}" width="18" height="24"/><rect x="${cx + 74}" y="${cy - 2}" width="18" height="24"/>
</g>`;
    // Torres de luz
    for (const tx of [cx - 190, cx + 190]) s += `<rect x="${tx - 2}" y="${cy - 120}" width="4" height="110" fill="${c.techo}"/>
<rect x="${tx - 12}" y="${cy - 132}" width="24" height="14" rx="2" fill="#fff8d8"/><circle cx="${tx}" cy="${cy - 125}" r="30" fill="url(#halo)" opacity=".6"/>`;
    // Árboles y casas de colores
    for (let i = 0; i < 14; i++) {
      const x = r() * W, y = 700 + r() * 140;
      s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(14 + r() * 14).toFixed(0)}" fill="${['#2f6b34', '#3c7d3c', '#285c2d'][i % 3]}"/>`;
    }
    if (c.casas) {
      const colores = ['#e2574c', '#f2c230', '#3c9a5f', '#3d7ccf', '#f28c38', '#c94f8a', '#55b5c9'];
      for (const lado of [0, 1]) for (let i = 0; i < 4; i++) {
        const w = 44 + r() * 20, h = 70 + r() * 60, x = lado ? W - (i + 1) * 52 + r() * 6 : i * 50 - 10, y = H - h;
        const col = colores[(i * 3 + lado * 2) % colores.length];
        s += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${col}"/>
<rect x="${(x - 3).toFixed(0)}" y="${(y - 6).toFixed(0)}" width="${(w + 6).toFixed(0)}" height="8" fill="#5a3a2a"/>`;
        for (let wy = y + 14; wy < H - 26; wy += 26) for (let wx = x + 8; wx < x + w - 12; wx += 16)
          s += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="9" height="14" fill="#2b3550" opacity=".75"/>`;
      }
    }
    s += `<rect width="${W}" height="${H}" fill="url(#velo)"/></svg>`;
    return s;
  }

  const cache = {};
  let actual = null;
  window.Escena = {
    pintar(tipo, foto) {
      const clave = foto || tipo;
      if (actual === clave) return;
      actual = clave;
      const f = document.getElementById('fondo');
      if (foto) { f.innerHTML = ''; f.style.background = `#0f1f4d url("${foto}") center / cover no-repeat`; return; }
      f.style.background = '';
      f.innerHTML = cache[tipo] || (cache[tipo] = svg(tipo));
    }
  };
})();
