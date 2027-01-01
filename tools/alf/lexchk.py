#!/usr/bin/env python3
"""Is a word already in the course lexicon?  python3 lexchk.py كلمة كلمة ...   (or --rows 329 to print a row)
Matches on the unvowelled headword (and the second form: plural / imperfect)."""
import sys,re,os
L=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','lexicon.js'),encoding='utf8').read()
st=lambda s:re.sub('[\u064b-\u0652\u0670\u0640]','',s).replace('ٱ','ا')
rows={}
for m in re.finditer(r'(?m)^\s*(\d+):\s*(\[\[.*?\]\])\s*,?\s*$',L):
    rows[int(m.group(1))]=re.findall(r'\["([^"]*)","([^"]*)","([^"]*)"',m.group(2))
if len(sys.argv)>2 and sys.argv[1]=='--rows':
    for n in sys.argv[2:]:
        for e in rows.get(int(n),[]): print(n,e)
    sys.exit()
idx={}
for n,es in rows.items():
    for h,f2,en in es:
        for w in (h,f2):
            if w: idx.setdefault(st(w),[]).append((n,h,en))
print(len(rows),'rows,',sum(len(v) for v in rows.values()),'entries')
for w in sys.argv[1:]:
    hit=idx.get(st(w))
    print(('IN  ' if hit else 'NEW ')+w+('  ← '+'; '.join(f'L{n} {h} ({en})' for n,h,en in hit[:3]) if hit else ''))
