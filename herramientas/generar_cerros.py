# Capas lejanas del desierto (montañas, cerros, lomas) y cielo, generadas a 2x para pantallas de alta densidad.
# Se repiten a los lados sin uniones visibles (el ruido es periódico).
# Uso: python3 herramientas/generar_cerros.py
import os
import numpy as np
from PIL import Image, ImageFilter

S = 2
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img', 'escenarios') + '/'

def ruido_periodico(W, octavas, amp, semilla):
    r = np.random.default_rng(semilla); x = np.arange(W) / W * 2 * np.pi; y = np.zeros(W)
    for f, a in octavas:
        for k in range(3):
            y += a / (k + 1) * np.sin(f * (k + 1) * x + r.uniform(0, 6.28))
    return y * amp

def hex2(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)

def ruido_suave(H, W, sigma, semilla):
    """Ruido pictórico (no de píxel): suave y repetible a los lados."""
    r = np.random.default_rng(semilla); f = np.fft.fft2(r.normal(size=(H, W)))
    ky = np.fft.fftfreq(H)[:, None]; kx = np.fft.fftfreq(W)[None, :]
    f *= np.exp(-((kx * sigma) ** 2 + (ky * sigma) ** 2) * 2); n = np.real(np.fft.ifft2(f)); return n / n.std()

def loma(Wl, Hl, base, alturas, arriba, abajo, luz, sombra, semilla, grano, estratos=0.0):
    W, H = Wl * S, Hl * S
    xs = np.arange(W) / S
    h = np.interp(xs, np.arange(Wl), alturas, period=Wl)          # alturas en unidades lógicas
    yy = np.arange(H)[:, None] / S
    cresta = base - h[None, :]
    cobertura = np.clip((yy - cresta) * S + 0.5, 0, 1)            # borde antialias a resolución completa
    t = np.clip((yy - cresta) / (Hl - cresta + 1e-6), 0, 1)
    col = hex2(arriba) * (1 - t[..., None]) + hex2(abajo) * t[..., None]
    pend = np.gradient(h)
    sp = np.clip(pend / (np.abs(pend).max() + 1e-6) * 1.6, -1, 1)[None, :, None]
    cerca = np.exp(-(yy - cresta) / 60.0)[..., None]
    col = col + (np.where(sp > 0, hex2(luz) - col, hex2(sombra) - col)) * np.abs(sp) * 0.55 * cerca
    if estratos:   # vetas de sedimento que siguen la forma del cerro
        v = np.sin((yy - cresta) * 0.35 + ruido_periodico(W, [(3, 1)], 2, semilla + 5)[None, :])
        col = col * (1 + v[..., None] * estratos * np.clip((yy - cresta) / 40, 0, 1)[..., None])
    col = col + ruido_suave(H, W, 1.2 * S, semilla)[..., None] * grano + ruido_suave(H, W, 6 * S, semilla + 1)[..., None] * grano * 0.8
    return Image.fromarray(np.dstack([np.clip(col, 0, 255), cobertura * 255]).astype(np.uint8), 'RGBA')

Wl = 2048
h = ruido_periodico(Wl, [(2, 1), (5, .45), (11, .18), (23, .07), (47, .03)], 38, 3) + np.abs(ruido_periodico(Wl, [(3, 1)], 40, 9))
loma(Wl, 300, 210, h + 50, '#b89aa8', '#d9bcae', '#d7c0c8', '#9f8597', 2, 2.5).save(OUT + 'montanas_lejanas.png')
h = ruido_periodico(Wl, [(3, 1), (7, .5), (15, .2), (37, .06), (71, .025)], 30, 5) + np.abs(ruido_periodico(Wl, [(2, 1)], 45, 11))
loma(Wl, 280, 190, h + 40, '#c99668', '#d8b48a', '#e8c296', '#9c6b4a', 4, 4, estratos=0.025).save(OUT + 'cerros_medios.png')
h = ruido_periodico(Wl, [(4, 1), (9, .4), (31, .08), (63, .03)], 14, 8)
loma(Wl, 200, 120, h + 30, '#d9b183', '#e6c79f', '#efd3ad', '#b48960', 6, 4.5, estratos=0.02).save(OUT + 'lomas_cercanas.png')
# cielo: degradado suave (alto suficiente para no mostrar escalones)
H = 1440; t = np.linspace(0, 1, H)[:, None]
arriba, medio, horiz = hex2('#3d86d1'), hex2('#7fb8e3'), hex2('#f4e2c4')
col = np.where(t < 0.6, arriba * (1 - t / 0.6) + medio * (t / 0.6), medio * (1 - (t - 0.6) / 0.4) + horiz * ((t - 0.6) / 0.4))
col = col + np.random.default_rng(1).normal(0, 0.6, (H, 1))   # tramado mínimo para evitar bandas
Image.fromarray(np.repeat(col[:, None, :], 16, axis=1).reshape(H, 16, 3).clip(0, 255).astype(np.uint8)).save(OUT + 'cielo.png')
print('capas lejanas a', S, 'x')

