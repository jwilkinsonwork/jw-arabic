#!/usr/bin/env python3
"""Assemble l327.js (Alfiyya 118–124, الابتداء ٢: the predicate). Lines 118–120 from old 341 LOs 4–7, re-pointed; lines 121–124 are new
(l327.new.js: five new objectives on the new transcription alf59–62/aq59–62/ih23–24); plus l327.tpl.js."""
import re,json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
X={'٣٣٥':'٣٢٣','٣٣٦':'٣٢٣','٣٣٧':'٣٢٣','٣٣٩':'٣٢٤','٣٤٠':'٣٢٦'}
PH=[(' (٣٣٨)',''),('(٣٤٠)','(⟦326⟧)'),('فِي ٣٤٠','فِي ⟦326⟧'),('(الدَّرْسُ الْقادِمُ)','(الْهَدَفُ ⟦5⟧)'),('<b>هٰذا النَّقْدُ الصَّرِيحُ الرّابِعُ</b>','<b>هٰذا الِاعْتِراضُ الثّامِنُ فِي حِسابِكَ</b>'),
 ('<b>النَّقْدُ الصَّرِيحُ الرّابِعُ</b>','<b>الِاعْتِراضُ الثّامِنُ</b>'),('سَمّى أَصْحابَ «رَفَعُوا» وَزادَ ثَلاثَةَ مَذاهِبَ · ',''),
 ("Ibn ʿAqīl\\'s fourth open criticism","Ibn ʿAqīl\\'s eighth objection to the poem\\'s wording"),('؛ اِ','. اِ'),('؛ اُ','. اُ')]
def remap(t):
    for a,b in PH: t=t.replace(a,b)
    t=m.nofatha(m.renum(t,X)); t=re.sub(r'⟦(\d+)⟧',lambda k:m.ardig(k.group(1)),t)
    return re.sub(r'G\.y341([avbs])',r'G.z327\1',t.replace('Y341','W341'))
t=m.old(341); L=m.los(t); tx=json.load(open('/tmp/tx.json'))['tx']
old=remap(',\n   '.join(m.shiftlo(x,{4:1,5:2,6:3,7:4,1:1,2:2,3:3}) for x in L[3:7]))
new=open(os.path.join(m.D,'l327.new.js'),encoding='utf8').read()
cut=lambda s,a,b:s[(s.index(a) if a else 0):(s.index(b)+len(b) if b else len(s))]
cz={'/*CZ5*/':m.cloze(cut(tx['aq59'][4],None,'بِمُشْتَقٍّ'),['مطلقا','الكوفيين','البصريين','بمشتق'],['الْبَغْدادِيِّينَ','بِجامِدٍ','شُذُوذًا']),
    '/*CZ6*/':m.cloze(cut(tx['aq60'][3],None,'مَذْهَبَ الْكُوفِيِّينَ.'),['البصريين','مطلقا','غير','الكوفيين'],['الْجُمْهُورِ','شُذُوذًا','أَوَّلِ']),
    '/*CZ7*/':m.cloze(cut(tx['aq61'][4],None,'الْمَذْهَبِ،'),['برأسه','الجملة','تلميذه','والحق'],['بِنَفْسِهِ','شَيْخُهُ','وَالصَّحِيحُ']),
    '/*CZ8*/':m.cloze(tx['aq62'][2],['شذوذ','يفيد','امتنع'],['ضَرُورَةٍ','يُؤَوَّلَ','جازَ']),
    '/*CZ9*/':m.cloze(cut(tx['ih24'][0],'وَالصَّحِيحُ','وَالْمَجْرُورِ'),['متعلقهما','مستقر','استقر','انتقل'],['خَبَرُهُما','حُذِفَ','يَسْتَقِرُّ'])}
for k,v in cz.items(): assert k in new; new=new.replace(k,v)
allow={'W341A':range(11,27),'W341V':[3,6,7,8,9,10],'W341B':[2,3,4,5,6,7,8,9,12,13,14],'W341S':range(9)}
un=m.unused(old,allow,'W341'); print('old 341 items not used by LOs 1-4:',un)
new=new.replace('/*MC9*/',",Q(Z327A,40,'read'),Q(Z327A,41,'read'),Q(Z327A,42,'read'),Q(Z327A,43,'read')")
los=old+',\n   '+new
print('341 items used by LOs 1-4 outside the 327 subsets:',[x for x in sorted(set(re.findall(r'\((W341[AVBS]),(\d+),',old))) if int(x[1]) not in allow[x[0]]])
# irab 119, 120 from old steps
allp=[(m._strip(p),s) for p,s in re.findall(r"prompt:`(أَعْرِبْ[^`]*)`,steps:\[(.*?)\]\}",''.join(L[3:7]),flags=re.S)]
rows=[]
for n,k,i in [(119,'alf58',0),(120,'alf58',1)]:
    key=m._strip(tx[k][i]).split(' ✽ ')[0]; hit=[s for p,s in allp if key in p]; assert len(hit)==1,(n,len(hit))
    steps=re.findall(r"'((?:[^'\\]|\\.)*)'",hit[0])
    html=' '.join(re.sub(r'^(«[^»]*»(?: وَ«[^»]*»)*|[^:«]{1,30}):',r'<b>\1</b>:',s).rstrip('.')+'.' for s in steps)
    rows.append("[%d,YTX.%s[%d],'%s']"%(n,k,i,html.replace("'","\\'")))
