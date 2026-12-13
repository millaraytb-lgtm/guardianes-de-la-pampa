# Publicar en GitHub Pages (gratis)

El proyecto usa rutas relativas, por lo que funciona en una dirección como `https://tu-usuario.github.io/guardianes-de-la-pampa/`.

## Desde el navegador (sin instalar nada)

1. Crea una cuenta en https://github.com si no tienes.
2. Botón **New repository** → nombre: `guardianes-de-la-pampa` → **Public** → **Create repository**.
3. En el repositorio vacío, haz clic en **uploading an existing file**.
4. Arrastra **el contenido** de la carpeta `guardianes-de-la-pampa` (no la carpeta misma): `index.html`, `sw.js`, `precache.js`, `manifest.webmanifest`, y las carpetas `assets`, `css`, `lib`, `src`, `docs`, `herramientas`.
   - Si el navegador no permite arrastrar carpetas, usa GitHub Desktop (opción siguiente).
5. Escribe un mensaje (por ejemplo "Primera versión") y presiona **Commit changes**.
6. Ve a **Settings → Pages**. En *Build and deployment*, elige **Deploy from a branch**, rama **main**, carpeta **/(root)** → **Save**.
7. Espera uno o dos minutos. La dirección aparecerá arriba en esa misma página.

## Con GitHub Desktop

1. Instala https://desktop.github.com e inicia sesión.
2. **File → Add local repository** → elige la carpeta del juego → *create a repository*.
3. **Publish repository** (desmarca "Keep this code private" si quieres que sea público).
4. Activa Pages como en el paso 6.

## Actualizar el juego publicado

1. Haz los cambios.
2. Ejecuta `node herramientas/generar-precache.mjs` (actualiza la lista de archivos sin conexión).
3. Sube los archivos modificados (commit + push). Los jugadores verán el aviso de nueva versión.

## Notas

- GitHub Pages usa HTTPS, necesario para instalar la PWA y para el modo sin conexión.
- Límite recomendado de GitHub Pages: 1 GB por sitio; este proyecto pesa cerca de 13 MB.
- Antes de publicar, confirma los permisos de las fotografías (ver `LICENCIAS.md`).
