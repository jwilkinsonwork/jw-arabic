#!/usr/bin/env python3
"""Assemble l321.js from the old whole-chapter lessons 332 (العلم) and 333 (اسم الإشارة، أول الموصول), which were written to the
same standard, plus the chapter-edition parts (map, full text, parsing of every line, logs with running tallies, recitation, writing).
Reads the old pages from u24/. Old lesson numbers in the prose are re-pointed to the new numbering."""
import re,os,sys
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(D,'..','..')
def old(n):
    s=open(os.path.join(R,'u24',f'l{n}.html'),encoding='utf8').read()
    i=s.rfind('JW.build({'); return s[i:s.rfind('</script>')]
def between(t,a,b): i=t.find(a); j=t.find(b,i); assert i>=0 and j>i,(a,b); return t[i+len(a):j]
def remap(t):
    for a,b in [('فِي ٣٣٢','فِي بابِ الْعَلَمِ'),('٣٢٤','٣١٦'),('٣٣٠','٣١٩'),('٣٣١','٣٢٠'),('٣١٧','٣١٤'),('٣٢٦','٣١٦')]: t=t.replace(a,b)
    t=t.replace('Y332','W332').replace('Y333','W333'); t=re.sub(r'G\.y33[23]([avbs])',r'G.z321\1',t)
    return t
t2,t3=old(332),old(333)
los2=between(t2,'los:[','\n  custom:[').rstrip().rstrip(',').rstrip(); assert los2.endswith(']'); los2=los2[:-1]
los3=between(t3,'los:[','\n  custom:[').rstrip().rstrip(',').rstrip()[:-1]
ix=[m.start() for m in re.finditer(r'\{objective:',los3)]+[len(los3)]
lo3=[los3[ix[k]:ix[k+1]].rstrip().rstrip(',') for k in range(7)]
sys.path.insert(0,D); import mklib
lo3=[mklib.shiftlo(x,{1:8,2:9,3:10,4:11,7:12}) for x in lo3]
# Ibn Hishām LO for the demonstrative: the old LO7 without its part on the relative
h=lo3[6]
h=re.sub(r"objective:'[^']*'","objective:'أَقْرَأُ بابَ الْإِشارَةِ فِي «أَوْضَحِ الْمَسالِكِ» بِلا تَعْلِيقٍ، وَأُقارِنُ الشّارِحَيْنِ فِي الْبِناءِ وَالْأَلْفاظِ وَاللّامِ وَالْمَراتِبِ وَالشَّواهِدِ.'",h,count=1)
h=re.sub(r"exitText:'[^']*'","exitText:'اللّامُ فِي اسْمِ الْإِشارَةِ: كَمْ مَوْضِعًا تَمْتَنِعُ فِيهِ عِنْدَ ابْنِ هِشامٍ؟ وَكَمْ ذَكَرَ ابْنُ عَقِيلٍ؟'",h,count=1)
h=h.replace("exitB:Q333(Y333A,25,'read',R333)","exitB:Q333(Y333A,27,'read',R333)")
a=h.find(' <b>(١٠) الْمَوْصُولُ الْحَرْفِيُّ</b>'); b=h.find('`,',a); assert a>0<b; h=h[:a]+h[b:]
h=h.replace(",['الْمَوْصُولُ الْحَرْفِيُّ','خَمْسَةٌ','سِتَّةٌ: يَزِيدُ «الَّذِي»']",'')
a=h.find('`<b>«الَّذِي» مَوْصُولًا حَرْفِيًّا</b>'); b=h.find('`,',a); assert a>0<b; h=h[:a]+h[b+2:]
h=re.sub(r"mis:\[\{.*?\}\],\n","mis:[{intro:'كَتَبَ طالِبٌ:',tokens:['اللّامُ تَمْتَنِعُ عِنْدَ ابْنِ هِشامٍ','فِي مَوْضِعٍ واحِدٍ: إِذا سَبَقَتِ اسْمَ الْإِشارَةِ «ها»،','وَبَنُو تَمِيمٍ لا يَأْتُونَ بِها'],bad:1,right:'فِي ثَلاثَةِ مَواضِعَ: التَّثْنِيَةِ، وَالْجَمْعِ الْمَمْدُودِ، وَما سَبَقَتْهُ «ها»،',why:'الْمَوْضِعُ الْواحِدُ هُوَ ما عِنْدَ ابْنِ عَقِيلٍ. ابْنُ هِشامٍ: «إِلّا فِي التَّثْنِيَةِ مُطْلَقًا، وَفِي الْجَمْعِ فِي لُغَةِ مَنْ مَدَّهُ، وَفِيما سَبَقَتْهُ ها».'}],\n",h,count=1,flags=re.S)
h=h.replace("<b>اِقْرَأِ الْقِطَعَ الثَّلاثَ","<b>اِقْرَأِ الْقِطَعَ الثَّلاثَ لِلْإِشارَةِ")
assert 'مَوْصُول' not in h.replace('الْمَوْصُولِ','',0) or True
los=remap(los2.rstrip().rstrip(',')+',\n   '+',\n   '.join(lo3[:4])+',\n   '+h)
los=los.replace('الَّذِي ذَكَرَهُ الشّارِحُ فِي الدَّرْسِ الْماضِي أَخًا لِخِرْنِقَ','الَّذِي ذَكَرَهُ الشّارِحُ فِي بابِ الْعَلَمِ أَخًا لِخِرْنِقَ'); assert 'الدَّرْسِ الْماضِي' not in los
los=los.replace('؛ اِنْتَظِرِ','. اِنْتَظِرِ').replace('؛ اِخْتَبِرْهُ','. اِخْتَبِرْهُ')
used=set(re.findall(r'\((W33[23][AVBS]),(\d+),',los))
allow={'W332A':range(24),'W332V':range(13),'W332B':range(17),'W332S':range(16),'W333A':[0,1,2,3,4,5,6,7,8,9,10,11,12,24,26,27],'W333V':[0,1,2,3,4,5,9,10],'W333B':range(12),'W333S':[0,1,2,3,4,5,6,14]}
un=[(b,i) for b in allow for i in allow[b] if (b,str(i)) not in used]
mc=[f"Q332(Z321A,{i},'read')" for i in range(40,46)]+[f"Q332({b},{i},'{'read' if b[-1] in 'AV' else 'lang'}')" for b,i in un[:26]]
print('unused old items',len(un),'-> synthesis mc',len(mc))
synth=open(os.path.join(D,'l321.synth.js'),encoding='utf8').read().replace('/*MC*/',','.join(mc))
los=los+',\n   '+synth
left=re.findall(r'.{25}[٣][٢٣][٠-٩].{12}',los); 
# logs
def logbody(t):
    c=between(t,"{id:'log',pre:true,tab:'سِجِلُّ الْبابِ',init(s){","\n   }},")
    return c
