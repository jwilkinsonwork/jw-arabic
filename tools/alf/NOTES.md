# Phase 5, chapter edition (alf/): build notes

Kept in the repo because the build scratch space was lost once (2026-12-31) and had to be recovered from the built pages.

## Build
- Page = `head.html` + `kitbase.js` (the course kit up to old lesson 341) + `alfpart.js` (chapter-edition helpers, titles `AET`, `AELAST`, banks `Z3nn*`) + `lNNN.js` + `tail.html`.
- `python3 build.py 317` builds `alf/l317.html` (syntax-checks first). Titles: `titles.txt`.
- New lesson: write `addNNN.js` (banks), splice it into `alfpart.js` before `/*ADDA*/`, add the Arabic title to `AET`, bump `AELAST`, add a `titles.txt` line, write `lNNN.js` (must end with `window.__jw=…;})();`), build, then rebuild the previous lesson so its next link resolves.
- Checks: `node check.js NNN` (page errors, tabs, mobile overflow, links, spelling rules), `node bankchk.js Z317A,…` (bank shape), `node dump.js keys BANKS` (text segments, bank stems, line numbers).
- Not rebuilt after the loss: the CAMeL morphology pass and the letter-exact text checker (`txtchk23`). Texts already in the kit were verified before the loss; any NEW transcription (from line 121 on) needs the checker rebuilt first.
- Sources: OpenITI via git (blobless clone, `git show HEAD:path`). Ibn ʿAqīl = `0775AH/data/0769IbnCaqilBahaDinMisri/…Shamela0009904-ara1` (file lines 188–1483 = Alfiyya 1–120, all transcribed in `YTX`).

