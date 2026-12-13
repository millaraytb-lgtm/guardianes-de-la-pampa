# Genera los recursos integrados del Mundo 1 (Estación Baquedano) con una perspectiva común.
# Todos comparten el mismo "plano de suelo": horizonte del patio en y=505, línea de caminata en y=600,
# borde inferior de la pantalla en y=720. Luz del sol desde arriba a la izquierda.
# Uso: python3 herramientas/generar_escenario_baquedano.py   (requiere: pip install cairocffi numpy pillow)
import math, random
import numpy as np
import cairocffi as cairo
from PIL import Image, ImageFilter

import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img', 'escenarios') + '/'
Y_FONDO, Y_PASO, Y_BASE = 470, 600, 720
KC = 0.16   # compresión vertical del plano del suelo (perspectiva)

def escala(y):
    """Factor de tamaño según la profundidad (1.0 en la línea de caminata)."""
    return 0.5 + (y - Y_FONDO) / (Y_PASO - Y_FONDO) * 0.5

def hexc(h, a=1.0):
    h = h.lstrip('#'); return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)

def lienzo(w, h, S=1):
    """Lienzo de w×h unidades lógicas dibujado a S× (2x o 3x) para pantallas de alta densidad."""
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, int(round(w * S)), int(round(h * S)))
    c = cairo.Context(s); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.scale(S, S)
    return s, c

# Composición: posición lógica (en el mundo) y escala de cada imagen recortada
import json
COMPOSICION = {}
def guardar(img, nombre, ox, oy, S, mostrar=1.0, recortar=True, carpeta=None):
    """Recorta el área transparente sobrante, guarda el PNG y anota dónde va en el mundo."""
    x0 = y0 = 0
    if recortar:
        caja = img.getchannel('A').point(lambda v: 255 if v > 2 else 0).getbbox()
        if caja:
            x0, y0 = max(0, caja[0] - 2), max(0, caja[1] - 2)
            img = img.crop((x0, y0, min(img.width, caja[2] + 2), min(img.height, caja[3] + 2)))
    img.save((carpeta or OUT) + nombre + '.png', compress_level=6)
    COMPOSICION[nombre] = {'x': round(ox + x0 / S * mostrar, 2), 'y': round(oy + y0 / S * mostrar, 2), 'escala': round(mostrar / S, 5)}
    return img

def escribir_composicion():
    ruta = OUT + 'composicion.json'
    try: previo = json.load(open(ruta))
    except Exception: previo = {}
    previo.update(COMPOSICION); json.dump(previo, open(ruta, 'w'), indent=1)

