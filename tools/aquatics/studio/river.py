"""River fish and their fins, in hundredths of each specimen's total length."""
from math import cos, sin, tau, pi, exp, sqrt

from loft import Body, fan, filament, oval


SHAPES = {
    '08.1': 'Nile Tilapia', '08.2': 'Nile Tilapia',
    '21.1': 'Clown Loach', '22.1': 'Grass Carp', '23.1': 'Glass Catfish',
    '25.1': 'Zebra Pleco', '26.1': 'Oscar', '26.2': 'Oscar', '26.3': 'Albino Oscar',
    '27.1': 'Rainbow Trout', '27.2': 'Rainbow Trout',
    '28.1': 'Peacock Ray', '28.2': 'Peacock Ray',
    '29.1': 'Asian Arowana', '29.2': 'Asian Arowana', '29.3': 'Asian Arowana',
    '30.1': 'Arapaima',
}


def median(m, low, b, name, x0, x1, edge, sign=1, ribs=16, scallop=.033, tint='#ffffff'):
    """Dorsal or anal membrane, attached just under the skin of the keel."""
    def hinge(t):
        x = x0 + (x1 - x0)*t
        y = b.section(x)[0 if sign > 0 else 1]
        return x, y - sign*(1.25 if low else .53), 0
    fan(m, low, name, hinge, [(x, y, 0) for x, y in edge],
        segments=ribs, bow=.63*sign, scallop=scallop, tint=tint)


def paired(m, low, b, name, hinge, edge, tint='#ffffff', extend=1):
    """Paired fins. The trailing rays bow away from the flank for propulsion."""
    for side in (-1, 1):
        root = [(x, y, side*(b.side(x, y)-(.96 if low else .53))) for x, y in hinge]
        outline = [(x, y, side*z) for x, y, z in edge]
        fan(m, low, name, root, outline, segments=(10, 3), steps=3,
            bow=1.3*side, flex=extend*side, tint=tint)


def caudal(m, low, base, top, bottom, edge, segments=18):
    fan(m, low, 'Caudal fan', [(base-1, top+.26, 0), (base, (top+bottom)/2, 0), (base-1, bottom-.23, 0)],
        [(x, y, 0) for x, y in edge], segments=segments, steps=(5, 2), bow=-.84, flex=1.3)


def cichlid(m, low, form):
    oscar = form.startswith('26')
    pale = form == '26.3'
    # A deep head, overhanging lower jaw and thick peduncle in the Oscar.
    stations = [
        (0, 3, 3, 0), (2, 6, -3, 4.2), (6, 10, -8, 7.2), (14, 15, -13, 9),
        (25, 18.1, -17.6, 10.8), (38, 19.5, -18.7, 11), (49, 19.4, -17, 9.3),
        (61, 16.6, -13, 6), (70, 10.5, -8.1, 4.5), (76, 6.6, -6, 2.8), (82, 6, -5.6, 1.4)
    ] if oscar else [
        (0, -.9, -.9, 0), (2, 2.5, -4, 3), (8, 7.3, -9.8, 6.4), (18, 13.6, -14.7, 8.1),
        (30, 17.5, -17.8, 9.7), (40, 18, -17.8, 9.2), (57, 15.6, -13.5, 6.3),
        (68, 10.2, -7.7, 4), (75, 6.2, -5.1, 2.5), (81, 6.4, -5.3, 1.5)
    ]
    b = Body(m, low, stations, scales=19 if oscar else 21)
    b.face(eye=(13, 4.8, 3.45) if oscar else (14.5, 4.3, 3.18), gill=24,
           lip=(.4, 2.3 if oscar else -1.3), iris='#ff7027' if oscar else '#efbc63',
           pupil='#9f2544' if pale else '#111223', rim='#fae2c3' if pale else '#b4baa1')
    if oscar:
        caudal(m, low, 81, 5.5, -4.9,
               [(95, 12), (98.2, 9), (100, 2), (99, -6), (96, -11), (92, -11.3)])
        median(m, low, b, 'Arched dorsal', 22, 75,
               [(26, 19.2), (37, 22.5), (49, 22.1), (61, 22.4), (73, 20), (80, 16),
                (82, 11), (78, 8)], ribs=(26, 7))
        median(m, low, b, 'Rounded anal fin', 49, 75,
               [(55, -18), (64, -20), (76, -17), (81, -11), (79, -8)], -1)
    else:
        caudal(m, low, 80, 6, -4.8,
               [(96, 12), (98.8, 11), (100, 0), (98.5, -10.5), (96, -12)])
        # The hard rays end in teeth, the rear soft rays trail to a point.
        median(m, low, b, 'Spinous dorsal', 20, 73,
               [(24, 18), (32, 22.4), (45, 23.6), (54, 23), (65, 23.4), (72, 22.7),
                (78, 20), (82, 14), (78, 8)], ribs=(30, 8), scallop=.14)
        median(m, low, b, 'Anal spines', 49, 74,
               [(54, -19), (63, -22), (74, -20), (80, -15), (77, -8)], -1, scallop=.065)
    paired(m, low, b, 'Pelvic fins', [(29, -13), (36, -14)],
           [(44, -25, 5), (49, -21, 4), (48, -16, 3)])
    paired(m, low, b, 'Pectoral fins', [(26, -.7), (29, -6)],
           [(40, -3, 16), (49, -7, 17), (47, -11, 14), (36, -12, 11)])


