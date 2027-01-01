#!/usr/bin/env python3
"""Second opinion on vowelling (CAMeL Tools, MSA database).
usage: python3 morph.py 317 [--accept]
Collects every vowelled Arabic word in lNNN.js (+ addNNN.js), and flags a word when the analyser knows the
unvowelled form but none of its analyses agrees with the internal vowels written here (the last letter's ending is ignored).
Words the analyser does not know at all are listed separately. Flags already reviewed live in morph_ok.txt
(--accept adds this lesson's current flags to it after review), so a run shows only new ones.
Setup once: pip install --break-system-packages camel-tools && camel_data -i morphology-db-msa-r13"""
import sys,re,os
from camel_tools.morphology.database import MorphologyDB
from camel_tools.morphology.analyzer import Analyzer
D=os.path.dirname(os.path.abspath(__file__)); n=sys.argv[1]
src=open(os.path.join(D,f'l{n}.js'),encoding='utf8').read()
p=os.path.join(D,f'add{n}.js')
if os.path.exists(p): src+=open(p,encoding='utf8').read()
okf=os.path.join(D,'morph_ok.txt'); ok=set(open(okf,encoding='utf8').read().split()) if os.path.exists(okf) else set()
V='\u064e\u064f\u0650'; MARKS='\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670'
words=set(re.findall(r'[\u0621-\u063a\u0641-\u064a\u064b-\u0652\u0670]+',src))
words={w for w in words if any(c in MARKS for c in w) and len(re.sub(f'[{MARKS}]','',w))>=3}
def parse(w):
    out=[]
    for ch in w:
        if ch in MARKS:
            if out: out[-1][1].add(ch)
        else: out.append([ch,set()])
    return out
fold=lambda c:{'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي'}.get(c,c)
def agrees(mine,diac):
    a,b=parse(mine),parse(diac)
    if len(a)!=len(b) or any(fold(x[0])!=fold(y[0]) for x,y in zip(a,b)): return False
    for i,(x,y) in enumerate(zip(a,b)):
        if i==len(a)-1: break                      # case/mood ending: not the analyser's business here
        vx,vy=x[1]&set(V),y[1]&set(V)
        if vx and vy and vx!=vy: return False
        if ('\u0651' in x[1])!=('\u0651' in y[1]) and not (i>=2 and a[i-1][0]=='ل' and fold(a[i-2][0]) in 'ال'): return False   # sun-letter doubling after ال / لل
    return True
an=Analyzer(MorphologyDB.builtin_db()); unknown=[];flag=[]
for w in sorted(words):
    if w in ok: continue
    res=an.analyze(re.sub(f'[{MARKS}]','',w))
    if not res: unknown.append(w); continue
    if not any(agrees(w,r['diac']) for r in res): flag.append((w,sorted({r['diac'] for r in res})[:4]))
print(f'lesson {n}: {len(words)} distinct vowelled words; already reviewed {len(words&ok)}; unknown to analyser {len(unknown)}; flagged {len(flag)}')
for w,alts in flag: print('  FLAG',w,'  analyser:',' | '.join(alts))
print('  UNKNOWN',' '.join(unknown[:200]))
if '--accept' in sys.argv:
    open(okf,'a',encoding='utf8').write('\n'.join([w for w,_ in flag]+unknown)+'\n'); print('accepted',len(flag)+len(unknown))
