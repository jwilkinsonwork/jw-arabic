/* JW Arabic · sentence banks for كانَ وَأَخَواتُها and إِنَّ وَأَخَواتُها (Unit 10) · © J. Wilkinson 2026 · All rights reserved
   Every case ending is written out by hand (no generated endings): n = nominative, a = accusative.
   num: s singular, d dual, pm sound masc. plural, pf sound fem. plural, nh non-human plural (agrees as fem. sing.). g: gender of the subject for the verb. */
(function(){
'use strict';
const NH={};
NH.SB=[
 {n:'الْجَوُّ',a:'الْجَوَّ',kn:'جَمِيلٌ',ka:'جَمِيلًا',en:'the weather',pen:'beautiful',g:'m',pl:0,num:'s',kn2:'s'},
 {n:'الطّالِبَةُ',a:'الطّالِبَةَ',kn:'مَشْغُولَةٌ',ka:'مَشْغُولَةً',en:'the student (f.)',pen:'busy',g:'f',pl:0,num:'s',kn2:'s'},
 {n:'الطُّلّابُ',a:'الطُّلّابَ',kn:'مُتْعَبُونَ',ka:'مُتْعَبِينَ',en:'the students',pen:'tired',g:'m',pl:1,num:'s',kn2:'pm'},
 {n:'الْمُهَنْدِسُونَ',a:'الْمُهَنْدِسِينَ',kn:'ماهِرُونَ',ka:'ماهِرِينَ',en:'the engineers',pen:'skilful',g:'m',pl:1,num:'pm',kn2:'pm'},
 {n:'الْمُعَلِّماتُ',a:'الْمُعَلِّماتِ',kn:'مُسْتَعِدّاتٌ',ka:'مُسْتَعِدّاتٍ',en:'the teachers (f.)',pen:'ready',g:'f',pl:1,num:'pf',kn2:'pf'},
 {n:'الطّالِبانِ',a:'الطّالِبَيْنِ',kn:'حاضِرانِ',ka:'حاضِرَيْنِ',en:'the two students',pen:'present',g:'m',pl:1,num:'d',kn2:'d'},
 {n:'الشّارِعُ',a:'الشّارِعَ',kn:'مُزْدَحِمٌ',ka:'مُزْدَحِمًا',en:'the street',pen:'crowded',g:'m',pl:0,num:'s',kn2:'s'},
 {n:'الْمَدِينَةُ',a:'الْمَدِينَةَ',kn:'هادِئَةٌ',ka:'هادِئَةً',en:'the city',pen:'quiet',g:'f',pl:0,num:'s',kn2:'s'},
 {n:'الِامْتِحانُ',a:'الِامْتِحانَ',kn:'سَهْلٌ',ka:'سَهْلًا',en:'the exam',pen:'easy',g:'m',pl:0,num:'s',kn2:'s'},
 {n:'الْقَهْوَةُ',a:'الْقَهْوَةَ',kn:'بارِدَةٌ',ka:'بارِدَةً',en:'the coffee',pen:'cold',g:'f',pl:0,num:'s',kn2:'s'},
 {n:'السَّماءُ',a:'السَّماءَ',kn:'صافِيَةٌ',ka:'صافِيَةً',en:'the sky',pen:'clear',g:'f',pl:0,num:'s',kn2:'s'},
 {n:'الْأَسْعارُ',a:'الْأَسْعارَ',kn:'مُرْتَفِعَةٌ',ka:'مُرْتَفِعَةً',en:'prices',pen:'high',g:'f',pl:1,num:'nh',kn2:'s'},
 {n:'الْعُمّالُ',a:'الْعُمّالَ',kn:'مَشْغُولُونَ',ka:'مَشْغُولِينَ',en:'the workers',pen:'busy',g:'m',pl:1,num:'s',kn2:'pm'},
 {n:'الْبَحْرُ',a:'الْبَحْرَ',kn:'أَزْرَقُ',ka:'أَزْرَقَ',en:'the sea',pen:'blue',g:'m',pl:0,num:'s',kn2:'s',dip:1},
 {n:'الْمُدِيرُ',a:'الْمُدِيرَ',kn:'غاضِبٌ',ka:'غاضِبًا',en:'the manager',pen:'angry',g:'m',pl:0,num:'s',kn2:'s'},
 {n:'الْغُرْفَةُ',a:'الْغُرْفَةَ',kn:'نَظِيفَةٌ',ka:'نَظِيفَةً',en:'the room',pen:'clean',g:'f',pl:0,num:'s',kn2:'s'}];
// the sisters of كانَ: masc., fem., English (sing., plural), present (for tense notes)
NH.KANA=[
 {m:'كانَ',f:'كانَتْ',en:['was','were']},
 {m:'أَصْبَحَ',f:'أَصْبَحَتْ',en:['became','became']},
 {m:'صارَ',f:'صارَتْ',en:['became','became']},
 {m:'ظَلَّ',f:'ظَلَّتْ',en:['remained','remained']},
 {m:'لَيْسَ',f:'لَيْسَتْ',en:['is not','are not']},
 {m:'ما زالَ',f:'ما زالَتْ',en:['is still','are still']}];
// إِنَّ وَأَخَواتُها with English frames
NH.INNA=[
 {p:'إِنَّ',en:(s,v,p)=>`Indeed, ${s} ${v} ${p}.`},
 {p:'لَعَلَّ',en:(s,v,p)=>`Perhaps ${s} ${v} ${p}.`},
 {p:'لَيْتَ',en:(s,v,p)=>`If only ${s} ${v==='is'?'were':'were'} ${p}!`},
 {p:'كَأَنَّ',en:(s,v,p)=>`It is as if ${s} ${v} ${p}.`}];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
NH.cap=cap;
NH.verbFor=(k,s)=>VB.wasl(N(s.g==='f'?k.f:k.m)+' '+s.n).split(' ').slice(0,-1).join(' ');   // كانَتْ → كانَتِ before الـ
NH.kana=(k,s)=>VB.wasl(N((s.g==='f'?k.f:k.m)+' '+s.n+' '+s.ka));
NH.kanaEn=(k,s)=>`${cap(s.en)} ${k.en[s.pl?1:0]} ${s.pen}.`;
NH.inna=(p,s)=>N(p.p+' '+s.a+' '+s.kn);
NH.nom=s=>N(s.n+' '+s.kn);
NH.nomEn=s=>`${cap(s.en)} ${s.pl?'are':'is'} ${s.pen}.`;
const N=x=>x.normalize('NFC');
// لَيْسَ conjugated
NH.LAYSA={ana:'لَسْتُ',nahnu:'لَسْنا',anta:'لَسْتَ',anti:'لَسْتِ',antuma:'لَسْتُما',antum:'لَسْتُمْ',antunna:'لَسْتُنَّ',huwa:'لَيْسَ',hiya:'لَيْسَتْ',humam:'لَيْسا',humaf:'لَيْسَتا',hum:'لَيْسُوا',hunna:'لَسْنَ'};
// pronoun objects of إِنَّ (إِنَّنِي / إِنِّي etc.)
NH.INNA_PRON={ana:['إِنَّنِي','إِنِّي'],nahnu:['إِنَّنا','إِنّا'],anta:['إِنَّكَ'],anti:['إِنَّكِ'],antum:['إِنَّكُمْ'],huwa:['إِنَّهُ'],hiya:['إِنَّها'],hum:['إِنَّهُمْ'],hunna:['إِنَّهُنَّ']};
window.NH=NH;
})();
