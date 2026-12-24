"""Builds the ruined city pieces in Blender (runs on its own, no screen).  python3 blender/city.py out.glb
Every piece is one object. Material names tell the game which stone to use: wall, facade, paving, lava, wood, cloth, dark."""
import bpy, bmesh, random, math, sys
from mathutils import Vector, Matrix, noise
OUT=sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
MATS={}
def mat(n):
    if n not in MATS: MATS[n]=bpy.data.materials.new(n)
    return MATS[n]
SCALE={'wall':5.0,'facade':20.0,'paving':6.6,'lava':24.0,'wood':2.0,'cloth':3.0,'dark':5.0,'tile':3.0,'gold':2.0,'pot':1.5,'fruit':1.0,'palm':1.0,'leaf':1.0,'canopy':1.0,'banner':1.0,'ground':8.0}
class P:
    def __init__(s,name): s.name=name; s.bm=bmesh.new(); s.mats=[]; s.uvo={}; s.tube={}; s.expl={}
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def box(s,c,d,m='wall',rot=None,jit=0.0,bev=0.06,seg=1,cuts=0):
        """c = centre (x,y,z) in game space: x right, y up, z towards the camera"""
        b=bmesh.new(); bmesh.ops.create_cube(b,size=1.0)
        if cuts: bmesh.ops.subdivide_edges(b,edges=b.edges[:],cuts=cuts,use_grid_fill=True)
        for v in b.verts: v.co=Vector((v.co.x*d[0],v.co.y*d[1],v.co.z*d[2]))
        if bev: bmesh.ops.bevel(b,geom=[e for e in b.edges if e.calc_face_angle(0)>0.5],offset=min(bev,min(d)*0.3),segments=seg,affect='EDGES')
        if jit:
            for v in b.verts: v.co+=Vector([random.uniform(-jit,jit) for _ in range(3)])
        s.add(b,c,rot,m)
    def add(s,b,c,rot,m,axis=None):
        M=Matrix.Translation(Vector(c))@(rot.to_4x4() if rot else Matrix())
        i=s.mi(m); mp={}
        off=(random.random()*3,random.random()*3) if m in('wall','lava','dark') else (0,0)
        for v in b.verts: mp[v]=s.bm.verts.new(M@v.co)
        for f in b.faces:
            try: nf=s.bm.faces.new([mp[v] for v in f.verts])
            except ValueError: continue
            nf.material_index=i; s.uvo[nf]=off
            if axis: s.tube[nf]=axis
        b.free()
    def card(s,rows,m,u0=0,u1=1,v0=0,v1=1):
        # a bent sheet: rows of points from top to bottom, picture stretched over it
        i=s.mi(m); V=[[s.bm.verts.new(q) for q in r] for r in rows]; n=len(rows)-1; k=len(rows[0])-1
        uv=lambda a,b:(u0+(u1-u0)*b/k, v1+(v0-v1)*a/n)
        for a in range(n):
            for b in range(k):
                f=s.bm.faces.new((V[a][b],V[a+1][b],V[a+1][b+1],V[a][b+1])); f.material_index=i; s.expl[f]=[uv(a,b),uv(a+1,b),uv(a+1,b+1),uv(a,b+1)]
    def cyl(s,c,r0,r1,h,n=12,m='wall',rot=None,jit=0,cuts=0):
        b=bmesh.new(); bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=r0,radius2=r1,depth=h)
        bmesh.ops.rotate(b,verts=b.verts,matrix=Matrix.Rotation(-math.pi/2,3,'X'))
        if cuts: bmesh.ops.subdivide_edges(b,edges=[e for e in b.edges if abs(e.verts[0].co.y-e.verts[1].co.y)>h*0.5],cuts=cuts)
        if jit:
            for v in b.verts: v.co+=Vector([random.uniform(-jit,jit) for _ in range(3)])
        s.add(b,c,rot,m)
    def rock(s,c,d,m='wall',sub=2,rough=0.35,seed=0,flat=False):
        b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=sub,radius=0.5)
        for v in b.verts:
            n=noise.noise(v.co*2.3+Vector((seed*7.1,seed*3.3,0))); q=v.co*(1+rough*n*2)
            q=Vector([round(a*3.2)/3.2*0.45+a*0.55 for a in q]); v.co=Vector((q.x*d[0],q.y*d[1],q.z*d[2]))
            if flat and v.co.y<-0.3*d[1]: v.co.y=-0.3*d[1]
        s.add(b,c,None,m)
    def done(s,smooth=False):
        bmesh.ops.recalc_face_normals(s.bm,faces=[f for f in s.bm.faces if f not in s.expl])
        for f,ax in s.tube.items(): # open tubes: make sure the outside faces out
            f.normal_update(); c=f.calc_center_median()
            if f.normal.dot(c-ax(c))<0: f.normal_flip()
        uv=s.bm.loops.layers.uv.new('UVMap')
        for f in s.bm.faces:
            if f in s.expl:
                for l,q in zip(f.loops,s.expl[f]): l[uv].uv=q
                f.smooth=True; continue
            n=f.normal; m=s.mats[f.material_index]; k=SCALE[m]; o=s.uvo.get(f,(0,0)); ax,ay,az=abs(n.x),abs(n.y),abs(n.z)
            for l in f.loops:
                p=l.vert.co
                if ay>=ax and ay>=az: u,v=p.x,-p.z
                elif ax>=az: u,v=-p.z*(1 if n.x>0 else -1),p.y
                else: u,v=p.x*(1 if n.z>0 else -1),p.y
                if m=='facade': l[uv].uv=(u/k,v/16.0)
                else: l[uv].uv=(u/k+o[0],v/k+o[1])
            f.smooth=smooth
        me=bpy.data.meshes.new(s.name)
        # game space (y up) -> blender space (z up)
        for v in s.bm.verts: v.co=Vector((v.co.x,-v.co.z,v.co.y))
        s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(mat(m))
        o=bpy.data.objects.new(s.name,me); bpy.context.collection.objects.link(o); return o
