// Mi Álbum Patrimonial: guarda automáticamente los descubrimientos. Disponible sin conexión.
import { ANCHO, ALTO, FUENTE } from '../config.js';
import { fondoMenu, boton, botonIcono, texto, titulo, panel, transicion } from '../systems/ui.js';
import { Narrador } from '../systems/audio.js';
import { mostrarFicha } from '../systems/ventanas.js';
import { CATEGORIAS, FICHAS } from '../data/fichas.js';
import { Save } from '../systems/save.js';
import { sinAmpliar } from '../systems/nitidez.js';

export class AlbumScene extends Phaser.Scene {
  constructor() { super('AlbumScene'); }
  init(data) { this.datos = data || {}; }

  create() {
    this._saliendo = false;
    if (!this.datos.overlay) this.cameras.main.fadeIn(300, 43, 26, 14);
    fondoMenu(this, 0.35);
    titulo(this, ANCHO / 2, 54, 'Mi Álbum Patrimonial', 48);
    const total = Object.keys(FICHAS).length;
    const hechas = Object.keys(FICHAS).filter(id => Save.tiene(id)).length;
    texto(this, ANCHO / 2, 100, `${hechas} de ${total} descubrimientos de Baquedano`, 22, { color: '#FFF8EF', borde: '#3a2414', grosor: 5 });

    // Pestañas de categorías
    this.cat = this.datos.cat || 'ferroviario';
    this.pestanas = this.add.container(0, 0);
    this.grilla = this.add.container(0, 0);
    this.dibujarPestanas();
    this.dibujarGrilla();

    botonIcono(this, 60, 60, this.datos.overlay ? 'no' : 'i_inicio', () => this.cerrar(), { tam: 80, sinFondo: true, etiqueta: this.datos.overlay ? 'Cerrar' : 'Volver' });
    botonIcono(this, ANCHO - 60, 60, 'i_sonido', () => Narrador.decir('album'), { tam: 76, sinFondo: true });
    this.input.keyboard?.once('keydown-ESC', () => this.cerrar());
  }

  dibujarPestanas() {
    this.pestanas.removeAll(true);
    CATEGORIAS.forEach((c, i) => {
      const y = 170 + i * 74;
      const activa = c.id === this.cat;
      const n = Object.entries(FICHAS).filter(([id, f]) => f.categoria === c.id && Save.tiene(id)).length;
      const b = boton(this, 165, y, 290, 64, `${c.nombre}${n ? ' (' + n + ')' : ''}`, () => { this.cat = c.id; this.dibujarPestanas(); this.dibujarGrilla(); },
        { textura: activa ? 'btn_amarillo' : 'btn_cafe', tam: 19 });
      this.pestanas.add(b);
    });
  }

  dibujarGrilla() {
    const g = this.grilla; g.removeAll(true);
    g.add(panel(this, 790, 420, 900, 560));
    const fichas = Object.entries(FICHAS).filter(([, f]) => f.categoria === this.cat);
    if (!fichas.length) {
      g.add(texto(this, 790, 400, 'Aquí se guardarán tus descubrimientos de esta categoría\ncuando visites los próximos mundos.', 26, { color: '#6b4a2a' }));
      return;
    }
    const cols = 4, cw = 200, ch = 240;
    fichas.forEach(([id, f], i) => {
      const x = 790 - ((Math.min(cols, fichas.length) - 1) * (cw + 14)) / 2 + (i % cols) * (cw + 14);
      const y = 270 + Math.floor(i / cols) * (ch + 16);
      const c = this.add.container(x, y);
      const ok = Save.tiene(id);
      c.add(this.add.nineslice(0, 0, 'tarjeta', null, cw, ch, 24, 24, 24, 24));
      if (ok) {
        const fotoOk = f.foto && Save.tiene('foto:' + f.foto);
        const im = this.add.image(0, -30, fotoOk ? f.foto : f.ilustracion);
        im.setScale(Math.min((cw - 30) / im.width, 140 / im.height)); sinAmpliar(im);
        c.add(im);
        c.add(texto(this, 0, 82, f.titulo, 20, { ancho: cw - 20 }));
        if (fotoOk) c.add(texto(this, cw / 2 - 24, -ch / 2 + 22, '📷', 22, { sinEscala: true }));
        c.setSize(cw, ch).setInteractive({ useHandCursor: true }).on('pointerup', () => mostrarFicha(this, id, { etiqueta: 'Mi Álbum', sonido: 'sfx_boton' }));
      } else {
        c.add(texto(this, 0, -24, '?', 90, { fuente: FUENTE.titulo, color: '#d8b98e' }));
        c.add(texto(this, 0, 82, 'Por descubrir', 20, { color: '#a08060' }));
      }
      g.add(c);
    });
  }

  cerrar() {
    Narrador.detener();
    if (this.datos.overlay) {
      for (const k of this.datos.reanudar || []) this.scene.resume(k);
      const m = this.scene.get(this.datos.reanudar?.[0]);
      m?.pausarJuego?.(false);
      this.scene.stop();
    } else transicion(this, this.datos.volver || 'MenuScene');
  }
}