def bottom_feeder(m, low, pleco):
    # The loricariid's ventral surface sits flat on the substrate. The loach
    # has a high shoulder and narrower head on a down-turned snout.
    stations = [
        (0, -8, -8, 0), (2, -5, -9.5, 6), (7, -.2, -10, 10.3), (18, 7, -10.6, 13),
        (30, 11.6, -10.4, 13.4), (42, 11.7, -9.7, 11), (57, 7.8, -7.7, 6.8),
        (71, 5.6, -5, 4.1), (83, 4.3, -3.5, 1.7)
    ] if pleco else [
        (0, -7.8, -7.8, 0), (2.6, -3.6, -10.2, 3.9), (9, 3, -12.5, 6),
        (18, 9.5, -13.2, 7.5), (30, 14, -13.8, 9.2), (43, 15.2, -12.9, 8.5),
        (55, 12.2, -9, 6.9), (69, 6.8, -5.1, 3.9), (76, 4.7, -4, 2.1), (82, 4.2, -4.2, 1.4)
    ]
    b = Body(m, low, stations, scales=0)
    if pleco:
        b.face(eye=(22.5, 4.5, 3.3), gill=30, lip=None, iris='#c6d4bb', rim='#b3c3cc')
        caudal(m, low, 82, 3.8, -3.5, [(100, 14), (97, 7), (95, 0), (96, -6), (99, -11)])
        median(m, low, b, 'Dorsal sail', 32, 63,
               [(43, 30), (49, 29), (56, 23), (62, 15), (69, 8)], ribs=14)
        median(m, low, b, 'Adipose spine', 67, 75, [(73, 10), (75.5, 8), (77, 5)], ribs=6, tint='#797884')
        paired(m, low, b, 'Pelvic braces', [(45, -5), (49, -8)],
               [(64, -11, 14), (57, -13, 13), (52, -10, 9)])
        paired(m, low, b, 'Pectoral sails', [(25, -4), (31, -8)],
               [(43, -10, 27), (50, -11, 23), (48, -12, 15), (44, -10, 11)])
        # Underslung sucker mouth with an inner lip.
        oval(m, low, 'Sucker', (6, -9.7, 0), (5.8, 1.5, 6.8), '#c6b39d')
        if not low:
            oval(m, low, 'Mouth', (6, -10.5, 0), (3.9, 1, 4.9), '#473141')
    else:
        b.face(eye=(17, 3.65, 3.28), gill=26, lip=(.5, -8.2), rim='#b47a3a')
        caudal(m, low, 81, 3.7, -3.6,
               [(100, 15), (97, 8), (93, 0), (96.5, -8), (100, -16)])
        median(m, low, b, 'Black dorsal pennant', 38, 65,
               [(49, 24), (54, 23), (60, 18), (64, 13), (68, 8)], tint='#281e38', ribs=14)
        median(m, low, b, 'Anal', 58, 71, [(67, -14), (73, -12), (74, -6)], -1, ribs=10)
        paired(m, low, b, 'Pelvics', [(39, -9), (44, -11)], [(49, -20, 7), (53, -18, 6), (51, -13, 3)])
        paired(m, low, b, 'Pectorals', [(26, -2), (26, -6)],
               [(38, -6, 14), (45, -11, 13), (39, -14, 12), (32, -12, 11)])
        for side in (-1, 1):
            filament(m, 'Sensory barbels', [(1, -8, side*2), (4, -12.8, side*5), (12, -16.2, side*8)],
                     .62, '#f4d89b', side*.59)
            if not low:
                filament(m, 'Sensory barbels', [(3, -9, side*2), (5, -14, side*4), (7, -16, side*4)],
                         .53, '#e4a872', side*.42)


