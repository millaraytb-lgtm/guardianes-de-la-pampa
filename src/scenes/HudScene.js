// Interfaz durante la aventura: misiones, estrellas, botones, controles táctiles, pausa y tutorial.
import { ANCHO, ALTO, FUENTE, PERSONAJES, COLOR } from '../config.js';
import { boton, botonIcono, texto, panel, deslizador, interruptor, transicion } from '../systems/ui.js';
import { Narrador, Sonido } from '../systems/audio.js';
import { Save } from '../systems/save.js';
import { tamLogico, sinAmpliar, ajustar } from '../systems/nitidez.js';

export class HudScene extends Phaser.Scene {
  constructor() { super('HudScene'); }

  init(data) { this.mundo = data.mundo; }

  create() {
    this.toque = { izq: false, der: false, saltar: false, interactuar: false };
    const per = PERSONAJES[Save.data.perfil.personaje || 'mila'];
    // Retrato y estrellas
    this.add.image(78, 70, 'circulo').setScale(0.95);
    ajustar(this.add.image(78, 66, per.cara), 76);
    const apodo = Save.data.perfil.apodo || per.nombre;
    this.add.nineslice(250, 52, 'panelOscuro', null, 230, 50, 20, 20, 20, 20);
    texto(this, 250, 50, apodo, 22, { color: '#FCE9C9', sinEscala: true });
    this.add.nineslice(225, 100, 'panelOscuro', null, 180, 46, 20, 20, 20, 20);
    this.add.image(165, 100, 'estrella').setScale(0.5);
    this.txtEstrellas = texto(this, 240, 99, '0', 24, { color: '#FFE27A', sinEscala: true });

    // Panel de misiones (toca para ver detalle)
    this.misiones = this.add.container(ANCHO / 2 + 40, 52);
    this.dibujarMisiones();

    // Botones superiores
    botonIcono(this, ANCHO - 170, 62, 'insignia_libro', () => this.abrirAlbum(), { tam: 76, etiqueta: 'Álbum' });
    botonIcono(this, ANCHO - 70, 62, 'i_pausa', () => this.pausa(), { tam: 76, sinFondo: true, etiqueta: 'Pausa' });

    // Controles táctiles
    this.esTactil = this.sys.game.device.input.touch;
    this.crearControlesTactiles();

    // Burbuja de tutorial / subtítulos breves
    this.burbuja = this.add.container(ANCHO / 2, ALTO - 120).setVisible(false);
    this.burbujaFondo = panel(this, 0, 0, 760, 110);
    this.burbujaTexto = texto(this, 0, 0, '', 24, { ancho: 700, fuente: FUENTE.texto });
    this.burbuja.add([this.burbujaFondo, this.burbujaTexto]);

    this.input.keyboard?.on('keydown-ESC', () => this.pausa());
    this.input.keyboard?.on('keydown-P', () => this.pausa());
    this.events.on('shutdown', () => Narrador.detener());
  }

  dibujarMisiones() {
    const c = this.misiones; c.removeAll(true);
    const m = Save.mundo1.misiones;
    const items = [
      { icono: 'pala', txt: `${m.herramientas.length}/3`, ok: m.herramientas.length >= 3, nombre: 'Herramientas ferroviarias' },
      { icono: 'loco_faro', txt: m.locomotora ? '✔' : '0/1', ok: m.locomotora, nombre: 'Conocer la locomotora 3511' },
      { icono: 'engranajeC', txt: m.tornamesa ? '✔' : '0/1', ok: m.tornamesa, nombre: 'Desafío de la tornamesa' },
      { icono: 'loco_ruedas', txt: m.orden ? '✔' : '0/1', ok: m.orden, nombre: 'Ordenar la locomotora a vapor' },
      { icono: 'fotoItem', txt: `${m.fotos.length}/3`, ok: m.fotos.length >= 3, nombre: 'Fotografías del lugar' },
    ];
    const w = 5 * 104 + 20;
    const fondo = this.add.nineslice(0, 0, 'panel', null, w, 84, 30, 30, 30, 30);
    c.add(fondo);
    items.forEach((it, i) => {
      const x = -w / 2 + 62 + i * 104;
      const ic = this.add.image(x - 18, -2, it.icono); const t0 = tamLogico(ic); ic.setScale(42 / Math.max(t0.w, t0.h));
      const t = texto(this, x + 22, 0, it.txt, 22, { color: it.ok ? '#2a7a3a' : '#5b3410', sinEscala: true });
      c.add([ic, t]);
      if (it.ok) c.add(this.add.circle(x - 34, -24, 10, COLOR.patrimonio).setStrokeStyle(2, 0xffffff));
    });
    c.setSize(w, 84).setInteractive({ useHandCursor: true });
    c.removeAllListeners('pointerup');
    c.on('pointerup', () => this.verMisiones(items));
    this.items = items;
  }

