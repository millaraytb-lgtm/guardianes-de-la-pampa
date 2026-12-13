# Informe de pruebas — versión 0.1 (Mundo 1)

Entorno: Chromium (Playwright) a 1280×720 y emulación de iPhone 13 en horizontal y vertical, servidor local. Se capturó pantalla de cada paso y se registraron errores de consola.

| Área | Prueba | Resultado |
|---|---|---|
| Carga | Logotipo, barra de progreso y carga de 120 recursos | ✔ Sin errores |
| Menú | Aviso "Toca la pantalla", bienvenida narrada, botones | ✔ |
| Selección | Elegir Mila / Teo, apodo opcional, dos dificultades | ✔ Se guarda el perfil |
| Mapa | Baquedano disponible; 3 mundos "Próximamente" con aviso narrado; indicador sin conexión | ✔ |
| Movimiento | Caminar, correr al mantener, saltar con tolerancia, aterrizaje con polvo, sombra | ✔ |
| Colisiones | Suelo, cajas, barriles, bloques, durmientes | ✔ Corregido un error en que el personaje atravesaba el suelo (las animaciones cambiaban el tamaño del cuerpo físico; ahora están separados) |
| Plataforma móvil | Se mueve sobre los rieles solo con el jugador encima y vuelve sola | ✔ Lleva al jugador al otro lado del foso |
| Caída | Volver al último punto seguro sin perder descubrimientos | ✔ |
| Puntos seguros | 3 banderines que cambian de color y se guardan | ✔ |
| Estrellas | 22 estrellas, contador y guardado | ✔ |
| Descubrimientos | 8 fichas, ventana que no se cierra sola, foto real / ilustración, narración con pausar y escuchar de nuevo | ✔ |
| Misión herramientas | Pala, aceitera y farol → ficha + misión cumplida | ✔ |
| Misión locomotora | Pequeño: 1 pregunta con imágenes y pista temprana. Grande: 2 preguntas; con un error muestra "¡Muy buen intento!", con dos, una pista | ✔ |
| Tornamesa | Girar con flechas o teclado y entrar; 2 rondas (pequeño) o 3 con números (grande) | ✔ |
| Ordenar | 3 pasos (pequeño) o 4 pasos (grande), con pistas | ✔ |
| Fotografías | 3 fotos coleccionables que desbloquean la foto real en el álbum | ✔ |
| Gran final | Con misiones pendientes, lista lo que falta; completo → ficha de cuidado del patrimonio, celebración, insignia | ✔ |
| Pasaporte | Datos, estadísticas, sello animado, % de progreso | ✔ |
| Álbum | 7 categorías, fichas bloqueadas "Por descubrir", detalle con narración; también abre en pausa durante el juego | ✔ |
| Opciones | 3 volúmenes independientes, voz sí/no, voz provisoria, textos grandes, reducir efectos, cambiar teclas | ✔ |
| Adultos | Crear e ingresar PIN, límite diario, recordatorio de descanso, dificultad, progreso educativo, reinicio con confirmación | ✔ |
| Diploma | Vista previa, guardar imagen, imprimir | ✔ Se genera la imagen |
| Narración grabada | Archivo de prueba en `disponibles.json` → se usa en vez de la voz del dispositivo | ✔ |
| Música | Baja de volumen durante la narración y vuelve después | ✔ |
| Táctil | Caminar y saltar al mismo tiempo (multitáctil) | ✔ |
| Orientación | Aviso "Gira tu dispositivo" en vertical durante la aventura | ✔ |
| PWA | Service worker guarda 156 archivos; recarga **sin conexión**: menú, mapa y mundo funcionan con música y fotos | ✔ |
| Escenario 2.5D (v0.2) | Plano de suelo continuo sin cortes; Casa de Máquinas, tornamesa empotrada, vías radiales, estanque y foso con la misma perspectiva; sombras de contacto; recorrido completo de nuevo sin errores | ✔ |
| Ajustes visuales (v0.3) | Casa de Máquinas completa bajo la interfaz y encuadre automático de la cámara; locomotora 3511 de perfil con ruedas sobre el riel; recorrido completo en las dos dificultades sin errores | ✔ |
| Nitidez (v0.4) | Canvas a resolución real (1920×1080, 2560×1440, celular 3x); textos e íconos nítidos; auditoría automática: en Full HD solo Mila y Teo se amplían (faltan hojas HD); en 2560×1440 además 7 objetos entre 1,1x y 1,32x | ✔ / ⚠️ |
| Resoluciones | 1280×720 y 750×342 (teléfono): se escala sin deformar, con bandas a los lados | ✔ |

## Pendiente de probar
- Dispositivos reales (Android de gama baja, iPhone, iPad), Safari y Firefox.
- Rendimiento en equipos lentos (objetivo: 60 FPS; con "Reducir efectos" se desactivan partículas y animaciones de fondo).
- Pruebas con niños y niñas de 5 a 10 años (comprensión de instrucciones y textos).
- Instalación PWA real en Android / iOS.
