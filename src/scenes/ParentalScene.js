// Control parental protegido con PIN local (no se envía a ningún servidor)
import { ANCHO, ALTO, FUENTE } from '../config.js';
import { fondoMenu, boton, botonIcono, texto, titulo, panel, transicion } from '../systems/ui.js';
import { Narrador } from '../systems/audio.js';
import { mostrarMensaje } from '../systems/ventanas.js';
import { FICHAS } from '../data/fichas.js';
import { calcularProgreso } from './PasaporteScene.js';
import { Save } from '../systems/save.js';

async function hashPin(pin) {
  try {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('guardianes|' + pin));
    return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) { return 'p' + pin; } // contextos sin crypto.subtle (http local)
}

export class ParentalScene extends Phaser.Scene {
  constructor() { super('ParentalScene'); }

  create() {
    this._saliendo = false;
    this.cameras.main.fadeIn(300, 43, 26, 14);
    fondoMenu(this, 0.5);
    this.capa = this.add.container(0, 0);
    botonIcono(this, 60, 50, 'i_inicio', () => transicion(this, 'MenuScene'), { tam: 76, sinFondo: true, etiqueta: 'Volver' });
    if (!Save.data.parental.pin) this.teclado('Crea un PIN de 4 números para adultos', async (pin) => {
      this.teclado('Repite el PIN', async (pin2) => {
        if (pin !== pin2) { this.scene.restart(); return; }
        Save.data.parental.pin = await hashPin(pin); Save.guardar(); this.panelAdultos();
      });
    });
    else this.teclado('Ingresa el PIN de adultos', async (pin) => {
      if ((await hashPin(pin)) === Save.data.parental.pin) this.panelAdultos();
      else { this.scene.restart(); }
    });
  }

  teclado(mensaje, alCompletar) {
    const c = this.capa; c.removeAll(true);
    c.add(panel(this, ANCHO / 2, 380, 520, 600));
    c.add(texto(this, ANCHO / 2, 130, mensaje, 26, { ancho: 460 }));
    let pin = '';
    const visor = texto(this, ANCHO / 2, 200, '_ _ _ _', 48, { fuente: FUENTE.titulo });
    c.add(visor);
    const teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✔'];
    teclas.forEach((k, i) => {
      const x = ANCHO / 2 - 130 + (i % 3) * 130, y = 290 + Math.floor(i / 3) * 105;
      c.add(boton(this, x, y, 110, 86, k, () => {
        if (k === '⌫') pin = pin.slice(0, -1);
        else if (k === '✔') { if (pin.length === 4) alCompletar(pin); return; }
        else if (pin.length < 4) pin += k;
        visor.setText(pin.padEnd(4, '_').split('').map(ch => (ch === '_' ? '_' : '●')).join(' '));
        if (pin.length === 4) this.time.delayedCall(150, () => alCompletar(pin));
      }, { textura: k === '✔' ? 'btn_verde' : 'btn_cafe', tam: 36 }));
    });
  }

  panelAdultos() {
    const c = this.capa; c.removeAll(true);
    const P = Save.data.parental;
    c.add(titulo(this, ANCHO / 2, 50, 'Panel para adultos', 46));
    c.add(panel(this, ANCHO / 2, 395, 1180, 610));
    // Tiempo de juego
    c.add(texto(this, 330, 125, 'Tiempo de juego', 30, { fuente: FUENTE.titulo, color: '#6b3410' }));
    const opciones = (y, etiqueta, valores, clave, sufijo) => {
      c.add(texto(this, 100, y - 40, etiqueta, 22, { ox: 0 }));
      valores.forEach((v, i) => {
        const activo = P[clave] === v;
        c.add(boton(this, 150 + i * 92, y, 86, 54, v === 0 ? 'No' : String(v), () => { P[clave] = v; Save.guardar(); this.panelAdultos(); }, { textura: activo ? 'btn_turquesa' : 'btn_cafe', tam: 22 }));
      });
      c.add(texto(this, 150 + valores.length * 92 - 20, y, sufijo, 20, { ox: 0 }));
    };
    opciones(215, 'Límite diario (minutos):', [0, 15, 30, 45, 60], 'limiteMinutos', 'min');
    opciones(325, 'Recordatorio de descanso cada:', [0, 10, 20, 30], 'descansoMinutos', 'min');
    c.add(texto(this, 330, 390, `Hoy se ha jugado: ${P.minutosHoy} minutos`, 22, { color: '#2a6f68' }));

    // Dificultad
    c.add(texto(this, 330, 450, 'Dificultad', 30, { fuente: FUENTE.titulo, color: '#6b3410' }));
    const dif = Save.data.perfil.dificultad;
    c.add(boton(this, 210, 510, 230, 60, 'Pequeño (5-7)', () => { Save.data.perfil.dificultad = 'pequeno'; Save.guardar(); this.panelAdultos(); }, { textura: dif === 'pequeno' ? 'btn_turquesa' : 'btn_cafe', tam: 22 }));
    c.add(boton(this, 460, 510, 230, 60, 'Grande (8-10)', () => { Save.data.perfil.dificultad = 'grande'; Save.guardar(); this.panelAdultos(); }, { textura: dif === 'grande' ? 'btn_turquesa' : 'btn_cafe', tam: 22 }));
    c.add(boton(this, 330, 600, 300, 60, 'Ajustes de sonido', () => transicion(this, 'OpcionesScene', { volver: 'ParentalScene' }), { textura: 'btn_verde', tam: 22 }));

    // Progreso educativo
    c.add(texto(this, 920, 125, 'Progreso educativo', 30, { fuente: FUENTE.titulo, color: '#6b3410' }));
    const pr = calcularProgreso();
    const aprendido = Object.entries(FICHAS).filter(([id]) => Save.tiene(id)).map(([, f]) => '• ' + f.titulo);
    c.add(texto(this, 700, 165, `Progreso total: ${pr.porcentaje}%  ·  Misiones Baquedano: ${pr.misiones}/5\nTemas conocidos (${aprendido.length}/${Object.keys(FICHAS).length}):`, 20, { ox: 0, oy: 0, align: 'left' }));
    c.add(texto(this, 700, 225, aprendido.slice(0, 11).join('\n') || '• Aún no hay descubrimientos', 18, { ox: 0, oy: 0, align: 'left', fuente: FUENTE.texto, interlineado: 4 }));
    c.add(boton(this, 800, 610, 230, 60, 'Vista diploma', () => transicion(this, 'DiplomaScene', { volver: 'ParentalScene', vista: true }), { textura: 'btn_morado', tam: 22 }));
    c.add(boton(this, 1060, 540, 230, 60, 'Cambiar PIN', () => { P.pin = null; Save.guardar(); this.scene.restart(); }, { textura: 'btn_cafe', tam: 22 }));
    c.add(boton(this, 1060, 610, 230, 60, 'Reiniciar progreso', async () => {
      const ok = await mostrarMensaje(this, { etiqueta: 'Atención', titulo: '¿Reiniciar todo el progreso?', cuerpo: 'Se borrarán descubrimientos, misiones, estrellas e insignias de este dispositivo. Los ajustes y el PIN se mantienen. Esta acción no se puede deshacer.', botonTexto: 'Sí, reiniciar', segundoBoton: 'Cancelar' });
      if (ok) { Save.reiniciar(); this.panelAdultos(); mostrarMensaje(this, { titulo: 'Progreso reiniciado', cuerpo: 'El juego comenzará desde el principio.' }); }
    }, { textura: 'btn_rojo', tam: 22 }));
  }
}
