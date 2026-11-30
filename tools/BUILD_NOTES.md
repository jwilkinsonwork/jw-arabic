# Build notes (for whoever builds the next lessons)

## Which model to use (read before building)
- Fable for the grammatical core: explanations, iʿrāb answers and feedback, vowelling of authentic texts, the classical track, and any statement of what a grammarian or school held. This covers all lesson writing from Phase 4 (Unit 18) on.
- Opus is fine for page building, generators, the English layer, build scripts and checks.
- The session must tell J "Switch to Fable now" before starting grammatical writing, and tell him when Opus is enough again. The session cannot switch models itself, and only knows the configured model, so J confirms the switch in the model picker.
- Either way, the checks stay: quote only fetched OpenITI text, CAMeL on vowelling, iʿrāb cards against the source.

## Lesson numbering (after Unit 3 grew to 8 lessons)
- Unit 1: L1–9 · Unit 2: L10–17 · Unit 3: L18–25 (built) · Unit 4: L26–32 (built) · Unit 5: L33–38 (built) · Unit 6: L39–47 (built) · Unit 7: L48–57 (built, Arabic-medium)
- Unit 8: L58–67 (built). Shared generators in assets/fkit.js: FKIT(form,{pairs,obj,persons,impK,impR,upto}) for conjugation drills, MKIT(forms) for maṣdars and participles (CAMeL-confirmed only). VB.wasl now also drops the vowel of a mid-sentence hamzat al-waṣl (هُمُ انْسَحَبُوا، مِنِ اسْتَخْدَمَ).
- Unit 9: L68–78 (built). assets/weak.js (WK): assimilated, hollow (I, IV, VIII, X), defective (I and II–X), doubled (I, IV, VIII, X), hamzated, رَأَى، جاءَ، أَتَى, lafīf, quadriliteral; WK.seat() places hamza by the strongest-vowel rule; WK.kit() generators; WK.table(), WK.explore(). Every form checked with CAMeL (scratchpad vweak.py); known analyser gaps: Form V defective plural (يَتَمَنَّوْنَ), jussives of lafīf, quadriliteral II maṣdars. LEX 68–78 added (1,525 rows, 0 problems). VB.wasl also gives واو الجماعة a damma before ال (قَضَوُا الْعُطْلَةَ).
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

## Phase 2 (Units 7–12, weeks 14–30, L48–105) — Arabic-medium
- Every lesson has `lang:'ar'`: interface, instructions, explanations, feedback and keyword definitions in vowelled Arabic. English stays only inside translation prompts (<b>…</b>) and the English gloss columns.
- Prompt formulas: تَرْجِمْ: … · اُكْتُبْ … · اِخْتَرْ … · أَكْمِلْ … · صَرِّفْ … · حَوِّلْ … إِلَى … · ما جَذْرُ …؟ · ما وَزْنُ …؟ · ما مَصْدَرُ …؟
- Writing strand: config `writing:{task, words:[40,60], scheme:'short', checks:[…]}` on every lesson; unit reviews 80–90 words (short, /10); gates 130–140 (long, /25). Tutor returns a mark code `UxLy TC4 RA3 | case2 agr1` that the page records.
- assets/forms.js (FM): Forms II–X for sound roots; FM.past/pres/juss/subj/imp/masdar/ap/pp; FM.OK = verbal nouns and participles the analyser confirms (drills use only these). All finite forms verified (scratch vforms.py); imperatives are rule-derived from verified jussives.
- Lexicon: keys 48–57 written (A2 band of KELLY, hand-checked plurals). Continue from next2.txt (scratch list, frequency order).
- Lesson plan:
  - Unit 7 (Forms II–IV, weeks 14–16): L48 lesson language; root and pattern · L49 Form II past · L50 Form II present and moods · L51 Form II maṣdar, imperative · L52 Form III · L53 Form III present, maṣdar · L54 Form IV past, hamzat al-qaṭʿ · L55 Form IV present, imperative, maṣdar · L56 telling II/III/IV apart; using Hans Wehr · L57 review, test, 80–90-word writing
  - Unit 8 (V–X, participles, weeks 17–19): L58 V · L59 VI · L60 VII · L61 VIII (assimilation) · L62 X (and IX) · L63 maṣdars V–X · L64 active participle · L65 passive participle · L66 the full form table; finding the root · L67 review, test, summary writing
  - Unit 9 (weak verbs, al-imlāʾ, weeks 20–22): L68 assimilated · L69 hollow past · L70 hollow present, moods, imperative · L71 defective past · L72 defective present, moods · L73 doubled and hamzated · L74 يَرَى، جاءَ، doubly weak · L75 quadriliteral · L76 imlāʾ (1) hamza seats · L77 imlāʾ (2) ى/ي، ة/ه، hamzat al-waṣl, alif fāriqa · L78 review, test
  - Unit 10 (kāna and inna, relatives, letters, weeks 23–25): L79 sisters of kāna · L80 their iʿrāb · L81 إِنَّ، أَنَّ · L82 لٰكِنَّ، كَأَنَّ، لَيْتَ، لَعَلَّ · L83 إِنَّ vs أَنَّ; after قالَ · L84 relative pronouns and الْعائِدُ · L85 relative clause after an indefinite noun; ما and مَنْ · L86 informal letter · L87 formal letter · L88 review, test, letter (130–140)
  - Unit 11 (moods in context, conditionals, weeks 26–28): L89 لِـ، كَيْ، حَتَّى · L90 أَنْ vs أَنَّ · L91 إِنْ + jussive, الْفاءُ · L92 إِذا · L93 لَوْ … لَـ · L94 مَنْ، ما، مَهْما، أَيْنَما · L95 مُنْذُ; يَجِبُ، يَنْبَغِي، يُمْكِنُ أَنْ · L96 connectors for formal writing · L97 review, test, formal writing
  - Unit 12 (weeks 29–30, Gate 1): L98 passive past · L99 passive present and derived forms · L100 diptotes in full · L101 manqūṣ, maqṣūr, mamdūd · L102 complex iḍāfa · L103 number agreement in full · L104 Phase 2 review · L105 Gate 1
