import { ANCHO, ALTO, RES } from './config.js';
import { instalarAltaResolucion, ajustarCamara } from './systems/nitidez.js';
import { Save } from './systems/save.js';
import { Sonido } from './systems/audio.js';
import { CargaScene } from './scenes/CargaScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { SeleccionScene } from './scenes/SeleccionScene.js';
import { MapaScene } from './scenes/MapaScene.js';
import { Mundo1Baquedano } from './scenes/Mundo1Baquedano.js';
import { HudScene } from './scenes/HudScene.js';
import { AlbumScene } from './scenes/AlbumScene.js';
import { PasaporteScene } from './scenes/PasaporteScene.js';
import { OpcionesScene } from './scenes/OpcionesScene.js';
import { ParentalScene } from './scenes/ParentalScene.js';
import { CreditosScene } from './scenes/CreditosScene.js';
import { DiplomaScene } from './scenes/DiplomaScene.js';
import { iniciarControlTiempo } from './systems/tiempo.js';

Save.cargar();

async function arrancar() {
  try {
    await Promise.race([
      Promise.all(['800 20px "Baloo 2"', '600 20px "Fredoka"', '400 20px "Nunito"', '700 20px "Nunito"'].map(f => document.fonts.load(f))),
      new Promise(r => setTimeout(r, 2500)),
    ]);
  } catch (e) { /* si fallan las fuentes, se usan las del sistema */ }

  instalarAltaResolucion();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'juego',
    width: Math.round(ANCHO * RES),
    height: Math.round(ALTO * RES),
    backgroundColor: '#2b1a0e',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { gravity: { y: 1500 }, debug: false } },
    input: { activePointers: 4 },
    render: { antialias: true, roundPixels: false, mipmapFilter: 'LINEAR_MIPMAP_LINEAR', powerPreference: 'high-performance' },
    fps: { target: 60, smoothStep: true },
    audio: { disableWebAudio: false },
    scene: [CargaScene, MenuScene, SeleccionScene, MapaScene, Mundo1Baquedano, HudScene,
      AlbumScene, PasaporteScene, OpcionesScene, ParentalScene, CreditosScene, DiplomaScene],
  });
  window.__juego = game; // útil para pruebas
  game.events.once('ready', () => {
    for (const sc of game.scene.scenes) sc.sys.events.on('create', () => ajustarCamara(sc));
  });
  Sonido.init(game);
  iniciarControlTiempo(game);
  vigilarOrientacion(game);
}

// Durante la aventura se prioriza la orientación horizontal en celulares
function vigilarOrientacion(game) {
  const aviso = document.getElementById('girar');
  const revisar = () => {
    const enJuego = game.scene.isActive('Mundo1Baquedano');
    const vertical = window.innerHeight > window.innerWidth && Math.min(window.innerWidth, window.innerHeight) < 820;
    aviso.hidden = !(enJuego && vertical);
  };
  window.addEventListener('resize', revisar);
  window.addEventListener('orientationchange', revisar);
  game.events.on('step', () => { if (game.loop.frame % 30 === 0) revisar(); });
}

// Service worker: permite jugar sin conexión después de la primera carga
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      const avisar = (w) => {
        const caja = document.getElementById('actualizar');
        caja.hidden = false;
        document.getElementById('btn-actualizar').onclick = () => { w.postMessage('activar'); };
      };
      if (reg.waiting && navigator.serviceWorker.controller) avisar(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) avisar(w);
        });
      });
    }).catch((e) => console.warn('Service worker no registrado', e));
    // Recargar solo cuando una versión nueva reemplaza a otra (no en la primera instalación)
    const habiaControlador = !!navigator.serviceWorker.controller;
    let recargando = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (habiaControlador && !recargando) { recargando = true; location.reload(); } });
  });
}

arrancar();
