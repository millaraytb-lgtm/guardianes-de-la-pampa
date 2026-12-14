// Componentes de interfaz reutilizables: botones grandes, paneles, textos, deslizadores.
import { COLOR, HEX, FUENTE } from '../config.js';
import { Sonido } from './audio.js';
import { Save } from './save.js';
import { HD } from '../config.js';
import { TEXTURAS_HD, tamLogico, sinAmpliar } from './nitidez.js';

export function escalaTexto() { return Save.data.ajustes.textoGrande ? 1.18 : 1; }

export function texto(scene, x, y, str, size = 28, opts = {}) {
  const t = scene.add.text(x, y, str, {
    fontFamily: opts.fuente || FUENTE.sub,
    fontSize: Math.round(size * (opts.sinEscala ? 1 : escalaTexto())) + 'px',
    color: opts.color || HEX.textoOscuro,
    align: opts.align || 'center',
    wordWrap: opts.ancho ? { width: opts.ancho, useAdvancedWrap: true } : undefined,
    lineSpacing: opts.interlineado ?? 6,
    stroke: opts.borde || undefined,
    strokeThickness: opts.borde ? (opts.grosor || 6) : 0,
    shadow: opts.sombra ? { offsetX: 0, offsetY: 3, color: 'rgba(0,0,0,.35)', blur: 4, fill: true, stroke: true } : undefined,
  });
  t.setOrigin(opts.ox ?? 0.5, opts.oy ?? 0.5);
  return t;
}

export function titulo(scene, x, y, str, size = 54) {
  return texto(scene, x, y, str, size, { fuente: FUENTE.titulo, color: '#FCE9C9', borde: '#6b3410', grosor: 10, sombra: true });
}

