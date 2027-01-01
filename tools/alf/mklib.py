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
ORD={'الْأَوَّل':1,'الثّانِي':2,'الثّالِث':3,'الرّابِع':4,'الْخامِس':5,'السّادِس':6,'السّابِع':7}
def ardig(n): return ''.join('٠١٢٣٤٥٦٧٨٩'[int(c)] for c in str(n))
def shiftlo(x,mp):
    """Re-point «الهدف الثالث»-style cross-references after LOs are renumbered. mp: int offset or {old:new}."""
    f=(lambda n:n+mp) if isinstance(mp,int) else (lambda n:mp[n])
    return re.sub(r'(الْهَدَف[ُِ]) ('+'|'.join(ORD)+r')[ُِ]?',lambda k:k.group(1)+' '+ardig(f(ORD[k.group(2)])),x)
RN={'٣١٧':'٣١٤','٣١٨':'٣١٤','٣١٩':'٣١٤','٣٢٠':'٣١٥','٣٢١':'٣١٥','٣٢٢':'٣١٥','٣٢٣':'٣١٦','٣٢٤':'٣١٦','٣٢٥':'٣١٦','٣٢٦':'٣١٦','٣٢٩':'٣١٧','٣٣٠':'٣١٩','٣٣١':'٣٢٠','٣٣٢':'٣٢١','٣٣٣':'٣٢٢','٣٣٤':'٣٢٢'}
def renum(t,extra=None):
    """One-pass old→new lesson numbers (old numbers overlap new ones, so never chain replaces)."""
    mp=dict(RN); mp.update(extra or {})
    return re.sub(r'(?<![٠-٩])٣[١٢٣][٠-٩](?![٠-٩])',lambda k:mp.get(k.group(0),k.group(0)),t)
def nofatha(t): return re.sub(r'([\u0621-\u064a])(?:\u064e\u0651|\u0651\u064e)\u0627(?![\u064b])',lambda x:x.group(1)+'\u0651\u0627',t)
_strip=lambda s:re.sub('[\u064b-\u0652\u0670]','',s)
def cloze(text,blanks,extra):
    """Build a cloze object from a verbatim (vowelled) source stretch; blanks are unvowelled words, in order."""
    ws=text.split(' '); parts=[]; buf=[]; bl=list(blanks); chips=[]
    for w in ws:
        if bl and _strip(w).strip('،.؛:«»')==bl[0]:
            if buf: parts.append("ar('%s','sm')"%' '.join(buf)); buf=[]
            core=w.strip('،.؛:«»'); parts.append("' '"); parts.append("{a:'%s'}"%core); chips.append(core)
            pre=w[:w.index(core)]; tail=w[w.index(core)+len(core):]
            if pre: parts.insert(len(parts)-1,"ar('%s','sm')"%pre)
            parts.append("ar('%s','sm')"%tail if tail else "' '")
            if tail: parts.append("' '")
            bl.pop(0)
        else: buf.append(w)
    if buf: parts.append("ar('%s','sm')"%' '.join(buf))
    assert not bl,bl
    while parts and parts[-1]=="' '": parts.pop()
    return '{parts:['+','.join(parts)+'],chips:['+','.join("'%s'"%c for c in chips+extra)+']}'