def torpedo(m, low, trout):
    stations = [
        (0, 1.3, 1.3, 0), (2, 3.5, -2, 2.4), (7, 5.2, -5.8, 4.8),
        (16, 8.4, -9.1, 6), (31, 11.1, -10.6, 7.1), (44, 11.7, -10.1, 6.6),
        (60, 9.1, -7, 4.3), (74, 4.8, -3.8, 2.7), (81, 4.6, -4, 1.4)
    ] if trout else [
        (0, -1.2, -1.2, 0), (1, 2.3, -4.2, 2.4), (5, 5.6, -6.8, 5.3),
        (12, 8, -9.3, 6.7), (24, 10.9, -11.7, 8.1), (35, 12.6, -12.5, 8.7),
        (54, 10.1, -9.4, 6.3), (68, 6.1, -5.5, 3.9), (78, 5, -4.1, 2)
    ]
    b = Body(m, low, stations, scales=32 if trout else 19)
    b.face(eye=(10.8, 2.3, 2.18) if trout else (10.3, 1.8, 2.45),
           gill=21, lip=(.35, 1 if trout else -1.7), iris='#e1d092', rim='#c8c4a1')
    if trout:
        caudal(m, low, 80, 4.3, -3.8, [(100, 10.6), (98, 5), (97, -.1), (98, -5), (99.8, -10)])
        median(m, low, b, 'Adipose', 66, 73, [(72, 10), (75, 9.7), (74, 6.2)], ribs=6)
        median(m, low, b, 'Soft dorsal', 37, 54,
               [(44, 18.8), (48, 18.7), (55, 15), (63, 10)], ribs=12)
        if not low:
            for side in (-1, 1):
                points = [(x, y, side*(b.side(x, y)+.22)) for x, y in [(2, .6), (6, -.5), (11, -1.8), (13, -3)]]
                filament(m, 'Maxilla', points, .34, '#431a25')
    else:
        caudal(m, low, 77, 4.9, -4, [(100, 13.4), (96, 7.8), (90, 0), (95, -7), (99, -13.2)])
        median(m, low, b, 'Short dorsal', 39, 56,
               [(44, 19), (48, 18.7), (55, 15.8), (62, 9.4)], ribs=14)
    median(m, low, b, 'Anal', 55, 67, [(64, -14), (70, -14), (73, -9), (71, -6)], -1, ribs=12)
    paired(m, low, b, 'Pelvics', [(41, -7), (47, -8)], [(50, -16, 5), (55, -14, 6), (56, -9, 4)])
    paired(m, low, b, 'Pectorals', [(22, -3.5), (24, -6)], [(34, -8, 11), (41, -13, 12), (32, -12, 9)])


