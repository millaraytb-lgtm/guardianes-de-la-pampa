# Locomotora a vapor N.º 3511 (Baldwin, rodaje 2-8-2 "Mikado", trocha métrica) en VISTA LATERAL DE PERFIL,
# dibujada a partir de la fotografía real: caldera negra, franja amarilla en el pasillo, quitapiedras y viga
# delantera rojos, ruedas rojas con llanta blanca, farol frontal con aro de bronce y número 3511 en la cabina.
# Uso: python3 herramientas/generar_locomotora_3511.py
import math, random
import cairocffi as cairo
from PIL import Image
from generar_escenario_baquedano import lienzo, a_pil, grano, hexc, poly, elipse, dibujar_riel, dibujar_durmiente, guardar, escribir_composicion

import os
OBJ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img', 'objetos') + '/'
ESC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img', 'escenarios') + '/'
W, H = 1060, 372
R = 352                      # línea de apoyo de las ruedas (parte superior del riel)
CONT = (0.08, 0.07, 0.07, 1)

def grad_v(c, y0, y1, paradas):
    g = cairo.LinearGradient(0, y0, 0, y1)
    for f, col in paradas: g.add_color_stop_rgba(f, *hexc(col))
    c.set_source(g)

def contorno(c, w=1.6):
    c.set_source_rgba(*CONT); c.set_line_width(w); c.stroke()

def rueda(c, x, r, rojo=True, rayos=12):
    y = R - r
    c.arc(x, y, r, 0, 2 * math.pi); c.set_source_rgba(*hexc('#1c1b1b')); c.fill()          # pestaña
    c.arc(x, y, r - 2, 0, 2 * math.pi); c.set_source_rgba(*hexc('#f2efe8')); c.fill()      # llanta blanca
    c.arc(x, y, r * 0.84, 0, 2 * math.pi); c.set_source_rgba(*hexc('#b3302f' if rojo else '#2b2a2a')); c.fill()
    for k in range(rayos):                                                                  # rayos
        a = k / rayos * 2 * math.pi
        c.move_to(x + math.cos(a) * r * 0.2, y + math.sin(a) * r * 0.2); c.line_to(x + math.cos(a) * r * 0.8, y + math.sin(a) * r * 0.8)
        c.set_source_rgba(0.45, 0.1, 0.1, 0.9); c.set_line_width(max(2, r * 0.09)); c.stroke()
    if r > 40:                                                                              # contrapeso
        c.move_to(x, y); c.arc(x, y, r * 0.78, math.radians(200), math.radians(300)); c.close_path()
        c.set_source_rgba(*hexc('#8e2424')); c.fill()
    c.arc(x, y, r * 0.2, 0, 2 * math.pi); c.set_source_rgba(*hexc('#c43a37')); c.fill()
    c.arc(x, y, r * 0.09, 0, 2 * math.pi); c.set_source_rgba(*hexc('#3a3a3a')); c.fill()
    c.arc(x - r * 0.3, y - r * 0.3, r * 0.5, math.radians(200), math.radians(260)); c.set_source_rgba(1, 1, 1, 0.25); c.set_line_width(2); c.stroke()
    c.arc(x, y, r, 0, 2 * math.pi); contorno(c, 1.4)

def caldera(c, x0, x1, yc, rad):
    c.rectangle(x0, yc - rad, x1 - x0, 2 * rad)
    grad_v(c, yc - rad, yc + rad, [(0, '#3a3a3e'), (0.18, '#6a6a70'), (0.3, '#46464b'), (0.7, '#232326'), (1, '#141416')]); c.fill()

