import * as T from 'three';
import {Sim,bot} from './sim.js'; import {groundY,slope,PLACES,CRYSTAL_S,LANE} from './level.js';
import {bendable,makeRenderer,loadTextures,makeMaterials,makeSky,bend,FOG,canvasTex,softDot} from './gfx.js'; import {World,loadPieces} from './world.js'; import {Hero} from './hero.js'; import {Giant} from './giant.js'; import {FX} from './fx.js'; import {Audio} from './audio.js';
const $=i=>document.getElementById(i), Q=new URLSearchParams(location.search), TEST=Q.has('test');
const store={get:k=>{try{return localStorage.getItem(k);}catch{return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch{}}};
const audio=new Audio(); let done=0; const TOTAL=10+21+3; const step=()=>{ done++; $('load').firstChild.style.width=Math.min(100,done/TOTAL*100)+'%'; };
const R=makeRenderer($('c')), scene=new T.Scene(), cam=new T.PerspectiveCamera(64,1,.2,3000); scene.fog=new T.FogExp2(FOG,.0052); scene.background=new T.Color('#c8803c');
// --- light: low golden sun ahead, soft warm sky
scene.add(new T.HemisphereLight('#ffe0c2','#6d5862',1.75)); const sun=new T.DirectionalLight('#ffd09a',3.5); const SD=new T.Vector3(-.42,.78,-.46).normalize(); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-15,right:15,top:34,bottom:-16,near:1,far:110}); sun.shadow.bias=-.0012; sun.shadow.normalBias=.05; sun.shadow.intensity=.82; scene.add(sun,sun.target);
const fill=new T.DirectionalLight('#ffe6c8',1.15); fill.position.set(.4,.6,1); scene.add(fill);
let hazeM,world,hero,giant,fx,coinM,coinG,sky,sunS,crystalGlow,P,M; let state='title', camT=0, t=0, slow=1, raf=0, last=0; const D=new T.Object3D();
const sim=new Sim((n,d)=>on(n,d)); window.__sim=sim;

