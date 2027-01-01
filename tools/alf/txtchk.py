#!/usr/bin/env python3
"""Letter-exact check of every transcribed text segment against its source file.
usage: python3 txtchk.py TX.json SRCDIR [key ...]
TX.json = {"srcf":{key:[[file,start,end,...],...]},"tx":{key:[segment,...]}}  (make it with: node exp.js "({srcf:U23SRCF,tx:...})")
A segment passes when its letters, in order, occur as one unbroken run in the source's letters
(after the corrections listed in fixes.json are undone). Diacritics, punctuation and markup are ignored;
alif/hamza-seat and final ya spellings are folded, because the course normalises them."""
import sys,json,re,os,difflib
tx=json.load(open(sys.argv[1],encoding='utf8')); srcdir=sys.argv[2]; only=set(sys.argv[3:])
FIX=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fixes.json'),encoding='utf8')) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fixes.json')) else {}
FOLD=str.maketrans({'ى':'ي','أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ؤ':'و','ئ':'ي','ة':'ه'})
def norm(s):
    s=re.sub(r'<[^>]+>','',s)
    s=re.sub(r'PageV\d+P\d+|ms\d+|#META#.*','',s)
    s=''.join(ch for ch in s if '\u0621'<=ch<='\u064a' and ch!='\u0640')
    return s.translate(FOLD).replace('ء','')
cache={}
def src(f):
    if f not in cache:
        p=os.path.join(srcdir,f)
        cache[f]=norm(open(p,encoding='utf8').read()) if os.path.exists(p) else None
    return cache[f]
SUGGEST='--suggest' in sys.argv
only={k for k in only if not k.startswith('--')}
tot=0;bad=0;missing=set();rep=[];sug={}
def pieces(seg):
    # "[…]" marks an omitted stretch: check each side separately. Other [bracketed] words are the course's own supplements: drop them.
    out=[]
    for part in re.split(r'\[\s*(?:…|\.\.\.)\s*\]',seg):
        out.append(re.sub(r'\[[^\]]*\]','',part))
    return out
for k,forms in tx['srcf'].items():
    if only and k not in only: continue
    forms=forms if isinstance(forms[0],list) else [forms]
    S=src(forms[0][0])
    if S is None: missing.add(forms[0][0]); continue
    for i,seg in enumerate(tx['tx'][k]):
        for part in pieces(seg):
            n=norm(part)
            for mine,orig in FIX.get(f'{k}[{i}]',[]): n=n.replace(mine,orig)
            tot+=len(n)
            if not n or n in S: continue
            seed=None
            for L in (40,25,15,10):
                for a in range(0,max(1,len(n)-L),max(1,L//3)):
                    j=S.find(n[a:a+L])
                    if j>=0: seed=(a,j);break
                if seed:break
            bad+=1
            if not seed: rep.append(f'{k}[{i}] NOT FOUND: {part[:80]}'); continue
            a,j=seed; w=S[max(0,j-a-30):j-a+len(n)+30]
            sm=difflib.SequenceMatcher(None,n,w,autojunk=False)
            ops=[o for o in sm.get_opcodes() if o[0]!='equal' and not (o[0]=='insert' and (o[1]==0 or o[1]==len(n)))]
            rep.append(f'{k}[{i}]: '+' ; '.join(f'mine«{n[i1:i2]}» src«{w[j1:j2]}» near «{n[max(0,i1-12):i2+12]}»' for tag,i1,i2,j1,j2 in ops[:6]))
            # one suggestion per cluster of nearby differences, keyed by segment
            cl=[]
            for tag,i1,i2,j1,j2 in ops:
                if cl and i1-cl[-1][1]<=6: cl[-1][1]=i2; cl[-1][3]=j2
                else: cl.append([i1,i2,j1,j2])
            for i1,i2,j1,j2 in cl:
                c=8
                while n.count(n[max(0,i1-c):i2+c])>1 and c<40: c+=4
                c1=min(c,i1,j1)
                sug.setdefault(f'{k}[{i}]',[]).append([n[i1-c1:i2+c],w[j1-c1:j2]+n[i2:i2+c]])
print(f'checked {tot} letters; pieces not matching: {bad}')
if missing: print('missing source files:',sorted(missing))
for r in rep: print('  '+r)
if SUGGEST: json.dump(sug,open('/tmp/fixes_suggest.json','w',encoding='utf8'),ensure_ascii=False,indent=0); print('suggestions written to /tmp/fixes_suggest.json')
