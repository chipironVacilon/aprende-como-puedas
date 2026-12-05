# Francés — los días de la semana

Actividad nueva bajo "Francés": los siete días de la semana en francés, con tarjetas,
quiz, parejas, escucha, frases y un juego arcade propio. Sigue el patrón del resto de la
web: una carpeta autocontenida por actividad, se abre con doble clic, sin servidor y sin
conexión.

## Specs

S1. «añade una sección para aprender los días de la semana en francés» — Bajo Francés hay
    una actividad nueva para aprender los siete días de la semana en francés
    (lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche) con su traducción al
    español, una frase de ejemplo, la grabación de la palabra y la de la frase, y está
    enlazada desde el menú del portal. La actividad funciona sin conexión: el sonido sale
    de ficheros MP3 incluidos y, si faltan, la página lo avisa y se puede jugar a todo
    menos a los modos que escuchan.

S2. «Incluye un juego arcade.» — La actividad incluye un juego arcade propio, jugable con
    teclado y con botones táctiles, con objetivo, puntuación, vidas, niveles y pantalla de
    final. Se practica el vocabulario de la actividad: hay que atrapar la palabra francesa
    del día que pide el objetivo en español.

## Tasks

| ID | Tarea | Specs | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | Documento de tarea y datos de los días (`datos.js` verificable) | S1 | inline | 4f5bd9c |
| T2 | Página de la actividad: tarjetas, quiz, parejas, escucha y frases | S1 | inline | eed8961 |
| T3 | Juego arcade "Atrapa el día" (`arcade.js`) y su modo en el menú | S2 | inline | 336b148 |
| T4 | Grabaciones de las 7 palabras y las 7 frases (generador + MP3) | S1 | inline | 4f5bd9c |
| T5 | Verificación en Chromium real de la actividad y del portal | S1, S2 | inline | c25e856 |
| T6 | Tarjeta en el portal y README | S1 | inline | b6bf317 |

Reparto en commits y tamaño de revisión (L7): cinco commits de trabajo, **2 640
líneas nuevas** en total. El corte natural son tres ficheros nuevos y autocontenidos
(`datos.js`, `arcade.js`, `index.html`); partirlos más habría exigido versiones
intermedias artificiales de una página que se escribe de una vez. El arcade (587
líneas) y la página (1 405 líneas) van en commits separados para que se puedan
revisar por su cuenta.

## Log

L1 (petición del usuario, literal):

> añade una sección para aprender los días de la semana en francés. Incluye un juego arcade.

L2 (evidencia): la convención de la asignatura ya está fijada por `colores/` y `numeros/`:
una carpeta por actividad con `index.html` (CSS y JS dentro), `datos.js` como única fuente
del vocabulario, y `assets/audio/<palabra>.mp3` + `<palabra>-phrase.mp3`. Las grabaciones
las produce `scripts/generate-audio.mjs` leyendo esos mismos `datos.js`. La actividad nueva
sigue esa convención en vez de inventar otra.

L3 (decisión): el arcade no reutiliza `vendor/littlejs.min.js` de la actividad de inglés:
el juego de los días es pequeño y se escribe con canvas 2D sin dependencias, para que la
carpeta de francés siga sin `vendor/` y el arcade no arrastre 200 KB de motor.

L4 (decisión): el juego es "Atrapa el día". El objetivo muestra un día en español y las
palabras francesas caen por carriles; hay que atrapar la correcta con la barra, que se
mueve de carril en carril con flechas, A/D o los botones táctiles. Fallar o dejar caer la
correcta cuesta una vida. Tres vidas, subida de nivel cada 6 aciertos y estrellas para el
perfil que comparten todos los modos de la actividad.

L5 (decisión): los modos con sonido son los mismos que en las otras dos actividades
(Escucha y Frases). El modo nuevo que aporta valor didáctico propio es el arcade: obliga a
reconocer la palabra escrita en francés a contrarreloj.

L6 (evidencia, T5): `node primaria/5/frances/verificar.mjs` → **183 comprobaciones OK,
todo verde**, incluido jugar el arcade de verdad (atrapar el objetivo suma un punto y
cambia de día, dejar escapar cuesta una vida, tres vidas terminan la partida con «¡Fin!»
y estrellas guardadas) y la página sin carpeta `assets` (Escucha y Frases apagadas, aviso
visible, arcade jugable). Costó tres rondas: el motor del arcade se pasó a pasos fijos de
1/60 s porque en un navegador headless el reloj de fotogramas llega muy espaciado y la
partida se ralentizaba hasta no poder atrapar nada, y la comprobación coloca la barra
tocando la pista en vez de con pulsaciones de flecha, que a pocos fotogramas por segundo
se quedaban cortas y hacían oscilar la barra.

L7 (decisión): el trabajo son cinco commits de ~2 640 líneas, por encima de la rebanada de
revisión de ~400 líneas. Repartirlo más habría exigido estados intermedios artificiales
de ficheros nuevos que se escriben de una vez; el arcade va en su propio commit para que
se pueda revisar aparte. Si esto se convierte en una pull request, el orden de lectura es
`datos.js` → `arcade.js` → `index.html` → `verificar.mjs` → portal.
