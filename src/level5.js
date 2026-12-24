// Level 5, Colossus: the storm road, he tears the road out of the ground, a dive through the clouds, a run up his back, the last fight and the throw.
export default {
  id:5, name:'Colossus', line:'The storm is him.', storm:true, strikeS:1080, crystalS:1092, music:'music_storm', vStart:'v_storm', finale:true, lines:[[214,'v_tear'],[424,'v_dive'],[708,'v_back']],
  // height of the road. The same numbers are read by blender/body.py
  H:[[-60,0],[236,0],[246,2.2],[392,70.8],[404,76],[424,78],[446,72],[676,-106],[692,-112],[704,-112],[757,-92],[783,-80],[835,-61],[874,-46],[926,-16],[978,4],[1030,29],[1072,55],[1090,61],[1140,61.5]], smoothTo:230,
  lift:{s0:236,s1:246,a:.22,b:.47,from:192,to:226}, body:700,
  checkpoints:[0,229,396,701,1072], speed:[14,2.6,700,17.2],
  places:[{s:4,name:'The Storm Road'},{s:232,name:'He Tears the Road'},{s:410,name:'The Dive'},{s:712,name:'His Back'},{s:1062,name:'The Last Crystal'}],
  waves:[[80,'ring'],[60,'sweep'],[38,'ring'],[18,'sweep']], winTag:'The Ruined City is free', winTitle:'You freed the giant', coinGoal:230,
  build(k){ const {tall,low,bar,gate,lava,gap,wall,line,arc,weave,hint,crys,smash,beam,sweep,roll,dive,drock,dlow,dbar,chest,power,ALL}=k; const R={look:'rock'}, F={look:'fin'};
  // ========== 1. The Storm Road: his hands drag across it ==========
  line(0,12,7); weave(0,1,30,4); tall(42,0); line(1,40,4); weave(1,0,51,4);
  hint({s:52,act:'up',text:'Jump over his fingers'}); sweep(74,'low',1); arc(0,74,6,2.4); arc(-1,74,6,2.4); hint({s:82,act:'down',text:'Slide under his hand'}); sweep(103,'high',-1); line(0,94,7,2.6,.6);
  crys(121,[0,1]); tall(121,-1); line(0,112,4); line(0,124,3); gap(137,143); arc(0,140,6,2.3); smash(160,[0,1]); weave(0,-1,147,5); line(-1,159,4); sweep(178,'low',-1); arc(-1,178,6,2.4); arc(0,178,6,2.4); sweep(198,'high',1); line(0,189,7,2.6,.6); power(212,0,'magnet'); line(0,216,6);
  // ========== 2. He tears the road out of the ground: rocks roll down, his eyes burn ==========
  hint({s:236,act:'side',text:'Rocks! Get out of the way'}); line(0,234,6); roll(262,0); weave(0,-1,250,4); line(-1,260,5); roll(280,[-1,1]); weave(-1,0,270,4); line(0,280,4); roll(298,[-1,0]); weave(0,1,288,4); line(1,298,4); chest(292,-1,.1);
  gap(311,317); arc(1,314,6,2.3); arc(0,314,6,2.3); beam(334,[0,1]); weave(1,-1,320,6); line(-1,334,4); beam(350,[-1,0]); weave(-1,1,340,5,2.4); line(1,351,3); roll(367,[0,1]); weave(1,-1,356,5,2.2); line(-1,367,4); low(383,ALL,{look:'rockrow',row:true}); arc(-1,383,5,2.3); arc(0,383,5,2.3);
  hint({s:389,act:'up',text:'Jump!'}); line(0,391,5,2.6);
  // ========== 3. The Dive ==========
  dive(404,690); for(const l of [-1,0,1]) line(l,415,4,3.2,1.6); drock(446,0); weave(0,1,428,5,3.4,1.6); line(1,443,4,3.2,1.6); drock(470,[0,1]); weave(1,-1,454,6,3.2,1.6); line(-1,473,4,3.2,1.6); weave(-1,0,487,5,3.4,1.6); line(0,506,4,3.2,1.6);
  hint({s:506,act:'up',text:'Swipe up to fly higher'}); dlow(534); arc(0,534,6,3,2.6); arc(1,534,6,3,2.6); arc(-1,534,6,3,2.6); hint({s:541,act:'down',text:'Swipe down to dive lower'}); dbar(565); line(0,556,7,3,.5); line(1,556,7,3,.5); line(-1,556,7,3,.5);
  crys(590,ALL); line(0,580,3,3,1.6); line(0,594,3,3,1.6); drock(612,[-1,0]); weave(0,1,601,4,3,1.6); line(1,612,3,3,1.6); dlow(632); chest(634,-1,3.0); arc(0,632,6,3,2.6); arc(1,632,6,3,2.6); drock(652,[0,1]); weave(1,-1,640,5,2.8,1.6); line(-1,653,3,3,1.6); crys(671,ALL); line(0,664,2,3,1.6); line(0,677,4,3,1.2);
  // ========== 4. His back ==========
  line(0,708,5); lava(726); arc(0,726); arc(1,726); tall(742,[0,1],F); weave(0,-1,730,4); line(-1,741,4); gate(759,{look:'rib'}); line(-1,749,3); line(0,753,6,2.6,.6); gap(775,782); arc(0,778.5,6,2.4,2.2); arc(1,778.5,6,2.4,2.2); roll(799,[-1,0]); weave(0,1,787,4); line(1,798,4);
  smash(818,[0,1]); weave(1,-1,806,5,2.4); line(-1,818,4); crys(834,ALL); line(-1,827,2); hint({s:838,act:'wallR',text:'Go right, then jump at the wall'}); weave(-1,1,837,5,2.6); wall(856,882,1); line(1,886,3); lava(899,3); arc(1,899); arc(0,899); 
  roll(916,[0,1]); weave(1,-1,902,5,2.6); line(-1,915,4); gate(934,{look:'rib'}); line(-1,925,3); line(0,929,6,2.6,.6); smash(953,[-1,0]); weave(0,1,941,4); line(1,952,4); chest(967,-1,.1);
  // he turns his head and looks back at her
  beam(977,[1]); weave(1,0,965,4,2.4); line(0,977,3); beam(992,[-1,0]); weave(0,1,982,4,2.4); line(1,992,3); beam(1008,[0,1]); weave(1,-1,997,5,2.4); line(-1,1009,3); gate(1024,{look:'rib'}); line(-1,1016,7,2.6,.6); power(1032,-1,'shield'); roll(1041,[-1,0]); weave(-1,1,1031,4,2.6); line(1,1041,4); crys(1056,ALL); crys(1068,ALL); line(0,1048,3); line(0,1059,3); line(0,1071,3);
  } };
