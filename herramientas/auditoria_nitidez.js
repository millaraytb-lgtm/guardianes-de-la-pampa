// Auditoría de nitidez: se ejecuta en la consola del navegador (o desde las pruebas automáticas).
// Recorre todo lo que está en pantalla y calcula cuánto se AMPLÍA cada imagen respecto de sus píxeles reales.
// factor > 1.05  → la imagen se está estirando (se verá borrosa) y necesita una versión de mayor resolución.
window.__auditoriaNitidez = window.__auditoriaNitidez || {};
window.auditarNitidez = function () {
  const juego = window.__juego, canvas = juego.canvas;
  const F = (canvas.getBoundingClientRect().width * (window.devicePixelRatio || 1)) / canvas.width;
  const reg = window.__auditoriaNitidez;
  const visitar = (o, cam, escena) => {
    if (!o.visible || o.alpha === 0) return;
    if (o.type === 'Container') { o.list.forEach(h => visitar(h, cam, escena)); return; }
    if (!o.frame || !o.texture || o.texture.key.startsWith('__') || o.type === 'Text' || o.type === 'ParticleEmitter' || o.type === 'Graphics') return;
    const m = o.getWorldTransformMatrix ? o.getWorldTransformMatrix() : null;
    let sx = m ? Math.hypot(m.a, m.b) : Math.abs(o.scaleX);
    let sy = m ? Math.hypot(m.c, m.d) : Math.abs(o.scaleY);
    if (o.type === 'TileSprite') { sx *= Math.abs(o.tileScaleX); sy *= Math.abs(o.tileScaleY); }
    if (o.type === 'NineSlice') return; // paneles generados: se revisan aparte
    const factor = Math.max(sx, sy) * cam.zoom * F;
    const k = o.texture.key;
    const e = reg[k] || (reg[k] = { textura: k, factorMax: 0, px: o.frame.realWidth + '×' + o.frame.realHeight, escenas: new Set() });
    if (factor > e.factorMax) { e.factorMax = factor; e.anchoPantalla = Math.round(o.frame.realWidth * factor); e.altoPantalla = Math.round(o.frame.realHeight * factor); }
    e.escenas.add(escena);
  };
  for (const sc of juego.scene.getScenes(true)) sc.children.list.forEach(o => visitar(o, sc.cameras.main, sc.sys.settings.key));
};
window.informeNitidez = function () {
  return Object.values(window.__auditoriaNitidez).map(e => ({ ...e, escenas: [...e.escenas].join(', '), factorMax: +e.factorMax.toFixed(2) })).sort((a, b) => b.factorMax - a.factorMax);
};