objs=[]
R=random.Random(7)
def fin(p,**k): o=p.done(**k); objs.append(o); return o
eul=lambda x,y,z: Matrix.Rotation(y,3,'Y')@Matrix.Rotation(x,3,'X')@Matrix.Rotation(z,3,'Z')

# ---------- road, 10 m long, 3 lanes, runs from z=0 to z=-10 ----------
def road(name,seed,broken0=False,broken1=False,under=True):
    random.seed(seed); p=P(name); W=7.6
    # paving top as a grid so the ground gets gentle dents
    b=bmesh.new(); nx,nz=8,10
    V=[[b.verts.new((-W/2+W*i/nx, (random.uniform(-0.03,0.02) if 0<j<nz else 0), -10*j/nz)) for i in range(nx+1)] for j in range(nz+1)]
    if broken0 or broken1:
        for i in range(nx+1):
            if broken0: V[0][i].co.z=random.uniform(-0.15,0.35); 
            if broken1: V[nz][i].co.z=-10-random.uniform(-0.15,0.35)
    for j in range(nz):
        for i in range(nx): b.faces.new((V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]))
    p.add(b,(0,0,0),None,'paving',axis=lambda c:Vector((c.x,c.y-5,c.z)))
    # kerbs of worn blocks
    for sd in(-1,1):
        z=0
        while z<9.8:
            l=random.uniform(1.4,2.3); l=min(l,10-z)
            if random.random()<0.88: p.box((sd*(W/2+0.25),0.1+random.uniform(-0.07,0.08),-(z+l/2)),(0.62,0.5,l-0.06),jit=0.03,rot=eul(0,random.uniform(-.03,.03),0))
            z+=l
    if under: p.box((0,-0.75,-5),(W+0.4,1.4,10.0),bev=0,m='wall')
    for (br,z0,dr) in((broken0,0.0,1),(broken1,-10.0,-1)):
        if br:
            for i in range(9): p.box((random.uniform(-W/2,W/2),random.uniform(-1.6,-0.35),z0+dr*random.uniform(0.0,0.55)),(random.uniform(.7,1.5),random.uniform(.4,.8),random.uniform(.6,1.3)),jit=0.08,rot=eul(random.uniform(-.3,.3),random.uniform(-.4,.4),random.uniform(-.3,.3)))
    return fin(p)
road('road_a',1); road('road_b',2); road('road_c',3); road('road_start',4,broken0=True); road('road_end',5,broken1=True)

# ---------- aqueduct legs under the road: 10 m bay with an arch ----------
p=P('aqueduct'); random.seed(9)
for sd in(-1,1):
    p.box((sd*3.95,-0.2,-5),(0.5,1.0,10),bev=.05)
p.box((0,-9,-0.0),(7.2,16,2.4),bev=.1); p.box((0,-2.0,-0.0),(8.0,0.6,3.0),bev=.08)
for i in range(7):
    a=math.pi*(i+0.5)/7; p.box((0,-5.2+3.6*math.sin(a),-5-3.8*math.cos(a)),(7.0,1.9,1.15),rot=eul(-(a-math.pi/2),0,0),bev=.06)
p.box((0,-1.4,-5),(7.2,1.0,10),bev=0); fin(p)

