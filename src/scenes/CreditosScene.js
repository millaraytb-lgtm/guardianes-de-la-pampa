// Créditos y autoría
import { ANCHO, ALTO, FUENTE, VERSION } from '../config.js';
import { fondoMenu, botonIcono, texto, transicion } from '../systems/ui.js';

const LINEAS = [
  ['t', 'Guardianes de la Pampa'],
  ['s', 'Idea, creación, dirección creativa y diseño del proyecto'],
  ['n', 'Millaray Amarily Torres Barraza'],
  ['t2', 'Phaxsi Warmi'],
  ['p', 'Proyecto independiente de educación, difusión y valoración del patrimonio cultural de la comuna de Sierra Gorda, Región de Antofagasta, Chile.'],
  ['s', 'Diseño de personajes, ilustraciones e interfaces'],
  ['p', 'Material gráfico aprobado para el proyecto por su autora.'],
  ['s', 'Programación y adaptación de recursos'],
  ['p', 'Versión de desarrollo realizada con asistencia de Claude (Anthropic), sobre Phaser 3 (licencia MIT).'],
  ['s', 'Fotografías reales'],
  ['p', 'Fotografías aportadas al proyecto. Autoría y licencias por confirmar antes de la publicación (ver docs/LICENCIAS.md).'],
  ['s', 'Música y efectos de sonido'],
  ['p', 'Composiciones y efectos originales sintetizados para este proyecto, inspirados en la guitarra, el charango y la quena.'],
  ['s', 'Narración'],
  ['p', 'Guiones originales. Voz definitiva: pendiente de grabación (locutora por definir).'],
  ['s', 'Tipografías'],
  ['p', 'Baloo 2, Fredoka y Nunito (SIL Open Font License).'],
  ['s', 'Fuentes históricas'],
  ['p', 'Consejo de Monumentos Nacionales de Chile (Cuadernos N.º 32, I. Thomson); Municipalidad de Sierra Gorda (Guía turística); y otras fuentes listadas en docs/FUENTES.md.'],
  ['p', 'Versión ' + VERSION],
];

export class CreditosScene extends Phaser.Scene {
  constructor() { super('CreditosScene'); }
  create() {
    this._saliendo = false;
    this.cameras.main.fadeIn(300, 43, 26, 14);
    fondoMenu(this, 0.6);
    const c = this.add.container(ANCHO / 2, ALTO + 20);
    let y = 0;
    for (const [tipo, s] of LINEAS) {
      const conf = { t: [56, FUENTE.titulo, '#F6B93B'], t2: [40, FUENTE.titulo, '#F6B93B'], s: [26, FUENTE.sub, '#9fe0d8'], n: [36, FUENTE.sub, '#FFF8EF'], p: [22, FUENTE.texto, '#FCE9C9'] }[tipo];
      const t = texto(this, 0, y, s, conf[0], { fuente: conf[1], color: conf[2], ancho: 900, oy: 0 });
      c.add(t); y += t.height + (tipo === 'p' ? 34 : 14);
    }
    { const l = this.add.image(ANCHO / 2, 70, 'logo'); l.setScale(160 / l.width); }
    const alto = y;
    this.tweens.add({ targets: c, y: -alto + 160, duration: alto * 22, ease: 'Linear' });
    this.input.on('pointerdown', () => this.tweens.timeScale = 4);
    this.input.on('pointerup', () => this.tweens.timeScale = 1);
    botonIcono(this, 60, 50, 'i_inicio', () => transicion(this, 'MenuScene'), { tam: 76, sinFondo: true, etiqueta: 'Volver' });
  }
}
