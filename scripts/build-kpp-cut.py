"""КПП Cut. Запуск: python3 scripts/build-kpp-cut.py. Сетка 100, ось Y вниз."""
import math
import random
import runpy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Из Ink берём сетку, исходные оси вспомогательных знаков и упаковку TrueType.
ink = runpy.run_path(str(ROOT / 'scripts/build-kpp-font.py'))
CAPS, LOWER = ink['CAPS'], ink['LOWER']
pack, checksum, make_glyph = ink['pack'], ink['checksum'], ink['make_glyph']
HEADINGS = ink['HEADINGS']

# Оси рубленой кисти: координаты и ширина нажима в узлах.
CAPS.update({
    'A': '1,104,7 25,1,15 58,102,9|4,72,15 49,55,9',
    'B': '8,3,17 15,103,13|6,10,17 47,1,14 56,19,13 17,51,16 45,42,14 60,64,17 12,96,13',
    'C': '55,20,8 35,2,17 7,26,19 12,78,20 30,95,14 59,68,10',
    'D': '6,1,18 14,101,14|5,9,16 33,3,15 58,41,20 52,70,16 11,96,11',
    'E': '6,7,19 14,96,18|3,13,17 58,-3,11|8,55,15 47,40,8|9,95,18 61,76,11',
    'F': '5,5,19 15,108,8|1,12,18 59,-2,11|8,55,17 48,39,7',
    'G': '53,15,9 34,3,18 7,28,17 12,81,20 31,95,14 57,70,14 54,46,13 31,54,10',
    'H': '5,0,17 16,103,13|50,-4,16 61,108,9|0,60,13 60,39,16',
    'I': '19,4,18 29,98,12|1,10,11 43,0,13|8,99,14 47,89,10',
    'J': '45,-3,19 55,76,16 25,96,18 2,68,9',
    'K': '5,-3,19 15,107,11|56,-5,12 13,52,18 65,103,7',
    'L': '6,-3,20 15,95,17 60,77,10',
    'M': '10,104,11 4,0,16 37,53,14 59,0,17 73,105,12',
    'N': '12,103,12 3,0,15 61,94,16 51,-4,14',
    'O': '39,2,17 6,24,18 10,74,20 29,97,14 61,72,19 56,21,18 37,1,17',
    'P': '6,4,20 17,110,10|4,11,16 44,1,16 61,24,18 13,61,13',
    'R': '6,4,19 17,106,11|4,10,16 45,1,16 58,23,15 14,55,16 65,101,8',
    'S': '54,2,10 18,9,18 4,37,16 51,55,19 55,75,15 9,101,10',
    'T': '1,15,17 65,-2,13|29,9,20 42,107,10',
    'U': '5,1,19 13,81,17 30,95,15 59,74,15 52,-3,15',
    'V': '2,1,18 39,101,12 60,-4,13',
    'W': '2,0,15 26,98,14 42,46,11 67,97,14 74,-3,13',
    'X': '1,0,15 66,102,10|56,-3,16 7,103,13',
    'Y': '2,1,18 35,47,14 56,-4,14|35,46,17 43,106,10',
    'Z': '1,12,14 54,1,17 10,96,16 65,80,12',
    'П': '5,7,18 16,103,14|3,12,17 50,1,18 65,105,10',
    'Л': '1,103,12 24,0,17 61,105,13',
    'И': '5,0,17 14,96,15 49,2,16 62,104,14',
    'Д': '7,84,13 23,10,15 44,3,16 60,79,15|4,107,9 1,88,14 69,74,16 75,103,9',
    'Ш': '4,0,17 14,97,17 77,82,17 67,-4,16|36,2,16 46,90,16',
    'У': '2,0,17 33,53,18|58,-3,16 15,106,11',
    'Ф': '33,-7,18 45,110,11|37,15,14 6,38,17 15,76,18 46,79,14 76,55,17 63,18,17 35,15,14',
    'Б': '56,-1,12 5,12,17 15,99,15|11,52,14 44,40,15 60,65,18 13,96,13',
    'Ь': '5,-2,17 15,99,15|11,51,14 42,39,15 58,63,17 14,96,12',
    'Ц': '4,0,17 14,94,17 60,82,17 50,-4,16|49,84,14 69,79,13 75,109,8',
    'Ч': '5,0,17 10,45,17 52,34,14|49,-3,17 60,105,12',
    'Ж': '40,-4,17 51,107,12|0,0,14 40,46,15 7,104,11|82,-3,12 51,46,16 96,100,9',
    'Я': '48,1,18 61,105,12|49,5,14 14,14,17 5,40,15 50,48,13|42,46,14 5,103,10',
    'Э': '2,25,10 28,3,18 53,23,16 58,72,18 12,100,11|15,59,11 56,44,15',
    'З': '1,13,15 46,2,15 52,18,15 19,49,13 48,42,15 61,69,16 11,101,12',
    'Ю': '5,0,17 16,106,11|10,56,14 35,48,14|62,2,15 33,26,16 39,78,16 55,95,15 84,71,17 78,19,16 60,2,14',
})
for c, latin in zip('АВЕКМНОРСТХ', 'ABEKMHOPCTX'):
    CAPS[c] = CAPS[latin]
