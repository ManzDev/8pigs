# Principal

- Webapp de sólo cliente (Javascript) que utilizará WebAudio para generar música.
- Estará construida en Javascript client-side moderno, utilizando ESM. Sin pnpm.
- Si necesitas convertir de .WAV a .MP3, crea un script que utilice el CLI `ffmpeg`
- Prioriza que el código sea modular, separado en ficheros de no más de 100 lineas.

# UI

- Debe ser completamente client-side, utilizando HTML, CSS y Javascript.
- Utiliza un fondo completamente negro, muy minimalista con accents de colores intensos (rojo, azul, verde, etc...) y tipografía en blanco.
- Descarga y utiliza la tipografía Jersey 10 para titulares y la tipografía Helix Mono para el texto normal. Colocala en una carpeta de `fonts/` en formato `.woff2`. Utiliza el comando `woff_compress` para convertir de `.ttf` a `.woff2`.
- La web debe mostrar varios paneles: 01 - Detalles de la canción (bpm, key, scale, compases). 02 - Canales/instrumentos (drums, bass, etc...). 03 - Onda de reproducción de la canción, con botón de play, loop y volumen general. Botón para descargar en `.wav`.
- Asigna un BPM, key, scale y número de compases por defecto en sus respectivos inputs (01 - detalles)

# Generador de Música

- La música a generar será música de estilo 8 bits. La canción estará formada por varios canales, cada uno con un instrumento: drums, bass, hihat, synth, pad, lead y vocals.
- Cada canal se puede mutear con un botón y modificar el volumen de dicho canal.
- Cada canción debe tener un BPM, un tono (key), una escala y un número de compases (por defecto, 8).
- Cada canal (instrumento) se basará en una semilla (seed) para generar lo que suena con ese instrumento. Ten en cuenta que tienes que generar un patrón en cada instrumento para que la música no sea caótica y tenga una cierta coherencia musical.
- Los instrumentos deben ser modulares y generados con código. Crea una carpeta `instruments/` y dentro guarda el código `.js` para cada instrumento.
- El motor de música debe generar la canción, preocupándose de la coherencia del ritmo, duración, compases, etc, y aplicar las semillas en cada canal/instrumento para generar diferentes notas o melodías, intentando siempre que no sean caóticas.