# ---------- buildings: face the road on +x side (front face looks to -x). origin at front bottom centre ----------
def building(name,seed,w,h,d,floors=True,tower=False):
    random.seed(seed); p=P(name)
    # stepped, broken skyline: columns of different height
    n=max(3,int(w/3.2)); cw=w/n; hs=[]
    for i in range(n):
        t=(i+0.5)/n; fall=1-0.45*max(0,noise.noise(Vector((seed*1.7,t*2.6,0)))+0.25)*1.6
        hs.append(max(5,h*min(1,fall)*random.uniform(.92,1.0)))
    for i in range(n):
        z=w/2-cw*(i+0.5); hh=hs[i]
        p.box((d/2,hh/2,z),(d,hh,cw+0.01),m='facade',bev=0)
        # crumbled top
        zz=z-cw/2
        while zz<z+cw/2-0.2:
            l=random.uniform(.8,1.7)
            if random.random()<0.75:
                a=random.uniform(.5,1.5); p.box((random.uniform(.3,.7),hh+a/2-0.05,min(zz+l/2,z+cw/2)),(random.uniform(.8,1.3),a,l*0.95),jit=0.06,rot=eul(0,random.uniform(-.12,.12),0))
            zz+=l
        if random.random()<.5: p.box((d*.6,hh+0.5,z),(d*.5,1.3,cw*.7),jit=.08)
    # ledges between floors stick out and catch the light
    for f in range(1,int(max(hs)/4)+1):
        y=f*4.0
        for i in range(n):
            if hs[i]>y+0.4 and random.random()<.86: p.box((-0.12,y-0.05,w/2-cw*(i+0.5)),(0.62,0.42,cw*random.uniform(.86,1.0)),bev=.05,jit=.02)
    # buttresses
    for z in (w/2-0.5,-w/2+0.5):
        hh=min(hs[0] if z>0 else hs[-1],h)*random.uniform(.55,.9); p.box((-0.3,hh/2,z),(1.1,hh,1.15),bev=.09); p.box((-0.35,hh+0.2,z),(1.5,0.5,1.5),bev=.08); p.box((-0.4,0.5,z),(1.6,1.0,1.6),bev=.1)
    # wooden balconies
    for i in range(n):
        for f in range(1,int(hs[i]/4)):
            if random.random()<.20:
                z=w/2-cw*(i+0.5); y=f*4.0; p.box((-.65,y+.1,z),(1.3,.14,2.5),m='wood',bev=.02); p.box((-1.25,y+.62,z),(.07,.9,2.5),m='wood',bev=.01)
                for q in(-1.2,1.2): p.box((-.65,y+.62,z+q),(1.2,.9,.07),m='wood',bev=.01); p.box((-.55,y-.35,z+q*.8),(1.0,.1,.12),m='wood',bev=.01,rot=eul(0,0,-.6))
    # rubble at the foot
    for i in range(5): 
        k=random.uniform(.5,1.4); p.box((-random.uniform(.2,1.3),k*.3,random.uniform(-w/2,w/2)),(k,k*.8,k*1.1),jit=.1,rot=eul(random.uniform(-.4,.4),random.uniform(0,3),random.uniform(-.4,.4)))
    return fin(p)
building('house_a',11,14,17,9); building('house_b',23,12,24,9); building('house_c',35,16,13,9); building('house_d',47,10,31,10); building('house_e',59,13,21,9)
# towers for the skyline
def tower(name,seed,h,r):
    random.seed(seed); p=P(name); y=0; k=r
    while y<h:
        a=random.uniform(6,9); a=min(a,h-y+2); p.box((0,y+a/2,0),(k*2,a,k*2),m='facade',bev=0); p.box((0,y+a,0),(k*2+0.9,0.8,k*2+0.9),bev=.12); y+=a; k*=random.uniform(.8,.93)
    for i in range(12): 
        a=random.uniform(.8,2.6); p.box((random.uniform(-k,k),y+a/2-.2,random.uniform(-k,k)),(random.uniform(1,2),a,random.uniform(1,2)),jit=.12)
    return fin(p)
tower('tower_a',3,38,4.4); tower('tower_b',8,52,5.2); tower('tower_c',14,27,3.8)
# a cheap far block of city
random.seed(77); p=P('far_block')
for i in range(26):
    w=random.uniform(5,11); hh=random.uniform(8,26)*(1.7 if random.random()<.15 else 1); x,z=random.uniform(0,46),random.uniform(-26,26); p.box((x,hh/2-14,z),(w,hh+28,w*random.uniform(.7,1.2)),m='facade',bev=0)
    for j in range(3): p.box((x+random.uniform(-w/3,w/3),hh+random.uniform(0,1),z+random.uniform(-w/3,w/3)),(w*.3,random.uniform(1,3),w*.3),bev=0,jit=.2)
fin(p)

# ---------- columns ----------
def column(p,x,z,h,broken=False,r=0.62):
    p.box((x,0.25,z),(1.7,0.5,1.7),bev=.07); p.cyl((x,0.65,z),.82,.72,.35,14)
    n=int((h-1.4)/1.25); y=.82
    for i in range(n):
        p.cyl((x+random.uniform(-.03,.03),y+.6,z+random.uniform(-.03,.03)),r*(1-.012*i),r*(1-.012*(i+1)),1.2,14); y+=1.24
    if broken: p.cyl((x,y+.25,z),r*.9,r*.55,.6,9,jit=.12)
    else: p.cyl((x,y+.15,z),r*.85,r*1.25,.45,14); p.box((x,y+.6,z),(1.75,.5,1.75),bev=.07)
    return y+.85
random.seed(5); p=P('column_tall'); column(p,0,0,9.5); fin(p)
p=P('column_broken'); column(p,0,0,5.2,True); fin(p)
# colonnade: two columns and the beam above them, 8 m long
p=P('colonnade'); random.seed(6); t=column(p,0,-1.5,8.5); column(p,0,-6.5,8.5); p.box((0,t+.45,-4),(1.7,1.1,8.0),bev=.09,jit=.02); p.box((0,t+1.2,-4),(2.1,.45,8.2),bev=.08); fin(p)
# a column that falls over (stands at origin, falls towards -x)
p=P('column_fall'); random.seed(12); y=0
for i in range(7): p.cyl((random.uniform(-.03,.03),y+.6,random.uniform(-.03,.03)),.55,.54,1.18,12); y+=1.22
p.box((0,y+.2,0),(1.5,.45,1.5),bev=.07); fin(p)

