#!/usr/bin/env python3
"""Assemble l322.js (Alfiyya 88–95, الموصول ١) from the old lessons 333 (LOs 5–6: lines 88–90) and 334 (whole: lines 91–95 + Ibn Hishām),
re-pointed to the new numbering, plus l322.tpl.js (map, full text, parsing, log tallies, recitation, writing) and l322.synth.js."""
import re,json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
strip=lambda s:re.sub('[\u064b-\u0652\u0670]','',s)
PH=[('الْفَصِيحُ مَعَ «لَعَلَّ» (٣٣١)','الْفَصِيحُ مَعَ «لَعَلَّ» (٣٢٠)'),('كَاخْتِبارِ الِاسْتِتارِ فِي ٣٣٠','كَاخْتِبارِ الِاسْتِتارِ فِي ٣١٩'),('فِي ٣٢٣ تَعَلَّمْتَ','فِي ٣١٦ تَعَلَّمْتَ'),('كَالشّاهِدِ ٢١ فِي ٣٣١','كَالشّاهِدِ ٢١ فِي ٣٢٠'),
 ('فِي ٣٣٣: «وَهٰذا لا خِلافَ فِيهِ»','فِي ٣٢١: «وَهٰذا لا خِلافَ فِيهِ»'),('فِي ٣٣٣ عَدَّ الشّارِحُ','فِي شَرْحِ الْبَيْتِ ٨٨ عَدَّ الشّارِحُ'),('وَمَرَّةً فِي ٣٣١','وَمَرَّةً فِي ٣٢٠'),
 ('يُجِيبُ عَنْ سُؤالِ ٣٣٣.','يُجِيبُ عَنْ سُؤالِ الْهَدَفِ ٢.'),('الدَّرْسُ ٣٣٢ عَلَّمَكَ','الدَّرْسُ ٣٢١ عَلَّمَكَ'),(' أَوْ فِي ٣٣٣)؟',')؟'),('اسْمَ إِشارَةٍ فِي ٣٣٣','اسْمَ إِشارَةٍ فِي ٣٢١'),
 ('وَالْمُثَنَّى (٣٣٣)','وَالْمُثَنَّى (الْهَدَفُ ٢)'),('(٣٣٣: «أَعْنِي','(شَرْحُ ٨٨: «أَعْنِي'),('تَتِمَّةُ ٣٣٣','تَتِمَّةُ ما فِي (أ)'),('(٤) تَصْحِيحُ سِجِلِّ ٣٣٣','(٤) تَصْحِيحُ ما سَجَّلْتَهُ فِي (أ)'),
 ('؛ اِ','. اِ'),('؛ اُ','. اُ')]
def remap(t):
    for a,b in PH: t=t.replace(a,b)
    t=re.sub(r'([\u0621-\u064a])(?:\u064e\u0651|\u0651\u064e)\u0627(?![\u064b])',lambda x:x.group(1)+'\u0651\u0627',t)  # no fatha before alif
    t=t.replace('Y333','V333').replace('Y334','V334'); t=re.sub(r'G\.y33[34]([avbs])',r'G.z322\1',t)
    return t
t3,t4=m.old(333),m.old(334)
L3,L4=m.los(t3),m.los(t4)
h=L4[6]
# Ibn Hishām: add the opening of his chapter (six ḥarfī relatives), moved here from the old 333 LO7
a=h.find('lead:`'); assert a>0
h=h[:a+6]+'<b>(٠) أَوَّلُ الْبابِ عِنْدَهُ</b>: ${ar(\'وَهُوَ ضَرْبانِ: حَرْفِيٌّ وَاسْمِيٌّ\',\'sm\')}. وَالْحَرْفِيُّ عِنْدَهُ ${ar(\'سِتَّةٌ\',\'sm\')}: يَزِيدُ «الَّذِي» عَلَى خَمْسَةِ ابْنِ عَقِيلٍ. خِلافٌ فِي الْعَدِّ؛ سَجِّلْهُ وَلا تَحْكُمْ فِيهِ مِنْ هٰذا الدَّرْسِ. '+h[a+6:]
los=remap(',\n   '.join(L3[4:6]+[m.shiftlo(x,2) for x in L4[:6]+[h]]))
allow={'V333A':[13,14,15,16,17,18,19,20,21,22,23,25],'V333V':[6,7,8,11,12],'V333B':range(12,20),'V333S':range(7,14),'V334A':range(30),'V334V':range(13),'V334B':range(18),'V334S':range(15)}
un=m.unused(los,allow,'V33[34]')
mc=[f"Q333(Z322A,{i},'read')" for i in (43,45,46)]+m.mcs(un[:27],'Q333')
print('unused old items',len(un),'-> synthesis mc',len(mc))
tx=json.load(open('/tmp/tx.json'))['tx']
seg=tx['aq42'][6]; seg=seg[:seg.index('، مُفْرَدًا')]
def cloze(text,blanks,extra):
    ws=text.split(' '); parts=[]; buf=[]; bl=list(blanks); chips=[]
    for w in ws:
        if bl and strip(w).strip('،.؛:«»')==bl[0]:
            if buf: parts.append("ar('%s','sm')"%' '.join(buf)); buf=[]
            core=w.strip('،.؛:«»'); parts.append("' '"); parts.append("{a:'%s'}"%core); chips.append(core)
            tail=w[w.index(core)+len(core):]
            parts.append("' '" if not tail else "ar('%s','sm')"%tail); 
            if tail: parts.append("' '")
            bl.pop(0)
        else: buf.append(w)
    if buf: parts.append("ar('%s','sm')"%' '.join(buf))
    assert not bl,bl
    while parts and parts[-1]=="' '": parts.pop()
    return '{parts:['+','.join(parts)+'],chips:['+','.join("'%s'"%c for c in chips+extra)+']}'
