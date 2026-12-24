"""Pieces for level 2 (The Drowned Quarter), level 3 (Lantern Night) and the loot.  python3 blender/more.py out.glb
Uses the same tools and the same baking as city.py."""
import sys
SRC=open(__file__.rsplit('/',1)[0]+'/city.py').read(); HEAD,REST=SRC.split('# ---------- road, 10 m long',1); BAKE='# ---------- soft shade baked'+REST.split('# ---------- soft shade baked',1)[1]
exec(compile(HEAD,'city-head','exec')); from math import pi,sin,cos
SCALE.update({'lamp':1.0,'lily':1.0,'petal':1.0,'relief':6.0,'bronze':3.0,'moss':3.0,'iron':2.0})
SCALE['paving']=6.6
def sheet(p,m,W0,W1,z0,z1,nx,nz,yf):  # a flat grid that can bend with the road
    b=bmesh.new(); V=[[b.verts.new((W0+(W1-W0)*i/nx,yf(i,j),z0+(z1-z0)*j/nz)) for i in range(nx+1)] for j in range(nz+1)]
    for j in range(nz):
        for i in range(nx): b.faces.new((V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]))
    p.add(b,(0,0,0),None,m,axis=lambda c:Vector((c.x,c.y-5,c.z)))
# ---------- LEVEL 2 ----------
for k,nm in enumerate(('chute_a','chute_b')):   # 10 m of the water slide
    random.seed(100+k); p=P(nm); sheet(p,'paving',-3.9,3.9,0,-10,6,10,lambda i,j:0)
    for sd in(-1,1):
        z=0
        while z<9.9:
            l=min(random.uniform(1.6,2.4),10-z); h=1.55+random.uniform(-.12,.12)
            if k==1 and random.random()<.16: h=.7
            p.box((sd*4.4,h/2-.3,-(z+l/2)),(1.0,h+.6,l-.04),bev=.07,jit=.02); 
            if h>1: p.box((sd*4.4,h+.12,-(z+l/2)),(1.35,.28,l-.04),bev=.05,jit=.015)
            z+=l
        p.box((sd*5.05,-.5,-5),(.6,2.6,1.4),bev=.08)
    for z in range(5): p.box((0,-.75,-1-2*z),(8.6,1.3,2.02),bev=0)
    fin(p)
def hull(p,L,W,D,m='wood'):  # a boat body, deck at y=0
    b=bmesh.new(); n=12; rows=[]
    for j in range(n+1):
        t=j/n; z=L*(.5-t)*1.10; e=abs(2*t-1); w=W/2*(1-e**3.2)**.62+.02; up=.42*e**3; row=[]
        for a in range(9):
            q=pi*a/8; row.append(b.verts.new((-w*cos(q),up+.16-(D+up*.7)*sin(q)**.8,z)))
        rows.append(row)
    for j in range(n):
        for a in range(8): b.faces.new((rows[j][a],rows[j][a+1],rows[j+1][a+1],rows[j+1][a]))
    p.add(b,(0,0,0),None,m,axis=lambda c:Vector((0,c.y+.6,c.z)))
for k in range(2):   # boats 10 m long, one lane wide
    random.seed(110+k); p=P('boat_%s'%'ab'[k]); L=10; hull(p,L,2.25,.95)
    for i in range(14):
        z=L*(.5-(i+.5)/14)*.94; e=abs(z)/(L/2); w=2.12*(1-e**3.4)**.62; p.box((0,-.04+random.uniform(-.015,.015),z),(max(.3,w),.09,L/14*.94*.94),m='wood',bev=.015)
    for sd in(-1,1):
        for i in range(10):
            t=(i+.5)/10; z=L*(.5-t); e=abs(2*t-1); w=2.25/2*(1-e**3.2)**.62; p.box((sd*(w+.0),.17+.36*e**3,z),(.13,.12,L/10+.06),m='gold' if k==0 else 'tile',bev=.02,rot=eul(0,sd*(1 if z>0 else -1)*.62*e**5,0))
    for z in(-5.35,5.35): p.box((0,.55,z),(.16,.9,.16),m='wood',bev=.03,rot=eul(.35*(1 if z<0 else -1),0,0)); p.rock((0,1.0,z*1.02),(.3,.3,.3),m='gold',sub=1,rough=0)
    fin(p)
