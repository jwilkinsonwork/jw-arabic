/* JW Arabic verb tables · © J. Wilkinson 2026 · All rights reserved
   Sound Form I verbs only (no hamza, no weak letter, no doubled root), so every form follows the rules taught in Unit 2.
   Every form these functions produce is checked against the CAMeL Tools MSA analyser before publishing. */
(function(){
'use strict';
const VB={};
// p: past (he), i: present (he), en: [base, 3rd sing., past, -ing], obj: takes a direct object, prep: usual preposition
VB.VERBS=[
 {p:'كَتَبَ',i:'يَكْتُبُ',en:['write','writes','wrote','writing'],obj:true},
 {p:'ذَهَبَ',i:'يَذْهَبُ',en:['go','goes','went','going'],prep:'إِلى'},
 {p:'عَمِلَ',i:'يَعْمَلُ',en:['work','works','worked','working'],prep:'فِي'},
 {p:'جَلَسَ',i:'يَجْلِسُ',en:['sit','sits','sat','sitting'],prep:'عَلى'},
 {p:'فَتَحَ',i:'يَفْتَحُ',en:['open','opens','opened','opening'],obj:true},
 {p:'دَرَسَ',i:'يَدْرُسُ',en:['study','studies','studied','studying'],obj:true},
 {p:'فَهِمَ',i:'يَفْهَمُ',en:['understand','understands','understood','understanding'],obj:true},
 {p:'شَرِبَ',i:'يَشْرَبُ',en:['drink','drinks','drank','drinking'],obj:true},
 {p:'خَرَجَ',i:'يَخْرُجُ',en:['go out','goes out','went out','going out'],prep:'مِنْ'},
 {p:'دَخَلَ',i:'يَدْخُلُ',en:['enter','enters','entered','entering'],obj:true},
 {p:'رَجَعَ',i:'يَرْجِعُ',en:['return','returns','returned','returning'],prep:'إِلى'},
 {p:'سَمِعَ',i:'يَسْمَعُ',en:['hear','hears','heard','hearing'],obj:true},
 {p:'عَرَفَ',i:'يَعْرِفُ',en:['know','knows','knew','knowing'],obj:true}];
const H=/[ً-ْ]/g;
VB.VERBS.forEach(v=>{const r=[...v.p.replace(H,'')];v.r=r;v.root=r.join(' ');
  v.pv=v.p.normalize('NFD').match(/[ء-ي][ً-ْ]*/g)[1].slice(1);   // vowel on the 2nd root letter, past
  v.iv=v.i.normalize('NFD').match(/[ء-ي][ً-ْ]*/g)[2].slice(1);   // vowel on the 2nd root letter, present
});
// persons, in table order
VB.PERS=[
 {k:'ana',en:'I',ar:'أَنا'},{k:'nahnu',en:'we',ar:'نَحْنُ'},{k:'anta',en:'you (m. sing.)',ar:'أَنْتَ'},{k:'anti',en:'you (f. sing.)',ar:'أَنْتِ'},
 {k:'antuma',en:'you two',ar:'أَنْتُما'},{k:'antum',en:'you (m. pl.)',ar:'أَنْتُمْ'},{k:'antunna',en:'you (f. pl.)',ar:'أَنْتُنَّ'},
 {k:'huwa',en:'he',ar:'هُوَ'},{k:'hiya',en:'she',ar:'هِيَ'},{k:'humam',en:'they two (m.)',ar:'هُما'},{k:'humaf',en:'they two (f.)',ar:'هُما'},
 {k:'hum',en:'they (m.)',ar:'هُمْ'},{k:'hunna',en:'they (f.)',ar:'هُنَّ'}];
VB.P=Object.fromEntries(VB.PERS.map(p=>[p.k,p]));
const fix=s=>s.normalize('NFC');
const PAST_END={ana:'ْتُ',nahnu:'ْنا',anta:'ْتَ',anti:'ْتِ',antuma:'ْتُما',antum:'ْتُمْ',antunna:'ْتُنَّ',huwa:'َ',hiya:'َتْ',humam:'ا',humaf:'َتا',hum:'ُوا',hunna:'ْنَ'};
VB.PAST_END=PAST_END;
VB.past=(v,k)=>{const [a,b,c]=v.r;return fix(a+'َ'+b+v.pv+c+PAST_END[k])};
const PRE={ana:'أَ',nahnu:'نَ',anta:'تَ',anti:'تَ',antuma:'تَ',antum:'تَ',antunna:'تَ',huwa:'يَ',hiya:'تَ',humam:'يَ',humaf:'تَ',hum:'يَ',hunna:'يَ'};
const PRES_END={ana:'ُ',nahnu:'ُ',anta:'ُ',anti:'ِينَ',antuma:'انِ',antum:'ُونَ',antunna:'ْنَ',huwa:'ُ',hiya:'ُ',humam:'انِ',humaf:'انِ',hum:'ُونَ',hunna:'ْنَ'};
VB.PRE=PRE;VB.PRES_END=PRES_END;
VB.pres=(v,k)=>{const [a,b,c]=v.r;return fix(PRE[k]+a+'ْ'+b+v.iv+c+PRES_END[k])};
VB.KANA={ana:'كُنْتُ',nahnu:'كُنّا',anta:'كُنْتَ',anti:'كُنْتِ',antuma:'كُنْتُما',antum:'كُنْتُمْ',antunna:'كُنْتُنَّ',huwa:'كانَ',hiya:'كانَتْ',humam:'كانا',humaf:'كانَتا',hum:'كانُوا',hunna:'كُنَّ'};
// object endings
VB.OBJ=[{k:'me',ar:'نِي',en:'me'},{k:'us',ar:'نا',en:'us'},{k:'youm',ar:'كَ',en:'you (m. sing.)'},{k:'youf',ar:'كِ',en:'you (f. sing.)'},
 {k:'him',ar:'هُ',en:'him / it (m.)'},{k:'her',ar:'ها',en:'her / it (f.)'},{k:'themm',ar:'هُمْ',en:'them (m.)'},{k:'themf',ar:'هُنَّ',en:'them (f.)'}];
VB.O=Object.fromEntries(VB.OBJ.map(o=>[o.k,o]));
// attach an object ending to a verb form (persons with antum are left out: كَتَبْتُمُوهُ is taught later)
VB.withObj=(form,o)=>{let f=form;
  if(/ُوا$/.test(f))f=f.slice(0,-1);                         // كَتَبُوا → كَتَبُو + هُ
  if(/ْ$/.test(f)&&!/تْ$/.test(f))f=f;                        // never happens for sound verbs
  let e=o.ar;
  if(/[ِي]$/.test(f.normalize('NFD').replace(/ْ$/,''))&&/^هُ/.test(e))e=e.replace('هُ','هِ'); // كَتَبْتِهِ
  return fix(f+e)};
// subject and object may not be the same person (no "I understood me")
VB.objOK=(k,o)=>!((['ana','nahnu'].includes(k)&&['me','us'].includes(o.k))||(['anta','anti','antuma','antum','antunna'].includes(k)&&['youm','youf'].includes(o.k)));
// English helpers
VB.enPast=(v,p)=>`${cap(p.en)} ${v.en[2]}`;
VB.isThird=k=>k==='huwa'||k==='hiya';
VB.enPres=(v,p)=>`${cap(p.en)} ${VB.isThird(p.k)?v.en[1]:v.en[0]}`;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
VB.cap=cap;
// a few nouns used as objects and places (accusative and genitive forms written out)
VB.OBJN={'كَتَبَ':[['كِتابًا','a book'],['الدَّرْسَ','the lesson'],['رِسالَةً','a letter']],'فَتَحَ':[['الْبابَ','the door'],['الْكِتابَ','the book'],['الْمَكْتَبَةَ','the library']],
 'دَرَسَ':[['الدَّرْسَ','the lesson'],['الْكِتابَ','the book']],'فَهِمَ':[['الدَّرْسَ','the lesson'],['الْكِتابَ','the book']],'شَرِبَ':[['قَهْوَةً','coffee'],['الْقَهْوَةَ','the coffee']],
 'دَخَلَ':[['الْبَيْتَ','the house'],['الْمَكْتَبَ','the office'],['الْغُرْفَةَ','the room']],'سَمِعَ':[['الدَّرْسَ','the lesson']],'عَرَفَ':[['الْمُدِيرَ','the manager'],['الطّالِبَ','the student']]};
VB.PLACE={'إِلى':[['إِلَى الْمَكْتَبِ','to the office'],['إِلَى الْبَيْتِ','home'],['إِلَى الْمَكْتَبَةِ','to the library']],'فِي':[['فِي الْمَكْتَبِ','in the office'],['فِي الْبَيْتِ','at home'],['فِي الْمَكْتَبَةِ','in the library']],
 'عَلى':[['عَلَى الْكُرْسِيِّ','on the chair']],'مِنْ':[['مِنَ الْبَيْتِ','of the house'],['مِنَ الْمَكْتَبِ','of the office']]};

// ---- sentence builders shared by Unit 2 lessons ----
VB.pronAns=(form,k)=>[form,fix(VB.P[k].ar+' '+form)];          // the pronoun is optional
// noun subjects: definite nominative, gender, number, English
VB.SUBJ=[{ar:'الْمُدِيرُ',g:'m',n:'sg',en:'the manager'},{ar:'الْمُدِيرَةُ',g:'f',n:'sg',en:'the manager (f.)'},{ar:'الطّالِبُ',g:'m',n:'sg',en:'the student'},{ar:'الطّالِبَةُ',g:'f',n:'sg',en:'the student (f.)'},
 {ar:'الرَّجُلُ',g:'m',n:'sg',en:'the man'},{ar:'الْعُمّالُ',g:'m',n:'pl',en:'the workers'},{ar:'الطُّلّابُ',g:'m',n:'pl',en:'the students'},{ar:'الرِّجالُ',g:'m',n:'pl',en:'the men'},
 {ar:'الطّالِباتُ',g:'f',n:'pl',en:'the students (f.)'},{ar:'الْمُدِيراتُ',g:'f',n:'pl',en:'the managers (f.)'}];
// the person a noun subject stands for when the subject comes FIRST (full agreement)
VB.subjPerson=s=>s.n==='sg'?(s.g==='m'?'huwa':'hiya'):(s.g==='m'?'hum':'hunna');
// verb FIRST: always singular, matching gender; لـ-joining kasra on ـَتْ before الـ
VB.vsoVerb=(form,s)=>{let f=form;if(/تْ$/.test(f)&&/^ال/.test(s.ar))f=f.replace(/تْ$/,'تِ');return f};
VB.formFor=(v,k,tense)=>tense==='past'?VB.past(v,k):VB.pres(v,k);
// a complement for the verb: object (accusative) or place phrase
VB.comp=v=>v.obj?(VB.OBJN[v.p]?pick(VB.OBJN[v.p]):null):(v.prep?pick(VB.PLACE[v.prep]):null);
const pick=a=>a[Math.floor(Math.random()*a.length)];VB.pick=pick;
// English verb for a subject: past, or present simple / continuous
VB.enVerb=(v,third,tense,cont)=>tense==='past'?v.en[2]:cont?(third?'is ':'are ')+v.en[3]:(third?v.en[1]:v.en[0]);

// joining vowel: a final sukūn before الـ takes a vowel (ـتْ → ـتِ, ـمْ → ـمُ, مِنْ → مِنَ)
VB.wasl=s=>s.normalize('NFC').replace(/(^|\s)(\S+?)ْ(?=\s+(ال|ا[ُِ]))/g,(m,sp,w,nx)=>sp+w+(/(هُ|هِ|كُ|تُ)م$/.test(w)?'ُ':w==='مِن'&&nx==='ال'?'َ':'ِ')).replace(/َوْا(?=\s+(ال|ا))/g,'َوُا').replace(/(\s)ا[ُِ]/g,'$1ا');   // واوُ الْجَماعَةِ after fatha: قَضَوُا الْعُطْلَةَ   // the plural mīm (هُمْ، كُمْ، تُمْ) takes damma; a jussive or لَمْ takes kasra
// moods (sound verbs): المَجْزُومُ and المَنْصُوبُ, from the indicative ending
const JUSS_END={'ُ':'ْ','ِينَ':'ِي','انِ':'ا','ُونَ':'ُوا','ْنَ':'ْنَ'},SUBJ_END={'ُ':'َ','ِينَ':'ِي','انِ':'ا','ُونَ':'ُوا','ْنَ':'ْنَ'};
VB.juss=(v,k)=>{const [a,b,c]=v.r;return fix(PRE[k]+a+'ْ'+b+v.iv+c+JUSS_END[PRES_END[k]])};
VB.subj=(v,k)=>{const [a,b,c]=v.r;return fix(PRE[k]+a+'ْ'+b+v.iv+c+SUBJ_END[PRES_END[k]])};
// the sign of the mood: which ending it lost or changed
VB.moodSign=(k,mood)=>{const e=PRES_END[k];if(e==='ْنَ')return 'nun';if(e==='ُ')return mood==='j'?'sukun':'fatha';return 'hadhf'};
// the imperative: from the jussive, drop the prefix; hamzat al-waṣl takes ḍamma when the middle vowel is ḍamma, otherwise kasra
const IMP_END={anta:'ْ',anti:'ِي',antuma:'ا',antum:'ُوا',antunna:'ْنَ'};
VB.imp=(v,k)=>{const [a,b,c]=v.r;return fix((v.iv==='ُ'?'اُ':'اِ')+a+'ْ'+b+v.iv+c+IMP_END[k])};
VB.impPlain=(v,k)=>VB.imp(v,k).replace(/^ا[ُِ]/,'ا');   // the same, without the vowel on the alif
window.VB=VB;
})();