// Texturas generadas por código (paneles, brillos, partículas, íconos simples)
export function generarTexturas(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  // Se dibujan a 3x (HD) para que sigan nítidas en pantallas de alta densidad
  const hacer = (key, w, h, fn) => {
    if (scene.textures.exists(key)) return;
    g.clear(); g.save(); g.scaleCanvas(HD, HD); fn(g); g.restore();
    g.generateTexture(key, w * HD, h * HD); TEXTURAS_HD.set(key, HD);
  };

  hacer('panel', 96, 96, (g) => {
    g.fillStyle(0x000000, 0.18); g.fillRoundedRect(4, 8, 88, 86, 24);
    g.fillStyle(COLOR.tierraPampa, 1); g.fillRoundedRect(2, 2, 92, 88, 24);
    g.fillStyle(0xF6DDB4, 1); g.fillRoundedRect(8, 8, 80, 76, 18);
    g.fillStyle(COLOR.caliche, 1); g.fillRoundedRect(10, 10, 76, 70, 16);
  });
  hacer('panelOscuro', 96, 96, (g) => {
    g.fillStyle(0x4a2610, 1); g.fillRoundedRect(2, 2, 92, 92, 24);
    g.fillStyle(0x6b3a1b, 1); g.fillRoundedRect(7, 7, 82, 82, 20);
  });
  hacer('tarjeta', 96, 96, (g) => {
    g.fillStyle(0x000000, 0.15); g.fillRoundedRect(3, 7, 90, 87, 20);
    g.fillStyle(0xE7C79A, 1); g.fillRoundedRect(2, 2, 92, 88, 20);
    g.fillStyle(COLOR.crema, 1); g.fillRoundedRect(6, 6, 84, 80, 16);
  });
  const boton = (key, base, oscuro, claro) => hacer(key, 96, 72, (g) => {
    g.fillStyle(0x000000, 0.2); g.fillRoundedRect(2, 10, 92, 60, 26);
    g.fillStyle(oscuro, 1); g.fillRoundedRect(2, 4, 92, 62, 26);
    g.fillStyle(base, 1); g.fillRoundedRect(6, 4, 84, 54, 22);
    g.fillStyle(claro, 0.55); g.fillRoundedRect(14, 9, 68, 14, 7);
  });
  boton('btn_amarillo', 0xF6B93B, 0xB8661A, 0xFFF2B8);
  boton('btn_turquesa', 0x2AA39A, 0x15665F, 0xBDF2EA);
  boton('btn_morado', 0x8A6BD1, 0x4F3690, 0xE0D4FF);
  boton('btn_rojo', 0xD9534A, 0x8E2A22, 0xFFD0C8);
  boton('btn_verde', 0x7DAA4F, 0x46692A, 0xE2F5C8);
  boton('btn_cafe', 0xA0623A, 0x5E3417, 0xF2C9A6);

  hacer('circulo', 128, 128, (g) => {
    g.fillStyle(0x000000, 0.22); g.fillCircle(64, 68, 58);
    g.fillStyle(0x6b3a1b, 1); g.fillCircle(64, 62, 58);
    g.fillStyle(0xF6B93B, 1); g.fillCircle(64, 58, 52);
    g.fillStyle(0xFFF2B8, 0.5); g.fillEllipse(64, 30, 60, 22);
  });
  hacer('circuloTactil', 140, 140, (g) => {
    g.fillStyle(0xFFF8EF, 0.28); g.fillCircle(70, 70, 66);
    g.lineStyle(5, 0x8B4513, 0.75); g.strokeCircle(70, 70, 64);
  });
  hacer('brillo', 128, 128, (g) => {
    for (let r = 64; r > 0; r -= 2) { g.fillStyle(0xFFF2B8, 0.03 + (1 - r / 64) * 0.1); g.fillCircle(64, 64, r); }
  });
  hacer('polvo', 16, 16, (g) => { g.fillStyle(0xF1DCB9, 1); g.fillCircle(8, 8, 7); });
  hacer('chispa', 24, 24, (g) => {
    g.fillStyle(0xFFF6C8, 1);
    g.fillTriangle(12, 0, 15, 12, 9, 12); g.fillTriangle(12, 24, 15, 12, 9, 12);
    g.fillTriangle(0, 12, 12, 9, 12, 15); g.fillTriangle(24, 12, 12, 9, 12, 15);
  });
  hacer('confeti', 10, 14, (g) => { g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 10, 14); });
  hacer('sombra', 120, 30, (g) => { g.fillStyle(0x3a2414, 0.28); g.fillEllipse(60, 15, 116, 26); });
  if (!scene.textures.exists('pixel')) { g.clear(); g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 4, 4); g.generateTexture('pixel', 4, 4); }
  hacer('marcador', 64, 64, (g) => {
    g.fillStyle(0x6b3a1b, 1); g.fillCircle(32, 32, 30);
    g.fillStyle(0xF6B93B, 1); g.fillCircle(32, 32, 25);
    g.fillStyle(0x6b3a1b, 1); g.fillRoundedRect(28, 12, 8, 26, 4); g.fillCircle(32, 46, 5);
  });
  hacer('mano', 64, 64, (g) => {
    g.fillStyle(0xFFF8EF, 1);
    g.fillRoundedRect(18, 26, 30, 30, 10);
    [16, 24, 32, 40].forEach((x, i) => g.fillRoundedRect(x, 8 + (i === 0 ? 10 : 0), 8, 28, 4));
    g.fillRoundedRect(44, 30, 10, 18, 5);
  });
  hacer('flechaTactil', 64, 64, (g) => {
    g.fillStyle(0xFFF8EF, 1); g.fillTriangle(16, 32, 46, 10, 46, 54);
  });
  hacer('saltoTactil', 64, 64, (g) => {
    g.fillStyle(0xFFF8EF, 1); g.fillTriangle(32, 8, 8, 40, 56, 40); g.fillRect(22, 38, 20, 16);
  });
  hacer('fotoItem', 76, 84, (g) => {
    g.fillStyle(0x000000, 0.2); g.fillRect(4, 6, 70, 76);
    g.fillStyle(0xFFFFFF, 1); g.fillRect(2, 2, 70, 76);
    g.fillStyle(0x4DA3D9, 1); g.fillRect(8, 8, 58, 48);
    g.fillStyle(0xD9B48A, 1); g.fillRect(8, 40, 58, 16);
    g.fillStyle(0x3a3a3a, 1); g.fillRect(16, 30, 34, 14); g.fillRect(40, 22, 6, 10); g.fillCircle(22, 46, 4); g.fillCircle(42, 46, 4);
  });
  hacer('banderin', 60, 120, (g) => {
    g.fillStyle(0x5e3417, 1); g.fillRect(6, 0, 8, 120);
    g.fillStyle(COLOR.ferrocarril, 1); g.fillTriangle(14, 6, 58, 24, 14, 42);
    g.fillStyle(0xFCE9C9, 1); g.fillCircle(28, 24, 6);
  });
  hacer('banderinOk', 60, 120, (g) => {
    g.fillStyle(0x5e3417, 1); g.fillRect(6, 0, 8, 120);
    g.fillStyle(COLOR.patrimonio, 1); g.fillTriangle(14, 6, 58, 24, 14, 42);
    g.fillStyle(0xFCE9C9, 1); g.fillCircle(28, 24, 6);
  });
  hacer('cartel', 300, 230, (g) => {
    g.fillStyle(0x5e3417, 1); g.fillRect(40, 90, 18, 140); g.fillRect(242, 90, 18, 140);
    g.fillStyle(0x000000, 0.2); g.fillRoundedRect(8, 14, 288, 112, 14);
    g.fillStyle(0x7a4422, 1); g.fillRoundedRect(4, 6, 290, 112, 14);
    g.fillStyle(0xB8783F, 1); g.fillRoundedRect(12, 14, 274, 96, 10);
    g.lineStyle(2, 0x8B5a2b, 0.6); for (let y = 36; y < 110; y += 22) g.lineBetween(14, y, 284, y);
    g.fillStyle(0x3a2414, 1); [24, 274].forEach(x => [26, 98].forEach(y => g.fillCircle(x, y, 4)));
  });
  hacer('pizarra', 220, 200, (g) => {
    g.fillStyle(0x5e3417, 1); g.fillRect(30, 120, 14, 80); g.fillRect(176, 120, 14, 80);
    g.fillStyle(0x7a4422, 1); g.fillRoundedRect(0, 0, 220, 140, 12);
    g.fillStyle(0x2f4a3a, 1); g.fillRoundedRect(10, 10, 200, 120, 8);
    g.lineStyle(3, 0xFCE9C9, 0.8); g.lineBetween(30, 40, 120, 40); g.lineBetween(30, 64, 160, 64); g.lineBetween(30, 88, 100, 88);
    g.fillStyle(0xFCE9C9, 0.9); g.fillCircle(170, 50, 12); g.fillCircle(170, 90, 12);
  });
  // Engranajes dibujados por código (para animación giratoria)
  const engranaje = (key, r, dientes, col, col2) => hacer(key, r * 2 + 8, r * 2 + 8, (g) => {
    const cx = r + 4, cy = r + 4, pts = [];
    for (let i = 0; i < dientes * 2; i++) {
      const a = (i / (dientes * 2)) * Math.PI * 2; const rr = i % 2 ? r * 0.82 : r;
      const a1 = a - Math.PI / (dientes * 2) * 0.55, a2 = a + Math.PI / (dientes * 2) * 0.55;
      pts.push({ x: cx + Math.cos(a1) * rr, y: cy + Math.sin(a1) * rr }, { x: cx + Math.cos(a2) * rr, y: cy + Math.sin(a2) * rr });
    }
    g.fillStyle(0x5a2e14, 1); g.fillPoints(pts, true);
    g.fillStyle(col, 1); g.fillCircle(cx, cy, r * 0.74);
    g.fillStyle(col2, 1); g.fillCircle(cx, cy, r * 0.5);
    g.fillStyle(0x5a2e14, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.fillCircle(cx + Math.cos(a) * r * 0.36, cy + Math.sin(a) * r * 0.36, r * 0.1); }
    g.fillStyle(0x3a2414, 1); g.fillCircle(cx, cy, r * 0.14);
  });
  engranaje('engranajeG', 56, 12, 0xB4642F, 0xC97B44);
  engranaje('engranajeC', 34, 9, 0xC0753A, 0xD98E52);
  // Íconos de interfaz dibujados como vectores en alta resolución (reemplazan a los recortes pequeños de la lámina)
  const fondoIcono = (g, col, oscuro, claro, redondo) => {
    g.fillStyle(0x000000, 0.22); redondo ? g.fillCircle(48, 52, 42) : g.fillRoundedRect(8, 12, 80, 80, 22);
    g.fillStyle(oscuro, 1); redondo ? g.fillCircle(48, 48, 42) : g.fillRoundedRect(6, 6, 84, 84, 22);
    g.fillStyle(col, 1); redondo ? g.fillCircle(48, 46, 36) : g.fillRoundedRect(11, 9, 74, 72, 18);
    g.fillStyle(claro, 0.55); g.fillRoundedRect(22, 14, 52, 14, 7);
  };
  const naranjo = (g) => fondoIcono(g, 0xF39A2E, 0x9A4E12, 0xFFE2A6, false);
  const glifo = (g, fn) => { g.lineStyle(7, 0x6b3410, 1); fn(true); g.fillStyle(0xFFF8EF, 1); g.lineStyle(0, 0, 0); fn(false); };
  hacer('i_play', 96, 96, (g) => { naranjo(g); glifo(g, (b) => { const p = [{ x: 38, y: 28 }, { x: 68, y: 46 }, { x: 38, y: 64 }]; b ? g.strokePoints(p, true) : g.fillPoints(p, true); }); });
  hacer('i_pausa', 96, 96, (g) => { naranjo(g); glifo(g, (b) => { [[34, 28], [53, 28]].forEach(([x, y]) => b ? g.strokeRoundedRect(x, y, 11, 36, 4) : g.fillRoundedRect(x, y, 11, 36, 4)); }); });
  hacer('i_inicio', 96, 96, (g) => { naranjo(g); glifo(g, (b) => { const p = [{ x: 48, y: 24 }, { x: 72, y: 44 }, { x: 66, y: 44 }, { x: 66, y: 66 }, { x: 30, y: 66 }, { x: 30, y: 44 }, { x: 24, y: 44 }]; b ? g.strokePoints(p, true) : g.fillPoints(p, true); }); g.fillStyle(0xC9731E, 1); g.fillRoundedRect(43, 52, 10, 14, 2); });
  hacer('i_sonido', 96, 96, (g) => {
    fondoIcono(g, 0x2AA39A, 0x15665F, 0xBDF2EA, true);
    glifo(g, (b) => { const p = [{ x: 26, y: 40 }, { x: 36, y: 40 }, { x: 50, y: 28 }, { x: 50, y: 64 }, { x: 36, y: 52 }, { x: 26, y: 52 }]; b ? g.strokePoints(p, true) : g.fillPoints(p, true); });
    for (const [r, w] of [[10, 5], [19, 5]]) { g.lineStyle(w + 4, 0x15665F, 1); g.beginPath(); g.arc(52, 46, r, -0.85, 0.85); g.strokePath(); g.lineStyle(w, 0xFFF8EF, 1); g.beginPath(); g.arc(52, 46, r, -0.85, 0.85); g.strokePath(); }
  });
  hacer('i_repetir', 96, 96, (g) => { naranjo(g); g.lineStyle(12, 0x6b3410, 1); g.beginPath(); g.arc(48, 46, 17, 0.6, 5.4); g.strokePath(); g.lineStyle(7, 0xFFF8EF, 1); g.beginPath(); g.arc(48, 46, 17, 0.6, 5.4); g.strokePath(); g.fillStyle(0xFFF8EF, 1); g.fillTriangle(60, 22, 70, 38, 54, 38); });
  const flecha = (key, dir) => hacer(key, 96, 96, (g) => { fondoIcono(g, 0xF39A2E, 0x9A4E12, 0xFFE2A6, true); glifo(g, (b) => { const p = dir < 0 ? [{ x: 56, y: 26 }, { x: 34, y: 46 }, { x: 56, y: 66 }] : [{ x: 40, y: 26 }, { x: 62, y: 46 }, { x: 40, y: 66 }]; g.lineStyle(b ? 16 : 9, b ? 0x6b3410 : 0xFFF8EF, 1); g.strokePoints(p, false); }); });
  flecha('flecha_izq', -1); flecha('flecha_der', 1);
  hacer('ok', 96, 96, (g) => { fondoIcono(g, 0x6E9F3E, 0x3F6A1E, 0xE2F5C8, true); const p = [{ x: 30, y: 46 }, { x: 43, y: 59 }, { x: 66, y: 33 }]; g.lineStyle(16, 0x2f4f16, 1); g.strokePoints(p, false); g.lineStyle(9, 0xFFF8EF, 1); g.strokePoints(p, false); });
  hacer('no', 96, 96, (g) => { fondoIcono(g, 0xD9534A, 0x8E2A22, 0xFFD0C8, true); for (const [w, c] of [[16, 0x6b1a14], [9, 0xFFF8EF]]) { g.lineStyle(w, c, 1); g.lineBetween(34, 32, 62, 60); g.lineBetween(62, 32, 34, 60); } });
  hacer('i_ajustes', 96, 96, (g) => {
    naranjo(g); const pts = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 17 : 23; pts.push({ x: 48 + Math.cos(a) * r, y: 46 + Math.sin(a) * r }); }
    g.lineStyle(6, 0x6b3410, 1); g.strokePoints(pts, true); g.fillStyle(0xFFF8EF, 1); g.fillPoints(pts, true); g.fillStyle(0xF39A2E, 1); g.fillCircle(48, 46, 8);
  });
  hacer('i_musica', 96, 96, (g) => { fondoIcono(g, 0x8A6BD1, 0x4F3690, 0xE0D4FF, true); g.fillStyle(0xFFF8EF, 1); g.fillEllipse(38, 60, 16, 12); g.fillEllipse(62, 54, 16, 12); g.fillRect(43, 28, 5, 32); g.fillRect(67, 22, 5, 32); g.fillTriangle(43, 28, 72, 22, 72, 30); g.fillTriangle(43, 28, 72, 30, 43, 36); });
  // Riel visto de lado (se repite a lo largo del suelo)
  hacer('rielLado', 64, 26, (g) => {
    g.fillStyle(0x6b4428, 1); g.fillRect(6, 12, 30, 12);
    g.fillStyle(0x8a5a35, 1); g.fillRect(6, 12, 30, 4);
    g.fillStyle(0x777d84, 1); g.fillRect(0, 4, 64, 8);
    g.fillStyle(0xb8bec4, 1); g.fillRect(0, 4, 64, 3);
  });
  g.destroy();
}

