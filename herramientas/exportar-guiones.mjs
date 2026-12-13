// Exporta todos los guiones de narración a docs/GUIONES_NARRACION.md y docs/guiones_narracion.csv
// Uso: node herramientas/exportar-guiones.mjs
import { writeFileSync } from 'node:fs';
import { GUIONES, PRONUNCIACION } from '../src/data/narracion.js';

const palabras = (t) => t.split(/\s+/).filter(Boolean).length;
let total = 0;
let md = `# Guiones de narración — Guardianes de la Pampa\n\n`;
md += `Voz: femenina juvenil, cálida, dulce, alegre y natural, como quien cuenta un cuento infantil. Español de Chile, ritmo lento (100–120 palabras por minuto), pausas entre frases.\n\n`;
md += `Cada guion se graba como **un archivo MP3** con el nombre indicado en la columna "Archivo" y se copia en \`assets/audio/narracion/\`. Luego se agrega su identificador a \`assets/audio/narracion/disponibles.json\` (ver MANUAL_CONTENIDOS.md).\n\n`;
md += `## Pronunciación de nombres\n\n| Palabra | Cómo decirla |\n|---|---|\n`;
for (const [k, v] of Object.entries(PRONUNCIACION)) md += `| ${k} | ${v} |\n`;
md += `\n## Guiones\n\n| # | Archivo | Texto | Palabras | Duración aprox. |\n|---|---|---|---|---|\n`;
let csv = 'archivo;texto;palabras;segundos_aprox\n';
Object.entries(GUIONES).forEach(([id, t], i) => {
  const n = palabras(t); total += n;
  const seg = Math.round(n / 110 * 60);
  md += `| ${i + 1} | \`${id}.mp3\` | ${t.replace(/\|/g, '/')} | ${n} | ${seg} s |\n`;
  csv += `${id}.mp3;"${t.replace(/"/g, '""')}";${n};${seg}\n`;
});
md += `\n**Total:** ${Object.keys(GUIONES).length} grabaciones, ${total} palabras, aproximadamente ${Math.round(total / 110)} minutos de locución.\n`;
writeFileSync('docs/GUIONES_NARRACION.md', md);
writeFileSync('docs/guiones_narracion.csv', '﻿' + csv);
console.log(Object.keys(GUIONES).length, 'guiones,', total, 'palabras');
