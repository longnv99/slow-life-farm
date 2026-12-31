"""Labyrinth fishes, dwarf ram cichlids and the high-backed Boeseman's rainbowfish."""
from math import cos, pi, sin
from loft import Body, fan, filament

SHAPES = {
    '11.1':'Three spot', '11.2':'Three spot', '11.3':'Three spot', '11.4':'Three spot',
    '12.1':'Honey', '12.2':'Honey', '12.3':'Honey',
    '13.1':'Dwarf', '13.2':'Dwarf', '13.3':'Dwarf',
    '16.1':'Paradise', '16.2':'Albino paradise', '16.3':'Paradise',
    '19.1':'Ram', '19.2':'Ram', '19.3':'Ram',
    '20.1':'Boesemani',
}

# x, upper contour, lower contour, half width. The labyrinth species have
# distinct snout slopes and keel depths even without their fins and pigment.
BODIES = {
  11:[(0,5,5,0),(2,7,2,1.8),(10,10,-6,4.8),(21,16,-14,6.7),(33,18,-17,7.3),
      (53,15,-14,5.9),(67,9,-8,3.7),(75,6,-5,2.2),(79,7,-6,1.4)],
  12:[(0,4,4,0),(3,6,0,2.6),(10,11,-7,5.1),(18,16,-13,6.6),(34,18,-17,7.5),
      (49,16,-15,6.3),(65,10,-10,4.2),(76,6,-6,2.4),(79,7,-7,1.3)],
  13:[(0,5,5,0),(1,7,2,2),(8,11,-5,4.6),(19,18,-15,7),(32,21,-20,8.2),
      (45,20,-19,7.8),(63,13,-11,5.1),(72,7,-6,2.6),(77,8,-7,1.5)],
  16:[(0,6,6,0),(3,7,1,2.2),(9,9,-5,4.5),(21,12,-10,6.2),(34,13,-12,6.4),
      (49,10,-9,4.9),(59,6,-5,2.9),(65,6,-5,1.6)],
  19:[(0,1,1,0),(2,4,-3,2.2),(9,10,-8,5.9),(20,16,-14,8.2),(35,19,-17,9.1),
      (52,15,-14,7.4),(64,9,-9,4.5),(73,7,-6,3.1),(78,8,-7,1.7)],
  20:[(0,2,2,0),(3,6,-1,1.7),(10,9,-6,3.8),(21,17,-12,6.9),(37,21,-16,8.3),
      (51,19,-17,7.3),(65,10,-13,4.9),(76,5,-6,2.9),(81,6,-6,1.5)],
}


def build(m, low, form):
    kind = int(form[:2])
    labyrinth = kind in (11,12,13,16)
    paradise, ram = kind == 16, kind == 19
    fish = Body(m,low,BODIES[kind],scales={11:26,12:22,13:23,16:22,19:18,20:22}[kind])
    r = {11:3.25,12:3.65,13:3.7,16:2.9,19:4.05,20:3.3}[kind]
    eye = (13 if ram else 11, 3 if ram else 5, r)
    eye_tint = '#e95133' if ram else '#f9be55'
    fish.face(eye,20 if paradise else 23,(0,fish.section(0)[0]),
              iris=eye_tint,pupil='#cb4754' if form=='16.2' else '#0b1c2a')
    tail = fish.end
    hi,lo,_ = fish.section(tail)
    def hinge(t):
        return tail-2+sin(t*pi), hi*.93*(1-t)+lo*.93*t,0
    if paradise:
        margin = [(100,25,0),(92,16,.7),(83,8,0),(81,0,-1),(83,-8,0),(92,-16,.6),(99,-25,0)]
    elif labyrinth:
        margin = [(87,14,0),(95,12,.7),(100,3,0),(99,-6,.6),(94,-12,.3),(86,-14,0)]
    elif ram:
        margin = [(96,15,0),(100,10,.3),(99,1,0),(99,-9,-.3),(96,-14,0)]
    else:
        margin = [(100,14,0),(96,7,.2),(90,0,0),(96,-8,-.6),(99,-14,0)]
    fan(m,low,'Caudal',hinge,margin,segments=(24,6),steps=5,bow=.71,flex=1.42,scallop=.034)

    def ridge(name,a,b,edge,upper=True,n=20):
        def base(t):
            x=a+(b-a)*t
            return x, fish.section(x)[int(not upper)]*.955, 0
        fan(m,low,name,base,[(x,y,0) for x,y in edge],segments=(n,5),
            bow=.61 if upper else -.44, flex=1.16,scallop=.036)

    if ram:
        ridge('Spinous dorsal',21,68,[(20,18),(21,25),(24,30),(27,28),(31,27),(36,25),(46,23),(60,22),(71,23),(78,21),(74,14),(69,9)])
        for n in range(2 if low else 4):
            x=21+3.4*n
            filament(m,'Crest',[(x,fish.section(x)[0]-.4,.2),(x+1,25,1.1),(x+2.6,33.4-n*2.05,1.2)],1.1,'#32283e',.67)
        ridge('Anal',46,69,[(48,-18),(61,-20),(76,-18),(69,-9)],False,14)
    elif not labyrinth:
        ridge('First dorsal',37,48,[(36,21),(42,26),(52,23),(49,19)],n=10)
        ridge('Second dorsal',49,72,[(51,24),(62,21),(77,15),(72,7)],n=14)
        ridge('Anal',34,72,[(36,-18),(48,-23),(64,-20),(78,-15),(72,-8)],False)
    elif paradise:
        ridge('Forked dorsal',23,61,[(23,14),(39,18),(59,17),(81,22),(62,7)])
        ridge('Trailing anal',24,62,[(23,-12),(31,-16),(57,-17),(79,-22),(63,-6)],False)
    else:
        y={11:23,12:24,13:27}[kind]
        ridge('Sail',34 if kind==11 else 22,tail-6,[(32 if kind==11 else 22,y-6),(42,y),
              (58,y-1),(75,y-4),(82,y-9),(tail-6,7)])
        ridge('Skirt',22,tail-4,[(22,fish.section(22)[1]),(34,-y+3),(55,-y+1),(73,-y+3),
              (82,-y+7),(tail-4,-7)],False,24)

    for s in [-1,1]:
        root=[(21,0,s*(fish.side(21,0)+.2)),(25,-6,s*(fish.side(25,-6)+.2))]
        fan(m,low,'Pectoral',root,[(40,1,11*s),(39,-6,13*s),(34,-10,12*s)],
            segments=10,steps=3,flex=s*1.34,bow=1.5*s,tint='#e8eceb')
        y=fish.section(25)[1]
        if labyrinth:
            reach=56 if paradise else (76 if kind==11 else 67)
            keel={11:-25,12:-25,13:-29,16:-19}[kind]
            pts=[(24,y+2,3.9*s),(27,y-3,6.8*s),(36,keel,8*s),(reach-11,keel-1+s,7*s),(reach,keel+2+2*s,5*s)]
            filament(m,'Pelvic feelers',pts if not low else [pts[0],pts[2],pts[4]],
                     .77 if low else .58,'#fff7b4' if kind in (11,12) else '#ff976a',1.16*s,smooth=1 if low else 4)
        else:
            fan(m,low,'Ventral',[(26,y+1,3*s),(32,y+1,4*s)],[(37,y-8,7*s),(40,y-5,6*s),(36,y-2,4*s)],
                segments=8,steps=3,flex=s*.9)