// Botón grande con texto (y opcional ícono)
export function boton(scene, x, y, ancho, alto, etiqueta, alClic, opts = {}) {
  const c = scene.add.container(x, y);
  const fondo = scene.add.nineslice(0, 0, opts.textura || 'btn_amarillo', null, ancho, alto, 30, 30, 26, 30);
  c.add(fondo);
  let icono = null;
  if (opts.icono) {
    icono = scene.add.image(-ancho / 2 + alto * 0.55, -3, opts.icono);
    const ti = tamLogico(icono); icono.setScale((alto * 0.62) / Math.max(ti.w, ti.h));
    c.add(icono);
  }
  const t = texto(scene, opts.icono ? alto * 0.25 : 0, -4, etiqueta, opts.tam || 30, {
    fuente: FUENTE.sub, color: '#FFF8EF', borde: opts.bordeTexto || '#5e3417', grosor: 6,
  });
  c.add(t);
  c.setSize(ancho, alto);
  c.setInteractive({ useHandCursor: true });
  c.texto = t; c.fondo = fondo;
  c.habilitado = true;
  c.on('pointerover', () => c.habilitado && scene.tweens.add({ targets: c, scale: 1.05, duration: 120 }));
  c.on('pointerout', () => scene.tweens.add({ targets: c, scale: 1, duration: 120 }));
  c.on('pointerdown', () => { if (c.habilitado) { c.setScale(0.96); } });
  c.on('pointerup', () => {
    if (!c.habilitado) return;
    c.setScale(1.03);
    Sonido.efecto('sfx_boton');
    alClic && alClic();
  });
  c.deshabilitar = (si = true) => { c.habilitado = !si; c.setAlpha(si ? 0.5 : 1); };
  return c;
}

