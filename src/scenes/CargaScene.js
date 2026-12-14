// Pantalla de carga: muestra el logotipo y una barra de progreso mientras se cargan los recursos locales.
import { ANCHO, ALTO, COLOR, FUENTE } from '../config.js';
import { generarTexturas, texto } from '../systems/ui.js';
import { TEXTURAS_HD } from '../systems/nitidez.js';
import { HD } from '../config.js';

const IMG = 'assets/img/';
const IMAGENES = {
  personajes: ['mila_retrato', 'teo_retrato', 'mila_cara_0', 'mila_cara_1', 'mila_cara_2', 'mila_cara_3', 'mila_cara_4',
    'teo_cara_0', 'teo_cara_1', 'teo_cara_2', 'teo_cara_3', 'teo_cara_4'],
  objetos: ['brujula', 'binoculares', 'maleta', 'mapa', 'rocas_grandes', 'rocas_chicas', 'plataforma_movil',
    'caja', 'farol', 'picota', 'pala', 'engranajes', 'polea', 'rueda', 'aceitera', 'cuerda', 'barril', 'estanque_llave',
    'durmientes', 'cruce_ferroviario', 'letrero', 'bloque_tierra', 'plataforma_madera', 'bloque_chico', 'rampa', 'cofre',
    'locomotora_3511_ilustrada', 'loco_chimenea', 'loco_faro', 'loco_ruedas', 'loco_cabina', 'loco_quitapiedras'],
  escenarios: ['terreno', 'via', 'foso', 'casa_maquinas_frente', 'tornamesa_patio', 'estanque_baquedano', 'desvio_3511', 'casa_de_maquinas', 'estanque_agua', 'nube_grande', 'nube_chica', 'montanas_lejanas', 'cerros_medios',
    'lomas_cercanas', 'cielo', 'suelo', 'teatro_chacabuco', 'estacion_sierra_gorda', 'mausoleo_caracoles'],
  ui: ['insignia_ferrocarril', 'insignia_salitre', 'insignia_minera', 'insignia_identidad', 'insignia_libro', 'pasaporte_libro',
    'estrella', 'tres_estrellas', 'i_lista', 'burbuja', 'boleto', 'silbato', 'pergamino'],  // los íconos de botones se dibujan en HD (ui.js)
};
// Solo las fotos del mundo disponible: las de los otros mundos se cargarán con su mundo (ahorra memoria en celulares)
const FOTOS = ['locomotora_3511', 'casa_de_maquinas', 'estanque_agua'];
const SFX = ['salto', 'aterrizar', 'paso', 'recoger', 'estrella', 'descubrimiento', 'boton', 'pista', 'correcto',
  'mision_completa', 'silbato', 'vapor', 'engranaje', 'tornamesa', 'viento', 'caida'];

export class CargaScene extends Phaser.Scene {
  constructor() { super('CargaScene'); }

  preload() {
    this.load.image('logo', IMG + 'ui/logo.png');
    this.load.image('farolCarga', IMG + 'objetos/farol.png');
    this.load.json('narracionesDisponibles', 'assets/audio/narracion/disponibles.json');
    this.load.json('composicion', 'assets/img/escenarios/composicion.json');
  }

  create() {
    const cx = ANCHO / 2;
    this.add.rectangle(cx, ALTO / 2, ANCHO, ALTO, 0x2b1a0e);
    const g = this.add.graphics();
    g.fillGradientStyle(0x7b4a8a, 0x7b4a8a, 0xF4A742, 0xF4A742, 1); g.fillRect(0, 0, ANCHO, ALTO);
    const logo = this.add.image(cx, 280, 'logo'); logo.setScale(500 / logo.width);
    this.tweens.add({ targets: logo, scale: logo.scale * 1.04, yoyo: true, repeat: -1, duration: 1400, ease: 'Sine.InOut' });
    const farol = this.add.image(cx - 330, 600, 'farolCarga'); farol.setScale(88 / farol.height);   // ~88 px lógicos de alto, como antes
    this.tweens.add({ targets: farol, angle: 6, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });
    const bw = 560, by = 600;
    this.add.rectangle(cx, by, bw + 12, 40, 0x5e3417).setStrokeStyle(4, 0x3a2414);
    const barra = this.add.rectangle(cx - bw / 2, by, 2, 26, 0xF6B93B).setOrigin(0, 0.5);
    const pct = texto(this, cx, by + 50, 'Preparando la aventura... 0%', 26, { color: '#FFF8EF', borde: '#5e3417', grosor: 5 });
    this.add.text(cx, ALTO - 24, 'Los recursos se guardan en tu dispositivo para jugar sin conexión', { fontFamily: FUENTE.texto, fontSize: '18px', color: '#FFF8EF' }).setOrigin(0.5);

    this.load.on('progress', (v) => { barra.width = Math.max(2, bw * v); pct.setText('Preparando la aventura... ' + Math.round(v * 100) + '%'); });
    this.load.on('loaderror', (f) => console.warn('No se pudo cargar', f.key, f.src));

    for (const [carpeta, lista] of Object.entries(IMAGENES)) for (const k of lista) this.load.image(k, `${IMG}${carpeta}/${k}.png`);
    for (const k of FOTOS) this.load.image('foto_' + k, `${IMG}fotos/${k}.jpg`);
    for (const k of SFX) this.load.audio('sfx_' + k, `assets/audio/sfx/${k}.mp3`);
    this.load.audio('musica_menu', 'assets/audio/musica/menu.mp3');
    this.load.audio('musica_baquedano', 'assets/audio/musica/baquedano.mp3');
    // Narraciones grabadas: solo las que estén declaradas en disponibles.json
    const disp = this.cache.json.get('narracionesDisponibles') || [];
    for (const id of disp) this.load.audio('nar_' + id, `assets/audio/narracion/${id}.mp3`);

    this.load.once('complete', () => {
      ['nube_grande', 'nube_chica'].forEach(k => TEXTURAS_HD.set(k, HD));
      registrarIlustracionesHD(this);
      generarTexturas(this);
      this.time.delayedCall(250, () => {
        this.cameras.main.fadeOut(300, 43, 26, 14);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MenuScene'));
      });
    });
    this.load.start();
  }
}


// Lado mayor (px lógicos) con que se diseñó cada ilustración en el juego. Las versiones HD de la autora
// se muestran del mismo tamaño, pero con todos sus píxeles (factor = lado real / lado lógico).
const LADO_LOGICO = {
  plataforma_movil: 412, caja: 189, barril: 182, bloque_tierra: 300, bloque_chico: 178, durmientes: 230,
  rocas_chicas: 178, rocas_grandes: 321, cruce_ferroviario: 217, cofre: 209, rueda: 196,
  aceitera: 143, pala: 193, farol: 197, engranajes: 233, estanque_llave: 186, estrella: 80, burbuja: 124,
};
function registrarIlustracionesHD(scene) {
  for (const [k, lado] of Object.entries(LADO_LOGICO)) {
    if (!scene.textures.exists(k)) continue;
    const src = scene.textures.get(k).getSourceImage();
    const f = Math.max(src.width, src.height) / lado;
    if (f > 1.01) TEXTURAS_HD.set(k, f);
  }
}
