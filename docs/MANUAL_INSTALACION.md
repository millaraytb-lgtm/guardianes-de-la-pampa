# Manual de instalación (computador)

El juego es una página web. Solo necesita un **servidor local** sencillo; no requiere internet una vez descargado.

## Opción A — Python (Windows, Mac o Linux)

1. Instala Python 3 si no lo tienes (https://www.python.org).
2. Descomprime el ZIP.
3. Abre una terminal en la carpeta `guardianes-de-la-pampa`.
4. Ejecuta: `python -m http.server 8080` (en Mac/Linux puede ser `python3`).
5. Abre el navegador en **http://localhost:8080**.

## Opción B — Node.js

`npx serve .` y abre la dirección que aparece.

## Opción C — Visual Studio Code

Instala la extensión *Live Server*, abre la carpeta y presiona **Go Live**.

## Importante

- No abras `index.html` con doble clic: el navegador bloquea partes del juego en `file://`.
- Navegadores recomendados: Chrome, Edge, Firefox o Safari actualizados.
- La primera vez el juego guarda todos sus archivos en el dispositivo (unos 13 MB). Desde ahí funciona sin conexión.
- Si cambias archivos del juego, ejecuta `node herramientas/generar-precache.mjs` y recarga. Aparecerá el aviso "¡Hay una nueva versión del juego!" para actualizar.

## Controles

| Acción | Teclado | Pantalla táctil |
|---|---|---|
| Caminar | ← → o A D (manteniendo, empieza a correr) | Flechas abajo a la izquierda |
| Saltar | Espacio o ↑ (configurable) | Botón de flecha grande, abajo a la derecha |
| Descubrir / interactuar | E (configurable) | Botón de la mano |
| Pausa | Esc o P | Botón de pausa arriba |