async function boot(){
  const [tex]=await Promise.all([loadTextures(step),audio.load(step),loadPieces().then(p=>{P=p;step();}),(async()=>{ hero=new Hero(); scene.add(hero.g); await hero.load(); if(hero.cape) scene.add(hero.cape.mesh); step(); })()]);
  M=makeMaterials(tex); world=new World(P,M); scene.add(world.group); giant=new Giant(world); await giant.load(); step(); scene.add(giant.g); fx=new FX(scene,P,M); fx.cam=cam.position; sky=makeSky(tex); scene.add(sky);
  { const g=new T.CylinderGeometry(1300,1300,340,40,1,true); hazeM=new T.Mesh(g,new T.MeshBasicMaterial({map:canvasTex(4,256,(x)=>{ const q=x.createLinearGradient(0,0,0,256); q.addColorStop(0,'rgba(255,255,255,0)'); q.addColorStop(.42,'rgba(255,255,255,.55)'); q.addColorStop(.62,'rgba(255,255,255,1)'); q.addColorStop(1,'rgba(255,255,255,1)'); x.fillStyle=q; x.fillRect(0,0,4,256); }),color:FOG,transparent:true,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false})); hazeM.renderOrder=-9; hazeM.frustumCulled=false; scene.add(hazeM);
    const fl=new T.Mesh(new T.CircleGeometry(1290,40),new T.MeshBasicMaterial({color:FOG,fog:false,toneMapped:false})); fl.rotation.x=-Math.PI/2; fl.renderOrder=-8; fl.frustumCulled=false; scene.add(fl); hazeM.userData.fl=fl; }
  sunS=new T.Sprite(new T.SpriteMaterial({map:softDot(),color:'#ffcf80',blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55,fog:false})); sunS.scale.setScalar(620); scene.add(sunS);
  crystalGlow=new T.Sprite(new T.SpriteMaterial({map:softDot(),color:'#a040ff',blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.6,fog:false})); crystalGlow.scale.setScalar(20); world.crystal.add(crystalGlow); crystalGlow.position.y=3.5;
  // coins: thick disc with a raised rim and a small square hole look
  coinG=new T.LatheGeometry([[0,-.035],[.27,-.035],[.29,-.075],[.38,-.075],[.4,-.05],[.4,.05],[.38,.075],[.29,.075],[.27,.035],[0,.035]].map(p=>new T.Vector2(...p)),20); coinG.rotateX(Math.PI/2); { const p=coinG.attributes.position,c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const r=Math.hypot(p.getX(i),p.getY(i)), k=r>.285?1.25:.62; c[i*3]=k; c[i*3+1]=k*(r>.285?1.02:.8); c[i*3+2]=k*(r>.285?1:.5); } coinG.setAttribute('color',new T.BufferAttribute(c,3)); }
  coinM=new T.InstancedMesh(coinG,bendable(new T.MeshStandardMaterial({color:'#e8920c',metalness:.55,roughness:.3,emissive:'#c85a00',emissiveIntensity:.5,vertexColors:true}),{fade:false}),110); coinM.frustumCulled=false; scene.add(coinM);
  // small sky reflection so gold and leather shine
  const pm=new T.PMREMGenerator(R), es=new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(50,16,8),new T.MeshBasicMaterial({color:'#b87840',side:T.BackSide}))); const eb=(c,x,y,z,s)=>{ const m=new T.Mesh(new T.SphereGeometry(s,8,8),new T.MeshBasicMaterial({color:c})); m.position.set(x,y,z); es.add(m); }; eb(new T.Color(9,6,3),-16,22,-30,8); eb(new T.Color(1.6,1.2,.9),0,34,20,14); const env=pm.fromScene(es,.04).texture; for(const m of [coinM.material,hero.mat,M.crystal]) if(m){ m.envMap=env; m.envMapIntensity=.55; } coinM.material.envMapIntensity=1.2;
  resize(); addEventListener('resize',resize); reset(0,true); place(0); frame(0,true); R.compile(scene,cam);
  $('go').disabled=false; $('go').textContent='Run'; $('load').style.visibility='hidden'; labels(); document.title='Colossus';
  if(TEST){ window.__g={groundY,sim,step:(dt)=>tickAll(dt),draw,play,bot,cam,world,giant,hero,R,fx,audio,scene,setState:s=>state=s}; window.__ready=true; if(Q.get('auto')) play(); } else loop(performance.now()); }
