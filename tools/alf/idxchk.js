// node idxchk.js  -> loads index.html in a browser, opens every Phase-5 unit, checks every lesson link exists
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');(async()=>{const R=path.resolve(__dirname,'../..');const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());const out=[];
for(const u of [23,24,25,26]){await p.goto('file://'+R+'/index.html#/p5/u'+u);await p.waitForTimeout(250);const l=await p.evaluate(()=>[...document.querySelectorAll('a.lesson')].map(a=>a.getAttribute('href')));out.push(u+':'+l.length);for(const h of l)if(!fs.existsSync(R+'/'+h))errs.push('missing '+h)}
console.log('index units',out.join(' '),'errors',JSON.stringify(errs));await b.close()})();
