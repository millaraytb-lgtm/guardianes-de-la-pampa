# Solicitud de recursos en alta resolución

Regla del proyecto: **ninguna imagen se muestra con más píxeles que los que tiene su archivo**. La auditoría automática (`herramientas/auditoria_nitidez.js`) midió cada imagen en pantalla a 1920×1080 y a 2560×1440 (equivalente a celulares y notebooks de alta densidad).

Medidas pedidas: **PNG con fondo transparente real** (no el fondo a cuadros dibujado), sin compresión con pérdida, sin bordes blancos y con los mismos diseños aprobados.

## Prioridad 1 — Mila y Teo (bloquea la nitidez del juego)

Los únicos cuadros de animación que existen miden **75 × 113 px**. En el juego se ven a unos 150 px lógicos de alto, así que hoy se amplían **1,9 veces en Full HD y 2,5 veces en pantallas de alta densidad**. Es el único elemento del juego que sigue ampliado. No lo achiqué porque quedaría más pequeño que las cajas y los edificios, y pediste mantener la escala coherente.

| Recurso | Medida por cuadro | Cuadros por personaje |
|---|---|---|
| Hoja de animación lateral (mirando a la derecha) | **450 × 525 px** (3x) | reposo/respiración 6, parpadeo 3, caminar 8, correr 8, saltar 3, caer 2, aterrizar 2, agacharse 2, recoger 4, interactuar 3, observar 3, celebrar 4, saludar 4, misión completada 4 |
| Retrato de cuerpo entero (selección de personaje) | **900 px de alto** | 1 |
| Caras / expresiones (feliz, sorpresa, curiosidad, alegría, pensativo) | **300 × 300 px** | 5 |

Recomendaciones: pies siempre en la misma línea base, cuadros alineados en una grilla y el mismo tamaño de personaje en todos los cuadros.

## Prioridad 2 — Objetos de las láminas (se ven bien en Full HD, se amplían un poco en alta densidad)

| Recurso | Medida actual | Ampliación a 2560×1440 | Medida pedida |
|---|---|---|---|
| Plataforma ferroviaria móvil | 412 × 124 | 1,32x | 850 × 260 |
| Bloque de tierra chico | 178 × 177 | 1,24x | 360 × 360 |
| Rocas chicas | 178 × 73 | 1,20x | 360 × 150 |
| Durmientes apilados | 230 × 98 | 1,10x | 460 × 200 |
| Cruce ferroviario | 143 × 217 | 1,10x | 290 × 440 |
| Cofre | 209 × 145 | 1,10x | 420 × 290 |
| Bloque de tierra | 300 × 178 | 1,10x | 600 × 360 |
| Cajas, barriles, herramientas, farol, aceitera, pala, rueda, estrellas | 100–190 px | ≤ 1,0x | el doble del tamaño actual (para pantallas 4K) |
| Insignias de los 4 mundos | ~120 px | (se usan reducidas) | **384 × 384 px**, falta la de salitre |
| Logotipo | 1400 × 863 | ≤ 1,0x | 2400 px de ancho (ideal: vectorial SVG) |

## Prioridad 3 — Fotografías reales

| Foto | Medida actual | Mínimo pedido |
|---|---|---|
| Estanque de agua de Baquedano | **338 × 450** | 1400 × 1000 (hoy se muestra más pequeña dentro de su marco para no ampliarla) |
| Plaza de Sierra Gorda (2 fotos) | 400 × 285 y 550 × 366 | 1920 × 1280 (Mundo 3) |
| Mausoleo de Bomberos de Caracoles | 890 × 533 | 1920 × 1280 (Mundo 4) |
| Locomotora 3511, Casa de Máquinas y Teatro de Chacabuco | 1920–2048 px | ✔ suficiente |

## Lo que ya no hace falta pedir

- **Íconos de botones** (inicio, pausa, play, sonido, flechas, sí/no, ajustes, música): se redibujaron como vectores y se generan a 4x. Ya no se usan los recortes pequeños de la lámina.
- Escenarios de Baquedano (Casa de Máquinas, tornamesa, estanque, locomotora 3511 de perfil, terreno, vía, foso, cerros y cielo): se generan por código a 2x–3x (ver `NITIDEZ_Y_RESOLUCION.md`).

## Cómo reemplazar un recurso cuando llegue

1. Guarda el PNG nuevo con el **mismo nombre** en su carpeta (`assets/img/personajes/`, `objetos/`, `ui/` o `fotos/`).
2. Para las hojas de Mila y Teo, cambia `frameWidth`/`frameHeight` en `src/scenes/CargaScene.js` y la escala `this.esc` en `src/scenes/Mundo1Baquedano.js` (con cuadros de 450 × 525 px: `this.esc = 0.33`).
3. Ejecuta `node herramientas/generar-precache.mjs`.

## Estado de la entrega (v0.4.1, 13-12-2026)

**Integrado**
- Mila y Teo: hojas de animación HD normalizadas a cuadros de 450×525, con los pies en y = 504.
  - Originales normalizados en `fuentes_graficas/personajes_hd/`.
  - En el juego se usan como atlas recortados en WebP sin pérdida, en dos versiones (@2x y @3x). Se carga solo la que pide la pantalla y solo la del personaje elegido.
  - Herramientas: `herramientas/normalizar_hojas_hd*.py` y `herramientas/generar_atlas_personajes.py`.
