#!/usr/bin/env python3
"""Assemble l324.js (Alfiyya 106–112, المعرف بأداة التعريف, whole chapter) from the old whole-chapter lesson 339, re-pointed, plus l324.tpl.js."""
import re,json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
X={'٣٣٥':'٣٢٣','٣٣٦':'٣٢٣','٣٣٧':'٣٢٣'}
PH=[('(اسْمَ فاعِلٍ مِنْ «حَرَثَ»: ٣٣٨)','(اسْمَ فاعِلٍ مِنْ «حَرَثَ»)'),('<b>هٰذا النَّقْدُ الثّالِثُ الصَّرِيحُ</b> (بَعْدَ اثْنَيْنِ فِي ٣٣٦)','<b>هٰذا الِاعْتِراضُ السّابِعُ فِي حِسابِكَ</b> (بَعْدَ اثْنَيْنِ فِي ٣٣٦)'),('؛ اِ','. اِ'),('؛ اُ','. اُ')]
def remap(t):
    for a,b in PH: t=t.replace(a,b)
    t=m.nofatha(m.renum(t,X))
    return re.sub(r'G\.y339([avbs])',r'G.z324\1',t.replace('Y339','V339'))
t=m.old(339); L=m.los(t); assert len(L)==7
assert PH[0][0] in ''.join(L)
los=remap(',\n   '.join(L))
logs=remap(m.logbody(t))
kw=remap(','.join(m.keywords(t))); vocab=','.join(m.vocab(t)); explore=','.join(m.explore(t))
dk=m.deck(t); assert len(dk)==8,len(dk); deck=remap(',\n        '.join(dk))
i=t.find('writing:{'); j=t.find('\n  deck:[',i); w=t[i:j].rstrip()
a='<p>مُهِمَّةُ الدَّرْسِ (٩٠٠–١٠٠٠ كَلِمَةٍ)، فِي سِتَّةِ أَجْزاءٍ.</p>'; assert a in w
w=w.replace(a,'<p><b>كِتابَةُ خِتامِ الْبابِ (٩٠٠–١٠٠٠ كَلِمَةٍ)</b>، فِي سِتَّةِ أَجْزاءٍ.</p>')
a="'سَمَّعْتُ الْأَبْياتَ ٨٨–١١٢'"; assert a in w; w=w.replace(a,"'سَمَّعْتُ الْأَبْياتَ ١٠٦–١١٢'")
w=remap(w)
print('numbers to review:')
for part in (los,logs,deck,kw,w):
    for x in re.finditer(r'.{28}(?<![٠-٩])٣[١٢٣][٠-٩](?![٠-٩]).{14}',part): print('  ',x.group(0).replace('\n',' '))
    for x in re.finditer(r'.{60}(الدَّرْس[َُِ] (الْماضِي|السّابِق|الْقادِم|التّالِي)|الدُّرُوسِ).{40}',part): print(' CHECK',x.group(0).replace('\n',' '))
m.fill('l324.tpl.js','l324.js',{'/*KW*/':kw,'/*VOCAB*/':vocab,'/*EXPLORE*/':explore,'/*LOS*/':los,'/*LOGS*/':logs,'/*DECK*/':deck,'/*WRITING*/':w})
