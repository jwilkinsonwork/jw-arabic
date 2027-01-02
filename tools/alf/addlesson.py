#!/usr/bin/env python3
"""After a lesson N is built: python3 addlesson.py N UNIT 'first-line-hemistich-or-ex'
 - appends lexicon row N from the page's wordlist (node wordlists.js N N), dropping words already in the lexicon
 - adds the lesson to index.html in unit UNIT (id 'A'+N, href alf/lN.html, title from titles.txt)"""
import sys,json,re,subprocess,os
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(D,'..','..')
n,u,ex=sys.argv[1],sys.argv[2],sys.argv[3]
wl=json.loads(subprocess.run(['node',os.path.join(D,'wordlists.js'),n,n],capture_output=True,text=True).stdout)[n]['w']
st=lambda s:re.sub('[\u064b-\u0652\u0670\u0640]','',s)
p=os.path.join(R,'assets','lexicon.js'); L=open(p,encoding='utf8').read().split('\n')
iend=max(i for i,l in enumerate(L) if l.strip().startswith('};'))
assert not any(re.match(r'\s*%s:\[\['%n,l) for l in L),'row exists'
seen=set()
for l in L[:iend]:
    for h,f2,en in re.findall(r'\["([^"]*)","([^"]*)","([^"]*)"',l):
        for w in (h,f2):
            if w: seen.add(st(w))
ws=[w for w in wl if st(w[0]) not in seen]
print('dropped',[w[0] for w in wl if st(w[0]) in seen])
if ws:
    assert len(ws)>=3 and any(w[1] for w in ws)
    indent=re.match(r'\s*',L[iend-1]).group(0)
    L[iend-1]=L[iend-1].rstrip().rstrip(',')+','
    L.insert(iend,indent+n+':'+json.dumps(ws,ensure_ascii=False,separators=(',',':')))
    open(p,'w',encoding='utf8').write('\n'.join(L)); print('lexicon row',n,len(ws))
titles=dict(l.rstrip('\n').split('|',1) for l in open(os.path.join(D,'titles.txt'),encoding='utf8') if '|' in l)
p=os.path.join(R,'index.html'); s=open(p,encoding='utf8').read()
assert "n:%s,id:'A%s'"%(n,n) not in s,'index entry exists'
a=s.index("  {u:%s,t:"%u); b=s.index("]},",a)
row="   {n:%s,id:'A%s',href:'alf/l%s.html',t:%s,ex:'%s'}"%(n,n,n,json.dumps(titles[n],ensure_ascii=False),ex)
inner=s[a:b].rstrip()
s=s[:a]+inner+(',\n' if not inner.endswith('[') else '\n')+row+s[b:]
open(p,'w',encoding='utf8').write(s); print('index entry',n)
