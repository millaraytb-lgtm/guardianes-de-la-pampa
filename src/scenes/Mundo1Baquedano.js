// MUNDO 1 — ESTACIÓN BAQUEDANO (patrimonio ferroviario)
import { ANCHO, ALTO, PERSONAJES, FIJO_X, FIJO_Y, HD } from '../config.js';
import { Save } from '../systems/save.js';
import { Narrador, Sonido } from '../systems/audio.js';
import { mostrarFicha, mostrarMensaje, mostrarPregunta, mostrarOrden, mostrarTornamesa, estallido } from '../systems/ventanas.js';
import { FICHAS, FOTOS } from '../data/fichas.js';
import { texto } from '../systems/ui.js';
import { crearFondoLejano, crearPlano, sombraContacto, colocarCompuesto } from '../systems/escenario.js';
import { TEXTURAS_HD, factorHD, marcarHD, sinAmpliar } from '../systems/nitidez.js';
import { cargarAtlas, crearAnimaciones, claveAtlas, cuadroInicial, reposoAnimado, ORIGEN_PIES, ESCALA } from '../systems/personajes.js';

const SUELO = 600;          // altura de la superficie del suelo
const LARGO = 7600;         // largo del nivel
const FOSO = [3150, 3800];  // foso de inspección (se cruza en la plataforma ferroviaria)
const CHECKPOINTS = [150, 2550, 4060, 6650];

// Estrellas (recompensa por explorar)
const ESTRELLAS = [
  [560, 520], [640, 490], [720, 520], [880, 440], [1094, 360], [1300, 520], [1700, 420], [1884, 360],
  [2010, 420], [2110, 380], [2752, 330], [2860, 440], [3300, 420], [3480, 400], [3660, 420],
  [4292, 350], [4600, 520], [4900, 500], [5960, 420], [6080, 520], [6576, 350], [7000, 520],
];

export class Mundo1Baquedano extends Phaser.Scene {
  constructor() { super('Mundo1Baquedano'); }

  preload() {
    cargarAtlas(this, Save.data.perfil.personaje || 'mila');   // sólo el personaje elegido, en la resolución que pide la pantalla
  }

  create() {
    this.prog = Save.mundo1;
    this.prog.visitado = true; Save.guardar();
    this.dif = Save.data.perfil.dificultad || 'pequeno';
    this.facil = this.dif === 'pequeno';
    this.perfil = PERSONAJES[Save.data.perfil.personaje || 'mila'];
    this.idP = Save.data.perfil.personaje || 'mila';
    this.pausado = false;
    this.interactivos = [];
    this.cameras.main.fadeIn(500, 43, 26, 14);
    this.physics.world.setBounds(0, -400, LARGO, ALTO + 800);
    this.physics.world.setBoundsCollision(true, true, false, false);
    this.cameras.main.setBounds(0, 0, LARGO, ALTO);

    this.crearFondo();
    this.solidos = this.physics.add.staticGroup();
    this.crearSuelo();
    this.crearEscenario();
    this.crearJugador();
    this.crearColeccionables();
    this.crearPlataformaMovil();
    this.crearAmbiente();
    this.crearControles();

    this.scene.launch('HudScene', { mundo: 'Mundo1Baquedano' });
    this.hud = this.scene.get('HudScene');
    this.time.delayedCall(50, () => { this.hud.actualizarEstrellas(this.prog.estrellas.length, ESTRELLAS.length); });

    Sonido.musica('musica_baquedano');
    this.viento = this.sound.add('sfx_viento', { loop: true, volume: 0.18 * Save.data.ajustes.efectos });
    this.viento.play();
    this.events.once('shutdown', () => { this.viento?.stop(); Narrador.detener(); this.scene.stop('HudScene'); });

    if (!this.prog.introVista) this.time.delayedCall(700, () => this.introduccion());
    else this.time.delayedCall(600, () => { this.hud.decirBurbuja('m1_intro', 6000); this.gesto('saludar'); });
  }

  // ---------------- Escenario ----------------
  crearFondo() {
    this.fondo = crearFondoLejano(this);
  }

  crearSuelo() {
    // Colisiones del suelo (la parte visual la dibuja el plano común, sin cortes)
    for (const [a, b] of [[0, FOSO[0]], [FOSO[1], LARGO]]) this.solidos.add(this.add.rectangle((a + b) / 2, SUELO + 100, b - a, 200, 0, 0));
    crearPlano(this, LARGO, { tramosVia: [[0, FOSO[0] - 25], [FOSO[1] + 25, LARGO]] });
    // Foso de inspección empotrado en el terreno; los rieles lo cruzan sobre vigas de acero
    colocarCompuesto(this, 'foso', -23);
  }

  colocar(key, x, escala, opts = {}) {
    // opts.sobre: otro obstáculo sólido; el nuevo se apoya exactamente sobre su cara superior
    const yBase = opts.sobre ? opts.sobre.cuerpo.getTopCenter().y + (opts.hundir || 0) : (opts.y ?? SUELO + (opts.hundir || 0));
    const img = this.add.image(x, yBase, key).setOrigin(0.5, 1).setScale(escala).setDepth(opts.prof ?? -10);
    if (opts.sobre) img.setDepth(opts.sobre.depth + 0.1);
    if (opts.sombra !== false && opts.y === undefined && !opts.sobre) sombraContacto(this, x, SUELO, img.displayWidth * 0.92, img.depth);
    if (opts.solido) {
      const w = img.displayWidth * (opts.anchoCuerpo || 0.9), h = img.displayHeight * (opts.altoCuerpo || 0.92);
      const r = this.add.rectangle(x, img.y - h / 2, w, h, 0, 0);
      this.solidos.add(r);
      img.cuerpo = r;
    }
    return img;
  }

