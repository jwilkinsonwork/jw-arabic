// node exp.js "JS expression evaluated inside the kit closure"  -> prints JSON
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const D=__dirname;const exp=`window.__d=(${process.argv[2]});})();`;
const html=fs.readFileSync(path.join(D,'head.html'),'utf8')+fs.readFileSync(path.join(D,'kitbase.js'),'utf8')+fs.readFileSync(path.join(D,'alfpart.js'),'utf8')+exp+fs.readFileSync(path.join(D,'tail.html'),'utf8');
const tmp=path.resolve(D,'../../alf/_exp.html');fs.writeFileSync(tmp,html);const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.error('PAGEERR',e.message));
await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+tmp);process.stdout.write(JSON.stringify(await p.evaluate(()=>window.__d)));await b.close();fs.unlinkSync(tmp)})();
