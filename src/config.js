// Configuración general y paleta oficial (Guía de estilo visual)
export const ANCHO = 1280;
export const ALTO = 720;

// Resolución real de dibujo: el juego se diseña en 1280×720 "lógicos", pero el canvas se dibuja con los
// píxeles reales de la pantalla (incluida la densidad de píxeles del dispositivo) para que todo se vea nítido.
function calcularResolucion() {
  try {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(window.innerWidth, window.innerHeight) * dpr;
    const h = Math.min(window.innerWidth, window.innerHeight) * dpr;
    let k = Math.min(w / ANCHO, h / ALTO);
    k = Math.ceil(k * 4) / 4;                          // se redondea hacia arriba: nunca se estira el canvas
    const movil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    return Math.min(Math.max(k, 1), movil ? 2 : 3);    // tope para cuidar memoria y fluidez
  } catch (e) { return 1; }
}
export const RES = calcularResolucion();
// Desplazamiento para objetos fijos en pantalla (scrollFactor 0) con la cámara ampliada
export const FIJO_X = (ANCHO / 2) * (RES - 1);
export const FIJO_Y = (ALTO / 2) * (RES - 1);
// Las texturas generadas por código se crean a 4x y se muestran a 1/4
export const HD = 4;
export const VERSION = '0.4.1-mundo1';

export const COLOR = {
  tierraPampa: 0x8B4513, arenaDesierto: 0xF4A742, caliche: 0xFCE9C9, ferrocarril: 0xC73B2E,
  patrimonio: 0x6E8F4E, cieloPampino: 0x4DA3D9, contraste: 0x3A3A3A, detalle: 0x7B5C6E,
  interaccion: 0x2AA39A, fondo: 0xD9B48A, crema: 0xFFF8EF, especial: 0x8A6BD1,
};
export const HEX = {
  tierraPampa: '#8B4513', arenaDesierto: '#F4A742', caliche: '#FCE9C9', ferrocarril: '#C73B2E',
  patrimonio: '#6E8F4E', cieloPampino: '#4DA3D9', contraste: '#3A3A3A', detalle: '#7B5C6E',
  interaccion: '#2AA39A', fondo: '#D9B48A', crema: '#FFF8EF', especial: '#8A6BD1',
  textoOscuro: '#3a2414',
};
export const FUENTE = {
  titulo: '"Baloo 2", "Fredoka", sans-serif',
  sub: '"Fredoka", "Nunito", sans-serif',
  texto: '"Nunito", sans-serif',
};

export const PERSONAJES = {
  mila: { nombre: 'Mila', retrato: 'mila_retrato', cara: 'mila_cara_0',
    rasgos: 'Curiosa, alegre, inteligente y observadora. Le encantan la historia y los descubrimientos.' },
  teo: { nombre: 'Teo', retrato: 'teo_retrato', cara: 'teo_cara_0',
    rasgos: 'Aventurero, creativo, entusiasta y solidario. Le encantan los acertijos y explorar.' },
};

export const MUNDOS = [
  { id: 'baquedano', nombre: 'Estación Baquedano', tema: 'Patrimonio ferroviario', insignia: 'Guardián del Ferrocarril',
    imagen: 'casa_de_maquinas', insigniaImg: 'insignia_ferrocarril', escena: 'Mundo1Baquedano', disponible: true },
  { id: 'chacabuco', nombre: 'Oficina Salitrera Chacabuco', tema: 'Historia del salitre', insignia: 'Guardián del Salitre',
    imagen: 'teatro_chacabuco', insigniaImg: 'insignia_salitre', disponible: false },
  { id: 'sierragorda', nombre: 'Localidad de Sierra Gorda', tema: 'Identidad comunal', insignia: 'Guardián de la Identidad Pampina',
    imagen: 'estacion_sierra_gorda', insigniaImg: 'insignia_identidad', disponible: false },
  { id: 'caracoles', nombre: 'Ex Mineral de Caracoles', tema: 'Memoria minera', insignia: 'Guardián de la Memoria Minera',
    imagen: 'mausoleo_caracoles', insigniaImg: 'insignia_minera', disponible: false },
];
