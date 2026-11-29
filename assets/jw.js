/* JW Arabic lesson engine · © J. Wilkinson 2026 · All rights reserved
   A lesson page loads this file, then calls JW.build(config). */
(function(){
'use strict';
const JW=window.JW={};

/* ---------- storage ---------- */
const store={get(k,d){try{const v=localStorage.getItem('jwar:'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('jwar:'+k,JSON.stringify(v))}catch(e){}},
  keys(prefix){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('jwar:'+prefix))out.push(k.slice(5))}}catch(e){}return out}};
const settings=store.get('settings',{strict:true,kb:true,big:false});

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
function h(tag,attrs,...kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){if(k==='class')e.className=attrs[k];else if(k==='html')e.innerHTML=attrs[k];else if(k.startsWith('on'))e.addEventListener(k.slice(2),attrs[k]);else if(attrs[k]!==false&&attrs[k]!=null)e.setAttribute(k,attrs[k])}for(const c of kids.flat()){if(c==null)continue;e.append(c.nodeType?c:document.createTextNode(c))}return e}
const ar=(t,cls)=>`<span class="ar${cls?' '+cls:''}">${t}</span>`;
const arx=(parts,cls='sm')=>`<span class="ar ${cls}" dir="rtl">${parts.join(' + ')}</span>`;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const optsFrom=(ans,pool,n=4)=>{const s=new Set([ans]);for(const x of shuffle(pool)){if(s.size>=n)break;s.add(x)}return shuffle([...s])};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- Arabic answer checking ---------- */
const HARAKAT=/[ً-ٰٟ]/g;
function norm(s){
  s=(s||'').normalize('NFD').replace(/ـ/g,'').replace(/\?/g,'؟').replace(/,/g,'،');
  s=s.replace(/ٱ/g,'ا');
  s=s.replace(/ٰ/g,'َ').replace(/ََ/g,'َ'); // dagger alif: هٰذا = هَذا                       // alif wasla typed as ٱ = ا
  s=s.replace(/اً/g,'ًا');                          // tanwin fath before or after the alif
  s=s.replace(/[.،؟!:؛"'()]/g,' ');
  s=s.replace(/ْ/g,'');                        // sukun optional
  s=s.replace(/َ(?=ّ?(ا|ى))/g,'');                 // fatha before alif optional
  s=s.replace(/ِ(?=ّ?ي)/g,'');                   // kasra before ya optional
  s=s.replace(/ُ(?=ّ?و)/g,'');                   // damma before waw optional
  s=s.replace(/\s+/g,' ').trim();
  s=s.replace(/(^| )([وف][ً-ٟ]*) /g,'$1$2'); // و and فـ join the next word
  return s.normalize('NFC');
}
const skel=s=>norm(s).replace(HARAKAT,'');
function check(given,answers){
  const g=norm(given);if(!g)return{state:'empty'};
  for(const a of answers){if(norm(a)===g)return{state:'right'}}
  for(const a of answers){if(skel(a)===skel(given))return settings.strict?{state:'vowels'}:{state:'right',loose:true}}
  return{state:'wrong'};
}

/* ---------- shared data ---------- */
const PR=[
 {k:'ana',en:'I',ar:'أَنا',suf:'ِي',poss:'my',obj:'me'},
 {k:'nahnu',en:'we',ar:'نَحْنُ',suf:'نا',poss:'our',obj:'us'},
 {k:'anta',en:'you (m. sing.)',ar:'أَنْتَ',suf:'كَ',poss:'your (m. sing.)',obj:'you (m. sing.)'},
 {k:'anti',en:'you (f. sing.)',ar:'أَنْتِ',suf:'كِ',poss:'your (f. sing.)',obj:'you (f. sing.)'},
 {k:'antuma',en:'you two',ar:'أَنْتُما',suf:'كُما',poss:'your (two)',obj:'you two'},
 {k:'antum',en:'you (m. pl.)',ar:'أَنْتُمْ',suf:'كُمْ',poss:'your (m. pl.)',obj:'you (m. pl.)'},
 {k:'antunna',en:'you (f. pl.)',ar:'أَنْتُنَّ',suf:'كُنَّ',poss:'your (f. pl.)',obj:'you (f. pl.)'},
 {k:'huwa',en:'he',ar:'هُوَ',suf:'هُ',poss:'his',obj:'him'},
 {k:'hiya',en:'she',ar:'هِيَ',suf:'ها',poss:'her',obj:'her'},
 {k:'huma',en:'they two',ar:'هُما',suf:'هُما',poss:'their (two)',obj:'them (two)'},
 {k:'hum',en:'they (m.)',ar:'هُمْ',suf:'هُمْ',poss:'their (m.)',obj:'them (m.)'},
 {k:'hunna',en:'they (f.)',ar:'هُنَّ',suf:'هُنَّ',poss:'their (f.)',obj:'them (f.)'}];
const P=Object.fromEntries(PR.map(p=>[p.k,p]));
Object.assign(JW,{store,settings,$,h,ar,arx,shuffle,pick,optsFrom,cap,norm,skel,check,PR,P});

/* ---------- page skeleton ---------- */
let C,LESSON,KB,panels,tabsEl,doneTabs;
const CATS={vowels:'Vowels wrong, letters right',pronoun:'Stand-alone vs attached pronoun',al:'الـ with an ending',taa:'ة not changed to ت',agree:'Agreement (gender/number)',vocab:'Vocabulary',other:'Other',
  sun:'Sun and moon letters',wasl:'The alif of الـ after a vowel',dem:'This / that: wrong word',phrase:'Sentence or phrase',def:'الـ on noun and adjective',gen:'الْجَرُّ بَعْدَ حَرْفِ الْجَرِّ',order:'خَبَرٌ مُقَدَّمٌ (there is)',laysa:'صِيغَةُ لَيْسَ',acc:'النَّصْبُ',hi:'ـهُ → ـهِ after i/y',maqsura:'ى → ي before an ending',
  past:'بِناءُ الْماضِي (past ending)',vso:'الْفِعْلُ قَبْلَ الْفاعِلِ (agreement)',dual:'الْمُثَنّى (dual)',kana:'صِيغَةُ كانَ',pref:'حُرُوفُ الْمُضارَعَةِ',vowel:'حَرَكَةُ عَيْنِ الْمُضارِعِ',pres:'صِيغَةُ الْمُضارِعِ',you:'صِيَغُ الْمُخاطَبِ',tense:'الزَّمَنُ وَالضَّمِيرُ',obj:'ضَمِيرُ النَّصْبِ عَلَى الْفِعْلِ',waw:'الْأَلِفُ الْفارِقَةُ'};

function skeleton(){
  document.title=`JW Arabic · Unit ${C.unit} Lesson ${C.n} · ${C.short||C.title}`;
  const body=document.body;body.innerHTML='';
  const set=h('div',{class:'settings',id:'settings'},
    h('label',{},'Strict vowels ',h('input',{type:'checkbox',id:'optStrict'})),
    h('div',{class:'muted',style:'font-size:.8rem;margin-top:-6px'},'On: an answer only counts if every vowel is right. Off: correct letters are accepted, with a note.'),
    h('label',{},'Arabic keyboard on screen ',h('input',{type:'checkbox',id:'optKb'})),
    h('label',{},'Larger text ',h('input',{type:'checkbox',id:'optBig'})),
    h('hr',{style:'border:0;border-top:1px solid var(--line)'}),
    h('button',{class:'btn3',id:'resetBtn',style:'width:100%'},"Reset this lesson's progress"));
  body.append(
    h('header',{class:'top'},h('a',{class:'home',href:C.home||'../index.html#/p'+(C.unit<=6?1:C.unit<=12?2:C.unit<=17?3:4)+'/u'+C.unit,title:'Back to this unit'},'JW Arabic'),h('h1',{},`Unit ${C.unit} · Lesson ${C.n} · ${C.title}`),h('button',{class:'btn',id:'setBtn','aria-haspopup':'true'},'Settings'),set),
    h('nav',{class:'tabs',id:'tabs'}),
    h('main',{id:'main'}),
    h('footer',{},h('span',{class:'stamp'},'JW'),h('span',{class:'lotag',id:'lotag'}),h('span',{},'© J. Wilkinson 2026 · All rights reserved')),
    h('div',{class:'modal',id:'matchModal'},h('div',{class:'box'},h('button',{class:'close','data-close':''},'×'),h('h2',{},'Match the definitions'),h('p',{class:'muted'},'Tap an Arabic term, then its English meaning. When all are paired, they are checked.'),h('div',{class:'match',id:'matchArea'}),h('div',{class:'row',style:'margin-top:14px'},h('button',{class:'btn3',id:'matchRetry'},'Try again')),h('div',{class:'fb ok',id:'matchFb'},'Correct!'))),
    h('div',{class:'modal',id:'prereqModal'},h('div',{class:'box',id:'prereqBox'},h('button',{class:'close','data-close':''},'×'),h('h2',{},'Prerequisite knowledge'))),
    h('div',{class:'kb',id:'kb'}));
}
function panel(id,tab,lo){const s=h('section',{class:'panel',id,'data-tab':tab});if(lo)s.dataset.lo=lo;$('#main').append(s);return s}

/* ---------- error log ---------- */
function logErr(prompt,given,expected,cat){const log=store.get('errlog',[]);log.push({d:new Date().toISOString().slice(0,16).replace('T',' '),l:LESSON,q:String(prompt).replace(/<[^>]+>/g,''),g:given,e:expected,c:cat});store.set('errlog',log);renderErr()}
function guessCat(given,ans,base){
  if(C.guessCat){const c=C.guessCat(given,ans,base);if(c)return c}
  const g=skel(given),a=skel(ans);
  if(/(^| )و?ال\S*(ه|ها|هما|هم|هن|ك|كما|كم|كن|نا|ي)( |$)/.test(g)&&!/(^| )و?ال\S*(ه|ها|هما|هم|هن|ك|كما|كم|كن|نا)( |$)/.test(a))return'al';
  if(/ة(ه|ها|هما|هم|هن|ك|كما|كم|كن|نا|ي)/.test(g))return'taa';
  return base||'other';
}
JW.logErr=(...a)=>logErr(...a);

/* ---------- question engine ---------- */
function Question(spec,host){
  const wrap=h('div',{class:'q '+(spec.level||'')});host.append(wrap);
  let q,tries,done,input;
  function load(nq){q=nq;tries=0;done=false;render()}
  function render(){
    wrap.innerHTML='';
    const head=h('div',{class:'qhead'},h('span',{class:'muted',style:'font-size:.85rem;font-weight:600'},spec.label||''),h('div',{class:'attempts',title:'Wrong attempts'},[0,1,2].map(()=>h('span'))));
    wrap.append(head,h('div',{class:'prompt',html:q.prompt}));
    if(q.scaffold)wrap.append(h('div',{class:'scaffold',html:q.scaffold}));
    const fb=h('div',{class:'fb'});
    if(q.type==='mc'){
      const box=h('div',{class:'opts'});
      shuffle(q.options).forEach(o=>{const b=h('button',{class:'opt',html:q.arOpts===false?o:ar(o)});b.onclick=()=>submit(o,b,fb,box);box.append(b)});
      wrap.append(box,fb);
    }else{
      input=h('input',{class:'arin',dir:'rtl',lang:'ar',autocomplete:'off',spellcheck:'false','aria-label':'Your answer in Arabic'});
      const go=h('button',{class:'btn2'},'Check');
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go.click()}});
      input.addEventListener('focus',()=>KB.attach(input));
      go.onclick=()=>submit(input.value,null,fb);
      wrap.append(h('div',{class:'answer-row'},input,go),fb);
    }
  }
  function marks(){wrap.querySelectorAll('.attempts span').forEach((s,i)=>s.classList.toggle('x',i<tries))}
  function finish(fb,cls,html){fb.className='fb show '+cls;fb.innerHTML=html;done=true;
    const again=h('div',{class:'row again'});
    if(spec.gen&&!spec.single)again.append(h('button',{class:'btn3',onclick:()=>load(spec.gen())},cls==='ok'?'Practise again with new words':'Try a similar question'));
    fb.append(again);
    if(spec.onDone)spec.onDone(cls==='ok',tries);
  }
  const shown=()=>q.type==='mc'?(q.arOpts===false?q.answer:ar(q.answer,'sm')):ar(q.answers[0],'sm');
  const withAns=()=>{const ex=q.explain||'';const ans=q.type==='mc'?q.answer:q.answers[0];return skel(ex.replace(/<[^>]+>/g,' ')).includes(skel(ans))&&q.type!=='mc'?ex:shown()+'. '+ex};
  function submit(val,btn,fb,box){
    if(done)return;
    let res;
    if(q.type==='mc')res={state:val===q.answer?'right':'wrong'};
    else{res=check(val,q.answers);if(res.state==='right'&&q.rejectIf){const m=q.rejectIf(val);if(m)res={state:'wrong',msg:m}}}
    if(res.state==='empty'){fb.className='fb show warn';fb.textContent='Type your answer first.';return}
    if(res.state==='right'){
      if(btn){btn.classList.add('right');box.querySelectorAll('button').forEach(b=>b.disabled=true)}
      if(input)input.disabled=true;
      if(res.loose&&!q.answers.some(a=>norm(a)===norm(val))){const ex=q.explain||'';const hasAns=skel(ex.replace(/<[^>]+>/g,'')).includes(skel(q.answers[0]));
        finish(fb,'ok','<b>Letters correct.</b> Your vowels differ from the full answer: '+(hasAns?ex:ar(q.answers[0],'sm')+' '+ex));return}
      finish(fb,'ok','<b>Correct.</b> '+(q.explain||''));return}
    tries++;marks();
    if(btn){btn.classList.add('wrong');btn.disabled=true}
    const cat=res.state==='vowels'?'vowels':(q.type==='mc'?(q.cat||'other'):guessCat(val,q.answers[0],q.cat));
    logErr(q.prompt,val,q.type==='mc'?q.answer:q.answers[0],cat);
    if(spec.single){
      if(input)input.disabled=true;if(box)box.querySelectorAll('button').forEach(b=>b.disabled=true);
      finish(fb,'no','<b>Not quite.</b> '+withAns());return}
    if(tries>=3){
      if(input)input.disabled=true;if(box)box.querySelectorAll('button').forEach(b=>b.disabled=true);
      finish(fb,'no','<b>The answer:</b> '+withAns());return}
    fb.className='fb show '+(res.state==='vowels'?'warn':'no');
    fb.innerHTML=(res.state==='vowels'?'<b>Letters right, vowels wrong.</b> Check every vowel, including the حَرَكَةُ الْإِعْرابِ (case ending) at the end.':'<b>Not yet.</b> '+(res.msg||'Try again.'))+(tries>=2&&q.hint?'<div style="margin-top:6px"><b>Hint:</b> '+q.hint+'</div>':'');
  }
  load(spec.first||spec.gen());
  return{reload:()=>load(spec.gen())};
}
JW.Question=Question;