def locomotora(S=3, mostrar=0.92, x_mundo=2450, y_riel=562):
    s, c = lienzo(W, H, S)
    rng = random.Random(3511)
    # --- tubo de vapor de la caja de humo al cilindro
    c.move_to(150, 200); c.curve_to(150, 222, 170, 232, 176, 240); c.set_source_rgba(*hexc('#2a2a2d')); c.set_line_width(14); c.stroke()
    # --- bastidor oscuro detrás de las ruedas
    c.rectangle(110, 238, 560, 50); c.set_source_rgba(*hexc('#19191b')); c.fill()
    # --- caldera, caja de humo y hogar
    yc, rad = 160, 54
    caldera(c, 150, 600, yc, rad)
    for x in (260, 350, 440, 530):                                    # zunchos de la caldera
        c.rectangle(x, yc - rad, 5, 2 * rad); c.set_source_rgba(0.55, 0.55, 0.58, 0.35); c.fill()
    c.rectangle(92, yc - rad - 4, 72, 2 * rad + 8)                    # caja de humo (más ancha)
    grad_v(c, yc - rad - 4, yc + rad + 4, [(0, '#323236'), (0.2, '#5c5c61'), (0.35, '#3a3a3e'), (1, '#121214')]); c.fill()
    c.rectangle(84, yc - rad - 2, 10, 2 * rad + 4); c.set_source_rgba(*hexc('#2a2a2d')); c.fill()     # aro frontal
    for k in range(9):                                                 # remaches de la caja de humo
        c.arc(160, yc - rad + 8 + k * 12, 1.6, 0, 2 * math.pi); c.set_source_rgba(0.7, 0.7, 0.72, 0.6); c.fill()
    c.rectangle(84, yc - rad - 4, 516, 2 * rad + 8); contorno(c, 1.8)
    # pasamanos con soportes
    c.move_to(110, yc - 18); c.line_to(590, yc - 18); c.set_source_rgba(*hexc('#b9b9b9')); c.set_line_width(2.2); c.stroke()
    for x in range(130, 590, 70):
        c.move_to(x, yc - 18); c.line_to(x, yc - 10); c.set_source_rgba(0.7, 0.7, 0.7, 1); c.set_line_width(2); c.stroke()
    # --- chimenea recta con labio
    c.move_to(114, yc - rad - 2); c.line_to(118, 36); c.line_to(150, 36); c.line_to(154, yc - rad - 2); c.close_path()
    g = cairo.LinearGradient(114, 0, 154, 0); g.add_color_stop_rgba(0, *hexc('#2a2a2d')); g.add_color_stop_rgba(0.35, *hexc('#606066')); g.add_color_stop_rgba(1, *hexc('#18181a'))
    c.set_source(g); c.fill_preserve(); contorno(c)
    c.rectangle(112, 30, 44, 10); c.set_source_rgba(*hexc('#2f2f33')); c.fill_preserve(); contorno(c, 1.4)
    # --- farol frontal sobre la caja de humo (aro de bronce/amarillo)
    c.rectangle(62, 74, 46, 34); grad_v(c, 74, 108, [(0, '#3a3a3a'), (1, '#1a1a1a')]); c.fill_preserve(); contorno(c, 1.4)
    elipse(c, 64, 91, 8, 20); c.set_source_rgba(*hexc('#d8b23a')); c.fill_preserve(); contorno(c, 1.2)
    elipse(c, 62, 91, 4, 14); c.set_source_rgba(*hexc('#fff3c2')); c.fill()
    c.rectangle(74, 108, 26, 8); c.set_source_rgba(*hexc('#2a2a2a')); c.fill()
    # --- domos (arenero y vapor), campana y domo pequeño
    def domo(x, w, h):
        y0 = yc - rad + 4
        c.move_to(x - w / 2 - 6, y0); c.curve_to(x - w / 2, y0 - 6, x - w / 2, y0 - h + 10, x - w / 2 + 8, y0 - h)
        c.line_to(x + w / 2 - 8, y0 - h); c.curve_to(x + w / 2, y0 - h + 10, x + w / 2, y0 - 6, x + w / 2 + 6, y0); c.close_path()
        g = cairo.LinearGradient(x - w / 2, 0, x + w / 2, 0)
        for f, col in [(0, '#232326'), (0.3, '#6b6b71'), (0.55, '#3a3a3e'), (1, '#141416')]: g.add_color_stop_rgba(f, *hexc(col))
        c.set_source(g); c.fill_preserve(); contorno(c)
    domo(255, 56, 56); domo(380, 60, 58); domo(470, 40, 36)
    c.move_to(318, yc - rad + 2); c.curve_to(306, yc - rad - 10, 312, yc - rad - 30, 322, yc - rad - 32)     # campana
    c.curve_to(332, yc - rad - 30, 338, yc - rad - 10, 326, yc - rad + 2); c.close_path()
    c.set_source_rgba(*hexc('#b8902e')); c.fill_preserve(); contorno(c, 1.2)
    # --- bomba de aire y tuberías al costado
    c.rectangle(210, 200, 34, 40); grad_v(c, 200, 240, [(0, '#55555a'), (1, '#222225')]); c.fill_preserve(); contorno(c, 1.2)
    c.move_to(230, 200); c.curve_to(240, 180, 300, 186, 330, 196); c.set_source_rgba(0.6, 0.6, 0.62, 1); c.set_line_width(3); c.stroke()
    # --- cabina con techo curvo, ventanas y número 3511
    c.rectangle(600, 70, 150, 150); grad_v(c, 70, 220, [(0, '#2c2c30'), (0.5, '#1f1f22'), (1, '#151517')]); c.fill_preserve(); contorno(c, 1.8)
    c.move_to(588, 72); c.curve_to(620, 52, 730, 52, 762, 72); c.line_to(762, 80); c.line_to(588, 80); c.close_path()
    c.set_source_rgba(*hexc('#2a2a2e')); c.fill_preserve(); contorno(c, 1.6)
    for (x, w) in ((614, 44), (672, 60)):
        c.rectangle(x, 96, w, 46); c.set_source_rgba(*hexc('#8aa4b4')); c.fill()
        c.rectangle(x, 96, w, 46); c.set_source_rgba(*hexc('#c9c2b4')); c.set_line_width(4); c.stroke()
        c.move_to(x + 4, 100); c.line_to(x + w * 0.5, 138); c.set_source_rgba(1, 1, 1, 0.3); c.set_line_width(3); c.stroke()
    c.select_font_face('DejaVu Sans', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(30)
    c.move_to(636, 190); c.text_path('3511'); c.set_source_rgba(*hexc('#f0c93e')); c.fill_preserve(); c.set_source_rgba(0.1, 0.08, 0.02, 1); c.set_line_width(1); c.stroke()
    # hogar bajo la cabina
    c.rectangle(560, 206, 70, 40); c.set_source_rgba(*hexc('#1e1e20')); c.fill()
    # sombra del pasillo sobre la caldera
    c.rectangle(150, 196, 450, 14); g = cairo.LinearGradient(0, 196, 0, 210); g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.35); c.set_source(g); c.fill()
    # --- pasillo con franja amarilla (como en la foto)
    c.rectangle(80, 210, 560, 9); c.set_source_rgba(*hexc('#2a2a2d')); c.fill()
    c.rectangle(80, 216, 560, 6); c.set_source_rgba(*hexc('#e8c23a')); c.fill_preserve(); contorno(c, 1)
    c.rectangle(96, 222, 26, 26); c.set_source_rgba(*hexc('#e8c23a')); c.fill_preserve(); contorno(c, 1)   # escalón amarillo delantero
    # --- cilindro y cruceta
    c.rectangle(146, 236, 94, 52); grad_v(c, 236, 288, [(0, '#4a4a4f'), (0.4, '#2c2c30'), (1, '#161618')]); c.fill_preserve(); contorno(c, 1.6)
    c.rectangle(150, 224, 84, 14); c.set_source_rgba(*hexc('#3a3a3e')); c.fill_preserve(); contorno(c, 1.2)
    c.rectangle(240, 256, 54, 8); c.set_source_rgba(*hexc('#9a9a9e')); c.fill()                         # guías
    # --- viga delantera y quitapiedras rojos
    c.rectangle(40, 232, 80, 28); c.set_source_rgba(*hexc('#b8383a')); c.fill_preserve(); contorno(c, 1.4)
    c.rectangle(24, 240, 20, 12); c.set_source_rgba(*hexc('#2a2a2a')); c.fill_preserve(); contorno(c, 1)   # enganche
    for k in range(7):
        x = 46 + k * 11
        c.move_to(x, 260); c.line_to(x - 30 + k * 2, R - 6); c.set_source_rgba(*hexc('#b8383a')); c.set_line_width(4); c.stroke()
    c.move_to(14, R - 6); c.line_to(118, R - 6); c.set_source_rgba(*hexc('#8e2828')); c.set_line_width(4); c.stroke()
    # --- ruedas: 1 de guía, 4 motrices, 1 portadora (2-8-2)
    rueda(c, 196, 27)
    motrices = [298, 396, 494, 592]
    for x in motrices: rueda(c, x, 50)
    rueda(c, 694, 30)
    # bielas de acoplamiento y biela motriz
    yp = R - 50 + 18
    c.move_to(motrices[0] + 8, yp); c.line_to(motrices[-1] + 8, yp); c.set_source_rgba(*hexc('#a8a8ac')); c.set_line_width(7); c.stroke()
    c.move_to(motrices[0] + 8, yp); c.line_to(motrices[-1] + 8, yp); c.set_source_rgba(*hexc('#ececec')); c.set_line_width(2); c.stroke()
    c.move_to(262, 260); c.line_to(motrices[2] + 8, yp); c.set_source_rgba(*hexc('#8f8f94')); c.set_line_width(8); c.stroke()
    for x in motrices: c.arc(x + 8, yp, 4, 0, 2 * math.pi); c.set_source_rgba(0.3, 0.3, 0.3, 1); c.fill()
    # --- barra de enganche y ténder
    c.rectangle(748, 260, 30, 8); c.set_source_rgba(*hexc('#2a2a2a')); c.fill()
    tx0, tx1 = 772, 1046
    c.move_to(tx0, 296); c.line_to(tx0, 128); c.curve_to(tx0, 116, tx0 + 6, 112, tx0 + 18, 112); c.line_to(tx1 - 18, 112)
    c.curve_to(tx1 - 6, 112, tx1, 116, tx1, 128); c.line_to(tx1, 296); c.close_path()
    grad_v(c, 112, 296, [(0, '#3a3a3e'), (0.15, '#55555a'), (0.3, '#2a2a2e'), (1, '#141416')]); c.fill_preserve(); contorno(c, 1.8)
    for xx in range(tx0 + 12, tx1 - 6, 14):                            # remaches del ténder
        for yy in (124, 286): c.arc(xx, yy, 1.5, 0, 2 * math.pi); c.set_source_rgba(0.7, 0.7, 0.72, 0.5); c.fill()
    for k in range(40):                                                 # carbón
        x = rng.uniform(tx0 + 14, tx0 + 170); r = rng.uniform(5, 11)
        c.arc(x, 112 - rng.uniform(0, 10), r, math.pi, 2 * math.pi); c.set_source_rgba(*hexc(rng.choice(['#121212', '#1e1e20', '#2c2c2e']))); c.fill()
    c.rectangle(tx0 + 190, 100, 60, 12); c.set_source_rgba(*hexc('#2a2a2e')); c.fill_preserve(); contorno(c, 1.2)   # tapa de agua
    c.rectangle(tx0, 286, tx1 - tx0, 14); c.set_source_rgba(*hexc('#1a1a1c')); c.fill()
    for bx in (tx0 + 64, tx1 - 64):                                      # bogies con 2 ejes
        c.rectangle(bx - 58, 298, 116, 20); c.set_source_rgba(*hexc('#2a2a2c')); c.fill_preserve(); contorno(c, 1.2)
        for dx in (-30, 30): rueda(c, bx + dx, 25, rojo=False, rayos=8)
    # --- polvo del desierto en las partes bajas y brillo general
    c.rectangle(0, 250, W, R - 250)
    g = cairo.LinearGradient(0, 250, 0, R); g.add_color_stop_rgba(0, 0.85, 0.72, 0.55, 0); g.add_color_stop_rgba(1, 0.85, 0.72, 0.55, 0.22)
    c.set_source(g); c.fill()
    img = grano(a_pil(s), 6, 2 * S, 35)
    completa = img
    guardar(img, 'locomotora_3511_perfil', x_mundo - W / 2 * mostrar, y_riel - R * mostrar, S, mostrar, recortar=False, carpeta=OBJ)
    # recortes para las preguntas con imágenes
    for nombre, caja in {'loco_chimenea': (100, 20, 170, 110), 'loco_faro': (50, 66, 120, 118), 'loco_ruedas': (244, 246, 648, R + 2),
                         'loco_cabina': (586, 50, 766, 224), 'loco_quitapiedras': (10, 224, 126, R)}.items():
        completa.crop(tuple(int(v * S) for v in caja)).save(OBJ + nombre + '.png')

