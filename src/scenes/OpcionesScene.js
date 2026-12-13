// Configuración: sonido independiente, voz, accesibilidad y controles
import { ANCHO, ALTO, FUENTE } from '../config.js';
import { fondoMenu, boton, botonIcono, texto, titulo, panel, deslizador, interruptor, transicion } from '../systems/ui.js';
import { Narrador, Sonido } from '../systems/audio.js';
import { Save } from '../systems/save.js';

const NOMBRES_TECLA = { SPACE: 'Espacio', UP: 'Flecha ↑', E: 'E', ENTER: 'Enter', SHIFT: 'Shift', F: 'F', J: 'J', K: 'K', Z: 'Z', X: 'X', C: 'C' };

export class OpcionesScene extends Phaser.Scene {
  constructor() { super('OpcionesScene'); }
  init(data) { this.datos = data || {}; }

  create() {
    this._saliendo = false;
    this.cameras.main.fadeIn(300, 43, 26, 14);
    fondoMenu(this, 0.35);
    titulo(this, ANCHO / 2, 50, 'Opciones', 50);
    panel(this, ANCHO / 2, 395, 1180, 600);
    const a = Save.data.ajustes;
    const g = () => Save.guardar();

    texto(this, 330, 130, 'Sonido', 30, { fuente: FUENTE.titulo, color: '#6b3410' });
    deslizador(this, 290, 190, 200, a.musica, (v) => { a.musica = v; Sonido.actualizarVolumen(); g(); }, 'Música');
    deslizador(this, 290, 255, 200, a.efectos, (v) => { a.efectos = v; g(); }, 'Efectos');
    deslizador(this, 290, 320, 200, a.voz, (v) => { a.voz = v; g(); }, 'Narración');
    interruptor(this, 300, 395, a.vozActiva, (v) => { a.vozActiva = v; g(); }, 'Voz narradora');
    interruptor(this, 300, 460, a.vozDispositivo, (v) => { a.vozDispositivo = v; g(); }, 'Voz provisoria\ndel dispositivo');
    texto(this, 330, 520, 'La voz provisoria solo se usa mientras no estén\nlas grabaciones definitivas. Los subtítulos\nsiempre se muestran.', 17, { color: '#6b4a2a' });
    boton(this, 330, 610, 260, 64, 'Probar voz', () => Narrador.decir('bienvenida'), { textura: 'btn_turquesa', icono: 'i_sonido', tam: 24 });

    texto(this, 960, 130, 'Accesibilidad', 30, { fuente: FUENTE.titulo, color: '#6b3410' });
    interruptor(this, 980, 195, a.textoGrande, (v) => { a.textoGrande = v; g(); this.scene.restart(this.datos); }, 'Textos más grandes');
    interruptor(this, 980, 260, a.reducirEfectos, (v) => { a.reducirEfectos = v; g(); }, 'Reducir efectos visuales');

    texto(this, 960, 345, 'Controles del teclado', 30, { fuente: FUENTE.titulo, color: '#6b3410' });
    texto(this, 960, 395, 'Caminar: ← → o A D   ·   Pausa: Esc', 20, { color: '#5b3a1a' });
    this.botonTecla(960, 455, 'Saltar', 'saltar');
    this.botonTecla(960, 530, 'Descubrir', 'interactuar');
    boton(this, 960, 610, 300, 60, 'Restaurar teclas', () => { a.teclas = { saltar: 'SPACE', interactuar: 'E' }; g(); this.scene.restart(this.datos); }, { textura: 'btn_cafe', tam: 22 });

    botonIcono(this, 60, 50, 'i_inicio', () => { Narrador.detener(); transicion(this, this.datos.volver || 'MenuScene'); }, { tam: 76, sinFondo: true, etiqueta: 'Volver' });
  }

  botonTecla(x, y, etiqueta, accion) {
    const a = Save.data.ajustes;
    texto(this, x - 60, y, etiqueta + ':', 24, { ox: 1 });
    const nombre = (k) => NOMBRES_TECLA[k] || k;
    const b = boton(this, x + 90, y, 260, 60, nombre(a.teclas[accion]), () => {
      b.texto.setText('Presiona una tecla…');
      this.input.keyboard.once('keydown', (ev) => {
        const codigo = Object.keys(Phaser.Input.Keyboard.KeyCodes).find(k => Phaser.Input.Keyboard.KeyCodes[k] === ev.keyCode);
        if (codigo && !['ESC', 'LEFT', 'RIGHT', 'A', 'D'].includes(codigo)) { a.teclas[accion] = codigo; Save.guardar(); }
        b.texto.setText(nombre(a.teclas[accion]));
      });
    }, { textura: 'btn_morado', tam: 22 });
  }
}
