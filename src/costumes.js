// Every costume: how it looks, how she gets it, and the small thing it helps with.
import {S,lvOf,keep} from './save.js';
export const COSTUMES=[
  {id:'messenger',name:'The Messenger',help:'The way she started.',perk:{},cape:{a:'#17745a',b:'#0a3f31',hem:'#d8a640',glow:'#0a3326'}},
  {id:'ember',name:'Ember Runner',help:'Coins near you fly to your hand.',price:400,perk:{pull:5},look:{lea:'#8e2417',pan:'#2a1512',sca:'#ff8a1e',gold:'#ffb347'},cape:{a:'#d8401a',b:'#8c1a12',hem:'#ffb52e',glow:'#6a1606',tail:true}},
  {id:'fox',name:'Night Fox',help:'Starts every run with a shield.',chest:3,perk:{shield:true},look:{lea:'#27346e',pan:'#10152e',sca:'#38d6e8',gold:'#7fe8ff',glow:[.05,.55,.75]},cape:{a:'#1d2a6b',b:'#0c1236',hem:'#43e0f2',glow:'#0b2c66',stars:true}},
  {id:'guard',name:"The King's Guard",help:'Every coin is worth half more points.',chest:2,perk:{score:1.5},model:'guard',cape:{a:'#f3ead6',b:'#d9cba8',hem:'#e0a02c',glow:'#4a3a18'}},
  {id:'smith',name:'Forge Walker',help:'A quarter more points, and coins come closer.',chest:4,perk:{score:1.25,pull:4},look:{lea:'#2c2a30',pan:'#17161a',sca:'#ff5a14',gold:'#ff9a3c',glow:[1.0,.30,.03]},cape:{a:'#2b2226',b:'#141014',hem:'#ff6a1a',glow:'#5a1604',stars:true}},
  {id:'storm',name:'Storm Rider',help:'A shield at the start, and coins are worth more.',chest:5,perk:{shield:true,score:1.25},look:{lea:'#5b4a8e',pan:'#1d1838',sca:'#ffd9f2',gold:'#ffe9a8',glow:[.75,.45,1.15]},cape:{a:'#7d6ad8',b:'#3a2a86',hem:'#ffe2a0',glow:'#3c2a90',stars:true}},
  {id:'crystal',name:'Crystal Heart',help:'Coin magnets last twice as long.',price:1500,perk:{long:2,pull:3},look:{lea:'#5a2ab0',pan:'#1b0f33',sca:'#e08cff',gold:'#f0c8ff',glow:[.62,.16,1.1]},cape:{a:'#8a3cff',b:'#3d1290',hem:'#f0c0ff',glow:'#4a12c0',tail:true}},
];
export const costume=id=>COSTUMES.find(c=>c.id===id)||COSTUMES[0];
export const has=c=>S.owned.includes(c.id);
// how to get it, in words
export const need=c=>c.price?`${c.price.toLocaleString('en')} coins`:`Find the 3 chests of level ${c.chest} (${Math.min(3,lvOf(c.chest).chests.length)} of 3)`;
export function tryUnlock(){ const out=[]; for(const c of COSTUMES) if(!has(c)&&c.chest&&lvOf(c.chest).chests.length>=3){ S.owned.push(c.id); out.push(c); } if(out.length) keep(); return out; }
export function buy(c){ if(has(c)||!c.price||S.bank<c.price) return false; S.bank-=c.price; S.owned.push(c.id); keep(); return true; }