/* ---------- worked example + your turn ---------- */
function pair(host,ex,yt){
  const c1=h('div',{class:'card'},h('span',{class:'pill'},'Worked example'),h('div',{class:'prompt',style:'margin-top:8px',html:ex.prompt}));
  const ol=h('ol',{class:'steps'});ex.steps.forEach((s,i)=>ol.append(h('li',{class:i?'hidden':'',html:s})));
  const nb=h('button',{class:'btn3'},'Next step');nb.onclick=()=>{const hid=ol.querySelector('li.hidden');if(hid)hid.classList.remove('hidden');if(!ol.querySelector('li.hidden'))nb.disabled=true};
  c1.append(ol,nb);
  const c2=h('div',{class:'card'},h('span',{class:'pill yellow'},'Your turn'));
  host.append(c1,c2);
  Question({label:'',first:yt,gen:yt.gen},c2);
}
/* ---------- misconception ---------- */
function misconception(host,m){
  const c=h('div',{class:'card'});
  c.append(h('div',{html:m.intro||`A learner translated <b>${m.en}</b> and wrote this. Tap the word with the mistake.`}));
  const toks=h('div',{class:'tokens'});const fb=h('div',{class:'fb'});
  m.tokens.forEach((t,i)=>{const b=h('button',{class:'tok ar'},t);b.onclick=()=>{
    if(i===m.bad){b.classList.add('hit');fb.className='fb show ok';fb.innerHTML=m.why+'<div style="margin-top:6px">Correct version: '+ar(m.right,'sm')+'</div>';toks.querySelectorAll('button').forEach(x=>x.disabled=true)}
    else{b.classList.remove('miss');void b.offsetWidth;b.classList.add('miss');fb.className='fb show warn';fb.textContent='That word is fine. Look again.'}};toks.append(b)});
  c.append(toks,fb);host.append(c);
}
/* ---------- concept check ---------- */
function cloze(host,parts,chips){
  const c=h('div',{class:'card'});const p=h('div',{class:'cloze'});const gaps=[];let sel=null;
  parts.forEach(x=>{if(typeof x==='string')p.append(h('span',{html:x}));else{const g=h('span',{class:'gap',tabindex:0});g._ans=x.a;g._val=null;g.onclick=()=>{if(g._val!=null){g._chip.classList.remove('used');g._val=null;g.innerHTML='';g.className='gap'}sel=g;gaps.forEach(z=>z.classList.toggle('sel',z===g))};gaps.push(g);p.append(g)}});
  const cb=h('div',{class:'chips'});
  shuffle(chips).forEach(t=>{const ch=h('button',{class:'chip',html:/[؀-ۿ]/.test(t)?ar(t,'sm'):t});ch.onclick=()=>{const g=sel&&sel._val==null?sel:gaps.find(z=>z._val==null);if(!g)return;g._val=t;g._chip=ch;g.innerHTML=ch.innerHTML;g.classList.remove('sel');ch.classList.add('used');sel=null};cb.append(ch)});
  const fb=h('div',{class:'fb'});
  const chk=h('button',{class:'btn2'},'Check');chk.onclick=()=>{let ok=0;gaps.forEach(g=>{g.classList.remove('good','bad');if(g._val==null)return;const r=g._val===g._ans;g.classList.add(r?'good':'bad');if(r)ok++});
    if(ok===gaps.length){fb.className='fb show ok';fb.textContent='Correct!'}else{fb.className='fb show no';fb.textContent=`${ok} of ${gaps.length} right. Tap a wrong word to take it out.`;logErr('Concept check','','','other')}};
  c.append(p,cb,h('div',{class:'row'},chk),fb);host.append(c);
}
Object.assign(JW,{pair,misconception,cloze});

