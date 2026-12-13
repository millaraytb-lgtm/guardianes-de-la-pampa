// Mapa de mundos de la comuna de Sierra Gorda
import { ANCHO, ALTO, FUENTE, MUNDOS, COLOR } from '../config.js';
import { ajustar } from '../systems/nitidez.js';
import { fondoMenu, boton, botonIcono, texto, titulo, transicion } from '../systems/ui.js';
import { Narrador, Sonido } from '../systems/audio.js';
import { mostrarMensaje } from '../systems/ventanas.js';
import { Save } from '../systems/save.js';

// Posiciones esquemáticas (no a escala) sobre el pergamino
const POS = { baquedano: [280, 450], chacabuco: [540, 270], sierragorda: [810, 470], caracoles: [1050, 280] };

export class MapaScene extends Phaser.Scene {
  constructor() { super('MapaScene'); }

  create() {
    this._saliendo = false;
    this.cameras.main.fadeIn(300, 43, 26, 14);
    Sonido.musica('musica_menu');
    fondoMenu(this, 0.2);
    // Pergamino
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25); g.fillRoundedRect(96, 116, 1100, 590, 40);
    g.fillStyle(0xE9C995, 1); g.fillRoundedRect(90, 106, 1100, 590, 40);
    g.fillStyle(0xF3DDB2, 1); g.fillRoundedRect(110, 124, 1060, 554, 30);
    // cerros decorativos dibujados
    g.fillStyle(0xD4A97A, 1);
    [[200, 300, 90], [430, 610, 70], [720, 300, 80], [1100, 560, 75], [700, 640, 60]].forEach(([x, y, s]) => g.fillTriangle(x - s, y, x, y - s * 0.8, x + s, y));
    g.fillStyle(0xC08C5E, 1);
    [[250, 300, 50], [760, 300, 45], [1140, 560, 40]].forEach(([x, y, s]) => g.fillTriangle(x - s, y, x, y - s * 0.9, x + s, y));
    // Vía férrea punteada que une los lugares
    const orden = ['baquedano', 'chacabuco', 'sierragorda', 'caracoles'];
    g.lineStyle(6, 0x6b4a2a, 0.8);
    for (let i = 0; i < orden.length - 1; i++) {
      const [x1, y1] = POS[orden[i]], [x2, y2] = POS[orden[i + 1]];
      const n = 18; for (let k = 0; k < n; k += 2) {
        g.lineBetween(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n, x1 + (x2 - x1) * (k + 1) / n, y1 + (y2 - y1) * (k + 1) / n);
      }
    }
    titulo(this, ANCHO / 2, 60, 'Comuna de Sierra Gorda', 48);
    texto(this, 1120, 660, 'Mapa ilustrativo', 16, { color: '#7a5a3a' });

    this.offline = {};
    MUNDOS.forEach((m) => this.lugar(m));
    this.revisarOffline();

    botonIcono(this, 60, 60, 'i_inicio', () => { Narrador.detener(); transicion(this, 'MenuScene'); }, { tam: 80, sinFondo: true, etiqueta: 'Inicio' });
    botonIcono(this, ANCHO - 160, 60, 'insignia_libro', () => { Narrador.detener(); transicion(this, 'AlbumScene', { volver: 'MapaScene' }); }, { tam: 76, etiqueta: 'Álbum' });
    botonIcono(this, ANCHO - 60, 60, 'pasaporte_libro', () => { Narrador.detener(); transicion(this, 'PasaporteScene', { volver: 'MapaScene' }); }, { tam: 76, etiqueta: 'Pasaporte' });
    Narrador.decir('mapa');
  }

  lugar(m) {
    const [x, y] = POS[m.id];
    const prog = Save.data.progreso.mundos[m.id];
    const c = this.add.container(x, y);
    const marco = this.add.circle(0, 0, 92, m.disponible ? 0xFFF8EF : 0xD8C6A8).setStrokeStyle(8, m.disponible ? COLOR.ferrocarril : 0x8a7a66);
    const img = this.add.image(0, 0, m.imagen);
    img.setScale(Math.min(160 / img.width, 140 / img.height));
    if (!m.disponible) img.setTint(0xb8a88f);
    const nombre = texto(this, 0, 104, m.nombre, 24, { color: '#FFF8EF', borde: '#5e3417', grosor: 6, ancho: 300, oy: 0 });
    const yEstado = 104 + nombre.height + 14;
    c.add([marco, img, nombre]);
    let estado;
    if (m.disponible) {
      estado = texto(this, 0, yEstado, prog?.completado ? '★ Completado' : '¡Disponible!', 20, { color: prog?.completado ? '#2a6a2a' : '#2a6f68', borde: '#FFF8EF', grosor: 5 });
      this.tweens.add({ targets: marco, scale: 1.06, yoyo: true, repeat: -1, duration: 800 });
      if (prog?.completado) { const ins = ajustar(this.add.image(70, -70, m.insigniaImg || 'insignia_ferrocarril'), 70); c.add(ins); }
    } else {
      estado = texto(this, 0, yEstado, '🔒 Próximamente', 20, { color: '#5e3417', borde: '#FFF8EF', grosor: 5 });
    }
    c.add(estado);
    const off = texto(this, 0, -112, '', 16, { color: '#2a6a2a', borde: '#FFF8EF', grosor: 4 });
    c.add(off); this.offline[m.id] = off;
    c.setSize(200, 200).setInteractive({ useHandCursor: true });
    c.on('pointerup', () => {
      Sonido.efecto('sfx_boton');
      if (m.disponible) {
        Narrador.detener();
        Save.data.progreso.mundos[m.id].visitado = true; Save.guardar();
        transicion(this, m.escena);
      } else {
        mostrarMensaje(this, { etiqueta: m.nombre, titulo: 'En preparación', cuerpo: 'Este lugar todavía está en preparación. ¡Muy pronto podrás visitarlo!\n\nTemática: ' + m.tema + '.', narracion: 'mapa_bloqueado', imagen: m.imagen });
      }
    });
  }

  // Indica qué mundos están guardados para jugar sin conexión
  async revisarOffline() {
    let listo = false;
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        for (const k of keys) {
          if (!k.startsWith('guardianes-')) continue;
          const cache = await caches.open(k);
          if (await cache.match('assets/audio/musica/baquedano.mp3')) listo = true;
        }
      }
    } catch (e) { /* sin caché */ }
    if (!this.sys.isActive()) return;
    this.offline.baquedano.setText(listo ? '✔ Disponible sin conexión' : (navigator.onLine ? '⇣ Descargando para jugar sin conexión…' : ''));
    if (!listo && navigator.onLine) this.time.delayedCall(4000, () => this.revisarOffline());
  }
}
