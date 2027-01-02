#!/usr/bin/env python3
"""Build l334.js from l334.src.js: fills the eight cloze placeholders from the verbatim transcription (run `node exp.js … > /tmp/tx.json` first)."""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
tx=json.load(open('/tmp/tx.json'))['tx']
cut=lambda s,a,b:s[(s.index(a) if a else 0):(s.index(b)+len(b) if b else len(s))]
cz={'/*CZ1*/':m.cloze(cut(tx['aq93'][2],None,'مَذْهَبُ الْبَصْرِيِّينَ.'),['عكس','فتنصب','الجزأين','البصريين'],['فَتَرْفَعُ','الْكُوفِيِّينَ']),
 '/*CZ2*/':m.cloze(tx['aq94'][2],['يجب','تأخير','الضمير','ورتبة'],['يَجُوزُ','مُتَقَدِّمٍ']),
 '/*CZ3*/':m.cloze(cut(tx['aq95'][2],None,'وَيَجِبُ كَسْرُها،'),['مصدر','مفرد','المفرد','كسرها'],['فَتْحُها','جُمْلَةٍ']),
 '/*CZ4*/':m.cloze(tx['aq96'][7],['القلوب','علق','باللام','ظن','فتحت'],['كُسِرَتْ','بِالْفاءِ']),
 '/*CZ5*/':m.cloze(tx['aq96'][12],['يرد','لدخولها','كسرت','جملة'],['لِخُرُوجِها','فُتِحَتْ']),
 '/*CZ6*/':m.cloze(cut(tx['aq97'][0],None,'خَبَرُهُ «إِذا» الْفُجائِيَّةُ،'),['كسرها','جملة','فتحها','مصدرا','مبتدأ'],['خَبَرٌ','مُفْرَدًا']),
 '/*CZ7*/':m.cloze(tx['aq97'][10],['سيبويه','الكسر','بالجمل','والزجاج','النحويين'],['الْفَتْحَ','الْكُوفِيِّينَ']),
 '/*CZ8*/':m.cloze(tx['aq95'][0],['ثلاثة','الفتح','الكسر','الأمرين'],['أَرْبَعَةُ','الضَّمِّ'])}
s=open(os.path.join(m.D,'l334.src.js'),encoding='utf8').read()
for k,v in cz.items(): assert k in s,k; s=s.replace(k,v)
assert '/*CZ' not in s
open(os.path.join(m.D,'l334.js'),'w',encoding='utf8').write(s); print('wrote l334.js',len(s))
