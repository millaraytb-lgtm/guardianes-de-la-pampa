// Música, efectos y narración. Todo se reproduce desde archivos locales (funciona sin conexión).
import { Save } from './save.js';
import { GUIONES } from '../data/narracion.js';

let game = null;
let musicaActual = null;
let musicaClave = null;
let atenuada = false;
const eventos = new Phaser.Events.EventEmitter();

export const Sonido = {
  init(g) { game = g; },
  volMusica() { return Save.data.ajustes.musica * (atenuada ? 0.22 : 1); },
  musica(clave) {
    if (!game || musicaClave === clave) return;
    const anterior = musicaActual;
    if (anterior) {
      game.tweens?.killTweensOf?.(anterior);
      fade(anterior, 0, 700, () => anterior.destroy());
    }
    musicaClave = clave;
    if (!clave || !game.cache.audio.exists(clave)) { musicaActual = null; return; }
    musicaActual = game.sound.add(clave, { loop: true, volume: 0 });
    musicaActual.play();
    fade(musicaActual, this.volMusica(), 1200);
  },
  actualizarVolumen() { if (musicaActual) musicaActual.setVolume(this.volMusica()); },
  atenuar(si) {
    atenuada = si;
    if (musicaActual) fade(musicaActual, this.volMusica(), 450);
  },
  efecto(clave, opciones = {}) {
    if (!game || !game.cache.audio.exists(clave)) return;
    const v = Save.data.ajustes.efectos * (opciones.volumen ?? 1);
    if (v <= 0.001) return;
    game.sound.play(clave, { volume: v, detune: opciones.detune || 0 });
  },
};

// Desvanecimiento simple sin depender de una escena concreta
function fade(snd, destino, ms, fin) {
  const inicio = snd.volume, t0 = performance.now();
  const paso = () => {
    if (!snd || snd.pendingRemove) return;
    const k = Math.min(1, (performance.now() - t0) / ms);
    try { snd.setVolume(inicio + (destino - inicio) * k); } catch (e) { return; }
    if (k < 1) requestAnimationFrame(paso); else if (fin) fin();
  };
  requestAnimationFrame(paso);
}

// ---------------- Narración ----------------
// Prioridad: 1) audio grabado local (assets/audio/narracion/<id>.mp3)
//            2) voz provisoria del dispositivo (solo si está activada en Opciones)
let actual = null;       // { id, tipo:'audio'|'tts', snd }
let vozElegida = null;
let ultimoId = null;

function elegirVoz() {
  if (!('speechSynthesis' in window)) return null;
  const voces = speechSynthesis.getVoices();
  if (!voces.length) return null;
  const prefer = (v) => (/female|mujer|paulina|monica|mónica|helena|sabina|lupe|paloma|elvira|dalia|camila|catalina|francisca|google español/i.test(v.name) ? 2 : 0);
  const rank = (v) => (v.lang === 'es-CL' ? 10 : v.lang?.startsWith('es-4') || v.lang === 'es-US' || v.lang === 'es-MX' ? 6 : v.lang?.startsWith('es') ? 4 : 0) + prefer(v) + (v.localService ? 1 : 0);
  const es = voces.filter(v => v.lang && v.lang.toLowerCase().startsWith('es')).sort((a, b) => rank(b) - rank(a));
  return es[0] || null;
}
if ('speechSynthesis' in window) {
  speechSynthesis.onvoiceschanged = () => { vozElegida = elegirVoz(); };
}

export const Narrador = {
  eventos,
  texto(id) { return GUIONES[id] || id; },
  tieneAudio(id) { return !!game && game.cache.audio.exists('nar_' + id); },
  get estado() { return actual ? (actual.pausado ? 'pausado' : 'hablando') : 'libre'; },
  get ultimo() { return ultimoId; },

  decir(id, { alTerminar } = {}) {
    this.detener();
    ultimoId = id;
    const fin = () => {
      if (actual && actual.id === id) { actual = null; Sonido.atenuar(false); eventos.emit('fin', id); }
      if (alTerminar) alTerminar();
    };
    if (!Save.data.ajustes.vozActiva) { eventos.emit('fin', id); if (alTerminar) setTimeout(alTerminar, 10); return; }

    if (this.tieneAudio(id)) {
      const snd = game.sound.add('nar_' + id, { volume: Save.data.ajustes.voz });
      actual = { id, tipo: 'audio', snd, pausado: false };
      snd.once('complete', () => { snd.destroy(); fin(); });
      Sonido.atenuar(true);
      snd.play();
      eventos.emit('inicio', id);
      return;
    }
    if (Save.data.ajustes.vozDispositivo && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(this.texto(id).replace(/¿Sabías que\.\.\.\?/g, '¿Sabías que?'));
      vozElegida = vozElegida || elegirVoz();
      if (vozElegida) u.voice = vozElegida;
      u.lang = vozElegida?.lang || 'es-CL';
      u.rate = 0.82;          // ritmo pausado (~110-120 palabras por minuto)
      u.pitch = 1.12;
      u.volume = Save.data.ajustes.voz;
      actual = { id, tipo: 'tts', u, pausado: false };
      u.onend = fin; u.onerror = fin;
      Sonido.atenuar(true);
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      eventos.emit('inicio', id);
      return;
    }
    eventos.emit('fin', id);
    if (alTerminar) setTimeout(alTerminar, 10);
  },
  pausar() {
    if (!actual || actual.pausado) return;
    actual.pausado = true;
    if (actual.tipo === 'audio') actual.snd.pause(); else speechSynthesis.pause();
    Sonido.atenuar(false);
    eventos.emit('pausa', actual.id);
  },
  reanudar() {
    if (!actual || !actual.pausado) return;
    actual.pausado = false;
    if (actual.tipo === 'audio') actual.snd.resume(); else speechSynthesis.resume();
    Sonido.atenuar(true);
    eventos.emit('inicio', actual.id);
  },
  alternarPausa() { if (this.estado === 'hablando') this.pausar(); else if (this.estado === 'pausado') this.reanudar(); },
  repetir(id) { this.decir(id || ultimoId); },
  detener() {
    if (!actual) return;
    const a = actual; actual = null;
    if (a.tipo === 'audio') { a.snd.stop(); a.snd.destroy(); }
    else { a.u.onend = null; a.u.onerror = null; speechSynthesis.cancel(); }
    Sonido.atenuar(false);
    eventos.emit('fin', a.id);
  },
};
