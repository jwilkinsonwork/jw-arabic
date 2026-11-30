/* JW Arabic · question generators shared by the derived-form lessons (Units 7–8) · © J. Wilkinson 2026 · All rights reserved
   FKIT(form, {obj, pairs}) returns generators for one form. obj: {root: [object, English]}; pairs: [[Form I, en, derived, en], …] */
(function(){
'use strict';
const {ar,pick,shuffle}=JW;const V=VB;
const fix=s=>V.wasl(s.normalize('NFC'));const cap=V.cap;
const third=k=>k==='huwa'||k==='hiya';
const ans=(f,k)=>[f,fix(V.P[k].ar+' '+f)];
const WHO={anta:'لِرَجُلٍ',anti:'لِامْرَأَةٍ',antum:'لِمَجْمُوعَةٍ مِنَ الرِّجالِ'};
window.FKIT=function(F,o={}){
  const L=FM.of(F),OBJ=o.obj||{},PAIRS=o.pairs||[],T=L.filter(v=>OBJ[v.r]);
  const K=o.persons||['ana','nahnu','anta','anti','huwa','hiya','hum','antum'];
  const base=v=>v.en[0].split(';')[0],pastEn=v=>v.en[1].split(';')[0];
  const objStr=v=>OBJ[v.r]?OBJ[v.r]:null;
  const sent=(v,k,vf)=>{const ob=objStr(v);return fix(vf+(ob?' '+ob[0]:''))};
  const enTail=v=>objStr(v)?' '+objStr(v)[1]:'';
  const G={
    past(){const v=pick(L),k=pick([...K,'hunna']);const f=FM.past(v,k);return{type:'type',prompt:`صَرِّفْ ${ar(v.p,'sm')} مَعَ ${ar(V.P[k].ar,'sm')} فِي الْماضِي.`,answers:ans(f,k),hint:'نِهاياتُ الْماضِي كَما فِي فَعَلَ.',explain:`${ar(f,'sm')}.`+JW.irab(f,'madi',{k}),cat:'f'+F}},
    pres(){const v=pick(L),k=pick([...K,'hunna','antuma']);const f=FM.pres(v,k);return{type:'type',prompt:`صَرِّفْ ${ar(v.p,'sm')} مَعَ ${ar(V.P[k].ar,'sm')} فِي الْمُضارِعِ.`,answers:ans(f,k),hint:`عَلَى وَزْنِ ${FM.SPEC[F].pres}.`,explain:`${ar(f,'sm')}.`+JW.irab(f,'mudari',{k}),cat:'f'+F}},
    trPast(){const v=pick(T.length?T:L),k=pick(K);const f=sent(v,k,FM.past(v,k));return{type:'type',prompt:`تَرْجِمْ: <b>${cap(V.P[k].en)} ${pastEn(v)}${enTail(v)}.</b>`,answers:ans(f,k),hint:ar(v.p,'sm'),explain:`${ar(f,'sm')}.`+JW.irab(FM.past(v,k),'madi',{k}),cat:'f'+F}},
    trPres(){const v=pick(T.length?T:L),k=pick(K);const neg=pick(['','lam','lan']);const vf=neg==='lam'?FM.juss(v,k):neg==='lan'?FM.subj(v,k):FM.pres(v,k);
      const f=fix((neg==='lam'?'لَمْ ':neg==='lan'?'لَنْ ':'')+sent(v,k,vf));const b=base(v);const enV=neg==='lam'?'did not '+b:neg==='lan'?'will not '+b:third(k)?FM.en3(b):b;
      return{type:'type',prompt:`تَرْجِمْ: <b>${cap(V.P[k].en)} ${enV}${enTail(v)}.</b>`,answers:ans(f,k),hint:ar(v.i,'sm'),explain:`${ar(f,'sm')}.`+(neg?JW.irab(vf,neg==='lam'?'majzum':'mansub',{by:neg==='lam'?'لَمْ':'لَنْ',k}):JW.irab(vf,'mudari',{k})),cat:'f'+F}},
    imp(){const v=pick(o.impR?L.filter(x=>o.impR.includes(x.r)):L),k=pick(o.impK||['anta','anti','antum']);const f=FM.imp(v,k);const full=sent(v,k,f);return{type:'type',prompt:`قُلْ ${WHO[k]}: <b>${cap(base(v))}${enTail(v)}!</b>`,answers:[full],hint:'الْمَجْزُومُ بِلا حَرْفِ الْمُضارَعَةِ، وَهَمْزَةُ وَصْلٍ إِذا بَدَأَ بِساكِنٍ.',explain:`${ar(full,'sm')}.`+JW.irab(f,'amr',{k}),cat:'f'+F}},
    make(){const p=pick(PAIRS);return{type:'type',prompt:`اُكْتُبْ ${ar(p[0],'sm')} عَلَى وَزْنِ ${ar(FM.SPEC[F].pat,'sm')}.`,answers:[p[2]],explain:`${ar(p[0],'sm')} (${p[1]}) ← ${ar(p[2],'sm')} (${p[3]}).`,cat:'f'+F}},
    mean(){const p=pick(PAIRS);return{type:'mc',arOpts:false,prompt:`${ar(p[0],'sm')}: ${p[1]}. ما مَعْنَى ${ar(p[2],'sm')}؟`,answer:p[3],options:[p[3],...shuffle(PAIRS.filter(x=>x!==p).map(x=>x[3])).slice(0,2),p[1]],explain:`${ar(p[2],'sm')}: ${p[3]}.`,cat:'f'+F}},
    which(){const up=o.upto||F,pool=FM.VERBS.filter(x=>x.f<=up);const v=pick(pool.filter(x=>x.f===F).concat(shuffle(pool.filter(x=>x.f!==F)).slice(0,6)));const right=FM.SPEC[v.f].pat;
      const opts=[right,...shuffle(Object.keys(FM.SPEC).filter(k=>+k<=Math.max(up,5)).map(k=>FM.SPEC[k].pat).filter(p=>p!==right)).slice(0,3)];
      return{type:'mc',prompt:`ما وَزْنُ ${ar(pick([v.p,v.i]),'sm')}؟`,answer:right,options:opts,explain:`${ar(v.p,'sm')}، ${ar(v.i,'sm')}: ${ar(right,'sm')} (${FM.ROMAN[v.f]}).`,cat:'f'+F}}
  };
  return{G,L,T};
};
/* MKIT(forms): verbal nouns and participles across forms. Uses only the forms CAMeL confirms (FM.ok). */
const SUN='تثدذرزسشصضطظلن';
const MIN=w=>VB.wasl('مِنْ '+w);   // مِنْ before a verb: مِنْ دَرَّسَ، مِنِ اسْتَخْدَمَ
const defn=(w,c)=>{const b=w.normalize('NFC').replace(/ٌ$/,c);const f=b[0];
  return (f==='ا'?'الِا'+b.slice(2):SUN.includes(f)?'ال'+f+'ّ'+b.slice(1):'الْ'+b).normalize('NFC')};
window.MKIT=function(forms,o={}){
  const pool=FM.VERBS.filter(v=>forms.includes(v.f)),MZ=pool.filter(v=>FM.ok(FM.masdar(v))),AP=pool.filter(v=>FM.ok(FM.ap(v))),PP=pool.filter(v=>FM.pp(v)&&FM.ok(FM.pp(v)));
  const pats=k=>[...new Set(forms.map(f=>FM.SPEC[f][k]))];
  const bare=w=>w.replace(/ٌ$/,'');
  const G={
    mz(){const v=pick(MZ),m=FM.masdar(v);return{type:'type',prompt:`ما مَصْدَرُ ${ar(v.p,'sm')}؟`,answers:[m,bare(m),defn(m,'ُ')],hint:`${FM.SPEC[v.f].pat} ← ${FM.SPEC[v.f].mpat}`,explain:`${ar(m,'sm')}: ${ar(FM.SPEC[v.f].mpat,'sm')}.`,cat:'mz'}},
    mzVerb(){const v=pick(MZ),m=FM.masdar(v);return{type:'type',prompt:`${ar(m,'sm')} مَصْدَرُ أَيِّ فِعْلٍ؟ اُكْتُبِ الْماضِيَ.`,answers:[v.p],hint:`${ar(FM.SPEC[v.f].mpat,'sm')} ← ${ar(FM.SPEC[v.f].pat,'sm')}`,explain:`${ar(v.p,'sm')}، ${ar(v.i,'sm')}، ${ar(m,'sm')}.`,cat:'mz'}},
    mzPat(){const v=pick(MZ),m=FM.masdar(v),right=FM.SPEC[v.f].mpat;const P=pats('mpat');return{type:'mc',prompt:`عَلَى أَيِّ وَزْنٍ ${ar(m,'sm')}؟`,answer:right,options:[right,...shuffle(P.filter(x=>x!==right)).slice(0,3)],explain:`${ar(m,'sm')} مَصْدَرُ ${ar(v.p,'sm')} (${FM.ROMAN[v.f]}).`,cat:'mz'}},
    ap(){const v=pick(AP),a=FM.ap(v);return{type:'type',prompt:`ما اسْمُ الْفاعِلِ ${ar(MIN(v.p),'sm')}؟`,answers:[a,bare(a)],hint:'مُـ + الْمُضارِعُ بِكَسْرِ ما قَبْلَ الْآخِرِ.',explain:`${ar(v.i,'sm')} ← ${ar(a,'sm')}.`,cat:'ap'}},
    pp(){const v=pick(PP),a=FM.pp(v);return{type:'type',prompt:`ما اسْمُ الْمَفْعُولِ ${ar(MIN(v.p),'sm')}؟`,answers:[a,bare(a)],hint:'مُـ + الْمُضارِعُ بِفَتْحِ ما قَبْلَ الْآخِرِ.',explain:`${ar(v.i,'sm')} ← ${ar(a,'sm')}.`,cat:'pp'}},
    apOrPp(){const both=pool.filter(v=>FM.ok(FM.ap(v))&&FM.pp(v)&&FM.ok(FM.pp(v)));const v=pick(both);const isA=Math.random()<.5;const w=isA?FM.ap(v):FM.pp(v);
      return{type:'mc',prompt:`${ar(w,'sm')}: اسْمُ فاعِلٍ أَمِ اسْمُ مَفْعُولٍ؟`,answer:isA?'اسْمُ فاعِلٍ':'اسْمُ مَفْعُولٍ',options:['اسْمُ فاعِلٍ','اسْمُ مَفْعُولٍ','مَصْدَرٌ'],explain:`${ar(w,'sm')}: ما قَبْلَ الْآخِرِ ${isA?'مَكْسُورٌ ← فاعِلٌ':'مَفْتُوحٌ ← مَفْعُولٌ'}.`,cat:isA?'ap':'pp'}}
  };
  return{G,MZ,AP,PP,defn};
};
})();