/* ---------- إعراب lines: word, role, case, sign, عامل ---------- */
const SIGN={nasb:(w,o)=>o.num==='d'||(!o.num&&/َيْنِ$/.test(w))?'الْياءُ':o.num==='pm'||(!o.num&&/ِينَ$/.test(w))?'الْياءُ':o.num==='pf'||(!o.num&&/(اتٍ|اتِ)$/.test(w))?'الْكَسْرَةُ نِيابَةً عَنِ الْفَتْحَةِ':'الْفَتْحَةُ',
  raf:(w,o)=>o.num==='d'||(!o.num&&/انِ$/.test(w))?'الْأَلِفُ':o.num==='pm'||(!o.num&&/ُونَ$/.test(w))?'الْواوُ':'الضَّمَّةُ',
  jarr:(w,o)=>o.num==='d'||(!o.num&&/َيْنِ$/.test(w))?'الْياءُ':o.num==='pm'||(!o.num&&/ِينَ$/.test(w))?'الْياءُ':o.num==='mf'?'الْفَتْحَةُ نِيابَةً عَنِ الْكَسْرَةِ':'الْكَسْرَةُ'};
// the five nouns (أَبٌ، أَخٌ، حَمٌ، فُو، ذُو) when مضاف: و / ا / ي
const FIVE={raf:'الْواوُ',nasb:'الْأَلِفُ',jarr:'الْياءُ'};
const NOUN={nasb:'نَصْبِهِ',raf:'رَفْعِهِ',jarr:'جَرِّهِ'};
const MABNI={ana:'السُّكُونِ لِاتِّصالِهِ بِتاءِ الْفاعِلِ',anta:'السُّكُونِ لِاتِّصالِهِ بِتاءِ الْفاعِلِ',anti:'السُّكُونِ لِاتِّصالِهِ بِتاءِ الْفاعِلِ',antuma:'السُّكُونِ لِاتِّصالِهِ بِتاءِ الْفاعِلِ',antum:'السُّكُونِ لِاتِّصالِهِ بِتاءِ الْفاعِلِ',antunna:'السُّكُونِ لِاتِّصالِهِ بِتاءِ الْفاعِلِ',
  nahnu:'السُّكُونِ لِاتِّصالِهِ بِـ«نا» الْفاعِلِينَ',hunna:'السُّكُونِ لِاتِّصالِهِ بِنُونِ النِّسْوَةِ',hum:'الضَّمِّ لِاتِّصالِهِ بِواوِ الْجَماعَةِ',huwa:'الْفَتْحِ',hiya:'الْفَتْحِ',humam:'الْفَتْحِ',humaf:'الْفَتْحِ'};
