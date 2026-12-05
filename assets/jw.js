/* JW Arabic lesson engine · © J. Wilkinson 2026 · All rights reserved
   A lesson page loads this file, then calls JW.build(config). */
(function(){
'use strict';
const JW=window.JW={};

/* ---------- storage ---------- */
const store={get(k,d){try{const v=localStorage.getItem('jwar:'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('jwar:'+k,JSON.stringify(v))}catch(e){}},
  keys(prefix){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('jwar:'+prefix))out.push(k.slice(5))}}catch(e){}return out}};
const settings=store.get('settings',{strict:true,kb:true,big:false});
/* ---------- two versions of a lesson: English (Phase 1 style) or Arabic (Phase 2 style) ----------
   A bilingual lesson calls `const T=JW.bilingual('ar')` before JW.build and writes every string as T(arabic, english).
   The choice is kept for the whole course (store 'uilang'); ?lang=en or ?lang=ar in the address sets it. */
{const q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ar')store.set('uilang',q);JW.MODE=(q==='en'||q==='ar')?q:store.get('uilang','ar')}
JW.BI=false;
JW.bilingual=()=>{JW.BI=true;JW.BIT=true;return JW.T};
JW.T=(a,e)=>JW.MODE==='en'&&e!==undefined?e:a;
/* English version of Phase 2 lessons (Units 7–12). The lessons are written in Arabic; in English mode every piece of
   Arabic prose that is not an Arabic example (i.e. not inside .ar, .irab, options, cloze, tokens, inputs) is looked up in
   JW.EN (assets/en2.js, keyed by the NFC text without edge punctuation) and replaced. Arabic inside a translation is
   wrapped in .ar spans. Anything without an entry stays Arabic. */
JW.EN={};
const JW_SRC=(document.currentScript&&document.currentScript.src)||'';
const AD='٠١٢٣٤٥٦٧٨٩',wdig=s=>s.replace(/[٠-٩]/g,d=>AD.indexOf(d));
const EDGE='[\\s.،؛:؟!()«»\\-–—←→·,;?!"]';const EDGE_RE=new RegExp('^('+EDGE+'*)([\\s\\S]*?)('+EDGE+'*)$');
const enPun=s=>s.replace(/،/g,',').replace(/؛/g,';').replace(/؟/g,'?');
const TRR=[
  [/^([٠-٩0-9]+) · الدَّرْسُ ([٠-٩0-9]+)$/,m=>`${wdig(m[1])} · Lesson ${wdig(m[2])}`],
  [/^خَمْسُ دَقائِقَ: أَرْبَعَةُ أَسْئِلَةٍ مِنَ الدُّرُوسِ (\S+) وَ(\S+) وَ(\S+) وَ(\S+)$/,m=>`Five minutes: four questions from Lessons ${wdig(m[1])}, ${wdig(m[2])}, ${wdig(m[3])} and ${wdig(m[4])}`],
  [/^الدَّرْسُ ([٠-٩0-9]+) · (.+)$/,m=>{const t=trCore(m[2]);return `Lesson ${wdig(m[1])} · ${t==null?m[2]:t}`}],
  [/^الدَّرْسُ ([٠-٩0-9]+)$/,m=>`Lesson ${wdig(m[1])}`],
  [/^الْوَحْدَةُ ([٠-٩0-9]+)$/,m=>`Unit ${wdig(m[1])}`],
  [/^الْهَدَفُ ([٠-٩0-9]+) · (.+)$/,m=>{const t=trCore(m[2]);return `Objective ${wdig(m[1])} · ${t==null?m[2]:t}`}],
  [/^([أبج])([١-٣])$/,m=>({أ:'A',ب:'B',ج:'C'})[m[1]]+wdig(m[2])],
  [/^[٠-٩]+$/,m=>wdig(m[0])]];
function trCore(c){c=c.normalize('NFC').replace(/\s+/g,' ').trim();if(!c)return null;const d=JW.EN[c];if(d!=null)return d==='='?null:d;
  for(const [re,f] of TRR){const m=c.match(re);if(m){const r=f(m);if(r!=null)return r}}
  if(JW.ENR){if(!JW._enr)JW._enr=JW.ENR.map(([r,t])=>[new RegExp(r),t]);for(const [re,t] of JW._enr){const m=c.match(re);if(!m)continue;let bad=false;
    const r=t.replace(/\$(\d)|\{(\d)\}/g,(x,a,b)=>{if(a){const x=m[a]||'';return /^[٠-٩]+$/.test(x)?wdig(x):x}const v=m[b]==null?null:trCore(m[b]);if(v==null){bad=true;return ''}return v});if(!bad)return r}}
  const parts=c.split(/(\s*[.؟!؛:]\s+|\s*،\s+)/);if(parts.length>1){let out='';for(let i=0;i<parts.length;i++){const p=parts[i];if(i%2){out+=enPun(p.trim())+' ';continue}if(!p.trim())continue;const t=trCore(p);if(t==null)return null;out+=t}return out.trim()}
  return null}
function trText(s){const m=s.normalize('NFC').match(EDGE_RE);const t=trCore(m[2]);return t==null?null:enPun(wdig(m[1]))+t+enPun(wdig(m[3]))}
JW.tr=trText;
const AR_RUN=/[ء-يٱ][ء-يً-ْٰٱـ]*(?:[  ،/]+[ء-يٱ][ء-يً-ْٰٱـ]*)*/g;
const AR_SEG=/[ء-يٱ][^A-Za-z<>&]*[ء-يًٌٍَُِّْٰٱـ]/g;
const wrapAr=t=>t.replace(/<[^>]+>|([ء-يٱ][ء-يً-ْٰٱـ]*(?:[  ،+←→\-–/]+[ء-يٱ][ء-يً-ْٰٱـ]*)*)/g,(m,a)=>a?`<span class="ar sm">${a}</span>`:m);
const TR_SKIP='.ar,.irab,.cloze,.tokens,.chips,.kb,script,style,input,textarea,.opts,.arin,.notr,#words,.tren';
const outside=(html,f)=>html.replace(/(<span[^>]*>[^<]*<\/span>)|([^<]+)/g,(m,sp,tx)=>sp?sp:f(tx));
const capFirst=h=>h.replace(/^((?:<[^>]+>)?[\s"“«(]*)([a-z])/,(m,a,b)=>a+b.toUpperCase());
function trDom(root){if(!root||JW.MODE!=='en'||!JW.BI)return;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const todo=[];
  while(tw.nextNode()){const n=tw.currentNode;const v=n.nodeValue;const el=n.parentElement;if(!el||el.closest(TR_SKIP))continue;
    if(/[ء-ي]/.test(v))todo.push(n);else if(/[؟،؛٠-٩]/.test(v)&&!/[A-Za-z]/.test(v))n.nodeValue=enPun(wdig(v))}
  for(const n of todo){const v=n.nodeValue;let html=null;
    if(/[A-Za-z]/.test(v)){let hit=false;const esc=v.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);html=esc.replace(AR_SEG,seg=>{const t=trText(seg);if(t!=null){hit=true;return wrapAr(t)}return seg.replace(AR_RUN,r=>{const t=trCore(r);if(t==null)return `<span class="ar sm">${r}</span>`;hit=true;return wrapAr(t)})});if(!hit)continue;html=outside(html,x=>enPun(wdig(x)))}
    else{const t=trText(v);if(t==null)continue;html=wrapAr(t);if(n.previousSibling&&/^[A-Za-z]/.test(t))html=' '+html;if(n.nextSibling&&/[A-Za-z]$/.test(t))html+=' '}
    if(!n.previousSibling)html=capFirst(html);
    const sp=document.createElement('span');sp.className='tren';sp.innerHTML=html;n.replaceWith(sp)}}
JW.trDom=trDom;
function startEn(){if(JW.MODE!=='en'||!JW.BI||JW.BIT)return;
  const go=()=>{const st=document.createElement('style');st.textContent='.ar{unicode-bidi:isolate}';document.head.append(st);trDom(document.body);try{const a=C.short||C.title,t=trText(a);if(t)document.title=document.title.replace(a,t)}catch(e){}new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)trDom(n);else if(n.nodeType===3&&n.parentElement)trDom(n.parentElement)}))).observe(document.body,{childList:true,subtree:true})};
  if(Object.keys(JW.EN).length)go();else{const sc=document.createElement('script');sc.src=JW_SRC.replace(/jw\.js[^/]*$/,'en2.js');sc.onload=go;document.head.append(sc)}}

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
  s=s.replace(/(^| )ا([ُِ])/g,'$1ا');              // the vowel of hamzat al-waṣl (اِجْتَمَعَ = اجْتَمَعَ) is optional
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

