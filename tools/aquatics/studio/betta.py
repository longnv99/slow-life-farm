"""17.8 • Betta splendens. Double-ray turquoise crowntail, in nose-to-tail units."""
from math import cos, sin, pi, sqrt


# Sections from the upturned lower jaw to the muscular fan root.
# X, upper contour, lower contour, half beam.
SECTIONS = (
    (0, 3.8, 3.8, 0),
    (.62, 4.53, 1.86, 1.39),
    (1.8, 4.65, .45, 2.56),
    (3.2, 5.58, -1.25, 3.41),
    (5.2, 6.84, -3.39, 4.15),
    (7.8, 8.04, -5.46, 4.92),
    (10.9, 8.95, -7.22, 5.53),
    (14, 9.6, -8.34, 5.89),
    (17.6, 10, -9.11, 6.04),
    (21.8, 10.25, -9.52, 5.95),
    (26, 10.32, -9.37, 5.60),
    (31.2, 10.05, -8.84, 5.16),
    (36.9, 9.52, -8, 4.63),
    (42, 8.49, -6.98, 4.08),
    (47.2, 7.3, -5.96, 3.37),
    (51.7, 6.22, -5, 2.61),
    (56.1, 5.43, -4.58, 2.04),
    (59.2, 5.26, -4.65, 1.76),
    (61, 5.42, -4.83, 1.41),
    (62.2, .26, .26, 0),
)


def section(x):
    for a, b in zip(SECTIONS, SECTIONS[1:]):
        if x <= b[0]:
            t = (x - a[0]) / (b[0] - a[0])
            return tuple(i + t * (j - i) for i, j in zip(a[1:], b[1:]))
    raise ValueError(x)


def cheek(x, y):
    top, belly, width = section(x)
    return width * sqrt(max(0, 1 - ((2*y - top - belly) / (top - belly))**2))


def head(m, low, side):
    m.part('Eye')
    # Layered cornea and amber limbal ring. The rear of the socket
    # follows the curvature of the skull instead of facing straight out.
    rings = (1, .78, 0) if low else (1.06, .95, .86, .69, .61, 0)
    def iris(t, s):
        k = rings[round(t * (len(rings)-1))]
        dx, dy = 3.04*k*cos(2*pi*s), 2.94*k*sin(2*pi*s)
        color = ('#0b1b29' if k > .93 else
                 '#ffe19e' if k > .63 and dy < -.55 else
                 '#c38553' if k > .63 else '#060c1b')
        return m.vertex(8.22 + dx - .23*(1-k), 3.43 + dy,
                        side*(6.07 + .15*dx - .23*dy - 1.44*k*k), color=color)
    m.grid(len(rings)-1, 6 if low else 12, iris, closed=True)

    def spark(t, s):
        r = .64*t
        return m.vertex(7.31 + r*cos(2*pi*s), 4.31 + r*sin(2*pi*s),
                        side*(5.81 - .16*t), color='#f5fff7')
    m.grid(1, 4 if low else 7, spark, closed=True)
    if low:
        return

    m.part('Jaw')
    def mouth(t, s):
        x = .38 + 5.26*s
        y = 3.58 - 2.77*s + .48*s*s + (t-.5)*(.2 + .74*sin(pi*s))
        return m.vertex(x, y, side*(cheek(x, y) + .11 + .14*abs(2*t-1)),
                        color=('#d09973', '#0e1829', '#3db1b5')[round(t*2)])
    m.grid(2, 7, mouth)

    m.part('Operculum')
    # Recess the posterior edge. The blue ridge sits just in front of it.
    def cover(t, s):
        x = 11.66 + 5.17*sin(pi*.86*s) - 2.25*(1-t)
        y = 6.3 - 13.61*s
        lift = (.13 + .68*sin(pi*t))*sin(pi*s)
        color = ('#116572', '#2ac5bf', '#73e0da', '#142338')[round(t*3)]
        return m.vertex(x, y, side*(cheek(x, y)+lift), color=color)
    m.grid(3, 10, cover)
    # Two short metallic stripes on the lower gill plate.
    for j in range(2):
        def slash(t, s):
            x = 9.4 + .6*j + 4.53*s
            y = -1.57 - j*1.67 - 1.91*s + .83*t*sin(pi*s)
            return m.vertex(x, y, side*(cheek(x, y)+.18), color='#66efe4' if t else '#238f9d')
        m.grid(1, 4, slash)


