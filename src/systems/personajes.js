// Personajes en alta resolución (Mila y Teo).
// Las hojas de la autora (cuadros de 450×525, pies en y = 504) se empaquetan en atlas recortados
// con herramientas/generar_atlas_personajes.py en dos versiones: @3x (original) y @2x (2/3).
// Se carga sólo la versión que necesita la pantalla y sólo la del personaje elegido.
import { RES } from '../config.js';

export const VARIANTE = RES > 2 ? '3x' : '2x';
const FACTOR = VARIANTE === '3x' ? 1 : 2 / 3;
export const ORIGEN_PIES = 504 / 525;        // origen vertical del sprite = línea de los pies
const ALTO_DE_PIE = 470 * FACTOR;            // alto del personaje de pie dentro del atlas (px)
export const ALTO_LOGICO = 140;              // alto en pantalla, en el espacio lógico 1280×720 (igual que antes)
export const ESCALA = ALTO_LOGICO / ALTO_DE_PIE;

const RUTA = 'assets/img/personajes/atlas/';
export const claveAtlas = (id) => `${id}_hd`;

export function cargarAtlas(scene, id) {
  const k = claveAtlas(id);
  if (!scene.textures.exists(k)) scene.load.multiatlas(k, `${RUTA}${id}@${VARIANTE}.json`, RUTA);
}

// Animaciones: hoja de origen, cuadros (opcional), cuadros por segundo, repetición.
// Mila aún no tiene hojas de reposo ni caminar: usa provisoriamente su primer cuadro de saludo y la carrera más lenta.
const DEF = {
  mila: {
    reposo: { hoja: 'saludar', cuadros: [0], fps: 1, rep: -1 },
    caminar: { hoja: 'correr', fps: 10, rep: -1 },
    correr: { hoja: 'correr', fps: 14, rep: -1 },
    saltar: { hoja: 'saltar', fps: 12, rep: 0 },
    caer: { hoja: 'caer', fps: 6, rep: -1 },
    aterrizar: { hoja: 'aterrizar', fps: 12, rep: 0 },
    recoger: { hoja: 'recoger', fps: 9, rep: 0 },
    interactuar: { hoja: 'interactuar', fps: 7, rep: 0 },
    observar: { hoja: 'observar', fps: 4, rep: 0 },
    celebrar: { hoja: 'celebrar', fps: 8, rep: -1 },
    mision_completada: { hoja: 'mision_completada', fps: 5, rep: 0 },
    saludar: { hoja: 'saludar', fps: 6, rep: 0 },
    alegria: { hoja: 'alegria', fps: 6, rep: 0 },
    sorpresa: { hoja: 'sorpresa', fps: 6, rep: 0 },
    curiosidad: { hoja: 'curiosidad', fps: 4, rep: 0 },
  },
  teo: {
    reposo: { hoja: 'reposo', fps: 6, rep: -1 },
    parpadeo: { hoja: 'parpadeo', fps: 12, rep: 0 },
    caminar: { hoja: 'caminar', fps: 10, rep: -1 },
    correr: { hoja: 'correr', fps: 14, rep: -1 },
    saltar: { hoja: 'saltar', fps: 12, rep: 0 },
    caer: { hoja: 'caer', fps: 1, rep: -1 },
    aterrizar: { hoja: 'aterrizar', fps: 10, rep: 0 },
    recoger: { hoja: 'recoger', fps: 12, rep: 0 },
    // Su hoja «interactuar» trae un atril dibujado; mientras tanto se usa la lupa de «curiosidad»
    interactuar: { hoja: 'curiosidad', cuadros: [0, 1], fps: 4, rep: 0 },
    observar: { hoja: 'observar', fps: 5, rep: 0 },
    celebrar: { hoja: 'celebrar', fps: 8, rep: -1 },
    mision_completada: { hoja: 'mision_completada', fps: 6, rep: 0 },
    saludar: { hoja: 'saludar', fps: 7, rep: 0 },
    alegria: { hoja: 'alegria', fps: 7, rep: 0 },
    sorpresa: { hoja: 'sorpresa', fps: 6, rep: 0 },
    curiosidad: { hoja: 'curiosidad', fps: 4, rep: 0 },
  },
};

export function tieneAnim(id, nombre) { return !!DEF[id]?.[nombre]; }

export function crearAnimaciones(scene, id) {
  const k = claveAtlas(id);
  const tex = scene.textures.get(k);
  const nombres = tex.getFrameNames();
  for (const [nombre, d] of Object.entries(DEF[id])) {
    const clave = `${id}_${nombre}`;
    if (scene.anims.exists(clave)) continue;
    const disponibles = nombres.filter((n) => n.startsWith(d.hoja + '_') && /^\d+$/.test(n.slice(d.hoja.length + 1)))
      .map((n) => +n.slice(d.hoja.length + 1)).sort((a, b) => a - b);
    const idx = d.cuadros || disponibles;
    scene.anims.create({ key: clave, frames: idx.map((i) => ({ key: k, frame: `${d.hoja}_${i}` })), frameRate: d.fps, repeat: d.rep });
  }
}

export const cuadroInicial = (id) => `${DEF[id].reposo.hoja}_${(DEF[id].reposo.cuadros || [0])[0]}`;
export const reposoAnimado = (id) => (DEF[id].reposo.cuadros || [0, 1]).length > 1;
