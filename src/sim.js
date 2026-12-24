// The rules of the run. No graphics here, so it can be tested on its own.
import {LANE,WALL_X,ARM_S,STRIKE_S,CRYSTAL_S,CHECKPOINTS,LV,buildLevel,groundY,ropeOf,zoneAt,zipH} from './level.js';
const G=38, JUMP=12.6, SLIDE_T=0.62, LANE_T=0.17;
const ease=t=>1-(1-t)*(1-t)*(1-t);
export class Sim{
  constructor(on=()=>{}){ this.on=on; this.best=0; this.perk={}; this.reset(0,true); }
  reset(cp=0,fresh=true){
    const keep=!fresh&&this.snap;
    this.lv=buildLevel();
    this.cp=cp; this.s=CHECKPOINTS[cp]; this.v=0; this.runT=0;
    this.lane=0; this.x=0; this.xf=0; this.lt=1; this.dirX=0;
    this.h=0; this.vy=0; this.state='run'; this.slideT=0; this.buf=null; this.bufT=0; this.air=0;
    this.stumble=0; this.wall=null; this.rope=null; this.dead=null; this.t=0; this.slow=1;
    if(keep){ this.score=this.snap.score; this.coins=this.snap.coins; this.falls++; }
    else { this.score=0; this.coins=0; this.falls=0; this.stumbles=0; this.perfects=0; }
    this.flow=0; this.mult=1; this.maxMult=1; this.f=null; this.kickT=0; this.kickCd=0; this.magnet=0; this.shield=!!this.perk.shield; this.safeT=0; this.zip=null; this.zone=null; this.c=null; this.hunt=22; this.chests=keep?this.snap.chests.slice():[]; this.lastLane=0; this.laneChangeS=-99;
    this.ci=0; while(this.ci<this.lv.coins.length&&this.lv.coins[this.ci].s<this.s-2) this.ci++;
    for(const o of this.lv.obs) if(o.s1<this.s) o.done=true;
    for(const m of this.lv.smashes){ m.t=m.s<this.s?9:-1; }
    for(const m of this.lv.topples){ m.t=m.s<this.s?9:-1; }
    for(const h of this.lv.hints) h.done=h.s<this.s;
    for(const i of this.lv.items) i.got=i.s<this.s||(i.kind==='chest'&&this.chests.includes(i.n)); this.armT=-1; this.snap={score:this.score,coins:this.coins,chests:this.chests.slice()}; this.nextCp=cp+1;
    this.totalCoins=this.lv.coins.length;
  }
  get airborne(){ return this.state==='jump'; }
  input(d){
    if(this.dead||this.state==='win') return;
    this.on('input',d);
    if(this.state==='fight'){ this.fightInput(d); return; } if(this.state==='climb'){ this.climbInput(d); return; } if(this.state==='finale'){ this.finaleInput(d); return; }
    if(this.state==='rope'){ if(d==='U'||d==='T') this.releaseRope(); return; }
    if(this.state==='wall'){ if((d==='U'||(d==='L'&&this.wall.side>0)||(d==='R'&&this.wall.side<0))&&this.s>this.wall.s1-7) this.leaveWall(); return; }
    if(d==='T'){ this.runKick(); return; }
    if(d==='L'||d==='R'){
      const k=d==='L'?-1:1;
      const w=this.state==='zip'?null:this.wallNear(); if(w&&this.lane===w.side&&k===w.side){ this.attachWall(w); return; }
      const n=Math.max(-1,Math.min(1,this.lane+k));
      if(n===this.lane){ this.on('edge',k); return; }
      this.lastLane=this.lane; this.lane=n; this.xf=this.x; this.lt=0; this.dirX=k; this.laneChangeS=this.s; this.on('lane',k);
    } else if(this.state==='dive'){ this.dv=d==='U'?3.35:-.9; this.dvT=.72; this.on('dodgeFly',d);
    } else if(d==='U'){
      if(this.state==='run'||this.state==='slide') this.jump(); else if(this.state==='zip'); else { this.buf='U'; this.bufT=0.16; }
    } else if(d==='D'){
      if(this.state==='zip') return;
      if(this.state==='jump'){ this.vy=Math.min(this.vy,-20); this.buf='D'; this.bufT=0.4; }
      else this.slide();
    }
  }
  // a kick while running: breaks every dark crystal within reach for a short moment
  runKick(){ if(this.kickCd>0||!['run','slide','jump','dive'].includes(this.state)) return; this.kickT=.46; this.kickCd=.3; if(this.state==='slide') this.state='run'; this.on('kick'); }
  jump(){ this.state='jump'; this.vy=JUMP; this.h=Math.max(this.h,0.02); this.air=0; this.jumpS=this.s; this.on('jump'); }
  slide(){ this.state='slide'; this.slideT=SLIDE_T; this.on('slide'); }
  hole(s=this.s,x=this.x){
    for(const g of this.lv.gaps) if(s>g.s0+.25&&s<g.s1-.6){ if(g.lanes&&!g.lanes.some(l=>Math.abs(x-l*LANE)<1.2)) continue; if(g.kind==='water'&&g.plats.some(p=>s>p.s0-.55&&s<p.s1+.55&&p.lanes.some(l=>Math.abs(x-l*LANE)<1.3))) continue; return g; }
    for(const m of this.lv.smashes) if(m.kind==='gap'&&m.t>=1.0&&s>m.s0+.25&&s<m.s1-.6) return m;
    return null;
  }
  wallNear(){ for(const g of this.lv.gaps) if(g.kind==='wall'&&!g.used&&this.s>g.s0-7&&this.s<g.s1-8) return g; return null; }
  attachWall(w){ w.used=true; this.wall=w; this.state='wall'; this.wallX0=this.x; this.wallH0=this.h; this.wallT=0; this.lane=w.side; this.vy=0; this.on('wall',w); this.addFlow(1,'Wall run',250); }
  leaveWall(){ const w=this.wall; this.wall=null; this.state='jump'; this.vy=8.2; this.air=0; this.xf=this.x; this.lt=0; this.dirX=-w.side; this.lane=w.side; this.on('leaveWall'); }
  grabRope(g){ g.used=true; const r=ropeOf(g); this.rope={g,...r,t:0,T:1.85,s0:this.s,h0:this.h+groundY(this.s),x0:this.x}; this.state='rope'; this.on('rope',g); this.addFlow(1,'Rope swing',250); }
  grabZip(g){ g.used=true; this.zip={g,h0:this.h,t:0}; this.state='zip'; this.vy=0; this.on('zip',g); this.addFlow(1,'Zipline',250); }
  leaveZip(){ this.zip=null; this.state='jump'; this.vy=5; this.air=0; this.on('leaveZip'); }
  startDive(g){ g.used=true; this.dive=g; this.state='dive'; this.vy=0; this.dv=1.2; this.dvT=0; this.buf=null; this.on('dive',g); }
  leaveDive(){ this.dive=null; this.state='jump'; this.vy=-9; this.air=1; this.on('leaveDive'); }
  bounce(p){ this.state='jump'; this.vy=p.vy; this.h=Math.max(this.h,.05); this.air=0; this.buf=null; p.t=this.t; this.on('bounce',p); this.addFlow(1,p.look==='kicker'?'Big jump':'Bounce',200); }
  releaseRope(force){
    const r=this.rope, p=r.t/r.T; if(!force&&p<0.6) return;
    const perfect=!force&&p>=0.68&&p<0.96;
    this.rope=null; this.state='jump'; this.air=0; this.lane=0; this.xf=this.x; this.lt=1; this.vy=perfect?12.5:force?5:8;
    r.g.leftAt=this.t; this.on('release',perfect); if(perfect){ this.perfects++; this.addFlow(2,'Perfect release',500); }
  }
  addFlow(n,label,pts){ this.flow+=n; const m=Math.min(8,1+Math.floor(this.flow/5)); if(m>this.mult) this.on('mult',m); this.mult=m; this.maxMult=Math.max(m,this.maxMult); if(pts){ const p=pts*this.mult; this.score+=p; this.on('bonus',{label,p}); } }
  die(how,o){ if(this.dead) return; if(how!=='fall'&&(this.safeT>0||this.shield)){ if(o) o.done=true; if(this.safeT<=0){ this.shield=false; this.safeT=1.1; this.on('shieldBreak',o); } return; } this.dead=how; this.state='dead'; this.on('die',{how,o}); }
  doStumble(o){
    if(this.shield||this.safeT>0) return this.die('hit',o);
    if(this.stumble>0) return this.die('hit',o);
    this.stumble=3.5; this.stumbles++; this.flow=0; this.mult=1; this.xf=this.x; this.lane=this.lastLane; this.lt=0; o.done=true; this.on('stumble',o);
  }
  // ---------- the crystal fight ----------
  startFight(){ this.state='fight'; this.f={phase:'approach',t:0,hp:100,cd:0,next:null,combo:0,punch:0,hits:0,waves:(LV.waves||[]).map(w=>w.slice()),back:0,total:0,taken:0}; this.fs=this.s; if(LV.finish==='climb') return this.startClimb(); if(LV.dash){ this.f.hp=0; this.f.phase='dash'; this.f.wait=0; this.on('dashReady'); return; } this.on('fightStart'); }
  // ---------- the climb: jump from wall to wall while the lava rises ----------
  startClimb(){ this.state='climb'; this.c={t:0,side:0,x0:this.x,y:0,leap:0,lava:-7.5,cool:0,n:0,top:LV.climbTop,phase:'climb',vents:[{y:15,side:1},{y:27,side:-1},{y:37,side:1}]}; this.f=null; this.on('climbStart'); }
  climbInput(d){ const c=this.c; if(c.phase==='top'){ if(c.t>.3&&d!=='D') this.climbKick(true); return; } if(c.leap>0){ c.buf=d; c.bufT=.22; return; } if(c.cool>0) return; const to=d==='L'?-1:d==='R'?1:c.side?-c.side:1; if(to===c.side){ this.on('edge',to); return; } c.from=this.x; c.y0=c.y; c.side=to; c.leap=.40; c.gain=c.n?4.1:3.2; c.n++; this.on('leap',to); }
  climbKick(good){ const c=this.c; if(c.phase!=='top') return; c.phase='kick'; c.t=0; c.y0=c.y; c.from=this.x; this.on('finalKick',good); if(good){ this.perfects++; this.addFlow(3,'Final kick',1500); } }
  static ventOn(t,i){ return ((t+i*.5)%1.9)<.8; }
  stepClimb(dt){ const c=this.c; c.t+=dt; if(c.bufT>0) c.bufT-=dt; if(c.cool>0) c.cool-=dt; if(this.safeT>0) this.safeT-=dt; const WX=2.75;
    if(c.phase==='climb'){ c.lava+=(c.n?3.2+Math.max(0,c.y-c.lava-7.5)*.8:.6)*dt; 
      if(c.leap>0){ c.leap=Math.max(0,c.leap-dt); const p=1-c.leap/.40, e=p*p*(3-2*p); this.x=c.from+(c.side*WX-c.from)*e; c.y=c.y0+c.gain*(1-(1-p)*(1-p)); if(c.leap<=0){ this.on('stick',c.side); this.score+=120*this.mult; c.vents.forEach((v,i)=>{ if(!v.used&&v.side===c.side&&Math.abs(v.y-c.y)<2.3&&Sim.ventOn(this.t,i)){ if(this.shield){ this.shield=false; this.safeT=1; this.on('shieldBreak'); } else { c.cool=.45; c.slip=3.0; this.on('burn',v); } } }); if(c.bufT>0&&c.buf){ const d=c.buf; c.buf=null; c.bufT=0; this.climbInput(d); } } }
      else if(c.side){ const v=c.slip>0?7:1.1; c.y-=v*dt; if(c.slip>0) c.slip-=v*dt; }
      if(c.side||c.y>0) this.h=Math.max(0,c.y); if(c.y<0) c.y=0;
      if(c.y>=c.top){ c.phase='top'; c.t=0; c.y0=c.y; this.on('climbTop'); } else if(c.y<c.lava+.4) return this.die('lava'); }
    else if(c.phase==='top'){ c.lava=Math.min(c.lava+dt*2,c.y-7); if(c.t>2.4) this.climbKick(false); }
    else if(c.phase==='kick'){ const p=Math.min(1,c.t/.5); this.x=c.from*(1-p); c.y=c.y0+4.6*p; this.h=c.y; if(p>=1){ this.state='win'; this.on('win'); } } }
  // ---------- the end of level 5: she is blown off his back, his own hand catches her and throws her up, she dives down on the crystal ----------
  startFinale(){ this.state='finale'; this.kickT=0; this.lane=0; this.c={ph:'blast',t:0,s0:this.s,x0:this.x,Y:groundY(CRYSTAL_S),y:groundY(this.s),guards:[[.15,[0]],[.29,[-1,0]],[.42,[0,1]],[.55,[-1,1]],[.68,[0]],[.80,[-1,0,1]]].map(([p,lanes])=>({p,lanes})),hits:0,broke:0}; this.f=null; this.on('finBlast'); }
  static guardS(p){ return CRYSTAL_S-70+58*p; } static guardY(p){ return 150-139*Math.pow(p,1.12); }
  finaleInput(d){ const c=this.c; if(c.ph==='caught'){ if(c.t>.9&&(d==='U'||d==='T')) this.finThrow(true); return; } if(c.ph==='ready'){ if(c.t>.12&&d!=='D') this.finKick(true); return; }
    if(c.ph==='dive'){ if(d==='T'||d==='U'){ if(this.kickCd<=0){ this.kickT=.46; this.kickCd=.34; this.on('finKickAir'); } } else if(d==='L'||d==='R'){ const n=Math.max(-1,Math.min(1,this.lane+(d==='L'?-1:1))); if(n!==this.lane){ this.lane=n; this.xf=this.x; this.lt=0; this.on('lane',n); } } } }
  finThrow(good){ const c=this.c; c.ph='throw'; c.t=0; c.y0=c.y; c.x0=this.x; c.s0=this.s; if(good) this.addFlow(1,'Together',500); this.on('finThrow'); }
  finKick(good){ const c=this.c; c.ph='kick'; c.t=0; c.y0=c.y; c.x0=this.x; c.s0=this.s; this.on('finalKick',good); if(good){ this.perfects++; this.addFlow(3,'Final kick',2500); } }
  stepFinale(dt){ const c=this.c, C=CRYSTAL_S; c.t+=dt; const es=p=>p*p*(3-2*p);
    if(c.ph==='blast'){ const p=Math.min(1,c.t/1.7); this.x=c.x0+(9-c.x0)*p; this.s=c.s0-32*p; c.y=c.Y+96*p-60*p*p; if(p>=1){ c.ph='caught'; c.t=0; this.on('finCaught'); } }
    else if(c.ph==='caught'){ c.y=c.Y+36-2.5*Math.sin(Math.min(1,c.t*2.2)*Math.PI)+7*es(Math.min(1,c.t/2.4)); if(c.t>5) this.finThrow(false); }
    else if(c.ph==='throw'){ const p=Math.min(1,c.t/1.7), e=1-Math.pow(1-p,2.1); c.y=c.y0+(c.Y+150-c.y0)*e; this.x=c.x0*(1-es(p)); this.s=c.s0+(C-70-c.s0)*es(p); if(p>=1){ c.ph='dive'; c.t=0; this.x=0; this.xf=0; this.lt=1; this.on('finDive'); } }
    else if(c.ph==='dive'){ const p=Math.min(1,c.t/7.2); this.p=p; if(this.lt<1){ this.lt=Math.min(1,this.lt+dt/.2); } this.x=this.xf+(this.lane*3-this.xf)*ease(this.lt); c.y=c.Y+Sim.guardY(p); this.s=Sim.guardS(p); this.score+=dt*400*this.mult;
      for(const g of c.guards) if(!g.done&&p>=g.p-.012){ const near=g.lanes.some(l=>Math.abs(this.x-l*3)<1.7); if(near&&this.kickT>0){ g.done='broke'; c.broke++; this.addFlow(1,'Smash',400); this.on('finGuard',g); } else if(p>=g.p){ g.done=near?'hit':'past'; if(near){ c.hits++; if(this.shield) this.shield=false; else { this.flow=0; this.mult=1; } } else this.addFlow(1,'Close call',150); this.on('finGuard',g); } }
      if(p>=1){ c.ph='ready'; c.t=0; this.on('finReady'); } }
    else if(c.ph==='ready'){ this.x+=(0-this.x)*Math.min(1,dt*7); c.y=c.Y+11-c.t*.9; this.s=C-12+c.t*.8; if(c.t>2.6) this.finKick(false); }
    else if(c.ph==='kick'){ const p=Math.min(1,c.t/.42), e=Math.pow(p,1.4); c.y=c.y0+(c.Y+3.2-c.y0)*e; this.s=c.s0+(C-1.4-c.s0)*e; this.x=c.x0*(1-p); if(p>=1){ this.h=c.y-groundY(this.s); this.state='win'; this.on('win'); } }
    this.h=c.y-groundY(this.s); }
  fightInput(d){ const f=this.f; 
    if(f.phase==='dash'){ if(f.t>.15&&d!=='D') this.finalKick(true); return; } if(f.phase==='finish'){ if(f.t>.35&&(d==='U'||d==='T')) this.finalKick(true); return; }
    if(d==='D'&&f.phase==='wave'){ if(this.h<=0){ f.duck=.62; this.on('duck'); } return; }
    if(d==='U'&&f.phase==='wave'){ if(this.h<=0){ this.vy=11.5; this.h=.02; f.air=true; this.on('jump'); } return; }
    if(f.phase!=='beat') return; f.next=d; f.nextT=.28; if(f.cd<=0) this.strike(); }
  strike(){ const f=this.f, d=f.next; f.next=null; const kick=d!=='T'; const power=kick?8:4; f.cd=kick?.40:.19; f.combo++; f.hits++; f.since=0; f.punch++; f.hp=Math.max(0,f.hp-power*(f.combo>=8?1.35:1)); const p=(kick?90:40)*this.mult; this.score+=p; this.on('hit',{kick,dir:d,n:f.punch,combo:f.combo,hp:f.hp});
    if(f.hp<=0&&LV.finale) return this.startFinale();
    if(f.hp<=0){ f.phase='finish'; f.t=0; f.wait=.34; this.on('finishReady'); }
    else if(f.waves.length&&f.hp<=f.waves[0][0]){ f.kind=f.waves.shift()[1]; f.phase='wave'; f.t=0; f.wait=.25; f.air=false; f.judged=false; f.duck=0; this.on('wave',f.kind); } }
  finalKick(perfect){ const f=this.f; if(f.phase!=='finish'&&f.phase!=='dash') return; f.phase='kick'; f.t=0; f.k0=this.s; this.h=0; this.on('finalKick',perfect); if(perfect){ this.perfects++; this.addFlow(3,'Final kick',1500); } }
  stepFight(dt){ const f=this.f, HOME=CRYSTAL_S-2.35; f.t+=dt; f.total+=dt; this.x+=(0-this.x)*Math.min(1,dt*9); if(f.cd>0) f.cd-=dt; if(f.next){ f.nextT-=dt; if(f.cd<=0&&f.phase==='beat') this.strike(); else if(f.nextT<=0) f.next=null; }
    f.since=(f.since||0)+dt; if(f.since>1.1&&f.combo){ f.combo=0; this.on('comboEnd'); }
    if(this.h>0){ this.vy-=34*dt; this.h+=this.vy*dt; if(this.h<=0){ this.h=0; this.vy=0; this.on('land',.6); } }
    if(f.phase==='approach'){ const p=Math.min(1,f.t/.75), e=1-(1-p)*(1-p); this.s=this.fs+(HOME-this.fs)*e; if(p>=1){ f.phase='beat'; f.t=0; this.on('fightGo'); } }
    else if(f.phase==='wave'){ // charge 1.15 s, then a ring rolls out along the ground
      if(f.duck>0) f.duck-=dt; const T=1.15; if(f.t>T&&!f.rolled){ f.rolled=true; this.on('waveOut',f.kind); }
      if(f.t>T+.10&&!f.judged){ if(f.kind==='sweep'?(f.duck>0&&this.h<.1):this.h>.32) { f.judged=true; this.on('dodge'); this.addFlow(1,'Dodged',300); } else if(f.t>T+.17){ f.judged=true; f.back=1; f.taken++; f.combo=0; f.hp=Math.min(100,f.hp+7); this.flow=0; this.mult=1; this.on('knocked'); } }
      if(f.t>T+.55){ f.phase=f.back?'return':'beat'; f.t=0; f.rolled=false; if(!f.back) this.on('fightGo'); } }
    else if(f.phase==='return'){ if(f.t>.55){ f.phase='beat'; f.t=0; f.back=0; this.on('fightGo'); } }
    if(f.phase==='wave'&&f.back) this.s=HOME-3.6*Math.min(1,(f.t-1.3)/.3); else if(f.phase==='return') this.s=HOME-3.6*(1-Math.min(1,f.t/.5));
    if(f.phase==='finish'){ const p=Math.min(1,Math.max(0,(f.t-.12)/.38)); this.s=HOME-5.2*p; this.h=p<1?Math.sin(p*Math.PI)*1.1:0; if(f.t>2.6) this.finalKick(false); }
    if(f.phase==='dash'){ const e=CRYSTAL_S-6.2; this.s+=Math.max(0,Math.min(this.v,(e-this.s)*2.6+1.2))*dt; if(f.t>2.1) this.finalKick(false); }
    if(f.phase==='kick'){ const p=Math.min(1,f.t/.52); this.s=f.k0+(CRYSTAL_S-1.5-f.k0)*Math.pow(p,1.25); this.h=Math.sin(Math.min(1,p*.9)*Math.PI*.78)*2.5; if(p>=1){ this.state='win'; this.on('win'); } } }
  step(dt){
    this.t+=dt;
    if(this.dead||this.state==='win') return;
    this.runT+=dt; if(this.bufT>0){ this.bufT-=dt; if(this.bufT<=0) this.buf=null; } if(this.stumble>0) this.stumble-=dt; if(this.kickT>0) this.kickT-=dt; if(this.kickCd>0) this.kickCd-=dt; if(this.magnet>0){ this.magnet-=dt; if(this.magnet<=0) this.on('magnetEnd'); } if(this.safeT>0) this.safeT-=dt; const z0=this.zone; this.zone=zoneAt(this.s); if(z0!==this.zone) this.on('zone',this.zone);
    if(this.state==='fight') return this.stepFight(dt); if(this.state==='climb') return this.stepClimb(dt); if(this.state==='finale') return this.stepFinale(dt);
    if(this.zone?.kind==='chase'){ const want=this.stumble>2?3.6:7.2; this.hunt+=(want-this.hunt)*Math.min(1,dt*(want<this.hunt?1.7:.8)); }
    // --- speed
    const sp=LV.speed, zk=this.zone?.kind; const top=(this.state==='dive'?24:zk==='chute'||zk==='cart'?22:zk==='chase'?13.2:this.state==='zip'?18.5:this.s>ARM_S?sp[3]:sp[0]+sp[1]*Math.min(1,Math.max(0,this.s)/sp[2]));
    this.v+=(top-this.v)*Math.min(1,dt*(this.runT<1.2?3.2:2)); if(this.stumble>3) this.v=Math.min(this.v,top*0.72);
    const ps=this.s;
    if(this.state==='rope'){
      const r=this.rope; r.t+=dt; const p=Math.min(1,r.t/r.T), th=r.a+(r.b-r.a)*(0.5-0.5*Math.cos(p*Math.PI)); this.ropeTh=th; this.ropeP=p;
      const hs=r.mid+r.L*Math.sin(th), hy=r.py-r.L*Math.cos(th)-2.05, b=Math.min(1,r.t/0.16);
      this.s=r.s0+(hs-r.s0)*b; const y=r.h0+(hy-r.h0)*b; this.x=r.x0*(1-Math.min(1,r.t/0.25)); this.h=y-groundY(this.s);
      this.takeCoins(); this.score+=(this.s-ps)*10*this.mult*0.1*dt*0+(this.s-ps)*2*this.mult; if(p>=1) this.releaseRope(true); return;
    }
    this.s+=this.v*dt; this.score+=(this.s-ps)*2*this.mult;
    if(this.state==='wall'){
      const w=this.wall; this.wallT+=dt; const b=ease(Math.min(1,this.wallT/0.2)), p=(this.s-w.s0)/(w.s1-w.s0);
      this.x=this.wallX0+(w.side*(WALL_X-0.42)-this.wallX0)*b; const hh=1.25+Math.sin(Math.max(0,Math.min(1,p))*Math.PI)*0.75; this.h=this.wallH0+(hh-this.wallH0)*b;
      this.takeCoins(); if(this.s>w.s1-1.2) this.leaveWall(); return;
    }
    if(this.state==='zip'){
      const z=this.zip; z.t+=dt; if(this.lt<1){ this.lt=Math.min(1,this.lt+dt/.22); this.x=this.xf+(this.lane*LANE-this.xf)*ease(this.lt); } const b=Math.min(1,z.t/.2); this.h=z.h0+(zipH(z.g,this.s)-z.h0)*b;
      this.collide(ps); if(this.dead) return; this.takeCoins(); this.script(); if(this.s>z.g.s1-1.5) this.leaveZip(); return;
    }
    if(this.state==='dive'){ const g=this.dive; if(this.lt<1){ this.lt=Math.min(1,this.lt+dt/.2); this.x=this.xf+(this.lane*LANE-this.xf)*ease(this.lt); } if(this.dvT>0) this.dvT-=dt; else this.dv=1.2; this.h+=(this.dv-this.h)*Math.min(1,dt*(this.dvT>0?11:7)); this.collide(ps); if(this.dead) return; this.takeCoins(); this.script(); if(this.s>g.s1-1) this.leaveDive(); return; }
    for(const g of this.lv.gaps) if(g.kind==='dive'&&!g.used&&this.s>g.s0-(this.state==='jump'?4:-.3)&&this.s<g.s1){ this.startDive(g); return; }
    // --- sideways
    if(this.lt<1){ this.lt=Math.min(1,this.lt+dt/LANE_T); this.x=this.xf+(this.lane*LANE-this.xf)*ease(this.lt); }
    // --- up and down
    const hole=this.hole();
    if(this.vy<=0&&this.h<.45) for(const p of this.lv.pads) if(this.s>p.s-2&&this.s<p.s+5.5&&Math.abs(this.x-p.x)<1.25){ if(p.t!=null&&this.t-p.t<.4) continue; this.bounce(p); break; }
    if(this.state==='jump'){
      this.air+=dt; this.vy-=G*dt; this.h+=this.vy*dt;
      for(const g of this.lv.gaps) if(!g.used){
        if(g.kind==='zip'&&this.s>g.s0-3.4&&this.s<g.s0+5&&(this.h>.2||this.s>g.s0)){ this.grabZip(g); return; }
        if(g.kind==='rope'&&this.s>g.s0-3.2&&this.s<g.s0+5&&this.h>0.25) { this.grabRope(g); return; }
        if(g.kind==='wall'&&this.lane===g.side&&this.s>g.s0-2.5&&this.s<g.s1-9&&this.h>0.2&&this.lt>0.35){ this.attachWall(g); return; }
      }
      if(this.h<=0){
        if(hole){ if(this.h<-0.7) this.die(hole.lava?'lava':'fall',hole);  }
        else { this.h=0; this.vy=0; this.state='run'; this.on('land',this.air); if(this.buf==='D'){ this.buf=null; this.slide(); } else if(this.buf==='U'){ this.buf=null; this.jump(); } }
      }
    } else {
      if(this.state==='slide'){ this.slideT-=dt; if(this.slideT<=0){ this.state='run'; this.on('slideEnd'); } }
      if(hole){ this.coy=(this.coy||0)+dt; if(this.coy>0.07){ this.state='jump'; this.vy=-1; this.h=-0.01; this.air=1; this.coy=0; } } else this.coy=0;
    }
    this.collide(ps); if(this.dead) return; this.takeCoins(); this.script();
  }
  collide(ps){
    const H=this.state==='slide'?0.95:this.state==='dive'?.9:1.65;
    for(const o of this.lv.obs){
      if(o.done) continue; if(o.s0>this.s+1) break;
      if(this.s>o.s1+0.25){ o.done=true; const used=(o.type!=='tall')?Math.abs(this.x-o.x)<1.2:(Math.abs(this.laneChangeS-o.s0)<5.5&&this.lastLane===o.lane);
        if(used&&!(o.row&&o.lane!==this.lane)){ if(o.type==='tall'&&!o.kick) this.addFlow(1,'Close call',100); else this.addFlow(1); this.on('clear',o); } continue; }
      if(o.smash!=null&&this.lv.smashes[o.smash].t<1.0) continue;
      if(o.topple!=null&&this.lv.topples[o.topple].t<1.0) continue;
      if(o.kick&&this.kickT>0&&this.s>o.s0-2.4&&Math.abs(this.x-o.x)<1.5){ o.done=true; o.broke=true; if(o.lane===this.lane||!o.row){ this.addFlow(1,'Crystal kick',150); } this.on('crysBreak',o); continue; }
      if(this.s<o.s0-0.25) continue;
      const dx=Math.abs(this.x-o.x); if(dx>o.hw+0.22) { o.beside=true; continue; }
      const feet=this.h, head=this.h+H;
      if(o.type==='lava'){ if(feet<0.12&&this.s>o.s0+0.3&&this.s<o.s1-0.3) return this.die('lava',o); continue; }
      const top=o.y1-(o.type==='low'?0.38:0);
      if(feet<top&&head>o.y0+0.12){ if(o.beside&&this.lt<1) return this.doStumble(o); return this.die('hit',o); }
    }
  }
  takeCoins(dt_=1/60){
    for(const i of this.lv.items) if(!i.got&&Math.abs(i.s-this.s)<1.1&&Math.abs(i.x-this.x)<1.25&&Math.abs(i.h+.7-(this.h+.85))<1.55){ i.got=true; if(i.kind==='chest'){ this.chests.push(i.n); this.coins+=25; this.score+=500*this.mult; } else if(i.kind==='magnet') this.magnet=9*(this.perk.long||1); else this.shield=true; this.on('item',i); }
    const C=this.lv.coins; const R=this.magnet>0?13:this.perk.pull||0; if(R) for(let i=this.ci;i<C.length&&C[i].s<this.s+R;i++){ const c=C[i]; if(c.got||(this.magnet<=0&&Math.abs(c.x-this.x)>3)) continue; const k=Math.min(1,dt_*(this.magnet>0?9:6)); c.x+=(this.x-c.x)*k; c.h+=(this.h+.85-c.h)*k; c.pull=1; }  while(this.ci<C.length&&C[this.ci].s<this.s-1.2) this.ci++;
    for(let i=this.ci;i<C.length&&C[i].s<this.s+0.9;i++){ const c=C[i]; if(c.got) continue; if(Math.abs(c.x-this.x)<1.15&&Math.abs(c.h-(this.h+0.85))<1.35){ c.got=true; this.coins++; this.score+=25*this.mult*(this.perk.score||1); this.on('coin',c); } }
  }
  script(){
    for(const m of this.lv.smashes){ if(m.t<0&&this.s>m.s-this.v*3.05){ m.t=0; this.on('smashStart',m); } }
    for(const m of this.lv.topples){ if(m.t<0&&this.s>m.s-this.v*2.5){ m.t=0; this.on('toppleStart',m); } }
    if(this.nextCp<CHECKPOINTS.length&&this.s>CHECKPOINTS[this.nextCp]+3){ this.cp=this.nextCp++; this.snap={score:this.score,coins:this.coins,chests:this.chests.slice()}; this.on('checkpoint',this.cp); }
    for(const h of this.lv.hints) if(!h.done&&this.s>h.s){ h.done=true; this.on('hint',h); }
    if(LV.arm&&this.armT<0&&this.s>911) { this.armT=0; this.on('armStart'); }
    if(this.s>=STRIKE_S&&(LV.finish==='climb'||this.state!=='jump')&&this.state!=='zip'){ this.startFight(); }
  }
  // timers that must keep running even while the hero swings or runs on a wall
  tick(dt){ for(const m of this.lv.smashes) if(m.t>=0){ const b=m.t<1.0; m.t+=dt; if(b&&m.t>=1.0) this.on('smashHit',m); }
    for(const m of this.lv.topples) if(m.t>=0){ const b=m.t<1.0; m.t+=dt; if(b&&m.t>=1.0) this.on('toppleHit',m); }
    if(this.armT>=0){ const b=this.armT<1.55; this.armT+=dt; if(b&&this.armT>=1.55) this.on('armHit'); } }
}
// A robot player, used to test that the level is fair
const M={}; export function bot(sim,mem=M){
  if(sim.dead||sim.state==='win') return;
  if(sim.state==='fight'){ const f=sim.f; mem.k=(mem.k||0)+1; if(f.phase==='wave'){ if(!f.judged&&(f.kind==='sweep'?f.t>1.0&&!(f.duck>0):f.t>.98)) sim.input(f.kind==='sweep'?'D':'U'); } else if(f.phase==='beat'&&mem.k%11===0) sim.input(mem.k%55===0?(mem.k%2?'L':'R'):'T'); else if((f.phase==='finish'&&f.t>.9)||(f.phase==='dash'&&f.t>.8)) sim.input('U'); return; }
  if(sim.state==='climb'){ const c=sim.c; mem.k=(mem.k||0)+1; if(c.phase==='top'){ if(c.t>.7) sim.input('U'); } else if(c.leap<=0&&c.cool<=0&&mem.k%14===0){ const to=c.side?-c.side:1, ny=c.y+4.1; if(c.y>c.lava+3.4&&c.vents.some((v,i)=>v.side===to&&Math.abs(v.y-ny)<2.5&&Sim.ventOn(sim.t+.4,i))) return; sim.input(to>0?'R':'L'); } return; }
  if(sim.state==='finale'){ const c=sim.c; if((c.ph==='caught'&&c.t>1.4)||(c.ph==='ready'&&c.t>.7)) sim.input('U'); if(c.ph==='dive'){ const g=c.guards.find(g=>!g.done); if(g&&g.p-sim.p<.045&&sim.kickT<=0) sim.input('T'); } return; }
  if(sim.state==='rope'){ if(sim.ropeP>0.8) sim.input('U'); return; }
  if(sim.state==='wall') return;
  const v=sim.v,s=sim.s,zip=sim.state==='zip'; let g=sim.lv.gaps.find(g=>!g.used&&g.s1>s&&g.s0-s<26&&g.kind!=='water'&&!g.lanes&&!(zip&&g.s0<s));
  const m=sim.lv.smashes.find(m=>m.kind==='gap'&&m.s1>s&&m.s0-s<20);
  const rows=sim.lv.obs.filter(o=>!o.done&&o.s1>s&&o.s0-s<30&&!(o.look==='burn'&&0)); const s0=rows.length?rows[0].s0:1e9; const row=rows.filter(o=>o.s0<s0+3);
  const at=l=>row.find(o=>o.lane===l), hard=o=>o&&o.type==='tall'&&!o.kick;
  if((!g||g.s0>s0)&&row.length){
    const cur=at(sim.lane), d=s0-s;
    if(hard(cur)&&d<v*1.0&&sim.lt>=1){ const c=[-1,0,1].filter(l=>!hard(at(l))&&!sim.lv.gaps.some(g=>g.lanes&&g.lanes.includes(l)&&g.s1>s&&g.s0-s<v*.9)).sort((a,b)=>Math.abs(a-sim.lane)-Math.abs(b-sim.lane))[0]; if(c!=null){ sim.input(c<sim.lane?'L':'R'); return; } }
    if(!zip&&cur){ if(cur.kick&&d<v*0.17){ sim.input('T'); return; }
      if((cur.type==='low'||cur.type==='lava')&&d<v*0.2&&sim.state!=='jump'){ sim.input('U'); return; }
      if(cur.type==='bar'&&d<v*0.2&&(sim.state==='run'||sim.state==='dive')){ sim.input('D'); return; } }
  }
  // broken rails in some lanes: change in time
  const br=sim.lv.gaps.find(g=>g.lanes&&g.s1>s&&g.s0-s<v*.9); if(br&&br.lanes.includes(sim.lane)&&sim.lt>=1){ const c=[-1,0,1].filter(l=>!br.lanes.includes(l)&&!sim.lv.obs.some(o=>!o.done&&o.lane===l&&o.type==='tall'&&o.s1>s&&o.s0-s<v*.7)).sort((a,b)=>Math.abs(a-sim.lane)-Math.abs(b-sim.lane))[0]; if(c!=null){ sim.input(c<sim.lane?'L':'R'); return; } }
  // over the boats: change boat when one beside it goes further, jump at the end
  const W=sim.lv.gaps.find(g=>g.kind==='water'&&s>g.s0+1&&s<g.s1-1);
  if(W&&!zip){ if(sim.state==='jump') return; const on=p=>s>p.s0-.5&&s<p.s1+.5&&p.lanes.includes(sim.lane), P=W.plats.find(on); if(!P||sim.lt<1) return; const nx=W.plats.find(q=>q!==P&&q.lanes.includes(sim.lane)&&q.s0>P.s1-.1&&q.s0-P.s1<7.5);
    if(!nx){ const q=W.plats.filter(q=>q!==P&&!q.lanes.includes(sim.lane)&&q.s0+1<s&&q.s1>P.s1+4&&q.lanes.some(l=>Math.abs(l-sim.lane)===1)).sort((a,b)=>b.s1-a.s1)[0]; if(q){ sim.input(q.lanes[0]>sim.lane?'R':'L'); return; } }
    if(!nx){ const q=W.plats.filter(q=>q.s0>P.s1-.1&&q.s0-P.s1<7.5)[0]; const l=q&&P.lanes.find(l=>q.lanes.includes(l)&&l!==sim.lane); if(l!=null&&!at(sim.lane+Math.sign(l-sim.lane))){ sim.input(l>sim.lane?'R':'L'); return; } }
    if(nx&&P.s1-s<v*.12) sim.input('U'); return; }
  const pd=sim.lv.pads.some(p=>p.s>s-1&&p.s-s<9);
  if(g&&!pd&&!zip){ const d=g.s0-s; if(g.kind==='wall'){ if(sim.lane!==g.side&&d<v*1.3&&sim.lt>=1){ sim.input(g.side>sim.lane?'R':'L'); return; } if(d<v*0.12&&sim.state!=='jump') sim.input('U'); }
    else if(d<v*0.1&&d>-1&&sim.state!=='jump') sim.input('U'); }
  if(m&&m.s0-s<v*0.1&&sim.state!=='jump') sim.input('U');
}