# ---------- obstacles (one lane wide unless noted, origin on the road) ----------
random.seed(21); p=P('ob_tall')
p.box((0,.85,0),(1.95,1.7,1.9),bev=.12,jit=.05); p.box((.05,2.25,0.03),(1.75,1.2,1.7),bev=.12,jit=.05,rot=eul(0,.16,0)); p.box((-.15,3.15,.05),(1.2,.75,1.25),bev=.1,jit=.06,rot=eul(.08,-.3,.05)); fin(p)
p=P('ob_tall2'); random.seed(22) # a fallen king's head
p.box((0,.4,0),(1.95,.8,1.9),bev=.1,jit=.03); p.rock((0,1.9,0),(2.0,2.7,2.0),sub=3,rough=.12,seed=3); p.box((0,1.75,.92),(.34,.85,.45),bev=.1); p.box((0,2.35,.86),(1.35,.26,.42),bev=.08); p.box((0,1.12,.84),(.8,.16,.35),bev=.05); p.cyl((0,3.15,0),.98,1.08,.55,12); fin(p)
p=P('ob_rubble'); random.seed(23)
for i in range(13):
    k=random.uniform(.7,1.5); y=random.uniform(.2,2.4); s=1-y/4; p.box((random.uniform(-.75,.75)*s,y,random.uniform(-.75,.75)*s),(k,k*.8,k),jit=.13,bev=.08,rot=eul(random.uniform(-.6,.6),random.uniform(0,3),random.uniform(-.6,.6)))
fin(p)
p=P('ob_low'); random.seed(24)
p.box((-.5,.48,0),(1.0,.95,.95),bev=.09,jit=.04); p.box((.5,.44,.03),(.98,.88,.9),bev=.09,jit=.04,rot=eul(0,.08,0)); fin(p)
p=P('ob_column') # lies across the whole road
random.seed(25)
for i in range(7): p.cyl((-3.6+i*1.2,.53,random.uniform(-.05,.05)),.55,.55,1.16,14,rot=eul(0,0,math.pi/2),jit=.015)
p.box((4.2,.6,0),(.45,1.3,1.4),bev=.08,rot=eul(.1,0,0)); fin(p)
p=P('ob_bar'); random.seed(26) # beam on two posts, one lane
for x in(-1.08,1.08): p.box((x,.8,0),(.34,1.6,.5),m='wood',bev=.04)
p.box((0,1.62,0),(2.6,.62,.62),m='wood',bev=.05); p.box((0,2.15,0),(2.2,.5,.55),bev=.07,jit=.04); p.box((-.3,2.65,0),(1.2,.5,.5),bev=.07,jit=.05); fin(p)
p=P('ob_gate'); random.seed(27) # arch over the whole road, low beam to slide under
for sd in(-1,1):
    p.box((sd*4.2,2.6,0),(1.3,5.2,1.6),bev=.1,jit=.03); p.box((sd*4.2,.4,0),(1.8,.8,2.1),bev=.1); p.box((sd*4.2,5.35,0),(1.7,.5,2.0),bev=.08)
p.box((0,1.85,0),(7.3,.9,.9),bev=.1,jit=.03,cuts=0); p.box((-1.9,2.75,0),(2.6,.9,.8),bev=.1,jit=.05); p.box((1.3,2.7,0),(3.0,.8,.8),bev=.1,jit=.05); p.box((-.2,3.5,0),(2.2,.8,.75),bev=.1,jit=.05); p.box((2.7,3.4,0),(1.5,.7,.75),bev=.1,jit=.06); p.box((-3.0,3.6,0),(1.2,.9,.8),bev=.1,jit=.06)
fin(p)
# rocks on the giant's arm
p=P('ob_rock'); random.seed(28); p.rock((0,1.5,0),(2.1,3.9,2.1),m='lava',sub=2,rough=.35,seed=2); p.rock((.6,.5,.3),(1.3,1.6,1.4),m='lava',sub=1,rough=.4,seed=5); fin(p)
p=P('ob_rocklow'); p.rock((0,.38,0),(2.2,1.15,1.3),m='lava',sub=2,rough=.3,seed=8); fin(p)
p=P('ob_spike'); random.seed(30) # rock arch on the arm
for i in range(11):
    a=math.pi*i/10; r=4.6; p.rock((r*math.cos(a)*1.05,1.0+3.6*math.sin(a),0),(2.1,2.1,2.0),m='lava',sub=1,rough=.4,seed=i)
for i in range(7): p.rock((-3.3+i*1.1,2.35+.25*math.sin(i*2.1),0),(1.6,1.95,1.5),m='lava',sub=1,rough=.35,seed=20+i)
fin(p)

# ---------- walls for wall running: 5 m long, stands on the +x side, origin on the road level ----------
p=P('runwall'); random.seed(31)
p.box((.5,-1.0,-2.5),(1.0,13,5.0),bev=0); y=5.5; z=0
while z<4.8:
    l=random.uniform(.8,1.5); a=random.uniform(.3,1.4); p.box((.5,y+a/2-.1,-(z+l/2)),(1.05,a,l),jit=.05); z+=l
p.box((-.06,3.35,-2.5),(.3,.4,5.0),bev=.05); p.box((-.06,.25,-2.5),(.3,.4,5.0),bev=.05); fin(p)

# ---------- rope frame: two pillars at the sides and a beam high above, origin at gap middle on road level ----------
p=P('ropeframe'); random.seed(33)
for sd in(-1,1): p.box((sd*7.5,-2,0),(2.4,40,2.4),bev=.12); p.box((sd*7.5,18.2,0),(3.2,1.0,3.2),bev=.12); 
p.box((0,16.6,0),(15,1.5,1.7),bev=.12); p.cyl((0,15.7,0),.45,.45,1.5,12,m='wood',rot=eul(math.pi/2,0,0)); fin(p)

