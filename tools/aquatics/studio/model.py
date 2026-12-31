"""Build editable fish cages in Blender. Modelling units run from snout 0 to tail 100."""
import importlib
from pathlib import Path
import sys

import bpy
import bmesh

STUDIO = Path(__file__).resolve().parent
sys.path.insert(0, str(STUDIO))
sys.dont_write_bytecode = True


class Model:
    def __init__(self):
        self.bm = bmesh.new()
        self.verts = []
        self.data = []
        self.parts = {}
        self.part("Body")
        self.triangles = 0

    @property
    def vertex_count(self):
        return len(self.verts)

    def part(self, name):
        self.group = self.parts.setdefault(name, [])

    def vertex(self, x, y, z, u=-1, v=0, color='#ffffff', flex=0, relief=0, fin=False):
        i = len(self.verts)
        # Author in a right-handed, Z-up Blender scene. Front is -Y.
        self.verts.append(self.bm.verts.new(((x-50)*.01, -z*.01, y*.01)))
        self.group.append(i)
        self.data.append((u, v, color, flex, relief, fin))
        return i

    def face(self, *ids):
        ring = []
        for i in ids:
            vert = self.verts[i]
            if all((vert.co - p.co).length_squared > 1e-15 for p in ring):
                ring.append(vert)
        if len(ring) >= 3:
            self.bm.faces.new(ring)
            self.triangles += len(ring)-2

    def grid(self, rows, cols, fn, closed=False):
        n = cols if closed else cols + 1
        for i in range(rows+1):
            row = [fn(i/rows, j/cols) for j in range(n)]
            if i:
                for j in range(cols):
                    k = (j+1) % n
                    self.face(prev[j], prev[k], row[k], row[j])
            prev = row

    def mesh(self, name):
        mesh = bpy.data.meshes.new(name)
        self.bm.normal_update()
        self.bm.to_mesh(mesh)
        self.bm.free()
        for face in mesh.polygons:
            face.use_smooth = True
        assert not mesh.validate()
        return mesh


def create(name, low):
    model = Model()
    importlib.import_module(name).build(model, low)
    mesh = model.mesh(name)
    mesh.calc_loop_triangles()
    print(name, 'low' if low else 'high', len(mesh.vertices), 'vertices,',
          len(mesh.loop_triangles), 'triangles')
    return mesh, model


if __name__ == '__main__':
    for module in sys.argv[sys.argv.index('--')+1:]:
        for simple in (False, True):
            create(module, simple)
