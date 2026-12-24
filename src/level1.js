// Level 1, The Market Road. Distances in metres from the start.
export default {
  id:1, name:'The Market Road', line:'Sunset. The giant wakes up.', arm:true, armS:962, strikeS:1212, crystalS:1224, music:'music_run', music2:'music_arm', music2S:940, vStart:'v_start', vEnd:'v_crystal',
  // height of the road: [distance, height]. The same numbers are in blender/city.py
  H:[[-60,0],[326,0],[366,9],[640,9],[686,1.5],[962,1.5],[968,3.2],[976,8.5],[990,12.5],[1004,15.5],[1090,45],[1102,48],[1110,50.5],[1192,85],[1204,88.5],[1216,90],[1300,90]], smoothTo:960,
  checkpoints:[0,338,652,906], speed:[13,4.2,880,15.8],
  places:[{s:4,name:'The Market Road'},{s:352,name:'The Broken Aqueduct'},{s:676,name:'Plaza of Kings'},{s:908,name:'The Last Bridge'},{s:985,name:"The Giant's Arm"}],
  waves:[[72,'ring'],[38,'ring']], winTag:'First crystal broken', winTitle:'The giant feels it', coinGoal:200,
  build(k){ const {tall,low,bar,column,gate,lava,spike,gap,wall,rope,line,arc,weave,smash,topple,hint,chest,power}=k;
  // ========== 1. The Market Road: learn each move ==========
  line(0,16,7); 
  hint({s:44,act:'side',text:'Swipe left or right'});
  tall(66,0); weave(0,-1,46,5); line(-1,60,4); weave(0,1,46,5); line(1,60,4);
  hint({s:80,act:'up',text:'Swipe up to jump'});
  column(96); line(0,78,4); arc(0,96);
  hint({s:108,act:'down',text:'Swipe down to slide'});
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
  hint({s:404,act:'wallR',text:'Go right, then jump at the wall'});
  weave(0,1,398,6,2.4); wall(420,452,1);
  line(1,456,4); column(476); arc(1,476);
  gate(493); line(0,485,6,2.6,0.6);
  hint({s:506,act:'up',text:'Jump and grab the rope'});
  line(0,504,4); rope(519,552);
  tall(572,[0,1]); line(-1,564,6);
  topple(592,1); arc(-1,592);
  weave(-1,-1,600,5); wall(616,646,-1);
  line(-1,650,4); weave(-1,1,664,7,2.6);

  // ========== 3. Plaza of Kings: the giant is right beside you ==========
  smash(706,[1]); line(0,698,5);
  smash(724,[-1,0]); line(1,716,6);
  low(742,1); tall(742,0); line(-1,734,6);
  smash(764,[0],{kind:'gap',s0:761,s1:767}); arc(0,764,5,2.4); hint({s:745,act:'up',text:'The road broke. Jump over it'});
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


  chest(172,1,2.3); chest(604,-1,.2); chest(1130,1,2.2); power(320,0,'magnet'); power(690,1,'shield'); power(1016,0,'magnet');
  } };