p=P('raft'); random.seed(113)  # floating bridge, whole road wide, 10 m
for i in range(19): p.box((random.uniform(-.06,.06),-.04+random.uniform(-.02,.02),-.26-i*.527),(7.5+random.uniform(-.25,.25),.13,.49),m='wood',bev=.02)
for x in(-3.1,-1,1,3.1): p.cyl((x,-.48,-5),.40,.40,9.8,10,m='pot' if abs(x)<2 else 'tile',rot=eul(pi/2,0,0))
for sd in(-1,1):
    for z in(-.4,-3.5,-6.5,-9.6): p.box((sd*3.75,.42,z),(.15,1.0,.15),m='wood',bev=.02); p.rock((sd*3.75,.98,z),(.22,)*3,m='gold',sub=1,rough=0)
fin(p)
p=P('crag'); random.seed(114); p.rock((0,1.3,0),(2.3,4.1,2.3),sub=2,rough=.34,seed=12); p.rock((.55,.5,.5),(1.5,1.7,1.5),sub=1,rough=.4,seed=15); p.rock((-.5,.4,.3),(1.4,1.3,1.4),sub=1,rough=.4,seed=17); p.rock((-.1,2.75,.05),(1.35,.75,1.4),m='moss',sub=2,rough=.3,seed=19); p.rock((.6,1.15,.5),(.95,.5,.95),m='moss',sub=1,rough=.3,seed=22); fin(p)
def lotus(p,x,z,h,r=.95):   # tall palace column with a lotus head
    p.box((x,.3,z),(r*2.9,.6,r*2.9),m='relief',bev=.08); p.cyl((x,.85,z),r*1.25,r*1.05,.5,16,m='tile'); n=int((h-3)/1.6)
    for i in range(n): p.cyl((x,1.1+1.6*i+.8,z),r*(1-.012*i),r*(1-.012*(i+1)),1.58,16,m='relief')
    y=1.1+1.6*n; p.cyl((x,y+.12,z),r*1.08,r*1.08,.24,16,m='gold'); p.cyl((x,y+.95,z),r*.95,r*1.75,1.4,16,m='relief'); p.cyl((x,y+1.72,z),r*1.8,r*1.6,.18,16,m='tile'); p.box((x,y+2.1,z),(r*3.1,.6,r*3.1),m='relief',bev=.07); return y+2.4
