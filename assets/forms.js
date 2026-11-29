/* JW Arabic derived verb forms (أَوْزانُ الْفِعْلِ الْمَزِيدِ) II–X · © J. Wilkinson 2026 · All rights reserved
   Sound roots only (no hamza, no weak letter, no doubled root), except Form VIII verbs whose ت assimilates (اِصْطَدَمَ، اِزْدَحَمَ).
   Loads after verbs.js and reuses its person tables. Every form produced is checked against the CAMeL Tools MSA analyser before publishing. */
(function(){
'use strict';
const VB=window.VB,FM={};
const fix=s=>s.normalize('NFC').replace(/نْن/g,'نّ').normalize('NFC');   // a root ending in ن + an ending starting with ن: تَعاوَنّا، أَعْلَنَّ
// For each form: past stem up to the 3rd root letter (the ending is added), present stem after the prefix, prefix vowel,
// imperative stem, verbal noun (مَصْدَرٌ), active and passive participle stems. a b c = the three root letters; t = the ت of Form VIII.
FM.SPEC={
 2:{pat:'فَعَّلَ',pres:'يُفَعِّلُ',P:(a,b,c)=>a+'َ'+b+'َّ'+c,I:(a,b,c)=>a+'َ'+b+'ِّ'+c,pv:'ُ',M:(a,b,c)=>'تَ'+a+'ْ'+b+'ِي'+c+'ٌ',AP:(a,b,c)=>'مُ'+a+'َ'+b+'ِّ'+c+'ٌ',PP:(a,b,c)=>'مُ'+a+'َ'+b+'َّ'+c+'ٌ',mpat:'تَفْعِيلٌ'},
 3:{pat:'فاعَلَ',pres:'يُفاعِلُ',P:(a,b,c)=>a+'ا'+b+'َ'+c,I:(a,b,c)=>a+'ا'+b+'ِ'+c,pv:'ُ',M:(a,b,c)=>'مُ'+a+'ا'+b+'َ'+c+'َةٌ',AP:(a,b,c)=>'مُ'+a+'ا'+b+'ِ'+c+'ٌ',PP:(a,b,c)=>'مُ'+a+'ا'+b+'َ'+c+'ٌ',mpat:'مُفاعَلَةٌ'},
 4:{pat:'أَفْعَلَ',pres:'يُفْعِلُ',P:(a,b,c)=>'أَ'+a+'ْ'+b+'َ'+c,I:(a,b,c)=>a+'ْ'+b+'ِ'+c,pv:'ُ',M:(a,b,c)=>'إِ'+a+'ْ'+b+'ا'+c+'ٌ',AP:(a,b,c)=>'مُ'+a+'ْ'+b+'ِ'+c+'ٌ',PP:(a,b,c)=>'مُ'+a+'ْ'+b+'َ'+c+'ٌ',mpat:'إِفْعالٌ'},
 5:{pat:'تَفَعَّلَ',pres:'يَتَفَعَّلُ',P:(a,b,c)=>'تَ'+a+'َ'+b+'َّ'+c,I:(a,b,c)=>'تَ'+a+'َ'+b+'َّ'+c,pv:'َ',M:(a,b,c)=>'تَ'+a+'َ'+b+'ُّ'+c+'ٌ',AP:(a,b,c)=>'مُتَ'+a+'َ'+b+'ِّ'+c+'ٌ',PP:(a,b,c)=>'مُتَ'+a+'َ'+b+'َّ'+c+'ٌ',mpat:'تَفَعُّلٌ'},
 6:{pat:'تَفاعَلَ',pres:'يَتَفاعَلُ',P:(a,b,c)=>'تَ'+a+'ا'+b+'َ'+c,I:(a,b,c)=>'تَ'+a+'ا'+b+'َ'+c,pv:'َ',M:(a,b,c)=>'تَ'+a+'ا'+b+'ُ'+c+'ٌ',AP:(a,b,c)=>'مُتَ'+a+'ا'+b+'ِ'+c+'ٌ',PP:(a,b,c)=>'مُتَ'+a+'ا'+b+'َ'+c+'ٌ',mpat:'تَفاعُلٌ'},
 7:{pat:'اِنْفَعَلَ',pres:'يَنْفَعِلُ',P:(a,b,c)=>'اِنْ'+a+'َ'+b+'َ'+c,I:(a,b,c)=>'نْ'+a+'َ'+b+'ِ'+c,pv:'َ',M:(a,b,c)=>'اِنْ'+a+'ِ'+b+'ا'+c+'ٌ',AP:(a,b,c)=>'مُنْ'+a+'َ'+b+'ِ'+c+'ٌ',PP:null,mpat:'اِنْفِعالٌ'},
 8:{pat:'اِفْتَعَلَ',pres:'يَفْتَعِلُ',P:(a,b,c,t)=>'اِ'+a+'ْ'+t+'َ'+b+'َ'+c,I:(a,b,c,t)=>a+'ْ'+t+'َ'+b+'ِ'+c,pv:'َ',M:(a,b,c,t)=>'اِ'+a+'ْ'+t+'ِ'+b+'ا'+c+'ٌ',AP:(a,b,c,t)=>'مُ'+a+'ْ'+t+'َ'+b+'ِ'+c+'ٌ',PP:(a,b,c,t)=>'مُ'+a+'ْ'+t+'َ'+b+'َ'+c+'ٌ',mpat:'اِفْتِعالٌ'},
 10:{pat:'اِسْتَفْعَلَ',pres:'يَسْتَفْعِلُ',P:(a,b,c)=>'اِسْتَ'+a+'ْ'+b+'َ'+c,I:(a,b,c)=>'سْتَ'+a+'ْ'+b+'ِ'+c,pv:'َ',M:(a,b,c)=>'اِسْتِ'+a+'ْ'+b+'ا'+c+'ٌ',AP:(a,b,c)=>'مُسْتَ'+a+'ْ'+b+'ِ'+c+'ٌ',PP:(a,b,c)=>'مُسْتَ'+a+'ْ'+b+'َ'+c+'ٌ',mpat:'اِسْتِفْعالٌ'}};
FM.ROMAN={2:'II',3:'III',4:'IV',5:'V',6:'VI',7:'VII',8:'VIII',10:'X'};
FM.MEANING={2:{en:'makes Form I stronger, or makes someone do it',ar:'التَّكْثِيرُ وَالتَّعْدِيَةُ'},3:{en:'doing it with or to someone',ar:'الْمُشارَكَةُ'},4:{en:'makes someone or something do it',ar:'التَّعْدِيَةُ'},
  5:{en:'Form II done to oneself',ar:'مُطاوَعَةُ فَعَّلَ'},6:{en:'doing it to each other',ar:'الْمُشارَكَةُ بَيْنَ اثْنَيْنِ أَوْ أَكْثَرَ'},7:{en:'it happens (passive-like)',ar:'الْمُطاوَعَةُ'},8:{en:'doing it for oneself; reflexive',ar:'الْمُطاوَعَةُ وَالِاتِّخاذُ'},10:{en:'asking for it, or finding something so',ar:'الطَّلَبُ'}};
// r: root, en: [base, past], obj: takes an object; m: verbal noun if it is not the regular pattern; t: Form VIII ت after assimilation
FM.VERBS=[
 {f:2,r:'درس',en:['teach','taught'],obj:true},{f:2,r:'علم',en:['teach','taught'],obj:true},{f:2,r:'نظف',en:['clean','cleaned'],obj:true},{f:2,r:'رتب',en:['arrange','arranged'],obj:true},
 {f:2,r:'جهز',en:['prepare','prepared'],obj:true},{f:2,r:'سجل',en:['record','recorded'],obj:true},{f:2,r:'فكر',en:['think','thought'],prep:'فِي'},{f:2,r:'قدم',en:['present','presented'],obj:true},
 {f:2,r:'نظم',en:['organise','organised'],obj:true},{f:2,r:'شجع',en:['encourage','encouraged'],obj:true},{f:2,r:'كلم',en:['speak to','spoke to'],obj:true},{f:2,r:'ذكر',en:['remind','reminded'],obj:true},
 {f:3,r:'قبل',en:['meet','met'],obj:true},{f:3,r:'سعد',en:['help','helped'],obj:true},{f:3,r:'شهد',en:['watch','watched'],obj:true},{f:3,r:'سفر',en:['travel','travelled'],m:'سَفَرٌ'},
 {f:3,r:'حول',en:['try','tried']},{f:3,r:'شرك',en:['take part','took part'],prep:'فِي'},{f:3,r:'نقش',en:['discuss','discussed'],obj:true},{f:3,r:'عمل',en:['treat','treated'],obj:true},
 {f:3,r:'رسل',en:['write to','wrote to'],obj:true},{f:3,r:'تبع',en:['follow','followed'],obj:true},{f:3,r:'حفظ',en:['preserve','preserved'],prep:'عَلَى'},
 {f:4,r:'رسل',en:['send','sent'],obj:true},{f:4,r:'كمل',en:['complete','completed'],obj:true},{f:4,r:'خبر',en:['inform','informed'],obj:true},{f:4,r:'علن',en:['announce','announced'],obj:true},
 {f:4,r:'نتج',en:['produce','produced'],obj:true},{f:4,r:'صلح',en:['repair','repaired'],obj:true},{f:4,r:'غلق',en:['close','closed'],obj:true},{f:4,r:'حضر',en:['bring','brought'],obj:true},
 {f:4,r:'خرج',en:['take out; direct (a film)','took out; directed'],obj:true},{f:4,r:'دخل',en:['bring in','brought in'],obj:true},
 {f:5,r:'علم',en:['learn','learnt'],obj:true},{f:5,r:'كلم',en:['speak','spoke']},{f:5,r:'ذكر',en:['remember','remembered'],obj:true},{f:5,r:'خرج',en:['graduate','graduated'],prep:'مِنْ'},
 {f:5,r:'قدم',en:['advance','advanced']},{f:5,r:'عرف',en:['get to know','got to know'],prep:'عَلَى'},{f:5,r:'حدث',en:['talk','talked'],prep:'عَنْ'},{f:5,r:'وقف',en:['stop','stopped'],prep:'عَنْ'},
 {f:6,r:'عون',en:['cooperate','cooperated']},{f:6,r:'بدل',en:['exchange','exchanged'],obj:true},{f:6,r:'نول',en:['eat; deal with','ate; dealt with'],obj:true},{f:6,r:'رسل',en:['write to each other','wrote to each other']},
 {f:6,r:'قعد',en:['retire','retired']},{f:6,r:'عمل',en:['deal with','dealt with'],prep:'مَعَ'},{f:6,r:'وصل',en:['communicate','communicated'],prep:'مَعَ'},{f:6,r:'فهم',en:['understand each other','understood each other']},
 {f:7,r:'كسر',en:['break','broke']},{f:7,r:'قطع',en:['be cut off','was cut off']},{f:7,r:'طلق',en:['set off','set off'],prep:'مِنْ'},
 {f:7,r:'سحب',en:['withdraw','withdrew'],prep:'مِنْ'},{f:7,r:'فجر',en:['explode','exploded']},{f:7,r:'فتح',en:['open','opened']},
 {f:8,r:'جمع',en:['meet','met'],prep:'مَعَ'},{f:8,r:'سمع',en:['listen','listened'],prep:'إِلَى'},{f:8,r:'حرم',en:['respect','respected'],obj:true},{f:8,r:'نظر',en:['wait for','waited for'],obj:true},
 {f:8,r:'عبر',en:['consider','considered'],obj:true},{f:8,r:'خلف',en:['differ','differed'],prep:'عَنْ'},{f:8,r:'شرك',en:['take part','took part'],prep:'فِي'},{f:8,r:'عمد',en:['rely','relied'],prep:'عَلَى'},
 {f:8,r:'حفل',en:['celebrate','celebrated'],prep:'بِـ'},{f:8,r:'قرح',en:['suggest','suggested'],obj:true},{f:8,r:'نشر',en:['spread','spread']},{f:8,r:'نقل',en:['move','moved'],prep:'إِلَى'},
 {f:8,r:'صدم',en:['collide','collided'],prep:'بِـ',t:'ط'},{f:8,r:'زحم',en:['be crowded','was crowded'],t:'د'},
 {f:10,r:'خدم',en:['use','used'],obj:true},{f:10,r:'قبل',en:['receive','received'],obj:true},{f:10,r:'عمل',en:['use','used'],obj:true},{f:10,r:'متع',en:['enjoy','enjoyed'],prep:'بِـ'},
 {f:10,r:'غرق',en:['take (time)','took'],obj:true},{f:10,r:'خرج',en:['extract','extracted'],obj:true},{f:10,r:'علم',en:['enquire','enquired'],prep:'عَنْ'},{f:10,r:'نتج',en:['conclude','concluded'],obj:true}];
const S=v=>{const [a,b,c]=[...v.r];return[a,b,c,v.t||'ت']};
function past(v,k){const sp=FM.SPEC[v.f];return fix(sp.P(...S(v))+VB.PAST_END[k])}
function pres(v,k){const sp=FM.SPEC[v.f];return fix(VB.PRE[k][0]+sp.pv+sp.I(...S(v))+VB.PRES_END[k])}
const JE={'ُ':'ْ','ِينَ':'ِي','انِ':'ا','ُونَ':'ُوا','ْنَ':'ْنَ'},SE={'ُ':'َ','ِينَ':'ِي','انِ':'ا','ُونَ':'ُوا','ْنَ':'ْنَ'};
function juss(v,k){const sp=FM.SPEC[v.f];return fix(VB.PRE[k][0]+sp.pv+sp.I(...S(v))+JE[VB.PRES_END[k]])}
function subj(v,k){const sp=FM.SPEC[v.f];return fix(VB.PRE[k][0]+sp.pv+sp.I(...S(v))+SE[VB.PRES_END[k]])}
const IE={anta:'ْ',anti:'ِي',antuma:'ا',antum:'ُوا',antunna:'ْنَ'};
// imperative: the jussive without its prefix; Form IV takes أَ (hamzat al-qaṭʿ); VII, VIII, X take اِ (hamzat al-waṣl)
function imp(v,k){const sp=FM.SPEC[v.f];const st=sp.I(...S(v));const pre=v.f===4?'أَ':[7,8,10].includes(v.f)?'اِ':'';return fix(pre+st+IE[k])}
Object.assign(FM,{past,pres,juss,subj,imp});
FM.past=past;FM.pres=pres;
FM.masdar=v=>fix(v.m||FM.SPEC[v.f].M(...S(v)));
FM.ap=v=>fix(FM.SPEC[v.f].AP(...S(v)));
FM.pp=v=>FM.SPEC[v.f].PP?fix(FM.SPEC[v.f].PP(...S(v))):null;
// English helpers: base, 3rd sing., past
FM.VERBS.forEach(v=>{v.p=past(v,'huwa');v.i=pres(v,'huwa');v.root=[...v.r].join(' ')});
FM.en3=e=>{const w=e.split(/[ ;]/)[0],rest=e.slice(w.length);const s=/(s|sh|ch|x|o)$/.test(w)?w+'es':/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':w+'s';return s+rest};
FM.of=f=>FM.VERBS.filter(v=>v.f===f);
// verbal nouns and participles confirmed by the analyser; drills use only these (the rest are regular but rare)
FM.OK=new Set(["إِحْضارٌ", "إِخْبارٌ", "إِخْراجٌ", "إِدْخالٌ", "إِرْسالٌ", "إِصْلاحٌ", "إِعْلانٌ", "إِغْلاقٌ", "إِكْمالٌ", "إِنْتاجٌ", "اِجْتِماعٌ", "اِحْتِرامٌ", "اِحْتِفالٌ", "اِخْتِلافٌ", "اِزْدِحامٌ", "اِسْتِخْدامٌ", "اِسْتِخْراجٌ", "اِسْتِعْلامٌ", "اِسْتِعْمالٌ", "اِسْتِقْبالٌ", "اِسْتِماعٌ", "اِسْتِمْتاعٌ", "اِسْتِنْتاجٌ", "اِشْتِراكٌ", "اِصْطِدامٌ", "اِعْتِبارٌ", "اِعْتِمادٌ", "اِقْتِراحٌ", "اِنْتِشارٌ", "اِنْتِظارٌ", "اِنْتِقالٌ", "اِنْسِحابٌ", "اِنْطِلاقٌ", "اِنْفِتاحٌ", "اِنْفِجارٌ", "اِنْقِطاعٌ", "اِنْكِسارٌ", "تَبادُلٌ", "تَجْهِيزٌ", "تَحَدُّثٌ", "تَخَرُّجٌ", "تَدْرِيسٌ", "تَذَكُّرٌ", "تَذْكِيرٌ", "تَرْتِيبٌ", "تَسْجِيلٌ", "تَشْجِيعٌ", "تَعامُلٌ", "تَعاوُنٌ", "تَعَرُّفٌ", "تَعَلُّمٌ", "تَعْلِيمٌ", "تَفاهُمٌ", "تَفْكِيرٌ", "تَقاعُدٌ", "تَقَدُّمٌ", "تَقْدِيمٌ", "تَكَلُّمٌ", "تَناوُلٌ", "تَنْظِيفٌ", "تَنْظِيمٌ", "تَواصُلٌ", "تَوَقُّفٌ", "سَفَرٌ", "مُتابَعٌ", "مُتابَعَةٌ", "مُتابِعٌ", "مُتَبادَلٌ", "مُتَحَدِّثٌ", "مُتَخَرِّجٌ", "مُتَعامِلٌ", "مُتَعاوِنٌ", "مُتَعَلِّمٌ", "مُتَقاعِدٌ", "مُتَقَدِّمٌ", "مُتَكَلِّمٌ", "مُتَناوَلٌ", "مُتَناوِلٌ", "مُتَواصِلٌ", "مُتَوَقِّفٌ", "مُجَهَّزٌ", "مُجَهِّزٌ", "مُجْتَمَعٌ", "مُجْتَمِعٌ", "مُحافَظَةٌ", "مُحافِظٌ", "مُحاوَلَةٌ", "مُحاوِلٌ", "مُحْتَرَمٌ", "مُحْتَفَلٌ", "مُحْتَفِلٌ", "مُخْبِرٌ", "مُخْتَلَفٌ", "مُخْتَلِفٌ", "مُخْرَجٌ", "مُخْرِجٌ", "مُدَرِّسٌ", "مُدْخَلٌ", "مُذَكَّرٌ", "مُراسَلَةٌ", "مُراسِلٌ", "مُرَتَّبٌ", "مُرْسَلٌ", "مُرْسِلٌ", "مُزْدَحَمٌ", "مُزْدَحِمٌ", "مُساعَدَةٌ", "مُساعِدٌ", "مُسافِرٌ", "مُسَجَّلٌ", "مُسَجِّلٌ", "مُسْتَخْدَمٌ", "مُسْتَخْدِمٌ", "مُسْتَخْرَجٌ", "مُسْتَعْمَلٌ", "مُسْتَعْمِلٌ", "مُسْتَغْرِقٌ", "مُسْتَقْبَلٌ", "مُسْتَقْبِلٌ", "مُسْتَمِعٌ", "مُسْتَنْتِجٌ", "مُشارَكَةٌ", "مُشارِكٌ", "مُشاهَدٌ", "مُشاهَدَةٌ", "مُشاهِدٌ", "مُشَجِّعٌ", "مُشْتَرَكٌ", "مُشْتَرِكٌ", "مُصْلِحٌ", "مُعامَلَةٌ", "مُعامِلٌ", "مُعَلِّمٌ", "مُعْتَبَرٌ", "مُعْتَمَدٌ", "مُعْلَنٌ", "مُعْلِنٌ", "مُغْلَقٌ", "مُفَكِّرٌ", "مُقابَلَةٌ", "مُقابِلٌ", "مُقَدَّمٌ", "مُقَدِّمٌ", "مُقْتَرَحٌ", "مُناقَشَةٌ", "مُناقِشٌ", "مُنَظَّمٌ", "مُنَظِّفٌ", "مُنَظِّمٌ", "مُنْتَجٌ", "مُنْتَشِرٌ", "مُنْتَظَرٌ", "مُنْتَظِرٌ", "مُنْتَقِلٌ", "مُنْتِجٌ", "مُنْسَحِبٌ", "مُنْطَلِقٌ", "مُنْفَتِحٌ", "مُنْفَجِرٌ", "مُنْقَطِعٌ"]);
FM.ok=w=>FM.OK.has(w);
window.FM=FM;
})();
