# Figuritas de camisetas: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el álbum de figuritas de palabras por 252 figuritas de camisetas de jugadores de Boca y del Barça. Cada 10 niveles toca una dorada, que es una camiseta lisa de oro.

**Architecture:** Un archivo de datos nuevo, `camisetas.js`, guarda la lista ordenada: la posición `i` es la figurita del nivel `i + 1`. `figuritas.js` dibuja la camiseta y ofrece funciones puras (páginas del álbum, próxima dorada) que se pueden probar con Node. `juego.js` usa esas funciones para el álbum, el dorso, el sobre y el aviso. El Diccionario muestra las 21 ilustraciones que antes eran figuritas.

**Tech Stack:** JavaScript sin build (navegador + Node 24), SVG, `node:test` (incluido en Node, sin dependencias).

**Spec:** `docs/superpowers/specs/2026-12-23-figuritas-camisetas-design.md`

## Global Constraints

- Sitio estático, sin backend ni build; funciona desde GitHub Pages y sin conexión.
- Sin escudos, logos, sponsors ni fotos oficiales; sin caras ni dibujos de jugadores.
- No cambiar la clave `gambeta-palabras-v1` ni la fecha `REINICIO`; `S.figus` sigue guardando números de nivel (base 0).
- Español con términos de Latinoamérica.
- 252 figuritas: doradas en los índices 9, 19, … 249 (niveles 10, 20… 250), 25 en total; **Maradona es el índice 249**.
- Doradas aprobadas: Maradona, Riquelme (ambos clubes); Palermo, Tevez, Rattín, Roma, Gatti, Marzolini, Varallo, Cherro, Guillermo Barros Schelotto, Córdoba (Boca); Messi, Cruyff, Kubala, Xavi, Iniesta, Puyol, Ronaldinho, Koeman, Samitier, Luis Suárez Miramontes, Stoichkov, Busquets, Rivaldo (Barça).
- Dorada = camiseta **lisa de oro**, sin rayas ni franja, apellido y número en azul marino `#12245a`, marco dorado con estrella y «LEYENDA».
- `dato` ≤ 140 caracteres y verificable; sin estadísticas de partidos o goles. Si no se puede verificar, se reemplaza al jugador.
- En cada publicación: subir `CACHE` en `sw.js` (`gambeta-v8` → `gambeta-v9`) y agregar los archivos nuevos a `ARCHIVOS`.

## Review Focus

- **Nombres largos** («G. Barros Schelotto», «Suárez Miramontes»): la etiqueta y el texto de la camiseta no deben salirse de la figurita → `n` ≤ 20 caracteres y `cam` ≤ 12 (test en Task 1), y la letra se achica (test en Task 2).
- **Desfase en las doradas** (nivel 10 = índice 9): una dorada corrida a los niveles 11, 21… → test de índices en Task 1 y test de `proximaDorada` en Task 2.
- **Después del nivel 250**, en los niveles 251 y 252, no hay más doradas: el aviso «Faltan N niveles» no debe mostrar números raros ni negativos → `proximaDorada` devuelve `null` (test en Task 2) y juego.js oculta la línea (Task 3).
- **Caracteres especiales en los datos** (tildes, comillas, `&`): no deben romper el SVG ni el HTML del dorso → test de escape en Task 2.
- **Jugar otra vez un nivel ya ganado** no debe dar un sobre nuevo ni un segundo sobre dorado → se conserva `figuNueva` en Task 3; verificación manual en Task 5.

---

### Task 1: Datos `camisetas.js` y su validador

**Files:**
- Create: `camisetas.js`
- Create: `pruebas/camisetas.test.js`
- Create: `herramientas/camisetas-fuentes.md` (jugador → fuente consultada)
- Modify: `package.json` (script `"test": "node --test pruebas/"`)

**Interfaces:**
- Produces: `window.CAMISETAS` (navegador) / `module.exports` (Node). Es un arreglo de 252 objetos `{ n, cam?, c, num?, desde, anios, pos, pais, dato, dorada? }`:
  - `n` (string ≤ 20): el nombre como se lo conoce, para la etiqueta.
  - `cam` (string ≤ 12, opcional): el texto de la camiseta; si falta, es la última palabra de `n`.
  - `c`: `'boca' | 'barca' | 'ambos'`.
  - `num` (entero 1–99, opcional): el dorsal.
  - `desde` (entero, el año en que llegó al club; para `ambos`, el de Boca).
  - `anios`, `pos`, `pais`, `dato` (strings).
  - `dorada: true` solo en los índices 9, 19… 249.
- Mismo patrón de exportación que `glosario.js`: `(function (r) { … if (typeof module === 'object' && module.exports) module.exports = X; else r.CAMISETAS = X; })(typeof self !== 'undefined' ? self : this);`

