"""Banner pictures: our own product photos, cut out, standing in a set that Blender lights.
python scenes.py <cut-outs dir> <rugs dir> <out dir> <scene> <w|m> [scale %] [samples]
The set is rendered with hidden stand-ins that throw the shadows; the photos are then laid over it untouched, so the pieces keep their real look."""
import bpy, sys, math, random
from mathutils import Vector
from PIL import Image, ImageFilter
CUT, RUG, OUT, NAME, FR = sys.argv[1:6]; PCT = int(sys.argv[6]) if len(sys.argv) > 6 else 100; SPP = int(sys.argv[7]) if len(sys.argv) > 7 else 96
# items: (id, x, depth, height in metres, base, options). x runs left to right, depth 0 is the front, wall is the depth of the back wall
S = dict(
 living=dict(ex=-.42, wall='#e9e2d8', floor='#cbb9a4', back=2.1, sun=(-46, 34), view=(.62, 5.5), m=(-.12, 3.95), arch=[(-.25, 3.1, 2.55)], rug=('6700', -.25, .62, 3.3, 1.75),
   items=[('4549', -.3, 1.15, .92, 0), ('6276', -1.78, 1.2, .34, .55), ('6707', -1.78, 1.22, .56, 0), ('6672', 1.32, .5, .8, 0), ('6713', -.35, .08, .4, 0), ('5446', .95, 1.3, 1.25, 1.62)]),
 scents=dict(ex=-0.3, wall='#ddd6cc', floor='#d9cbb9', back=1.5, sun=(-50, 38), view=(.35, 4.7), m=(-.42, 2.75), arch=[], boxes=[(-1.45, .55, .7, .7, .42), (-.62, .75, .72, .7, .8), (.25, .5, .74, .7, .56), (-.62, .05, 1.0, .5, .2)], unit=1,
   items=[('457', -1.45, .5, .98, .42), ('1087', -.62, .7, 1.0, .8), ('1851', .25, .45, .92, .56), ('1493', -.8, .02, .42, .2)]),
 dining=dict(ex=-0.42, wall='#e6e1d9', floor='#c4ae98', back=1.9, sun=(-48, 36), view=(.5, 5.9), m=(-.35, 4.0), arch=[(-.35, 2.5, 2.6)],
   items=[('6666', -.9, 1.15, .86, 0), ('6666', .2, 1.15, .86, 0), ('6656', -.35, .55, .83, 0), ('6689', -1.95, .5, .86, 0), ('6689', 1.25, .5, .86, 0, dict(flip=1)), ('3436', -.45, .75, .34, .80), ('5420', -.95, .8, .5, 1.62, dict(cord=1)), ('5420', .25, .8, .4, 1.86, dict(cord=1))]),
 outdoor=dict(ex=-0.95, wall='#e8e3da', floor='#cbbfb0', back=2.3, sun=(-42, 40), view=(.5, 5.4), m=(-.32, 3.95), arch=[(1.95, 1.0, 2.2)], palm=1, tiles=1,
   items=[('118', -.6, 1.15, 1.02, 0), ('5447', -1.85, .75, .5, 0), ('125', 1.05, .55, .84, 0, dict(flip=1)), ('129', -.05, .12, .56, 0), ('5294', -.05, .3, .22, .52)]),
 chairs=dict(ex=-.42, wall='#e6dfd5', floor='#cbb9a4', back=1.8, sun=(-46, 35), view=(.72, 4.9), m=(.02, 3.3), arch=[(.05, 2.5, 2.5)], rug=('6700', .05, .6, 2.9, 1.6),
   items=[('5450', -1.2, 1.15, 1.02, 0), ('6671', -.68, .62, .88, 0), ('6687', .1, .8, .52, 0), ('3436', .1, .8, .26, .52), ('6672', .92, .5, .84, 0), ('5424', .1, 1.0, .5, 1.62, dict(cord=1))]),
 hospitality=dict(ex=-0.25, wall='#d8cfc3', floor='#cdc3b6', back=1.5, sun=(-50, 38), view=(.6, 5.0), m=(-.05, 2.7), arch=[], boxes=[(-.95, .6, .8, .7, .5), (.75, .7, .85, .7, .72), (-.1, .15, 1.3, .6, .24)],
   items=[('4014', -.95, .5, .92, .5), ('6632', .75, .6, .82, .72), ('2214', .12, .1, .86, .24), ('2118', -.5, .0, .34, .24)]),
 lighting=dict(ex=0, wall='#4a3d34', floor='#43372f', back=1.4, sun=(-60, 30), view=(.5, 5.2), m=(0, 2.9), arch=[], dim=1, boxes=[(-.9, .7, .8, .7, .55), (.75, .6, .8, .7, .4)],
   items=[('5420', -.95, .9, .54, 1.5, dict(cord=1, glow=1)), ('5424', .1, .7, .74, 1.18, dict(cord=1, glow=1)), ('5446', 1.0, .9, 1.3, 1.36, dict(glow=.35)), ('5455', -.9, .6, .78, .55), ('6276', .75, .5, .8, .4)]),
 bedroom=dict(ex=-0.35, wall='#ddd5cb', floor='#c4b09b', back=1.7, sun=(-48, 36), view=(.5, 6.4), m=(0, 3.6), arch=[],
   items=[('1823', 0, 1.0, 1.42, 0), ('1826', -1.34, .5, .6, 0), ('1826', 1.34, .5, .6, 0), ('6276', -1.34, .6, .38, .59), ('6276', 1.34, .6, .38, .59)]),
 rugs=dict(ex=-0.42, wall='#e6e1d9', floor='#cbb9a4', back=1.6, sun=(-48, 36), view=(.4, 5.4), m=(0, 3.1), arch=[], hang=[('6698', -.95, 1.15, 1.75), ('6700', .75, 1.75, 1.2)],
   items=[('5447', 1.12, .4, .56, 0), ('6671', -.6, .55, .8, 0)]),
)[NAME]
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)
bpy.ops.wm.read_factory_settings(use_empty=True); C = bpy.context; D = bpy.data; sc = C.scene
def link(o): C.collection.objects.link(o); return o
def mat(name, col, rough=.85, bump=.12, scale=3, tiles=0, img=None):
    m = D.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough
    tc = n.new('ShaderNodeTexCoord')
    if img:
        t = n.new('ShaderNodeTexImage'); t.image = D.images.load(img); l.new(tc.outputs['UV'], t.inputs[0]); l.new(t.outputs[0], b.inputs['Base Color'])
    else:   # hand-laid plaster: soft clouds in the colour and a little relief
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.6; t.inputs['Detail'].default_value = 8; l.new(tc.outputs['Object'], t.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); c = lin(col)
        r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72; r.color_ramp.elements[0].color = tuple(x * .86 for x in c[:3]) + (1,); r.color_ramp.elements[1].color = tuple(min(1, x * 1.1) for x in c[:3]) + (1,); l.new(t.outputs[0], r.inputs[0]); src = r.outputs[0]
        if tiles:
            bt = n.new('ShaderNodeTexBrick'); bt.inputs['Scale'].default_value = 1; bt.offset = .5; bt.inputs['Brick Width'].default_value = .3; bt.inputs['Row Height'].default_value = .3; bt.inputs['Mortar Size'].default_value = .004; bt.inputs['Color1'].default_value = c; bt.inputs['Color2'].default_value = tuple(x * .82 for x in c[:3]) + (1,); bt.inputs['Mortar'].default_value = tuple(x * .55 for x in c[:3]) + (1,); l.new(tc.outputs['Object'], bt.inputs['Vector']); src = bt.outputs[0]
        l.new(src, b.inputs['Base Color'])
    t2 = n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = scale; t2.inputs['Detail'].default_value = 10; l.new(tc.outputs['Object'], t2.inputs['Vector']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .03; l.new(t2.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); return m
def box(x, y, z, w, d, h, m, bev=.012):   # x, y centre, z base
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2)); o = C.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(scale=True, location=False, rotation=False)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    o.data.materials.append(m); return o
W, F = mat('wall', S['wall'], .9, .1, 4), mat('floor', S['floor'], .42 if not S.get('tiles') else .6, .05, 5, S.get('tiles'))
B = S['back']; box(0, B / 2 - 3, -.2, 24, B + 8, .2, F, 0)
wall = box(0, B + .4, 0, 24, .8, 7, W, 0)
for x, w, h in S['arch']:   # a niche with a round head, cut into the wall
    k = D.curves.new('a', 'CURVE'); k.dimensions = '2D'; k.fill_mode = 'BOTH'; k.extrude = .16; sp = k.splines.new('POLY'); r = w / 2; P = [(-r, -.5), (r, -.5)] + [(r * math.cos(a * math.pi / 48), h - r + r * math.sin(a * math.pi / 48)) for a in range(49)]
    sp.points.add(len(P) - 1); sp.use_cyclic_u = True
    for q, (a, b) in zip(sp.points, P): q.co = (a, b, 0, 1)
    o = link(D.objects.new('a', k)); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, B, 0); C.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH'); o = C.object
    md = wall.modifiers.new('n', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = o; md.solver = 'EXACT'; o.hide_render = True
for x, y, w, d, h in S.get('boxes', []): box(x, y, 0, w, d, h, W, .016)
def picture(img, name): return mat(name, '#ffffff', .95, .35, 160, img=img)
def rug(img, x, y, z, w, h, up):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z)); o = C.object; o.scale = (w, h, 1); o.rotation_euler = (math.pi / 2 if up else 0, 0, 0); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02; o.data.materials.append(picture(img, 'rug' + str(x)))
if 'rug' in S: i, x, y, w, h = S['rug']; rug(f'{RUG}/{i}.jpg', x, y, .021, w, h, 0)
for i, x, w, h in S.get('hang', []): rug(f'{RUG}/{i}.jpg', x, B - .03, 1.32, w, h, 1)
# the pieces: hidden stand-ins for shadow, bounce and reflection
hid = mat('stand', '#777777', .9, 0); items = []
for it in S['items']:
    i, x, y, h, z = it[:5]; o = it[5] if len(it) > 5 else {}; im = Image.open(f'{CUT}/{i}.png'); w = h * im.width / im.height; items.append((im, x, y, z, w, h, o))
    a = im.resize((48, max(2, round(48 * im.height / im.width)))); dep = min(w * .62, .8) if not o.get('cord') else w * .35
    # the shadow follows the outline: one thin slab for each column and row that the photo fills, given depth
    px = a.getchannel('A').load(); cw = w / a.width; ch = h / a.height; me = D.meshes.new('p'); V = []; Fc = []
    for q in range(a.height):
        r = 0
        while r < a.width:
            if px[r, q] < 128: r += 1; continue
            e = r
            while e < a.width and px[e, q] >= 128: e += 1
            x0, x1, z0, z1 = x - w / 2 + r * cw, x - w / 2 + e * cw, z + h - (q + 1) * ch, z + h - q * ch
            if o.get('flip'): x0, x1 = 2 * x - x1, 2 * x - x0
            y0, y1 = y + .02, y + dep; k = len(V); V += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]; Fc += [tuple(k + j for j in f) for f in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]]; r = e
    me.from_pydata(V, [], Fc); p = link(D.objects.new('p', me)); p.data.materials.append(hid); p.visible_camera = False; p.visible_glossy = False
    if o.get('cord'): bpy.ops.mesh.primitive_cylinder_add(radius=.006, depth=4, location=(x, y + .1, z + h + 1.98)); C.object.data.materials.append(mat('cord', '#1c1714', .6, 0))
    if o.get('glow'):
        L = D.lights.new('g', 'POINT'); L.energy = 34 * o['glow']; L.color = (1, .62, .3); L.shadow_soft_size = .16; g = link(D.objects.new('g', L)); g.location = (x, y - .05, z + min(h, w) * .5)
        p.visible_shadow = False
    # its reflection in the floor
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z + h / 2), rotation=(math.pi / 2, 0, 0)); q = C.object; q.scale = (w * (-1 if o.get('flip') else 1), h, 1); m = D.materials.new('r'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    t = n.new('ShaderNodeTexImage'); t.image = D.images.load(f'{CUT}/{i}.png', check_existing=True); e = n.new('ShaderNodeEmission'); tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader'); ou = n.new('ShaderNodeOutputMaterial'); l.new(t.outputs[0], e.inputs[0]); e.inputs[1].default_value = .7; l.new(t.outputs[1], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(e.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], ou.inputs[0]); q.data.materials.append(m)
    q.visible_camera = q.visible_diffuse = q.visible_shadow = False
# light: a low sun through a tall window, and the room's own soft light
az, el = (math.radians(v) for v in S['sun']); d = Vector((math.sin(-az) * math.cos(el), math.cos(az) * math.cos(el), -math.sin(el)))
sun = D.lights.new('s', 'SUN'); sun.energy = 1.4 if S.get('dim') else 5.2; sun.angle = .005; sun.color = (1, .945, .87); o = link(D.objects.new('s', sun)); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
bl = mat('gobo', '#000000', 1, 0); cx = S['view'][0] - .9; hit = Vector((cx, B, 1.25)); G = hit - d * 5; q = d.to_track_quat('-Z', 'Y')
def gob(u, v, w, h, r=0):
    bpy.ops.mesh.primitive_plane_add(size=1); p = C.object; p.scale = (w, h, 1); p.rotation_mode = 'QUATERNION'; from mathutils import Quaternion; p.rotation_quaternion = q @ Quaternion((0, 0, 1), r); p.location = G + q @ Vector((u, v, 0)); p.data.materials.append(bl); p.visible_camera = p.visible_diffuse = p.visible_glossy = False; return p
if not S.get('palm'):
    ww, wh = 2.6, 2.3
    for a in ((-ww / 2 - 5, 0, 10, 20), (ww / 2 + 5, 0, 10, 20), (0, wh / 2 + 5, 20, 10), (0, -wh / 2 - 5, 20, 10), (0, 0, .07, wh), (-ww / 4, 0, .035, wh), (ww / 4, 0, .035, wh), (0, .35, ww, .05), (0, -.45, ww, .05)): gob(*a)
R = random.Random(5)
def frond(u, v, a, L):
    for k in range(34):
        t = k / 34; bx, by = u + math.cos(a + t * .5) * L * t, v + math.sin(a + t * .5) * L * t
        for s in (-1, 1): b = a + t * .5 + s * (1.0 - .45 * t); ll = L * .42 * math.sin(math.pi * min(1, t * .85 + .12)); gob(bx + math.cos(b) * ll / 2, by + math.sin(b) * ll / 2, ll, .026 + .012 * R.random(), b)
if S.get('palm'):
    for a in ((-2.3, 1.5, -.35, 2.0), (-2.4, 1.2, .1, 1.9), (-2.1, 1.9, -.9, 1.9), (2.1, 1.7, 3.7, 1.7), (2.3, 1.3, 3.2, 1.6)): frond(*a)
def area(loc, tgt, size, e, col): L = D.lights.new('a', 'AREA'); L.energy = e; L.size = size; L.color = col; o = link(D.objects.new('a', L)); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
k = .35 if S.get('dim') else 1
area((-4.5, -4, 4.5), (0, 1, .6), 4, 420 * k, (1, .95, .88)); area((4.5, -4.5, 3.5), (0, 1, 1), 5, 260 * k, (1, .965, .92))
w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .97, .93, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5 * k
# camera
wide = FR == 'w'; rw, rh = (2000, 940) if wide else (1100, 1240); cxx, vw = S['view'] if wide else S['m']; cam = D.cameras.new('c'); co = link(D.objects.new('c', cam)); sc.camera = co; dist = 10.5
cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 36 * dist / vw; ht = vw * rh / rw; zc = ht / 2 - (.36 if wide else .42) * ht / 3.1 * 1.15 - .08; cz = 2.1
co.location = (cxx, .6 - dist, cz); co.rotation_euler = (math.pi / 2, 0, 0); cam.shift_y = (zc - cz) / vw   # level camera with shift: uprights stay upright
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.use_adaptive_sampling = True; sc.render.resolution_x = rw; sc.render.resolution_y = rh; sc.render.resolution_percentage = PCT; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = S.get('ex', -.05); sc.render.threads_mode = 'AUTO'
sc.render.filepath = f'{OUT}/{NAME}-{FR}-set.png'; sc.render.image_settings.file_format = 'PNG'; import os
if not os.environ.get('COMPOSE'): bpy.ops.render.render(write_still=True)   # COMPOSE=1 lays the photos again over a set already rendered
C.view_layer.update()
# lay the photos over the set, back to front
from bpy_extras.object_utils import world_to_camera_view as wc
im = Image.open(sc.render.filepath).convert('RGB').resize((rw, rh), Image.LANCZOS); IW, IH = im.size; pt = lambda x, y, z: (lambda v: (v.x * IW, (1 - v.y) * IH))(wc(sc, co, Vector((x, y, z))))
for a, x, y, z, w_, h_, o in sorted(items, key=lambda t: -t[2]):
    x0, y1 = pt(x - w_ / 2, y, z); x1, y0 = pt(x + w_ / 2, y, z + h_); s = a.transpose(Image.FLIP_LEFT_RIGHT) if o.get('flip') else a; s = s.convert('RGBa').resize((max(1, round(x1 - x0)), max(1, round(y1 - y0))), Image.LANCZOS).convert('RGBA')
    if o.get('glow'):   # lit from inside
        lum = s.convert('RGB').point([min(255, int(v * (1 + .45 * o['glow']))) for v in range(256)] + [min(255, int(v * (1 + .22 * o['glow']))) for v in range(256)] + [int(v * .92) for v in range(256)]); lum.putalpha(s.getchannel('A')); s = lum
    im.paste(s, (round(x0), round(y0)), s)
im.save(f'{OUT}/{NAME}-{FR}.png', compress_level=2)
