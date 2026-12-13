// Ventanas educativas: descubrimientos, preguntas, mensajes y minijuegos.
// Nunca se cierran solas: el niño o la niña decide cuándo continuar.
import { ANCHO, ALTO, COLOR, FUENTE } from '../config.js';
import { texto, boton, botonIcono, panel, escalaTexto } from './ui.js';
import { Narrador, Sonido } from './audio.js';
import { FICHAS, CREDITO_FOTO } from '../data/fichas.js';
import { Save } from './save.js';
import { tamLogico, sinAmpliar } from './nitidez.js';

const PROF = 1000;

function capa(scene) {
  const c = scene.add.container(0, 0).setDepth(PROF);
  const velo = scene.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x2b1a0e, 0.62).setInteractive();
  c.add(velo);
  c.setAlpha(0);
  scene.tweens.add({ targets: c, alpha: 1, duration: 220 });
  return c;
}
function cerrar(scene, c, fin) {
  Narrador.detener();
  scene.tweens.add({ targets: c, alpha: 0, duration: 180, onComplete: () => { c.destroy(); fin && fin(); } });
}

// Barra de control de narración: escuchar de nuevo + pausar/reanudar
function controlesVoz(scene, c, x, y, idNarracion) {
  const repetir = botonIcono(scene, x, y, 'i_sonido', () => Narrador.decir(idNarracion), { tam: 70, sinFondo: true, etiqueta: 'Escuchar' });
  const pausa = botonIcono(scene, x + 100, y, 'i_pausa', () => Narrador.alternarPausa(), { tam: 70, sinFondo: true, etiqueta: 'Pausar' });
  const etiqueta = pausa.list[1];
  const actualizar = () => {
    const pausado = Narrador.estado === 'pausado';
    pausa.contenido.setTexture(pausado ? 'i_play' : 'i_pausa');
    etiqueta.setText(pausado ? 'Seguir' : 'Pausar');
    pausa.setAlpha(Narrador.estado === 'libre' ? 0.55 : 1);
  };
  const ev = Narrador.eventos;
  ev.on('inicio', actualizar); ev.on('pausa', actualizar); ev.on('fin', actualizar);
  c.once('destroy', () => { ev.off('inicio', actualizar); ev.off('pausa', actualizar); ev.off('fin', actualizar); });
  c.add([repetir, pausa]);
  if (!Save.data.ajustes.vozActiva) { repetir.setAlpha(0.4); pausa.setAlpha(0.4); }
  actualizar();
}

function imagenEnCaja(scene, key, x, y, maxW, maxH) {
  const img = scene.add.image(x, y, key);
  const t = tamLogico(img);
  const s = Math.min(maxW / t.w, maxH / t.h);
  img.setScale(s);
  return sinAmpliar(img);   // nunca más grande que su resolución real
}

function cinta(scene, c, x, y, str, color = COLOR.ferrocarril) {
  const w = Math.max(260, str.length * 17 + 60);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.2); g.fillRoundedRect(x - w / 2 + 3, y - 22, w, 50, 14);
  g.fillStyle(color, 1); g.fillRoundedRect(x - w / 2, y - 26, w, 50, 14);
  c.add(g);
  c.add(texto(scene, x, y - 2, str, 28, { color: '#FFF8EF', borde: '#3a2414', grosor: 5 }));
}