const PRON_TAA='وَالتّاءُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى ';
const FAIL_MADI={ana:PRON_TAA+'الضَّمِّ فِي مَحَلِّ رَفْعٍ فاعِلٌ',anta:PRON_TAA+'الْفَتْحِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',anti:PRON_TAA+'الْكَسْرِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',
  antuma:PRON_TAA+'الضَّمِّ فِي مَحَلِّ رَفْعٍ فاعِلٌ، وَالْمِيمُ وَالْأَلِفُ عَلامَةُ التَّثْنِيَةِ',antum:PRON_TAA+'الضَّمِّ فِي مَحَلِّ رَفْعٍ فاعِلٌ، وَالْمِيمُ عَلامَةُ جَمْعِ الذُّكُورِ',antunna:PRON_TAA+'الضَّمِّ فِي مَحَلِّ رَفْعٍ فاعِلٌ، وَالنُّونُ عَلامَةُ جَمْعِ الْإِناثِ',
  nahnu:'وَ«نا» ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',huwa:'وَالْفاعِلُ ضَمِيرٌ مُسْتَتِرٌ جَوازًا تَقْدِيرُهُ هُوَ',hiya:'وَالتّاءُ لِلتَّأْنِيثِ، وَالْفاعِلُ ضَمِيرٌ مُسْتَتِرٌ جَوازًا تَقْدِيرُهُ هِيَ',
  humam:'وَالْأَلِفُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',humaf:'وَالتّاءُ لِلتَّأْنِيثِ، وَالْأَلِفُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',
  hum:'وَالْواوُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ، وَالْأَلِفُ فارِقَةٌ',hunna:'وَالنُّونُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ رَفْعٍ فاعِلٌ'};
const MUST='وَالْفاعِلُ ضَمِيرٌ مُسْتَتِرٌ ';
const FAIL_MUDARI={ana:MUST+'وُجُوبًا تَقْدِيرُهُ أَنا',nahnu:MUST+'وُجُوبًا تَقْدِيرُهُ نَحْنُ',anta:MUST+'وُجُوبًا تَقْدِيرُهُ أَنْتَ',huwa:MUST+'جَوازًا تَقْدِيرُهُ هُوَ',hiya:MUST+'جَوازًا تَقْدِيرُهُ هِيَ',
  anti:'وَالْياءُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',antum:'وَالْواوُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',hum:'وَالْواوُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',
  antuma:'وَالْأَلِفُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',humam:'وَالْأَلِفُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',humaf:'وَالْأَلِفُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',
  antunna:'وَالنُّونُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ رَفْعٍ فاعِلٌ',hunna:'وَالنُّونُ ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ رَفْعٍ فاعِلٌ'};
const FAR=['الْياءُ','الْواوُ','الْأَلِفُ','الْكَسْرَةُ نِيابَةً عَنِ الْفَتْحَةِ','الْفَتْحَةُ نِيابَةً عَنِ الْكَسْرَةِ','ثُبُوتُ النُّونِ'];
function irab(word,role,o={}){const w=(word||'').normalize('NFC');let t;
  const sign=(c)=>{const g=o.sign||(o.num==='five'?FIVE[c]:SIGN[c](w,o));return `وَعَلامَةُ ${NOUN[c]} ${g}${FAR.includes(g)?'، وَهِيَ عَلامَةٌ فَرْعِيَّةٌ':''}`};
  switch(role){
    case 'maf':t=`مَفْعُولٌ بِهِ مَنْصُوبٌ ${sign('nasb')}`;break;
    case 'fail':t=`فاعِلٌ مَرْفُوعٌ ${sign('raf')}`;break;
    case 'mubtada':t=`${o.label||'مُبْتَدَأٌ'} مَرْفُوعٌ ${sign('raf')}`;o.amil=o.amil||'الِابْتِداءُ';break;
    case 'khabar':t=`${o.label||'خَبَرٌ'} مَرْفُوعٌ ${sign('raf')}`;o.amil=o.amil||'الْمُبْتَدَأُ';break;
    case 'ism':t=`اسْمُ ${o.of||'كانَ'} مَرْفُوعٌ ${sign('raf')}`;break;
    case 'khabarK':t=`خَبَرُ ${o.of||'كانَ'} مَنْصُوبٌ ${sign('nasb')}`;break;
    case 'shibh':t=`شِبْهُ جُمْلَةٍ فِي مَحَلِّ نَصْبٍ خَبَرُ ${o.of||'كانَ'}`;break;
    case 'majrur':t=`اسْمٌ مَجْرُورٌ بِحَرْفِ الْجَرِّ ${sign('jarr')}`;break;
    case 'mudafIlayh':t=`مُضافٌ إِلَيْهِ مَجْرُورٌ ${sign('jarr')}`;o.amil=o.amil||'الْمُضافُ';break;
    case 'naat':t=`نَعْتٌ ${o.cas==='nasb'?'مَنْصُوبٌ':o.cas==='jarr'?'مَجْرُورٌ':'مَرْفُوعٌ'} ${sign(o.cas||'raf')}`;break;
    case 'mudari':t=(/ْنَ$/.test(w)?'فِعْلٌ مُضارِعٌ مَبْنِيٌّ عَلَى السُّكُونِ لِاتِّصالِهِ بِنُونِ النِّسْوَةِ':`فِعْلٌ مُضارِعٌ مَرْفُوعٌ لِتَجَرُّدِهِ مِنَ النّاصِبِ وَالْجازِمِ، وَعَلامَةُ رَفْعِهِ ${/(ُونَ|ِينَ|انِ)$/.test(w)?'ثُبُوتُ النُّونِ، وَهِيَ عَلامَةٌ فَرْعِيَّةٌ':'الضَّمَّةُ'}`)+(o.k&&!o.noun&&FAIL_MUDARI[o.k]?'، '+FAIL_MUDARI[o.k]:'');break;
    case 'madi':t=`فِعْلٌ ماضٍ مَبْنِيٌّ عَلَى ${MABNI[o.k]||'الْفَتْحِ'}`+(o.k&&!o.noun&&FAIL_MADI[o.k]?'، '+FAIL_MADI[o.k]:'');break;
    case 'majzum':case 'mansub':{const J=role==='majzum';const nm=J?'مَجْزُومٌ':'مَنْصُوبٌ',nn=J?'جَزْمِهِ':'نَصْبِهِ',mh=J?'جَزْمٍ':'نَصْبٍ';
      t=/ْنَ$/.test(w)?`فِعْلٌ مُضارِعٌ مَبْنِيٌّ عَلَى السُّكُونِ لِاتِّصالِهِ بِنُونِ النِّسْوَةِ فِي مَحَلِّ ${mh}`:`فِعْلٌ مُضارِعٌ ${nm}${o.by?' بِـ'+o.by:''}، وَعَلامَةُ ${nn} ${/(ُوا|ِي|ا)$/.test(w)?'حَذْفُ النُّونِ، وَهِيَ عَلامَةٌ فَرْعِيَّةٌ':J?'السُّكُونُ':'الْفَتْحَةُ'}`;
      t+=(o.k&&FAIL_MUDARI[o.k]?'، '+FAIL_MUDARI[o.k]:'')+(/ُوا$/.test(w)?'، وَالْأَلِفُ فارِقَةٌ':'');break}
    case 'amr':t=`فِعْلُ أَمْرٍ مَبْنِيٌّ عَلَى ${/ْنَ$/.test(w)?'السُّكُونِ لِاتِّصالِهِ بِنُونِ النِّسْوَةِ':/(ُوا|ِي|ا)$/.test(w)?'حَذْفِ النُّونِ':'السُّكُونِ'}`+(o.k==='anta'?'، وَالْفاعِلُ ضَمِيرٌ مُسْتَتِرٌ وُجُوبًا تَقْدِيرُهُ أَنْتَ':o.k&&FAIL_MUDARI[o.k]?'، '+FAIL_MUDARI[o.k]:'')+(/ُوا$/.test(w)?'، وَالْأَلِفُ فارِقَةٌ':'');break;
    case 'objpron':t=`ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ فِي مَحَلِّ نَصْبٍ مَفْعُولٌ بِهِ`;break;
    default:t=role}
  if(o.mudaf)t+='، وَهُوَ مُضافٌ';if(o.tail)t+='، '+o.tail;
  return `<span class="irab" dir="rtl"><b>${w}</b>: ${t}.${o.amil?` الْعامِلُ: ${o.amil}.`:''}</span>`}