/* ---------- interface language: English, or Arabic from Phase 2 (config lang:'ar') ---------- */
const AR_UI={"drill due":"تَدَرَّبْ عَلَيْهِ","No errors logged yet.":"لا أَخْطاءَ بَعْدُ.","Do Now": "اِبْدَأْ", "Objectives": "الْأَهْدافُ", "Key Words": "الْمُصْطَلَحاتُ", "Words": "الْمُفْرَداتُ", "Explore": "اِسْتَكْشِفْ", "Practice": "تَدَرَّبْ", "Exit Ticket": "بِطاقَةُ الْخُرُوجِ", "Review": "الْمُراجَعَةُ", "Writing": "الْكِتابَةُ", "L.O.": "الْهَدَفُ ", "Settings": "الْإِعْداداتُ", "Strict vowels ": "تَشْكِيلٌ دَقِيقٌ ", "On: an answer only counts if every vowel is right. Off: correct letters are accepted, with a note.": "عِنْدَ التَّشْغِيلِ: يَجِبُ أَنْ تَكُونَ كُلُّ الْحَرَكاتِ صَحِيحَةً.", "Arabic keyboard on screen ": "لَوْحَةُ الْمَفاتِيحِ عَلَى الشّاشَةِ ", "Larger text ": "خَطٌّ أَكْبَرُ ", "Reset this lesson's progress": "اِمْسَحْ تَقَدُّمَكَ فِي هٰذا الدَّرْسِ", "Press again to reset": "اِضْغَطْ مَرَّةً أُخْرَى لِلْمَسْحِ", "Match the definitions": "صِلْ كُلَّ مُصْطَلَحٍ بِمَعْناهُ", "Tap an Arabic term, then its English meaning. When all are paired, they are checked.": "اِضْغَطْ عَلَى مُصْطَلَحٍ، ثُمَّ عَلَى مَعْناهُ.", "Try again": "حاوِلْ مَرَّةً أُخْرَى", "Try again.": "حاوِلْ مَرَّةً أُخْرَى.", "Correct!": "صَحِيحٌ!", "Prerequisite knowledge": "ما تَحْتاجُ إِلَيْهِ قَبْلَ الدَّرْسِ", "Wrong attempts": "الْمُحاوَلاتُ الْخاطِئَةُ", "Your answer in Arabic": "إِجابَتُكَ بِالْعَرَبِيَّةِ", "Check": "تَحَقَّقْ", "Practise again with new words": "تَدَرَّبْ مَرَّةً أُخْرَى بِكَلِماتٍ جَدِيدَةٍ", "Try a similar question": "جَرِّبْ سُؤالًا مُشابِهًا", "Type your answer first.": "اُكْتُبْ إِجابَتَكَ أَوَّلًا.", "<b>Letters correct.</b> Your vowels differ from the full answer: ": "<b>الْحُرُوفُ صَحِيحَةٌ.</b> حَرَكاتُكَ تَخْتَلِفُ عَنِ الْإِجابَةِ الْكامِلَةِ: ", "<b>Correct.</b> ": "<b>صَحِيحٌ.</b> ", "<b>Not quite.</b> ": "<b>لَيْسَ تَمامًا.</b> ", "<b>The answer:</b> ": "<b>الْإِجابَةُ:</b> ", "<b>Letters right, vowels wrong.</b> Check every vowel, including the حَرَكَةُ الْإِعْرابِ (case ending) at the end.": "<b>الْحُرُوفُ صَحِيحَةٌ، وَالْحَرَكاتُ خَطَأٌ.</b> راجِعْ كُلَّ حَرَكَةٍ، وَحَرَكَةَ الْإِعْرابِ فِي آخِرِ الْكَلِمَةِ.", "<b>Not yet.</b> ": "<b>لَيْسَ بَعْدُ.</b> ", "<b>Hint:</b> ": "<b>تَلْمِيحٌ:</b> ", "Worked example": "مِثالٌ مَحْلُولٌ", "Next step": "الْخَطْوَةُ التّالِيَةُ", "Your turn": "دَوْرُكَ", "Correct version: ": "الصَّوابُ: ", "That word is fine. Look again.": "هٰذِهِ الْكَلِمَةُ صَحِيحَةٌ. اُنْظُرْ مَرَّةً أُخْرَى.", "Today's learning objectives": "أَهْدافُ الدَّرْسِ", "By the end of this lesson you should be able to answer the exit ticket question under each objective.": "فِي نِهايَةِ الدَّرْسِ سَتَسْتَطِيعُ أَنْ تُجِيبَ عَنْ سُؤالِ الْخُرُوجِ تَحْتَ كُلِّ هَدَفٍ.", "By the end of the lesson you should be able to answer this": "سَتَسْتَطِيعُ أَنْ تُجِيبَ عَنْ هٰذا فِي نِهايَةِ الدَّرْسِ", "Key words": "الْمُصْطَلَحاتُ", "Tap a card to flip it. These are the grammar terms Arabic teachers and grammar books use.": "اِضْغَطْ عَلَى الْبِطاقَةِ لِتَقْلِبَها.", "e.g. ": "مِثالٌ: ", "Today's vocabulary": "كَلِماتُ الدَّرْسِ", "Word": "الْكَلِمَةُ", "Plural": "الْجَمْعُ", "Meaning": "الْمَعْنَى", "Root": "الْجَذْرُ", "Plural / present": "الْجَمْعُ / الْمُضارِعُ", "Source: ": "الْمَصْدَرُ: ", "Word list": "قائِمَةُ الْكَلِماتِ", "Test yourself": "اِخْتَبِرْ نَفْسَكَ", "Explore: build it yourself": "اِسْتَكْشِفْ", "Method": "الطَّرِيقَةُ", "Worked example, then your turn": "مِثالٌ مَحْلُولٌ، ثُمَّ دَوْرُكَ", "Spot the mistake": "اِكْتَشِفِ الْخَطَأَ", "Concept check": "تَحَقَّقْ مِنَ الْفَهْمِ", "Multiple choice": "اِخْتِيارٌ مِنْ مُتَعَدِّدٍ", "MC ": "سُؤالٌ ", "Green builds up step by step, yellow is the standard, red makes you think. Two wrong tries unlock a hint; a third shows the answer and gives you a similar question. After a correct answer you can practise the same type again with new words.": "الْأَخْضَرُ يَبْنِي الْمَهارَةَ خَطْوَةً خَطْوَةً، وَالْأَصْفَرُ هُوَ الْمُسْتَوَى الْعادِيُّ، وَالْأَحْمَرُ لِلتَّفْكِيرِ. بَعْدَ مُحاوَلَتَيْنِ خاطِئَتَيْنِ يَظْهَرُ تَلْمِيحٌ، وَبَعْدَ الثّالِثَةِ تَظْهَرُ الْإِجابَةُ.", "Green": "أَخْضَرُ", "Yellow": "أَصْفَرُ", "Red": "أَحْمَرُ", "Extension: endless practice": "تَدْرِيبٌ إِضافِيٌّ بِلا نِهايَةٍ", "Level:": "الْمُسْتَوَى:", "Easy": "سَهْلٌ", "Medium": "مُتَوَسِّطٌ", "Hard": "صَعْبٌ", "Endless · ": "بِلا نِهايَةٍ · ", "Exit ticket": "بِطاقَةُ الْخُرُوجِ", "One question per objective, one try each. If you miss one, a second version appears. Rate your confidence for each question.": "سُؤالٌ واحِدٌ لِكُلِّ هَدَفٍ، وَمُحاوَلَةٌ واحِدَةٌ. إِذا أَخْطَأْتَ ظَهَرَ سُؤالٌ ثانٍ. قَيِّمْ ثِقَتَكَ بِكُلِّ إِجابَةٍ.", "Confidence:": "الثِّقَةُ:", "secure": "مُتْقَنٌ", "secure on second try": "مُتْقَنٌ فِي الْمُحاوَلَةِ الثّانِيَةِ", "not yet secure, repeat this objective": "لَمْ يُتْقَنْ بَعْدُ: أَعِدْ هٰذا الْهَدَفَ", "try the second question": "أَجِبْ عَنِ السُّؤالِ الثّانِي", " · confidence ": " · الثِّقَةُ ", "Course home": "الصَّفْحَةُ الرَّئِيسِيَّةُ", "Deck:": "الْبِطاقاتُ:", "All lessons opened so far": "كُلُّ الدُّرُوسِ الَّتِي فَتَحْتَها", "This lesson only": "هٰذا الدَّرْسُ فَقَطْ", "Your spaced-review deck, your error log, and the Anki export. Everything is saved in this browser. The deck holds the words from every lesson you have opened.": "بِطاقاتُ الْمُراجَعَةِ وَسِجِلُّ الْأَخْطاءِ. كُلُّ شَيْءٍ مَحْفُوظٌ فِي هٰذا الْمُتَصَفِّحِ.", "Download this lesson for Anki (.txt)": "نَزِّلْ هٰذا الدَّرْسَ لِـ Anki (.txt)", "Error log": "سِجِلُّ الْأَخْطاءِ", "Every wrong answer is logged with its type. A type that keeps coming up gets a targeted drill.": "تُسَجَّلُ كُلُّ إِجابَةٍ خاطِئَةٍ مَعَ نَوْعِها.", "Download error log (.csv)": "نَزِّلْ سِجِلَّ الْأَخْطاءِ (.csv)", "Clear error log": "اِمْسَحْ سِجِلَّ الْأَخْطاءِ", "Press again to clear": "اِضْغَطْ مَرَّةً أُخْرَى لِلْمَسْحِ", "What does this mean?": "ما مَعْنَى هٰذا؟", "Say or write it in Arabic, then reveal": "قُلْها أَوِ اكْتُبْها بِالْعَرَبِيَّةِ، ثُمَّ اكْشِفِ الْإِجابَةَ", "Show answer": "اِكْشِفِ الْإِجابَةَ", "Again": "مَرَّةً أُخْرَى", "Good": "جَيِّدٌ", "Too easy": "سَهْلٌ جِدًّا", "Keys: 1 again · 2 hard · 3 or Space got it · 4 too easy": "الْمَفاتِيحُ: ١ مَرَّةً أُخْرَى · ٢ صَعْبٌ · ٣ أَوْ مَسافَةٌ عَرَفْتُها · ٤ سَهْلٌ جِدًّا", "Got it": "عَرَفْتُها", "Next word": "الْكَلِمَةُ التّالِيَةُ", "Free practice": "تَدْرِيبٌ حُرٌّ", "Keep practising (random words, not scheduled)": "تَدَرَّبْ أَكْثَرَ (كَلِماتٌ عَشْوائِيَّةٌ)", "Back to scheduled review": "الْعَوْدَةُ إِلَى الْمُراجَعَةِ", "Tap the card (or press Space) to see the answer": "اِضْغَطْ عَلَى الْبِطاقَةِ لِتَرَى الْإِجابَةَ", "Hide keyboard": "أَخْفِ لَوْحَةَ الْمَفاتِيحِ", "space": "مَسافَةٌ", "Back to this unit": "الْعَوْدَةُ إِلَى الْوَحْدَةِ", "When": "الْوَقْتُ", "Lesson": "الدَّرْسُ", "Question": "السُّؤالُ", "You wrote": "إِجابَتُكَ", "Answer": "الصَّوابُ", "Type": "النَّوْعُ"};
const tx=x=>(C&&C.lang==='ar'&&AR_UI[x])||x;
JW.t=tx;

/* ---------- page skeleton ---------- */
let C,LESSON,KB,panels,tabsEl,doneTabs;
const CATS={vowels:'Vowels wrong, letters right',pronoun:'Stand-alone vs attached pronoun',al:'الـ with an ending',taa:'ة not changed to ت',agree:'Agreement (gender/number)',vocab:'Vocabulary',other:'Other',
  sun:'Sun and moon letters',wasl:'The alif of الـ after a vowel',dem:'This / that: wrong word',phrase:'Sentence or phrase',def:'الـ on noun and adjective',gen:'الْجَرُّ بَعْدَ حَرْفِ الْجَرِّ',order:'خَبَرٌ مُقَدَّمٌ (there is)',laysa:'صِيغَةُ لَيْسَ',acc:'النَّصْبُ',hi:'ـهُ → ـهِ after i/y',maqsura:'ى → ي before an ending',
  past:'بِناءُ الْماضِي (past ending)',vso:'الْفِعْلُ قَبْلَ الْفاعِلِ (agreement)',dual:'الْمُثَنّى (dual)',kana:'صِيغَةُ كانَ',pref:'حُرُوفُ الْمُضارَعَةِ',vowel:'حَرَكَةُ عَيْنِ الْمُضارِعِ',pres:'صِيغَةُ الْمُضارِعِ',you:'صِيَغُ الْمُخاطَبِ',tense:'الزَّمَنُ وَالضَّمِيرُ',obj:'ضَمِيرُ النَّصْبِ عَلَى الْفِعْلِ',waw:'الْأَلِفُ الْفارِقَةُ'};