function labels(){ const s=audio.on?'Sound on':'Sound off'; $('snd').textContent=$('snd2').textContent=s; const b=+store.get('col_best')||0; $('best').textContent=b?`Best ${b.toLocaleString('en')}`:''; }
let dpr=Math.min(2,devicePixelRatio||1);
function resize(){ const w=innerWidth,h=innerHeight; R.setPixelRatio(TEST?+(Q.get('dpr')||1):dpr); R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); fx&&(fx.dust.m.uniforms.scale.value=fx.spark.m.uniforms.scale.value=h*R.getPixelRatio()*.8); }
function reset(cp,fresh){ sim.reset(cp,fresh); hero.cape?.reset(); hero.px=undefined; giant.reset(); world.crystal.visible=true; world.arm.rotation.set(0,0,0); world.arm.position.x=0; for(const b of world.breaks){ b.parts.visible=true; b.parts.position.y=b.parts.userData.y; b.parts.rotation.set(0,0,0); b.vy=0; b.parts.visible=sim.lv.smashes[b.i].t<1; } world.smashOb.forEach((g,i)=>g?.forEach(x=>x.visible=sim.lv.smashes[i].t>=1)); world.topples.forEach((g,i)=>{ g.rotation.set(0,0,sim.lv.topples[i].t>=1?sim.lv.topples[i].side*Math.PI/2:0); }); for(const r of world.ropes){ r.th=r.R.a; r.w=0; } slow=1; camS=null; tEnd=0; ui.reset(); }
function play(){ audio.unlock(); $('title').classList.add('off'); $('hud').classList.remove('off'); reset(0,true); state='run'; camT=0; hero.play('run',.15); audio.music('music_run',.5); setTimeout(()=>state==='run'&&audio.voice('v_start'),1300); ui.place(PLACES[0].name); }
function again(cp){ audio.unlock(); for(const p of ['dead','paused','win']) $(p).classList.add('off'); $('hud').classList.remove('off'); reset(cp,cp===0); state='run'; camT=9; hero.play('run',0); audio.music(sim.s>940?'music_arm':'music_run',.25); audio.duck(1,.05); $('flash').style.background='#1b0f07'; flash=.75; }
let flash=0, tEnd=0, camS=null, stepA=0, stepN=0;
const ui={ shown:0,co:0,mu:1, reset(){ $('hint').classList.remove('on'); $('strike').classList.remove('on'); this.hintTo=0; this.np=PLACES.findIndex(p=>p.s>sim.s+5); if(this.np<0) this.np=99; $('mult').classList.toggle('on',sim.mult>1); $('mult').textContent='x'+sim.mult; },
  pop(label,p){ const e=document.createElement('div'); e.textContent=label; const b=document.createElement('b'); b.textContent='+'+p; e.append(b); const c=$('pops'); while(c.children.length>1) c.firstChild.remove(); c.append(e); setTimeout(()=>e.remove(),1100); },
  place(n){ $('place').firstChild.textContent=n; $('place').classList.add('on'); clearTimeout(this.pt); this.pt=setTimeout(()=>$('place').classList.remove('on'),2100); },
  hint(h){ $('hint').querySelector('.sw').dataset.act=h.act; $('hint').querySelector('p').textContent=h.text; $('hint').classList.add('on'); this.hintTo=t+2.6; },
  tick(){ const s=Math.round(sim.score); if(s!==this.shown){ this.shown=s; $('score').textContent=s.toLocaleString('en'); } if(sim.coins!==this.co){ this.co=sim.coins; $('coins').textContent=sim.coins; } $('fill').style.width=Math.min(100,sim.s/CRYSTAL_S*100)+'%'; if(this.hintTo&&t>this.hintTo){ this.hintTo=0; $('hint').classList.remove('on'); } if(this.np<PLACES.length&&sim.s>PLACES[this.np].s){ this.place(PLACES[this.np].name); this.np++; } } };