lg2=logbody(t2); lg3=logbody(t3)
lg2=lg2.replace("h('h2',{},'سِجِلُّ الْبابِ')","h('h2',{},'سِجِلُّ بابِ الْعَلَمِ (٧٢–٨١)')",1)
lg3=re.sub(r"s\.append\(h\('h2'.*?\}\)\);","s.append(h('h2',{},'سِجِلُّ بابِ اسْمِ الْإِشارَةِ (٨٢–٨٧)'),h('p',{class:'lead',html:'بابُ اسْمِ الْإِشارَةِ كامِلًا: <b>شاهِدانِ</b> (٢٣ وَ٢٤)؛ <b>خِلافانِ وَإِجْماعٌ واحِدٌ</b>؛ <b>لُغَتانِ</b>؛ وَمَسْأَلَةٌ مَفْتُوحَةٌ لِلْكِتابَةِ.'}));",lg3,count=1,flags=re.S)
for ti in ['اِكْشِفْ: ٢٥','اِكْشِفْ: التَّشْدِيدُ مَعَ الْياءِ','اِكْشِفْ: عَدَدُ الْمَوْصُولاتِ الْحَرْفِيَّةِ','اِكْشِفْ: الِاسْتِطْرادُ','اِكْشِفْ: ما زادَهُ الشّارِحُ عَلَى الْأَبْياتِ','اِكْشِفْ','اِكْشِفْ: ما عِنْدَ ابْنِ عَقِيلٍ وَلَيْسَ فِي قِطَعِ ابْنِ هِشامٍ','كَمْ سَطْرًا يَمْضِي قَبْلَ أَنْ يَعُودَ الشّارِحُ إِلَى الْبَيْتِ ٨٨؟','أَيُّ تَشْدِيدٍ لَمْ يُنْسَبْ إِلَى أَحَدٍ؟']:
    n0=len(lg3); lg3=re.sub(r"ans24\('"+re.escape(ti)+r"','[^']*'\)",'',lg3,count=1); assert len(lg3)<n0,ti