function skeleton(){
  document.title=`JW Arabic · Unit ${C.unit} Lesson ${C.n} · ${C.short||C.title}`;
  const body=document.body;body.innerHTML='';
  const set=h('div',{class:'settings',id:'settings'},
    h('label',{},tx('Strict vowels '),h('input',{type:'checkbox',id:'optStrict'})),
    h('div',{class:'muted',style:'font-size:.8rem;margin-top:-6px'},tx('On: an answer only counts if every vowel is right. Off: correct letters are accepted, with a note.')),
    h('label',{},tx('Arabic keyboard on screen '),h('input',{type:'checkbox',id:'optKb'})),
    h('label',{},tx('Larger text '),h('input',{type:'checkbox',id:'optBig'})),
    h('hr',{style:'border:0;border-top:1px solid var(--line)'}),
    h('button',{class:'btn3',id:'resetBtn',style:'width:100%'},tx("Reset this lesson's progress")));
  body.append(
    h('header',{class:'top'},h('a',{class:'home',href:C.home||'../index.html#/p'+(C.unit<=6?1:C.unit<=12?2:C.unit<=17?3:C.unit<=22?4:5)+'/u'+C.unit,title:tx('Back to this unit')},'JW Arabic'),h('h1',{},C.lang==='ar'?`الْوَحْدَةُ ${C.unit} · الدَّرْسُ ${C.n} · ${C.title}`:`Unit ${C.unit} · Lesson ${C.n} · ${C.title}`),(JW.BI?h('button',{class:'btn langBtn',title:C.lang==='ar'?'Switch to the English version':'اِنْتَقِلْ إِلَى النُّسْخَةِ الْعَرَبِيَّةِ',onclick:()=>{const x=C.lang==='ar'?'en':'ar';store.set('uilang',x);location.href=location.pathname+'?lang='+x+location.hash}},C.lang==='ar'?'English':'عَرَبِيّ'):''),h('button',{class:'btn',id:'setBtn','aria-haspopup':'true'},tx('Settings')),set),
    h('nav',{class:'tabs',id:'tabs'}),
    h('main',{id:'main'}),
    h('footer',{},h('span',{class:'stamp'},'JW'),h('span',{class:'lotag',id:'lotag'}),h('span',{},'© J. Wilkinson 2026 · All rights reserved')),
    h('div',{class:'modal',id:'matchModal'},h('div',{class:'box'},h('button',{class:'close','data-close':''},'×'),h('h2',{},tx('Match the definitions')),h('p',{class:'muted'},tx('Tap an Arabic term, then its English meaning. When all are paired, they are checked.')),h('div',{class:'match',id:'matchArea'}),h('div',{class:'row',style:'margin-top:14px'},h('button',{class:'btn3',id:'matchRetry'},tx('Try again'))),h('div',{class:'fb ok',id:'matchFb'},tx('Correct!')))),
    h('div',{class:'modal',id:'prereqModal'},h('div',{class:'box',id:'prereqBox'},h('button',{class:'close','data-close':''},'×'),h('h2',{},tx('Prerequisite knowledge')))),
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
    const head=h('div',{class:'qhead'},h('span',{class:'muted',style:'font-size:.85rem;font-weight:600'},spec.label||''),h('div',{class:'attempts',title:tx('Wrong attempts')},[0,1,2].map(()=>h('span'))));
    wrap.append(head,h('div',{class:'prompt',html:q.prompt}));
    if(q.scaffold)wrap.append(h('div',{class:'scaffold',html:q.scaffold}));
    const fb=h('div',{class:'fb'});
    if(q.type==='mc'){
      const box=h('div',{class:'opts'});
      shuffle(q.options).forEach(o=>{const b=h('button',{class:'opt',html:q.arOpts===false?o:ar(o)});b.onclick=()=>submit(o,b,fb,box);box.append(b)});
      wrap.append(box,fb);
    }else{
      input=h('input',{class:'arin',dir:'rtl',lang:'ar',autocomplete:'off',spellcheck:'false','aria-label':tx('Your answer in Arabic')});
      const go=h('button',{class:'btn2'},tx('Check'));
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go.click()}});
      input.addEventListener('focus',()=>KB.attach(input));
      go.onclick=()=>submit(input.value,null,fb);
      wrap.append(h('div',{class:'answer-row'},input,go),fb);
    }
  }
  function marks(){wrap.querySelectorAll('.attempts span').forEach((s,i)=>s.classList.toggle('x',i<tries))}
  function finish(fb,cls,html){fb.className='fb show '+cls;fb.innerHTML=html;done=true;
    const again=h('div',{class:'row again'});
    if(spec.gen&&!spec.single)again.append(h('button',{class:'btn3',onclick:()=>load(spec.gen())},cls==='ok'?tx('Practise again with new words'):tx('Try a similar question')));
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
    if(res.state==='empty'){fb.className='fb show warn';fb.textContent=tx('Type your answer first.');return}
    if(res.state==='right'){
      if(btn){btn.classList.add('right');box.querySelectorAll('button').forEach(b=>b.disabled=true)}
      if(input)input.disabled=true;
      if(res.loose&&!q.answers.some(a=>norm(a)===norm(val))){const ex=q.explain||'';const hasAns=skel(ex.replace(/<[^>]+>/g,'')).includes(skel(q.answers[0]));
        finish(fb,'ok',tx('<b>Letters correct.</b> Your vowels differ from the full answer: ')+(hasAns?ex:ar(q.answers[0],'sm')+' '+ex));return}
      finish(fb,'ok',tx('<b>Correct.</b> ')+(q.explain||''));return}
    tries++;marks();
    if(btn){btn.classList.add('wrong');btn.disabled=true}
    const cat=res.state==='vowels'?'vowels':(q.type==='mc'?(q.cat||'other'):guessCat(val,q.answers[0],q.cat));
    logErr(q.prompt,val,q.type==='mc'?q.answer:q.answers[0],cat);
    if(spec.single){
      if(input)input.disabled=true;if(box)box.querySelectorAll('button').forEach(b=>b.disabled=true);
      finish(fb,'no',tx('<b>Not quite.</b> ')+withAns());return}
    if(tries>=3){
      if(input)input.disabled=true;if(box)box.querySelectorAll('button').forEach(b=>b.disabled=true);
      finish(fb,'no',tx('<b>The answer:</b> ')+withAns());return}
    fb.className='fb show '+(res.state==='vowels'?'warn':'no');
    fb.innerHTML=(res.state==='vowels'?tx('<b>Letters right, vowels wrong.</b> Check every vowel, including the حَرَكَةُ الْإِعْرابِ (case ending) at the end.'):tx('<b>Not yet.</b> ')+(res.msg||tx('Try again.')))+(tries>=2&&q.hint?'<div style="margin-top:6px"><b>Hint:</b> '+q.hint+'</div>':'');
  }
  load(spec.first||spec.gen());
  return{reload:()=>load(spec.gen())};
}
JW.Question=Question;