// ----- Ficha de descubrimiento -----
export function mostrarFicha(scene, id, opts = {}) {
  return new Promise((resolver) => {
    const f = FICHAS[id];
    const c = capa(scene);
    const pw = 1100, ph = 620, px = ANCHO / 2, py = ALTO / 2 + 10;
    c.add(panel(scene, px, py, pw, ph));
    cinta(scene, c, px, py - ph / 2 + 6, opts.etiqueta || f.etiqueta, opts.colorCinta);
    c.add(texto(scene, px, py - ph / 2 + 68, f.titulo, 44, { fuente: FUENTE.titulo, color: '#6b3410' }));

    // Imagen: foto real si está desbloqueada, si no ilustración. Botón para alternar.
    const fotoOk = f.foto && (opts.fotoDesbloqueada || Save.tiene('foto:' + f.foto));
    let mostrandoFoto = !!fotoOk && !opts.preferirIlustracion;
    const caja = scene.add.rectangle(px - 270, py + 20, 470, 340, 0xF6E2C0).setStrokeStyle(4, 0xC9A274);
    c.add(caja);
    let img = imagenEnCaja(scene, mostrandoFoto ? f.foto : f.ilustracion, px - 270, py + 20, 450, 320);
    c.add(img);
    const credito = texto(scene, px - 270, py + 205, mostrandoFoto ? 'Fotografía real · ' + 'crédito por confirmar' : 'Ilustración del proyecto', 16, { color: '#6b4a2a' });
    c.add(credito);
    if (fotoOk) {
      const alt = boton(scene, px - 270, py - 186, 240, 52, mostrandoFoto ? 'Ver ilustración' : 'Ver foto real', () => {
        mostrandoFoto = !mostrandoFoto;
        img.destroy(); img = imagenEnCaja(scene, mostrandoFoto ? f.foto : f.ilustracion, px - 270, py + 20, 450, 320); c.addAt(img, c.list.indexOf(caja) + 1);
        alt.texto.setText(mostrandoFoto ? 'Ver ilustración' : 'Ver foto real');
        credito.setText(mostrandoFoto ? 'Fotografía real · crédito por confirmar' : 'Ilustración del proyecto');
      }, { textura: 'btn_turquesa', tam: 22 });
      c.add(alt);
    } else if (f.foto) {
      c.add(texto(scene, px - 270, py - 186, '📷 Busca su fotografía real en el nivel', 18, { color: '#6b4a2a' }));
    }

    const tx = px + 30, ancho = 500;
    const cuerpo = texto(scene, tx, py - 150, f.texto, 25, { fuente: FUENTE.texto, ancho, align: 'left', ox: 0, oy: 0, interlineado: 8 });
    c.add(cuerpo);
    if (f.sabias) {
      const yS = cuerpo.y + cuerpo.height + 22;
      const caj = scene.add.rectangle(tx - 10, yS - 8, ancho + 20, 10, 0xFFF2D2).setOrigin(0, 0).setStrokeStyle(3, COLOR.arenaDesierto);
      const s = texto(scene, tx + 6, yS + 4, '¿Sabías que...? ' + f.sabias, 22, { fuente: FUENTE.texto, ancho: ancho - 12, align: 'left', ox: 0, oy: 0, color: '#5b3a1a' });
      caj.height = s.height + 24;
      c.add([caj, s]);
    }
    controlesVoz(scene, c, px + 70, py + ph / 2 - 72, 'ficha_' + id);
    const cont = boton(scene, px + 390, py + ph / 2 - 70, 250, 74, 'Continuar', () => cerrar(scene, c, resolver), { textura: 'btn_verde', tam: 32 });
    c.add(cont);
    Sonido.efecto(opts.sonido || 'sfx_descubrimiento');
    scene.time.delayedCall(350, () => Narrador.decir('ficha_' + id));
  });
}

// ----- Mensaje simple (misión, felicitación, aviso) -----
export function mostrarMensaje(scene, { titulo, cuerpo, narracion, imagen, etiqueta, botonTexto = 'Continuar', colorCinta, segundoBoton }) {
  return new Promise((resolver) => {
    const c = capa(scene);
    const pw = 860, ph = imagen ? 560 : 420, px = ANCHO / 2, py = ALTO / 2;
    c.add(panel(scene, px, py, pw, ph));
    if (etiqueta) cinta(scene, c, px, py - ph / 2 + 6, etiqueta, colorCinta);
    let y = py - ph / 2 + 70;
    if (titulo) { c.add(texto(scene, px, y, titulo, 40, { fuente: FUENTE.titulo, color: '#6b3410' })); y += 50; }
    if (imagen) { const im = imagenEnCaja(scene, imagen, px, y + 80, 320, 170); c.add(im); y += 180; }
    const t = texto(scene, px, y + 10, cuerpo || Narrador.texto(narracion), 26, { fuente: FUENTE.texto, ancho: pw - 120, oy: 0 });
    c.add(t);
    if (narracion) controlesVoz(scene, c, px - pw / 2 + 80, py + ph / 2 - 70, narracion);
    const b = boton(scene, px + pw / 2 - 160, py + ph / 2 - 66, 250, 72, botonTexto, () => cerrar(scene, c, () => resolver(true)), { textura: 'btn_verde' });
    c.add(b);
    if (segundoBoton) {
      c.add(boton(scene, px + pw / 2 - 430, py + ph / 2 - 66, 250, 72, segundoBoton, () => cerrar(scene, c, () => resolver(false)), { textura: 'btn_cafe' }));
    }
    if (narracion) scene.time.delayedCall(300, () => Narrador.decir(narracion));
  });
}

