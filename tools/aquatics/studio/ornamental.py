"""Breeding forms of carp, goldfish and betta, and Amazonian cichlids.

Scutes and fin striae follow the same UV axes across silhouettes. Species
with contrasting colours but identical anatomy can share the same cage.
"""
from math import cos, sin, pi
from loft import Body, fan, filament, oval


SHAPES = {
    '09.1': 'Common carp',
    **{f'09.{n}': 'Koi' for n in range(2, 9)},
    '10.1': 'Fantail', '10.2': 'Ranchu', '10.3': 'Oranda', '10.4': 'Black moor',
    '10.6': 'Ryukin', '10.7': 'Oranda',
    '17.1': 'Halfmoon', '17.2': 'Halfmoon plakat', '17.3': 'Veiltail',
    '17.4': 'Delta', '17.5': 'Plakat', '17.6': 'Halfmoon', '17.7': 'Super delta',
    **{f'18.{n}': 'Angelfish' for n in range(1, 5)},
    **{f'24.{n}': 'Discus' for n in range(1, 5)},
}


def median(body, start, end, dorsal=True):
    def hinge(s):
        x = start + s*(end-start)
        edge = body.section(x)[0 if dorsal else 1]
        return x, edge + (-1.1 if dorsal else 1.1), 0
    return hinge


def paddles(m, low, body, x, y, size):
    # Opposing pectorals taper away from the breast in yaw and pitch.
    for d in (-1, 1):
        def hinge(s):
            a, b = x-1.6*s, y-3.6*s
            return a, b, d*(body.side(a, b)-.48)

        def edge(s):
            r = size*(1+.08*d)
            return (x+r*(.84+.17*sin(pi*s)-.36*s),
                    y+r*(-.13-.53*s+.06*sin(pi*s)),
                    d*(body.side(x,y)+r*(.36+.26*sin(pi*s))))

        fan(m, low, 'Pectoral', hinge, edge, segments=(10, 4), bow=d*1.8, flex=1.9*d)


def carp(m, low, koi):
    shoulder = 14.3 if koi else 17.5
    width = 9.6 if koi else 11.5
    body = Body(m, low, (
        (0,-3.4,-3.4,0), (1.1,-1.6,-5.4,2.5), (3,-1.1,-6.3,4),
        (7.4,4.9,-7.8,6.7), (13,8.8,-9.8,8.5), (22,shoulder*.84,-12.4,width),
        (31,shoulder,-13,width*.99), (45,shoulder*.86,-11.8,8.7),
        (58,8.1,-7.9,5.9), (68,5.2,-4.6,3.3), (74,5.2,-4,2), (79,6,-4.4,.8),
    ), scales=0 if koi else 17)
    body.face((10.8,1.5,2.57), 21, (0,-3.55), iris='#e4ae53', rim='#bbaa89')
    # Two pairs of barbels, the posterior pair reaching almost to the eye.
    for d in (-1, 1):
        for i in range(1 if low else 2):
            x = 3.7 - 1.5*i
            start = (x,-5,d*body.side(x,-5))
            filament(m, 'Maxillary barbels', [
                start, (x+.63,-7.9,d*5.7), (x+2,-9.9+i,d*6.6),
                (x+4.8-2*i,-11.8+2*i,d*6.2)],
                [.44,.36,.23,.025], '#dfb884' if not koi else '#daba97', .6*d)
    fan(m, low, 'Forked tail', [(75,4.8,0),(75,-3.6,0)],
        [(99,15,1),(97,10,1),(92,5,2),(87,.6,.3),
         (92,-4,-1),(97,-9,-2),(100,-13,-.3)],
        (22,10), (6,2), bow=.88, flex=.84)
    fan(m, low, 'Dorsal rays', median(body,26,63),
        [(34,23.8,0),(37,20,1),(46,16.7,1.4),(56,12.8,.3),(65,9.2,0)],
        segments=19, bow=.68, flex=.62)
    fan(m, low, 'Anal', median(body,55,64,False),
        [(66,-13.7,0),(69,-12.7,.8),(71,-9.1,.5)], segments=9, flex=.63)
    paddles(m,low,body,22,-4.3,17)
    for d in (-1, 1):
        fan(m, low, 'Pelvic', [(37,-10,d*2),(43,-10,d*3)],
            [(47,-17,d*6),(52,-16,d*5.8),(52,-13,d*4)],
            segments=9, flex=d*1.23, bow=d*1.5)