# Desvío recto paralelo a la vía principal, unido a ella con un cambio; tope de vía al final.
SID_LEJ, SID_CER = 549, 562
def desvio_3511(x_union, x_fin):
    X0, Y0 = x_union - 20, 500
    w, h = x_fin - X0 + 60, 640 - Y0
    S = 2
    s, c = lienzo(w, h, S)
    RL, RC = 591, 607
    def y_rieles(x):
        largo = 420
        if x >= x_union + largo: return SID_LEJ, SID_CER
        f = max(0, (x - x_union) / largo); e = (1 - math.cos(math.pi * f)) / 2
        return RL + (SID_LEJ - RL) * e, RC + (SID_CER - RC) * e
    xs = [x_union + (x_fin - x_union) * k / 200 for k in range(201)]
    poly(c, [(x - X0, y_rieles(x)[0] - Y0 - 6) for x in xs] + [(x - X0, y_rieles(x)[1] - Y0 + 7) for x in xs][::-1])
    c.set_source_rgba(*hexc('#b49a7e', 0.8)); c.fill()
    x = x_union + 6
    while x < x_fin - 4:
        yl, yc = y_rieles(x); k = 0.8 + 0.2 * (yc - SID_CER) / (607 - SID_CER + 1e-6)
        dibujar_durmiente(c, x - X0, yl - Y0, yc - Y0, 17 * k + 3, int(x))
        x += 28 * (0.86 + 0.14 * k)
    dibujar_riel(c, [(x - X0, y_rieles(x)[0] - Y0) for x in xs], 3.2)
    dibujar_riel(c, [(x - X0, y_rieles(x)[1] - Y0) for x in xs], 3.8)
    # tope de vía de madera
    tx = x_fin - X0 + 8
    poly(c, [(tx, SID_LEJ - Y0 - 30), (tx + 26, SID_LEJ - Y0 - 30), (tx + 30, SID_CER - Y0 + 6), (tx - 4, SID_CER - Y0 + 6)])
    c.set_source_rgba(*hexc('#7a5634')); c.fill_preserve(); contorno(c, 1.4)
    c.rectangle(tx - 2, SID_LEJ - Y0 - 24, 30, 8); c.set_source_rgba(*hexc('#c73b2e')); c.fill()
    guardar(grano(a_pil(s), 5, 2 * S, 41), 'desvio_3511', X0, Y0, S)
    return X0, Y0

if __name__ == '__main__':
    locomotora()
    print('desvio origen', desvio_3511(1540, 2990))
    escribir_composicion()
