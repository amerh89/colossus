// Level 5, Colossus: the storm road, he tears the road out of the ground, chains across the open sky, a run up his back, the last fight and the throw.
export default {
  id:5, name:'Colossus', line:'The storm is him.', storm:true, strikeS:1080, crystalS:1092, music:'music_storm', vStart:'v_storm', finale:true, lines:[[214,'v_tear'],[416,'v_dive'],[700,'v_back']],
  // height of the road. The same numbers are read by blender/body.py
  H:[[-60,0],[236,0],[246,2.2],[392,70.8],[404,75],[478,54],[518,54],[592,28],[630,28],[690,-2],[704,-2],[757,18],[783,30],[835,49],[874,64],[926,94],[978,114],[1030,139],[1072,165],[1090,171],[1140,171.5]], smoothTo:230,
  lift:{s0:236,s1:246,a:.22,b:.47,from:192,to:226}, isles:[[478,518],[592,630]],
  checkpoints:[0,229,484,701,1072], speed:[13.6,2.2,700,16.2],
  places:[{s:4,name:'The Storm Road'},{s:232,name:'He Tears the Road'},{s:412,name:'The Long Chains'},{s:700,name:'His Back'},{s:1062,name:'The Last Crystal'}],
  waves:[[72,'ring'],[42,'sweep'],[18,'ring']], winTag:'The Ruined City is free', winTitle:'You freed the giant', coinGoal:210,
  build(k){ const {tall,low,bar,gate,lava,gap,wall,line,arc,weave,hint,crys,smash,beam,sweep,roll,zip,chest,power,ALL}=k; const F={look:'fin'}, G={look:'zgem'};
  // ========== 1. The Storm Road: his hands drag across it ==========
  line(0,12,8); tall(44,0); weave(0,1,33,4); line(1,44,4);
  hint({s:52,act:'up',text:'Jump over his fingers'}); weave(1,0,55,4); sweep(76,'low',1); arc(0,76,6,2.4); hint({s:86,act:'down',text:'Slide under his hand'}); sweep(108,'high',-1); line(0,98,8,2.6,.6);
  tall(134,[-1,0]); weave(0,1,121,5); line(1,134,4); sweep(160,'low',-1); weave(1,0,146,4); arc(0,160,6,2.4); sweep(188,'high',1); line(0,178,8,2.6,.6); line(0,204,8);
  // ========== 2. He tears the road out of the ground: rocks roll down ==========
  hint({s:234,act:'side',text:'Rocks! Get out of the way'}); line(0,232,7); roll(266,0); weave(0,-1,253,4); line(-1,264,6); power(284,-1,'magnet'); roll(294,[-1,1]); weave(-1,0,280,4); line(0,292,5); chest(309,1,.1); roll(322,[0,1]); weave(0,-1,308,5); line(-1,321,5); gap(341,347); arc(-1,344,6,2.3); arc(0,344,6,2.3); roll(368,[-1,0]); weave(-1,1,354,5,2.6); line(1,368,5);
  // ========== 3. The Long Chains: three lines through the open sky, down to his back ==========
  hint({s:386,act:'up',text:'Jump and grab the chain'}); line(0,384,6,3); zip(404,478); hint({s:414,act:'side',text:'Swipe to change chains'}); line(0,412,5,3); tall(444,0,G); weave(0,1,428,5,3); line(1,444,5,3);
  line(0,482,3); crys(498,ALL); line(0,502,5); zip(518,592); line(0,524,3,3); tall(544,[-1,0],G); weave(0,1,532,5,3); line(1,547,3,3); tall(570,[0,1],G); weave(1,-1,556,5,3); line(-1,571,5,3); chest(585,1,1.1);
  line(0,596,3); low(612,ALL,{look:'rockrow',row:true}); arc(0,612,5,2.3); arc(1,612,5,2.3); zip(630,690); line(0,637,3,3); tall(660,[0],G); weave(0,-1,645,5,3); line(-1,661,6,3); 
  // ========== 4. His back ==========
  line(0,704,7); tall(738,0,F); weave(0,1,724,5); line(1,738,5); gate(764,{look:'rib'}); weave(1,0,752,3); line(0,759,6,2.6,.6); gap(784,791); arc(0,787.5,6,2.4,2.2); arc(-1,787.5,6,2.4,2.2); roll(816,[-1,0]); weave(0,1,802,5); line(1,816,5);
  hint({s:834,act:'wallR',text:'Go right, then jump at the wall'}); line(1,834,5,3); wall(856,882,1); line(1,886,3); weave(1,0,895,4); lava(914,3); arc(0,914); arc(1,914); smash(940,[0,1]); weave(0,-1,924,5,2.8); line(-1,940,5); chest(955,-1,.1);
  // his head comes up and he looks back at her
  gate(972,{look:'rib'}); weave(-1,0,960,3); line(0,966,6,2.6,.6); beam(998,[0,1]); weave(0,-1,984,5); line(-1,998,5); beam(1026,[-1,0]); weave(-1,1,1012,5,2.8); line(1,1027,5); power(1040,1,'shield'); crys(1056,ALL); weave(1,0,1044,4,2.6); line(0,1060,6);
  } };
