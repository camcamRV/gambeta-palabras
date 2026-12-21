// =====================================================================
//  TEMA DEL JUEGO: textos, economía, capítulos y palabras.
//  Si cambias "semillas" o "palabrasTema", vuelve a generar los niveles:
//      npm run niveles
//  Las tildes no importan (CATALUÑA = CATALUNA, pero la Ñ sí se respeta).
//  Cada semilla es un nivel: sus letras forman la rueda y la palabra
//  siempre aparece en el crucigrama (máximo 9 letras).
// =====================================================================
(function (r) {
const TEMA = {
  titulo: "Gambeta de Palabras",
  para: "Abraham",

  // Mensajes del regalo
  dedicatoria: {
    bienvenida: "Alguien especial quiso crear esto para ti.\n¡Esperamos que te guste!",
    titulo: "¡Campeón, Abraham!",
    texto: "Completaste todos los niveles.\nAlguien especial quiso crear esto para ti.\n¡Esperamos que te haya gustado!",
    firma: "Con cariño, Beti",
    foto: "fotos/abraham.jpg"
  },

  // Economía: todo se gana jugando, no hay compras
  economia: {
    inicial: 300,
    pista: 100,          // lamparita: revela una letra al azar
    martillo: 200,       // martillo: revela la letra de la casilla que elijas
    porNivel: 25,        // por completar un nivel por primera vez
    porExtra: 5,         // por cada palabra extra
    extrasParaPremio: 10, porPremioExtras: 100, // cada 10 palabras extra
    porCapitulo: 300,    // por completar un capítulo
    regaloMinutos: 15, porRegalo: 75,          // regalo gratis cada 15 minutos
    diario: [100, 150, 200, 250, 300, 400, 600], // premio por días seguidos
    porInfinito: 15      // por nivel del modo infinito
  },

  // Palabras del tema que también pueden aparecer en otros niveles
  palabrasTema: `GOL GOLES GOLAZO PENAL HINCHA HINCHAS CULE BOCA BARCA XENEIZE AZUL ORO GRANA
    ARCO CAÑO TACO PASE TIRO CRACK DIEZ NUEVE DOCE CANCHA PELOTA BALON CLUB COPA LIGA FINAL
    ESTADIO TRIBUNA POPULAR ARBITRO FALTA ROJA AMARILLA CORNER VOLEA RED AREA PALO BOMBO CANTO
    PIE EQUIPO RIVAL PUNTO PUNTOS TABLA TORNEO PARTIDO JUGADOR CAMPO BANCO JUEZ PITO SAQUE CENTRO
    PASES TIROS ARCOS REDES GRITO GRITA ATAJA PATEA CORRE TOCA DUELO RACHA TRIUNFO GANA GANO GANAR
    EMPATA COPAS LIGAS ESCUDO ESTRELLA PIBE POTRERO BARRA TRAPO TRAPOS HINCHADA TITULAR CAPITAN
    TECNICO DEFENSA CORNER CAMISETA BOTIN BOTINES PELOTAS CRACKS IDOLO IDOLOS GLORIA CAMPEON
    BARRIO PUERTO RIBERA SOCIO SOCIOS CANTERA ALIENTO FESTEJO VUELTA TROFEO MEDALLA RECORD TANGO`,

  // ilustracion (opcional): imagen para el encabezado de la saga en el mapa
  sagas: [
    {
      nombre: "Boca Juniors • Historia y mística",
      escena: "boca",
      ilustracion: "ilustraciones/boca-equipo.jpg",
      capitulos: [
        { titulo: "La Ribera", subtitulo: "Fundación y origen (1905)",
          semillas: "BOCA BARCO PUERTO RIBERA BARRIO TANGO GENOVES XENEIZE SUECO BANDERA COLORES FUNDADOR ITALIANO RIACHUELO",
          dato: "Boca Juniors nació el 3 de abril de 1905 en el barrio de La Boca, en Buenos Aires. Lo fundaron jóvenes hijos de inmigrantes italianos, muchos de Génova: por eso a los hinchas se les dice «xeneizes»." },
        { titulo: "Azul y oro", subtitulo: "Los colores de un barco sueco",
          semillas: "AZUL FRANJA ESCUDO SUECIA MUELLE AMARILLO AZULORO CAMISETA ESTRELLA CAMINITO COLORIDO PINTURA",
          dato: "Los colores azul y oro salieron de la bandera de un barco sueco que llegó al puerto de La Boca." },
        { titulo: "La Bombonera", subtitulo: "El estadio que late (1940)",
          semillas: "DOCE BOMBO PALCO PLATEA CANCHA TRIBUNA ESTADIO HINCHADA TIEMBLA LATIDO CANTOS BANDERAS AFICION PASION BOMBONERA",
          dato: "La Bombonera se inauguró el 25 de mayo de 1940. Su nombre oficial es Estadio Alberto J. Armando, y sus tribunas casi verticales hacen que «no tiemble, late»." },
        { titulo: "Ídolos xeneizes", subtitulo: "Las leyendas de la Ribera",
          semillas: "GAGO ROMAN DIEGO GATTI SERNA TEVEZ IBARRA RATTIN BIANCHI SCHIAVI CORDOBA PALERMO RIQUELME MARADONA CANIGGIA MELLIZOS CARLITOS BATTAGLIA GUILLERMO",
          dato: "Martín Palermo es el máximo goleador de la historia de Boca, con 236 goles." },
        { titulo: "La gloria eterna", subtitulo: "Copas y títulos",
          semillas: "COPA FINAL TOKIO GLORIA TITULO TROFEO VUELTA CORONA CAMPEON FESTEJO MEDALLA MISTICA LEYENDA VICTORIA HISTORIA GRANDEZA",
          dato: "Boca ganó 6 Copas Libertadores (1977, 1978, 2000, 2001, 2003 y 2007) y 3 Copas Intercontinentales (1977, 2000 y 2003)." }
      ]
    },
    {
      nombre: "FC Barcelona • Més que un club",
      escena: "barca",
      capitulos: [
        { titulo: "Los orígenes", subtitulo: "Joan Gamper (1899)",
          semillas: "BARCA CULES SUIZO GAMPER SOCIOS ORIGEN ANUNCIO CATALAN PIONEROS CATALUÑA PRIMEROS BARCELONA",
          dato: "El FC Barcelona fue fundado el 29 de noviembre de 1899 por el suizo Joan Gamper, que puso un anuncio en un periódico buscando jugadores." },
        { titulo: "Camp Nou", subtitulo: "La casa culé (1957)",
          semillas: "HIMNO GRANATE MOSAICO CANTICO CAMPNOU ORGULLO ENTRADA ALIENTO TRIBUNAS SEGUIDOR AZULGRANA BLAUGRANA",
          dato: "El Camp Nou se inauguró el 24 de septiembre de 1957 y es el estadio más grande de Europa." },
        { titulo: "La Masia", subtitulo: "La cantera azulgrana",
          semillas: "XAVI GAVI ALBA MASIA PUYOL MESSI PEDRI YAMAL PIQUE VALDES CANTERA PROMESA JUVENIL ESCUELA TALENTO INIESTA BUSQUETS",
          dato: "De La Masia salieron Xavi, Iniesta, Puyol, Busquets, Piqué y Messi, que llegó desde Rosario con 13 años." },
        { titulo: "Dream Team", subtitulo: "Cruyff y la primera Copa de Europa",
          semillas: "EUROPA CRUYFF KOEMAN BAKERO RONALDO ROMARIO LAUDRUP WEMBLEY SALINAS RIVALDO GUARDIOLA",
          dato: "En 1992 el «Dream Team» de Johan Cruyff ganó en Wembley la primera Copa de Europa del Barça, con un gol de tiro libre de Ronald Koeman." },
        { titulo: "Tiki-taka", subtitulo: "El Barça de Guardiola",
          semillas: "ROMA ETOO TOQUE PARIS HENRY BERLIN NEYMAR SUAREZ LONDRES SEXTETE TRIDENTE POSESION TRIPLETE TIKITAKA CHAMPIONS",
          dato: "En 2009 el Barça de Pep Guardiola ganó los seis títulos que disputó: el famoso «sextete»." }
      ]
    },
    {
      nombre: "Fútbol • La técnica",
      escena: "cancha",
      ilustracion: "ilustraciones/diez.jpg",
      capitulos: [
        { titulo: "La cancha", subtitulo: "Cada rincón del campo",
          semillas: "ARCO AREA PALO REDES BANCO LINEA CESPED CENTRO CORNER CIRCULO BANDERIN TRAVESAÑO VESTUARIO",
          dato: "El arco mide 7,32 metros de ancho y 2,44 metros de alto. El penal se patea desde 11 metros." },
        { titulo: "Las posiciones", subtitulo: "Del arco a la delantera",
          semillas: "LIBERO PIVOTE ARQUERO GOLEADOR DEFENSA LATERAL ZAGUERO CENTRAL VOLANTE EXTREMO PUNTERO CAPITAN TITULAR SUPLENTE ENGANCHE DELANTERO",
          dato: "Cada equipo juega con 11 jugadores: un arquero y diez jugadores de campo." },
        { titulo: "Las jugadas", subtitulo: "Gambeta, caño y golazo",
          semillas: "TACO CAÑO PARED VOLEA ROSCA JUGADA RABONA AMAGUE REMATE GOLAZO CHILENA GAMBETA SOMBRERO CABEZAZO PELOTAZO BICICLETA",
          dato: "La «rabona» es patear la pelota cruzando la pierna por detrás de la pierna de apoyo." },
        { titulo: "El reglamento", subtitulo: "Las reglas del juego",
          semillas: "ROJA FALTA PENAL ORSAI CAMBIO MINUTO TIEMPO EMPATE LINIER TARJETA ARBITRO SILBATO AMARILLA ALARGUE EXPULSION DESCUENTO",
          dato: "Un partido dura 90 minutos, en dos tiempos de 45. Las tarjetas amarilla y roja se usaron por primera vez en el Mundial de 1970." },
        { titulo: "El partido", subtitulo: "Táctica y emoción",
          semillas: "PASE TIRO BALON PELOTA PARADA CONTRA DESPEJE BOTINES DISPARO ATAJADA PRESION TACTICA ESQUEMA TECNICO CLASICO ESTIRADA",
          dato: "El fútbol moderno nació en Inglaterra en 1863, cuando se escribieron sus primeras reglas oficiales." }
      ]
    },
    {
      nombre: "Ídolos compartidos • Boca y Barça",
      escena: "dorada",
      ilustracion: "ilustraciones/diego.jpg",
      capitulos: [
        { titulo: "Diego", subtitulo: "De la Ribera al Camp Nou",
          semillas: "DIEZ ZURDO GENIO MAGIA PELUSA ETERNO MEXICO ARMANDO NAPOLES MUNDIAL BARRILETE",
          dato: "Diego Maradona jugó en Boca (1981 y 1995-1997) y en el Barcelona (1982-1984)." },
        { titulo: "Román", subtitulo: "Riquelme, el diez de la pausa",
          semillas: "TOPO PAUSA CLASE GIGIO VISION MAESTRO CEREBRO ARTISTA ELEGANCIA",
          dato: "Juan Román Riquelme jugó en el Barcelona en la temporada 2002-2003, y con Boca ganó las Copas Libertadores de 2000, 2001 y 2007." },
        { titulo: "Superclásico de palabras", subtitulo: "El gran final",
          semillas: "DESEO ABRAZO SUEÑOS CARIÑO SONRISA AMIGOS ALEGRIA EMOCION FAMILIA ABRAHAM SORPRESA FELICIDAD",
          dato: "Este juego es para ti, Abraham. ¡Que vengan muchos goles y alegrías!" }
      ]
    }
  ]
};
if (typeof module === 'object' && module.exports) module.exports = TEMA; else r.TEMA = TEMA;
})(typeof self !== 'undefined' ? self : this);
