// Plays the game with the robot at iPhone size and saves pictures at chosen distances.
import {chromium} from 'playwright-core'; import fs from 'fs';
const [,,out='/tmp/shots',list='',cp0='0',url='http://localhost:5199/?test=1&dpr=1.5']=process.argv; fs.mkdirSync(out,{recursive:true}); const want=list.split(',').filter(Boolean).map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1.5,isMobile:true,hasTouch:true}); p.on('console',m=>{ const x=m.text(); if(!/vite|GL Driver|GPU stall/.test(x)) console.log('[c]',x.slice(0,400)); }); p.on('pageerror',e=>console.log('[err]',e.message,e.stack?.split('\n')[1]));
await p.goto(url); await p.waitForFunction('window.__ready',{timeout:120000}); 
if(want.includes(-1)){ await p.evaluate(()=>{ __g.step(.016); __g.draw(); }); await p.screenshot({path:`${out}/title.jpg`,type:'jpeg',quality:88}); }
await p.evaluate(c=>{ __g.play(); if(c){ __sim.reset(c,true); __g.setState('run'); } },+cp0); const S=want.filter(x=>x>=0); const info=[];
for(const s of S){ const r=await p.evaluate((s)=>{ let n=0; if(s<100){ for(let i=0;i<s;i++){ __g.bot(__sim); __g.step(1/30);} } else while(__sim.s<s&&!__sim.dead&&__sim.state!=='win'&&n++<20000){ __g.bot(__sim); __g.step(1/60); } if(s>=5000){ for(let i=0;i<(s-5000)*60;i++) __g.step(1/60); } __g.draw(); const I=__g.R.info.render; return {s:__sim.s.toFixed(1),st:__sim.state,dead:__sim.dead,calls:I.calls,tris:I.triangles,score:Math.round(__sim.score)}; },s); info.push(r); await p.waitForTimeout(80); await p.screenshot({path:`${out}/s${String(s).padStart(4,'0')}.jpg`,type:'jpeg',quality:88}); console.log(s,JSON.stringify(r)); }
await b.close();
