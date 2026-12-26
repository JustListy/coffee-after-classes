"""Генератор авторского шрифта КПП, без сторонних библиотек.
Координаты штрихов заданы вручную в системе 0–100 (ось Y вниз).
"""
from pathlib import Path
import math
import random
import struct

ROOT = Path(__file__).resolve().parents[1]
# Каждая линия — последовательность x, y, ширина кисти. Символ | разделяет штрихи.
CAPS = {
    'A': '2,102,3 12,69,16 31,-3,11 38,23,13 55,100,4|12,67,9 45,57,13',
    'B': '5,103,4 13,12,18 18,0,5|12,12,11 35,4,16 53,17,14 46,36,12 15,47,9 42,43,17 57,65,18 45,87,16 7,97,4',
    'C': '56,13,4 43,3,15 22,12,16 8,37,18 4,70,17 19,92,15 45,84,14 58,68,3',
    'D': '4,103,3 12,8,17|12,9,11 38,4,15 57,28,16 53,58,17 36,83,15 5,97,4',
    'E': '8,101,3 14,4,17|14,8,13 58,-2,5|12,47,10 48,36,6|8,91,15 55,79,4',
    'F': '4,105,4 14,7,17|14,9,15 58,-4,4|11,48,12 48,36,4',
    'G': '55,13,4 43,4,14 21,14,17 8,42,18 5,72,17 20,94,12 48,82,16 56,52,4 34,56,12',
    'H': '1,103,3 13,3,19|49,105,4 59,-4,17|9,53,14 53,41,11',
    'I': '13,102,3 28,-3,20|9,8,9 47,-3,3|0,97,4 37,88,9',
    'J': '55,-3,3 46,64,17 36,90,16 11,96,13 0,77,4',
    'K': '2,105,3 15,-6,19|57,-6,3 41,23,13 13,49,17 33,67,12 60,102,3',
    'L': '2,102,3 15,-4,20|8,89,16 54,75,3',
    'M': '0,102,4 13,-3,16 28,52,10 56,-5,17 53,107,3',
    'N': '1,105,3 14,-5,17 49,90,15 61,-5,4',
    'O': '52,14,11 36,3,14 18,14,17 6,45,18 6,70,17 21,94,14 44,82,16 57,52,18 57,20,16 39,5,11',
    'P': '3,104,3 14,9,18|14,9,10 38,2,16 57,16,16 50,35,15 15,51,11',
    'Q': '52,14,11 36,3,14 18,14,17 6,45,18 6,70,17 21,94,14 44,82,16 57,52,18 57,20,16 39,5,11|34,69,13 65,105,3',
    'R': '3,104,3 14,9,18|14,9,10 38,2,16 57,16,16 50,35,15 15,51,11|24,48,12 60,101,3',
    'S': '59,4,3 33,4,15 11,24,18 17,41,15 44,50,15 51,71,17 31,94,16 3,96,3',
    'T': '0,10,3 61,-2,17|33,6,18 19,104,3',
    'U': '13,-4,4 4,70,18 17,93,14 36,87,16 50,60,18 61,-6,3',
    'V': '3,-6,3 11,54,15 24,100,9 59,-5,3',
    'W': '3,-6,3 6,68,16 14,100,10 35,43,11 41,101,12 67,-5,3',
    'X': '8,-5,4 27,45,14 53,101,3|61,-5,3 33,42,17 0,102,4',
    'Y': '3,-4,4 17,29,14 32,47,16 61,-6,3|32,45,17 22,106,3',
    'Z': '4,10,3 58,1,14 6,93,17 57,81,3',
    'Б': '55,-5,3 14,7,17 4,99,4|10,45,10 35,38,16 55,52,16 49,76,17 8,94,8',
    'Г': '3,105,4 15,8,19 59,-5,3',
    'Д': '4,80,3 22,44,14 31,8,18 52,1,14 45,80,16|0,106,4 3,82,14 60,73,15 57,106,3',
    'Ж': '33,104,3 42,-5,17|0,-4,3 15,29,13 34,44,16 5,105,4|80,-5,3 64,24,13 39,45,15 71,103,4',
    'З': '3,14,4 26,3,15 48,11,16 51,26,16 24,45,11 45,46,15 56,66,18 37,88,17 4,99,3',
    'И': '13,-4,4 3,95,18 52,3,17 46,105,3',
    'Й': '13,7,4 3,95,18 52,12,17 46,105,3|20,-17,4 33,-6,10 48,-16,3',
    'Л': '0,106,3 13,70,17 30,9,16 51,1,16 47,104,3',
    'П': '0,104,3 13,9,18 55,0,17 47,106,3',
    'У': '1,-5,3 16,35,15 29,51,17 61,-5,3|33,46,13 6,104,4',
    'Ф': '29,105,3 41,-7,18|35,15,13 14,25,14 3,49,17 12,68,14 37,71,13 59,61,16 67,37,16 53,19,14 35,15,10',
    'Ц': '13,-5,4 4,92,18 47,84,17 60,-5,3|47,82,15 60,77,13 57,112,3',
    'Ч': '13,-5,4 6,36,17 22,52,15 50,44,12|60,-5,4 47,105,18',
    'Ш': '14,-5,4 4,94,17 32,87,16 43,-5,3|32,87,16 65,82,17 76,-5,3',
    'Щ': '14,-5,4 4,94,17 32,87,16 43,-5,3|32,87,16 65,82,17 76,-5,3|65,82,14 78,77,12 73,112,3',
    'Ъ': '0,9,3 25,2,16 16,99,4|20,43,10 44,37,15 64,54,16 54,79,17 19,94,8',
    'Ы': '13,-5,4 4,99,18|9,45,9 29,39,15 47,56,16 39,77,17 6,97,8|71,-5,4 59,104,18',
    'Ь': '13,-5,4 4,99,18|9,45,9 33,39,15 53,56,16 42,79,17 7,96,8',
    'Э': '3,16,4 27,3,15 48,10,16 57,35,17 51,67,17 31,89,16 5,99,4|17,50,4 51,43,13',
    'Ю': '1,104,4 13,-5,18|8,53,12 31,46,11|66,14,11 50,3,14 36,16,17 27,45,18 29,70,17 44,94,14 65,82,16 76,52,18 76,20,16 50,3,11',
    'Я': '54,104,4 61,4,18|60,6,11 37,1,15 16,13,16 9,34,16 27,49,16 56,43,12|38,45,14 0,105,4',
    '0': '46,10,12 29,3,15 13,20,17 5,54,16 9,82,15 25,95,14 45,77,17 54,42,16 46,10,12|16,75,4 43,24,7',
    '1': '6,24,4 33,1,14 19,101,4|1,96,4 42,86,10',
    '2': '2,17,4 26,2,15 48,12,16 52,30,15 37,52,16 4,93,15 56,79,4',
    '3': '2,12,3 52,0,16 33,39,15 51,49,16 56,68,16 34,90,17 3,99,3',
    '4': '36,-5,3 4,58,16 57,47,4|49,-3,17 36,106,3',
    '5': '56,-4,3 13,8,15 7,46,16 34,39,15 53,56,16 43,80,16 9,99,4',
    '6': '53,-4,3 25,15,16 9,43,18 5,70,16 18,93,15 42,83,16 53,61,15 38,44,15 12,51,10',
    '7': '3,11,3 58,0,16 22,103,3|17,52,4 49,45,10',
    '8': '46,11,12 29,2,14 11,16,15 14,34,15 44,55,15 52,72,17 34,93,16 10,92,14 2,72,15 15,53,15 43,34,15 53,18,15 46,11,12',
    '9': '50,47,10 28,53,15 9,37,16 13,14,16 33,2,14 50,17,16 51,47,17 34,79,17 7,103,3',
    '!': '27,-6,20 20,63,11 15,72,3|14,89,18 12,98,14',
    '?': '2,15,4 22,1,15 46,7,16 50,25,16 28,47,15 20,67,3|17,88,18 15,97,14',
    '.': '9,89,17 6,98,14', ',': '12,87,16 5,110,3',
    ':': '12,36,14 10,44,13|8,86,14 6,94,13', ';': '12,36,14 10,44,13|10,86,14 4,108,3',
    '-': '0,55,5 32,47,11 40,49,3', '—': '0,55,5 75,41,10 85,42,3',
    '–': '0,55,5 53,45,11 60,45,3', '/': '2,106,3 45,-7,17',
    '\\': '5,-6,17 48,106,3', '(': '35,-9,3 11,29,13 7,72,15 23,111,3',
    ')': '6,-9,3 25,30,14 23,71,15 0,111,3',
    '[': '34,-4,3 10,3,12 3,101,13 29,97,3', ']': '0,-3,3 25,-1,12 17,100,13 0,104,3',
    '«': '25,30,3 4,57,13 19,79,3|45,27,3 24,54,13 39,76,3',
    '»': '1,30,3 22,53,13 2,79,3|21,27,3 42,50,13 22,76,3',
    '"': '8,0,13 4,27,3|27,-3,13 22,24,3', "'": '9,0,14 4,27,3',
    '+': '1,53,4 51,43,11|28,17,11 21,82,3', '=': '1,42,4 50,33,10|1,67,4 49,58,10',
    '&': '48,99,3 17,59,14 10,24,16 30,4,14 47,14,15 37,34,15 7,66,17 10,88,15 29,96,15 52,70,14 62,42,3',
    '@': '49,69,4 38,26,12 18,35,13 12,63,14 27,75,12 47,49,10 49,69,10 63,61,13 67,29,13 52,7,13 26,4,14 6,22,14 -1,58,14 10,87,13 43,96,3',
    '#': '14,103,3 29,-4,12|42,103,3 57,-4,12|0,39,4 67,28,11|0,69,4 65,58,11',
    '%': '1,101,3 69,-8,10|13,4,11 2,22,10 12,38,11 28,21,11 13,4,11|55,62,11 43,80,10 54,97,11 69,80,11 55,62,11',
    '*': '25,3,8 24,52,8|4,15,7 46,39,7|47,12,7 3,43,7',
    '_': '0,105,4 60,95,10', '·': '9,49,14 7,57,13', '…': '7,90,15 5,98,12|26,87,15 24,95,12|45,84,15 43,92,12',
    '←': '3,49,9 72,36,4|3,49,9 27,21,4|3,49,9 25,70,4',
    '→': '0,53,4 68,39,9|68,39,9 43,15,4|68,39,9 43,67,4',
}
# Буквы, у которых совпадает рукописное начертание.
for character, latin in zip('АВЕКМНОРСТХ', 'ABEKMHOPCTX'):
    CAPS[character] = CAPS[latin]
