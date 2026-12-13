// Nitidez en pantallas de alta densidad.
// 1) Cada cámara se amplía según RES, así el mundo lógico 1280×720 se dibuja con todos los píxeles reales.
// 2) Los textos se rasterizan a la misma resolución.
// 3) Las texturas generadas por código (marcadas en TEXTURAS_HD) se crean a 3x y se muestran a 1/3.
import { ANCHO, ALTO, RES, HD } from '../config.js';

export const TEXTURAS_HD = new Set();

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
      if (TEXTURAS_HD.has(key)) marcarHD(o);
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

function marcarHD(o) {
  o._hd = HD;
  const setScale = o.setScale;
  o.setScale = function (x, y) { return setScale.call(this, x / HD, (y ?? x) / HD); };
  o.setScale(1);
}
