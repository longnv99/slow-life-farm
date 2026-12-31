"""Shubunkin 10.5, a long-bodied calico with a single comet tail."""
from math import cos, pi, sin, sqrt, tau


# Stations in hundredths of total length: x, back, belly, half breadth.
# The cheeks carry more volume than the laterally compressed tail stock.
STATIONS = (
    (.16, .55, .55, 0),
    (.65, 2.08, -.68, 1.68),
    (1.6, 3.16, -1.93, 3.05),
    (3.4, 4.79, -3.94, 4.53),
    (5.6, 6.56, -5.48, 5.65),
    (8.3, 8.34, -7.09, 6.50),
    (12, 10.12, -8.64, 7.22),
    (16, 11.61, -9.84, 7.66),
    (21, 12.75, -10.67, 7.87),
    (26, 13.24, -11.16, 7.76),
    (31, 13.11, -11.21, 7.47),
    (36, 12.32, -10.78, 6.97),
    (42, 10.78, -9.62, 6.07),
    (48, 8.64, -7.97, 4.90),
    (53.5, 6.54, -6.34, 3.73),
    (58.5, 4.95, -4.91, 2.74),
    (62.2, 4.25, -4.02, 2.10),
    (65.5, 4.29, -3.72, 1.55),
    (67.6, 4.77, -3.93, .79),
    (68, .4, .4, 0),
)


def section(x):
    for a, b in zip(STATIONS, STATIONS[1:]):
        if x <= b[0]:
            t = (x-a[0])/(b[0]-a[0])
            return tuple(v+(w-v)*t for v, w in zip(a[1:], b[1:]))
    return STATIONS[-1][1:]


def cheek(x, y):
    high, low, depth = section(x)
    h = (2*y-high-low)/(high-low)
    return depth*sqrt(max(0, 1-h*h))*(1-.068*h)


def build(m, low):
    m.part('Calico • body and caudal peduncle')
    stations = STATIONS if not low else [STATIONS[i] for i in (0, 2, 4, 6, 8, 10, 12, 14, 15, 17, 18, 19)]
    rows = len(stations)-1
    poles = {}

    def body(t, s):
        x, top, bottom, depth = stations[round(t*rows)]
        if depth == 0:
            if t not in poles:
                poles[t] = m.vertex(x, top, 0, u=x/68, v=.5, relief=0 if low else 14)
            return poles[t]
        h = cos(tau*s)
        y = (top+bottom+(top-bottom)*h)*.5
        z = depth*sin(tau*s)*(1-.068*h)
        return m.vertex(x, y, z, u=x/68, v=.5-.5*h, relief=0 if low else 14)

    m.grid(rows, 8 if low else 18, body, closed=True)

    # Alternating ridges follow individual fin rays. Their highlights taper
    # toward both the set-in base and the very thin membranous margin.
    def sail(name, shape, fine, simple, movement, band):
        m.part(name)
        spans, rays = simple if low else fine

        def panel(t, s):
            x, y, z = shape(t, s)
            flute = 0 if low else cos(pi*rays*s)*sin(pi*t)**.6
            frill = .18*flute
            return m.vertex(x, y, z+frill, u=t, v=band[0]+s*band[1],
                            flex=t*movement, relief=-.45*max(0, flute), fin=True)

        m.grid(spans, rays, panel)

    # All rays grow from one vertical hinge. The two long marginal rays curl
    # in opposite directions, with a rounded, much shorter central web.
    def caudal(t, s):
        f = 2*s-1
        fork = ((f*f+.012)**.62-.012**.62)/(1.012**.62-.012**.62)
        end = 76.6+fork*(22.2+1.2*f)
        x = 64.4+(end-64.4)*t
        rise = f*(8.4+8.8*fork)+.95*fork
        y = .18+3.53*f+(rise-3.53*f)*t
        y += f*sin(pi*t)*(1.2+.76*cos(3.2*t+f)) + .59*t*t*sin(2*pi*f)
        z = t*(1.65*sin(4.5*t+f)+1.48*f*t-.84*sin(4*f)*t)
        return x, y, z

    sail('Single caudal • forked veil', caudal, (9, 30), (3, 10), .82, (0, 1))

    def dorsal(t, s):
        x = 18.6+33*s
        y = section(x)[0]-.64
        leading = (1-s)**3
        edge = 8.65+14.3*(1-s)**2+1.48*sin(pi*s)
        return (x+(9.8-4.1*s)*t-1.6*sin(pi*t)*leading,
                y+(edge-y)*t+1.42*sin(pi*t)*leading,
                t*(.46*sin(2*pi*s)-.65*t))

    sail('Dorsal • high leading spine', dorsal, (6, 15), (2, 5), .56, (.16, .73))

    def anal(t, s):
        x = 46.7+6.8*s
        y = section(x)[1]+.62
        return (x+(8.7+.7*s)*t+1.2*sin(pi*t),
                y+(-15.2+6.95*s-y)*t-.86*sin(pi*t), .74*t*t)

    sail('Anal • single keel', anal, (4, 8), (2, 3), -.44, (.04, .59))

    for side, label in ((1, 'Near'), (-1, 'Far')):
        def pectoral(t, s):
            x = 17.7-2.4*s
            y = -3.12-3.44*s
            tip = 32.8-9.47*s*s
            return (x+(tip-x)*t,
                    y+(-7.6-5.65*s-y)*t-1.7*sin(pi*t)-1.1*t*sin(pi*s),
                    side*(cheek(x, y)-.5+6.2*t+1.41*sin(pi*t)))

        def pelvic(t, s):
            x = 30.4+5.1*s
            y = section(x)[1]+1.27
            return (x+(8.3+1.16*s)*t,
                    y+(-17.13+3.7*s-y)*t-1.7*sin(pi*t),
                    side*(2.54+t*(4.36-2*s)+.82*sin(pi*t)))

        sail(label+' pectoral', pectoral, (5, 10), (2, 3), side*1.43, (.28, .66))
        sail(label+' pelvic', pelvic, (4, 8), (1, 3), side*.96, (.08, .63))
        head(m, low, side, label)

    m.part('Upper and lower lips')
    # The edges roll back into the snout. The dark crease between them
    # curves down to meet the forward end of each cheek.
    lips = ((.81, 1.19, '#db8770'), (0, .89, '#ffcea1'), (.13, .64, '#783c3b'),
            (.17, .38, '#582c35'), (.06, .1, '#f19c74'), (.82, -.35, '#c97963'))
    if low:
        lips = ((.68, 1.16, '#faad74'), (0, .53, '#582c35'), (.68, -.22, '#e28c62'))

    def mouth(t, s):
        f = 2*s-1
        inset, y, tint = lips[round(t*(len(lips)-1))]
        x = inset+3.17*f*f
        return m.vertex(x, y-.83*f*f, 4.12*f, color=tint)

    m.grid(len(lips)-1, 6 if low else 10, mouth)


