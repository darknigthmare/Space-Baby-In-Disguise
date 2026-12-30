"""Accessoires de Bellhaven. Blender 4.3 avec Pillow dans son Python.
Depuis la racine, lancer blender -b --factory-startup --python scripts/mission_props.py
Les coordonnées de dessin sont en mètres, Y vers le haut et Z vers le spectateur.
Les polices du dépôt sont utilisées pour cuire l'étiquette dans le fichier GLB.
"""
from pathlib import Path
import math
import struct
import json
from tempfile import TemporaryDirectory

import bpy
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "game/assets"
TAU = math.tau
sin, cos = math.sin, math.cos


def material(name, color, rough=.42, metal=.05, emit=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.use_backface_culling = True
    rgba = [pow(v / 255, 2.2) for v in bytes.fromhex(color)] + [1.]
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = rgba
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    if emit:
        shader.inputs['Emission Color'].default_value = rgba
        shader.inputs['Emission Strength'].default_value = emit
    return m


class Geometry:
    """Un objet au pivot d'origine, une primitive exportée par matériau."""
    def __init__(self):
        self.vertices, self.faces, self.data, self.materials = [], [], [], []

    def point(self, x, y, z):
        self.vertices.append((x, -z, y))
        return len(self.vertices)-1

    def face(self, m, indices, smooth=False, uv=None, flip=False):
        if m not in self.materials:
            self.materials.append(m)
        self.faces.append(indices[::-1] if flip else indices)
        self.data.append((self.materials.index(m), smooth, uv))

    def lathe(self, m, profile, n=32, mapping=None, transform=None, flip=False):
        # Profil parcouru de bas en haut sur la face extérieure.
        rows = []
        for r, h in profile:
            row = []
            for j in range(n):
                a = (j / n - .5) * TAU
                p = (sin(a)*r, h, cos(a)*r)
                row.append(self.point(*(transform(*p) if transform else p)))
            rows.append(row)
        for k, (bottom, top) in enumerate(zip(rows, rows[1:])):
            for j in range(n):
                b = (j+1) % n
                uv = None
                if mapping:
                    u, v = j/n, (j+1)/n
                    uv = [(u, mapping[k]), (v, mapping[k]),
                          (v, mapping[k+1]), (u, mapping[k+1])]
                self.face(m, [bottom[j], bottom[b], top[b], top[j]], True, uv, flip)
        return rows

    def finish(self, name):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        for m in self.materials:
            mesh.materials.append(m)
        uvmap = mesh.uv_layers.new(do_init=False) if any(d[2] for d in self.data) else None
        for face, (index, smooth, uv) in zip(mesh.polygons, self.data):
            face.material_index = index
            face.use_smooth = smooth
            if uv:
                for loop, coord in zip(face.loop_indices, uv):
                    uvmap.data[loop].uv = coord
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        return obj


def export(name, max_triangles):
    target = OUT / (name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_yup=True,
                              export_texcoords=True, export_animations=False)
    data = target.read_bytes()
    length = struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:20+length])
    chunks = [p for mesh in doc['meshes'] for p in mesh['primitives']]
    triangles = sum(doc['accessors'][p['indices']]['count']//3 for p in chunks)
    assert len(chunks) < 10 and triangles <= max_triangles and len(data) < 600000
    assert all('uri' not in row for row in doc.get('images', [])+doc['buffers'])
    print(name, '•', len(data), 'octets •', triangles, 'triangles •', len(chunks), 'primitives')
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)


def attach_image(m, im, name):
    with TemporaryDirectory() as work:
        path = Path(work) / (name+'.png')
        im.save(path)
        image = bpy.data.images.load(str(path))
        image.pack()
    tree = m.node_tree
    tex = tree.nodes.new('ShaderNodeTexImage')
    tex.image = image
    tree.links.new(tex.outputs['Color'], tree.nodes.get('Principled BSDF').inputs['Base Color'])


def plate_image(m):
    # Plaque imaginaire de la fête du port, assortie aux enseignes du bureau.
    im = Image.new('RGB', (448, 112), '#fff2d6')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 57, 112), '#157e8a')
    d.ellipse((9, 25, 50, 66), '#ffad4b')
    d.polygon([(10, 64), (28, 62), (28, 33)], '#123748')
    d.polygon([(33, 38), (33, 63), (50, 63)], '#db4e2a')
    d.line([(6, 73), (52, 73)], '#fff2d6', 4)
    d.rectangle((57, 0, 448, 30), '#143d4c')
    font = str(ROOT / 'assets/fonts/barlow-condensed/BarlowCondensed_700Bold.ttf')
    d.text((247, 12), 'B E L L H A V E N', '#fff2d6', ImageFont.truetype(font, 24), anchor='mm')
    d.text((248, 64), 'BH    02    08', '#123748', ImageFont.truetype(font, 83), anchor='mm')
    for x in (80, 426):
        d.ellipse((x-5, 65, x+5, 75), '#86774a')
    attach_image(m, im, 'Festival')