  /** Obstáculo con otro encima (el de abajo apoyado en el suelo). */
  escalera(x, kBajo, eBajo, kAlto, eAlto, opts = {}) {
    const bajo = this.colocar(kBajo, x, eBajo, { solido: true, ...opts });
    return this.colocar(kAlto, x, eAlto, { solido: true, sobre: bajo, altoCuerpo: opts.altoCuerpo });
  }

  crearEscenario() {
    // Cartel de bienvenida
    const cartel = this.add.image(420, SUELO + 4, 'cartel').setOrigin(0.5, 1).setScale(0.9).setDepth(-12);
    sombraContacto(this, 420, SUELO, 230, -12);
    texto(this, 420, cartel.y - cartel.displayHeight + 58, 'BAQUEDANO', 40, { fuente: '"Baloo 2"', color: '#FCE9C9', borde: '#3a2414', grosor: 6, sinEscala: true }).setDepth(-11);
    this.colocar('cruce_ferroviario', 700, 0.55, { prof: -14 });
    this.colocar('rocas_chicas', 260, 0.6, { prof: -13, hundir: 8 });

    // Cajas para saltar
    // Distribución en escalones: cada escalón mide como máximo ~100 px y el salto alcanza ~190-210 px,
    // así siempre se puede subir primero al obstáculo bajo y luego al alto.
    this.colocar('caja', 880, 0.5, { solido: true });
    this.colocar('caja', 1000, 0.5, { solido: true });
    this.escalera(1094, 'caja', 0.5, 'caja', 0.5);

    // Estanque elevado de agua (en el exterior, junto a la vía)
    // Estanque elevado de agua (acero remachado sobre estructura metálica y bases de concreto), al fondo del patio
    colocarCompuesto(this, 'estanque_baquedano', -31);
    this.colocar('barril', 1690, 0.5, { solido: true });
    this.colocar('caja', 1790, 0.5, { solido: true });
    this.escalera(1884, 'caja', 0.5, 'caja', 0.5);
    this.colocar('rocas_grandes', 1880, 0.5, { prof: -13, hundir: 10 });

    // Bloques de terreno
    this.colocar('bloque_tierra', 2010, 0.55, { solido: true, hundir: 8, altoCuerpo: 0.85 });
    this.colocar('bloque_chico', 2650, 0.62, { solido: true, hundir: 4, altoCuerpo: 0.9 });
    this.escalera(2752, 'bloque_chico', 0.62, 'bloque_chico', 0.62, { hundir: 4, altoCuerpo: 0.9 });

    // Locomotora 3511 sobre sus rieles
    // Locomotora 3511 (ilustración aprobada, en su resolución original) con las ruedas apoyadas en el riel del desvío
    colocarCompuesto(this, 'desvio_3511', -26);
    this.add.image(2450, 564, 'sombra').setDisplaySize(900, 26).setDepth(-25).setAlpha(0.9);
    this.loco = colocarCompuesto(this, 'locomotora_3511_ilustrada', -14);

    // Casa de Máquinas semicircular y tornamesa empotrada, con sus vías radiales (misma perspectiva que el suelo)
    colocarCompuesto(this, 'casa_maquinas_frente', -32);
    colocarCompuesto(this, 'tornamesa_patio', -30);
    this.colocar('bloque_chico', 4200, 0.55, { solido: true, hundir: 4 });
    this.escalera(4292, 'bloque_chico', 0.55, 'bloque_chico', 0.55, { hundir: 4 });
    this.escalera(5960, 'durmientes', 0.55, 'durmientes', 0.55, { hundir: 2 });
    this.colocar('durmientes', 5880, 0.55, { solido: true, hundir: 2 });

    // Taller con engranajes giratorios (oficios ferroviarios)
    this.colocar('cofre', 6180, 0.55, { prof: -12 });
    this.engG = this.add.image(6290, SUELO - 120, 'engranajeG').setDepth(-12);
    this.engC = this.add.image(6366, SUELO - 66, 'engranajeC').setDepth(-12);
    this.add.rectangle(6320, SUELO - 40, 18, 80, 0x5e3417).setDepth(-13);
    this.colocar('rueda', 6440, 0.5, { prof: -12 });
    this.colocar('caja', 6480, 0.5, { solido: true });
    this.escalera(6576, 'barril', 0.5, 'caja', 0.5);

    // Pizarra del desafío final y meta
    this.colocar('pizarra', 6900, 0.9, { prof: -12 });
    this.colocar('cruce_ferroviario', 7380, 0.55, { prof: -12 });
    this.meta = this.add.image(7300, SUELO, 'cartel').setOrigin(0.5, 1).setScale(0.85).setDepth(-12);
    sombraContacto(this, 7300, SUELO, 220, -12);
    texto(this, 7300, SUELO - this.meta.displayHeight + 56, '¡GRAN FINAL!', 34, { fuente: '"Baloo 2"', color: '#FCE9C9', borde: '#3a2414', grosor: 6, sinEscala: true }).setDepth(-11);

    // Primer plano (se mueve más rápido para dar profundidad)
    [900, 2600, 4300, 5900, 7200].forEach((x, i) => {
      sinAmpliar(this.add.image(x, ALTO + 30, i % 2 ? 'rocas_grandes' : 'rocas_chicas').setOrigin(0.5, 1).setScale(i % 2 ? 0.9 : 1.1).setScrollFactor(1.25, 1).setDepth(40));
    });

    // Banderines de punto seguro
    this.banderines = CHECKPOINTS.map((x, i) => {
      if (i === 0) return null;
      return this.add.image(x, SUELO + 4, i <= this.prog.checkpoint ? 'banderinOk' : 'banderin').setOrigin(0.5, 1).setScale(0.8).setDepth(-11);
    });

    // Puntos de descubrimiento
    const D = (x, y, id, accion) => this.agregarInteractivo(x, y, id, accion);
    D(420, SUELO - 250, 'baquedano', () => this.abrirFicha('baquedano'));
    D(760, SUELO - 170, 'rieles', () => this.abrirFicha('rieles'));
    D(1450, SUELO - 160, 'estanque', () => this.abrirFicha('estanque'));
    D(2300, SUELO - 250, 'locomotora', () => this.desafioLocomotora());
    D(4800, SUELO - 200, 'casa_maquinas', () => this.abrirFicha('casa_maquinas'));
    D(5250, SUELO - 190, 'tornamesa', () => this.desafioTornamesa());
    D(6300, SUELO - 240, 'oficios', () => this.abrirFicha('oficios'));
    D(6900, SUELO - 230, 'orden', () => this.desafioOrden());
    D(7300, SUELO - 260, 'meta', () => this.llegarMeta());
  }

