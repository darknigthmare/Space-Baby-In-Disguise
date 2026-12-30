"""Depuis la racine, blender -b --factory-startup --python scripts/coffee_machine.py"""
import math
from pathlib import Path
import bpy
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
def enamel(name, color, rough=.35, metal=.05):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    c=[(v/255.)**2.2 for v in bytes.fromhex(color)]+[1.]
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=c
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    m.diffuse_color=c
    return m
ivory=enamel('Ivoire','ead9bc')
dark=enamel('Caoutchouc','152c32',.52)
navy=enamel('Atlantique','19565b',.26,.24)
steel=enamel('Acier','bbcad0',.32,.42)
orange=enamel('Mandarine','fe7531',.3)
gold=enamel('Cuivre','d69557',.24,.4)
mint=enamel('Menthe','74ffe4')
ink=enamel('Ombre','071b23')
def pos(p):
    x,y,z=p
    return (x,-z,y)
def finish(o,name,mat,radius):
    o.name=name
    o.data.materials.append(mat)
    if radius:
        b=o.modifiers.new('Arrondi','BEVEL')
        b.width=radius
        b.segments=3
        b.harden_normals=True
        o.modifiers.new('Reflets','WEIGHTED_NORMAL')
    return o
def box(name,p,sz,mat,radius=.008):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos(p))
    o=bpy.context.object
    o.dimensions=(sz[0],sz[2],sz[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,name,mat,radius)
def cyl(p,r,h,mat,front=False,n=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=pos(p),rotation=(math.pi/2 if front else 0,0,0))
    return finish(bpy.context.object,'Tour',mat,min(.003,h*.2,r*.18))
def lettering(s,x,y,d,size,mat):
    bpy.ops.object.text_add(location=pos((x,y,d)),rotation=(math.pi/2,0,0))
    o=bpy.context.object
    o.data.body=s
    o.data.align_x='CENTER'
    o.data.align_y='CENTER'
    o.data.size=size
    o.data.extrude=.0006
    o.data.materials.append(mat)
    bpy.ops.object.convert(target='MESH')
for x in [-.425,.425]:
    for z in [-.21,.21]:cyl((x,.025,z),.045,.05,dark)
box('Socle',(0,.07,0),(1.04,.082,.6),navy,.035)
box('Dos',(0,.39,-.192),(1.02,.66,.215),ivory,.046)
box('Tablier',(0,.336,-.078),(.91,.42,.045),ink,.012)
for x in [-.47,.47]:
    box('Epaule',(x,.405,-.048),(.118,.61,.486),navy,.046)
    box('Liseré',(x,.405,.196),(.032,.39,.01),gold,.004)
box('Grille',(0,.114,.125),(.813,.014,.327),steel,.005)
for i in range(-16,17):
    box('Ecoulement',(i*.023,.122,.125),(.011,.003,.273),dark,.001)
box('Pavillon',(0,.626,.005),(1.1,.312,.625),ivory,.055)
box('Joint',(0,.637,.319),(1.021,.232,.029),gold,.014)
box('Platine',(0,.637,.333),(1.006,.217,.024),navy,.012)
box('Ecume',(0,.781,.0),(1.012,.025,.529),steel,.01)
for j in range(3):
    cyl((0,.628,.35+j*.005),[.085,.076,.065][j],.012,[dark,steel,ivory][j],True,48)
for j in range(13):
    a=math.radians(120-j*20)
    mark=box('Trait',(.052*math.sin(a),.628+.052*math.cos(a),.367),(.003,.012,.002),ink if j>2 else orange,0)
    mark.rotation_euler.y=a
box('Manometre',(.015,.646,.371),(.005,.061,.003),orange,0).rotation_euler.y=.71
cyl((0,.628,.375),.008,.01,dark,True)
lettering('BAR',0,.601,.368,.014,ink)
for side in [-1,1]:
    x=.19*side
    for y,r,h,m in [(.468,.101,.054,steel),(.432,.085,.029,dark),(.411,.065,.022,gold),(.386,.017,.041,steel)]:
        cyl((x,y,.16),r,h,m)
    cyl((x,.64,.356),.051,.025,dark,True)
    cyl((x,.64,.377),.041,.033,orange if side<0 else mint,True)
    lettering('01' if side<0 else '02',x,.64,.396,.033,dark)
    for dx in [-.08,.08]:
        cyl((x+dx,.638,.35),.009,.013,steel,True,16)
    for j in range(6):
        box('Ouies',(side*(.32+.024*j),.65,.346),(.011,.086,.005),ink,.002)
    lettering('B E L L H A V E N' if side<0 else 'S E R I E   0 3',side*.38,.563,.347,.018,ivory)
    for y in [.535,.736]:
        cyl((side*.48,y,.348),.007,.012,steel,True,12)
for o in list(bpy.context.scene.objects):
    bpy.context.view_layer.objects.active=o
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.join()
bpy.context.object.name='Bellhaven Dual 03'
bpy.ops.object.origin_set(type='ORIGIN_CURSOR',center='MEDIAN')
target=Path(__file__).resolve().parents[1]/'game/assets/dual-03.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_yup=True,export_texcoords=False,export_animations=False)