random.seed(120); p=P('lotus'); lotus(p,0,0,11); fin(p)
p=P('hall_rib'); random.seed(121)    # two big columns and a beam over the palace road
for sd in(-1,1): t=lotus(p,sd*6.3,0,11.5)
p.box((0,t+.75,0),(17.5,1.5,2.5),m='relief',bev=.1); p.box((0,t+1.7,0),(18.2,.45,3.1),m='wall',bev=.08); p.box((0,t+.75,1.3),(16.6,.5,.1),m='tile',bev=0); p.rock((0,t+.8,1.35),(1.7,1.7,.5),m='gold',sub=2,rough=0); 
for i in range(12): a=2*pi*i/12; p.box((1.25*cos(a),t+.8+1.25*sin(a),1.32),(.16,.6,.12),m='gold',bev=.02,rot=eul(0,0,a+pi/2))
fin(p)
p=P('hall_wall'); random.seed(122)   # 10 m of carved wall, stands on the +x side, looks to -x
p.box((.8,5,-5),(1.6,12,10),m='relief',bev=0); p.box((-.15,.5,-5),(.5,1.0,10),m='wall',bev=.05); p.box((-.2,9.4,-5),(.6,.5,10),m='wall',bev=.05); z=0
for q in(0,-10): p.box((-.25,5,q),(.7,11,1.3),m='relief',bev=.06)
p.box((.05,4.7,-5),(.3,5.2,3.6),m='tile',bev=.02); p.box((-.03,4.6,-5),(.3,4.6,3.0),m='relief',bev=.02); p.rock((-.3,4.9,-5),(.5,1.9,1.9),m='gold',sub=2,rough=0)
while z<9.6: l=random.uniform(1,1.9); a=random.uniform(.4,2.6); p.box((.8,11+a/2-.1,-(z+l/2)),(1.5,a,l),m='wall',jit=.06); z+=l
fin(p)
p=P('sluice'); random.seed(123)      # the great gate behind the crystal
p.box((-11,9,0),(12,26,4),m='relief',bev=.1); p.box((11,9,0),(12,26,4),m='relief',bev=.1); p.box((0,18.5,0),(10.4,7,4),m='relief',bev=.1); p.box((0,22.6,0),(36,1.2,5.4),bev=.12); p.box((0,14.8,2.1),(11.5,.7,.5),m='tile',bev=.02)
for sd in(-1,1): p.box((sd*5.3,6.5,2.2),(1.1,17,.9),m='gold',bev=.08); p.cyl((sd*8.4,14,2.9),1.5,1.5,.8,18,m='bronze',rot=eul(pi/2,0,0)); p.cyl((sd*8.4,14,3.3),.5,.5,.6,10,m='gold',rot=eul(pi/2,0,0))
fin(p)
p=P('sluice_door')
for i in range(5): p.box((-4+i*2,6,0),(1.96,13.5,.7),m='bronze',bev=.08)
for y in(1.2,5,8.8,12): p.box((0,y,.42),(10.2,.7,.25),m='gold',bev=.05)
p.rock((0,6.6,.6),(4.2,4.2,.9),m='gold',sub=2,rough=0); p.rock((0,6.6,.95),(1.6,1.6,.7),m='tile',sub=2,rough=0); fin(p)
for k in range(2):                   # lily pads with flowers
    random.seed(130+k); p=P('lily_%s'%'ab'[k])
    for i in range(9):
        x,z,r=random.uniform(-2.2,2.2),random.uniform(-2.6,2.6),random.uniform(.35,.85); b=bmesh.new(); a0=random.random()*6; c=b.verts.new((0,0,0)); R_=[b.verts.new((r*cos(a0+t*.60),.035+.05*(t%2),r*sin(a0+t*.60))) for t in range(10)]
        for t in range(9): b.faces.new((c,R_[t+1],R_[t]))
        p.add(b,(x,.02+i*.006,z),None,'lily',axis=lambda q:Vector((q.x,q.y-5,q.z)))
        if i%3==0:
            for t in range(7): a=t*.9; p.rock((x+.17*cos(a),.2,z+.17*sin(a)),(.16,.34,.16),m='petal',sub=1,rough=.1)
            p.rock((x,.22,z),(.14,.2,.14),m='gold',sub=1,rough=0)
    fin(p)
# ---------- LEVEL 3 ----------
p=P('roof_base'); random.seed(140)   # the house under a roof, 10 m long
p.box((0,-17,-5),(8.5,33.2,10),m='facade',bev=0); p.box((0,-.55,-5),(9.3,.5,10),bev=0); p.box((0,-1.25,-5),(8.9,.35,10),m='tile',bev=0)
for sd in(-1,1):
    for z in(-1.2,-3.7,-6.3,-8.8): p.box((sd*4.5,-.95,z),(.5,.45,.5),m='wood',bev=.03)
fin(p)
p=P('roof_end'); p.box((0,-.5,0),(9.7,.7,.7),bev=.06); p.box((0,-1.3,0),(9.2,.4,.5),m='tile',bev=.02); fin(p)
p=P('chimney'); random.seed(141)     # wind tower
p.box((0,.95,0),(1.8,1.9,1.8),bev=.08,jit=.02); p.box((0,2.0,0),(2.05,.3,2.05),m='tile',bev=.04); p.box((0,2.75,0),(1.3,1.3,1.3),m='dark',bev=0)
for x in(-1,1):
    for z in(-1,1): p.box((x*.72,2.75,z*.72),(.3,1.3,.3),bev=.03)
    p.box((x*.72,2.75,0),(.2,1.3,.2),bev=.02); p.box((0,2.75,x*.72),(.2,1.3,.2),bev=.02)
p.box((0,3.5,0),(2.0,.28,2.0),bev=.05); p.rock((0,3.75,0),(1.35,.9,1.35),m='tile',sub=2,rough=0); fin(p)
def flowers(p,x0,x1,seed):
    r=random.Random(seed); x=x0
    while x<x1: 
        p.rock((x,.80+r.uniform(-.05,.08),r.uniform(-.18,.18)),(.55,.42,.62),m='lily',sub=1,rough=.4,seed=r.random()*9)
        for q in range(3): p.rock((x+r.uniform(-.2,.2),.98+r.uniform(-.04,.08),r.uniform(-.3,.3)),(.17,.15,.17),m='petal',sub=1,rough=.1)
        x+=.36
