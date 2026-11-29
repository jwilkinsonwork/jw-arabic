/* JW Arabic noun tables · © J. Wilkinson 2026 · All rights reserved
   Gender, dual, sound and broken plurals, idafa, the five nouns. Every form these functions produce is checked
   against the CAMeL Tools MSA analyser before publishing. */
(function(){
'use strict';
const NB={};
const nfc=s=>s.normalize('NFC');
const SUN='تثدذرزسشصضطظلن';
// t: plural type  sm sound masc · sf sound fem · b broken (f: the plural stem, dip: diptote)
// h: human · en: [singular, plural]
NB.NOUNS=[
 {s:'مُهَنْدِسٌ',g:'m',h:1,t:'sm',en:['engineer','engineers']},
 {s:'مُهَنْدِسَةٌ',g:'f',h:1,t:'sf',en:['engineer (f.)','engineers (f.)']},
 {s:'مُعَلِّمٌ',g:'m',h:1,t:'sm',en:['teacher','teachers']},
 {s:'مُعَلِّمَةٌ',g:'f',h:1,t:'sf',en:['teacher (f.)','teachers (f.)']},
 {s:'مُدِيرٌ',g:'m',h:1,t:'sm',en:['manager','managers']},
 {s:'مُدِيرَةٌ',g:'f',h:1,t:'sf',en:['manager (f.)','managers (f.)']},
 {s:'مُحاسِبٌ',g:'m',h:1,t:'sm',en:['accountant','accountants']},
 {s:'مُتَرْجِمٌ',g:'m',h:1,t:'sm',en:['translator','translators']},
 {s:'لاعِبٌ',g:'m',h:1,t:'sm',en:['player','players']},
 {s:'لاعِبَةٌ',g:'f',h:1,t:'sf',en:['player (f.)','players (f.)']},
 {s:'طالِبَةٌ',g:'f',h:1,t:'sf',en:['student (f.)','students (f.)']},
 {s:'سَيّارَةٌ',g:'f',h:0,t:'sf',en:['car','cars']},
 {s:'طاوِلَةٌ',g:'f',h:0,t:'sf',en:['table','tables']},
 {s:'مَكْتَبَةٌ',g:'f',h:0,t:'sf',en:['library','libraries']},
 {s:'شَرِكَةٌ',g:'f',h:0,t:'sf',en:['company','companies']},
 {s:'جامِعَةٌ',g:'f',h:0,t:'sf',en:['university','universities']},
 {s:'ساعَةٌ',g:'f',h:0,t:'sf',en:['hour','hours']},
 {s:'كِتابٌ',g:'m',h:0,t:'b',f:'كُتُب',en:['book','books']},
 {s:'قَلَمٌ',g:'m',h:0,t:'b',f:'أَقْلام',en:['pen','pens']},
 {s:'دَرْسٌ',g:'m',h:0,t:'b',f:'دُرُوس',en:['lesson','lessons']},
 {s:'بَيْتٌ',g:'m',h:0,t:'b',f:'بُيُوت',en:['house','houses']},
 {s:'بابٌ',g:'m',h:0,t:'b',f:'أَبْواب',en:['door','doors']},
 {s:'وَلَدٌ',g:'m',h:1,t:'b',f:'أَوْلاد',en:['boy','boys']},
 {s:'رَجُلٌ',g:'m',h:1,t:'b',f:'رِجال',en:['man','men']},
 {s:'طالِبٌ',g:'m',h:1,t:'b',f:'طُلّاب',en:['student','students']},
 {s:'عامِلٌ',g:'m',h:1,t:'b',f:'عُمّال',en:['worker','workers']},
 {s:'مَدِينَةٌ',g:'f',h:0,t:'b',f:'مُدُن',en:['city','cities']},
 {s:'غُرْفَةٌ',g:'f',h:0,t:'b',f:'غُرَف',en:['room','rooms']},
 {s:'مَكْتَبٌ',g:'m',h:0,t:'b',f:'مَكاتِب',dip:1,en:['office','offices']},
 {s:'مَدْرَسَةٌ',g:'f',h:0,t:'b',f:'مَدارِس',dip:1,en:['school','schools']},
 {s:'رِسالَةٌ',g:'f',h:0,t:'b',f:'رَسائِل',dip:1,en:['letter','letters']},
 {s:'شارِعٌ',g:'m',h:0,t:'b',f:'شَوارِع',dip:1,en:['street','streets']}];
NB.NOUNS.forEach(n=>{n.st=nfc(n.s).replace(/[ٌ]$/,'');n.fem=/ة$/.test(n.st)});
NB.by=s=>NB.NOUNS.find(n=>n.s===s);
// case endings
const END={def:{raf:'ُ',nasb:'َ',jarr:'ِ'},ind:{raf:'ٌ',nasb:'ً',jarr:'ٍ'},dip:{raf:'ُ',nasb:'َ',jarr:'َ'}};
NB.al=w=>{w=nfc(w);const c=w[0];if(c==='ا')return nfc('الْ'+w.slice(1));return nfc(SUN.includes(c)?'ال'+c+'ّ'+w.slice(1):'الْ'+w)};
const tanA=(stem,c)=>c==='nasb'&&!/[ةء]$/.test(stem)?stem+'ًا':stem+END.ind[c];   // ـًا except after ة (and after ـاء)
// st: 'ind' indefinite · 'def' with الـ · 'con' first noun of an idafa (no الـ, no tanwīn)
NB.form=(n,num,c,st)=>{let w;
  if(num==='s'){w=st==='ind'?tanA(n.st,c):n.st+END.def[c]}
  else if(num==='d'){const b=n.st.replace(/ة$/,'ت');w=b+(c==='raf'?(st==='con'?'ا':'انِ'):(st==='con'?'َيْ':'َيْنِ'))}
  else if(n.t==='sm'){w=n.st+(c==='raf'?(st==='con'?'ُو':'ُونَ'):(st==='con'?'ِي':'ِينَ'))}
  else if(n.t==='sf'){const b=n.st.replace(/َ?ة$/,'');w=b+'ات'+(st==='ind'?(c==='raf'?'ٌ':'ٍ'):(c==='raf'?'ُ':'ِ'))}
  else{w=n.f+(n.dip&&st==='ind'?END.dip[c]:st==='ind'?(c==='nasb'?'ًا':END.ind[c]):END.def[c])}
  w=nfc(w);return st==='def'?NB.al(w):w};
NB.pl=(n,c='raf',st='ind')=>NB.form(n,'p',c,st);
NB.du=(n,c='raf',st='ind')=>NB.form(n,'d',c,st);
NB.sg=(n,c='raf',st='ind')=>NB.form(n,'s',c,st);
NB.numKey=(n,num)=>num==='d'?'d':num==='p'?(n.t==='sm'?'pm':n.t==='sf'?'pf':n.dip?'mf':''):'';
// the five nouns: أَب، أَخ (+ attached pronoun)
NB.FIVE={'أَب':{en:'father'},'أَخ':{en:'brother'}};
NB.five=(base,c,pron)=>nfc(base+{raf:'ُو',nasb:'ا',jarr:'ِي'}[c]+(c==='jarr'?pron.replace(/^هُ/,'هِ'):pron));
NB.PRON=[['ـهُ','هُ','his'],['ـها','ها','her'],['ـكَ','كَ','your (m.)'],['ـكِ','كِ','your (f.)'],['ـنا','نا','our'],['ـهُمْ','هُمْ','their'],['ـكُمْ','كُمْ','your (pl.)']];

// adjectives: m, f, masc. human plural (sound 'sm' or broken stem), dip: broken plural is a diptote, en
NB.ADJ=[
 {m:'كَبِيرٌ',f:'كَبِيرَةٌ',mp:'كِبار',en:'big'},{m:'صَغِيرٌ',f:'صَغِيرَةٌ',mp:'صِغار',en:'small'},{m:'جَدِيدٌ',f:'جَدِيدَةٌ',mp:'جُدُد',en:'new'},
 {m:'طَوِيلٌ',f:'طَوِيلَةٌ',mp:'طِوال',en:'tall; long'},{m:'سَعِيدٌ',f:'سَعِيدَةٌ',mp:'سُعَداء',dip:1,en:'happy'},
 {m:'مَشْهُورٌ',f:'مَشْهُورَةٌ',mp:'sm',en:'famous'},{m:'مَشْغُولٌ',f:'مَشْغُولَةٌ',mp:'sm',en:'busy'},{m:'مُجْتَهِدٌ',f:'مُجْتَهِدَةٌ',mp:'sm',en:'hard-working'},
 {m:'قَدِيمٌ',f:'قَدِيمَةٌ',mp:null,en:'old'},{m:'جَمِيلٌ',f:'جَمِيلَةٌ',mp:null,en:'beautiful'},{m:'واسِعٌ',f:'واسِعَةٌ',mp:null,en:'wide; spacious'}];
NB.adjBy=m=>NB.ADJ.find(a=>a.m===m);
// form of adjective a describing noun n in number num ('s','d','p'), case c, state st ('ind'|'def')
NB.adj=(a,n,num,c,st)=>{const g=n.g;let w;
  const sgN={st:(g==='f'?a.f:a.m).normalize('NFC').replace(/ٌ$/,''),t:g==='f'?'sf':'sm',g,h:1};
  if(num==='s'||(num==='p'&&!n.h))w=NB.form(num==='s'?sgN:{...sgN,st:a.f.normalize('NFC').replace(/ٌ$/,'')},'s',c,st);
  else if(num==='d')w=NB.form(sgN,'d',c,st);
  else if(g==='f')w=NB.form({st:a.f.normalize('NFC').replace(/ٌ$/,''),t:'sf'},'p',c,st);
  else if(a.mp==='sm')w=NB.form({st:a.m.normalize('NFC').replace(/ٌ$/,''),t:'sm'},'p',c,st);
  else w=NB.form({t:'b',f:a.mp,dip:a.dip},'p',c,st);
  return w};
window.NB=NB;
})();
