# Francés — pronombres y los verbos être y avoir

Actividad nueva bajo "Francés": los pronombres personales sujeto y la conjugación
completa de los verbos **être** (ser/estar) y **avoir** (tener), con tarjetas, tablas,
quiz, parejas, escucha y frases. Sigue el patrón del resto de la web: una carpeta
autocontenida, se abre con doble clic, sin servidor y sin conexión.

## Specs

S1. «añade una sección con actividades para aprender los pronombres y los verbos "ser" y
    "tener" en francés.» — Bajo Francés hay una actividad nueva dedicada a los pronombres
    personales sujeto (je, tu, il, elle, nous, vous, ils, elles) y a los verbos être
    («ser/estar») y avoir («tener») en presente. Cada pronombre y cada forma verbal lleva su
    traducción al español, una frase de ejemplo, la grabación de la forma y la de la frase,
    y la actividad está enlazada desde el menú del portal. Funciona sin conexión: el sonido
    sale de ficheros MP3 incluidos y, si faltan, la página lo avisa y se puede usar todo
    menos los modos que escuchan.

S2. «actividades» — La actividad trae cinco modos de práctica: Tarjetas (los pronombres y
    las dos tablas de conjugación completas), Quiz (traducción del pronombre en los dos
    sentidos y elegir la forma que completa la frase), Parejas (cada pronombre con su
    traducción), Escucha (oír una forma verbal y elegir cómo se escribe) y Frases (oír la
    frase de ejemplo y elegir la forma que usa).

## Tasks

| ID | Tarea | Specs | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | Datos: pronombres y conjugaciones (`datos.js`) + generador de audio | S1 | inline | cd0fc51 |
| T2 | Página de la actividad: tarjetas, tablas, quiz, parejas, escucha y frases | S1, S2 | inline | 1274ffd |
| T3 | Grabaciones de las 24 entradas (24 palabras y 24 frases) | S1 | inline | cd0fc51 |
| T4 | Verificación en Chromium real de la actividad y del portal | S1, S2 | inline | 03b0632 |
| T5 | Tarjeta en el portal, README y este documento | S1 | inline | 2d268a6 |

Reparto en commits y tamaño de revisión: cuatro commits de trabajo más el de
documentación. El corte natural son ficheros nuevos y autocontenidos, y cada uno se
revisa solo: `datos.js` + generador + las 48 grabaciones (282 líneas escritas),
`index.html` (1 368 líneas), `verificar.mjs` (+434 líneas) y la tarjeta del portal. La
página es una rebanada por encima de las ~400 líneas: es un fichero nuevo que se escribe
de una vez y partirla habría exigido versiones intermedias artificiales de un menú y de
unos modos que no funcionan hasta estar completos.

## Log

L1 (petición del usuario, literal):

> añade una sección con actividades para aprender los pronombres y los verbos "ser" y "tener" en francés.

L2 (evidencia): la convención de la asignatura ya está fijada por `colores/`, `numeros/` y
`dias/`: una carpeta por actividad con `index.html` (CSS y JS dentro), `datos.js` como única
fuente del vocabulario y `assets/audio/<palabra>.mp3` + `<palabra>-phrase.mp3`. Las
grabaciones las produce `scripts/generate-audio.mjs` leyendo esos mismos `datos.js`.
`verificar.mjs` comprueba contenido, flujo de juego, audio real y el portal en Chromium.

L3 (decisión): la actividad se llama «Pronombres y verbos» y vive en
`primaria/5/frances/pronombres-verbos/`. Se incluyen los ocho pronombres sujeto (je, tu,
il, elle, nous, vous, ils, elles) y las dos conjugaciones completas en presente, con
`être` como «ser/estar» y `avoir` como «tener», que es lo que pide la petición.

L4 (decisión): el generador de audio admite un campo opcional `audio` por entrada para
nombrar el fichero. Sólo lo usa `j'ai`, cuyo apóstrofo no queremos en un nombre de fichero
(`jai.mp3`). Sin ese campo el comportamiento es el de siempre, así que colores, números y
días no cambian.

L5 (decisión): las opciones del quiz de conjugación son las formas verbales sueltas
(«suis», «es», «est»…) sobre una frase con hueco que ya trae el sujeto («Elle ___ à
l'école.»), para que elegir no sea copiar el pronombre de la opción. Cada entrada guarda
explícitamente su `forme` y su `cloze`, sin recortar cadenas en tiempo de ejecución.

L6 (evidencia, T4): `node primaria/5/frances/verificar.mjs` → **231 comprobaciones OK,
todo verde** (eran 183 antes de esta actividad: las 48 nuevas pasan junto a las de
siempre), incluidas las dos tablas de conjugación, los cinco modos, el audio real de las
48 grabaciones y el portal con cuatro actividades de Francés.