# ---------- statue of a king for the plaza ----------
p=P('statue'); random.seed(35)
p.box((0,1.2,0),(3.6,2.4,3.6),bev=.12); p.box((0,2.6,0),(4.1,.5,4.1),bev=.1); p.cyl((0,5.4,0),1.55,1.0,5.2,12); p.cyl((0,8.6,0),1.15,1.5,1.6,12); p.rock((0,10.7,0),(1.7,2.2,1.7),sub=2,rough=.1,seed=4); p.cyl((0,11.7,0),.85,1.0,.6,10)
for sd in(-1,1): p.cyl((sd*1.5,7.2,.35),.42,.5,3.4,10,rot=eul(.25,0,sd*.16))
p.box((0,5.6,1.25),(.45,6.6,.3),bev=.06); fin(p)
# banner: hangs from a pole, front looks to -x (towards the road on the right side)
p=P('banner'); random.seed(36); N=9
p.card([[(-.55-.10*math.sin(j*.75)-.05*math.sin(i*1.6+j*.5),-j*.62-(0.28*(1-abs(i-3)/3) if j==N else 0),(i/3-1)*-.95) for i in range(7)] for j in range(N+1)],'banner')
p.box((-.5,.06,0),(.12,.12,2.5),m='wood',bev=.02); p.box((-.25,.06,-1.0),(.5,.09,.09),m='wood',bev=.01); p.box((-.25,.06,1.0),(.5,.09,.09),m='wood',bev=.01)
for k in(-1,1): p.rock((-.5,.06,k*1.3),(.22,.22,.22),m='gold',sub=1,rough=0)
fin(p)
# flowering ivy: one curtain 3.4 m wide, hangs in front of a wall that looks to -x
def ivy(p,x,y,z,w,h,seed,flip=1):
    r=random.Random(seed); u=r.choice([(0,1),(1,0)]); p.card([[(x-.10-.34*math.sin(min(1,a/2.2)*1.5)-.12*math.sin(b*1.9+a+seed),y+.25*(a==0)-h*a/5,z-flip*(b/5-.5)*w) for b in range(6)] for a in range(6)],'leaf',u[0],u[1])
for k,(w,h) in enumerate([(3.6,3.8),(4.8,5.4),(2.6,2.8)]):
    p=P('ivy_%s'%'abc'[k]); ivy(p,0,0,0,w,h,k); ivy(p,-.12,-.2,.4,w*.7,h*.75,k+5); fin(p)
# palm tree
def frond(p,o,a,up,L,w,droop,m='palm'):
    d=Vector((math.cos(a),0,math.sin(a))); sd=Vector((-d.z,0,d.x)); rows=[]
    for j in range(6):
        t=1-j/5; q=Vector(o)+d*(L*t*(1-.18*t*droop))+Vector((0,up*t*L-droop*L*.62*t*t,0)); fold=.16*w
        rows.append([q-sd*w/2-Vector((0,fold,0)),q,q+sd*w/2-Vector((0,fold,0))])
    p.card(rows,m)
def palm(name,seed,h):
    random.seed(seed); p=P(name); x=0; lean=random.uniform(-.09,.09); n=int(h/.62)
    for i in range(n):
        y=i*.62; x=lean*y*y*.10; p.cyl((x,y+.31,0),.27-.010*i*.62,.21-.009*i*.62,.68,9,m='wood')
    top=(x,n*.62,0)
    for k in range(13): frond(p,top,k*2.4+random.uniform(-.2,.2),random.uniform(.25,.85),random.uniform(3.1,4.1),random.uniform(1.15,1.5),random.uniform(.9,1.5))
    for k in range(6): a=k*1.05; p.rock((x+.3*math.cos(a),n*.62-.35,.3*math.sin(a)),(.3,.38,.3),m='fruit',sub=1,rough=.05)
    return fin(p)
palm('palm_a',1,7.4); palm('palm_b',2,9.6)
p=P('pot_plant'); random.seed(3); p.cyl((0,.35,0),.30,.46,.7,12,m='pot'); p.cyl((0,.74,0),.52,.52,.12,12,m='pot')
for k in range(9): frond(p,(0,.75,0),k*2.4,random.uniform(.7,1.4),random.uniform(.9,1.5),.5,random.uniform(.6,1.2))
fin(p)
# market stall: opens towards the road (-x)
for k in range(2):
    random.seed(60+k); p=P('stall_%s'%'ab'[k])
    for x in(-1.0,1.0):
        for z in(-1.7,1.7): p.box((x,1.25+.18*x,z),(.12,2.5+.36*x,.12),m='wood',bev=.015)
    R=[[(1.15-2.7*a/5, 2.92-.62*a/5-.10*math.sin(a*1.2)-.07*math.sin(b*math.pi/2),2.0-4.0*b/8) for b in range(9)] for a in range(6)]; R.append([(q[0]-.02,q[1]-.34-(.12 if i%2 else 0),q[2]) for i,q in enumerate(R[-1])]); p.card(R,'canopy',0,1,.27 if k==0 else .02,.48 if k==0 else .23)
    p.box((-.5,.82,0),(1.2,.1,3.3),m='wood',bev=.02); p.box((-.5,.4,0),(1.0,.8,3.0),m='wood',bev=.02)
    for i in range(3):
        z=-1.05+i*1.05; p.box((-.55,.96,z),(.85,.2,.85),m='wood',bev=.02)
        for j in range(12): p.rock((-.55+random.uniform(-.32,.32),1.1+random.uniform(0,.14),z+random.uniform(-.32,.32)),(.21,.21,.21),m=['fruit','pot','tile'][(i+k)%3],sub=1,rough=.03)
    p.cyl((-.9,.35,2.3),.25,.38,.7,10,m='pot'); p.cyl((-.4,.28,2.6),.2,.3,.55,10,m='tile'); p.box((.5,.4,-2.3),(.8,.8,.8),m='wood',bev=.03,rot=eul(0,.4,0)); fin(p)