JW.irab=irab;


/* ---------- tabs ---------- */
function markDone(id){doneTabs.add(id);store.set(LESSON+':done',[...doneTabs]);renderTabs()}
JW.markDone=id=>markDone(id);
function renderTabs(){if(!tabsEl||!panels)return;tabsEl.innerHTML='';panels.forEach(p=>{const b=h('button',{class:p.classList.contains('on')?'on':''},p.dataset.tab,doneTabs.has(p.id)?h('span',{class:'tick'},'✓'):null);b.onclick=()=>show(p.id);tabsEl.append(b)})}
function show(id){panels.forEach(p=>p.classList.toggle('on',p.id===id));const p=$('#'+id);$('#lotag').textContent=p.dataset.lo||'';renderTabs();history.replaceState(null,'','#'+id);window.scrollTo({top:0});KB.hide();if(id==='review')renderSrs();if(p._onShow)p._onShow()}

/* ---------- sections ---------- */
function buildDoNow(){const s=panel('donow','Do Now');
  s.append(h('h2',{},'Do Now'),h('p',{class:'lead',html:C.donowLead||'Five minutes. These questions come from earlier lessons, so they check what you should still know.'}));
  const host=h('div');s.append(host);let count=0;
  C.donow.forEach(q=>Question({label:q.label,first:q.q,onDone:()=>{if(++count===C.donow.length)markDone('donow')}},host));
}
function buildObjectives(){const s=panel('objectives','Objectives');
  s.append(h('div',{class:'row',style:'justify-content:space-between'},h('h2',{},"Today's learning objectives"),C.prereq?h('button',{class:'btn3',id:'prereqBtn'},'Prerequisite knowledge'):null),
    h('p',{class:'lead'},'By the end of this lesson you should be able to answer the exit ticket question under each objective.'));
  C.los.forEach((lo,i)=>s.append(h('div',{class:'lo'},h('span',{class:'num'},'L.O.'+(i+1)),h('b',{html:lo.objective}),h('div',{class:'exitq'},h('small',{},'By the end of the lesson you should be able to answer this'),h('span',{html:lo.exitText})))));
  if(C.why)s.append(h('div',{class:'note',html:C.why}));
  if(C.prereq){const box=$('#prereqBox');C.prereq.forEach(p=>box.append(h('div',{class:'card',html:p})));$('#prereqBtn').onclick=()=>$('#prereqModal').classList.add('on')}
}
function buildKeywords(){const s=panel('keywords','Key Words');
  s.append(h('div',{class:'row',style:'justify-content:space-between'},h('h2',{},'Key words'),h('button',{class:'btn3',id:'matchBtn'},'Match the definitions')),
    h('p',{class:'lead'},'Tap a card to flip it. These are the grammar terms Arabic teachers and grammar books use.'));
  const cards=h('div',{class:'cards'});s.append(cards);
  C.keywords.forEach(k=>{const f=h('div',{class:'flip',tabindex:0,role:'button'},h('div',{class:'inner'},
     h('div',{class:'face'},h('div',{html:ar(k.ar,'lg')}),h('div',{class:'en'},k.en)),
     h('div',{class:'face back'},h('div',{class:'en'},k.en),h('div',{},k.def),h('div',{html:'e.g. '+ar(k.ex)}))));
   f.onclick=()=>{f.classList.toggle('on');markDone('keywords')};f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.click()}};cards.append(f)});
  if(C.vocab&&C.vocab.length){
    s.append(h('h3',{},"Today's vocabulary"));
    if(C.vocabLead)s.append(h('p',{class:'muted',style:'margin-top:-4px',html:C.vocabLead}));
    const t=h('table',{class:'pron'});s.append(t);
    t.append(h('tr',{},h('th',{},'Word'),h('th',{},'Plural'),h('th',{},'Meaning'),h('th',{},'Root')));
    C.vocab.forEach(v=>t.append(h('tr',{},h('td',{class:'ar'},v.ar),h('td',{class:'ar'},v.pl||'—'),h('td',{},v.en),h('td',{class:'ar sm'},v.root||'—'))));
    if(C.vocabSource)s.append(h('p',{class:'muted',style:'font-size:.8rem',html:'Source: '+C.vocabSource}));
  }
  // match
  const area=$('#matchArea'),fb=$('#matchFb');let pairs,selL;
  function build(){area.innerHTML='';fb.className='fb ok';pairs={};selL=null;
    const L=C.keywords.map((k,i)=>h('button',{'data-i':i,style:'text-align:right',html:ar(k.ar,'sm')}));
    const R=shuffle(C.keywords.map((k,i)=>h('button',{'data-i':i,html:'<b>'+k.en+'</b>: '+k.def})));
    for(let i=0;i<C.keywords.length;i++)area.append(L[i],R[i]);
    L.forEach(b=>b.onclick=()=>{L.forEach(x=>x.classList.remove('sel'));selL=b;b.classList.add('sel')});
    R.forEach(b=>b.onclick=()=>{if(!selL)return;const li=selL.dataset.i;for(const k in pairs)if(pairs[k]===b){delete pairs[k]}
      if(pairs[li]){pairs[li].querySelector('.badge')?.remove();pairs[li].classList.remove('paired')}
      b.querySelector('.badge')?.remove();pairs[li]=b;const badge=h('span',{class:'badge'},String(+li+1));
      selL.querySelector('.badge')?.remove();selL.prepend(badge.cloneNode(true));b.prepend(badge);b.classList.add('paired');selL.classList.remove('sel');selL.classList.add('paired');selL=null;
      if(Object.keys(pairs).length===C.keywords.length)verify()});
    function verify(){let all=true;for(const li in pairs){const ok=pairs[li].dataset.i===li;pairs[li].classList.toggle('good',ok);pairs[li].classList.toggle('bad',!ok);if(!ok)all=false}
      if(all){const kids=[...area.children];area.innerHTML='';kids.filter((_,i)=>i%2===0).forEach(l=>area.append(l,pairs[l.dataset.i]));fb.className='fb ok show';markDone('keywords')}}
  }
  $('#matchBtn').onclick=()=>{build();$('#matchModal').classList.add('on')};$('#matchRetry').onclick=build;
}
/* ---------- frequency word list (assets/lexicon.js) ---------- */
const KIND={n:'noun',a:'adjective',v:'verb',p:'preposition / adverb',x:'expression'};
const form2=r=>r[1]?(r[4]==='v'?'present '+r[1]:/انِ$/.test(r[1])?'dual '+r[1]:'pl. '+r[1]):'';
function wordCards(){return(C.wordlist||[]).map(r=>({id:'w:'+r[0],front:r[0],back:r[2],extra:[form2(r),r[3]?'root '+r[3]:''].filter(Boolean).join(' · ')}))}
function buildWords(){const s=panel('words','Words');const W=C.wordlist;
  s.append(h('h2',{},'Word list'),h('p',{class:'lead',html:C.wordLead||`${W.length} words from the frequency list, the most common words of written Arabic, in order. They are in your review deck now: learn them there, a few minutes a day.`}));
  const t=h('table',{class:'pron'});s.append(h('div',{style:'overflow-x:auto'},t));
  t.append(h('tr',{},h('th',{},'Word'),h('th',{},'Plural / present'),h('th',{},'Meaning'),h('th',{},'Root')));
  W.forEach(r=>t.append(h('tr',{},h('td',{class:'ar'},r[0]),h('td',{class:'ar'},r[1]||'—'),h('td',{},r[2]),h('td',{class:'ar sm'},r[3]||'—'))));
  s.append(h('p',{class:'muted',style:'font-size:.8rem'},'Source: KELLY Arabic frequency list (Kilgarriff et al., CC BY-NC-SA). Every singular, plural and present form checked by morphological analysis (CAMeL Tools, MSA database) before publishing.'));
  const meanings=[...new Set(W.map(r=>r[2]))];
  const G={toEn(){const r=pick(W);return{type:'mc',arOpts:false,prompt:`What does ${ar(r[0],'sm')} mean?`,answer:r[2],options:[r[2],...shuffle(meanings.filter(m=>m!==r[2])).slice(0,3)],explain:`${ar(r[0],'sm')}: ${r[2]}${r[1]?' ('+form2(r)+')':''}.`,cat:'vocab'}},
    toAr(){const r=pick(W);const others=shuffle(W.filter(x=>x[0]!==r[0]&&x[2]!==r[2])).slice(0,3).map(x=>x[0]);return{type:'mc',prompt:`Which word means <b>${r[2]}</b>?`,answer:r[0],options:[r[0],...others],explain:`${ar(r[0],'sm')}: ${r[2]}.`,cat:'vocab'}},
    pl(){const r=pick(W.filter(x=>x[1]&&x[4]!=='v'&&!/انِ$/.test(x[1])));return{type:'type',prompt:`Write the plural of ${ar(r[0],'sm')} (${r[2]}).`,answers:[r[1]],explain:`${ar(r[0],'sm')} → ${ar(r[1],'sm')}.`,cat:'vocab'}}};
  s.append(h('h3',{},'Test yourself'));const host=h('div');s.append(host);let n=0;
  [['W1',G.toEn],['W2',G.toAr],['W3',W.some(x=>x[1]&&x[4]!=='v')?G.pl:G.toEn]].forEach(([lab,gen])=>Question({label:lab,gen,level:'yellow',onDone:ok=>{if(ok&&++n===3)markDone('words')}},host));
  (window.__jw=window.__jw||{}).WG=G;
}
function buildExplore(){const s=panel('explore','Explore');
  s.append(h('h2',{},C.explore.title||'Explore: build it yourself'),h('p',{class:'lead',html:C.explore.lead||''}));
  const host=h('div');s.append(host);let first=true;C.explore.init(host,()=>{if(first){first=false;return}markDone('explore')});
}
function buildLO(lo,i){const id='lo'+(i+1);const s=panel(id,'L.O.'+(i+1),'L.O.'+(i+1)+' · '+lo.objective.replace(/<[^>]+>/g,''));
  s.append(h('h2',{html:'L.O.'+(i+1)+' · '+lo.title}));
  if(lo.lead)s.append(h('p',{class:'lead',html:lo.lead}));
  if(lo.table){const t=h('div');s.append(t);lo.table(t)}
  (lo.notes||[]).forEach(n=>s.append(h('div',{class:'note',html:n})));
  if(lo.small)s.append(h('p',{class:'muted',style:'font-size:.9rem',html:lo.small}));
  if(lo.steps){s.append(h('h3',{},'Method'));const ol=h('ol',{class:'steps'});lo.steps.forEach(x=>ol.append(h('li',{html:x})));s.append(ol)}
  if(lo.pairs){s.append(h('h3',{},'Worked example, then your turn'));const g=h('div',{class:'grid2'});s.append(g);lo.pairs.forEach(p=>pair(g,p.ex,p.yt))}
  if(lo.mis){s.append(h('h3',{},'Spot the mistake'));lo.mis.forEach(m=>misconception(s,m))}
  if(lo.cloze){s.append(h('h3',{},'Concept check'));cloze(s,lo.cloze.parts,lo.cloze.chips)}
  if(lo.mc){s.append(h('h3',{},'Multiple choice'));const host=h('div');s.append(host);let n=0;
    lo.mc.forEach((q,k)=>Question({label:'MC '+(k+1),first:q,onDone:()=>{if(++n===lo.mc.length)markDone(id)}},host))}
}
function buildPractice(){const s=panel('practice','Practice');const Pc=C.practice;
  s.append(h('h2',{},'Practice'),h('p',{class:'lead'},'Green builds up step by step, yellow is the standard, red makes you think. Two wrong tries unlock a hint; a third shows the answer and gives you a similar question. After a correct answer you can practise the same type again with new words.'));
  const prog=store.get(LESSON+':prac',{});const total=Pc.green.length+Pc.yellow.length+Pc.red.length;
  const d=lab=>ok=>{if(ok){prog[lab]=1;store.set(LESSON+':prac',prog)}if(Object.keys(prog).length>=total)markDone('practice')};
  [['green','Green'],['yellow','Yellow'],['red','Red']].forEach(([lvl,name])=>{s.append(h('h3',{},h('span',{class:'pill '+lvl},name)));const host=h('div');s.append(host);
    Pc[lvl].forEach(([lab,gen])=>Question({level:lvl,label:lab,gen,onDone:d(lab)},host))});
  if(Pc.ext){s.append(h('h3',{},'Extension: endless practice'));
    const card=h('div',{class:'card tint'});s.append(card);const row=h('div',{class:'row'},h('b',{},'Level:'));card.append(row);
    const box=h('div');
    const btns=['easy','medium','hard'].map(L=>{const b=h('button',{class:'btn3'},cap(L));b.onclick=()=>{btns.forEach(x=>x.classList.toggle('btn2',x===b));box.innerHTML='';const pool=Pc.ext[L];
      Question({level:L==='easy'?'green':L==='medium'?'yellow':'red',label:'Endless · '+cap(L),gen:()=>pick(pool)()},box)};row.append(b);return b});
    card.append(h('p',{class:'muted',style:'margin:8px 0 0',html:Pc.extDesc||''}),box)}
}
function buildExit(){const s=panel('exit','Exit Ticket');
  s.append(h('h2',{},'Exit ticket'),h('p',{class:'lead'},'One question per objective, one try each. If you miss one, a second version appears. Rate your confidence for each question.'));
  const host=h('div');const sum=h('div',{class:'card',style:'display:none'});s.append(host,sum);
  const res=store.get(LESSON+':exit',{});
  C.los.forEach((lo,i)=>{const c=h('div',{class:'card'},h('span',{class:'pill'},'L.O.'+(i+1)));host.append(c);
    const conf=h('div',{class:'conf'},h('span',{class:'muted',style:'font-size:.85rem;align-self:center'},'Confidence:'),...[1,2,3].map(v=>{const b=h('button',{},String(v));b.onclick=()=>{conf.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));res['c'+i]=v;store.set(LESSON+':exit',res);summary()};return b}));
    const qa=h('div');c.append(qa,conf);
    Question({single:true,first:lo.exitA,onDone:ok=>{res['a'+i]=ok;store.set(LESSON+':exit',res);if(!ok){const qb=h('div');c.insertBefore(qb,conf);Question({single:true,first:lo.exitB,onDone:ok2=>{res['b'+i]=ok2;store.set(LESSON+':exit',res);summary()}},qb)}summary()}},qa)});
  function summary(){const parts=[];C.los.forEach((lo,i)=>{if(res['a'+i]===undefined)return;parts.push(`<b>L.O.${i+1}</b>: ${res['a'+i]?'secure':res['b'+i]?'secure on second try':res['b'+i]===false?'not yet secure, repeat this objective':'try the second question'}${res['c'+i]?' · confidence '+res['c'+i]+'/3':''}`)});
    if(parts.length){sum.style.display='block';sum.innerHTML=parts.join('<br>')}if(C.los.every((_,i)=>res['a'+i]!==undefined))markDone('exit')}
  s.append(navLinks());
}
function navLinks(){const n=h('div',{class:'navnext'});
  n.append(C.prev?h('a',{href:C.prev.href},'← '+C.prev.title):h('span'));
  n.append(C.next?h('a',{href:C.next.href},C.next.title+' →'):h('a',{href:C.home||'../index.html'},'Course home'));return n}