def head(m, low, side, label):
    # A slightly forward-facing dome seated into the cheek, with a dark
    # limbal ring, amber iris, black pupil and two porcelain catchlights.
    m.part(label+' eye • cornea and iris')
    rings = ((2.44, -.4, '#713d30'), (2.22, .13, '#2c2333'), (2.05, .36, '#fff0aa'),
             (1.51, .61, '#e29848'), (1.34, .67, '#152036'), (0, .91, '#030813'))
    if low:
        rings = ((2.47, -.3, '#f9c96b'), (1.45, .56, '#1b1c2f'), (0, .91, '#020510'))

    pole = m.vertex(8.12, 1.87, side*(6.35+rings[-1][1]), color=rings[-1][2])

    def dome(t, s):
        if t == 1:
            return pole
        r, h, tint = rings[round((len(rings)-1)*t)]
        u, v = r*cos(tau*s), r*sin(tau*s)
        return m.vertex(8.12+u, 1.87+v, side*(6.35+.235*u-.075*v+h), color=tint)

    m.grid(len(rings)-1, 8 if low else 14, dome, closed=True)

    def fleck(x, y, z, radius, tint, segments):
        center = m.vertex(x, y, side*z, color=tint)

        def disc(t, s):
            if t == 0:
                return center
            a = tau*s
            u, v = t*radius*cos(a), t*radius*sin(a)
            return m.vertex(x+u, y+v, side*(z+.235*u-.075*v), color=tint)
        m.grid(1, segments, disc, closed=True)

    fleck(7.66, 2.47, 7.16, .47, '#fffbed', 5 if low else 8)
    if low:
        return
    fleck(8.91, 1.46, 7.47, .19, '#a3e8f9', 6)
    m.part(label+' nostril')
    fleck(4.11, 2.25, cheek(4.11, 2.25)+.11, .29, '#71352c', 7)

    m.part(label+' operculum • pearly edge and slit')
    ends = {}

    def gill(t, s):
        if s in ends:
            return ends[s]
        width = sin(pi*s)**.48
        x = 13.94+3.52*sin(pi*s)-.62*s+t*.64*width
        y = 6.2-13.4*s
        tint = ('#fff3d1', '#c37558', '#934738')[round(2*t)]
        point = m.vertex(x, y, side*(cheek(x, y)+.075), color=tint)
        if s in (0, 1):
            ends[s] = point
        return point

    m.grid(2, 12, gill)