# fire bowl on a pedestal. The fire itself is drawn by the game at 1.95 m
p=P('brazier'); p.box((0,.2,0),(1.0,.4,1.0),bev=.06); p.cyl((0,.85,0),.24,.3,1.0,10); p.cyl((0,1.5,0),.3,.68,.42,14,m='gold'); p.cyl((0,1.74,0),.72,.72,.09,14,m='gold'); p.cyl((0,1.76,0),.6,.6,.08,12,m='lava'); fin(p)
# turquoise dome for the roofs
def dome(name,r):
    p=P(name); p.cyl((0,r*.35,0),r*1.02,r*1.0,r*.7,16); p.cyl((0,r*.74,0),r*1.1,r*1.1,r*.12,16); n=7; prev=None
    b=bmesh.new(); rows=[]; seg=18
    for j in range(n+1):
        t=j/n; y=r*.8+r*1.25*math.sin(t*math.pi/2); q=r*1.04*math.cos(t*math.pi/2)**.8*(1+.10*math.sin(t*math.pi)); rows.append([b.verts.new((q*math.cos(2*math.pi*i/seg),y,q*math.sin(2*math.pi*i/seg))) for i in range(seg)] if j<n else [b.verts.new((0,y,0))])
    for j in range(n):
        for i in range(seg):
            k=(i+1)%seg; b.faces.new((rows[j][i],rows[j+1][i],rows[j+1][k],rows[j][k]) if j<n-1 else (rows[j][i],rows[j+1][0],rows[j][k]))
    p.add(b,(0,0,0),None,'tile'); p.cyl((0,r*2.35,0),.05*r,.03*r,r*.7,6,m='gold'); p.rock((0,r*2.2,0),(r*.22,)*3,m='gold',sub=1,rough=0); return fin(p)
dome('dome_a',3.0); dome('dome_b',4.4)
# high arch between two houses, over the street, with flowers hanging from it
p=P('street_arch'); random.seed(70)
for sd in(-1,1): p.box((sd*7.4,5.2,0),(2.0,10.4,2.4),bev=.1); p.box((sd*7.4,.5,0),(2.5,1.0,2.9),bev=.1); p.box((sd*7.0,7.6,0),(1.6,.5,2.7),bev=.08)
for i in range(13):
    a=math.pi*(i+.5)/13; p.box((6.7*math.cos(a),7.9+3.0*math.sin(a),0),(1.0,1.75,2.2),rot=eul(0,0,(a-math.pi/2)),bev=.07,jit=.02)
p.box((0,11.9,0),(15.0,1.0,2.2),bev=.09,jit=.03); p.box((0,12.55,0),(15.6,.35,2.7),bev=.07); p.box((0,12.25,1.13),(14.6,.32,.08),m='tile',bev=0)
for x in(-6,-3.4,-.6,2.7,5.6): p.box((x,13.1,0),(random.uniform(1,1.6),.9,1.7),bev=.08,jit=.05)
r=random.Random(5)
for x,w,h in((-5.0,3.6,3.6),(-1.6,3.0,2.4),(2.2,3.6,3.0),(5.2,3.2,4.2)):
    p.card([[(x+(b/4-.5)*w,12.7-h*a/5,1.25+.3*math.sin(min(1,a/2)*1.5)+.1*math.sin(b*2+x)) for b in range(5)] for a in range(6)],'leaf')
fin(p)
# rope with little flags across the street
p=P('flags'); 
for i in range(16):
    t=(i+.5)/16; x=(t-.5)*15; y=-1.7*(1-(2*t-1)**2); 
    if i<15: p.box((x+.47,y-.03*0,0),(.95,.03,.03),m='wood',bev=0,rot=eul(0,0,math.atan2(-1.7*(1-(2*(t+1/16)-1)**2)-y,.94)))
    p.card([[(x-.32,y,0),(x+.32,y,0)],[(x-.05,y-.78,.12),(x+.05,y-.78,.12)]],'canopy',(i%4)*.25+.03,(i%4)*.25+.2,.55,.95)
fin(p)
# loose rubble for road sides
for k in range(2):
    random.seed(40+k); p=P('debris_%s'%'ab'[k])
    for i in range(8): q=random.uniform(.35,1.2); p.box((random.uniform(-1,1),q*.3,random.uniform(-2,2)),(q,q*.75,q*1.2),jit=.09,bev=.07,rot=eul(random.uniform(-.5,.5),random.uniform(0,3),random.uniform(-.5,.5)))
    fin(p)
# flying chunk
p=P('chunk'); random.seed(44); p.box((0,0,0),(1,.8,1.1),jit=.14,bev=.1); fin(p)

