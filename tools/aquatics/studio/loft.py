"""Offline construction tools. Coordinates are percent of total fish length."""
from bisect import bisect_right
from math import cos, sin, pi, sqrt, hypot


def _level(value, low, fallback):
    if isinstance(value, (list, tuple)):
        return value[int(low)]
    return fallback if low else value


def _curve(points, t):
    if callable(points):
        return points(t)
    if len(points) == 1:
        return points[0]
    d = t*(len(points)-1)
    i = min(len(points)-2, int(d))
    q = d-i
    a, b = points[i], points[i+1]
    prev = points[max(0,i-1)]
    following = points[min(len(points)-1,i+2)]
    return tuple(v + .5*q*((w-u)+q*((2*u-5*v+4*w-x)+q*(3*(v-w)+x-u)))
                 for u, v, w, x in zip(prev,a,b,following))


def fan(m, low, name, root, edge, segments=12, steps=4, bow=0, flex=1, scallop=.025, tint='#ffffff'):
    """Thin curved membrane. Fine pleats converge at the fin's hinge."""
    m.part(name)
    n = _level(segments, low, max(3, round(segments/3)) if isinstance(segments,int) else 3)
    k = _level(steps, low, 1)

    def point(u, t):
        a, b = _curve(root,t), _curve(edge,t)
        ridge = 0 if low else (int(round(n*t)) % 2)
        f = u*(1-scallop*ridge*u*u)
        x, y, z = [h+(j-h)*f for h,j in zip(a,b)]
        z += sin(pi*u)*bow + ridge*u*.29
        return m.vertex(x,y,z,u,t,tint,flex*u,-.16-.52*ridge,True)
    m.grid(k, n, point)


def filament(m, name, points, radius, color, flex=0, smooth=1):
    m.part(name)
    if smooth > 1:
        steps = smooth*(len(points)-1)
        points = [_curve(points,i/steps) for i in range(steps+1)]
        if isinstance(radius,(list,tuple)):
            widths = [(r,) for r in radius]
            radius = [_curve(widths,i/steps)[0] for i in range(steps+1)]
    n = len(points)-1
    prev = None
    for i,(x,y,z) in enumerate(points):
        a,b = points[max(0,i-1)], points[min(n,i+1)]
        dx,dy = b[0]-a[0],b[1]-a[1]
        r = radius[i] if isinstance(radius,(list,tuple)) else radius*(1-.91*i/n)
        w = r/max(1e-6,hypot(dx,dy))
        pair = [m.vertex(x-s*dy*w,y+s*dx*w,z,color=color,flex=flex*i/n) for s in [-1,1]]
        if prev:
            m.face(*prev,*reversed(pair))
        prev = pair


def oval(m, low, name, center, radii, color):
    m.part(name)
    def vertex(u,t):
        a = (u-.5)*pi
        x = cos(a)*cos(2*pi*t)
        y = sin(a)
        z = cos(a)*sin(2*pi*t)
        p = [h+w*v for h,w,v in zip(center,radii,(x,y,z))]
        return m.vertex(*p,color=color)
    m.grid(3 if low else 5, 5 if low else 10, vertex, True)


