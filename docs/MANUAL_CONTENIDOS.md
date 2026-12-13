# Manual para actualizar contenidos

Después de cualquier cambio: `node herramientas/generar-precache.mjs`.

## 1. Cambiar textos educativos

Archivo: `src/data/fichas.js`. Cada ficha tiene:

```js
estanque: {
  categoria: 'ferroviario',          // categoría del álbum
  etiqueta: 'Secretos de la Pampa',  // título de la ventana: ¡Nuevo descubrimiento!, ¿Sabías que...?, etc.
  titulo: 'El estanque de agua',
  texto: '...',                      // máximo 3-4 frases cortas
  sabias: '...',                     // dato curioso (opcional)
  ilustracion: 'estanque_agua',      // clave de imagen
  foto: 'foto_estanque_agua',        // foto real (se desbloquea al encontrarla)
  fuente: 'F1',                      // referencia en docs/FUENTES.md
}
```

Si cambias un texto que ya tiene audio grabado, vuelve a grabar ese audio.

Los mensajes de la narradora (bienvenida, instrucciones, felicitaciones) están en `src/data/narracion.js`.

## 2. Agregar las narraciones grabadas (voz profesional)

1. Exporta la lista de guiones: `node herramientas/exportar-guiones.mjs` → `docs/GUIONES_NARRACION.md` y `docs/guiones_narracion.csv`.
2. La locutora graba **un archivo por guion**, con el nombre exacto de la columna "Archivo" (por ejemplo `bienvenida.mp3`, `ficha_estanque.mp3`).
   - Formato: MP3, 44.1 kHz, mono, 96–128 kbps. Normalizar a −16 LUFS, sin música de fondo, con 0,3 s de silencio al inicio y al final.
3. Copia los archivos en `assets/audio/narracion/`.
4. Edita `assets/audio/narracion/disponibles.json` y escribe la lista de identificadores grabados, por ejemplo:
   ```json
   ["bienvenida", "seleccion", "m1_intro", "ficha_estanque"]
   ```
5. Ejecuta `node herramientas/generar-precache.mjs`.

El juego usa automáticamente el audio grabado cuando existe; si falta alguno, usa la voz provisoria del dispositivo (que se puede desactivar en Opciones). Cuando estén todas las grabaciones, se recomienda dejar **Voz provisoria del dispositivo = No**.

### Indicaciones para la locutora

- Voz femenina juvenil, cálida, dulce, alegre y natural, como quien cuenta un cuento.
- Español de Chile, pronunciación clara, ritmo lento (100–120 palabras por minuto), pausas entre frases.
- Emoción moderada: sin exagerar, sin apuro.
- Pronunciar bien: Baquedano, Sierra Gorda, Chacabuco, Caracoles, Ferronor, Baldwin (BÓL-duin), tornamesa.
- Grabar primero una **muestra** (`bienvenida` + `ficha_tornamesa`) para aprobación.

## 3. Fotografías reales

Coloca la foto en `assets/img/fotos/nombre.jpg` (máximo 1280 px de ancho), agrega su nombre a la lista `FOTOS` en `src/scenes/CargaScene.js` y úsala en una ficha como `foto: 'foto_nombre'`. Registra autor y licencia en `docs/LICENCIAS.md`.

## 4. Imágenes y personajes

- Imágenes: `assets/img/<carpeta>/<clave>.png` y su clave en `IMAGENES` de `src/scenes/CargaScene.js`.
- Hojas de animación: `assets/img/personajes/mila_sheet.png` y `teo_sheet.png` (cuadros de 240×280 px, en fila: caminar 1-4, celebrar). Si llegan hojas nuevas con más cuadros, se actualizan los números de cuadro en `crearAnimaciones()` (mismo archivo).

## 5. Agregar un mundo nuevo

1. En `src/config.js`, en `MUNDOS`, cambia `disponible: true` y define `escena: 'Mundo2Chacabuco'`.
2. Copia `src/scenes/Mundo1Baquedano.js` como base, cambia elementos, puntos de descubrimiento y misiones.
3. Registra la escena en `src/main.js` (lista `scene`).
4. Agrega sus fichas en `src/data/fichas.js` (con `mundo: 'chacabuco'`) y el estado de misiones en `src/systems/save.js`.
5. Agrega la música en `assets/audio/musica/` y su carga en `CargaScene.js`.

## 6. Nuevos personajes

Agrega una entrada en `PERSONAJES` (`src/config.js`), su hoja de animación y su retrato, y crea sus animaciones en `crearAnimaciones()`.
