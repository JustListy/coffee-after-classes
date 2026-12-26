"""КПП Brush. Сборка без зависимостей: python3 scripts/build-kpp-brush.py."""
import math
import random
import runpy
from pathlib import Path

ink = runpy.run_path(str(Path(__file__).with_name('build-kpp-font.py')))
# Сетка Ink. Узлы задают центр и нажим плоской кисти до наклона вправо.
# Для второстепенных знаков сохраняем скелет Ink, но не контуры.
axes = dict(ink['CAPS'])
axes.update({
    'K': '10,-6,18 9,44,18 8,80,14 6,116,1|-5,62,3 12,52,16 46,12,15 68,-14,1|11,50,15 42,84,16 76,112,1',
    'O': '36,4,12 19,18,17 6,50,18 10,75,17 25,95,15 46,77,18 57,47,17 50,20,18 32,-1,9',
    'Ф': '38,-9,17 38,49,17 36,90,13 34,120,1|40,13,12 20,21,14 5,43,16 9,67,16 22,73,12 49,65,14 73,42,16 61,21,15 41,13,12',
    'E': '12,6,16 10,51,17 7,97,15|-2,18,10 15,10,15 60,-2,13 72,-6,1|-2,57,10 15,50,16 59,36,2|-1,96,12 22,87,18 71,69,2',
    'П': '9,10,17 8,57,18 6,88,11 3,112,1|-6,16,6 16,10,16 65,-2,15|59,1,16 57,60,16 54,103,2',
    'C': '61,30,3 53,4,15 32,12,17 10,43,18 7,65,17 24,92,17 61,51,2',
    'Л': '-1,112,1 12,72,16 33,5,17|33,5,14 47,49,15 65,103,2',
    'A': '-2,111,1 7,79,14 32,5,15|32,5,13 50,48,15 68,107,1|-6,77,7 18,67,16 68,53,3',
    'P': '11,-5,17 10,63,17 9,85,12 6,117,1|-3,7,8 21,6,15 44,10,16 65,23,15 39,47,16 0,69,6',
    'H': '10,0,16 9,57,18 6,107,2|60,-8,13 57,53,18 55,102,4|-3,59,6 16,52,17 69,39,8',
    'M': '2,103,3 6,53,17 11,6,15|11,6,13 33,57,15 65,8,15|65,8,15 66,62,16 69,107,2',
    'И': '9,-3,7 9,39,17 7,92,16|7,92,13 59,6,15|59,6,16 57,62,15 55,107,2',
    'Ы': '10,-6,8 9,46,18 7,97,16|9,51,12 33,39,14 49,52,17 42,74,17 7,96,11|75,-4,9 73,51,18 71,103,4',
    'T': '-7,17,5 24,8,16 73,-4,11|34,5,17 32,64,16 28,108,2',
    'Ч': '7,-1,10 5,44,17 18,54,16 52,41,10|56,-8,10 54,44,19 51,106,3',
    'Ш': '7,2,8 7,45,17 6,95,16 79,75,15 95,70,1|44,-6,9 42,41,17 40,84,16|78,-1,8 77,41,16 75,79,15',
    'У': '0,-3,11 14,25,17 34,49,17|62,-7,9 34,52,18 1,111,2',
    'B': '9,0,16 9,64,17 6,104,4|-1,9,9 32,2,15 54,15,16 49,30,15 12,54,10 47,44,15 65,59,15 43,81,17 2,98,7',
    'Д': '7,81,9 21,47,15 27,11,16 57,2,16 58,74,16|-3,108,2 0,85,16 71,72,15 75,107,2',
    'З': '-2,21,4 29,4,16 54,12,16 48,30,16 19,51,9 47,43,16 62,61,17 39,82,17 1,102,2',
    'Э': '0,15,4 25,4,15 48,14,16 57,39,16 48,71,17 26,90,16 1,99,4|11,56,4 54,43,15',
    'G': '57,26,3 48,4,14 28,15,15 8,47,17 9,76,17 26,94,15 54,77,16 56,48,14 27,60,7',
    'N': '3,102,3 9,4,16|9,4,14 54,91,15|54,91,15 60,0,8',
    'R': '9,0,16 8,57,17 6,104,3|0,9,9 32,2,15 59,18,16 44,40,16 10,55,10|21,48,16 47,82,15 76,104,1',
    'Z': '-3,18,7 56,3,16 7,93,17 70,72,4',
})
for ru, en in zip('АВЕКМНОРСТХ', 'ABEKMHOPCTX'):
    axes[ru] = axes[en]
