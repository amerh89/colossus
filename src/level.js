// The ruined city level. Distances in metres from the start.
export const LANE = 2.3;          // distance between lanes
export const WALL_X = 4.35;       // where wall-run walls stand
export const ARM_S = 962;         // the giant's arm begins here
export const STRIKE_S = 1212;     // the crystal fight begins here
export const CRYSTAL_S = 1224;
export const END_S = 1240;

// height of the road: [distance, height]
const H = [[-60,0],[326,0],[366,9],[640,9],[686,1.5],[962,1.5],[968,3.2],[976,8.5],[990,12.5],[1004,15.5],[1090,45],[1102,48],[1110,50.5],[1192,85],[1204,88.5],[1216,90],[1300,90]];
export function groundY(s){
  if(s<=H[0][0]) return H[0][1];
  for(let i=1;i<H.length;i++) if(s<=H[i][0]){
    const [a,ya]=H[i-1],[b,yb]=H[i]; let t=(s-a)/(b-a);
    // smooth only the city ramps, keep the arm made of joined slopes
    if(b<960) t=t*t*(3-2*t);
    return ya+(yb-ya)*t;
  }
  return H[H.length-1][1];
}
export const slope = s => (groundY(s+1.2)-groundY(s-1.2))/2.4;

export const CHECKPOINTS = [0, 338, 652, 906];
export const PLACES = [
  {s:4,   name:'The Market Road'},
  {s:352, name:'The Broken Aqueduct'},
  {s:676, name:'Plaza of Kings'},
  {s:908, name:'The Last Bridge'},
  {s:985, name:"The Giant's Arm"},
];