JW.navLinks=()=>navLinks();

/* ---------- review: one deck across every lesson opened in this browser ---------- */
let CARDS=[],srs,queue=[],cur=null,revealed=false,scope='all';
const DAY=864e5,NEW_PER_DAY=20;
function cardsFor(sc){const decks=sc==='lesson'?[C.deck]:store.keys('deck:').sort().map(k=>store.get(k,[]));const seen=new Set(),out=[];
  decks.forEach(dk=>dk.forEach(d=>{if(seen.has(d.id))return;seen.add(d.id);out.push({id:d.id+':r',dir:'r',d},{id:d.id+':p',dir:'p',d})}));return out}
function buildQueue(){CARDS=cardsFor(scope);srs=store.get('srs',{});const now=Date.now();const today=new Date().toDateString();const nd=store.get('newday',{d:today,n:0});if(nd.d!==today){nd.d=today;nd.n=0;store.set('newday',nd)}
  const due=CARDS.filter(c=>srs[c.id]&&srs[c.id].due<=now).sort((a,b)=>srs[a.id].due-srs[b.id].due);
  const fresh=CARDS.filter(c=>!srs[c.id]).slice(0,Math.max(0,NEW_PER_DAY-nd.n));queue=[...due,...fresh]}
function grade(g){const s=srs[cur.id]||{iv:0,ease:2.5,reps:0,isNew:true};const now=Date.now();
  if(s.isNew){const nd=store.get('newday',{d:new Date().toDateString(),n:0});nd.n++;store.set('newday',nd)}
  if(g===0){s.iv=0;s.ease=Math.max(1.3,s.ease-.2);s.due=now+60e3;queue.push(cur)}
  else if(g===1){s.iv=Math.max(1,s.iv*1.2);s.ease=Math.max(1.3,s.ease-.15);s.due=now+s.iv*DAY}
  else if(g===2){s.iv=s.iv<1?1:s.iv<3?3:s.iv*s.ease;s.due=now+s.iv*DAY}
  else{s.iv=s.iv<1?4:s.iv*s.ease*1.3;s.ease+=.15;s.due=now+s.iv*DAY}
  s.reps++;s.isNew=false;srs[cur.id]=s;store.set('srs',srs);nextCard()}
