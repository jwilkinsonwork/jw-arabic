#!/bin/bash
# Re-fetch every source text the Phase 5 checks need into $1 (default ~/openiti/txt). Nothing here is committed to the repo.
# Needs GitHub access (OpenITI) and, for the last two, the sites allowed in the workspace's "Allowed websites" setting.
set -u; OUT=${1:-$HOME/openiti/txt}; W=$(dirname "$OUT"); mkdir -p "$OUT"; cd "$W" || exit 1
get(){ # repo path-in-repo local-name
  [ -d "$1" ] || git clone -q --filter=blob:none --no-checkout --depth 1 "https://github.com/OpenITI/$1.git" "$1"
  (cd "$1" && git show "HEAD:$2") > "$OUT/$3" && echo "ok  $3 ($(wc -l < "$OUT/$3") lines)"; }
get 0775AH data/0769IbnCaqilBahaDinMisri/0769IbnCaqilBahaDinMisri.SharhCalaAlfiyya/0769IbnCaqilBahaDinMisri.SharhCalaAlfiyya.Shamela0009904-ara1 0769IbnCaqil.SharhAlfiyya.txt
get 0775AH data/0761JamalDinIbnHisham/0761JamalDinIbnHisham.AwdahMasalik/0761JamalDinIbnHisham.AwdahMasalik.ShamAY0034698-ara1 0761IbnHisham.AwdahMasalikAY.txt
get 0775AH data/0761JamalDinIbnHisham/0761JamalDinIbnHisham.AwdahMasalik/0761JamalDinIbnHisham.AwdahMasalik.Shamela0011825-ara1 0761IbnHisham.AwdahMasalik.txt   # has editor footnotes: readings only
get 0675AH data/0672IbnMalik/0672IbnMalik.Alfiyya/0672IbnMalik.Alfiyya.Shamela0008522-ara1 0672IbnMalik.Alfiyya.txt
get 0475AH data/0471CabdQahirJurjani/0471CabdQahirJurjani.MiftahFiSarf/0471CabdQahirJurjani.MiftahFiSarf.Shamela0011562-ara1 0471Jurjani.MiftahFiSarf.txt
# Shadhā al-ʿArf (Shamela epub 11243; editor footnotes stripped by epub2txt.py)
U=$(ls /mnt/user-data/uploads/*11243.epub 2>/dev/null | head -1)
if curl -fsSL -m 120 -o "$W/11243.epub" https://old.shamela.ws/epubs/112/11243.epub || { [ -n "$U" ] && cp "$U" "$W/11243.epub"; } || [ -s "$W/11243.epub" ]; then
  rm -rf "$W/epub11243"; mkdir -p "$W/epub11243"; (cd "$W/epub11243" && unzip -o -q ../11243.epub)
  python3 -I "$(dirname "$0")/epub2txt.py" "$W/epub11243" "$OUT/1351Hamalawi.ShadhaCarf.txt"
else echo "MISSING Shadhā epub: allow old.shamela.ws, or use the copy J uploaded (11243.epub)"; fi
# al-Khuḍarī on Ibn ʿAqīl (ketabonline book 21166): typed text, no print edition stated
if curl -fsSL -m 180 -A "Mozilla/5.0" -o "$W/21166.data.zip" https://s2.ketabonline.com/books/21166/21166.data.zip; then
  rm -rf "$W/kh"; mkdir -p "$W/kh"; (cd "$W/kh" && unzip -o -q ../21166.data.zip)
  python3 -I - "$W/kh/21166.data.json" "$OUT/1287Khudari.HashiyaCalaIbnCaqil.ketabonline21166.txt" <<'PY'
import json,re,html,sys
d=json.load(open(sys.argv[1],encoding='utf8')); out=[]
for p in d['pages']:
    c=re.sub(r'</p>|<br\s*/?>','\n',p['content']); c=html.unescape(re.sub(r'<[^>]+>','',c))
    out.append('# PAGE V%sP%s\n%s'%(p['part']['name'],p['page'],c.strip()))
open(sys.argv[2],'w',encoding='utf8').write('\n'.join(out)); print('ok  al-Khudari',len(d['pages']),'pages')
PY
else echo "MISSING al-Khuḍarī: allow *.ketabonline.com"; fi