/* ---------- worked example + your turn ---------- */
function pair(host,ex,yt){
  const c1=h('div',{class:'card'},h('span',{class:'pill'},tx('Worked example')),h('div',{class:'prompt',style:'margin-top:8px',html:ex.prompt}));
  const ol=h('ol',{class:'steps'});ex.steps.forEach((s,i)=>ol.append(h('li',{class:i?'hidden':'',html:s})));
  const nb=h('button',{class:'btn3'},tx('Next step'));nb.onclick=()=>{const hid=ol.querySelector('li.hidden');if(hid)hid.classList.remove('hidden');if(!ol.querySelector('li.hidden'))nb.disabled=true};
  c1.append(ol,nb);
  const c2=h('div',{class:'card'},h('span',{class:'pill yellow'},tx('Your turn')));
  host.append(c1,c2);
  Question({label:'',first:yt,gen:yt.gen},c2);
}
/* ---------- misconception ---------- */
function misconception(host,m){
  const c=h('div',{class:'card'});
  c.append(h('div',{html:m.intro||(C.lang==='ar'?`تَرْجَمَ طالِبٌ <b>${m.en}</b> فَكَتَبَ هٰذا. اِضْغَطْ عَلَى الْكَلِمَةِ الَّتِي فِيها الْخَطَأُ.`:`A learner translated <b>${m.en}</b> and wrote this. Tap the word with the mistake.`)}));
  const toks=h('div',{class:'tokens'});const fb=h('div',{class:'fb'});
  m.tokens.forEach((t,i)=>{const b=h('button',{class:'tok ar'},t);b.onclick=()=>{
    if(i===m.bad){b.classList.add('hit');fb.className='fb show ok';fb.innerHTML=m.why+'<div style="margin-top:6px">Correct version: '+ar(m.right,'sm')+'</div>';toks.querySelectorAll('button').forEach(x=>x.disabled=true)}
    else{b.classList.remove('miss');void b.offsetWidth;b.classList.add('miss');fb.className='fb show warn';fb.textContent=tx('That word is fine. Look again.')}};toks.append(b)});
  c.append(toks,fb);host.append(c);
}
/* ---------- concept check ---------- */
function cloze(host,parts,chips){
  const c=h('div',{class:'card'});const p=h('div',{class:'cloze'});const gaps=[];let sel=null;
  // Direction. An Arabic sentence runs right to left even on an English-language page; an English sentence that only
  // mentions Arabic words stays left to right, and any Arabic stretch with gaps inside it is isolated as one right-to-left run.
  const txt=x=>x.replace(/<[^>]*>/g,''),AL=/[ء-ي]/g,LA=/[A-Za-z]/g;
  const all=parts.filter(x=>typeof x==='string').map(txt).join(' '),nA=(all.match(AL)||[]).length,nL=(all.match(LA)||[]).length;
  const first=typeof parts.find(x=>typeof x!=='string'||/[ء-يA-Za-z]/.test(txt(x)))==='string'?(all.match(/[ء-يA-Za-z]/)||[''])[0]:'ا';
  const rtl=nL===0||(/[ء-ي]/.test(first)&&nA>nL&&C.unit>6);if(rtl)p.setAttribute('dir','rtl');
  const mk=x=>{if(typeof x==='string')return h('span',{html:x});const g=h('span',{class:'gap',tabindex:0});g._ans=x.a;g._val=null;g.onclick=()=>{if(g._val!=null){g._chip.classList.remove('used');g._val=null;g.innerHTML='';g.className='gap'}sel=g;gaps.forEach(z=>z.classList.toggle('sel',z===g))};gaps.push(g);return g};
  const arOnly=x=>typeof x!=='string'||!LA.test(txt(x))&&(LA.lastIndex=0,true);
  for(let i=0;i<parts.length;){LA.lastIndex=0;if(rtl||!arOnly(parts[i])){p.append(mk(parts[i++]));continue}
    let j=i;while(j<parts.length&&arOnly(parts[j]))j++;const run=parts.slice(i,j);
    const hasGap=run.some(x=>typeof x!=='string'),hasAr=run.some(x=>typeof x==='string'&&/[ء-ي]/.test(txt(x)))||run.filter(x=>typeof x!=='string').length>1;
    if(hasGap&&hasAr){const sp=h('span',{dir:'rtl',style:'unicode-bidi:isolate'});run.forEach(x=>sp.append(mk(x)));p.append(sp)}else run.forEach(x=>p.append(mk(x)));i=j}
  const cb=h('div',{class:'chips'});
  shuffle(chips).forEach(t=>{const ch=h('button',{class:'chip',html:/[؀-ۿ]/.test(t)?ar(t,'sm'):t});ch.onclick=()=>{const g=sel&&sel._val==null?sel:gaps.find(z=>z._val==null);if(!g)return;g._val=t;g._chip=ch;g.innerHTML=ch.innerHTML;g.classList.remove('sel');ch.classList.add('used');sel=null};cb.append(ch)});
  const fb=h('div',{class:'fb'});
  const chk=h('button',{class:'btn2'},tx('Check'));chk.onclick=()=>{let ok=0;gaps.forEach(g=>{g.classList.remove('good','bad');if(g._val==null)return;const r=g._val===g._ans;g.classList.add(r?'good':'bad');if(r)ok++});
    if(ok===gaps.length){fb.className='fb show ok';fb.textContent=tx('Correct!')}else{fb.className='fb show no';fb.textContent=C.lang==='ar'?`الصَّحِيحُ: ${ok} / ${gaps.length}. اِضْغَطْ عَلَى أَيِّ كَلِمَةٍ لِتُخْرِجَها.`:`${ok} of ${gaps.length} right. Tap a wrong word to take it out.`;logErr(tx('Concept check'),'','','other')}};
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
/* a wide table scrolls inside its own box instead of pushing the page sideways */
if(typeof MutationObserver!=='undefined'&&typeof document!=='undefined'){const fit=()=>document.querySelectorAll('main table.pron').forEach(t=>{const p=t.parentElement;if(!p||getComputedStyle(p).overflowX!=='visible')return;const d=document.createElement('div');d.style.overflowX='auto';p.insertBefore(d,t);d.append(t)});
  const go=()=>{fit();new MutationObserver(fit).observe(document.body,{childList:true,subtree:true})};if(document.body)go();else document.addEventListener('DOMContentLoaded',go)}


/* ---------- tabs ---------- */
function markDone(id){doneTabs.add(id);store.set(LESSON+':done',[...doneTabs]);renderTabs()}
JW.markDone=id=>markDone(id);
function renderTabs(){if(!tabsEl||!panels)return;tabsEl.innerHTML='';panels.forEach(p=>{const b=h('button',{class:p.classList.contains('on')?'on':''},p.dataset.tab,doneTabs.has(p.id)?h('span',{class:'tick'},'✓'):null);b.onclick=()=>show(p.id);tabsEl.append(b)})}
function show(id){panels.forEach(p=>p.classList.toggle('on',p.id===id));const p=$('#'+id);$('#lotag').textContent=p.dataset.lo||'';renderTabs();history.replaceState(null,'','#'+id);window.scrollTo({top:0});KB.hide();if(id==='review')renderSrs();if(p._onShow)p._onShow()}

/* ---------- sections ---------- */
function buildDoNow(){const s=panel('donow',tx('Do Now'));
  s.append(h('h2',{},tx('Do Now')),h('p',{class:'lead',html:C.donowLead||'Five minutes. These questions come from earlier lessons, so they check what you should still know.'}));
  const host=h('div');s.append(host);let count=0;
  C.donow.forEach(q=>Question({label:q.label,first:q.q,onDone:()=>{if(++count===C.donow.length)markDone('donow')}},host));
}
function buildObjectives(){const s=panel('objectives',tx('Objectives'));
  s.append(h('div',{class:'row',style:'justify-content:space-between'},h('h2',{},tx("Today's learning objectives")),C.prereq?h('button',{class:'btn3',id:'prereqBtn'},tx('Prerequisite knowledge')):null),
    h('p',{class:'lead'},tx('By the end of this lesson you should be able to answer the exit ticket question under each objective.')));
  C.los.forEach((lo,i)=>s.append(h('div',{class:'lo'},h('span',{class:'num'},tx('L.O.')+(i+1)),h('b',{html:lo.objective}),h('div',{class:'exitq'},h('small',{},tx('By the end of the lesson you should be able to answer this')),h('span',{html:lo.exitText})))));
  if(C.why)s.append(h('div',{class:'note',html:C.why}));
  if(C.prereq){const box=$('#prereqBox');C.prereq.forEach(p=>box.append(h('div',{class:'card',html:p})));$('#prereqBtn').onclick=()=>$('#prereqModal').classList.add('on')}
}
function buildKeywords(){const s=panel('keywords',tx('Key Words'));
  s.append(h('div',{class:'row',style:'justify-content:space-between'},h('h2',{},tx('Key words')),h('button',{class:'btn3',id:'matchBtn'},tx('Match the definitions'))),
    h('p',{class:'lead'},tx('Tap a card to flip it. These are the grammar terms Arabic teachers and grammar books use.')));
  const cards=h('div',{class:'cards'});s.append(cards);
  C.keywords.forEach(k=>{const f=h('div',{class:'flip',tabindex:0,role:'button'},h('div',{class:'inner'},
     h('div',{class:'face'},h('div',{html:ar(k.ar,'lg')}),h('div',{class:'en'},k.en)),
     h('div',{class:'face back'},h('div',{class:'en'},k.en),h('div',{},k.def),h('div',{html:tx('e.g. ')+ar(k.ex)}))));
   f.onclick=()=>{f.classList.toggle('on');markDone('keywords')};f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.click()}};cards.append(f)});
  if(C.vocab&&C.vocab.length){
    s.append(h('h3',{},tx("Today's vocabulary")));
    if(C.vocabLead)s.append(h('p',{class:'muted',style:'margin-top:-4px',html:C.vocabLead}));
    const t=h('table',{class:'pron'});s.append(t);
    t.append(h('tr',{},h('th',{},tx('Word')),h('th',{},tx('Plural')),h('th',{},tx('Meaning')),h('th',{},tx('Root'))));
    C.vocab.forEach(v=>t.append(h('tr',{},h('td',{class:'ar'},v.ar),h('td',{class:'ar'},v.pl||'—'),h('td',{},v.en),h('td',{class:'ar sm'},v.root||'—'))));
    if(C.vocabSource)s.append(h('p',{class:'muted',style:'font-size:.8rem',html:tx('Source: ')+C.vocabSource}));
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
function buildWords(){const s=panel('words',tx('Words'));const W=C.wordlist;
  s.append(h('h2',{},tx('Word list')),h('p',{class:'lead',html:C.wordLead||(C.lang==='ar'?`فِي هٰذِهِ الْقائِمَةِ ${W.length} كَلِمَةً مِنْ أَكْثَرِ الْكَلِماتِ شُيُوعًا فِي الْعَرَبِيَّةِ الْمَكْتُوبَةِ. تَجِدُها الْآنَ فِي بِطاقاتِ الْمُراجَعَةِ.`:`${W.length} words from the frequency list, the most common words of written Arabic, in order. They are in your review deck now: learn them there, a few minutes a day.`)}));
  const t=h('table',{class:'pron'});s.append(h('div',{style:'overflow-x:auto'},t));
  t.append(h('tr',{},h('th',{},tx('Word')),h('th',{},tx('Plural / present')),h('th',{},tx('Meaning')),h('th',{},tx('Root'))));
  W.forEach(r=>t.append(h('tr',{},h('td',{class:'ar'},r[0]),h('td',{class:'ar'},r[1]||'—'),h('td',{},r[2]),h('td',{class:'ar sm'},r[3]||'—'))));
  s.append(h('p',{class:'muted',style:'font-size:.8rem'},'Source: KELLY Arabic frequency list (Kilgarriff et al., CC BY-NC-SA). Every singular, plural and present form checked by morphological analysis (CAMeL Tools, MSA database) before publishing.'));
  const meanings=[...new Set(W.map(r=>r[2]))];
  const G={toEn(){const r=pick(W);return{type:'mc',arOpts:false,prompt:C.lang==='ar'?`ما مَعْنَى ${ar(r[0],'sm')}؟`:`What does ${ar(r[0],'sm')} mean?`,answer:r[2],options:[r[2],...shuffle(meanings.filter(m=>m!==r[2])).slice(0,3)],explain:`${ar(r[0],'sm')}: ${r[2]}${r[1]?' ('+form2(r)+')':''}.`,cat:'vocab'}},
    toAr(){const r=pick(W);const others=shuffle(W.filter(x=>x[0]!==r[0]&&x[2]!==r[2])).slice(0,3).map(x=>x[0]);return{type:'mc',prompt:C.lang==='ar'?`أَيُّ كَلِمَةٍ مَعْناها <b>${r[2]}</b>؟`:`Which word means <b>${r[2]}</b>?`,answer:r[0],options:[r[0],...others],explain:`${ar(r[0],'sm')}: ${r[2]}.`,cat:'vocab'}},
    pl(){const r=pick(W.filter(x=>x[1]&&x[4]!=='v'&&!/انِ$/.test(x[1])));return{type:'type',prompt:C.lang==='ar'?`اُكْتُبْ جَمْعَ ${ar(r[0],'sm')} (${r[2]}).`:`Write the plural of ${ar(r[0],'sm')} (${r[2]}).`,answers:[r[1]],explain:`${ar(r[0],'sm')} → ${ar(r[1],'sm')}.`,cat:'vocab'}}};
  s.append(h('h3',{},tx('Test yourself')));const host=h('div');s.append(host);let n=0;
  [['W1',G.toEn],['W2',G.toAr],['W3',W.some(x=>x[1]&&x[4]!=='v'&&!/انِ$/.test(x[1]))?G.pl:G.toEn]].forEach(([lab,gen])=>Question({label:lab,gen,level:'yellow',onDone:ok=>{if(ok&&++n===3)markDone('words')}},host));
  (window.__jw=window.__jw||{}).WG=G;
}
function buildExplore(){const s=panel('explore',tx('Explore'));
  s.append(h('h2',{},C.explore.title||tx('Explore: build it yourself')),h('p',{class:'lead',html:C.explore.lead||''}));
  const host=h('div');s.append(host);let first=true;C.explore.init(host,()=>{if(first){first=false;return}markDone('explore')});
}
function buildLO(lo,i){const id='lo'+(i+1);const s=panel(id,tx('L.O.')+(i+1),tx('L.O.')+(i+1)+' · '+lo.objective.replace(/<[^>]+>/g,''));
  s.append(h('h2',{html:tx('L.O.')+(i+1)+' · '+lo.title}));
  if(lo.lead)s.append(h('p',{class:'lead',html:lo.lead}));
  if(lo.table){const t=h('div');s.append(t);lo.table(t)}
  (lo.notes||[]).forEach(n=>s.append(h('div',{class:'note',html:n})));
  if(lo.small)s.append(h('p',{class:'muted',style:'font-size:.9rem',html:lo.small}));
  if(lo.steps){s.append(h('h3',{},tx('Method')));const ol=h('ol',{class:'steps'});lo.steps.forEach(x=>ol.append(h('li',{html:x})));s.append(ol)}
  if(lo.pairs){s.append(h('h3',{},tx('Worked example, then your turn')));const g=h('div',{class:'grid2'});s.append(g);lo.pairs.forEach(p=>pair(g,p.ex,p.yt))}
  if(lo.mis){s.append(h('h3',{},tx('Spot the mistake')));lo.mis.forEach(m=>misconception(s,m))}
  if(lo.cloze){s.append(h('h3',{},tx('Concept check')));cloze(s,lo.cloze.parts,lo.cloze.chips)}
  if(lo.mc){s.append(h('h3',{},tx('Multiple choice')));const host=h('div');s.append(host);let n=0;
    lo.mc.forEach((q,k)=>Question({label:tx('MC ')+(k+1),first:q,onDone:()=>{if(++n===lo.mc.length)markDone(id)}},host))}
}
function buildPractice(){const s=panel('practice',tx('Practice'));const Pc=C.practice;
  s.append(h('h2',{},tx('Practice')),h('p',{class:'lead'},tx('Green builds up step by step, yellow is the standard, red makes you think. Two wrong tries unlock a hint; a third shows the answer and gives you a similar question. After a correct answer you can practise the same type again with new words.')));
  const prog=store.get(LESSON+':prac',{});const total=Pc.green.length+Pc.yellow.length+Pc.red.length;
  const d=lab=>ok=>{if(ok){prog[lab]=1;store.set(LESSON+':prac',prog)}if(Object.keys(prog).length>=total)markDone('practice')};
  [['green',tx('Green')],['yellow',tx('Yellow')],['red',tx('Red')]].forEach(([lvl,name])=>{s.append(h('h3',{},h('span',{class:'pill '+lvl},name)));const host=h('div');s.append(host);
    Pc[lvl].forEach(([lab,gen])=>Question({level:lvl,label:lab,gen,onDone:d(lab)},host))});
  if(Pc.ext){s.append(h('h3',{},tx('Extension: endless practice')));
    const card=h('div',{class:'card tint'});s.append(card);const row=h('div',{class:'row'},h('b',{},tx('Level:')));card.append(row);
    const box=h('div');
    const btns=['easy','medium','hard'].map(L=>{const b=h('button',{class:'btn3'},tx(cap(L)));b.onclick=()=>{btns.forEach(x=>x.classList.toggle('btn2',x===b));box.innerHTML='';const pool=Pc.ext[L];
      Question({level:L==='easy'?'green':L==='medium'?'yellow':'red',label:tx('Endless · ')+tx(cap(L)),gen:()=>pick(pool)()},box)};row.append(b);return b});
    card.append(h('p',{class:'muted',style:'margin:8px 0 0',html:Pc.extDesc||''}),box)}
}

/* ---------- writing: task, marking criteria, word count, and the mark code from your tutor ----------
   config.writing = {task:'html', words:[min,max], scheme:'short'|'long', checks:['…']}
   short (10 marks): TC /5 task completion, RA /5 range and accuracy.
   long (25 marks): TC /9, R /9 range, A /7 accuracy. Same headings as Cambridge IGCSE 0544 Paper 4; band descriptors are this course's own.
   Mark code from the tutor, pasted back:  U7L57 TC4 RA3 | case2 agr1 sp1 */
const WCRIT={
 short:[['TC',5,{en:'Task completion',ar:'إِنْجازُ الْمَهَمَّةِ'},[
   ['5',{en:'Every point of the task covered, clearly and with detail.',ar:'غَطَّيْتَ كُلَّ نِقاطِ الْمَهَمَّةِ بِوُضُوحٍ وَبِتَفاصِيلَ.'}],
   ['3–4',{en:'Most points covered, or all covered with little detail.',ar:'غَطَّيْتَ أَكْثَرَ النِّقاطِ، أَوْ كُلَّها بِتَفاصِيلَ قَلِيلَةٍ.'}],
   ['1–2',{en:'One or two points covered.',ar:'غَطَّيْتَ نُقْطَةً أَوْ نُقْطَتَيْنِ فَقَطْ.'}],
   ['0',{en:'Nothing that answers the task.',ar:'لا شَيْءَ يُجِيبُ عَنِ الْمَهَمَّةِ.'}]]],
  ['RA',5,{en:'Range and accuracy',ar:'التَّنَوُّعُ وَالدِّقَّةُ'},[
   ['5',{en:'The unit\'s structures used with variety; few errors, none that block meaning.',ar:'تَراكِيبُ الْوَحْدَةِ مُتَنَوِّعَةٌ، وَالْأَخْطاءُ قَلِيلَةٌ وَلا تَمْنَعُ الْفَهْمَ.'}],
   ['3–4',{en:'Some variety; errors in case endings or verb forms from time to time.',ar:'بَعْضُ التَّنَوُّعِ، وَأَخْطاءٌ فِي الْإِعْرابِ أَوِ الْأَفْعالِ أَحْيانًا.'}],
   ['1–2',{en:'Simple, repeated sentences; frequent errors, some that block meaning.',ar:'جُمَلٌ بَسِيطَةٌ مُكَرَّرَةٌ، وَأَخْطاءٌ كَثِيرَةٌ يَمْنَعُ بَعْضُها الْفَهْمَ.'}],
   ['0',{en:'No language that can be credited.',ar:'لا لُغَةَ تَسْتَحِقُّ الدَّرَجَةَ.'}]]]],
 long:[['TC',9,{en:'Task completion',ar:'إِنْجازُ الْمَهَمَّةِ'},[
   ['8–9',{en:'Every point developed, with opinions and reasons; right register and format throughout.',ar:'طَوَّرْتَ كُلَّ النِّقاطِ بِآراءٍ وَأَسْبابٍ، وَالْأُسْلُوبُ وَالشَّكْلُ مُناسِبانِ مِنَ الْبِدايَةِ إِلَى النِّهايَةِ.'}],
   ['6–7',{en:'Every point covered, most developed; register and format mostly right.',ar:'غَطَّيْتَ كُلَّ النِّقاطِ وَطَوَّرْتَ أَكْثَرَها، وَالْأُسْلُوبُ مُناسِبٌ فِي الْغالِبِ.'}],
   ['4–5',{en:'Most points covered, little development.',ar:'غَطَّيْتَ أَكْثَرَ النِّقاطِ بِتَطْوِيرٍ قَلِيلٍ.'}],
   ['1–3',{en:'Some points covered, briefly.',ar:'غَطَّيْتَ بَعْضَ النِّقاطِ بِاخْتِصارٍ.'}],
   ['0',{en:'Nothing that answers the task.',ar:'لا شَيْءَ يُجِيبُ عَنِ الْمَهَمَّةِ.'}]]],
  ['R',9,{en:'Range',ar:'التَّنَوُّعُ'},[
   ['8–9',{en:'Wide range of vocabulary and structures, including the complex ones taught so far; linked with connectors.',ar:'مُفْرَداتٌ وَتَراكِيبُ مُتَنَوِّعَةٌ، مِنْها الْمُعَقَّدُ، مَرْبُوطَةٌ بِأَدَواتِ الرَّبْطِ.'}],
   ['6–7',{en:'Good range; some complex structures; some linking.',ar:'تَنَوُّعٌ جَيِّدٌ، وَبَعْضُ التَّراكِيبِ الْمُعَقَّدَةِ، وَبَعْضُ الرَّبْطِ.'}],
   ['4–5',{en:'Adequate range; mostly simple sentences.',ar:'تَنَوُّعٌ كافٍ، وَأَكْثَرُ الْجُمَلِ بَسِيطَةٌ.'}],
   ['1–3',{en:'Narrow range; repeated words and patterns.',ar:'تَنَوُّعٌ قَلِيلٌ، وَكَلِماتٌ وَتَراكِيبُ مُكَرَّرَةٌ.'}],
   ['0',{en:'No language that can be credited.',ar:'لا لُغَةَ تَسْتَحِقُّ الدَّرَجَةَ.'}]]],
  ['A',7,{en:'Accuracy',ar:'الدِّقَّةُ'},[
   ['6–7',{en:'Highly accurate: case endings, verb forms, agreement and spelling; slips only.',ar:'دِقَّةٌ عالِيَةٌ فِي الْإِعْرابِ وَالْأَفْعالِ وَالْمُطابَقَةِ وَالْإِمْلاءِ، مَعَ هَفَواتٍ قَلِيلَةٍ.'}],
   ['4–5',{en:'Generally accurate; errors in more complex structures.',ar:'دِقَّةٌ جَيِّدَةٌ، وَأَخْطاءٌ فِي التَّراكِيبِ الْمُعَقَّدَةِ.'}],
   ['2–3',{en:'Frequent errors; meaning still clear.',ar:'أَخْطاءٌ كَثِيرَةٌ، وَالْمَعْنَى واضِحٌ.'}],
   ['1',{en:'Errors often block meaning.',ar:'الْأَخْطاءُ تَمْنَعُ الْفَهْمَ كَثِيرًا.'}],
   ['0',{en:'No language that can be credited.',ar:'لا لُغَةَ تَسْتَحِقُّ الدَّرَجَةَ.'}]]]]};
const WERR={case:{en:'Case ending (إِعْراب)',ar:'الْإِعْرابُ'},verb:{en:'Verb form',ar:'صِيغَةُ الْفِعْلِ'},agr:{en:'Agreement',ar:'الْمُطابَقَةُ'},sp:{en:'Spelling (إِمْلاء)',ar:'الْإِمْلاءُ'},wc:{en:'Word choice',ar:'اخْتِيارُ الْكَلِمَةِ'},wo:{en:'Word order',ar:'تَرْتِيبُ الْكَلِماتِ'},link:{en:'Linking',ar:'الرَّبْطُ'}};
Object.keys(WERR).forEach(k=>{CATS['w_'+k]=WERR[k].en+' (writing)'});
const L2=o=>C.lang==='ar'?o.ar:o.en;
function parseCode(code){const c=String(code||'').trim();const id=(c.match(/U\d+L\d+/i)||[''])[0].toUpperCase();const sc={},er={};
  for(const m of c.matchAll(/\b(TC|RA|R|A)\s*(\d+)\b/gi))sc[m[1].toUpperCase()]=+m[2];
  for(const m of c.matchAll(/\b(case|verb|agr|sp|wc|wo|link)\s*(\d+)\b/gi))er[m[1].toLowerCase()]=+m[2];return{id,sc,er}}
function buildWriting(){const W=C.writing,crit=WCRIT[W.scheme||'short'],total=crit.reduce((a,c)=>a+c[1],0);const AR=C.lang==='ar';
  const s=panel('writing',tx('Writing'),AR?'الْكِتابَةُ · '+total+(total>10?' دَرَجَةً':' دَرَجاتٍ'):'Writing · '+total+' marks');
  s.append(h('h2',{},AR?'الْكِتابَةُ':'Writing'),h('div',{class:'card tint',html:W.task}));
  const ta=h('textarea',{class:'arin',dir:'rtl',lang:'ar',spellcheck:'false','aria-label':AR?'نَصُّكَ':'Your text'});ta.value=store.get(LESSON+':wtext','');
  const [lo,hi]=W.words||[40,60];const wc=h('div',{class:'wc'});
  const count=()=>(ta.value.match(/[ء-ي]+/g)||[]).length;
  const upd=()=>{const n=count();wc.textContent=(AR?`عَدَدُ الْكَلِماتِ: ${n} (الْمَطْلُوبُ ${lo}–${hi})`:`${n} words (aim for ${lo}–${hi})`)+(n>=lo&&n<=hi?' ✓':'')};
  ta.addEventListener('input',()=>{store.set(LESSON+':wtext',ta.value);upd()});ta.addEventListener('focus',()=>KB.attach(ta));upd();
  s.append(ta,wc);
  if(W.checks&&W.checks.length){const ticks=store.get(LESSON+':wticks',{});const cl=h('div',{class:'checklist card'},h('b',{},AR?'قَبْلَ أَنْ تُرْسِلَ:':'Before you send it:'));
    W.checks.forEach((c,i)=>{const cb=h('input',{type:'checkbox',id:'wck'+i});cb.checked=!!ticks[i];cb.onchange=()=>{ticks[i]=cb.checked;store.set(LESSON+':wticks',ticks)};cl.append(h('label',{for:'wck'+i,style:'display:block'},cb,' ',h('span',{html:c})))});s.append(cl)}
  // marking criteria
  s.append(h('h3',{},AR?`مَعايِيرُ التَّصْحِيحِ (${total} ${total>10?'دَرَجَةً':'دَرَجاتٍ'})`:`Marking criteria (${total} marks)`));
  crit.forEach(([code,max,name,bands])=>{const tb=h('table',{class:'rubric'});tb.append(h('tr',{},h('th',{colspan:2},`${L2(name)} · ${code} · /${max}`)));bands.forEach(([b,d])=>tb.append(h('tr',{},h('td',{class:'b'},b),h('td',{},L2(d)))));s.append(h('div',{style:'overflow-x:auto'},tb))});
  s.append(h('p',{class:'muted',style:'font-size:.85rem',html:AR?'الْعَناوِينُ وَتَوْزِيعُ الدَّرَجاتِ مِثْلُ الْوَرَقَةِ الرّابِعَةِ فِي Cambridge IGCSE Arabic 0544، وَالْأَوْصافُ مِنْ هٰذا الْبَرْنامَجِ.':'Headings and mark split as in Cambridge IGCSE Arabic 0544 Paper 4; the band descriptors are this course\'s own.'}));
  // send for marking
  const msg=h('span',{class:'muted',style:'font-size:.85rem'});const copy=h('button',{class:'btn2'},AR?'اِنْسَخْ نَصِّي لِلتَّصْحِيحِ':'Copy my text for marking');
  copy.onclick=()=>{const txt=`WRITING ${LESSON} · ${W.scheme||'short'} (${total} marks) · ${count()} words\nTask: ${W.task.replace(/<[^>]+>/g,'')}\n---\n${ta.value.trim()}`;
    const sel=()=>{ta.focus();ta.select();msg.textContent=AR?'اِنْسَخْ بِـ Ctrl+C ثُمَّ أَلْصِقْ فِي الْمُحادَثَةِ.':'Selected: press Ctrl+C (⌘C), then paste it into our chat.'};
    try{navigator.clipboard.writeText(txt).then(()=>msg.textContent=AR?'نُسِخَ. أَلْصِقْهُ فِي الْمُحادَثَةِ.':'Copied. Paste it into our chat.',sel)}catch(e){sel()}};
  s.append(h('div',{class:'row'},copy,msg));
  // mark code
  s.append(h('h3',{},AR?'رَمْزُ الدَّرَجَةِ':'Your mark code'),h('p',{class:'muted',html:AR?'بَعْدَ التَّصْحِيحِ أُعْطِيكَ سَطْرًا مِثْلَ <code>U7L57 TC4 RA3 | case2 agr1</code>. أَلْصِقْهُ هُنا لِيُحْفَظَ.':'After marking I give you one line, such as <code>U7L57 TC4 RA3 | case2 agr1</code>. Paste it here to record it.'}));
  const inp=h('input',{class:'codein',placeholder:LESSON+' TC4 RA3 | case2 agr1'});const save=h('button',{class:'btn2'},AR?'اِحْفَظْ':'Save');const fb=h('div',{class:'fb'});
  save.onclick=()=>{const r=parseCode(inp.value);const need=crit.map(c=>c[0]);
    if(r.id!==LESSON){fb.className='fb show no';fb.textContent=AR?`الرَّمْزُ لِدَرْسٍ آخَرَ (${r.id||'—'}).`:`That code is for another lesson (${r.id||'none'}).`;return}
    const bad=need.find(k=>r.sc[k]==null||r.sc[k]>crit.find(c=>c[0]===k)[1]);if(bad){fb.className='fb show no';fb.textContent=AR?`تَحَقَّقْ مِنْ ${bad}.`:`Check the ${bad} score.`;return}
    const score=need.reduce((a,k)=>a+r.sc[k],0);const log=store.get('writelog',[]);const d=new Date().toISOString().slice(0,10);
    log.push({d,l:LESSON,scheme:W.scheme||'short',sc:r.sc,er:r.er,total:score,max:total});store.set('writelog',log);
    Object.entries(r.er).forEach(([k,n])=>{for(let i=0;i<n;i++)logErr((AR?'الْكِتابَةُ ':'Writing ')+LESSON,'','','w_'+k)});
    fb.className='fb show ok';fb.innerHTML=(AR?`<b>حُفِظَ: ${score} / ${total}</b>`:`<b>Recorded: ${score} / ${total}</b>`);inp.value='';drawLog();markDone('writing')};
  s.append(h('div',{class:'row'},inp,save),fb);
  const logBox=h('div');s.append(logBox);
  function drawLog(){const log=store.get('writelog',[]);logBox.innerHTML='';if(!log.length)return;
    logBox.append(h('h3',{},AR?'دَرَجاتُكَ فِي الْكِتابَةِ':'Your writing marks'));const t2=h('table',{class:'wlog'});
    t2.append(h('tr',{},...(AR?['التّارِيخُ','الدَّرْسُ','الدَّرَجاتُ','الْمَجْمُوعُ','الْأَخْطاءُ']:['Date','Lesson','Scores','Total','Errors']).map(x=>h('th',{},x))));
    log.slice().reverse().slice(0,20).forEach(e=>t2.append(h('tr',{},h('td',{},e.d),h('td',{},e.l),h('td',{},Object.entries(e.sc).map(([k,v])=>k+' '+v).join(' · ')),h('td',{},`${e.total}/${e.max} (${Math.round(100*e.total/e.max)}%)`),h('td',{},Object.entries(e.er).map(([k,v])=>L2(WERR[k])+' ×'+v).join(' · ')||'—'))));
    logBox.append(h('div',{style:'overflow-x:auto'},t2))}
  drawLog();
}
JW.WCRIT=WCRIT;JW.parseCode=parseCode;

/* ---------- unit test: config.test = {items:[{l, A, B}], pass} — one try each, strict vowels, versions A/B alternate ---------- */
function buildTest(){const T=C.test,N=T.items.length,PASS=T.pass||Math.ceil(N*.8),AR=C.lang==='ar';const key=LESSON+':test';
  const s=panel('test',AR?'الِاخْتِبارُ':'Unit test',AR?`اخْتِبارُ الْوَحْدَةِ · ${N} سُؤالًا · النَّجاحُ ${PASS}`:`Unit test · ${N} questions · pass at ${PASS}`);
  const rec=store.get(key,{best:null,tries:0});
  s.append(h('h2',{},AR?`اخْتِبارُ الْوَحْدَةِ ${C.unit}`:`Unit ${C.unit} test`),h('p',{class:'lead'},AR?`${N} سُؤالًا، مُحاوَلَةٌ واحِدَةٌ لِكُلِّ سُؤالٍ. التَّشْكِيلُ الدَّقِيقُ مَطْلُوبٌ. النَّجاحُ: ${PASS} مِنْ ${N}.`:`${N} questions, one try each. Strict vowels apply. Pass mark: ${PASS} of ${N}.`));
  const status=h('div',{class:'card'}),host=h('div'),result=h('div',{class:'card',style:'display:none'});s.append(status,host,result);
  const drawStatus=()=>{status.innerHTML=rec.best==null?(AR?'<b>لَمْ تَأْخُذِ الِاخْتِبارَ بَعْدُ.</b>':'<b>Not taken yet.</b>'):(AR?`<b>أَعْلَى دَرَجَةٍ:</b> <span class="score">${rec.best}/${N}</span> ${rec.best>=PASS?'· <b style="color:var(--ok)">ناجِحٌ</b>':''} · الْمُحاوَلاتُ: ${rec.tries}`:`<b>Best score:</b> <span class="score">${rec.best}/${N}</span> ${rec.best>=PASS?'· <b style="color:var(--ok)">passed</b>':'· not passed yet'} · attempts: ${rec.tries}`)};drawStatus();
  function start(){host.innerHTML='';result.style.display='none';const ver=rec.tries%2===0?'A':'B';const prev=settings.strict;settings.strict=true;let answered=0,right=0;const missed=[];
    T.items.forEach((it,i)=>{const box=h('div');host.append(box);Question({single:true,label:AR?`${i+1} · الدَّرْسُ ${it.l} · ${ver==='A'?'أ':'ب'}`:`Q${i+1} · Lesson ${it.l} · version ${ver}`,first:it[ver],onDone:ok=>{answered++;if(ok)right++;else missed.push(it.l);if(answered===N)finish()}},box)});
    function finish(){settings.strict=prev;rec.tries++;rec.best=Math.max(rec.best||0,right);store.set(key,rec);drawStatus();const pass=right>=PASS;const ls=[...new Set(missed)].sort((a,b)=>a-b);
      const link=n=>`<a href="${T.href?T.href(n):'l'+n+'.html'}">${AR?'الدَّرْسُ ':'Lesson '}${n}</a>`;
      result.style.display='block';result.innerHTML=`<div class="score">${right}/${N} · ${pass?(AR?'ناجِحٌ':'Pass'):(AR?'لَيْسَ بَعْدُ':'Not yet')}</div>`+(pass?`<p>${AR?'الْوَحْدَةُ مُتْقَنَةٌ.':'This unit is secure.'}</p>`:`<p>${AR?`تَحْتاجُ إِلَى ${PASS}. راجِعِ الدُّرُوسَ، ثُمَّ أَعِدِ الِاخْتِبارَ.`:`You need ${PASS}. Revise, then take the test again.`}</p>`)+(ls.length?`<p>${AR?'الْأَخْطاءُ مِنْ: ':'Questions missed came from: '}${ls.map(link).join('، ')}.</p>`:'');
      const again=h('button',{class:'btn3'},AR?'أَعِدِ الِاخْتِبارَ':'Take the test again');again.onclick=start;result.append(again);if(pass)markDone('test');window.scrollTo({top:result.offsetTop-120})}}
  const go=h('button',{class:'btn2'},rec.tries?(AR?'أَعِدِ الِاخْتِبارَ':'Retake the test'):(AR?'اِبْدَأْ':'Start the test'));go.onclick=()=>{go.remove();start()};status.after(go);s.append(navLinks())}
function buildExit(){const s=panel('exit',tx('Exit Ticket'));
  s.append(h('h2',{},tx('Exit ticket')),h('p',{class:'lead'},tx('One question per objective, one try each. If you miss one, a second version appears. Rate your confidence for each question.')));
  const host=h('div');const sum=h('div',{class:'card',style:'display:none'});s.append(host,sum);
  const res=store.get(LESSON+':exit',{});
  C.los.forEach((lo,i)=>{const c=h('div',{class:'card'},h('span',{class:'pill'},tx('L.O.')+(i+1)));host.append(c);
    const conf=h('div',{class:'conf'},h('span',{class:'muted',style:'font-size:.85rem;align-self:center'},tx('Confidence:')),...[1,2,3].map(v=>{const b=h('button',{},String(v));b.onclick=()=>{conf.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));res['c'+i]=v;store.set(LESSON+':exit',res);summary()};return b}));
    const qa=h('div');c.append(qa,conf);
    Question({single:true,first:lo.exitA,onDone:ok=>{res['a'+i]=ok;store.set(LESSON+':exit',res);if(!ok){const qb=h('div');c.insertBefore(qb,conf);Question({single:true,first:lo.exitB,onDone:ok2=>{res['b'+i]=ok2;store.set(LESSON+':exit',res);summary()}},qb)}summary()}},qa)});
  function summary(){const parts=[];C.los.forEach((lo,i)=>{if(res['a'+i]===undefined)return;parts.push(`<b>${tx('L.O.')}${i+1}</b>: ${res['a'+i]?tx('secure'):res['b'+i]?tx('secure on second try'):res['b'+i]===false?tx('not yet secure, repeat this objective'):tx('try the second question')}${res['c'+i]?tx(' · confidence ')+res['c'+i]+'/3':''}`)});
    if(parts.length){sum.style.display='block';sum.innerHTML=parts.join('<br>')}if(C.los.every((_,i)=>res['a'+i]!==undefined))markDone('exit')}
  s.append(navLinks());
}
function navLinks(){const n=h('div',{class:'navnext'});
  n.append(C.prev?h('a',{href:C.prev.href},'← '+C.prev.title):h('span'));
  n.append(C.next?h('a',{href:C.next.href},C.next.title+' →'):h('a',{href:C.home||'../index.html'},tx('Course home')));return n}
