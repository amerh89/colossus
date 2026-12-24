"""Pieces for level 4 (The King's Forge).  python3 blender/forge.py out.glb   Same tools and baking as city.py."""
import sys
SRC=open(__file__.rsplit('/',1)[0]+'/city.py').read(); HEAD,REST=SRC.split('# ---------- road, 10 m long',1); BAKE='# ---------- soft shade baked'+REST.split('# ---------- soft shade baked',1)[1]
exec(compile(HEAD,'city-head','exec')); from math import pi,sin,cos
SCALE.update({'forge':8.0,'iron':2.0,'bronze':3.0,'rock':9.0,'gem':1.0,'hot':3.0,'lamp':1.0})
xr=eul(pi/2,0,0); zr=eul(0,0,pi/2)
def wheel(p,c,r,w,n,m='iron',ax='x',teeth=0,tm='iron',th=.5):
    p.cyl(c,r,r,w,n,m=m,rot=zr if ax=='x' else xr)
    for i in range(teeth):
        a=2*pi*i/teeth
        if ax=='x': p.box((c[0],c[1]+(r+th*.4)*cos(a),c[2]+(r+th*.4)*sin(a)),(w*1.02,th,r*2*pi/teeth*.52),m=tm,bev=.05,rot=eul(a,0,0))
        else: p.box((c[0]+(r+th*.4)*sin(a),c[1]+(r+th*.4)*cos(a),c[2]),(r*2*pi/teeth*.52,th,w*1.02),m=tm,bev=.05,rot=eul(0,0,-a))
def spike(p,c,d,l,r,m='gem',seed=0):
    b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,segments=5,radius1=r,radius2=.02,depth=l); q=Vector((0,0,1)).rotation_difference(Vector(d).normalized()).to_matrix(); p.add(b,tuple(Vector(c)+Vector(d).normalized()*l*.42),q,m)
# ---------- rails: one lane, 10 m ----------
p=P('track'); random.seed(201)
for i in range(13): p.box((random.uniform(-.04,.04),-.16,-.38-i*.77),(1.95+random.uniform(-.12,.12),.16,.30),m='wood',bev=.02,rot=eul(0,random.uniform(-.04,.04),0))
for x in(-.62,.62):
    for i in range(5): p.box((x,-.03,-1-2*i),(.12,.14,2.0),m='iron',bev=.02); p.box((x,-.40,-1-2*i),(.20,.34,2.0),m='wood',bev=0)
fin(p)
p=P('trestle'); random.seed(202)
p.box((0,-.75,0),(8.2,.4,.45),m='wood',bev=.03)
for sd in(-1,1):
    p.box((sd*4.3,-17,0),(.5,33,.5),m='wood',bev=.03,rot=eul(0,0,sd*.05)); p.box((sd*1.6,-17,0),(.42,33,.42),m='wood',bev=.03,rot=eul(0,0,sd*.02))
for k in range(4): y=-4.5-k*8; p.box((0,y,0),(9.0+k*.5,.32,.3),m='wood',bev=.02); p.box((0,y-4,.12),(11.4,.28,.2),m='wood',bev=.02,rot=eul(0,0,.62*(1 if k%2 else -1)))
fin(p)
p=P('cart'); random.seed(203)
for x in(-.78,.78): p.box((x,.74,0),(.12,.82,2.1),m='wood',bev=.03,rot=eul(0,0,-x*.16)); p.box((x*1.05,1.13,0),(.17,.13,2.25),m='iron',bev=.03)
for z in(-1.05,1.05): p.box((0,.72,z),(1.55,.80,.12),m='wood',bev=.03); p.box((0,1.13,z*1.03),(1.75,.13,.17),m='iron',bev=.03); p.box((0,.72,z*1.07),(.34,.36,.08),m='gold',bev=.03)
p.box((0,.36,0),(1.5,.12,2.1),m='wood',bev=.02)
for z in(-.62,.62):
    p.cyl((0,.2,z),.07,.07,1.5,8,m='iron',rot=zr)
    for x in(-.66,.66): p.cyl((x,.2,z),.27,.27,.12,14,m='iron',rot=zr); p.box((x*1.03,.72,z),(.2,.9,.12),m='iron',bev=.02)
