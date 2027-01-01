// node shot.js 318 [tabId] [width] -> /tmp/shot_<n>_<tab>_<w>.png ; tab "test" also presses Start and reports how many questions render
const {chromium}=require('playwright');const path=require('path');
(async()=>{const n=process.argv[2],tab=process.argv[3]||'',w=+(process.argv[4]||1280);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
await p.goto('file://'+path.resolve(__dirname,'../../alf/l'+n+'.html')+(tab?'#'+tab:''));await p.waitForTimeout(600);
if(tab==='test'){const btn=await p.$('#test button.btn2, [id*=test] button.btn2');if(btn){await btn.click();await p.waitForTimeout(500)}
 console.log('question boxes',await p.evaluate(()=>document.querySelectorAll('.q, .question, [class*=quest]').length),'labels',await p.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&/· الدَّرْسُ 31\d · [أب]$/.test(e.textContent)).length))}
const out='/tmp/shot_'+n+'_'+(tab||'start')+'_'+w+'.png';await p.screenshot({path:out,fullPage:false});console.log(out,'errors',errs);await b.close()})();
