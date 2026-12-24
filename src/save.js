// What the phone remembers: coins, stars, chests, costumes. Old scores from the first version are kept.
const K='colossus_save', get=k=>{ try{ return localStorage.getItem(k); }catch{ return null; } };
const fresh=()=>({bank:0,owned:['messenger'],worn:'messenger',last:1,lv:{}});
let d; try{ d={...fresh(),...JSON.parse(get(K)||'{}')}; }catch{ d=fresh(); }
if(!get(K)&&(+get('col_wins')||0)>0) d.lv[1]={best:+get('col_best')||0,stars:1,wins:+get('col_wins'),chests:[]};
export const S=d; export const keep=()=>{ try{ localStorage.setItem(K,JSON.stringify(d)); }catch{} };
export const lvOf=i=>d.lv[i]||={best:0,stars:0,wins:0,chests:[]};
export const stars=()=>Object.values(d.lv).reduce((a,b)=>a+(b.stars||0),0);
export const isOpen=i=>i===1||(d.lv[i-1]?.wins||0)>0||(d.lv[i]?.wins||0)>0;