p.box((0,1.36,-1.12),(.1,.5,.1),m='iron',bev=.01); p.cyl((0,1.62,-1.16),.13,.17,.24,8,m='lamp'); p.cyl((0,1.78,-1.16),.2,.08,.09,8,m='iron'); fin(p)
# ---------- obstacles ----------
p=P('ore'); random.seed(210)
for i in range(11): k=random.uniform(.8,1.5); y=random.uniform(.3,2.2); s=1-y/4; p.rock((random.uniform(-.6,.6)*s,y,random.uniform(-.6,.6)*s),(k,k*.85,k),m='rock',sub=1,rough=.4,seed=i)
for i in range(8): a=i*.8; spike(p,(.55*cos(a),1.9+.25*(i%3),.5*sin(a)),(cos(a)*.7,1,sin(a)*.7),1.2+.3*(i%3),.2)
fin(p)
p=P('crate'); random.seed(211); p.box((0,.46,0),(1.7,.86,1.05),m='wood',bev=.03)
for x in(-.8,.8): p.box((x,.46,0),(.16,.94,1.13),m='iron',bev=.02)
p.box((0,.46,.55),(1.5,.14,.05),m='wood',bev=.01,rot=eul(0,0,.45)); 
for i in range(5): spike(p,(-.55+i*.28,.75,0),(random.uniform(-.5,.5),1,random.uniform(-.4,.4)),.42,.1)
fin(p)
p=P('timber'); random.seed(212)   # mine frame with a low beam
for sd in(-1,1): p.box((sd*4.1,2.4,0),(.62,4.9,.62),m='wood',bev=.06); p.box((sd*3.4,3.9,0),(.36,2.1,.36),m='wood',bev=.03,rot=eul(0,0,sd*.75)); p.box((sd*4.1,.3,0),(.95,.6,.95),bev=.06)
p.box((0,4.75,0),(9.4,.6,.66),m='wood',bev=.06); p.box((0,1.72,0),(7.7,.62,.52),m='wood',bev=.05)
for x in(-2.4,0,2.4): p.box((x,1.72,0),(.24,.72,.62),m='iron',bev=.02); p.box((x,3.2,0),(.09,2.4,.09),m='iron',bev=0)
for x in(-1.2,1.2): p.cyl((x,2.36,.1),.17,.22,.3,8,m='lamp'); p.cyl((x,2.58,.1),.25,.1,.12,8,m='iron')
fin(p)
p=P('buffer'); random.seed(213); 
for x in(-.62,.62): p.box((x,.95,0),(.26,1.9,.3),m='wood',bev=.03,rot=eul(.15,0,0)); p.box((x,.85,-.6),(.22,2.0,.24),m='wood',bev=.03,rot=eul(-.65,0,0))
p.box((0,1.45,.12),(1.95,.6,.34),m='iron',bev=.05); p.cyl((0,1.45,.38),.3,.3,.2,12,m='gold',rot=xr)
for i in range(7): k=random.uniform(.6,1.1); p.rock((random.uniform(-.6,.6),2.0+random.uniform(0,.9),-.4+random.uniform(-.4,.3)),(k,k*.8,k),m='rock',sub=1,rough=.4,seed=i+20)
fin(p)
p=P('pipe'); 
for i in range(5): p.cyl((-3.2+i*1.6,.55,0),.46,.46,1.58,14,m='iron',rot=zr); p.cyl((-2.4+i*1.6,.55,0),.56,.56,.2,14,m='bronze',rot=zr)
for sd in(-1,1): p.box((sd*4.2,.6,0),(.6,1.3,1.3),bev=.06)
fin(p)
p=P('pipegate'); random.seed(215)
for sd in(-1,1): p.cyl((sd*4.3,3,0),.5,.5,6,12,m='iron'); p.cyl((sd*4.3,.4,0),.72,.72,.5,12,m='bronze'); p.cyl((sd*4.3,4.6,0),.66,.66,.3,12,m='bronze')
p.cyl((0,1.86,0),.52,.52,8.2,14,m='bronze',rot=zr); p.cyl((0,2.9,-.2),.36,.36,8.4,12,m='iron',rot=zr); p.cyl((0,3.75,.1),.44,.44,8.4,12,m='iron',rot=zr)
for x in(-2.4,0,2.4): p.cyl((x,1.86,0),.64,.64,.24,14,m='iron',rot=zr); p.box((x+.9,2.7,0),(.14,1.7,.14),m='iron',bev=0)
fin(p)
# ---------- hammers ----------
p=P('hammer'); random.seed(220); p.box((0,1.3,0),(2.12,2.5,2.35),m='iron',bev=.16); p.box((0,.55,0),(2.24,.3,2.46),m='gold',bev=.04); p.box((0,2.1,0),(2.24,.3,2.46),m='gold',bev=.04); p.box((0,.07,0),(1.9,.16,2.1),m='hot',bev=.03); p.box((0,2.85,0),(1.3,.7,1.3),m='bronze',bev=.08); p.box((0,9.5,0),(.62,13,.62),m='iron',bev=.04)
p.rock((0,1.32,1.22),(.95,.95,.22),m='gold',sub=2,rough=0); 
for i in range(6): p.box((0,4.2+i*1.7,0),(.78,.16,.78),m='bronze',bev=.02)
fin(p)
p=P('gantry'); random.seed(221)
for sd in(-1,1): p.box((sd*4.9,6.2,0),(1.2,13,1.9),m='forge',bev=.06); p.box((sd*4.9,.5,0),(1.7,1.0,2.5),m='iron',bev=.08); wheel(p,(sd*4.9,10.4,1.25),1.25,.35,16,m='bronze',ax='z',teeth=12,tm='bronze',th=.3)
p.box((0,12.9,0),(12.5,1.5,2.3),m='iron',bev=.1); p.box((0,13.85,0),(13.2,.4,2.8),m='bronze',bev=.05); p.box((0,8.1,0),(9,.5,1.7),m='iron',bev=.05); fin(p)
# ---------- floor stones over the lava ----------
def slab(nm,w,seed):
    random.seed(seed); p=P(nm); b=bmesh.new(); L=10; pts=[]
    for i in range(18):
        a=2*pi*i/18; x=w/2*math.copysign(abs(cos(a))**.35,cos(a)); z=L/2*math.copysign(abs(sin(a))**.35,sin(a)); pts.append((x*random.uniform(.95,1.02),z*random.uniform(.985,1.0)))
    top=[b.verts.new((x,0,z)) for x,z in pts]; mid=[b.verts.new((x*1.03,-.45,z*1.005)) for x,z in pts]; bot=[b.verts.new((x*.72,-1.5,z*.93)) for x,z in pts]
    b.faces.new(list(reversed(top)))
    for A,B in((top,mid),(mid,bot)):
        for i in range(18): j=(i+1)%18; b.faces.new((A[i],A[j],B[j],B[i]))
    p.add(b,(0,0,0),None,'paving',axis=lambda c:Vector((0,-1.4,c.z*.9))); return fin(p)
