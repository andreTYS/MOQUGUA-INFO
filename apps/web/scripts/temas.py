#!/usr/bin/env python3
# Regenera app/temas.css y lib/temas.ts. Ejecutar desde apps/web: python3 scripts/temas.py
rgb = lambda h: [int(h[i:i+2], 16) for i in (1, 3, 5)]
hexa = lambda c: '#' + ''.join(f'{round(x):02x}' for x in c)
mix = lambda a, b, t: hexa([x*(1-t)+y*t for x, y in zip(rgb(a), rgb(b))])
def lum(h):
    c = [x/255 for x in rgb(h)]
    c = [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]
    return .2126*c[0] + .7152*c[1] + .0722*c[2]
cr = lambda a, b: (max(lum(a), lum(b))+.05)/(min(lum(a), lum(b))+.05)
def legible(h):
    t = 0
    while cr(mix(h, '#000000', t), '#FFFFFF') < 4.6: t += .02
    return mix(h, '#000000', t)


# id, nombre, grupo, principal, secundario, acento, fondo, texto, portada1, portada2, textoPortada, hondo
TEMAS = [
 ('esmeralda','Esmeralda imperial','Elegantes','#0b6e4f','#8a6414','#e9c46a','#faf8f2','#0e2a21','#04261c','#0b6e4f','#ffffff','#05231b'),
 ('zafiro','Zafiro real','Elegantes','#1e3a8a','#8a6414','#f2cc6b','#f8f8fc','#101a3a','#0a1440','#2747b0','#ffffff','#0a1233'),
 ('aurora','Aurora','Elegantes','#5b3df5','#c026d3','#67e8f9','#f9f8ff','#17123a','#3b1fc4','#a21caf','#ffffff','#1b1145'),
 ('coral','Coral viajero','Elegantes','#d91a50','#0f766e','#ffb4a2','#ffffff','#222222','#e8325c','#a3154f','#ffffff','#2b1620'),
 ('oro','Negro y oro','Oscuros','#d4af37','#e7cf86','#f5e3a3','#0d0c0a','#f4efe2','#0d0c0a','#4a3b12','#ffffff','#060505'),
 ('noche','Noche verde','Oscuros','#1ed760','#5eead4','#b9f227','#0b0f0e','#ecf5f1','#08110d','#0f5132','#ffffff','#050807'),
 ('sol','Sol de Moquegua','Vivos','#ff6b1a','#00a6a6','#ffd23f','#ffffff','#1a1a2e','#ff6b1a','#ffd23f','#1a1a2e','#1a1a2e'),
 ('fiesta','Fiesta andina','Vivos','#e6007e','#0077ff','#ffc300','#fffdf7','#1b1b1b','#e6007e','#0077ff','#ffffff','#1b1b1b'),
 ('valle','Valle fresco','Vivos','#00c853','#2962ff','#ff9100','#f7fafc','#102a43','#00c853','#00bfa5','#102a43','#102a43'),
]
out = ['/* Generado: temas que elige el visitante (components/SelectorTema.tsx). El Clásico está en globals.css. */']
for nombre, _n, grupo, pri, sec, ace, bg, txt, h1, h2, ht, hondo in TEMAS:
    oscuro = grupo == 'Oscuros'
    sobre = bg if oscuro else ('#ffffff' if cr(pri, '#ffffff') >= 4.4 else txt)
    sup = mix(bg, '#ffffff', .055)
    tinta = pri if oscuro else legible(pri)
    seg = sec if oscuro else legible(sec)
    v = {'color-vino-50': mix(pri, bg, .9), 'color-vino-100': mix(pri, bg, .8), 'color-vino-600': pri, 'color-vino-700': pri, 'color-vino-900': txt,
         'color-sol-300': ace, 'color-sol-500': seg, 'color-arena-50': bg,
         'color-arena-100': mix(sup, '#ffffff', .06) if oscuro else mix(sec, '#ffffff', .92),
         'color-arena-200': mix(bg, '#ffffff', .17) if oscuro else mix(sec, '#ffffff', .82), 'color-olivo-600': seg,
         'texto': txt, 'sobre': sobre, 'superficie': sup if oscuro else '#ffffff', 'hondo': hondo, 'pie-texto': '#ece8e0',
         'portada': f'radial-gradient(90% 70% at 85% 0%, color-mix(in srgb, {ace} 35%, transparent), transparent 60%), linear-gradient(160deg, {h1} 20%, {h2})',
         'portada-texto': ht, 'paisaje-sol': '#ffffff' if nombre == 'sol' else ace, 'paisaje-1': sec, 'paisaje-2': pri, 'paisaje-3': hondo,
         'ruta1a': legible(pri), 'ruta2a': legible(ace), 'ruta2b': hondo, 'ruta3a': legible(sec), 'ruta3b': hondo, 'ruta4b': hondo}
    if oscuro:
        v.update({'color-neutral-100': '#24231f', 'color-neutral-300': '#55524a', 'color-neutral-400': '#8d897f', 'color-neutral-500': '#a39f94',
                  'color-neutral-600': '#bdb9ae', 'color-neutral-800': '#e8e4da', 'color-neutral-900': '#f4f1e9',
                  'color-red-50': '#3a1717', 'color-red-600': '#ff7b7b', 'color-red-700': '#ff9b9b'})
    R = f':root[data-tema="{nombre}"]'
    out.append(R + ' {\n' + ('  color-scheme: dark;\n' if oscuro else '') + ''.join(f'  --{k}: {x};\n' for k, x in v.items()) + '}')
    out.append(f'{R} :is(.text-vino-700, .text-vino-600) {{ color: {tinta}; }}')
    out.append(f'{R} :is(.boton, .bg-vino-700, .bg-vino-700 .text-white\\/80, .hover\\:bg-vino-700:hover) {{ color: var(--sobre); }}')
    out.append(f'{R} .portada p {{ color: var(--portada-texto); }}')
    if oscuro:
        out.append(f'{R} :is(.bg-white, .bg-white\\/90, .bg-white\\/95) {{ background-color: var(--superficie); }}')
        out.append(f'{R} .hover\\:bg-white:hover {{ color: {bg}; }}')
open('app/temas.css','w').write('\n'.join(out)+'\n')

import json
lista = [{'id': '', 'nombre': 'Clásico', 'grupo': 'Elegantes', 'colores': ['#6f1d37', '#b9661a', '#47632f'], 'fondo': '#fcfaf6'}]
lista += [{'id': t[0], 'nombre': t[1], 'grupo': t[2], 'colores': [t[3], t[4], t[5]], 'fondo': t[6]} for t in TEMAS]
open('lib/temas.ts','w').write("// Lista para el selector; los colores completos están en app/temas.css.\nexport const TEMAS = " + json.dumps(lista, ensure_ascii=False, indent=2) + ";\n")