- [ ] **Step 1: Write the failing test** `pruebas/camisetas.test.js` con `node:test` y `node:assert/strict`:
  - `test('hay 252 camisetas')`: `L.length === 252`.
  - `test('doradas exactas')`: para todo `i`, `!!L[i].dorada === (i % 10 === 9 && i <= 249)`; hay 25.
  - `test('Maradona cierra en el nivel 250')`: `L[249].n` incluye `'Maradona'` y `L[249].c === 'ambos'`.
  - `test('las 25 doradas son las aprobadas')`: el conjunto de apellidos de las doradas es igual a la lista de Global Constraints (compara con `includes` sobre `n`).
  - `test('campos válidos')`: para cada uno, `c` está en los 3 valores; `n` tiene de 1 a 20 caracteres; el texto de la camiseta (`cam` o la última palabra de `n`) tiene ≤ 12; `num` falta o es un entero de 1 a 99; `desde` es un entero de 1899 a 2026; `anios`, `pos`, `pais` y `dato` no están vacíos; `dato.length <= 140`; `dato` no tiene dígitos seguidos de «partidos» o «goles».
  - `test('sin repetidos')`: los `n` son únicos.
  - `test('reparto parejo')`: las `boca` + `ambos` y las `barca` difieren en ≤ 12; en cada bloque de 10 (`i / 10`) hay al menos 1 de Boca y 1 del Barça.
  - `test('épocas mezcladas')`: de los 25 bloques de 10, al menos 20 tienen un jugador con `desde < 1970` y uno con `desde >= 1990`.
- [ ] **Step 2: Run it** `npm test` → FAIL (`Cannot find module '../camisetas.js'`).
- [ ] **Step 3: Write `camisetas.js`.** Primero las 25 doradas. Después las 227 comunes, en tandas de unas 40, por club y época (Boca 1905–1939, 1940–1969, 1970–1989, 1990–2009, 2010 en adelante; lo mismo para el Barça desde 1899). Incluir solo jugadores con una etapa conocida en el club. **Verificar cada jugador** (club, años, posición, dato) con una búsqueda web (WebSearch) en Wikipedia o en la web del club, y anotar la URL en `herramientas/camisetas-fuentes.md` (`- Nombre — url`). Si no se confirma, se reemplaza. Después, ordenar en bloques de 10 que alternen clubes y épocas, con la dorada en la posición 10 de cada bloque. Messi va en el índice 99, Riquelme en el 199 y Maradona en el 249. Encabezado igual al de `glosario.js`, explicando el formato.
- [ ] **Step 4: Run it** `npm test` → PASS en todos.
- [ ] **Step 5: Commit** `git add camisetas.js pruebas/camisetas.test.js herramientas/camisetas-fuentes.md package.json && git commit -m "Lista de 252 camisetas de Boca y Barça, verificada"`

### Task 2: Dibujo de la camiseta y funciones del álbum en `figuritas.js`

**Files:**
- Modify: `figuritas.js` (reemplaza `svg` de palabras e `ICONOS`; conserva `esc`, `PALETA`, `fondo`, `estrellas`, `CAMISETA`)
- Create: `pruebas/figuritas.test.js`

**Interfaces:**
- Consumes: el formato de jugador de Task 1.
- Produces (exportadas en `Figurita`):
  - `camiseta(j, numero) → string`: SVG de 150 × 200 de la figurita del jugador `j`, con `numero` (número de figurita) en el círculo de arriba a la izquierda.
  - `paginas(lista) → Array<{ titulo, sub, items: number[] }>`, en este orden:
    1. `{ titulo: 'Leyendas', sub: 'Figuritas doradas' }` con los índices de las doradas.
    2. Una página por época de Boca: comunes con `c` igual a `'boca'` o `'ambos'`.
    3. Una página por época del Barça.
    - Títulos: `'Boca Juniors'` / `'FC Barcelona'`. `sub` es la época: `'1905–1939'` (`'1899–1939'` para el Barça), `'1940–1969'`, `'1970–1989'`, `'1990–2009'`, `'2010–hoy'`.
    - Se omiten las páginas vacías. Dentro de cada página, los items van ordenados por `desde` y después por índice.
  - `proximaDorada(avance, lista) → number | null`: el número de nivel (base 1) de la primera dorada con índice ≥ `avance`; `null` si no hay.

