#!/usr/bin/env python3
"""Build l331.js from l331.src.js: fills the eight cloze placeholders from the verbatim transcription (run `node exp.js … > /tmp/tx.json` first)."""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
tx=json.load(open('/tmp/tx.json'))['tx']
cut=lambda s,a,b:s[(s.index(a) if a else 0):(s.index(b)+len(b) if b else len(s))]
cz={'/*CZ1*/':m.cloze(cut(tx['aq75'][0],'أَحَدُهُما:',None),['وحده','مؤخرا','البصريين','الكوفيون'],['مُقَدَّمًا','النُّحاةُ']),
 '/*CZ2*/':m.cloze(cut(tx['aq76'][0],None,'ضَمِيرُ الشَّأْنِ؛'),['ظاهره','فأوله','مستترا','الشأن'],['باطِنُهُ','بارِزًا']),
 '/*CZ3*/':m.cloze(cut(tx['aq77'][1],'وَإِنَّما تَنْقاسُ',None),['تنقاس','التعجب','سماعا'],['تَمْتَنِعُ','قِياسًا']),
 '/*CZ4*/':m.cloze(tx['aq78'][3],['لو','شذ','لدن'],['إِنْ','كَثُرَ']),
 '/*CZ5*/':m.cloze(cut(tx['aq79'][2],'وَلا يَجُوزُ الْجَمْعُ','الْمُبَرِّدُ،'),['عوضا','والمعوض','المبرد'],['بَدَلًا','سِيبَوَيْهِ']),
 '/*CZ6*/':m.cloze(cut(tx['aq80'][0],'وَالْقِياسُ يَقْتَضِي',None),['تخفيفا','الاستعمال','جائز','لازم'],['تَوْكِيدًا','واجِبٌ']),
 '/*CZ7*/':m.cloze(cut(tx['ih34'][0],'فَإِنْ لَمْ يَكُنْ أَحَدَهُما','وَحْدَهُ،'),['البصريين','والكوفيون','وفصل','معه'],['وَأَجْمَعَ','قَبْلَهُ']),
 '/*CZ8*/':m.cloze(tx['aq77'][0],['ثلاثة','الناقصة','التامة','الزائدة'],['أَرْبَعَةِ','الْمَحْذُوفَةُ'])}
s=open(os.path.join(m.D,'l331.src.js'),encoding='utf8').read()
for k,v in cz.items(): assert k in s,k; s=s.replace(k,v)
assert '/*CZ' not in s
open(os.path.join(m.D,'l331.js'),'w',encoding='utf8').write(s); print('wrote l331.js',len(s))
