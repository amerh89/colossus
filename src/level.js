// What all levels share: lanes, the current level, the height of the road, and the building blocks of a level.
import L1 from './level1.js'; import L2 from './level2.js'; import L3 from './level3.js'; import L4 from './level4.js'; import L5 from './level5.js';
export const LEVELS=[L1,L2,L3,L4,L5];
export const LANE=2.3;          // distance between lanes
export const WALL_X=4.35;       // where wall-run walls stand
export let LV=L1, ARM_S, STRIKE_S, CRYSTAL_S, CHECKPOINTS, PLACES; let H;
export function setLevel(i){ LV=LEVELS[i]; H=LV.H; ARM_S=LV.armS??1e9; STRIKE_S=LV.strikeS; CRYSTAL_S=LV.crystalS; CHECKPOINTS=LV.checkpoints; PLACES=LV.places; return LV; }
setLevel(0);
export function groundY(s){
  if(s<=H[0][0]) return H[0][1];
  for(let i=1;i<H.length;i++) if(s<=H[i][0]){ const [a,ya]=H[i-1],[b,yb]=H[i]; let t=(s-a)/(b-a); if(b<(LV.smoothTo??1e9)&&!H[i][2]) t=t*t*(3-2*t); return ya+(yb-ya)*t; }
  return H[H.length-1][1];
}
export const slope = s => (groundY(s+1.2)-groundY(s-1.2))/2.4;
// special stretches: 'chute' = water slide. null = normal road
export const zoneAt=s=>{ for(const z of LV.zones||[]) if(s>=z.s0&&s<z.s1) return z; return null; };

