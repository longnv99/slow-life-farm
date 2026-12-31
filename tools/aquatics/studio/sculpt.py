"""Generate the source .blend or export the editable meshes from a saved scene.
Run Blender in background with --python-exit-code 1. See docs/ASSET_MANIFEST.md.
"""
from pathlib import Path
from struct import pack
from math import radians
import re
import sys
import zlib

import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from model import Model
import betta, lagoon, neon, ornamental, river, shubunkin, stream

ASSETS = Path(__file__).resolve().parents[3] / 'src/render/aquatics'
FORMS = re.findall(r"'(\d\d\.\d+)'", (ASSETS/'tiles.ts').read_text())
PILOT = {'07.1':neon,'07.2':neon,'07.3':neon,'10.5':shubunkin,'17.8':betta}
FAMILIES = {form:mod for mod in (stream,lagoon,ornamental,river) for form in mod.SHAPES}
if len(FORMS) != 90 or set(FORMS) != PILOT.keys() | FAMILIES.keys() or PILOT.keys() & FAMILIES.keys():
    raise ValueError("Every tile must have one sculpt")
LOD = ('Detail', 'Mobile')


def srgb(ch):
    return ch / 12.92 if ch <= .04045 else ((ch + .055)/1.055)**2.4


def pigment(source):
    return tuple(srgb(i/255) for i in bytes.fromhex(source.lstrip('#'))) + (1,)


def material():
    skin = bpy.data.materials.new('Nacre • pigment, markings and highlights')
    skin.use_nodes = True
    nodes = skin.node_tree.nodes
    link = skin.node_tree.links.new

    def node(kind, x, y):
        n = nodes.new('ShaderNode' + kind)
        n.location = (x, y)
        return n

    dye = node('TexImage', -760, 240)
    dye.image = bpy.data.images.load(str(ASSETS / 'scales.webp'))
    dye.image.pack()
    dye.image.filepath = '//scales.webp'
    tint = node('Attribute', -760, -65)
    tint.attribute_name = 'Pigment'
    mask = node('Attribute', -760, -290)
    mask.attribute_name = 'Markings'
    mix = node('MixRGB', -365, 180)
    mix.blend_type = 'MULTIPLY'
    link(mask.outputs['Fac'], mix.inputs[0])
    link(tint.outputs['Color'], mix.inputs[1])
    link(dye.outputs['Color'], mix.inputs[2])
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value = .35
    bsdf.inputs['Coat Weight'].default_value = .22
    link(mix.outputs[0], bsdf.inputs['Base Color'])
    return skin


