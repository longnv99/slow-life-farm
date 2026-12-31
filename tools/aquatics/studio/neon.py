"""Paracheirodon innesi, adult. Length units are percent of total length.

The electric stripe runs through the upper iris. The lower flank is deeper
under the stomach and the back flattens between the dorsal and adipose fins.
"""

from math import acos, cos, sin, sqrt, tau


# Axial station, spine-side outline, belly outline and half breadth.
# Leave a short, broad attachment on the caudal peduncle for the fan.
BODY = (
    (0, .45, .45, 0),
    (1.5, 1.8, -.94, 1.38),
    (3.4, 2.9, -2.36, 2.23),
    (6.5, 4.63, -3.96, 3.22),
    (9, 5.89, -4.81, 3.86),
    (11.2, 6.85, -5.43, 4.23),
    (14.3, 7.94, -6.42, 4.62),
    (17.8, 8.92, -7.53, 4.94),
    (21.9, 9.78, -8.72, 5.22),
    (27, 10.51, -9.95, 5.41),
    (32.5, 10.92, -10.63, 5.46),
    (38.5, 11.02, -10.68, 5.32),
    (44.5, 10.77, -10.14, 5),
    (51, 9.71, -9.29, 4.42),
    (57.8, 7.82, -7.88, 3.67),
    (64.2, 5.94, -6.05, 2.8),
    (70.7, 4.39, -4.36, 2.06),
    (76.8, 3.66, -3.44, 1.51),
    (81.2, 3.78, -3.36, .87),
    (82.4, .25, .25, 0),
)


def mix(a, b, f):
    return a + f * (b - a)


def section(stations, x):
    """Get the local ellipse to seat an eye, operculum or fin on the skin."""
    for a, b in zip(stations, stations[1:]):
        if x <= b[0]:
            f = (x - a[0]) / (b[0] - a[0])
            return tuple(mix(a[i], b[i], f) for i in (1, 2, 3))
    raise ValueError(x)


def flank(stations, x, y):
    back, belly, width = section(stations, x)
    q = (2*y - back - belly) / (back - belly)
    if stations is BODY:
        return width * sqrt(max(0, 1 - q*q))
    # Seat the small LOD directly on the octagon, especially near the chin.
    step = tau / 8
    a = min(3, int(acos(min(1, max(-1, q))) / step)) * step
    t = (q - cos(a)) / (cos(a+step) - cos(a))
    return width * max(0, mix(sin(a), sin(a+step), t))


def trunk(m, low, stations):
    m.part('Neon • flank')
    segments = 8 if low else 20
    last = None
    for x, back, belly, width in stations:
        ring = []
        for i in range(segments if width else 1):
            a = tau * i / segments
            v = .5 - .5*cos(a) if width else .5
            ring.append(m.vertex(x, mix(back, belly, v), width*sin(a),
                                 u=x/BODY[-1][0], v=v, relief=0 if low else 23))
        if last:
            for i in range(segments):
                j = (i + 1) % segments
                if len(last) == 1:
                    m.face(last[0], ring[j], ring[i])
                elif len(ring) == 1:
                    m.face(last[i], last[j], ring[0])
                else:
                    m.face(last[i], last[j], ring[j], ring[i])
        last = ring


def eye(m, low, stations, side):
    # The reflective iris and recessed pupil share a curved corneal dome.
    m.part('Neon • eye')
    cx, cy, radius = 11.2, 1.4, 3.75
    count = 8 if low else 16

    def point(dx, dy, lift, color):
        x, y = cx + dx, cy + dy
        z = flank(stations, x, y) + lift
        return m.vertex(x, y, side*z, color=color)

    def iris(i):
        return ('#49f5eb' if 0 < i < count/2 else
                '#deeaeb' if count*.61 < i < count*.9 else '#509fb5')

    rings = ((1.06, -.15, '#355466'), (1, .10, '#173540'), (.91, .34, iris), (.67, .68, iris),
             (.60, .72, '#081825'), (.39, .90, '#060c13'))
    if low:
        rings = ((1.06, .03, iris), (.61, .77, '#060e1a'))
    last = None
    for r, lift, color in rings:
        row = []
        for i in range(count):
            a = tau * side * i / count
            tone = color(i*side % count) if callable(color) else color
            row.append(point(radius*r*cos(a), radius*r*sin(a), lift, tone))
        if last:
            for i in range(count):
                j = (i + 1) % count
                m.face(last[i], last[j], row[j], row[i])
        last = row
    center = point(0, 0, 1.02, '#040912')
    for i in range(count):
        m.face(last[i], last[(i+1) % count], center)

    # Small off-axis reflection. Avoid oversized cartoon glints.
    n = 5 if low else 8
    spot = []
    for i in range(n):
        a = tau * side * i / n
        spot.append(point(-.83 + .52*cos(a), .97 + .41*sin(a), 1.09, '#edffff'))
    for i in range(1, n-1):
        m.face(spot[0], spot[i], spot[i+1])


