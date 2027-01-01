#!/usr/bin/env python3
"""Word-level view of each non-matching segment: python3 txtdiff.py TX.json SRCDIR key[idx] ..."""
import sys,json,re,os,difflib
tx=json.load(open(sys.argv[1],encoding='utf8')); srcdir=sys.argv[2]
FOLD=str.maketrans({'ى':'ي','أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ؤ':'و','ئ':'ي','ة':'ه'})
def nw(w): return ''.join(ch for ch in w if '\u0621'<=ch<='\u064a' and ch!='\u0640').translate(FOLD).replace('ء','')
def words(s):
    s=re.sub(r'<[^>]+>|PageV\d+P\d+|ms\d+','',s)
    return [(w,nw(w)) for w in s.split() if nw(w)]
for spec in sys.argv[3:]:
    m=re.match(r'(\w+)\[(\d+)\]',spec); k,i=m.group(1),int(m.group(2))
    forms=tx['srcf'][k]; forms=forms if isinstance(forms[0],list) else [forms]
    seg=words(tx['tx'][k][i]); S=words(open(os.path.join(srcdir,forms[0][0]),encoding='utf8').read())
    sn=[x[1] for x in S]; mn=[x[1] for x in seg]
    # find anchor: first 4-word run of mine found in source
    pos=None
    for a in range(0,len(mn)-3):
        for j in range(len(sn)-3):
            if sn[j:j+4]==mn[a:a+4]: pos=(a,j);break
        if pos:break
    if not pos: print(spec,'no anchor');continue
    a,j=pos; win=S[max(0,j-a-5):j-a+len(mn)+25]; wn=[x[1] for x in win]
    sm=difflib.SequenceMatcher(None,mn,wn,autojunk=False)
    print('==',spec)
    ops=[o for o in sm.get_opcodes() if o[0]!='equal']
    for tag,i1,i2,j1,j2 in ops:
        if tag=='insert' and (i1==0 or i1==len(mn)): continue
        print(f'  {tag}: MINE «{" ".join(x[0] for x in seg[max(0,i1-3):i2+3])}»')
        print(f'        SRC  «{" ".join(x[0] for x in win[max(0,j1-3):j2+3])}»')