const BIEN = ['bien_1', 'bien_2', 'bien_3'];

// ----- Pregunta con imágenes. Sin castigos: pistas y ánimo hasta lograrlo -----
export function mostrarPregunta(scene, { narracion, enunciado, opciones, ayudaTemprana }) {
  return new Promise((resolver) => {
    const c = capa(scene);
    const pw = 1100, ph = 560, px = ANCHO / 2, py = ALTO / 2;
    c.add(panel(scene, px, py, pw, ph));
    cinta(scene, c, px, py - ph / 2 + 6, '¡Desafío!', COLOR.interaccion);
    c.add(texto(scene, px, py - 190, enunciado || Narrador.texto(narracion), 34, { fuente: FUENTE.sub, ancho: pw - 120, color: '#5b3410' }));
    const msg = texto(scene, px, py + 150, '', 26, { fuente: FUENTE.sub, color: '#2a6f68' });
    c.add(msg);
    let errores = 0, resuelto = false;
    const n = opciones.length, cw = 270, gap = 40, x0 = px - ((n - 1) * (cw + gap)) / 2;
    const tarjetas = opciones.map((op, i) => {
      const tc = scene.add.container(x0 + i * (cw + gap), py - 10);
      const fondo = scene.add.nineslice(0, 0, 'tarjeta', null, cw, 230, 24, 24, 24, 24);
      tc.add(fondo);
      if (op.imagen) { const im = imagenEnCaja(scene, op.imagen, 0, -28, cw - 50, 140); tc.add(im); }
      tc.add(texto(scene, 0, op.imagen ? 78 : 0, op.texto, op.imagen ? 26 : 30, { ancho: cw - 30 }));
      const marca = texto(scene, cw / 2 - 26, -96, '', 40, { color: '#2a7a3a', borde: '#fff', grosor: 6 });
      tc.add(marca); tc.marca = marca; tc.fondo = fondo;
      tc.setSize(cw, 230).setInteractive({ useHandCursor: true });
      tc.on('pointerup', () => elegir(op, tc));
      c.add(tc);
      return tc;
    });
    const correcta = () => tarjetas[opciones.findIndex(o => o.correcta)];
    function pista() {
      const t = correcta();
      scene.tweens.add({ targets: t, scale: 1.08, yoyo: true, repeat: 3, duration: 260 });
      const b = scene.add.image(t.x, t.y, 'brillo').setScale(3).setAlpha(0.9);
      c.addAt(b, c.list.indexOf(t)); scene.tweens.add({ targets: b, alpha: 0.3, yoyo: true, repeat: -1, duration: 600 });
    }
    function elegir(op, tc) {
      if (resuelto) return;
      if (op.correcta) {
        resuelto = true;
        tc.marca.setText('✔'); tc.fondo.setTint(0xD9F2C4);
        Sonido.efecto('sfx_correcto');
        estallido(scene, c, tc.x, tc.y);
        msg.setText('¡Muy bien!');
        Narrador.decir(Phaser.Utils.Array.GetRandom(BIEN));
        c.add(boton(scene, px + pw / 2 - 160, py + ph / 2 - 62, 250, 72, 'Continuar', () => cerrar(scene, c, resolver), { textura: 'btn_verde' }));
      } else {
        errores++;
        Sonido.efecto('sfx_pista');
        tc.setAlpha(0.55); tc.disableInteractive();
        scene.tweens.add({ targets: tc, x: tc.x + 10, yoyo: true, repeat: 2, duration: 60 });
        if (errores === 1 && !ayudaTemprana) { msg.setText('¡Muy buen intento! Observemos nuevamente.'); Narrador.decir('intento'); }
        else { msg.setText('Te daré una pequeña pista. ¡Tú puedes hacerlo!'); Narrador.decir('pista'); pista(); }
      }
    }
    controlesVoz(scene, c, px - pw / 2 + 80, py + ph / 2 - 70, narracion);
    scene.time.delayedCall(300, () => Narrador.decir(narracion));
  });
}

