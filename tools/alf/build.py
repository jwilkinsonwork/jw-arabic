#!/usr/bin/env python3
"""Build a chapter-edition lesson page: python3 build.py 317  ->  alf/l317.html
Page = head (with title) + kitbase.js + alfpart.js + lNNN.js + tail."""
import sys,os,re,subprocess,html
D=os.path.dirname(os.path.abspath(__file__)); n=sys.argv[1]
rd=lambda f:open(os.path.join(D,f),encoding='utf8').read()
titles=dict(l.split('|',1) for l in rd('titles.txt').splitlines() if l.strip())
kit=rd('kitbase.js')+rd('alfpart.js'); les=rd(f'l{n}.js')
tmp=os.path.join('/tmp',f'chk{n}.js'); open(tmp,'w',encoding='utf8').write(kit+les)
r=subprocess.run(['node','--check',tmp],capture_output=True,text=True)
if r.returncode: sys.exit(r.stderr[:3000])
head=re.sub(r'<title>[^<]*</title>',lambda m:f'<title>JW Arabic · Unit 23 Lesson {n} · {html.escape(titles[n],quote=False)}</title>',rd('head.html'))
out=os.path.join(D,'..','..','alf',f'l{n}.html'); open(out,'w',encoding='utf8').write(head+kit+les+rd('tail.html'))
print('built',os.path.normpath(out),len(kit+les))
