// Puts the Blender pieces together into the level.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {LANE,WALL_X,groundY,ropeOf,CRYSTAL_S,buildLevel} from './level.js'; import {bendable,canvasTex} from './gfx.js';
const CH=40;
function rng(s){ return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export async function loadPieces(){
  const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/city.glb'); g.scene.updateMatrixWorld(true); const P={};
  g.scene.traverse(o=>{ if(!o.isMesh) return; let n=o; while(n.parent&&n.parent!==g.scene) n=n.parent; const G=o.geometry, N=G.attributes.position.count, pos=new Float32Array(N*3),nor=new Float32Array(N*3),uv=new Float32Array(N*2),col=new Float32Array(N);
    const v=new T.Vector3(), nm=new T.Matrix3().getNormalMatrix(o.matrixWorld), A=G.attributes;
    for(let i=0;i<N;i++){ v.fromBufferAttribute(A.position,i).applyMatrix4(o.matrixWorld).toArray(pos,i*3); v.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize().toArray(nor,i*3); uv[i*2]=A.uv.getX(i); uv[i*2+1]=A.uv.getY(i); col[i]=A.color?A.color.getX(i):1; }
    (P[n.name]||=[]).push({mat:o.material.name.replace(/\.\d+$/,''),pos,nor,uv,col,idx:Array.from(G.index.array)}); });
  return P; }
export function geoOf(parts,{tint=1}={}){ // one piece as its own geometry list
  return parts.map(p=>{ const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(p.pos,3)); g.setAttribute('normal',new T.BufferAttribute(p.nor,3)); g.setAttribute('uv',new T.BufferAttribute(p.uv,2)); const c=new Float32Array(p.col.length*3); for(let i=0;i<p.col.length;i++) c[i*3]=c[i*3+1]=c[i*3+2]=p.col[i]*tint; g.setAttribute('color',new T.BufferAttribute(c,3)); g.setIndex(p.idx); return {mat:p.mat,g}; }); }