const place=()=>{};
// ---------- what happens on each event of the run ----------
function on(n,d){ if(!hero||!world) return; const x=sim.x,y=groundY(sim.s)+sim.h,z=-sim.s;
  switch(n){
    case 'jump': hero.play((this_j=!this_j)?'jump':'jump2',.07,1.12); audio.play('jump',{v:.5,r:.95+Math.random()*.15}); fx.puff(x,y,z,5,.7); break;
    case 'land': if(sim.state==='run'&&!sim.buf) hero.play('run',.1); audio.play('step2',{v:.6,r:.75}); fx.puff(x,y,z,8,.9); kick=.16; break;
    case 'slide': hero.play('slide',.07,1.0); audio.play('slide',{v:.8}); break;
    case 'slideEnd': hero.play('run',.14); break;
    case 'lane': audio.play('jump',{v:.2,r:1.5}); break; case 'edge': break;
    case 'wall': hero.play('run',.1); audio.play('jump',{v:.5,r:.8}); hint0(); break;
    case 'leaveWall': hero.play('jump',.08,1.0); audio.play('jump',{v:.6}); break;
    case 'rope': hero.play('swing',.1,.62); audio.play('rope',{v:1}); hint0(); if(!store.get('col_rel')){ ui.hint({act:'up',text:'Swipe up at the end of the swing for a bonus'}); } break;
    case 'release': hero.play('jump2',.1,.9); audio.play('jump',{v:.8,r:.85}); if(d){ store.set('col_rel','1'); audio.play('win',{v:.25,r:1.6}); slow=.55; } hint0(); break;
    case 'coin': { const h=groundY(d.s)+d.h; fx.coin(d.x,h,-d.s); coinRun=(t-coinT<.45)?Math.min(12,coinRun+1):0; coinT=t; audio.play('coin',{v:.33,r:1+coinRun*.045}); break; }
    case 'bonus': ui.pop(d.label,d.p); break; case 'mult': $('mult').textContent='x'+d; $('mult').classList.add('on','pop'); setTimeout(()=>$('mult').classList.remove('pop'),160); break;
    case 'hint': if((+store.get('col_wins')||0)<2) ui.hint(d); break; case 'input': if(ui.hintTo&&ui.hintTo-t<2.1) hint0(); break;
    case 'stumble': audio.play('hit',{v:.6,r:1.2}); fx.shake(.35); fx.puff(x,y+.6,z-.5,8); $('mult').classList.remove('on'); break;
    case 'die': state='dead'; tEnd=t; slow=.35; audio.duck(.25); if(d.how==='fall'){ hero.play('fall',.12,.8); audio.play('hit',{v:.35,r:.6,at:.6}); } else { hero.play('hit',.05,1.1); audio.play('hit',{v:1.1}); fx.shake(.6); fx.puff(x,y+.8,z-.7,14,1.2); if(d.how==='lava') for(let i=0;i<30;i++) fx.spark.add(x,y,z,(Math.random()-.5)*5,Math.random()*9,(Math.random()-.5)*5,.8,.3,.03,fx.fire,1,14); } break;
    case 'smashStart': giant.startSmash(d); if(!woke&&sim.s<400){ woke=true; audio.voice('v_awake'); } audio.play('giantstep',{v:.7}); break;
    case 'smashHit': { const hx=d.lanes.reduce((a,b)=>a+b,0)/d.lanes.length*LANE, i=sim.lv.smashes.indexOf(d); const dist=d.s-sim.s; audio.play('smash',{v:1.15}); fx.boom(hx,groundY(d.s),-d.s,1); fx.shake(T.MathUtils.clamp(1.0-dist/90,.3,.85)); world.smashOb[i]?.forEach(g=>g.visible=true); const b=world.breaks.find(b=>b.i===i); if(b) b.vy=-5; break; }
    case 'toppleStart': audio.play('topple',{v:1}); break; case 'toppleHit': fx.shake(.4); for(const l of [-1,0,1]) fx.puff(l*LANE,groundY(d.s)+.3,-d.s,9,1.7); break;
    case 'armStart': giant.scream; audio.play('roar',{v:1.1}); audio.voice('v_arm'); fx.shake(.4); break;
    case 'armHit': audio.play('smash',{v:1.4,r:.72}); audio.play('giantstep',{v:1,r:.8}); fx.shake(1); fx.boom(-3,2,-966,1.9); fx.boom(5,2,-972,1.6); audio.music('music_arm',.4); break;
    case 'checkpoint': break;
    case 'strikeReady': $('strike').classList.add('on'); hero.play('run',.1,.5); audio.duck(.35); audio.play('giantstep',{v:.8,r:.6}); break;
    case 'strike': $('strike').classList.remove('on'); hero.play('slash',.06,1.5); audio.play('jump',{v:1,r:.6}); break;
    case 'win': { world.crystal.visible=false; fx.shatter(0,groundY(CRYSTAL_S)+1.5,-CRYSTAL_S); fx.shake(1); audio.play('crystal',{v:1.3}); audio.play('roar',{v:1.2,at:.7}); audio.stopMusic(.3); audio.play('win',{v:.9,at:2.3}); setTimeout(()=>state==='win'&&audio.voice('v_crystal'),3600); $('flash').style.background='#f3dcff'; flash=1; giant.hurt=1.6; giant.scream(); state='win'; tEnd=t; slow=.3; $('hud').classList.add('off'); break; }
  } }
