"""Small freshwater shoals. Coordinates are percentages of total length."""
from math import pi, sin

from loft import Body, fan, filament


SHAPES = {
    '01.1': 'Wild guppy', '01.2': 'Delta guppy', '01.3': 'Delta guppy',
    '02.1': 'Zebra danio', '02.2': 'Zebra danio',
    '03.1': 'Platy', '03.2': 'Platy', '03.3': 'Platy',
    '04.1': 'Swordtail', '04.2': 'Swordtail', '04.3': 'Swordtail',
    '05.1': 'Tiger barb', '05.2': 'Tiger barb',
    '06.1': 'Bronze cory', '06.2': 'Albino cory',
    '14.1': 'White cloud', '14.2': 'White cloud', '14.3': 'Meteor',
    '15.1': 'Skirt tetra', '15.2': 'Skirt tetra', '15.3': 'Skirt tetra', '15.4': 'Skirt tetra',
}


class Fins:
    """Set in the bases using the same body sections as the skin."""
    def __init__(self, m, low, body):
        self.m = m
        self.low = low
        self.body = body

    def tail(self, x, margin, *, bend=1, simple=8):
        top, belly, _ = self.body.section(x)
        def root(s):
            return x - .67*abs(2*s-1), (.5-s)*(top-belly) + (top+belly)*.5, 0
        fan(self.m, self.low, 'Caudal', root, margin, segments=(22, simple), steps=(6, 2),
            bow=bend, flex=.95, scallop=.016)

    def keel(self, name, x0, x1, margin, dorsal=True, size=(14, 4), flex=.84):
        sign = 1 if dorsal else -1
        def root(s):
            x = x0 + s*(x1-x0)
            y = self.body.section(x)[0 if dorsal else 1]
            return x, y - sign*.96, 0
        fan(self.m, self.low, name, root, margin, segments=size,
            steps=(2 if name == 'Adipose' else 4, 1), bow=.62*sign, flex=sign*flex)

    def paired(self, shoulder, hip):
        # Port and starboard sculls rotate away from the flank. Pelvics
        # originate underneath the belly and track closer to the centre.
        x, y, reach, drop, sweep = shoulder
        joint = self.body.side(x, y)
        u, length, depth = hip
        base = self.body.section(u)[1]
        for side in (-1, 1):
            tag = ' • near' if side == 1 else ' • far'
            def hinge(s):
                a, b = x+1.9*s, y-2.9*s
                return a, b, side*(self.body.side(a, b)-.41)
            def blade(s):
                curve = sin(pi*s)
                return (x + reach*(.93-.49*s+.18*curve), y-drop*(.14+.77*s+.14*curve),
                        side*(joint+sweep*(.86+.29*curve-.25*s)))
            fan(self.m, self.low, 'Pectoral'+tag, hinge, blade, segments=(10, 3), steps=(3, 1),
                bow=side*.89, flex=1.81*side, tint='#e4ede3')
            anchor = [(u, base+1.7, side*1.6), (u+.42*length, base+1.28, side*1.38)]
            tip = [(u+.79*length, base-depth, side*3.81),
                   (u+length, base-depth*.67, side*3.5),
                   (u+.92*length, base-.43*depth, side*2.2),
                   (u+.78*length, base-.16*depth, side*1.92)]
            fan(self.m, self.low, 'Pelvic'+tag, anchor, tip, segments=(7, 2), steps=(3, 1),
                bow=side*.53, flex=1.12*side)


