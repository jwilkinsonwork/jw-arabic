// usage: node tools/en2/coverage.js out.json $(ls $PWD/u{7,8,9,10,11,12}/l*.html | grep -v l69)
// coverage: for each lesson in en mode, visit every tab, sample generators, count untranslated Arabic prose nodes
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [out,...files]=process.argv.slice(2);const b=await chromium.launch();const res={};
for(const f of files){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.goto('file://'+f+'?lang=en');await p.waitForTimeout(400);
 const r=await p.evaluate(async()=>{const SK='.ar,.irab,.cloze,.tokens,.chips,.kb,script,style,input,textarea,.opts,.arin,.notr,#words,.tren';
  const RUN=/[ء-يٱ][ء-يً-ْٰٱـ]*(?:[  ،/]+[ء-يٱ][ء-يً-ْٰٱـ]*)*/g;
  const out=new Set();
  const add=root=>{const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(tw.nextNode()){const n=tw.currentNode;const el=n.parentElement;if(!el||el.closest(SK))continue;const t=n.nodeValue;if(!/[ء-ي]/.test(t))continue;
    if(/[A-Za-z]/.test(t))(t.match(RUN)||[]).forEach(x=>{if(JW.tr(x)==null&&x.split(' ').length>1)out.add(x)});else if(JW.tr(t.trim())==null)out.add(t.trim())}};
  const nt=document.querySelectorAll('#tabs button').length;for(let i=0;i<nt;i++){const t=document.querySelectorAll('#tabs button')[i];if(t)t.click();await new Promise(r=>setTimeout(r,60));add(document.body)}
  const X=window.__jw||{};const G={...(X.G||{}),...(X.WG||{})};const div=document.createElement('div');document.body.append(div);
  const addH=s=>{if(!s)return;div.innerHTML=s;JW.trDom(div);add(div)};
  for(const fn of Object.values(G)){for(let i=0;i<40;i++){let q;try{q=fn()}catch(e){break}if(!q||!q.prompt)break;addH(q.prompt);addH(q.hint);addH(q.explain);addH(q.scaffold)}}
  div.remove();return [...out]});
 res[f.split('/').slice(-2).join('/')]={left:r,errs};await p.close()}
fs.writeFileSync(out,JSON.stringify(res,null,1));let tot=0;for(const [k,v] of Object.entries(res)){tot+=v.left.length;if(v.errs.length)console.log(k,'ERR',v.errs)}console.log('untranslated',tot);await b.close()})();