# ---------- the giant's arm. It follows the exact road height of the level. x=0 centre, z=-distance ----------
sys.path.insert(0,__file__.rsplit('/',1)[0])
H=[(962,1.5),(968,3.2),(976,8.5),(990,12.5),(1004,15.5),(1090,45),(1102,48),(1110,50.5),(1192,85),(1204,88.5),(1216,90),(1300,90)]
def gy(s):
    if s<=962: return 1.5
    for (a,ya),(b_,yb) in zip(H,H[1:]):
        if s<=b_: return ya+(yb-ya)*(s-a)/(b_-a)
    return 90
def prof(s): # half width and depth of the arm along its length
    K=[(958,5.2,3),(964,7.5,7),(975,9.5,11),(990,9.0,12),(1002,6.6,9),(1015,7.4,10),(1045,10.5,15),(1075,9.6,14),(1094,8.6,13),(1104,9.4,14),(1130,10.8,17),(1165,12.5,20),(1195,15,24),(1215,17,27),(1240,17,27),(1256,13,22),(1266,7,14)]
    for (a,wa,da),(b_,wb,db) in zip(K,K[1:]):
        if s<=b_: t=(s-a)/(b_-a); t=t*t*(3-2*t); return wa+(wb-wa)*t,da+(db-da)*t
    return 7,14
def armpiece(name,s0,s1):
    p=P(name); b=bmesh.new(); ds=2.0; n=int(round((s1-s0)/ds)); rows=[]; seg=30
    for j in range(n+1):
        s=s0+j*ds; w,d=prof(s); y=gy(s); row=[]
        for i in range(seg):
            a=2*math.pi*i/seg; ca,sa=math.cos(a),math.sin(a)
            # rounded box: flat on top where she runs
            x=w*math.copysign(abs(ca)**.8,ca); yy=y-d/2+ (d/2)*math.copysign(abs(sa)**.55,sa)
            q=Vector((x*.13,yy*.13,s*.13)); f=noise.noise(q)*1.0+noise.noise(q*2.7)*.55; cell=noise.voronoi(Vector((x*.16,yy*.16,s*.16)))[0]; crack=min(1,(cell[1]-cell[0])*3.0)
            edge=max(0,(abs(x)-3.9)/2.0); edge=min(1,edge) if yy>y-1.5 else 1
            out=(f*1.5+crack*1.3-0.4)*edge
            nx,ny=ca,sa; top=1 if (abs(x)<4.0 and yy>y-.6) else 0
            if top: X,Y=x,y+ (0 if abs(x)<3.7 else .15)
            else: X,Y=x+nx*out,yy+ny*out*.8
            row.append(b.verts.new((X,Y,-s)))
        rows.append(row)
    for j in range(n):
        for i in range(seg): b.faces.new((rows[j][i],rows[j][(i+1)%seg],rows[j+1][(i+1)%seg],rows[j+1][i]))
    if s0<=958: b.faces.new(rows[0])
    if s1>=1264: b.faces.new(list(reversed(rows[-1])))
    p.add(b,(0,0,0),None,'lava',axis=lambda c:Vector((0,gy(-c.z)-prof(-c.z)[1]/2,c.z))); random.seed(int(s0))
    # plates of rock along both edges, like armour
    s=s0+2
    while s<s1-2:
        for sd in(-1,1):
            w,_=prof(s)
            if random.random()<.75: k=random.uniform(1.6,3.6); p.rock((sd*(w*.62+random.uniform(1.2,2.6)),gy(s)+random.uniform(-.9,.5),-s),(k*1.1,k*1.0,k*1.6),m='lava',sub=1,rough=.45,seed=random.random()*50)
        s+=random.uniform(3.2,5.5)
    if s0<=958: # fingers curled into the road
        for i in range(4): x=-6.3+i*4.2; p.rock((x,1.0,-957.5),(4.3,6.5,6.5),m='lava',sub=2,rough=.22,seed=i+60); p.rock((x,-2.5,-954.5),(4.0,5.5,4.5),m='lava',sub=2,rough=.22,seed=i+70)
    return fin(p,smooth=False)
armpiece('arm_1',958,1058); armpiece('arm_2',1058,1158); armpiece('arm_3',1158,1266)

# ---------- the fist that smashes the road: fist at the origin, forearm goes up (y) 110 m ----------
p=P('fistarm'); random.seed(61); b=bmesh.new(); rows=[]; seg=18
for j in range(23):
    y=4+j*5.0; r=4.2+3.2*math.sin(min(1,(y-4)/60)*math.pi*.8)+ (2.0 if y>75 else 0)*min(1,(y-75)/20); row=[]
    for i in range(seg):
        a=2*math.pi*i/seg; q=Vector((math.cos(a)*r*.16,y*.12,math.sin(a)*r*.16)); cell=noise.voronoi(q*1.3)[0]; o=noise.noise(q*2)*1.4+min(1,(cell[1]-cell[0])*3)*1.1
        row.append(b.verts.new((math.cos(a)*(r+o),y,math.sin(a)*(r+o))))
    rows.append(row)
for j in range(22):
    for i in range(seg): b.faces.new((rows[j][i],rows[j+1][i],rows[j+1][(i+1)%seg],rows[j][(i+1)%seg]))