// ----- Ordenar pasos (tocar en orden) -----
export function mostrarOrden(scene, { narracion, pasos }) {
  return new Promise((resolver) => {
    const c = capa(scene);
    const pw = 1180, ph = 640, px = ANCHO / 2, py = ALTO / 2;
    c.add(panel(scene, px, py, pw, ph));
    cinta(scene, c, px, py - ph / 2 + 6, '¿Cómo se mueve una locomotora a vapor?', COLOR.especial);
    c.add(texto(scene, px, py - ph / 2 + 70, 'Toca las tarjetas en el orden correcto', 28, { color: '#5b3410' }));
    const n = pasos.length, cw = 250, gap = 24, x0 = px - ((n - 1) * (cw + gap)) / 2;
    // Casillas de destino
    const casillas = pasos.map((_, i) => {
      const r = scene.add.rectangle(x0 + i * (cw + gap), py + 150, cw, 150, 0xF6E2C0).setStrokeStyle(4, 0xC9A274);
      const nro = texto(scene, r.x, r.y, String(i + 1), 60, { fuente: FUENTE.titulo, color: '#d8b98e' });
      c.add([r, nro]); return r;
    });
    const orden = Phaser.Utils.Array.Shuffle(pasos.map((p, i) => ({ ...p, i })));
    let siguiente = 0, errores = 0;
    const msg = texto(scene, px, py + 262, '', 24, { color: '#2a6f68' }); c.add(msg);
    orden.forEach((p, k) => {
      const tc = scene.add.container(x0 + k * (cw + gap), py - 60);
      const fondo = scene.add.nineslice(0, 0, 'tarjeta', null, cw, 180, 24, 24, 24, 24);
      tc.add(fondo);
      if (p.icono) { const im = imagenEnCaja(scene, p.icono, 0, -42, 110, 70); tc.add(im); }
      tc.add(texto(scene, 0, p.icono ? 30 : 0, p.texto, 21, { fuente: FUENTE.texto, ancho: cw - 26 }));
      tc.setSize(cw, 180).setInteractive({ useHandCursor: true });
      tc.on('pointerup', () => {
        if (tc.ubicada) return;
        if (p.i === siguiente) {
          tc.ubicada = true; tc.disableInteractive();
          const dest = casillas[siguiente];
          scene.tweens.add({ targets: tc, x: dest.x, y: dest.y, scale: 0.82, duration: 380, ease: 'Back.Out' });
          Sonido.efecto('sfx_correcto', { volumen: 0.6 });
          siguiente++;
          msg.setText(siguiente < n ? '¡Muy bien! ¿Cuál es el paso ' + (siguiente + 1) + '?' : '');
          if (siguiente === n) {
            Narrador.decir('orden_completo');
            estallido(scene, c, px, py + 150);
            msg.setText('¡Ordenaste todos los pasos!');
            c.add(boton(scene, px + pw / 2 - 160, py - ph / 2 + 70, 240, 66, 'Continuar', () => cerrar(scene, c, resolver), { textura: 'btn_verde' }));
          } else Narrador.decir('orden_bien');
        } else {
          errores++;
          Sonido.efecto('sfx_pista');
          scene.tweens.add({ targets: tc, x: tc.x + 10, yoyo: true, repeat: 2, duration: 60 });
          msg.setText(errores > 1 ? 'Pista: piensa qué pasa primero. ' + pasos[siguiente].pista : '¡Muy buen intento! Observemos nuevamente.');
          Narrador.decir(errores > 1 ? 'pista' : 'intento');
        }
      });
      c.add(tc);
    });
    controlesVoz(scene, c, px - pw / 2 + 80, py + ph / 2 - 62, narracion);
    scene.time.delayedCall(300, () => Narrador.decir(narracion));
  });
}

