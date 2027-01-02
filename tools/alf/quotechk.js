// every ar('…','sm') literal in the lesson source must be found in YTX (split on …)
const fs=require('fs');const {execSync}=require('child_process');
const n=process.argv[2];const src=fs.readFileSync(`l${n}.js`,'utf8');
const ytx=JSON.parse(execSync(`node exp.js "Object.values(YTX).flat().join(' ¦ ')"`,{maxBuffer:1e9}).toString());
const bad=[];for(const m of src.matchAll(/ar\('([^']+)','sm'\)/g)){for(const part of m[1].split('…')){const t=part.trim();if(t&&!ytx.includes(t))bad.push(t)}}
console.log(bad.length,'not in YTX');bad.forEach(b=>console.log('  '+b));