slab('slab',2.35,230); slab('slab_w',7.7,231)
# ---------- walls ----------
for k,nm in enumerate(('forge_a','forge_b')):   # 10 m of forge wall on the +x side, looks to -x
    random.seed(240+k); p=P(nm); p.box((1.0,5.5,-5),(2.0,13,10),m='forge',bev=0); p.box((-.1,.35,-5),(.5,.9,10),m='iron',bev=.05); p.box((-.12,10.6,-5),(.7,.7,10),m='iron',bev=.05); p.cyl((-.35,8.7,-5),.34,.34,10,10,m='bronze',rot=xr); p.cyl((-.3,9.5,-5),.2,.2,10,8,m='iron',rot=xr)
    for z in(0,-10): p.box((-.3,5.6,z),(1.1,12.4,1.0),m='iron',bev=.08); p.box((-.35,.5,z),(1.5,1.1,1.5),m='forge',bev=.06)
    if k==0: # furnace mouth
        p.box((-.15,2.6,-5),(.5,4.4,4.2),m='iron',bev=.1); p.box((-.34,2.4,-5),(.2,3.3,3.0),m='hot',bev=.05)
        for z in(-6.1,-5.37,-4.63,-3.9): p.box((-.48,2.4,z),(.14,3.4,.14),m='iron',bev=.02)
    else:
        wheel(p,(-.45,4.6,-3.6),1.7,.35,20,m='bronze',ax='x',teeth=16,tm='bronze',th=.35); wheel(p,(-.5,2.6,-6.6),1.05,.35,16,m='iron',ax='x',teeth=11,tm='iron',th=.3); p.cyl((-.8,4.6,-3.6),.35,.35,.5,10,m='gold',rot=zr)
    fin(p)
