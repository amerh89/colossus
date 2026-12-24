// Level 3, Lantern Night: over the roofs, down the lantern lines, under the giant's eyes, up to the great bell.
const ROOFS=[[-60,62,30],[67,116,28.6],[122,166,26],[175,230,31],[236,288,28.4],[294,342,25],[438,484,20],[584,696,13],[724,786,13],[818,874,13],[885,922,19],[933,968,26],[979,1016,33],[1022,1040,33],[1052,1300,38.5]];
export default {
  id:3, name:'Lantern Night', line:'Midnight. He is looking for you.', night:true, strikeS:1078, crystalS:1090, music:'music_night', vStart:'v_night', vEnd:'v_bell', roofs:ROOFS,
  H:ROOFS.flatMap(([a,b,y])=>[[a,y,1],[b,y,1]]),
  checkpoints:[0,300,592,826], speed:[13.4,3.2,900,16.8],
  places:[{s:4,name:'The Rooftops'},{s:350,name:'The Lantern Lines'},{s:600,name:'Under His Eyes'},{s:878,name:'The Bell Tower'}],
  waves:[[80,'sweep'],[52,'ring'],[24,'sweep']], winTag:'The great bell rings', winTitle:'He remembers', coinGoal:160,
  build(k){ const {tall,low,bar,column,gate,gap,wall,rope,line,arc,weave,hint,crys,pad,zip,beam,chest,power,ALL}=k; const Q={look:'chimney'}, B={look:'planter'}, N={look:'laundry'};
  // ========== 1. The Rooftops ==========
  line(0,14,7); tall(36,0,Q); weave(0,1,20,5); line(1,32,5); gap(62,67); arc(1,64.5,5,2.2); arc(0,64.5,5,2.2);
  low(82,0,B); tall(82,1,Q); arc(0,82); gate(100,N); line(0,91,7,2.6,.6); gap(116,122); arc(0,119,5,2.4);
  tall(138,[-1,0],Q); line(1,128,7); hint({s:146,act:'none',text:'Land on the cloth to fly'}); pad(162,ALL,21); gap(166,175); for(const l of ALL) arc(l,172,7,2.7,5.0); chest(172,-1,5.4);
  crys(192,0); tall(192,[-1,1],Q); line(0,183,3); column(210,B); arc(0,210); gap(230,236); arc(0,233,5,2.4);
  tall(250,[0,1],Q); line(-1,241,6); bar(268,[-1,0],N); tall(268,1,Q); line(-1,258,8,2.6,.6); gap(288,294); arc(-1,291,5,2.4);
  power(302,0,'magnet'); tall(314,0,Q); line(1,306,6); line(-1,306,6);
  // ========== 2. The Lantern Lines ==========
  hint({s:324,act:'up',text:'Jump and grab the line'}); zip(342,438); hint({s:350,act:'side',text:'Swipe to change lines'});
  tall(372,0,{look:'lamps'}); line(0,352,4,3); weave(0,1,362,5,3); line(1,377,3,3); tall(396,[0,1],{look:'lamps'}); weave(1,-1,382,6,2.6); line(-1,398,3,3); tall(418,[-1],{look:'lamps'}); weave(-1,0,407,5,3); line(0,422,4,3);
  crys(456,ALL); line(0,446,3); line(0,460,8,2.8); zip(484,584); tall(512,[-1,0],{look:'lamps'}); weave(0,1,494,6,3); line(1,512,3,3); tall(536,[1],{look:'lamps'}); weave(1,0,520,5,3); line(0,535,3,3); chest(546,-1,1.1); tall(560,[-1,0],{look:'lamps'}); weave(0,1,544,5,3); line(1,560,6,3);
  // ========== 3. Under His Eyes ==========
  hint({s:600,act:'none',text:'He sees you. Leave the light!'}); beam(618,[0]); line(-1,606,8); line(1,606,8); beam(640,[-1,0]); line(1,630,8); low(658,1,B); tall(658,-1,Q); beam(658,[0]); arc(1,658);
  power(668,0,'shield'); beam(680,[0,1]); line(-1,670,7); weave(-1,1,686,4,2.6); wall(696,724,1);
  line(1,728,3); beam(744,[1]); beam(744,[0]); line(-1,734,7); gate(761,N); line(0,751,7,2.6,.6); beam(776,[-1,1]); line(0,770,5); rope(786,818);
  crys(836,ALL); line(0,825,3); beam(852,[0,1]); line(-1,843,7);
  // ========== 4. The Bell Tower: bounce up from roof to roof ==========
  pad(870,ALL,22); gap(874,885); for(const l of ALL) arc(l,880.5,7,2.7,5.2);
  tall(900,[-1,1],Q); line(0,892,6); pad(918,ALL,22); gap(922,933); for(const l of ALL) arc(l,928.5,7,2.7,5.2);
  beam(948,[-1,0]); line(1,940,6); pad(964,ALL,22); gap(968,979); for(const l of ALL) arc(l,974.5,7,2.7,5.2); chest(974.5,1,6.1);
  tall(995,[0,1],Q); line(-1,986,6); gap(1016,1022); arc(0,1019,5,2.4); pad(1036,ALL,21); gap(1040,1052); for(const l of ALL) arc(l,1046.5,7,2.7,4.9); line(0,1058,6,2.8);
  } };