- Engine: config test:{items:[{l,A,B}],pass} builds the unit test tab (bilingual). L57 is the template for Arabic-medium reviews.

## Added in Unit 10
- assets/nahw.js (NH): hand-written sentence bank SB (every case ending typed out: n/a = ism nominative/accusative, kn/ka = khabar), KANA and INNA lists with English frames, LAYSA and INNA_PRON tables.
- Scratch kit (b10/kit.js) is prepended to every Unit 10 lesson body: iʿrāb helpers irK / irI write both lines (ism and khabar) with the sign, including the farʿī signs.
- From L84 the scratch rel.js is prepended too (RB relative-clause bank, JB two-sentence joins, G.rel / G.relTr / G.relIr / G.join), so later lessons can drill relatives.
- L83 rule set: إِنَّ at the start, after قالَ and its forms, after حَيْثُ and أَلا, and with لام in the khabar; أَنَّ where it and its clause stand for a maṣdar (object, subject of يَبْدُو, after a preposition). قالَ بِأَنَّ is noted as journalistic, not taught.
- Letters: L86 personal (agreement of عَزِيزِي / تَكُونِي / صَدِيقَتُكِ with sender and recipient; names in pausal form), L87 formal (polite plural, maṣdar requests, شاكِرًا as ḥāl). L88 letter is 130–140 words on the long scheme.
- Review page (jw.js): tap the card or Space to reveal; Again / Got it with small Hard / Too easy; keys 1–4; new words show meaning before production; "keep practising" serves random cards without scheduling.

## Bilingual lessons (example: L69)
- A lesson that calls `const T=JW.bilingual('ar')` before JW.build gets a header button that switches between the Arabic version and an English (Phase 1 style) version. Every string is written T(arabic, english); `titleEn` gives the English title. The choice is saved course-wide (store 'uilang'); `?lang=en|ar` sets it.
- WK.kit, WK.table and WK.explore follow the switch. Grammar terms stay Arabic in both versions; answers and iʿrāb lines are identical.

