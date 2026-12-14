// Nitidez en pantallas de alta densidad.
// 1) Cada cámara se amplía según RES, así el mundo lógico 1280×720 se dibuja con todos los píxeles reales.
// 2) Los textos se rasterizan a la misma resolución.
// 3) Las texturas en alta resolución se registran en TEXTURAS_HD con su factor (clave → factor):
//    las generadas por código se crean a HD (4x); las ilustraciones HD de la autora llevan el factor
//    entre su tamaño real y el tamaño lógico con que el juego las diseñó. Así todo el código que usa
//    setScale con valores lógicos sigue funcionando y la imagen se ve con todos sus píxeles.
import { ANCHO, ALTO, RES, HD } from '../config.js';

export const TEXTURAS_HD = new Map();
export const factorHD = (key) => TEXTURAS_HD.get(key) || 1;

export function ajustarCamara(scene) {
  const cam = scene.cameras.main;
  cam.setZoom(RES);
  if (!cam._follow) cam.centerOn(ANCHO / 2, ALTO / 2);
}

export function instalarAltaResolucion() {
  const F = Phaser.GameObjects.GameObjectFactory.prototype;
  // Textos nítidos
  const texto = F.text;
  F.text = function (x, y, str, style = {}) {
    return texto.call(this, x, y, str, { resolution: RES * (window.devicePixelRatio > 2 ? 1.25 : 1), ...style });
  };
  // Imágenes y sprites de texturas HD: escala lógica corregida automáticamente
  for (const tipo of ['image', 'sprite']) {
    const orig = F[tipo];
    F[tipo] = function (x, y, key, frame) {
      const o = orig.call(this, x, y, key, frame);
      if (TEXTURAS_HD.has(key)) marcarHD(o, TEXTURAS_HD.get(key));
      return o;
    };
  }
  // NineSlice (paneles y botones) generados en HD
  const nine = F.nineslice;
  F.nineslice = function (x, y, key, frame, w, h, l, r, t, b, ...resto) {
    if (!TEXTURAS_HD.has(key)) return nine.call(this, x, y, key, frame, w, h, l, r, t, b, ...resto);
    const o = nine.call(this, x, y, key, frame, w * HD, h * HD, l * HD, r * HD, t * HD, b * HD, ...resto);
    o.setScale(1 / HD); o._hd = HD;
    return o;
  };
}

/** Tamaño lógico de una imagen (sirve para calcular escalas de ajuste). */
/** Limita la escala para que la imagen nunca se muestre con más píxeles que los que tiene su archivo. */
export function sinAmpliar(o, maximo = 1) {
  const lim = maximo / RES * (o._hd || 1);
  const actual = Math.max(Math.abs(o.scaleX), Math.abs(o.scaleY)) * (o._hd || 1);
  if (actual > lim) { const k = lim / actual; o.setScale(o.scaleX * (o._hd || 1) * k, o.scaleY * (o._hd || 1) * k); }
  return o;
}

/** Escala la imagen para que su lado mayor mida `lado` px lógicos (sin superar los píxeles del archivo). */
export function ajustar(o, lado, limitar = true) {
  const t = tamLogico(o);
  o.setScale(lado / Math.max(t.w, t.h));
  return limitar ? sinAmpliar(o) : o;
}

export function tamLogico(o) { const k = o._hd || 1; return { w: o.frame.realWidth / k, h: o.frame.realHeight / k }; }

export function marcarHD(o, f = HD) {
  o._hd = f;
  const setScale = o.setScale;
  o.setScale = function (x, y) { return setScale.call(this, x / f, (y ?? x) / f); };
  o.setScale(1);
}