JW.navLinks=()=>navLinks();

/* ---------- review: one deck across every lesson opened in this browser ---------- */
let CARDS=[],srs,queue=[],cur=null,revealed=false,scope='all';
const DAY=864e5,NEW_PER_DAY=20;
function cardsFor(sc){const decks=sc==='lesson'?[C.deck]:store.keys('deck:').sort().map(k=>store.get(k,[]));const seen=new Set(),out=[];
  decks.forEach(dk=>dk.forEach(d=>{if(seen.has(d.id))return;seen.add(d.id);out.push({id:d.id+':r',dir:'r',d},{id:d.id+':p',dir:'p',d})}));return out}
function buildQueue(){CARDS=cardsFor(scope);srs=store.get('srs',{});const now=Date.now();const today=new Date().toDateString();const nd=store.get('newday',{d:today,n:0});if(nd.d!==today){nd.d=today;nd.n=0;store.set('newday',nd)}
  const due=CARDS.filter(c=>srs[c.id]&&srs[c.id].due<=now).sort((a,b)=>srs[a.id].due-srs[b.id].due);
  const fresh=CARDS.filter(c=>!srs[c.id]).slice(0,Math.max(0,NEW_PER_DAY-nd.n));queue=[...due,...fresh.filter(c=>c.dir==='r'),...fresh.filter(c=>c.dir!=='r')]}  // new words: meaning first, then production, so the same word does not come twice in a row
