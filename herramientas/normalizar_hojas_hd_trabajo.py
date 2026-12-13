from normalizar_hojas_hd import *
import json, os
OUT = '/home/claude/mila_hd/salida'; os.makedirs(OUT, exist_ok=True)
informe = {}

# (personaje, animación, archivo, n, modo, escala: 'alto' = altura de pie del 1.er cuadro → 470 | número fijo,
#  franjas, selección de cuadros [(idx_hoja_origen)])
TRABAJO = []
for k, (h, n, modo) in MILA.items():
    if k in ('saltar', 'correr', 'caer', 'aterrizar'): esc = 1.0          # ya vienen a la medida pedida
    else: esc = 'alto'
    TRABAJO.append(('mila', k, h, n, modo, esc, False))
TEO_ESC = {'saltar': 0.78, 'correr': 0.94, 'caminar': 1.0, 'reposo': 1.0, 'parpadeo': 1.0,
           'aterrizar_src': 0.555, 'caer_src': 0.555}
for k, (h, n, modo) in TEO.items():
    TRABAJO.append(('teo', k, h, n, modo, TEO_ESC.get(k, 'alto'), k == 'correr'))

cuadros_por = {}
for pj, k, h, n, modo, esc, franjas in TRABAJO:
    a = cargar(h)
    if pj == 'mila' and k == 'correr': a = limpiar_halo(a)
    cs = segmentar_mixto(a, n) if franjas else segmentar(a, n)
    av = []
    for c in cs:
        if quitar_sombra_suelo(c): av.append('sombra de suelo quitada')
        c['img'] = quitar_motas(c['img'])
    if esc == 'alto':
        s = ALTURA / medidas(cs[0]['img'])['h']
    else: s = esc
    celdas = normalizar(cs, s, modo, av)
    cuadros_por[(pj, k)] = celdas
    informe[f'{pj}_{k}'] = dict(cuadros=n, escala=round(s, 3), avisos=sorted(set(av)))

# Teo: las hojas 'aterrizar' y 'caer' venían cruzadas → caer = cuadro en el aire; aterrizar = impacto + recuperación
cuadros_por[('teo', 'caer')] = [cuadros_por[('teo', 'aterrizar_src')][0]]
cuadros_por[('teo', 'aterrizar')] = cuadros_por[('teo', 'caer_src')]
del cuadros_por[('teo', 'aterrizar_src')], cuadros_por[('teo', 'caer_src')]

for (pj, k), cel in cuadros_por.items():
    hoja = np.concatenate(cel, 1)
    Image.fromarray(hoja).save(f'{OUT}/{pj}_{k}.png', compress_level=6)
json.dump(informe, open(f'{OUT}/informe.json', 'w'), indent=1, ensure_ascii=False)
for k, v in informe.items(): print(k, v)

# Mila celebrar, cuadro 3: sombra gris pegada a las botas (el juego dibuja su propia sombra)
p = f'{OUT}/mila_celebrar.png'; a = np.array(Image.open(p))
c = a[:, 900:1350]; rgb = c[..., :3].astype(int)
m = (np.arange(CH)[:, None] >= 486) & (c[..., 3] < 236) & ((rgb.max(-1) - rgb.min(-1)) < 45) & (rgb.mean(-1) > 100)
c[..., 3][m] = 0
Image.fromarray(a).save(p, compress_level=6)
print('sombra mila_celebrar', int(m.sum()), 'px')
