"""Segmenta y normaliza las hojas de animación de Mila y Teo entregadas por la autora.
Salida: hojas horizontales de cuadros 450x525, pies en y=504, PNG RGBA."""
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

UP = '/mnt/user-data/uploads/'
CW, CH, BASE, ALTURA = 450, 525, 504, 470   # cuadro, línea de pies, altura de pie objetivo

# nombre: (archivo, fotogramas, modo)  modo: 'suelo' = todos los pies a la línea; 'sitio' = conserva saltitos
MILA = {
 'saltar': ('387513bc', 3, 'suelo'), 'correr': ('5becaf8c', 8, 'suelo'), 'parpadeo': ('e53803ae', 3, 'suelo'),
 'sorpresa': ('b73d5160', 3, 'sitio'), 'alegria': ('737097bc', 3, 'sitio'), 'mision_completada': ('1d7c217e', 4, 'sitio'),
 'saludar': ('a19698ef', 4, 'sitio'), 'celebrar': ('8c54c273', 4, 'sitio'), 'observar': ('95c09db9', 3, 'sitio'),
 'interactuar': ('2b91ba75', 3, 'sitio'), 'recoger': ('a1e57536', 4, 'sitio'), 'agacharse': ('f50ee038', 2, 'suelo'),
 'caer': ('48a02ba5', 2, 'suelo'), 'aterrizar': ('3bedae3e', 2, 'suelo'), 'curiosidad': ('17f658d3', 3, 'sitio'),
}
TEO = {
 'aterrizar_src': ('fa7b6841', 2, 'suelo'), 'saltar': ('2832b12c', 3, 'suelo'), 'correr': ('7c050dbe', 8, 'suelo'),
 'curiosidad': ('5a709a07', 3, 'sitio'), 'sorpresa': ('be6aaffc', 3, 'sitio'), 'alegria': ('3d87acbe', 5, 'sitio'),
 'mision_completada': ('216ce072', 6, 'sitio'), 'saludar': ('2ad6a681', 5, 'sitio'), 'celebrar': ('4feb4e7a', 6, 'sitio'),
 'observar': ('8a579a5e', 5, 'sitio'), 'interactuar': ('1945084b', 6, 'sitio'), 'recoger': ('b2522393', 6, 'sitio'),
 'agacharse': ('06db74dd', 4, 'suelo'), 'caer_src': ('75ed58c6', 2, 'suelo'), 'caminar': ('9edb019c', 8, 'suelo'),
 'parpadeo': ('52a1e4a8', 3, 'suelo'), 'reposo': ('59711239', 6, 'suelo'),
}

def cargar(h):
    a = np.array(Image.open(UP + h + '-image.png').convert('RGBA'))
    al = a[..., 3]
    al[al >= 240] = 255                      # los rellenos venían con alfa 253 (casi opaco)
    return a

def limpiar_halo(a):
    """Quita el borde claro: en píxeles semitransparentes y claros, recupera el color sin el blanco de fondo."""
    al = a[..., 3].astype(np.float32) / 255
    rgb = a[..., :3].astype(np.float32)
    semi = (al > 0.02) & (al < 0.94)
    claro = rgb.min(-1) > 170
    m = semi & claro
    f = np.clip((rgb - 255 * (1 - al[..., None])) / np.maximum(al[..., None], 0.05), 0, 255)
    rgb[m] = f[m]
    # además adelgaza 1 px el contorno más externo cuando sigue siendo muy claro
    out = a.copy(); out[..., :3] = rgb.astype(np.uint8)
    muy = m & (f.min(-1) > 200)
    out[..., 3][muy] = (out[..., 3][muy] * 0.35).astype(np.uint8)
    return out

def segmentar(a, n):
    """Separa n figuras: componentes conexos asignados al centro de figura más cercano."""
    al = a[..., 3]
    lab, k = ndi.label(al > 8, structure=np.ones((3, 3)))
    if k == 0: return []
    objs = ndi.find_objects(lab)
    area = ndi.sum(np.ones_like(al), lab, index=np.arange(1, k + 1))
    cx = np.array([(s[1].start + s[1].stop) / 2 for s in objs])
    W = a.shape[1]
    # centros iniciales: n celdas iguales; se refinan con los componentes grandes
    cent = np.array([(i + 0.5) * W / n for i in range(n)])
    grandes = area > 0.15 * area.max()
    for _ in range(10):
        asig = np.argmin(np.abs(cx[:, None] - cent[None]), 1)
        for i in range(n):
            sel = grandes & (asig == i)
            if sel.any(): cent[i] = np.average(cx[sel], weights=area[sel])
    asig = np.argmin(np.abs(cx[:, None] - cent[None]), 1)
    cuadros = []
    for i in range(n):
        ids = np.where(asig == i)[0] + 1
        m = np.isin(lab, ids)
        f = a.copy(); f[..., 3] = np.where(m, f[..., 3], 0)
        ys, xs = np.where(f[..., 3] > 8)
        cuadros.append(dict(img=f[ys.min():ys.max() + 1, xs.min():xs.max() + 1], x0=xs.min(), y0=ys.min(),
                            comps=[(objs[j - 1], area[j - 1]) for j in ids]))
    return cuadros

