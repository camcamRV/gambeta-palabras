// Crea diccionario.js: palabras españolas comunes (3 a 9 letras), de más a menos frecuentes.
// Uso:  npm install  &&  npm run diccionario
//
// Fuentes:
//  - an-array-of-spanish-words (licencia MIT): valida que la palabra exista.
//  - FrequencyWords de hermitdave (licencia MIT): ordena por frecuencia de uso.
'use strict';
const fs = require('fs');
const path = require('path');
const { norm } = require('../motor.js');

const URL_FRECUENCIAS = 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/es/es_50k.txt';

// Palabras que no queremos en un regalo (groserías, insultos, contenido adulto)
const BLOQUEADAS = `PUTA PUTO PUTAS PUTOS PUTITA MIERDA MIERDAS COÑO JODER JODIDO JODIDA JODE JODES JODAN JODIDOS
POLLA POLLAS PENE PENES VERGA VERGAS CULO CULOS COJONES COJON CABRON CABRONA CABRONES MARICON MARICA MARICONES
PINCHE CHINGAR CHINGADA CHINGADO PENDEJO PENDEJA PENDEJOS PUÑETA ZORRA ZORRAS PERRA PERRAS MAMADA PAJA PAJAS PAJERO
CONCHA CONCHAS PIJA ORTO TETA TETAS SEXO SEXUAL SEXY VIOLAR VIOLACION VIOLADOR NAZI NAZIS SUDACA MONGOLO RETRASADO
IDIOTA IDIOTAS ESTUPIDO ESTUPIDA IMBECIL TARADO TARADA SUBNORMAL GILIPOLLAS BOLUDO BOLUDA PELOTUDO FORRO CARAJO
COGER COGIDA COGIDO VAGINA ANO ANAL ORGASMO PORNO MAMON CHOCHO MEAR MEADO CACA PEDO PEDOS DROGA DROGAS COCA COCAINA
SUICIDIO MATAR MUERTO MUERTA MUERTOS CADAVER ASESINO ASESINA ASESINATO PUÑAL NALGAS BURDEL PROSTITUTA RAMERA FURCIA COÑA
CAO CEO OIS PAL ALI HER BON LENA ALAN PAUL LADY PACO TITA TITO TOO TOP TIC TAC CHAN ROB LEI CORA MISS TEST SET PETE
MINE MAN PARAD CIA BAO SIU CAR FAR TAO GEO DEA TAU OKAY OK BYE SHOW SEXI WEB JOE TOM TIM BEN`
  .split(/\s+/).filter(Boolean);

async function main() {
  let validas;
  try {
    validas = new Set(require('an-array-of-spanish-words').map(norm));
  } catch (e) {
    console.error('Falta el paquete an-array-of-spanish-words. Ejecuta primero: npm install');
    process.exit(1);
  }
  console.log('Descargando lista de frecuencias…');
  const r = await fetch(URL_FRECUENCIAS);
  if (!r.ok) throw new Error('No se pudo descargar ' + URL_FRECUENCIAS + ' (' + r.status + ')');
  const lineas = (await r.text()).trim().split('\n');

  const bloqueadas = new Set(BLOQUEADAS);
  const vistas = new Set(), lista = [];
  for (const l of lineas) {
    const w = norm(l.split(' ')[0]);
    if (!/^[A-ZÑ]{3,9}$/.test(w) || vistas.has(w) || !validas.has(w) || bloqueadas.has(w)) continue;
    vistas.add(w);
    lista.push(w);
  }
  const salida = '// Generado por herramientas/preparar-diccionario.js. No editar a mano.\n' +
    '(function(r){var D="' + lista.join(' ') + '".split(" ");' +
    'if(typeof module==="object"&&module.exports)module.exports=D;else r.DICCIONARIO=D;})' +
    '(typeof self!=="undefined"?self:this);\n';
  fs.writeFileSync(path.join(__dirname, '..', 'diccionario.js'), salida);
  console.log(`diccionario.js: ${lista.length} palabras`);
}

main().catch(e => { console.error(e); process.exit(1); });