def hood(m, low, body):
    # Three-dimensional lobes in the fleshy head growth. Sample the crown of
    # the body tile so one Oranda sculpt serves both red cap and chocolate.
    m.part('Wen')
    slices, spans = (4, 6) if low else (10, 18)
    def cap(t, s):
        x = 2.3 + 21*t
        a = (s-.5)*1.88
        top, belly, width = body.section(x)
        radius = (top-belly)*.5
        ripple = 1 if low else .90+.23*cos(19*t)*cos(a*9)+.17*sin(15*t+1.1)*cos(12*a)
        lift = -1.44+7.5*max(0, sin(pi*t))**.48*max(0,sin(pi*s))**.48*ripple
        y = top-radius+(radius+lift)*cos(a)
        z = (width+lift*.88)*sin(a)
        return m.vertex(x-1.6*sin(pi*t), y, z, .04+.21*t, .05+.18*abs(2*s-1),
                        relief=-.53)
    m.grid(slices, spans, cap)


def telescopes(m, low, body):
    for d in (-1, 1):
        x, y = 10.5, 2.8
        z = body.side(x,y)
        oval(m, low, 'Telescope socket', (x,y,d*(z-.3)), (6.1,5.94,5.34), '#28263a')
        m.part('Protruding eye')
        ring = (1,.77,0) if low else (1,.93,.85,.67,.57,0)
        def eye(t,s):
            r=ring[round(t*(len(ring)-1))]
            a = 2*pi*s
            color = '#141323' if r>.925 else '#bb7745' if r>.65 else '#030615'
            return m.vertex(x-.54+4.05*r*cos(a), y+3.94*r*sin(a),
                            d*(z+6.06-2.75*r*r+.28*r*cos(a)), color=color)
        m.grid(len(ring)-1,6 if low else 13,eye,closed=True)
        m.part('Glint')
        def glint(t,s):
            a=2*pi*s
            return m.vertex(x-1.44+.81*t*cos(a),y+1.12+.71*t*sin(a),
                            d*(z+6.14-.19*t),color='#e4fbff')
        m.grid(1,4 if low else 7,glint,closed=True)


def fancy(m, low, kind):
    ranchu, ryukin, moor = kind=='Ranchu', kind=='Ryukin', kind=='Black moor'
    wen = ranchu or kind=='Oranda'
    # In Ranchu the spine curves down into a short, strongly angled
    # peduncle. Ryukin instead has a high nuchal hump.
    rise = -6.7 if ranchu else .68
    length = 71 if ranchu else 64
    body = Body(m,low,(
        (0,0,0,0), (1.12,2.8,-2.85,3), (5.8,7.6,-8.3,7.8),
        (12,11.6,-13.2,10.8), (18,14.1,-17.7,13),
        (27,25.6 if ryukin else 19.7,-21,14.2),
        (34,26.5 if ryukin else 20.6,-21.1,14.8),
        (42,20.6 if ryukin else 18.1,-18.9,12.6),
        (50,13.3,-13.5,8.8), (length-6,rise+6,rise-5,4.9),
        (length,rise+5,rise-5,2.1),
    ),scales=15,steps=8 if low else 19)
    rim='#352c39' if moor else '#d1a47e'
    body.face(None if moor else (10.9,2.18,3.54), 22, (0,-.31), iris='#eba358', rim=rim)
    if moor:
        telescopes(m,low,body)
    if wen:
        hood(m,low,body)
    if not ranchu:
        fan(m,low,'Dorsal crest',median(body,20,55),
            [(32,35,1),(36,34,1.5),(39,27,.3),(48,22,.17),(61,14,-1.2)],
            (17,5),bow=1.25,flex=.81)
    paddles(m,low,body,21,-5.9,20)
    # Paired caudal veils curve outward in opposite directions, each with
    # a longer ventral lobe and a soft notch in the trailing edge.
    for d in (-1,1):
        def root(s):
            return length-3.4, rise+4.2-8.5*s, d*(1.4+s)
        def veil(s):
            f=1-2*s
            fork=abs(f)**1.67
            # Drooping, unequal lobes; the second veil shows through the fork.
            x=length+(100-length)*(.45+.48*fork+.07*d+.057*sin(3*pi*s))
            y=rise+f*(18+7*fork)*(.65 if ranchu else 1)-4.5*d-.8*s
            return x, y, d*(6+8*sin(pi*s)+3.6*s)+1.94*sin(5*pi*s)
        fan(m,low,'Twin caudal',root,veil,(18,7),(5,1 if wen or moor else 2),
            bow=d*2.5,flex=1.33*d,scallop=.044)
        fan(m, low, 'Pelvic', [(31,-17,3*d),(39,-18,4*d)],
            [(40,-26,6*d),(46,-26.5,8*d),(48,-22.3,6*d)],segments=(8,3),flex=1.2*d)
    fan(m, low, 'Anal', median(body,48,length-7,False),
        [(58,-23,.25),(64,-22,.15),(66,-17,-.8)],segments=(8,3),flex=.93)