  agregarInteractivo(x, y, id, accion) {
    const hecho = id === 'orden' ? this.prog.misiones.orden : id === 'tornamesa' ? this.prog.misiones.tornamesa : id === 'locomotora' ? this.prog.misiones.locomotora : id === 'meta' ? this.prog.completado : Save.tiene(id);
    const brillo = this.add.image(x, y, 'brillo').setScale(1.2).setDepth(5).setAlpha(hecho ? 0.25 : 0.8);
    const m = this.add.image(x, y, 'marcador').setScale(hecho ? 0.6 : 0.85).setDepth(6);
    if (hecho) m.setTint(0x9fd39a);
    this.tweens.add({ targets: [m, brillo], y: y - 12, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });
    if (!hecho && !Save.data.ajustes.reducirEfectos) this.tweens.add({ targets: brillo, scale: 1.5 / HD, alpha: 0.4, yoyo: true, repeat: -1, duration: 800 });
    const tecla = texto(this, x, y - 62, 'E', 26, { color: '#FFF8EF', borde: '#3a2414', grosor: 6, sinEscala: true }).setDepth(7).setVisible(false);
    const obj = { x, y, id, accion, m, brillo, tecla, hecho };
    this.interactivos.push(obj);
    return obj;
  }

  marcarHecho(id) {
    const o = this.interactivos.find(i => i.id === id);
    if (!o || o.hecho) return;
    o.hecho = true; o.m.setTint(0x9fd39a).setScale(0.6);
    this.tweens.killTweensOf(o.brillo); o.brillo.setAlpha(0.25).setScale(1.2);
  }

  // ---------------- Jugador ----------------
  crearJugador() {
    const x = CHECKPOINTS[this.prog.checkpoint] || 150;
    crearAnimaciones(this, this.idP);
    this.esc = ESCALA;   // atlas HD: 140 px lógicos de alto, nunca más píxeles de pantalla que los del archivo
    // Cuerpo físico fijo (invisible) + sprite visual animado: así las animaciones de escala no alteran las colisiones
    const p = this.physics.add.image(x, SUELO - 120, 'pixel').setVisible(false);
    p.body.setSize(52, 146);
    p.setCollideWorldBounds(true);
    p.body.setMaxVelocityY(1100);
    this.vis = this.add.sprite(x, SUELO, claveAtlas(this.idP), cuadroInicial(this.idP)).setOrigin(0.5, ORIGEN_PIES).setScale(this.esc).setDepth(10);
    this.accion = null;          // animación especial en curso (saludar, recoger, observar…)
    this.vis.on('animationcomplete', (a) => {
      if (this.accion && a.key === this.idP + '_' + this.accion.nombre) { const fin = this.accion.alTerminar; this.accion = null; fin?.(); }
    });
    this.proxParpadeo = 2500;
    this.sombra = this.add.image(x, SUELO + 2, 'sombra').setScale(0.9, 0.8).setDepth(9);
    this.jugador = p;
    this.physics.add.collider(p, this.solidos);
    this.cameras.main.startFollow(p, true, 0.08, 0.08, -120, 0);
    this.cameras.main.setDeadzone(120, 200);
    this.estado = { enSuelo: false, tiempoAire: 0, coyote: 0, buffer: 0, quieto: 0, mov: 0, pasoFrame: -1, vyPrev: 0 };
    this.velSalto = this.facil ? -800 : -760;   // alcanza ~213 / ~193 px: cada escalón del nivel mide ≤ 100 px
  }

  crearControles() {
    const kb = this.input.keyboard;
    this.cur = kb.createCursorKeys();
    this.teclas = kb.addKeys('A,D,W,E,SHIFT');
    const t = Save.data.ajustes.teclas;
    this.teclaSaltar = kb.addKey(t.saltar || 'SPACE');
    this.teclaInteractuar = kb.addKey(t.interactuar || 'E');
    kb.on('keydown', (ev) => {
      if (this.pausado) return;
      const k = ev.code;
      if (k === 'ArrowUp' || k === 'KeyW' || ev.keyCode === this.teclaSaltar.keyCode) this.estado.buffer = 160;
      if (ev.keyCode === this.teclaInteractuar.keyCode || ev.keyCode === this.teclas.E.keyCode) this.interactuar();
    });
  }

