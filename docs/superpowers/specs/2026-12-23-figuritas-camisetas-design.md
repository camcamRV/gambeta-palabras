# Figuritas de camisetas: jugadores de Boca y del Barça

Fecha: 2026-12-23 · Estado: aprobado por la persona (2026-12-23), con la lista de doradas propuesta

## Intención

Hoy cada nivel da una figurita de su palabra estrella (Bombonera, Xeneize…). La persona que encargó el juego quiere que **las figuritas que Abraham colecciona sean camisetas de jugadores** que pasaron por **Boca Juniors** y por el **FC Barcelona**, de todas las épocas, desde la fundación de cada club hasta hoy. **Los más emblemáticos son premios especiales: uno cada 10 niveles.** La idea es que llenar el álbum se sienta como juntar figuritas de verdad, con la emoción de una dorada cada tanto.

## Decisiones de la persona

- **Opción B:** jugadores de Boca **y** jugadores del Barça (no solo los que jugaron en ambos). Como no se pueden incluir miles con datos confiables, se hace una **selección** de todas las épocas.
- **Un emblemático cada 10 niveles:** los niveles 10, 20, 30… 250 dan una figurita dorada.
- **Enfoque 1:** el álbum actual de palabras **se reemplaza** por el álbum de camisetas. Las definiciones de las palabras siguen en el Diccionario.

## Objetivos

- 252 figuritas, una por nivel: **25 doradas** (niveles 10, 20… 250) y **227 comunes**.
- Cada figurita muestra la camiseta del club con **apellido y número**, y al darla vuelta, datos verificados del jugador.
- El álbum se ordena por **club y época**, con una página de **Leyendas** para las doradas.

## Fuera del alcance

- Todos los jugadores de la historia. Es una selección; se puede ampliar después.
- Fotos, caras o dibujos de los jugadores.
- Estadísticas exactas (partidos y goles): cambian y son fáciles de equivocar.
- Técnicos, salvo que también hayan sido jugadores del club (en ese caso cuenta su etapa como jugador).

## Lo que haría que fracase aunque funcione

- **Datos falsos o inventados** (años, posición, un dato curioso que no ocurrió). Es peor un jugador dudoso que uno menos.
- Usar escudos, logos, sponsors o fotos oficiales (regla del proyecto).
- Que Abraham pierda lo que ya ganó o se cambie la clave de guardado `gambeta-palabras-v1`.
- Que en los primeros niveles solo salgan jugadores desconocidos y el álbum aburra.

## Restricciones

- Sitio estático, sin build; funciona desde GitHub Pages y sin conexión (PWA).
- Español con términos de Latinoamérica.
- Subir `CACHE` en `sw.js` y agregar los archivos nuevos a `ARCHIVOS`.

## Enfoques considerados

1. **Reemplazar el álbum de palabras por uno de camisetas** — *elegido*. Es lo que se pidió; el Diccionario ya conserva las definiciones; un solo premio por nivel, claro.
2. **Dos álbumes (palabras + camisetas)** — conserva todo, pero cada nivel da dos figuritas, la pantalla del sobre se carga y el premio se siente repetido.

## Cómo se construye

### Datos: `camisetas.js` (archivo nuevo, editable a mano)

Una lista ordenada de 252 jugadores. **La posición en la lista es el nivel** (el primero es la figurita del nivel 1). Cada entrada:

```js
{ n: "Juan Román Riquelme", c: "boca" | "barca" | "ambos", num: 10, anios: "1996-2002, 2007-2014",
  pos: "Mediocampista", pais: "Argentina", dato: "Ganó 3 Copas Libertadores con Boca.", dorada: true }
```

- `num` es el dorsal más asociado al jugador. Si jugó antes de que existieran los números (o no se sabe con certeza), se omite y la camiseta lleva una estrella (el dibujo actual ya lo hace).
- `anios`: los años en el club (si jugó en ambos clubes, los dos períodos, por ejemplo "Boca 1981-82, 1995-97 · Barça 1982-84").
- `dato`: una frase corta (≤ 140 caracteres), verificable.
- Las posiciones 10, 20… 250 tienen `dorada: true`; un test lo comprueba.

**Reparto (mi propuesta):** alrededor de la mitad de cada club. Las comunes van **alternando Boca y Barça** y **mezclando épocas**: se reparten en bloques de 10 niveles y cada bloque trae jugadores de distintas épocas, así hay nombres conocidos desde el principio y también figuritas históricas.

