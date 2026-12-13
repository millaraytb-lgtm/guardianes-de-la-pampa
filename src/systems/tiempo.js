// Control parental de tiempo: suma minutos de juego del día, recuerda descansos y aplica el límite diario.
import { Save } from './save.js';
import { mostrarMensaje } from './ventanas.js';

let ultimoDescanso = 0;
let sesion = 0;

export function iniciarControlTiempo(game) {
  setInterval(() => {
    if (document.hidden) return;
    const jugando = game.scene.isActive('Mundo1Baquedano');
    if (!jugando) return;
    sesion += 1;
    Save.data.parental.minutosHoy += 1;
    Save.guardar();
    const p = Save.data.parental;
    const hud = game.scene.getScene('HudScene');
    if (!hud || !hud.sys.isActive()) return;
    if (p.limiteMinutos > 0 && p.minutosHoy >= p.limiteMinutos) {
      game.scene.getScene('Mundo1Baquedano').pausarJuego?.(true);
      mostrarMensaje(hud, { etiqueta: 'Tiempo de juego', titulo: '¡Hasta mañana, Guardián!', narracion: 'tiempo_fin', botonTexto: 'Salir' })
        .then(() => hud.salirAlMenu());
      return;
    }
    if (p.descansoMinutos > 0 && sesion - ultimoDescanso >= p.descansoMinutos) {
      ultimoDescanso = sesion;
      game.scene.getScene('Mundo1Baquedano').pausarJuego?.(true);
      mostrarMensaje(hud, { etiqueta: 'Recordatorio', titulo: '¡Hora de una pausa!', narracion: 'descanso', botonTexto: 'Seguir jugando' })
        .then(() => game.scene.getScene('Mundo1Baquedano').pausarJuego?.(false));
    }
  }, 60 * 1000);
}