cz=cloze(seg,['طيئ','موصولة','وأشهر','واحد'],['هُذَيْلٍ','وَأَفْصَحُ','مَبْنِيَّةً'])
synth=open(os.path.join(m.D,'l322.synth.js'),encoding='utf8').read().replace('/*MC*/',','.join(mc)).replace('/*CLOZE*/',cz)
los=los+',\n   '+synth
# logs
lg3,lg4=m.logbody(t3),m.logbody(t4)
A="s.append(h('h2',{},'سِجِلُّ الْقِسْمِ الْأَوَّلِ مِنْ بابِ الْمَوْصُولِ (٨٨–٩٥)'),h('p',{class:'lead',html:'<b>خَمْسَةُ شَواهِدَ مُرَقَّمَةٌ</b> (٢٥–٢٩) وَبَيْتانِ بِلا رَقْمٍ؛ <b>خَمْسُ مَسائِلِ خِلافٍ وَاتِّفاقٌ</b>؛ <b>لُغاتُ قَبائِلَ</b>؛ <b>اسْتِطْرادٌ واحِدٌ</b>؛ وَ<b>تَصْحِيحٌ</b> لِما تُسَجِّلُهُ فِي (أ) بَعْدَ قِراءَةِ ابْنِ هِشامٍ. اُكْتُبْ ثُمَّ اكْشِفْ.'}));\n    s.append(h('h3',{},'(أ) مِنْ شَرْحِ ٨٨–٩٠'));\n    "
A+=m.keep(lg3,['اِكْشِفْ: ٢٥','اِكْشِفْ: التَّشْدِيدُ مَعَ الْياءِ','اِكْشِفْ: عَدَدُ الْمَوْصُولاتِ الْحَرْفِيَّةِ','اِكْشِفْ: الِاسْتِطْرادُ'])[:-2]
A+=",\n     ans24('اِكْشِفْ: ما زادَهُ الشّارِحُ عَلَى الْأَبْياتِ ٨٨–٩٠','الْمَوْصُولاتُ الْحَرْفِيَّةُ · الْقِراءَتانِ · نِسْبَةُ التَّشْدِيدِ مَعَ الْياءِ إِلَى الْكُوفِيِّينَ · تَعْيِينُ الْمَحْذُوفِ الَّذِي عُوِّضَ عَنْهُ.'),\n     "
k=[x for x in re.findall(r"ans24\('([^']*)','[^']*'\)",lg3) if x.startswith('كَمْ سَطْرًا') or x.startswith('أَيُّ تَشْدِيدٍ')]; assert len(k)==2,k
A+=m.keep(lg3,k)[len('s.append('):]
B=re.sub(r"s\.append\(h\('h2'.*?\}\)\);","s.append(h('h3',{},'(ب) مِنْ شَرْحِ ٩١–٩٥ وَمِنِ ابْنِ هِشامٍ'));",lg4,count=1,flags=re.S)
assert B!=lg4
logs=remap(A+'\n'+B)
kw=','.join(m.keywords(t3)[3:]+m.keywords(t4))
relv=['مَوْصُولٌ','مَصْدَرِيٌّ','مُخَفَّفٌ','مُثَقَّلٌ','قَعِيدَةٌ','طَوَّفَ','مُتَصَرِّفٌ','عِوَضٌ','مَلامَةٌ']
vocab=','.join([v for v in m.vocab(t3) if any(v.startswith("['"+w+"'") for w in relv)]+m.vocab(t4))
explore=','.join(m.explore(t3)[12:]+m.explore(t4))
deck=m.deck(t3)[5:]+m.deck(t4); assert len(deck)==11,len(deck)
deck=remap(',\n        '.join(deck)); kw=remap(kw)
left=[x for part in (los,logs,deck,kw,vocab,explore) for x in m.oldnums(part)]
print('LOs',los.count('{objective:'),'leftover numbers to review:'); [print('  ',x.replace('\n',' ')) for x in left]
for k in tx:
    if k.startswith('aq') and 20<=int(k[2:])<=43 and re.search('الْبَصْرِيِّ|الْكُوفِيِّ',' '.join(tx[k])): print('Basran/Kufan mention in',k)
m.fill('l322.tpl.js','l322.js',{'/*KW*/':kw,'/*VOCAB*/':vocab,'/*EXPLORE*/':explore,'/*LOS*/':los,'/*LOGS*/':logs,'/*DECK*/':deck})