def glass(m, low):
    b = Body(m, low, [
        (0, 4.3, 4.3, 0), (2, 6.5, -1.3, 2.6), (10, 9, -5.3, 4.6),
        (19, 9.7, -8.3, 5.1), (29, 9.2, -8.8, 4.7), (48, 7.3, -5.3, 3.6),
        (70, 4.4, -2.1, 2.6), (84, 2.9, -1.56, 1)
    ], scales=0, steps=8 if low else 18)
    b.face(eye=(10, 3, 3.29), gill=19, lip=(.4, 3.6), iris='#97e4e5', rim='#98aeb1')
    caudal(m, low, 83, 2.6, -1.32, [(100, 11), (98, 7), (93, 1), (97, -5), (100, -10)], segments=14)
    median(m, low, b, 'Anal veil', 17, 82,
           [(27, -11), (41, -12.3), (58, -9.5), (74, -5.9), (84, -1.6)], -1, ribs=(30, 8))
    paired(m, low, b, 'Pectorals', [(18, -1), (21, -3)], [(28, -4, 8), (33, -7, 8), (29, -7, 6)])
    for side in (-1, 1):
        filament(m, 'Maxillary barbels', [(1, 4, side), (8, 9, 5*side), (21, 14.3, 7*side), (36, 16, 10*side)],
                 .51, '#bcefff', .65*side)
    # Solid, untextured bones under dithered skin. Inner cheek and organs
    # occupy the anterior third, as in a living glass catfish.
    oval(m, low, 'Viscera', (19, -.3, 0), (15, 5.6, 3.4), '#e9c082')
    filament(m, 'Spine', [(8, 2.4, 0), (33, 2.1, 0), (58, 1.2, 0), (86, .7, 0)],
             [.75, .75, .57, .28], '#fff4d6')
    if not low:
        for j in range(19):
            x = 24 + 3.03*j
            top, bottom, width = b.section(x)
            y = 2.7-.026*x
            filament(m, 'Neural and haemal arches',
                     [(x+4, top*.89, 0), (x, y, 0), (x+2, .37*bottom, width*.2), (x+4, .94*bottom, 0)],
                     [.16, .35, .29, .11], '#cee0da')


