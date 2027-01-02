// node wordlists.js 313 329 > /tmp/wl.json  -> each lesson's wordlist (as built) for rewriting the lexicon rows
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const D=__dirname,a=+process.argv[2],z=+process.argv[3];const rd=f=>fs.readFileSync(path.join(D,f),'utf8');
const b=await chromium.launch();const out={};
for(let n=a;n<=z;n++){let les=rd('l'+n+'.js').replace('JW.build({','JW.build(window.__cfg={');
 const tmp=path.resolve(D,'../../alf/_wl.html');fs.writeFileSync(tmp,rd('head.html')+rd('kitbase.js')+rd('alfpart.js')+les+rd('tail.html'));
 const p=await b.newPage();await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+tmp);await p.waitForTimeout(300);
 out[n]=await p.evaluate(()=>({w:window.__cfg.wordlist||[],short:window.__cfg.short,unit:window.__cfg.unit,id:window.__cfg.id}));await p.close();fs.unlinkSync(tmp)}
await b.close();console.log(JSON.stringify(out))})();
