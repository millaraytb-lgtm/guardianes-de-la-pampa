# Guía de composición de escenarios (los 4 mundos)

Objetivo: que cada mundo se vea como **un solo escenario ilustrado**, no como un collage de imágenes. Esta guía se aplicó al Mundo 1 y es la norma para Chacabuco, Sierra Gorda y Caracoles.

## 1. Un mismo plano de suelo en perspectiva

Todos los mundos usan el módulo `src/systems/escenario.js`:

| Altura en pantalla | Qué es | Escala |
|---|---|---|
| y = 470 | Fondo del patio. El terreno se funde con las lomas, sin borde. | 0,5 |
| y ≈ 500–545 | Base de los edificios patrimoniales | 0,6–0,8 |
| y = 584–628 | Vía principal (rieles vistos en perspectiva) | — |
| y = 600 | Línea de caminata: aquí pisan los personajes | 1,0 |
| y = 720 | Primer plano: rocas que pasan más rápido | 1,25 |

- `crearFondoLejano()`: cielo, nubes y 3 capas de cerros con parallax.
- `crearPlano()`: terreno continuo con un mosaico sin uniones visibles y vía principal por tramos.
- `sombraContacto()`: sombra suave bajo cada objeto apoyado en el suelo.
- `escalaProfundidad(y)`: tamaño correcto según la profundidad.

## 2. Edificios: vista frontal coherente con el desplazamiento lateral

- El edificio se dibuja **de frente** (en elevación), apoyado en el fondo del patio y a la escala de esa profundidad.
- Si el edificio es curvo (como la Casa de Máquinas), la curva se resuelve con la perspectiva: los extremos quedan más cerca (más abajo y un poco más grandes) y el centro, más lejos.
- Nada de recortes con suelo propio: el edificio termina en su base. El suelo lo pone siempre el plano común, y la unión la hacen la sombra de contacto y el polvo de la base.
- Bruma atmosférica leve (8–10 %) en lo que está al fondo.

## 3. Elementos empotrados en el suelo

Las cosas que están **dentro** del suelo se dibujan como huecos del plano, nunca como objetos elevados:
- La tornamesa es una elipse con un borde de piedra. Dentro se ven la pared lejana iluminada, el piso, el riel circular y el puente giratorio.
- En el foso que cruza la plataforma móvil se ven la pared del fondo, las paredes laterales en perspectiva y las vigas que sostienen los rieles.
- Rieles: los durmientes van perpendiculares **en el plano** (no en la pantalla). Por eso las vías radiales convergen hacia la tornamesa y la vía de acceso se une a la vía principal.

## 4. Luz, sombras y textura unificadas

- El sol viene de arriba a la izquierda. Las caras que miran a la izquierda son más claras y los biseles derechos, más oscuros.
- Todas las superficies generadas comparten el mismo grano pictórico suave.
- Los objetos de las láminas se limpian (bordes de 1 px suavizados) para que no tengan halos.
- Las sombras de contacto son marrones y transparentes, nunca negras.

## 5. Encuadre de los edificios protagonistas

Cerca de un edificio patrimonial, la cámara se desplaza suavemente para centrarlo y mostrarlo completo (`encuadrar()` en la escena del mundo). Los edificios caben bajo la interfaz superior, que ocupa unos 120 px.

## 6. Escala de referencia

- Personaje: unos 150 px de alto en la línea de caminata (≈ 1,2 m).
- Locomotora 3511: unos 390 px de alto. Descansa en un desvío detrás de la línea de caminata.
- Las puertas de la Casa de Máquinas tienen el alto suficiente para que una locomotora entre a esa profundidad.
- Los obstáculos (cajas, barriles, durmientes) van en la línea de caminata, a escala 1.

## 7. Cómo se aplica en los próximos mundos

| Mundo | Elementos que se reconstruirán con esta norma |
|---|---|
| 2. Chacabuco | Fachada del teatro en elevación a partir de las fotos frontal y aérea (arcos, balcones, ventanas y techo reales, sin torres agregadas). Plaza en el plano del suelo. Carretas y sacos en la línea de caminata. |
| 3. Sierra Gorda | Estación verde de frente (la ilustración ya está en elevación; se integra con base y sombra). Plaza con pileta y quiosco **en el plano**, con su perspectiva. Vegetación solo en la plaza. |
| 4. Caracoles | Mausoleo de Bomberos en elevación, con sus cierres en perspectiva sobre el plano. Cementerio tratado con respeto, con cierres al fondo y sin elementos de terror. Cerros del mineral en las capas lejanas. |

La herramienta `herramientas/generar_escenario_baquedano.py` muestra cómo construir estos recursos con la misma perspectiva. Para cada mundo nuevo se hará una herramienta equivalente.
