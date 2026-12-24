"""Pieces for level 5 (Colossus): the giant's back, his hands, the rocks of the dive.  python3 blender/body.py out.glb
The shape of his back comes from giant_back.json (measured on the real giant model), the road heights and holes from src/level5.js."""
import sys,re,json
D=__file__.rsplit('/',1)[0]; SRC=open(D+'/city.py').read(); HEAD,REST=SRC.split('# ---------- road, 10 m long',1); BAKE='# ---------- soft shade baked'+REST.split('# ---------- soft shade baked',1)[1]
exec(compile(HEAD,'city-head','exec')); from math import pi,sin,cos
SCALE.update({'lava':30.0,'relief':8.0,'gem':1.0,'rock':9.0}); xr=eul(pi/2,0,0); zr=eul(0,0,pi/2)
JS=open(D+'/../src/level5.js').read(); HH=json.loads('['+re.search(r'H:\[(.*?)\], smoothTo',JS).group(1)+']')
def H(s):
    for (a,ya,*_),(b,yb,*_) in zip(HH,HH[1:]):
        if s<=b: return ya+(yb-ya)*max(0,(s-a)/(b-a))
    return HH[-1][1]
CUT=[(float(a),float(b),6.3 if n=='wall' else 8.5) for n,a,b in re.findall(r'\b(gap|wall)\((\d+),(\d+)',JS) if float(a)>704]
G=json.load(open(D+'/giant_back.json')); GX,GS,GY=G['x'],G['s'],G['y']
def real(x,s):
    i=max(0,min(len(GX)-1.001,(x-GX[0])/6)); j=max(0,min(len(GS)-1.001,(s-GS[0])/7)); a,b=int(i),int(j); u,v=i-a,j-b
    return (GY[b][a]*(1-u)+GY[b][a+1]*u)*(1-v)+(GY[b+1][a]*(1-u)+GY[b+1][a+1]*u)*v
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
def height(x,s):
    X=abs(x); y=H(s)
    if X>4.2: n=noise.noise(Vector((x*.16,s*.13,3.1))); m=noise.noise(Vector((x*.45,s*.4,7.7))); y+=(n*3.6+m*1.5)*sst(4.2,12,X)+.9*sst(4.2,6.5,X)-sst(8,30,X)*3
    else: y+=noise.noise(Vector((x*.5,s*.5,1)))*.05-.02
    r=real(x,s); w=sst(10,62,X); y=y*(1-w)+max(r,H(s)-60)*w
    for a,b,wd in CUT:
        if a<=s<=b and X<wd: y=min(y,H(s)-10)
    return y
XS=[0,1.4,2.8,3.95,4.7,5.7,7,9,12,16,21,28,36,47,59,72]; XS=[-x for x in XS[:0:-1]]+XS
S0,S1,L=690,1140,45; rows=[S0+2.5*i for i in range(int((S1-S0)/2.5)+1)]
for a,b,_ in CUT: rows=[r for r in rows if not(a-.6<r<a+.6 or b-.6<r<b+.6)]+[a-.02,a+.03,b-.03,b+.02]
rows=sorted(rows)
for k in range((S1-S0)//L):
    a=S0+k*L; R=[r for r in rows if a<=r<=a+L]; 
    if R[0]>a: R=[a]+R
    if R[-1]<a+L: R=R+[a+L]
    p=P('back_%d'%k); b=bmesh.new(); V=[[b.verts.new((x,height(x,s),-(s-a))) for x in XS] for s in R]
    for j in range(len(R)-1):
        for i in range(len(XS)-1): b.faces.new((V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]))
    p.add(b,(0,0,0),None,'lava',axis=lambda c:c-Vector((0,50,0))); fin(p)
def blade(p,pts,w,seed,m='lava'):
    # a curved stone fin: pts = [(x,y,thick,depth)] from foot to tip
    b=bmesh.new(); rows=[]; random.seed(seed)
    for x,y,t,d in pts: rows.append([b.verts.new((x+t*cos(a)*random.uniform(.85,1.12),y+random.uniform(-.06,.06)*t,w+d*sin(a)*random.uniform(.85,1.12))) for a in [2*pi*i/7 for i in range(7)]])
    b.faces.new(rows[0]); b.faces.new(rows[-1])
    for r,q in zip(rows,rows[1:]):
        for i in range(7): b.faces.new((r[i],r[(i+1)%7],q[(i+1)%7],q[i]))
    p.add(b,(0,0,0),None,m)