**Doradas (aprobadas):** las que jugaron en los dos clubes (Maradona, Riquelme) más ídolos de cada uno. Boca: Palermo, Tevez, Rattín, Roma, Gatti, Marzolini, Varallo, Cherro, Guillermo Barros Schelotto, Córdoba. Barça: Messi, Cruyff, Kubala, Xavi, Iniesta, Puyol, Ronaldinho, Koeman, Samitier, Luis Suárez Miramontes, Stoichkov, Busquets, Rivaldo. La **última dorada (nivel 250) es Maradona**, que jugó en los dos clubes; Messi y Riquelme van en hitos destacados (por ejemplo, 100 y 200).

**Verificación:** cada jugador se revisa contra fuentes públicas (club, años y posición). Si no se puede confirmar, se reemplaza. En el commit se deja una lista de los que se revisaron.

### Dibujo: `figuritas.js`

- Camiseta de Boca: azul con franja amarilla (ya existe). Barça: rayas azulgrana (ya existe).
- **Nueva:** camiseta mitad Boca y mitad Barça para los que jugaron en los dos (solo en comunes; las doradas son lisas).
- Sin escudos ni sponsors.
- **Comunes:** fondo con los colores del club, como hoy.
- **Doradas:** **una camiseta dorada lisa, con un dibujo sencillo** (decisión de la persona: siguen siendo camisetas, no ilustraciones, y sin detalles complicados). Toda de oro, sin rayas ni franja, con apellido y número en azul marino. El club se lee en el dorso y en una línea chica de la figurita. Marco dorado con estrella (el estilo `dorada` que ya existe) y la palabra «LEYENDA».
- Las 4 ilustraciones que no son de Firefly (`diego.jpg`, `diez.jpg`, `campeones.jpg`, `boca-equipo.jpg`) **no se usan en figuritas**: pasan al Diccionario como las demás (21 entradas con imagen). `boca-equipo.jpg` sigue también como encabezado de la saga Boca en el mapa.
- Abajo, el nombre como se conoce al jugador (por ejemplo «ROMÁN RIQUELME»; en la camiseta va el apellido).

### Dorso de la figurita

`Nº 10 · Boca Juniors` · nombre completo · posición y país · años en el club · el dato. Para las doradas, una línea «Leyenda».

### Álbum (`juego.js`, `pintarFiguritas`)

- Contador `X / 252` (igual que hoy).
- Páginas: **Leyendas** (las 25 doradas) · **Boca Juniors** por época · **FC Barcelona** por época. Las épocas son tramos de años fijos (por ejemplo «1905-1939», «1940-1969», «1970-1989», «1990-2009», «2010-hoy»); un jugador va en la época en que empezó en el club.
- Los casilleros vacíos muestran el **nivel que los da**. En la página de Leyendas dicen, por ejemplo, «Nivel 30».

### Sobre al ganar (`juego.js`)

- Común: el sobre de hoy.
- Dorada: sobre dorado, texto «¡Figurita dorada!», confeti y sonido de festejo.
- En la pantalla del nivel o en el mapa, una línea chica «Faltan N niveles para la próxima dorada» (mi propuesta, para motivar).

### Palabra estrella y Diccionario

- La palabra estrella sigue igual, pero se quita el texto «Encuéntrala para ganar su figurita» (ahora la figurita sale al completar el nivel).
- Las 17 ilustraciones de Firefly (`img:` en `glosario.js`) se muestran como imagen chica en su entrada del Diccionario.
- La nota de pendientes de Firefly (Mundial, Barrilete, encabezado Barça) queda **cancelada** en lo que toca a figuritas; el encabezado del Barça en el mapa sigue siendo opcional.

### Progreso

`S.figus` ya guarda los números de nivel; no cambia. Quien ya ganó las figuritas de los niveles 1 a 5 ahora tiene las camisetas 1 a 5. No hace falta reiniciar el progreso.

### Publicación

- `camisetas.js` en `index.html` (antes de `juego.js`) y en `ARCHIVOS` de `sw.js`; subir `CACHE`.
- Actualizar la tabla de archivos de `CLAUDE.md` y el texto de ayuda («Cada nivel completado te da un sobre…»).

## Lo que decide quien lo construye

- La lista exacta de las 227 comunes (respetando reparto, épocas y verificación).
- El orden de las doradas, salvo Maradona en el nivel 250.
- Los detalles visuales (tamaños, texto «LEYENDA», animación del sobre dorado).
- Los tramos exactos de las épocas.