## State
- Built: 313 (1–14), 314 (15–22), 315 (23–31), 316 (32–43), 317 (44–51, closes the chapter). 318 = Unit 23 test (60 questions, pass 48: 10 per lesson drawn afresh from the banks on every load, versions A/B, plus 10 pairs from `Z318N`, the course's own application items on examples not in the texts), unit review tab, recitation of all 51 lines, writing on the unseen lines 52–53. Unit tests follow this shape: `los:[{noPanel:true}]`, `noExit`, `test:{items,pass}`; `selftest.js` checks both versions; `node shot.js N tab width` takes a screenshot. Old lessons 313–341 in u23/u24 stay live on the index until the switch.
- 319 built (52–62; 7 LOs, 75 page questions; banks Z319A/V/B/S = old-330 items re-pointed + new; shawāhid 13–14; objection #3 at line 59; defence of the poem's silence at line 58; second text `ih21` = Awḍaḥ AY lines 399–420 on نا and on the hidden pronoun, with «وفيه نظر»). Old banks still hold items on line 63 (Y330A 14–15, V 5–6, B 13–14, S 5) for 320.
- 320 built (63–71, closes the chapter 52–71; 8 LOs incl. chapter synthesis, 113 page questions; banks Z320A/V/B/S = old-330 items on line 63 + old-331 + new; shawāhid 15–21 (16 = illustration, not grammatical evidence); first tarjīḥ against the poet's stated choice (line 65); taqyīd «ليس على إطلاقه» (66); textual note «وليس منها» on the Kāfiya line (67); second text `ih22` = Awḍaḥ AY lines 430–497 with […] elisions, incl. «وغلط ابن الناظم» twice; writing 600–800; recitation of all 20 lines). Open question logged: what exactly Ibn Hishām faults Ibn al-Nāẓim for, since «ندرا» is the Alfiyya's own word.
- 321 built (72–87: العلم whole chapter + اسم الإشارة whole chapter; 13 LOs, 95 page questions). **Assembled by `mk321.py`** from the old whole-chapter lessons u24/l332 + l333 (same standard, already with Ibn Hishām ih1–ih6), re-pointed to the new numbering, plus template `l321.tpl.js` (map, full text, parsing of all 16 lines, log tallies, recitation, writing) and `l321.synth.js`. Run `python3 mk321.py && python3 build.py 321`. Shawāhid 22–24; objection #4 (line 74) with variant reading and the commentator's own emendation. The same transplant method fits 322+ (old 333 LOs 5–6, 334–337, 339 cover the relative and أل).
- 322 built (88–95: الموصول ١, the relative nouns; 10 LOs, 79 page questions). `mk322.py` + `mklib.py` (shared transplant helpers: old(), los(), logbody(), keep()/drop(), keywords(), vocab(), explore(), deck(), unused(), mcs(), fill()) + `l322.tpl.js` + `l322.synth.js`. Old 333 LOs 5–6 + old 334 whole. Shawāhid 25–29 (+2 unnumbered); no objection; two restrictions (91, 94). Ibn ʿAqīl source lines 1022–1132 covered. check.js: كَ+ال no longer flagged as 'fatha before alif'.
- 323 built (96–105: الموصول ٢, chapter close; **21 LOs**, 105 page questions: old 335 + 336 + 337 joined, old cumulative test dropped). `mk323.py` + `l323.tpl.js`. mklib gained shiftlo() (re-points «الهدف السابع»-style cross-references when LOs are renumbered; also back-applied to 321, 322), renum() (one-pass old→new lesson numbers; new numbers introduced by phrase fixes must be written as ⟦322⟧ placeholders so they are not re-mapped), nofatha(). Shawāhid 30–35; objections #5 (101–102) and #6 (102–103); two apologies (104, 105). Ibn ʿAqīl source lines 1133–1294 covered.
- 324 built (106–112: المعرف بأداة التعريف, whole chapter; 7 LOs, 35 page questions) from old 339 via `mk324.py` + `l324.tpl.js`. Shawāhid 36–37; objection #7 (110, «سيان»). The old reference to the Shadhā morphology lesson (old 338) is removed: that lesson moves to lines 457–473 per the plan. Ibn ʿAqīl source lines 1295–1371 covered.
- 325 built (Unit 24 test, lines 52–112): 70 questions, pass 56 (per lesson 319–324: 3 A, 2 V, 2 B, 3 S without replacement, versions A/B; 10 pairs from `Z325N`, the course's own application items); review tab (six maps: the six definites, the dropping of the resumptive, the commentator's stances, shawāhid 13–37, disputes, open threads); recitation of 61 lines; writing 400–500 on unseen lines 113–114 (326 must ask the learner to compare that prediction).
- 326 built (113–117: الابتداء ١; 10 LOs, 50 page questions) via `mk326.py` + `l326.tpl.js`: old 340 whole + old 341 LOs 1–3 (line 117). irab rows are generated from the old lessons' own parsing steps. Shawāhid 38–41; no objection (tally stays 7). Old-341 material NOT used here and due in 327: LOs 4–7, bank items A 11–26, V 3, 6–10, B 2–9, 12–14, S 0–8, log sections (٣) (٤), deck cards 4–8, ih19[1], ih20. Source lines 1372–1452 covered. check.js: كَ + alif waṣl before a sukūn (وَكَاسْتِفْهامٍ) not flagged.
- 327 built (118–124: الابتداء ٢, the predicate; 9 LOs, 82 page questions). Lines 118–120 from old 341 LOs 4–7 (`mk327.py`); **lines 121–124 are new work**: transcription alf59–alf62 / aq59–aq62 (Ibn ʿAqīl source 1484–1568) and ih23–ih24 (Awḍaḥ AY 772–781, 796–806) in `add327.js`, five new objectives in `l327.new.js`, 28+9+11+12 new bank items, LEX327 (17 words; run lexchk before the index rewrite). One FIX: ih23[0] «ضميرا المبتدأ» → «ضمير المبتدأ» (confirmed from the other Awḍaḥ copy; noted in the lesson). Footnote markers «(1)» in the source are the editor's; «كقولك نحن في يوم طيب» is main text (confirmed in JK001328 and ShamAY copies). Shawāhid 42–43; objection #8 (118). mklib.cloze() builds clozes from verbatim source stretches. Note: renum() only matches ٣[١٢٣]x, so «٣٤٠» needs a phrase fix.
- **328 in progress (125–135). Stage 1 DONE and committed:** `add328.js` holds the letter-checked transcription (alf63–alf66 = lines 125–127, 128, 129–131, 132–135; aq63–aq66 = Ibn ʿAqīl source 1569–1734, fully covered; ih25 = Awḍaḥ AY 807–820 whole; ih26 = AY 821–862 with […] elisions), U23SRCF/U21NUM entries, and is already spliced into alfpart.js, ending in the marker `/*BANKS328*/` (present in both files). Two FIX entries: aq64[6] (stray «وهو» in the base copy; the ShamAY copy lacks it) and ih26[4] («بوقع» → «يوقع»): both need a note in YGL. Shawāhid in this stretch: 44–54 (51 = «بنونا بنو أبنائنا», its number is missing in the base copy but present in JK001328). Objections to log: #9 (130: «يقتضي وجوب تأخير الخبر الفعلي مطلقا، وليس كذلك») and #10 (133: «وهذه عبارة ابن عصفور… وليست بصحيحة… فينبغي أن تقدر مضافا»). Also: «وفيه نظر» / «وفيه بحث» / «والحق الجواز» (128); Ibn al-Shajarī's claimed consensus «وليس بصحيح» (128); «وأجمع النحاة والعرب» (132); the author answers his own question «فما الفرق بينهما؟» (133).
- (done 2027-01-02) 328 = 125–135: 8 LOs, 82 questions; `l328.src.js` + `mk328.py` (fills 8 clozes from /tmp/tx.json) → `l328.js`; banks Z328A(37)/V(11)/B(16)/S(18); LEX328 (19); shawāhid 44–54; objections #9 (130), #10 (133); new running logs: terms of doubt/rejection, consensus claims. Display fix: `mk24` cells now render `<b>` (was shown literally in every map/log table of 313–327; all pages rebuilt).
- (done 2027-01-02) 329 = 136–142, chapter close: 8 LOs, 83 questions; `l329.src.js` + `mk329.py`; new keys alf67–69, aq67–69, ih27–29 (Awḍaḥ sections whole); 7 FIX entries (all confirmed from a second copy); banks Z329A(38)/V(11)/B(16)/S(18); LEX329 (20); shawāhid 55–59 (56's number is missing in the base copy); no new objection (tally stays 10); whole-chapter recitation 113–142; writing 900–1000. Open question logged for students: why the majority 'faulted' al-Maʿarrī (the texts do not say; not answered from memory).
- (older note) 328 = 125–135 and 329 = 136–142: all new transcription and authoring (Ibn ʿAqīl from source line 1569; Awḍaḥ AY 807ff), then switch the index.
- (done) 327. Lines 118–120 from old 341; **121–124 need new transcription** (Ibn ʿAqīl source lines 1484 to the line before «ولا يجوز الابتدا بالنكره»; Ibn Hishām AY 772ff), new keys alf59+/aq59+/ih23+.
- (done) 325 = Unit 24 test (lines 52–112; model on l318.js), then 326 = 113–117 (الابتداء; source line 1372ff; old 340–341 cover 113–120 and are in kitbase).
- (done) 323 = 96–105 (old 335 + 336; Ibn ʿAqīl from source line 1133), 324 = 106–112 (old 337), 325 = unit test.
- (done) 321 = 72–87 (العلم …); new Ibn ʿAqīl keys from source line 899; aq31+ already transcribed through line 120 of the poem.
- (done) 320 = 63–71, 321 = 72–87, 322 = 88–95, 323 = 96–105, 324 = 106–112, 325 = test; then 326 = 113–117, 327 = 118–124, 328 = 125–135, 329 = 136–142 (plan: `../phase5_plan.md`).
- Text keys: alf1 = lines 1–7; alf2 8–9; alf3 10; alf4 11–14; alf5 15–17; alf6 18–20; alf7 21–26; alf8 27–28; alf9 29–30; alf10 31; alf11 32–34; alf12 35; alf13 36–38; alf14 39–40; alf15 41 (dup); alf16 41–42; alf17 43–45; alf18 46–48; alf19 49–51; alf20 52–53; alf21 54–56; alf22 57–59; alf23 60; alf24 61–63; alf25 64–65 … ; commentary `aqN` beside each.
- Running logs carried between lessons: evidence verses (1–3 in 313, 4–6 in 315, 7–12 + hadith in 316, two āyāt in 317); objections to the poem's wording (#1 line 10, #2 lines 39–40); "sound view" against the poem (lines 27, 34); defence of the poem (line 41); shawāhid 13–14 in 319; objection #3 (line 59); open question from 319: is the hidden pronoun in «زيد قام» optional (Ibn ʿAqīl) or obligatory (Ibn Hishām)?; open promises (first-person ي → maybe 420–423; verbal nouns → 627–634; diptotes and جوارٍ → 649–675; «وأرضون شذّ» unexplained).
- Old 327 (Shadhā al-ʿArf on duals/plurals of weak-ended nouns) and old 338 (Shadhā) are held as second texts for later chapters (the latter at 457–473).
- (done 2027-01-02) 330 = 143–151 (not 143–150: 150b–151 are one sentence and one commentary). 8 LOs, 85 questions; `l330.src.js` + `mk330.py`; keys alf70–74, aq70–74, ih30–33 (Awḍaḥ AY 919–968 and 988–995); banks Z330A(37)/V(12)/B(18)/S(18); LEX330 (21); shawāhid 60–66; **objection #11** (line 148, conditional: «فمسلّم… ففيه نظر»); new logs: "page of names", mafhūm, and a difference of attribution between the two commentators (ban on fronting laysa's predicate: Kufans + al-Mubarrad… in Ibn ʿAqīl, "most Basrans" in Ibn Hishām; recorded, not reconciled). FIX entries: aq70[5] (source spelling «تفتؤ»), aq70[11], aq72[0], ih30[2], ih30[4], ih31[0].
- **Routine for each new lesson from 330 on**: add330-style `addNNN.js` (text) spliced before `/*ADDA*/` → txtchk `--suggest` → merge `/tmp/fixes_suggest.json` into `fixes.json` → banks at `/*BANKSnnn*/`, AELAST, AET, titles.txt → `lNNN.src.js` + `mkNNN.py` → build/check/selftest/quote check/morph `--accept` → `python3 addlesson.py N UNIT 'ex'` (lexicon row + index entry) → rebuild N−1 (its "next" link) → `node idxchk.js` → commit, push.
- (done 2027-01-02) 331 = 152–157, close of كان: 8 LOs, 81 questions; keys alf75–80, aq75–80, ih34–37; banks Z331A(38)/V(11)/B(16)/S(16); LEX331 (18); shawāhid 67–74 (69 and 73 unnumbered in the base copy); no new objection (tally 11); whole-chapter recitation 143–157; writing 900–1000. The two commentators disagree over shāhid 69 (redundant kāna or not): recorded, not settled. FIX: aq77[6] (line-initial «ابن»), aq80[1] («عنه»→«عند», ShamAY copy), ih35[2], ih37[3].
- **332 = 158–163** (ما ولا ولات وإن المشبهات بليس, whole chapter): Ibn ʿAqīl source from line 2055 (heading) / 2056 (first line); Awḍaḥ AY from line 1036. Shawāhid from 75.
- **SWITCH DONE 2027-01-02.** The index now lists `alf/l313.html`–`alf/l329.html` (units 23, 24, 25); old `u23/l313–328` and `u24/l329–341` pages are deleted; `u22/l312` links forward to `alf/l313`. Things to know:
  - Lesson entries in `index.html` carry `id:'A3nn'`; `status(u,n,lid)` uses it, because the chapter-edition pages store progress under `A3nn:…` (old progress under `U23L…`/`U24L…` is no longer shown).
  - `assets/lexicon.js` rows 313–341 were replaced by rows 313–329 built from each page's own wordlist (`node wordlists.js 313 329 > /tmp/wl.json`; duplicates of earlier rows dropped; no row for 325, which has no words). **New lessons add their row by hand: append `NNN:[…]` from `LEXnnn` after building.**
  - Lesson sources still cite old rows (`LEX[340]` …), so `alfpart.js` begins with `OLDLEX` (the old rows 313–341, frozen) and a `LEX` proxy that serves them inside the kit. Do not remove it.
  - Not done: the index still has placeholder entries for unit 26 and "X2"/"X3" that predate the plan in `../phase5_plan.md` and the post-Alfiyya roadmap; J to rule.

## Standing rules (J)
Every line of the poem and all of Ibn ʿAqīl's text; chapter is the unit; one lesson per "go"; no quoting from memory; name scholars/poets only as the commentator does; mark own-knowledge items; no fatha before alif; mid-sentence hamzat al-waṣl unvowelled; one bad token per `mis`; English only in `short`, deck backs, index, lexicon.

## After the Alfiyya (J, 2026-12-06; order not final)
Rhetoric (+ logic/uṣūl primer) → Mughnī al-Labīb → second pass with the four glosses in full, side by side (al-Khuḍarī; al-Ushmūnī + al-Ṣabbān; al-Taṣrīḥ + Yāsīn; al-Makūdī + Ibn Ḥamdūn) → bridging unit → Sībawayh. Typed texts found for all but Yāsīn and Ibn Ḥamdūn (scans only). Al-Khuḍarī: ketabonline book 21166 data zip. Rough size of the whole course: ~2,200 lessons.

## Checkers rebuilt 2027-01-01 (run all of them before publishing a lesson)

| Command | What it proves |
|---|---|
| `python3 build.py N` | syntax check, writes `alf/lN.html` |
| `node check.js N` | page loads without errors, tabs, overflow at 1280/390, link targets, spelling rules |
| `node selftest.js N` | every question: answer among distinct options, cloze answers in chips, `mis` index valid, generators sampled 30×, deck ids |
| `node bankchk.js Z3nnA,…` | bank items well-formed |
| `node exp.js "<expr>" > /tmp/tx.json` | export kit data (consts live inside the kit closure). Standard expr: `({srcf:U23SRCF,tx:Object.fromEntries(Object.keys(U23SRCF).map(k=>[k,YTX[k]]))})` |
| `python3 txtchk.py /tmp/tx.json ~/openiti/txt [keys] [--suggest]` | every transcribed segment is letter-for-letter in its source (after `fixes.json`). Must print `pieces not matching: 0` |
| `python3 txtdiff.py /tmp/tx.json ~/openiti/txt "aq3[2]"` | word-level view of a segment that does not match |
| `python3 coverage.py /tmp/tx.json ~/openiti/txt FILE FROM TO` | source lines in a range NOT yet transcribed (the "all of Ibn ʿAqīl" rule). 188–1483 = only the 9 chapter headings uncovered |
| `python3 morph.py N [--accept]` | second opinion on vowelling from CAMeL Tools; `morph_ok.txt` = flags already reviewed |
| `python3 lexchk.py كلمة … [--rows N]` | IN/NEW against assets/lexicon.js |
| `bash sources.sh [dir]` | re-fetch every source text (nothing in `~/openiti` survives a workspace reset) |

`fixes.json`: per-segment `[course reading, source reading]` pairs (normalised letters). Each one is a reviewed edition misprint,
a Qur'anic spelling, or an omitted bracketed reference. A new entry needs the same review, a note in the lesson where it is a
misprint, and never a silent change.

`morph.py` limits: the MSA analyser does not know most passives, many imperatives, مُعْرَب (it wants مُعَرَّب), verse-scansion
spellings (كِلْمَتُنْ) or the grammarians' pattern words (فَعْلان). All flags for 313–317 were read one by one on 2027-01-01 and
none was an error; from 318 on a run shows only new words, and each new flag is to be judged, not bulk-accepted.

Source files (`~/openiti/txt`): Ibn ʿAqīl = OpenITI 0775AH …Shamela0009904; Awḍaḥ AY = …ShamAY0034698 (clean);
Awḍaḥ Shamela0011825 (editor footnotes: readings only); Alfiyya = 0675AH …Shamela0008522; Jurjānī = 0475AH …Shamela0011562;
Shadhā = Shamela epub 11243 via `epub2txt.py` (not in OpenITI; `old.shamela.ws` is not on the allowed list, so `sources.sh`
falls back to J's uploaded copy; if that is gone too, ask J to re-upload it); al-Khuḍarī = ketabonline book 21166 (1,003 pages).
Setup once per workspace: `pip install --break-system-packages camel-tools playwright && camel_data -i morphology-db-msa-r13`.

## 332 DONE (lines 158-163, whole section ما ولا ولات وإن)
- 8 LOs, 77 page questions, shawahid 75-83 (running total 83), objections to the poem's wording still 11.
- FIX entries: aq81[3] (مكتنفون -> متكنفون, two other copies + metre), aq84[11] (ينصب -> بنصب, context only, NOT confirmed in a second copy; noted in lesson), aq84[17] (وبفي -> وبقي, ShamAY copy), ih39[4] (لانزاد -> لا تزاد, other Awdah copy).
- ih38 now starts at AY line 1048 (the بل/لكن sentence) so the LO7 quote is in YTX.
- New tool: quotechk.js N (every ar('…','sm') literal must be in YTX; lists joined by · are own examples).
- NEXT: 333 = أفعال المقاربة 164-173, Ibn ʿAqīl source from line 2199.

## 333 DONE (lines 164-173, whole chapter أفعال المقاربة)
- 8 LOs, 80 page questions, shawahid 84-94 (running total 94), objections to the poem's wording now 13 (#12 line 164 «إيهام», #13 line 170 «وقد يشعر… وليس كذلك»).
- FIX: aq91[1] (ونظهر -> وتظهر, ShamAY copy).
- NO second text yet: Ibn Hisham's chapter (Awdah AY from line 1105) has not been compared; add ih selections + an LO note if he differs. The lesson says so (LO8 note).
- NEXT: 334 = إن وأخواتها from line 174, Ibn ʿAqīl source from line 2339. Split at the poem's joints per phase5_plan.md.

## 334 DONE (lines 174-182, إن وأخواتها part 1)
- 8 LOs, 72 page questions, shawahid 95-98 (running total 98), objections still 13. New running list "defences of the poem's wording": 2 (lines 177, 178).
- No FIX entries (txtchk 0 mismatches). aq95[1]: source «منصوبة» read as «منصوبه» (noted in lesson).
- NO second text yet for 333 or 334 (Ibn Hisham not compared).
- NEXT: 335 = from line 183 (لام الابتداء), Ibn ʿAqīl source from line 2455. Shawahid continue at 99.

## 335 IN PROGRESS
- add335.js (spliced into alfpart.js) holds ONLY line 183: alf98, aq98 (source 2455-2474), txtchk 0 mismatches, coverage 0 uncovered. Shawahid 99-101 scanned by hand: 99 tawil, 100 basit, 101 rajaz.
- To continue: extend add335.js with lines 184 onward (source from 2475), keeping the /*BANKS335*/ marker last; then the usual routine.