p.add(b,(0,0,0),None,'lava',axis=lambda c:Vector((0,c.y,0)))
p.rock((0,4.2,0),(8.6,8.4,7.6),m='lava',sub=2,rough=.18,seed=71)
for i in range(4): p.rock((-3.0+i*2.0,2.3,3.4),(2.3,4.4,3.0),m='lava',sub=1,rough=.2,seed=80+i); p.rock((-3.0+i*2.0,1.0,1.4),(2.2,2.4,3.6),m='lava',sub=1,rough=.2,seed=90+i)
p.rock((4.3,3.0,1.6),(2.6,4.6,3.2),m='lava',sub=1,rough=.2,seed=99)
fin(p)

# ---------- crystal: every shard is its own piece, so they can break off one by one ----------
SCALE['crystal']=3.0
def gem(name,c,h,r,rot,seed,n=6):
    R=random.Random(seed); p=P(name); b=bmesh.new(); ang=[2*math.pi*(i+R.uniform(-.16,.16))/n for i in range(n)]; rad=[r*R.uniform(.82,1.14) for _ in range(n)]
    lv=[(-.12,.50,0),(.06,.80,0),(.27,1.0,0),(.50,.93,0),(.69,.74,0),(.84,.47,0)]; rows=[]
    for k,(t,q,tw) in enumerate(lv):
        rows.append([b.verts.new((rad[i]*q*math.cos(ang[i]+k*.10)*(1+R.uniform(-.10,.10)),h*t+(R.uniform(-.055,.055)*h if k>1 else 0),rad[i]*q*math.sin(ang[i]+k*.10)*(1+R.uniform(-.10,.10)))) for i in range(n)])
    ox,oz=R.uniform(-.25,.25)*r,R.uniform(-.25,.25)*r; tip=[b.verts.new((ox-.16*r,h*1.0,oz)),b.verts.new((ox+.16*r,h*.965,oz+.05*r))]; bot=b.verts.new((0,-h*.2,0))
    for k in range(len(lv)-1):
        for i in range(n):
            j=(i+1)%n; q=[rows[k][i],rows[k][j],rows[k+1][j],rows[k+1][i]]
            if (i+k)%2: b.faces.new((q[0],q[1],q[2])); b.faces.new((q[0],q[2],q[3]))
            else: b.faces.new((q[0],q[1],q[3])); b.faces.new((q[1],q[2],q[3]))
    T=rows[-1]
    for i in range(n):
        j=(i+1)%n; near=tip[0] if (T[i].co+T[j].co).x<0 else tip[1]; b.faces.new((T[i],T[j],near))
        k=(i+2)%n; nn=tip[0] if (T[j].co+T[k].co).x<0 else tip[1]
        if nn is not near: b.faces.new((T[j],nn,near))
        b.faces.new((rows[0][j],rows[0][i],bot))
    p.add(b,c,rot,'crystal'); return fin(p)
gem('gem_main',(0,-.1,0),8.4,1.5,eul(.03,0,-.05),4,6)
R=random.Random(8)
for i in range(13):
    a=i*2.399+.4; d=1.05+.085*i; h=(5.2-.27*i)*R.uniform(.85,1.12); tl=.22+.05*i
    if math.sin(a)>.25: a=-a+R.uniform(-.2,.2); d+=.35; tl+=.1   # keep the front open, that is where she fights
    gem('gem_%d'%i,(d*math.cos(a),-.15,d*math.sin(a)),h,.62-.022*i+R.uniform(0,.12),eul(math.sin(a)*tl,0,-math.cos(a)*tl),20+i,6)
for i in range(3): gem('gem_f%d'%i,((-1.75,1.55,.55)[i],-.15,(1.05,.95,1.35)[i]),(1.25,1.0,.55)[i],(.30,.26,.2)[i],eul((.35,.3,.5)[i],0,(.35,-.4,-.1)[i]),60+i,6)
gem('gem_float',(0,-.42,0),1.0,.24,None,77,5)

# ---------- soft shade baked into every piece ----------
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.device='CPU'
w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=3.0
import time; t0=time.time()
for o in objs: o.hide_render=True
for o in objs:
    ca=o.data.color_attributes.new('Col','BYTE_COLOR','CORNER'); o.data.color_attributes.active_color=ca; o.data.color_attributes.render_color_index=0
    if o.name in('banner','far_block','chunk','flags') or o.name.startswith(('gem','ivy','palm','pot_')):
        for d in ca.data: d.color=(1,1,1,1)
        continue
    ground=None
    if o.name.startswith(('ob_','house','column','colonnade','statue','debris','tower','stall','brazier','street')):
        me=bpy.data.meshes.new('g'); me.from_pydata([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]); ground=bpy.data.objects.new('g',me); sc.collection.objects.link(ground)
    o.hide_render=False; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    w.light_settings.distance=6.0 if o.name.startswith(('arm','fistarm','house','tower')) else 2.5
    bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); o.hide_render=True
    if ground: bpy.data.objects.remove(ground)
    # contrast
    for d in ca.data: v=min(1,max(0.0,d.color[0]))**.85; v=.32+.68*v; d.color=(v,v,v,1)
print('bake',round(time.time()-t0),'s'); tot=0
for o in objs: n=sum(len(q.vertices)-2 for q in o.data.polygons); tot+=n; print(o.name,n,end='  ')
print('\ntotal tris',tot)
for o in objs: o.hide_render=False
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT',export_yup=True,export_apply=True)