function nextCard(){cur=queue.shift()||null;revealed=false;drawCard();drawStats()}
function drawStats(){const now=Date.now();const due=CARDS.filter(c=>srs[c.id]&&srs[c.id].due<=now).length;const mature=CARDS.filter(c=>srs[c.id]&&srs[c.id].iv>=21).length;const seen=CARDS.filter(c=>srs[c.id]).length;
  $('#srsStats').innerHTML=`<div class="stat"><b>${queue.length+(cur?1:0)}</b> to review now</div><div class="stat"><b>${seen}</b> of ${CARDS.length} cards started</div><div class="stat"><b>${mature}</b> mature (21+ days)</div><div class="stat"><b>${due}</b> due</div>`}
function drawCard(){const box=$('#srsBox');box.innerHTML='';
  if(!cur){box.append(h('div',{html:'<b>All done for now.</b><div class="muted">Come back tomorrow; cards return when they are due.</div>'}));return}
  const r=cur.dir==='r';
  box.append(h('div',{class:'muted',style:'font-size:.85rem'},r?'What does this mean?':'Say or write it in Arabic, then reveal'));
  box.append(h('div',{html:r?ar(cur.d.front,'xl'):'<div style="font-size:1.6rem;font-weight:600">'+cur.d.back+'</div>'}));
  if(!revealed){box.append(h('div',{},h('button',{class:'btn2',onclick:()=>{revealed=true;drawCard()}},'Show answer')));return}
  box.append(h('div',{html:r?'<div style="font-size:1.3rem;font-weight:600">'+cur.d.back+'</div>':ar(cur.d.front,'xl')}),h('div',{class:'muted ar sm',style:'direction:ltr'},cur.d.extra||''));
  const gr=h('div',{class:'gr'});[['Again',0],['Hard',1],['Good',2],['Easy',3]].forEach(([l,g])=>gr.append(h('button',{class:g===2?'btn2':'btn3',onclick:()=>grade(g)},l)));box.append(gr)}
