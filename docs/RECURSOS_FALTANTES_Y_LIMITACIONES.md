# Recursos faltantes y limitaciones de esta versión

## A. Lo que necesito de ti para la versión definitiva

### 1. Animaciones completas de Mila y Teo (prioridad alta)
> Medidas actualizadas en la versión 0.4: **450 × 525 px por cuadro**. Ver `SOLICITUD_RECURSOS_HD.md`.
La hoja de sprites aprobada trae, por personaje, **4 cuadros de caminata (75×113 px)** y **1 pose de celebración**. Con eso se hicieron caminar, correr y celebrar con cuadros reales; el resto se resolvió de forma provisional (ver B). Necesito hojas con:

| Animación | Cuadros sugeridos |
|---|---|
| Reposo + respiración | 4–6 |
| Parpadeo (puede ser solo la cabeza) | 3 |
| Caminar | 8 |
| Correr | 8 |
| Saltar (impulso, subida, cima) | 3 |
| Caer / Aterrizar | 2 / 2 |
| Agacharse / Recoger objeto | 2 / 4 |
| Interactuar / Observar | 3 / 3 |
| Celebrar / Misión completada | 4 / 4 |
| Saludar | 4 |
| Expresiones (alegría, sorpresa, curiosidad) | ya existen como caras; idealmente también de cuerpo entero |

- Formato: PNG transparente, vista lateral mirando a la derecha, **256 × 320 px por cuadro** (o el doble para pantallas grandes), pies siempre en la misma línea base, cuadros alineados en una grilla.
- Vistas frontal, posterior y 3/4: para menús y escenas de diálogo (512 × 640 px).

### 2. Consulta de diseño: ¿cuál versión de los personajes es la oficial?
En las láminas hay tres estilos distintos (logotipo, hoja de sprites y guía de interfaz). Por ejemplo, Teo usa gorra en el logotipo y sombrero en la hoja de sprites. **En el juego usé la hoja de sprites** porque es la única con animaciones. Confírmame cuál es la definitiva.

### 3. Escenarios de Baquedano — reconstruidos (versión 0.2)
La Casa de Máquinas, la tornamesa, las vías radiales, el estanque de agua y el foso se **redibujaron por código** en la misma perspectiva que el suelo, siguiendo las fotografías reales (ver `GUIA_COMPOSICION_ESCENARIOS.md`). Ya no se usan las láminas en perspectiva 3/4 dentro del nivel.
- Opcional: si quieres que estos edificios tengan exactamente el estilo de tu ilustradora, puede redibujarlos sobre las versiones generadas, que sirven como plantilla de perspectiva y escala (`assets/img/escenarios/casa_maquinas_frente.png`, `tornamesa_patio.png`, `estanque_baquedano.png`, 2600 × 680 px). En la versión 0.3 la Casa de Máquinas tiene 7 puertas, extremos rematados con pilastras y techo a cuatro aguas, y cabe completa en pantalla bajo la interfaz.
- **Locomotora 3511 (v0.4)**: se usa la **ilustración de perfil aportada por la autora** (`objetos/locomotora_3511_ilustrada.png`, 2007 × 740 px, sin redibujar), con las ruedas apoyadas en el riel del desvío. ⚠️ **Revisión histórica pendiente**: la ilustración tiene un rodaje **4-6-0** (2 ruedas delanteras pequeñas, 3 motrices y ninguna portadora bajo la cabina), y el ténder muestra 2 ruedas por lado. La 3511 real es una Baldwin **2-8-2 "Mikado"**: 1 rueda delantera, **4 motrices**, 1 portadora bajo la cabina y un ténder con 2 bogies (4 ruedas visibles por lado), según la fotografía y el Consejo de Monumentos Nacionales (F1). Se recomienda pedir a la ilustradora la corrección del rodaje.

### 4. Insignias de los otros mundos
Hay una insignia de tren para el Ferrocarril, pero falta una de **salitre** (Guardián del Salitre). Las de minería e identidad pueden usar el pico y la planta existentes. Tamaño: 256 × 256 px.

### 5. Fotografías
- Autoría y permisos de las 7 fotografías (ver `LICENCIAS.md`).
- La foto del estanque muestra el letrero con el **logotipo de Ferronor**. Como pediste no usar logotipos de empresas sin autorización, conviene pedir permiso o usar otra foto.
- Para la misión "Descubrir fotografías históricas" serían ideales **fotos de archivo** (Biblioteca Nacional, Memoria Chilena, Museo Ferroviario) con permiso.

### 6. Narración profesional
57 guiones listos en `GUIONES_NARRACION.md` (≈ 1.100 palabras, unos 10 minutos de locución). Falta grabarlos con la locutora (ver `MANUAL_CONTENIDOS.md`).

## B. Limitaciones técnicas pendientes

1. **Voz**: desde aquí no pude generar una voz de calidad en español de Chile (sin voces neuronales disponibles sin conexión). El juego usa la **voz del dispositivo como voz provisoria**. Su calidad y su acento dependen de cada equipo y puede sonar robótica. **No es la versión definitiva.** El sistema para las grabaciones profesionales ya está listo y probado.
2. **Animación provisional**: saltar y caer reutilizan cuadros de la caminata; el reposo usa una respiración suave (leve escala); recoger usa un agachado breve más la pose de celebración. El parpadeo no existe todavía. Todo se reemplazará con las nuevas hojas (A1).
3. **Resolución de los personajes**: los cuadros originales son pequeños, así que se ven algo suaves en pantallas grandes.
4. **Foso de la plataforma móvil**: es un obstáculo del juego; no se presenta como un dato histórico.
5. **Mapa**: es ilustrativo, no está a escala.
6. **Descarga por mundo**: como hoy hay un solo mundo, todo se descarga junto (≈ 13 MB). La descarga mundo por mundo se hará cuando existan los otros.
7. **Diploma**: aparece al completar los 4 mundos. Mientras tanto se puede ver en *Adultos → Vista diploma*.
8. **iPhone**: Safari no permite bloquear la orientación ni la pantalla completa en apps instaladas; el juego muestra un aviso para girar el teléfono.
9. **Teclas configurables**: se pueden cambiar las de saltar y descubrir. Caminar y pausa son fijas.
10. **Contenidos**: los textos tienen fuentes (ver `FUENTES.md`), pero se recomienda una revisión por una persona historiadora local antes de publicar.
11. **Pruebas**: se probó con Chromium en escritorio y en un iPhone simulado. Falta probar en dispositivos reales, Safari y Firefox.
