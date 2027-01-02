#!/usr/bin/env python3
"""Build l330.js from l330.src.js: fills the eight cloze placeholders from the verbatim transcription (run `node exp.js … > /tmp/tx.json` first)."""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
tx=json.load(open('/tmp/tx.json'))['tx']
cut=lambda s,a,b:s[(s.index(a) if a else 0):(s.index(b)+len(b) if b else len(s))]
cz={'/*CZ1*/':m.cloze(tx['aq70'][2],['المبتدأ','خبره','اسما','خبرا'],['فاعِلًا','مَفْعُولًا']),
 '/*CZ2*/':m.cloze(cut(tx['aq70'][5],None,'«انْفَكَّ».'),['نفي','تقديرا','أربعة'],['نَهْيٌ','ثَمانِيَةٌ']),
 '/*CZ3*/':m.cloze(tx['aq71'][5],['يتصرف','النفي','أمر','مصدر'],['يَعْمَلُ','مُضارِعٌ']),
 '/*CZ4*/':m.cloze(cut(tx['aq72'][5],'وَهٰذا، إِنْ أَرادَ','فَفِيهِ نَظَرٌ.'),['فمسلم','وحدها','ولده','نظر'],['فَمَمْنُوعٌ','شَيْخُهُ']),
 '/*CZ5*/':m.cloze(tx['aq73'][1],['ومفهوم','بغير','التقديم','ومنعهما'],['وَمَنْطُوقُ','وَأَجازَهُما']),
 '/*CZ6*/':m.cloze(tx['aq74'][1],['تاما','ناقصا','بمرفوعه','منصوب'],['بِمَنْصُوبِهِ','مَجْرُورٍ']),
 '/*CZ7*/':m.cloze(cut(tx['ih32'][3],'إِلّا خَبَرَ',None),['اتفاقا','البصريين','المجيز','ظرف'],['الْكُوفِيِّينَ','الْمانِعُ','حالٌ']),
 '/*CZ8*/':m.cloze(cut(tx['aq70'][0],None,'أَفْعالٌ وَحُرُوفٌ؛'),['نواسخ','قسمان','أفعال'],['شُرُوطِ','أَسْماءٌ'])}
s=open(os.path.join(m.D,'l330.src.js'),encoding='utf8').read()
for k,v in cz.items(): assert k in s,k; s=s.replace(k,v)
assert '/*CZ' not in s
open(os.path.join(m.D,'l330.js'),'w',encoding='utf8').write(s); print('wrote l330.js',len(s))
