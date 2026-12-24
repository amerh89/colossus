// The robot player runs every level from every restart point, at three frame rates.
import {Sim,bot} from '../src/sim.js'; import {LEVELS,setLevel} from '../src/level.js';
const only=process.argv[2]; let lost=0; const ev={};
for(let L=0;L<LEVELS.length;L++){ if(only&&+only!==L+1) continue; setLevel(L);
  for(const dt of [1/60,1/30,1/120]) for(const cp of LEVELS[L].checkpoints.keys()){
    const s=new Sim((n,d)=>{ev[n]=(ev[n]||0)+1; if(n==='die') console.log('  DIED level',L+1,d.how,'at',s.s.toFixed(1),'lane',s.lane,'h',s.h.toFixed(2),d.o&&JSON.stringify({t:d.o.type||d.o.kind,look:d.o.look,s:d.o.s||d.o.s0,l:d.o.lane})); if(n==='stumble'&&dt===1/60) console.log('  stumble at',s.s.toFixed(1)); if(n==='shieldBreak') console.log('  shield used at',s.s.toFixed(1)); });
    s.reset(cp); let t=0; const mem={}; while(!s.dead&&s.state!=='win'&&t<200){ bot(s,mem); s.tick(dt); s.step(dt); t+=dt; } if(s.state!=='win') lost++;
    if(dt===1/60||s.state!=='win') console.log('level',L+1,'dt',dt.toFixed(3),'cp',cp,'->',s.state,'time',t.toFixed(1),'score',Math.round(s.score),'coins',s.coins+'/'+s.totalCoins,'chests',s.chests.join(''),'mult',s.maxMult);
  } }
console.log(Object.entries(ev).map(e=>e.join(' ')).join(', ')); console.log(lost?'LOST '+lost:'every run won');