irab=remap(',\n    '.join(rows))
lg=m.logbody(t)
a=lg.find("s.append(h('h3',{},'(٢) الْمَذاهِبُ الْأَرْبَعَةُ'));"); b=lg.find("s.append(h('h3',{},'(٣)"); assert 0<a<b
lg=lg[:a]+lg[b:]
ks=[x for x in re.findall(r"ans24\('([^']*)','[^']*'\)",lg) if x.startswith(('اِكْشِفْ: شَرْحُ الْقُيُودِ','١١٧:','الشَّرْحُ ١١٧','ابْنُ هِشامٍ (١)'))]; assert len(ks)==4
lg=m.drop(lg,ks)
lg=re.sub(r"s\.append\(h\('h2'.*?\}\)\);","s.append(h('h2',{},'سِجِلُّ الْأَبْياتِ ١١٨–١٢٠'),h('p',{class:'lead',html:'<b>لا شاهِدَ مِنَ الشِّعْرِ عِنْدَ ابْنِ عَقِيلٍ فِي ١١٨–١٢٠</b>؛ <b>آياتٌ بِشُرُوطِها</b>؛ <b>التَّعْرِيفاتُ الثَّلاثَةُ</b>؛ <b>الرَّوابِطُ</b>. ثُمَّ سِجِلُّ ١٢١–١٢٤ بَعْدَهُ. اُكْتُبْ ثُمَّ اكْشِفْ.'}));",lg,count=1,flags=re.S)
for o,n in (("'(٣) تَعْرِيفاتُ","'(٢) تَعْرِيفاتُ"),("'(٤) الرَّوابِطُ","'(٣) الرَّوابِطُ"),("'(٥) قَوالِبُ","'(٤) قَوالِبُ"),("'(٦) أَجْوِبَةُ","'(٥) أَجْوِبَةُ")): assert o in lg,o; lg=lg.replace(o,n)
logs=remap(lg)
kw0=[k for k in m.keywords(t) if not any(w in m._strip(k) for w in ('معنوي','لفظي','احترز','طائل','أعدل','ترافع','الابتداء','تجرد'))]
kw=remap(','.join(kw0)); print('kw from 341:',len(kw0))
v0=[v for v in m.vocab(t) if not any(v.startswith("['"+w) for w in ('مَعْنَوِيٌّ','لَفْظِيٌّ','تَجَرَّدَ','تَرافَعَ','طائِلٌ','أَعْدَلُ'))]
vocab=','.join(v0)
e0=[e for e in m.explore(t) if not any(w in m._strip(e) for w in ('الابتداء','ترافع','بحسبك','رب رجل','معنوي','لفظي','طائل','أعدل'))]
explore=','.join(e0)
d0=[x for x in m.deck(t) if not any(w in x for w in ("'g:رافع المبتدأ والخبر'","'g:احترز'","'g:المذاهب الأربعة'"))]; assert len(d0)==5
deck=remap(',\n        '.join(d0))
print('numbers/relative refs to review:')
for part in (old,logs,deck,kw,irab):
    for x in re.finditer(r'.{28}(?<![٠-٩])٣[١٢٣٤][٠-٩](?![٠-٩]).{14}',part): print('  ',x.group(0).replace('\n',' '))
    for x in re.finditer(r'.{60}(الدَّرْس[َُِ] (الْماضِي|السّابِق|الْقادِم|التّالِي)|الدُّرُوسِ|الْهَدَف[ُِ] [٠-٩]+).{40}',part): print(' CHECK',x.group(0).replace('\n',' '))
m.fill('l327.tpl.js','l327.js',{'/*KW*/':kw,'/*VOCAB*/':vocab,'/*EXPLORE*/':explore,'/*LOS*/':los,'/*LOGS*/':logs,'/*DECK*/':deck,'/*IRAB*/':irab})