def betta(m,low,kind):
    short = kind in ('Plakat', 'Halfmoon plakat')
    veil = kind == 'Veiltail'
    n = 76 if short else 56 if veil else 61
    body = Body(m,low,(
        (0,3.58,3.58,0), (1.7,4.72,.4,2.35),(5.4,7.2,-3.8,4.65),
        (10.4,9.8,-7.6,5.71),(18,11.6,-9.96,6.4),
        (.42*n,12 if short else 10.7,-10.2,6),(.59*n,10,-8.8,5.1),
        (.82*n,6.73,-5.73,3.1),(.94*n,5.38,-4.64,2.2),(n,5.61,-4.75,1.2),
    ),scales=18)
    body.face((9.36,3.7,3.1),18,(0,3.62),iris='#e5bb68',rim='#a8ada5')
    # Halfmoon approaches 180 degrees from edge to edge. Plakat pairs its
    # short caudal with pointed ventrals and a shorter anal fin.
    angle,length = {
        'Halfmoon': (1.56,35.6), 'Halfmoon plakat': (1.53,23.4),
        'Veiltail': (1.04,27.1), 'Delta': (.92,32.1),
        'Plakat': (1.16,19.6), 'Super delta': (1.34,35.3),
    }[kind]
    def caudal(s):
        a=angle*(1-2*s)
        r=1+.027*sin(7*pi*s)+.017*sin(15*pi*s)
        x=n-3+(103-n)*r*cos(a)
        y=length*r*sin(a)+.4
        if veil:
            x-=5.5*cos(a)*(.5-s)
            y-=14*sin(pi*s)**.91
        return x,y,2.57*sin(7*pi*s)+1.73*sin(3*pi*s)
    fan(m,low,'Caudal fan',[(n-6,4.34,0),(n-3,0,0),(n-6,-4.42,0)],caudal,
        (32,12),(7,2),bow=2.36,flex=1.72,scallop=.039)
    h = 17.4 if short else 24 if veil else 30
    fan(m,low,'Swept dorsal',median(body,.48*n,.86*n),
        [(.58*n,h*.83,.7),(.76*n,h,1.7),(n+.3,h*.88,-.3),
         (n+6,h*.72,-1.8),(n+9,h*.41,.77)],
        (18,6),bow=1.47,flex=1.18,scallop=.049)
    fan(m,low,'Anal train',median(body,.36*n,.92*n,False),
        [(.44*n,-15,.82),(.67*n,-h*.77,.1),(.89*n,-h*.97,-2),
         (n+6,-h*.94,-1),(n+12,-h*.61,.31)],
        (21,7),bow=-1.9,flex=1.5,scallop=.04)
    paddles(m,low,body,18,-2,14.2)
    for d in (-1,1):
        fan(m,low,'Pointed ventral',[(16,-7,d*2.5),(21,-8,d*3)],
            [(26,-22,d*6),(31+2*d,-28+d*3,d*8),(27,-16,d*7)],
            (7,3),steps=(4,2),bow=d*1.65,flex=1.8*d)


