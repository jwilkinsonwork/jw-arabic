#!/usr/bin/env python3
"""Build l333.js from l333.src.js: fills the eight cloze placeholders from the verbatim transcription (run `node exp.js … > /tmp/tx.json` first)."""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
tx=json.load(open('/tmp/tx.json'))['tx']
cut=lambda s,a,b:s[(s.index(a) if a else 0):(s.index(b)+len(b) if b else len(s))]
cz={'/*CZ1*/':m.cloze(cut(tx['aq85'][11],'لٰكِنْ فِي قَوْلِهِ','بِغَيْرِ الْمُضارِعِ؛'),['إيهام','والظرف','الاسمية','الفعلية'],['خَطَأٌ','وَالْحَرْفُ']),
 '/*CZ2*/':m.cloze(cut(tx['aq86'][0],None,'إِلّا فِي الشِّعْرِ.'),['كثير','قليل','سيبويه','البصريين','الشعر'],['الْكُوفِيِّينَ','النَّثْرِ']),
 '/*CZ3*/':m.cloze(cut(tx['aq87'][0],None,'وَهُوَ مِنْ أَمْثِلَةِ سِيبَوَيْهِ.'),['رجاء','يجب','الشعر','تلزم','سيبويه'],['يَجُوزُ','الْخَلِيلِ']),
 '/*CZ4*/':m.cloze(cut(tx['aq88'][5],'أَنَّ ما دَلَّ','لِلِاسْتِقْبالِ،'),['الشروع','المنافاة','الحال','للاستقبال'],['الرَّجاءِ','لِلْماضِي']),
 '/*CZ5*/':m.cloze(tx['aq89'][2],['الأصمعي','المضارع','بجيد','الخليل','الشعر'],['سِيبَوَيْهِ','الْأَمْرِ']),
 '/*CZ6*/':m.cloze(tx['aq90'][1],['المسندة','رفع','فاعل','المنصوب'],['نَصْبٍ','الْمَرْفُوعِ']),
 '/*CZ7*/':m.cloze(cut(tx['aq91'][0],None,'وَهٰذِهِ لُغَةُ الْحِجازِ؛'),['ضمير','تميم','تجريدها','الحجاز'],['قَيْسٍ','إِضْمارُها']),
 '/*CZ8*/':m.cloze(cut(tx['aq85'][7],None,'إِلّا مُضارِعًا،'),['فترفع','نصب','مضارعا'],['فَتَنْصِبُ','ماضِيًا','رَفْعٍ'])}
s=open(os.path.join(m.D,'l333.src.js'),encoding='utf8').read()
for k,v in cz.items(): assert k in s,k; s=s.replace(k,v)
assert '/*CZ' not in s
open(os.path.join(m.D,'l333.js'),'w',encoding='utf8').write(s); print('wrote l333.js',len(s))