export class World{
  constructor(P,M){
    this.P=P; this.M=M; this.group=new T.Group(); this.buf={}; this.meshes=[]; this.obMeshes=new Map(); this.lv=buildLevel(); this.build(); }
  // place a piece: x,s = where, y = height, ry = turn, sc = scale, mir = mirror left/right, fit = follow road height
  put(name,{x=0,s=0,y=null,ry=0,sx=1,sy=1,sz=1,mir=false,fit=false,tint=1,key=null,uvShift=0}){
    const parts=this.P[name]; if(!parts) throw new Error('piece '+name); const base=y??groundY(s); const c=Math.cos(ry), n=Math.sin(ry), mx=mir?-1:1; const ch=Math.floor(s/CH);
    for(const p of parts){ const k=(key??ch)+'|'+p.mat; const B=this.buf[k]||={ch:key??ch,mat:p.mat,pos:[],nor:[],uv:[],col:[],idx:[],n:0}; const o=B.n;
      for(let i=0;i<p.col.length;i++){ let X=p.pos[i*3]*sx*mx,Y=p.pos[i*3+1]*sy,Z=p.pos[i*3+2]*sz; const wx=x+X*c+Z*n, wz=-s-X*n+Z*c; const gy=fit?groundY(-wz):base; B.pos.push(wx,gy+Y,wz);
        const a=p.nor[i*3]*mx,b=p.nor[i*3+1],d=p.nor[i*3+2]; B.nor.push(a*c+d*n,b,-a*n+d*c); B.uv.push(p.uv[i*2]+uvShift,p.uv[i*2+1]); const q=p.col[i]*tint; B.col.push(q,q,q); }
      const I=p.idx; for(let i=0;i<I.length;i+=3) mir?B.idx.push(o+I[i],o+I[i+2],o+I[i+1]):B.idx.push(o+I[i],o+I[i+1],o+I[i+2]); B.n+=p.col.length; } }
  quad(mat,s,a,b,c,d,uv,shade=1){ const k=Math.floor(s/CH)+'|'+mat; const B=this.buf[k]||={ch:Math.floor(s/CH),mat,pos:[],nor:[],uv:[],col:[],idx:[],n:0}; const o=B.n; const n=new T.Vector3().crossVectors(new T.Vector3(...b).sub(new T.Vector3(...a)),new T.Vector3(...d).sub(new T.Vector3(...a))).normalize(); [a,b,c,d].forEach((p,i)=>{ B.pos.push(...p); B.nor.push(n.x,n.y,n.z); B.uv.push(...uv[i]); const q=Array.isArray(shade)?shade[i]:shade; B.col.push(q,q,q); }); B.idx.push(o,o+1,o+2,o,o+2,o+3); B.n+=4; }
  build(){
    const r=rng(11), lv=this.lv, pick=a=>a[Math.floor(r()*a.length)];
    // --- the road, cut where there are holes
    const cuts=[...lv.gaps.map(g=>[g.s0,g.s1]),...lv.smashes.filter(m=>m.kind==='gap').map(m=>[m.s0,m.s1,'brk'])].sort((a,b)=>a[0]-b[0]); let a=-20, after=false; const spans=[];
    for(const c of [...cuts,[962,963]]){ spans.push([a,c[0],after,c[2]!=='brk']); a=c[1]; after=c[2]!=='brk'; }
    for(const [s0,s1,b0,b1] of spans){ const n=Math.max(1,Math.round((s1-s0)/10)), k=(s1-s0)/n; for(let i=0;i<n;i++){ const nm=i===n-1&&b1?'road_end':i===0&&b0?'road_start':pick(['road_a','road_b','road_c']); this.put(nm,{s:s0+i*k,sz:k/10,fit:true,mir:nm!=='road_end'&&nm!=='road_start'&&r()<.5}); } }
    this.breaks=lv.smashes.map((m,i)=>m.kind==='gap'?{i,parts:this.single('road_b',{s:m.s0,sz:(m.s1-m.s0)/10,y:groundY(m.s0)})}:null).filter(Boolean);
    // the pit under a road that will break: dark walls and fire at the bottom, so the hole is impossible to miss
    this.pitGlow=[]; const gt=canvasTex(8,128,(x)=>{ const q=x.createLinearGradient(0,0,0,128); q.addColorStop(0,'rgba(210,20,0,0)'); q.addColorStop(.5,'rgba(225,35,0,.5)'); q.addColorStop(.85,'rgba(255,70,0,.95)'); q.addColorStop(1,'rgba(255,130,20,1)'); x.fillStyle=q; x.fillRect(0,0,8,128); }); const gmat=bendable(new T.MeshBasicMaterial({map:gt,transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide}),{fade:false});
    const pits=[...lv.smashes.map((m,i)=>({...m,i})).filter(m=>m.kind==='gap'),...lv.gaps.filter(g=>g.kind==='gap').map(g=>({s:(g.s0+g.s1)/2,s0:g.s0,s1:g.s1,i:-1}))];
    for(const m of pits){ const y=groundY(m.s), a=-m.s0+.25, b=-m.s1-.25, w=4.15, d=9, U=[[0,0],[1.6,0],[1.6,1.8],[0,1.8]], sh=[.05,.05,.34,.34]; const q=(...p)=>this.quad('wall',m.s,...p,U,sh);
      q([-w,y-d,a],[-w,y-d,b],[-w,y,b],[-w,y,a]); q([w,y-d,b],[w,y-d,a],[w,y,a],[w,y,b]); q([-w,y-d,b],[w,y-d,b],[w,y-.02,b],[-w,y-.02,b]); q([w,y-d,a],[-w,y-d,a],[-w,y-.02,a],[w,y-.02,a]);
      const f=new T.Mesh(new T.PlaneGeometry(w*2,m.s1-m.s0+.6),bendable(new T.MeshBasicMaterial({map:this.M.lava.emissiveMap,color:new T.Color(3.2,1.9,1.2),fog:false}),{fade:false})); f.rotation.x=-Math.PI/2; f.position.set(0,y-3.4,-m.s); const G=new T.Group(); for(const [z,h,dy] of [[b+.06,3.3,-1.75],[(a+b)/2,2.6,.2],[a-.3,1.7,.1]]){ const e=new T.Mesh(new T.PlaneGeometry(w*2,h),gmat); e.position.set(0,y+dy,z); G.add(e); } this.dyn(G,m.s0,m.s1); this.pitGlow.push({i:m.i,G,q:this.dyns[this.dyns.length-1]}); f.geometry.attributes.uv.array.forEach((v,i,A)=>{ A[i]=v*.45; }); this.dyn(f,m.s0,m.s1); }
    const real=lv.gaps.filter(g=>g.kind!=='gap').map(g=>[g.s0,g.s1]); const inGap=(s,pad=0)=>(pad?cuts:real).some(c=>s>c[0]-pad&&s<c[1]+pad);
    // --- supports under the high road and the bridge
    for(let s0=330;s0<690;s0+=10){ if(cuts.some(c=>s0+5>c[0]-2&&s0+5<c[1]+2)) continue; const c=cuts.find(c=>s0<c[1]+1.7&&s0+5>c[1]); const s=c?c[1]+1.7:s0; this.put('aqueduct',{s,sz:(s0+10-s)/10,y:groundY(s0+5)}); }
    for(let s=906;s<960;s+=10) this.put('aqueduct',{s,y:groundY(s+5)});
    // --- street sides
    const H=['house_a','house_b','house_c','house_d','house_e'], W={house_a:14,house_b:12,house_c:16,house_d:10,house_e:13};
    const street=(s0,s1,xf,hs=H)=>{ for(const sd of [-1,1]){ let s=s0,last=null; while(s<s1){ let h=pick(hs); while(h===last) h=pick(hs); last=h; const w=W[h]; const x=xf(s+w/2)+r()*1.0; this.put(h,{x:sd*x,s:s+w/2,mir:sd<0,uvShift:Math.floor(r()*5)/5,tint:.88+r()*.16});
          // deep foundation so holes look deep
          const z0=-s,z1=-(s+w),y=groundY(s); const q=sd<0?[[-x,y-34,z0],[-x,y-34,z1],[-x,y+.1,z1],[-x,y+.1,z0]]:[[x,y-34,z1],[x,y-34,z0],[x,y+.1,z0],[x,y+.1,z1]]; this.quad('wall',s,...q,[[0,0],[w/5,0],[w/5,7],[0,7]],[.12,.12,.8,.8]);
          if(r()<.55) this.put('banner',{x:sd*(x-.1),s:s+w/2+r()*3-1.5,y:groundY(s)+8.5+r()*3,mir:sd<0,sx:1.5,sy:1.1,sz:1.5});
          s+=w+(r()<.2?1.5:0); } } };
    const side=(s0,s1,xf)=>{ for(const sd of [-1,1]) for(let s=s0;s<s1;s+=5){ const e=Math.min(s+5,s1); if(inGap(s+.1)||inGap(e-.1)||inGap((s+e)/2)) continue; const x=xf(s)+1.5,y=groundY(s)-.08,y1=groundY(e)-.08; const A=[sd*4,y,-s],B=[sd*x,y,-s],C=[sd*x,y1,-e],D=[sd*4,y1,-e]; const u=p=>[p[0]/6.6,-p[2]/6.6]; const q=sd>0?[A,B,C,D]:[D,C,B,A]; this.quad('paving',s,...q,q.map(u),q.map(p=>Math.abs(p[0])>5?.55:.86)); } };
    const xs=s=>s<300?7.6+Math.sin(s*.021)*.9:7.6; street(-20,330,xs); side(-20,330,xs);
    for(let s=20;s<322;s+=17+r()*12){ if(inGap(s,3)) continue; const sd=r()<.5?-1:1; const t=pick(['column_broken','debris_a','debris_b','column_tall','debris_a']); this.put(t,{x:sd*(5.6+r()*.6),s,ry:r()*6,sx:.8,sz:.8}); }
    // plaza of kings: wide open, statues on both sides
    const xp=s=>17+Math.sin(s*.05)*2; street(690,868,xp); side(686,870,xp);
    for(let s=698,i=0;s<866;s+=21,i++) for(const sd of [-1,1]){ if(inGap(s,4)) continue; if((i+(sd>0?1:0))%2) this.put('statue',{x:sd*9.4,s,ry:sd*-.35+Math.PI*0,sy:1.05}); else this.put('colonnade',{x:sd*7.6,s:s-4}); if(r()<.7) this.put(pick(['debris_a','debris_b']),{x:sd*(5.8+r()*3),s:s+8,ry:r()*6}); }
    // the high road: no houses close by, columns on the edge, city roofs far below
    for(let s=372;s<640;s+=16) for(const sd of [-1,1]) if(!inGap(s,3)&&r()<.62) this.put(pick(['column_broken','column_tall']),{x:sd*4.35,s,sx:.62,sz:.62,sy:.7+r()*.3});
    for(let s=330;s<700;s+=54) for(const sd of [-1,1]) this.put('far_block',{x:sd*(13+r()*4),s:s+26,y:-14-r()*5,mir:sd<0,tint:.9});
    // the last bridge
    for(let s=908;s<956;s+=12) for(const sd of [-1,1]) this.put('column_tall',{x:sd*4.4,s,sx:.7,sz:.7,sy:.95});
    // skyline on both sides
    for(let s=-10;s<900;s+=54) for(const sd of [-1,1]){ if(s<320||s>690) this.put('far_block',{x:sd*(s>690?34:24),s:s+26,y:s>690?0:0,mir:sd<0,tint:.92}); }
    for(let s=40;s<940;s+=47) for(const sd of [-1,1]) if(r()<.75) this.put(pick(['tower_a','tower_b','tower_c']),{x:sd*(26+r()*34),s:s+r()*20,y:-4});
    // --- wall runs and ropes
    const chev=canvasTex(128,128,(x)=>{ x.strokeStyle='#ffd27a'; x.lineWidth=17; x.lineJoin='round'; x.shadowColor='#ffb040'; x.shadowBlur=14; x.beginPath(); x.moveTo(38,18); x.lineTo(88,64); x.lineTo(38,110); x.stroke(); }); chev.wrapS=chev.wrapT=T.RepeatWrapping; this.chev=chev;
    const gm=bendable(new T.MeshBasicMaterial({map:chev,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:'#ffcf80',fog:false}),{fade:false}); this.glowMat=gm;
    this.ropes=[];
    for(const g of lv.gaps){
      if(g.kind==='wall'){ const n=Math.ceil((g.s1-g.s0+7)/5); for(let i=0;i<n;i++) this.put('runwall',{x:g.side*WALL_X,s:g.s0-3.5+i*5,y:groundY(g.s0),mir:g.side<0,uvShift:0});
        const len=g.s1-g.s0+2, pg=new T.PlaneGeometry(len,1.25,24,1); const m=new T.Mesh(pg,gm); const uv=pg.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)*len/2.2*(g.side>0?1:-1)); m.position.set(g.side*(WALL_X-.09),groundY(g.s0)+1.95,-(g.s0+g.s1)/2); m.rotation.y=-g.side*Math.PI/2; this.dyn(m,g.s0,g.s1); }
      if(g.kind==='rope'){ const R=ropeOf(g), y=groundY(g.s0); this.put('ropeframe',{s:R.mid,y:R.py-16.0});
        const rope=new T.Group(); const seg=new T.Mesh(new T.CylinderGeometry(.075,.075,R.L-1.0,6),bendable(new T.MeshStandardMaterial({color:'#b58a55',roughness:1}),{fade:false})); seg.position.y=-(R.L-1.0)/2; const ring=new T.Mesh(new T.TorusGeometry(.36,.075,8,20),bendable(new T.MeshStandardMaterial({color:'#ffd77a',emissive:'#ff9010',emissiveIntensity:.55,roughness:.4,metalness:.4}),{fade:false})); ring.position.y=-R.L+.62; rope.add(seg,ring); rope.position.set(0,R.py,-R.mid); this.dyn(rope,g.s0,g.s1); this.ropes.push({g,R,rope,th:R.a,w:0}); }
    }
    // arrows on the ground before each wall run
    for(const g of lv.gaps) if(g.kind==='wall'){ const pg=new T.PlaneGeometry(1.5,9,1,6); const uv=pg.attributes.uv; for(let i=0;i<uv.count;i++){ const u=uv.getX(i),v=uv.getY(i); uv.setXY(i,v*4.2,u); } const m=new T.Mesh(pg,gm); m.rotation.x=-Math.PI/2; m.position.set(g.side*LANE,groundY(g.s0)+.06,-(g.s0-6)); this.dyn(m,g.s0-12,g.s0); }
    // --- obstacles that stand still go straight into the stone of the street
    for(const o of lv.obs){ if(o.smash!=null||o.topple!=null) continue; const y=groundY(o.s), k=o.s; const once=o.row&&o.lane!==0; const R=(n)=>r()*n;
      if(o.look==='column') { if(!once) this.put('ob_column',{s:k,ry:R(.1)-.05}); }
      else if(o.look==='gate'){ if(!once) this.put('ob_gate',{s:k,mir:r()<.5}); }
      else if(o.look==='spike'){ if(!once) this.put('ob_spike',{s:k,y:y-.0}); }
      else if(o.look==='lava'){ if(!once) this.lavaCrack(o); }
      else if(o.look==='rock') this.put(o.type==='low'?'ob_rocklow':'ob_rock',{x:o.x,s:k,ry:R(6)});
      else if(o.type==='tall') this.put(r()<.35?'ob_tall2':'ob_tall',{x:o.x,s:k,ry:(r()-.5)*.25,mir:r()<.5});
      else if(o.type==='low') this.put('ob_low',{x:o.x,s:k});
      else if(o.type==='bar') this.put('ob_bar',{x:o.x,s:k}); }
    // --- turn everything into meshes, one per 40 m and stone type
    for(const k in this.buf){ const B=this.buf[k]; const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(B.pos,3)); g.setAttribute('normal',new T.Float32BufferAttribute(B.nor,3)); g.setAttribute('uv',new T.Float32BufferAttribute(B.uv,2)); g.setAttribute('color',new T.Float32BufferAttribute(B.col,3)); g.setIndex(B.idx); const m=new T.Mesh(g,this.M[B.mat]); m.castShadow=B.mat!=='cloth'; m.receiveShadow=true; m.frustumCulled=false; m.matrixAutoUpdate=false; this.group.add(m); this.meshes.push({m,cs:m.castShadow,s0:B.ch*CH-30,s1:B.ch*CH+CH+30}); }
    this.tris=Object.values(this.buf).reduce((a,b)=>a+b.idx.length/3,0); this.buf=null;
    // --- the giant's arm: turns around the shoulder
    this.arm=new T.Group(); this.arm.position.set(0,90,-1215); for(const n of ['arm_1','arm_2','arm_3']) for(const q of geoOf(this.P[n])){ const m=new T.Mesh(q.g,this.M.arm); m.position.set(0,-90,1215); m.receiveShadow=true; m.castShadow=false; m.frustumCulled=false; this.arm.add(m); } this.group.add(this.arm); this.arm.visible=false;
    this.crystal=new T.Group(); for(const q of geoOf(this.P.crystal)){ const m=new T.Mesh(q.g,this.M.crystal); m.castShadow=true; this.crystal.add(m); } this.crystal.position.set(0,90,-CRYSTAL_S); this.group.add(this.crystal);
    // --- falling and moving pieces
    this.smashOb=lv.smashes.map((m)=>{ if(m.kind==='gap') return null; return m.lanes.map(l=>{ const g=this.single('ob_rubble',{x:l*LANE,s:m.s,ry:r()*6}); g.visible=false; return g; }); });
    this.topples=lv.topples.map(t=>{ const g=this.single('column_fall',{x:-t.side*0+t.side*4.9,s:t.s}); return g; });
    this.fist=this.single('fistarm',{s:0,y:0}); this.fist.traverse(o=>{ if(o.isMesh) o.material=this.M.arm; }); this.fist.visible=false;
  }
  lavaCrack(o){ const g=new T.PlaneGeometry(11,o.s1-o.s0+.8,22,3); g.rotateX(-Math.PI/2); const p=g.attributes.position; const n=(x)=>Math.sin(x*1.7+o.s)*.35+Math.sin(x*4.1)*.18; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); p.setXYZ(i,x,groundY(o.s-z)+.1-Math.max(0,Math.abs(x)-4)*.22,z+n(x)); } const t=this.lavaTex||=canvasTex(512,64,(x,w,h)=>{ const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,'rgba(20,8,4,0)'); gr.addColorStop(.16,'rgba(30,10,4,1)'); gr.addColorStop(.3,'#ff5a10'); gr.addColorStop(.5,'#ffd76a'); gr.addColorStop(.7,'#ff5a10'); gr.addColorStop(.84,'rgba(30,10,4,1)'); gr.addColorStop(1,'rgba(20,8,4,0)'); x.fillStyle=gr; x.fillRect(0,0,w,h); x.globalCompositeOperation='source-atop'; for(let i=0;i<150;i++){ x.fillStyle=`rgba(${90+Math.random()*70|0},24,5,${.18+Math.random()*.3})`; const a=Math.random()*w,b=h*.5+(Math.random()-.5)*h*.62,q=2+Math.random()*5; x.beginPath(); for(let j=0;j<6;j++) x.lineTo(a+Math.cos(j*1.05)*q*(1+Math.random()*.9),b+Math.sin(j*1.05)*q*.6); x.fill(); } });
    const m=new T.Mesh(g,this.lavaMat||=bendable(new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-300}))); m.position.set(0,0,-o.s); this.dyn(m,o.s,o.s); }
  single(name,{x=0,s=0,y=null,ry=0,sz=1}){ const g=new T.Group(); for(const q of geoOf(this.P[name])){ const m=new T.Mesh(q.g,this.M[q.mat]); m.castShadow=true; m.receiveShadow=true; m.frustumCulled=false; g.add(m); } g.position.set(x,y??groundY(s),-s); g.rotation.y=ry; g.scale.z=sz; g.userData={x,y:g.position.y,z:-s,ry}; this.group.add(g); return g; }
  dyn(m,s0,s1){ m.traverse(o=>{o.frustumCulled=false;}); this.group.add(m); (this.dyns||=[]).push({m,s0,s1}); }
  update(s,t,armDown=true){ for(const q of this.meshes){ q.m.visible=q.s1>s-14&&q.s0<s+(s>930?60:250)&&(armDown||q.s0<929); q.m.castShadow=q.cs&&q.s0<s+34; } for(const q of this.dyns) q.m.visible=q.s1>s-14&&q.s0<s+150&&(armDown||q.s0<962); this.chev.offset.x=-t*1.6; }
}
