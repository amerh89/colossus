// The messenger: her body, her moves and her cape.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {groundY,slope} from './level.js';
const flatY=(clip,keep)=>{ for(const t of clip.tracks) if(/Hips\.position/.test(t.name)){ const v=t.values; const b=v[1]; for(let i=1;i<v.length;i+=3) v[i]=b+(v[i]-b)*keep; } return clip; };
const cut=(clip,name,a,b,keep=1)=>{ const c=T.AnimationUtils.subclip(clip,name,Math.round(a*30),Math.round(b*30),30); return keep===1?c:flatY(c,keep); };
export class Hero{
  constructor(){ this.g=new T.Group(); this.body=new T.Group(); this.g.add(this.body); this.roll=0; this.yaw=0; this.pitch=0; this.cur=null; this.stepAcc=0; }
  async load(){
    const r=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/hero.glb'); const m=r.scene; m.rotation.y=Math.PI; this.body.add(m); this.model=m; this.bones={};
    m.traverse(o=>{ if(o.isBone) this.bones[o.name]=o; if(o.isMesh){ o.castShadow=true; o.receiveShadow=false; o.frustumCulled=false; o.material.metalness=.25; o.material.metalnessMap=null; o.material.roughness=.9; o.material.envMapIntensity=.6; this.mat=o.material; rim(this.mat,'vec3(.60,.34,.24)'); } });
    const A=Object.fromEntries(r.animations.map(c=>[c.name,c])); this.mx=new T.AnimationMixer(m);
    const C={ run:A.Lean_Forward_Sprint, jump:flatY(cut(A.Jump_Over_Obstacle_2,'jump',.1,.86),.18), jump2:flatY(cut(A.Run_and_Leap,'jump2',1.8,2.45),.15), slide:cut(A.slide_light,'slide',.27,.86), swing:cut(A.Grab_Bar_and_Swing_Forward,'swing',.74,1.36,.0), fall:cut(A.Fall3,'fall',.0,.5,0), hit:cut(A.Fall3,'hit',.26,1.1), slash:cut(A.Left_Slash,'slash',.55,1.75), guard:cut(A.Right_Jab_from_Guard,'guard',1.35,1.96), jab:cut(A.Right_Jab_from_Guard,'jab',.40,.92), hook:cut(A.Left_Hook_from_Guard,'hook',.14,.62), upper:cut(A.Right_Uppercut_from_Guard,'upper',.44,.92), elbow:cut(A.Elbow_Strike,'elbow',.94,1.46), round:cut(A.Roundhouse_Kick,'round',1.08,1.80), spartan:cut(A.Spartan_Kick,'spartan',.38,1.05), spin:cut(A.Lunge_Spin_Kick,'spin',.95,1.60), flying:flatY(cut(A.Rising_Flying_Kick,'flying',.05,1.0),.25), hurt:cut(A.Hit_Reaction,'hurt',.1,.95), idle:A.Idle, cheer:cut(A.Victory_Cheer,'cheer',.3,3.4), hang:A.Rope_Hang_Idle };
    // the falling clips start high in the air: bring them to the road
    for(const n of ['hit','fall']) for(const t of C[n].tracks) if(/Hips\.position/.test(t.name)){ const v=t.values; if(n==='hit') for(let i=1;i<v.length;i+=3){ const k=(i-1)/(v.length-3); v[i]=90*(1-k)+14*k; } else for(let i=1;i<v.length;i+=3) v[i]=92; }
    this.act={}; for(const n in C){ const a=this.mx.clipAction(C[n]); if(!['run','idle','hang','fall','guard'].includes(n)){ a.setLoop(T.LoopOnce); a.clampWhenFinished=true; } this.act[n]=a; }
    this.play('idle',0); this.cape=new Cape(this); this.g.parent?.add(this.cape.mesh);
  }
  play(n,fade=.1,speed=1){ const a=this.act[n]; if(!a) return; if(this.cur===a&&['run','idle','guard'].includes(n)){ a.timeScale=speed; return; } a.reset(); a.timeScale=speed; a.play(); if(this.cur&&this.cur!==a&&fade>0) this.cur.crossFadeTo(a,fade,false); else if(this.cur&&this.cur!==a) this.cur.stop(); this.cur=a; this.name=n; }
  update(sim,dt,t){
    const s=sim.s, y=groundY(s)+sim.h; this.g.position.set(sim.x,y,-s);
    const vx=(sim.x-(this.px??sim.x))/Math.max(dt,1e-3); this.px=sim.x; const st=sim.state; let R=0,Y=0,P=0;
    if(st==='wall'){ R=-sim.wall.side*.42*-1; R=sim.wall.side*.5; } else R=T.MathUtils.clamp(-vx*.022,-.34,.34);
    Y=st==='wall'?-sim.wall.side*.12:T.MathUtils.clamp(-vx*.035,-.5,.5); if(st==='rope') P=-(sim.ropeTh||0)*.75; else if(st!=='dead') P=slope(s)*(sim.h<.3?.35:.15);
    const k=1-Math.exp(-dt*16); this.roll+=(R-this.roll)*k; this.yaw+=(Y-this.yaw)*k; this.pitch+=(P-this.pitch)*k; this.body.rotation.set(this.pitch,this.yaw,this.roll,'YXZ');
    if(st==='rope'){ /* turn around the hands, not the feet */ const q=2.0; this.body.position.set(0,q-Math.cos(this.pitch)*q,-Math.sin(this.pitch)*q); } else this.body.position.lerp(new T.Vector3(0,0,0),k);
    if(this.name==='run') this.cur.timeScale=.62+sim.v*.052; this.mx?.update(dt); this.g.updateMatrixWorld(true); this.cape?.update(dt,sim,vx,t);
  }
}
// a thin line of sunlight around her, so she stands out from the stone
export function rim(m,c){ m.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=pow(1.0-saturate(abs(dot(normalize(normal),normalize(vViewPosition)))),3.4)*${c};\n#include <opaque_fragment>`); }; m.customProgramCacheKey=()=>'rim'+c; }
// A small cloth simulation: 6 x 9 points hanging from her shoulders, blown back by the speed
class Cape{
  constructor(h){ this.h=h; const X=this.X=7,Y=this.Y=10; this.p=[]; this.q=[]; for(let i=0;i<X*Y;i++){ this.p.push(new T.Vector3(0,1.4,.1)); this.q.push(new T.Vector3(0,1.4,.1)); }
    const g=new T.BufferGeometry(); this.pos=new Float32Array(X*Y*3); g.setAttribute('position',new T.BufferAttribute(this.pos,3)); const col=new Float32Array(X*Y*3), a=new T.Color('#17745a'), b=new T.Color('#0a3f31'), gold=new T.Color('#d8a640'); const c=new T.Color(); for(let j=0;j<Y;j++) for(let i=0;i<X;i++){ c.copy(a).lerp(b,(i%2)*.55+j/Y*.2); if(j===Y-1) c.copy(gold); c.toArray(col,(j*X+i)*3); } g.setAttribute('color',new T.BufferAttribute(col,3)); const ix=[]; for(let j=0;j<Y-1;j++) for(let i=0;i<X-1;i++){ const o=j*X+i; ix.push(o,o+X,o+1,o+1,o+X,o+X+1); } g.setIndex(ix);
    this.mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,emissive:'#0a3326',emissiveIntensity:.35})); rim(this.mesh.material,'vec3(.34,.26,.14)'); this.mesh.castShadow=true; this.mesh.frustumCulled=false; this.first=true; this.acc=0; }
  update(dt,sim,vx,t){
    const {X,Y,p,q,h}=this, B=h.bones, o=h.g.position; if(!B.LeftArm) return; const L=B.LeftArm.getWorldPosition(new T.Vector3()).sub(o), R=B.RightArm.getWorldPosition(new T.Vector3()).sub(o), N=B.neck.getWorldPosition(new T.Vector3()).sub(o), H=B.Hips.getWorldPosition(new T.Vector3()).sub(o);
    const up=N.clone().sub(H).normalize(), side=R.clone().sub(L).normalize(), back=side.clone().cross(up).normalize(); if(back.z<0&&sim.state!=='dead') back.multiplyScalar(-1);
    const row=(i)=>{ const u=i/(X-1), e=Math.sin(u*Math.PI); return L.clone().lerp(R,.04+u*.92).lerp(N,e*.55).addScaledVector(back,.09+e*.05).addScaledVector(up,.03+e*.02); };
    const len=.125, wid=i=>1; if(this.first){ this.first=false; for(let j=0;j<Y;j++) for(let i=0;i<X;i++){ p[j*X+i].copy(row(i)).addScaledVector(back,j*.05).add(new T.Vector3(0,-j*len*.9,0)); q[j*X+i].copy(p[j*X+i]); } }
    const v=sim.state==='rope'?22:sim.state==='fight'?7:sim.dead?1:sim.state==='win'?3:sim.v; const steps=Math.max(1,Math.min(3,Math.round(dt/(1/90)))), sdt=Math.min(dt,1/20)/steps; const w0=Math.max(.06,R.distanceTo(L)*.92/(X-1));
    for(let k=0;k<steps;k++){ this.acc+=sdt; const T1=this.acc;
      for(let j=1;j<Y;j++) for(let i=0;i<X;i++){ const a=p[j*X+i],b=q[j*X+i]; const f=j/Y; const wz=v*1.9*(.75+.35*Math.sin(T1*9-j*.8+i*.5)), wy=v*(.42+.6*Math.sin(T1*12-j*1.0+i*.55))-(sim.vy||0)*(sim.state==='jump'?.25:0), wx=-vx*2.2+v*.55*Math.sin(T1*6.3-j*.55)+(i-(X-1)/2)*v*.10;
        const nx=a.x+(a.x-b.x)*.93+wx*sdt*sdt, ny=a.y+(a.y-b.y)*.93+(wy-9.8)*sdt*sdt*1.15, nz=a.z+(a.z-b.z)*.93+wz*sdt*sdt; b.copy(a); a.set(nx,ny,nz); }
      for(let i=0;i<X;i++) p[i].copy(row(i));
      for(let it=0;it<4;it++) for(let j=0;j<Y;j++) for(let i=0;i<X;i++){ const c=j*X+i; if(j<Y-1) link(p[c],p[c+X],len,j===0); if(i<X-1&&j>0) link(p[c],p[c+1],w0*(1+j*.10),false); }
      // keep it off her back and off the road
      for(let j=1;j<Y;j++) for(let i=0;i<X;i++){ const a=p[j*X+i]; const u=T.MathUtils.clamp((a.y-H.y)/Math.max(.2,N.y-H.y),-1,1); const cz=H.z+(N.z-H.z)*u, cx=H.x+(N.x-H.x)*u; const dx=a.x-cx,dz=a.z-cz,r=.21; const d=Math.hypot(dx,dz); if(d<r&&a.y>.2){ a.z=cz+Math.sqrt(Math.max(0,r*r-dx*dx)); } if(sim.h<.5&&a.y<.05) a.y=.05; } }
    for(let i=0;i<X*Y;i++) p[i].toArray(this.pos,i*3); this.mesh.position.copy(o); this.mesh.geometry.attributes.position.needsUpdate=true; this.mesh.geometry.computeVertexNormals(); }
  reset(){ this.first=true; }
}
function link(a,b,L,pin){ const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-5,k=(d-L)/d*(pin?1:.5); if(!pin){ a.x+=dx*k;a.y+=dy*k;a.z+=dz*k; } b.x-=dx*k;b.y-=dy*k;b.z-=dz*k; }
