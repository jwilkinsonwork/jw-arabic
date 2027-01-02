#!/usr/bin/env python3
"""Build l332.js from l332.src.js: fills the eight cloze placeholders from the verbatim transcription (run `node exp.js … > /tmp/tx.json` first)."""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
tx=json.load(open('/tmp/tx.json'))['tx']
cut=lambda s,a,b:s[(s.index(a) if a else 0):(s.index(b)+len(b) if b else len(s))]
cz={'/*CZ1*/':m.cloze(cut(tx['aq81'][2],None,'الْخَبَرَ،'),['الحجاز','لشبهها','الحال','الإطلاق'],['تَمِيمٍ','الِاسْتِقْبالِ']),
 '/*CZ2*/':m.cloze(tx['aq81'][7],['خبرها','ظرف','رفعه','خلاف'],['نَصْبُهُ','اتِّفاقٌ']),
 '/*CZ3*/':m.cloze(cut(tx['aq81'][13],'وَاخْتَلَفَ شُرّاحُ','فِي أَنَّهُ مَرْفُوعٌ؛'),['شراح','قبل','عمل','مرفوع'],['بَعْدَ','مَنْصُوبٌ']),
 '/*CZ4*/':m.cloze(cut(tx['aq83'][0],'وَلا تَخْتَصُّ',None),['حجازية','التميمية','والفراء','التفات','أشعارهم'],['الْكِسائِيُّ','نَثْرِهِمْ']),
 '/*CZ5*/':m.cloze(tx['aq84'][1],['إعمالها','تميم','إهمالها','ثلاثة'],['سِتَّةٍ','قَيْسٍ']),
 '/*CZ6*/':m.cloze(cut(tx['aq84'][12],None,'إِشارَةً إِلَى ذٰلِكَ.'),['الكوفيين','المبرد','جني','واختاره','إشارة'],['الْأَخْفَشُ','تَصْرِيحًا']),
 '/*CZ7*/':m.cloze(cut(tx['ih38'][5],None,'عِنْدَ الْحِجازِيِّينَ؛'),['شاذ','غلط','الفرزدق','شرطها'],['ضَرُورَةٌ','جَرِيرًا']),
 '/*CZ8*/':m.cloze(cut(tx['aq84'][20],None,'لا تَعْمَلُ شَيْئًا،'),['محتمل','وجزم','التسهيل','الأخفش'],['صَرِيحٌ','الْمُبَرِّدِ'])}
s=open(os.path.join(m.D,'l332.src.js'),encoding='utf8').read()
for k,v in cz.items(): assert k in s,k; s=s.replace(k,v)
assert '/*CZ' not in s
open(os.path.join(m.D,'l332.js'),'w',encoding='utf8').write(s); print('wrote l332.js',len(s))
