# Gambeta de Palabras: instrucciones para Claude Code

Juego de palabras para el navegador (tipo "conecta letras + crucigrama"), hecho especialmente para **Abraham** (sin mencionar cumpleaños: así lo pidieron).
Temática: **Boca Juniors**, **FC Barcelona** y **términos técnicos de fútbol**. Todo el texto está en español con **términos de Latinoamérica** (arco, arquero, cancha, alargue, botines…), no de España.

## Reglas del proyecto

- **Sin pagos ni anuncios.** Las gemas solo se ganan jugando: niveles, palabras extra, capítulos, regalo cada 15 min y premio diario.
- **No usar escudos, logos ni fotos oficiales** de los clubes. El escudo del juego es original (estrella + "A" de Abraham). Los fondos son SVG dibujados en `escena.js`.
- Sitio 100 % estático: sin backend, sin build. Debe funcionar abriendo `index.html` desde GitHub Pages.
- El progreso se guarda en `localStorage` (clave `gambeta-palabras-v1`). No cambies esa clave: Abraham perdería su progreso.
- Para borrar el progreso de **todos** los jugadores (una sola vez, al abrir el juego), cambia la fecha `REINICIO` al principio de `juego.js`. Se usó el 2026-12-20 tras arreglar los niveles que no terminaban y el 2026-12-23 al estrenar el álbum de camisetas. Los nombres de los jugadores se mantienen.

## Estructura

| Archivo | Qué es |
|---|---|
| `index.html` | Pantallas: portada, mapa, álbum, juego y final |
| `estilos.css` | Estilo azul marino y dorado |
| `tema.js` | **Contenido editable**: textos, dedicatoria, economía, sagas, capítulos, palabras semilla y datos curiosos |
| `motor.js` | Normalización, generador de crucigramas y de niveles (lo usan Node y el navegador) |
| `diccionario.js` | Unas 25.000 palabras españolas comunes, ordenadas por frecuencia (generado) |
| `niveles.js` | Unos 250 niveles precalculados con su crucigrama (generado desde `tema.js`) |
| `glosario.js` | Diccionario: definición de cada palabra del tema y su ilustración opcional. Cada semilla debe tener entrada |
| `camisetas.js` | Figuritas: lista de 252 jugadores de Boca y Barça; cada 10 niveles una dorada |
| `figuritas.js` | Dibuja las figuritas del álbum en SVG (camisetas de jugadores con nombre y número) |
| `ilustraciones/` | Ilustraciones que compartieron (se ven en el Diccionario y en los encabezados del mapa) |
| `musica.js` | Música de fondo tranquila generada con Web Audio (sin archivos); se apaga en Ajustes |
| `escena.js` | Fondos ilustrados por saga (`boca`, `barca`, `cancha`, `dorada`) |
| `juego.js` | Lógica del juego, la interfaz y la economía |
| `sw.js`, `manifest.webmanifest`, `icono*` | App instalable (PWA) y modo sin conexión |
| `herramientas/` | Scripts de Node: diccionario, niveles y servidor local |
| `pruebas/` | Pruebas automáticas (`npm test`) |

## Comandos

```bash
npm install            # solo hace falta para regenerar el diccionario
npm run diccionario    # vuelve a crear diccionario.js (descarga la lista de frecuencias de GitHub)
npm run niveles        # vuelve a crear niveles.js a partir de tema.js (añade --detalle para ver cada nivel)
npm run servir         # http://localhost:8080 para probar
npm test               # revisa las camisetas y el álbum
```

- Para cambiar una figurita, edita `camisetas.js` y corre `npm test`.
- Después de editar `tema.js` (semillas o `palabrasTema`) hay que ejecutar **`npm run niveles`** y subir `niveles.js`.
- Si cambian los niveles, camisetas.js debe tener el mismo largo (npm test lo comprueba).
- En cada publicación, sube el número de `CACHE` en `sw.js` (`gambeta-v1` → `gambeta-v2`…).
- Las semillas tienen de 4 a 9 letras. Si dan pocas palabras, el generador añade 1 o 2 letras a la rueda y lo avisa.
- Las palabras bloqueadas o raras están en `herramientas/preparar-diccionario.js` (`BLOQUEADAS`).

## Publicar en GitHub Pages (sin dominio propio)

1. Crea un repositorio, por ejemplo `gambeta-palabras`. En el plan gratuito, Pages exige que sea **público**.
2. Sube todos los archivos a la rama `main`. `node_modules/` está en `.gitignore`.
3. Activa Pages en la rama `main`, carpeta raíz:
   ```bash
   gh api -X POST repos/OWNER/gambeta-palabras/pages -f "source[branch]=main" -f "source[path]=/"
   ```
   O desde la web: **Settings → Pages → Deploy from a branch → main / (root)**.
4. La dirección será `https://OWNER.github.io/gambeta-palabras/`. Tarda uno o dos minutos la primera vez.

## Ideas para seguir ampliando

- Más capítulos en `tema.js`: Superclásico, Mundiales, Messi, selecciones…
- Música de fondo opcional, logros o un desafío diario con su propio nivel.
- Una foto en la dedicatoria final (`dedicatoria.foto` en `tema.js`).