export function buildLevel(){
  const obs=[], gaps=[], coins=[], smashes=[], topples=[], hints=[];
  // --- obstacle helpers. y range is what the obstacle fills above the road
  const add=(type,s,lanes,o)=>{ for(const l of [].concat(lanes)) obs.push({type,s0:s-o.d/2,s1:s+o.d/2,s,lane:l,x:l*LANE,hw:o.hw??0.95,y0:o.y0??0,y1:o.y1,...o.extra}); };
  const ALL=[-1,0,1];
  const tall =(s,l,extra)=>add('tall',s,l,{d:2.0,y1:3.4,extra});
  const low  =(s,l,extra)=>add('low',s,l,{d:1.2,y1:1.0,extra});
  const bar  =(s,l,extra)=>add('bar',s,l,{d:0.9,y0:1.25,y1:3.4,hw:1.15,extra});
  const column=(s)=>{ add('low',s,ALL,{d:1.3,y1:1.05,hw:1.15,extra:{look:'column',row:true}}); };
  const gate =(s)=>{ add('bar',s,ALL,{d:1.0,y0:1.25,y1:4,hw:1.15,extra:{look:'gate',row:true}}); };
  const lava =(s,d=2.6)=>{ add('lava',s,ALL,{d,y1:0.25,hw:1.15,extra:{look:'lava',row:true}}); };
  const spike=(s)=>{ add('bar',s,ALL,{d:1.2,y0:1.25,y1:5,hw:1.15,extra:{look:'spike',row:true}}); };
  const gap=(s0,s1,o={})=>gaps.push({kind:'gap',s0,s1,...o});
  const wall=(s0,s1,side)=>{ gaps.push({kind:'wall',s0,s1,side}); for(let s=s0+4;s<s1-3;s+=2.6) coins.push({s,x:side*(WALL_X-1.0),h:2.2+Math.sin((s-s0)/(s1-s0)*Math.PI)*0.7}); };
  const rope=(s0,s1)=>{ gaps.push({kind:'rope',s0,s1}); };
  // --- coins
  const line=(l,s,n,sp=2.6,h=0.95)=>{ for(let i=0;i<n;i++) coins.push({s:s+i*sp,x:l*LANE,h}); };
  const arc=(l,s,n=5,sp=2.0)=>{ for(let i=0;i<n;i++){const t=(i-(n-1)/2)/((n-1)/2); coins.push({s:s+(i-(n-1)/2)*sp,x:l*LANE,h:1.0+1.75*(1-t*t)});} };
  const weave=(l0,l1,s,n=6,sp=2.4)=>{ for(let i=0;i<n;i++){const t=i/(n-1),e=t*t*(3-2*t); coins.push({s:s+i*sp,x:(l0+(l1-l0)*e)*LANE,h:0.95});} };
  const smash=(s,lanes,o={})=>{ smashes.push({s,lanes,kind:o.kind||'rubble',s0:o.s0,s1:o.s1,hit:o.hit??lanes[0]}); if((o.kind||'rubble')==='rubble') tall(s,lanes,{look:'rubble',smash:smashes.length-1}); };
  const topple=(s,side)=>{ topples.push({s,side}); add('low',s,ALL,{d:1.4,y1:1.1,hw:1.15,extra:{look:'topple',row:true,topple:topples.length-1}}); };

  // ========== 1. The Market Road: learn each move ==========
  line(0,16,7); 
  hints.push({s:44,act:'side',text:'Swipe left or right'});
  tall(66,0); weave(0,-1,46,5); line(-1,60,4); weave(0,1,46,5); line(1,60,4);
  hints.push({s:80,act:'up',text:'Swipe up to jump'});
  column(96); line(0,78,4); arc(0,96);
  hints.push({s:108,act:'down',text:'Swipe down to slide'});
  gate(124); line(0,112,9,2.6,0.6);
  tall(150,[-1,0]); weave(0,1,138,4); line(1,148,4);
  low(172,1); tall(172,0); arc(1,172); line(-1,164,6);
  column(194); arc(0,194);
  tall(212,[0,1]); line(-1,204,6);
  bar(232,[-1,0]); tall(232,1); line(-1,224,7,2.6,0.6);
  smash(258,[0]); line(-1,250,6); line(1,250,6);
  smash(282,[-1,0]); line(1,274,6);
  gap(302,307); arc(0,304.5,5,2.2);
  line(0,318,16,2.8);

  // ========== 2. The Broken Aqueduct: high above the city ==========
  low(376,0); tall(392,[-1,1]); line(0,384,5);
  hints.push({s:404,act:'wallR',text:'Go right, then jump at the wall'});
  weave(0,1,398,6,2.4); wall(420,452,1);
  line(1,456,4); column(476); arc(1,476);
  gate(493); line(0,485,6,2.6,0.6);
  hints.push({s:506,act:'up',text:'Jump and grab the rope'});
  line(0,504,4); rope(519,552);
  tall(572,[0,1]); line(-1,564,6);
  topple(592,1); arc(-1,592);
  weave(-1,-1,600,5); wall(616,646,-1);
  line(-1,650,4); weave(-1,1,664,7,2.6);

  // ========== 3. Plaza of Kings: the giant is right beside you ==========
  smash(706,[1]); line(0,698,5);
  smash(724,[-1,0]); line(1,716,6);
  low(742,1); tall(742,0); line(-1,734,6);
  smash(764,[0],{kind:'gap',s0:761,s1:767}); arc(0,764,5,2.4); hints.push({s:745,act:'up',text:'The road broke. Jump over it'});
  gate(782); line(0,774,6,2.6,0.6);
  tall(799,[-1,0]); line(1,791,6);
  topple(817,-1); arc(1,817);
  bar(834,[0,1]); tall(834,-1); line(0,826,6,2.6,0.6);
  smash(853,[1,0]); line(-1,845,6);
  line(0,862,3); rope(870,902);

  // ========== 4. The Last Bridge: the arm comes down ==========
  line(-1,912,6); line(1,912,6); weave(-1,0,930,8,3); weave(1,0,930,8,3);

  // ========== 5. The giant's arm ==========
  line(0,968,5,2.8);
  low(992,0,{look:'rock'}); arc(0,992);
  tall(1008,[-1],{look:'rock'}); tall(1010,[1],{look:'rock'}); line(0,1002,6);
  lava(1026); arc(0,1026);
  tall(1043,[0,1],{look:'rock'}); line(-1,1035,6);
  tall(1060,[-1,0],{look:'rock'}); line(1,1052,6);
  lava(1077); arc(1,1077);
  spike(1096); line(0,1088,7,2.6,0.6);
  lava(1113); arc(0,1113);
  tall(1130,[0],{look:'rock'}); low(1130,1,{look:'rock'}); line(-1,1122,6);
  spike(1147); line(-1,1139,7,2.6,0.6);
  tall(1163,[-1,1],{look:'rock'}); line(0,1155,6);
  lava(1180,3); arc(0,1180,5,2.2);
  line(0,1190,7,2.8);

  obs.sort((a,b)=>a.s0-b.s0); gaps.sort((a,b)=>a.s0-b.s0); coins.sort((a,b)=>a.s-b.s);
  // coins along each rope swing, on the way the hero flies
  for(const g of gaps) if(g.kind==='rope'){ const r=ropeOf(g); for(let i=1;i<8;i++){ const th=r.a+(r.b-r.a)*i/8; const s=r.mid+r.L*Math.sin(th); coins.push({s,x:0,h:r.py-r.L*Math.cos(th)-1.1-groundY(s)}); } }
  coins.sort((a,b)=>a.s-b.s);
  return {obs,gaps,coins,smashes,topples,hints};
}
// rope geometry: pivot high over the middle of the gap
export function ropeOf(g){
  const L=30, mid=(g.s0+g.s1)/2+0.5, y=groundY(g.s0);
  const a=Math.asin((g.s0-0.3-mid)/L), b=Math.asin((g.s1+1.8-mid)/L);
  return {L,mid,a,b,py:y+3.1+L*Math.cos(a)};
}