function grade(g){const s=srs[cur.id]||{iv:0,ease:2.5,reps:0,isNew:true};const now=Date.now();
  if(s.isNew){const nd=store.get('newday',{d:new Date().toDateString(),n:0});nd.n++;store.set('newday',nd)}
  if(g===0){s.iv=0;s.ease=Math.max(1.3,s.ease-.2);s.due=now+60e3;queue.push(cur)}
  else if(g===1){s.iv=Math.max(1,s.iv*1.2);s.ease=Math.max(1.3,s.ease-.15);s.due=now+s.iv*DAY}
  else if(g===2){s.iv=s.iv<1?1:s.iv<3?3:s.iv*s.ease;s.due=now+s.iv*DAY}
  else{s.iv=s.iv<1?4:s.iv*s.ease*1.3;s.ease+=.15;s.due=now+s.iv*DAY}
  s.reps++;s.isNew=false;srs[cur.id]=s;store.set('srs',srs);nextCard()}
let practice=false;
function nextCard(){if(practice){cur=CARDS.length?CARDS[Math.floor(Math.random()*CARDS.length)]:null}else cur=queue.shift()||null;revealed=false;drawCard();drawStats()}
function drawStats(){const now=Date.now();const due=CARDS.filter(c=>srs[c.id]&&srs[c.id].due<=now).length;const mature=CARDS.filter(c=>srs[c.id]&&srs[c.id].iv>=21).length;const seen=CARDS.filter(c=>srs[c.id]).length;
  $('#srsStats').innerHTML=(practice?`<div class="stat"><b>${tx('Free practice')}</b></div>`:'')+(C.lang==='ar'?`<div class="stat">لِلْمُراجَعَةِ الْآنَ: <b>${queue.length+(cur&&!practice?1:0)}</b></div><div class="stat">بَدَأْتَ: <b>${seen}</b> / ${CARDS.length}</div><div class="stat">ناضِجَةٌ: <b>${mature}</b></div><div class="stat">مُسْتَحَقَّةٌ: <b>${due}</b></div>`:`<div class="stat"><b>${queue.length+(cur&&!practice?1:0)}</b> to review now</div><div class="stat"><b>${seen}</b> of ${CARDS.length} cards started</div><div class="stat"><b>${mature}</b> mature (21+ days)</div><div class="stat"><b>${due}</b> due</div>`)}