// Botón redondo con ícono (imagen) o símbolo de texto
export function botonIcono(scene, x, y, contenido, alClic, opts = {}) {
  const tam = opts.tam || 84;
  const c = scene.add.container(x, y);
  if (!opts.sinFondo) { const f = scene.add.image(0, 0, 'circulo'); f.setScale(tam / 128); c.add(f); }
  let el;
  if (scene.textures.exists(contenido)) {
    el = scene.add.image(0, opts.sinFondo ? 0 : -3, contenido);
    const te = tamLogico(el); el.setScale((tam * (opts.sinFondo ? 1 : 0.62)) / Math.max(te.w, te.h));
  } else {
    el = texto(scene, 0, -4, contenido, tam * 0.42, { color: '#FFF8EF', borde: '#5e3417', grosor: 5, sinEscala: true });
  }
  c.add(el);
  if (opts.etiqueta) {
    const t = texto(scene, 0, tam / 2 + 14, opts.etiqueta, 18, { color: '#FFF8EF', borde: '#3a2414', grosor: 5 });
    c.add(t);
  }
  c.setSize(tam, tam);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => c.setScale(0.92));
  c.on('pointerout', () => c.setScale(1));
  c.on('pointerup', () => { c.setScale(1); Sonido.efecto('sfx_boton'); alClic && alClic(); });
  c.contenido = el;
  return c;
}