- [ ] **Step 1: Write the failing test** `pruebas/figuritas.test.js`:
  - `camiseta({n:'Román Riquelme', cam:'Riquelme', c:'boca', num:10, …}, 5)` contiene `'RIQUELME'`, `'>10<'` y `'#f2c230'` (franja de Boca), y no contiene `'<image'`.
  - Una `barca` contiene `'#8c1d40'`. Una `ambos` común contiene `'#1d47a8'` y `'#8c1d40'`.
  - Una dorada `boca` contiene `'LEYENDA · BOCA'`, `'#12245a'` como color del texto y el relleno de oro `url(#oro`. **No** contiene `'#f2c230'` ni `'#8c1d40'`, porque es lisa.
  - Sin `num`: contiene el path de la estrella (`'M75 108'`) y no tiene texto de número.
  - `n:'Tom & "Jerry"'` aparece escapado (`'&amp;'`, `'&quot;'`) y el SVG no queda roto (cuenta de `<svg` = cuenta de `</svg>` = 1).
  - Un nombre de 20 caracteres usa `font-size="8"` en la etiqueta.
  - `paginas(L)` con los datos reales: la primera es `'Leyendas'` con 25 items; todos los índices 0..251 aparecen exactamente una vez; no hay páginas vacías.
  - `proximaDorada(0, L) === 10`, `proximaDorada(9, L) === 10`, `proximaDorada(10, L) === 20`, `proximaDorada(250, L) === null`.
- [ ] **Step 2: Run it** `npm test` → FAIL (`Figurita.camiseta is not a function`).
- [ ] **Step 3: Implement.**
  - `camiseta(tema, nombre, numero, id, …)` pasa a tener una variante `'oro'` (relleno `url(#oro${id})` en toda la tela y tinta `#12245a`) y una variante `'ambos'` (mitad izquierda con el diseño de Boca, mitad derecha con las rayas del Barça, recortadas con `clipPath`).
  - `camiseta(j, numero)` (la exportada) elige el tema: `j.dorada ? 'oro' : j.c`.
  - El fondo es el de `PALETA` del club (`ambos` → `dorada`). El marco y la estrella dorados se usan solo si `j.dorada`.
  - La etiqueta lleva `n.toUpperCase()`; en las doradas, además, una línea chica (font-size 7) arriba de la etiqueta: `'LEYENDA · BOCA'`, `'LEYENDA · BARÇA'` o `'LEYENDA · BOCA Y BARÇA'`.
  - Tamaños de letra de la etiqueta: 13 si tiene ≤ 9 caracteres, 11 si tiene ≤ 12, 9 si tiene ≤ 16 y 8 si tiene más.
  - Borrar `ICONOS` y la rama de `img:` y `foto`: ya no se usan.
  - Actualizar el comentario del encabezado.
- [ ] **Step 4: Run it** `npm test` → PASS.
- [ ] **Step 5: Commit** `git add figuritas.js pruebas/figuritas.test.js && git commit -m "Dibujo de camisetas de jugadores y páginas del álbum"`

### Task 3: El juego usa las camisetas (álbum, dorso, sobre, aviso)

**Files:**
- Modify: `juego.js`: `FIGUS`/`figuSVG` (líneas 23-28), `pintarFiguritas`/`caraFigurita` (273-300), `sobreHTML` y `activarSobre` (308-320), el texto de la palabra estrella (346), la ayuda (440), el final de nivel (845-870) y el aviso de la próxima dorada.
- Modify: `index.html` (`<script src="camisetas.js">` antes de `figuritas.js`), `estilos.css` (sobre dorado, dorso).

**Interfaces:**
- Consumes: `window.CAMISETAS` (Task 1); `Figurita.camiseta`, `Figurita.paginas` y `Figurita.proximaDorada` (Task 2).
- Produces: nada nuevo para otras tareas.

- [ ] **Step 1: Cambiar la fuente de las figuritas.** `const CAM = window.CAMISETAS || []` y `figuSVG = i => Figurita.camiseta(CAM[i], i + 1)`. Borrar `FIGUS`. El contador sigue siendo `S.figus.length / NIV.length`.
- [ ] **Step 2: Álbum.** `pintarFiguritas` recorre `Figurita.paginas(CAM)`. Cada página se dibuja con el mismo HTML `.pagina`/`.cap-cab`/`.grilla-figus` de hoy, con su `titulo`, su `sub` y el progreso `n/items.length`.
  - Un casillero vacío muestra `<span>Nivel ${i + 1}</span>`.
  - Si es de la página Leyendas, también lleva la clase `vacia oro`.
  - El `aria-label` del botón: `Figurita ${i+1}: ${CAM[i].n}`.
- [ ] **Step 3: Dorso.** `caraFigurita(i)` arma el dorso así:
  - `<small>Nº ${i+1} · ${club}</small>`, donde `club` es `'Boca Juniors'`, `'FC Barcelona'` o `'Boca Juniors y FC Barcelona'`.
  - `<h3>${n}</h3>`.
  - `<p>${pos} · ${pais}<br>${anios}</p>`.
  - `<p>${dato}</p>`.
  - Si es dorada, `<small class="leyenda">★ Leyenda</small>`.
  - Todo pasa por `esc`.
  - Cambiar el texto de ayuda del modal por «Toca la figurita para ver su historia».