p=P('planter'); p.box((0,.36,0),(1.95,.72,.95),m='pot',bev=.06); p.box((0,.7,0),(2.05,.12,1.05),m='tile',bev=.02); flowers(p,-.75,.9,1); fin(p)
p=P('planter_row'); p.box((0,.36,0),(7.5,.72,.95),m='pot',bev=.06); p.box((0,.7,0),(7.6,.12,1.05),m='tile',bev=.02); flowers(p,-3.5,3.6,2); fin(p)
def wash(p,x0,x1,seed):
    r=random.Random(seed); x=x0; c=0
    while x<x1-.5:
        w=min(r.uniform(.8,1.35),x1-x); h=r.uniform(1.15,1.45); u=(c%4)*.25+.02; c+=1; p.card([[(x+w*b/4,2.72-h*a/4-.02*b*(4-b),.10*sin(b*1.6+a*.9+x)*(a/4)) for b in range(5)] for a in range(5)],'canopy',u,u+.2,.55 if c%3==0 else .02,.72 if c%3==0 else .4); x+=w+.08
p=P('laundry'); 
for sd in(-1,1): p.box((sd*3.95,1.6,0),(.2,3.2,.2),m='wood',bev=.03); p.box((sd*3.95,2.95,0),(.14,.14,1.2),m='wood',bev=.02)
p.box((0,2.74,0),(7.9,.05,.05),m='wood',bev=0); wash(p,-3.75,3.8,5); fin(p)
p=P('laundry_1')
for x in(-1.1,1.1): p.box((x,1.6,0),(.16,3.2,.16),m='wood',bev=.03)
p.box((0,2.74,0),(2.2,.05,.05),m='wood',bev=0); wash(p,-1.0,1.05,6); fin(p)
p=P('bounce'); random.seed(143)      # stretched cloth, from z=+2 to z=-5.5
Z=[2.0-7.5*j/10 for j in range(11)]; p.card([[(-3.75+7.5*i/12,.62-.30*sin(pi*i/12)**.6*sin(pi*min(1,max(0,j/10)))**.6,Z[j]) for i in range(13)] for j in range(11)],'canopy',.27,.98,.0,.5)
for z in(2.0,-1.7,-5.5):
    for sd in(-1,1): p.box((sd*3.85,.25,z),(.22,.95,.22),m='wood',bev=.03); p.rock((sd*3.85,.8,z),(.32,)*3,m='gold',sub=1,rough=0)
for sd in(-1,1): p.box((sd*3.82,.63,-1.75),(.12,.12,7.6),m='wood',bev=.02)
for z in(2.02,-5.52): p.box((0,.63,z),(7.6,.12,.12),m='wood',bev=.02)
fin(p)
p=P('zip_post')                      # stands at both ends of the lantern lines. cables at 3.47 m
for x in(-3.6,3.6): p.box((x,2.0,0),(.34,4.6,.34),m='wood',bev=.04); p.box((x*1.02,.2,0),(.9,.6,.9),bev=.06); p.rock((x,4.5,0),(.5,)*3,m='gold',sub=1,rough=0)
p.box((0,3.75,0),(7.8,.34,.34),m='wood',bev=.04)
for x in(-2.3,0,2.3): p.cyl((x,3.47,0),.2,.2,.34,10,m='iron',rot=eul(pi/2,0,0))
fin(p)
def lantern(p,x,y,z,s,seed=0):
    p.cyl((x,y,z),.30*s,.42*s,.34*s,8,m='lamp'); p.cyl((x,y+.36*s,z),.42*s,.34*s,.40*s,8,m='lamp'); p.cyl((x,y+.60*s,z),.36*s,.2*s,.12*s,8,m='wood'); p.cyl((x,y-.2*s,z),.32*s,.32*s,.06*s,8,m='wood'); p.box((x,y+.9*s,z),(.03,.6*s,.03),m='wood',bev=0)
