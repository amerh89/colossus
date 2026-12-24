// The stone giant: walks beside the city, slams the road, and lays down its arm at the end.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {noBendFog,bendAt,canvasTex} from './gfx.js'; import {LANE,LV,CRYSTAL_S,groundY} from './level.js';
const K=66; const V=()=>new T.Vector3();
export class Giant{
  constructor(world){ this.w=world; this.g=new T.Group(); this.ahead=300; this.x=40; this.yaw=0; this.shakeT=0; this.lookK=0; }
  async load(){ const r=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/giant.glb'); this.g.add(r.scene); this.g.scale.setScalar(K); this.b={}; r.scene.traverse(o=>{ if(o.isBone) this.b[o.name]=o; if(o.isMesh){ o.frustumCulled=false; const m=o.material; m.metalness=0; m.metalnessMap=null; m.roughness=.95; m.emissiveIntensity=2.4; m.color.set('#d9b28c'); m.emissive.set('#ff4c0a'); noBendFog(m,.40); this.mat=m; } });
    this.mx=new T.AnimationMixer(r.scene); const A=Object.fromEntries(r.animations.map(c=>[c.name,c])); this.act={walk:this.mx.clipAction(A.Slow_Orc_Walk),slam:this.mx.clipAction(A.Charged_Ground_Slam),scream:this.mx.clipAction(A.Zombie_Scream),idle:this.mx.clipAction(A.Idle)}; for(const n of ['slam','scream']){ this.act[n].setLoop(T.LoopOnce); this.act[n].clampWhenFinished=true; } this.act.walk.timeScale=.62; this.act.idle.timeScale=.25; this.play('walk',0); }
  // where he stands and walks in each level
  cfg(){ return ({1:{finS:838,far:300,near:190,x:40,nx:66},2:{finS:900,far:250,near:165,x:52,nx:66,y:-24,fin:[-3,-30,128]},3:{finS:985,far:205,near:165,x:50,nx:50,y:-40,fin:[36,-62,112]},4:{hide:true,finS:1e9,far:300,near:300,x:0,nx:0}})[LV.id]; }
  play(n,f=.4,at=0){ const a=this.act[n]; if(this.cur===a&&n!=='slam'&&n!=='scream') return; a.reset(); a.time=at; a.play(); if(this.cur&&this.cur!==a&&f) this.cur.crossFadeTo(a,f,false); else if(this.cur&&this.cur!==a) this.cur.stop(); this.cur=a; this.name=n; }
  reset(){ this.g.visible=true; this.lookAt=null; this.smash=null; this.fin=false; this.hurt=0; this.play('walk',0); this.act.walk.time=1; this.c=this.cfg(); this.ahead=this.c.far; this.x=this.c.x; this.push=0; this.w.fist.visible=false; if(this.w.arm) this.w.arm.visible=false; this.b.RightArm.scale.setScalar(1); for(const q of this.beams||[]) q.visible=false; this.beam=null; }
  startSmash(m){ if(m.kind==='beam'){ this.beam=m; return; } this.smash=m; this.play('slam',.25,1.02); }
  scream(){ this.play('scream',.3); }
  update(sim,dt,t,fx){
    const W=this.w; const s=sim.s; if(this.c.hide&&!W.epi){ this.g.visible=false; W.fist.visible=false; return; } this.g.visible=true;
    // the last picture of level 4: she stands on his hand and he looks at her
    if(W.epi){ this.epT=(this.epT||0)+dt; if(this.name!=='idle') this.play('idle',0); this.mx.update(dt); this.act.idle.time=1.82+.07*Math.sin(t*.5); this.mx.update(0); const E=W.epi, P=this.g.position; this.g.rotation.y=-.05; this.lookAt=new T.Vector3(E.x,E.y+2,E.z+3); this.head(sim); P.x+=E.x+7-this.headPos.x; P.y+=E.y+9-this.headPos.y; P.z+=E.z-78-this.headPos.z; this.head(sim); this.mat.emissive.set('#ffb040'); this.mat.emissiveIntensity=1.7+.3*Math.sin(t*1.6); return; } this.epT=0;
    const c=this.c; if(s>c.finS&&!this.fin){ this.fin=true; this.play('idle',.6); }
    const B=this.b, P=this.g.position;
    if(this.fin){ // stands in the valley at the end of the bridge, right arm raised
      this.yaw+=(0-this.yaw)*Math.min(1,dt*3); this.g.rotation.y=-.06; this.lookK=1; if(c.fin){ this.push=Math.max(0,this.push+(sim.state==='win'?dt:0)); const u=T.MathUtils.smoothstep(this.push,.5,4.5)*(LV.id===2?1:0); const z=-(CRYSTAL_S+c.fin[2]+u*70), [bx,by]=bendAt(z); P.set(c.fin[0]+bx*.5,c.fin[1]-u*34+by*.4,z); }
    } else {
      const near=this.smash&&this.smash.t<2.4; const wantA=near?c.near:c.far, wantX=near?c.nx:c.x+Math.sin(t*.22)*9; const k=1-Math.exp(-dt*1.5); this.ahead+=(wantA-this.ahead)*k; this.x+=(wantX-this.x)*k; const z=-(s+this.ahead);
      P.set(this.x,c.y??(-6+Math.max(-8,groundY(s)*.4)),z); const [bx,by]=bendAt(z); P.x+=bx*.75; P.y+=by*.55; this.g.rotation.y=Math.atan2(-(this.x),this.ahead)*.9; }
    if(this.name==='slam'&&this.act.slam.time>2.7) this.play('walk',.7); if(this.name==='scream'&&this.act.scream.time>2.7) this.play(this.fin?'idle':'walk',.7);
    this.mx.update(dt);
    if(this.fin&&this.name==='idle'){ this.act.idle.time=1.82+.07*Math.sin(t*.5); this.mx.update(0); } if(this.fin&&!LV.arm){ this.head(sim); this.fist(sim,dt); } else if(this.fin){ B.RightArm.scale.setScalar(.001); this.g.updateMatrixWorld(true); const sh=B.RightArm.getWorldPosition(V()); P.x+=(13-sh.x); P.y+=(95-sh.y); P.z+=(-1256-sh.z); this.head(sim); this.arm(sim,dt,t); } else { B.RightArm.scale.setScalar(near01(this.smash)); this.head(sim); this.fist(sim,dt); }
    this.eyes(sim,dt,t); if(LV.id===3){ const w=this.calm=sim.state==='win'?Math.min(1,(this.calm||0)+dt*.3):0; this.mat.emissive.set('#ff4c0a').lerp(this.cool||=new T.Color('#ffd24a'),w); } else this.mat.emissive.set('#ff4c0a'); this.mat.emissiveIntensity=(LV.night?2.7:1.9)+Math.sin(t*2.1)*.4+(this.hurt||0)*3; if(this.hurt>0) this.hurt=Math.max(0,this.hurt-dt*.5);
  }
  // two burning beams from his eyes to the road
  eyes(sim,dt,t){ const m=this.beam; if(!this.beams){ const tx=canvasTex(8,64,(x)=>{ const g=x.createLinearGradient(0,0,0,64); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(1,'rgba(255,255,255,.75)'); x.fillStyle=g; x.fillRect(0,0,8,64); }); this.beams=[0,1,2,3].map(i=>{ const o=new T.Mesh(new T.CylinderGeometry(i<2?.5:1.2,i<2?1.0:2.6,1,14,1,true),new T.MeshBasicMaterial({map:tx,color:i<2?new T.Color(4.5,2.2,.8):new T.Color(1.6,.45,.08),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false})); o.frustumCulled=false; o.renderOrder=4; this.g.parent.add(o); return o; }); }
    const on=m&&m.t>.05&&m.t<1.5&&this.headPos; for(const b of this.beams) b.visible=!!on; if(!on) return; const a=m.t, k=a<1?.16+.22*Math.max(0,a-.4)/.6:1-Math.max(0,a-1.2)/.3; const hz=-(m.s+(a<1?(1-a)*(1-a)*16:0)), [bx,by]=bendAt(hz), lx=m.lanes.map(l=>l*LANE); const q=this.b.Head.getWorldQuaternion(new T.Quaternion()), side=new T.Vector3(1,0,0).applyQuaternion(q), f=new T.Vector3(0,0,1).applyQuaternion(q), up=new T.Vector3(0,1,0).applyQuaternion(q);
    this.beams.forEach((b,i)=>{ const e=i%2, E=this.headPos.clone().addScaledVector(side,(e?1:-1)*2.0).addScaledVector(f,6.2).addScaledVector(up,5.2); const tx=lx.length>1?lx[e]:lx[0]+(e?.35:-.35); const Tg=new T.Vector3(tx+bx,groundY(m.s)+by,hz); const d=Tg.clone().sub(E), L=d.length(); b.position.copy(E).addScaledVector(d,.5); b.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d.normalize()); const w=(a>=1?1.25:.42)*(1+.08*Math.sin(t*60+i)); b.scale.set(w,L,w); b.material.opacity=k*(i<2?.9:.5); }); }
  head(sim){ // eyes follow the hero
    const h=this.b.Head; if(!h) return; this.g.updateMatrixWorld(true); const hp=h.getWorldPosition(V()); this.headPos=hp.clone(); const to=(this.lookAt||new T.Vector3(sim.x,groundY(sim.s)+1,-sim.s)).clone().sub(hp).normalize(); const q=h.getWorldQuaternion(new T.Quaternion()); const f=new T.Vector3(0,0,1).applyQuaternion(q); const d=new T.Quaternion().setFromUnitVectors(f,to); const id=new T.Quaternion(); const ang=id.angleTo(d); d.slerp(id,1-Math.min(.75,.75*Math.min(1,.9/Math.max(.01,ang)))); const pw=h.parent.getWorldQuaternion(new T.Quaternion()); h.quaternion.copy(pw.invert().multiply(d.multiply(q))); }
  fist(sim,dt){ const F=this.w.fist, m=this.smash; if(!m||m.t>2.6||m.t<.25){ F.visible=false; return; } F.visible=true;
    const hx=m.lanes.reduce((a,b)=>a+b,0)/m.lanes.length*LANE, hy=groundY(m.s), hz=-m.s; const [bx,by]=bendAt(hz); const tgt=new T.Vector3(hx+bx,hy+by,hz); const up=new T.Vector3(hx+52,hy+118,hz-34);
    const a=m.t; let k; if(a<1) { const u=(a-.25)/.75; k=1-u*u*u*u; } else if(a<1.45) k=0; else { const u=Math.min(1,(a-1.45)/1.0); k=u*u; }
    F.position.copy(tgt).lerp(up,k); const dir=new T.Vector3(46,95,-40).normalize(); F.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir); F.scale.setScalar(.82); }
  arm(sim,dt,t){ const A=this.w.arm; A.visible=true; let r; const a=sim.armT; if(a<0) r=1.18+Math.sin(t*.7)*.03; else if(a<.5) r=1.18+.12*Math.sin(a/.5*Math.PI*.5); else if(a<1.55){ const u=(a-.5)/1.05; r=1.3*(1-Math.pow(u,2.4)); } else { const u=a-1.55; r=Math.max(0,Math.exp(-u*5)*.02*Math.abs(Math.sin(u*14))); } A.rotation.set(-r,0,Math.min(.42,r*.36),'ZXY'); A.position.x=9*Math.min(1,r); }
}
const near01=m=>(m&&m.t>.3&&m.t<2.4)?.001:1;
