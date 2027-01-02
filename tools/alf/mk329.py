#!/usr/bin/env python3
"""Build l329.js from l329.src.js: fills the eight cloze placeholders from the verbatim transcription (run `node exp.js … > /tmp/tx.json` first)."""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mklib as m
tx=json.load(open('/tmp/tx.json'))['tx']
cut=lambda s,a,b:s[(s.index(a) if a else 0):(s.index(b)+len(b) if b else len(s))]
cz={'/*CZ1*/':m.cloze(cut(tx['aq67'][0],None,'الْحَذْفَ جَوازًا.'),['دليل','وجوبا','البيتين'],['شاهِدٌ','شُذُوذًا','الْبابَيْنِ']),
 '/*CZ2*/':m.cloze(cut(tx['aq68'][4],'وَهٰذا الَّذِي','مُؤَوَّلٌ.'),['قليلا','النحويين','دائما','مؤول'],['كَثِيرًا','الْكُوفِيِّينَ','شاذٌّ']),
 '/*CZ3*/':m.cloze(cut(tx['aq68'][7],'وَهٰذا لا يَتَعَيَّنُ',None),['يتعين','مبتدأ','الابتداء','المبتدإ'],['يَجُوزُ','الْقَسَمِ','الْخَبَرِ']),
 '/*CZ4*/':m.cloze(cut(tx['aq68'][11],None,'مَسَدَّهُ؛'),['مصدرا','حال','تصلح','وجوبا'],['وَصْفًا','ظَرْفٌ','جَوازًا']),
 '/*CZ5*/':m.cloze(tx['aq68'][18],['مصدرا','الفعل','مبتدأ','وجوبا'],['الْحَرْفِ','فاعِلٌ','جَوازًا']),
 '/*CZ6*/':m.cloze(cut(tx['aq69'][6],None,'فَلا يَجُوزُ ذٰلِكَ،'),['وزعم','جنس','مفردين','جملتين'],['وَذَهَبَ','مَعْنًى','مَعْرِفَتَيْنِ']),
 '/*CZ7*/':m.cloze(tx['ih28'][3],['الجمهور','مبتدأ','ولحنوا','بالمعنى'],['الْكُوفِيُّونَ','وَأَنْشَدُوا','بِاللَّفْظِ']),
 '/*CZ8*/':m.cloze(tx['aq68'][14]+' '+cut(tx['aq68'][15],None,'الرَّفْعِ،'),['المبتدأ','أربعة','المقطوع'],['الْخَبَرُ','خَمْسَةً','الْمَوْصُولُ'])}
s=open(os.path.join(m.D,'l329.src.js'),encoding='utf8').read()
for k,v in cz.items(): assert k in s,k; s=s.replace(k,v)
assert '/*CZ' not in s
open(os.path.join(m.D,'l329.js'),'w',encoding='utf8').write(s); print('wrote l329.js',len(s))
