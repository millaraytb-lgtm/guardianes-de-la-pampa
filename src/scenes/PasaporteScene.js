// Pasaporte del Guardián: registra el progreso, sellos e insignias.
import { ANCHO, ALTO, FUENTE, MUNDOS, PERSONAJES, COLOR } from '../config.js';
import { fondoMenu, boton, botonIcono, texto, titulo, transicion } from '../systems/ui.js';
import { Narrador, Sonido } from '../systems/audio.js';
import { estallido } from '../systems/ventanas.js';
import { FICHAS } from '../data/fichas.js';
import { Save } from '../systems/save.js';
import { sinAmpliar, ajustar } from '../systems/nitidez.js';

export function calcularProgreso() {
  const m = Save.mundo1.misiones;
  const hechas = (m.herramientas.length >= 3) + m.locomotora + m.tornamesa + m.orden + (m.fotos.length >= 3);
  const frac1 = Save.mundo1.completado ? 1 : hechas / 6;
  return { misiones: hechas, totalMisiones: 5, porcentaje: Math.round((frac1 / MUNDOS.length) * 100) };
}

export class PasaporteScene extends Phaser.Scene {
  constructor() { super('PasaporteScene'); }
  init(data) { this.datos = data || {}; }

  create() {
    this._saliendo = false;
    this.cameras.main.fadeIn(300, 43, 26, 14);
    fondoMenu(this, 0.35);
    titulo(this, ANCHO / 2, 50, 'Pasaporte del Guardián', 46);
    // Libro abierto
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25); g.fillRoundedRect(96, 104, 1100, 580, 30);
    g.fillStyle(0x6b3a1b, 1); g.fillRoundedRect(90, 96, 1100, 580, 30);
    g.fillStyle(0xF6E5C3, 1); g.fillRoundedRect(110, 112, 520, 548, 18); g.fillRoundedRect(650, 112, 520, 548, 18);
    g.lineStyle(4, 0x8B4513, 0.5); g.lineBetween(640, 120, 640, 650);

    const p = Save.data.perfil, per = PERSONAJES[p.personaje || 'mila'];
    const prog = calcularProgreso();
    // Página izquierda: datos del Guardián (sin datos personales)
    this.add.image(250, 250, 'circulo').setScale(1.7);
    ajustar(this.add.image(250, 244, per.cara), 132);
    texto(this, 470, 190, 'Guardián:', 22, { color: '#7a5a3a' });
    texto(this, 470, 226, p.apodo || 'Explorador sin apodo', 28, { fuente: FUENTE.sub, ancho: 260 });
    texto(this, 470, 280, 'Viaja con: ' + per.nombre, 24);
    texto(this, 470, 318, p.dificultad === 'grande' ? 'Gran explorador' : 'Pequeño explorador', 22, { color: '#2a6f68' });

    const filas = [
      ['Mundos visitados', `${MUNDOS.filter(m => Save.data.progreso.mundos[m.id]?.visitado).length} de ${MUNDOS.length}`],
      ['Misiones completadas', `${prog.misiones} de ${prog.totalMisiones} (Baquedano)`],
      ['Objetos descubiertos', `${Save.mundo1.misiones.herramientas.length + Save.mundo1.misiones.fotos.length} de 6`],
      ['Fichas del álbum', `${Object.keys(FICHAS).filter(id => Save.tiene(id)).length} de ${Object.keys(FICHAS).length}`],
      ['Estrellas', `${Save.mundo1.estrellas.length}`],
      ['Insignias', `${Save.data.progreso.insignias.length} de 4`],
    ];
    filas.forEach(([a, b], i) => {
      texto(this, 140, 385 + i * 34, a, 22, { ox: 0, color: '#5b3a1a' });
      texto(this, 600, 385 + i * 34, b, 22, { ox: 1, fuente: FUENTE.sub });
    });
    // Barra de progreso total
    texto(this, 370, 632, `Progreso total: ${prog.porcentaje}%`, 22, { color: '#5b3a1a' });
    this.add.rectangle(370, 600, 420, 18, 0xE0C49A).setStrokeStyle(3, COLOR.tierraPampa);
    this.add.rectangle(160, 600, Math.max(4, 420 * prog.porcentaje / 100), 18, COLOR.patrimonio).setOrigin(0, 0.5);

    // Página derecha: sellos de cada mundo
    texto(this, 910, 150, 'Sellos e insignias', 30, { fuente: FUENTE.titulo, color: '#6b3410' });
    MUNDOS.forEach((m, i) => {
      const x = 790 + (i % 2) * 240, y = 270 + Math.floor(i / 2) * 210;
      const ok = Save.data.progreso.insignias.includes(m.id);
      const circ = this.add.circle(x, y, 74, 0xF6E5C3).setStrokeStyle(4, ok ? COLOR.ferrocarril : 0xC9A274);
      if (!ok) { this.add.text(x, y, '?', { fontFamily: FUENTE.titulo, fontSize: '64px', color: '#d8c6a8' }).setOrigin(0.5); }
      else {
        const ins = ajustar(this.add.image(x, y, m.insigniaImg), 134);
        const k = ins.scaleX;
        if (this.datos.sello === m.id) {
          ins.setScale(k * 3).setAlpha(0);
          this.tweens.add({ targets: ins, scale: k, alpha: 1, duration: 500, delay: 500, ease: 'Bounce.Out', onComplete: () => { Sonido.efecto('sfx_mision_completa'); estallido(this, null, x, y); } });
        }
      }
      texto(this, x, y + 92, ok ? m.insignia : m.nombre, 18, { ancho: 220, color: ok ? '#3a2414' : '#9a8466' });
    });

    const completo = Save.data.progreso.insignias.length >= 4;
    const bd = boton(this, 910, 620, 380, 66, completo ? 'Ver mi Diploma' : 'Diploma: completa los 4 mundos', () => completo && transicion(this, 'DiplomaScene', { volver: 'PasaporteScene' }), { textura: completo ? 'btn_amarillo' : 'btn_cafe', tam: completo ? 28 : 20 });
    if (!completo) bd.deshabilitar(true);

    botonIcono(this, 60, 50, 'i_inicio', () => { Narrador.detener(); transicion(this, this.datos.volver || 'MenuScene'); }, { tam: 76, sinFondo: true });
    botonIcono(this, ANCHO - 60, 50, 'i_sonido', () => Narrador.decir('pasaporte'), { tam: 72, sinFondo: true });
    if (this.datos.sello) Narrador.decir('mundo_completo'); else Narrador.decir('pasaporte');
  }
}