p=P('lamps'); random.seed(144)       # a bunch of big lanterns hanging on a line: do not hit
p.box((0,3.4,0),(1.7,.16,.9),m='wood',bev=.03); 
for x,y,z,s in((-.5,2.4,.1,1.15),(.5,2.2,-.1,1.25),(0,1.25,.05,1.5),(-.55,.75,-.15,1.0),(.6,.95,.1,1.0),(.05,.05,0,1.1)): lantern(p,x,y,z,s)
fin(p)
p=P('lantern'); lantern(p,0,0,0,1); fin(p)
p=P('belltower'); random.seed(145)
for x in(-6.4,6.4):
    for z in(-5.2,5.2): p.box((x,8.5,z),(1.9,17,1.9),m='wall',bev=.12); p.box((x,.6,z),(2.7,1.2,2.7),bev=.1); p.box((x,16.6,z),(2.7,.8,2.7),m='tile',bev=.05); p.box((x,12,z),(2.2,.4,2.2),m='gold',bev=.04)
for z in(-5.2,5.2):
    for i in range(11): a=pi*(i+.5)/11; p.box((5.6*cos(a),14.6+3.4*sin(a),z),(1.0,1.7,1.7),rot=eul(0,0,a-pi/2),bev=.06)
p.box((0,19.2,0),(15.6,1.6,13.2),bev=.15); p.box((0,20.2,0),(16.6,.5,14.2),m='tile',bev=.05); p.box((0,18.1,0),(.9,.9,11),m='wood',bev=.06); fin(p)
p=P('bell'); b=bmesh.new(); prof_=[(0,0),(.9,-.05),(1.35,-.5),(1.55,-1.4),(1.75,-2.6),(2.15,-3.5),(2.55,-3.95),(2.6,-4.2),(2.3,-4.2),(1.6,-2.6),(1.2,-.8),(0,-.4)]; seg=22; rows=[[b.verts.new((r*cos(2*pi*i/seg),y,r*sin(2*pi*i/seg))) for i in range(seg)] if r else [b.verts.new((0,y,0))] for r,y in prof_]
for j in range(len(rows)-1):
    A_,B_=rows[j],rows[j+1]
    for i in range(seg):
        k=(i+1)%seg
        if len(A_)==1: b.faces.new((A_[0],B_[k],B_[i]))
        elif len(B_)==1: b.faces.new((A_[i],A_[k],B_[0]))
        else: b.faces.new((A_[i],A_[k],B_[k],B_[i]))
p.add(b,(0,0,0),None,'bronze'); p.cyl((0,-3.55,0),2.24,2.24,.22,22,m='gold'); p.cyl((0,-1.2,0),1.6,1.6,.16,22,m='gold'); p.cyl((0,.35,0),.3,.3,.9,10,m='iron'); p.rock((0,-4.4,0),(.8,.9,.8),m='iron',sub=1,rough=0); fin(p)
# ---------- LOOT ----------
p=P('chest'); p.box((0,.36,0),(1.25,.72,.82),m='wood',bev=.04)
for i in range(6): a=pi*(i+.5)/6; p.box((0,.72+.36*sin(a),-.40*cos(a)),(1.23,.26,.05),m='wood',bev=.01,rot=eul(-(a-pi/2)+pi/2,0,0))
for x in(-.55,0,.55):
    p.box((x,.37,0),(.14,.78,.90),m='gold',bev=.02)
    for i in range(6): a=pi*(i+.5)/6; p.box((x,.73+.40*sin(a),-.44*cos(a)),(.14,.26,.05),m='gold',bev=.01,rot=eul(-(a-pi/2)+pi/2,0,0))
p.box((0,.7,.47),(.34,.4,.12),m='gold',bev=.03); p.box((0,.68,.54),(.1,.16,.05),m='dark',bev=0); fin(p)
BAKE=BAKE.replace("startswith(('ob_',","startswith(('chimney','planter','boat','hall_','lotus','crag','belltower','ob_',").replace("('banner','far_block','chunk','flags')","('banner','far_block','chunk','flags','lamps','lantern','laundry','laundry_1','bounce','lily_a','lily_b')").replace("('arm','fistarm','house','tower')","('arm','sluice','hall','belltower','roof')")
exec(compile(BAKE,'city-bake','exec'))