CAPS['Ё'] = CAPS['E'] + '|12,-16,12 14,-7,10|36,-21,12 38,-12,10'
CAPS['Й'] = CAPS['И'] + '|10,-19,9 26,-8,10 40,-23,8'
CAPS['Щ'] = CAPS['Ш'] + '|68,84,15 85,79,13 91,108,9'
CAPS['Ы'] = CAPS['Ь'] + '|71,-2,16 82,103,13'
CAPS['Ъ'] = '0,12,13 24,3,16 34,98,15|29,51,14 61,39,15 77,63,17 33,96,12'
CAPS.update({'“': CAPS['"'], '”': CAPS['"'], '„': '7,86,12 3,104,4|25,84,13 21,103,4',
             '’': CAPS["'"], '‘': CAPS["'"]})
# Единая малая капитель кириллицы, латинские выносные оставляем на этикетках.
LOWER = {k:v for k,v in LOWER.items() if k.isascii()}


def brush(line, rng):
    for i, ((x,y,w),(u,v,z)) in enumerate(zip(line,line[1:])):
        length = math.hypot(u-x,v-y)
        dx, dy = (u-x)/length, (v-y)/length
        def point(t, offset):
            return x+dx*t-dy*offset, y+dy*t+dx*offset
        # Угловой срез пера, рваные кромки и независимые волоски на выходе.
        edges = []
        for side in (1,-1):
            edge = []
            a = -w*(.34 if i else side*.29)
            b = length + z*(.34 if i<len(line)-2 else -side*.35)
            n = max(2,round(length/6))
            chip = rng.randrange(1,n)
            for j in range(n+1):
                t = j/n
                r = (w*(1-t)+z*t)*(.5+.12*math.sin(math.pi*t))*rng.uniform(.91,1.09)
                s = a+(b-a)*t
                if j==chip and length>32:
                    edge += [point(s-2,side*r),point(s+1,side*r*.47)]
                edge.append(point(s+1.5 if j==chip else s,side*r))
            edges.append(edge)
        yield edges[0]+edges[1][::-1]
        if length>36:
            for side in (1,-1):
                end = length + rng.uniform(4,14) if i==len(line)-2 else length
                yield [point(length*.56,side*(w+z)*.31),point(end,side*z*.41),
                       point(length*.77,side*z*.26)][::side]


def shape(char):
    definition = LOWER.get(char) or CAPS[char.upper()]
    rng = random.Random(ord(char.upper()))
    small = char.islower() and char not in LOWER
    slope = rng.uniform(-.055,.055) + (.19 if char in LOWER or char.isdigit() else 0)
    polygons = []
    for line in ink['strokes'](definition):
        for poly in brush(line,rng):
            points = []
            for x,y in poly:
                x += (y-50)*slope
                if small:
                    x,y = x*.81, y*.74+25
                elif char in LOWER:
                    y += 12
                points.append((x,y))
            area = sum(a*d-c*b for (a,b),(c,d) in zip(points,points[1:]+points[:1]))
            polygons.append(points if area>0 else points[::-1])
    left = min(x for p in polygons for x,y in p)
    right = max(x for p in polygons for x,y in p)
    return [[(x-left+3,y) for x,y in p] for p in polygons], right-left+6

def build_font():
    chars=sorted(set(CAPS)|set(LOWER)|{c.lower() for c in CAPS if c.isalpha()}|{' ', '\u00a0'})
    shapes={c: shape(c) for c in chars if c not in (' ','\u00a0')}
    data=b''; offsets=[]; metrics=[]; maxp=0; maxc=0; all_bounds=[]
    for c in [None]+chars:
        polygons,advance=shapes.get(c,([],32))
        if c is None:
            polygons,advance=shape('?')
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
    names={1:'KPP Cut',2:'Regular',3:'KPP Cut 1.0',4:'KPP Cut Regular',5:'Version 1.0',6:'KPPCut-Regular',0:'Original lettering for Coffee After Classes',13:'Designed for Coffee After Classes'}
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
    (ROOT/'public/fonts/kpp-cut.ttf').write_bytes(font)
    print(f'KPP Cut: {len(chars)} characters, {len(font)} bytes')
    return shapes


def posters(shapes):
    # Оптическая подгонка плакатных пар. Фактура запечена в контур.
    kern = {'КО':-6,'ОФ':0,'СЛ':-6,'ПА':3,'АР':-4,'АВ':-5,'КА':-7,'РА':-10,'ТО':-5,'ЗА':-7}
    for name,(width,height,rows) in HEADINGS.items():
        groups = []
        for line,x,y,w,h,color in rows:
            cursor = 0
            paths = []
            for i,c in enumerate(line):
                if c==' ':
                    cursor += 31
                    continue
                cursor += kern.get(line[max(0,i-1):i+1],0)
                polygons,advance = shapes[c]
                lift = [0,-3,2,-2,1][i%5]
                path = ''.join('M'+' '.join(f'{round(a+cursor)},{round(b+15+lift)}' for a,b in poly)+'Z' for poly in polygons)
                paths.append(f'<path d="{path}"/>')
                cursor += advance
            groups.append(f'<g fill="{color}" transform="translate({x} {y}) scale({w/cursor:.5f} {h/130:.5f})">'+''.join(paths)+'</g>')
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">'+''.join(groups)+'</svg>'
        (ROOT/f'public/lettering/cut-{name}.svg').write_text(svg,encoding='utf-8')


if __name__=='__main__':
    posters(build_font())