def head(m, low, stations, side):
    eye(m, low, stations, side)
    m.part('Neon • gill cover and jaw')

    def seam(path, layers):
        # Offset and tint the lip of a fold separately from its dark recess.
        last = None
        for x, y, dx, dy in path:
            row = []
            for s, lift, color in layers:
                u, v = x + dx*s, y + dy*s
                row.append(m.vertex(u, v, side*(flank(stations, u, v)+lift), color=color))
            if last:
                for i in range(len(row)-1):
                    quad = (last[i], last[i+1], row[i+1], row[i])
                    m.face(*(quad[::-1] if side > 0 else quad))
            last = row

    gill = [(17.3, 5.46, .22, 0), (19.62, 4.1, .87, 0),
            (20.87, 2.61, 1.34, 0), (21.47, 1, 1.57, 0),
            (21.69, -.74, 1.76, 0), (21.41, -2.55, 1.65, 0),
            (20.79, -4.24, 1.31, 0), (19.57, -5.84, .93, .21),
            (17.75, -6.93, .12, .06)]
    lips = [(.18, .45, 0, .13), (.84, .12, 0, .35), (1.57, -.16, 0, .49),
            (2.87, -.51, 0, .41), (4.15, -.71, 0, .26), (5.29, -.82, 0, .06)]
    if low:
        seam([gill[i] for i in (0, 2, 5, 8)],
             [(-.35, .21, '#aecfce'), (.07, .12, '#294b56')])
        seam([lips[i] for i in (0, 2, 5)],
             [(-.62, .13, '#413537'), (.25, .14, '#4c333a')])
    else:
        seam(gill, [(-1, -.19, '#699ca0'), (-.43, .25, '#bcefec'),
                    (-.24, .2, '#a0d4ce'), (-.15, .17, '#254754'), (.03, -.15, '#446a6c')])
        seam(lips, [(-1, .06, '#f2d7b9'), (-.38, .19, '#af836a'),
                    (-.32, .13, '#3f262e'), (.31, .14, '#50393d'), (.5, .07, '#cdaf91')])
        # The preopercle sweeps forward below the eye.
        seam([(18.9, -.28, .21, -.07), (18.1, -2.32, .62, -.35),
              (16.74, -3.8, .49, -.63), (14.25, -4.77, .23, -.63),
              (11.7, -4.95, .03, -.12)],
             [(-.5, .07, '#729ba5'), (.05, .16, '#aadbdc'), (.5, .09, '#c5dada')])


