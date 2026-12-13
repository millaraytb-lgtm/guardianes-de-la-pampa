// Genera precache.js con la lista de todos los archivos del juego.
// Uso:  node herramientas/generar-precache.mjs   (ejecutar desde la carpeta del proyecto)
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

const raiz = process.cwd();
const incluir = ['index.html', 'manifest.webmanifest', 'css', 'lib', 'src', 'assets'];
const archivos = [];
const recorrer = (p) => {
  const s = statSync(p);
  if (s.isDirectory()) for (const f of readdirSync(p)) recorrer(join(p, f));
  else archivos.push(relative(raiz, p).split('\\').join('/'));
};
for (const i of incluir) recorrer(join(raiz, i));
// Los atlas @3x sólo los piden pantallas de muy alta densidad: se guardan al usarlos por primera vez
for (let i = archivos.length - 1; i >= 0; i--) if (archivos[i].includes('@3x')) archivos.splice(i, 1);
const hash = createHash('sha1');
for (const f of archivos.sort()) hash.update(f).update(readFileSync(join(raiz, f)));
const version = hash.digest('hex').slice(0, 10);
const lista = ['./', ...archivos.map((f) => './' + f)];
writeFileSync(join(raiz, 'precache.js'),
  `// Archivo generado automáticamente por herramientas/generar-precache.mjs — no editar a mano.\n` +
  `self.VERSION_CACHE = '${version}';\nself.PRECACHE = ${JSON.stringify(lista, null, 1)};\n`);
console.log(`precache.js: ${lista.length} archivos, versión ${version}`);
