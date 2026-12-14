"""Integra los recursos HD entregados por la autora: recorta márgenes transparentes, corrige el alfa casi opaco
y limita el lado mayor a la medida pedida (nunca amplía)."""
import sys, os
import numpy as np, cv2
from PIL import Image
U = '/mnt/user-data/uploads/'
D = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img')

def escalar(img, s):
    if s >= 1: return img
    f = img.astype(np.float32); al = f[..., 3:4] / 255
    pre = np.concatenate([f[..., :3] * al, f[..., 3:4]], -1)
    r = cv2.resize(pre, (round(img.shape[1] * s), round(img.shape[0] * s)), interpolation=cv2.INTER_AREA)
    a2 = r[..., 3:4]
    rgb = np.where(a2 > 0.5, r[..., :3] / np.maximum(a2 / 255, 1e-3), 0)
    return np.concatenate([np.clip(rgb, 0, 255), np.clip(a2, 0, 255)], -1).astype(np.uint8)

def recortar(a, pad=4):
    ys, xs = np.where(a[..., 3] > 8)
    return a[max(ys.min() - pad, 0):ys.max() + pad + 1, max(xs.min() - pad, 0):xs.max() + pad + 1]

# archivo subido, destino, lado mayor máximo (o ('w', ancho) para limitar sólo el ancho)
PNG = [
 ('ecfdae3a', 'objetos/plataforma_movil', 820), ('64880b84', 'objetos/rueda', 295), ('66bd00f2', 'objetos/cofre', 350),
 ('89451715', 'objetos/cruce_ferroviario', 900), ('0f4ff094', 'objetos/rocas_grandes', 870), ('ba899bac', 'objetos/rocas_chicas', 600),
 ('fc118a77', 'objetos/durmientes', 900), ('acd6d22b', 'objetos/bloque_chico', 330), ('31d0eb1f', 'objetos/bloque_tierra', 500),
 ('de121859', 'objetos/barril', 276), ('e4eb2f0f', 'objetos/caja', 330),
 ('6339bb51', 'objetos/estanque_llave', 900), ('245afeaf', 'objetos/engranajes', 900), ('66ccb730', 'objetos/farol', 900),
 ('bd4b7c27', 'objetos/aceitera', 900), ('4bb52b70', 'objetos/pala', 900),
 ('be4df07e', 'ui/logo', 1800), ('9add8bb5', 'ui/burbuja', 190), ('6116bb69', 'ui/estrella', 200),
 ('4a2290b1', 'escenarios/teatro_chacabuco', ('w', 720)), ('460c845e', 'escenarios/mausoleo_caracoles', ('w', 720)),
 ('9443eb35', 'escenarios/estacion_sierra_gorda', ('w', 720)),
 ('aced3c75', 'escenarios/estanque_agua', 900), ('a90c8764', 'escenarios/casa_de_maquinas', 1400),
]
JPG = [('c38b6cc0', 'fotos/mausoleo_caracoles'), ('1621cd50', 'fotos/plaza_sierra_gorda_1'),
       ('1f26a9bc', 'fotos/plaza_sierra_gorda_2'), ('fb86d452', 'fotos/estanque_agua')]

for h, dest, lim in PNG:
    a = np.array(Image.open(U + h + '-image.png').convert('RGBA'))
    a[..., 3][a[..., 3] >= 240] = 255
    if (a[..., 3] < 255).any(): a = recortar(a)
    if isinstance(lim, tuple): s = lim[1] / a.shape[1]
    else: s = lim / max(a.shape[:2])
    a = escalar(a, s)
    Image.fromarray(a).save(os.path.join(D, dest + '.png'), compress_level=9)
    print(dest, a.shape[1], 'x', a.shape[0])
for h, dest in JPG:
    im = Image.open(U + h + '-image.jpg').convert('RGB')
    m = max(im.size)
    if m > 2048: im = im.resize((round(im.width * 2048 / m), round(im.height * 2048 / m)), Image.LANCZOS)
    im.save(os.path.join(D, dest + '.jpg'), quality=92, subsampling=0, optimize=True)
    print(dest, im.size)
