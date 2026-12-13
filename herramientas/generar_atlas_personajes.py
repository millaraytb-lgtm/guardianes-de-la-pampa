"""Empaqueta las hojas de animación HD de Mila y Teo (cuadros 450x525) en atlas recortados.
Genera dos versiones: @3x (tamaño original) y @2x (2/3), para cargar sólo la que pide la pantalla.
Entrada:  assets/img/personajes/hd/<personaje>_<animación>.png  (hojas tal como las entregó la autora, normalizadas)
Salida:   assets/img/personajes/atlas/<personaje>@<n>x.json + páginas WebP sin pérdida (formato multiatlas de Phaser)."""
import json, os, sys
import numpy as np, cv2
from PIL import Image

RAIZ = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img', 'personajes')
CW, CH = 450, 525
PAGINA = 2048
SEP = 2

# animaciones que usa el juego (las demás quedan guardadas en /hd para más adelante)
USADAS = {
    'mila': ['correr', 'saltar', 'caer', 'aterrizar', 'recoger', 'interactuar', 'observar', 'celebrar',
             'mision_completada', 'saludar', 'alegria', 'sorpresa', 'curiosidad'],
    'teo': ['reposo', 'parpadeo', 'caminar', 'correr', 'saltar', 'caer', 'aterrizar', 'recoger', 'observar',
            'celebrar', 'mision_completada', 'saludar', 'alegria', 'sorpresa', 'curiosidad'],
}

def escalar(img, s):
    if s == 1: return img
    f = img.astype(np.float32); al = f[..., 3:4] / 255
    pre = np.concatenate([f[..., :3] * al, f[..., 3:4]], -1)
    r = cv2.resize(pre, (round(img.shape[1] * s), round(img.shape[0] * s)), interpolation=cv2.INTER_AREA)
    a2 = r[..., 3:4]
    rgb = np.where(a2 > 0.5, r[..., :3] / np.maximum(a2 / 255, 1e-3), 0)
    return np.concatenate([np.clip(rgb, 0, 255), np.clip(a2, 0, 255)], -1).astype(np.uint8)

def construir(pj, factor, sufijo):
    cuadros = []
    for anim in USADAS[pj]:
        hoja = np.array(Image.open(os.path.join(os.path.dirname(__file__), '..', 'fuentes_graficas', 'personajes_hd', f'{pj}_{anim}.png')).convert('RGBA'))
        n = hoja.shape[1] // CW
        for i in range(n):
            c = escalar(hoja[:, i * CW:(i + 1) * CW], factor)
            ys, xs = np.where(c[..., 3] > 0)
            x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            cuadros.append(dict(nombre=f'{anim}_{i}', img=c[y0:y1, x0:x1], sx=int(x0), sy=int(y0),
                                sw=c.shape[1], sh=c.shape[0]))
    # empaquetado por estantes, de más alto a más bajo
    cuadros.sort(key=lambda c: -c['img'].shape[0])
    paginas = []; actual = None
    for c in cuadros:
        h, w = c['img'].shape[:2]
        if actual is None or (actual['x'] + w > PAGINA and actual['y'] + actual['fila'] + SEP + h > PAGINA):
            actual = dict(x=0, y=0, fila=0, items=[]); paginas.append(actual)
        if actual['x'] + w > PAGINA:
            actual['x'] = 0; actual['y'] += actual['fila'] + SEP; actual['fila'] = 0
        c['px'], c['py'] = actual['x'], actual['y']
        actual['items'].append(c)
        actual['x'] += w + SEP; actual['fila'] = max(actual['fila'], h)
    salida = os.path.join(RAIZ, 'atlas'); os.makedirs(salida, exist_ok=True)
    texturas = []
    for k, p in enumerate(paginas):
        W = max(c['px'] + c['img'].shape[1] for c in p['items'])
        H = max(c['py'] + c['img'].shape[0] for c in p['items'])
        lienzo = np.zeros((H, W, 4), np.uint8)
        frames = []
        for c in p['items']:
            h, w = c['img'].shape[:2]
            lienzo[c['py']:c['py'] + h, c['px']:c['px'] + w] = c['img']
            frames.append({'filename': c['nombre'], 'rotated': False, 'trimmed': True,
                           'frame': {'x': c['px'], 'y': c['py'], 'w': w, 'h': h},
                           'spriteSourceSize': {'x': c['sx'], 'y': c['sy'], 'w': w, 'h': h},
                           'sourceSize': {'w': c['sw'], 'h': c['sh']}})
        nombre = f'{pj}@{sufijo}-{k}.webp'
        Image.fromarray(lienzo).save(os.path.join(salida, nombre), lossless=True, quality=100, method=4, exact=False)
        texturas.append({'image': nombre, 'format': 'RGBA8888', 'size': {'w': W, 'h': H}, 'scale': 1, 'frames': frames})
        print(f'  {nombre}: {W}x{H}, {len(frames)} cuadros')
    json.dump({'textures': texturas, 'meta': {'app': 'guardianes-de-la-pampa', 'version': '1',
              'cuadro': [round(CW * factor), round(CH * factor)], 'pies': round(504 * factor)}},
              open(os.path.join(salida, f'{pj}@{sufijo}.json'), 'w'), separators=(',', ':'))

if __name__ == '__main__':
    for pj in ('mila', 'teo'):
        for factor, suf in ((1.0, '3x'), (2 / 3, '2x')):
            print(pj, suf); construir(pj, factor, suf)