  // ---------------- Coleccionables ----------------
  crearColeccionables() {
    this.grupoEstrellas = this.physics.add.group({ allowGravity: false, immovable: true });
    ESTRELLAS.forEach(([x, y], i) => {
      if (this.prog.estrellas.includes(i)) return;
      const s = this.grupoEstrellas.create(x, y, 'estrella'); marcarHD(s, factorHD('estrella')); s.setScale(0.48).setDepth(8);
      { const k = factorHD('estrella'); s.idx = i; s.body.setCircle(40 * k, s.frame.realWidth / 2 - 40 * k, s.frame.realHeight / 2 - 40 * k); }
      this.tweens.add({ targets: s, y: y - 8, yoyo: true, repeat: -1, duration: 700 + (i % 5) * 60, ease: 'Sine.InOut' });
    });
    this.physics.add.overlap(this.jugador, this.grupoEstrellas, (p, s) => {
      this.prog.estrellas.push(s.idx); Save.guardar();
      Sonido.efecto('sfx_estrella', { detune: (this.prog.estrellas.length % 5) * 80 });
      this.chispas(s.x, s.y);
      s.destroy();
      this.hud.actualizarEstrellas(this.prog.estrellas.length, ESTRELLAS.length);
    });

    // Herramientas ferroviarias y fotografías reales
    this.grupoObjetos = this.physics.add.group({ allowGravity: false, immovable: true });
    const obj = (x, y, key, tipo, id, esc) => {
      if (tipo === 'herramienta' && this.prog.misiones.herramientas.includes(id)) return;
      if (tipo === 'foto' && this.prog.misiones.fotos.includes(id)) return;
      const b = this.add.image(x, y, 'brillo').setScale(1.1).setDepth(7).setAlpha(0.8);
      const o = this.grupoObjetos.create(x, y, key); if (TEXTURAS_HD.has(key)) marcarHD(o, factorHD(key)); o.setScale(esc).setDepth(8);
      o.tipo = tipo; o.idObj = id; o.brillo = b;
      this.tweens.add({ targets: [o, b], y: y - 10, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });
      this.tweens.add({ targets: o, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 1300 });
    };
    obj(1094, SUELO - 215, 'pala', 'herramienta', 'pala', 0.42);
    obj(4030, SUELO - 50, 'aceitera', 'herramienta', 'aceitera', 0.5);
    obj(6576, SUELO - 222, 'farol', 'herramienta', 'farol', 0.38);
    obj(1884, SUELO - 220, 'fotoItem', 'foto', 'f_estanque', 0.8);
    obj(4292, SUELO - 225, 'fotoItem', 'foto', 'f_locomotora', 0.8);
    obj(5960, SUELO - 175, 'fotoItem', 'foto', 'f_casa', 0.8);
    this.physics.add.overlap(this.jugador, this.grupoObjetos, (p, o) => this.recoger(o));
  }

  async recoger(o) {
    if (o.recogido || this.pausado) return;
    o.recogido = true;
    this.tweens.killTweensOf([o, o.brillo]);
    Sonido.efecto('sfx_recoger');
    this.animRecoger();
    this.tweens.add({ targets: o, y: o.y - 50, scale: o.scale * 1.4, duration: 380, ease: 'Back.Out' });
    this.tweens.add({ targets: o.brillo, alpha: 0, duration: 400 });
    await this.esperar(650);
    o.destroy(); o.brillo.destroy();
    const m = this.prog.misiones;
    this.pausarJuego(true);
    if (o.tipo === 'herramienta') {
      m.herramientas.push(o.idObj); Save.descubrir(o.idObj); Save.guardar();
      this.hud.dibujarMisiones();
      await mostrarFicha(this.hud, o.idObj);
      const n = m.herramientas.length;
      if (n >= 3) { Sonido.efecto('sfx_mision_completa'); await mostrarMensaje(this.hud, { etiqueta: '¡Misión cumplida!', titulo: 'Herramientas ferroviarias', narracion: 'herramienta_3', imagen: 'pala' }); }
      else this.hud.decirBurbuja('herramienta_' + n, 4000);
    } else {
      const f = FOTOS[o.idObj];
      m.fotos.push(o.idObj); Save.descubrir('foto:' + f.foto); Save.descubrir(f.ficha); Save.guardar();
      this.hud.dibujarMisiones();
      await mostrarMensaje(this.hud, { etiqueta: '¡Fotografía encontrada!', titulo: f.titulo, imagen: f.foto, narracion: 'foto_encontrada', colorCinta: 0x2AA39A });
      if (m.fotos.length >= 3) { Sonido.efecto('sfx_mision_completa'); await mostrarMensaje(this.hud, { etiqueta: '¡Misión cumplida!', titulo: 'Fotografías del lugar', narracion: 'fotos_completas', imagen: 'fotoItem' }); }
    }
    this.pausarJuego(false);
    this.revisarCompleto();
  }

  // ---------------- Plataforma ferroviaria móvil ----------------
  crearPlataformaMovil() {
    const xa = 2985, xb = 3965;
    const pl = this.physics.add.image(xa, SUELO + 7, 'plataforma_movil').setOrigin(0.5, 1);
    const f = factorHD('plataforma_movil'); marcarHD(pl, f); pl.setScale(0.66).setDepth(-9);
    pl.body.setAllowGravity(false); pl.body.setImmovable(true);
    // cubierta de tablones: desde 7 % a 93 % del ancho, a 4 % del borde superior (medido en la ilustración)
    pl.body.setSize(pl.frame.realWidth * 0.86, pl.frame.realHeight * 0.18).setOffset(pl.frame.realWidth * 0.07, pl.frame.realHeight * 0.04);
    pl.body.checkCollision.down = false; pl.body.checkCollision.left = false; pl.body.checkCollision.right = false;
    pl.body.friction.x = 1;
    this.plataforma = { obj: pl, xa, xb, espera: 0, rueda: 0 };
    this.physics.add.collider(this.jugador, pl);
  }