# fins beside the road (+x side), like the plates on a dragon's back
for k,h in enumerate((5.5,8.5,3.8)):
    p=P('fin_%s'%'abc'[k]); blade(p,[(0,-1.5,1.1,1.7),(.1,h*.25,.9,1.5),(-.1,h*.55,.65,1.1),(-.55,h*.82,.38,.65),(-1.15,h,.08,.12)],0,300+k)
    for i in range(3): q=.9+.3*i; p.rock((.6*cos(i*2.2),.1,1.3*sin(i*2.2)),(q*1.4,q,q*1.3),m='lava',sub=1,rough=.4,seed=i+k*5)
    fin(p)
# obstacles
p=P('fin_ob'); blade(p,[(0,-.4,.95,.75),(.05,.9,.85,.65),(-.05,2.0,.62,.5),(.12,3.0,.34,.3),(.3,3.9,.05,.05)],0,310); blade(p,[(-.55,-.3,.5,.5),(-.62,.8,.42,.4),(-.8,1.8,.05,.05)],.35,311); blade(p,[(.6,-.3,.45,.45),(.68,.9,.36,.35),(.85,2.1,.05,.05)],.3,312); fin(p)
p=P('rib')     # two ribs that meet over the road: slide under
for sd in(-1,1): blade(p,[(sd*5.0,-1.6,1.0,1.0),(sd*5.1,1.6,.95,.95),(sd*4.5,3.9,.85,.85),(sd*2.9,5.3,.7,.75),(sd*.8,5.9,.55,.6),(-sd*.3,6.0,.3,.35)],sd*.25,320+sd)
b=bmesh.new(); 
for i in range(8): x=-3.85+i*1.1; blade(p,[(x,5.7,.62,.5),(x+.05,3.9,.58,.46),(x-.04,2.5,.5,.4),(x,1.36+.12*(i%3),.12,.12)],0,330+i)
p.rock((0,2.6,-.1),(8.6,1.5,.9),m='lava',sub=2,rough=.2,seed=9); fin(p)
p=P('finwall'); random.seed(33)      # 5 m of wall to run on, +x side
b=bmesh.new(); V=[[b.verts.new((0 if 0<y<4.6 else (.5 if y>=4.6 else 0),y+(noise.noise(Vector((z,y,1)))*.7 if y>4 else 0),-z)) for y in(-9,-3,-.5,.4,1.6,2.9,4.2,5.2,6.4)]+[b.verts.new((1.5,6.6,-z)),b.verts.new((2.6,-9,-z))] for z in(0,1.25,2.5,3.75,5)]
for r,q in zip(V,V[1:]):
    for i in range(len(r)-1): b.faces.new((r[i],q[i],q[i+1],r[i+1]))
p.add(b,(0,0,0),None,'lava',axis=lambda c:Vector((2,c.y-.01,c.z))); 
for z in(-.6,-3.1): blade(p,[(1.1,4.5,.7,.9),(1.0,6.8,.5,.7),(.7,8.6,.06,.08)],z,340+int(-z))
fin(p)
p=P('boulder'); p.rock((0,0,0),(3.0,3.0,3.0),m='lava',sub=3,rough=.16,seed=4); fin(p)
p=P('rockrow'); random.seed(36)
for i in range(9): q=random.uniform(.95,1.2); p.rock((-3.9+i*.97,.32,random.uniform(-.1,.1)),(q*1.25,q*1.2,q*1.05),m='wall',sub=1,rough=.3,seed=i)
fin(p)
# ---------- his hand lies on the road (fingers point to -x, the arm comes from +x) ----------
def finger(p,x0,z,y,r,l,seed,bend=.12):
    x=x0
    for j in range(3): q=l*(.40,.34,.30)[j]; R=r*(1.06,1,.9)[j]; p.rock((x-q/2,y-j*bend,z),(q*1.28,R*2,R*2.05),m='lava',sub=2,rough=.13,seed=seed+j); x-=q