// ----- Minijuego de la tornamesa (vista desde arriba) -----
export function mostrarTornamesa(scene, { rondas, conNumeros }) {
  return new Promise((resolver) => {
    const c = capa(scene);
    const pw = 1180, ph = 660, px = ANCHO / 2, py = ALTO / 2;
    c.add(panel(scene, px, py, pw, ph));
    cinta(scene, c, px, py - ph / 2 + 6, 'Desafío de la tornamesa', COLOR.ferrocarril);
    const cx = px - 190, cy = py + 215, R = 112, Rcasa = 320;
    const nVias = 9, ang0 = Math.PI * 1.12, ang1 = Math.PI * 1.88;
    const angulos = Array.from({ length: nVias }, (_, i) => ang0 + (ang1 - ang0) * (i / (nVias - 1)));
    const g = scene.add.graphics(); c.add(g);
    // Casa de máquinas (media luna) y vías radiales
    g.fillStyle(0xC9A274, 1); g.slice(cx, cy, Rcasa + 40, ang0 - 0.09, ang1 + 0.09, false); g.fillPath();
    g.fillStyle(0xE9D3AE, 1); g.slice(cx, cy, Rcasa - 30, ang0 - 0.12, ang1 + 0.12, false); g.fillPath();
    g.fillStyle(0xD9B48A, 1); g.fillCircle(cx, cy, R + 14);
    const etiquetas = [];
    angulos.forEach((a, i) => {
      const x1 = cx + Math.cos(a) * (R + 10), y1 = cy + Math.sin(a) * (R + 10);
      const x2 = cx + Math.cos(a) * (Rcasa + 30), y2 = cy + Math.sin(a) * (Rcasa + 30);
      g.lineStyle(14, 0x8a6a4a, 1); g.lineBetween(x1, y1, x2, y2);
      g.lineStyle(4, 0x9aa2aa, 1); g.lineBetween(x1, y1, x2, y2);
      const ex = cx + Math.cos(a) * (Rcasa + 6), ey = cy + Math.sin(a) * (Rcasa + 6);
      const pu = scene.add.rectangle(ex, ey, 36, 26, 0x5e3417).setRotation(a + Math.PI / 2); c.add(pu);
      const et = texto(scene, cx + Math.cos(a) * (Rcasa - 60), cy + Math.sin(a) * (Rcasa - 50), conNumeros ? String(i + 1) : '', 26, { color: '#6b3410' });
      c.add(et); etiquetas.push(et);
    });
    const pozo = scene.add.circle(cx, cy, R, 0xBFA07A).setStrokeStyle(6, 0x8a6a4a); c.add(pozo);
    // Puente giratorio con la locomotora
    const puente = scene.add.container(cx, cy); c.add(puente);
    const viga = scene.add.rectangle(0, 0, R * 2 - 8, 34, 0x6b4a2a).setStrokeStyle(3, 0x3a2414);
    const rieles = scene.add.rectangle(0, 0, R * 2 - 8, 14, 0x9aa2aa);
    const loco = scene.add.container(R * 0.45, 0);
    loco.add([scene.add.rectangle(0, 0, 76, 28, 0x2f2f33).setStrokeStyle(2, 0x111), scene.add.rectangle(30, 0, 16, 32, COLOR.ferrocarril), scene.add.circle(-12, 0, 8, 0x555), scene.add.rectangle(-32, 0, 14, 24, 0x1e1e22)]);
    puente.add([viga, rieles, loco]);
    let idx = 4; puente.rotation = angulos[idx];
    const brillo = scene.add.graphics(); c.addAt(brillo, c.list.indexOf(pozo));
    const msg = texto(scene, px + 395, py - 150, '', 28, { ancho: 330, color: '#5b3410' }); c.add(msg);
    const contador = texto(scene, px + 395, py - 230, '', 24, { color: '#6b4a2a' }); c.add(contador);
    let ronda = 0, objetivo = 0, ocupado = false;
    const usados = new Set([4]);
    function nuevaRonda() {
      do { objetivo = Phaser.Math.Between(0, nVias - 1); } while (usados.has(objetivo));
      usados.add(objetivo);
      brillo.clear();
      const a = angulos[objetivo];
      brillo.lineStyle(26, 0xFFE27A, 0.75);
      brillo.lineBetween(cx + Math.cos(a) * (R + 10), cy + Math.sin(a) * (R + 10), cx + Math.cos(a) * (Rcasa + 30), cy + Math.sin(a) * (Rcasa + 30));
      contador.setText(`Locomotora ${ronda + 1} de ${rondas}`);
      msg.setText(conNumeros ? `Lleva la locomotora a la vía número ${objetivo + 1}` : 'Lleva la locomotora a la vía que brilla');
    }
    function girar(d) {
      if (ocupado) return;
      const n2 = Phaser.Math.Clamp(idx + d, 0, nVias - 1);
      if (n2 === idx) return;
      idx = n2; ocupado = true;
      Sonido.efecto('sfx_tornamesa', { volumen: 0.6 });
      scene.tweens.add({ targets: puente, rotation: angulos[idx], duration: 380, ease: 'Sine.InOut', onComplete: () => (ocupado = false) });
    }
    function entrar() {
      if (ocupado) return;
      if (idx === objetivo) {
        ocupado = true;
        Sonido.efecto('sfx_silbato', { volumen: 0.6 });
        scene.tweens.add({ targets: loco, x: R + 120, duration: 900, ease: 'Sine.In', onComplete: () => {
          Sonido.efecto('sfx_correcto');
          // dejar una locomotora "guardada" en su puesto
          const a = angulos[idx];
          const guardada = scene.add.rectangle(cx + Math.cos(a) * (Rcasa - 14), cy + Math.sin(a) * (Rcasa - 14), 50, 22, 0x2f2f33).setRotation(a);
          c.add(guardada);
          loco.x = R * 0.45;
          ronda++;
          ocupado = false;
          if (ronda >= rondas) {
            brillo.clear(); msg.setText('¡Lo lograste! Todas las locomotoras están en su lugar.');
            Narrador.decir('tornamesa_completa'); estallido(scene, c, px + 395, py - 60);
            flechaI.setVisible(false); flechaD.setVisible(false); bEntrar.setVisible(false);
            c.add(boton(scene, px + 395, py + 240, 260, 74, 'Continuar', () => cerrar(scene, c, resolver), { textura: 'btn_verde' }));
          } else { Narrador.decir('tornamesa_bien'); nuevaRonda(); }
        } });
      } else {
        Sonido.efecto('sfx_pista');
        Narrador.decir('tornamesa_otra');
        msg.setText('Esa no es la vía. Observemos nuevamente: busca la vía que brilla.');
        scene.tweens.add({ targets: brillo, alpha: 0.2, yoyo: true, repeat: 3, duration: 200 });
      }
    }
    const flechaI = botonIcono(scene, px + 300, py + 30, 'flecha_izq', () => girar(-1), { tam: 110, etiqueta: 'Girar' });
    const flechaD = botonIcono(scene, px + 490, py + 30, 'flecha_der', () => girar(1), { tam: 110, etiqueta: 'Girar' });
    const bEntrar = boton(scene, px + 395, py + 170, 300, 80, 'Entrar ▶', entrar, { textura: 'btn_rojo', tam: 34 });
    c.add([flechaI, flechaD, bEntrar]);
    const teclas = scene.input.keyboard?.addKeys('LEFT,RIGHT,A,D,ENTER,SPACE');
    const onKey = (ev) => {
      if (!c.active) return;
      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') girar(-1);
      else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') girar(1);
      else if (ev.code === 'Enter' || ev.code === 'Space') entrar();
    };
    scene.input.keyboard?.on('keydown', onKey);
    c.once('destroy', () => scene.input.keyboard?.off('keydown', onKey));
    controlesVoz(scene, c, px - pw / 2 + 80, py - ph / 2 + 90, conNumeros ? 'tornamesa_intro_numero' : 'tornamesa_intro');
    nuevaRonda();
    scene.time.delayedCall(300, () => Narrador.decir(conNumeros ? 'tornamesa_intro_numero' : 'tornamesa_intro'));
  });
}

// Estallido de chispas/confeti (se reduce si "reducir efectos" está activo)
export function estallido(scene, cont, x, y) {
  if (Save.data.ajustes.reducirEfectos) return;
  const colores = [0xF4A742, 0xC73B2E, 0x6E8F4E, 0x4DA3D9, 0x8A6BD1, 0xFCE9C9];
  for (let i = 0; i < 26; i++) {
    const p = scene.add.image(x, y, i % 3 ? 'confeti' : 'chispa').setTint(colores[i % colores.length]).setScale(Phaser.Math.FloatBetween(0.6, 1.2));
    cont ? cont.add(p) : p.setDepth(PROF + 1);
    const a = Phaser.Math.FloatBetween(0, Math.PI * 2), d = Phaser.Math.Between(80, 220);
    scene.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 60, angle: Phaser.Math.Between(-200, 200), alpha: 0, duration: 1100, ease: 'Cubic.Out', onComplete: () => p.destroy() });
  }
}
