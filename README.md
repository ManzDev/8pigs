# 8PIGS


![8pigs](assets/8pigs-logo.png)

Generador procedural de música chiptune 8-bit, 100 % client-side sin frameworks. HTML, CSS y JavaScript ESM con Web Audio API.

Creado por [ManzDev](https://manz.dev/) en directo de Twitch/Youtube.

## Utilizar

Puedes levantar el proyecto con:

```bash
pnpx servor . --reload
```

## Qué hace

- **01 · Detalles de la canción**: BPM (60–200), tonalidad, escala (menor, mayor, dórica, frigia, lidia, mixolidia) y compases (4, 8 o 16).

- **02 · Semillas de Twitch**: panel opcional para elegir un canal de Twitch para usar como semilla.

- **03 · Instrumentos**: Canales por instrumento (drums, bass, hihat, synth, pad, lead y vocals).

- **04 · Patrones**: grid de patrones que repite la onda base. Puedes repetir ese patrón varias veces. Incluye reproductor de canción completa y descargas en `.wav`, `.mid` (MIDI multipista) y `.json`.

- **05 · Configuración JSON**: editor con la configuración completa de la canción (parámetros, canales con semilla/volumen/mute y patrones) para poder reconstruirla. También se puede importar un `.json` desde el botón `IMPORTAR JSON` del panel 01.

## Tipografías

- **Jersey 10** — Sarah Cadigan-Fried, SIL Open Font License 1.1 (`fonts/Jersey10-OFL.txt`).
- **Helix Mono** — HelixDB, SIL Open Font License 1.1 (`fonts/HelixMono-OFL.txt`).
