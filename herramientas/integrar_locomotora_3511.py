"""Integra la ilustración corregida de la locomotora N.º 3511 entregada por la autora (sin redibujarla):
recorta los márgenes transparentes, la coloca con las ruedas sobre el riel y genera los recortes de las preguntas."""
import json, os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img')
ORIGEN = sys.argv[1]
a = np.array(Image.open(ORIGEN).convert('RGBA'))
a[..., 3][a[..., 3] >= 240] = 255
ys, xs = np.where(a[..., 3] > 8)
y0, x0 = max(ys.min() - 2, 0), max(xs.min() - 2, 0)
rec = a[y0:ys.max() + 3, x0:xs.max() + 3]
# línea de contacto de las ruedas: fondo opaco en la franja de la rueda motriz 1
cont = np.where((rec[:, 400 - x0:620 - x0, 3] > 128).any(1))[0].max()
Image.fromarray(rec).save(os.path.join(RAIZ, 'objetos', 'locomotora_3511_ilustrada.png'), compress_level=9)
ANCHO, CX, RIEL = 975, 2450, 562
esc = ANCHO / rec.shape[1]
p = os.path.join(RAIZ, 'escenarios', 'composicion.json'); comp = json.load(open(p))
comp['locomotora_3511_ilustrada'] = {'x': round(CX - ANCHO / 2, 2), 'y': round(RIEL - (cont + 1) * esc, 2), 'escala': round(esc, 4)}
json.dump(comp, open(p, 'w'), indent=1)
print('ilustración', rec.shape[1], 'x', rec.shape[0], 'contacto', cont, comp['locomotora_3511_ilustrada'])
# recortes para «¿Qué parte de la locomotora…?» (coordenadas en la imagen original)
CAJAS = {'loco_chimenea': (278, 8, 405, 218), 'loco_faro': (138, 98, 266, 238), 'loco_ruedas': (392, 470, 1350, 740),
         'loco_cabina': (1145, 78, 1595, 475), 'loco_quitapiedras': (55, 500, 200, 705)}
src = a
for k, (l, t, r, b) in CAJAS.items():
    Image.fromarray(src[t:b, l:r]).save(os.path.join(RAIZ, 'objetos', k + '.png'), compress_level=9)
    print(k, r - l, 'x', b - t)
