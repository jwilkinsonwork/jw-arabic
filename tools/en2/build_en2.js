// Rebuild assets/en2.js from tools/en2/en2.tsv (Arabic core<TAB>English) and tools/en2/rules.tsv (regex<TAB>template).
// usage: node tools/en2/build_en2.js
const fs=require('fs'),path=require('path');const D=__dirname,R=path.join(D,'..','..');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8').split('\n').filter(l=>l.includes('\t')&&!l.startsWith('#')).map(l=>{const i=l.indexOf('\t');return [l.slice(0,i),l.slice(i+1)]});
const EN=Object.fromEntries(rd('en2.tsv').map(([a,e])=>[a.normalize('NFC').trim(),e.trim()]));const ENR=rd('rules.tsv').map(([r,t])=>{new RegExp(r);return [r.normalize('NFC'),t]});
fs.writeFileSync(path.join(R,'assets','en2.js'),'/* English for Phase 2–3 lessons (Units 7–15). Generated from tools/en2/en2.tsv and tools/en2/rules.tsv: edit those, not this file. */\nJW.EN='+JSON.stringify(EN)+';\nJW.ENR='+JSON.stringify(ENR)+';\n');
console.log('entries',Object.keys(EN).length,'rules',ENR.length);