export function panel(scene, x, y, w, h, textura = 'panel') {
  return scene.add.nineslice(x, y, textura, null, w, h, 30, 30, 30, 30);
}

// Deslizador de volumen accesible con botones − y +
export function deslizador(scene, x, y, ancho, valor, alCambiar, etiqueta) {
  const c = scene.add.container(x, y);
  const lab = texto(scene, -ancho / 2 - 30, 0, etiqueta, 26, { ox: 1 });
  const barra = scene.add.rectangle(0, 0, ancho, 16, 0xE0C49A).setStrokeStyle(3, COLOR.tierraPampa);
  const relleno = scene.add.rectangle(-ancho / 2, 0, ancho * valor, 16, COLOR.interaccion).setOrigin(0, 0.5);
  const perilla = scene.add.circle(-ancho / 2 + ancho * valor, 0, 20, COLOR.arenaDesierto).setStrokeStyle(4, COLOR.tierraPampa);
  const pct = texto(scene, ancho / 2 + 96, 0, Math.round(valor * 100) + '%', 24);
  const fijar = (v) => {
    v = Phaser.Math.Clamp(Math.round(v * 20) / 20, 0, 1);
    relleno.width = ancho * v; perilla.x = -ancho / 2 + ancho * v; pct.setText(Math.round(v * 100) + '%');
    alCambiar(v); c.valor = v;
  };
  const menos = botonIcono(scene, ancho / 2 + 38, 0, '−', () => fijar(c.valor - 0.1), { tam: 46 });
  const mas = botonIcono(scene, ancho / 2 + 156, 0, '+', () => fijar(c.valor + 0.1), { tam: 46 });
  c.add([lab, barra, relleno, perilla, pct, menos, mas]);
  c.valor = valor;
  const xMundo = (p) => scene.cameras.main.getWorldPoint(p.x, p.y).x;
  barra.setInteractive({ useHandCursor: true }).on('pointerdown', (p) => {
    const local = xMundo(p) - (c.x + (c.parentContainer?.x || 0));
    fijar((local + ancho / 2) / ancho);
  });
  perilla.setInteractive({ draggable: true, useHandCursor: true });
  scene.input.setDraggable(perilla);
  perilla.on('drag', (p) => {
    const local = xMundo(p) - (c.x + (c.parentContainer?.x || 0));
    fijar((local + ancho / 2) / ancho);
  });
  return c;
}

