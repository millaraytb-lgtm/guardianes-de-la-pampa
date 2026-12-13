# Guardianes de la Pampa — versión 0.4 (Mundo 1: Estación Baquedano)

Videojuego educativo de aventura para niños y niñas de 5 a 10 años sobre el patrimonio de la comuna de Sierra Gorda, Región de Antofagasta, Chile.

**Idea, creación, dirección creativa y diseño del proyecto:** Millaray Amarily Torres Barraza — *Phaxsi Warmi*.

## Qué incluye esta versión

- Pantalla de carga, bienvenida narrada, menú principal, selección de Mila o Teo, apodo opcional y dos dificultades.
- Mapa de los 4 mundos (Baquedano jugable; los otros tres aparecen como "Próximamente").
- **Mundo 1 completo — Estación Baquedano**: desplazamiento lateral con profundidad (parallax en capas), estanque de agua, locomotora 3511, plataforma ferroviaria móvil, Casa de Máquinas con tornamesa, taller con engranajes y gran final.
- 5 misiones: 3 herramientas ferroviarias, locomotora 3511 (preguntas con imágenes), desafío de la tornamesa (minijuego), ordenar cómo funciona una locomotora a vapor y 3 fotografías reales.
- 11 fichas educativas verificadas con fuentes, Mi Álbum Patrimonial (7 categorías), Pasaporte del Guardián con sellos e insignia, Diploma (al completar los 4 mundos; vista previa en el panel de adultos).
- Narración: sistema completo de audio local + 57 guiones listos para grabar. Mientras no existan las grabaciones, se usa la voz del dispositivo como **voz provisoria** (ver limitaciones).
- Controles de teclado (con teclas configurables) y táctiles multitáctiles; pausa; guardado automático; control parental con PIN; accesibilidad (textos grandes, reducir efectos, volumen independiente).
- PWA instalable que funciona sin conexión.

## Cómo probarlo rápido

```bash
cd guardianes-de-la-pampa
python3 -m http.server 8080
# abrir http://localhost:8080 en el navegador
```

No funciona abriendo `index.html` con doble clic (los navegadores bloquean módulos y service workers en `file://`).

## Estructura

```
index.html, manifest.webmanifest, sw.js, precache.js   ← entrada y PWA
css/style.css                                          ← estilos y tipografías
lib/phaser.min.js                                      ← motor Phaser 3.80 (local, sin CDN)
src/main.js, src/config.js                             ← arranque, paleta, mundos
src/systems/   save.js audio.js ui.js ventanas.js tiempo.js escenario.js (plano 2.5D común)
src/data/      fichas.js (contenidos)  narracion.js (guiones)
src/scenes/    Carga, Menu, Seleccion, Mapa, Mundo1Baquedano, Hud, Album, Pasaporte, Opciones, Parental, Creditos, Diploma
assets/img/    personajes, objetos, escenarios, ui, fotos, iconos
assets/audio/  musica, sfx, narracion (+ disponibles.json)
assets/fonts/  Baloo 2, Fredoka, Nunito (OFL)
herramientas/  generar-precache.mjs, exportar-guiones.mjs, generar_escenario_baquedano.py,
               generar_locomotora_3511.py, generar_cerros.py, auditoria_nitidez.js
docs/          manuales, fuentes, licencias, guiones, pruebas y limitaciones
```

## Documentación

| Documento | Para qué sirve |
|---|---|
| `docs/MANUAL_INSTALACION.md` | Ejecutar el juego en un computador |
| `docs/MANUAL_GITHUB_PAGES.md` | Publicarlo gratis en GitHub Pages |
| `docs/MANUAL_CONTENIDOS.md` | Cambiar textos, agregar narraciones grabadas, fotos y nuevos mundos |
| `docs/INSTALAR_EN_CELULARES.md` | Instalarlo en Android, iPhone y tablets |
| `docs/GUIONES_NARRACION.md` / `.csv` | Guiones para la locutora |
| `docs/GUIA_COMPOSICION_ESCENARIOS.md` | Norma visual 2.5D común para los 4 mundos |
| `docs/NITIDEZ_Y_RESOLUCION.md` | Renderizado en alta densidad y auditoría de nitidez |
| `docs/SOLICITUD_RECURSOS_HD.md` | Imágenes que hay que pedir en mayor resolución (con medidas) |
| `docs/FUENTES.md` | Respaldo de cada dato histórico |
| `docs/LICENCIAS.md` | Licencias de código, fuentes, música e imágenes |
| `docs/INFORME_PRUEBAS.md` | Pruebas realizadas y resultados |
| `docs/RECURSOS_FALTANTES_Y_LIMITACIONES.md` | Lo que falta y lo que necesito de ti |

Después de cambiar cualquier archivo, ejecuta `node herramientas/generar-precache.mjs` para que la versión sin conexión se actualice.
