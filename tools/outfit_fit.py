"""Gives a Meshy outfit (no skeleton) the hero's own skeleton. python3 outfit.py hero-moves.glb outfit.glb out.glb
The hero's body is posed until it fits inside the outfit, the outfit takes over the nearest weights, and is then put back in the hero's rest pose."""
import sys,json,struct,numpy as np; from scipy.spatial import cKDTree; from scipy.optimize import minimize
def load(p):
    d=open(p,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=d[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; ty={5120:np.int8,5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride'); sz=np.dtype(ty).itemsize*k
        if st and st!=sz: r=np.stack([np.frombuffer(b,ty,k,o+q*st) for q in range(a['count'])])
        else: r=np.frombuffer(b,ty,a['count']*k,o).reshape(-1,k)
        return r.astype(np.float32)/ (65535 if ty==np.uint16 else 255) if a.get('normalized') else r
    return j,acc,b
A,B,O=sys.argv[1:4]; j,acc,_=load(A); p=j['meshes'][0]['primitives'][0]['attributes']; V=acc(p['POSITION']).astype(float); JN=acc(p['JOINTS_0']).astype(int); W=acc(p['WEIGHTS_0']).astype(float); W/=W.sum(1,keepdims=True)
sk=j['skins'][0]; names=[j['nodes'][i]['name'] for i in sk['joints']]; IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float); BM=np.linalg.inv(IB); pos=BM[:,:3,3]; print('joint heights', {n:pos[i].round(2).tolist() for i,n in enumerate(names) if n in('Hips','LeftArm','LeftForeArm','LeftHand','LeftUpLeg','LeftLeg','Head')})
s0=pos[names.index('Hips')]; 
# joint positions in mesh space (the bind matrices may carry a scale of 100)
par={}; idx={n:i for i,n in enumerate(names)}
for i,ni in enumerate(sk['joints']):
    for c in j['nodes'][ni].get('children',[]):
        if c in sk['joints']: par[sk['joints'].index(c)]=i
g,ga,gb=load(B); q=g['meshes'][0]['primitives'][0]; G=ga(q['attributes']['POSITION']).astype(float); N=ga(q['attributes']['NORMAL']).astype(float); UV=ga(q['attributes']['TEXCOORD_0']); I=ga(q['indices']).astype(np.uint32)
def fit(k,dy,dz): v=G*k; return v+np.array([0,-v[:,1].min()+dy,dz])
def rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c.item() if hasattr(c,'item') else c]])
def pose(P): # local turns around each joint, returns 4x4 per joint (mesh space)
    arm,fore,leg,shin,armx,forex=P[:6]; L={}
    for sd,sg in(('Left',1),('Right',-1)): L[idx[sd+'Arm']]=rx(armx)@rz(sg*arm); L[idx[sd+'ForeArm']]=rx(forex)@rz(sg*fore); L[idx[sd+'UpLeg']]=rz(sg*leg); L[idx[sd+'Leg']]=rz(sg*shin)
    M=np.zeros((len(names),4,4)); done={}
    def get(i):
        if i in done: return done[i]
        R=np.eye(4); 
        if i in L: R[:3,:3]=L[i]; R[:3,3]=pos[i]-L[i]@pos[i]
        m=(get(par[i])@R) if i in par else R; done[i]=m; return m
    for i in range(len(names)): M[i]=get(i)
    return M
def skin(M,X,J,Wt): B_=np.einsum('nk,nkij->nij',Wt,M[J]); return np.einsum('nij,nj->ni',B_[:,:3,:3],X)+B_[:,:3,3],B_
rs=np.random.RandomState(1); a=rs.choice(len(V),2500,False); b=rs.choice(len(G),2500,False)
def cost(P):
    M=pose(P); h,_=skin(M,V[a],JN[a],W[a]); o=fit(P[6],P[7],P[8]); d1,_=cKDTree(o).query(h); hh,_=skin(M,V,JN,W); d2,_=cKDTree(hh).query(o[b]); return np.minimum(d1,.12).mean()+np.minimum(d2,.12).mean()
k0=1.7/(G[:,1].max()-G[:,1].min()); best=None
for a0 in(.0,.2,.35):
    r=minimize(cost,[a0,0,0,0,0,0,k0,0,0],method='Powell',options={'maxiter':12,'xtol':1e-3,'ftol':1e-4}); print('fit',a0,r.fun.round(4),r.x.round(3))
    if best is None or r.fun<best.fun: best=r
P=best.x; M=pose(P); H,_=skin(M,V,JN,W); X=fit(P[6],P[7],P[8])
d,n=cKDTree(H).query(X,k=10); w=1/(d+.004)**2; full=np.zeros((len(X),len(names)))
for k in range(10):
    for c in range(4): np.add.at(full,(np.arange(len(X)),JN[n[:,k],c]),w[:,k]*W[n[:,k],c])
full/=full.sum(1,keepdims=True)
# smooth the weights along the surface, so armour plates and cloth do not tear (vertices at the same place count as one)
_,uid=np.unique(np.round(X,4),axis=0,return_inverse=True); uid=uid.ravel(); U=uid.max()+1; cnt=np.bincount(uid,minlength=U)[:,None]; fu=np.zeros((U,len(names))); np.add.at(fu,uid,full); fu/=cnt
T=uid[I.reshape(-1,3)]; E=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); E=np.vstack([E,E[:,::-1]]); deg=np.bincount(E[:,0],minlength=U)[:,None]
for _ in range(14): t=np.zeros_like(fu); np.add.at(t,E[:,0],fu[E[:,1]]); fu=.5*fu+.5*t/np.maximum(deg,1)
full=fu[uid]; o=np.argsort(-full,1)[:,:4]; w4=np.take_along_axis(full,o,1); w4/=w4.sum(1,keepdims=True)
Bm=np.einsum('nk,nkij->nij',w4,M[o]); iv=np.linalg.inv(Bm); R=np.einsum('nij,nj->ni',iv[:,:3,:3],X)+iv[:,:3,3]; Nn=np.einsum('nji,nj->ni',Bm[:,:3,:3],N); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
print('rest pose',R.min(0).round(3),R.max(0).round(3),'body',V.min(0).round(3),V.max(0).round(3)); dd,_=cKDTree(V).query(R); print('distance to the body: mean',dd.mean().round(4),'max',dd.max().round(3))
import base64
json.dump({'names':names,'ib':IB.transpose(0,2,1).reshape(-1).tolist(),**{k:base64.b64encode(v.tobytes()).decode() for k,v in dict(pos=R.astype(np.float32),nor=Nn.astype(np.float32),uv=UV.astype(np.float32),idx=I.ravel(),joints=o.astype(np.uint8),weights=w4.astype(np.float32)).items()}},open(O,'w'))