def milk_wrap(m):
    # Vue de face au centre de la texture, joint sous le code-barres au dos.
    width, height = 1536, 512
    cream, ink, blue, red, gold = '#fff1cb', '#123748', '#157e8a', '#d85335', '#f7b348'
    im = Image.new('RGB', (width, height), cream)
    d = ImageDraw.Draw(im)
    def text(x, y, value, size, color, style='barlow-condensed/BarlowCondensed_700Bold.ttf'):
        font = ImageFont.truetype(str(ROOT / 'assets/fonts' / style), size)
        d.text((x, y), value, fill=color, anchor='mm', font=font)
    for i, color in enumerate([blue, cream, ink]):
        d.polygon([(x, 340+i*24+16*sin(x/59.+i*.25)+9*cos(x/24.))
                   for x in range(width+1)] + [(width, height), (0, height)], fill=color)
    for y, h, color in [(0, 27, blue), (37, 5, gold), (491, 4, gold)]:
        d.rectangle((0, y, width, y+h), color)
    # Soleil levant et voilier, reprise du motif du festival.
    d.ellipse((715, 57, 821, 163), gold)
    d.polygon([(721, 127), (761, 127), (761, 71)], ink)
    d.polygon([(770, 128), (806, 128), (770, 85)], red)
    d.polygon([(707, 135), (829, 135), (796, 158), (742, 158)], ink)
    for x in (570, 634, 903, 966):
        y = 114 + 12*cos(x/90)
        d.polygon([(x+cos(i*TAU/8)*(17 if i%2==0 else 6),
                    y+sin(i*TAU/8)*(21 if i%2==0 else 6)) for i in range(8)], red)
    text(768, 224, 'LAIT', 164, ink)
    d.rounded_rectangle((648, 291, 888, 335), 17, red)
    text(768, 308, 'EN POUDRE', 36, cream)
    text(768, 426, 'B E L L H A V E N', 37, cream)
    text(768, 464, '800 g', 25, gold)
    for x in (330, 1206):
        d.ellipse((x-81, 113, x+81, 275), blue)
        d.ellipse((x-74, 120, x+74, 268), cream, ink, width=3)
        text(x, 171, 'FÊTE', 47, ink)
        text(x, 216, 'DU PORT', 34, red)
        text(x, 315, 'ÉDITION LOCALE', 28, ink)
        text(x, 432, 'LOT   /   08', 30, cream)
    for x in (108, width-108):
        for i in range(43):
            d.rectangle((x-67+i*3, 137, x-67+i*3+(i*i//5)%3, 237), fill=ink)
        text(x, 261, '0 8  0 2  0 3', 20, ink)
    attach_image(m, im, 'Bellhaven')


def milk():
    shell, orbit = Geometry(), Geometry()
    wrap = material('MilkCream', 'ffffff', .6, 0)
    milk_wrap(wrap)
    blue = material('MilkBlue', '127584')
    gold = material('MilkGold', 'f1b055', .33, .3)
    silver = material('OrbitMetal', '293e50', .28, .46)
    pulse = material('OrbitGlow', '65fbdb', .28, .1, .9)
    shell.lathe(wrap, [(.071, .024), (.071, .173)], n=40, mapping=[0., 1.])
    # Ourlet, couvercle et anneaux de sertissage.
    base = shell.lathe(blue, [(.048, .014), (.065, .011), (.068, 0), (.071, 0),
                              (.072, .005), (.072, .019), (.071, .025)], n=36)
    shell.face(blue, base[0][::-1])
    shell.lathe(gold, [(.071, .017), (.0728, .018), (.0728, .023), (.071, .024)])
    shell.lathe(gold, [(.071, .167), (.0728, .168), (.0728, .173), (.071, .174)])
    cap = shell.lathe(blue, [(.071, .171), (.074, .171), (.075, .174), (.075, .186),
                             (.073, .19), (.067, .19), (.065, .186), (.061, .186)], n=36)
    shell.face(blue, cap[-1])
    shell.lathe(gold, [(.046, .186), (.045, .187), (.042, .187), (.041, .186)])
    # Anneau indépendant visible par dessous, six segments de guidage.
    orbit.lathe(silver, [(.038, .006), (.05, .006), (.054, .009), (.051, .012),
                         (.038, .012), (.035, .009), (.038, .006)])
    orbit.lathe(pulse, [(.04, .006), (.041, .004), (.047, .004), (.048, .006)])
    for i in range(6):
        a = i * TAU / 6
        orbit.lathe(gold, [(.003, .003), (.004, .004), (.004, .012), (.003, .013)],
                    8, transform=lambda x, y, z: (x+.044*sin(a), y, z+.044*cos(a)))
    shell.finish('Lait')
    orbit.finish('Orbite')
    export('milk', 4000)



def bar(g, m, start, end, width, height, up=(0, 1, 0)):
    # Prismatique, orienté selon son arête longitudinale.
    z = (Vector(end)-Vector(start)).normalized()
    x = Vector(up).cross(z)
    if x.length < .00001:
        x = Vector((1, 0, 0))
    x.normalize()
    y = z.cross(x)
    corners = []
    for p in (start, end):
        corners.append([g.point(*(Vector(p) + x*(sx*width/2) + y*(sy*height/2)))
                        for sx, sy in [(-1, -1), (1, -1), (1, 1), (-1, 1)]])
    a, b = corners
    g.face(m, a[::-1])
    g.face(m, b)
    for i in range(4):
        j = (i+1) % 4
        g.face(m, [a[i], a[j], b[j], b[i]])


def band(g, m, path, width, height):
    for a, b in zip(path, path[1:]):
        bar(g, m, a, b, width, height)


def loft(g, materials, rings, closed=True, flip=False):
    """Les anneaux suivent le contour du véhicule, d'une portière à l'autre."""
    rows = [[g.point(*p) for p in ring] for ring in rings]
    n = len(rows[0])
    for m, bottom, top in zip(materials, rows, rows[1:]):
        for i in range(n if closed else n-1):
            j = (i+1) % n
            g.face(m, [bottom[i], bottom[j], top[j], top[i]], True, flip=flip)
    return rows


def car():
    g = Geometry()
    paint = material('CarPaint', 'df6545', .31, .19)
    metal = material('Rim', 'b1bdbb', .3, .46)
    trim = material('Trim', '203842', .48, .1)
    tire = material('Tyre', '18242c', .85, 0)
    glass = material('Glass', '325463', .18, .16)
    head = material('HeadLight', 'fff3c9', .23, .05, .72)
    tail = material('TailLight', 'ff3124', .23, .05, .53)
    plate = material('Plate', 'ffce78', .41, .05)
    placard = material('Festival', 'ffffff', .53, 0)
    plate_image(placard)
    wheels = (1.32, -1.32)
    # Carrosserie. Le profil de chaque passage de roue épouse l'arc du pneu.
    half = [(0, 2.071), (.43, 2.068), (.696, 2.047), (.807, 2.008),
            (.873, 1.916), (.899, 1.787)]
    for axle in wheels:
        for i in range(13):
            a = math.pi*i/12
            half.append((.91, axle+.378*cos(a)))
        if axle > 0:
            half.extend([(.906, .831), (.9, .272), (.9, -.67)])
    half.extend([(.89, -1.84), (.855, -1.94), (.767, -2.043),
                 (.587, -2.076), (.351, -2.089), (0, -2.09)])
    perimeter = half + [(-x, z) for x, z in half[1:-1][::-1]]
    body = [[] for _ in range(9)]
    for x, z in perimeter:
        dist = min(abs(z-c) for c in wheels)
        y0 = (.332+math.sqrt(max(0, .378**2-dist**2))) if dist <= .378001 else .189
        arch = max(0, y0-.56)
        belt = .858 + .05*z - .05*max(0, -z-1.42)
        shoulder = max(belt-.035, y0+.06)
        knee = max(.434, y0+.03)
        body[0].append((x*.92, y0+.009, z*.977))
        body[1].append((x*.983, y0, z*.99))
        body[2].append((x*.985, y0+.029-arch*.1, z*.994))
        body[3].append((x*.999, knee, z))
        body[4].append((x*.989, .61*knee+.39*shoulder, z))
        body[5].append((x*.995, .3*knee+.7*shoulder, z*.997))
        body[6].append((x, shoulder, z*.988))
        body[7].append((x*.972, max(belt, shoulder+.022), z*.963))
        body[8].append((x*.92, max(belt+.023, shoulder+.039), z*.945))
    hull = loft(g, [trim, trim, paint, paint, paint, paint, paint, paint], body)
    # Le capot et le soubassement utilisent une épine centrale.
    n = len(half)
    for row, m, below in [(hull[0], trim, True), (hull[-1], paint, False)]:
        for i in range(n-1):
            right, left = i+1, -(i+1)
            face = [row[i], row[right]]
            if i < n-2:
                face.append(row[left])
            if i:
                face.append(row[-i])
            g.face(m, face, True, flip=below)
    # Pavillon. Les montants A, B et C sont distincts du vitrage.
    def cabin_loop(level):
        w, yf, front, yr, back = level
        r = [
            (0, yr+.012, back+.050), (.73*w, yr+.008, back+.035),
            (.922*w, yr, back), (.983*w, yr, back-.085),
            (w, yr-.006, back-.21),
            (w, yr*.79+yf*.21, back*.79+front*.21),
            (w, yr*.775+yf*.225, back*.775+front*.225),
            (w, yr*.535+yf*.465, back*.535+front*.465),
            (w, yr*.49+yf*.51, back*.49+front*.51),
            (w, yr*.45+yf*.55, back*.45+front*.55),
            (w, yr*.24+yf*.76, back*.24+front*.76),
            (w*.99, yf, front+.18), (.97*w, yf, front+.079),
            (.913*w, yf, front), (.59*w, yf+.008, front-.056),
            (0, yf+.012, front-.073)]
        return r+[(-x,y,z) for x,y,z in r[1:-1][::-1]]
    levels = [
        (.855, .809, -1.18, .923, 1.819),
        (.847, .856, -1.163, .989, 1.805),
        (.837, .887, -1.13, 1.009, 1.794),
        (.819, .931, -1.08, 1.039, 1.761),
        (.737, 1.347, -.453, 1.359, 1.455),
        (.725, 1.389, -.369, 1.4, 1.393),
        (.712, 1.426, -.308, 1.432, 1.352),
        (.675, 1.457, -.212, 1.461, 1.286),
        (.602, 1.468, -.149, 1.47, 1.24),
        (.49, 1.474, -.077, 1.476, 1.18)]
    cabin = loft(g, [paint, trim, glass, glass, glass, trim, paint, paint, paint],
                 [cabin_loop(v) for v in levels])
    g.face(paint, cabin[-1])
    # Affecter les montants au vitrage lui-même pour conserver un profil continu.
    width = len(cabin[0])
    offset = len(g.data)-1-width*(len(cabin)-1)
    for row in (2,3,4):
        for j in range(width):
            edge = min(j, width-j-1)
            if edge in (2,3,5,7,12):
                index = offset+width*row+j
                m = paint if edge in (2,3,12) else trim
                g.data[index] = (g.materials.index(m), True, None)
    for sign in (-1, 1):
        for points in [
            [(.872,.821,-.945),(.908,.772,-.929),(.904,.524,-.885),(.899,.286,-.837)],
            [(.853,.898,.289),(.901,.828,.297),(.894,.594,.298),(.901,.294,.306)],
            [(.859,.956,1.214),(.911,.889,1.211),(.911,.747,1.142),
             (.911,.699,1.055),(.914,.592,.97),(.905,.445,.912),(.891,.291,.839)]
        ]:
            band(g, trim, [(sign*x,y,z) for x,y,z in points],.005,.005)
        bar(g, metal, (sign*.848, .881, -1.002), (sign*.845, 1.006, 1.604), .018, .013)
        bar(g, trim, (sign*.883, .242, -.919), (sign*.888, .242, .927), .042, .105)
        bar(g, metal, (sign*.9, .252, -.858), (sign*.904, .252, .853), .016, .018)
        for z in [.031, 1.013]:
            y = .77+.062*z
            bar(g, trim, (sign*.903, y, z-.085), (sign*.906, y+.009, z+.081), .02, .033)
            bar(g, metal, (sign*.915, y+.007, z-.062), (sign*.916, y+.013, z+.078), .017, .021)
        # Rétroviseur bicolore.
        bar(g, trim, (sign*.801, .937, -.939), (sign*.933, .983, -.889), .069, .042)
        bar(g, paint, (sign*.917, 1.018, -.932), (sign*.928, 1.018, -.856), .181, .088)
        bar(g, trim, (sign*.932, 1.004, -.863), (sign*.932, 1.004, -.846), .173, .089)
        bar(g, metal, (sign*.932, 1.005, -.846), (sign*.932, 1.005, -.838), .151, .067)
        # Roues et arches.
        for axle in wheels:
            arc = [math.pi*i/16 for i in range(17)]
            arc_rows = [[(sign*x, .33+sin(a)*r, axle+cos(a)*r) for a in arc]
                        for x,r in [(.816,.361), (.906,.36), (.918,.37), (.918,.389), (.899,.392)]]
            loft(g, [tire, trim, trim, paint], arc_rows, False, flip=sign>0)
            def wheel(x,h,z):
                return (sign*h, .33-x, axle+z)
            g.lathe(tire, [(.206,.701), (.28,.701), (.311,.717), (.33,.749),
                           (.33,.87), (.319,.901), (.285,.913), (.218,.913), (.21,.899)],
                    28, transform=wheel, flip=sign<0)
            g.lathe(metal, [(.196,.86), (.225,.904), (.225,.914), (.211,.917), (.201,.91)],
                    24, transform=wheel, flip=sign<0)
            inner = g.lathe(trim, [(.20,.882), (.211,.898), (.204,.902)],
                            24, transform=wheel, flip=sign<0)
            g.face(trim, inner[-1], flip=sign<0)
            for i in range(5):
                a = TAU*i/5
                bar(g, metal, (sign*.91, .33+.044*sin(a), axle+.044*cos(a)),
                    (sign*.91, .33+.212*sin(a+.18), axle+.212*cos(a+.18)), .009,.047,(0,cos(a),-sin(a)))
            hub = g.lathe(metal, [(.065,.907), (.062,.919), (.054,.924)],
                          16, transform=wheel, flip=sign<0)
            g.face(metal, hub[-1], flip=sign<0)
            disk = g.lathe(paint, [(.036,.924), (.033,.927)], 12, transform=wheel, flip=sign<0)
            g.face(paint, disk[-1], flip=sign<0)
    # Un fin bandeau lie les optiques arrière. Le diffuseur avant reste ouvert.
    bar(g, trim, (-.699,.766,2.053), (.699,.766,2.053), .044,.159)
    bar(g, tail, (-.593,.799,2.082), (.593,.799,2.082), .014,.016)
    bar(g, trim, (-.656,.303,2.052), (.656,.303,2.052), .077,.152)
    bar(g, trim, (-.66,.431,-2.085), (.66,.431,-2.085), .067,.178)
    for j in range(3):
        y = .378+.05*j
        bar(g, metal, (-.593,y,-2.119), (.593,y,-2.119), .009,.011)
    for s in (-1,1):
        band(g, trim, [(s*.689,.77,2.053), (s*.821,.779,1.996), (s*.884,.815,1.827)], .054,.161)
        for y in (.747,.801):
            band(g, tail, [(s*.451,y,2.086), (s*.692,y,2.081), (s*.835,y+.012,2.019),
                           (s*.909,y+.045,1.834)], .017,.034)
        bar(g, head, (s*.347,.749,2.079), (s*.433,.749,2.079), .021,.023)
        bar(g, tail, (s*.525,.324,2.093), (s*.616,.324,2.093), .012,.028)
        band(g, trim, [(s*.32,.624,-2.086), (s*.61,.624,-2.063), (s*.774,.643,-2.026),
                       (s*.847,.68,-1.92)], .056,.119)
        band(g, head, [(s*.371,.637,-2.114), (s*.611,.637,-2.092), (s*.781,.656,-2.055),
                       (s*.866,.687,-1.935)], .015,.044)
        bar(g, plate, (s*.795,.599,-2.017), (s*.864,.624,-1.926), .02,.02)
    # Becquet, essuie-glace arrière, troisième feu stop et emblèmes.
    bar(g, paint, (-.705,1.409,1.425), (.705,1.409,1.425), .221,.056)
    bar(g, tail, (-.313,1.407,1.538), (.313,1.407,1.538), .01,.021)
    bar(g, trim, (.031,1.053,1.825), (.401,1.064,1.788), .028,.027)
    bar(g, trim, (.113,1.068,1.807), (.626,1.073,1.774), .023,.014)
    for s in (-1, 1):
        depth = 2.071 if s>0 else 2.09
        y = .55 if s>0 else .43
        z = s*(depth+(.018 if s>0 else .041))
        bar(g, trim, (-.243,y,z), (.243,y,z), .021,.143)
        corners = [(0, 0), (1, 0), (1, 1), (0, 1)]
        g.face(placard, [g.point((u-.5)*.46*s, y+(v-.5)*.115, z+s*.012)
                         for u,v in corners], uv=corners)
        y = .761 if s>0 else .621
        z = s*(depth+.024)
        for side in (-1,1):
            bar(g, metal, (side*.069,y+.029,z), (0,y-.022,z), .018,.018)
    g.finish('Bellhaven Sillage')
    export('car', 12000)

if __name__ == '__main__':
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    milk()
    car()