def dragon(m, low, giant):
    stations = [
        (0, 4, 4, 0), (1.6, 5.1, -.6, 3.6), (5.2, 5.7, -3.9, 5.2), (11, 6.9, -5.6, 6.1),
        (21, 9.8, -8.1, 7.5), (36, 11.2, -10.4, 8.8), (55, 10.9, -10, 8),
        (72, 9.2, -8.3, 5.9), (84, 6.9, -5.6, 3.3), (88, 5.1, -4.7, 1.5)
    ] if giant else [
        (0, 6.2, 6.2, 0), (1.2, 7.2, 2.6, 2.3), (3.2, 6.8, -.6, 3.8),
        (9, 5.7, -4, 5.2), (17, 7.4, -7.2, 6), (29, 9.7, -10.4, 7.5),
        (46, 10.5, -11.6, 7.7), (61, 9.5, -10, 6.4), (77, 7.7, -7.1, 4.4),
        (85, 5.8, -5.3, 2.2), (89, 5.7, -4.6, 1.3)
    ]
    b = Body(m, low, stations, scales=18 if giant else 11)
    b.face(eye=(10, 2, 1.93) if giant else (12.8, 2, 2.55),
           gill=23 if giant else 21, lip=None, iris='#ffc670', rim='#a19979')
    for side in (-1, 1):
        jaw = [(1, 3.9), (4, 2.1), (8, .3), (10.8, -1.9)] if giant else [(1, 5.9), (5, 1.7), (10, -.9), (15, -2.2)]
        line = [(x, y, side*(b.side(x, y)+.36)) for x, y in jaw]
        filament(m, 'Upturned jaw', line, [.25, .55, .47, .32], '#33242a')
        if not giant:
            filament(m, 'Paired barbels', [(2, 5.4, 1.7*side), (-4, 8.6+.76*side, 5*side)] if low else
                     [(2, 5.4, 1.7*side), (-.4, 7.3+.48*side, 2.6*side), (-4, 8.6+.76*side, 5*side)],
                     .48, '#c89b55', .35*side)
    if giant:
        caudal(m, low, 87, 4.4, -4, [(95, 7), (99, 5), (100, .5), (99, -5), (95, -7)])
        median(m, low, b, 'Posterior dorsal', 58, 85,
               [(65, 12.6), (75, 14.2), (84, 13), (88, 10), (88, 6)], ribs=18)
        median(m, low, b, 'Anal keel', 54, 85, [(64, -12), (73, -13.8), (83, -13), (88, -9), (88, -6)], -1)
        paired(m, low, b, 'Pectorals', [(23, -1.6), (25, -4.8)],
               [(33, -5, 10), (39, -11, 13), (34, -12, 11), (29, -10, 9)])
    else:
        caudal(m, low, 88, 5, -4, [(94, 8), (98, 7), (100, .4), (98.4, -6), (94, -7.7)])
        median(m, low, b, 'Posterior dorsal', 61, 86,
               [(68, 12.5), (78, 13.2), (86, 12), (89, 8), (89, 5.5)], ribs=18)
        median(m, low, b, 'Long anal skirt', 48, 86,
               [(57, -13), (69, -14.1), (81, -13), (88, -10), (89, -5.5)], -1, ribs=20)
        paired(m, low, b, 'Long pectoral blades', [(22, -2.2), (23, -5)],
               [(35, -5, 14), (42, -10, 18), (47, -17, 20), (36, -13, 14)], extend=1.5)
    paired(m, low, b, 'Pelvics', [(40, -8), (45, -9)],
           [(50, -14, 6), (55, -13, 5), (53, -10, 4)])


def ray_eye(m, low, side):
    # Raised spiracle tucked just behind each eye. Face upwards so the
    # horizontally flattened ray reads correctly from the three-quarter view.
    m.part('Spiracle')
    ring = [(0, 6.47, '#241922'), (1, 5.25, '#724938')] if low else [
        (0, 6.12, '#251d21'), (.65, 6.36, '#29191b'), (.8, 6.68, '#b88d5f'),
        (.96, 6.44, '#885333'), (1.27, 4.28, '#58322c')
    ]

    aperture_pole = m.vertex(19, ring[0][1], 5.6*side, color=ring[0][2])

    def aperture(r, t):
        if not r:
            return aperture_pole
        a, h, col = ring[round(r*(len(ring)-1))]
        x = 19+2.94*a*cos(tau*t)
        z = side*(5.6+1.96*a*sin(tau*t))
        return m.vertex(x, h-.39*(abs(z)-5.6), z, color=col)
    m.grid(len(ring)-1, 5 if low else 10, aperture, True)
    m.part('Orbital mound')
    bands = [(0, 8, '#12161a'), (.62, 7.48, '#111727'), (1.27, 5, '#bd7838')] if low else [
        (0, 8.17, '#10191f'), (.56, 7.95, '#131720'), (.63, 7.78, '#241a18'),
        (.71, 7.58, '#e4b445'), (.88, 7.11, '#db8b34'), (1.03, 6.72, '#3f291d'),
        (1.21, 6.09, '#794933'), (1.6, 3.35, '#553629')
    ]

    eye_pole = m.vertex(13.8, bands[0][1], 5.5*side, color=bands[0][2])

    def eye(r, t):
        if not r:
            return eye_pole
        radius, h, tone = bands[round(r*(len(bands)-1))]
        x = 13.8+radius*2.62*cos(tau*t)
        z = side*(5.5+radius*1.92*sin(tau*t))
        return m.vertex(x, h-.28*(abs(z)-5.5)+.15*(x-13.8), z, color=tone)
    m.grid(len(bands)-1, 6 if low else 12, eye, True)
    m.face(*(m.vertex(13+.51*cos(t*pi/2), 8.29, side*(5.2+.51*sin(t*pi/2)), color='#fffffa') for t in range(4)))


