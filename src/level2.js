// Level 2, The Drowned Quarter: along the king's dam, down the great water slide, over the boats, through the sunken palace.
export default {
  id:2, name:'The Drowned Quarter', line:'Morning. The dam is breaking.', strikeS:1168, crystalS:1186, music:'music_canal', vStart:'v_dam', vEnd:'v_seal', dash:true,
  H:[[-60,46],[330,46],[352,42.5,1],[600,3.4,1],[618,1.2],[632,1.0],[640,2.4,1],[652,.4,1],[884,.4],[898,1.2],[1300,1.2]],
  zones:[{kind:'chute',s0:334,s1:640}],
  checkpoints:[0,318,664,890], speed:[13.2,2.6,900,16.4],
  places:[{s:4,name:"The King's Dam"},{s:338,name:'The Great Slide'},{s:668,name:'The Boats'},{s:894,name:'The Sunken Palace'}],
  winTag:'The gates are open', winTitle:'The water pushes him back', coinGoal:180,
  build(k){ const {tall,low,bar,column,gate,gap,wall,line,arc,weave,smash,hint,crys,water,pad,chest,power,ALL}=k;
  // ========== 1. The King's Dam: learn to kick on the run ==========
  line(0,14,8); hint({s:34,act:'tap',text:'Tap to kick the crystal'}); crys(62,0); tall(62,[-1,1]);
  line(0,70,4); hint({s:76,act:'tap',text:'Tap just before you reach it'}); crys(98,ALL); line(0,102,4);
  column(120); arc(0,120); tall(138,[-1,0]); crys(138,1); line(1,126,3);
  gate(158); line(1,148,8,2.6,.6); smash(182,[0]); line(-1,172,7); line(1,172,7);
  gap(204,209); arc(0,206.5,5,2.2); crys(226,[-1,0]); tall(226,1); line(-1,214,4);
  bar(244,[0,1]); tall(244,-1); line(0,234,7,2.6,.6); smash(266,[-1,0]); line(1,256,7);
  chest(283,1,2.2); low(283,1); tall(283,0); line(-1,276,5);
  smash(303,[0],{kind:'gap',s0:300,s1:306}); arc(0,303,5,2.4); hint({s:288,act:'up',text:'The dam breaks. Jump'});
  // ========== 2. The Great Slide: fast, steer between the rocks ==========
  line(0,318,6,2.8); hint({s:330,act:'side',text:'Slide! Swipe left and right'});
  tall(384,0,{look:'crag'}); weave(0,1,356,6,3); line(1,374,6,3);
  tall(414,[-1,1],{look:'crag'}); weave(1,0,392,6,3); line(0,412,4,3);
  tall(446,[0,1],{look:'crag'}); weave(0,-1,424,6,3); line(-1,444,4,3); power(456,-1,'magnet');
  gap(474,481); arc(-1,477.5,6,2.6,2.2); arc(0,477.5,6,2.6,2.2); arc(1,477.5,6,2.6,2.2);
  crys(508,ALL); line(0,490,4,3); line(0,513,5,3);
  tall(540,[-1,0],{look:'crag'}); weave(0,1,528,4,3); line(1,540,5,3);
  gap(568,576); arc(1,572,6,2.8,2.2); arc(0,572,6,2.8,2.2); chest(592,-1,.1);
  tall(604,[0],{look:'crag'}); line(1,590,7,3); line(-1,598,4,3);
  // the end of the slide throws her over the water
  pad(637,ALL,24,{look:'kicker'}); for(const l of ALL) arc(l,651,7,3,5.6);
  // ========== 3. The Boats: only the wood carries you ==========
  water(640,883.4,[[654,677,'all','raft'],[681.5,697,0],[689,709,1],[714,728,1],[720,741,0],[733,752,-1],[757,771,-1],[763,784,0],[789,806,'all','raft'],[811,826,0],[818,838,-1],[843,856,-1],[848,866,0],[762,783,1],[871,886,'all','raft']]);
  hint({s:672,act:'up',text:'Jump from boat to boat'}); line(0,666,3); arc(0,679,5,2.2); weave(0,1,690,5,2); line(1,701,3); arc(1,711.5,5,2.2); weave(1,0,721,5,2); weave(0,-1,733,5,2); line(-1,744,3); arc(-1,754.5,5,2.2); line(0,770,5); chest(778,1,.1); line(1,768,3);
  crys(799,ALL); arc(0,786.5,5,2.2); arc(0,808.5,5,2.2); weave(0,-1,818,5,2); line(-1,829,3); arc(-1,840.5,5,2.2); weave(-1,0,848,5,2); arc(0,868.5,5,2.2);
  // ========== 4. The Sunken Palace ==========
  power(896,0,'shield'); crys(912,ALL); line(0,902,3); bar(931,[-1,0]); tall(931,1); line(0,920,8,2.6,.6);
  tall(949,[0,1]); line(-1,940,7); hint({s:950,act:'wallL',text:'Go left, then jump at the wall'}); wall(966,996,-1);
  line(-1,1001,4); gate(1016); line(0,1008,7,2.6,.6); crys(1034,0); tall(1034,[-1,1]); line(0,1024,7);
  smash(1054,[0,1]); line(-1,1044,7); column(1071); arc(-1,1071); crys(1087,[-1,0]); tall(1087,1); line(0,1078,7);
  gap(1102,1107); arc(0,1104.5,5,2.2); tall(1121,[-1,0]); line(1,1112,7);
  crys(1136,ALL); crys(1147,ALL); crys(1158,ALL); line(0,1127,3); line(0,1139,2); line(0,1150,2);
  } };