# Nubes pintadas a 4x (se marcan como texturas HD en el juego)
import math, random
import cairocffi as cairo
def nube(nombre, Wl, Hl, puffs, semilla, S=4):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, Wl * S, Hl * S); c = cairo.Context(s); c.scale(S, S)
    base = Hl * 0.8
    def forma():
        for (x, r) in puffs: c.new_sub_path(); c.arc(x, base - r * 0.55, r, 0, 2 * math.pi)
        x = puffs[0][0]
        while x < puffs[-1][0]:            # base redondeada continua (sin rectángulos)
            c.new_sub_path(); c.arc(x, base - 6, 12, 0, 2 * math.pi); x += 8
    # volumen único: degradado vertical blanco → gris azulado en la base
    forma(); c.set_fill_rule(cairo.FILL_RULE_WINDING)
    g = cairo.LinearGradient(0, base - max(r for _, r in puffs) * 1.5, 0, base + 8)
    g.add_color_stop_rgba(0, 1, 1, 1, 1); g.add_color_stop_rgba(0.6, 0.97, 0.98, 1, 1); g.add_color_stop_rgba(1, 0.74, 0.81, 0.91, 1)
    c.set_source(g); c.fill()
    # brillos suaves en cada bulto (luz desde arriba a la izquierda)
    c.set_operator(cairo.OPERATOR_ATOP)
    for (x, r) in puffs:
        y = base - r * 0.55
        h = cairo.RadialGradient(x - r * 0.3, y - r * 0.4, 0, x - r * 0.3, y - r * 0.4, r * 0.9)
        h.add_color_stop_rgba(0, 1, 1, 1, 0.9); h.add_color_stop_rgba(1, 1, 1, 1, 0)
        c.arc(x, y, r, 0, 2 * math.pi); c.set_source(h); c.fill()
        sh = cairo.RadialGradient(x + r * 0.4, y + r * 0.5, 0, x + r * 0.4, y + r * 0.5, r * 0.8)
        sh.add_color_stop_rgba(0, 0.7, 0.77, 0.88, 0.35); sh.add_color_stop_rgba(1, 0.7, 0.77, 0.88, 0)
        c.arc(x, y, r, 0, 2 * math.pi); c.set_source(sh); c.fill()
    img = Image.frombuffer('RGBA', (Wl * S, Hl * S), bytes(s.get_data()), 'raw', 'BGRA', 0, 1)
    a = np.array(img).astype(np.float32); al = np.maximum(a[..., 3:4], 1) / 255
    a[..., :3] = np.clip(a[..., :3] / al, 0, 255)
    vacio = a[..., 3] < 8
    a[vacio, 0], a[vacio, 1], a[vacio, 2] = 236, 242, 250   # evita el borde oscuro al suavizar
    img = Image.fromarray(a.astype(np.uint8), 'RGBA')
    img.putalpha(img.getchannel('A').filter(ImageFilter.GaussianBlur(S * 0.8)))
    img.save(OUT + nombre + '.png')
nube('nube_grande', 294, 107, [(40, 26), (78, 36), (122, 46), (170, 40), (212, 34), (252, 24)], 1)
nube('nube_chica', 219, 70, [(34, 18), (66, 26), (104, 30), (142, 24), (180, 16)], 2)
print('nubes HD')
