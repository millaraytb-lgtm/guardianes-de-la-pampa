// Diploma de Guardián de la Pampa: se puede guardar como imagen o imprimir (sin pedir datos personales).
import { ANCHO, ALTO, FUENTE, PERSONAJES, RES, MUNDOS } from '../config.js';
import { fondoMenu, boton, botonIcono, texto, transicion } from '../systems/ui.js';
import { Sonido } from '../systems/audio.js';
import { estallido } from '../systems/ventanas.js';
import { Save } from '../systems/save.js';

export class DiplomaScene extends Phaser.Scene {
  constructor() { super('DiplomaScene'); }
  init(data) { this.datos = data || {}; }

  create() {
    this._saliendo = false;
    fondoMenu(this, 0.5);
    // El diploma se dibuja a 2x o más para que se vea nítido y se imprima bien
    const K = Math.max(2, RES);
    const rt = this.add.renderTexture(ANCHO / 2, 360, 1000 * K, 620 * K);
    const cont = this.add.container(0, 0);
    const W = 1000, H = 620;
    const g = this.add.graphics();
    g.fillStyle(0xFCE9C9, 1); g.fillRect(0, 0, W, H);
    g.lineStyle(14, 0x8B4513, 1); g.strokeRect(14, 14, W - 28, H - 28);
    g.lineStyle(4, 0xF4A742, 1); g.strokeRect(34, 34, W - 68, H - 68);
    cont.add(g);
    const per = PERSONAJES[Save.data.perfil.personaje || 'mila'];
    { const l = this.add.image(W / 2, 92, 'logo'); l.setScale(160 / l.width); cont.add(l); }
    cont.add(texto(this, W / 2, 190, 'Diploma de Guardián de la Pampa', 52, { fuente: FUENTE.titulo, color: '#8B4513', sinEscala: true }));
    cont.add(texto(this, W / 2, 262, 'Se otorga a', 26, { sinEscala: true }));
    cont.add(texto(this, W / 2, 315, Save.data.perfil.apodo || 'Guardián de la Pampa', 46, { fuente: FUENTE.sub, color: '#3a2414', sinEscala: true }));
    cont.add(texto(this, W / 2, 392, 'por recorrer junto a ' + per.nombre + ' los lugares patrimoniales de la comuna de Sierra Gorda\ny ayudar a cuidar la historia y la memoria de nuestra pampa.', 22, { ancho: 820, sinEscala: true }));
    MUNDOS.forEach((m, i) => { const im = this.add.image(250 + i * 167, 500, m.insigniaImg); im.setScale(92 / Math.max(im.width, im.height)); if (!Save.data.progreso.insignias.includes(m.id)) im.setTint(0x9a8a78).setAlpha(0.45); cont.add(im); });
    { const c = this.add.image(110, 520, per.cara); c.setScale(70 / c.width); cont.add(c); }
    cont.add(texto(this, W - 150, 585, new Date().toLocaleDateString('es-CL'), 18, { sinEscala: true }));
    if (this.datos.vista) cont.add(texto(this, W / 2, 585, 'VISTA PREVIA PARA ADULTOS', 18, { color: '#C73B2E', sinEscala: true }));
    cont.setScale(K);
    rt.draw(cont, 0, 0);
    cont.destroy();
    rt.setScale(0.98 / K);
    this.rt = rt;

    boton(this, ANCHO / 2 - 170, ALTO - 50, 300, 66, 'Guardar imagen', () => this.guardar(), { textura: 'btn_turquesa', tam: 26 });
    boton(this, ANCHO / 2 + 170, ALTO - 50, 300, 66, 'Imprimir', () => this.imprimir(), { textura: 'btn_amarillo', tam: 26 });
    botonIcono(this, 60, 50, 'i_inicio', () => transicion(this, this.datos.volver || 'MenuScene'), { tam: 76, sinFondo: true, etiqueta: 'Volver' });
    Sonido.efecto('sfx_mision_completa');
    this.time.delayedCall(300, () => estallido(this, null, ANCHO / 2, 300));
  }

  conImagen(fn) { this.rt.snapshot((img) => fn(img.src)); }

  guardar() {
    this.conImagen((src) => {
      const a = document.createElement('a');
      a.href = src; a.download = 'Diploma-Guardian-de-la-Pampa.png';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  imprimir() {
    this.conImagen((src) => {
      let caja = document.getElementById('imprimir-diploma');
      if (!caja) { caja = document.createElement('div'); caja.id = 'imprimir-diploma'; document.body.appendChild(caja); }
      caja.innerHTML = '';
      const img = new Image(); img.src = src; img.alt = 'Diploma de Guardián de la Pampa';
      caja.appendChild(img);
      img.onload = () => { window.print(); setTimeout(() => caja.remove(), 1000); };
    });
  }
}