def studio(destination):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = 'Slow Life • Aquarium specimens'
    skin = material()
    for low, name in enumerate(LOD):
        collection = bpy.data.collections.new(name)
        scene.collection.children.link(collection)
        for tile, form in enumerate(FORMS):
            model = Model()
            if form in PILOT:
                module = PILOT[form]
                kind = module.__name__.title()
                module.build(model, bool(low))
            else:
                module = FAMILIES[form]
                kind = module.SHAPES[form]
                module.build(model, bool(low), form)
            mesh = model.mesh(kind)
            obj = bpy.data.objects.new(form + ' • ' + kind + ' • ' + name, mesh)
            obj['form'] = form
            obj['mobile'] = bool(low)
            obj.location = ((tile%10-4.5)*1.26, 0, (4-tile//10)*1.22)
            if form.startswith('28.'):
                obj.rotation_euler.x = 1.28
            collection.objects.link(obj)
            for part, ids in model.parts.items():
                if ids:
                    obj.vertex_groups.new(name=part).add(ids, 1, 'REPLACE')
            mesh.materials.append(skin)
            mesh.color_attributes.new('Pigment', 'FLOAT_COLOR', 'POINT')
            for attr in ['Markings', 'Flex', 'Relief']:
                mesh.attributes.new(attr, 'FLOAT', 'POINT')
            mesh.uv_layers.new(name='Scales')
            uv = mesh.uv_layers.active.data
            for i, (u, v, col, flex, relief, fin) in enumerate(model.data):
                mesh.attributes['Pigment'].data[i].color = pigment(col)
                mesh.attributes['Markings'].data[i].value = float(u >= 0)
                mesh.attributes['Flex'].data[i].value = flex
                mesh.attributes['Relief'].data[i].value = relief
            for loop in mesh.loops:
                u, v, _, _, _, fin = model.data[loop.vertex_index]
                x = 188*(tile%10) + 5 + 178*max(0, u)
                y = 112*(tile//10) + (81+26*v if fin else 5+66*v)
                # Snap locally before converting to absolute single-precision UVs.
                # A different tile must not introduce a one-bit mesh difference.
                uv[loop.index].uv = (round(x*64)/64/1880, 1-round(y*64)/64/1008)
        collection.hide_render = bool(low)
        collection.hide_viewport = bool(low)
    # The orthographic camera shows all 90 variants at once.
    camera = bpy.data.cameras.new('Catalogue')
    camera.type = 'ORTHO'
    camera.ortho_scale = 13
    scene.camera = bpy.data.objects.new('Front', camera)
    scene.collection.objects.link(scene.camera)
    scene.camera.location = (0, -11, 0)
    scene.camera.rotation_euler = (radians(90), 0, 0)
    for z, energy, tilt in [(4.7, 2300, 62), (-4.2, 950, 118)]:
        lamp = bpy.data.lights.new('Softbox', 'AREA')
        lamp.energy, lamp.shape, lamp.size = energy, 'DISK', 14
        light = bpy.data.objects.new('Softbox', lamp)
        scene.collection.objects.link(light)
        light.location = (-1, -8, z)
        light.rotation_euler.x = radians(tilt)
    scene.world = bpy.data.worlds.new('Lagoon')
    scene.world.color = (.011, .061, .075)
    scene.render.resolution_x, scene.render.resolution_y = 3000, 2700
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.region_3d.view_perspective = 'CAMERA'
            space.overlay.show_overlays = False
            space.shading.type = 'MATERIAL'
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(destination.resolve()), compress=True)


def encode(mesh, tile, form):
    # Index by packed vertex, splitting any UV seams made while editing.
    mesh.calc_loop_triangles()
    uv = mesh.uv_layers['Scales'].data
    a = mesh.attributes
    flex_scale = 16 if form.startswith('28.') else 63
    indices = []
    vertices = {}
    for tri in mesh.loop_triangles:
        for loop in tri.loops:
            i = mesh.loops[loop].vertex_index
            v = mesh.vertices[i]
            x, y, z = v.co
            nx, ny, nz = v.normal
            u, t = uv[loop].uv
            painted = a['Markings'].data[i].value > .5
            tx = round((1880*u - 188*(tile%10))*64) if painted else 65535
            ty = round((1008*(1-t) - 112*(tile//10))*64) if painted else 0
            if painted and not (0 < tx < 188*64 and 0 < ty < 112*64):
                raise ValueError('UV outside tile')
            color = a['Pigment'].data[i].color_srgb
            relief = a['Relief'].data[i].value
            b = pack('<3h3b3B2H2b', *(round(q*30000) for q in (x,z,-y)),
                     *(round(n*127) for n in (nx,nz,-ny)),
                     *(round(c*255) for c in color[:3]), tx, ty,
                     round(flex_scale*a['Flex'].data[i].value), round(relief*127 if relief < 0 else relief))
            indices.append(vertices.setdefault(b, len(vertices)))
    # Attribute planes improve Deflate's match length, especially for plain
    # vertex colours. Adjacent triangle indices use small signed differences.
    raw = b''.join(vertices)
    delta = [(v-p) & 65535 for v,p in zip(indices,[0]+indices)]
    idx = pack('<%dH' % len(delta), *delta)
    planes = b''.join(raw[i::18] for i in range(18)) + idx[::2] + idx[1::2]
    blob = zlib.compress(planes, 9)
    print(form, len(vertices), 'vertices', len(indices)//3, 'triangles', len(blob), 'bytes')
    return pack('<HHI',len(vertices),len(indices),len(blob)) + blob


def export(destination):
    # FIN2 points directly to the requested LOD. Deduplicate only bit-identical
    # records, so a per-form edit in Blender automatically gets its own mesh.
    data = bytearray(b'FIN2' + bytes(8*len(FORMS)))
    offsets = {}
    for tile, form in enumerate(FORMS):
        for low, name in enumerate(LOD):
            obj, = [o for o in bpy.data.collections[name].objects if o.get('form') == form]
            record = encode(obj.data, tile, form)
            if record not in offsets:
                offsets[record] = len(data)
                data.extend(record)
            i = 4+8*tile+4*low
            data[i:i+4] = pack('<I',offsets[record])
    destination.write_bytes(data)
    print('Wrote', destination, len(data), 'bytes,', len(offsets), 'distinct LOD records')


if __name__ == '__main__':
    mode, file = sys.argv[sys.argv.index('--')+1:]
    if mode == 'build':
        studio(Path(file))
    elif mode == 'export':
        export(Path(file))
    else:
        raise ValueError('Use build <file.blend> or export <file.bin>')