const reveal=()=>{if(cur&&!revealed){revealed=true;drawCard()}};
// the whole card is the reveal button; after revealing, one tap on Got it / Again moves on. Keys: Space or Enter reveal, then 1 Again · 2 Hard · 3 or Space Got it · 4 Easy
function drawCard(){const box=$('#srsBox');box.innerHTML='';box.onclick=null;box.classList.toggle('tap',!!cur&&!revealed);
  if(!cur){box.append(h('div',{html:C.lang==='ar'?'<b>انْتَهَيْتَ الْآنَ.</b><div class="muted">عُدْ غَدًا.</div>':'<b>All done for now.</b><div class="muted">Come back tomorrow; cards return when they are due.</div>'}));
    if(CARDS.length){const b=h('button',{class:'btn2',style:'margin-top:10px'},tx('Keep practising (random words, not scheduled)'));b.onclick=e=>{e.stopPropagation();practice=true;nextCard()};box.append(b)}return}
  const r=cur.dir==='r'||practice;
  box.append(h('div',{class:'muted',style:'font-size:.85rem'},r?tx('What does this mean?'):tx('Say or write it in Arabic, then reveal')));
  box.append(h('div',{html:r?ar(cur.d.front,'xl'):'<div style="font-size:1.6rem;font-weight:600">'+cur.d.back+'</div>'}));
  if(!revealed){box.append(h('div',{class:'muted hint'},tx('Tap the card (or press Space) to see the answer')));box.onclick=reveal;return}
  box.append(h('div',{class:'ans',html:r?'<div style="font-size:1.3rem;font-weight:600">'+cur.d.back+'</div>':ar(cur.d.front,'xl')}),h('div',{class:'muted ar sm',style:'direction:ltr'},cur.d.extra||''));
  if(practice){const nb=h('button',{class:'btn2 big'},tx('Next word')+' →');nb.onclick=e=>{e.stopPropagation();nextCard()};const st=h('button',{class:'btn3'},tx('Back to scheduled review'));st.onclick=e=>{e.stopPropagation();practice=false;renderSrs()};box.append(h('div',{class:'gr'},nb,st));return}
  const main=h('div',{class:'gr main'}),sub=h('div',{class:'gr sub'});
  [[`✗ ${tx('Again')}`,0,'btn3 big'],[`✓ ${tx('Got it')}`,2,'btn2 big']].forEach(([l,g,c])=>main.append(h('button',{class:c,onclick:e=>{e.stopPropagation();grade(g)}},l)));
  [[tx('Hard'),1],[tx('Too easy'),3]].forEach(([l,g])=>sub.append(h('button',{class:'btn3 small',onclick:e=>{e.stopPropagation();grade(g)}},l)));box.append(main,sub,h('div',{class:'muted hint'},tx('Keys: 1 again · 2 hard · 3 or Space got it · 4 too easy')))}