// Interruptor sí/no con texto (no depende solo del color: muestra "Sí"/"No")
export function interruptor(scene, x, y, valor, alCambiar, etiqueta) {
  const c = scene.add.container(x, y);
  const lab = texto(scene, -40, 0, etiqueta, 26, { ox: 1 });
  const caja = scene.add.rectangle(60, 0, 120, 52, valor ? COLOR.patrimonio : 0xB9A58A).setStrokeStyle(4, COLOR.tierraPampa);
  const perilla = scene.add.circle(valor ? 92 : 28, 0, 20, 0xFFF8EF).setStrokeStyle(3, COLOR.tierraPampa);
  const t = texto(scene, valor ? 42 : 78, 0, valor ? 'Sí' : 'No', 22, { color: '#FFF8EF', borde: '#3a2414', grosor: 4 });
  c.add([lab, caja, perilla, t]);
  c.valor = valor;
  caja.setInteractive({ useHandCursor: true }).on('pointerup', () => {
    c.valor = !c.valor; Sonido.efecto('sfx_boton');
    caja.setFillStyle(c.valor ? COLOR.patrimonio : 0xB9A58A);
    perilla.x = c.valor ? 92 : 28; t.x = c.valor ? 42 : 78; t.setText(c.valor ? 'Sí' : 'No');
    alCambiar(c.valor);
  });
  return c;
}