function renderSrs(){buildQueue();nextCard()}
function download(name,text,type){const a=h('a',{href:URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'})),download:name});document.body.append(a);a.click();a.remove()}
function buildReview(){const s=panel('review','Review');
  const sc=h('div',{class:'row',style:'margin-bottom:8px'},h('b',{},'Deck:'));
  const bA=h('button',{class:'btn2'},'All lessons opened so far'),bL=h('button',{class:'btn3'},'This lesson only');
  bA.onclick=()=>{scope='all';bA.className='btn2';bL.className='btn3';renderSrs()};bL.onclick=()=>{scope='lesson';bL.className='btn2';bA.className='btn3';renderSrs()};sc.append(bA,bL);
  s.append(h('h2',{},'Review'),h('p',{class:'lead'},'Your spaced-review deck, your error log, and the Anki export. Everything is saved in this browser. The deck holds the words from every lesson you have opened.'),sc,
    h('div',{class:'stats',id:'srsStats'}),h('div',{class:'srs',id:'srsBox'}),
    h('div',{class:'row',style:'margin-top:12px'},h('button',{class:'btn3',id:'ankiBtn'},'Download this lesson for Anki (.txt)'),h('span',{class:'muted',style:'font-size:.85rem'},'In Anki: File → Import, choose this file.')),
    h('h3',{},'Error log'),h('p',{class:'muted',style:'margin-top:-6px'},'Every wrong answer is logged with its type. A type that keeps coming up gets a targeted drill.'),
    h('div',{id:'errSummary'}),h('div',{style:'overflow-x:auto'},h('table',{class:'log',id:'errTable'})),
    h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn3',id:'errCsv'},'Download error log (.csv)'),h('button',{class:'btn3',id:'errClear'},'Clear error log')));
  $('#ankiBtn').onclick=()=>{const lines=['#separator:tab','#html:true','#tags column:3'];
    C.deck.forEach(d=>lines.push(`<span style="font-size:2em">${d.front}</span>\t${d.back}<br><small>${d.extra||''}</small>\tJW_Arabic ${LESSON}`));
    download(`JW-Arabic-${LESSON}-anki.txt`,lines.join('\n'),'text/plain')};
  $('#errCsv').onclick=()=>{const log=store.get('errlog',[]);const esc=s=>'"'+String(s??'').replace(/"/g,'""')+'"';download('JW-Arabic-error-log.csv','﻿'+['date,lesson,question,given,expected,type',...log.map(e=>[e.d,e.l,e.q,e.g,e.e,CATS[e.c]||e.c].map(esc).join(','))].join('\n'),'text/csv')};
  let armed=false;$('#errClear').onclick=e=>{if(!armed){armed=true;e.target.textContent='Press again to clear';setTimeout(()=>{armed=false;e.target.textContent='Clear error log'},3000);return}store.set('errlog',[]);armed=false;e.target.textContent='Clear error log';renderErr()};
}
function renderErr(){const log=store.get('errlog',[]);const t=$('#errTable');if(!t)return;t.innerHTML='';
  const counts={};log.forEach(e=>counts[e.c]=(counts[e.c]||0)+1);
  $('#errSummary').innerHTML=log.length?Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<span class="stat" style="display:inline-block;margin:0 6px 6px 0"><b>${n}</b> ${CATS[c]||c}${n>=3?' · <span style="color:var(--bad)">drill due</span>':''}</span>`).join(''):'<p class="muted">No errors logged yet.</p>';
  if(!log.length)return;t.append(h('tr',{},h('th',{},'When'),h('th',{},'Lesson'),h('th',{},'Question'),h('th',{},'You wrote'),h('th',{},'Answer'),h('th',{},'Type')));
  log.slice().reverse().slice(0,50).forEach(e=>t.append(h('tr',{},h('td',{},e.d),h('td',{},e.l||''),h('td',{},e.q.slice(0,90)),h('td',{class:'ar sm'},e.g||'—'),h('td',{class:'ar sm'},e.e||'—'),h('td',{},CATS[e.c]||e.c))))}

/* ---------- on-screen Arabic keyboard ---------- */
function makeKB(){const kb=$('#kb');let target=null;
  const rows=[['ض','ص','ث','ق','ف','غ','ع','ه','خ','ح','ج','د'],['ش','س','ي','ب','ل','ا','ت','ن','م','ك','ط'],['ئ','ء','ؤ','ر','لا','ى','ة','و','ز','ظ','ذ'],['أ','إ','آ','ٰ','،','؟']];
  const dia=[['َ','fatha'],['ِ','kasra'],['ُ','damma'],['ْ','sukun'],['ّ','shadda'],['ً','tanwin a'],['ٍ','tanwin i'],['ٌ','tanwin u']];
  function key(label,val,cls){const b=h('button',{class:cls||'',type:'button'},label);b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=()=>ins(val);return b}
  function ins(v){if(!target||target.disabled)return;const s=target.selectionStart??target.value.length,e=target.selectionEnd??s;
    if(v==='BS'){if(s===e&&s>0){target.value=target.value.slice(0,s-1)+target.value.slice(e);target.setSelectionRange(s-1,s-1)}else{target.value=target.value.slice(0,s)+target.value.slice(e);target.setSelectionRange(s,s)}}
    else{target.value=target.value.slice(0,s)+v+target.value.slice(e);target.setSelectionRange(s+v.length,s+v.length)}target.focus()}
  rows.forEach(r=>{const d=h('div',{class:'r'});r.forEach(k=>d.append(key(k==='ٰ'?'◌ٰ':k,k,k==='ٰ'?'dia':'')));kb.append(d)});
  const dr=h('div',{class:'r'});dia.forEach(([c,n])=>{const b=key('◌'+c,c);b.classList.add('dia');b.title=n;dr.append(b)});kb.append(dr);
  const last=h('div',{class:'r'});last.append(key('space',' ','wide'),key('⌫','BS','wide'));kb.append(last);
  kb.append(h('button',{class:'hide',onmousedown:e=>e.preventDefault(),onclick:()=>kb.classList.remove('on')},'Hide keyboard'));
  return{attach(inp){target=inp;if(settings.kb)kb.classList.add('on')},hide(){kb.classList.remove('on')}}}
JW.attachKB=inp=>KB.attach(inp);

/* ---------- settings ---------- */
function wireSettings(){
  $('#setBtn').onclick=e=>{e.stopPropagation();$('#settings').classList.toggle('on')};
  document.addEventListener('click',e=>{if(!e.target.closest('#settings')&&e.target.id!=='setBtn')$('#settings').classList.remove('on')});
  $('#optStrict').checked=settings.strict;$('#optKb').checked=settings.kb;$('#optBig').checked=settings.big;document.body.classList.toggle('big',settings.big);
  $('#optStrict').onchange=e=>{settings.strict=e.target.checked;store.set('settings',settings)};
  $('#optKb').onchange=e=>{settings.kb=e.target.checked;store.set('settings',settings);if(!settings.kb)KB.hide()};
  $('#optBig').onchange=e=>{settings.big=e.target.checked;document.body.classList.toggle('big',settings.big);store.set('settings',settings)};
  let armed=false;$('#resetBtn').onclick=e=>{if(!armed){armed=true;e.target.textContent='Press again to reset';setTimeout(()=>{armed=false;e.target.textContent="Reset this lesson's progress"},3000);return}
    ['done','prac','exit','test'].forEach(k=>store.set(LESSON+':'+k,k==='done'?[]:{}));location.reload()};
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.remove('on'));
  document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('on')}));
}

/* ---------- build ---------- */
JW.build=function(config){
  C=config;LESSON=C.id;Object.assign(CATS,C.cats||{});
  C.deck=[...(C.deck||[]),...wordCards()];store.set('deck:'+LESSON,C.deck);
  skeleton();KB=makeKB();tabsEl=$('#tabs');panels=null;
  doneTabs=new Set(store.get(LESSON+':done',[]));
  buildDoNow();buildObjectives();
  if(C.keywords)buildKeywords();
  if(C.wordlist&&C.wordlist.length)buildWords();
  if(C.explore)buildExplore();
  (C.los||[]).forEach((lo,i)=>{if(!lo.noPanel)buildLO(lo,i)});
  (C.custom||[]).forEach(cp=>{const s=panel(cp.id,cp.tab,cp.lo);cp.init(s,()=>markDone(cp.id));if(cp.onShow)s._onShow=cp.onShow});
  if(C.practice)buildPractice();
  if(C.los&&C.los.length&&!C.noExit)buildExit();
  buildReview();renderErr();
  panels=[...document.querySelectorAll('section.panel')];tabsEl=$('#tabs');
  wireSettings();
  const start=(location.hash||'#donow').slice(1);show(panels.some(p=>p.id===start)?start:'donow');
};
})();
