#!/usr/bin/env python3
"""Assemble l326.js (Alfiyya 113–117, الابتداء ١) from old 340 (113–116, whole) + old 341 LOs 1–3 (line 117), re-pointed, plus l326.tpl.js."""
import re,json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
strip=lambda s:re.sub('[\u064b-\u0652\u0670]','',s)
X={'٣٣٥':'٣٢٣','٣٣٦':'٣٢٣','٣٣٧':'٣٢٣','٣٣٩':'٣٢٤'}
PH=[(' (٣٣٨)',''),('فِي ضَوْءِ ٣٤٠','فِي ضَوْءِ ما سَبَقَ فِي شَرْحِ ١١٦'),('فِي ٣٤٠','فِي شَرْحِ ١١٣–١١٦'),('(٣٤٠)','(١١٣–١١٦)'),
 ('سَتَقْرَؤُهُ فِي الدَّرْسِ الْقادِمِ (الْبَيْتُ ١١٧)','سَتَقْرَؤُهُ فِي الْهَدَفِ ⟦10⟧ (الْبَيْتُ ١١٧)'),('(الدَّرْسُ الْقادِمُ)','(الْهَدَفُ ⟦8⟧)'),('؛ اِ','. اِ'),('؛ اُ','. اُ')]
def remap(t):
    for a,b in PH: t=t.replace(a,b)
    t=m.nofatha(m.renum(t,X)); t=re.sub(r'⟦(\d+)⟧',lambda k:m.ardig(k.group(1)),t)
    t=t.replace('Y340','V340').replace('Y341','V341')
    return re.sub(r'G\.y34[01]([avbs])',r'G.z326\1',t)
t0,t1=m.old(340),m.old(341); L0,L1=m.los(t0),m.los(t1); assert len(L0)==7 and len(L1)==7
raw=L0+[m.shiftlo(x,7) for x in L1[:3]]
los=remap(',\n   '.join(raw))
print('341 items used in LOs 8-10:',sorted(set(re.findall(r'\((V341[AVBS]),(\d+),',los)),key=lambda x:(x[0],int(x[1]))))
# irab rows from the old lessons' own parsing steps
tx=json.load(open('/tmp/tx.json'))['tx']
lines=[(113,'alf54',0),(114,'alf54',1),(115,'alf54',2),(116,'alf55',0),(117,'alf56',0)]
allp=[(strip(p),s) for p,s in re.findall(r"prompt:`(أَعْرِبْ[^`]*)`,steps:\[(.*?)\]\}",''.join(L0+L1[:3]),flags=re.S)]
rows=[]
for n,k,i in lines:
    key=strip(tx[k][i]).split(' ✽ ')[0]
    hit=[s for p,s in allp if key in p]; assert len(hit)==1,(n,len(hit))
    steps=re.findall(r"'((?:[^'\\]|\\.)*)'",hit[0])
    html=' '.join(re.sub(r'^(«[^»]*»(?: وَ«[^»]*»)*|[^:«]{1,30}):',r'<b>\1</b>:',s).rstrip('.')+'.' for s in steps)
    rows.append("[%d,YTX.%s[%d],'%s']"%(n,k,i,html.replace("'","\\'")))
irab=remap(',\n    '.join(rows))
# logs
lg0,lg1=m.logbody(t0),m.logbody(t1)
A=re.sub(r"h\('h2',\{\},'[^']*'\)","h('h2',{},'سِجِلُّ الْأَبْياتِ ١١٣–١١٦')",lg0,count=1); assert A!=lg0
a=lg1.find("s.append(h('h3',{},'(٢) الْمَذاهِبُ الْأَرْبَعَةُ'));"); b=lg1.find("s.append(h('h3',{},'(٣)"); assert 0<a<b
B="s.append(h('h2',{},'سِجِلُّ الْبَيْتِ ١١٧'));\n    "+lg1[a:b].replace("'(٢) الْمَذاهِبُ الْأَرْبَعَةُ'","'(١) الْمَذاهِبُ الْأَرْبَعَةُ'")
ks=[x for x in re.findall(r"ans24\('([^']*)','[^']*'\)",lg1) if x.startswith(('اِكْشِفْ: شَرْحُ الْقُيُودِ','١١٧:','الشَّرْحُ ١١٧','ابْنُ هِشامٍ (١)'))]
print('kept 341 log entries',len(ks))
B+="s.append(h('h3',{},'(٢) قَوالِبُ وَأَجْوِبَةٌ'));\n    "+m.keep(lg1,ks)
logs=remap(A+'\n    '+B)
kw1=[k for k in m.keywords(t1) if any(w in strip(k) for w in ('معنوي','لفظي','احترز','طائل','أعدل','ترافع','الابتداء','تجرد'))]
print('kw from 341:',len(kw1),'of',len(m.keywords(t1)))
kw=remap(','.join(m.keywords(t0)+kw1))
v1=[v for v in m.vocab(t1) if any(v.startswith("['"+w) for w in ('مَعْنَوِيٌّ','لَفْظِيٌّ','تَجَرَّدَ','تَرافَعَ','طائِلٌ','أَعْدَلُ'))]
vocab=','.join(m.vocab(t0)+v1)
e1=[e for e in m.explore(t1) if any(w in strip(e) for w in ('الابتداء','ترافع','بحسبك','رب رجل','معنوي','لفظي','طائل','أعدل'))]
print('explore from 341:',len(e1),'of',len(m.explore(t1)))
explore=','.join(m.explore(t0)+e1)
d1=[x for x in m.deck(t1) if any(w in x for w in ("'g:رافع المبتدأ والخبر'","'g:احترز'","'g:المذاهب الأربعة'"))]; assert len(d1)==3
deck=remap(',\n        '.join(m.deck(t0)+d1))
print('numbers to review:')
for part in (los,logs,deck,kw,irab):
    for x in re.finditer(r'.{28}(?<![٠-٩])٣[١٢٣٤][٠-٩](?![٠-٩]).{14}',part): print('  ',x.group(0).replace('\n',' '))
    for x in re.finditer(r'.{60}(الدَّرْس[َُِ] (الْماضِي|السّابِق|الْقادِم|التّالِي)|الدُّرُوسِ).{40}',part): print(' CHECK',x.group(0).replace('\n',' '))
for k in ('aq54','aq55','aq56'):
    for i,s in enumerate(tx[k]):
        s2=strip(s)
        for w in ('البصريين','الكوفي','ظاهر كلام','زعم'):
            if w in s2: j=s2.find(w); print(k,i,w,'|',s2[max(0,j-50):j+70])
m.fill('l326.tpl.js','l326.js',{'/*KW*/':kw,'/*VOCAB*/':vocab,'/*EXPLORE*/':explore,'/*LOS*/':los,'/*LOGS*/':logs,'/*DECK*/':deck,'/*IRAB*/':irab})
