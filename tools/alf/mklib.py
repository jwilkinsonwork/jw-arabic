"""Shared helpers for assembling a chapter-edition lesson from the old whole-chapter lessons in u24/ (see mk321.py, mk322.py…)."""
import re,os,json,subprocess
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(D,'..','..')
def old(n,unit='u24'):
    s=open(os.path.join(R,unit,f'l{n}.html'),encoding='utf8').read()
    i=s.rfind('JW.build({'); return s[i:s.rfind('</script>')]
def between(t,a,b): i=t.find(a); j=t.find(b,i+len(a)); assert i>=0 and j>i,(a,b); return t[i+len(a):j]
def los(t):
    x=between(t,'los:[','\n  custom:[').rstrip().rstrip(',').rstrip(); assert x.endswith(']'); x=x[:-1]
    ix=[m.start() for m in re.finditer(r'\{objective:',x)]+[len(x)]
    return [x[ix[k]:ix[k+1]].rstrip().rstrip(',') for k in range(len(ix)-1)]
def logbody(t): return between(t,"{id:'log',pre:true,tab:'سِجِلُّ الْبابِ',init(s){","\n   }},")
def drop(lg,titles):
    for ti in titles:
        n0=len(lg); lg=re.sub(r"ans24\('"+re.escape(ti)+r"','[^']*'\)",'',lg,count=1); assert len(lg)<n0,ti
    for _ in range(5): lg=re.sub(r'\(\s*,\s*','(',lg); lg=re.sub(r',\s*,',',',lg); lg=re.sub(r',\s*\)\);','));',lg)
    return lg
def keep(lg,titles):
    """Return s.append(...) of only the named ans24 entries."""
    out=[]
    for ti in titles:
        m=re.search(r"ans24\('"+re.escape(ti)+r"','[^']*'\)",lg); assert m,ti; out.append(m.group(0))
    return 's.append('+',\n     '.join(out)+');'
def keywords(t,sel=None):
    k=re.findall(r"\{ar:'[^']*',en:'[^']*',def:'[^']*',ex:'[^']*'\}",between(t,'keywords:[','vocabLead'))
    return k if sel is None else [k[i] for i in sel]
def vocab(t,skip=()):
    return [v for v in re.findall(r"\['[^']*','[^']*','[^']*'\]",between(t,'vocab:[','wordlist:')) if not any(v.startswith("['"+w+"'") for w in skip)]
def explore(t): return re.findall(r"\['[^']*','[^']*'\]",between(t,'bankExplore([',']])')+']')
def deck(t): return re.findall(r"\{id:'g:[^']*',.*?\}(?=,\s*\{id:|\s*\]\s*\}\);)",t[t.find('deck:['):],flags=re.S)
def oldnums(t): return re.findall(r'.{25}[٣][١٢٣][٠-٩].{14}',t)
def unused(lostext,allow,tag):
    used=set(re.findall(r'\(('+tag+r'[AVBS]),(\d+),',lostext))
    return [(b,i) for b in allow for i in allow[b] if (b,str(i)) not in used]
def mcs(un,fn='Q332'): return [f"{fn}({b},{i},'{'read' if b[-1] in 'AV' else 'lang'}')" for b,i in un]
def fill(tplname,outname,parts):
    tpl=open(os.path.join(D,tplname),encoding='utf8').read()
    for k,v in parts.items(): assert k in tpl,k; tpl=tpl.replace(k,v)
    assert '/*' not in tpl.replace('/*ADDA*/',''),re.findall(r'/\*\w+\*/',tpl)
    open(os.path.join(D,outname),'w',encoding='utf8').write(tpl); print('wrote',outname,len(tpl))