let this_j=false,kick=0,coinRun=0,coinT=0,woke=false; const hint0=()=>{ ui.hintTo=0; $('hint').classList.remove('on'); };
// ---------- one step of everything ----------
function tickAll(dt0){ t+=dt0; slow+=(1-slow)*Math.min(1,dt0*(sim.dead||state==='win'?1.1:3.2)); const dt=dt0*(state==='paused'?0:slow); camT+=dt0;
  if(state==='run'||state==='win'||state==='dead'){ sim.tick(dt); sim.step(dt); }
  if(state==='win'){ if(sim.h>0){ sim.wv=(sim.wv||0)+14*dt; sim.h=Math.max(0,sim.h-sim.wv*dt); if(sim.h===0){ hero.play('cheer',.25,.9); audio.play('step2',{v:.6,r:.75}); fx.puff(x0(),groundY(sim.s),-sim.s,10,1); } } } else sim.wv=0;
  if(sim.dead==='fall'){ sim.h-=(sim.fv=(sim.fv||0)+30*dt)*dt; sim.s+=sim.v*.5*dt; } else sim.fv=0;
  const x=sim.x,gy=groundY(sim.s),y=gy+sim.h,z=-sim.s; bend.uP.value.set(x,y,z); bend.uG.value=gy;
  // the road slowly winds left and right; flat and true on the giant's arm
  const flat=T.MathUtils.smoothstep(sim.s,700,880); bend.uK.value.set((Math.sin(sim.s*.0115+.4)*.00115+Math.sin(sim.s*.027)*.0004)*(1-flat),-.00042*(1-flat));
  if(sim.state==='run'||sim.state==='wall'){ stepA+=dt*(.62+sim.v*.052)/.283; if(stepA>1&&state==='run'){ stepA-=1; stepN^=1; audio.play(stepN?'step1':'step2',{v:stepN?.34:.2,r:.92+Math.random()*.16}); if(sim.state==='wall') fx.wall(x,y+.1,z,sim.wall.side); else fx.step(x+(stepN?.13:-.13),y,z+.1); } }
  if(sim.state==='slide') fx.slide(x,y,z); if(sim.state==='wall') fx.wall(x,y+.1,z,sim.wall.side); if(Math.random()<dt*7) fx.ember(sim.s,x,y); if(Math.random()<dt*5&&state!=='paused') fx.mote(sim.s,x,y);
  hero.update(sim,dt,t); giant.update(sim,dt,t,fx); world.update(sim.s,t,sim.armT>1.5); for(const q of world.pitGlow) if(q.i>=0&&sim.lv.smashes[q.i].t<1) q.G.visible=false; fx.update(dt);
  // giant footsteps you can feel
  if(state==='run'&&!giant.fin){ gs+=dt; if(gs>2.2){ gs=0; audio.play('giantstep',{v:.42,r:.85+Math.random()*.1,pan:.35}); fx.shake(.13); } }
  // falling pieces
  sim.lv.topples.forEach((m,i)=>{ if(m.t>=0&&m.t<1.3){ const u=Math.min(1,Math.max(0,(m.t-.25)/.75)); let a=u*u*Math.PI/2; if(m.t>1) a-=Math.sin((m.t-1)/.3*Math.PI)*.05; world.topples[i].rotation.z=m.side*a; world.topples[i].position.x=m.side*(4.9-.0); } });
  for(const b of world.breaks) if(sim.lv.smashes[b.i].t>=1&&b.parts.visible){ b.vy-=26*dt; b.parts.position.y+=b.vy*dt; b.parts.rotation.z+=dt*.5; b.parts.rotation.x-=dt*.35; if(b.parts.position.y<-50) b.parts.visible=false; }
  sim.lv.smashes.forEach((m,i)=>{ const r=fx.rings[i%6]; if(m.t>=0&&m.t<1.02){ r.visible=true; const hx=m.lanes.reduce((a,b)=>a+b,0)/m.lanes.length*LANE; r.position.set(hx,groundY(m.s)+.12,-m.s); const w=(m.lanes.length*2.3+1.6)*(1.25-.25*m.t); r.scale.set(w,Math.min(w,5.5),1); r.material.opacity=.65+.35*Math.sin(m.t*26); } else if(m.t>=1.02&&m.t<1.1) r.visible=false; });
  for(const r of world.ropes){ if(sim.rope&&sim.rope.g.s0===r.g.s0){ const n=sim.ropeTh??r.R.a; r.w=(n-r.th)/Math.max(dt,.001); r.th=n; r.used=true; } else if(r.used&&sim.s>r.g.s0){ r.w+=(-Math.sin(r.th)*9.8/r.R.L*2.2-r.w*.25)*dt; r.th+=r.w*dt; } else { r.used=false; r.th=r.R.a+Math.sin(t*1.6)*.012; } r.rope.rotation.x=r.th*-1*-1; r.rope.rotation.x=-r.th*-1; }
  coins(); camera(dt0,dt); ui.tick();
  world.crystal.rotation.y=t*.35; if(crystalGlow) crystalGlow.material.opacity=.5+.2*Math.sin(t*4);
  sky.position.set(cam.position.x,cam.position.y-40,cam.position.z); hazeM.position.set(cam.position.x,cam.position.y-60,cam.position.z); hazeM.userData.fl.position.set(cam.position.x,Math.min(-62,cam.position.y-75),cam.position.z); sunS.position.set(cam.position.x-265,cam.position.y+245,cam.position.z-1240);
  sun.target.position.set(0,gy,z-8); sun.position.copy(sun.target.position).addScaledVector(SD,55);
  if(flash>0){ flash=Math.max(0,flash-dt0*2.4); $('flash').style.opacity=flash; }
  if(state==='dead'&&tEnd&&t-tEnd>.75){ tEnd=0; showDead(); } if(state==='win'&&tEnd&&t-tEnd>6.4){ tEnd=0; showWin(); } }