CAPS['Ё'] = CAPS['E'] + '|24,-18,13 22,-10,10|45,-21,13 43,-13,10'
# Нижний регистр: уменьшенные прописные с собственными пропорциями, как в рукописной панк-афише.
# Латинские буквы с характерной нижней формой и выносными элементами.
LOWER = {
    'a': '43,38,3 28,23,12 11,34,15 5,66,15 18,82,12 35,65,15 44,25,12 37,84,3',
    'b': '10,-4,14 3,83,4|8,42,9 26,25,13 43,39,15 39,65,15 20,83,12 6,75,5',
    'd': '43,37,4 27,25,13 10,38,15 5,64,15 18,83,12 35,67,14 49,-4,13 37,85,3',
    'g': '43,38,3 28,25,12 11,37,15 5,62,15 18,76,12 35,57,15 45,24,12 35,99,14 18,117,12 0,110,3',
    'h': '10,-4,14 2,84,4|6,55,11 28,28,14 41,31,14 35,85,3',
    'i': '14,28,13 6,83,3|17,5,14 15,13,10',
    'j': '19,28,13 10,101,14 -4,113,3|22,5,14 20,13,10',
    'k': '10,-4,14 2,84,4|42,25,3 24,47,12 7,53,13 24,64,13 40,86,3',
    'l': '17,-4,14 6,83,4',
    'm': '9,25,14 2,84,3|6,55,11 24,29,13 32,44,12 28,83,4|31,51,11 48,28,13 59,36,13 52,84,3',
    'n': '9,25,14 2,84,3|7,55,11 29,28,14 42,33,14 36,85,3',
    'p': '9,25,14 -1,116,3|7,43,11 27,26,13 44,40,15 37,64,15 8,79,3',
    'q': '43,38,3 28,25,12 11,37,15 5,62,15 18,76,12 35,57,15 45,24,12 34,116,3',
    'r': '9,25,14 2,84,3|7,50,11 24,29,13 40,33,3',
    't': '25,2,14 15,70,14 23,82,10 40,72,3|3,35,4 45,28,10',
    'u': '10,26,13 3,68,14 13,82,12 32,69,14 45,25,13 36,85,3',
    'y': '5,25,4 9,56,13 21,70,12 42,25,13 29,96,14 8,116,3',
    'ф': '25,112,3 39,-4,14|31,25,10 11,35,14 4,56,15 15,74,13 31,70,10 50,66,13 60,45,15 49,28,12 31,25,10',
    'р': '9,25,14 -1,116,3|7,43,11 27,26,13 44,40,15 37,64,15 8,79,3',
    'у': '5,25,4 9,56,13 21,70,12 42,25,13 29,96,14 8,116,3',
    'д': '39,36,3 26,25,12 10,37,15 4,64,15 17,77,12 34,58,15 44,25,12 34,99,14 16,116,12 0,109,3',
    'б': '43,-6,3 20,5,14 8,33,15 5,66,15 18,80,13 37,71,15 45,49,15 33,33,13 9,45,9',
}
for c, l in zip('арухкмн', 'apyxkmh'):
    if l in LOWER:
        LOWER.setdefault(c, LOWER[l])