def guppy(m, low, form):
    # The wild male is longer in the trunk with a smaller rounded flag.
    wild = form == '01.1'
    p = 74 if wild else 63
    body = Body(m, low, [
        (0, 4, 4, 0), (1.6, 4.7, .8, 1.48), (6, 6.55, -3.82, 3.7),
        (12, 8.24, -6.98, 5.13), (20, 9.22, -9.02, 5.61),
        (26, 9.54, -9.31, 5.26), (33, 9.16, -7.9, 4.68),
        (.68*p, 6.61, -5.92, 3.45), (.87*p, 4.55, -4.05, 2.21),
        (p, 4.98, -4.28, 1.31)
    ], scales=16)
    body.face(eye=(8.66, 3.09, 3.19), gill=17.7, lip=(0, 4), iris='#f3ce6e')
    f = Fins(m, low, body)
    if wild:
        f.tail(72.48, [(92, 12, -.8), (98, 11.55, -.2), (100, 6.6, 1.03),
                       (99.6, -.6, .29), (99.1, -7, -.73), (96, -12.45, -1.23), (90, -11.5, .3)])
        crest = [(48, 15, .31), (55, 16.41, .68), (64, 14, .94), (68, 9.2, .86), (61, 8.2, .32)]
    else:
        f.tail(61.26, [(93, 23.8, -.6), (96.2, 21.63, -.88), (98.26, 16, -.38),
                      (99.1, 8.95, 1.41), (100, 1, 1.74), (99.06, -6.66, .13),
                      (98.17, -14.39, -1.93), (95, -21.92, -.3), (92, -23.32, .82)], bend=1.72)
        crest = [(44, 17.36, -.43), (53, 19.37, .12), (64, 16.23, 1.38),
                 (74.4, 8.86, 1.87), (61, 9.28, .69), (57.75, 7.54, .23)]
    f.keel('Dorsal flag', 34, 55.9, crest)
    f.keel('Gonopodium', 33.4, 40.9,
           [(51.7, -10.92, .04), (54.2, -10.26, .41), (46.7, -8.49, .42)], False, (6, 2))
    f.paired((18, -1.44, 13.1, 6.61, 5.71), (27, 10, 4.3))


def danio(m, low):
    body = Body(m, low, [
        (0, 2.8, 2.8, 0), (2, 3.63, -.71, 1.63), (8, 5.95, -4.86, 3.5),
        (15, 7.6, -7.48, 4.89), (28, 9.29, -9.5, 5.57), (39, 9.51, -9.13, 5.14),
        (51, 8.45, -6.97, 4.42), (65, 5.82, -4.1, 3.08),
        (77, 4.12, -3.55, 1.67), (81.5, 4.72, -3.71, 1.12)
    ], scales=25)
    body.face(eye=(9.68, 1.62, 3.23), gill=19.4, lip=(0, 2.8), iris='#ecc168')
    f = Fins(m, low, body)
    f.tail(80, [(100, 13.54, -.34), (99.24, 11.11, -.46), (95, 5.44, .74),
                (91.27, 1.32, .6), (91, .25, .22), (93, -3.54, -.2),
                (98.48, -10, -.64), (99.36, -12.15, -.38), (98.45, -12.53, .28)])
    f.keel('Dorsal', 48.65, 65.1, [(58.9, 17.41, 0), (63.12, 17.04, .9), (70.87, 14.51, .58),
                                   (67.86, 10.39, .23), (68.1, 7.17, .16)])
    f.keel('Anal', 50, 72.3, [(57.69, -15.17, .64), (64, -13.19, .44), (73, -8.58, -.3),
                              (75.2, -6.86, -.62)], False)
    f.paired((20.4, -1.91, 17, 6, 5.82), (39, 11, 5.66))
    if not low:
        for side in (-1, 1):
            filament(m, 'Maxillary barbels', [(4.35, .64, 2.73*side), (7.09, -1.3, 3.89*side),
                     (10.86, -3.24, 4.74*side), (16, -5.9, 5.51*side)], .18, '#ecbd7e', side*.33)


def platy(m, low):
    body = Body(m, low, [
        (0, 4.1, 4.1, 0), (2, 5.69, -.26, 2.18), (7, 8.71, -5.78, 4.94),
        (15, 12.29, -11.09, 7.13), (24, 14.2, -14.06, 7.81), (31, 14.95, -14.54, 7.45),
        (40, 14.7, -12.46, 6.46), (52, 11.63, -9.08, 4.37),
        (67, 7.52, -6.9, 2.59), (78.5, 6.24, -6.08, 1.61)
    ], scales=17)
    body.face(eye=(10.37, 3.18, 3.6), gill=21.21, lip=(0, 4.1), iris='#f3b349')
    f = Fins(m, low, body)
    f.tail(77.31, [(93.4, 14.67, .76), (97.28, 12.37, .22), (99.2, 6.36, -.97),
                  (100, .63, -.31), (99.53, -6.81, .33), (97.43, -11.48, -.55),
                  (95.63, -13.8, -.4), (92.66, -14.27, .37)])
    f.keel('Dorsal', 34.23, 62.45, [(41.6, 22.73, .12), (48.1, 25.2, -.13),
           (59, 24, -.63), (65.29, 21.22, -.84), (64.1, 16.11, .24), (68.93, 10.57, .38)])
    f.keel('Anal', 46, 59, [(58.64, -17.04, -.46), (64, -15.17, -.14),
           (65.1, -13.7, .19), (62.1, -10.73, .32)], False, (10, 3))
    f.paired((22.21, -.77, 15.82, 8.27, 5.08), (34.32, 13.64, 5.66))