let gs=0; const x0=()=>sim.x;
function coins(){ let k=0; const C=sim.lv.coins; for(let i=0;i<C.length&&k<110;i++){ const c=C[i]; if(c.got||c.s<sim.s-3) continue; if(c.s>sim.s+95||(c.s>961&&sim.armT<1.5)) break; D.position.set(c.x,groundY(c.s)+c.h,-c.s); D.rotation.set(0,t*3.6+c.s*.35,0); D.scale.setScalar(1); D.updateMatrix(); coinM.setMatrixAt(k++,D.matrix); } coinM.count=k; coinM.instanceMatrix.needsUpdate=true; }
const v1=new T.Vector3(),v2=new T.Vector3();
function camera(dt0,dt){ const s=sim.s,x=sim.x,h=Math.max(sim.h,-12); const rope=sim.state==='rope'; const wall=sim.state==='wall'?sim.wall.side:0; const dead=!!sim.dead; const up=T.MathUtils.smoothstep(s,955,990);
  const back=rope?7.4:6.3; let py=Math.max(groundY(s-back*.5),groundY(s-back)+.0)+3.35+up*.55+(rope?h*.86-.2:Math.max(0,h)*.3), px=x*.74-wall*1.25, pz=-s+back; let ty=groundY(s)+(groundY(s+7)-groundY(s))*(rope?1:.66)+1.35+(rope?h*.86-.5:Math.max(0,h)*.28)+up*.5, tx=x*.62-wall*.1, tz=-s-7;
  if(rope&&s-back<sim.rope.g.s0+1.5) py=Math.max(py,groundY(sim.rope.g.s0)+3.3);
  if(sim.dead==='fall'){ py=groundY(sim.s-9)+5.2; ty=groundY(s)+Math.max(-6,sim.h)*.6; }
  let fov=(cam.aspect<.8?66:52)+Math.max(0,sim.v-13)*.9+(rope?8:0);
  if(state==='title'){ const a=t*.12; px=2.1+Math.sin(a)*.4; py=1.35; pz=-s-3.6; tx=.1; ty=1.15; tz=-s; fov=52; }
  else if(camT<1.5&&state==='run'&&s<40){ const u=T.MathUtils.smootherstep(camT/1.5,0,1), a=Math.PI*(1-u)*.92; const r=3.2+(back-3.2)*u; px=x+Math.sin(a)*r; pz=-s+Math.cos(a)*r; py=py*u+1.25*(1-u); ty=ty*u+1.2*(1-u); tz=-s-7*u; camS=null; }
  else if(sim.state==='strike'){ const u=Math.min(1,(sim.strikeT)/.6); px=1.9*u; pz=-s+6.4; py=groundY(s)+1.9; tx=-.35*u; ty=groundY(s)+3.1; tz=-CRYSTAL_S; fov=62; }
  else if(state==='win'){ const u=T.MathUtils.smootherstep((t-(winT||=t))/5.2,0,1); const H=giant.headPos||v2.set(38,112,-1275), g=groundY(CRYSTAL_S), hz=-s, r=6.4+24*u; const ax=H.x-0,az=H.z-hz,al=Math.hypot(ax,az); const w=u; px=1.9*(1-w)+(-ax/al*r)*w; pz=hz+r*(1-w)+(-az/al*r)*w; py=g+2.0+5.2*u; { const k=.70*u*u*u; tx=H.x*k; tz=hz-(1-w)*3+(H.z-hz)*k; ty=g+2.6+(H.y-g-2.6)*k*.55; } fov=62; giant.lookAt=(giant.lookAt||new T.Vector3()).set(px,py-6,pz); camS=null; }
  if(state!=='win') winT=0; v1.set(px,py,pz); v2.set(tx,ty,tz);
  if(!camS) camS={p:v1.clone(),l:v2.clone(),f:fov,s,roll:0}; else { const ds=s-camS.s; camS.p.z-=ds; camS.l.z-=ds; const dg=(groundY(s-3)-groundY(camS.s-3)); camS.p.y+=dg; camS.l.y+=dg; const kx=1-Math.exp(-dt0*11),ky=1-Math.exp(-dt0*(rope?9:8)); camS.p.x+=(v1.x-camS.p.x)*kx; camS.p.y+=(v1.y-camS.p.y)*ky; camS.p.z+=(v1.z-camS.p.z)*ky; camS.l.x+=(v2.x-camS.l.x)*kx; camS.l.y+=(v2.y-camS.l.y)*ky; camS.l.z+=(v2.z-camS.l.z)*ky; camS.f+=(fov-camS.f)*(1-Math.exp(-dt0*5)); }
  camS.s=s; kick=Math.max(0,kick-dt0); const q=fx.trauma*fx.trauma, n=(a)=>Math.sin(t*a)*.6+Math.sin(t*a*1.7+1)*.4; cam.position.copy(camS.p); cam.position.x+=n(47)*q*.45; cam.position.y+=n(53)*q*.4-Math.sin(kick/.16*Math.PI)*.09; cam.lookAt(camS.l); camS.roll+=((wall*.11)-camS.roll)*Math.min(1,dt0*8); cam.rotateZ(camS.roll+n(41)*q*.03+(state==='run'&&!rope?Math.sin(t*11)*.0014:0)); if(Math.abs(cam.fov-camS.f)>.02){ cam.fov=camS.f; cam.updateProjectionMatrix(); } }