export function buildLevel(){
  const obs=[], gaps=[], coins=[], smashes=[], topples=[], hints=[], items=[], pads=[], hammers=[];
  // --- obstacle helpers. y range is what the obstacle fills above the road
  const add=(type,s,lanes,o)=>{ for(const l of [].concat(lanes)) obs.push({type,s0:s-o.d/2,s1:s+o.d/2,s,lane:l,x:l*LANE,hw:o.hw??0.95,y0:o.y0??0,y1:o.y1,...o.extra}); };
  const ALL=[-1,0,1], k={ALL};
  k.tall =(s,l,extra)=>add('tall',s,l,{d:2.0,y1:3.4,extra});
  k.low  =(s,l,extra)=>add('low',s,l,{d:1.2,y1:1.0,extra});
  k.bar  =(s,l,extra)=>add('bar',s,l,{d:0.9,y0:1.25,y1:3.4,hw:1.15,extra});
  k.column=(s,extra)=>add('low',s,ALL,{d:1.3,y1:1.05,hw:1.15,extra:{look:'column',row:true,...extra}});
  k.gate =(s,extra)=>add('bar',s,ALL,{d:1.0,y0:1.25,y1:4,hw:1.15,extra:{look:'gate',row:true,...extra}});
  k.lava =(s,d=2.6)=>add('lava',s,ALL,{d,y1:0.25,hw:1.15,extra:{look:'lava',row:true}});
  k.spike=(s)=>add('bar',s,ALL,{d:1.2,y0:1.25,y1:5,hw:1.15,extra:{look:'spike',row:true}});
  // dark crystals: too high to jump, but one kick breaks them
  k.crys =(s,l)=>add('tall',s,l,{d:1.4,y1:3.2,extra:{look:'crys',kick:true,row:[].concat(l).length===3}});
  k.gap=(s0,s1,o={})=>gaps.push({kind:'gap',s0,s1,...o});
  k.wall=(s0,s1,side)=>{ gaps.push({kind:'wall',s0,s1,side}); for(let s=s0+4;s<s1-3;s+=2.6) coins.push({s,x:side*(WALL_X-1.0),h:2.2+Math.sin((s-s0)/(s1-s0)*Math.PI)*0.7}); };
  k.rope=(s0,s1)=>gaps.push({kind:'rope',s0,s1});
  // boats on open water: only the boats carry her. plats: [from, to, lane or 'all']
  k.water=(s0,s1,plats,o={})=>gaps.push({kind:'water',s0,s1,...o,plats:plats.map(([a,b,l,look])=>({s0:a,s1:b,lanes:l==='all'?ALL:[].concat(l),look}))});
  // forge hammers: the ones over `shut` come down for good before she arrives, the one over `open` lifts and stays up
  k.hammer=(s,shut,open)=>{ add('tall',s,shut,{d:2.6,y1:4,hw:1.0,extra:{look:'hammer'}}); (hammers.push({s,shut:[].concat(shut),open})); };
  // the giant's hand drags over the road from one side: low = fingers on the stone (jump), high = the hand hangs over it (slide)
  k.sweep=(s,kind,side)=>add(kind==='low'?'low':'bar',s,ALL,kind==='low'?{d:3.2,y1:1.05,hw:1.15,extra:{look:'sweep',row:true,side,kind}}:{d:4.2,y0:1.25,y1:6,hw:1.15,extra:{look:'sweep',row:true,side,kind}});
  // rocks that roll down towards her. For the rules they stand still: the picture lets them arrive at the same moment as she does
  k.roll=(s,l)=>add('tall',s,l,{d:2.6,y1:3,hw:1.05,extra:{look:'boulder'}});
  // the dive: she flies. Rocks to go around, walls to fly over (up) or under (down)
  k.dive=(s0,s1)=>gaps.push({kind:'dive',s0,s1});
  k.drock=(s,l)=>add('tall',s,l,{d:2.4,y0:-3,y1:6,extra:{look:'drock'}});
  k.dlow=s=>add('low',s,ALL,{d:1.6,y0:-5,y1:2.25,hw:1.15,extra:{look:'dlow',row:true}});
  k.dbar=s=>add('bar',s,ALL,{d:1.6,y0:1.15,y1:9,hw:1.15,extra:{look:'dbar',row:true}});
  k.zip=(s0,s1)=>gaps.push({kind:'zip',s0,s1});
  k.pad=(s,l,vy=21,o={})=>{ for(const q of [].concat(l)) pads.push({s,lane:q,x:q*LANE,vy,...o}); };
  // --- coins and loot
  k.line=(l,s,n,sp=2.6,h=0.95)=>{ for(let i=0;i<n;i++) coins.push({s:s+i*sp,x:l*LANE,h}); };
  k.arc=(l,s,n=5,sp=2.0,top=1.75)=>{ for(let i=0;i<n;i++){const t=(i-(n-1)/2)/((n-1)/2); coins.push({s:s+(i-(n-1)/2)*sp,x:l*LANE,h:1.0+top*(1-t*t)});} };
  k.weave=(l0,l1,s,n=6,sp=2.4,h=.95)=>{ for(let i=0;i<n;i++){const t=i/(n-1),e=t*t*(3-2*t); coins.push({s:s+i*sp,x:(l0+(l1-l0)*e)*LANE,h});} };
  k.chest=(s,l,h=0)=>items.push({kind:'chest',s,x:l*LANE,h,n:items.filter(i=>i.kind==='chest').length});
  k.power=(s,l,kind,h=1)=>items.push({kind,s,x:l*LANE,h});
  // --- the giant's attacks: he strikes this place when she comes near
  k.smash=(s,lanes,o={})=>{ const kind=o.kind||'rubble'; smashes.push({s,lanes,kind,s0:o.s0,s1:o.s1}); const i=smashes.length-1; if(kind==='rubble') k.tall(s,lanes,{look:'rubble',smash:i}); if(kind==='beam') add('lava',s,lanes,{d:3.2,y1:.25,hw:1.0,extra:{look:'burn',smash:i}}); };
  k.beam=(s,lanes)=>k.smash(s,lanes,{kind:'beam'});
  k.topple=(s,side)=>{ topples.push({s,side}); add('low',s,ALL,{d:1.4,y1:1.1,hw:1.15,extra:{look:'topple',row:true,topple:topples.length-1}}); };
  k.hint=h=>hints.push(h);
  LV.build(k);
  obs.sort((a,b)=>a.s0-b.s0); gaps.sort((a,b)=>a.s0-b.s0);
  // coins along each rope swing, on the way the hero flies
  for(const g of gaps) if(g.kind==='rope'){ const r=ropeOf(g); for(let i=1;i<8;i++){ const th=r.a+(r.b-r.a)*i/8; const s=r.mid+r.L*Math.sin(th); coins.push({s,x:0,h:r.py-r.L*Math.cos(th)-1.1-groundY(s)}); } }
  // coins on a zipline hang at her height
  for(const g of gaps) if(g.kind==='zip') for(const c of coins) if(c.s>g.s0&&c.s<g.s1) c.h+=zipH(g,c.s)-.1;
  coins.sort((a,b)=>a.s-b.s); items.sort((a,b)=>a.s-b.s);
  return {obs,gaps,coins,smashes,topples,hints,items,pads,hammers};
}
// rope geometry: pivot high over the middle of the gap
export function ropeOf(g){
  const L=30, mid=(g.s0+g.s1)/2+0.5, y=groundY(g.s0);
  const a=Math.asin((g.s0-0.3-mid)/L), b=Math.asin((g.s1+1.8-mid)/L);
  return {L,mid,a,b,py:y+3.1+L*Math.cos(a)};
}
// zipline: how high her feet hang above the straight line between the two roofs
export const zipH=(g,s)=>{ const p=Math.max(0,Math.min(1,(s-g.s0)/(g.s1-g.s0))); return 1.35-Math.sin(p*Math.PI)*1.5; };
export const ZIP_HAND=2.12;