- [ ] **Step 4: Sobre dorado.** `sobreHTML(i)` agrega la clase `dorado` y el texto «¡Figurita dorada!» cuando `CAM[i].dorada`. En `activarSobre`, si el sobre es dorado, se llama a `confeti()` y a `sonar('nivel')` en vez de `sonar('tema')`. En `estilos.css`, `.sobre.dorado` usa el degradado de oro (`#fff3c9 → #e2b85a → #9c7424`).
- [ ] **Step 5: Aviso.** En el modal de nivel completado, y en el mapa debajo del título, agregar una línea `<small class="ayuda">Faltan ${p - S.avance} niveles para la próxima figurita dorada</small>`, donde `p = Figurita.proximaDorada(S.avance, CAM)`. No se muestra si `p` es `null` o si la figurita recién ganada es dorada.
- [ ] **Step 6: Textos.**
  - Palabra estrella (línea 346): «Encuéntrala para ganar su figurita» pasa a decir «Encuéntrala para completar el nivel».
  - Ayuda (línea 440): «Cada nivel completado te da un sobre con una camiseta para tu álbum. Cada 10 niveles, una figurita dorada de una leyenda».
  - Bienvenida (línea 993): queda igual.
- [ ] **Step 7: Verificar en el navegador.** Ejecutar `npm run servir`, abrir `http://localhost:8080`, completar el nivel 1 con `.qa/jugar.js` y ver el sobre común. Después, desde la consola, poner `S.avance = 9`, completar el nivel 10 y ver el sobre dorado, el confeti y la camiseta lisa de oro. En el álbum deben estar la página Leyendas, los casilleros «Nivel N» y el dorso con los datos. La consola no debe mostrar errores.
- [ ] **Step 8: Commit** `git add juego.js index.html estilos.css && git commit -m "El álbum ahora es de camisetas, con una dorada cada 10 niveles"`

### Task 4: Ilustraciones en el Diccionario

**Files:**
- Modify: `juego.js` (`listarDiccionario`, ~línea 371), `estilos.css` (`.termino`), `glosario.js` (comentario del encabezado)

**Interfaces:**
- Consumes: `GLOS` (ya existe; `g.k` puede ser `'img:ruta'`).

- [ ] **Step 1: Implement.** En `listarDiccionario`, si `String(g.k).startsWith('img:')`, se agrega `<img class="termino-img" src="${esc(g.k.slice(4))}" alt="" loading="lazy">` antes del `<h3>`. En `estilos.css`, `.termino-img` va flotando a la derecha, de 64 × 85 px, con `border-radius: 8px` y `object-fit: cover`. En `glosario.js` se actualiza el encabezado: el tercer campo ahora es «imagen opcional para el Diccionario (`img:ruta`)»; los otros tipos de dibujo se ignoran. Las entradas no se tocan.
- [ ] **Step 2: Verificar.** En el Diccionario, buscar «Bombonera», «Maradona» y «Boca»: cada una debe mostrar su imagen. Son 21 entradas con imagen y ninguna imagen rota (consola sin 404).
- [ ] **Step 3: Commit** `git add juego.js estilos.css glosario.js && git commit -m "Las ilustraciones pasan al Diccionario"`

### Task 5: Publicación, documentación y revisión en el celular

**Files:**
- Modify: `sw.js` (`CACHE` → `'gambeta-v9'` y `'camisetas.js'` en `ARCHIVOS`), `CLAUDE.md` (fila `camisetas.js` en la tabla, fila de `figuritas.js` actualizada y nota «para cambiar una figurita, editar `camisetas.js`; correr `npm test`»)
- Modify: memoria `firefly-pendientes.md` (las figuritas de Mundial y Barrilete se cancelan; queda opcional el encabezado del Barça)

- [ ] **Step 1: Editar `sw.js` y `CLAUDE.md`** como se indica arriba.
- [ ] **Step 2: Ejecutar** `npm test` → PASS.
- [ ] **Step 3: Revisión en el celular** (skill `ecc:browser-qa`, en 360 × 740 y 390 × 844, vertical y horizontal):
  - El álbum, una dorada abierta y el dorso con el nombre más largo se ven bien, sin texto cortado.
  - Volver a jugar el nivel 10 ya ganado no da un sobre nuevo.
  - Después de `S.avance = 250`, el aviso de la próxima dorada no aparece.
- [ ] **Step 4: Commit** `git add sw.js CLAUDE.md && git commit -m "Publica el álbum de camisetas (cache v9)"`. **No hacer push** sin que la persona lo pida.