let winT=0;
function draw(){ R.render(scene,cam); }
function frame(dt){ tickAll(Math.max(dt,1e-4)); draw(); }
let slowF=0,okF=0;
function loop(now){ raf=requestAnimationFrame(loop); const dt=Math.min(.05,(now-last)/1000||.016); last=now; if(state==='paused') return; frame(dt); if(dt>.0215) slowF++; else okF++; if(slowF+okF>=90){ if(slowF>50&&dpr>1.1){ dpr=Math.max(1.05,dpr-.25); resize(); } slowF=okF=0; } }
// ---------- screens ----------
function saveBest(){ const s=Math.round(sim.score), b=+store.get('col_best')||0; if(s>b) store.set('col_best',s); return s>b; }
function showDead(){ $('hud').classList.add('off'); hint0(); $('dwhy').textContent=sim.dead==='fall'?'You fell':sim.dead==='lava'?'Too hot':'You hit the stone'; $('dscore').textContent=Math.round(sim.score).toLocaleString('en'); $('dcoins').textContent=sim.coins; $('dpct').textContent=Math.floor(sim.s/CRYSTAL_S*100)+'%'; $('start0').style.display=sim.cp?'':'none'; saveBest(); $('dead').classList.remove('off'); }
function showWin(){ const best=saveBest(); store.set('col_wins',(+store.get('col_wins')||0)+1); const pc=sim.coins/sim.totalCoins; const g=[['Break the crystal',true],['Collect 200 coins',sim.coins>=200],['Finish without falling',sim.falls===0]]; $('goals').innerHTML=''; for(const [n,ok] of g){ const l=document.createElement('li'); l.textContent=n; if(ok) l.className='ok'; const b=document.createElement('span'); b.textContent=ok?'Done':'Not yet'; l.append(b); $('goals').append(l); } const st=g.filter(x=>x[1]).length; [...$('stars').children].forEach((e,i)=>{ e.className=''; if(i<st) setTimeout(()=>{ e.className='on'; audio.play('coin',{v:.7,r:.8+i*.2}); },300+i*280); }); $('wscore').textContent=Math.round(sim.score).toLocaleString('en'); $('wcoins').textContent=sim.coins; const T0=Math.round(sim.runT); $('wtime').textContent=Math.floor(T0/60)+':'+String(T0%60).padStart(2,'0'); $('wbest').textContent=best?'New best score':'Two crystals left. They come in the next levels.'; $('win').classList.remove('off'); }
const click=(i,f)=>$(i).addEventListener('click',e=>{ e.stopPropagation(); f(); });
click('go',()=>play()); click('again',()=>again(sim.cp)); click('start0',()=>again(0)); click('wagain',()=>again(0)); click('restart',()=>again(0)); click('resume',()=>setPause(false)); click('pause',()=>setPause(true));
for(const i of ['snd','snd2']) click(i,()=>{ audio.unlock(); audio.toggle(); labels(); if(state==='title') audio.music('music_title',1); });
function setPause(p){ if(p&&state!=='run') return; if(!p&&state!=='paused') return; state=p?'paused':'run'; $('paused').classList.toggle('off',!p); $('hud').classList.toggle('off',p); audio.pause(p); last=performance.now(); }
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(state==='run') setPause(true); else audio.pause(true); } else if(state!=='paused') audio.pause(false); });
// ---------- fingers and keys: a swipe counts as soon as the finger has moved a little ----------
let tp=null; const TH=22; const dir=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U');
addEventListener('pointerdown',e=>{ if(e.target.closest('button')) return; tp={x:e.clientX,y:e.clientY,id:e.pointerId,n:0}; if(state==='dead'&&!$('dead').classList.contains('off')) again(sim.cp); },{passive:true});
addEventListener('pointermove',e=>{ if(!tp||tp.id!==e.pointerId) return; const dx=e.clientX-tp.x,dy=e.clientY-tp.y; if(Math.max(Math.abs(dx),Math.abs(dy))>TH){ const d=dir(dx,dy); if(state==='run'&&(tp.n===0||d!==tp.d)){ sim.input(d); tp.d=d; tp.n++; } tp.x=e.clientX; tp.y=e.clientY; } },{passive:true});
const endP=e=>{ if(tp&&tp.id===e.pointerId){ if(tp.n===0&&state==='run'&&sim.state==='rope') sim.input('T'); tp=null; } }; addEventListener('pointerup',endP); addEventListener('pointercancel',endP);
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false}); document.addEventListener('gesturestart',e=>e.preventDefault()); document.addEventListener('dblclick',e=>e.preventDefault()); document.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{ const k={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D',' ':'U'}[e.key]; if(e.key==='Escape') return setPause(state==='run'); if(!k||e.repeat) return; if(state==='run') sim.input(k); else if(state==='dead'&&!$('dead').classList.contains('off')) again(sim.cp); });
boot().catch(e=>{ console.error(e); $('go').textContent='Could not load. Tap to retry'; $('go').disabled=false; $('go').onclick=()=>location.reload(); });
