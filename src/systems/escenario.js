// Composición común de escenarios 2.5D para los cuatro mundos.
// Todos los mundos comparten el mismo plano de suelo en perspectiva:
//   y = 470  fondo del patio (se funde con las lomas)
//   y = 600  línea de caminata (aquí pisan los personajes)
//   y = 720  borde inferior (primer plano)
// Los edificios se apoyan en el fondo del plano (y ≈ 500-540) y se dibujan a la escala de esa profundidad.
// Ver docs/GUIA_COMPOSICION_ESCENARIOS.md
import { ANCHO, ALTO, FIJO_X, FIJO_Y } from '../config.js';
import { Save } from './save.js';
import { sinAmpliar } from './nitidez.js';

export const PLANO = { fondo: 470, paso: 600, base: 720, viaY: 584 };

/** Factor de tamaño según la profundidad: 1 en la línea de caminata, 0.5 al fondo del patio. */
export function escalaProfundidad(y) { return 0.5 + (y - PLANO.fondo) / (PLANO.paso - PLANO.fondo) * 0.5; }

/** Cielo, nubes y capas lejanas con desplazamiento a distinta velocidad (parallax). */
export function crearFondoLejano(scene) {
  const reducir = Save.data.ajustes.reducirEfectos;
  // Los objetos fijos (scrollFactor 0) se desplazan FIJO_X/FIJO_Y para compensar el zoom de alta resolución
  scene.add.image(ANCHO / 2 + FIJO_X, ALTO / 2 + FIJO_Y, 'cielo').setDisplaySize(ANCHO, ALTO).setScrollFactor(0).setDepth(-100);
  const nubes = [];
  [[200, 90, 0.8, 0.06], [700, 60, 0.6, 0.04], [1100, 130, 0.5, 0.05], [1600, 80, 0.7, 0.07]].forEach(([x, y, s, f], i) => {
    const n = scene.add.image(x + FIJO_X, y + FIJO_Y, i % 2 ? 'nube_chica' : 'nube_grande').setScale(s).setScrollFactor(f, 0).setDepth(-90).setAlpha(0.95); sinAmpliar(n);
    n.vel = reducir ? 0 : 0.006 + i * 0.002; nubes.push(n);
  });
  const capas = [
    { obj: scene.add.tileSprite(FIJO_X, 250 + FIJO_Y, ANCHO, 300, 'montanas_lejanas').setTileScale(0.5).setOrigin(0, 0).setScrollFactor(0).setDepth(-80), f: 0.1 },
    { obj: scene.add.tileSprite(FIJO_X, 300 + FIJO_Y, ANCHO, 280, 'cerros_medios').setTileScale(0.5).setOrigin(0, 0).setScrollFactor(0).setDepth(-70), f: 0.25 },
    { obj: scene.add.tileSprite(FIJO_X, 340 + FIJO_Y, ANCHO, 200, 'lomas_cercanas').setTileScale(0.5).setOrigin(0, 0).setScrollFactor(0).setDepth(-60), f: 0.45 },
  ];
  return {
    actualizar(cam, dt) {
      for (const c of capas) c.obj.tilePositionX = cam.scrollX * c.f / c.obj.tileScaleX;
      for (const n of nubes) { n.x += dt * n.vel; if (n.x - cam.scrollX * n.scrollFactorX - FIJO_X > ANCHO + 250) n.x -= ANCHO + 500; }
    },
  };
}

/** Plano de suelo continuo (sin cortes) + vía principal por tramos. */
export function crearPlano(scene, largo, { tramosVia = [[0, largo]] } = {}) {
  scene.add.tileSprite(0, PLANO.fondo, largo, PLANO.base - PLANO.fondo, 'terreno').setTileScale(0.5).setOrigin(0, 0).setDepth(-40);
  for (const [a, b] of tramosVia) scene.add.tileSprite(a, PLANO.viaY, b - a, 44, 'via').setTileScale(1 / 3).setTilePosition(a * 3, 0).setOrigin(0, 0).setDepth(-24);
}

/** Sombra de contacto bajo un objeto apoyado en el suelo (une el objeto con el terreno). */
/** Coloca una imagen generada (2x/3x) en su posición del mundo según composicion.json. */
export function colocarCompuesto(scene, key, prof) {
  const c = scene.cache.json.get('composicion')?.[key];
  if (!c) { console.warn('Sin composición para', key); return null; }
  return scene.add.image(c.x, c.y, key).setOrigin(0, 0).setScale(c.escala).setDepth(prof);
}

export function sombraContacto(scene, x, y, ancho, prof) {
  return scene.add.image(x, y + 2, 'sombra').setDisplaySize(ancho * 1.05, Math.max(10, ancho * 0.16)).setDepth(prof - 0.5).setAlpha(0.85);
}
