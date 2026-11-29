/* JW Arabic numbers · © J. Wilkinson 2026 · All rights reserved
   Cardinals 1–100 with gender polarity and case, ordinals, counted nouns. Every form is checked against
   the CAMeL Tools MSA analyser before publishing. */
(function(){
'use strict';
const nfc=s=>s.normalize('NFC');
const NUM={};
// counting words (no noun): the forms used for counting aloud
NUM.COUNT=['','واحِدٌ','اثْنانِ','ثَلاثَةٌ','أَرْبَعَةٌ','خَمْسَةٌ','سِتَّةٌ','سَبْعَةٌ','ثَمانِيَةٌ','تِسْعَةٌ','عَشَرَةٌ'];
NUM.EN=['','one','two','three','four','five','six','seven','eight','nine','ten'];
// 3–10 stems: m = with a masculine noun (takes ة), f = with a feminine noun (no ة)
const ST={3:['ثَلاثَة','ثَلاث'],4:['أَرْبَعَة','أَرْبَع'],5:['خَمْسَة','خَمْس'],6:['سِتَّة','سِتّ'],7:['سَبْعَة','سَبْع'],8:['ثَمانِيَة','ثَمانِي'],9:['تِسْعَة','تِسْع'],10:['عَشَرَة','عَشْر']};
NUM.ST=ST;
const V={raf:'ُ',nasb:'َ',jarr:'ِ'};
// 3–10 as مُضافٌ, by case; counted noun gender g ('m'|'f')
NUM.head=(n,g,c)=>{const s=ST[n][g==='m'?0:1];if(n===8&&g==='f')return c==='nasb'?'ثَمانِيَ':'ثَمانِي';return nfc(s+V[c])};
// counted nouns: s singular, g gender of the singular, p plural (genitive, indefinite), en
NUM.NOUNS=[
 {s:'كِتابٌ',g:'m',p:'كُتُبٍ',en:['book','books']},{s:'قَلَمٌ',g:'m',p:'أَقْلامٍ',en:['pen','pens']},{s:'بَيْتٌ',g:'m',p:'بُيُوتٍ',en:['house','houses']},
 {s:'يَوْمٌ',g:'m',p:'أَيّامٍ',en:['day','days']},{s:'شَهْرٌ',g:'m',p:'أَشْهُرٍ',en:['month','months']},{s:'طِفْلٌ',g:'m',p:'أَطْفالٍ',en:['child','children']},
 {s:'وَلَدٌ',g:'m',p:'أَوْلادٍ',en:['boy','boys']},{s:'مَكْتَبٌ',g:'m',p:'مَكاتِبَ',en:['office','offices']},{s:'طالِبٌ',g:'m',p:'طُلّابٍ',en:['student','students']},
 {s:'مُهَنْدِسٌ',g:'m',p:'مُهَنْدِسِينَ',en:['engineer','engineers']},
 {s:'سَيّارَةٌ',g:'f',p:'سَيّاراتٍ',en:['car','cars']},{s:'مَكْتَبَةٌ',g:'f',p:'مَكْتَباتٍ',en:['library','libraries']},{s:'ساعَةٌ',g:'f',p:'ساعاتٍ',en:['hour','hours']},
 {s:'سَنَةٌ',g:'f',p:'سَنَواتٍ',en:['year','years']},{s:'أُخْتٌ',g:'f',p:'أَخَواتٍ',en:['sister','sisters']},{s:'بِنْتٌ',g:'f',p:'بَناتٍ',en:['girl','girls']},
 {s:'مَدْرَسَةٌ',g:'f',p:'مَدارِسَ',en:['school','schools']},{s:'رِسالَةٌ',g:'f',p:'رَسائِلَ',en:['letter','letters']},{s:'غُرْفَةٌ',g:'f',p:'غُرَفٍ',en:['room','rooms']},
 {s:'مُهَنْدِسَةٌ',g:'f',p:'مُهَنْدِساتٍ',en:['engineer (f.)','engineers (f.)']}];
NUM.phrase=(n,N,c='raf')=>nfc(NUM.head(n,N.g,c)+' '+N.p);
// 1 and 2 follow the noun as adjectives
const ONE={m:{raf:'واحِدٌ',nasb:'واحِدًا',jarr:'واحِدٍ'},f:{raf:'واحِدَةٌ',nasb:'واحِدَةً',jarr:'واحِدَةٍ'}};
const TWO={m:{raf:'اثْنانِ',nasb:'اثْنَيْنِ',jarr:'اثْنَيْنِ'},f:{raf:'اثْنَتانِ',nasb:'اثْنَتَيْنِ',jarr:'اثْنَتَيْنِ'}};
NUM.ONE=ONE;NUM.TWO=TWO;
// singular / dual of a counted noun (indefinite)
const sgInd=(s,c)=>{const st=s.replace(/ٌ$/,'');return nfc(c==='raf'?s:c==='nasb'?(/ة$/.test(st)?st+'ً':st+'ًا'):st+'ٍ')};
const duInd=(s,c)=>{const st=s.replace(/ٌ$/,'').replace(/ة$/,'ت');return nfc(st+(c==='raf'?'انِ':'َيْنِ'))};
NUM.sgInd=sgInd;NUM.duInd=duInd;
NUM.oneTwo=(n,N,c='raf')=>n===1?nfc(sgInd(N.s,c)+' '+ONE[N.g][c]):nfc(duInd(N.s,c)+' '+TWO[N.g][c]);
// 11–99 with an accusative singular noun (التَّمْيِيزُ). g = gender of the counted noun. c = case of the number.
const TENS=['','','عِشْر','ثَلاث','أَرْبَع','خَمْس','سِتّ','سَبْع','ثَمان','تِسْع'];
const UNIT_M={1:{raf:'واحِدٌ',nasb:'واحِدًا',jarr:'واحِدٍ'},2:{raf:'اثْنانِ',nasb:'اثْنَيْنِ',jarr:'اثْنَيْنِ'}};
const UNIT_F={1:{raf:'إِحْدَى',nasb:'إِحْدَى',jarr:'إِحْدَى'},2:{raf:'اثْنَتانِ',nasb:'اثْنَتَيْنِ',jarr:'اثْنَتَيْنِ'}};
const tanw=(s,c)=>c==='raf'?s+'ٌ':c==='nasb'?(/ة$/.test(s)?s+'ً':s+'ًا'):s+'ٍ';
NUM.card=(n,g,c='raf')=>{
  if(n>=3&&n<=10)return null;
  if(n===11)return g==='m'?'أَحَدَ عَشَرَ':'إِحْدَى عَشْرَةَ';
  if(n===12)return g==='m'?(c==='raf'?'اثْنا عَشَرَ':'اثْنَيْ عَشَرَ'):(c==='raf'?'اثْنَتا عَشْرَةَ':'اثْنَتَيْ عَشْرَةَ');
  if(n>=13&&n<=19){const u=n-10;return nfc(g==='m'?ST[u][0]+'َ عَشَرَ':(u===8?'ثَمانِيَ':ST[u][1]+'َ')+' عَشْرَةَ')}
  const t=Math.floor(n/10),u=n%10;const tens=nfc(TENS[t]+(c==='raf'?'ُونَ':'ِينَ'));
  if(u===0)return tens;
  let unit;if(u<=2)unit=(g==='m'?UNIT_M:UNIT_F)[u][c];else if(u===8&&g==='f')unit=c==='nasb'?'ثَمانِيًا':'ثَمانٍ';else unit=tanw(ST[u][g==='m'?0:1],c);
  return nfc(unit+' وَ'+tens)};
NUM.TENS_EN=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
NUM.TEEN_EN=['ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
NUM.en=n=>n<=10?NUM.EN[n]:n<20?NUM.TEEN_EN[n-10]:NUM.TENS_EN[Math.floor(n/10)]+(n%10?'-'+NUM.EN[n%10]:'');
// ordinals 1–12 (with الـ): m, f
NUM.ORD={1:['الْأَوَّلُ','الْأُولَى'],2:['الثّانِي','الثّانِيَةُ'],3:['الثّالِثُ','الثّالِثَةُ'],4:['الرّابِعُ','الرّابِعَةُ'],5:['الْخامِسُ','الْخامِسَةُ'],6:['السّادِسُ','السّادِسَةُ'],
 7:['السّابِعُ','السّابِعَةُ'],8:['الثّامِنُ','الثّامِنَةُ'],9:['التّاسِعُ','التّاسِعَةُ'],10:['الْعاشِرُ','الْعاشِرَةُ'],11:['الْحادِيَ عَشَرَ','الْحادِيَةَ عَشْرَةَ'],12:['الثّانِيَ عَشَرَ','الثّانِيَةَ عَشْرَةَ']};
NUM.ORD_EN=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
// clock hours use the feminine ordinal, except one o'clock: الْواحِدَةُ
NUM.hour=h=>h===1?'الْواحِدَةُ':NUM.ORD[h][1];
window.NUM=NUM;
})();
