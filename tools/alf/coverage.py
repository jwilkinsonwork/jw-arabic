#!/usr/bin/env python3
"""Which lines of a source file are NOT yet transcribed?  python3 coverage.py TX.json SRCDIR FILE FROM TO
Marks every source letter that lies inside a transcribed segment (after undoing the recorded corrections) and lists
the source lines in FROM..TO that still have uncovered letters."""
import sys,json,re,os
tx=json.load(open(sys.argv[1],encoding='utf8')); srcdir,fn,a,b=sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
D=os.path.dirname(os.path.abspath(__file__)); FIX=json.load(open(os.path.join(D,'fixes.json'),encoding='utf8'))
FOLD=str.maketrans({'ى':'ي','أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ؤ':'و','ئ':'ي','ة':'ه'})
def norm(s):
    s=re.sub(r'<[^>]+>|PageV\d+P\d+|ms\d+|#META#.*','',s)
    return ''.join(ch for ch in s if '\u0621'<=ch<='\u064a' and ch!='\u0640').translate(FOLD).replace('ء','')
lines=open(os.path.join(srcdir,fn),encoding='utf8').read().split('\n')
S='';owner=[]
for i,l in enumerate(lines,1):
    n=norm(l); S+=n; owner+= [i]*len(n)
cov=bytearray(len(S))
def pieces(seg): return [re.sub(r'\[[^\]]*\]','',p) for p in re.split(r'\[\s*(?:…|\.\.\.)\s*\]',seg)]
for k,forms in tx['srcf'].items():
    forms=forms if isinstance(forms[0],list) else [forms]
    if forms[0][0]!=fn: continue
    lo=min(f[1] for f in forms); 
    for i,seg in enumerate(tx['tx'][k]):
        for part in pieces(seg):
            n=norm(part)
            for mine,orig in FIX.get(f'{k}[{i}]',[]): n=n.replace(mine,orig)
            if not n: continue
            # prefer the occurrence nearest the key's own line range
            j=-1;best=None;st=0
            while True:
                j=S.find(n,st)
                if j<0: break
                d=abs(owner[j]-lo)
                if best is None or d<best[0]: best=(d,j)
                st=j+1
            if best:
                for t in range(best[1],best[1]+len(n)): cov[t]=1
unc={}
for t,c in enumerate(cov):
    if not c and a<=owner[t]<=b: unc[owner[t]]=unc.get(owner[t],0)+1
tot=sum(1 for t in range(len(S)) if a<=owner[t]<=b)
print(f'{fn} lines {a}-{b}: {tot} letters, uncovered {sum(unc.values())} on {len(unc)} lines')
for ln in sorted(unc): print(f'  line {ln}: {unc[ln]} letters uncovered: {lines[ln-1][:90]}')