axes['Ё'] = axes['Е'] + '|22,-16,12 22,-9,10|45,-20,12 45,-13,10'
axes['Й'] = axes['И'] + '|16,-19,6 32,-9,10 47,-20,5'
axes['Щ'] = axes['Ш'] + '|82,73,14 87,104,2'
axes['„'] = '8,86,13 4,109,3|27,83,13 22,107,3'
for mark in '“”':
    axes[mark] = axes['"']
for mark in '‘’':
    axes[mark] = axes["'"]


def brush(points, rng):
    """Лента переменной ширины. Расщеплённые концы идут по касательной."""
    tangents = []
    for (x, y, _), (u, v, _) in zip(points, points[1:]):
        length = math.hypot(u-x, v-y)
        tangents.append(((u-x)/length, (v-y)/length))

    def tip(index, direction):
        x, y, width = points[index]
        dx, dy = tangents[index]
        if width < 5:
            return [(x, y)]
        teeth = []
        for j in range(1, 8):
            d = width * (j/8 - .5) * direction
            reach = rng.uniform(.18, .61) if j % 2 else rng.uniform(-.24, .03)
            along = direction * width * (reach + .32*d/width)
            teeth.append((x + dx*along - dy*d, y + dy*along + dx*d))
        return teeth

    left, right = [], []
    for i, (x, y, w) in enumerate(points):
        a, b = tangents[max(i-1, 0)]
        c, d = tangents[min(i, len(tangents)-1)]
        # Ограничить удлинение углов, чтобы не закрыть просветы А, М и Ф.
        scale = w / (2 * max(.72, 1 + a*c + b*d))
        nx, ny = -(b+d)*scale, (a+c)*scale
        for edge, sign in ((left, -1), (right, 1)):
            end = (x + nx*sign, y + ny*sign)
            if edge:
                u, v = edge[-1]
                steps = max(1, round(math.hypot(end[0]-u, end[1]-v)/4))
                for j in range(1, steps):
                    t = j/steps
                    jitter = rng.uniform(-.95, .95)
                    edge.append((u+(end[0]-u)*t - b*jitter, v+(end[1]-v)*t + a*jitter))
            edge.append(end)
    yield left + tip(-1, 1) + right[::-1] + tip(0, -1)
    # Следы отдельных волосков за краем длинного мазка.
    for edge in (left, right):
        if len(edge) < 10:
            continue
        start = rng.randrange(len(edge)//2)
        x, y = edge[start]
        u, v = edge[start+3]
        dx, dy = u-x, v-y
        length = max(1, math.hypot(dx, dy))
        side = -1 if edge is left else 1
        nx, ny = -dy*side/length, dx*side/length
        end = edge[min(start+8, len(edge)-1)]
        hair = [(x, y), (u+nx*3, v+ny*3), (end[0]+nx, end[1]+ny), (u+nx*1.6, v+ny*1.6)]
        yield hair if side < 0 else hair[::-1]


def shape(char):
    rng = random.Random(ord(char.upper()))
    lines = ink['strokes'](axes[char.upper()])
    polygons = [poly for line in lines for poly in brush(line, rng)]
    # Межбуквенные интервалы считаем до наклона, без учёта вылета кончиков.
    nodes = [(x, w) for line in lines for x, _, w in line if w >= 4]
    lo = min(x - .48*w for x, w in nodes)
    hi = max(x + .48*w for x, w in nodes)
    small = char.islower()
    sx, sy = (.82, .76) if small else (1, 1)
    advance = (hi-lo+(11 if char.upper() in 'KКAА' else 8))*sx
    outlines = [[((x-lo+3)*sx + .31*((95-y)*sy-45), 95-(95-y)*sy)
                 for x, y in contour] for contour in polygons]
    return outlines, advance


if __name__ == '__main__':
    alphabet = set(axes) | {c.lower() for c in axes if c.isalpha()}
    ink['build_font']('KPP Brush', 'kpp-brush.ttf', shape, alphabet)