p=P('sweep_low')       # only the fingers are above the stone: 1 m high
for i,(z,l) in enumerate(((-1.7,9.6),(-.55,10.6),(.6,10.4),(1.7,9.0))): finger(p,4.9,z,.18,.78,l,400+i*4,.02)
p.rock((8.4,1.2,0),(9.0,4.6,6.4),m='lava',sub=3,rough=.14,seed=420)
for j in range(8): p.rock((14.5+4.6*j,3.0+2.3*j,.4*j),(7.4,6.0+.35*j,6.2+.35*j),m='lava',sub=2,rough=.2,seed=430+j)
fin(p)
p=P('sweep_high')      # the hand hangs over the road, palm down: slide under
for i,(z,l) in enumerate(((-1.9,9.4),(-.62,10.6),(.66,10.5),(1.9,9.2))): finger(p,4.9,z,2.35,.98,l,450+i*4,.06)
p.rock((8.4,3.5,0),(9.0,4.4,7.0),m='lava',sub=3,rough=.14,seed=470); p.rock((3.4,2.3,3.0),(4.4,1.8,1.9),m='lava',sub=2,rough=.14,seed=471)
for j in range(8): p.rock((14.5+4.6*j,5.4+2.6*j,.4*j),(7.4,6.2+.35*j,6.4+.35*j),m='lava',sub=2,rough=.2,seed=480+j)
fin(p)
p=P('grip')            # a hand that holds the edge of the road (+x side), fingers curl over it
for i,z in enumerate((-5.0,-1.7,1.6,4.9)):
    p.rock((4.9,-.4,z),(2.6,3.3,2.9),m='lava',sub=2,rough=.14,seed=500+i); p.rock((7.0,1.0,z),(3.8,2.8,3.0),m='lava',sub=2,rough=.14,seed=510+i); p.rock((9.4,-1.2,z),(3.2,4.4,3.1),m='lava',sub=2,rough=.14,seed=520+i)
p.rock((9.0,-6.0,0),(7,9,14),m='lava',sub=3,rough=.15,seed=530); 
for j in range(7): p.rock((11+3.2*j,-11-5.2*j,-1.5*j),(11,9.5,12),m='lava',sub=2,rough=.2,seed=540+j)
fin(p)
# ---------- pieces that fall with her in the dive ----------
p=P('d_rock'); random.seed(60); p.rock((0,1.5,0),(2.3,6.6,2.6),m='wall',sub=2,rough=.38,seed=61); p.rock((.3,-1.2,.2),(1.7,3.2,1.8),m='wall',sub=2,rough=.4,seed=62); p.box((-.1,3.9,.2),(1.7,.5,1.9),m='relief',rot=eul(.1,.3,.12)); p.rock((-.2,4.6,0),(1.6,1.6,1.7),m='wall',sub=1,rough=.4,seed=63); fin(p)
p=P('d_low'); random.seed(64); p.box((0,-1.35,0),(8.8,6.3,1.3),m='relief',bev=.1,cuts=2,jit=.1); p.box((0,1.72,0),(9.3,.30,1.7),bev=.06)
for i in range(7): p.rock((-4.2+i*1.4,-4.6+random.uniform(-.6,.4),0),(2.0,2.2,1.6),m='wall',sub=1,rough=.4,seed=70+i)
fin(p)
p=P('d_bar'); random.seed(65); p.box((0,4.6,0),(8.8,5.6,1.3),m='relief',bev=.1,cuts=2,jit=.1); p.box((0,1.55,0),(9.3,.5,1.7),bev=.06); p.box((0,7.6,0),(9.4,.5,1.8),bev=.06)
for i in range(7): p.rock((-4.2+i*1.4,8.6+random.uniform(-.4,.6),0),(2.0,2.2,1.6),m='wall',sub=1,rough=.4,seed=80+i)
fin(p)
for k in range(3): p=P('float_%s'%'abc'[k]); q=(2.2,3.4,5.0)[k]; p.rock((0,0,0),(q*1.5,q*1.1,q*1.3),m='wall',sub=2,rough=.4,seed=90+k); p.rock((q*.2,-q*.6,0),(q,q*1.3,q*.9),m='wall',sub=2,rough=.4,seed=95+k); p.box((0,q*.5,0),(q*1.25,q*.16,q*1.05),m='paving',bev=.1); fin(p)
BAKE=BAKE.replace("startswith(('ob_',","startswith(('fin_','rockrow','boulder',").replace("('arm','fistarm','house','tower')","('back_','sweep','grip','d_','rib','finwall')").replace("w.light_settings.distance=6.0","w.light_settings.distance=5.0")
exec(compile(BAKE,'city-bake','exec'))
