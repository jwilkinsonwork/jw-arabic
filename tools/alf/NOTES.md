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
- Built: 313 (1–14), 314 (15–22), 315 (23–31), 316 (32–43), 317 (44–51, closes the chapter). Old lessons 313–341 in u23/u24 stay live on the index until the switch.
- Next: 318 = Unit 23 test (lines 1–51) + whole-unit recitation; then Unit 24: 319 = 52–62, 320 = 63–71, 321 = 72–87, 322 = 88–95, 323 = 96–105, 324 = 106–112, 325 = test; then 326 = 113–117, 327 = 118–124, 328 = 125–135, 329 = 136–142 (plan: `../phase5_plan.md`).
- Text keys: alf1 = lines 1–7; alf2 8–9; alf3 10; alf4 11–14; alf5 15–17; alf6 18–20; alf7 21–26; alf8 27–28; alf9 29–30; alf10 31; alf11 32–34; alf12 35; alf13 36–38; alf14 39–40; alf15 41 (dup); alf16 41–42; alf17 43–45; alf18 46–48; alf19 49–51; alf20 52–… ; commentary `aqN` beside each.
- Running logs carried between lessons: evidence verses (1–3 in 313, 4–6 in 315, 7–12 + hadith in 316, two āyāt in 317); objections to the poem's wording (#1 line 10, #2 lines 39–40); "sound view" against the poem (lines 27, 34); defence of the poem (line 41); open promises (first-person ي → maybe 420–423; verbal nouns → 627–634; diptotes and جوارٍ → 649–675; «وأرضون شذّ» unexplained).
- Old 327 (Shadhā al-ʿArf on duals/plurals of weak-ended nouns) and old 338 (Shadhā) are held as second texts for later chapters (the latter at 457–473).
- At the switch (after 329): point the index at alf/, remove old Phase-5 pages, rewrite lexicon rows 313+, load index in playwright.

## Standing rules (J)
Every line of the poem and all of Ibn ʿAqīl's text; chapter is the unit; one lesson per "go"; no quoting from memory; name scholars/poets only as the commentator does; mark own-knowledge items; no fatha before alif; mid-sentence hamzat al-waṣl unvowelled; one bad token per `mis`; English only in `short`, deck backs, index, lexicon.

## After the Alfiyya (J, 2026-12-06; order not final)
Rhetoric (+ logic/uṣūl primer) → Mughnī al-Labīb → second pass with the four glosses in full, side by side (al-Khuḍarī; al-Ushmūnī + al-Ṣabbān; al-Taṣrīḥ + Yāsīn; al-Makūdī + Ibn Ḥamdūn) → bridging unit → Sībawayh. Typed texts found for all but Yāsīn and Ibn Ḥamdūn (scans only). Al-Khuḍarī: ketabonline book 21166 data zip. Rough size of the whole course: ~2,200 lessons.