  actualizarPlataforma(dt) {
    const P = this.plataforma, pl = P.obj, p = this.jugador;
    const encima = p.body.blocked.down && p.body.touching.down && Math.abs(p.body.bottom - pl.body.top) < 6 && p.x > pl.body.left - 10 && p.x < pl.body.right + 10;
    let v = 0;
    if (encima) { P.espera = 0; if (pl.x < P.xb) v = 150; }
    else { P.espera += dt; if (P.espera > 1600 && pl.x > P.xa) v = -170; }
    if (v > 0 && pl.x >= P.xb) v = 0;
    if (v < 0 && pl.x <= P.xa) v = 0;
    pl.body.setVelocityX(v);
    if (v !== 0) {
      P.rueda += dt;
      if (P.rueda > 420) { P.rueda = 0; Sonido.efecto('sfx_engranaje', { volumen: 0.25 }); }
      if (!Save.data.ajustes.reducirEfectos && Math.random() < 0.15) this.polvo(pl.x + (v > 0 ? -120 : 120), SUELO - 4, 1);
    }
  }

  // ---------------- Ambiente ----------------
  crearAmbiente() {
    if (Save.data.ajustes.reducirEfectos) return;
    this.particulas = this.add.particles(0, 0, 'polvo', {
      x: { min: FIJO_X, max: ANCHO + FIJO_X }, y: { min: 200 + FIJO_Y, max: 640 + FIJO_Y }, lifespan: 6000, speedX: { min: 10, max: 40 }, speedY: { min: -6, max: 6 },
      scale: { start: 0.35 / HD, end: 0 }, alpha: { start: 0.35, end: 0 }, frequency: 450, quantity: 1,
    }).setScrollFactor(0).setDepth(30);
  }
  polvo(x, y, n = 6) {
    if (Save.data.ajustes.reducirEfectos) return;
    for (let i = 0; i < n; i++) {
      const d = this.add.image(x + Phaser.Math.Between(-20, 20), y, 'polvo').setScale(Phaser.Math.FloatBetween(0.5, 1)).setAlpha(0.7).setDepth(11);
      this.tweens.add({ targets: d, x: d.x + Phaser.Math.Between(-40, 40), y: y - Phaser.Math.Between(10, 30), alpha: 0, scale: 0.1 / HD, duration: 600, onComplete: () => d.destroy() });
    }
  }
  chispas(x, y) {
    if (Save.data.ajustes.reducirEfectos) return;
    for (let i = 0; i < 8; i++) {
      const c = this.add.image(x, y, 'chispa').setDepth(12).setScale(0.8).setTint(0xFFE27A);
      const a = (i / 8) * Math.PI * 2;
      this.tweens.add({ targets: c, x: x + Math.cos(a) * 50, y: y + Math.sin(a) * 50, alpha: 0, scale: 0.2 / HD, duration: 450, onComplete: () => c.destroy() });
    }
  }

  // ---------------- Bucle principal ----------------
  update(t, dt) {
    this.fondo.actualizar(this.cameras.main, dt);
    this.encuadrar();
    if (this.engG && !Save.data.ajustes.reducirEfectos) { this.engG.angle += dt * 0.03; this.engC.angle -= dt * 0.05; }
    if (this.pausado) return;
    this.actualizarPlataforma(dt);
    this.moverJugador(t, dt);
    this.revisarInteractivos();
    this.revisarCheckpoints();
    if (this.jugador.y > ALTO + 80) this.reaparecer();
  }

  // Encuadre suave: cerca de los edificios patrimoniales la cámara los centra para verlos completos
  encuadrar() {
    const px = this.jugador.x, cam = this.cameras.main;
    let deseado = -120;
    for (const z of [{ x: 2450, r: 620 }, { x: 5250, r: 760 }]) {
      const d = px - z.x;
      if (Math.abs(d) < z.r) deseado = Phaser.Math.Clamp(d, -430, 430);
    }
    cam.followOffset.x = Phaser.Math.Linear(cam.followOffset.x, deseado, 0.06);
  }