document.addEventListener('keydown',e=>{const box=$('#srsBox');if(!box||!box.offsetParent||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||!cur)return;
  if(!revealed&&(e.key===' '||e.key==='Enter')){e.preventDefault();reveal();return}
  if(revealed){if(practice){if(e.key===' '||e.key==='Enter'){e.preventDefault();nextCard()}return}
    const m={'1':0,'2':1,'3':2,'4':3,' ':2,'Enter':2};if(e.key in m){e.preventDefault();grade(m[e.key])}}});
function renderSrs(){practice=false;buildQueue();nextCard()}
function download(name,text,type){const a=h('a',{href:URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'})),download:name});document.body.append(a);a.click();a.remove()}
function buildReview(){const s=panel('review',tx('Review'));
  const sc=h('div',{class:'row',style:'margin-bottom:8px'},h('b',{},tx('Deck:')));
  const bA=h('button',{class:'btn2'},tx('All lessons opened so far')),bL=h('button',{class:'btn3'},tx('This lesson only'));
  bA.onclick=()=>{scope='all';bA.className='btn2';bL.className='btn3';renderSrs()};bL.onclick=()=>{scope='lesson';bL.className='btn2';bA.className='btn3';renderSrs()};sc.append(bA,bL);
  s.append(h('h2',{},tx('Review')),h('p',{class:'lead'},tx('Your spaced-review deck, your error log, and the Anki export. Everything is saved in this browser. The deck holds the words from every lesson you have opened.')),sc,
    h('div',{class:'stats',id:'srsStats'}),h('div',{class:'srs',id:'srsBox'}),
    h('div',{class:'row',style:'margin-top:12px'},h('button',{class:'btn3',id:'ankiBtn'},tx('Download this lesson for Anki (.txt)')),h('span',{class:'muted',style:'font-size:.85rem'},'In Anki: File → Import, choose this file.')),
    h('h3',{},tx('Error log')),h('p',{class:'muted',style:'margin-top:-6px'},tx('Every wrong answer is logged with its type. A type that keeps coming up gets a targeted drill.')),
    h('div',{id:'errSummary'}),h('div',{style:'overflow-x:auto'},h('table',{class:'log',id:'errTable'})),
    h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn3',id:'errCsv'},tx('Download error log (.csv)')),h('button',{class:'btn3',id:'errClear'},tx('Clear error log'))));
  $('#ankiBtn').onclick=()=>{const lines=['#separator:tab','#html:true','#tags column:3'];
    C.deck.forEach(d=>lines.push(`<span style="font-size:2em">${d.front}</span>\t${d.back}<br><small>${d.extra||''}</small>\tJW_Arabic ${LESSON}`));
    download(`JW-Arabic-${LESSON}-anki.txt`,lines.join('\n'),'text/plain')};
  $('#errCsv').onclick=()=>{const log=store.get('errlog',[]);const esc=s=>'"'+String(s??'').replace(/"/g,'""')+'"';download('JW-Arabic-error-log.csv','﻿'+['date,lesson,question,given,expected,type',...log.map(e=>[e.d,e.l,e.q,e.g,e.e,CATS[e.c]||e.c].map(esc).join(','))].join('\n'),'text/csv')};
  let armed=false;$('#errClear').onclick=e=>{if(!armed){armed=true;e.target.textContent=tx('Press again to clear');setTimeout(()=>{armed=false;e.target.textContent=tx('Clear error log')},3000);return}store.set('errlog',[]);armed=false;e.target.textContent=tx('Clear error log');renderErr()};
}
function renderErr(){const log=store.get('errlog',[]);const t=$('#errTable');if(!t)return;t.innerHTML='';
  const counts={};log.forEach(e=>counts[e.c]=(counts[e.c]||0)+1);
  $('#errSummary').innerHTML=log.length?Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<span class="stat" style="display:inline-block;margin:0 6px 6px 0"><b>${n}</b> ${CATS[c]||c}${n>=3?' · <span style="color:var(--bad)">'+tx('drill due')+'</span>':''}</span>`).join(''):'<p class="muted">'+tx('No errors logged yet.')+'</p>';
  if(!log.length)return;t.append(h('tr',{},h('th',{},tx('When')),h('th',{},tx('Lesson')),h('th',{},tx('Question')),h('th',{},tx('You wrote')),h('th',{},tx('Answer')),h('th',{},tx('Type'))));
  log.slice().reverse().slice(0,50).forEach(e=>t.append(h('tr',{},h('td',{},e.d),h('td',{},e.l||''),h('td',{},e.q.slice(0,90)),h('td',{class:'ar sm'},e.g||'—'),h('td',{class:'ar sm'},e.e||'—'),h('td',{},CATS[e.c]||e.c))))}

/* ---------- on-screen Arabic keyboard ---------- */
function makeKB(){const kb=$('#kb');let target=null;
  const rows=[['ض','ص','ث','ق','ف','غ','ع','ه','خ','ح','ج','د'],['ش','س','ي','ب','ل','ا','ت','ن','م','ك','ط'],['ئ','ء','ؤ','ر','لا','ى','ة','و','ز','ظ','ذ'],['أ','إ','آ','ٰ','،','؟']];
  const dia=[['َ','فَتْحَة'],['ِ','كَسْرَة'],['ُ','ضَمَّة'],['ْ','سُكُون'],['ّ','شَدَّة'],['ً','تَنْوِينُ الْفَتْحِ'],['ٍ','تَنْوِينُ الْكَسْرِ'],['ٌ','تَنْوِينُ الضَّمِّ']];
  function key(label,val,cls){const b=h('button',{class:cls||'',type:'button'},label);b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=()=>ins(val);return b}
  function ins(v){if(!target||target.disabled)return;const s=target.selectionStart??target.value.length,e=target.selectionEnd??s;
    if(v==='BS'){if(s===e&&s>0){target.value=target.value.slice(0,s-1)+target.value.slice(e);target.setSelectionRange(s-1,s-1)}else{target.value=target.value.slice(0,s)+target.value.slice(e);target.setSelectionRange(s,s)}}
    else{target.value=target.value.slice(0,s)+v+target.value.slice(e);target.setSelectionRange(s+v.length,s+v.length)}target.focus()}
  rows.forEach(r=>{const d=h('div',{class:'r'});r.forEach(k=>d.append(key(k==='ٰ'?'◌ٰ':k,k,k==='ٰ'?'dia':'')));kb.append(d)});
  const dr=h('div',{class:'r'});dia.forEach(([c,n])=>{const b=key('◌'+c,c);b.classList.add('dia');b.title=n;dr.append(b)});kb.append(dr);
  const last=h('div',{class:'r'});last.append(key(tx('space'),' ','wide'),key('⌫','BS','wide'));kb.append(last);
  kb.append(h('button',{class:'hide',onmousedown:e=>e.preventDefault(),onclick:()=>kb.classList.remove('on')},tx('Hide keyboard')));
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
  let armed=false;$('#resetBtn').onclick=e=>{if(!armed){armed=true;e.target.textContent=tx('Press again to reset');setTimeout(()=>{armed=false;e.target.textContent=tx("Reset this lesson's progress")},3000);return}
    ['done','prac','exit','test'].forEach(k=>store.set(LESSON+':'+k,k==='done'?[]:{}));location.reload()};
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.remove('on'));
  document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('on')}));
}

/* ---------- build ---------- */
JW.build=function(config){
  C=config;LESSON=C.id;if(C.unit>=7&&C.unit<=15)JW.BI=true;if(JW.BI){C.lang=JW.MODE==='en'?'en':'ar';if(JW.MODE==='en'&&C.titleEn)C.title=C.titleEn}Object.assign(CATS,C.cats||{});
  C.deck=[...(C.deck||[]),...wordCards()];store.set('deck:'+LESSON,C.deck);
  skeleton();if(C.lang==='ar')document.body.classList.add('armed');KB=makeKB();tabsEl=$('#tabs');panels=null;
  doneTabs=new Set(store.get(LESSON+':done',[]));
  buildDoNow();buildObjectives();
  if(C.keywords)buildKeywords();
  if(C.wordlist&&C.wordlist.length)buildWords();
  if(C.explore)buildExplore();
  const mkCustom=cp=>{const s=panel(cp.id,cp.tab,cp.lo);cp.init(s,()=>markDone(cp.id));if(cp.onShow)s._onShow=cp.onShow};
  (C.custom||[]).filter(cp=>cp.pre).forEach(mkCustom);
  (C.los||[]).forEach((lo,i)=>{if(!lo.noPanel)buildLO(lo,i)});
  (C.custom||[]).filter(cp=>!cp.pre).forEach(mkCustom);
  if(C.practice)buildPractice();
  if(C.writing)buildWriting();
  if(C.test)buildTest();
  if(C.los&&C.los.length&&!C.noExit)buildExit();
  buildReview();renderErr();
  panels=[...document.querySelectorAll('section.panel')];tabsEl=$('#tabs');
  wireSettings();
  const start=(location.hash||'#donow').slice(1);show(panels.some(p=>p.id===start)?start:'donow');startEn();
};
})();