def quitar_sombra_suelo(f):
    """Elimina una elipse de sombra separada bajo los pies (el juego dibuja su propia sombra)."""
    al = f['img'][..., 3]
    lab, k = ndi.label(al > 8, structure=np.ones((3, 3)))
    H = al.shape[0]; quitado = False
    for j, s in enumerate(ndi.find_objects(lab), 1):
        h = s[0].stop - s[0].start; w = s[1].stop - s[1].start
        if s[0].stop >= H - 2 and w > 4 * h and h < 45:
            reg = f['img'][s][..., :3][al[s] > 8]
            sat = (reg.max(-1).astype(int) - reg.min(-1)).mean()
            if reg.mean() < 200:           # mancha oscura/parda bajo los pies
                f['img'][..., 3][lab == j] = 0; quitado = True
    if quitado:
        ys, xs = np.where(f['img'][..., 3] > 8)
        f['y0'] += ys.min(); f['x0'] += xs.min()
        f['img'] = f['img'][ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return quitado

def ancla_cabeza(img):
    """x del centro de la cabeza/sombrero (30 % superior del cuerpo): eje estable entre cuadros."""
    al = img[..., 3] > 128
    ys = np.where(al.any(1))[0]
    top = ys[0]; h = ys[-1] - top
    band = al[top: top + max(20, int(h * 0.30))]
    xs = np.where(band)[1]
    return np.median(xs)

def figura(img):
    """Máscara del componente principal (el personaje sin chispas, ampolletas ni polvo sueltos)."""
    al = img[..., 3]
    lab, k = ndi.label(al > 8, structure=np.ones((3, 3)))
    areas = ndi.sum(np.ones_like(al), lab, index=np.arange(1, k + 1))
    return lab == (np.argmax(areas) + 1)

def medidas(img):
    m = figura(img)
    ys, xs = np.where(m)
    top, bot = ys.min(), ys.max()
    band = m[top: top + max(20, int((bot - top) * 0.30))]
    return dict(top=top, bot=bot, h=bot - top + 1, ancla=float(np.median(np.where(band)[1])))

def segmentar_franjas(a, n):
    """Para hojas con figuras que se tocan: corta en la columna más vacía cerca de cada límite uniforme."""
    al = a[..., 3] > 8; W = a.shape[1]; occ = al.sum(0)
    cortes = [0]
    for i in range(1, n):
        g = int(i * W / n); lo, hi = max(g - 90, 1), min(g + 90, W - 1)
        cortes.append(lo + int(np.argmin(occ[lo:hi])))
    cortes.append(W)
    cs = []
    for i in range(n):
        f = a[:, cortes[i]:cortes[i + 1]].copy()
        ys, xs = np.where(f[..., 3] > 8)
        cs.append(dict(img=f[ys.min():ys.max() + 1, xs.min():xs.max() + 1], x0=cortes[i] + xs.min(), y0=ys.min()))
    return cs

def quitar_motas(img):
    """Borra puntos sueltos y trocitos oscuros recortados de cuadros vecinos (no toca chispas ni efectos de color)."""
    al = img[..., 3]
    lab, k = ndi.label(al > 8, structure=np.ones((3, 3)))
    if k <= 1: return img
    areas = ndi.sum(np.ones_like(al), lab, index=np.arange(1, k + 1))
    main = np.argmax(areas) + 1
    out = img.copy()
    for j in range(1, k + 1):
        if j == main: continue
        A = areas[j - 1]
        if A < 30:
            out[..., 3][lab == j] = 0; continue
        if A < 600:
            px = img[..., :3][lab == j]
            if px.max(-1).mean() < 150: out[..., 3][lab == j] = 0
    ys, xs = np.where(out[..., 3] > 8)
    return out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def escalar(img, s):
    if abs(s - 1) < 1e-3: return img
    h, w = img.shape[:2]
    nw, nh = max(1, round(w * s)), max(1, round(h * s))
    # premultiplicar para no arrastrar color de los píxeles transparentes
    f = img.astype(np.float32); al = f[..., 3:4] / 255
    pre = np.concatenate([f[..., :3] * al, f[..., 3:4]], -1)
    interp = cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC
    r = cv2.resize(pre, (nw, nh), interpolation=interp)
    r = np.clip(r, 0, 255); a2 = r[..., 3:4]
    rgb = np.where(a2 > 0.5, r[..., :3] / np.maximum(a2 / 255, 1e-3), 0)
    return np.concatenate([np.clip(rgb, 0, 255), a2], -1).astype(np.uint8)

def normalizar(cuadros, s, modo, aviso):
    """Coloca cada cuadro en 450x525: cabeza centrada en x=225, pies en y=504 (o conserva el saltito en 'sitio')."""
    md = [medidas(c['img']) for c in cuadros]
    suelo = max(c['y0'] + m['bot'] for c, m in zip(cuadros, md))
    tol = 0.05 * max(m['h'] for m in md)
    salida = []
    for c, m in zip(cuadros, md):
        img = escalar(c['img'], s)
        ms = medidas(img)
        bot_src = c['y0'] + m['bot']
        lift = 0 if (modo == 'suelo' or suelo - bot_src <= tol) else (suelo - bot_src) * s
        cel = np.zeros((CH, CW, 4), np.uint8)
        ox = int(round(CW / 2 - ms['ancla']))
        oy = int(round(BASE - lift - ms['bot']))
        w0 = img.shape[1]
        if w0 <= CW and (ox < 0 or ox + w0 > CW): ox = min(max(ox, 0), CW - w0)
        if oy < 0: aviso.append(f'subido {-oy}px para que quepa'); oy = 0
        h, w = img.shape[:2]
        x0, y0 = max(ox, 0), max(oy, 0); x1, y1 = min(ox + w, CW), min(oy + h, CH)
        if x0 > ox or y0 > oy or x1 < ox + w or y1 < oy + h:
            perdido = img[..., 3].sum() - img[y0 - oy:y1 - oy, x0 - ox:x1 - ox, 3].sum()
            if perdido > 255 * 50: aviso.append(f'recortado {int(perdido/255)} px de borde (efectos) en un cuadro')
        cel[y0:y1, x0:x1] = img[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
        salida.append(cel)
    return salida

def segmentar_mixto(a, n):
    """Figuras que se tocan: los componentes completos van a la franja de su centro; sólo el
    componente que une dos figuras se corta por la columna más vacía."""
    al = a[..., 3] > 8; W = a.shape[1]; occ = al.sum(0)
    cortes = [0]
    for i in range(1, n):
        g = int(i * W / n); lo, hi = max(g - 90, 1), min(g + 90, W - 1)
        cortes.append(lo + int(np.argmin(occ[lo:hi])))
    cortes.append(W)
    lab, k = ndi.label(al, structure=np.ones((3, 3)))
    objs = ndi.find_objects(lab)
    anchos = [o[1].stop - o[1].start for o in objs if (o[0].stop - o[0].start) > 200]
    ancho_tip = np.median(anchos)
    dueño = np.full(a.shape[:2], -1, np.int32)
    for j, s in enumerate(objs, 1):
        m = lab[s] == j
        tiras = [i for i in range(n) if s[1].start < cortes[i + 1] and s[1].stop > cortes[i]]
        if len(tiras) > 1 and (s[1].stop - s[1].start) > 1.5 * ancho_tip:          # dos figuras pegadas: separar por cuenca (watershed)
            from skimage.segmentation import watershed
            marc = np.zeros(m.shape, np.int32)
            tiras = [i for i in tiras if s[1].start + 40 < (cortes[i] + cortes[i + 1]) / 2 < s[1].stop - 40]
            for i in tiras:
                c0 = (cortes[i] + cortes[i + 1]) / 2 - s[1].start
                x0, x1 = int(max(c0 - 60, 0)), int(min(c0 + 60, m.shape[1]))
                marc[:, x0:x1][m[:, x0:x1]] = i + 1
            dist = ndi.distance_transform_edt(m)
            ws = watershed(-dist, marc, mask=m)
            sub = dueño[s]; sub[m] = ws[m] - 1
        else:
            cx = (s[1].start + s[1].stop) / 2
            i = min(int(np.searchsorted(cortes, cx, side='right') - 1), n - 1)
            dueño[s][m] = i
    cs = []
    for i in range(n):
        f = a.copy(); f[..., 3] = np.where(dueño == i, f[..., 3], 0)
        ys, xs = np.where(f[..., 3] > 8)
        cs.append(dict(img=f[ys.min():ys.max() + 1, xs.min():xs.max() + 1], x0=xs.min(), y0=ys.min()))
    return cs
