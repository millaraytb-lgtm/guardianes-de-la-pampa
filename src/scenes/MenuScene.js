// Bienvenida y menú principal
import { ANCHO, ALTO, FUENTE } from '../config.js';
import { fondoMenu, boton, botonIcono, texto, transicion } from '../systems/ui.js';
import { Narrador, Sonido } from '../systems/audio.js';
import { Save } from '../systems/save.js';

let audioDesbloqueado = false;

export class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    this._saliendo = false;
    this.cameras.main.fadeIn(350, 43, 26, 14);
    fondoMenu(this);
    const cx = ANCHO / 2;
    const logo = this.add.image(cx - 210, 250, 'logo'); logo.setScale(560 / logo.width);
    this.tweens.add({ targets: logo, y: 242, yoyo: true, repeat: -1, duration: 1800, ease: 'Sine.InOut' });
    texto(this, cx - 210, 520, '«¡Acompaña a Mila y Teo a descubrir los secretos del desierto\ny conviértete en un Guardián de la Pampa!»', 25,
      { color: '#FFF8EF', borde: '#5e3417', grosor: 6, fuente: FUENTE.sub });

    const bx = cx + 400;
    const hay = Save.hayPartida();
    const botones = [];
    botones.push(boton(this, bx, 170, 330, 86, hay ? 'Continuar' : 'Jugar', () => this.jugar(), { textura: 'btn_amarillo', tam: 38, icono: 'i_play' }));
    if (hay) botones.push(boton(this, bx, 266, 330, 70, 'Cambiar explorador', () => this.nueva(), { textura: 'btn_cafe', tam: 28 }));
    const y0 = hay ? 356 : 280;
    botones.push(boton(this, bx, y0, 330, 76, 'Mi Álbum', () => transicion(this, 'AlbumScene', { volver: 'MenuScene' }), { textura: 'btn_turquesa', icono: 'insignia_libro' }));
    botones.push(boton(this, bx, y0 + 92, 330, 76, 'Pasaporte', () => transicion(this, 'PasaporteScene', { volver: 'MenuScene' }), { textura: 'btn_morado', icono: 'pasaporte_libro' }));
    botones.push(boton(this, bx, y0 + 184, 330, 76, 'Opciones', () => transicion(this, 'OpcionesScene', { volver: 'MenuScene' }), { textura: 'btn_verde', icono: 'i_ajustes' }));
    botones.push(boton(this, bx - 85, y0 + 270, 160, 60, 'Créditos', () => transicion(this, 'CreditosScene'), { textura: 'btn_cafe', tam: 22 }));
    botones.push(boton(this, bx + 85, y0 + 270, 160, 60, 'Adultos 🔒', () => transicion(this, 'ParentalScene'), { textura: 'btn_cafe', tam: 22 }));
    botones.forEach((b, i) => { b.setAlpha(0); this.tweens.add({ targets: b, alpha: 1, x: { from: b.x + 60, to: b.x }, delay: 120 + i * 70, duration: 350, ease: 'Back.Out' }); });

    // Repetir la bienvenida
    botonIcono(this, 60, ALTO - 60, 'i_sonido', () => Narrador.decir('bienvenida'), { tam: 80, sinFondo: true });

    if (!audioDesbloqueado) this.pedirToque(); else { Sonido.musica('musica_menu'); }
    this.input.keyboard?.once('keydown-ENTER', () => this.jugar());
  }

  // Los navegadores exigen un toque antes de reproducir sonido
  pedirToque() {
    const velo = this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x2b1a0e, 0.55).setInteractive().setDepth(50);
    const t = texto(this, ANCHO / 2, ALTO / 2, 'Toca la pantalla para comenzar', 46, { color: '#FFF8EF', borde: '#5e3417', grosor: 8, fuente: FUENTE.titulo }).setDepth(51);
    this.tweens.add({ targets: t, scale: 1.06, yoyo: true, repeat: -1, duration: 700 });
    const iniciar = () => {
      if (audioDesbloqueado) return;
      audioDesbloqueado = true;
      velo.destroy(); t.destroy();
      Sonido.musica('musica_menu');
      Narrador.decir('bienvenida');
      Save.data.progreso.bienvenidaEscuchada = true; Save.guardar();
    };
    velo.once('pointerup', iniciar);
    this.input.keyboard?.once('keydown', iniciar);
  }

  jugar() {
    Narrador.detener();
    if (!Save.hayPartida()) transicion(this, 'SeleccionScene');
    else transicion(this, 'MapaScene');
  }

  nueva() {
    Narrador.detener();
    transicion(this, 'SeleccionScene', { nueva: true });
  }
}
