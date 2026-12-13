// Selección de Mila o Teo, apodo (opcional) y dificultad
import { ANCHO, ALTO, FUENTE, PERSONAJES } from '../config.js';
import { fondoMenu, boton, botonIcono, texto, titulo, panel, transicion } from '../systems/ui.js';
import { Narrador, Sonido } from '../systems/audio.js';
import { Save } from '../systems/save.js';
import { sinAmpliar, ajustar } from '../systems/nitidez.js';

export class SeleccionScene extends Phaser.Scene {
  constructor() { super('SeleccionScene'); }

  create() {
    this._saliendo = false;
    this.cameras.main.fadeIn(300, 43, 26, 14);
    Sonido.musica('musica_menu');
    fondoMenu(this, 0.25);
    this.capa = this.add.container(0, 0);
    this.elegido = Save.data.perfil.personaje;
    this.pasoPersonaje();
    botonIcono(this, 60, 60, 'i_inicio', () => { this.quitarCampo(); Narrador.detener(); transicion(this, 'MenuScene'); }, { tam: 80, sinFondo: true });
    this.events.once('shutdown', () => this.quitarCampo());
  }

  limpiar() { this.capa.removeAll(true); }

  pasoPersonaje() {
    this.limpiar();
    const c = this.capa;
    c.add(titulo(this, ANCHO / 2, 70, '¿Con quién quieres viajar?', 50));
    const tarjeta = (id, x) => {
      const p = PERSONAJES[id];
      const t = this.add.container(x, 380);
      const fondo = panel(this, 0, 0, 430, 520);
      const ret = this.add.image(0, -80, p.retrato);
      ret.setScale(Math.min(300 / ret.width, 300 / ret.height)); sinAmpliar(ret);
      const nom = texto(this, 0, 110, p.nombre, 48, { fuente: FUENTE.titulo, color: '#6b3410' });
      const ras = texto(this, 0, 190, p.rasgos, 21, { fuente: FUENTE.texto, ancho: 380 });
      t.add([fondo, ret, nom, ras]);
      t.setSize(430, 520).setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: ret, y: -86, yoyo: true, repeat: -1, duration: 1300 + (id === 'teo' ? 200 : 0), ease: 'Sine.InOut' });
      t.on('pointerover', () => this.tweens.add({ targets: t, scale: 1.03, duration: 120 }));
      t.on('pointerout', () => this.tweens.add({ targets: t, scale: 1, duration: 120 }));
      t.on('pointerup', () => {
        Sonido.efecto('sfx_correcto');
        this.elegido = id;
        Narrador.decir('seleccion_' + id);
        this.tweens.add({ targets: ret, y: -100, yoyo: true, duration: 220, ease: 'Quad.Out' });
        this.time.delayedCall(900, () => this.pasoDificultad());
      });
      c.add(t);
    };
    tarjeta('mila', ANCHO / 2 - 250);
    tarjeta('teo', ANCHO / 2 + 250);
    c.add(texto(this, ANCHO / 2, ALTO - 28, 'Mila y Teo tienen las mismas habilidades y pueden completar toda la aventura.', 20, { color: '#FFF8EF', borde: '#3a2414', grosor: 4 }));
    Narrador.decir('seleccion');
    this.input.keyboard?.removeAllListeners('keydown');
  }

  pasoDificultad() {
    this.limpiar();
    const c = this.capa;
    c.add(titulo(this, ANCHO / 2, 64, 'Elige tu modo de juego', 48));
    // Apodo opcional (sin datos personales: puede quedar en blanco)
    c.add(texto(this, ANCHO / 2 - 260, 150, 'Tu apodo de Guardián (opcional):', 26, { color: '#FFF8EF', borde: '#3a2414', grosor: 5 }));
    this.crearCampo(ANCHO / 2 + 200, 150, 360, 58, Save.data.perfil.apodo);

    const modo = (id, x, nombre, edad, lineas, textura) => {
      const t = this.add.container(x, 445);
      const fondo = panel(this, 0, 0, 480, 440);
      const ret = ajustar(this.add.image(-170, -150, PERSONAJES[this.elegido].cara), id === 'pequeno' ? 70 : 84);
      const nom = texto(this, 40, -165, nombre, 36, { fuente: FUENTE.titulo, color: '#6b3410' });
      const ed = texto(this, 40, -122, edad, 26, { color: '#2a6f68' });
      const li = texto(this, -170, -80, lineas.map(l => '• ' + l).join('\n'), 22, { fuente: FUENTE.texto, align: 'left', ox: 0, oy: 0, interlineado: 8 });
      const b = boton(this, 0, 168, 300, 72, 'Elegir', () => this.confirmar(id), { textura });
      t.add([fondo, ret, nom, ed, li, b]);
      c.add(t);
    };
    modo('pequeno', ANCHO / 2 - 260, 'Pequeño explorador', '5 a 7 años', ['Instrucciones narradas', 'Desafíos sencillos', 'Más ayuda y pistas', 'Preguntas con imágenes', 'Sin límite de tiempo'], 'btn_turquesa');
    modo('grande', ANCHO / 2 + 260, 'Gran explorador', '8 a 10 años', ['Acertijos más elaborados', 'Más exploración', 'Preguntas históricas', 'Desafíos de observación', 'Misiones con varios pasos'], 'btn_morado');
    Narrador.decir('dificultad');
  }

  crearCampo(x, y, w, h, valor) {
    this.quitarCampo();
    const inp = document.createElement('input');
    inp.type = 'text'; inp.maxLength = 16; inp.value = valor || ''; inp.placeholder = 'Ej: Explorador Estelar';
    inp.className = 'campo-apodo'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Apodo de Guardián (opcional)');
    document.body.appendChild(inp);
    this.campo = inp;
    const ubicar = () => {
      const r = this.game.canvas.getBoundingClientRect();
      const k = r.width / ANCHO;
      Object.assign(inp.style, { left: (r.left + (x - w / 2) * k) + 'px', top: (r.top + (y - h / 2) * k) + 'px', width: (w * k) + 'px', height: (h * k) + 'px', fontSize: Math.round(24 * k) + 'px' });
    };
    ubicar();
    this.scale.on('resize', ubicar);
    this._ubicar = ubicar;
  }
  quitarCampo() {
    if (this.campo) { this.campo.remove(); this.campo = null; this.scale.off('resize', this._ubicar); }
  }

  confirmar(dificultad) {
    const apodo = (this.campo?.value || '').replace(/[<>]/g, '').trim().slice(0, 16);
    Save.data.perfil = { apodo, personaje: this.elegido, dificultad };
    Save.guardar();
    this.quitarCampo();
    Narrador.detener();
    transicion(this, 'MapaScene');
  }
}