def angel(m,low):
    # Pterophyllum. The forehead indents before the tall nape and the
    # lower rays of the anal sail echo the dorsal tip.
    body = Body(m,low,(
        (0,.24,.24,0),(2.4,3,-2.3,2.2),(8.1,8.5,-7.6,4.5),
        (15,12.3,-12.4,6.1),(21,18.2,-18,6.7),
        (32,27.1,-26,7.4),(40,29.6,-28.7,7.3),(49,25.8,-23.8,6.2),
        (58,14.3,-13.6,4.21),(64,8.4,-7.9,3),(71,6.4,-5.7,1.3),
    ),scales=80)
    body.face((13.7,3.8,4.22),23.5,(0,.39),iris='#de691f',rim='#c7ccbd')
    fan(m,low,'Caudal',[(68,5.55,0),(68,-5.25,0)],
        [(100,21,0),(97.2,9,1.5),(96,0,.37),(97.4,-9,-1.1),(100,-20.7,-1.4)],
        segments=(17,6),steps=(5,2),flex=1.17)
    fan(m,low,'Dorsal pennant',median(body,27,64),
        [(33,35,1.1),(42,47,1.6),(56,60,.6),(72,68,-1.5),(69,53,-2),
         (73,39,-1.2),(76,31,.18),(65,31,.9),(65,18,1.7),(71,10,1.8)],
        segments=(28,11),steps=(6,1),bow=1.9,flex=1.15,scallop=.008)
    fan(m,low,'Anal pennant',median(body,34,65,False),
        [(40,-35,-.3),(51,-49,-.6),(62,-56,-.5),(73,-61,1.5),(71,-48,1.2),
         (77,-29,1),(66,-27,.4),(63,-18,.48),(69,-11,-.35)],
        segments=(25,10),steps=(6,1),bow=-1.6,flex=-1.12,scallop=.009)
    paddles(m,low,body,24,-3,19)
    for d in (-1,1):
        filament(m,'Pelvic streamers',[
            (23+2*d,-15,3*d),(25+3*d,-27,4.8*d),(27+4*d,-39,7.2*d),
            (32+5*d,-51,8.1*d),(40+6*d,-61,8*d),(46+6*d,-66,7*d)],
            [1.28,.99,.72,.55,.37,.09],'#ffe8b2' if d<0 else '#fff4d6',d*1.14,smooth=1 if low else 3)


def discus(m,low):
    body = Body(m,low,(
        (0,.66,.66,0),(2.4,5.3,-4.1,2.6),(6.3,13,-11.8,4.4),
        (14.6,24,-23.9,6.1),(23,29,-29.7,7.2),
        (37,34,-34.6,8.2),(44,34.5,-34.7,8.5),(55,32.2,-31.9,7.4),
        (66,25.4,-24.1,5.2),(73,16,-15.5,3.6),(78,8.9,-8.6,1.5),
    ),scales=86)
    body.face((15.25,5.66,5.08),26,(0,.6),iris='#ff4624',rim='#a4dfd6')
    fan(m,low,'Caudal',[(75,8,0),(75,-7,0)],
        [(97,16,0),(99,10,.6),(100,0,.18),(99,-9,-.6),(97,-15,-.9)],
        segments=(17,6),steps=(5,2),flex=.84)
    # Rounded opposing fins wrap around the dorsal and ventral margins.
    for d in (-1,1):
        fan(m,low,'Dorsal' if d>0 else 'Anal',median(body,15 if d>0 else 26,76,d>0),
            [(18 if d>0 else 27,28*d,.14),(32,38*d,.93),(48,41*d,1.43),
             (65,38.3*d,1.6),(78,32*d,1.28),(85,23*d,.9),(82,14*d,-.13),(78,9*d,-.63)],
            segments=(26,10),steps=(6,1),bow=d*1.06,flex=d*.96,scallop=.016)
        filament(m,'Pelvic tendrils',[
            (23,-26,3*d),(26,-33,5*d),(32,-38,6*d),(40,-41,7*d),(52+3*d,-42+d,7*d)],
            [1.39,1.17,.89,.64,.04],'#e8e3bd',d*1.06)
    paddles(m,low,body,28,-4.33,18.9)


def build(m, low, form):
    name = SHAPES[form]
    if form.startswith('09.'):
        carp(m,low,name=='Koi')
    elif form.startswith('10.'):
        fancy(m,low,name)
    elif form.startswith('17.'):
        betta(m,low,name)
    elif form.startswith('18.'):
        angel(m,low)
    else:
        discus(m,low)