def strokes(definition):
    return [[tuple(map(float, point.split(','))) for point in line.split()] for line in definition.split('|')]


def outline(points, seed):
    """Штрихи из перекрывающихся сегментов с нажимом кисти и сухими краями."""
    rng = random.Random(seed)
    polygons = []
    for i, ((x, y, w), (u, v, z)) in enumerate(zip(points, points[1:])):
        dx, dy = u - x, v - y
        length = math.hypot(dx, dy)
        if not length:
            continue
        tx, ty = dx / length, dy / length
        nx, ny = -ty, tx
        # Старт и конец остаются острыми, середина передаёт нажим и ширину кисти.
        end_padding = min(length * .15, z*.28) if i < len(points)-2 else 0
        start_padding = min(length * .15, w*.28) if i else 0
        left, right = [], []
        for t in (0, .20, .44, .49, .55, .79, 1):
            pressure = w*(1-t)+z*t
            pressure += math.sin(math.pi*t)*max(w,z)*.23
            if max(w,z)>8:
                pressure = max(pressure, math.sin(math.pi*t)*10)
            along = -start_padding + (length+end_padding+start_padding)*t
            cx, cy = x+tx*along, y+ty*along
            for side, sign in ((left, 1), (right, -1)):
                edge = pressure*.5*rng.uniform(.88,1.10)
                if t==.49 and length>21 and rng.random()<.7:
                    edge *= .58
                side.append((cx+nx*edge*sign,cy+ny*edge*sign))
        polygon=left+right[::-1]
        area=sum(a*d-c*b for (a,b),(c,d) in zip(polygon,polygon[1:]+polygon[:1]))
        polygons.append(polygon if area>0 else polygon[::-1])
    return polygons