def a_pil(s):
    w, h = s.get_width(), s.get_height()
    buf = np.frombuffer(s.get_data(), np.uint8).reshape(h, s.get_stride() // 4, 4)[:, :w]
    b, g, r, a = [buf[..., i].astype(np.float32) for i in range(4)]
    al = np.maximum(a, 1) / 255
    rgba = np.dstack([r / al, g / al, b / al, a]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

def grano(img, fuerza=7, escala_ruido=2, semilla=0):
    """Textura pictórica: ruido suave multiplicativo para que todo comparta el mismo 'papel'."""
    a = np.array(img).astype(np.float32)
    rng = np.random.default_rng(semilla)
    n = rng.normal(0, 1, (a.shape[0] // escala_ruido + 1, a.shape[1] // escala_ruido + 1))
    n = np.array(Image.fromarray(((n * 40) + 128).clip(0, 255).astype(np.uint8)).resize((a.shape[1], a.shape[0]), Image.BILINEAR)).astype(np.float32)
    n = (n - 128) / 40
    a[..., :3] *= (1 + n[..., None] * fuerza / 100)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')

def poly(c, pts):
    c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.close_path()

def tono(col, k):
    return tuple(min(1, max(0, v * k)) for v in col[:3]) + (col[3],)

# ---------------------------------------------------------------- terreno (plano continuo)
def terreno(S=2):
    Wl, Hl = 1024, Y_BASE - Y_FONDO  # 250 unidades lógicas
    W, H = Wl * S, Hl * S
    yy = np.arange(H)[:, None] / S + Y_FONDO
    t = ((yy - Y_FONDO) / Hl)[..., None] * np.ones((1, W, 1))
    lejos, cerca = np.array([233, 210, 176.]), np.array([205, 158, 108.])
    col = lejos * (1 - t) + cerca * t
    # ruido tileable (FFT) con detalle que crece hacia adelante
    def tn(scale, seed):
        r = np.random.default_rng(seed); f = np.fft.fft2(r.normal(size=(H, W)))
        ky = np.fft.fftfreq(H)[:, None]; kx = np.fft.fftfreq(W)[None, :]
        f *= np.exp(-((kx * scale * S) ** 2 + (ky * scale * 3 * S) ** 2)); n = np.real(np.fft.ifft2(f)); return n / n.std()
    col += tn(30, 1)[..., None] * 6 + tn(6, 2)[..., None] * (2 + 6 * t)
    img = Image.fromarray(np.dstack([col.clip(0, 255), np.full((H, W), 255.)]).astype(np.uint8), 'RGBA')
    s, c = lienzo(Wl, Hl, S); W, H = Wl, Hl
    rng = random.Random(3)
    for _ in range(900):  # piedrecillas y caliche, más pequeñas al fondo
        y = rng.uniform(4, H); k = escala(y + Y_FONDO); x = rng.uniform(0, W)
        r = rng.uniform(1.2, 4.5) * k * k
        base = rng.choice(['#a77c55', '#c9a37c', '#8f6a4a', '#efdcbc', '#b48960'])
        for dx in (-W, 0, W):
            c.save(); c.translate(x + dx, y); c.scale(1, 0.55)
            c.arc(0, 0, r, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*hexc(base, 0.85)); c.fill()
            c.save(); c.translate(x + dx + r * 0.3, y + r * 0.35); c.scale(1, 0.4)
            c.arc(0, 0, r, 0, math.pi); c.restore(); c.set_source_rgba(0.25, 0.15, 0.08, 0.18); c.fill()
    for _ in range(40):  # huellas suaves de tierra compactada
        y = rng.uniform(20, H); x = rng.uniform(0, W); w = rng.uniform(60, 220) * escala(y + Y_FONDO)
        for dx in (-W, 0, W):
            c.save(); c.translate(x + dx, y); c.scale(1, 0.12); c.arc(0, 0, w, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*hexc(rng.choice(['#e8d2ae', '#b8916a']), 0.18)); c.fill()
    capa = a_pil(s); img.alpha_composite(capa)
    # borde superior difuminado para fundirse con las lomas (sin línea de corte)
    a = np.array(img); fade = np.clip(np.arange(H * S) / (26.0 * S), 0, 1) ** 1.3
    a[..., 3] = (a[..., 3] * fade[:, None]).astype(np.uint8)
    guardar(Image.fromarray(a), 'terreno', 0, Y_FONDO, S, recortar=False)

# ---------------------------------------------------------------- vía principal (vista en perspectiva)
VIA_Y = 584          # posición del mosaico de vía
RIEL_LEJ, RIEL_CER = 591, 607
def dibujar_durmiente(c, x, y_lej, y_cer, ancho, semilla):
    rng = random.Random(semilla)
    sk = rng.uniform(-1.5, 1.5)
    pts = [(x - ancho * 0.42 + sk, y_lej - 5), (x + ancho * 0.42 + sk, y_lej - 5), (x + ancho * 0.5, y_cer + 6), (x - ancho * 0.5, y_cer + 6)]
    poly(c, pts); c.set_source_rgba(*hexc(rng.choice(['#6b4a30', '#73502f', '#5e4029']))); c.fill_preserve()
    c.set_source_rgba(0.18, 0.11, 0.06, 0.9); c.set_line_width(1.2); c.stroke()
    c.move_to(x - ancho * 0.4, y_lej - 3); c.line_to(x + ancho * 0.4, y_lej - 3); c.set_source_rgba(0.9, 0.7, 0.5, 0.25); c.set_line_width(1.5); c.stroke()

def dibujar_riel(c, pts, grosor=4.0):
    for w, col in [(grosor + 2.5, (0.2, 0.17, 0.15, 0.95)), (grosor, hexc('#7d838a')), (1.6, hexc('#d9dde0'))]:
        c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        c.set_line_width(w); c.set_source_rgba(*col); c.stroke()

def via(S=3):
    W, H = 256, 44
    s, c = lienzo(W, H, S)
    # balasto (ripio) bajo la vía
    c.rectangle(0, 2, W, H - 6); g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgba(0, *hexc('#c2a789', 0)); g.add_color_stop_rgba(0.2, *hexc('#b49a7e', 0.85)); g.add_color_stop_rgba(0.85, *hexc('#a58a6d', 0.85)); g.add_color_stop_rgba(1, *hexc('#a58a6d', 0))
    c.set_source(g); c.fill()
    rng = random.Random(5)
    for _ in range(260):
        x, y = rng.uniform(0, W), rng.uniform(6, H - 6); r = rng.uniform(0.8, 2.2)
        c.arc(x, y, r, 0, 2 * math.pi); c.set_source_rgba(*hexc(rng.choice(['#8d7660', '#d8c4a8', '#9e8770']), 0.8)); c.fill()
    yl, yc = RIEL_LEJ - VIA_Y, RIEL_CER - VIA_Y
    for i in range(8):
        dibujar_durmiente(c, i * 32 + 16, yl, yc, 20, i)
    for y in (yl, yc):
        dibujar_riel(c, [(-2, y), (W + 2, y)], 4.2 if y == yc else 3.6)
    guardar(grano(a_pil(s), 5, 2 * S, 7), 'via', 0, VIA_Y, S, recortar=False)

# ---------------------------------------------------------------- foso que se cruza en la plataforma
def foso():
    W, H = 700, Y_BASE - 580   # x 3125..3825, y 580..720
    x0 = 25; x1 = x0 + 650     # bordes del foso (3150 y 3800)
    S = 3
    s, c = lienzo(W, H, S)
    top = RIEL_LEJ - 580 - 6   # borde lejano del foso
    # pared del fondo (iluminada), piso y paredes laterales en perspectiva
    poly(c, [(x0, top), (x1, top), (x1 - 20, top + 58), (x0 + 20, top + 58)])
    g = cairo.LinearGradient(0, top, 0, top + 58); g.add_color_stop_rgba(0, *hexc('#b9966c')); g.add_color_stop_rgba(1, *hexc('#8e6c4a'))
    c.set_source(g); c.fill()
    for i in range(14):  # hiladas de piedra
        y = top + 6 + i * 4.2; c.move_to(x0 + 6, y); c.line_to(x1 - 6, y); c.set_source_rgba(0.35, 0.22, 0.12, 0.12); c.set_line_width(1); c.stroke()
    poly(c, [(x0 + 20, top + 58), (x1 - 20, top + 58), (x1, H + 2), (x0, H + 2)])
    g = cairo.LinearGradient(0, top + 58, 0, H); g.add_color_stop_rgba(0, *hexc('#6f5038')); g.add_color_stop_rgba(1, *hexc('#8a6848'))
    c.set_source(g); c.fill()
    poly(c, [(x0, top), (x0 + 20, top + 58), (x0, H + 2)]); c.set_source_rgba(*hexc('#a07c55')); c.fill()      # pared izq. (recibe luz)
    poly(c, [(x1, top), (x1 - 20, top + 58), (x1, H + 2)]); c.set_source_rgba(*hexc('#5c412c')); c.fill()      # pared der. (sombra)
    # sombra de la pared lejana sobre el piso
    poly(c, [(x0 + 20, top + 58), (x1 - 20, top + 58), (x1 - 14, top + 78), (x0 + 26, top + 78)]); c.set_source_rgba(0.15, 0.08, 0.03, 0.35); c.fill()
    # borde de piedra (coronamiento) alrededor
    for (a, b) in [((x0 - 6, top - 3), (x1 + 6, top - 3))]:
        c.move_to(*a); c.line_to(*b); c.set_line_width(6); c.set_source_rgba(*hexc('#d7c3a2')); c.stroke()
    for x in (x0 - 2, x1 + 2):
        c.move_to(x, top - 3); c.line_to(x, H + 2); c.set_line_width(5); c.set_source_rgba(*hexc('#cdb796')); c.stroke()
    # vigas de acero bajo cada riel que cruzan el foso
    for y, alto in ((RIEL_LEJ - 580, 12), (RIEL_CER - 580, 16)):
        poly(c, [(x0 - 8, y), (x1 + 8, y), (x1 + 8, y + alto), (x0 - 8, y + alto)])
        c.set_source_rgba(*hexc('#4a4744')); c.fill_preserve(); c.set_source_rgba(0.1, 0.1, 0.1, 1); c.set_line_width(1.2); c.stroke()
        for xx in range(x0, x1, 26):  # remaches
            c.arc(xx + 8, y + alto / 2, 1.3, 0, 2 * math.pi); c.set_source_rgba(0.7, 0.68, 0.64, 0.8); c.fill()
    for y in (RIEL_LEJ - 580, RIEL_CER - 580):
        dibujar_riel(c, [(-2, y), (W + 2, y)], 4)
    guardar(grano(a_pil(s), 6, 2 * S, 9), 'foso', 3125, 580, S)

# ---------------------------------------------------------------- Casa de Máquinas (fachada curva) + tornamesa
CX = 5250            # centro del conjunto en el mundo
CW, OX = 2600, CX - 1300
OY, CH = 40, Y_BASE - 40
R_ARCO = 950
TH_PUERTA = 0.066; PASO = 0.17; N = 7
FONDO_CASA = 498
def base_y(th): return FONDO_CASA + 120 * (1 - math.cos(th))
def fz(th): return escala(base_y(th)) / escala(FONDO_CASA)
def P(th, h):
    return (CX + R_ARCO * math.sin(th) - OX, base_y(th) - h * fz(th) - OY)
def curva(th_a, th_b, h, n=40):
    return [P(th_a + (th_b - th_a) * i / n, h) for i in range(n + 1)]

H_PUERTA, H_MURO, H_ALERO, H_TECHO, H_LINT = 225, 262, 274, 300, 325
TH_FIN = (N // 2) * PASO + TH_PUERTA + 0.055
CPIT, RX, RY = (CX - OX, 550 - OY), 285, 34

def luz(th): return 1 + 0.11 * math.sin(th)  # el lado derecho mira hacia el sol (izquierda)

def casa(S=3):
    s, c = lienzo(CW, CH, S)
    rng = random.Random(11)
    madera = hexc('#c4a27a'); madera_osc = hexc('#9b7652'); contorno = (0.24, 0.14, 0.07, 1)
    # sombra de contacto en el suelo
    pts = curva(-TH_FIN - 0.02, TH_FIN + 0.02, -2) + curva(TH_FIN + 0.02, -TH_FIN - 0.02, -16)[::1]
    poly(c, curva(-TH_FIN, TH_FIN, 0) + [P(TH_FIN + 0.03, -14)] + curva(TH_FIN, -TH_FIN, -12)[1:] + [P(-TH_FIN - 0.03, -14)])
    c.set_source_rgba(0.25, 0.13, 0.05, 0.28); c.fill()
    # techo de calamina y lucarna (monitor) con ventanillas
    poly(c, curva(-TH_FIN - 0.02, TH_FIN + 0.02, H_ALERO) + curva(TH_FIN - 0.035, -TH_FIN + 0.035, H_TECHO))
    g = cairo.LinearGradient(0, P(0, H_TECHO)[1], 0, P(0, H_ALERO)[1]); g.add_color_stop_rgba(0, *hexc('#8e8a86')); g.add_color_stop_rgba(1, *hexc('#a9a39b'))
    c.set_source(g); c.fill_preserve(); c.set_source_rgba(*contorno); c.set_line_width(2); c.stroke()
    th = -TH_FIN - 0.01
    while th < TH_FIN + 0.01:  # ondas de la calamina (se acortan en los faldones de los extremos)
        tt = max(-TH_FIN + 0.035, min(TH_FIN - 0.035, th))
        a, b = P(th, H_ALERO), P(tt, H_TECHO if abs(th) <= TH_FIN - 0.035 else H_ALERO + (H_TECHO - H_ALERO) * max(0, 1 - (abs(th) - (TH_FIN - 0.035)) / 0.055)); c.move_to(*a); c.line_to(*b)
        c.set_source_rgba(0.35, 0.33, 0.31, 0.35); c.set_line_width(1); c.stroke(); th += 0.006
    poly(c, curva(-TH_FIN + 0.05, TH_FIN - 0.05, H_TECHO - 2) + curva(TH_FIN - 0.075, -TH_FIN + 0.075, H_LINT))
    c.set_source_rgba(*hexc('#b59a78')); c.fill_preserve(); c.set_source_rgba(*contorno); c.set_line_width(1.6); c.stroke()
    th = -TH_FIN + 0.07
    while th < TH_FIN - 0.085:  # ventanillas de la lucarna (reflejan el cielo)
        q = [P(th, H_TECHO + 5), P(th + 0.016, H_TECHO + 5), P(th + 0.016, H_LINT - 4), P(th, H_LINT - 4)]
        poly(c, q); c.set_source_rgba(*hexc(rng.choice(['#5d6b73', '#46535b', '#7a8a92']))); c.fill(); th += 0.026
    poly(c, curva(-TH_FIN + 0.07, TH_FIN - 0.07, H_LINT) + curva(TH_FIN - 0.085, -TH_FIN + 0.085, H_LINT + 7))
    c.set_source_rgba(*hexc('#7b736b')); c.fill()
    # muro de tablas
    poly(c, curva(-TH_FIN, TH_FIN, 0) + curva(TH_FIN, -TH_FIN, H_MURO))
    c.set_source_rgba(*madera); c.fill()
    th = -TH_FIN
    while th < TH_FIN:  # tablas verticales con variación de tono e iluminación según la curva
        w = 0.0085; k = luz(th) * rng.uniform(0.9, 1.06)
        poly(c, [P(th, 0), P(th + w, 0), P(th + w, H_MURO), P(th, H_MURO)])
        c.set_source_rgba(*tono(madera, k)); c.fill()
        a, b = P(th, 0), P(th, H_MURO); c.move_to(*a); c.line_to(*b); c.set_source_rgba(0.35, 0.22, 0.12, 0.35); c.set_line_width(0.9); c.stroke()
        th += w
    # sombra del alero sobre el muro
    poly(c, curva(-TH_FIN, TH_FIN, H_MURO) + curva(TH_FIN, -TH_FIN, H_MURO - 34))
    g = cairo.LinearGradient(0, P(0, H_MURO)[1], 0, P(0, H_MURO - 34)[1]); g.add_color_stop_rgba(0, 0.2, 0.1, 0.04, 0.45); g.add_color_stop_rgba(1, 0.2, 0.1, 0.04, 0)
    c.set_source(g); c.fill()
    # alero (tapa de borde)
    poly(c, curva(-TH_FIN - 0.02, TH_FIN + 0.02, H_MURO - 2) + curva(TH_FIN + 0.02, -TH_FIN - 0.02, H_ALERO))
    c.set_source_rgba(*hexc('#6e4b2e')); c.fill_preserve(); c.set_source_rgba(*contorno); c.set_line_width(1.6); c.stroke()
    # puertas con remate octogonal (como en la foto real) e interiores oscuros sin locomotoras inventadas
    for i in range(-(N // 2), N // 2 + 1):
        t0 = i * PASO; a, b = t0 - TH_PUERTA, t0 + TH_PUERTA; d = (b - a) * 0.22
        contorno_p = [P(a, 0), P(a, H_PUERTA - 38), P(a + d, H_PUERTA), P(b - d, H_PUERTA), P(b, H_PUERTA - 38), P(b, 0)]
        # marco
        poly(c, [(x - 0, y) for x, y in contorno_p]); c.set_source_rgba(*hexc('#7a5634')); c.set_line_width(16 * fz(t0)); c.stroke()
        poly(c, contorno_p)
        y_top, y_bot = P(t0, H_PUERTA)[1], P(t0, 0)[1]
        g = cairo.LinearGradient(0, y_top, 0, y_bot); g.add_color_stop_rgba(0, *hexc('#1d1410')); g.add_color_stop_rgba(0.75, *hexc('#2c2018')); g.add_color_stop_rgba(1, *hexc('#3b2c20'))
        c.set_source(g); c.fill()
        # ventanas del muro trasero del galpón (luz que entra)
        for k in (-1, 1):
            q = [P(t0 + k * 0.022 - 0.011, 120), P(t0 + k * 0.022 + 0.011, 120), P(t0 + k * 0.022 + 0.011, 160), P(t0 + k * 0.022 - 0.011, 160)]
            poly(c, q); c.set_source_rgba(*hexc('#d9b98a', 0.28)); c.fill()
            c.move_to((q[0][0]+q[1][0])/2, q[0][1]); c.line_to((q[2][0]+q[3][0])/2, q[2][1]); c.set_source_rgba(0.1,0.07,0.05,0.5); c.set_line_width(1.2); c.stroke()
        # rieles que entran al galpón (se pierden en la penumbra)
        for k in (-1, 1):
            p1 = P(t0 + k * 0.028, 0); p2 = P(t0 + k * 0.012, 55)
            c.move_to(*p1); c.line_to(*p2); c.set_source_rgba(0.55, 0.55, 0.55, 0.35); c.set_line_width(2.5 * fz(t0)); c.stroke()
        poly(c, contorno_p); c.set_source_rgba(*contorno); c.set_line_width(2); c.stroke()
    # pilares entre puertas (bisel iluminado a la izquierda)
    for i in range(-(N // 2) - 1, N // 2 + 1):
        a = i * PASO + TH_PUERTA + 0.006; b = (i + 1) * PASO - TH_PUERTA - 0.006
        if i == -(N // 2) - 1: a = -TH_FIN
        if i == N // 2: b = TH_FIN
        poly(c, [P(a, 0), P(b, 0), P(b, H_MURO - 4), P(a, H_MURO - 4)])
        c.set_source_rgba(*tono(madera_osc, luz((a + b) / 2))); c.fill()
        poly(c, [P(a, 0), P(a + 0.006, 0), P(a + 0.006, H_MURO - 4), P(a, H_MURO - 4)]); c.set_source_rgba(1, 0.92, 0.75, 0.3); c.fill()
        poly(c, [P(b - 0.005, 0), P(b, 0), P(b, H_MURO - 4), P(b - 0.005, H_MURO - 4)]); c.set_source_rgba(0.2, 0.1, 0.05, 0.35); c.fill()
    # esquinas: pilastras de remate con zócalo de piedra (el edificio termina, no se corta)
    for sg in (-1, 1):
        a, b = (sg * TH_FIN - 0.024, sg * TH_FIN) if sg > 0 else (sg * TH_FIN, sg * TH_FIN + 0.024)
        poly(c, [P(a, 0), P(b, 0), P(b, H_MURO), P(a, H_MURO)]); c.set_source_rgba(*tono(madera_osc, 0.82 if sg < 0 else 1.05)); c.fill_preserve()
        c.set_source_rgba(*contorno); c.set_line_width(1.6); c.stroke()
        poly(c, [P(a - 0.006, 0), P(b + 0.006, 0), P(b + 0.006, 26), P(a - 0.006, 26)]); c.set_source_rgba(*hexc('#cfc3ae')); c.fill_preserve()
        c.set_source_rgba(*contorno); c.set_line_width(1.4); c.stroke()
    # dintel continuo sobre las puertas
    poly(c, curva(-TH_FIN, TH_FIN, H_PUERTA + 14) + curva(TH_FIN, -TH_FIN, H_PUERTA + 30))
    c.set_source_rgba(*hexc('#8a6440')); c.fill_preserve(); c.set_source_rgba(*contorno); c.set_line_width(1.2); c.stroke()
    # contorno del edificio y suciedad/polvo en la base para fundirlo con el patio
    poly(c, curva(-TH_FIN, TH_FIN, 0) + curva(TH_FIN, -TH_FIN, H_MURO)); c.set_source_rgba(*contorno); c.set_line_width(2.4); c.stroke()
    poly(c, curva(-TH_FIN, TH_FIN, 0) + curva(TH_FIN, -TH_FIN, 18))
    g = cairo.LinearGradient(0, P(0, 0)[1], 0, P(0, 18)[1]); g.add_color_stop_rgba(0, *hexc('#d9b88d', 0.4)); g.add_color_stop_rgba(1, *hexc('#d9b88d', 0))
    c.set_source(g); c.fill()
    img = grano(a_pil(s), 8, 2 * S, 13)
    # bruma atmosférica leve (el edificio está más lejos que el personaje)
    a = np.array(img).astype(np.float32); bruma = np.array([238, 222, 200.])
    a[..., :3] = a[..., :3] * 0.9 + bruma * 0.1
    guardar(Image.fromarray(a.clip(0, 255).astype(np.uint8)), 'casa_maquinas_frente', OX, OY, S)

def elipse(c, cx, cy, rx, ry):
    c.save(); c.translate(cx, cy); c.scale(rx, ry); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()

def tornamesa(S=2):
    s, c = lienzo(CW, CH, S)
    cx, cy = CPIT
    contorno = (0.24, 0.14, 0.07, 1)
    # rieles radiales desde la tornamesa hasta cada puerta, con durmientes perpendiculares EN EL PLANO del suelo
    def perp_plano(dx, dy):
        px, py = dx, dy / KC; n = math.hypot(px, py); px, py = px / n, py / n
        return -py, px * KC        # perpendicular en el plano, proyectada a pantalla
    def via_recta(x0, y0, x1, y1, desvanecer=0):
        pasos = max(6, int(math.hypot(x1 - x0, (y1 - y0) / KC) / 26))
        qx, qy = perp_plano(x1 - x0, y1 - y0)
        def lado(f, sg, extra=1.0):
            x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f; g = 52 * escala(y + OY) * extra
            return (x + qx * sg * g, y + qy * sg * g)
        poly(c, [lado(f / 20, -1, 1.6) for f in range(21)] + [lado(f / 20, 1, 1.6) for f in range(20, -1, -1)])
        c.set_source_rgba(*hexc('#b49a7e', 0.7)); c.fill()
        for k in range(pasos + 1):
            f = k / pasos; a1, a2 = lado(f, -1, 1.35), lado(f, 1, 1.35)
            c.move_to(*a1); c.line_to(*a2); c.set_source_rgba(*hexc('#5e4029')); c.set_line_width(max(1.6, 5.5 * escala(a1[1] + OY) * 0.8)); c.stroke()
        for sg in (-1, 1): dibujar_riel(c, [lado(f / 20, sg) for f in range(21)], 2.4 + 1.4 * escala(y1 + OY))
    for i in range(-(N // 2), N // 2 + 1):
        t0 = i * PASO
        bx, by = P(t0, 0)
        cx_, cy_ = CPIT
        dx, dy = cx_ - bx, cy_ - by; L = math.hypot(dx, dy)
        tt = L
        for k in range(600):
            px_, py_ = bx + dx * k / 600, by + dy * k / 600
            if ((px_ - cx_) / (RX + 8)) ** 2 + ((py_ - cy_) / (RY + 3)) ** 2 <= 1: tt = k / 600; break
        via_recta(bx, by + 2, bx + dx * tt, by + dy * tt)
    # vía de acceso que une la tornamesa con la vía principal (curva suave, gana trocha al acercarse)
    # vía de acceso: sale de la tornamesa hacia el frente y se une a la vía principal (a la izquierda)
    PHI = math.radians(196)          # orientación del puente en el plano
    ex = cx + math.cos(PHI) * RX; ey = cy - math.sin(PHI) * RY
    pts_l, pts_c = [], []
    x_fin = ex - 620
    for k in range(61):
        f = k / 60; e = (1 - math.cos(math.pi * f)) / 2
        x = ex + (x_fin - ex) * f
        ymid = ey + ((RIEL_LEJ + RIEL_CER) / 2 - OY - ey) * e
        half = (7 + (8 - 7) * e) * (1 + e)
        pts_l.append((x, ymid - half)); pts_c.append((x, ymid + half))
    poly(c, [(x, y - 5) for x, y in pts_l] + [(x, y + 6) for x, y in pts_c][::-1]); c.set_source_rgba(*hexc('#b49a7e', 0.75)); c.fill()
    for k in range(1, 61, 3):
        (x1, y1), (x2, y2) = pts_l[k], pts_c[k]
        poly(c, [(x1 - 4, y1 - 4), (x1 + 4, y1 - 4), (x2 + 6, y2 + 5), (x2 - 6, y2 + 5)]); c.set_source_rgba(*hexc('#654530')); c.fill()
    dibujar_riel(c, pts_l, 3.0); dibujar_riel(c, pts_c, 3.6)
    # foso de la tornamesa: empotrado en el suelo, con coronamiento de piedra
    elipse(c, cx, cy + 3, RX + 22, RY + 9); c.set_source_rgba(0.3, 0.17, 0.07, 0.22); c.fill()   # polvo/sombra alrededor
    c.save(); elipse(c, cx, cy, RX, RY); c.clip()
    c.rectangle(cx - RX - 5, cy - RY - 5, 2 * RX + 10, 2 * RY + 10)
    g = cairo.LinearGradient(0, cy - RY, 0, cy); g.add_color_stop_rgba(0, *hexc('#c2ab8a')); g.add_color_stop_rgba(1, *hexc('#8f7a60'))
    c.set_source(g); c.fill()                                   # pared interior lejana (iluminada)
    for k in range(6):
        elipse(c, cx, cy + 4 + k * 3.4, RX, RY); c.set_source_rgba(0.35, 0.25, 0.15, 0.12); c.set_line_width(1); c.stroke()
    elipse(c, cx, cy + 20, RX, RY)
    g = cairo.LinearGradient(0, cy - 10, 0, cy + RY); g.add_color_stop_rgba(0, *hexc('#8d7558')); g.add_color_stop_rgba(1, *hexc('#a58d6c'))
    c.set_source(g); c.fill()                                   # piso del foso
    elipse(c, cx, cy + 20, RX - 22, RY - 4); c.set_source_rgba(*hexc('#5b5a58')); c.set_line_width(3.5); c.stroke()   # riel circular
    elipse(c, cx, cy + 20, RX - 22, RY - 4); c.set_source_rgba(*hexc('#c9ccd0')); c.set_line_width(1.2); c.stroke()
    elipse(c, cx, cy + 20, RX, RY); c.set_source_rgba(0.18, 0.1, 0.04, 0.25); c.set_line_width(8); c.stroke()   # sombra al pie del muro
    # puente giratorio: viga de acero "vientre de pez" alineada con la vía de acceso
    ux, uy = math.cos(PHI) * (RX - 12), -math.sin(PHI) * (RY - 3)
    A_, B_ = (cx + ux, cy + uy - 6), (cx - ux, cy - uy - 6)
    def lerp(f, dy=0): return (A_[0] + (B_[0] - A_[0]) * f, A_[1] + (B_[1] - A_[1]) * f + dy)
    poly(c, [lerp(k / 30, 0) for k in range(31)] + [lerp(1 - k / 30, 14 + 12 * math.sin(math.pi * (1 - k / 30))) for k in range(31)])
    g = cairo.LinearGradient(0, cy - 6, 0, cy + 22); g.add_color_stop_rgba(0, *hexc('#55524f')); g.add_color_stop_rgba(1, *hexc('#2f2d2b'))
    c.set_source(g); c.fill_preserve(); c.set_source_rgba(0.1, 0.09, 0.08, 1); c.set_line_width(1.4); c.stroke()
    for k in range(1, 30):
        p0, p1 = lerp(k / 30, 3), lerp(k / 30, 13 + 11 * math.sin(math.pi * k / 30))
        c.move_to(*p0); c.line_to(*p1); c.set_source_rgba(0.62, 0.6, 0.57, 0.45); c.set_line_width(1); c.stroke()
    for f in (0.02, 0.98):
        x, y = lerp(f, 24); c.arc(x, y, 5, 0, 2 * math.pi); c.set_source_rgba(*hexc('#3a3836')); c.fill()
    poly(c, [lerp(0, -5), lerp(1, -5), lerp(1, 3), lerp(0, 3)]); c.set_source_rgba(*hexc('#6b4a30')); c.fill()
    for k in range(0, 58):
        a1, a2 = lerp(k / 58, -5), lerp(k / 58 + 0.008, 3)
        poly(c, [a1, (a1[0] + 5, a1[1]), (a2[0] + 5, a2[1]), a2]); c.set_source_rgba(*hexc('#7d5838')); c.fill()
    dibujar_riel(c, [lerp(0, -4), lerp(1, -4)], 3.0); dibujar_riel(c, [lerp(0, 3), lerp(1, 3)], 3.4)
    top = cy - 6
    c.arc(cx, top + 4, 7, 0, 2 * math.pi); c.set_source_rgba(*hexc('#3e3b38')); c.fill()    # pivote central
    c.restore()
    # coronamiento de piedra del borde
    elipse(c, cx, cy, RX + 1, RY + 1); c.set_source_rgba(*hexc('#d8c8ad')); c.set_line_width(7); c.stroke()
    elipse(c, cx, cy, RX + 5, RY + 3); c.set_source_rgba(*contorno[:3], 0.65); c.set_line_width(1.5); c.stroke()
    elipse(c, cx, cy, RX - 3, RY - 2); c.set_source_rgba(0.3, 0.2, 0.1, 0.5); c.set_line_width(1.2); c.stroke()
    guardar(grano(a_pil(s), 6, 2 * S, 17), 'tornamesa_patio', OX, OY, S)

# ---------------------------------------------------------------- estanque de agua (fiel a la foto: acero remachado, estructura metálica, bases de concreto)
def estanque(S=3, mostrar=0.92, x_mundo=1450, y_base=542):
    W, H = 470, 560
    s, c = lienzo(W, H, S)
    cx, base = W / 2, H - 18
    oscuro = (0.2, 0.12, 0.07, 1)
    c.save(); c.translate(cx + 10, base + 2); c.scale(1, 0.16); c.arc(0, 0, 190, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(0.25, 0.13, 0.05, 0.28); c.fill()
    pies_atras = [cx - 118, cx - 40, cx + 40, cx + 118]
    pies_frente = [cx - 150, cx - 52, cx + 52, cx + 150]
    y_plat = base - 270
    def pedestal(x, y, k):
        w, h = 34 * k, 40 * k
        poly(c, [(x - w / 2, y), (x + w / 2, y), (x + w / 2, y - h), (x - w / 2, y - h)]); c.set_source_rgba(*hexc('#cfc6b6')); c.fill_preserve()
        c.set_source_rgba(*oscuro); c.set_line_width(1.5); c.stroke()
        poly(c, [(x + w / 2 - 7 * k, y), (x + w / 2, y), (x + w / 2, y - h), (x + w / 2 - 7 * k, y - h)]); c.set_source_rgba(0.45, 0.4, 0.35, 0.5); c.fill()
        poly(c, [(x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2 - 4, y - h - 6 * k), (x - w / 2 + 4, y - h - 6 * k)]); c.set_source_rgba(*hexc('#e4ddd0')); c.fill()
    def columna(x0, y0, x1, y1, w, col):
        c.move_to(x0, y0); c.line_to(x1, y1); c.set_source_rgba(*oscuro); c.set_line_width(w + 2); c.stroke()
        c.move_to(x0, y0); c.line_to(x1, y1); c.set_source_rgba(*col); c.set_line_width(w); c.stroke()
    acero_a, acero_f = hexc('#6a4a36'), hexc('#7d5a40')
    # estructura trasera (más pequeña y apagada)
    for x in pies_atras: pedestal(x, base - 22, 0.8)
    for i, x in enumerate(pies_atras):
        columna(x, base - 58, cx + (x - cx) * 0.72, y_plat + 6, 7, acero_a)
    # estructura delantera: columnas inclinadas, travesaños y cruces en X
    tops = [cx + (x - cx) * 0.7 for x in pies_frente]
    niveles = [0, 0.36, 0.7, 1.0]
    def en(i, f):
        x0, y0 = pies_frente[i], base - 42; x1, y1 = tops[i], y_plat + 10
        return (x0 + (x1 - x0) * f, y0 + (y1 - y0) * f)
    for i in range(3):
        for k in range(3):
            a, b = en(i, niveles[k]), en(i + 1, niveles[k + 1]); columna(*a, *b, 3.5, acero_f)
            a, b = en(i + 1, niveles[k]), en(i, niveles[k + 1]); columna(*a, *b, 3.5, acero_f)
        for k in range(1, 4):
            a, b = en(i, niveles[k]), en(i + 1, niveles[k]); columna(*a, *b, 5, acero_f)
    for i in range(4):
        a, b = en(i, 0), en(i, 1); columna(*a, *b, 9, hexc('#8a6446'))
        c.move_to(a[0] - 3, a[1]); c.line_to(b[0] - 3, b[1]); c.set_source_rgba(1, 0.85, 0.65, 0.3); c.set_line_width(2); c.stroke()
    for x in pies_frente: pedestal(x, base, 1)
    # escala lateral izquierda
    for xo in (-6, 6):
        c.move_to(pies_frente[0] - 34 + xo, base - 4); c.line_to(tops[0] - 40 + xo, y_plat + 2); c.set_source_rgba(*hexc('#4f3a2c')); c.set_line_width(3); c.stroke()
    for k in range(1, 22):
        f = k / 22; xa = pies_frente[0] - 40 + (tops[0] - pies_frente[0]) * f; ya = base - 4 + (y_plat + 2 - base + 4) * f
        c.move_to(xa, ya); c.line_to(xa + 12, ya); c.set_source_rgba(*hexc('#4f3a2c')); c.set_line_width(2); c.stroke()
    # plataforma con vigas radiales bajo el estanque
    poly(c, [(cx - 168, y_plat - 2), (cx + 168, y_plat - 2), (cx + 158, y_plat + 12), (cx - 158, y_plat + 12)])
    c.set_source_rgba(*hexc('#5b4232')); c.fill_preserve(); c.set_source_rgba(*oscuro); c.set_line_width(1.5); c.stroke()
    for k in range(-8, 9):
        c.move_to(cx + k * 19, y_plat + 12); c.line_to(cx + k * 20.5, y_plat - 2); c.set_source_rgba(0.82, 0.68, 0.52, 0.35); c.set_line_width(1.5); c.stroke()
    # cilindro de acero remachado y oxidado
    tw, th = 300, 165; tx0, ty1 = cx - tw / 2, y_plat - 2; ty0 = ty1 - th
    poly(c, [(tx0, ty0), (tx0 + tw, ty0), (tx0 + tw, ty1), (tx0, ty1)])
    g = cairo.LinearGradient(tx0, 0, tx0 + tw, 0)
    for f, col in [(0, '#6b3c22'), (0.22, '#b06a3c'), (0.4, '#a45f36'), (0.75, '#7a4428'), (1, '#4e2b18')]: g.add_color_stop_rgba(f, *hexc(col))
    c.set_source(g); c.fill()
    rng = random.Random(21)
    for _ in range(160):  # manchas de óxido
        x, y = rng.uniform(tx0 + 6, tx0 + tw - 6), rng.uniform(ty0 + 6, ty1 - 6)
        elipse(c, x, y, rng.uniform(3, 18), rng.uniform(2, 9)); c.set_source_rgba(*hexc(rng.choice(['#5a301a', '#c27a45', '#8a4f2c', '#d39a63']), rng.uniform(0.12, 0.3))); c.fill()
    for y in (ty0 + 52, ty0 + 108):  # costuras horizontales con remaches
        c.move_to(tx0, y); c.line_to(tx0 + tw, y); c.set_source_rgba(0.25, 0.12, 0.05, 0.6); c.set_line_width(2); c.stroke()
        for x in range(int(tx0) + 6, int(tx0 + tw), 9):
            c.arc(x, y + 4, 1.4, 0, 2 * math.pi); c.set_source_rgba(0.95, 0.7, 0.5, 0.45); c.fill()
    for x in (tx0 + 70, tx0 + 160, tx0 + 245):
        c.move_to(x, ty0); c.line_to(x, ty1); c.set_source_rgba(0.25, 0.12, 0.05, 0.45); c.set_line_width(1.5); c.stroke()
    poly(c, [(tx0, ty0), (tx0 + tw, ty0), (tx0 + tw, ty1), (tx0, ty1)]); c.set_source_rgba(*oscuro); c.set_line_width(2.4); c.stroke()
    # tapa: borde superior visto levemente desde abajo
    elipse(c, cx, ty0, tw / 2 + 4, 9); c.set_source_rgba(*hexc('#5a321e')); c.fill_preserve(); c.set_source_rgba(*oscuro); c.set_line_width(2); c.stroke()
    img = grano(a_pil(s), 8, 2 * S, 23)
    a = np.array(img).astype(np.float32); a[..., :3] = a[..., :3] * 0.92 + np.array([238, 222, 200.]) * 0.08
    guardar(Image.fromarray(a.clip(0, 255).astype(np.uint8)), 'estanque_baquedano', x_mundo - W / 2 * mostrar, y_base - 542 * mostrar, S, mostrar)

# ---------------------------------------------------------------- desvío donde descansa la locomotora 3511
def desvio(loco_x, loco_yb, esc):
    """Vía diagonal en el plano del suelo, alineada con las ruedas de la ilustración de la locomotora."""
    (ax, ay), (bx, by) = (165, 304), (395, 260)
    def mundo(ix, iy): return (loco_x + (ix - 204) * esc, loco_yb + (iy - 349) * esc)
    A, B = mundo(ax, ay), mundo(bx, by)
    m = (B[1] - A[1]) / (B[0] - A[0])
    # se une a la vía principal (riel cercano) hacia la izquierda y se pierde en el patio a la derecha
    x_ini = A[0] - (RIEL_CER - A[1]) / m * -1
    x_ini = A[0] + (RIEL_CER - A[1]) / m
    x_fin = B[0] + 150
    W0 = int(x_ini) - 40; W1 = int(x_fin) + 40; Y0 = 480
    s, c = lienzo(W1 - W0, Y_BASE - Y0)
    def L(x, off=0):  # riel cercano (bajo las ruedas) y riel lejano desplazado hacia atrás
        y = A[1] + (x - A[0]) * m
        return (x - W0 + off * 0.6, y - Y0 - off)
    gauge = 11
    xs = [x_ini + (x_fin - x_ini) * k / 50 for k in range(51)]
    poly(c, [L(x, gauge + 6) for x in xs] + [L(x, -7) for x in xs][::-1]); c.set_source_rgba(*hexc('#b49a7e', 0.75)); c.fill()
    for x in xs[1::2]:
        p, q = L(x, gauge + 5), L(x, -6)
        poly(c, [(p[0] - 5, p[1]), (p[0] + 5, p[1]), (q[0] + 7, q[1]), (q[0] - 7, q[1])]); c.set_source_rgba(*hexc('#5e4029')); c.fill()
    dibujar_riel(c, [L(x, gauge) for x in xs], 3.2)
    dibujar_riel(c, [L(x, 0) for x in xs], 3.8)
    # sombra de contacto bajo la locomotora
    for k in range(30):
        f = k / 29; x = A[0] - 60 + (B[0] + 60 - A[0] + 60) * f
        p = L(x, 4); c.save(); c.translate(*p); c.scale(1, 0.25); c.arc(0, 0, 26, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(0.15, 0.08, 0.03, 0.045); c.fill()
    # fade suave en el extremo que se pierde en el patio
    img = grano(a_pil(s), 5, 2, 29); a = np.array(img)
    xf = np.arange(a.shape[1]); fade = np.clip((x_fin - W0 - xf) / 120 + 0.0, 0, 1)
    a[..., 3] = (a[..., 3] * fade[None, :]).astype(np.uint8)
    Image.fromarray(a).save(OUT + 'desvio_locomotora.png')
    return W0, Y0

if __name__ == '__main__':
    terreno(); via(); foso(); casa(); tornamesa(); estanque()
    escribir_composicion()
    print('casa origen', OX, OY, 'tornamesa centro', CPIT[0] + OX, CPIT[1] + OY)