p=P('forge_arch'); random.seed(245)    # roof rib over the road
for sd in(-1,1): p.box((sd*5.6,5.2,0),(1.0,10.8,1.3),m='iron',bev=.08)
for i in range(11): a=pi*(i+.5)/11; p.box((5.4*cos(a),10.4+2.6*sin(a),0),(1.0,1.75,1.2),m='forge' if i%2 else 'iron',rot=eul(0,0,a-pi/2),bev=.06)
for x in(-2.2,2.2): p.box((x,10.7,0),(.06,3.0,.06),m='iron',bev=0); p.cyl((x,8.9,0),.36,.5,.55,8,m='lamp'); p.cyl((x,9.25,0),.6,.2,.22,8,m='iron')
fin(p)
p=P('hall_arch'); random.seed(246)    # wide iron arch of the casting hall
for sd in(-1,1): p.box((sd*11.0,7,0),(1.3,15,1.7),m='iron',bev=.08); p.box((sd*11.0,14.2,0),(1.9,.8,2.3),m='bronze',bev=.06)
for i in range(15): a=pi*(i+.5)/15; p.box((10.8*cos(a),14.4+4.6*sin(a),0),(1.0,2.55 if 3<i<11 else 2.2,1.3),m='iron',rot=eul(0,0,math.atan2(4.6*cos(a),-10.8*sin(a))+pi/2),bev=.05)
p.box((0,14.9,0),(21,.5,.6),m='iron',bev=.04)
for x in(-5.2,5.2): p.box((x,12.7,0),(.07,4.4,.07),m='iron',bev=0); p.cyl((x,10.3,0),.5,.7,.75,8,m='lamp'); p.cyl((x,10.78,0),.85,.25,.3,8,m='iron')
fin(p)
def rocky(nm,seed,f,seg,n,m='rock',L=10.0,amp=1.0):
    random.seed(seed); p=P(nm); b=bmesh.new(); rows=[]
    for j in range(n+1):
        row=[]; z=-L*j/n
        for i in range(seg+1):
            x,y,nx,ny=f(i/seg); zz=z%10; q=Vector((x*.22,y*.22,sin(2*pi*zz/10)*1.1+seed)); q2=Vector((x*.6,y*.6,cos(2*pi*zz/10)*1.6+seed)); d=(noise.noise(q)*1.5+noise.noise(q2)*.6)*amp; row.append(b.verts.new((x+nx*d,y+ny*d,z)))
        rows.append(row)
    for j in range(n):
        for i in range(seg): b.faces.new((rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]))
    return p,b
for k in range(2):      # mine tunnel, 10 m
    f=lambda t:( -6.2*cos(pi*t)*(1 if .12<t<.88 else 1.05), -1.0+8.2*sin(pi*t)**.7, -cos(pi*t), sin(pi*t)); p,b=rocky('mine_%s'%'ab'[k],3.3+k*2,f,20,8); 
    for q in b.faces: q.normal_flip()
    p.add(b,(0,0,0),None,'rock',axis=lambda c:c*2-Vector((0,2.5,c.z))) if False else p.add(b,(0,0,0),None,'rock')
    for sd in(-1,1): p.box((sd*4.7,2.6,-1),(.45,5.4,.45),m='wood',bev=.04,rot=eul(0,0,sd*.05))
    p.box((0,5.35,-1),(10,.5,.5),m='wood',bev=.05); p.cyl((sd*3.0,4.75,-1),.2,.28,.36,8,m='lamp'); p.cyl((sd*3.0,5.0,-1),.32,.12,.14,8,m='iron')
    for i in range(5): a=random.uniform(.05,.3)*pi if i%2 else random.uniform(.7,.95)*pi; spike(p,(-6.7*cos(a),-1+8.3*sin(a)**.7,-random.uniform(2.5,9.5)),(cos(a),-sin(a)*.5,random.uniform(-.4,.4)),random.uniform(1.6,2.6),random.uniform(.14,.26))
    o=fin(p)
for k in range(2):      # big rock pillars and hanging teeth for the cavern
    random.seed(260+k); p=P('pillar_%s'%'ab'[k]); b=bmesh.new(); rows=[]; seg=14; n=16; H=74
    for j in range(n+1):
        t=j/n; y=-34+H*t; r=(3.6+5.5*abs(2*t-1)**2.4)*(1+.15*k); rows.append([b.verts.new((cos(2*pi*i/seg)*(r+noise.noise(Vector((cos(2*pi*i/seg)*1.3,y*.12,sin(2*pi*i/seg)*1.3+k*5)))*2.6),y,sin(2*pi*i/seg)*(r+noise.noise(Vector((cos(2*pi*i/seg)*1.3+9,y*.12,sin(2*pi*i/seg)*1.3)))*2.6))) for i in range(seg)])
    for j in range(n):
        for i in range(seg): b.faces.new((rows[j][i],rows[j+1][i],rows[j+1][(i+1)%seg],rows[j][(i+1)%seg]))
    p.add(b,(0,0,0),None,'rock',axis=lambda c:Vector((0,c.y,0)))
    for i in range(9): a=random.uniform(0,6.28); y=random.uniform(-14,26); spike(p,(2.9*cos(a),y,2.9*sin(a)),(cos(a),random.uniform(-.2,.8),sin(a)),random.uniform(4,7),random.uniform(.35,.8))
    fin(p)