def swordtail(m, low):
    body = Body(m, low, [
        (0, 3.6, 3.6, 0), (1, 4.25, .75, 1.43), (5, 6.46, -3.61, 3.28),
        (13, 8.68, -8.15, 4.67), (21, 9.65, -9.27, 5.42), (27, 9.49, -8.52, 5.06),
        (38, 7.88, -6.42, 3.65), (51, 5.26, -4.72, 2.13), (59, 5.48, -4.72, 1.34)
    ], scales=18, steps=9 if low else 20)
    body.face(eye=(8.8, 2.75, 2.98), gill=16.84, lip=(0, 3.6), iris='#efad51')
    f = Fins(m, low, body)
    f.tail(57.38, [(74.31, 12.17, .7), (76.41, 10.96, .64), (76.45, 7.63, .29),
                   (75.01, 1.11, -.32), (75.46, -3.45, -.49), (77, -9.29, -.67), (76, -11.19, -.37)])
    # The extended lower rays have a dark outline and a pigmented core.
    # Sample a narrow stripe from the same fin tile for all three colourways.
    m.part('Sword')
    def sword(t, s):
        width = 5.04*(1-t)**.71*(.48+.52*min(t*5, 1))
        x = 56.15 + t*43.85
        y = -3.51 - 15.17*t + .37*sin(t*pi) + (.5-s)*width
        z = .58*sin(2*pi*t)-.93*sin(pi*t)
        border = s == 0 or s == 1
        return m.vertex(x, y, z, t, .51, color='#151526' if border else '#ffffbd',
                        flex=.85*t, relief=-.14, fin=True)
    m.grid(3 if low else 11, 3 if low else 5, sword)
    f.keel('Dorsal pennant', 24, 47, [(33, 17.17, .13), (40.17, 19.86, -.29),
                                      (47.86, 17.73, -.73), (46.14, 13, .29), (52, 8.22, .78)])
    f.keel('Gonopodium', 31, 38, [(45, -12.11, .28), (51.22, -11.67, .69),
                                   (42.6, -8.17, .52)], False, (7, 2))
    f.paired((17.18, -1.26, 13, 5.78, 4.72), (24.41, 9.63, 5.01))


def tiger_barb(m, low):
    body = Body(m, low, [
        (0, -.77, -.77, 0), (2, 1.59, -3.54, 2.03), (7, 5.43, -7.87, 4.73),
        (17, 11.45, -13.92, 7.31), (28, 16.34, -17.11, 8.36),
        (36, 17.9, -17.47, 8.15), (44, 16.86, -15.8, 7.17), (57, 11.64, -10.25, 5.13),
        (71, 5.8, -5.47, 2.44), (77, 4.85, -5.17, 1.93), (81.21, 5.17, -5.66, 1.39)
    ], scales=17)
    body.face(eye=(12.23, 1.08, 3.65), gill=23.41, lip=(0, -.77), iris='#f69c44')
    f = Fins(m, low, body)
    f.tail(79.7, [(99.12, 14.11, -.24), (100, 13.32, -.37), (97, 8.2, .08),
                   (93.11, 3, .23), (91.6, .21, .72), (93, -3.56, .91),
                   (97.3, -9.22, .05), (99.34, -13.68, -.91), (98.42, -14.48, -.4)])
    f.keel('Dorsal', 33.4, 59.38, [(42.66, 27.62, -.39), (49.44, 27.82, -.99),
           (58.81, 26.32, -.46), (57.76, 19.17, .16), (63.28, 12.43, 1.02)])
    f.keel('Anal', 55, 68.43, [(62.18, -17, .68), (66.42, -16.48, .32),
           (71.53, -15.4, -.16), (69.66, -9.1, -.17)], False, (10, 3))
    f.paired((24.38, -2.27, 16, 9.37, 5.31), (36.51, 15.17, 7.76))