  moverJugador(t, dt) {
    const p = this.jugador, v = this.vis, b = p.body, e = this.estado, toque = this.hud?.toque || {};
    const izq = this.cur.left.isDown || this.teclas.A.isDown || toque.izq;
    const der = this.cur.right.isDown || this.teclas.D.isDown || toque.der;
    if (toque.saltar && !this.saltoTactilPrevio) e.buffer = 160;
    this.saltoTactilPrevio = toque.saltar;
    if (toque.interactuar && !this.manoPrevia) this.interactuar();
    this.manoPrevia = toque.interactuar;

    const enSuelo = b.blocked.down || b.touching.down;
    const dir = (der ? 1 : 0) - (izq ? 1 : 0);
    e.mov = dir ? e.mov + dt : 0;
    const vmax = e.mov > 900 ? 330 : 240;
    const objetivo = dir * vmax;
    const acel = enSuelo ? 0.22 : 0.12;
    b.setVelocityX(Phaser.Math.Linear(b.velocity.x, objetivo, acel));
    if (!dir && Math.abs(b.velocity.x) < 8) b.setVelocityX(0);
    if (dir) v.setFlipX(dir < 0);

    // Un toque corto en el botón táctil nunca se pierde, aunque dure menos que un cuadro
    if (this.hud?.pulsoSaltar) { this.hud.pulsoSaltar = false; e.buffer = 160; }
    e.coyote = enSuelo ? 120 : Math.max(0, e.coyote - dt);
    // Se revisa ANTES de descontar el tiempo del cuadro: en equipos lentos (cuadros de más de 140 ms)
    // la pulsación se perdía y el personaje no saltaba frente al obstáculo.
    if (e.buffer > 0 && e.coyote > 0) {
      b.setVelocityY(this.velSalto); e.buffer = 0; e.coyote = 0;
      Sonido.efecto('sfx_salto');
      this.polvo(p.x, b.bottom, 4);
      this.tweens.add({ targets: v, scaleX: this.esc * 0.92, scaleY: this.esc * 1.08, duration: 90, yoyo: true });
    }
    e.buffer = Math.max(0, e.buffer - dt);
    // Saltar más bajo si se suelta antes (más control para los grandes)
    const sostiene = this.cur.up.isDown || this.teclas.W.isDown || this.teclaSaltar.isDown || toque.saltar;
    if (!this.facil && !sostiene && b.velocity.y < -300) b.setVelocityY(b.velocity.y * 0.88);

    // Ayuda de borde: si los pies quedan apenas bajo el borde de un obstáculo, se sube con suavidad
    if (!enSuelo && dir && (dir > 0 ? b.blocked.right : b.blocked.left)) this.ayudaBorde(dir);

    // Aterrizaje
    if (enSuelo && !e.enSuelo && e.vyPrev > 380) {
      Sonido.efecto('sfx_aterrizar');
      this.polvo(p.x, b.bottom, 7);
      if (!this.accion) this.gesto('aterrizar');   // la animación de aterrizaje ya trae el «aplastamiento»
    }
    e.enSuelo = enSuelo; e.vyPrev = b.velocity.y;

    // Animaciones
    const id = this.idP;
    const moviendo = dir !== 0 || !enSuelo;
    if (this.accion && this.accion.cancelable && moviendo) this.accion = null;   // moverse interrumpe gestos
    if (this.accion) {
      e.quieto = 0;
    } else if (!enSuelo) {
      if (b.velocity.y < 0) { if (v.anims.currentAnim?.key !== id + '_saltar') v.anims.play(id + '_saltar'); }
      else v.anims.play(id + '_caer', true);
      e.quieto = 0;
    } else if (Math.abs(b.velocity.x) > 30) {
      v.anims.play(vmax > 300 && dir ? id + '_correr' : id + '_caminar', true);
      e.quieto = 0;
      const f = v.anims.currentFrame?.index;
      const n = v.anims.currentAnim?.frames.length || 4;
      if (f !== e.pasoFrame && (f === 1 || f === 1 + (n >> 1))) Sonido.efecto('sfx_paso', { volumen: 0.5, detune: Phaser.Math.Between(-100, 100) });
      e.pasoFrame = f;
    } else {
      if (!this.celebrando) v.anims.play(id + '_reposo', true);
      e.quieto += dt;
      // Respiración: si el reposo es un solo cuadro, el personaje respira con una leve escala
      if (!reposoAnimado(id) && !this.tweens.isTweening(v)) v.setScale(this.esc * (1 - 0.006 * Math.sin(t * 0.004)), this.esc * (1 + 0.014 * Math.sin(t * 0.004)));
      // Parpadeo ocasional
      this.proxParpadeo -= dt;
      if (this.proxParpadeo <= 0) { this.proxParpadeo = Phaser.Math.Between(2500, 5500); if (this.scene.isActive() && this.anims.exists(id + '_parpadeo')) this.gesto('parpadeo'); }
      // Curiosidad: quieto junto a algo que aún no se descubre
      if (e.quieto > 1200 && this.cercano && !this.cercano.hecho && !this.cercano.curioso) { this.cercano.curioso = true; this.gesto('curiosidad'); }
      if (e.quieto > 7000) { e.quieto = -6000; this.observar(); }
    }
    v.setPosition(p.x, b.bottom + 1);
    if (!this.tweens.isTweening(v) && b.velocity.x !== 0) v.setScale(this.esc);
    // Sombra sobre el suelo
    this.sombra.x = p.x;
    const alt = Math.max(0, SUELO - b.bottom);
    this.sombra.setAlpha(b.bottom > SUELO + 20 ? 0 : Phaser.Math.Clamp(1 - alt / 300, 0.2, 1)).setScale(0.9 - Math.min(alt, 300) / 900, 0.8);
  }

  ayudaBorde(dir) {
    const p = this.jugador, b = p.body, MARGEN = 30;
    for (const r of this.solidos.getChildren()) {
      const rb = r.body; if (!rb) continue;
      const lado = dir > 0 ? Math.abs(b.right - rb.left) < 6 : Math.abs(b.left - rb.right) < 6;
      const sube = b.bottom - rb.top;
      if (lado && sube > 0 && sube <= MARGEN) {
        p.y -= sube + 1; b.updateFromGameObject?.();
        p.body.setVelocityY(Math.min(b.velocity.y, 0));
        p.body.setVelocityX(dir * 120);
        return;
      }
    }
  }

  /** Reproduce una animación especial una vez. cancelable: el jugador puede interrumpirla moviéndose. */
  gesto(nombre, { cancelable = true, alTerminar } = {}) {
    const clave = this.idP + '_' + nombre;
    if (!this.anims.exists(clave)) { alTerminar?.(); return; }
    this.vis.setScale(this.esc);
    this.accion = { nombre, cancelable, alTerminar };
    this.vis.anims.play(clave);
  }
  gestoEsperado(nombre) { return new Promise((r) => this.gesto(nombre, { cancelable: false, alTerminar: r })); }

  observar() { this.gesto('observar'); }

  animRecoger() { this.gesto('recoger', { cancelable: false }); }