## English version of Phase 2 (all of L48–105)
- Every Phase 2 lesson (units 7–12) and every Phase 3 lesson so far (unit 13) has the header button (English / عَرَبِيّ). JW.build sets JW.BI for units 7–15; the choice is course-wide (store 'uilang', `?lang=en|ar`). Arabic mode is untouched: no extra script loads.
- English mode is a translation layer, not separate lesson text. After the page renders, jw.js loads assets/en2.js and walks the DOM (and every node added later, via a MutationObserver): each text node with Arabic prose that is not an example (anything inside .ar, .irab, .cloze, .tokens, .chips, .kb, .opts, .arin, inputs, #words, .notr is left alone) is looked up in JW.EN by its NFC text with edge punctuation stripped, then in the built-in rules (lesson/unit/objective headings, Do Now line) and in JW.ENR (regex rules for generator patterns), then sentence by sentence. Arabic inside a translation is wrapped back in .ar spans. No entry → the text stays Arabic.
- Sources: tools/en2/en2.tsv (Arabic core → English; `=` keeps the Arabic) and tools/en2/rules.tsv (regex → template; `$n` copies a capture, `{n}` translates it). Rebuild with `node tools/en2/build_en2.js`. Do not edit assets/en2.js by hand.
- New or changed Arabic prose in a lesson needs an en2.tsv line, or it shows in Arabic in English mode. Check with `node tools/en2/coverage.js out.json <lesson files>` (opens each lesson in English, clicks every tab, samples every generator, lists untranslated prose; examples are expected to stay).
- Standalone copies: build_standalone.py inlines only the entries that lesson uses (tools/en2/bylesson.json, plus the global list) after jw.js; jw.js uses them when JW.EN is already filled instead of loading en2.js.
- L69 keeps its hand-written T() version (JW.bilingual sets JW.BIT and the DOM layer is skipped).
- Known limits: Arabic explanation inside .ar cells (e.g. the rule column of the L77 spelling table) stays Arabic; a few fragments between Arabic examples read slightly stiffly because they are translated piece by piece.

## Added in Units 11–12
- Lexicon: keys 89–105 (425 words, scratch u11.txt / u12.txt, plurals checked against Hans Wehr; vlex OVR extended). Known analyser gap: اضْطُرَّ (passive headword).
- Unit 11 kit (scratch b11/kit.js): VP verb-phrase bank built on VB.VERBS (sound) and WK (weak), with cl()/clP() for subjunctive, jussive and past clauses; nasbSign/jazmSign per person; CP condition/result pairs and condAns (accepts jussive–jussive, past–past and past–jussive, with or without a comma). G.cond lives in the kit for reuse.
- Unit 12 kit (scratch b12/kit.js): sound-root passive engine (PF/AF) for Forms I, II, III, IV, VIII, X; pPast/pPres. The analyser has no passives, so passive forms are rule-checked, not CAMeL-checked. rv.js (L104–105) holds the review helpers T/M/P and the UNITS table.
- L103 numbers: numPh(n, noun) covers 3–10 (reverse gender + gen. pl.), 11–19, tens, 21–99 (unit + وَ + tens) and 100, nominative only.
- L104 reads the unit-test records (U7L57 … U11L97, store key UxLy:test → best).
- L105 Gate 1: 30-item test (5 on an original reading text, 25 grammar), pass 24; writing 130–140 words on the long scheme (choice of formal letter or article). Next link → index Phase 3.

## Added in Unit 13 (L106–124; Phase 3 begins)
- Lessons: 106 pluperfect · 107 kāna sa-yafʿalu, mā zāla + present · 108 future perfect · 109 oath ★ · 110 qad + past, jussive lammā · 111 qad + present, rubbamā · 112 Ājurrūmiyya (1) · 113 energetic nūn ★ · 114 kāda, awshaka · 115 ʿasā (nāqiṣa/tāmma), ḥarā, ikhlawlaqa · 116 verbs of beginning · 117 rubba ★ · 118–120 Ājurrūmiyya (2)–(4) · 121 lām of ibtidāʾ / muzaḥlaqa ★ · 122 translation workshop · 123 hadith with full iʿrāb ★ · 124 review + 20-item test (pass 16), writing 130–150 words on the long scheme. ★ = classical track, roughly one lesson a week inside the normal numbering. kāna + present and the passive appear only as Do Now review.
- Stage 3 rule: explanations are in simple Arabic; the English layer covers them (units 7–15). Unit 13 English entries are in tools/en2/en2.tsv like Phase 2 (scratch t/14.tsv; cores.json extended). Arabic examples stay Arabic by design.
- Kit (scratch b13/kit.js on top of the Unit 11 VP/V/WK kit): compound-tense builders plup/futPerf/futPast/pastCont with KANA/YAKUN/LAMYAKUN/LANYAKUN/ZAL/LAYAZAL tables and English past participles (PPEN); oath, qad/lammā, nunT (energetic nūn for sound, hollow, assimilated and hamzated verbs; defective verbs are excluded from the generator and explained in notes), kāda/ʿasā/shurūʿ tables, rubba, lām types; vpExplore/bankExplore/tbl/pkTbl helpers.
- Classical texts (all fetched from OpenITI RELEASE; vowels added by the course and labelled so on the page): Ājurrūmiyya (0723IbnAjrum.Ajrumiyya.Shamela0011371, Dār al-Ṣumayʿī 1419/1998), sections up to the end of bāb al-afʿāl, checked letter-for-letter against the source after stripping vowels (one Shamela artefact: a stray line before وللخفض). Hadith: Bukhārī 6307, 2942, 3456, 1741, 10, 13; Muslim 2675 and two from Kitāb al-Īmān (Shamela 1681 / 1727 files), each checked against the source text.
- hadCard(H, irb): tappable iʿrāb per word; words given null show as plain text (disputed iʿrāb or a later unit, e.g. tamyīz, ḥāl).
- Ājurrūmiyya notes given in the commentary: khafḍ (Kufan) = jarr (Basran); «al-amr majzūm» is Kufan, the course parses the imperative as mabnī (Basran); ḥattā / lām kay / lām al-juḥūd etc. govern by an implied an (Basran); the past «always ends in fatḥa» is the basic rule; kayfamā causes jazm only for the Kufans.
- L124's next link goes to L125.

## Added in Unit 14 (L125–147)
- Lessons: 125–126 ḥāl (single; clause/phrase, wāw al-ḥāl) · 127 mā ḥijāziyya, laysa + extra bāʾ ★ · 128–129 tamyīz (measures/number/kam; relation, elatives, conversion, kam khabariyya) · 130 mafʿūl muṭlaq · 131 mafʿūl li-ajlihi, maʿahu · 132 mafʿūl fīhi · 133–134 exception (illā; ghayr/siwā/khalā/ʿadā/ḥāshā) · 135 restriction ★ · 136 lā of absolute negation · 137 taʿajjub · 138 niʿma/biʾsa/ḥabbadhā · 139 lā/in/lāta like laysa, extra min ★ · 140 ẓanna and sisters, taḥwīl verbs · 141 aʿṭā, aʿlama/arā, iyyā · 142, 143, 145 Ājurrūmiyya (5)–(7) · 144 hadith: the accusatives ★ · 146 translation workshop · 147 review + 20-item test (pass 16), writing 130–150 words. The passive and kāna + present stay Do Now only.
- Kit: scratch b14/kit.js = b13 kit + mq/tq/bmc/opt3/fmtP helpers and one bank + generator family per lesson (HAL/HJ/MAH/TMC/ASH/MM/AJL/ZB/ILL/GH/QS/LAP/TAJ/NIM/MINZ/ZN/AT/MRT/MSL…), plus AJR keys marfu … maah and AJRH headings.
- Sources: Ājurrūmiyya chapters from the same OpenITI file as Unit 13 (checked letter-for-letter with ajrchk.js). Known variant in the exception chapter: the Shamela text reads «ما قام إلا زيدا وإلا زيد», Daḥlān's sharḥ (Shamela 37050 via OpenITI) «ما قام القوم إلا زيد وزيدا»; L133 and L145 show both and teach the second. Hadith H10–H19: Bukhārī 3, 6114, 1, 2320, 613 (context from 612), 6203, 7280, 1122, 6032; Muslim 145 — each checked against the OpenITI text (hadchk.js). Context sentences (narrator, occasion) are taken from the same entries.
- English: 1,750 new entries (scratch t/15.tsv, header "# Unit 14"); about 300 remaining untranslated nodes are Arabic examples kept Arabic by design (same level as Unit 13).
- static.js "pl" failure on L138 is a harness false positive (LEX[138] has no noun plurals).
- Next: Unit 15 (built; see below).

## Added in Unit 15 (L148–171)
- Lessons: 148–149 naʿt (real/sababī; clause and semi-clause; cut-off naʿt) · 150–151 ʿaṭf (wa/fa/thumma/ḥattā; aw/am/immā/bal/lākin/lā; ʿaṭf al-bayān) · 152 tawkīd · 153 badal · 154 hadith: the tawābiʿ ★ · 155 Ājurrūmiyya (8) naʿt + maʿrifa/nakira, ʿaṭf · 156–157 the vocative (five types, ayyuhā, allāhumma) · 158 hadith: the vocative ★ · 159 istighātha, nudba, tarkhīm · 160 hadith: Bukhārī's tarkhīm bāb, istighātha, nudba ★ · 161 ikhtiṣāṣ · 162 taḥdhīr/ighrāʾ · 163 asmāʾ al-afʿāl · 164 hadith: warning, urging, verbal nouns ★ · 165 Ājurrūmiyya (9) tawkīd, badal · 166–167 connectors, essay structure, inna/anna · 168 Ājurrūmiyya (10) munādā, makhfūḍāt (matn finished) · 169 translation workshop · 170 review + 20-item test (pass 16) · 171 Gate 2: the Ājurrūmiyya (30 items, pass 24: 6 on a parsing passage + 24 on the matn; essay 130–150 words). Next link → index (#/p3).
- Kit: scratch b15/kit.js = b14 kit + U15 banks/generators (all new consts prefixed U…; NJM, UMRF, UMKH…), AJR keys naat, atf, tawkid, badal, munada, makhfud (+ AJRH headings), DAHSRC. G.tahTr (U15 taḥdhīr) was renamed G.tahdTr because U14 already has G.tahTr (taḥwīl). hq54/hq58/hq60/hq64 moved into the kit so L170 can reuse them.
- Sources: Ājurrūmiyya chapters from the same OpenITI file (ajrchk.js). Variant in the munādā chapter: our copy «المفرد العلم… والشبيه بالمضاف», Daḥlān's matn «المفرد: كالعلم… والمشبه بالمضاف»; L168 shows both. Daḥlān quotations (L155, L165, L168) are copied from his sharḥ (Shamela 37050 via OpenITI). Hadith H20–H36 (Bukhārī 8, 689, 893, 5066, 2351, 704, 30, 6201, 3528, 6064, 6408, 6202, bāb muʿallaq «يا أبا هر»; Muslim 537, 2607 ×2, 705), each checked with hadchk.js; contexts from the same entries. «فعليه بالصوم» is left without an iʿrāb button (disputed; discussed in L164). هلمّ: Ḥijāzī ism fiʿl vs Tamīmī verb (هلمّوا in 6408).
- English: about 2,070 new entries (scratch t/16.tsv, header "# Unit 15"); about 50 remaining untranslated nodes are Arabic examples kept Arabic by design.
- static.js "pl" failure on L163 is the same harness false positive as L138.
- Next: Unit 16 (built, see below), then Unit 17 (consolidation, Gate 3). L171's next link now goes to u16/l172.html.

## Added in Unit 16 (L172–193)
- Stage 4: lessons are fully Arabic. No English layer (jw.js sets the toggle only for units 7–15), so there is no t/*.tsv for U16.
- Lessons: 172–173 waqf (tanwīn, tāʾ marbūṭa, manqūṣ, hāʾ al-sakt) and waṣl · 174 hamzat al-waṣl · 175 hamzat al-qaṭʿ; ibn between names · 176 reading hadith aloud ★ · 177–179 the diminutive (fuʿayl, fuʿayʿil, fuʿayʿīl; uses; weak words; names) · 180 the diminutive in hadith ★ · 181–182 nisba · 183 nisbas in the isnād ★ · 184 diptotes advanced; jawār · 185 dual/plural of maqṣūr, manqūṣ, mamdūd · 186 diptotes in hadith ★ · 187 dates (ordinals, years, three month-name systems) · 188 Hijri calendar · 189 months in hadith ★ · 190 summarising (passage «الماء: ثروة تنضب», 50–70 words) · 191 evaluation + long essay 270–320 (passage «اشتر الآن، وادفع لاحقا») · 192 translation workshop (three passages) · 193 review + 20-item test (pass 16) + summarise-then-evaluate essay 270–320 («التراث في عصر الشاشات», model essay). Next link → index (#/p3) until U17 exists.
- Kit: scratch b16/kit.js = b15 kit + u16part.js (all new consts prefixed V…). HAD H37–H50 inserted before SRCNOTE. G.evalFn/VEV moved into the kit so L193 can reuse them. Fixed: tsg2 distractor for words ending -ة (was a duplicate option) and vwrong for «الثّانِي» (ordDate showed three identical options).
- Sources: hadith H37–H50 (Bukhārī 1, 3, 4406, 4897, 5066, 5550, 6203; Muslim 537, 1679, 2151), each checked against OpenITI with hadchk16.js; vowels are the course's. Variants shown: «أليس ذا الحجة» (5550) vs «أليس ذو الحجة» (4406), and «ثلاث» vs «ثلاثة»; to revisit in U17. Hijri dates from the Umm al-Qurā calendar.
- Vocabulary: about 300 new words (LEX 172–193, scratch lex/u16/u16.txt); multi-word items kept in lesson vocab, not LEX.
- Next: Unit 17 (built, see below). L193's next link now goes to u17/l194.html.

## Added in Unit 17 (L194–221; Phase 3 ends)
- Stage 4, fully Arabic. Lessons: 194–199 the A-level complex-language list (list and upgrading; compound tenses; mafʿūl muṭlaq; ḥāl and tamyīz; lā li-l-jins and taʿajjub) · 200, 202 subordination (maḥall; cause, condition, concession) · 203 cohesion · 204 ḥadhf · 205 taqdīm · 207 ishtighāl · 208 tanāzuʿ · 210–212 governing like a verb (maṣdar; participles and intensives; ṣifa mushabbaha, elative, kuḥl) · 214 agreement (verb–subject; form vs sense: kull, man, kilā, collectives) · 215 ṣarf (scale; six triliteral classes), following Shadhā al-ʿArf's order without quotations · 217 essay workshop (audit; structure; sentence-tagged model essay) · 218 translation workshop · 219 review from the error log (reads localStorage jwar:errlog, lessons 172–218) · 220 review + 20-item test (pass 16) + essay 270–320 · 221 Gate 3: 30 items (6 on a passage + 24 on U16–17), pass 24; essay 270–320; next → #/p4.
- Classical track ★: 197, 201, 206, 209, 213 Qaṭr al-Nadā (1)–(5) with Ibn Hishām's own sharḥ in a matn tab (qtrCard); 216 agreement and variant wordings in Bukhārī (555/7486 vs 3223; 893; 5550/7447 «ذا» vs 1741/4406 «ذو»).
- Kit: scratch b17/kit.js = b16 kit + u17part.js (new consts prefixed X…; QTR/XSQ quotes; HAD17 H51–H55 merged into HAD; GL16/GL17 lesson→generator maps for the tests; G.mix17, G.mix16b, G.mixP3).
- Checks: qtrchk.js (every QTR/XSQ quote against OpenITI), hadchk17.js (H51–H55 against Bukhārī), irchk17.js (iʿrāb cards reproduce the hadith text), CAMeL verify on all 28 lessons.
- Passive and kāna + present stay recognition-only: model texts may use them; no task requires them.
- Next: Phase 4 (Unit 18: extended reading).


## No transliteration in lessons (all units, both languages)
- Arabic words, terms, names and particles are written in Arabic script only, in Arabic and in English mode (pages, index.html, en2.tsv, rules.tsv, lexicon glosses, jw.js/weak.js UI strings). The only exception is the English title of a keyword card (`{ar:'…',en:'…'}`); its `def` is not exempt.
- Exception, Phase 1 only (Units 1–6, learning to read): pronunciation questions, tables and notes may compare the Arabic with a Latin reading (L3 sun/moon letters and the الـ drills; L1, L2, L4, L5, L6, L7, L8, L9; L10, L12, L16, L17; L42, L44, L45). Only the reading itself is Latin (options, reading columns, "= kataba"); every reference to a letter, word or term in the surrounding prose is in Arabic ("the أَلِف is silent after وَ, and ر swallows the ل"), never mixed.
- From Phase 2 on, pronunciation is shown in Arabic, written as said (الْكِتابَةُ الْعَرُوضِيَّةُ): وَاجْتَمَعَ → وَجْتَمَعَ, فَانْكَسَرَ → فَنْكَسَرَ (L54, L60, L63).
- Material under analysis stays Arabic in English mode: a sentence the student must parse is shown in Arabic and only the instruction around it is translated (e.g. L123 Do Now: «لا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ…»: «يُحِبَّ» is subjunctive because of…).
- en2 keys are stored without edge punctuation (jw.js EDGE_RE strips it before lookup). Identity entries (key = value) mark Arabic that should stay Arabic; rules.tsv has a rule for spaced root letters (ر ت ب).
- Check: coverage.js on Units 7–15 = 488 untranslated nodes (was 519 before this pass).

## Phase 4 and Unit 18 (L222–; extended reading)
- J's decisions (2026-11-30): no exam board; Unit 18 mixes (a) whole public-domain texts printed in the lessons, (b) reading guides for in-copyright set works (no reproduction; facts checked on the web before writing), (c) news-style and own-field texts written for the course.
- Phase 4 is split into Units 18–22 (essay; story and autobiography; news and argument; poetry and own fields; review and Gate 4). Plan and progress: scratch plan18.md.
- Texts: OpenITI modern repos (1325AH, 1350AH, 1375AH; Hindawi and Shamela editions), cloned blobless at /home/claude/openiti. Public-domain test: author died in or before 1955. Scratch txtchk18.js checks every segment of YTX against its OpenITI essay, in order, ignoring vowels; it must print "mismatches 0" and no gaps. The edition's spelling is kept even where another reading is likely (L222: «صفحة الفقير», «يهنئ»; L224: «فضلا صحيحا»).
- Lesson shape: tab «النَّصُّ» (rdTab/rdCard: tap a segment for an Arabic gloss), LO1 reading (idea, guessing from context), LO2 language from the text with full iʿrāb, a written response. Banks Y{n}A (comprehension), Y{n}V (words in context), Y{n}B (iʿrāb); GL18 map; Do Now via YDN(n) = n−1, n−4, n−14, n−25.
- Kit: scratch b18/kit.js = b17 kit + b18/u18part.js (consts prefixed Y…). qb18.sh, b18.sh (CAMeL verify), mk18.py, titles18.txt. L221's next link now goes to u18/l222.html. YLAST in u18part.js is the last built lesson (its next link goes to the index).
- Built: 222–224 (المنفلوطي, «الغني والفقير», whole essay, 572 words). LEX 222–224 holds only words not already in the lexicon.


## Gap lessons: lettered inserts (from 2026-11-30)
- A grammar audit against the whole of قطر الندى plus common modern structures found about 20 untaught topics (list and proposed homes: scratch plan18.md). J's decision: teach each where it belongs, as a lettered lesson after its neighbour (89a after 89), with no renumbering. Small gaps become a section inside the existing lesson.
- A lettered lesson: file l89a.html, id 'U11L89a', n:'89a', homepage entry n:'89a'. Its neighbours' prev/next links point to it. Its own Do Now follows the usual rule counted in course order.
- Recall: the lessons 1, 4, 14 and 25 places after it each gain a fifth Do Now question on it (label «٥ · الدَّرْسُ ٨٩أ»). It also goes into the unit review test and the phase gate.
- Phase 2 lettered lessons need English-layer entries (en2.tsv); check with coverage.js against the saved baseline.
- Built: 89a (فاء السببية، واو المعية، «أو»، «إذن»), recalled in 90, 93, 103, 114. Lesson 150's prerequisite now points to 89a.
- All ten lettered lessons are built (in course order): 63a (one act, manner, verbal nouns in مَـ), 65a (place, time, instrument), 80a (several predicates; dropped كانَ), 81a (ضمير الفصل), 85a (meanings of الـ), 89a, 91a (جزم in the answer to a command), 120a (المخففات), 151a (العطف على الضمير), 182a (المصدر الصناعي). 63a and 65a are hand-built HTML like the rest of Unit 8.
- Ten topics went into existing lessons as one note plus one multiple-choice question: 79 (لم يعد), 94 (حيثما، أيّ، أنّى، أيّان، إذما، كيفما), 95 (طالما، ريثما), 103 (بضع), 129 (كذا، كأيّن), 137 (كان الزائدة), 157 (ها أنا ذا), 166 (بحيث), 187 (ثالث ثلاثة), 214 (اسم الجمع واسم الجنس الجمعي).
- Tests: each unit test now has an item and a revision row per lettered lesson of its unit, and the pass mark is 80% of the new total (Unit 8: 18/22; Unit 10: 18/23; Units 13, 15, 16: 17/21; Unit 11 already had them). Gate 1 is 27/34 and Gate 3 is 25/31. Gate 2 is unchanged because it tests the Ajurrumiyya only.
- Homepage: a learner who is already past a lettered lesson sees it in a "Catch-up" panel, and "Next" skips those lessons so it stays at the learner's real place (catchUp() in index.html).
- u9/l69.html is a hand-edited bilingual page (T(arabic, english)); edit the HTML directly, never rebuild it from the scratch source.
- English layer: a value must not repeat the punctuation at the edges of its key (the key's edge colon stays in the page); enadd.py strips it.
- A total renumbering is left for later (J's decision): it would mean renaming files and ids, which also resets saved progress unless the storage keys are migrated.