def cory(m, low, form):
    albino = form == '06.2'
    body = Body(m, low, [
        (0, -9.74, -9.74, 0), (1.72, -6.98, -11.71, 3.14), (6, -.92, -12.42, 6.39),
        (13, 5.79, -13.07, 9.27), (22, 11.38, -13.44, 10.76),
        (29, 14.84, -13.14, 10.49), (36, 15.44, -12.18, 9.58),
        (44, 13.47, -10.83, 7.36), (57, 8.03, -8.19, 5.18),
        (73.3, 3.7, -5.14, 2.32), (81, 3.78, -4.62, 1.71)
    ], scales=0, steps=9 if low else 20)
    body.face(eye=(16.46, 1.73, 3.56), gill=26.53, lip=(0, -9.74),
              pupil='#a32237' if albino else '#0c1823', iris='#fec994' if albino else '#c99e63',
              rim='#ffc79e' if albino else '#9cdfad')
    f = Fins(m, low, body)
    f.tail(79.51, [(98.11, 13.55, .54), (99.68, 11.38, 1.11), (98.72, 8.72, .61),
                  (94.46, 2.55, -.73), (93.1, -1.21, -.86), (95.18, -5.68, .27),
                  (97.17, -9.35, .39), (97.53, -12.13, -.48), (96, -13.25, -.18)], simple=6)
    f.keel('Dorsal spine', 31.33, 57, [(42.57, 28.69, .04), (45.43, 28.14, .58),
           (52.1, 24.6, 1.16), (56, 19.57, .31), (57.5, 13.1, .36), (61.2, 8.76, .4)])
    f.keel('Adipose', 64.76, 74.75, [(71.8, 10.9, .12), (73.57, 9.24, .41),
                                     (74.15, 6.12, .34), (76.47, 4.41, .21)], size=(6, 2))
    f.keel('Anal', 55.54, 66, [(62.4, -15.36, -.39), (68.3, -13.68, .17),
                                (69.1, -9.18, .72)], False, (7, 2))
    f.paired((22.34, -7.81, 20.61, 8.6, 7.84), (41, 11.57, 5.7))
    # Barbels surround the downward-facing mouth in three diverging pairs.
    color = '#ffbec0' if albino else '#dbbf86'
    for s in (-1, 1):
        long = [(2, -10.19, s*2.72), (2.5, -12.44, s*4.01), (3.72, -14.44, s*6.54),
                (5.88, -16.17, s*8.33), (8.34, -17.3, s*9.2), (13.21, -18.08, s*10.83)]
        short = [(1.19, -10.11, s*1.72), (.37, -12.12, s*2.31),
                 (.23, -14, s*3.36), (.8, -15.66, s*4.26), (1.67, -16.58, s*4.69)]
        if low:
            long, short = [long[0], long[3], long[-1]], [short[0], short[-1]]
        filament(m, 'Maxillary barbels', long, .65, color, .65*s)
        filament(m, 'Outer mandibular barbels', short, .53, color, .47*s)
        if not low:
            filament(m, 'Inner mandibular barbels', [(5, -11.7, s*2.13), (7.5, -14.54, s*3.55),
                     (12.11, -15.68, s*4.64), (16.5, -15.75, s*5.37)], .42, color, .47*s)