  revisarInteractivos() {
    const p = this.jugador;
    let cerca = null;
    for (const o of this.interactivos) {
      const d = Math.abs(o.x - p.x);
      const ok = d < 110 && Math.abs(o.y - p.y) < 320;
      o.tecla.setVisible(ok);
      if (ok && (!cerca || d < Math.abs(cerca.x - p.x))) cerca = o;
    }
    this.cercano = cerca;
    this.hud?.resaltarMano(!!cerca);
    if (cerca && !this.prog.tutorialInteractuar) {
      this.prog.tutorialInteractuar = true; Save.guardar();
      this.hud.decirBurbuja('tutorial_interactuar', 8000);
    }
  }

  async interactuar() {
    if (this.pausado || !this.cercano || this.ocupado) return;
    this.ocupado = true;
    const o = this.cercano;
    this.jugador.body.setVelocityX(0);
    try {
      await Promise.race([this.gestoEsperado('interactuar'), this.esperar(900)]);
      await o.accion();
      if (!this.celebrando) this.gesto('alegria');
    } finally { this.ocupado = false; }
  }

  revisarCheckpoints() {
    const x = this.jugador.x;
    for (let i = this.prog.checkpoint + 1; i < CHECKPOINTS.length; i++) {
      if (x > CHECKPOINTS[i] && this.jugador.body.blocked.down) {
        this.prog.checkpoint = i; Save.guardar();
        this.banderines[i]?.setTexture('banderinOk');
        Sonido.efecto('sfx_correcto', { volumen: 0.5 });
        this.chispas(CHECKPOINTS[i], SUELO - 80);
      }
    }
  }