# Rays extend from the hinge to the free margin. Hinge coordinates sit
# slightly inside the skin so that a bending fin stays attached at both LODs.
def membrane(m, low, name, hinge, margin, rows, bow, sway, side=1):
    m.part('Neon • ' + name)
    last = len(margin)-1

    def ray(t, s):
        if (name == 'pectoral' and side < 0) or (name == 'pelvic' and side > 0):
            s = 1-s
        i = round(s*last)
        x0, y0, z0 = hinge(s)
        x1, y1, z1 = margin[i]
        arch = sin(.5*tau*t)
        fold = (.13 if i % 2 == 0 else -.13) * t
        x = mix(x0, x1, t) + bow[0]*arch
        y = mix(y0, y1, t) + bow[1]*arch
        z = side*(mix(z0, z1, t) + bow[2]*arch + fold)
        # Faintly coppery at the insertion, frosted blue at the tips.
        ridge = i % 2 == 0
        tint = ('#d2bba8' if t == 0 else '#effaff' if t == 1 else
                '#d4eeec' if ridge else '#aeccd7')
        return m.vertex(x, y, z, u=t, v=s, color=tint, fin=True,
                        flex=side*sway*t*t, relief=(-.72 if ridge else -.26)*t)

    depth = 1 if name in ('adipose', 'pelvic') else 2
    m.grid(depth if low else rows, last//2 if low else last, ray)


def fins(m, low, stations):
    # Narrow transparent web between the two deeply cut caudal lobes.
    membrane(m, low, 'forked caudal',
             lambda s: (81.06 - 1.37*abs(2*s-1), mix(3.28, -2.89, s), 0),
             [(95.5, 13.4, .38), (98.3, 14.01, .54), (100, 13.73, .6),
              (99.7, 12.9, .65), (98.69, 11.21, .73), (97.48, 9.5, .7),
              (95.57, 7.34, .41), (94.06, 5.57, .19), (92.21, 3.53, -.18),
              (91.16, 1.9, -.48), (90.69, .52, -.59), (91.05, -1.06, -.55),
              (92.31, -2.99, -.24), (93.72, -4.73, .16), (95.45, -6.82, .34),
              (97.02, -8.91, .53), (98.45, -10.77, .67), (99.45, -12.66, .6),
              (99.58, -13.46, .56), (98.38, -13.69, .51), (95.42, -13.15, .32)],
             6, (.04, .1, .18), .94)

    def spine(start, end, upper):
        def hinge(s):
            x = mix(start, end, s)
            back, belly, _ = section(stations, x)
            return x, back-.75 if upper else belly+.75, 0
        return hinge

    membrane(m, low, 'dorsal', spine(42.8, 55.55, True),
             [(51.29, 19.96, .2), (52.29, 20.8, .38), (53.55, 20.85, .6),
              (54.55, 19.91, .67), (55.75, 18.22, .63), (56.88, 16.13, .5),
              (57.94, 14.13, .37), (58.83, 12.6, .14), (59.68, 11.23, -.13),
              (60.44, 10.03, -.24), (60.68, 9.06, -.22)],
             5, (-.85, -.13, .2), .61)
    membrane(m, low, 'anal', spine(52.68, 74.62, False),
             [(57.9, -15.16, -.12), (59.48, -15.82, -.39), (61.74, -15.02, -.44),
              (63.83, -13.32, -.49), (66.07, -11.45, -.24), (68.31, -9.74, .02),
              (70.2, -8.49, .31), (72.61, -7.34, .36), (74.98, -6.68, .28),
              (76.91, -5.72, .23), (78.15, -4.48, .18)],
             4, (-.42, -.1, .14), .42)
    membrane(m, low, 'adipose', spine(72.23, 76.51, True),
             [(74.94, 6.52, .08), (76.36, 6.95, .12), (77.94, 6.53, .12),
              (78.73, 5.61, .07), (78.47, 4.73, .01)],
             2, (-.23, .23, .07), .18)
    for side in (-1, 1):
        membrane(m, low, 'pectoral',
                 lambda s: (22.63 + s*1.98, -1.77 - 3.11*s, 4.45 - .46*s),
                 [(37.45, -4.2, 9.38), (37.68, -4.95, 9.64), (36.95, -5.82, 9.82),
                  (35.87, -6.93, 9.96), (34.5, -7.97, 9.86), (32.94, -8.88, 9.53),
                  (31.08, -9.61, 8.94), (29.54, -9.9, 8.53), (28.17, -9.73, 7.84)],
                 4, (.54, -.53, 1.01), 1.96, side)
        membrane(m, low, 'pelvic',
                 lambda s: (42.16 + s*4.72, -8.97 + .4*s, 1.2),
                 [(51.65, -16.84, 4.4), (52.81, -16.43, 4.51),
                  (53.49, -15.31, 4.57), (53.89, -14.08, 4.47),
                  (54.16, -12.72, 4.23), (54.19, -11.42, 3.89),
                  (53.95, -10.41, 3.61)],
                 4, (-.43, -.61, .46), 1.09, side)


def build(m, low):
    stations = tuple(BODY[i] for i in (0, 1, 3, 5, 8, 10, 12, 14, 16, 18, 19)) if low else BODY
    trunk(m, low, stations)
    for side in (-1, 1):
        head(m, low, stations, side)
    fins(m, low, stations)
    assert m.triangles <= (350 if low else 2020)
