/* JW Arabic · weak, doubled, hamzated and quadriliteral verbs (Unit 9) · © J. Wilkinson 2026 · All rights reserved
   Loads after verbs.js. Every class below is built from the rules taught in Unit 9, and every form it produces is checked
   against the CAMeL Tools MSA analyser before publishing (scratchpad check: weak_out.json → vweak.py).
   Persons and person prefixes come from verbs.js (VB.PERS, VB.PRE, VB.PAST_END, VB.PRES_END). */
(function(){
'use strict';
const VB=window.VB,WK={};
const N=s=>s.normalize('NFC').replace(/نْن/g,'نّ').normalize('NFC').replace(/َ(?=ا)/g,'').replace(/أَ?ا/g,'آ');   // no fatha written before ا (قالَ); أ + ا → آ (قَرَآ)
// slots: how a person's ending behaves in the present
const SLOT={ana:'sg',nahnu:'sg',anta:'sg',huwa:'sg',hiya:'sg',anti:'anti',antuma:'du',humam:'du',humaf:'du',antum:'pl',hum:'pl',antunna:'fpl',hunna:'fpl'};
const THIRD=['huwa','hiya','humam','humaf','hum'];            // past: endings that start with a vowel
const END3={huwa:'َ',hiya:'َتْ',humam:'ا',humaf:'َتا',hum:'ُوا'};
const PE=VB.PAST_END,PRE=k=>VB.PRE[k][0];
const IND={sg:'ُ',anti:'ِينَ',du:'انِ',pl:'ُونَ',fpl:'ْنَ'},SUB={sg:'َ',anti:'ِي',du:'ا',pl:'ُوا',fpl:'ْنَ'},JUS={sg:'ْ',anti:'ِي',du:'ا',pl:'ُوا',fpl:'ْنَ'};
const MOOD={i:IND,s:SUB,j:JUS};
WK.IMPK=['anta','anti','antuma','antum','antunna'];

/* ---------- hamza seats (الْإِمْلاءُ، الدَّرْسُ ٧٦) ----------
   Write the hamza as ء and call seat(): initial → أ / إ; middle → the stronger of its own vowel and the vowel before it
   (kasra ئ > damma ؤ > fatha أ > sukun); final → the vowel before it (after sukun or a long vowel: ء on the line).
   After long ā: hamza with fatha sits on the line (تَساءَلَ، جاءَتْ). After long ī or sakin ي: ئ. */
const DI=/[ً-ْ]/;
WK.seat=word=>{const t=[...word.normalize('NFC').matchAll(/([ء-ي])([ً-ْ]*)/g)].map(m=>({c:m[1],v:m[2]}));
  const vow=v=>v.includes('ِ')?'i':v.includes('ُ')?'u':v.includes('َ')?'a':v.includes('ْ')?'0':'';
  for(let i=0;i<t.length;i++){if(t[i].c!=='ء')continue;
    let own=vow(t[i].v.replace('ّ',''));if(!own&&t[i+1]&&t[i+1].c==='ا')own='a';
    const last=i===t.length-1||(i===t.length-2&&t[i+1].c==='ا'&&/ً/.test(t[i].v));
    if(i===0){t[i].c=own==='i'?'إ':'أ';continue}
    const p=t[i-1];let pv=vow(p.v);
    const longA=p.c==='ا'&&!pv,longI=(p.c==='ي'&&(!pv||pv==='0')),longU=p.c==='و'&&!pv;
    if(last&&(!own||own==='0'||/[ًٌٍ]/.test(t[i].v)||own)){ // final: decided by what comes before
      if(i===t.length-1||last){t[i].c=longA||longI||longU||pv==='0'?'ء':pv==='i'?'ئ':pv==='u'?'ؤ':'أ';continue}}
    if(longI){t[i].c='ئ';continue}
    if(longA||longU){t[i].c=own==='u'?'ؤ':own==='i'?'ئ':'ء';continue}
    const R={i:3,u:2,a:1,'0':0,'':0},m=Math.max(R[own],R[pv]);t[i].c=m===3?'ئ':m===2?'ؤ':'أ'}
  return N(t.map(x=>x.c+x.v).join(''))};
const H=s=>s.includes('ء')?s.split(' ').map(WK.seat).join(' '):s;
const madda=s=>N(s).replace(/^أَأْ/,'آ');                   // أَ + ءْ → آ (آخُذُ، آكُلُ)

/* ---------- builders ----------
   Every verb object gets past(k), pres(k,mood) with mood i/s/j, imp(k). */
function sound(v){ // Form I sound and hamzated (with seat())
  const [a,b,c]=v.r;
  v.past=k=>H(N(a+'َ'+b+v.pv+c+PE[k]));
  v.stem=k=>a+'ْ'+b+v.iv+c;
  v.pres=(k,m='i')=>madda(H(N(PRE(k)+'َ'+v.stem(k)+MOOD[m][SLOT[k]])));
  v.imp=k=>{if(v.impS)return N(v.impS+JUS[SLOT[k]]);return H(N((v.iv==='ُ'?'اُ':'اِ')+v.stem(k)+JUS[SLOT[k]]))};
}
function mithal(v){ // وَصَلَ يَصِلُ: the و drops in the present and the imperative
  const [a,b,c]=v.r;
  v.past=k=>N(a+'َ'+b+v.pv+c+PE[k]);
  v.pres=(k,m='i')=>N(PRE(k)+'َ'+b+v.iv+c+MOOD[m][SLOT[k]]);
  v.imp=k=>N(b+v.iv+c+JUS[SLOT[k]]);
}
// hollow: P3 (past, 3rd persons, with ا), PC (past, other persons), IL / IS (present stem, long / short), pre (prefix vowel), ip (imperative prefix)
const HOL={
  1:(a,c,t)=>({P3:a+'ا'+c,PC:a+(t==='u'?'ُ':'ِ')+c,IL:a+(t==='u'?'ُو':t==='i'?'ِي':'َا')+c,IS:a+(t==='u'?'ُ':t==='i'?'ِ':'َ')+c,pre:'َ',ip:''}),
  4:(a,c)=>({P3:'أَ'+a+'ا'+c,PC:'أَ'+a+'َ'+c,IL:a+'ِي'+c,IS:a+'ِ'+c,pre:'ُ',ip:'أَ'}),
  8:(a,c,t,T)=>({P3:'اِ'+a+'ْ'+T+'ا'+c,PC:'اِ'+a+'ْ'+T+'َ'+c,IL:a+'ْ'+T+'ا'+c,IS:a+'ْ'+T+'َ'+c,pre:'َ',ip:'اِ'}),
  10:(a,c)=>({P3:'اِسْتَ'+a+'ا'+c,PC:'اِسْتَ'+a+'َ'+c,IL:'سْتَ'+a+'ِي'+c,IS:'سْتَ'+a+'ِ'+c,pre:'َ',ip:'اِ'})};
function ajwaf(v){
  const [a,,c]=v.r,S=HOL[v.f||1](a,c,v.t,v.T||'ت');v.S=S;
  v.past=k=>H(N((THIRD.includes(k)?S.P3+END3[k]:S.PC+PE[k])));
  const st=(k,m)=>{const sl=SLOT[k];if(sl==='fpl')return S.IS+'ْنَ';if(m==='j'&&sl==='sg')return S.IS+'ْ';return S.IL+MOOD[m][sl]};
  v.pres=(k,m='i')=>madda(H(N(PRE(k)+S.pre+st(k,m))));
  v.imp=k=>H(N(S.ip+st(k,'j')));
}
// defective: past endings after the 2nd root letter (aw / ay / iy) and present endings (U يَدْعُو / I يَمْشِي / A يَنْسَى)
const DP={aw:{ana:'َوْتُ',nahnu:'َوْنا',anta:'َوْتَ',anti:'َوْتِ',antuma:'َوْتُما',antum:'َوْتُمْ',antunna:'َوْتُنَّ',huwa:'َا',hiya:'َتْ',humam:'َوا',humaf:'َتا',hum:'َوْا',hunna:'َوْنَ'},
  ay:{ana:'َيْتُ',nahnu:'َيْنا',anta:'َيْتَ',anti:'َيْتِ',antuma:'َيْتُما',antum:'َيْتُمْ',antunna:'َيْتُنَّ',huwa:'َى',hiya:'َتْ',humam:'َيا',humaf:'َتا',hum:'َوْا',hunna:'َيْنَ'},
  iy:{ana:'ِيتُ',nahnu:'ِينا',anta:'ِيتَ',anti:'ِيتِ',antuma:'ِيتُما',antum:'ِيتُمْ',antunna:'ِيتُنَّ',huwa:'ِيَ',hiya:'ِيَتْ',humam:'ِيا',humaf:'ِيَتا',hum:'ُوا',hunna:'ِينَ'}};
const DR={U:{i:{sg:'ُو',anti:'ِينَ',du:'ُوانِ',pl:'ُونَ',fpl:'ُونَ'},s:{sg:'ُوَ',anti:'ِي',du:'ُوا',pl:'ُوا',fpl:'ُونَ'},j:{sg:'ُ',anti:'ِي',du:'ُوا',pl:'ُوا',fpl:'ُونَ'}},
  I:{i:{sg:'ِي',anti:'ِينَ',du:'ِيانِ',pl:'ُونَ',fpl:'ِينَ'},s:{sg:'ِيَ',anti:'ِي',du:'ِيا',pl:'ُوا',fpl:'ِينَ'},j:{sg:'ِ',anti:'ِي',du:'ِيا',pl:'ُوا',fpl:'ِينَ'}},
  A:{i:{sg:'َى',anti:'َيْنَ',du:'َيانِ',pl:'َوْنَ',fpl:'َيْنَ'},s:{sg:'َى',anti:'َيْ',du:'َيا',pl:'َوْا',fpl:'َيْنَ'},j:{sg:'َ',anti:'َيْ',du:'َيا',pl:'َوْا',fpl:'َيْنَ'}}};
// stems: past stem (ends on the bare 2nd root letter), present stem, prefix vowel, imperative prefix, past type, present type
const DEF={
  1:(a,b,t)=>({PS:a+'َ'+b,IS:a+'ْ'+b,pre:'َ',ip:t==='aw'?'اُ':'اِ',pt:t,it:t==='aw'?'U':t==='ay'?'I':'A'}),
  2:(a,b)=>({PS:a+'َ'+b+'ّ',IS:a+'َ'+b+'ّ',pre:'ُ',ip:'',pt:'ay',it:'I'}),
  3:(a,b)=>({PS:a+'ا'+b,IS:a+'ا'+b,pre:'ُ',ip:'',pt:'ay',it:'I'}),
  4:(a,b)=>({PS:'أَ'+a+'ْ'+b,IS:a+'ْ'+b,pre:'ُ',ip:'أَ',pt:'ay',it:'I'}),
  5:(a,b)=>({PS:'تَ'+a+'َ'+b+'ّ',IS:'تَ'+a+'َ'+b+'ّ',pre:'َ',ip:'',pt:'ay',it:'A'}),
  8:(a,b,t,T)=>({PS:'اِ'+a+'ْ'+T+'َ'+b,IS:a+'ْ'+T+'َ'+b,pre:'َ',ip:'اِ',pt:'ay',it:'I'}),
  10:(a,b)=>({PS:'اِسْتَ'+a+'ْ'+b,IS:'سْتَ'+a+'ْ'+b,pre:'َ',ip:'اِ',pt:'ay',it:'I'})};
function naqis(v){
  const [a,b]=v.r,S=DEF[v.f||1](a,b,v.t,v.T||'ت');v.S=S;
  v.past=k=>H(N(S.PS+DP[S.pt][k]));
  v.pres=(k,m='i')=>madda(H(N(PRE(k)+S.pre+(v.lafif?b:S.IS)+DR[S.it][m][SLOT[k]])));
  v.imp=k=>H(N((v.lafif?'':S.ip)+(v.lafif?b:S.IS)+DR[S.it].j[SLOT[k]]));
}
// doubled: P3 (past, 3rd persons), PC (past, other persons), IS (present, joined), IX (present, split: يَرْدُدْنَ), pre, ip
const DBL={
  1:(a,b,pv,iv)=>({P3:a+'َ'+b+'ّ',PC:a+'َ'+b+pv+b,IS:a+iv+b+'ّ',IX:a+'ْ'+b+iv+b,pre:'َ',ip:'',ipx:iv==='ُ'?'اُ':'اِ'}),
  4:(a,b)=>({P3:'أَ'+a+'َ'+b+'ّ',PC:'أَ'+a+'ْ'+b+'َ'+b,IS:a+'ِ'+b+'ّ',IX:a+'ْ'+b+'ِ'+b,pre:'ُ',ip:'أَ',ipx:'أَ'}),
  8:(a,b,pv,iv,T)=>({P3:'اِ'+a+'ْ'+T+'َ'+b+'ّ',PC:'اِ'+a+'ْ'+T+'َ'+b+'َ'+b,IS:a+'ْ'+T+'َ'+b+'ّ',IX:a+'ْ'+T+'َ'+b+'ِ'+b,pre:'َ',ip:'اِ',ipx:'اِ'}),
  10:(a,b)=>({P3:'اِسْتَ'+a+'َ'+b+'ّ',PC:'اِسْتَ'+a+'ْ'+b+'َ'+b,IS:'سْتَ'+a+'ِ'+b+'ّ',IX:'سْتَ'+a+'ْ'+b+'ِ'+b,pre:'َ',ip:'اِ',ipx:'اِ'})};
function mudaaf(v){
  const [a,b]=v.r,S=DBL[v.f||1](a,b,v.pv||'َ',v.iv||'ُ',v.T||'ت');v.S=S;
  v.past=k=>N(THIRD.includes(k)?S.P3+END3[k]:S.PC+PE[k]);
  // jussive and imperative: MSA uses the joined form with fatha (لَمْ يَرُدَّ، رُدَّ); the split form (لَمْ يَرْدُدْ، اُرْدُدْ) is also correct
  const st=(k,m)=>{const sl=SLOT[k];if(sl==='fpl')return S.IX+'ْنَ';return S.IS+(m==='j'?SUB:MOOD[m])[sl]};
  v.pres=(k,m='i')=>N(PRE(k)+S.pre+st(k,m));
  v.imp=k=>N((SLOT[k]==='fpl'?S.ipx:S.ip)+st(k,'j'));
  v.jussAlt=k=>SLOT[k]==='sg'?N(PRE(k)+S.pre+S.IX+'ْ'):null;
}
// quadriliteral: Q1 فَعْلَلَ (تَرْجَمَ), Q2 تَفَعْلَلَ (تَدَحْرَجَ)
function quad(v){
  const [a,b,c,d]=v.r,q2=v.q===2,P=(q2?'تَ':'')+a+'َ'+b+'ْ'+c+'َ'+d,I=(q2?'تَ':'')+a+'َ'+b+'ْ'+c+(q2?'َ':'ِ')+d;
  v.past=k=>N(P+PE[k]);
  v.pres=(k,m='i')=>N(PRE(k)+(q2?'َ':'ُ')+I+MOOD[m][SLOT[k]]);
  v.imp=k=>N(I+JUS[SLOT[k]]);
  v.m=v.m||N(q2?'تَ'+a+'َ'+b+'ْ'+c+'ُ'+d+'ٌ':a+'َ'+b+'ْ'+c+'َ'+d+'َةٌ');
  v.a=v.a||N('مُ'+(q2?'تَ':'')+a+'َ'+b+'ْ'+c+'ِ'+d+'ٌ');
  if(!q2)v.pp=v.pp||N('مُ'+a+'َ'+b+'ْ'+c+'َ'+d+'ٌ');
}
const BUILD={sound,hamz:sound,mithal,ajwaf,naqis,mudaaf,quad};

/* ---------- the verbs ----------
   c: class · r: root · f: form (default I) · t: type (hollow u/i/a; defective aw/ay/iy) · pv / iv: vowels · en: [base, past]
   obj / prep: what follows · m: verbal noun · a: active participle · noImp: no useful imperative */
WK.VERBS=[
 // assimilated (الْمِثالُ)
 {c:'mithal',r:'وصل',pv:'َ',iv:'ِ',en:['arrive','arrived'],prep:'إِلَى',m:'وُصُولٌ',a:'واصِلٌ'},
 {c:'mithal',r:'وجد',pv:'َ',iv:'ِ',en:['find','found'],obj:true},
 {c:'mithal',r:'وقف',pv:'َ',iv:'ِ',en:['stand; stop','stood; stopped'],m:'وُقُوفٌ',a:'واقِفٌ'},
 {c:'mithal',r:'وعد',pv:'َ',iv:'ِ',en:['promise','promised'],obj:true,m:'وَعْدٌ'},
 {c:'mithal',r:'وضع',pv:'َ',iv:'َ',en:['put','put'],obj:true,m:'وَضْعٌ'},
 {c:'mithal',r:'وقع',pv:'َ',iv:'َ',en:['fall; happen','fell; happened'],m:'وُقُوعٌ',a:'واقِعٌ',noImp:true},
 {c:'mithal',r:'وزن',pv:'َ',iv:'ِ',en:['weigh','weighed'],obj:true,m:'وَزْنٌ'},
 {c:'mithal',r:'ورث',pv:'ِ',iv:'ِ',en:['inherit','inherited'],obj:true},
 // hollow (الْأَجْوَفُ)
 {c:'ajwaf',r:'قول',t:'u',en:['say','said'],m:'قَوْلٌ',a:'قائِلٌ'},
 {c:'ajwaf',r:'زور',t:'u',en:['visit','visited'],obj:true,m:'زِيارَةٌ',a:'زائِرٌ'},
 {c:'ajwaf',r:'كون',t:'u',en:['be','was'],m:'كَوْنٌ',noImp:true},
 {c:'ajwaf',r:'عود',t:'u',en:['return','returned'],prep:'إِلَى',m:'عَوْدَةٌ',a:'عائِدٌ'},
 {c:'ajwaf',r:'قوم',t:'u',en:['get up; carry out (بِـ)','got up; carried out'],m:'قِيامٌ',a:'قائِمٌ'},
 {c:'ajwaf',r:'صوم',t:'u',en:['fast','fasted'],m:'صَوْمٌ',a:'صائِمٌ'},
 {c:'ajwaf',r:'بيع',t:'i',en:['sell','sold'],obj:true,m:'بَيْعٌ',a:'بائِعٌ'},
 {c:'ajwaf',r:'طير',t:'i',en:['fly','flew'],m:'طَيَرانٌ',a:'طائِرٌ'},
 {c:'ajwaf',r:'عيش',t:'i',en:['live','lived'],prep:'فِي',m:'عَيْشٌ'},
 {c:'ajwaf',r:'سير',t:'i',en:['walk; travel','walked; travelled'],m:'سَيْرٌ'},
 {c:'ajwaf',r:'زيل',t:'a',en:['cease (ما زالَ: still)','ceased'],noImp:true},
 {c:'ajwaf',r:'صير',t:'i',en:['become','became'],noImp:true},
 {c:'ajwaf',r:'نوم',t:'a',en:['sleep','slept'],m:'نَوْمٌ',a:'نائِمٌ'},
 {c:'ajwaf',r:'خوف',t:'a',en:['be afraid','was afraid'],prep:'مِنْ',m:'خَوْفٌ',a:'خائِفٌ'},
 {c:'ajwaf',f:4,r:'رود',en:['want','wanted'],obj:true,m:'إِرادَةٌ',noImp:true},
 {c:'ajwaf',f:4,r:'قوم',en:['hold (an event); reside','held; resided'],m:'إِقامَةٌ',a:'مُقِيمٌ'},
 {c:'ajwaf',f:4,r:'جوب',en:['answer','answered'],prep:'عَنْ',m:'إِجابَةٌ',a:'مُجِيبٌ'},
 {c:'ajwaf',f:8,r:'حوج',en:['need','needed'],prep:'إِلَى',m:'اِحْتِياجٌ',a:'مُحْتاجٌ',noImp:true},
 {c:'ajwaf',f:8,r:'خير',en:['choose','chose'],obj:true,m:'اِخْتِيارٌ'},
 {c:'ajwaf',f:10,r:'طوع',en:['be able to','was able to'],m:'اِسْتِطاعَةٌ',noImp:true},
 {c:'ajwaf',f:10,r:'فيد',en:['benefit (مِنْ)','benefited'],m:'اِسْتِفادَةٌ',a:'مُسْتَفِيدٌ'},
 // defective (النّاقِصُ)
 {c:'naqis',r:'دعو',t:'aw',en:['invite; call','invited; called'],obj:true,m:'دَعْوَةٌ'},
 {c:'naqis',r:'شكو',t:'aw',en:['complain','complained'],prep:'مِنْ',m:'شَكْوَى'},
 {c:'naqis',r:'رجو',t:'aw',en:['hope; ask','hoped; asked'],obj:true,m:'رَجاءٌ'},
 {c:'naqis',r:'بدو',t:'aw',en:['seem','seemed'],noImp:true},
 {c:'naqis',r:'مشي',t:'ay',en:['walk','walked'],m:'مَشْيٌ'},
 {c:'naqis',r:'جري',t:'ay',en:['run','ran'],m:'جَرْيٌ'},
 {c:'naqis',r:'بكي',t:'ay',en:['cry','cried'],m:'بُكاءٌ'},
 {c:'naqis',r:'رمي',t:'ay',en:['throw','threw'],obj:true,m:'رَمْيٌ'},
 {c:'naqis',r:'بني',t:'ay',en:['build','built'],obj:true,m:'بِناءٌ'},
 {c:'naqis',r:'قضي',t:'ay',en:['spend (time)','spent'],obj:true,m:'قَضاءٌ'},
 {c:'naqis',r:'نسي',t:'iy',en:['forget','forgot'],obj:true,m:'نِسْيانٌ'},
 {c:'naqis',r:'بقي',t:'iy',en:['stay','stayed'],prep:'فِي',m:'بَقاءٌ'},
 {c:'naqis',r:'لقي',t:'iy',en:['meet; find','met; found'],obj:true,m:'لِقاءٌ'},
 {c:'naqis',r:'رضي',t:'iy',en:['be satisfied (عَنْ / بِـ)','was satisfied'],noImp:true},
 {c:'naqis',r:'خشي',t:'iy',en:['fear','feared'],obj:true,m:'خَشْيَةٌ'},
 {c:'naqis',f:2,r:'ربي',en:['bring up (a child)','brought up'],obj:true,m:'تَرْبِيَةٌ',a:'مُرَبٍّ'},
 {c:'naqis',f:3,r:'ندي',en:['call out to','called out to'],obj:true,m:'نِداءٌ'},
 {c:'naqis',f:4,r:'عطي',en:['give','gave'],obj:true,m:'إِعْطاءٌ'},
 {c:'naqis',f:4,r:'لقي',en:['give (a speech); throw','gave; threw'],obj:true,m:'إِلْقاءٌ'},
 {c:'naqis',f:5,r:'مني',en:['wish','wished'],obj:true,m:'تَمَنٍّ'},
 {c:'naqis',f:8,r:'شري',en:['buy','bought'],obj:true,m:'شِراءٌ'},
 {c:'naqis',f:8,r:'نهي',en:['finish (مِنْ); end','finished; ended'],m:'اِنْتِهاءٌ',noImp:true},
 {c:'naqis',f:8,r:'لقي',en:['meet (بِـ)','met'],m:'اِلْتِقاءٌ'},
 {c:'naqis',f:10,r:'دعي',en:['summon','summoned'],obj:true,m:'اِسْتِدْعاءٌ'},
 // doubled (الْمُضَعَّفُ)
 {c:'mudaaf',r:'ردد',pv:'َ',iv:'ُ',en:['reply','replied'],prep:'عَلَى',m:'رَدٌّ'},
 {c:'mudaaf',r:'ظنن',pv:'َ',iv:'ُ',en:['think','thought'],m:'ظَنٌّ',noImp:true},
 {c:'mudaaf',r:'مرر',pv:'َ',iv:'ُ',en:['pass (بِـ)','passed'],m:'مُرُورٌ'},
 {c:'mudaaf',r:'عدد',pv:'َ',iv:'ُ',en:['count','counted'],obj:true,m:'عَدٌّ'},
 {c:'mudaaf',r:'شكك',pv:'َ',iv:'ُ',en:['doubt (فِي)','doubted'],m:'شَكٌّ',noImp:true},
 {c:'mudaaf',r:'حلل',pv:'َ',iv:'ُ',en:['solve','solved'],obj:true,m:'حَلٌّ'},
 {c:'mudaaf',r:'فرر',pv:'َ',iv:'ِ',en:['flee','fled'],prep:'مِنْ',m:'فِرارٌ'},
 {c:'mudaaf',r:'ظلل',pv:'ِ',iv:'َ',en:['remain','remained'],noImp:true},
 {c:'mudaaf',f:4,r:'حبب',en:['love; like','loved; liked'],obj:true,m:'حُبٌّ',noImp:true},
 {c:'mudaaf',f:8,r:'همم',en:['be interested (بِـ)','was interested'],m:'اِهْتِمامٌ'},
 {c:'mudaaf',f:10,r:'مرر',en:['continue','continued'],m:'اِسْتِمْرارٌ'},
 // hamzated (الْمَهْمُوزُ)
 {c:'hamz',r:'ءخذ',pv:'َ',iv:'ُ',en:['take','took'],obj:true,m:'أَخْذٌ',impS:'خُذ'},
 {c:'hamz',r:'ءكل',pv:'َ',iv:'ُ',en:['eat','ate'],obj:true,m:'أَكْلٌ',impS:'كُل'},
 {c:'hamz',r:'ءمر',pv:'َ',iv:'ُ',en:['order','ordered'],obj:true,m:'أَمْرٌ',impS:'مُر'},
 {c:'hamz',r:'سءل',pv:'َ',iv:'َ',en:['ask','asked'],obj:true,m:'سُؤالٌ'},
 {c:'hamz',r:'قرء',pv:'َ',iv:'َ',en:['read','read'],obj:true,m:'قِراءَةٌ'},
 {c:'hamz',r:'بدء',pv:'َ',iv:'َ',en:['begin','began'],m:'بَدْءٌ'},
 {c:'hamz',r:'ملء',pv:'َ',iv:'َ',en:['fill','filled'],obj:true},
 // doubly weak (اللَّفِيفُ) and the two irregular verbs
 {c:'naqis',r:'رءي',t:'ay',en:['see','saw'],obj:true,m:'رُؤْيَةٌ',special:'raa',noImp:true},
 {c:'ajwaf',r:'جيء',t:'i',en:['come','came'],m:'مَجِيءٌ',noImp:true},
 {c:'naqis',r:'ءتي',t:'ay',en:['come','came'],noImp:true},
 {c:'naqis',r:'وفي',t:'ay',en:['fulfil (بِـ)','fulfilled'],lafif:true,m:'وَفاءٌ'},
 {c:'naqis',r:'وقي',t:'ay',en:['protect','protected'],obj:true,lafif:true,m:'وِقايَةٌ'},
 {c:'naqis',r:'روي',t:'ay',en:['narrate; water','narrated'],obj:true,m:'رِوايَةٌ'},
 {c:'naqis',r:'نوي',t:'ay',en:['intend','intended'],obj:true,m:'نِيَّةٌ'},
 // quadriliteral (الرُّباعِيُّ)
 {c:'quad',q:1,r:'ترجم',en:['translate','translated'],obj:true},
 {c:'quad',q:1,r:'سيطر',en:['control (عَلَى)','controlled'],m:'سَيْطَرَةٌ',a:'مُسَيْطِرٌ'},
 {c:'quad',q:1,r:'برمج',en:['programme','programmed'],obj:true},
 {c:'quad',q:1,r:'زلزل',en:['shake violently','shook'],obj:true,noImp:true},
 {c:'quad',q:2,r:'دحرج',en:['roll','rolled'],noImp:true},
 {c:'quad',q:2,r:'زلزل',en:['be shaken','was shaken'],noImp:true},
 {c:'quad',q:2,r:'فلسف',en:['philosophise','philosophised']}];
WK.VERBS.forEach(v=>{v.r=[...v.r];v.root=v.r.join(' ');BUILD[v.c](v);
  if(v.special==='raa'){ // رَأَى يَرَى: the hamza drops in the present (and so in the imperative)
    v.pres=(k,m='i')=>N(PRE(k)+'َ'+'ر'+DR.A[m][SLOT[k]]);v.imp=null}
  if(v.lafif){} // وَفَى يَفِي: drops و (like وَصَلَ) and ends like مَشَى
  v.p=v.past('huwa');v.i=v.pres('huwa');v.f=v.f||1});
WK.of=c=>WK.VERBS.filter(v=>v.c===c);
WK.find=(c,r,f=1)=>WK.VERBS.find(v=>v.c===c&&v.r.join('')===r&&v.f===f);
WK.juss=(v,k)=>v.pres(k,'j');WK.subj=(v,k)=>v.pres(k,'s');
WK.LABEL={mithal:'الْمِثالُ',ajwaf:'الْأَجْوَفُ',naqis:'النّاقِصُ',mudaaf:'الْمُضَعَّفُ',hamz:'الْمَهْمُوزُ',quad:'الرُّباعِيُّ'};
// answers: also accept the other accepted spellings (قَرَؤُوا / قَرَأُوا، جاؤُوا / جاءُوا، لَمْ يَرُدَّ / لَمْ يَرْدُدْ)
WK.alts=w=>{const s=new Set([w]);s.add(w.replace(/(?<!ا)ؤُوا/g,'أُوا'));s.add(w.replace(/اؤُوا/g,'اءُوا'));s.add(w.replace(/ؤُونَ/g,'ئُونَ'));return[...s]};

/* ---------- question generators for the Unit 9 lessons ----------
   WK.kit(verbs, {obj:{id:[Arabic, English]}, persons, impK}) → G. id = class:form:root, e.g. 'ajwaf:1:قول'. */
WK.id=v=>v.c+':'+v.f+':'+v.r.join('');
const en3=e=>{const w=e.split(/[ ;(]/)[0],rest=e.slice(w.length);const s=w==='be'?'is':w==='have'?'has':/(s|sh|ch|x|o)$/.test(w)?w+'es':/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':w+'s';return s+rest};
const enBe=(k,e)=>e.replace(/^be\b/,k==='ana'?'am':['huwa','hiya'].includes(k)?'is':'are');
WK.en3=en3;
WK.kit=function(list,o={}){
  const {ar,pick}=JW;const OBJ=o.obj||{},K=o.persons||['ana','nahnu','anta','anti','huwa','hiya','hum','hunna'];
  const W=s=>VB.wasl(N(s));const cap=VB.cap;const base=v=>v.en[0].split(';')[0].replace(/ \(.*\)$/,''),pst=v=>v.en[1].split(';')[0];
  const T=list.filter(v=>OBJ[WK.id(v)]),ob=v=>OBJ[WK.id(v)];
  const ans=(f,k)=>[...new Set([f,W(VB.P[k].ar+' '+f)].flatMap(WK.alts))];
  const sent=(v,f)=>W(f+(ob(v)?' '+ob(v)[0]:''));const tail=v=>ob(v)?' '+ob(v)[1]:'';
  const Y=JW.T;const lab=v=>`${WK.LABEL[v.c]}${v.f>1?Y(' (مَزِيدٌ)',' (derived form)'):''}`;
  const G={
    past(){const v=pick(list),k=pick([...K,'antum']);const f=v.past(k);return{type:'type',prompt:Y(`صَرِّفْ ${ar(v.p,'sm')} مَعَ ${ar(VB.P[k].ar,'sm')} فِي الْماضِي.`,`Conjugate ${ar(v.p,'sm')} for ${ar(VB.P[k].ar,'sm')} in the past.`),answers:ans(f,k),hint:lab(v),explain:`${ar(f,'sm')}.`+JW.irab(f,'madi',{k}),cat:v.c}},
    pres(){const v=pick(list),k=pick([...K,'antum','antuma']);const f=v.pres(k);return{type:'type',prompt:Y(`صَرِّفْ ${ar(v.p,'sm')} مَعَ ${ar(VB.P[k].ar,'sm')} فِي الْمُضارِعِ.`,`Conjugate ${ar(v.p,'sm')} for ${ar(VB.P[k].ar,'sm')} in the present.`),answers:ans(f,k),hint:`${ar(v.i,'sm')}`,explain:`${ar(f,'sm')}.`+JW.irab(f,'mudari',{k}),cat:v.c}},
    lam(){const v=pick(list),k=pick([...K,'antum']);const f=v.pres(k,'j'),alt=v.jussAlt&&v.jussAlt(k);const a=['لَمْ '+f,...(alt?['لَمْ '+alt]:[])].flatMap(WK.alts);
      return{type:'type',prompt:Y(`اُكْتُبْ مَعَ «لَمْ»: ${ar(v.pres(k),'sm')}`,`Rewrite with لَمْ: ${ar(v.pres(k),'sm')}`),answers:a,hint:Y('الْجَزْمُ: سُكُونٌ، أَوْ حَذْفُ النُّونِ، أَوْ حَذْفُ حَرْفِ الْعِلَّةِ.','الْجَزْمُ: a سُكُون, or drop the ن, or drop the weak letter.'),explain:`${ar('لَمْ '+f,'sm')}${alt?'، أَوْ '+ar('لَمْ '+alt,'sm'):''}.`+JW.irab(f,'majzum',{by:'لَمْ',k}),cat:v.c}},
    lan(){const v=pick(list),k=pick([...K,'antum']);const f=v.pres(k,'s');return{type:'type',prompt:Y(`اُكْتُبْ مَعَ «لَنْ»: ${ar(v.pres(k),'sm')}`,`Rewrite with لَنْ: ${ar(v.pres(k),'sm')}`),answers:['لَنْ '+f].flatMap(WK.alts),explain:`${ar('لَنْ '+f,'sm')}.`+JW.irab(f,'mansub',{by:'لَنْ',k}),cat:v.c}},
    trPast(){const v=pick(T.length?T:list),k=pick(K);const f=sent(v,v.past(k));return{type:'type',prompt:Y('تَرْجِمْ: ','Translate: ')+`<b>${cap(VB.P[k].en)} ${pst(v).replace(/^was\b/,['ana','huwa','hiya'].includes(k)?'was':'were')}${tail(v)}.</b>`,answers:ans(f,k),hint:ar(v.p,'sm'),explain:`${ar(f,'sm')}.`+JW.irab(v.past(k),'madi',{k}),cat:v.c}},
    trPres(){const v=pick(T.length?T:list),k=pick(K);const neg=pick(['','lam','lan']);const vf=v.pres(k,neg==='lam'?'j':neg==='lan'?'s':'i');
      const f=W((neg==='lam'?'لَمْ ':neg==='lan'?'لَنْ ':'')+vf+(ob(v)?' '+ob(v)[0]:''));const b=base(v);
      const wasK=['ana','huwa','hiya'].includes(k)?'was':'were';const enV=neg==='lam'?(/^be\b/.test(b)?b.replace(/^be/,wasK+' not'):'did not '+b):neg==='lan'?'will not '+b:/^be\b/.test(b)?enBe(k,b):['huwa','hiya'].includes(k)?en3(b):b;
      return{type:'type',prompt:Y('تَرْجِمْ: ','Translate: ')+`<b>${cap(VB.P[k].en)} ${enV}${tail(v)}.</b>`,answers:ans(f,k),hint:ar(v.i,'sm'),explain:`${ar(f,'sm')}.`+(neg?JW.irab(vf,neg==='lam'?'majzum':'mansub',{by:neg==='lam'?'لَمْ':'لَنْ',k}):JW.irab(vf,'mudari',{k})),cat:v.c}},
    imp(){const L=list.filter(v=>v.imp&&!v.noImp&&(!o.impR||o.impR.includes(WK.id(v))));const v=pick(L),k=pick(o.impK||['anta','anti','antum']);const f=v.imp(k),full=W(f+(ob(v)?' '+ob(v)[0]:''));
      const who=Y({anta:'قُلْ لِرَجُلٍ',anti:'قُلْ لِامْرَأَةٍ',antum:'قُلْ لِمَجْمُوعَةٍ مِنَ الرِّجالِ'},{anta:'Tell a man',anti:'Tell a woman',antum:'Tell a group of men'})[k];
      return{type:'type',prompt:`${who}: <b>${cap(base(v))}${tail(v)}!</b>`,answers:WK.alts(full),hint:Y('الْأَمْرُ مِنَ الْمَجْزُومِ بِلا حَرْفِ الْمُضارَعَةِ.','الْأَمْرُ: take the jussive and drop the prefix.'),explain:`${ar(full,'sm')}.`+JW.irab(f,'amr',{k}),cat:v.c}},
    kind(){const v=pick(list);const opts=[...new Set(list.map(x=>WK.LABEL[x.c]))];const all=Object.values(WK.LABEL);const op=[WK.LABEL[v.c],...JW.shuffle(all.filter(x=>x!==WK.LABEL[v.c])).slice(0,3)];
      return{type:'mc',prompt:`${ar(v.p,'sm')}، ${ar(v.i,'sm')}: `+Y('ما نَوْعُ الْفِعْلِ؟','what kind of verb is it?'),answer:WK.LABEL[v.c],options:op,explain:`${ar(v.p,'sm')}: ${v.root} ← ${WK.LABEL[v.c]}.`,cat:v.c}},
    mz(){const L=list.filter(v=>v.m);const v=pick(L);return{type:'type',prompt:Y(`ما مَصْدَرُ ${ar(v.p,'sm')}؟`,`What is the مَصْدَرٌ of ${ar(v.p,'sm')}?`),answers:[v.m,v.m.replace(/ٌ$/,'')],hint:v.f>1?Y('مَصْدَرٌ قِياسِيٌّ','مَصْدَرٌ قِياسِيٌّ: it follows the pattern of its form.'):Y('مَصْدَرُ الثُّلاثِيِّ سَماعِيٌّ: اِحْفَظْهُ.','Form I مَصادِر are سَماعِيٌّ: learn each one.'),explain:`${ar(v.m,'sm')}.`,cat:v.c}}
  };
  return G};

// a conjugation table: rows = persons, columns chosen from past / pres / subj / juss / imp
WK.table=(v,cols=['past','pres','juss','imp'],ks=['ana','nahnu','anta','anti','antum','huwa','hiya','hum','hunna'])=>{const {h}=JW;
  const HEAD=JW.T({past:'الْماضِي',pres:'الْمُضارِعُ',subj:'الْمَنْصُوبُ',juss:'الْمَجْزُومُ',imp:'الْأَمْرُ'},{past:'Past',pres:'Present',subj:'Subjunctive',juss:'Jussive',imp:'Imperative'});
  const cell=(c,k)=>c==='past'?v.past(k):c==='pres'?v.pres(k):c==='subj'?'أَنْ '+v.pres(k,'s'):c==='juss'?'لَمْ '+v.pres(k,'j'):(v.imp&&WK.IMPK.includes(k)?v.imp(k):'—');
  const t=h('table',{class:'pron'});t.append(h('tr',{},h('th',{},''),...cols.map(c=>h('th',{},HEAD[c]))));
  ks.forEach(k=>t.append(h('tr',{},h('td',{class:'ar sm'},VB.P[k].ar),...cols.map(c=>h('td',{class:'ar sm'},VB.wasl(cell(c,k)))))));return h('div',{style:'overflow-x:auto'},t)};
// explore: pick a verb, see its key forms
WK.explore=(list,lead,note)=>({lead,init(host,done){const {h,ar}=JW;let i=0;const r1=h('div',{class:'nouns'}),out=h('div',{class:'card',style:'margin-top:12px'});host.append(r1,out);
  list.forEach((v,j)=>{const b=h('button',{html:ar(v.p,'sm')});b._x=j;b.onclick=()=>{i=j;draw()};r1.append(b)});
  function draw(){r1.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b._x===i));const v=list[i];
    const T=JW.T;const row=(l,x)=>`<div style="margin:4px 0"><span class="muted">${l}:</span> ${ar(x,'sm')}</div>`;
    out.innerHTML=`<p><b>${v.root}</b> · ${WK.LABEL[v.c]} · <span class="muted" style="direction:ltr;display:inline-block">to ${v.en[0]}</span></p>`+row(T('الْماضِي','Past'),[v.past('ana'),v.past('huwa'),v.past('hum')].join('، '))+row(T('الْمُضارِعُ','Present'),[v.pres('ana'),v.pres('huwa'),v.pres('hum')].join('، '))
      +row(T('الْمَجْزُومُ','Jussive'),'لَمْ '+v.pres('huwa','j')+'، لَمْ '+v.pres('hum','j'))+(v.imp&&!v.noImp?row(T('الْأَمْرُ','Imperative'),[v.imp('anta'),v.imp('anti'),v.imp('antum')].join('، ')):'')+(v.m?row(T('الْمَصْدَرُ','مَصْدَر'),v.m):'')+(note?`<p class="muted">${note}</p>`:'');done()}
  draw()}});
window.WK=WK;
})();
