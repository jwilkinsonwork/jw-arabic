// node check.js 317  -> loads alf/l317.html: page errors, tabs, mobile overflow, link targets; spelling rules on the source
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const n=process.argv[2];const file=path.resolve(__dirname,'../../alf/l'+n+'.html');
const b=await chromium.launch();const errs=[];
for(const vp of [{width:1280,height:800},{width:390,height:800}]){
 const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(vp.width+': '+e.message));
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await p.goto('file://'+file);await p.waitForTimeout(600);
 const info=await p.evaluate(async()=>{const out={tabs:[],overflow:[],links:[]};
  const btns=[...document.querySelectorAll('button,a')].filter(x=>x.closest('nav,.tabs,.tabbar,[role=tablist]'));
  out.tabs=btns.map(x=>x.textContent.trim()).filter(Boolean);
  for(const x of btns){try{x.click()}catch(e){};await new Promise(r=>setTimeout(r,120));
   const w=document.documentElement.scrollWidth,c=document.documentElement.clientWidth;if(w>c+2)out.overflow.push(x.textContent.trim()+': '+w+'>'+c)}
  out.links=[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>h&&!/^(#|https?:|mailto:|javascript:)/.test(h));
  out.text=document.body.innerText.length;return out});
 if(vp.width===1280){console.log('tabs',info.tabs.length,info.tabs.join(' | ').slice(0,400));
  const bad=[...new Set(info.links)].filter(h=>!fs.existsSync(path.resolve(path.dirname(file),h.split('#')[0].split('?')[0])));console.log('links',new Set(info.links).size,'missing',JSON.stringify(bad))}
 console.log('viewport',vp.width,'overflow',JSON.stringify(info.overflow),'text',info.text);await p.close()}
console.log('errors',JSON.stringify(errs));await b.close();
const D=__dirname;const src=fs.readFileSync(path.join(D,'l'+n+'.js'),'utf8')+(fs.existsSync(path.join(D,'add'+n+'.js'))?fs.readFileSync(path.join(D,'add'+n+'.js'),'utf8'):'');
const flags=[];const add=(k,re)=>{let m;while((m=re.exec(src)))flags.push(k+': …'+src.slice(Math.max(0,m.index-25),m.index+25).replace(/\n/g,' ')+'…')};
add('fatha before alif',/(?<=[\u0621-\u064a][\u064b-\u0652]*[\u0621-\u064a]\u0651?)\u064e\u0627(?![\u064b])(?<!\u0643\u064e\u0627(?=\u0644))(?<!\u0643\u064e\u0627(?=[\u0621-\u064a]\u0652))/g);add('Persian ya',/\u06cc/g);add('alif maqsura + vowel',/\u0649[\u064e\u064f\u0650\u0652]/g);
add('mid-sentence vowelled wasl',/[\u0621-\u064a\u064b-\u0652»،؛] +\u0627[\u064f\u0650][\u0621-\u064a]/g);add('tanwin after alif',/\u0627\u064b/g);
console.log('spelling flags',flags.length);flags.slice(0,40).forEach(f=>console.log('  '+f));
})();
