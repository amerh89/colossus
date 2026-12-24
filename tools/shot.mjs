import {chromium} from 'playwright-core';
const [,,url,out,w,h]=process.argv; const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w||1500,height:+h||900}}); p.on('console',m=>console.log('[c]',m.text().slice(0,300))); p.on('pageerror',e=>console.log('[err]',e.message));
await p.goto(url); await p.waitForFunction('document.title==="ready"',{timeout:90000}); console.log(await p.evaluate('window.done')); await p.screenshot({path:out,type:'jpeg',quality:85}); await b.close();
