// Level 4, The King's Forge: a mine cart ride, a machine that hunts her, the casting hall, and a climb out before the lava.
export default {
  id:4, name:"The King's Forge", line:'Under the city. Something is hammering.', night:true, cave:true, strikeS:1034, crystalS:1036, music:'music_forge', vStart:'v_forge', vEnd:'v_hand', lines:[[686,'v_king']], finish:'climb', climbTop:47,
  H:[[-60,0],[150,0],[188,-5],[226,-15],[258,-11],[300,-23],[334,-19],[396,-34],[430,-34],[1300,-34]],
  zones:[{kind:'cart',s0:148,s1:436},{kind:'chase',s0:456,s1:640}],
  checkpoints:[0,142,446,672,1000], speed:[13.4,3.0,900,16.6],
  places:[{s:4,name:'The Old Mine'},{s:154,name:'The Rails'},{s:462,name:'The Grinder'},{s:680,name:'The Casting Hall'},{s:1008,name:'The Way Out'}],
  winTag:'The forge is broken', winTitle:'He came back for her', coinGoal:180,
  build(k){ const {tall,low,bar,gate,lava,gap,wall,rope,line,arc,weave,hint,crys,water,hammer,chest,power,ALL}=k; const C={look:'ore'}, B={look:'crate'}, N={look:'timber'};
  // ========== 1. The Old Mine ==========
  line(0,14,7); tall(38,0,C); weave(0,-1,20,5); line(-1,33,5); low(58,-1,B); tall(58,0,C); arc(-1,58); gate(78,N); line(-1,68,8,2.6,.6);
  crys(98,[-1,0]); tall(98,1,C); line(-1,86,4); gap(114,119); arc(-1,116.5,5,2.2); arc(0,116.5,5,2.2); line(0,126,8);
  // ========== 2. The Rails: she rides, the track is broken in places ==========
  hint({s:146,act:'side',text:'Swipe to change rails'}); line(0,152,6,3); tall(186,0,{look:'buffer'}); weave(0,1,168,5,3); line(1,184,4,3);
  gap(214,226,{lanes:[1]}); weave(1,0,197,5,3); line(0,213,5,3); tall(214,-1,{look:'buffer'}); gate(242,N); hint({s:226,act:'down',text:'Duck under the beam'}); line(0,232,7,3,.6);
  gap(264,271); hint({s:250,act:'up',text:'Jump the gap'}); arc(0,267.5,6,2.6,2.2); arc(-1,267.5,6,2.6,2.2); tall(294,[0,1],{look:'buffer'}); weave(0,-1,276,5,3); line(-1,292,4,3);
  gap(318,330,{lanes:[-1,0]}); weave(-1,0,304,3,3); weave(0,1,311,3,3); line(1,320,5,3); chest(346,1,2.2); low(346,1,B); line(0,338,5,3); gate(366,N); line(0,356,7,3,.6);
  gap(386,394); arc(0,390,6,2.8,2.2); arc(1,390,6,2.8,2.2); tall(414,[-1,0],{look:'buffer'}); weave(0,1,399,5,3); line(1,414,6,3);
  // ========== 3. The Grinder: the camera turns, she sees what hunts her ==========
  hint({s:458,act:'none',text:'Behind you! Swipe the way you see it'}); line(0,450,9,2.6); tall(494,0,C); weave(0,1,476,6,2.6); line(1,492,5); tall(517,[-1,1],C); weave(1,0,503,5,2.6); line(0,516,4);
  tall(541,[0,1],C); weave(0,-1,526,6,2.6); line(-1,541,5); low(565,ALL,{look:'pipe',row:true}); arc(-1,565,6,2.4); arc(0,565,6,2.4); arc(1,565,6,2.4); tall(589,[-1,0],C); weave(-1,1,573,6,2.6); line(1,588,5); power(604,1,'shield'); tall(613,1,C); weave(1,0,603,4,2.6); line(0,613,8);
  gap(655,662); hint({s:641,act:'up',text:'Jump!'}); arc(0,658.5,6,2.4,2.2);
  // ========== 4. The Casting Hall ==========
  line(0,676,4); hammer(700,[-1,0],1); weave(0,1,686,4,2.6); line(1,698,5); crys(722,ALL); line(1,712,3); hammer(744,[0,1],-1); weave(1,-1,728,6,2.4); line(-1,743,5);
  lava(764); arc(-1,764); arc(0,764); hammer(784,[-1,1],0); weave(-1,0,771,4,2.4); line(0,782,5); power(794,0,'magnet');
  water(806,884,[[806,818,'all','slab'],[823,838,0,'slab'],[831,848,1,'slab'],[853,865,1,'slab'],[857,871.5,0,'slab'],[861,873,-1,'slab'],[876.5,884,'all','slab']],{lava:true}); hint({s:794,act:'up',text:'The stones sink. Keep moving'}); arc(0,820.5,5,2.2); line(0,825,3); weave(0,1,833,4,2.2); line(1,842,2); arc(1,850.5,5,2.2); weave(1,0,859,4,2.2); arc(0,873.7,5,2.2); chest(868,-1,.1);
  gate(898,{look:'pipegate'}); line(0,888,8,2.6,.6); hammer(922,[0,1],-1); weave(0,-1,908,5,2.4); line(-1,921,4); hammer(942,[-1,0],1); weave(-1,1,928,5,2.4); line(1,941,5); wall(958,984,1); line(1,988,3); chest(996,-1,.1); crys(1006,ALL); crys(1018,ALL); line(0,998,3); line(0,1010,3);
  } };
