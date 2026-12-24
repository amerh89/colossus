import {Sim,bot} from '../src/sim.js';
const ev={}; let jitter=0;
for(const dt of [1/60,1/30,1/120]) for(const cp of [0,1,2,3]){
  const s=new Sim((n,d)=>{ev[n]=(ev[n]||0)+1; if(n==='die') console.log('  DIED',d.how,'at',s.s.toFixed(1),'lane',s.lane,'h',s.h.toFixed(2),d.o&&JSON.stringify({t:d.o.type||d.o.kind,s:d.o.s||d.o.s0,l:d.o.lane}));});
  s.reset(cp); let t=0; while(!s.dead&&s.state!=='win'&&t<200){ bot(s); s.tick(dt); s.step(dt); t+=dt; }
  console.log('dt',dt.toFixed(3),'cp',cp,'->',s.state,'time',t.toFixed(1),'score',Math.round(s.score),'coins',s.coins+'/'+s.totalCoins,'mult',s.maxMult);
}
console.log(ev);
