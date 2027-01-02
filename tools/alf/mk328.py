#!/usr/bin/env python3
"""Build l328.js from l328.src.js: fills the eight cloze placeholders from the verbatim transcription (run `node exp.js … > /tmp/tx.json` first)."""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
tx=json.load(open('/tmp/tx.json'))['tx']
cut=lambda s,a,b:s[(s.index(a) if a else 0):(s.index(b)+len(b) if b else len(s))]
cz={'/*CZ1*/':m.cloze(tx['aq63'][1],['ظرف','ومجرور','يجز'],['فِعْلٌ','وَمُضافٌ','يُفِدْ']),
 '/*CZ2*/':m.cloze(tx['aq63'][17],['المتأخرين','نيف','لرجوعه','بصحيح'],['الْمُتَقَدِّمِينَ','لِكَثْرَتِهِ','بِمَشْهُورٍ']),
 '/*CZ3*/':m.cloze(cut(tx['aq64'][1],'نَعَمْ،','مِنْ ذٰلِكَ.'),['الكوفيون','والحق','مانع'],['الْبَصْرِيُّونَ','وَالصَّحِيحُ','دَلِيلَ']),
 '/*CZ4*/':m.cloze(tx['aq65'][5],['يقتضي','مطلقا','كذلك','مستترا'],['يَمْنَعُ','بارِزًا','شُذُوذًا']),
 '/*CZ5*/':m.cloze(cut(tx['aq66'][3],'وَهٰذِهِ عِبارَةُ','لا عَلَى الْخَبَرِ؛'),['عصفور','بصحيحة','جزء'],['هِشامٍ','بِفَصِيحَةٍ','مُتَعَلَّقِ']),
 '/*CZ6*/':m.cloze(cut(tx['ih25'][2],'لِشَبَهِ',None),['بالظرف','الاستفهام','النفي','بالموصوف'],['بِالْفِعْلِ','الشَّرْطِ','بِالْمُضافِ']),
 '/*CZ7*/':m.cloze(cut(tx['ih26'][5],'الرّابِعَةُ:','الْخَبَرِ،'),['متصل','بعض'],['مُنْفَصِلٌ','كُلِّ']),
 '/*CZ8*/':m.cloze(cut(tx['aq65'][0],None,'تَقْدِيمُ الْخَبَرِ.'),['ثلاثة','يجوز','تأخير','تقديم'],['أَرْبَعَةَ','يَمْتَنِعُ','حَذْفُ'])}
s=open(os.path.join(m.D,'l328.src.js'),encoding='utf8').read()
for k,v in cz.items(): assert k in s,k; s=s.replace(k,v)
assert '/*CZ' not in s
open(os.path.join(m.D,'l328.js'),'w',encoding='utf8').write(s); print('wrote l328.js',len(s))