class Body:
    def __init__(self, m, low, stations, scales=20, steps=None, rings=None):
        self.m, self.low = m,low
        self.stations = stations
        self.knots = [p[0] for p in stations]
        self.tangents = []
        # Harmonic slopes keep humps and waist constrictions within the
        # authored silhouette, including near vertical nose sections.
        for i in range(len(stations)):
            a,b,c = (stations[j] for j in (max(0,i-1),i,min(len(stations)-1,i+1)))
            d = []
            for j in range(1,4):
                l = (b[j]-a[j])/max(.0001,b[0]-a[0])
                r = (c[j]-b[j])/max(.0001,c[0]-b[0])
                d.append(l+r if not i or i==len(stations)-1 else 2*l*r/(l+r) if l*r>0 else 0.)
            self.tangents.append(d)
        self.origin, self.end = self.knots[0], self.knots[-1]
        m.part("Flank")
        pole = None
        cap = []
        def vertex(f,t):
            nonlocal pole
            if not f and pole is not None:
                return pole
            u = .5-.5*cos(pi*f)
            x = self.origin+(self.end-self.origin)*u
            top,base,w = self.section(x)
            z = sin(2*pi*t)*w
            v = .5-.5*cos(2*pi*t)
            if top == base and not w:
                v = .5
            idx = m.vertex(x,top+(base-top)*v,z,u,v,relief=0 if low else scales)
            if not f and top == base and not w:
                pole = idx
            if f == 1:
                cap.append(idx)
            return idx
        m.grid(steps or (10 if low else 20), rings or (8 if low else 16), vertex, True)
        if self.stations[-1][3] > 0:
            m.face(*cap)

    def section(self, x):
        x = min(self.end,max(self.origin,x))
        i = min(len(self.knots)-2,bisect_right(self.knots,x)-1)
        a,b = self.stations[i:i+2]
        span = b[0]-a[0]
        q = (x-a[0])/span
        h = q*q*(3-2*q)
        return tuple(a[j+1]*(1-h)+b[j+1]*h+span*q*(1-q)*((1-q)*l-q*r)
                     for j,(l,r) in enumerate(zip(*self.tangents[i:i+2])))

    def side(self,x,y):
        hi,lo,w = self.section(x)
        h = (2*y-hi-lo)/max(.001,hi-lo)
        return w*sqrt(max(0,1-h*h))

    def face(self, eye, gill, lip, iris='#dfa749', rim='#adccba', pupil='#101622'):
        m, low = self.m, self.low
        for s in (-1,1):
            if eye:
                x,y,r = eye
                z = self.side(x,y)
                m.part('Iris')
                pole = m.vertex(x,y,s*(z+.36*r),color=pupil)
                def disc(f,t):
                    if not f:
                        return pole
                    # Conform outer rim to cheek and lift the corneal dome.
                    radii = [0,.65,1] if low else [0,.56,.61,.73,.91,1.04]
                    colors = [pupil,pupil,iris] if low else [pupil,pupil,'#221f21',iris,iris,'#262832']
                    i = round(f*(len(radii)-1))
                    a = radii[i]
                    px,py = x+r*a*cos(2*pi*t), y+r*a*sin(2*pi*t)
                    cheek = self.side(px,py)
                    h = max(cheek,cheek*.38+z*.62)+r*(.36-.29*a*a)
                    return m.vertex(px,py,h*s,color=colors[i])
                m.grid(2 if low else 5,7 if low else 14,disc,True)
                x1,y1 = x-.23*r, y+.26*r
                z1 = max(z,self.side(x1,y1))+.44*r
                m.part('Catchlight')
                m.face(*(m.vertex(x1+.155*r*cos(t*pi/2),y1+.155*r*sin(t*pi/2),s*z1,color='#fffdeb') for t in range(4)))
            if gill is not None:
                hi,lo,_ = self.section(gill)
                n = 3 if low else 9
                line = []
                for i in range(n+1):
                    f=i/n
                    px=gill-(hi-lo)*(.12*(1-f)**2+.235*f**4)
                    py=hi-(hi-lo)*(.17+.75*f)
                    line.append((px,py,s*(self.side(px,py)+.175)))
                filament(m,'Operculum',line,.43,'#343943')
                if not low:
                    filament(m,'Opercular edge',[(x-.5,y,z+s*.04) for x,y,z in line],.31,rim)
            if lip:
                x,y=lip
                line=[]
                for dx,dy in [(0,.04),(2,-.85),(5,-.59)]:
                    line.append((x+dx,y+dy,s*(.15+self.side(x+dx,y+dy))))
                filament(m,'Mouth',line,.38,'#4d3030')
