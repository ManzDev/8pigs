# 8PIGS

Generador procedural de música chiptune 8-bit, 100 % client-side. Sin frameworks, sin dependencias y sin build: HTML, CSS y JavaScript ESM con Web Audio API.

## Cómo probar

Los módulos ESM necesitan servirse por HTTP. Desde la raíz del proyecto:

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080`.

## Qué hace

- **01 · Detalles de la canción**: BPM (60–200), tonalidad, escala (menor, mayor, dórica, frigia, lidia, mixolidia) y compases (4, 8 o 16). Por defecto: 124 BPM, D menor, 8 compases. `NUEVA CANCIÓN` aleatoriza esos cuatro parámetros; `NUEVA VARIACIÓN` cambia todas las semillas de canales.
- **02 · Canales / instrumentos**: drums, bass, hihat, synth, pad, lead y vocals. Cada canal tiene su propia semilla, botón de mute y volumen. El botón de semilla regenera solo ese instrumento.
- **03 · Onda de reproducción**: play/pausa (también con `Espacio`), bucle sin silencio final (las colas de las notas se pliegan al inicio para un loop continuo), volumen general, búsqueda haciendo clic en la onda y descarga en WAV estéreo de 16 bits a 44,1 kHz.

El estado (parámetros, semillas, volúmenes, mute, loop y volumen general) se guarda en `localStorage`.

## Motor musical

- `src/music/theory.js` construye la progresión de acordes a partir de la escala y la tonalidad.
- `src/music/song.js` crea el contexto de la canción y pasa a cada instrumento su propio generador pseudoaleatorio derivado de su semilla. La progresión es compartida, así que todos los canales van a la misma armonía.
- Cada instrumento de `src/instruments/` genera sus eventos (nota, tiempo, duración, velocity) y también los sintetiza con nodos Web Audio.
- `lead` y `vocals` se alternan por bloques de 4 compases: el lead hace llamada/respuesta en los compases 1 y 4, y la voz canta en los compases 2 y 3.
- `src/audio/engine.js` renderiza la mezcla completa con `OfflineAudioContext`, un compresor suave y el volumen/mute de cada canal. El volumen general solo afecta a la reproducción en vivo.
- `src/audio/wav.js` codifica el `AudioBuffer` resultante como WAV PCM de 16 bits.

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
  audio/              Motor offline, DSP, reproducción y export WAV
  ui/                 Controles, canales, patrones y onda
```

## Tipografías

- **Jersey 10** — Sarah Cadigan-Fried, SIL Open Font License 1.1 (`fonts/Jersey10-OFL.txt`).
- **Helix Mono** — HelixDB, SIL Open Font License 1.1 (`fonts/HelixMono-OFL.txt`).

Ambas se convirtieron de `.ttf` a `.woff2` con `woff2_compress` (alias `woff_compress`).
