// node bankchk.js Z317A,Z317V,...  -> each item: 4 fields, answer among 3 distinct options, answer first
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const banks=process.argv[2].split(',');const D=__dirname;
const exp=`window.__d=(function(){const o={};for(const n of ${JSON.stringify(banks)}){const B=eval(n);o[n]={n:B.length,bad:B.map((x,i)=>(Array.isArray(x)&&x.length===4&&Array.isArray(x[2])&&x[2].length===3&&new Set(x[2]).size===3&&x[2][0]===x[1]&&x[0]&&x[3])?null:i).filter(i=>i!==null)}}return o})();})();`;
const html=fs.readFileSync(path.join(D,'head.html'),'utf8')+fs.readFileSync(path.join(D,'kitbase.js'),'utf8')+fs.readFileSync(path.join(D,'alfpart.js'),'utf8')+exp+fs.readFileSync(path.join(D,'tail.html'),'utf8');
const tmp=path.resolve(D,'../../alf/_dump.html');fs.writeFileSync(tmp,html);const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.error('PAGEERR',e.message));
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+tmp);console.log(JSON.stringify(await p.evaluate(()=>window.__d)));await b.close();fs.unlinkSync(tmp)})();