  reaparecer() {
    if (this.reapareciendo) return;
    this.reapareciendo = true;
    Sonido.efecto('sfx_caida');
    this.cameras.main.fadeOut(300, 43, 26, 14);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      const x = CHECKPOINTS[this.prog.checkpoint];
      this.jugador.setPosition(x, SUELO - 140); this.jugador.body.setVelocity(0, 0);
      this.cameras.main.fadeIn(300, 43, 26, 14);
      this.hud.decirBurbuja('caida', 4500);
      this.reapareciendo = false;
      this.time.delayedCall(250, () => this.gesto('sorpresa'));
    });
  }

  pausarJuego(si) {
    this.pausado = si;
    if (si) { this.physics.pause(); this.vis?.anims.pause(); }
    else { this.physics.resume(); this.vis?.anims.resume(); }
  }
  esperar(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }

  // ---------------- Contenidos y misiones ----------------
  async introduccion() {
    this.pausarJuego(true);
    await mostrarMensaje(this.hud, { etiqueta: 'Mundo 1', titulo: 'Estación Baquedano', narracion: 'm1_intro', imagen: 'casa_de_maquinas', botonTexto: '¡Vamos!' });
    await mostrarMensaje(this.hud, { etiqueta: 'Tus misiones', titulo: 'Misiones en Baquedano', cuerpo: '🔧 Encuentra 3 herramientas ferroviarias\n🚂 Conoce la locomotora 3511\n⟳ Resuelve el desafío de la tornamesa\n🔢 Ordena cómo funciona una locomotora a vapor\n📷 Descubre 3 fotografías del lugar', narracion: 'mision_lista' });
    this.prog.introVista = true; Save.guardar();
    this.pausarJuego(false);
    this.gesto('saludar');
    this.hud.decirBurbuja('tutorial_mover', 7000);
    this.time.delayedCall(9000, () => this.hud.decirBurbuja('tutorial_saltar', 7000));
  }

  async abrirFicha(id) {
    this.pausarJuego(true);
    const nueva = Save.descubrir(id);
    await mostrarFicha(this.hud, id, { etiqueta: nueva ? FICHAS[id].etiqueta : 'Volver a leer' });
    this.marcarHecho(id);
    this.pausarJuego(false);
  }

  async desafioLocomotora() {
    this.pausarJuego(true);
    Save.descubrir('locomotora');
    Sonido.efecto('sfx_silbato', { volumen: 0.5 });
    await mostrarFicha(this.hud, 'locomotora');
    if (this.facil) {
      await mostrarPregunta(this.hud, { narracion: 'pregunta_humo', ayudaTemprana: true, opciones: [
        { texto: 'La chimenea', imagen: 'loco_chimenea', correcta: true },
        { texto: 'Las ruedas', imagen: 'loco_ruedas' },
        { texto: 'El farol', imagen: 'loco_faro' },
      ] });
    } else {
      await mostrarPregunta(this.hud, { narracion: 'pregunta_agua', opciones: [
        { texto: 'Agua y fuego', imagen: 'estanque_llave', correcta: true },
        { texto: 'Solo viento', imagen: 'nube_grande' },
        { texto: 'Arena del desierto', imagen: 'rocas_chicas' },
      ] });
      await mostrarPregunta(this.hud, { narracion: 'pregunta_ruedas', opciones: [
        { texto: 'Dos ruedas', imagen: null },
        { texto: 'Ocho ruedas', imagen: 'loco_ruedas', correcta: true },
        { texto: 'Veinte ruedas', imagen: null },
      ] });
    }
    if (!this.prog.misiones.locomotora) {
      this.prog.misiones.locomotora = true; Save.guardar();
      this.hud.dibujarMisiones();
      Sonido.efecto('sfx_mision_completa');
      await mostrarMensaje(this.hud, { etiqueta: '¡Misión cumplida!', titulo: 'Locomotora 3511', narracion: 'locomotora_completa', imagen: 'locomotora_3511_ilustrada' });
    }
    this.marcarHecho('locomotora');
    this.pausarJuego(false);
    this.revisarCompleto();
  }

  async desafioTornamesa() {
    this.pausarJuego(true);
    if (!Save.tiene('tornamesa')) { Save.descubrir('tornamesa'); await mostrarFicha(this.hud, 'tornamesa'); }
    await mostrarTornamesa(this.hud, { rondas: this.facil ? 2 : 3, conNumeros: !this.facil });
    if (!this.prog.misiones.tornamesa) {
      this.prog.misiones.tornamesa = true; Save.guardar(); this.hud.dibujarMisiones();
      Sonido.efecto('sfx_mision_completa');
    }
    this.marcarHecho('tornamesa');
    this.pausarJuego(false);
    this.revisarCompleto();
  }

  async desafioOrden() {
    this.pausarJuego(true);
    const pasos = this.facil ? [
      { texto: 'Ponemos agua en la locomotora', icono: 'estanque_llave', pista: 'Primero se necesita agua.' },
      { texto: 'Encendemos el fuego con carbón', icono: 'pala', pista: 'El fuego calienta el agua.' },
      { texto: '¡El vapor mueve las ruedas!', icono: 'loco_ruedas', pista: 'Al final se mueven las ruedas.' },
    ] : [
      { texto: 'Se llena de agua la locomotora', icono: 'estanque_llave', pista: 'Sin agua no hay vapor.' },
      { texto: 'El fogonero echa carbón al fuego', icono: 'pala', pista: 'El fuego calienta el agua.' },
      { texto: 'El agua hierve y se convierte en vapor', icono: 'nube_chica', pista: 'El agua caliente se transforma.' },
      { texto: 'El vapor empuja las piezas que hacen girar las ruedas', icono: 'loco_ruedas', pista: 'Lo último es el movimiento.' },
    ];
    await mostrarOrden(this.hud, { narracion: 'orden_intro', pasos });
    if (!this.prog.misiones.orden) {
      this.prog.misiones.orden = true; Save.guardar(); this.hud.dibujarMisiones();
      Sonido.efecto('sfx_mision_completa');
    }
    this.marcarHecho('orden');
    if (!Save.tiene('oficios')) { Save.descubrir('oficios'); this.marcarHecho('oficios'); await mostrarFicha(this.hud, 'oficios'); }
    this.pausarJuego(false);
    this.revisarCompleto();
  }

  misionesListas() {
    const m = this.prog.misiones;
    return m.herramientas.length >= 3 && m.locomotora && m.tornamesa && m.orden && m.fotos.length >= 3;
  }
  revisarCompleto() {
    if (this.misionesListas() && !this.prog.completado && !this.avisoMeta) {
      this.avisoMeta = true;
      this.hud.decirBurbuja('misiones_listas', 7000);
    }
  }

  async llegarMeta() {
    this.pausarJuego(true);
    if (!this.misionesListas()) {
      const m = this.prog.misiones, faltan = [];
      if (m.herramientas.length < 3) faltan.push(`🔧 Herramientas: ${m.herramientas.length} de 3`);
      if (!m.locomotora) faltan.push('🚂 Conocer la locomotora 3511');
      if (!m.tornamesa) faltan.push('⟳ Desafío de la tornamesa');
      if (!m.orden) faltan.push('🔢 Ordenar la locomotora a vapor (en la pizarra)');
      if (m.fotos.length < 3) faltan.push(`📷 Fotografías: ${m.fotos.length} de 3`);
      await mostrarMensaje(this.hud, { etiqueta: '¡Casi lo logras!', titulo: 'Aún faltan algunas misiones', cuerpo: faltan.join('\n') + '\n\nVuelve atrás y explora. ¡Tú puedes hacerlo!', narracion: 'falta_algo' });
      this.pausarJuego(false);
      return;
    }
    Save.descubrir('cuidado');
    await mostrarFicha(this.hud, 'cuidado');
    // Celebración final: misión completada y luego celebración continua
    this.celebrando = true;
    this.vis.anims.resume();   // el juego sigue en pausa, pero el personaje celebra
    this.gesto('mision_completada', { cancelable: false, alTerminar: () => this.vis.anims.play(this.idP + '_celebrar', true) });
    Sonido.efecto('sfx_mision_completa');
    Sonido.efecto('sfx_silbato', { volumen: 0.6 });
    estallido(this.hud, null, ANCHO / 2, ALTO / 2 - 100);
    this.time.delayedCall(400, () => estallido(this.hud, null, ANCHO / 2 - 300, ALTO / 2));
    this.time.delayedCall(700, () => estallido(this.hud, null, ANCHO / 2 + 300, ALTO / 2));
    const primera = !this.prog.completado;
    this.prog.completado = true;
    if (!Save.data.progreso.insignias.includes('baquedano')) Save.data.progreso.insignias.push('baquedano');
    Save.guardar();
    this.marcarHecho('meta');
    await this.esperar(900);
    const ir = await mostrarMensaje(this.hud, {
      etiqueta: primera ? '¡Mundo completado!' : '¡Felicitaciones otra vez!', titulo: 'Guardián del Ferrocarril', imagen: 'insignia_ferrocarril',
      cuerpo: `¡Completaste la Estación Baquedano!\nEstrellas: ${this.prog.estrellas.length} de ${ESTRELLAS.length}. Tu insignia quedó sellada en tu Pasaporte.`,
      narracion: 'mundo_completo', botonTexto: 'Ver Pasaporte', segundoBoton: 'Volver al mapa', colorCinta: 0x6E8F4E,
    });
    Narrador.detener();
    this.scene.stop('HudScene');
    this.scene.start(ir ? 'PasaporteScene' : 'MapaScene', { volver: 'MapaScene', sello: 'baquedano' });
  }
}