- Retratos de selección (640×960) y caras (400×400) de ambos personajes.
- Insignias de los cuatro mundos (incluida la nueva de Salitre) y el ícono del Álbum.

**Observaciones para la próxima entrega**
- Mila: faltan `mila_reposo` y `mila_caminar`.
  - Mientras tanto, el reposo usa el primer cuadro de «saludar» y caminar usa la carrera más lenta.
  - `mila_parpadeo` viene de frente, en 3/4, y no calza con las vistas de perfil, por lo que no se usa en el nivel.
- Teo: `teo_reposo`, `teo_caminar` y `teo_parpadeo` tienen proporciones distintas a sus demás hojas (cabeza más chica y cuerpo más delgado).
- Teo: el retrato usa pantalón caqui y una mochila con mapa; las hojas usan pantalón café.
- Teo: `teo_interactuar` trae un atril dibujado. En el juego se reemplazó provisoriamente por la lupa de «curiosidad».
- Teo: las hojas `aterrizar` y `caer` venían cruzadas. Se reordenaron: caer tiene 1 cuadro en el aire; aterrizar tiene impacto y recuperación.
- Insignias:
  - Ferrocarril y Minera ocupan ~340×385 px dentro del lienzo de 512.
  - El Libro ocupa ~120 px. Sigue igual de pequeño que antes.
  - Conviene re-exportarlas con el dibujo llenando el lienzo.
- Pendientes: locomotora 3511 corregida (2-8-2), obstáculos y objetos, objetos históricos, ilustraciones de fichas, interfaz, lugares del mapa y fotografías.

## Estado de la entrega (v0.4.2, 14-12-2026)

**Integrado**
- Obstáculos HD: plataforma móvil, caja, barril, bloques, rocas, durmientes, cruce ferroviario, cofre y rueda.
- Objetos históricos HD: pala, aceitera, farol, engranajes y estanque.
- Ilustraciones de fichas: Casa de Máquinas y estanque.
- Lugares del mapa: teatro, estación y mausoleo.
- Interfaz: logo, estrella y burbuja.
- Fotografías: mausoleo, plazas y estanque.

**Cómo se usan:** cada archivo se recorta a su contenido y se limita al tamaño pedido, sin ampliar nunca. En el juego se muestran del mismo tamaño lógico de antes, pero con todos sus píxeles. Para eso cada textura se registra en `TEXTURAS_HD` con su factor (ver `LADO_LOGICO` en `CargaScene.js`).

**Herramienta:** `herramientas/integrar_recursos_hd.py`.

**Observaciones**
- Fotos posiblemente ampliadas:
  - `plaza_sierra_gorda_1.jpg` no tiene más detalle que la versión de 400 px; parece ampliada.
  - `estanque_agua.jpg` tiene el detalle de una imagen de ~600 px.
  - Si se ampliaron con IA, los detalles inventados podrían no corresponder al lugar real. Conviene conseguir los archivos originales de cámara.
- La ilustración del estanque reproduce el letrero y el logotipo de FERRONOR. Por la regla de logotipos, confirmar si se cuenta con autorización.
- `bloque_chico` tiene pasto verde encima, poco habitual en la pampa de Atacama (opcional).
- Siguen pendientes: la locomotora 3511 corregida (2-8-2) y re-exportar las insignias Ferrocarril, Minera y Libro llenando el lienzo.

## Jugabilidad: saltos y obstáculos (v0.4.2)
- Causa del problema frente a la locomotora: los dos bloques estaban uno exactamente encima del otro.
  - Formaban una columna de ~194 px, sin escalón intermedio.
  - El salto alcanzaba 178 px (Gran explorador) y 203 px (Pequeño explorador).
  - Lo mismo ocurría en la Casa de Máquinas (~176 px), con las cajas (~160 px) y con el barril con caja del taller.
- Corrección:
  - Todos los apilamientos son ahora escaleras: un obstáculo bajo y, al lado, otro con uno encima. Ningún escalón supera ~100 px.
  - El salto sube a ~193 px (Gran explorador) y ~213 px (Pequeño explorador).
  - Se agregó una «ayuda de borde»: si los pies quedan hasta 30 px bajo el borde de un obstáculo, el personaje se sube con suavidad en vez de rebotar.
  - Los objetos apilados se apoyan exactamente sobre la cara superior de su cuerpo de colisión, calculada desde la imagen real. Así no hay huecos ni solapes.
  - Las estrellas, la pala, el farol y dos fotografías se movieron a las nuevas cimas.
- Prueba automática: `test/t13_saltos.py`.
  - Un «bot» recorre el nivel como un niño: avanza a la derecha y salta frente a cada obstáculo.
  - Después verifica que las 22 estrellas se alcanzan con un salto desde la superficie que tienen debajo.
  - Se corre con Mila y Teo, en ambas dificultades, en computador (1280×720) y en un móvil simulado (844×390, táctil).
