# Nitidez y resolución (versión 0.4)

## 1. El canvas se dibuja con los píxeles reales de la pantalla

Antes el juego se dibujaba siempre en 1280×720 y el navegador lo estiraba, por eso en Full HD o en celulares se veía borroso.

Ahora (`src/config.js` → `RES`):
- El diseño sigue siendo de 1280×720 unidades lógicas, así que no cambia ninguna posición ni funcionalidad.
- El canvas se crea con `1280·RES × 720·RES` píxeles, donde `RES` depende del tamaño de la ventana y de la densidad de píxeles del dispositivo, redondeado hacia arriba en pasos de 0,25:

| Pantalla | Canvas real |
|---|---|
| Notebook 1366×768 | 1600×900 |
| Full HD 1920×1080 | 1920×1080 |
| 2560×1440 o pantalla retina | 2560×1440 |
| 4K (tope de escritorio: 3) | 3840×2160 |
| Celulares y tablets (tope: 2, para cuidar memoria y fluidez) | hasta 2560×1440 |

- Cada cámara usa `zoom = RES` (`src/systems/nitidez.js`). Los objetos fijos en pantalla se compensan con `FIJO_X`/`FIJO_Y`.
- Los toques y clics se convierten a coordenadas lógicas con `getWorldPoint`, así que los controles táctiles y los deslizadores siguen funcionando igual.
- Configuración de Phaser: `antialias: true`, `roundPixels: false`, `mipmapFilter: LINEAR_MIPMAP_LINEAR` (reducción suave) y `powerPreference: high-performance`.

## 2. Textos nítidos
Todos los textos se rasterizan a la resolución real (`resolution: RES`). Las fuentes Baloo 2, Fredoka y Nunito están incluidas en el proyecto.

## 3. Recursos en alta resolución

| Tipo | Resolución | Cómo |
|---|---|---|
| Paneles, botones, íconos, marcadores, banderines, engranajes, sombras | **4x** | Dibujados como vectores en `ui.js`. Se crean a 4x y se muestran a ¼, de forma automática. |
| Casa de Máquinas, estanque, locomotora 3511, foso, vía | **3x** | `herramientas/generar_escenario_baquedano.py` y `generar_locomotora_3511.py` |
| Tornamesa, desvío, terreno, montañas, cerros, lomas, cielo | **2x** (son texturas suaves y anchas; así no superan 4096 px, el límite de muchos celulares) | ídem + `generar_cerros.py` |
| Fotografías | Original (hasta 2048 px), JPG calidad 92 sin submuestreo de color | — |
| Logotipo | Original 1400 px, sin reducir | — |

- Las imágenes generadas se recortan a su contenido. Su posición en el mundo se guarda en `assets/img/escenarios/composicion.json`, así ningún borde transparente sobrante afecta la composición.
- Las hojas de Mila y Teo ahora se guardan **en su tamaño original** (120×140 por cuadro). La versión anterior estaba ampliada artificialmente 2x, lo que no agregaba detalle.
- Se limpiaron los halos blancos que dejaba el fondo a cuadros en los personajes, las caras y los íconos.
- `sinAmpliar()` impide que fotos, retratos, caras, nubes y rocas decorativas se muestren más grandes que su archivo.

## 4. Auditoría automática

`herramientas/auditoria_nitidez.js` recorre todo lo que hay en pantalla y calcula cuánto se amplía cada imagen (un factor mayor que 1 significa que se ve borrosa). Resultados del recorrido completo (menús, mapa, álbum, pasaporte, opciones, créditos, diploma, todo el Mundo 1 y sus ventanas):

| Imagen | Full HD 1920×1080 | 2560×1440 / alta densidad |
|---|---|---|
| Mila / Teo (hojas de animación) | **1,89x** ⚠️ | **2,51x** ⚠️ |
| Plataforma móvil, bloques, rocas, durmientes, cruce, cofre | ≤ 1,0 ✔ | 1,1 – 1,32x |
| Todo lo demás (escenarios, interfaz, íconos, fotos, objetos, textos) | ≤ 1,0 ✔ | ≤ 1,0 ✔ |

Los degradados (cielo, sombras de contacto y brillos) no tienen detalle, así que no se ven borrosos aunque se estiren.

Lo que sigue ampliado depende de recursos nuevos. Ver `SOLICITUD_RECURSOS_HD.md`.