def shape(char):
    definition = CAPS.get(char) or LOWER.get(char) or CAPS[char.upper()]
    polies = [polygon for i,line in enumerate(strokes(definition)) for polygon in outline(line, ord(char)*101+i)]
    small = char.islower() and char not in LOWER
    if small:
        polies = [[(x*.81, y*.72+26) for x,y in poly] for poly in polies]
    # Лёгкий индивидуальный наклон и разная посадка букв.
    slant = (ord(char)%7-3)*.018
    polies = [[(x+(100-y)*slant,y) for x,y in poly] for poly in polies]
    left = min(x for p in polies for x,y in p)
    right = max(x for p in polies for x,y in p)
    return [[(x-left+3,y) for x,y in p] for p in polies], right-left+6


def pack(fmt, *values):
    return struct.pack('>'+fmt, *values)


def checksum(data):
    data += bytes(-len(data)%4)
    return sum(struct.unpack('>'+ 'I'*(len(data)//4), data)) & 0xffffffff


def make_glyph(polygons):
    points = [(round(x*7.2), round((95-y)*7.2)) for polygon in polygons for x,y in polygon]
    if not points:
        return b'', (0,0,0,0)
    xs,ys=zip(*points); bounds=(min(xs),min(ys),max(xs),max(ys))
    ends=[]; count=0
    for p in polygons:
        count+=len(p); ends.append(count-1)
    dx=[x-(points[i-1][0] if i else 0) for i,(x,y) in enumerate(points)]
    dy=[y-(points[i-1][1] if i else 0) for i,(x,y) in enumerate(points)]
    data=pack('hhhhh',len(polygons),*bounds)+pack('H'*len(ends),*ends)+pack('H',0)+bytes([0x41]+[1]*(len(points)-1))+pack('h'*len(dx),*dx)+pack('h'*len(dy),*dy)
    return data,bounds


def build_font(family='KPP Ink', filename='kpp-ink.ttf', draw=shape, alphabet=None):
    if alphabet is None:
        alphabet = set(CAPS) | set(LOWER) | {c.lower() for c in CAPS if c.isalpha()}
    chars=sorted(alphabet | {' ', '\u00a0'})
    shapes={c: draw(c) for c in chars if c not in (' ','\u00a0')}
    data=b''; offsets=[]; metrics=[]; maxp=0; maxc=0; all_bounds=[]
    for c in [None]+chars:
        polygons,advance=shapes.get(c,([],32))
        if c is None:
            polygons,advance=draw('?')
        glyph,bounds=make_glyph(polygons)
        offsets.append(len(data)); data+=glyph+bytes(-len(glyph)%4)
        metrics.append((round(advance*7.2),bounds[0])); all_bounds.append(bounds)
        maxp=max(maxp,sum(map(len,polygons)));maxc=max(maxc,len(polygons))
    offsets.append(len(data)); n=len(metrics)
    x0=min(b[0] for b in all_bounds);y0=min(b[1] for b in all_bounds);x1=max(b[2] for b in all_bounds);y1=max(b[3] for b in all_bounds)
    tables={}
    tables['glyf']=data;tables['loca']=pack('I'*len(offsets),*offsets)
    tables['hmtx']=b''.join(pack('Hh',*m) for m in metrics)
    tables['maxp']=pack('IH13H',0x10000,n,maxp,maxc,0,0,1,0,0,0,0,0,0,0,0)
    tables['head']=pack('IIIIHHqqhhhhHHhhh',0x10000,0x10000,0,0x5f0f3cf5,3,1000,0,0,x0,y0,x1,y1,0,8,2,1,0)
    tables['hhea']=pack('IhhhHhhhhhh4hhH',0x10000,850,-260,0,max(a for a,b in metrics),x0,0,x1,1,0,0,0,0,0,0,0,n)
    # Unicode BMP cmap (format 4), сегмент на каждый символ + терминатор.
    codes=[ord(c) for c in chars]+[65535]; seg=len(codes); power=2**int(math.log2(seg))
    delta=[(i+1-code)&65535 for i,code in enumerate(codes[:-1])]+[1]
    fmt4=pack('HHHHHHH',4,16+8*seg,0,2*seg,2*power,int(math.log2(power)),2*seg-2*power)+pack('H'*seg,*codes)+pack('H',0)+pack('H'*seg,*codes)+pack('H'*seg,*delta)+bytes(seg*2)
    tables['cmap']=pack('HHHHIHHI',0,2,0,3,20,3,1,20)+fmt4
    names={1:family,2:'Regular',3:family+' 1.0',4:family+' Regular',5:'Version 1.0',6:family.replace(' ','')+'-Regular',0:'Original lettering for Coffee After Classes',13:'Designed for Coffee After Classes'}
    strings=b''; records=[]
    for nid,value in names.items():
        encoded=value.encode('utf-16-be');records.append(pack('6H',3,1,0x409,nid,len(encoded),len(strings)));strings+=encoded
    tables['name']=pack('HHH',0,len(records),6+12*len(records))+b''.join(records)+strings
    tables['post']=pack('IIhhIIIII',0x30000,0,-80,45,0,0,0,0,0)
    # OS/2 v0 со стандартной метрикой; латиница и кириллица объявлены в Unicode ranges.
    tables['OS/2']=pack('HhHHHhhhhhhhhhhh10s4I4sHHHhhhHH',0,round(sum(a for a,b in metrics)/n),400,5,0,650,600,0,75,650,600,0,250,45,250,0,bytes([2,11,6,3,3,4,2,2,2,4]),0x201,0,0,0,b'KPP ',0x40,min(codes),max(codes[:-1]),850,-260,0,850,260)
    count=len(tables);power=2**int(math.log2(count));offset=12+16*count
    directory=b'';body=b'';head_offset=0
    for tag,table in sorted(tables.items()):
        directory+=tag.encode()+pack('III',checksum(table),offset,len(table))
        if tag=='head':head_offset=offset
        padded=table+bytes(-len(table)%4);body+=padded;offset+=len(padded)
    font=bytearray(pack('IHHHH',0x10000,count,16*power,int(math.log2(power)),16*count-16*power)+directory+body)
    font[head_offset+8:head_offset+12]=pack('I',(0xb1b0afba-checksum(bytes(font)))&0xffffffff)
    (ROOT/'public/fonts'/filename).write_bytes(font)
    print(f'{family}: {len(chars)} characters, {len(font)} bytes')
    return shapes


HEADINGS = {
    'title': (650,385,[('КОФЕ',19,16,436,122,'#e9e0cf'),('ПОСЛЕ',31,142,588,122,'#e9e0cf'),('ПАР',100,267,412,116,'#dc2734')]),
    'about': (600,350,[('КТО ЗА',13,11,495,111,'#e9e0cf'),('ЭТИМ',34,127,413,108,'#e9e0cf'),('ШУМОМ?',8,242,572,104,'#dc2734')]),
    'demos': (600,182,[('ДЕМКИ',12,12,565,165,'#e9e0cf')]),
    'gear': (600,242,[('ИСТОЧНИК',10,12,575,109,'#e9e0cf'),('ШУМА',33,128,449,110,'#e9e0cf')]),
    'covers': (600,155,[('КАВЕРЫ',10,11,569,141,'#e9e0cf')]),
    'gallery': (765,137,[('ВНЕ',9,12,247,118,'#e9e0cf'),('КАДРА',293,12,455,118,'#e9e0cf')]),
    'footer': (1180,144,[('КОФЕ ПОСЛЕ ПАР',10,10,1160,132,'#e9e0cf')]),
}


def svg_headings(shapes):
    for name,(width,height,rows) in HEADINGS.items():
        groups=[]
        for line,x,y,w,h,color in rows:
            advances=sum(shapes[c][1] if c!=' ' else 32 for c in line)
            sx=w/advances;sy=h/124
            cursor=0;paths=[]
            for c in line:
                if c==' ':cursor+=32;continue
                polygons,advance=shapes[c]
                path=' '.join('M'+' '.join(f'{a+cursor:.2f},{b+13:.2f}' for a,b in poly)+'Z' for poly in polygons)
                paths.append(f'<path d="{path}"/>')
                cursor+=advance
            groups.append(f'<g fill="{color}" transform="translate({x} {y}) scale({sx:.5f} {sy:.5f})">'+''.join(paths)+'</g>')
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">'+''.join(groups)+'</svg>'
        (ROOT/f'public/lettering/ink-{name}.svg').write_text(svg,encoding='utf-8')


if __name__=='__main__':
    svg_headings(build_font())
