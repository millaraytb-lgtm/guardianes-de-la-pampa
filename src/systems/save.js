// Guardado local del progreso (localStorage). No se envía nada a internet.
const CLAVE = 'guardianes-pampa-v1';

function porDefecto() {
  return {
    version: 1,
    perfil: { apodo: '', personaje: null, dificultad: null },
    ajustes: {
      musica: 0.55, efectos: 0.8, voz: 1, vozActiva: true, vozDispositivo: true,
      textoGrande: false, reducirEfectos: false,
      teclas: { saltar: 'SPACE', interactuar: 'E' },
    },
    parental: { pin: null, limiteMinutos: 0, descansoMinutos: 20, minutosHoy: 0, fecha: '' },
    progreso: {
      mundos: {
        baquedano: { visitado: false, completado: false, checkpoint: 0, estrellas: [],
          misiones: { herramientas: [], locomotora: false, tornamesa: false, orden: false, fotos: [] } },
      },
      descubrimientos: [],   // ids de fichas del álbum
      insignias: [],
      bienvenidaEscuchada: false,
    },
  };
}

function mezclar(base, extra) {
  for (const k of Object.keys(extra || {})) {
    if (extra[k] && typeof extra[k] === 'object' && !Array.isArray(extra[k]) && base[k] && typeof base[k] === 'object') {
      mezclar(base[k], extra[k]);
    } else base[k] = extra[k];
  }
  return base;
}

export const Save = {
  data: porDefecto(),
  cargar() {
    try {
      const raw = localStorage.getItem(CLAVE);
      if (raw) this.data = mezclar(porDefecto(), JSON.parse(raw));
    } catch (e) { console.warn('No se pudo leer el progreso guardado', e); this.data = porDefecto(); }
    const hoy = new Date().toISOString().slice(0, 10);
    if (this.data.parental.fecha !== hoy) { this.data.parental.fecha = hoy; this.data.parental.minutosHoy = 0; }
    return this.data;
  },
  guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(this.data)); }
    catch (e) { console.warn('No se pudo guardar el progreso', e); }
  },
  reiniciar() {
    const ajustes = this.data.ajustes, parental = this.data.parental;
    this.data = porDefecto();
    this.data.ajustes = ajustes; this.data.parental = parental;
    this.guardar();
  },
  get mundo1() { return this.data.progreso.mundos.baquedano; },
  descubrir(id) {
    const d = this.data.progreso.descubrimientos;
    if (!d.includes(id)) { d.push(id); this.guardar(); return true; }
    return false;
  },
  tiene(id) { return this.data.progreso.descubrimientos.includes(id); },
  hayPartida() { return !!this.data.perfil.personaje; },
};