def ray(m, low):
    # Unified wing and head disc. The front and back of each pectoral wing
    # meet at a thin rounded rim. Flex is reserved for the wing tips.
    m.part('Pectoral disc')
    lat = 5 if low else 13

    poles = {}

    def surface(f, t):
        if f in poles:
            return poles[f]
        i = round(f*lat)
        upper = i <= (3 if low else 9)
        a = ([0, .44, .91, 1, .72, 0] if low else
             [0, .16, .3, .44, .57, .72, .84, .93, .982, 1, .94, .67, .32, 0])[i]
        u, v = a*cos(tau*t), a*sin(tau*t)
        x = 28+28*u-.85*v*v
        z = v*27.2*(1+.045*u)
        wing = v*v
        # Fat, muscular shoulders taper into a broad trailing edge.
        depth = sqrt(max(0, 1-a*a))
        shoulder = exp(-z*z*.012-((x-18)*.041)**2)
        h = (1.4 + 5.88*shoulder + .56*(1-a))*depth
        bottom = -(1.03 + 1.62*shoulder + 1.28*(1-a))*depth
        y = (h if upper else bottom)+wing*(2.2+1.15*sin(u*6))+.85*u**8
        idx = m.vertex(x, y, z, .5+.5*u, .5+.5*v, '#ffffff' if upper else '#f3d7b3', 3+4*wing)
        if f == 0 or f == 1:
            poles[f] = idx
        return idx
    m.grid(lat, 18 if low else 32, surface, True)
    for s in (-1, 1):
        ray_eye(m, low, s)
    m.part('Banded whip')
    count = 9 if low else 21

    def whip(f, a):
        x = 41+59*f
        r = 3.4*(1-f)**2+.25
        z = -3.5*sin(f*6.4)*sin(pi*f*.83)
        return m.vertex(x, .24+cos(tau*a)*r*.82+1.38*sin(f*7), z+sin(tau*a)*r,
                        f, .5-.5*cos(tau*a), '#ffffff', .41*f, 0, True)
    m.grid(count, 4 if low else 6, whip, True)
    m.part('Barb')
    a = m.vertex(64, 2.24, -1.7, color='#f1c78d')
    b = m.vertex(68, 1, -2.2, color='#865239')
    c = m.vertex(65, 1.07, -1.9, color='#6a432f')
    d = m.vertex(77, 3.26, -6.69, color='#cbaa81')
    m.face(a, b, d)
    m.face(a, d, c)
    if not low:
        for i in range(8):
            t = .12+.039*i
            x = 41+59*t
            y = .2+1.38*sin(t*7)+.82*(3.4*(1-t)**2+.25)
            z = -3.5*sin(t*6.4)*sin(pi*t*.83)
            m.part('Thorn row')
            a = m.vertex(x, y-.15, z-.42, color='#85482b')
            b = m.vertex(x, y-.15, z+.42, color='#f7d599')
            c = m.vertex(x+1.12, y-.26, z, color='#6e4834')
            d = m.vertex(x+.82, y+.91, z, color='#edd4ad')
            m.face(a, b, d)
            m.face(b, c, d)
            m.face(c, a, d)


def build(m, low, form):
    species = int(form[:2])
    if species in (8, 26):
        cichlid(m, low, form)
    elif species in (21, 25):
        bottom_feeder(m, low, species == 25)
    elif species in (22, 27):
        torpedo(m, low, species == 27)
    elif species == 23:
        glass(m, low)
    elif species == 28:
        ray(m, low)
    elif species in (29, 30):
        dragon(m, low, species == 30)
    else:
        raise KeyError(form)