// Fondo decorativo común para menús (cielo + cerros + suelo)
export function fondoMenu(scene, oscurecer = 0) {
  const { width: W, height: H } = scene.scale;
  scene.add.image(W / 2, H / 2, 'cielo').setDisplaySize(W, H);
  scene.add.tileSprite(W / 2, 250, W, 300, 'montanas_lejanas').setTileScale(0.5).setOrigin(0.5, 0);
  scene.add.tileSprite(W / 2, 300, W, 280, 'cerros_medios').setTileScale(0.5).setOrigin(0.5, 0);
  scene.add.tileSprite(W / 2, 340, W, 200, 'lomas_cercanas').setTileScale(0.5).setOrigin(0.5, 0);
  scene.add.tileSprite(W / 2, 470, W, 250, 'terreno').setTileScale(0.5).setOrigin(0.5, 0);
  scene.add.tileSprite(W / 2, 584, W, 44, 'via').setTileScale(1 / 3).setOrigin(0.5, 0);
  const nubes = [];
  [[160, 110, 0.9], [760, 70, 0.7], [1100, 150, 0.55]].forEach(([x, y, s], i) => {
    const n = sinAmpliar(scene.add.image(x, y, i % 2 ? 'nube_chica' : 'nube_grande').setScale(s).setAlpha(0.95));
    nubes.push(n);
  });
  scene.events.on('update', (t, dt) => {
    for (const n of nubes) { n.x += dt * 0.008; if (n.x > W + 200) n.x = -200; }
  });
  if (oscurecer) scene.add.rectangle(W / 2, H / 2, W, H, 0x2b1a0e, oscurecer);
}

export function transicion(scene, destino, datos) {
  if (scene._saliendo) return;
  scene._saliendo = true;
  scene.cameras.main.fadeOut(280, 43, 26, 14);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(destino, datos));
}
