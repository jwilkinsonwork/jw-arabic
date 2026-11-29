# Build notes (for whoever builds the next lessons)

## Lesson numbering (after Unit 3 grew to 8 lessons)
- Unit 1: L1–9 · Unit 2: L10–17 · Unit 3: L18–25 (built) · Unit 4: L26–32 (built) · Unit 5: L33–38 (built) · Unit 6: L39–47 (built)
- Unit 4 (questions, prepositions, numbers, time, dates): L26–32 (programme L24–30 + 2)
- Unit 5 (adjectives, nisba, comparative, superlative, future): L33–38
- Unit 6 (negation, moods, commands, case endings, Phase 1 review, checkpoint): L39–47
- Units 7–12: lesson tables still to be written in the Programme of study tab before building.

## Conventions
- One file per lesson: `uN/lNN.html`, config passed to `JW.build`. Scripts: jw.js, then verbs.js / nouns.js / lexicon.js as needed.
- Do Now: previous lesson, 4 back, 14 back, 180 back (or earliest lesson when it does not exist).
- `wordlist: LEX[n]` adds the 25 frequency words (Words tab + deck). Lesson-specific words use `vocab` and deck ids `w:<word>`.
- Feedback: Arabic grammatical terms; every explanation of a case ends with `JW.irab(word, role, {amil, num, mudaf, label})`.
  roles: maf fail mubtada khabar ism khabarK shibh majrur mudafIlayh naat mudari madi objpron
  num: d (dual) · pm (sound m. pl) · pf (sound f. pl) · mf (diptote genitive) · five (the five nouns)
- `window.__jw=Object.assign(window.__jw||{},{G})` at the end so the checker sees the generators.
- Quote classical texts only from a fetched source (OpenITI on raw.githubusercontent.com mirrors Shamela), with citation; add vowels and say so.

## Checks before publishing (scratchpad v/)
- `node collect.js <lesson> out.json` then `python3 -I verify.py out.json` (CAMeL; unmatched words must be deliberate distractors or known analyser gaps).
- `node static.js <lessons…>`: every hand-written question's own answer passes, MC answers listed, cloze answers in chips.
- `python3 -I /home/claude/data/lex/vlex.py`: lexicon forms (singular/plural/present) share one lemma.
- `python3 tools/build_standalone.py OUTDIR` for the phone copies.

## Vocabulary
- assets/lexicon.js: keys 18–47 done (KELLY A1 in frequency order, skipping known words, numbers, months, grammar words).
- Next batches continue down `/home/claude/data/lex/a1.txt` from about item 228, then the A2 band.

## Assets added in Units 3–5
- assets/nouns.js: NB.NOUNS, NB.form(n,num,case,state) for s/d/p, NB.five, NB.ADJ + NB.adj(a,n,num,case,state) for agreement.
- assets/numbers.js: NUM.COUNT, NUM.phrase(3–10), NUM.oneTwo, NUM.card(11–99,g,case), NUM.ORD, NUM.hour.
- Unit 5 plan: L34 nisba (ـِيٌّ / ـِيَّةٌ, rules of النسب) · L35 comparative أَفْعَلُ مِنْ, أَكْثَرُ + tamyiz, first meeting with الممنوع من الصرف · L36 superlative (أَفْعَلُ + indefinite noun; الْأَفْعَلُ after a noun; فُعْلَى) · L37 future سَـ / سَوْفَ, time phrases (حَرْفُ اسْتِقْبالٍ) · L38 review (80–90-word text comparing two places) + test.
- Unit 6 plan (L39–47): لا / ما; لَمْ + jussive; لَنْ / أَنْ + subjunctive; imperative; لا الناهية; case endings (1) singular; (2) sound plurals and duals + read aloud; Phase 1 review from error log; Cambridge 0544 checkpoint.

## Added in Unit 6
- verbs.js: VB.juss, VB.subj, VB.moodSign(k,'j'|'n'), VB.imp, VB.impPlain; VB.wasl now gives ḍamma only to the plural mīm (هُمْ، كُمْ، تُمْ) and kasra to a jussive or لَمْ before الـ.
- jw.js iʿrāb roles: majzum / mansub ({by, k}), amr ({k}).
- CAMeL has almost no form-I imperatives: verify imperatives with the scratch allow list (imp_allow.txt) built from VB.imp; the hamzat al-waṣl rule (ḍamma when the middle vowel is ḍamma, else kasra) is the standard one.
- L46 reads the error log (store 'errlog', lesson ids UnLn) and the unit-test records (UnLm:test).
- L47: original reading paper in the layout of IGCSE 0544 Paper 2 (6 groups, 40 marks; syllabus 2028–30). Record: U6L47:test. Specimen listening is on Cambridge's School Support Hub (secure).
- Lexicon overrides added (Hans Wehr plurals): زِيّ/أَزْياء, colours (بِيض، حُمْر، خُضْر، صُفْر), ظَنّ/ظُنُون, ذِكْرَى/ذِكْرَيات, بَصَر/أَبْصار.
- Fixed: Saudi is سَعُودِيٌّ (not سُعُودِيٌّ) in L34/L38.
- Next: write the Unit 7–12 lesson tables in the Programme of study tab (Stage 2 is Arabic-medium from Unit 7), then build L48+.

## Course homepage (index.html)
- The page is built from `const COURSE=[…]` in index.html: phases → units → lessons `{n, href, t, ex}`. Add each new lesson there; a unit with no lessons shows as "not built yet".
- Views: `#/` phases, `#/p2` units of a phase, `#/p2/u7` lessons of a unit, `#/all` everything. Lesson status (open / in progress / done) is read from each lesson's saved `:done`, `:exit` and `:test` records.
- Each lesson's "JW Arabic" header link returns to its unit view (jw.js maps unit → phase: 1–6 → 1, 7–12 → 2, 13–17 → 3, 18 → 4).
