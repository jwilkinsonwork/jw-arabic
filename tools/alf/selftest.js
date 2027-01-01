// node selftest.js 317 -> runs the lesson's own questions: every multiple-choice item has its answer among distinct options,
// every cloze answer is among its chips, every "find the mistake" has one valid bad token, generators are sampled 30 times each.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const n=process.argv[2],D=__dirname;const rd=f=>fs.readFileSync(path.join(D,f),'utf8');
let les=rd('l'+n+'.js');if(!les.includes('JW.build({')){console.log('no JW.build({ found');process.exit(1)}
les=les.replace('JW.build({','JW.build(window.__cfg={');
const tmp=path.resolve(D,'../../alf/_self.html');fs.writeFileSync(tmp,rd('head.html')+rd('kitbase.js')+rd('alfpart.js')+les+rd('tail.html'));
const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+tmp);await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const C=window.__cfg,bad=[],cnt={};const strip=s=>String(s).replace(/<[^>]+>/g,'').slice(0,60);
 const chk=(q,where)=>{if(!q){bad.push(where+': missing');return}cnt[q.type]=(cnt[q.type]||0)+1;
  if(q.type==='mc'){const o=q.options||[];if(!o.includes(q.answer))bad.push(where+': answer not in options: '+strip(q.prompt));
   if(new Set(o).size!==o.length||o.length<3)bad.push(where+': options not distinct/too few: '+strip(q.prompt));if(!q.prompt||!q.explain)bad.push(where+': no prompt/explanation: '+strip(q.prompt))}};
 (C.donow||[]).forEach((q,i)=>chk(q,'donow'+i));
 (C.los||[]).forEach((lo,i)=>{const w='LO'+(i+1);if(lo.noPanel){if(!lo.objective)bad.push(w+': no objective');return}chk(lo.exitA,w+' exitA');chk(lo.exitB,w+' exitB');(lo.mc||[]).forEach((q,j)=>chk(q,w+' mc'+j));
  for(const k of ['objective','title','exitText','lead'])if(!lo[k])bad.push(w+': no '+k);
  (lo.mis||[]).forEach((m,j)=>{if(!(m.bad>=0&&m.bad<m.tokens.length)||!m.right||!m.why)bad.push(w+' mis'+j+': bad index/right/why')});
  if(lo.cloze){const ans=lo.cloze.parts.filter(x=>x&&typeof x==='object'&&'a' in x).map(x=>x.a);for(const a of ans)if(!lo.cloze.chips.includes(a))bad.push(w+' cloze: answer not in chips: '+a);
   if(new Set(lo.cloze.chips).size!==lo.cloze.chips.length)bad.push(w+' cloze: duplicate chips')}
  (lo.pairs||[]).forEach((pr,j)=>{if(!pr.ex||!pr.ex.prompt||!(pr.ex.steps||[]).length)bad.push(w+' pair'+j+': no worked example');chk(pr.yt,w+' pair'+j+' yt');
   if(pr.yt&&pr.yt.gen)for(let t=0;t<30;t++)chk(pr.yt.gen(),w+' pair'+j+' gen')})});
 const P=C.practice||{};for(const tier of ['green','yellow','red'])(P[tier]||[]).forEach(([lab,g])=>{for(let t=0;t<30;t++)chk(g(),'practice '+tier+' '+lab)});
 if(P.ext)for(const lv of Object.keys(P.ext))P.ext[lv].forEach((g,j)=>{for(let t=0;t<30;t++)chk(g(),'ext '+lv+j)});
 let test=0;if(C.test){const T=C.test.items;test=T.length;if(!(C.test.pass>0&&C.test.pass<=T.length))bad.push('test: pass mark out of range');for(const v of ['A','B']){const seen=new Set();T.forEach((it,i)=>{chk(it[v],'test '+v+i);if(!it.l)bad.push('test '+i+': no lesson');const k=it[v]&&it[v].prompt;if(seen.has(k))bad.push('test version '+v+': same question twice: '+strip(k));seen.add(k)})}T.forEach((it,i)=>{if(it.A&&it.B&&it.A.prompt===it.B.prompt)bad.push('test '+i+': versions A and B are the same question')})}
 const deck=C.deck||[];const ids=deck.map(d=>d.id);if(new Set(ids).size!==ids.length)bad.push('deck: duplicate ids');deck.forEach(d=>{if(!d.front||!d.back)bad.push('deck '+d.id+': empty side')});
 const page=(C.los||[]).reduce((a,lo)=>a+2+(lo.mc||[]).length,0);
 return {bad,cnt,los:(C.los||[]).length,pageQuestions:page,donow:(C.donow||[]).length,deck:deck.length,words:(C.wordlist||[]).length,vocab:(C.vocab||[]).length,writing:C.writing&&C.writing.words,test,pass:C.test&&C.test.pass}});
console.log(JSON.stringify({lesson:n,los:r.los,pageQuestions:r.pageQuestions,donow:r.donow,deck:r.deck,vocab:r.vocab,wordlist:r.words,writing:r.writing,test:r.test,pass:r.pass,sampled:r.cnt,pageErrors:errs}));
console.log('problems',r.bad.length);[...new Set(r.bad)].slice(0,40).forEach(x=>console.log('  '+x));await b.close();fs.unlinkSync(tmp)})();