p=P('mould'); random.seed(270)        # stone pot in which crystals grow
p.cyl((0,.7,0),1.5,2.1,1.4,14,m='rock'); p.cyl((0,1.45,0),2.3,2.3,.22,14,m='iron'); p.cyl((0,1.5,0),1.9,1.9,.2,14,m='hot'); p.box((0,.8,1.95),(.9,.7,.2),m='gold',bev=.04)
for i in range(11): a=i*2.4; d=.15*i; spike(p,(d*.55*cos(a),1.4,d*.55*sin(a)),(cos(a)*.12*i*.5,1,sin(a)*.12*i*.5),3.6-.22*i,.42-.018*i)
fin(p)
p=P('ladle'); random.seed(271)        # hanging pot that pours lava
p.cyl((0,0,0),1.2,1.8,2.4,14,m='iron'); p.cyl((0,1.1,0),1.95,1.95,.25,14,m='bronze'); p.cyl((0,1.16,0),1.6,1.6,.2,14,m='hot')
for sd in(-1,1): p.box((sd*1.95,1.6,0),(.2,1.4,.5),m='iron',bev=.03); p.box((sd*1.0,9,0),(.14,15,.14),m='iron',bev=0,rot=eul(0,0,sd*.07))
fin(p)
# ---------- the machine that hunts her ----------
p=P('grinder'); random.seed(280)      # body. Front looks to -z (towards her)
p.box((0,3.2,3.6),(8.6,6.2,5.4),m='iron',bev=.2); p.box((0,7.0,4.2),(6.4,2.6,4.0),m='forge',bev=.12); p.box((0,9.0,4.6),(4.2,2.0,3.0),m='iron',bev=.12); p.cyl((0,10.8,4.8),.9,1.3,2.4,12,m='bronze')
for sd in(-1,1): p.cyl((sd*2.4,9.6,5.4),.45,.6,3.2,10,m='iron'); p.cyl((sd*2.4,11.3,5.4),.62,.5,.4,10,m='bronze'); p.box((sd*4.5,4.6,3.2),(.7,4.4,4.2),m='bronze',bev=.1); p.box((sd*3.3,6.3,.7),(1.6,1.0,1.2),m='iron',bev=.1,rot=eul(0,0,-sd*.35))
p.cyl((0,4.3,.72),2.35,2.35,.7,24,m='bronze',rot=xr); p.cyl((0,4.3,.55),1.95,1.95,.75,24,m='hot',rot=xr)
for i in range(14): a=2*pi*i/14; p.box((2.35*cos(a),4.3+2.35*sin(a),.3),(.34,.7,.5),m='gold',bev=.05,rot=eul(0,0,a+pi/2))
for i in range(7): a=pi*(.12+.76*i/6); spike(p,(1.75*cos(a),4.3+1.75*sin(a),.1),(-cos(a),-sin(a),-.5),1.15,.24,m='iron')
for i in range(7): a=-pi*(.12+.76*i/6); spike(p,(1.75*cos(a),4.3+1.75*sin(a),.1),(-cos(a),-sin(a),-.5),.95,.24,m='iron')
for sd in(-1,1): p.box((sd*1.9,7.1,1.9),(1.5,.7,.9),m='iron',bev=.08,rot=eul(0,0,sd*.3)); p.box((sd*1.9,6.75,1.7),(1.1,.34,.6),m='hot',bev=.05,rot=eul(0,0,sd*.3))
for x in(-3.4,-1.1,1.1,3.4): p.box((x,1.0,.9),(.5,1.6,1.6),m='iron',bev=.08)
fin(p)
p=P('g_wheel'); random.seed(281); wheel(p,(0,0,0),2.55,1.9,22,m='iron',ax='x',teeth=0)
for k in range(3):
    for i in range(16): a=2*pi*(i+k*.33)/16; p.box(((k-1)*.62,2.72*cos(a),2.72*sin(a)),(.6,.75,.46),m='iron',bev=.09,rot=eul(a,0,(k-1)*-.35))