  verMisiones(items) {
    if (this.abierto) return;
    this.abierto = true;
    const juego = this.scene.get(this.mundo);
    juego.pausarJuego(true);
    const c = this.add.container(0, 0).setDepth(900);
    c.add(this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x2b1a0e, 0.6).setInteractive());
    c.add(panel(this, ANCHO / 2, ALTO / 2, 760, 540));
    c.add(texto(this, ANCHO / 2, ALTO / 2 - 220, 'Misiones en Baquedano', 40, { fuente: FUENTE.titulo, color: '#6b3410' }));
    items.forEach((it, i) => {
      const y = ALTO / 2 - 140 + i * 70;
      const ic = this.add.image(ANCHO / 2 - 290, y, it.icono); const t1 = tamLogico(ic); ic.setScale(50 / Math.max(t1.w, t1.h));
      c.add(ic);
      c.add(texto(this, ANCHO / 2 - 250, y, it.nombre, 26, { ox: 0, color: '#3a2414' }));
      c.add(texto(this, ANCHO / 2 + 290, y, it.ok ? '✔ Lista' : it.txt, 26, { ox: 1, color: it.ok ? '#2a7a3a' : '#8B4513' }));
    });
    c.add(botonIcono(this, ANCHO / 2 - 300, ALTO / 2 + 215, 'i_sonido', () => Narrador.decir('mision_lista'), { tam: 64, sinFondo: true }));
    c.add(boton(this, ANCHO / 2 + 200, ALTO / 2 + 215, 240, 70, 'Seguir', () => { Narrador.detener(); c.destroy(); this.abierto = false; juego.pausarJuego(false); }, { textura: 'btn_verde' }));
    Narrador.decir('mision_lista');
  }

  actualizarEstrellas(n, total) { this.txtEstrellas.setText(`${n} / ${total}`); }

  crearControlesTactiles() {
    const vis = this.esTactil;
    this.zonas = [];
    const mk = (x, y, icono, clave, flip, tam = 130) => {
      const c = this.add.container(x, y).setVisible(vis).setAlpha(0.9);
      const f = this.add.image(0, 0, 'circuloTactil').setScale(tam / 140);
      const i = this.add.image(0, 0, icono).setScale(tam / 120); if (flip) i.setFlipX(true);
      c.add([f, i]);
      this.zonas.push({ x, y, r: tam * 0.62, clave, c });
      return c;
    };
    mk(110, ALTO - 110, 'flechaTactil', 'izq', false);
    mk(270, ALTO - 110, 'flechaTactil', 'der', true);
    mk(ANCHO - 120, ALTO - 120, 'saltoTactil', 'saltar', false, 150);
    this.botonMano = mk(ANCHO - 290, ALTO - 95, 'mano', 'interactuar', false, 120);
    // Registrar el toque de salto en el mismo instante en que ocurre (no sólo al revisar cada cuadro)
    this.pulsoSaltar = false;
    if (vis) this.input.on('pointerdown', (ptr) => {
      if (this.abierto) return;
      const w = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
      const z = this.zonas.find((q) => q.clave === 'saltar');
      if (z && Phaser.Math.Distance.Between(w.x, w.y, z.x, z.y) < z.r) this.pulsoSaltar = true;
    });
    if (!vis) {
      // En computador: recordatorio de teclas
      const t = texto(this, 20, ALTO - 24, '← → caminar · Espacio saltar · E descubrir · Esc pausa', 20, { ox: 0, color: '#FFF8EF', borde: '#3a2414', grosor: 5, sinEscala: true });
      this.time.delayedCall(25000, () => this.tweens.add({ targets: t, alpha: 0, duration: 800 }));
    }
  }

  resaltarMano(si) {
    if (!this.esTactil) return;
    this.botonMano.setScale(si ? 1.12 : 1).setAlpha(si ? 1 : 0.55);
  }

  update() {
    // Multitáctil robusto: revisa todos los punteros activos cada cuadro (el salto además se registra al tocar, ver crear)
    const t = { izq: false, der: false, saltar: false, interactuar: false };
    if (this.esTactil && !this.abierto) {
      for (const p of this.input.manager.pointers) {
        if (!p || !p.isDown) continue;
        const w = this.cameras.main.getWorldPoint(p.x, p.y);
        for (const z of this.zonas) if (Phaser.Math.Distance.Between(w.x, w.y, z.x, z.y) < z.r) t[z.clave] = true;
      }
    }
    for (const z of this.zonas) z.c.list[0].setTint(t[z.clave] ? 0xFFE27A : 0xffffff);
    this.toque = t;
  }

  decirBurbuja(id, ms = 7000) {
    this.burbujaTexto.setText(Narrador.texto(id));
    this.burbujaFondo.height = Math.max(100, this.burbujaTexto.height + 40) * (this.burbujaFondo._hd || 1);
    this.burbuja.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.burbuja, alpha: 1, duration: 250 });
    Narrador.decir(id);
    this.burbujaTimer?.remove();
    this.burbujaTimer = this.time.delayedCall(ms, () => this.tweens.add({ targets: this.burbuja, alpha: 0, duration: 400, onComplete: () => this.burbuja.setVisible(false) }));
  }

  abrirAlbum() {
    if (this.abierto) return;
    this.scene.get(this.mundo).pausarJuego(true);
    this.scene.pause();
    this.scene.launch('AlbumScene', { overlay: true, reanudar: [this.mundo, 'HudScene'] });
    this.scene.bringToTop('AlbumScene');
  }

  pausa() {
    if (this.abierto) return;
    this.abierto = true;
    const juego = this.scene.get(this.mundo);
    juego.pausarJuego(true);
    Narrador.detener();
    const c = this.add.container(0, 0).setDepth(900);
    c.add(this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x2b1a0e, 0.65).setInteractive());
    c.add(panel(this, ANCHO / 2, ALTO / 2, 900, 620));
    c.add(texto(this, ANCHO / 2, ALTO / 2 - 260, 'Pausa', 48, { fuente: FUENTE.titulo, color: '#6b3410' }));
    const a = Save.data.ajustes;
    const cx = ANCHO / 2 + 40;
    c.add(deslizador(this, cx - 80, ALTO / 2 - 170, 300, a.musica, (v) => { a.musica = v; Sonido.actualizarVolumen(); Save.guardar(); }, 'Música'));
    c.add(deslizador(this, cx - 80, ALTO / 2 - 100, 300, a.efectos, (v) => { a.efectos = v; Save.guardar(); }, 'Efectos'));
    c.add(deslizador(this, cx - 80, ALTO / 2 - 30, 300, a.voz, (v) => { a.voz = v; Save.guardar(); }, 'Narración'));
    c.add(interruptor(this, cx - 160, ALTO / 2 + 50, a.vozActiva, (v) => { a.vozActiva = v; Save.guardar(); }, 'Voz narradora'));
    const cerrar = () => { c.destroy(); this.abierto = false; juego.pausarJuego(false); };
    c.add(boton(this, ANCHO / 2 - 220, ALTO / 2 + 160, 260, 76, 'Continuar', cerrar, { textura: 'btn_verde', icono: 'i_play' }));
    c.add(boton(this, ANCHO / 2 + 70, ALTO / 2 + 160, 250, 76, 'Mi Álbum', () => { cerrar(); this.abrirAlbum(); }, { textura: 'btn_turquesa' }));
    c.add(boton(this, ANCHO / 2 + 330, ALTO / 2 + 160, 230, 76, 'Mapa', () => this.salirAlMapa(), { textura: 'btn_cafe' }));
    c.add(texto(this, ANCHO / 2, ALTO / 2 + 250, 'Tu progreso se guarda automáticamente.', 20, { color: '#6b4a2a' }));
    this.input.keyboard?.once('keydown-ESC', () => { if (c.active) cerrar(); });
  }

  salirAlMapa() {
    Narrador.detener();
    this.scene.stop(this.mundo);
    this.scene.start('MapaScene');
  }
  salirAlMenu() {
    Narrador.detener();
    this.scene.stop(this.mundo);
    this.scene.start('MenuScene');
  }
}
