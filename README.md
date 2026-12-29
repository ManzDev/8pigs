# 8PIGS

Generador procedural de música chiptune 8-bit, 100 % client-side. Sin frameworks, sin dependencias instaladas y sin build: HTML, CSS y JavaScript ESM con Web Audio API.

## Cómo probar

Los módulos ESM necesitan servirse por HTTP. Desde la raíz del proyecto:

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080`.

## Qué hace

- **01 · Detalles de la canción**: BPM (60–200), tonalidad, escala (menor, mayor, dórica, frigia, lidia, mixolidia) y compases (4, 8 o 16). Por defecto: 124 BPM, D menor, 8 compases. `NUEVA CANCIÓN` aleatoriza esos cuatro parámetros; `NUEVA VARIACIÓN` cambia todas las semillas de canales.
- **02 · Semillas de Twitch**: panel opcional con checkbox. Si está desactivado, todo funciona como siempre. Al activarlo se conecta de solo lectura al chat de Twitch de `manzdev` mediante [`mtmi`](https://github.com/manzdev/mtmi) (cargado desde unpkg). `🔴 REC` empieza a guardar los mensajes del chat por usuario; `🔲 STOP` detiene la grabación y crea la lista de usuarios con su nick, sus mensajes y una semilla alfanumérica derivada de ellos. Cada usuario se puede arrastrar sobre un canal de instrumento para asignarle su semilla y mostrar su nick en el canal.
- **03 · Instrumentos**: panel colapsable/expandible que reúne los canales (drums, bass, hihat, synth, pad, lead y vocals) y el reproductor de la onda base. Cada canal tiene su propia semilla, botón de mute y volumen; el botón de semilla regenera solo ese instrumento. El reproductor base incluye play/pausa (también con `Espacio`), bucle sin silencio final (las colas de las notas se pliegan al inicio para un loop continuo), volumen general, búsqueda haciendo clic en la onda y descarga en WAV estéreo de 16 bits a 44,1 kHz.
- **04 · Patrones**: grid de patrones que repite la onda base. El campo `REPETICIONES` fija cuántos patrones hay y cada celda activa o desactiva un instrumento en ese patrón. El dado aleatoriza la estructura. Incluye reproductor de la canción completa (play/pausa, loop, bucle, búsqueda en la onda y descarga WAV de todos los patrones) y estadísticas de duración total.

- **05 · Configuración JSON**: editor con la configuración completa de la canción (parámetros, canales con semilla/volumen/mute y patrones). `COPIAR` copia el JSON al portapapeles; pegar otro JSON y pulsar `APLICAR` reconstruye la canción, actualiza la interfaz y vuelve a sintetizar la onda base y la canción completa.

El estado (parámetros, semillas, volúmenes, mute, loops, volumen general, panel de Twitch, usuarios capturados, patrones y panel colapsado) se guarda en `localStorage`.

## Motor musical

- `src/music/theory.js` construye la progresión de acordes a partir de la escala y la tonalidad.
- `src/music/song.js` crea el contexto de la canción y pasa a cada instrumento su propio generador pseudoaleatorio derivado de su semilla. La progresión es compartida, así que todos los canales van a la misma armonía.
- Cada instrumento de `src/instruments/` usa su semilla para variar patrones rítmicos, registro, contorno melódico, voicing y timbre, además de generar y sintetizar sus eventos (nota, tiempo, duración, velocity).
- `lead` y `vocals` se alternan por bloques de 4 compases: el lead hace llamada/respuesta en los compases 1 y 4, y la voz canta en los compases 2 y 3.
- `src/audio/engine.js` renderiza la onda base con `OfflineAudioContext`, un compresor suave y el volumen/mute de cada canal. `src/audio/fullSong.js` encadena los patrones activos, conservando las colas entre patrones para construir la canción completa. El volumen general solo afecta a la reproducción en vivo.
- `src/audio/wav.js` codifica el `AudioBuffer` resultante (onda base o canción completa) como WAV PCM de 16 bits.
- `src/twitch/` encapsula la conexión con `mtmi`, la grabación de mensajes por usuario, la generación de semillas y la asignación a canales.

## Estructura

```text
index.html            Documento único y accesible
styles/               Reset, layout, paneles, controles y responsive
fonts/                Jersey 10 y Helix Mono en woff2 + licencias OFL
src/
  main.js             Orquestación de estado, render y UI
  actions.js          Manejadores de interacción
  state.js/storage.js Estado y persistencia
  music/              RNG, teoría, melodía y generación de canción
  instruments/        Un módulo por instrumento + helpers de síntesis
  audio/              Motor offline, canción completa, DSP, reproducción y export WAV
  twitch/             Cliente mtmi, sesión de chat, semillas y acciones
  ui/                 Controles, canales, patrones, reproductores, Twitch y onda
```

## Tipografías

- **Jersey 10** — Sarah Cadigan-Fried, SIL Open Font License 1.1 (`fonts/Jersey10-OFL.txt`).
- **Helix Mono** — HelixDB, SIL Open Font License 1.1 (`fonts/HelixMono-OFL.txt`).

Ambas se convirtieron de `.ttf` a `.woff2` con `woff2_compress` (alias `woff_compress`).