def paired(m, low, side):
    m.part('Pectoral')
    def paddle(t, s):
        bow = sin(pi*s)
        x = 16.4 + t*(12.1 + 3.37*bow - 3.55*s) - 2.46*sin(pi*t)*s
        y = -1.8 - 2.95*s + t*(1.1 - 6.9*s) + t*sin(2*pi*s) - 1.71*s*sin(pi*t)
        z = 5.13 + t*(5.25 + 3.62*bow) + sin(pi*t)*1.68
        return m.vertex(x, y, side*z, t, s, '#8aa4c4' if t < .75 and round(10*s)%2 else '#daf3ea',
                        side*1.91*t*t, -.56*t, True)
    m.grid(1 if low else 3, 4 if low else 10, paddle)

    m.part('Pelvic')
    # Thin paired blades with a warm blood line and porcelain tip.
    def lance(t, s):
        x = 15.25 + (13.8 + 2.6*side)*t**1.56 + 5.63*s*(1-t)**.65
        y = -6.95 - (19.6 + 1.78*side)*t - 2.4*sin(pi*t)
        z = 2.7 + 4.4*t + 1.41*sin(pi*t)
        color = ('#e6ffe7' if t > .85 else '#77e7df' if s == 0 else
                 '#a5354d' if s < .8 else '#203046')
        return m.vertex(x, y, side*z, color=color, flex=side*1.42*t)
    m.grid(3 if low else 7, 1 if low else 3, lance)


def caudal(t, s):
    # Sweep bent, slightly asymmetric rays from the broad peduncle.
    theta = (s-.5)*2.97 + .097*sin(pi*t) + .038*t*sin(5*pi*s)
    radius = 1 - .059*abs(2*s-1) + .021*sin(11*s)
    x = 58.1 + 41.5*radius*t*cos(theta)
    y = .31 - (4.39*(1-t) + 37.1*t*radius)*sin(theta) - t*t*.92
    z = t*(2.57*sin(5*pi*s + 3.2*t) + 1.03*sin(10*pi*s - 1.2*t))
    return x, y, z


def dorsal(t, s):
    x = 31.4 + 21.4*s
    y = section(x)[0] - 1.7
    reach = max(0, sin(pi*s))**.68
    return (x + (9.3+8.5*s)*t - 2.65*sin(t*pi),
            y + (13.6+10.21*reach)*t, t*(2.7 + 1.5*sin(4*pi*s + 3*t)))


def anal(t, s):
    x = 22.1 + 33.7*s
    y = section(x)[1] + 1.45
    return (x + (10.3+1.75*s)*t - 2*sin(pi*t),
            y - (9.7+13.76*s+6.3*sin(pi*s))*t, t*(-2.4+1.32*sin(5*pi*s - 2*t)))


def fan(m, low, curve, rays, paired_tips):
    # Every other column is the deep notch between successive rays.
    # The ribs brighten as the membrane thins and breaks up at the edge.
    def margin(i):
        return (.59 if i%2 else .77) + .031*sin(i*2.41)
    def web(t, s):
        i = round(2*s*rays)
        crest = i%2 == 0
        d = t*margin(i)
        p = curve(d, s)
        pleat = (.43 if crest else -.36)*d
        color = ('#5b8294' if t == 0 else '#d2ffed' if crest else
                 '#396e91' if t < .8 else '#4c8a99')
        return m.vertex(p[0], p[1], p[2]+pleat, d, s, color,
                        1.43*d*d, -d*(.82 if crest else .18), True)
    m.grid(2 if low and paired_tips else 1 if low else 4, rays*2, web)

    # Split the raised caudal rays beyond the shoulder of the membrane.
    # Use tapered ribbons so the free filaments read on an edge-lit fish.
    for i in range(rays+1):
        u = i / rays
        fork = paired_tips and not low and 0 < i < rays
        for branch in ((-1, 1) if fork else (0,)):
            length = .954 + .039*sin(3.87*i+1.2*branch) + .012*cos(11*u)
            warm = i in (1, rays-2) and branch != 1
            root = margin(2*i) - .162
            def filament(t, s):
                d = root + (length-root)*t
                width = (.24 if low else .147)*(1-t)**.92
                curl = (.067*sin(pi*t) + .164*t)*sin(2.32*i)
                offset = (branch*(.015+.202*t) + width*(2*s-1) + curl)/rays
                x, y, z = curve(d, u+offset)
                tone = ('#e5c899' if warm and t == 1 else '#964253' if warm else
                        '#a5f9df' if t == 1 else '#58dfd3' if s else '#147d97')
                return m.vertex(x, y, z+.44*d, color=tone, flex=1.43*d*d)
            m.grid(2 if low else 5, 1, filament)


def build(m, low):
    m.part('Body')
    rings = SECTIONS[::2] + (SECTIONS[-1],) if low else SECTIONS
    def flank(t, s):
        x, top, belly, width = rings[round(t*(len(rings)-1))]
        c = cos(2*pi*s)
        y = .5*(top+belly) + .5*(top-belly)*c
        return m.vertex(x, y, width*sin(2*pi*s), x/62.2, .5-.5*c,
                        relief=0 if low else 18)
    m.grid(len(rings)-1, 8 if low else 14, flank, closed=True)
    for side in (-1, 1):
        head(m, low, side)
        paired(m, low, side)
    m.part('Caudal')
    fan(m, low, caudal, 7 if low else 16, True)
    m.part('Dorsal')
    fan(m, low, dorsal, 4 if low else 10, False)
    m.part('Anal')
    fan(m, low, anal, 5 if low else 12, False)