def white_cloud(m, low, form):
    long = form == '14.3'
    p = 76.2 if long else 81
    body = Body(m, low, [
        (0, 2.42, 2.42, 0), (2, 3.27, -.85, 1.71), (7, 5.69, -4.45, 3.84),
        (14, 7.51, -7.21, 4.98), (23, 8.92, -9.09, 5.63), (32, 9.19, -9.63, 5.46),
        (42, 8.59, -8.52, 4.83), (54, 6.99, -6.07, 3.78), (p-8, 4.13, -3.89, 2.09),
        (p, 4.67, -4.11, 1.31)
    ], scales=22)
    body.face(eye=(9.7, 1.84, 3.16), gill=18.66, lip=(0, 2.42), iris='#efb951')
    f = Fins(m, low, body)
    if long:
        f.tail(p-1.55, [(99.5, 16.31, -.73), (99.32, 14.85, -.21), (97, 9, .89),
               (91.94, 2.01, 1.27), (91.43, -.49, .83), (93.11, -5.49, .48),
               (97.04, -12.16, -.53), (100, -17.01, -.87), (98.15, -16.63, -.51)])
        dorsal = [(58.19, 18.26, .25), (66, 21.38, 1.12), (76, 21.54, 1.76),
                  (86.7, 16.62, .43), (80.39, 14.39, -.44), (72.34, 9.27, -.21)]
        anal = [(60, -15.51, -.68), (70, -18.22, -1.19), (79.2, -17.59, -.87),
                (85.81, -14.53, .24), (76.83, -11.47, .91), (71, -7.65, .39)]
    else:
        f.tail(p-1.6, [(98, 13.26, .96), (100, 12, .32), (97.22, 7.76, -.38),
               (93.37, 2.55, -.72), (92.96, 0, -.93), (94.38, -3.61, -.24),
               (97.98, -8.11, .61), (99.17, -11.24, .26), (98, -12.6, -.36)])
        dorsal = [(55.28, 15.9, -.12), (61.24, 17.61, .27), (70.2, 14.2, .59),
                  (67.1, 9.86, 0), (68.57, 6.96, -.16)]
        anal = [(60.6, -13.17, .15), (67.47, -12.04, .42), (72.42, -9.86, .47),
                (71.34, -7.36, .21)]
    f.keel('Dorsal', 46.2, 62.4, dorsal, flex=1.47 if long else .82)
    f.keel('Anal', 51.18, 66.28, anal, False, flex=1.32 if long else .84)
    f.paired((19.32, -1.73, 14.39, 6.22, 5.38), (38.5, 11, 6))


def skirt_tetra(m, low):
    body = Body(m, low, [
        (0, 2.17, 2.17, 0), (2, 3.16, -.95, 2.16), (6, 5.74, -5.19, 4.22),
        (13, 11.94, -11.12, 6.18), (22, 17.72, -15.8, 7.58),
        (30, 20.38, -18.28, 7.97), (39, 21.67, -17.17, 7.49),
        (47, 19.46, -14.27, 6.12), (62, 11.02, -7.14, 3.8),
        (75, 5.38, -4.28, 2.1), (81.63, 5.19, -4.37, 1.39)
    ], scales=20, steps=9 if low else 20)
    body.face(eye=(13.22, 3.48, 4.17), gill=24.4, lip=(0, 2.17), iris='#ead9b5')
    f = Fins(m, low, body)
    f.tail(80.11, [(99.72, 14.96, .39), (99.6, 12.34, -.24), (95.69, 6.93, -.65),
                   (91.41, 1.91, .47), (91.18, .05, .54), (92.16, -3.02, -.17),
                   (96.92, -10.38, -.64), (100, -15.56, .08), (98.13, -15.43, .37)])
    f.keel('Dorsal sail', 33.16, 58.85, [(46.47, 30.4, .55), (54.11, 35.18, .62),
           (55.58, 34.69, -.26), (58, 25.32, -.86), (60.52, 16.43, .94)])
    f.keel('Adipose', 66.28, 74.4, [(70.4, 12.16, .37), (74.39, 11.81, -.06),
           (75.22, 9.09, -.23), (74.41, 7.28, .2)], size=(6, 2))
    # Front edge of the wide, asymmetric anal curtain hangs below the belly.
    f.keel('Anal skirt', 41.24, 78.16, [(49.16, -28.32, -.25), (54.8, -34.16, .35),
           (58.67, -32.11, .73), (67.38, -24.92, 1.81), (74.2, -15.44, -.14),
           (78.45, -9.78, -.75), (79.76, -5.42, -.24)], False, (20, 6), 1.41)
    f.paired((25.42, -2, 18.34, 9.46, 5.79), (29.6, 11.2, 10.48))


def build(m, low, form):
    if form.startswith('01.'):
        guppy(m, low, form)
    elif form.startswith('06.'):
        cory(m, low, form)
    elif form.startswith('14.'):
        white_cloud(m, low, form)
    else:
        draws = {'02': danio, '03': platy, '04': swordtail, '05': tiger_barb, '15': skirt_tetra}
        draws[form[:2]](m, low)
