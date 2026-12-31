// node dump.js key1,key2 BANK1,BANK2  -> JSON of text segments and bank stems, read from the kit (kitbase.js + alfpart.js)
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const keys=(process.argv[2]||'').split(',').filter(Boolean),banks=(process.argv[3]||'').split(',').filter(Boolean);
const exp=`window.__d=(function(){const o={};const keys=${JSON.stringify(keys)},banks=${JSON.stringify(banks)};
for(const k of keys)o[k]=YTX[k];for(const n of banks){try{o[n]=eval(n).map((x,i)=>i+' '+x[0]+' ⇒ '+x[1])}catch(e){o[n]='ERR '+e.message}}
o._num={};for(const k of keys){try{o._num[k]=[0,1,2].map(i=>typeof U21NUM[k]==='function'?U21NUM[k](i):U21NUM[k])}catch(e){o._num[k]=e.message}}return o})();})();`;
const html=fs.readFileSync(path.join(__dirname,'head.html'),'utf8')+fs.readFileSync(path.join(__dirname,'kitbase.js'),'utf8')+fs.readFileSync(path.join(__dirname,'alfpart.js'),'utf8')+exp+fs.readFileSync(path.join(__dirname,'tail.html'),'utf8');
const tmp=path.resolve(__dirname,'../../alf/_dump.html');fs.writeFileSync(tmp,html);
const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.error('PAGEERR',e.message));
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+tmp);
console.log(JSON.stringify(await p.evaluate(()=>window.__d),null,1));await b.close();fs.unlinkSync(tmp)})();