for sd in(-1,1): p.cyl((sd*1.0,0,0),1.3,1.3,.16,18,m='bronze',rot=zr); p.cyl((sd*1.1,0,0),.5,.5,.25,12,m='gold',rot=zr)
fin(p)
p=P('g_roll'); random.seed(282); p.cyl((0,0,0),.72,.72,8.4,16,m='iron',rot=zr)
for k in range(13):
    for i in range(6): a=2*pi*(i+k*.38)/6; spike(p,(-3.9+k*.65,.62*cos(a),.62*sin(a)),(0,cos(a),sin(a)),.78,.26,m='bronze' if k%3==0 else 'iron')
fin(p)
# ---------- the shaft she climbs: 10 m high, open towards the camera (+z) ----------
for k in range(2):
    random.seed(290+k); p=P('shaft_%s'%'ab'[k]); 
    for sd in(-1,1):
        p.box((sd*5.4,5,-.6),(3.6,10,7.4),m='forge',bev=0); p.box((sd*3.5,0.1,-.6),(.5,.5,7.2),m='iron',bev=.05); p.box((sd*3.52,5.1,2.6),(.5,10,.7),m='iron',bev=.06)
        for y in(2.6,5,7.6): p.box((sd*3.6,y+random.uniform(-.3,.3),random.uniform(-1.5,.5)),(.42,.4,random.uniform(1.2,2.2)),m='wall',bev=.05)
    p.box((0,5,-4.6),(8,10,1.4),m='rock' if k else 'forge',bev=0); p.box((0,.1,-3.8),(7.2,.6,.5),m='iron',bev=.05)
    if k==0: p.cyl((1.9,5,-3.6),.36,.36,10,10,m='bronze'); p.cyl((-2.1,5,-3.7),.22,.22,10,8,m='iron')
    else:
        for i in range(7): a=random.uniform(0,6.28); spike(p,(random.uniform(-2.6,2.6),random.uniform(1,9),-3.9),(random.uniform(-.5,.5),random.uniform(-.3,.8),1),random.uniform(.8,1.7),random.uniform(.16,.32))
    fin(p)
p=P('vent'); p.box((0,0,0),(.3,3.4,2.4),m='iron',bev=.06)
for i in range(5): p.box((-.12,-1.25+i*.62,0),(.2,.30,2.0),m='hot',bev=.03)
fin(p)
# ---------- the giant's open hand, palm up, wrist towards -z ----------
p=P('hand'); p.rock((0,-1.7,0),(9.2,3.6,8.4),m='lava',sub=3,rough=.16,seed=5); p.rock((-1.7,-1.0,1.0),(4.6,2.4,5.6),m='lava',sub=2,rough=.15,seed=6); p.rock((2.4,-1.1,-.6),(3.8,2.6,5.6),m='lava',sub=2,rough=.15,seed=7)
for i,(x,l) in enumerate(((-3.3,2.7),(-1.1,3.2),(1.2,3.1),(3.3,2.5))):
    z=4.0; y=-1.4
    for j in range(3): z+=l*(.62 if j<2 else .5); y+=(.25,.95,1.55)[j]; p.rock((x*(1+.05*j),y,z),(2.0-.2*j,2.0-.22*j,l*1.05-.35*j),m='lava',sub=2,rough=.16,seed=20+i*4+j)
for j in range(3): p.rock((5.2+1.2*j,-.9+1.0*j,-.4+1.5*j),(2.9-.4*j,2.3-.3*j,2.7-.3*j),m='lava',sub=2,rough=.16,seed=50+j)
for j in range(9): p.rock((-.3-.35*j,-2.2-1.15*j,-5.2-3.6*j),(6.6+.28*j,6.0+.25*j,6.2),m='lava',sub=2,rough=.22,seed=60+j)
fin(p)
BAKE=BAKE.replace("startswith(('ob_',","startswith(('ore','crate','timber','buffer','pipe','hammer','gantry','forge_','mould','grinder','ob_',").replace("('banner','far_block','chunk','flags')","('banner','far_block','chunk','flags','pillar_a','pillar_b')").replace("('arm','fistarm','house','tower')","('arm','forge','mine','shaft','gantry')")
exec(compile(BAKE,'city-bake','exec'))