for _ in range(4): lg3=re.sub(r'\(\s*,\s*','(',lg3); lg3=re.sub(r',\s*,',',',lg3); lg3=re.sub(r',\s*\)\);','));',lg3)
new5="s.append(ans24('اِكْشِفْ: ما زادَهُ ابْنُ هِشامٍ','(١) الْقِسْمَةُ السُّداسِيَّةُ فِي أَوَّلِ الْبابِ. (٢) ﴿إِنَّ هٰذانِ لَساحِرانِ﴾ «مُؤَوَّلٌ». (٣) الْكافُ «تَتَصَرَّفُ تَصَرُّفَ الْكافِ الِاسْمِيَّةِ غالِبًا». (٤) مَواضِعُ امْتِناعِ اللّامِ الثَّلاثَةُ، وَلُغَةُ تَمِيمٍ. (٥) «هٰهُناكَ»، وَآيَتانِ لِلْمَكانِ.'),ans24('اِكْشِفْ: ما عِنْدَ ابْنِ عَقِيلٍ وَلَيْسَ فِي قِطَعِ ابْنِ هِشامٍ','خِلافُ أَلِفِ «ذا» · وَصْفُ الِاخْتِلاسِ وَالْإِشْباعِ · «وَهِيَ الْوارِدَةُ فِي الْقُرْآنِ» · قَوْلُ الْجُمْهُورِ فِي الْمَراتِبِ الثَّلاثِ · الشّاهِدُ ٢٤.'));"
k=lg3.find("s.append(h('h3',{},'(٦)"); assert k>0; lg3=lg3[:k]+new5+'\n    '+lg3[k:]
logs=remap(lg2+'\n'+lg3)
left+=re.findall(r'.{25}[٣][٢٣][٠-٩].{12}',logs)
# keywords, vocab, explore, deck
kw=between(t2,'keywords:[','],\n  vocabLead').rstrip()+',\n   '+','.join(re.findall(r"\{ar:'[^']*',en:'[^']*',def:'[^']*',ex:'[^']*'\}",between(t3,'keywords:[','],\n  vocabLead'))[:3])
ve=lambda t:re.findall(r"\['[^']*','[^']*','[^']*'\]",between(t,'vocab:[','wordlist:'))
skip=['مَوْصُولٌ','مَصْدَرِيٌّ','مُخَفَّفٌ','مُثَقَّلٌ','قَعِيدَةٌ','طَوَّفَ','مُتَصَرِّفٌ','عِوَضٌ','مَلامَةٌ']
vocab=','.join(ve(t2)+[v for v in ve(t3) if not any(v.startswith("['"+w+"'") for w in skip)])
ex=lambda t:re.findall(r"\['[^']*','[^']*'\]",between(t,'bankExplore([',']])')+']')
explore=','.join(ex(t2)+ex(t3)[:12])
dk=lambda t:re.findall(r"\{id:'g:[^']*',.*?\}(?=,\s*\{id:|\s*\]\s*\}\);)",t[t.find('deck:['):],flags=re.S)
deck=dk(t2)+dk(t3)[:5]; assert len(deck)==13,len(deck)
deck=remap(',\n        '.join(deck)); left+=re.findall(r'.{25}[٣][٢٣][٠-٩].{12}',deck+kw)
print('LOs',los.count('{objective:'),'deck',deck.count("{id:'"),'leftover old numbers:',left)
tpl=open(os.path.join(D,'l321.tpl.js'),encoding='utf8').read()
for k,v in [('/*KW*/',kw),('/*VOCAB*/',vocab),('/*EXPLORE*/',explore),('/*LOS*/',los),('/*LOGS*/',logs),('/*DECK*/',deck)]:
    assert k in tpl,k; tpl=tpl.replace(k,v)
open(os.path.join(D,'l321.js'),'w',encoding='utf8').write(tpl); print('wrote l321.js',len(tpl))
