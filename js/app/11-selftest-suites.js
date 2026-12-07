'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 11 — SELF-TEST (named fixture suites; run with ?selftest=1)
   Ground truth measured from the fixtures by tools/recon-dump.ps1 (Gate 1)
   and tools/marking-census.ps1 (Gate 2, D-10) + raw-XML probes (A2 br-chunks).
   ══════════════════════════════════════════════════════════════════════════ */
const GOLDEN = {
  total: 46, mcq: 40, essay: 6,
  optionsPerMcq: 4,
  /** 0-based index of the correct option, or -1 when none is marked.
   *  D-10 iterate trail (Gate 2): two questions were 'no-correct-answer'
   *  under D-06 because highlighting was the only recognised marking and
   *  nothing is highlighted in them. The marking-variants census
   *  (tools/marking-census.ps1) showed paragraph-mark SHADING living on one
   *  option apiece; D-10 admits paragraph-mark shading (same rule as A27's
   *  paragraph-mark highlight) so both questions are now marked and their
   *  flags clear. User can veto via the detectShading toggle (restores
   *  D-06 exactly — asserted in suite). */
  correct: { 'A1':0,'A2':1,'A3':0,'A4':0,'A5':1,'A6':2,'A7':2,'A8':3,'A9':2,'A10':1,
             'A11':2,'A12':0,'A13':1,'A14':0,'A15':0,'A16':0,'A17':2,'A18':3,'A19':0,'A20':0,
             'A21':1,'A22':0,'A23':0,'A24':3,'A25':2,'A26':0,'A27':2,'A28':0,'A29':0,'A30':3,
             'A31':1,'A32':0,'A33':2,'A34':0,'A35':2,'A36':0,'A37':0,'A38':3,'A39':0,'A40':3 },
  /** Marking style that resolved each question (D-10); spot-checked. */
  markingStyles: { 'A2':'highlight', 'A5':'shading', 'A6':'shading', 'A10':'highlight',
                   'A21':'highlight', 'A27':'highlight', 'A29':'highlight' },
  essayGrades: { 'B1':10,'B2':10,'B3':10,'B4':10,'B5':10,'B6':10 },
  /** Expected flags: question → codes (order-insensitive). A31–A34 initially
   *  looked glued in the recon dump, but the raw XML uses a TAB after the
   *  number (w:tab → space) — they are ordinary stems and carry no flags.
   *  Gate-2 census: A5/A6 were removed from this map (D-10 shading marking). */
  flags: { 'A27':['unsupported-image'] },
  files: { 'A1':['image1.png'], 'A3':['image2.png'], 'A27':['image3.emf'], 'B4':['image4.png'] },
  unsupportedImages: { 'A27': true },
  mathCount: 14,
  /** Gate-3 re-pin (23 Nov 2026): SHA-256 of the generated moodle.xml for this
   *  fixture under default writer settings. Moves with any writer-visible
   *  change: (1) 4FA20545… 4073F was the shuffleAnswers=false re-pin; (2) this
   *  pin  BE1C7B98…C7D7 followed the agent.md §5.2 stem-separator fix
   *  (dotted “A1.” stems no longer leak “. ” into questiontext —
   *  user-observed in the preview; deliberate-red → pin → green, both pins
   *  recorded in the Gate-3 note). (3) F941F64B…BFAA5 after the §5.2 option-LABEL
    *  fix — the same spec clause, options side: br-chunk options whose Word
    *  text starts with whitespace (inside the label run, or a space-only run
    *  before it) kept the author “A.”/“B.” labels beside Moodle’s own
    *  re-lettering (MCQ-09/MCQ-10, verifier find 23 Nov; the match and the
    *  trim now agree on the left-trimmed string; deliberate-red → pin →
    *  green). Any further drift fails this hash
   *  deterministically (content stays out of the repo — D-09).
   *  (4) 7C1EAC17…F46A6 after D-20, re-minted 0AEC6B7C…F3548 at H (29 Nov:
   *  H1 moved the category blocks INLINE — this multi-section paper's two
   *  blocks now sit at their sections' first questions) — a WRITER-VISIBLE
   *  change BY DESIGN
   *  (user requirement, verifier-relayed 25 Nov: “save it as data”): every
   *  referenced picture is embedded in moodle.xml as a Moodle-native
   *  base64 <file> declaration (image3.emf included until replaced), so the
   *  single XML file imports self-contained. The embed-off counterpart
   *  re-pinned at H as 72A76E45…1B7039 — the same XML minus every <file>
   *  row, re-measured after the H1 category move (deliberate-red → pin →
   *  green; provenance: agent.md §10 D-20 + the gate-2 note addendum). */
  /** Cue seam pin lineage for the golden — G-era 3F03DE69…90BA1 (combined
   *  rule, pre-H) → H-era C463116E…240DB (split switches; Switch 2's ON
   *  export = default + the 10 caps-cue insertions) → I rider 27 Nov: pins
   *  MOVED BY DESIGN to 88644151… (ON = default + 29 cue bolds) → J/D-29
   *  re-partition (user ask 28 Nov): a NEW switch splits the answers region
   *  out of the cue switch. The cue switch now bolds every space EXCEPT
   *  the MCQ answer options, so its ON pin re-measures DELIBERATE RED
   *  (default + 26 cued bolds — the three option adds move behind the new
   *  switch); cue + answers together must reproduce the I-era bytes
   *  exactly, so cueAnswersXmlSha256 carries them forward. Switch 1's
   *  capsBoldXmlSha256 pin (always equal to the cue pin) retired with the
   *  caps-bold suite. OFF stays byte-exact: the default pin above never
   *  moves for emphasis. */
  // J/D-29 pinned at the :9102 gates (28 Nov; deliberate red at build, green
  //  before the pin): the answers-OFF cue export = DEFAULT + the 26 cued
  //  stem/notes bolds. cueAnswersXmlSha256 below is the separate parity pin
  //  (both switches ON == I-era bytes), asserted by the cue-answers suite.
  // (cueAnswers carries the standing I-era measurement: the J marker
  //  round-trip (emit <strong data-cue> at parse, strip the attribute at
  //  finalisation) is only allowed to be byte-transparent — any drift is
  //  a red. The three option bolds re-enter the bytes under the new
  //  switch, at the same positions, in the same form.)
  /* I/Round I J3 (Stage J batch, 30 Nov): the golden per-type subset pins —
   *  buildMoodleXml({typeFilter}) emits the combined export's own rows for
   *  that one type (the walk still runs the paper's ONE combined sequence;
   *  only the other type's EMISSION is skipped, so every stamp, name and
   *  row is the combined file's own — asserted by the subset rows before
   *  anything is pinned; no separate type dialect exists). Deliberate red
   *  until the first :9102 measure (the K_PINS protocol): the red's got=
   *  is the pin, filled verbatim as the only edit afterwards. The combined
   *  pin above does not move. Hashes only, never content (D-09). */
};

/** I/Round I Stage J batch (30 Nov) — the synthetic-gaps per-type subset
 *  pins (the J3 subset walk witnessed on the J4 gap fixture: MCQ-only =
 *  the three A-section MCQs' own combined rows, SAQ-only = the three
 *  B-section essays'), under the K_PINS/C_PINS/E_PINS deliberate-red
 *  protocol: declared BEFORE the suite's first green (the first measure
 *  run shows each got= in its red assert detail; filling it verbatim is
 *  the only edit afterwards). Measured on the rows' FRESH parse — the
 *  suite's own state, no order row, no grouping seed, bare names — so the
 *  J-era live-rest measurements in the round ledger are superseded by
 *  these, by design. Hashes only, never content (D-09). */
const J_PINS = {
  syntheticGapsMcqOnlySha256: '743D57BA45328706F6A06725E472923230E26C8783847800921B1F3349A267F2',
  syntheticGapsSaqOnlySha256: '35FBF598C6E807D85CC4525B406302118A1E8830B91BB3AE2024DF81C4990F18',
};

/** J/D-29 cue-switch pins (cue ON, answers switch OFF — the re-partitioned
 *  base state): contA's 13 cue bolds ALL live in its options, so with
 *  the answers switch off its ON export IS the default export,
 *  byte-for-byte — pinned by that equality in the suite (no hash needed;
 *  the null convention). contB keeps only its two stem "not" bolds
 *  (B2/B4) outside the options — deliberate-red re-measure. The H/I-era
 *  measured hashes for these rows moved behind the answers switch (see
 *  CUE_ANSWERS_ON_PINS); contB's earlier ON pin went further — it also
 *  carried the DELTA whole-piece bold Switch 1 contributed, which D-29
 *  retired. SCRUB-1 (2 Dec 2026): the pin values moved to the optional
 *  overlay (fixtures/pins-real.js) — the tree keeps the story, never the
 *  bytes.
 *  Hashes only, never content (D-09). */
const CUE_ON_PINS = {};
/** J/D-29 answers-ON pins (cue switch + cue-words-bold-in-answers on):
 *  contA returns EXACTLY its measured I-era bytes (all 13 cue bolds
 *  restored in the options; Switch 1 never contributed a byte, so the
 *  hash moves nowhere); contB and the colour-variants twin re-measure
 *  (every DELTA-less cue bold in place: contB = DEFAULT + 8 = 6 options
 *  + 2 stems; colvar = DEFAULT + 29 — its 26 cue stem/notes bolds are
 *  the golden's own census (the colour edit changed colours, never
 *  words) plus the twin's 3 case-fold option adds; the +3-only
 *  first-strike census in the suite was test-side, corrected at the
 *  28 Nov gate run).
 *  SCRUB-1 (2 Dec 2026): the pin values moved to the optional overlay
 *  (fixtures/pins-real.js).
 *  Hashes only, never content (D-09). */
const CUE_ANSWERS_ON_PINS = {};
/** E1 colour pins — both toggles ON, hashes only (D-09; never content).
 *  Measured on the first I/E1 build (27 Nov) from the in-page probes, the
 *  colour-era equivalent of the caps deliberate-red flow: the suites assert
 *  them, so any drift is a red. OFF exports are pinned by construction (no
 *  markers exist when both toggles are off — the OFF bytes ride the
 *  standing default pins, re-minted 29 Nov after H1 moved the categories
 *  inline (contA's single-section pin never moved), asserted by the
 *  default suites + colour/colvar-default). Deltas censused
 *  27 Nov: golden family +15 qtext / +6 option black spans (plus, for the
 *  colour-variants fixture, the A3 blue "graph" + green "shows"); contA
 *  +27 / +82; contB +36 black + 1 grey in question text, +42 in options —
 *  every raw w:color census count minus its whitespace-only runs (a colour
 *  never wraps an empty piece); marking hexes (FF0000 + configured)
 *  painted ZERO times anywhere, in any combination.
 *  SCRUB-1 (2 Dec 2026): the pin values moved to the optional overlay
 *  (fixtures/pins-real.js). */
const COLOUR_ON_PINS = {};
/** D-28 canonical-edit pins (Round B, deliberately-red → measure → pin).
 *  Hashes only, never content (D-09). Measured 28 Nov from the first B
 *  build: each is the golden under DEFAULT_SETTINGS plus one canonical
 *  edit entry replayed by applySessionEdits — hashed TWICE from two
 *  independent parses before pinning (byte-equal by measurement, so the
 *  replay is deterministic by pin, not by hope). The edit suites assert
 *  these; the zero-edit side of the same suites re-asserts the standing
 *  default pin, which never moves for emphasis.
 *  H re-mint (29 Nov): all EDIT_PINS hashes re-measured after H1 moved
 *  the category blocks inline (the golden is multi-section).
 *  Round B-bis (28 Nov): liveWiringSha256 pins the REAL-wired
 *  session — the golden's stem, option and grader captures plus one
 *  add and one delete driven through bindEditable / onAddOption /
 *  onDeleteOption themselves (real input + blur events, the LIVE
 *  SESSION_EDITS store, the app's own card render for chip / audit /
 *  guardbox), hashed again from a second independent parse replayed
 *  through applySessionEdits. The only non-deterministic wiring bytes
 *  (blob: preview URLs) are inverted by the serialiser before hashing,
 *  so the pin reproduces offline. */
const EDIT_PINS = {};   // SCRUB-1 (2 Dec 2026): the nine edit pins moved to the overlay (fixtures/pins-real.js); the pin history lives in the comment above.

/** K/Round K ("add the missing answer", 28 Nov 2026) — the
 *  synthetic-unanswered family: the untouched fixture's export, the
 *  typed-answers export (both essays answered through the real capture
 *  pipeline), and the manual-mark export (A1 ticked through the real
 *  checkbox). Same deliberate-red -> measure -> pin discipline as
 *  EDIT_PINS: red at the first :9102 matrix run, measured from the
 *  suite's own got= details (28 Nov), pinned once the suites were green.
 *  Triple-consistency evidence before pinning: the default hash
 *  reproduced bit-exact through three independent parses — the simple
 *  suite's own, the typed suite's residue leg, and the manual suite's
 *  untick re-parse. The fixture's identity hash lives in FIXTURE_PINS
 *  like every fixture; a revert needs NO pin of its own — a clean
 *  re-parse must reproduce unansweredDefaultSha256 bit-exact, which the
 *  residue legs assert. H re-mint (29 Nov): this fixture is multi-section,
 *  so H1's inline category blocks moved the bytes — all three hashes
 *  re-measured at the hdelib deliberate-red matrix before pinning, and the
 *  triple-consistency held (simple suite, typed residue, manual untick).
 *  Hashes only, never content (D-09). */
const K_PINS = {
  unansweredDefaultSha256: 'ACE6C964A3AE882D56248E0B88AADAA79BE4C03AB6C6DA07E6BE27638AD916A2',
  unansweredTypedSha256: 'B62D6E5C8E8C6D8E64B3C54AE2AFCBB7511988C2EF20C59F2A10135FFF53A577',
  unansweredManualSha256: '5E3DD84B745D3F08E8C2D66C36368966B22F180CA73BF258710C2A27BA9D855C',
};

/* ── C/Round C ("remove / add questions", 29 Nov 2026): the three NEW byte
 *  identities this round mints, under K_PINS' deliberate-red protocol — each
 *  hash is declared BEFORE its suite's first green (the first measure run
 *  shows the assert red with the measured hash in its got= detail) and
 *  filling that hash is the only edit afterwards. removedDefaultSha256 =
 *  the synthetic-unanswered per-file export with MCQ-01 removed and nothing
 *  else (C1). addedMcqSha256 / addedSaqSha256 = the default export plus ONE
 *  fully resolved ADDED question (C2: an added MCQ with two options and a
 *  manual tick; an added SAQ with a typed model answer) — so "the blank
 *  added question rides the existing surfaces" is pinned as bytes, not
 *  words. No restore/discard/reload pin exists (each returns the K DEFAULT
 *  pin bit-exact, which the residue legs assert); no combined pin either
 *  (the combined legs census structure against the fixtures' own keeps).
 *  H re-mint (29 Nov): the two added-question exports re-measured — the
 *  C2-only additions carry no order row or grouping, so their names stay
 *  bare and only the H1 category blocks move (the added MCQ at the
 *  effective end re-opens Section A, interleaving A / B / A).
 *  removedDefaultSha256 is UNCHANGED by measure: the MCQ-removed export
 *  is all-essays, single-section — H1's byte-invariance witness.
 *  Hashes only, never content (D-09). */
const C_PINS = {
  removedDefaultSha256: 'D93C0A942B47089EEE626141183B7A917E73F05D7249AAE909BFE3905CACE6A5',
  addedMcqSha256: '710C93369BB05BD730AB443823F23E759F824DC75096DB5CDF050A4643921C4C',
  addedSaqSha256: '547680309A032213776F8378BC0D0390E2185DDB4A7292F3E1648C579CBC48D3',
};

/** E/Round E ("reorder + group the questions", 29 Nov 2026) — the NEW byte
 *  identities this round mints, under K_PINS/C_PINS' deliberate-red
 *  protocol: declared BEFORE the suites' first green (the first measure
 *  run shows the got= hash in the red assert details; filling it is the
 *  only edit afterwards). Each pins the synthetic-unanswered per-file
 *  export under one E state: reorderFree = ONE cross-type Move down
 *  (stored order B1,A1,B2, nothing else); replayOrder = the same bytes
 *  re-derived from a SECOND independent parse while the order row
 *  survives (the two hashes MUST be equal — that equality is the
 *  replay-identity assert; pinned again under its own name for
 *  provenance); groupedEssaysFirst = grouping ON, Essay / SAQ first
 *  (B1,B2,A1), no custom order; groupedWithinMove = grouping ON, MCQs
 *  first, one within-section Move up (A1,B2,B1); orderComposite = the
 *  full composite staged on paper A (grouping + custom order + typed
 *  answer + manual tick + one removed + one added). Hashes only, never
 *  content (D-09).
 *
 *  H re-mint (29 Nov): H1 moved the category blocks inline and H2
 *  position-stamped every ordered/grouped export name, so all five E
 *  hashes re-measured at the hdelib deliberate-red matrix. H2 also
 *  RETIRES the zero-new-pin states: grouping turns the stamps on even
 *  when the arrangement is unchanged, and the stamps ride the EXPORTED
 *  position — so the tick-on, back-to-MCQ and boundary-masked states are
 *  byte-identical to each other and mint the new groupedMcqFirstSha256,
 *  no longer the K DEFAULT pin.
 *  I re-mint (30 Nov, J2-grouping): the rest state becomes the seeded
 *  MCQ-first grouping and the stamp rule becomes ORDER-PREDICATED
 *  (10-writer) — so the H trio SPLITS. The tick-on and back-to-MCQ
 *  states (grouped == document order on this fixture, no order row)
 *  COLLAPSE back onto the bare default bytes: groupedMcqFirstSha256
 *  re-mints to the K DEFAULT pin's own ACE6C964…916A2 and is asserted
 *  BESIDE that pin (bare-equals-default, the pack's own "grouped ==
 *  natural ⇒ BARE" rule; derived, then red-rendered and confirmed at
 *  the first :9102 measure, filled once). The boundary-masked state
 *  alone still carries the freeRow stamps — its H-era bytes survive
 *  unchanged under the NEW name groupedMaskedSha256 (the retired hash
 *  value, kept byte-identical; tag J2-grouping). groupedEssaysFirst and
 *  groupedWithinMove keep their H bytes (both genuinely RE-ORDER);
 *  reorderFree / replayOrder ride the order-row trigger; orderComposite
 *  rides its own freeRow — all unchanged by J2. */
const E_PINS = {
  reorderFreeSha256: '44488805DF83094526E8F5D9596CE54E6175A2D37A628B006966D2BF0EF924C1',
  replayOrderSha256: '44488805DF83094526E8F5D9596CE54E6175A2D37A628B006966D2BF0EF924C1',
  groupedEssaysFirstSha256: '7477AC331016C46F8F585E27A98A82A644DF8242BB3972E9D999EDF9B3C1B7A4',
  groupedWithinMoveSha256: '89AB7A5CC80253ACDAE9AE83B951B1139FED026C3ED19EDCB6CCCC75E9F57696',
  groupedMaskedSha256: '715F116E8EEBE93B8DDD768D9CC54B63AEB21C4BC752A2F46883FB76A2222270',
  groupedMcqFirstSha256: 'ACE6C964A3AE882D56248E0B88AADAA79BE4C03AB6C6DA07E6BE27638AD916A2',
  orderCompositeSha256: 'E22D31555907BA5E53FFAEBAE28754CDEC6B42DEA97811E3880F7846FEB0F08A',
};

/** G/Round G2 ("trilingual UI", 30 Nov 2026) — the round's TWO new pins,
 *  under K_PINS/C_PINS/E_PINS' deliberate-red protocol: declared BEFORE the
 *  suites' first green (the first :9102 measure run shows each got= hash in
 *  its red assert detail; filling it verbatim is the only edit afterwards).
 *  localeKeySetsSha256 freezes the pl + fa key universes in canonical join
 *  (Object.keys order = the spliced en-mirror order, '~~' between locales) —
 *  any key added, dropped or reordered in either locale block moves it, by
 *  design. faComposeSampleSha256 freezes a canonical COMPOSED sample under
 *  fa (shell + the selector label + status + answer-key + guard + the two
 *  attr(data-ph) ghosts, '\u0001'-joined) — proof the dictionary composes
 *  in the browser, not merely exists, with Western digits mandated. Hashes
 *  only, never content (D-09). */
const G2_PINS = {
  /* Deliberate-red ledger (first :9102 measure, 30 Nov — the two got=
   * details recorded verbatim from the red run before filling; pin A's
   * first transcription flipped one hex digit — ground-truthed against a
   * node-side sha256 of the same canonical join before the fill stood):
   *   localeKeySetsSha256 got=2153AF051A9503EE91E33CD3F90750AFDA4F18D80F3A52BC6DD9E904709ABB08
   *   faComposeSampleSha256 got=01E1A72A742E29599B54A8471747B2E0D9E38C85C44F0041949C2FBEDD7F1A69
   * I re-mint (D-37, 30 Nov): the sweep dropped 'KEATS' from the fa strings
   * this sample composes, so this pin alone moves; the key universes were
   * not touched, so the localeKeySets freeze above still stands. Measured on
   * the post-sweep :9102 matrix (79 runs, this one the designed red), the
   * got recorded verbatim before filling:
   *   faComposeSampleSha256 got=1F94266E863F221C158AAF3FBFF1FE49573C69959CBE733DBFA7880C8D20B55C */
  /* I/Round I re-mint (30 Nov, D-38 J1): the settings pair
   * 'ui.settings.stripQuestionNumbers-label/-hint' was spliced before
   * 'ui.settings.outputMode-label' in every culture (the en-mirror order),
   * so both key universes move +2 strings each and the freeze with them.
   * The pre-re-mint pin (the G2 first measure, above) was
   * 2153AF051A9503EE91E33CD3F90750AFDA4F18D80F3A52BC6DD9E904709ABB08.
   * Measured on the pre-fill :9102 matrix (79 runs, this one the designed
   * red alongside the census literal), the got recorded verbatim:
   *   localeKeySetsSha256 got=6E86342D28BFCFAAC8CB5A2646FF4B201031053AB49F98FF2839BAF32F341897
   * I/Round I J3 re-mint (30 Nov, pack Stage J): the per-type subset
   * export quartet 'ui.export.mcq-only/-aria' + 'ui.export.saq-only/
   * -aria' was spliced before 'ui.export.download' in every culture
   * (the en-mirror order), so both key universes move once more, +4 each
   * (2 strings + 2 parameterised functions). The pre-J3 pin is the J1
   * re-mint value above. Measured on the pre-fill :9102 wave-A matrix
   * (55 runs; this row the designed red beside the census literal, the
   * faCompose freeze staying green — its own sample composes none of the
   * new keys), the got recorded verbatim:
   *   localeKeySetsSha256 got=0BD836820927797F0D298890E3F4067108D040BA19CCE48DDD186293FC3FC4C4
   * I/Round I J4 re-mint (30 Nov, pack Stage J): the missing-questions
   * recovery set 'ui.gaps.*' (17 keys: 12 strings + 5 parameterised
   * functions) was spliced before 'ui.add.note-grouped' in every
   * culture (the en-mirror order), so both key universes move once
   * more. The pre-J4 pin is the J3 re-mint value above (0BD83682...3C4C4).
   * Measured on the pre-fill :9102 wave-A matrix (55 runs; this row the
   * designed red beside the census literal, the faCompose freeze staying
   * green - its own sample composes none of the recovery copy), the got
   * recorded verbatim: localeKeySetsSha256 got=E4D287B78AEE42FFF621C684AF3E31EAEF0750579AFED791EF382A4AFDBAF42A */
  /* R1 route-fix rider (1 Dec): FIX-1's never-silent empty-section warning
   *  (one parameterised fn) plus FIX-2's settings pair (the two pl-strings
   *  label + hint of stripQuestionNumbersThroughMarkup) add 3 keys to every
   *  locale — the en census moves 368→371 (strings 262→264, fns 106→107) —
   *  so the pl+fa key-set freeze re-mints down the same cut, the same
   *  tandem discipline as J1/J3/J4. All three locales measured 371/371/371
   *  live R1; got recorded verbatim:
   *  EAB97E4BF36B526315535238AA1AAC67B33664F705B863D14C9561728C03F90B */
  /* Round U (U1, 2 Dec): the parse auto-admit audit note adds ONE
   *  parameterised key ('parse.note.autoAdmit') to every culture - the
   *  en census moves 371 to 372 (strings 264 unchanged; fns 107 to 108)
   *  - so the pl+fa key-set freeze re-mints down the same cut, the same
   *  tandem discipline as J1/J3/J4/R1. The faComposeSample freeze stays
   *  (the sample composes none of the new key). Measured on the pre-fill
   *  run; the got recorded verbatim before filling:
   *  U1 got=E8243DAFBEC1A00E1C4964DBB1BF6A91E9822201323896F4294691C8EB49206E
   *  (the only red of the 99-run pre-fill matrix; every census row and
   *  both U1 suites green around it). */
  /* Round U (U2, 3 Dec): paste-to-add adds four string keys to every
   *  culture - 'ui.add.paste', its grouped/plain tooltips, and the
   *  dialog's own title - so the en census moves 372 to 376 (strings
   *  264 to 268; fns 108 unchanged) and the pl+fa key-set freeze
   *  re-mints down the same cut, the same tandem discipline as U1.
   *  Measured on the pre-fill run; the got recorded verbatim before
   *  filling:
   *  U2 got=6CE75D4D4099072CE431D42ABF6DB17ED5DA2BE40B5ED471B4E6DFAE2D712B87
   *  (the freeze the only app-level red of the 100-run pre-fill matrix,
   *  beside the u2 row's own three first-draft defects - suite-side a
   *  scoping slip, a chip-shape slip and a hard sleep, all fixed in
   *  this unit before any commit; every census row green around it). */
  /* Round V (V1, 3 Dec): the folded rules strip needs its own caption -
   *  'ui.editnote.summary', ONE string key in every culture (the body
   *  stays byte-frozen to ui.editnote) - so the en census moves 376 to
   *  377 (strings 268 to 269; fns 108 unchanged) and the pl+fa key-set
   *  freeze re-mints down the same cut, the same tandem discipline as
   *  U1/U2. The faComposeSample freeze stays (the sample composes none
   *  of the new key); the fa caption value is the author's to verdict
   *  (the PROVISIONAL record sits in the gate-3 note). Measured on the
   *  pre-fill run; the got recorded verbatim before filling:
   *  V1 got=508BDA24B680BDF17319D46F078E0C026521D43ECC5C955C55DF6E8E064ABEB1
   *  (the pre-fill matrix's only reds: this freeze, the census count
   *  and the two rows that read the freeze - u7/about-fa and
   *  u8/addcolour; every other row green around them, v1/quiet-page
   *  included at 7/7 on both worlds). */
  /* Round V (V2, 3 Dec): the QOG home's empty line is ONE minted string
   *  key in every culture ('ui.settings.grouping-empty') - the en census
   *  moves 377 to 378 (strings 269 to 270; fns 108 unchanged) and the
   *  pl+fa key-set freeze re-mints down the same cut, the same tandem
   *  discipline as U1/U2/V1. The faComposeSample freeze stays (the
   *  sample composes none of the new key); the fa empty-line value stays
   *  PROVISIONAL (the gate-3 note records it, beside the V1 fa caption).
   *  Measured on the pre-fill run, the same got on both worlds;
   *  recorded verbatim before filling:
   *  V2 got=F932694C187F6F581DA88F0913B7417D3614DBE2B30E2625E5D9265E2DC26F97
   *  (the pre-fill matrix's only reds: this freeze, the census count and
   *  the two rows that read the freeze - u7/about-fa and u8/addcolour;
   *  v2/settings-gear itself 14/14 on both worlds once the part-fold
   *  close became a LIVE carry - a close click and a panel rebuild can
   *  land inside ONE task, ahead of the fold's own toggle record). */
  /* Round V part 2 (V4, 4 Dec): the sticky app bar mints NINE string keys
   *  to every culture (the brand line, the Settings trigger's label, the
   *  Help overlay's heading + five concise paragraphs, the Donate anchor's
   *  word) - so the en census moves 378 to 387 (strings 270 to 279; fns
   *  108 unchanged) and the pl+fa key-set freeze re-mints down the same
   *  cut, the same tandem discipline as U1/U2/V1/V2. The faComposeSample
   *  freeze stays unmoved (the sample composes none of the new keys; the
   *  cycle row 7/7 green on the same matrix). Measured on the post-parity
   *  pre-fill wave-1 run (:9100, dpr 1.5, 54 runs) - the second pre-fill
   *  measure, after the D1/D2 repairs and the design-parity pass, with
   *  v4/app-bar 24/24, v2/settings-gear 14/14 (the R1 glyph re-pin + the
   *  R2 dpr-hairline floor), console 0; the got recorded verbatim before
   *  filling:
   *  V4 got=5C8601DC05B23D3301747CE3D2BFEB21D7433D3348FC1E4E3440CAF3D59E4550
   *  (that run's only reds: this freeze, the census count and the two
   *  rows that read the freeze - u7/about-fa and u8/addcolour). */
  /* Round V part 5 (V5, 5 Dec): the marks ladder mints THIRTEEN keys to
   *  every culture (the marking fold's quartet - four label/hint pairs -
   *  the toolbar marks pair, the card total/zero pair: TWELVE strings in
   *  all, plus the export audit's own marks part as ONE parameterised
   *  function) - so the en census moves 387 to 400 (strings 279 to 291;
   *  fns 108 to 109) and the pl+fa key-set freeze re-mints down the same
   *  cut, the same tandem discipline as V1/V2/V4. The faComposeSample
   *  freeze stays unmoved (the sample composes none of the new keys; the
   *  cycle row green on the same matrix). Measured on the pre-fill mid
   *  run (:9100, dpr 1, vw 1000) - two-wave drops over the nine
   *  synthetics, poll-freeze at 1.6 s, console error-level 0 - the got
   *  recorded verbatim before filling, and byte-verified live against a
   *  node-side vm ground truth of the same canonical join (the harness
   *  first reproducing the standing V4 pin off git HEAD):
   *  V5 got=43C5A1C074B3794A8AA9FD57EE46713B406CFA94669A9DF4A3488942ADB27CEF
   *  (that run's only reds: this freeze and the two rows that read the
   *  freeze - u7/about-fa and u8/addcolour; the census count assert
   *  already green at its filled literal 400/291/109, confirmed live;
   *  v4e/marks-ladder itself 4/4 and v2/settings-gear 15/15 on the
   *  same run). */
   /* Round V part 6 (V6, 5 Dec - the clean-workspace broom): the bar
    *  family's clears-papers item mints TWO plain string keys to every
    *  culture (the aria belt that names the icon-only item at every
    *  tier, and the two-step disarm's toast line) - so the en census
    *  moves 400 to 402 (strings 291 to 293; fns 109 unchanged) and the
    *  pl+fa key-set freeze re-mints down the same cut, the same tandem
    *  discipline as V4/V5. The faComposeSample freeze stays unmoved
    *  (the sample composes none of the new keys). Measured on the
    *  pre-fill mid run (:9100, dpr 1, vw 1000) - two-wave drops over
    *  the nine synthetics, poll-freeze at 1.6 s, console error-level 0
    *  - the got recorded verbatim before filling, and byte-verified
    *  live against a node-side vm ground truth of the same canonical
    *  join (the harness first reproducing the standing V5 pin off git
    *  HEAD):
    *  V6 got=C84DC24055E78E0789317969AAE061110FC6E08E20DC24513B0F0BCB69C21A6A
    *  (that run's only reds: this freeze and the two rows that read the
    *  freeze - u7/about-fa and u8/addcolour; the census count assert
    *  already green at its filled literal 402/293/109, confirmed live;
    *  v5/broom-clean itself 4/4 and v2/settings-gear 15/15 on the same
    *  run - the settings shape never moved, so v2 stays 15/15 with no
    *  re-pin, both states disclosed in the round's stop report. The
    *  first pre-fill draw had also reddened the v5 row's (c) leg on a
    *  store expectation that reached past the prescribed sweep - the
    *  name-scoped repair and the banked got live with the round's
    *  evidence). */
   /* Round V part 7 (V7, 5 Dec - the marks-display amendment, dispatch
    *  v4f): the MCQ fold summary's marks chip mints ONE parameterised
    *  fn to every culture (ui.folds.marks-chip; the fa value PROVISIONAL,
    *  the house word from essay-qtype) - so the en census moves
    *  402/293/109 to 403/293/110 and the pl+fa key-set freeze re-mints
    *  down the same cut, the same tandem discipline as V5/V6. The
    *  faComposeSample freeze STAYS: the sample composes
    *  ui.folds.essay-qtype's own fn bytes - the summary's call-site
    *  re-point (q.grade to the resolver) never enters the sample.
    *  Measured node-side first (a vm ground truth of the same canonical
    *  join), byte-verified live on the pre-fill mid run (:9100, vw
    *  1000, two-wave drops over the nine synthetics, poll-freeze at
    *  1.6 s, console error-level 0) - the got recorded verbatim before
    *  filling:
    *  V7 got=012061D73B49D9B3CB2524591787FB5DEEC814B2504013DD1A4F96C300BC87D3 */
   /* Round V part 9 (V9, 6 Dec - the marks-provenance voices): the summary
  *  voices' default-rung restatement mints ONE parameterised fn to every
  *  culture (ui.folds.marks-assumed, the title/aria line naming the assumed
  *  mark beside the dashed cue; the fa value PROVISIONAL) - so the en
  *  census moves 407/296/111 to 408/296/112 and the pl+fa key-set freeze
  *  re-mints down the same cut, the same tandem discipline as V4/V5/V7.
  *  The faComposeSample freeze STAYS: the sample composes no new key.
  *  Measured node-side first (a vm ground truth of the same canonical
  *  join), byte-verified live at first-red on both worlds (:9100/:9101,
  *  vw 1000, two-wave drops over the nine synthetics, poll-freeze at
  *  1.6 s, console error-level 0) - the got recorded verbatim before
  *  filling:
  *  V9 got=C94FD5D96B71B9765A0B2078E2D88BBF1585722B95B3B2A2E07B1E2B73356707
  *  (that run's only reds: this freeze and the two rows that read the
  *  freeze - u7/about-fa and u8/addcolour; the census count assert
  *  already green at its filled literal 408/296/112, confirmed node-side
  *  before any draw; v4g/marks-provenance itself 4/4 from birth and
  *  v2/settings-gear 15/15 on the same draws). */
   /* Round V part 10 (V10, 6 Dec - Word picture crops + the guardbox
  *  dark pair): the applyWordCrops setting row mints TWO string keys to
  *  every culture (ui.settings.applyWordCrops-label + -hint; the fa
  *  values PROVISIONAL) - so the en census moves 408/296/112 to
  *  410/298/112 and the pl+fa key-set freeze re-mints down the same
  *  cut, the same tandem discipline as V4/V5/V7/V9. The
  *  faComposeSample freeze STAYS: the sample composes no new key.
  *  Measured node-side first (a vm ground truth of the same canonical
  *  join), byte-verified live at first-red on both worlds (:9100/:9101,
  *  vw 1000, two-wave drops over the nine synthetics, poll-freeze at
  *  1.6 s, console error-level 0) - the got recorded verbatim before
  *  filling:
  *  V10 got=DB98C548984415D6E133505D7286451E254EF1B04CE535C73827271230D0E6EF
  *  (that run's only reds: this freeze and the two rows that read the
  *  freeze - u7/about-fa and u8/addcolour; the census count assert
  *  already green at its filled literal 410/298/112, confirmed node-side
  *  before any draw; v4h/word-crop itself 4/4 at the pre-amendment A
  *  draw and 5/5 post-amendment at the B draw, all from birth, and
  *  v2/settings-gear 15/15 on the same draws after the disclosed
  *  sibling-layer wedge fix; the round's mid-flight verifier amendment
  *  (iv) re-aimed 05's srcRect read at its SIBLING home and grew the
  *  row to 5 asserts - disclosed in the stop report). */
   /* Round V part 11 (V11, 6 Dec - the picture-revert keep-note): the
  *  per-question revert's LAST missed layer (the D-17 picture-swap map)
  *  mints ONE string key to every culture - 'ui.picknote.shared-picture',
  *  the loud keep-note when a swapped picture is shared and its row
  *  must stay (the fa value PROVISIONAL) - so the en census moves
  *  410/298/112 to 411/299/112 and the pl+fa key-set freeze re-mints
  *  down the same cut, the same tandem discipline as V4/V5/V7/V9/V10.
  *  The faComposeSample freeze STAYS: the sample composes no new key.
  *  Measured node-side first (a vm ground truth of the same canonical
  *  join), byte-verified live at first-red on both worlds (:9100/:9101,
  *  vw 1000, two-wave drops over the nine synthetics, poll-freeze at
  *  1.6 s, console error-level 0) - the got recorded verbatim before
  *  filling:
  *  V11 got=BDC6D9B5FA0ECAA760AC3FEABFF11DE74CF561B3EDD6E567F386A6D84728A008
  *  (that run's only reds: this freeze and the two rows that read the
  *  freeze - u7/about-fa and u8/addcolour; the census count assert
  *  already green at its filled literal 411/299/112, confirmed node-side
  *  before any draw; v4i/picture-revert itself 5/5 on both worlds at
  *  first-red, green from birth on the fixed tree - the author's
  *  picture-swap report is the defect this row closes). */
   /* Round V part 12 (V12, 6-7 Dec - the first-load chips): the standing
  *  card header gains the always-on kept-census chip (an arity-2 fn:
  *  uiT(key, mcqs, saqs) composes the kept: N questions line with
  *  N = m + s) and two count>0-only action chips - unsupported
  *  pictures, missing model answer - REAL buttons running their
  *  scoped K routes; three new fn keys x three cultures spliced
  *  after each culture's ui.picknote.shared-picture: the en census
  *  moves 411/299/112 to 414/299/115 and the pl+fa key-set freeze
  *  re-mints down the same cut, the V4/V5/V7/V9/V10/V11 tandem
  *  discipline. The faComposeSample freeze STAYS: the chips
  *  compose no new key. Measured node-side first (the v4e vm
  *  ground truth over the landed 00-i18n, re-derived again by the
  *  spawn at fill time), byte-verified live at first-red on both
  *  worlds (:9100/:9101, vw 1000, two-wave drops over the nine
  *  synthetics, poll-freeze at 1.6 s, console error-level 0) -
  *  the got recorded verbatim before filling:
  *  V12 got=0E2F077F68EED875C4D5E58B377BAA333A051601AA5C34712D440CC06FE7EDEE
  *  (that run's only reds: this freeze and the two rows that read
  *  the freeze - u7/about-fa, u8/addcolour - plus the v7 row's own (e)
  *  rider, a mint-side mis-freeze re-scoped the same night at
  *  11:13219-13247 (the drive-3 typed-answer re-bless is the
  *  standing pipeline's own export write, never a chip click); the census
  *  count assert already green at its filled literal 414/299/115,
  *  confirmed node-side before any draw; regreen owes this row
  *  5/5). */
  localeKeySetsSha256: '0E2F077F68EED875C4D5E58B377BAA333A051601AA5C34712D440CC06FE7EDEE',
  faComposeSampleSha256: '1F94266E863F221C158AAF3FBFF1FE49573C69959CBE733DBFA7880C8D20B55C',
};

/** J/F4 synthetic picture bytes — a fixed 1×1 PNG, never exam content: the
 *  editor-image suites stand in for the picked file with these bytes. The
 *  suites never decode pixels; the sniff asserts the magic bytes, the
 *  export asserts the base64 verbatim, so determinism holds by literal. */
const SYNTH_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function makeAssert() {
  const results = [];
  const assert = (name, cond, detail) => results.push({ name, ok: !!cond, detail: String(detail) });
  const done = () => {
    const passed = results.filter((r) => r.ok).length;
    return { passed, total: results.length, allPassed: passed === results.length, results };
  };
  return { assert, done, results };
}
const ID = (paper, id) => (paper ? paper.questions.find((x) => x.id === id) : null);
const correctIndices = (paper, id) => {
  const m = ID(paper, id);
  if (!m) return null;
  const out = [];
  (m.options || []).forEach((o, i) => { if (o.correct) out.push(i); });
  return out;
};
const flagCodes = (paper, id) =>
  ((ID(paper, id) || { flags: [] }).flags || []).map((f) => f.code).sort();
const flaggedList = (paper) =>
  paper.questions.filter((x) => x.flags && x.flags.length).map((x) => x.id).join(',');

function assertCorrectMap(paper, assert, label, map) {
  for (const id of Object.keys(map)) {
    const m = ID(paper, id);
    const idx = m ? m.options.findIndex((o) => o.correct) : -99;
    assert(label + id + ': correct option index ' + map[id], idx === map[id],
      'parsed=' + (m ? idx : '(question missing)'));
  }
}
function assertStructuralParity(paper, assert, label) {
  const mcqs = paper.questions.filter((x) => x.type === 'multichoice');
  const essays = paper.questions.filter((x) => x.type === 'essay');
  assert(label + 'total questions parsed = 46', paper.questions.length === 46, 'got ' + paper.questions.length);
  assert(label + 'MCQ count = 40', mcqs.length === 40, 'got ' + mcqs.length);
  assert(label + 'essay count = 6', essays.length === 6, 'got ' + essays.length);
  assert(label + 'MCQ ids A1..A40 in order',
    mcqs.every((m, i) => m.id === 'A' + (i + 1)), mcqs.map((m) => m.id).join(','));
  assert(label + 'essay ids B1..B6 in order',
    essays.every((e, i) => e.id === 'B' + (i + 1)), essays.map((e) => e.id).join(','));
  assert(label + 'names use leading zeros (A01…B06)',
    paper.questions[0].name === 'A01' && paper.questions[45].name === 'B06',
    paper.questions[0].name + ' … ' + paper.questions[45].name);
  assert(label + 'every MCQ: exactly 4 options',
    mcqs.every((m) => m.options.length === 4), 'violations: ' +
      mcqs.filter((m) => m.options.length !== 4).map((m) => m.id).join(','));
  for (const [id, grade] of Object.entries(GOLDEN.essayGrades)) {
    const e = ID(paper, id);
    assert(label + id + ': marks sum = ' + grade, e && e.grade === grade, 'got ' + (e ? e.grade : '?'));
    assert(label + id + ': grader info present', e && !!e.graderInfo, e ? (e.graderInfo ? 'yes' : 'EMPTY') : '?');
  }
  for (const [id, files] of Object.entries(GOLDEN.files)) {
    const m = ID(paper, id);
    const got = (m && m.files ? m.files.map((f) => f.name) : []).join(',');
    assert(label + id + ': images = [' + files.join(',') + ']', got === files.join(','), 'got [' + got + ']');
  }
  const mathTotal = paper.questions.reduce((s, x) => s + (x.mathCount || 0), 0);
  assert(label + 'equation zones parsed = 14', mathTotal === GOLDEN.mathCount, 'got ' + mathTotal);
  assert(label + 'module code = ' + GOLDEN.moduleCode, paper.meta.moduleCode === GOLDEN.moduleCode, String(paper.meta.moduleCode));
  assert(label + 'module name = ' + GOLDEN.moduleName, paper.meta.moduleName === GOLDEN.moduleName, String(paper.meta.moduleName));
  assert(label + 'period = ' + GOLDEN.periodDate, paper.meta.periodDate === GOLDEN.periodDate, String(paper.meta.periodDate));
  assert(label + 'period number = ' + GOLDEN.periodNumber, paper.meta.periodNumber === GOLDEN.periodNumber, String(paper.meta.periodNumber));
  assert(label + 'EMF flagged unsupported on A27 only',
    paper.questions.filter((x) => x.flags.some((f) => f.code === 'unsupported-image'))
      .map((x) => x.id).join(',') === 'A27',
    paper.questions.filter((x) => x.flags.some((f) => f.code === 'unsupported-image')).map((x) => x.id).join(','));
}
/* legacy gate-1 body (kept as the golden default-run checker; census values
   updated per the D-10 iterate trail recorded in GOLDEN) */
/** Global stem-separator guarantee (agent.md §5.2, fixed 23 Nov): with the
 *  separator class consumed, no question body or option text may START with
 *  ".", ")", ":" or whitespace — in plain or html. Called from every fixture
 *  suite so the fix is pinned across all papers. */
function assertStemCleanliness(paper, assert, label) {
  const bad = [];
  for (const q of paper.questions) {
    if (/^[.\s):]/.test(q.text || '')) bad.push(q.id + '.text');
    if (/^[.\s):]/.test((q.html || '').replace(/^(<p>)+/, ''))) bad.push(q.id + '.html');
    for (const o of q.options || []) if (/^[.\s):]/.test(o.text || '')) bad.push(q.id + '.opt');
  }
  assert(label + 'stems: no question/option text starts with "." / ")" / ":" / whitespace (§5.2)',
    bad.length === 0, bad.join(','));
}

/** Global option-label guarantee (agent.md §5.2, fixed 23 Nov — verifier find):
 *  Moodle re-letters options a)…d) itself, so the Word label (“A. …”, “a) …”)
 *  must never survive into the STORED plain/html the writer exports — and
 *  neither may leading whitespace, whatever shape Word wrote it in (inside
 *  the label run “ A. …” or as a space-only run before the label run;
 *  MCQ-09/MCQ-10 evidence). The stem-cleanliness assert above checks the
 *  derived, trimmed `o.text` only — that derived copy hid both defects. */
function assertOptionLabelsStripped(paper, assert, label) {
  const bad = [];
  for (const q of paper.questions) {
    (q.options || []).forEach((o, i) => {
      const id = q.id + '.' + (i + 1);
      if (/^[.\s):\]]/.test(o.plain || '')) bad.push(id + '.ws');
      if (/^[A-Ea-e][.)\]]/.test(o.plain || '')) bad.push(id + '.label');
      const h = (o.html || '').startsWith('<') ? '' : (o.html || '');
      if (/^[.\s):\]]/.test(h)) bad.push(id + '.html');
    });
  }
  assert(label + 'options: no Word labels or leading whitespace in stored plain/html (§5.2)',
    bad.length === 0, bad.join(','));
}

function runGoldenAsserts(paper, assert) {
  const q = (id) => ID(paper, id);
  const mcqs = paper.questions.filter((x) => x.type === 'multichoice');

  assert('total questions parsed = 46', paper.questions.length === 46, 'got ' + paper.questions.length);
  assert('MCQ count = 40', mcqs.length === 40, 'got ' + mcqs.length);
  assert('essay count = 6', paper.questions.filter((x) => x.type === 'essay').length === 6,
    'got ' + paper.questions.filter((x) => x.type === 'essay').length);
  assert('MCQ ids A1..A40 in order',
    mcqs.every((m, i) => m.id === 'A' + (i + 1)), mcqs.map((m) => m.id).join(','));
  assert('essay ids B1..B6 in order',
    paper.questions.filter((x) => x.type === 'essay').every((e, i) => e.id === 'B' + (i + 1)),
    paper.questions.filter((x) => x.type === 'essay').map((e) => e.id).join(','));
  assert('names use leading zeros (A01…B06)',
    paper.questions[0].name === 'A01' && paper.questions[45].name === 'B06',
    paper.questions[0].name + ' … ' + paper.questions[45].name);

  // stem-separator fix (agent.md §5.2, 23 Nov): dotted/spaced stems consumed
  // their separator — no more ". " leaking into exported question text.
  // Dotted “A1.”, spaced “A3 ”, tab-separated “A31” — all three shapes from
  // the golden; the glued-looking A31 is actually TAB-separated (raw-XML probe).
  assert('stem fix: A1 (dotted “A1.”) text starts with the stem content, not “. ”',
    q('A1').text.startsWith(REAL_NEEDLES.stemA1), q('A1').text.slice(0, 40));
  assert('stem fix: A3 (spaced “A3 ”) text starts with the stem content',
    q('A3').text.startsWith(REAL_NEEDLES.graphStart), q('A3').text.slice(0, 40));
  assert('stem fix: A31 (tab after the number) text starts clean and is NOT flagged glued',
    q('A31').text.startsWith(REAL_NEEDLES.stemA31) &&
    !q('A31').flags.some((f) => f.code === 'glued-stem'),
    q('A31').text.slice(0, 40) + ' flags=' + q('A31').flags.map((f) => f.code).join(','));
  // Option-label fix (§5.2, verifier 23 Nov): MCQ-09/MCQ-10 options are
  // br-chunks whose Word text STARTS with whitespace — inside the label run
  // (“ A. [option a text] ”) or as a space-only run before the label run
  // (MCQ-10 opt b) — so the match/trim disagreement left the author
  // “A./B./C./D.” labels beside Moodle’s own a)…d) re-lettering. Both shapes
  // must resolve to the bare content in the stored plain the writer exports.
  if (REAL_PRESENT) {
    assert('option fix: MCQ-09 options (label inside a space-led run) start at the content',
      q('A9').options[0].plain === REAL_NEEDLES.optA9a &&
      q('A9').options[1].plain === REAL_NEEDLES.optA9b &&
      q('A9').options[2].plain.startsWith(REAL_NEEDLES.optA9c) &&
      q('A9').options[3].plain === REAL_NEEDLES.optA9d,
      q('A9').options.map((o) => JSON.stringify(o.plain.slice(0, 30))).join(' '));
  }
  if (REAL_PRESENT) {
    assert('option fix: MCQ-10 options (incl. the space-only-run shape on opt b) start clean',
      q('A10').options.map((o) => o.plain).join('|') ===
        REAL_NEEDLES.optA10Set,
      q('A10').options.map((o) => JSON.stringify(o.plain)).join(' '));
  }
  assertStemCleanliness(paper, assert, '');
  assertOptionLabelsStripped(paper, assert, '');
  // D-17 item 4a (verifier find): option-hosted equations now counted.
  // The golden carries exactly 8 (verifier-observed); the chip decomposition
  // (stem+options+marking notes) must equal every question's mathCount, so
  // an equation can never again render with no chip coverage.
  const chipParts = paper.questions.map((q) => equationChipCount(q));
  const optTotal = chipParts.reduce((s, c) => s + c.opt, 0);
  assert('4a chips: option-hosted equations on this paper = 8',
    optTotal === 8, 'got ' + optTotal);
  assert('4a chips: chip count (stem+options+notes) equals mathCount for every question',
    chipParts.every((c, i) => c.stem + c.opt + c.grader === paper.questions[i].mathCount),
    'mismatches: ' + chipParts.map((c, i) =>
      c.stem + c.opt + c.grader === paper.questions[i].mathCount ? '' :
        paper.questions[i].id + '(' + c.stem + '+' + c.opt + '+' + c.grader +
        ' vs ' + paper.questions[i].mathCount + ')').filter(String).join(','));
  const firstOptQ = paper.questions.find((q) => {
    const c = equationChipCount(q);
    return c.opt > 0 && c.stem === 0;
  });
  assert('4a chips: an options-only equation question labels its chip "(in options)"',
    !!firstOptQ && /^equation \(in options\): /.test(questionEquationChip(firstOptQ)),
    firstOptQ ? questionEquationChip(firstOptQ) : 'no options-only question found');

  // options & correctness (D-10 updated census: A5/A6 marked via paragraph-mark shading)
  for (const [id, expected] of Object.entries(GOLDEN.correct)) {
    const m = q(id);
    const n = m ? m.options.length : 'missing';
    assert(id + ': 4 options', n === 4, 'options=' + n);
  }
  assertCorrectMap(paper, assert, '', GOLDEN.correct);
  assert('every MCQ: exactly 4 options',
    mcqs.every((m) => m.options.length === 4), 'violations: ' +
      mcqs.filter((m) => m.options.length !== 4).map((m) => m.id).join(','));

  // expected flags (exact census)
  for (const [id, codes] of Object.entries(GOLDEN.flags)) {
    const got = flagCodes(paper, id).join(',');
    assert(id + ': flags = ' + codes.join(','), got === codes.slice().sort().join(','), 'got: ' + got);
  }
  const flagged = paper.questions.filter((x) => x.flags && x.flags.length);
  assert('flag census: exactly A27 flagged (A5/A6 marking added by D-10)',
    flagged.length === 1 && flagged.map((x) => x.id).join(',') === 'A27',
    'count=' + flagged.length + ' [' + flagged.map((x) => x.id).join(',') + '] ' +
    'codes=' + JSON.stringify(flagged.map((x) => x.flags.map((f) => f.code).join('+'))));
  for (const [id, style] of Object.entries(GOLDEN.markingStyles)) {
    const m = q(id);
    assert(id + ': markingStyle = ' + style, m && m.markingStyle === style,
      'got ' + (m ? m.markingStyle : '(missing)'));
  }
  assert('no marking-conflict anywhere on golden',
    paper.questions.every((x) => !x.flags.some((f) => f.code === 'marking-conflict')),
    paper.questions.filter((x) => x.flags.some((f) => f.code === 'marking-conflict')).map((x) => x.id).join(','));

  // essays
  for (const [id, grade] of Object.entries(GOLDEN.essayGrades)) {
    const e = q(id);
    assert(id + ': marks sum = ' + grade, e && e.grade === grade, 'got ' + (e ? e.grade : '?'));
    assert(id + ': grader info present', e && !!e.graderInfo, e ? (e.graderInfo ? 'yes' : 'EMPTY') : '?');
    assert(id + ': body non-empty', e && !!e.text.trim(), e ? ('len=' + e.text.length) : '?');
  }
  // B4 must have its marks from the BODY only (answer-block “Allocation of marks” excluded)
  assert('B4 grade excludes answer-block mark allocations', q('B4') && q('B4').grade === 10,
    q('B4') ? String(q('B4').grade) : '?');

  // files & images
  for (const [id, files] of Object.entries(GOLDEN.files)) {
    const m = q(id);
    const got = (m && m.files ? m.files.map((f) => f.name) : []).join(',');
    assert(id + ': images = [' + files.join(',') + ']', got === files.join(','), 'got [' + got + ']');
  }
  assert('EMF flagged unsupported on A27 only',
    paper.questions.filter((x) => x.flags.some((f) => f.code === 'unsupported-image'))
      .map((x) => x.id).join(',') === 'A27',
    paper.questions.filter((x) => x.flags.some((f) => f.code === 'unsupported-image')).map((x) => x.id).join(','));

  // equations
  const mathTotal = paper.questions.reduce((s, x) => s + (x.mathCount || 0), 0);
  assert('equation zones parsed = 14', mathTotal === GOLDEN.mathCount, 'got ' + mathTotal);
  assert('no unsupported-equation flags',
    paper.questions.every((x) => !x.flags.some((f) => f.code === 'unsupported-equation')),
    paper.questions.flatMap((x) => x.flags.filter((f) => f.code === 'unsupported-equation')
      .map(() => x.id)).join(','));

  // cover metadata
  assert('module code = ' + GOLDEN.moduleCode, paper.meta.moduleCode === GOLDEN.moduleCode, String(paper.meta.moduleCode));
  assert('module name = ' + GOLDEN.moduleName, paper.meta.moduleName === GOLDEN.moduleName, String(paper.meta.moduleName));
  assert('period = ' + GOLDEN.periodDate, paper.meta.periodDate === GOLDEN.periodDate, String(paper.meta.periodDate));
  assert('period number = ' + GOLDEN.periodNumber, paper.meta.periodNumber === GOLDEN.periodNumber, String(paper.meta.periodNumber));

  // boilerplate
  const dropped = paper.droppedLines.map((t) => t.replace(/\s+/g, ' ').trim());
  assert('dropped boilerplate = ' + GOLDEN.droppedBoilerplate.join(' | '),
    dropped.length === GOLDEN.droppedBoilerplate.length &&
    dropped.every((t, i) => t === GOLDEN.droppedBoilerplate[i]),
    'dropped: ' + JSON.stringify(dropped));

  // content spot-checks (tiny, non-confidential)
  const a1 = q('A1');
  assert('A1 option A text begins “' + REAL_NEEDLES.optPrefixA + '”', a1 && a1.options[0].text.startsWith(REAL_NEEDLES.optPrefixA),
    a1 ? a1.options[0].text.slice(0, 12) : '?');
  const a21 = q('A21');
  assert('A21 (table layout) stem mentions “' + REAL_NEEDLES.netAnchor + '”',
    a21 && a21.text.toLowerCase().includes(REAL_NEEDLES.netAnchor), a21 ? a21.text.slice(0, 60) : '?');
  const b2 = q('B2');
  assert('B2 graderinfo excludes nothing structural & non-empty', b2 && b2.graderInfo.length > 100,
    b2 ? ('len=' + b2.graderInfo.length) : '?');
  const b5 = q('B5');
  assert('B5 body includes the excipient table', b5 && b5.html.includes('<table'),
    b5 ? (b5.html.includes('<table') ? 'yes' : 'NO') : '?');
}

/* ---------- golden toggle runs: D-10 knobs are observable, not assumed ----- */
function checkGoldenRedOn(paper, assert) {
  assertCorrectMap(paper, assert, '', GOLDEN.correct);
  assert('red ON: flag census unchanged (golden has no red-marked MCQ option)',
    flaggedList(paper) === 'A27', 'got ' + flaggedList(paper));
  const b4 = ID(paper, 'B4');
  assert('red ON: B4 SAQ answer still located (red locator is not MCQ-scoped)',
    b4 && b4.graderInfo && b4.graderInfo.length > 100, b4 ? ('len=' + b4.graderInfo.length) : '?');
  assert('red ON: no MCQ resolved via red on golden',
    paper.questions.every((m) => m.type !== 'multichoice' || m.markingStyle !== 'red'),
    paper.questions.filter((m) => m.markingStyle === 'red').map((m) => m.id).join(','));
}
function checkGoldenShadingOff(paper, assert) {
  assertCorrectMap(paper, assert, '', Object.assign({}, GOLDEN.correct, { A5: -1, A6: -1 }));
  assert('shading OFF: A5 + A6 revert to no-correct-answer (exact D-06 behaviour)',
    flagCodes(paper, 'A5').join(',') === 'no-correct-answer' &&
    flagCodes(paper, 'A6').join(',') === 'no-correct-answer',
    'A5=' + flagCodes(paper, 'A5').join(',') + ' A6=' + flagCodes(paper, 'A6').join(','));
  assert('shading OFF: flag census A5,A6,A27', flaggedList(paper) === 'A5,A6,A27',
    'got ' + flaggedList(paper));
  assert('shading OFF: A5/A6 markingStyle null',
    ID(paper, 'A5').markingStyle === null && ID(paper, 'A6').markingStyle === null,
    'A5=' + ID(paper, 'A5').markingStyle + ' A6=' + ID(paper, 'A6').markingStyle);
}

/* ---------- marking-variants (regression fixture #2 — user-supplied) -------
   Deliberate substitutions vs golden, pinned by census + raw-XML probes
   (tools/marking-census.ps1 output + probe-qstyles chunk walks):
     A10  yellow (opt b) → wording marker “(correct answer)” on opt b (stripped)
     A11  yellow (opt c) → underline (w:u single) on opt c
     A20  yellow (opt a) → red text runs on opt a (same option → no conflict)
     A23  yellow (opt a) → GREEN highlight on opt a
     A5/A6 golden paragraph-mark shading carried over unchanged
   Structure identical to golden (461 blocks / 543 paragraphs / 5 tables;
   B-section and the B4 red SAQ locator byte-identical in behaviour). */
const VARIANT = {
  correctDefault: Object.assign({}, GOLDEN.correct, { A11: -1, A20: -1 }),
  stylesDefault: { A5: 'shading', A6: 'shading', A10: 'wording', A11: null, A20: null, A23: 'highlight' },
};
function checkVariantDefault(paper, assert, ctx) {
  assertStructuralParity(paper, assert, 'variant ');
  assertStemCleanliness(paper, assert, 'variant ');
  assertOptionLabelsStripped(paper, assert, 'variant ');
  // Option-label fix × wording marker (verifier 23 Nov): variant MCQ-10 opt b
  // stacks all three hazards — a space-only run, a non-preserved “B.” label
  // run, and the “(correct answer)” wording marker — and must resolve to one
  // clean option while the wording style still marks it correct.
  if (REAL_PRESENT) {
    assert('variant option fix: MCQ-10 opt b — space run, “B.” label and wording marker all resolved',
      ID(paper, 'A10').options[1].plain === REAL_NEEDLES.optA10b &&
      ID(paper, 'A10').options[1].html === REAL_NEEDLES.optA10b &&
      ID(paper, 'A10').options.filter((o) => o.correct).length === 1 &&
      ID(paper, 'A10').markingStyle === 'wording',
      JSON.stringify(ID(paper, 'A10').options[1].plain));
  }
  // D-17 item 4a, variant side: same numbers as the golden (verification
  // observed 8 option-hosted equations on each real paper).
  const chipParts = paper.questions.map((q) => equationChipCount(q));
  const optTotal = chipParts.reduce((s, c) => s + c.opt, 0);
  assert('variant 4a chips: option-hosted equations = 8; chip count = mathCount per question',
    optTotal === 8 && chipParts.every((c, i) =>
      c.stem + c.opt + c.grader === paper.questions[i].mathCount),
    'optTotal=' + optTotal + ' mismatches: ' + chipParts.map((c, i) =>
      c.stem + c.opt + c.grader === paper.questions[i].mathCount ? '' :
        paper.questions[i].id + '(' + c.stem + '+' + c.opt + '+' + c.grader +
        ' vs ' + paper.questions[i].mathCount + ')').filter(String).join(','));
  assertCorrectMap(paper, assert, '', VARIANT.correctDefault);
  for (const [id, style] of Object.entries(VARIANT.stylesDefault)) {
    const m = ID(paper, id);
    assert('variant ' + id + ': markingStyle = ' + style, m && m.markingStyle === style,
      'got ' + (m ? m.markingStyle : '(missing)'));
  }
  assert('variant: flag census exactly A11,A20,A27 (styles off by default)',
    flaggedList(paper) === 'A11,A20,A27', 'got ' + flaggedList(paper));
  for (const [id, codes] of Object.entries({ 'A11': ['no-correct-answer'],
                                              'A20': ['no-correct-answer'],
                                              'A27': ['unsupported-image'] })) {
    assert('variant ' + id + ': flags = ' + codes.join(','), flagCodes(paper, id).join(',') === codes.join(','),
      'got ' + flagCodes(paper, id).join(','));
  }
  assert('variant: no marking-conflict under default toggles',
    paper.questions.every((x) => !x.flags.some((f) => f.code === 'marking-conflict')),
    paper.questions.filter((x) => x.flags.some((f) => f.code === 'marking-conflict')).map((x) => x.id).join(','));
  const v10 = (ID(paper, 'A10') || { options: [] }).options[1];
  assert('variant A10: wording marker stripped from exported text',
    v10 && !v10.text.toLowerCase().includes('correct answer'), v10 ? v10.text.slice(0, 60) : '(missing)');
  const g10 = ctx.papers.golden ? ID(ctx.papers.golden, 'A10') : null;
  assert('variant A10: stripped option text equals golden A10 option b text',
    !!(v10 && (!g10 || v10.text === g10.options[1].text)),
    v10 ? ('golden-loaded=' + !!g10 + ' match=' + (g10 ? v10.text === g10.options[1].text : 'n/a')) : '(missing)');
}
function checkVariantUnderlineOn(paper, assert) {
  assertCorrectMap(paper, assert, '', Object.assign({}, VARIANT.correctDefault, { A11: 2 }));
  assert('variant underline ON: A11 markingStyle = underline',
    ID(paper, 'A11').markingStyle === 'underline', 'got ' + ID(paper, 'A11').markingStyle);
  assert('variant underline ON: flag census A20,A27', flaggedList(paper) === 'A20,A27',
    'got ' + flaggedList(paper));
}
function checkVariantRedOn(paper, assert) {
  assertCorrectMap(paper, assert, '', Object.assign({}, VARIANT.correctDefault, { A20: 0 }));
  assert('variant red ON: A20 markingStyle = red', ID(paper, 'A20').markingStyle === 'red',
    'got ' + ID(paper, 'A20').markingStyle);
  assert('variant red ON: A20 carries NO marking-conflict (red sits on the same option as golden)',
    flagCodes(paper, 'A20').join(',') === '', 'got ' + flagCodes(paper, 'A20').join(','));
  assert('variant red ON: flag census A11,A27', flaggedList(paper) === 'A11,A27',
    'got ' + flaggedList(paper));
  assert('variant red ON: B4 SAQ red locator unaffected',
    ID(paper, 'B4') && ID(paper, 'B4').graderInfo && ID(paper, 'B4').graderInfo.length > 100,
    'len=' + (ID(paper, 'B4') ? ID(paper, 'B4').graderInfo.length : '?'));
}
function checkVariantShadingOff(paper, assert) {
  assertCorrectMap(paper, assert, '', Object.assign({}, VARIANT.correctDefault, { A5: -1, A6: -1 }));
  assert('variant shading OFF: flag census A5,A6,A11,A20,A27',
    flaggedList(paper) === 'A5,A6,A11,A20,A27', 'got ' + flaggedList(paper));
}
function checkVariantHighlightOff(paper, assert) {
  const expected = { 'A5': 1, 'A6': 2, 'A10': 1 };   // every other MCQ unmarked
  for (const m of paper.questions.filter((x) => x.type === 'multichoice')) {
    const want = expected[m.id] !== undefined ? expected[m.id] : -1;
    const idx = m.options.findIndex((o) => o.correct);
    assert('variant highlight OFF · ' + m.id + ': correct index ' + want, idx === want, 'got ' + idx);
  }
  assert('variant highlight OFF: flag census = 37 flagged (36 unmarked + A27 already flagged)',
    paper.questions.filter((x) => x.flags && x.flags.length).length === 37,
    'got ' + paper.questions.filter((x) => x.flags && x.flags.length).length);
  assert('variant highlight OFF: A23 markingStyle null (green disabled with highlight)',
    ID(paper, 'A23').markingStyle === null, 'got ' + ID(paper, 'A23').markingStyle);
}
function checkVariantWordingOff(paper, assert) {
  assertCorrectMap(paper, assert, '', Object.assign({}, VARIANT.correctDefault, { A10: -1 }));
  const v10 = (ID(paper, 'A10') || { options: [] }).options[1];
  assert('variant wording OFF: marker NOT stripped (stays visible for the reader)',
    v10 && v10.text.toLowerCase().includes('correct answer'), v10 ? v10.text.slice(0, 60) : '(missing)');
  assert('variant wording OFF: flag census A10,A11,A20,A27',
    flaggedList(paper) === 'A10,A11,A20,A27', 'got ' + flaggedList(paper));
}

/* ---------- synthetic-marks (D-10 precedence/conflict/toggle matrix) ------- */
const SYNTH_MARKS = {
  /** default toggles (wording+highlight+shading ON; red+underline OFF). */
  zones: {
    'A1':  { correct: [1], style: 'highlight', flags: [] },
    'A2':  { correct: [3], style: 'wording',  flags: ['marking-conflict'] },  // wording d beats highlight a
    'A3':  { correct: [],   style: null,       flags: ['no-correct-answer'] },  // red detection OFF
    'A4':  { correct: [0], style: 'highlight', flags: [] },                   // green — any colour counts
    'A5':  { correct: [2], style: 'shading',   flags: [] },                   // run-level shading
    'A6':  { correct: [],   style: null,       flags: ['no-correct-answer'] },  // underline detection OFF
    'A7':  { correct: [1], style: 'highlight', flags: [] },                   // underline on d ignored
    'A8':  { correct: [2], style: 'highlight', flags: [] },                   // same option → no conflict
    'A9':  { correct: [0], style: 'shading',  flags: [] },                    // paragraph-mark-only shading
    'A10': { correct: [],  style: null,        flags: ['no-correct-answer'] },
    'A11': { correct: [0], style: 'highlight', flags: [] },
  },
  /** red + underline toggled ON as well. */
  allOn: null,
};
SYNTH_MARKS.allOn = Object.assign({}, SYNTH_MARKS.zones, {
  'A3': { correct: [2], style: 'red',      flags: [] },
  'A6': { correct: [1], style: 'underline', flags: [] },
  'A7': { correct: [1], style: 'highlight', flags: ['marking-conflict'] },   // highlight b + underline d
});
function checkSyntheticMarks(paper, assert, ctx, zones, label) {
  assert(label + 'synthetic-marks: 11 questions (A1..A11)',
    paper.questions.length === 11 && paper.questions.every((m, i) => m.id === 'A' + (i + 1)),
    'got ' + paper.questions.map((m) => m.id).join(','));
  assertStemCleanliness(paper, assert, label);
  assertOptionLabelsStripped(paper, assert, label);
  assert(label + 'synthetic-marks: names A01..A11 (padded)',
    paper.questions[0].name === 'A01' && paper.questions[10].name === 'A11',
    paper.questions[0].name + ' … ' + paper.questions[10].name);
  for (const [id, z] of Object.entries(zones)) {
    assert(label + id + ': correct set [' + z.correct.join(',') + ']',
      JSON.stringify(correctIndices(paper, id)) === JSON.stringify(z.correct),
      'got [' + correctIndices(paper, id).join(',') + ']');
    assert(label + id + ': markingStyle = ' + z.style, ID(paper, id).markingStyle === z.style,
      'got ' + ID(paper, id).markingStyle);
    assert(label + id + ': flags [' + z.flags.join(',') + ']',
      flagCodes(paper, id).join(',') === z.flags.slice().sort().join(','),
      'got [' + flagCodes(paper, id).join(',') + ']');
  }
  const a2opt = (ID(paper, 'A2') || { options: [] }).options[3];
  assert(label + 'A2: wording marker stripped from exported text',
    a2opt && a2opt.text === 'Zone two phrase-marked option', a2opt ? a2opt.text : '(missing)');
  const a11 = ID(paper, 'A11');
  assert(label + 'A11: stem entities/specials survive decoding',
    a11 && a11.text.includes('entities & carefully <shaped>') && a11.text.includes(']]>'),
    a11 ? a11.text.slice(0, 80) : '?');
  // writer round-trip (D-11): no images → bare .xml; CDATA content re-parses
  const xml = buildMoodleXml(paper);
  assert(label + 'synthetic writer: moodle.xml validates', !validateMoodleXml(xml),
    validateMoodleXml(xml) || 'ok');
  const bundle = buildMoodleExport(paper);
  assert(label + 'synthetic writer: bare .xml export (no images)',
    bundle.filename === 'synthetic-marks-moodle.xml', 'got ' + bundle.filename);
  const doc = parseXml(xml, 'synthetic-marks moodle.xml');
  const answers = Array.from(doc.getElementsByTagName('answer')).map((a) => a.textContent);
  const term = answers.find((t) => t.includes('terminator'));
  assert(label + 'synthetic writer: ]]> survived CDATA escaped ]]&gt;',
    term && term.includes('Zone eleven ]]&gt; terminator option'),
    term ? term.slice(0, 60) : '(missing)');
}

/* ---------- synthetic-multi (Gate 3/4 multi-answer prototypes) ------------- */
const SYNTH_MULTI = {
  zones: {
    'A1': { correct: [0, 2],   flags: ['multiple-correct-answers'] },
    'A2': { correct: [0, 1, 3], flags: ['multiple-correct-answers'] },
    'A3': { correct: [],        flags: ['no-correct-answer'] },
  },
};
function checkSyntheticMulti(paper, assert) {
  assert('synthetic-multi: 3 questions', paper.questions.length === 3,
    'got ' + paper.questions.map((m) => m.id).join(','));
  assertStemCleanliness(paper, assert, 'synthetic-multi ');
  assertOptionLabelsStripped(paper, assert, 'synthetic-multi ');
  for (const [id, z] of Object.entries(SYNTH_MULTI.zones)) {
    assert('synthetic-multi ' + id + ': correct set [' + z.correct.join(',') + ']',
      JSON.stringify(correctIndices(paper, id)) === JSON.stringify(z.correct),
      'got [' + correctIndices(paper, id).join(',') + ']');
    assert('synthetic-multi ' + id + ': flags [' + z.flags.join(',') + ']',
      flagCodes(paper, id).join(',') === z.flags.slice().sort().join(','),
      'got [' + flagCodes(paper, id).join(',') + ']');
  }
  // Gate-3 multi-answer writer (D-11): single=false with the 100% split
  // evenly across the marked options — replaces the Gate-2 v1 behaviour that
  // forced single=true and gave the first marked option the whole 100.
  const xml = buildMoodleXml(paper);
  assert('synthetic-multi writer: xml validates', !validateMoodleXml(xml),
    validateMoodleXml(xml) || 'ok');
  const doc = parseXml(xml, 'synthetic-multi moodle.xml');
  const mcqs = Array.from(doc.documentElement.children)
    .filter((x) => x.getAttribute('type') === 'multichoice');
  const fracs = (node) => Array.from(node.getElementsByTagName('answer'))
    .map((a) => a.getAttribute('fraction'));
  const singleOf = (node) => node.getElementsByTagName('single')[0].textContent;
  assert('synthetic-multi writer: A1 two marked → single=false, fractions 50/50',
    singleOf(mcqs[0]) === 'false' && JSON.stringify(fracs(mcqs[0])) === '["50","0","50","0"]',
    'single=' + singleOf(mcqs[0]) + ' fractions=' + fracs(mcqs[0]).join(','));
  assert('synthetic-multi writer: A2 three marked → 33.3333333 + 33.3333333 + 33.3333334 (sums to 100)',
    singleOf(mcqs[1]) === 'false' &&
    JSON.stringify(fracs(mcqs[1])) === '["33.3333333","33.3333333","0","33.3333334"]',
    'single=' + singleOf(mcqs[1]) + ' fractions=' + fracs(mcqs[1]).join(','));
  assert('synthetic-multi writer: A3 unmarked → single=true with all fractions 0 (flagged)',
    singleOf(mcqs[2]) === 'true' && fracs(mcqs[2]).every((f) => f === '0'),
    'single=' + singleOf(mcqs[2]) + ' fractions=' + fracs(mcqs[2]).join(','));
}

/* ---------- synthetic-answer-key (D-13: the key is the sixth style) -------- */
const SYNTH_KEY = {
  /** detection ON: entries {1:B, 2:C, 3:B, 4:B+D, 5:C(table), 7:A(extra)}. */
  on: {
    'A1': { correct: [1],    style: 'answer-key', flags: [] },                     // key-only marking
    'A2': { correct: [2],    style: 'answer-key', flags: [] },                     // key agrees with highlight
    'A3': { correct: [1],    style: 'answer-key', flags: ['marking-conflict'] },   // key B beats highlight a
    'A4': { correct: [1, 3], style: 'answer-key', flags: ['multiple-correct-answers'] },  // “B and D”
    'A5': { correct: [2],    style: 'answer-key', flags: [] },                     // two-column table row
    'A6': { correct: [3],    style: 'highlight',   flags: ['answer-key-missing'] }, // visual kept
  },
  /** detection OFF: purely visual — no key flags anywhere, A1/A4/A5 unmarked. */
  off: {
    'A1': { correct: [], style: null,       flags: ['no-correct-answer'] },
    'A2': { correct: [2], style: 'highlight', flags: [] },
    'A3': { correct: [0], style: 'highlight', flags: [] },
    'A4': { correct: [], style: null,       flags: ['no-correct-answer'] },
    'A5': { correct: [], style: null,       flags: ['no-correct-answer'] },
    'A6': { correct: [3], style: 'highlight', flags: [] },
  },
};
function checkSyntheticKey(paper, assert, zones, label, on) {
  assert(label + 'synthetic-key: 6 questions (A1..A6) — key lines became no stray questions',
    paper.questions.length === 6 && paper.questions.every((m, i) => m.id === 'A' + (i + 1)),
    'got ' + paper.questions.map((m) => m.id).join(','));
  assertStemCleanliness(paper, assert, label);
  assertOptionLabelsStripped(paper, assert, label);
  for (const [id, z] of Object.entries(zones)) {
    assert(label + 'synthetic-key ' + id + ': correct set [' + z.correct.join(',') + ']',
      JSON.stringify(correctIndices(paper, id)) === JSON.stringify(z.correct),
      'got [' + correctIndices(paper, id).join(',') + ']');
    assert(label + 'synthetic-key ' + id + ': markingStyle = ' + z.style,
      ID(paper, id).markingStyle === z.style, 'got ' + ID(paper, id).markingStyle);
    assert(label + 'synthetic-key ' + id + ': flags [' + z.flags.join(',') + ']',
      flagCodes(paper, id).join(',') === z.flags.slice().sort().join(','),
      'got [' + flagCodes(paper, id).join(',') + ']');
  }
  if (on) {
    assert('synthetic-key: paper flags = [answer-key-extra] for the dangling “7. A” entry',
      (paper.flags || []).length === 1 && paper.flags[0].code === 'answer-key-extra',
      'got [' + (paper.flags || []).map((f) => f.code).join(',') + ']');
    assert('synthetic-key: no unparsed key lines and nothing dropped', 
      !(paper.flags || []).some((f) => f.code === 'answer-key-unparsed') &&
      paper.droppedLines.length === 0 && paper.parseWarnings.length === 0,
      'dropped=' + paper.droppedLines.length + ' warnings=' + paper.parseWarnings.length);
    // writer feed-through (Gate 3): single-marked questions keep one
    // fraction-100; the multi-letter entry A4 becomes a multi-answer question.
    const xml = buildMoodleXml(paper);
    assert('synthetic-key writer: moodle.xml validates', !validateMoodleXml(xml),
      validateMoodleXml(xml) || 'ok');
    const doc = parseXml(xml, 'synthetic-key moodle.xml');
    const qs = Array.from(doc.documentElement.children);
    const mcqs = qs.filter((x) => x.getAttribute('type') === 'multichoice');
    const cats = qs.filter((x) => x.getAttribute('type') === 'category');
    const frac100 = (x) => Array.from(x.getElementsByTagName('answer'))
      .filter((a) => a.getAttribute('fraction') === '100');
    const idx100 = (x) => Array.from(x.getElementsByTagName('answer'))
      .findIndex((a) => a.getAttribute('fraction') === '100');
    assert('synthetic-key writer: 6 multichoice + 1 category (no essay section)',
      mcqs.length === 6 && cats.length === 1, 'mcq=' + mcqs.length + ' cat=' + cats.length);
    assert('synthetic-key writer: key-only A1 → fraction-100 at option B (index 1)',
      frac100(mcqs[0]).length === 1 && idx100(mcqs[0]) === 1,
      'frac=' + frac100(mcqs[0]).length + ' idx=' + idx100(mcqs[0]));
    assert('synthetic-key writer: agreeing A2 → fraction-100 at option C (index 2)',
      idx100(mcqs[1]) === 2, 'idx=' + idx100(mcqs[1]));
    assert('synthetic-key writer: conflicting A3 exports the KEY answer (B), not the highlight (A)',
      frac100(mcqs[2]).length === 1 && idx100(mcqs[2]) === 1,
      'frac=' + frac100(mcqs[2]).length + ' idx=' + idx100(mcqs[2]));
    // Gate-3 multi-answer (D-11): multi-letter key answers export as
    // single=false with the 100% split across the key letters.
    const fracs = (x) => Array.from(x.getElementsByTagName('answer')).map((a) => a.getAttribute('fraction'));
    assert('synthetic-key writer: multi-letter A4 → single=false, B and D share 50/50',
      mcqs[3].getElementsByTagName('single')[0].textContent === 'false' &&
      fracs(mcqs[3])[1] === '50' && fracs(mcqs[3])[3] === '50' &&
      fracs(mcqs[3]).filter((f) => f !== '0').length === 2,
      'single=' + mcqs[3].getElementsByTagName('single')[0].textContent +
      ' fractions=' + fracs(mcqs[3]).join(','));
    assert('synthetic-key writer: table-key A5 → fraction-100 at option C (index 2)',
      frac100(mcqs[4]).length === 1 && idx100(mcqs[4]) === 2,
      'frac=' + frac100(mcqs[4]).length + ' idx=' + idx100(mcqs[4]));
    assert('synthetic-key writer: key-missing A6 keeps its visual highlight answer (D, index 3)',
      frac100(mcqs[5]).length === 1 && idx100(mcqs[5]) === 3,
      'frac=' + frac100(mcqs[5]).length + ' idx=' + idx100(mcqs[5]));
  } else {
    assert('synthetic-key/off: no paper-level key flags',
      (paper.flags || []).length === 0,
      'flags=[' + (paper.flags || []).map((f) => f.code).join(',') + ']');
    assert('synthetic-key/off: no question carries an answer-key flag',
      paper.questions.every((q) => !q.flags.some((f) => f.code.indexOf('answer-key') === 0)),
      (paper.questions.find((q) => q.flags.some((f) => f.code.indexOf('answer-key') === 0)) || { id: '?' }).id);
    assert('synthetic-key/off: heading + 5 entry paragraphs dropped visibly for review',
      paper.droppedLines.length === 6, 'dropped=' + paper.droppedLines.length);
    assert('synthetic-key/off: the “A2: C” look-alike warned once as an out-of-sequence stem',
      paper.parseWarnings.length === 1 && /out of sequence/.test(paper.parseWarnings[0]),
      'warnings=' + paper.parseWarnings.length);
  }
}

/* ---------- in-page kernel units (no fixture; also runs on file://) ------- */
function checkUnits(assert) {
  const saved = JSON.parse(JSON.stringify(SETTINGS));
  try {
    SETTINGS.detectUnderline = true;   // default-off styles turned on for the matrix
    let r = resolveMarking([{ marks: { highlightRun: true } }, { marks: { underlineRun: true } }]);
    assert('[unit] highlight beats underline on different options + conflict flag',
      r.style === 'highlight' && r.indices[0] === 0 && r.conflict === true, JSON.stringify(r));
    r = resolveMarking([{ marks: {} }, {}, { marks: { wording: true } }, { marks: { highlightRun: true } }]);
    assert('[unit] wording beats highlight + conflict flag',
      r.style === 'wording' && r.indices[0] === 2 && r.conflict === true, JSON.stringify(r));
    r = resolveMarking([{ marks: { highlightRun: true, shadingRun: true } }, { marks: {} }]);
    assert('[unit] same-option highlight+shading: highlight wins, NO conflict',
      r.style === 'highlight' && r.indices[0] === 0 && r.conflict === false, JSON.stringify(r));
    r = resolveMarking([{ marks: {} }, { marks: { shadingPara: true } }]);
    assert('[unit] paragraph-mark-only shading resolves (A5/A6 prototype)',
      r.style === 'shading' && r.indices[0] === 1 && r.runLevel === false, JSON.stringify(r));
    r = resolveMarking([{ marks: { highlightRun: true } }, { marks: { highlightPara: true } }]);
    assert('[unit] run-level beats paragraph-mark within a style (A29 prototype)',
      r.style === 'highlight' && JSON.stringify(r.indices) === '[0]' && r.demotedPara.length === 1,
      JSON.stringify(r));
    SETTINGS.detectShading = false;
    r = resolveMarking([{ marks: { shadingRun: true } }, { marks: { underlineRun: true } }]);
    assert('[unit] toggles respected: shading OFF falls through to underline, no conflict',
      r.style === 'underline' && r.indices[0] === 1 && r.conflict === false, JSON.stringify(r));
    SETTINGS.detectShading = true;
    r = resolveMarking([{ marks: {} }, { marks: {} }]);
    assert('[unit] no marking → null style, empty indices',
      r.style === null && r.indices.length === 0, JSON.stringify(r));
    // CDATA split round-trip (§6)
    const doc = parseXml('<r>' + cdata('x]]>y') + '</r>', 'cdata unit');
    assert('[unit] cdata() splits ]]> and round-trips text',
      doc.documentElement.textContent === 'x]]>y', doc.documentElement.textContent);
    // wording helpers (D-10)
    assert('[unit] stripWordingMarkers removes marker + tidies spacing',
      stripWordingMarkers('Sample (correct answer)') === 'Sample' &&
      stripWordingMarkers('Answer (CORRECT ANSWER) and more') === 'Answer and more',
      stripWordingMarkers('Answer (CORRECT ANSWER) and more'));
    const strippedHtml = stripWordingMarkersFromHtml('Answer <strong>(correct</strong> answer), more');
    assert('[unit] stripWordingMarkersFromHtml tolerates inline tags inside the marker',
      strippedHtml === 'Answer <strong>, more', strippedHtml);
    // D-11 answer transforms
    SETTINGS.capitaliseAnswers = true;
    SETTINGS.trailingFullStop = true;
    if (REAL_PRESENT) {
      assert('[unit] answerTextTransform: capitalise + trailing full stop',
        answerTextTransform(REAL_NEEDLES.tgPhrase) === REAL_NEEDLES.tgPhraseOut &&
        answerTextTransform(REAL_NEEDLES.optPrefixAAnswer) === REAL_NEEDLES.optPrefixAAnswerOut,
        answerTextTransform(REAL_NEEDLES.tgPhrase));
    }
    // §6 duplicate-name dedupe (-V2)
    const dup = buildMoodleXml({ meta: { moduleCode: 'TEST' }, questions: [
      { type: 'multichoice', name: 'A01', html: '', options: [] },
      { type: 'multichoice', name: 'A01', html: '', options: [] }] });
    assert('[unit] writer dedupes duplicate names with -V2',
      dup.includes('<name><text>TEST-A01</text>') && dup.includes('<name><text>TEST-A01-V2</text>'),
      dup.match(/<name><text>[^<]*<\/text>/g) ? dup.match(/<name><text>[^<]*<\/text>/g).join(' | ') : 'none');
    // D-13 answer-key units (headings + entry shapes)
    assert('[unit] key headings: case/space/punctuation-insensitive full match',
      isAnswerKeyHeading('  ANSWER   Key: ') && isAnswerKeyHeading('Answers.') &&
      isAnswerKeyHeading('SOLUTIONS') && !isAnswerKeyHeading('Indicative answers') &&
      !isAnswerKeyHeading('Answer Booklet') && !isAnswerKeyHeading('Answer') && !isAnswerKeyHeading(''),
      'heading normalisation mismatch');
    let ke = parseKeyEntry('1. B');
    assert('[unit] key entry “1. B”',
      ke && ke.number === 1 && ke.letters.join('') === 'B' && !ke.section, JSON.stringify(ke));
    ke = parseKeyEntry('A2: C');
    assert('[unit] key entry “A2: C” keeps its section letter',
      ke && ke.number === 2 && ke.section === 'A' && ke.letters.join('') === 'C', JSON.stringify(ke));
    ke = parseKeyEntry('Question 3 — D');
    assert('[unit] key entry “Question 3 — D” (em dash)',
      ke && ke.number === 3 && ke.letters.join('') === 'D', JSON.stringify(ke));
    ke = parseKeyEntry('4. B and D');
    assert('[unit] multi-letter entry “4. B and D”',
      ke && ke.number === 4 && ke.letters.join(',') === 'B,D', JSON.stringify(ke));
    assert('[unit] key entries reject non-entry prose',
      parseKeyEntry('5. Bandages') === null && parseKeyEntry('B and D') === null &&
      parseKeyEntry('5. The answer is B') === null && parseKeyEntry('') === null,
      'a prose line parsed as an entry');
    ke = parseKeyTableRow('Q12', 'B & C');
    assert('[unit] table row “Q12” | “B & C”',
      ke && ke.number === 12 && ke.letters.join(',') === 'B,C', JSON.stringify(ke));
    ke = parseKeyTableRow('Q8', 'b)');
    assert('[unit] table row tolerates a bracketed letter “b)”',
      ke && ke.number === 8 && ke.letters.join('') === 'B', JSON.stringify(ke));
    assert('[unit] table rows reject prose cells',
      parseKeyTableRow('Aspect', 'Detail') === null && parseKeyTableRow('5', 'Mitosis') === null,
      'a prose row parsed as a key entry');
    // Gate-3 multi-answer fraction split (D-11)
    assert('[unit] splitAnswerFractions: 1 → ["100"], 2 → ["50","50"]',
      JSON.stringify(splitAnswerFractions(1)) === '["100"]' &&
      JSON.stringify(splitAnswerFractions(2)) === '["50","50"]',
      JSON.stringify(splitAnswerFractions(2)));
    const f3 = splitAnswerFractions(3), f7 = splitAnswerFractions(7);
    const sumF = (xs) => xs.reduce((s, x) => s + parseFloat(x), 0);
    assert('[unit] splitAnswerFractions: 3 → 7-dp parts, remainder absorbed by the last',
      JSON.stringify(f3) === '["33.3333333","33.3333333","33.3333334"]',
      JSON.stringify(f3));
    assert('[unit] splitAnswerFractions: all parts sum to exactly 100 (n=1,3,7), 0 → []',
      sumF(splitAnswerFractions(1)).toFixed(6) === '100.000000' &&
      sumF(f3).toFixed(6) === '100.000000' && sumF(f7).toFixed(6) === '100.000000' &&
      splitAnswerFractions(0).length === 0,
      'sums ' + sumF(f3).toFixed(6) + ' / ' + sumF(f7).toFixed(6));
    // Gate-3 chips: the effective allowlists derive from SETTINGS (D-11 panel)
    SETTINGS.highlightAnyColour = false;
    SETTINGS.highlightColours = ['green'];
    const effHl = effectiveHighlightColours();
    assert('[unit] highlight chips: master switch OFF → only the picked colours count',
      effHl.has('green') && !effHl.has('yellow') && effHl.size === 1,
      JSON.stringify([...effHl]));
    SETTINGS.highlightAnyColour = true;
    assert('[unit] highlight chips: master switch ON → all 17 Word highlight colours count',
      effectiveHighlightColours().has('white') && effectiveHighlightColours().size === 17,
      'size=' + effectiveHighlightColours().size);
    SETTINGS.shadingFills = ['FFFF00', 'C0C0C0'];
    SETTINGS.textColourValues = ['FF0000', '1F4E79'];
    assert('[unit] shading/text-colour chips: values are matched exactly (case-insensitive)',
      effectiveShadingFills().has('FFFF00') && effectiveShadingFills().has('C0C0C0') &&
      !effectiveShadingFills().has('FFFF0') &&
      effectiveTextColours().has('1F4E79') && !effectiveTextColours().has('00FF00'),
      JSON.stringify([...effectiveShadingFills()]) + JSON.stringify([...effectiveTextColours()]));
    // H caps seam round 2 (27 Nov), revised D-29 (Round J): the ALL-CAPS
    // runs switch (Switch 1) is retired with its fence + floor asserts;
    // the cue switch remains — user-editable list (defaults exactly NOT +
    // EXCEPT), off by default. I cue-case rider (27 Nov): its matches are
    // CASE-INSENSITIVE, strictly whole-word (\b semantics unchanged).
    SETTINGS.allCapsCueWords = true;
    assert('[unit] cue (Switch 2): whole-word matches in ANY capitalisation (I rider: "not" is a match too), emitted as a <strong data-cue> MARKER (J/D-29 — finalisation resolves it per region); strict word boundaries keep NOTHING/Notice plain',
      stylePiece('Which of the following statements is NOT correct?', {}) ===
        'Which of the following statements is <strong data-cue>NOT</strong> correct?' &&
      stylePiece('All of them apply EXCEPT sodium', {}) ===
        'All of them apply <strong data-cue>EXCEPT</strong> sodium' &&
      stylePiece('Which one is not correct?', {}) ===
        'Which one is <strong data-cue>not</strong> correct?' &&
      stylePiece('Does not dissolve', {}) === 'Does <strong data-cue>not</strong> dissolve' &&
      stylePiece('He said NOTHING else', {}) === 'He said NOTHING else' &&
      stylePiece('Notice the change', {}) === 'Notice the change' &&
      stylePiece('nothing to see', {}) === 'nothing to see' &&
      stylePiece('not unlike', {}) === '<strong data-cue>not</strong> unlike',
      stylePiece('Which one is not correct?', {}));
    assert('[unit] cue-only still leaves whole-piece value words alone (the retired runs rule is gone: a lone DELTA stays plain, mid-sentence DELTA never bolds)',
      stylePiece('NOT and DELTA', {}) === '<strong data-cue>NOT</strong> and DELTA' &&
      stylePiece('DELTA', {}) === 'DELTA',
      stylePiece('DELTA', {}));
    SETTINGS.emphasisWords = ['NOT', 'EXCEPT', 'TRUE', 'ALWAYS'];
    assert('[unit] cue list is user-editable: an added word bolds in every capitalisation (TRUE, ALWAYS, true)',
      stylePiece('Answers TRUE or FALSE', {}) === 'Answers <strong data-cue>TRUE</strong> or FALSE' &&
      stylePiece('This is ALWAYS the case', {}) === 'This is <strong data-cue>ALWAYS</strong> the case' &&
      stylePiece('true answers', {}) === '<strong data-cue>true</strong> answers',
      stylePiece('Answers TRUE or FALSE', {}));
    SETTINGS.emphasisWords = ['true'];
    assert('[unit] cue list stores entries as typed (lowercase persists in the list) and still matches every casing',
      JSON.stringify(SETTINGS.emphasisWords) === '["true"]' &&
      stylePiece('TRUE', {}) === '<strong data-cue>TRUE</strong>' &&
      stylePiece('True', {}) === '<strong data-cue>True</strong>' &&
      stylePiece('true', {}) === '<strong data-cue>true</strong>' &&
      stylePiece('tRUE', {}) === '<strong data-cue>tRUE</strong>' &&
      stylePiece('untrue', {}) === 'untrue' &&
      stylePiece('truly', {}) === 'truly',
      JSON.stringify(SETTINGS.emphasisWords));
    SETTINGS.emphasisWords = ['EXCEPT'];
    assert('[unit] cue list removal: a word off the list stops bolding (NOT), a kept one still bolds (EXCEPT)',
      stylePiece('Which is NOT correct?', {}) === 'Which is NOT correct?' &&
      stylePiece('All EXCEPT sodium', {}) === 'All <strong data-cue>EXCEPT</strong> sodium',
      stylePiece('Which is NOT correct?', {}));
    SETTINGS.emphasisWords = [];
    assert('[unit] cue list emptied: Switch 2 idles — nothing bolds anywhere',
      stylePiece('Which is NOT correct?', {}) === 'Which is NOT correct?' &&
      stylePiece('NOT', {}) === 'NOT' &&
      stylePiece('not', {}) === 'not',
      stylePiece('NOT', {}));
    SETTINGS.emphasisWords = ['NOT', 'EXCEPT'];
    assert('[unit] I rider: the default list matches every required casing exactly (not/Not/NOT/nOt, except/Except/EXCEPT) — word boundaries unchanged',
      stylePiece('not', {}) === '<strong data-cue>not</strong>' &&
      stylePiece('Not', {}) === '<strong data-cue>Not</strong>' &&
      stylePiece('NOT', {}) === '<strong data-cue>NOT</strong>' &&
      stylePiece('nOt', {}) === '<strong data-cue>nOt</strong>' &&
      stylePiece('except', {}) === '<strong data-cue>except</strong>' &&
      stylePiece('Except', {}) === '<strong data-cue>Except</strong>' &&
      stylePiece('EXCEPT', {}) === '<strong data-cue>EXCEPT</strong>',
      stylePiece('nOt', {}));
    SETTINGS.emphasisWords = ['NOT', 'EXCEPT'];
    const lg1 = { allCapsCueWords: false };
    applyLegacyCapsSettings({ allCapsBold: true, detectRedFlags: true }, lg1);
    const lg2 = { allCapsCueWords: false };
    applyLegacyCapsSettings({ allCapsBold: true, allCapsCueWords: false }, lg2);
    const lg3 = { allCapsCueWords: false };
    applyLegacyCapsSettings({ allCapsBold: false }, lg3);
    assert('[unit] legacy mapping: stored combined allCapsBold=true → the cue-words switch on (D-29: the runs switch is gone); once split keys are saved, the map never re-forces',
      lg1.allCapsCueWords === true &&
      lg2.allCapsCueWords === false &&
      lg3.allCapsCueWords === false,
      JSON.stringify([lg1, lg2, lg3]));
    assert('[unit] cue switch on: mid-sentence cue bolds; ordinary words never bold whole ("DELTA" plain — the retired Switch 1 rule is gone); author bold is never re-wrapped',
      stylePiece('NOT and DELTA', {}) === '<strong data-cue>NOT</strong> and DELTA' &&
      stylePiece('DELTA', {}) === 'DELTA' &&
      stylePiece('is NOT correct', { bold: true }) === '<strong>is NOT correct</strong>',
      stylePiece('is NOT correct', { bold: true }));
    SETTINGS.allCapsCueWords = false;
    assert('[unit] cue switch OFF (default): every piece stays byte-plain',
      stylePiece('Which of the following statements is NOT correct?', {}) ===
        'Which of the following statements is NOT correct?' &&
      stylePiece('NOT', {}) === 'NOT' && stylePiece('DELTA', {}) === 'DELTA',
      stylePiece('NOT', {}));
    // Gate-3 answer-label patterns (custom key entries tried before the default shape)
    SETTINGS.answerKeyEntryPatterns = ['^Q\\s*(\\d+)\\s*->\\s*([A-E])$'];
    ke = parseKeyEntry('Q 12 -> C');
    assert('[unit] custom key entry pattern wins over the default shape',
      ke && ke.number === 12 && ke.letters.join('') === 'C' && ke.source === 'custom',
      JSON.stringify(ke));
    assert('[unit] default entry shape still parses with custom patterns in place',
      (parseKeyEntry('1. B') || {}).number === 1, JSON.stringify(parseKeyEntry('1. B')));
    SETTINGS.answerKeyEntryPatterns = [];
    // Gate-3 custom SAQ answer labels + stop-converting phrases
    SETTINGS.extraAnswerLabels = ['Model Answer', 'Examiner Notes'];
    assert('[unit] extra answer labels: case-insensitive full match, trailing : or . tolerated',
      isAnswerBlockHeading('model answer:') && isAnswerBlockHeading('Examiner notes.') &&
      !isAnswerBlockHeading('Model answer goes here') && isAnswerBlockHeading('Indicative answers'),
      'custom answer-label match failed');
    SETTINGS.extraAnswerLabels = [];
    SETTINGS.stopPhrases = ['END OF EXAMINATION'];
    assert('[unit] stop phrases: whole-line match, case/space-insensitive; partial lines never match',
      matchesStopPhrase('  end   of examination ') === 'END OF EXAMINATION' &&
      matchesStopPhrase('before: END OF EXAMINATION') === null &&
      matchesStopPhrase('end of examination — with extra words') === null &&
      matchesStopPhrase('') === null,
      'stop-phrase normalisation mismatch');
    SETTINGS.stopPhrases = [];
    // Gate-3 combined export (outputMode='combined')
    const stubMulti = (qs) => ({ meta: {},
      questions: qs.map((n) => ({ type: 'multichoice', name: n, html: '', options: [] })) });
    const cx = buildCombinedXml([stubMulti(['A01']), stubMulti(['A01', 'A02'])]);
    assert('[unit] combined export: one XML declaration, per-paper categories, names deduped ACROSS papers',
      (cx.match(/<\?xml/g) || []).length === 1 && (cx.match(/<quiz>/g) || []).length === 1 &&
      cx.includes('<name><text>A01</text>') && cx.includes('<name><text>A01-V2</text>'),
      'decl=' + (cx.match(/<\?xml/g) || []).length + ' names=' + (cx.match(/<name>/g) || []).length);
    const mediaStub = (code) => ({ meta: { moduleCode: code }, questions: [
      { type: 'essay', name: 'B1', html: '<img src="@@PLUGINFILE@@/image1.png">', graderInfo: '',
        grade: 1, flags: [], files: [{ name: 'image1.png', base64: 'eA' }] }] });
    const mcxSnap = SETTINGS.includePictures;
    try {
      SETTINGS.includePictures = true;   // D-20: the ZIP is the archive extra — seed it for the zip-name path
      const mcx = buildCombinedExport([mediaStub('M1'), mediaStub('M2')]);
      assert('[unit] combined export: same-named images get unique zip names matching their XML refs',
        mcx.error === null &&
        mcx.files.map((f) => f.name).join(',') === '1-M1-image1.png,2-M2-image1.png' &&
        mcx.xml.includes('@@PLUGINFILE@@/1-M1-image1.png') &&
        mcx.xml.includes('@@PLUGINFILE@@/2-M2-image1.png'),
        JSON.stringify(mcx.files.map((f) => f.name)) + (mcx.error || ''));
      assert('[unit] D-20 combined embed: decl names carry the zip prefix and match the refs',
        mcx.xml.includes('<file name="1-M1-image1.png" path="/" encoding="base64">eA</file>') &&
        mcx.xml.includes('<file name="2-M2-image1.png" path="/" encoding="base64">eA</file>'),
        'prefixed decls missing');
    } finally {
      SETTINGS.includePictures = mcxSnap;
    }
    // Gate-3 manual override + export guard (D-11)
    const mkOv = (id, marked) => ({
      id, type: 'multichoice', number: parseInt(id.slice(1), 10), name: id, markingStyle: marked.length ? 'highlight' : null,
      options: [0, 1, 2, 3].map((i) => ({ correct: marked.includes(i) })),
      needsReview: true,
      flags: (marked.length ? [] : [{ code:'no-correct-answer', message:'x' }])
        .concat(marked.length > 1 ? [{ code:'multiple-correct-answers', message:'x' }] : []),
    });
    const ovPaper = { questions: [mkOv('A4', []), mkOv('A5', [1]),
      Object.assign(mkOv('A6', [0, 3]), { flags: [{ code:'marking-conflict', message:'x' }, { code:'glued-stem', message:'x' }] })] };
    const ov = new Map([['paper.docx#A4', [1]], ['paper.docx#A5', [0, 3]], ['paper.docx#A6', [3]], ['paper.docx#A9', [0]]]);
    applyManualOverrides(ov, 'paper.docx', ovPaper);
    applyManualOverrides(ov, 'paper.docx', ovPaper);   // idempotent on re-render
    assert('[unit] manual override: applies the marked set, style=manual, blocking flags cleared (idempotent)',
      ovPaper.questions[0].options[1].correct && !ovPaper.questions[0].options[0].correct &&
      ovPaper.questions[0].markingStyle === 'manual' &&
      !ovPaper.questions[0].flags.some((f) => GUARD_FLAG_CODES.includes(f.code)) &&
      !ovPaper.questions[0].needsReview,
      JSON.stringify(ovPaper.questions[0].flags.map((f) => f.code)));
    assert('[unit] manual override: multi-answer set keeps the informational flag; stale entry dropped',
      ov.size === 3 && !ov.has('paper.docx#A9') &&
      ovPaper.questions[1].flags.some((f) => f.code === 'multiple-correct-answers') &&
      ovPaper.questions[1].needsReview,      // informational flag → still on the review list
      'map=' + JSON.stringify([...ov.keys()]));
    assert('[unit] manual override: conflict flag clears, informational flags stay, review recomputed',
      !ovPaper.questions[2].flags.some((f) => f.code === 'marking-conflict') &&
      ovPaper.questions[2].flags.some((f) => f.code === 'glued-stem') &&
      !ovPaper.questions[2].needsReview,
      JSON.stringify(ovPaper.questions[2].flags.map((f) => f.code)));
    assert('[unit] export guard: MCQ marking blocks, and since K an essay with NO model answer blocks too — an answered essay never does (missing-marks stays review-only)',
      exportBlockers({ questions: [ovPaper.questions[0], ovPaper.questions[1],
        { id:'B1', type:'essay', options: [], number: 1, graderInfo: '<p>there is an answer</p>', flags: [] },
        { id:'B2', type:'essay', options: [], number: 2, graderInfo: '',
          flags: [{ code:'missing-marks', message:'x' }] }] })
        .map((b) => b.id + ':' + b.codes.join('+')).join(',') === 'B2:missing-model-answer' &&
      exportBlockers({ questions: [mkOv('A7', []), mkOv('A8', [1])] })
        .map((b) => b.id + ':' + b.codes.join('+')).join(',') === 'A7:no-correct-answer',
      'unexpected blocker list (K: the guard now reads the LIVE model — an empty graderinfo blocks on missing-model-answer; missing-marks alone never does)');
    // D-16: preview labels derive from, but never replace, name/id
    assert('[unit] D-16 preview label: MCQ-01/SAQ-01 derive from A#/B# and never touch the model',
      previewLabel({ id:'A1', number:1, type:'multichoice', name:'A01' }) === 'MCQ-01' &&
      previewLabel({ id:'B1', number:1, type:'essay', name:'B01' }) === 'SAQ-01' &&
      assertPreviewLabelIsolation(),
      'preview label derivation failed');
    // D-14/D-15 preview helpers
    const blobs = new Map([['image1.png', 'blob:0000']]);
    assert('[unit] D-14 preview markup: PLUGINFILE refs map to blob URLs; EMF gets the plain-English placeholder',
      previewMarkup('<p><img src="@@PLUGINFILE@@/image1.png" alt="x"></p>', blobs)
        .includes('blob:0000') &&
      previewMarkup('<img src="@@PLUGINFILE@@/image3.emf" alt="y">', blobs)
        .includes('browsers can') &&
      !previewMarkup('<img src="@@PLUGINFILE@@/image3.emf" alt="y">', blobs).includes('<img'),
      'preview markup injection failed');
    assert('[unit] D-15 equation chip: labelled monospace LaTeX extracted from the model html',
      questionEquationChip({ mathCount: 1, html: '<p>Rate <span class="w2m-math">$$E_k = \\frac{1}{2}mv^2$$</span></p>' })
        === 'equation: E_k = \\frac{1}{2}mv^2' && questionEquationChip({ mathCount: 0, html: '<p>none</p>' }) === null,
      questionEquationChip({ mathCount: 1, html: '<span class="w2m-math">$$x$$</span>' }));
    // D-17 item 4a: chips count option- and notes-hosted equations too
    assert('[unit] D-17/4a equation chip: option-hosted and notes-hosted equations counted and labelled',
      questionEquationChip({ mathCount: 2, html: '<p>v = <span class="w2m-math">$$\\frac{a}{b}$$</span></p>',
        options: [{ html: '<p><span class="w2m-math">$$E=mc^2$$</span></p>' }] })
        === 'equation: \\frac{a}{b}  (+1 more)' &&
      questionEquationChip({ mathCount: 1, html: '<p>none</p>',
        options: [{ html: '<p>opt one</p>' }, { html: '<p><span class="w2m-math">$$Ke^{-x}$$</span></p>' }] })
        === 'equation (in options): Ke^{-x}' &&
      questionEquationChip({ mathCount: 1, html: '', graderInfo: '<p><span class="w2m-math">$$F=ma$$</span></p>' })
        === 'equation (in marking notes): F=ma',
      'extended chip wrong: ' + questionEquationChip({ mathCount: 1, html: '',
        options: [{ html: '$$x$$' }] }));
    // D-17 units: sniff, name rule, base64
    assert('[unit] D-17 sniff: PNG/JPEG/GIF/WebP magic bytes map to extensions; anything else rejected',
      sniffImageType(new Uint8Array([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A])) === 'png' &&
      sniffImageType(new Uint8Array([0xFF,0xD8,0xFF,0xE0])) === 'jpg' &&
      sniffImageType(new Uint8Array([0x47,0x49,0x46,0x38,0x39,0x61])) === 'gif' &&
      sniffImageType(new Uint8Array([0x52,0x49,0x46,0x46,0,0,0,0,0x57,0x45,0x42,0x50])) === 'webp' &&
      sniffImageType(new Uint8Array([0x00,0x01,0x02,0x03])) === null &&
      sniffImageType(new Uint8Array([0x47,0x49,0x46,0x38,0x88,0x61])) === null,
      'sniff misbehaved');
    assert('[unit] D-17 replacement name: sanitized; same-name and collisions de-suffixed unambiguously',
      replacementMediaName('image3.emf', 'photo final.png', 'png', new Set(['image1.png'])) === 'photo-final.png' &&
      replacementMediaName('image3.emf', 'image1.png', 'png', new Set(['image1.png'])) === 'image3-replacement.png' &&
      replacementMediaName('image3.emf', 'image3.png', 'png', new Set(['image1.png'])) === 'image3.png' &&
      replacementMediaName('image1.png', 'image1.png', 'png', new Set(['image2.png'])) === 'image1-replacement.png' &&
      replacementMediaName('a.png', 'b.png', 'png',
        new Set(['b.png', 'a-replacement.png', 'a-replacement2.png', 'a-replacement3.png'])) === 'a-replacement4.png',
      'name rule wrong');
    assert('[unit] D-17 bytesToBase64: byte-exact round-trip',
      atob(bytesToBase64(new Uint8Array([0, 1, 2, 3, 250, 251, 252]))) ===
        String.fromCharCode(0, 1, 2, 3, 250, 251, 252), 'base64 broken');
    // D-18: the placeholder slot carries the machine contract (data-pict) + prose
    assert('[unit] D-18 placeholder slot: emf-note tagged with data-pict + plain-English phrase kept',
      previewMarkup('<img src="@@PLUGINFILE@@/p7.emf" alt="x">', new Map())
        .includes('class="emf-note" data-pict="p7.emf"') &&
      previewMarkup('<img src="@@PLUGINFILE@@/p7.emf" alt="x">', new Map())
        .includes('can\u2019t display'),
      previewMarkup('<img src="@@PLUGINFILE@@/p7.emf" alt="x">', new Map()).slice(0, 80));
    if (REAL_PRESENT) {
      assert('[unit] D-18 cross-ref: flagged ids map to preview labels only (A27 -> MCQ-27); clean/essay-aware',
        flaggedCrossRefs({ questions: [
          { id: 'A27', number: 27, type: 'multichoice', flags: [{ code: 'unsupported-image' }] },
          { id: 'B4', number: 4, type: 'essay', flags: [] },
          { id: 'A5', number: 5, type: 'multichoice', flags: [{ code: 'glued-stem' }, { code: 'marking-conflict' }] }] })
          .join('|') === REAL_NEEDLES.crossRefExpected &&
        flaggedCrossRefs({ questions: [{ id: 'A1', number: 1, type: 'multichoice', flags: [] }] }).length === 0,
        'cross-refs wrong');
    }
    /* D-19 (verifier spec 25 Nov): typeset-math smoke + fallback + census,
     * all on throwaway DOM containers — no paper needed, fully deterministic,
     * isolated from the writer suites (the golden pin guards the export side;
     * KaTeX renderToString is a pure function of its input). */
    const d19Span = (inner) => {
      const d = document.createElement('div');
      const s = document.createElement('span');
      s.className = 'w2m-math';
      s.textContent = inner;
      d.append(s);
      return d;
    };
    const smoke = d19Span('$$\\frac{a}{b} > 0$$');
    applyMathView(smoke, 'typeset');
    assert('[unit] D-19 render smoke: $$..$$ span typesets in display mode; raw source moves to data-raw',
      smoke.querySelector('.w2m-math.math-done .katex-display') !== null &&
      !smoke.querySelector('.w2m-math').textContent.includes('$$') &&
      smoke.querySelector('.w2m-math').dataset.raw === '$$\\frac{a}{b} > 0$$' &&
      smoke.querySelector('.w2m-math').dataset.latex === '\\frac{a}{b} > 0',
      'typeset smoke wrong');
    const sup = d19Span('$$x^{2} + x_{1}$$');
    applyMathView(sup, 'typeset');
    assert('[unit] D-19 sup/sub: real superscripts & subscripts render (msupsub structure present)',
      sup.querySelectorAll('.msupsub').length === 2,
      'sup/sub markup missing');
    const bad = d19Span('$$\\left( x$$');   // KaTeX ParseError: \left without \right
    applyMathView(bad, 'typeset');
    applyMathView(bad, 'typeset');           // immediate re-run: idempotence — one warning only
    assert('[unit] D-19 fallback: unparsable span keeps the raw $$..$$ source + ONE visible warning (idempotent)',
      bad.querySelector('.w2m-math').textContent === '$$\\left( x$$' &&
      bad.querySelector('.w2m-math').classList.contains('math-fallback') &&
      bad.querySelectorAll('.math-render-warn').length === 1 &&
      bad.querySelector('.math-render-warn').textContent.indexOf('could not be typeset') > -1,
      'fallback wrong');
    const quiet = d19Span('$$\\frac{a}{b}$$');
    applyMathView(quiet, 'raw');
    assert('[unit] D-19 raw view: span untouched (honest mirror — no KaTeX nodes, no extra classes)',
      quiet.querySelector('.w2m-math').textContent === '$$\\frac{a}{b}$$' &&
      quiet.querySelector('.w2m-math').className === 'w2m-math' &&
      quiet.querySelector('.katex') === null,
      'raw view mutated the span');
    const raws = ['$$x$$', '$$\\frac{p}{q}$$', '$$\\left 1$$', '$$z^2$$'];
    const mixed = document.createElement('div');
    for (const t of raws) {
      const s = document.createElement('span');
      s.className = 'w2m-math';
      s.textContent = t;
      mixed.append(s);
    }
    applyMathView(mixed, 'typeset');
    assert('[unit] D-19 census: mathRawList identical raw-view vs typeset-view (14 == 14 stays checkable)',
      JSON.stringify(mathRawList(mixed)) === JSON.stringify(raws) &&
      mathRawList(mixed).length === mixed.querySelectorAll('.w2m-math').length &&
      mathRawList(mixed).length === 4,
      'census drift');
    const model = '<span class="w2m-math">$$E=mc^2$$</span>';
    const iso = document.createElement('div');
    iso.innerHTML = model;
    applyMathView(iso, 'typeset');
    assert('[unit] D-19 isolation: source string + equation chip unchanged by DOM typesetting (preview-only)',
      model === '<span class="w2m-math">$$E=mc^2$$</span>' &&
      questionEquationChip({ mathCount: 1, html: model }) === 'equation: E=mc^2' &&
      iso.querySelector('.w2m-math.math-done') !== null,
      'preview-only isolation broken');
    const noVendorCopy = d19Span('$$x$$');
    const vendorMissing = typeof katex === 'undefined';
    if (vendorMissing) {
      applyMathView(noVendorCopy, 'typeset');
      assert('[unit] D-19 vendor guard: without KaTeX the span stays raw (never a blank gap)',
        !noVendorCopy.querySelector('.math-done') &&
        noVendorCopy.querySelector('.w2m-math').textContent === '$$x$$',
        'vendor guard wrong');
    } else {
      assert('[unit] D-19 vendor present: KaTeX loaded from the inline vendor block (render smoke above already proves it)',
        true, '');
    }
    /* D-19 round 2 (verifier mid-build finds): option-row inline typeset +
     *  the fold-retention regression — both deterministic on throwaway DOM. */
    const opt = optionTextSpan('c) ', 'pull $$\\frac{U}{LJ} dm$$ apart', 'typeset');
    applyMathView(opt, 'typeset');
    const optSpan = opt.querySelector('.w2m-math');
    assert('[unit] D-19 option rows: equation typeset INLINE in the label row (no display block; prefix + data-raw census kept)',
      opt.querySelector('.w2m-math.math-done .katex') !== null &&
      opt.querySelector('.katex-display') === null &&
      optSpan.dataset.mode === 'inline' &&
      optSpan.dataset.raw === '$$\\frac{U}{LJ} dm$$' &&
      opt.textContent.indexOf('c) pull') === 0 &&
      opt.textContent.split('$$').length - 1 === 0,
      'option inline render wrong');
    const optRaw = optionTextSpan('c) ', 'pull $$x$$ apart', 'raw');
    assert('[unit] D-19 option rows raw: plain-text mirror back (no spans, prefix exact)',
      optRaw.querySelector('.w2m-math') === null &&
      optRaw.textContent === 'c) pull $$x$$ apart',
      'option raw view wrong');
    const two = optionTextSpan('a) ', 'x $$p$$ and $$q^2$$', 'typeset');
    applyMathView(two, 'typeset');
    assert('[unit] D-19 option rows multi: every $$..$$ wrapped, order kept, census identical',
      two.querySelectorAll('.w2m-math.math-done').length === 2 &&
      two.querySelector('.w2m-math').dataset.raw === '$$p$$' &&
      JSON.stringify(mathRawList(two)) === '["$$p$$","$$q^2$$"]',
      'option multi-equation split wrong');
    const foldCard = document.createElement('div');
    const foldDet = document.createElement('details');
    foldDet.className = 'q'; foldDet.open = true; foldDet.dataset.qid = 'B1';
    foldCard.append(foldDet);
    assert('[unit] D-19 fold retention: reopen Set AND live-DOM opens both survive the renderAllCards capture (verifier find)',
      JSON.stringify(entryOpenIds({ reopen: new Set(['A1', 'A27']) })) === '["A1","A27"]' &&
      JSON.stringify(entryOpenIds({ cardEl: foldCard })) === '["B1"]' &&
      entryOpenIds({}).length === 0,
      'entryOpenIds normalization wrong');
    /* D-20 (user requirement, verifier-relayed 25 Nov): embedded images in
     *  the exported XML — pure pieces on throwaway objects, settings
     *  restored inline. */
    assert('[unit] D-20 embeddedFileDecls: Moodle-shaped decls per referencing field, prefix applied, missing bytes and un-referenced files skipped',
      embeddedFileDecls({ files: [{ name: 'a b.png', base64: 'QUJD' },
          { name: 'unref.png', base64: 'QUE=' }, { name: 'z.png', base64: null }] },
        '<p><img src="@@PLUGINFILE@@/a b.png"></p>', { mediaPrefix: 'X1-' }) ===
        '<file name="X1-a b.png" path="/" encoding="base64">QUJD</file>' &&
      embeddedFileDecls({ files: [{ name: 'a.png', base64: 'QQ==' }] }, 'no refs', {}) === '' &&
      embeddedFileDecls({ files: [] }, '@@PLUGINFILE@@/ghost.png', {}) === '' &&
      (() => { const keep = SETTINGS.embedImages; SETTINGS.embedImages = false;
        const r = embeddedFileDecls({ files: [{ name: 'a.png', base64: 'QQ==' }] },
          '@@PLUGINFILE@@/a.png', {}); SETTINGS.embedImages = keep; return r === ''; })(),
      'embeddedFileDecls wrong');
    assert('[unit] D-20 paperMediaFiles: one entry per name, prefix applied, question order kept',
      JSON.stringify(paperMediaFiles({ questions: [
        { files: [{ name: 'a.png', base64: 'QQ==' }] },
        { files: [{ name: 'a.png', base64: 'QQ==' }, { name: 'b.png', base64: 'QUI=' }] }] }, 'P-')) ===
        '[{"name":"P-a.png","base64":"QQ=="},{"name":"P-b.png","base64":"QUI="}]',
      'paperMediaFiles wrong');
    /* D-21 (user requirement, verifier-relayed 26 Nov): preview option
     * lettering mirrors answerNumbering — pin the mirror mapping against
     * the source-verified renderer switch, the ERR default, the roman
     * helper, the neutral ordinal chip wording, and the row plumbing
     * through the real optionTextSpan seam (what the preview rows use). */
    {
      const keepNum = SETTINGS.answerNumbering;
      try {
        const want = { ABCD: ['A. ', 'B. ', 'C. ', 'D. '], abc: ['a. ', 'b. ', 'c. ', 'd. '],
          '123': ['1. ', '2. ', '3. ', '4. '], iii: ['i. ', 'ii. ', 'iii. ', 'iv. '],
          IIII: ['I. ', 'II. ', 'III. ', 'IV. '] };
        let bad = '';
        for (const s of Object.keys(want)) {
          SETTINGS.answerNumbering = s;
          for (let i = 0; i < 4; i++)
            if (moodleOptionNumber(i) !== want[s][i]) bad += s + ':' + i + ' ';
        }
        SETTINGS.answerNumbering = 'none';
        for (let i = 0; i < 4; i++) if (moodleOptionNumber(i) !== '') bad += 'none:' + i + ' ';
        SETTINGS.answerNumbering = 'III';   /* legacy pre-D-21 scheme — Moodle's switch
          default returns 'ERR' verbatim with no '. ' suffix */
        if (moodleOptionNumber(0) !== 'ERR') bad += 'err-default ';
        assert('[unit] D-21 moodleOptionNumber: mirrors renderer number_in_style + number_html for all six schemes (A./a./1./i./I./none) + the ERR default verbatim',
          bad === '', bad || 'ok');
      } finally { SETTINGS.answerNumbering = keepNum; }
    }
    assert('[unit] D-21 toRomanLower: the question_utils::int_to_roman mirror (iv/ix/mcmxciv; outside 1–3999 → empty)',
      toRomanLower(4) === 'iv' && toRomanLower(9) === 'ix' && toRomanLower(38) === 'xxxviii' &&
      toRomanLower(1994) === 'mcmxciv' && toRomanLower(0) === '' && toRomanLower(-1) === '' &&
      toRomanLower(4000) === '', 'toRomanLower wrong');
    assert('[unit] D-21 ordinalOptionRefs: scheme-neutral key-chip wording (option 3 / options 2, 4 — never source letters)',
      ordinalOptionRefs([2]) === 'option 3' && ordinalOptionRefs([1, 3]) === 'options 2, 4',
      'ordinal refs wrong');
    if (REAL_PRESENT) {
      const keepNum = SETTINGS.answerNumbering;
      SETTINGS.answerNumbering = 'iii';
      const rowSpan = optionTextSpan(moodleOptionNumber(2), REAL_NEEDLES.optPrefixARowText, 'raw');
      SETTINGS.answerNumbering = 'none';
      const bare = optionTextSpan(moodleOptionNumber(0), 'x', 'raw');
      SETTINGS.answerNumbering = keepNum;
      assert('[unit] D-21 preview rows: scheme label + stored text stitched byte-exactly through optionTextSpan (none → no label, no stray space)',
        rowSpan.textContent === REAL_NEEDLES.optPrefixARowRendered && bare.textContent === 'x',
        JSON.stringify(rowSpan.textContent) + ' / ' + JSON.stringify(bare.textContent));
    }
  } finally {
    for (const k of Object.keys(SETTINGS)) delete SETTINGS[k];
    Object.assign(SETTINGS, saved);
  }
}

/* ---------- Gate-2 writer checks on the golden model ---------------------- */
async function checkGoldenWriter(paper, assert) {
  const xml = buildMoodleXml(paper);
  assert('writer: moodle.xml is well-formed (DOMParser re-parse)',
    !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const sha = sha256Text(xml);
  assert('writer: output deterministic (two builds → same SHA-256)',
    sha === sha256Text(buildMoodleXml(paper)), sha.slice(0, 12) + '…');
  console.log('WRITER_XML_SHA256 golden ' + sha);
  if (GOLDEN.moodleXmlSha256) {
    assert('writer: golden moodle.xml SHA-256 matches pin',
      sha === GOLDEN.moodleXmlSha256,
      'pin=' + GOLDEN.moodleXmlSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  } else {
    assert('writer: PIN THIS SHA (GOLDEN.moodleXmlSha256) once the suite is green — deliberate red',
      false, 'GOLDEN.moodleXmlSha256 = "' + sha + '"');
  }
  /* I/J2 — the golden bare-order assert (the pack: the golden's grouped
   *  order EQUALS its document order — 40 MCQ then 6 essays — so the
   *  order-predicated rule must keep its names BARE under the seeded
   *  rest grouping and the bytes on the DEFAULT pin bit-exact: the rest
   *  seed is byte-silent on the golden, PROVEN, not presumed). Staged
   *  through the same seed author the live load applies; the finally
   *  semantics (the settings riders' discipline) leave no row behind. */
  PAPER_GROUPING.set(paper.fileName, 'mcq');
  try {
    const restXml = buildMoodleXml(paper);
    assert('writer: I/J2 golden rest — the seeded MCQ-first grouping changes NOTHING the export says: grouped == document order (A01…A40 then B01…B06), the names stay BARE (zero pad3 · stamps anywhere) and the bytes are the DEFAULT pin bit-exact',
      PAPER_GROUPING.get(paper.fileName) === 'mcq' &&
        sha256Text(restXml) === GOLDEN.moodleXmlSha256 &&
        (restXml.match(/\d{3} \u00B7 /g) || []).length === 0,
      'sha=' + sha256Text(restXml).slice(0, 12) + '…');
  } finally {
    PAPER_GROUPING.delete(paper.fileName);
  }
  const doc = parseXml(xml, 'golden moodle.xml');
  const qs = Array.from(doc.documentElement.children);
  const byType = (t) => qs.filter((x) => x.localName === 'question' && x.getAttribute('type') === t);
  assert('writer: 40 multichoice questions', byType('multichoice').length === 40,
    'got ' + byType('multichoice').length);
  assert('writer: 6 essay questions', byType('essay').length === 6, 'got ' + byType('essay').length);
  assert('writer: 2 category questions (Section A + Section B)', byType('category').length === 2,
    'got ' + byType('category').length);
  const catText = byType('category')[0].getElementsByTagName('text')[0].textContent;
  assert('writer: category = ' + REAL_EXPECTS.category,
    catText === REAL_EXPECTS.category, catText);
  const mcqEls = byType('multichoice'), essayEls = byType('essay');
  const nameOf = (x) => x.getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent;
  assert('writer: first MCQ name = ' + REAL_EXPECTS.firstMcqName + ' (auto prefix)', nameOf(mcqEls[0]) === REAL_EXPECTS.firstMcqName,
    nameOf(mcqEls[0]));
  assert('writer: last essay name = ' + REAL_EXPECTS.lastEssayName,
    nameOf(essayEls[essayEls.length - 1]) === REAL_EXPECTS.lastEssayName, nameOf(essayEls[essayEls.length - 1]));
  const single = mcqEls[0].getElementsByTagName('single')[0].textContent;
  const shuffle = mcqEls[0].getElementsByTagName('shuffleanswers')[0].textContent;
  const numbering = mcqEls[0].getElementsByTagName('answernumbering')[0].textContent;
  assert('writer: single=true, shuffleanswers=false (D-11 default), answernumbering=ABCD',
    single === 'true' && shuffle === 'false' && numbering === 'ABCD', single + '/' + shuffle + '/' + numbering);
  const frac100 = (x) => Array.from(x.getElementsByTagName('answer'))
    .filter((a) => a.getAttribute('fraction') === '100').length;
  const idx100 = (x) => Array.from(x.getElementsByTagName('answer'))
    .findIndex((a) => a.getAttribute('fraction') === '100');
  assert('writer: A01 exactly one fraction-100 at index 0',
    frac100(mcqEls[0]) === 1 && idx100(mcqEls[0]) === 0,
    'frac100=' + frac100(mcqEls[0]) + ' idx=' + idx100(mcqEls[0]));
  assert('writer: A02 fraction-100 at index 1 (br-chunk evidence)',
    frac100(mcqEls[1]) === 1 && idx100(mcqEls[1]) === 1,
    'frac100=' + frac100(mcqEls[1]) + ' idx=' + idx100(mcqEls[1]));
  assert('writer: A27 fraction-100 at index 2 (paragraph-mark-only highlight)',
    frac100(mcqEls[26]) === 1 && idx100(mcqEls[26]) === 2,
    'frac100=' + frac100(mcqEls[26]) + ' idx=' + idx100(mcqEls[26]));
  assert('writer: A29 fraction-100 at index 0 (run beats paragraph-mark)',
    frac100(mcqEls[28]) === 1 && idx100(mcqEls[28]) === 0,
    'frac100=' + frac100(mcqEls[28]) + ' idx=' + idx100(mcqEls[28]));
  const defaultGrade = essayEls[0].getElementsByTagName('defaultgrade')[0].textContent;
  assert('writer: B01 defaultgrade = 10.0000000', defaultGrade === '10.0000000', defaultGrade);
  const grader = essayEls[0].getElementsByTagName('graderinfo')[0].getElementsByTagName('text')[0];
  assert('writer: B01 graderinfo exported via CDATA', grader && grader.textContent.length > 100,
    grader ? ('len=' + grader.textContent.length) : 'missing');
  const refs = (xml.match(/@@PLUGINFILE@@\//g) || []).length;
  assert('writer: @@PLUGINFILE@@/ references = 4 (A1, A3, A27 + B4 stems — comment corrected D-20)',
    refs === 4, 'got ' + refs);
  // D-20: embedded-decl census on the same parse — names, owning field, bytes.
  const decls = Array.from(doc.getElementsByTagName('file'));
  const declName = (f) => f.getAttribute('name');
  assert('writer: D-20 default: 4 embedded <file> decls = the referenced set (emf embedded despite unsupported)',
    decls.length === 4 &&
      decls.map(declName).join(',') === 'image1.png,image2.png,image3.emf,image4.png',
    decls.map(declName).join(','));
  assert('writer: D-20 default: every decl is a direct child of the questiontext that references it (A1/A3/A27 MCQ + B4 essay)',
    decls.every((f) => f.parentElement.localName === 'questiontext') &&
      mcqEls.indexOf(decls[0].parentElement.parentElement) === 0 &&
      mcqEls.indexOf(decls[1].parentElement.parentElement) === 2 &&
      mcqEls.indexOf(decls[2].parentElement.parentElement) === 26 &&
      essayEls.indexOf(decls[3].parentElement.parentElement) === 3,
    'decl placement wrong');
  assert('writer: D-20 default: Moodle 4.x decl shape + bytes are the model bytes (base64 round-trip)',
    decls.every((f) => f.getAttribute('path') === '/' && f.getAttribute('encoding') === 'base64') &&
      decls[0].textContent === ID(paper, 'A1').files[0].base64 &&
      decls[1].textContent === ID(paper, 'A3').files[0].base64 &&
      decls[2].textContent === ID(paper, 'A27').files[0].base64 &&
      decls[3].textContent === ID(paper, 'B4').files[0].base64,
    'decl bytes differ from the model');
  // D-20: default download = the single self-contained XML (the ZIP is the
  // archive extra since the includePictures default flip).
  const bundle = buildMoodleExport(paper);
  assert('writer: D-20: no export error at defaults', !bundle.error, bundle.error || 'ok');
  assert('writer: D-20: default download is the bare self-contained XML (' + REAL_EXPECTS.bundleXmlName + ', no ZIP)',
    bundle.filename === REAL_EXPECTS.bundleXmlName && bundle.files.length === 0,
    bundle.filename + ' / ' + bundle.files.length + ' files');
  // Archive-extra ZIP + the embed-off byte lineage, seeded in-run and restored.
  const snapInc = SETTINGS.includePictures;
  const snapEmb = SETTINGS.embedImages;
  try {
    SETTINGS.includePictures = true;
    const zipBundle = buildMoodleExport(paper);
    assert('writer: D-20: ZIP bundle (includePictures on) keeps the D-11 shape — ' + REAL_EXPECTS.bundleZipName,
      !zipBundle.error && zipBundle.filename === REAL_EXPECTS.bundleZipName &&
        zipBundle.files.map((f) => f.name).join(',') === 'image1.png,image2.png,image3.emf,image4.png',
      (zipBundle.error || zipBundle.filename) + ' / ' + zipBundle.files.map((f) => f.name).join(','));
    const packed = await moodleExportBlob(zipBundle);
    const unzipped = await JSZip.loadAsync(packed.blob);
    const entries = Object.keys(unzipped.files).sort();
    assert('writer: ZIP entries = moodle.xml + 4 @@PLUGINFILE@@-named images',
      entries.join(',') === 'image1.png,image2.png,image3.emf,image4.png,moodle.xml',
      'got ' + entries.join(','));
    const zipXml = await unzipped.file('moodle.xml').async('string');
    assert('writer: zip moodle.xml byte-identical to the bare build (ZIP now self-contained too)',
      zipXml === xml, zipXml === xml ? 'ok' : 'DIFFERS');
    // embed-off migration: the EXACT pre-D-20 bytes under embedImages=false
    SETTINGS.includePictures = false;
    SETTINGS.embedImages = false;
    const legacy = buildMoodleXml(paper);
    assert('writer: D-20 embed-off = the same XML minus every <file> row (0 decls; pin re-minted after H1 moved the categories inline \u2014 72A76E45…)',
      legacy.split('<file name=').length - 1 === 0 &&
        sha256Text(legacy) === REAL_EXPECTS.embedOffSha256,
      sha256Text(legacy).slice(0, 12) + '…');
  } finally {
    SETTINGS.includePictures = snapInc;
    SETTINGS.embedImages = snapEmb;
  }
}

/* ---------- D-17: in-tool picture replacement on the golden fixture --------- */
/** Full D-17 seam, run-local parse (post-verification amendment, 23 Nov):
 *  byte-identity guard — an EMPTY swap map must leave the export byte-for-byte
 *  the pinned, un-replaced build; happy path — the record's own example swap
 *  (image3.emf → image3.png, sniffed-PNG stub bytes) rewrites the model refs,
 *  swaps the zip bytes, prunes the old picture, clears the unsupported-image
 *  flag and feeds the visibility chip + audit surfaces; plus scope isolation
 *  (untouched questions keep their original refs/bytes) and the combined-mode
 *  path. Runner pin stays green: golden/default’s pin assert runs on ITS OWN
 *  un-replaced parse — this run never mutates shared state (map cleaned in a
 *  finally). D-20: the run seeds includePictures (the ZIP is the archive
 *  extra now), and the embed asserts ride the same XML — the replacement
 *  bytes must appear in the EMBEDDED decls exactly as they appear in the ZIP. */
async function checkGoldenPictureReplace(paper, assert) {
  const fname = paper.fileName;
  const key = fname + '#image3.emf';
  const stubBytes = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 9, 9, 1, 2, 3, 4, 5, 6];
  const stub = bytesToBase64(new Uint8Array(stubBytes));
  const pre = buildMoodleExport(paper);
  try {
    // (1) byte-identity guard: empty swap map ⇒ strict no-op
    applyPictureReplacements(PICTURE_REPLACEMENTS, fname, paper);
    const idle = buildMoodleExport(paper);
    assert('D-17 guard: empty swap map ⇒ export byte-identical (xml, files, name)',
      idle.xml === pre.xml && idle.filename === pre.filename &&
      JSON.stringify(idle.files) === JSON.stringify(pre.files), idle.filename || 'differs');
    assert('D-17 guard: un-replaced media manifest is exactly the pinned set',
      pre.files.map((f) => f.name).join(',') === 'image1.png,image2.png,image3.emf,image4.png',
      pre.files.map((f) => f.name).join(','));
    assert('D-20 embed guard: un-replaced XML carries 4 decls with the model bytes (emf included)',
      (() => {
        const d = parseXml(pre.xml, 'd17 pre-swap embed');
        const by = {};
        for (const f of d.getElementsByTagName('file')) by[f.getAttribute('name')] = f.textContent;
        return Object.keys(by).sort().join(',') === 'image1.png,image2.png,image3.emf,image4.png' &&
          by['image1.png'] === ID(paper, 'A1').files[0].base64 &&
          by['image3.emf'] === ID(paper, 'A27').files[0].base64;
      })(),
      'pre-swap embed census wrong');
    // (2) happy path — the record's example: EMF placeholder → chosen PNG
    PICTURE_REPLACEMENTS.set(key, { chosenName: 'image3.png', ext: 'png', base64: stub });
    applyPictureReplacements(PICTURE_REPLACEMENTS, fname, paper);
    const a27 = ID(paper, 'A27');
    assert('D-17 happy: files entry swapped (name/ext/supported/bytes), alt preserved',
      a27.files[0].name === 'image3.png' && a27.files[0].ext === 'png' &&
      a27.files[0].supported === true && a27.files[0].base64 === stub &&
      typeof a27.files[0].alt === 'string',   // alt survives the swap
      JSON.stringify(a27.files[0]).slice(0, 90));
    assert('D-17 happy: refs rewritten (html @@PLUGINFILE@@ + plain [image:]) — old gone',
      a27.html.includes('@@PLUGINFILE@@/image3.png') &&
      !a27.html.includes('@@PLUGINFILE@@/image3.emf') &&
      a27.text.includes('[image:image3.png]') && !a27.text.includes('[image:image3.emf]'),
      JSON.stringify(a27.html.slice(-120)));
    assert('D-17 happy: unsupported-image flag cleared, review recomputed, chip marker recorded',
      !a27.flags.some((f) => f.code === 'unsupported-image') && !a27.needsReview &&
      JSON.stringify(a27.replacements) === JSON.stringify([{ from: 'image3.emf', to: 'image3.png' }]),
      JSON.stringify(a27.flags.map((f) => f.code)) + ' / ' + JSON.stringify(a27.replacements));
    assert('D-17 happy: paper census re-computed — A27 leaves the flagged list',
      flaggedList(paper) === '', 'got "' + flaggedList(paper) + '"');
    assert('D-17 happy: scope isolated — A1/A3 stems and B4 body untouched',
      ID(paper, 'A1').files[0].name === 'image1.png' &&
      ID(paper, 'A3').files[0].name === 'image2.png' &&
      ID(paper, 'B4').files[0].base64 === pre.files[3].base64 &&
      ID(paper, 'B4').html.includes('@@PLUGINFILE@@/image4.png'),
      'scope leaked');
    assert('D-17 happy: preview renders the replacement (blob for the new name, placeholder gone)',
      (() => {
        const m = rebuildPaperBlobs(fname, paper);
        return m.has('image3.png') && !m.has('image3.emf') &&
          previewMarkup(a27.html, m).includes('<img') &&
          !previewMarkup(a27.html, m).includes('can\u2019t display');
      })(), 'preview mismatch');
    const out = buildMoodleExport(paper);
    const packed = await moodleExportBlob(out);
    const zip = await JSZip.loadAsync(packed.blob);
    const names = Object.keys(zip.files).sort();
    assert('D-17 happy: ZIP carries the replacement bytes, original picture pruned',
      names.join(',') === 'image1.png,image2.png,image3.png,image4.png,moodle.xml',
      names.join(','));
    const swapped = await zip.file('image3.png').async('uint8array');
    assert('D-17 happy: ZIP bytes are the chosen picture (sniffed PNG stub)',
      sniffImageType(swapped) === 'png' &&
      Array.from(swapped).join(',') === stubBytes.join(','),
      'bytes differ');
    assert('D-20 embed happy: replacement bytes embedded in the XML decl, original emf decl pruned, field placement kept',
      (() => {
        const d = parseXml(out.xml, 'd17 post-swap embed');
        const by = {};
        for (const f of d.getElementsByTagName('file')) by[f.getAttribute('name')] = f.textContent;
        const a27qt = Array.from(d.getElementsByTagName('questiontext'))[26];
        const a27names = Array.from(a27qt.getElementsByTagName('file')).map((f) => f.getAttribute('name'));
        return by['image3.png'] === stub && !('image3.emf' in by) &&
          a27names.join(',') === 'image3.png' &&
          by['image1.png'] === ID(paper, 'A1').files[0].base64;
      })(),
      'post-swap embed wrong');
    assert('D-17 happy: export xml has all 4 refs, none of them EMF',
      (out.xml.match(/@@PLUGINFILE@@\//g) || []).length === 4 &&
      !out.xml.includes('image3.emf'), 'refs wrong');
    const comb = buildCombinedExport([paper]);
    const prefix = combinedMediaPrefix([paper], 0);
    assert('D-17 happy: combined export carries the prefixed replacement, no emf kept',
      comb.files.some((f) => f.name === prefix + 'image3.png') &&
      !comb.files.some((f) => f.name.indexOf('image3.emf') >= 0) &&
      comb.xml.includes('@@PLUGINFILE@@/' + prefix + 'image3.png') &&
      comb.xml.includes('<file name="' + prefix + 'image3.png"') &&
      !comb.xml.includes('image3.emf'),
      comb.files.map((f) => f.name).join(','));
    // (3) lifecycle: the entry survives in the session map, keyed file#image —
    // and the apply adds NOTHING to SETTINGS (same key set as DEFAULT_SETTINGS,
    // no swap bytes inside it), so the persisted settings blob — exactly
    // JSON.stringify(SETTINGS) — can never carry a replacement.
    assert('D-17 lifecycle: swap entry session-scoped (keyed file#image), outside persisted settings',
      PICTURE_REPLACEMENTS.has(key) &&
      Object.keys(SETTINGS).length === Object.keys(DEFAULT_SETTINGS).length &&
      Object.keys(SETTINGS).every((k) => k in DEFAULT_SETTINGS) &&
      !JSON.stringify(SETTINGS).includes(stub.slice(0, 16)),
      'swap leaked into SETTINGS');
    // (4) re-pick semantics (root-upsert): on a model that already carries a
    // swap for the same root, the latest choice wins — one marker, no chain.
    // Production roots every re-pick at the ORIGINAL media name, so a single
    // map entry survives re-parses and re-picks alike.
    const mini = { questions: [{ id: 'X1',
      files: [{ name: 'orig.emf', ext: 'emf', supported: false, base64: 'QQ==', alt: '' }],
      html: '<img src="@@PLUGINFILE@@/orig.emf" alt="">', text: '[image:orig.emf]',
      graderInfo: '', options: [], flags: [] }] };
    PICTURE_REPLACEMENTS.set('mini.docx#orig.emf', { chosenName: 'pick1.png', ext: 'png', base64: stub });
    applyPictureReplacements(PICTURE_REPLACEMENTS, 'mini.docx', mini);
    PICTURE_REPLACEMENTS.set('mini.docx#orig.emf', { chosenName: 'pick2.png', ext: 'png', base64: stub });
    applyPictureReplacements(PICTURE_REPLACEMENTS, 'mini.docx', mini);
    const mq = mini.questions[0];
    assert('D-17 re-pick: latest choice for the same root wins — one marker, no chain',
      mq.files[0].name === 'pick2.png' && mq.replacements.length === 1 &&
      mq.replacements[0].from === 'orig.emf' && mq.replacements[0].to === 'pick2.png' &&
      mq.html.includes('@@PLUGINFILE@@/pick2.png') && !mq.html.includes('pick1.png'),
      JSON.stringify(mq.replacements) + ' ' + mq.files[0].name);
  } finally {
    PICTURE_REPLACEMENTS.delete(key);
    PICTURE_REPLACEMENTS.delete('mini.docx#orig.emf');
  }
}

/* ---------- Gate-3 settings behaviour on the golden fixture (D-11) --------- */
/** Stop-converting phrases: the golden's standalone section-B marker
 *  (raw-XML probe 23 Nov; the marker itself now rides the overlay) stops
 *  conversion exactly there, so the model keeps the 40 MCQs and skips
 *  every essay — visibly. */
function checkGoldenStopPhrase(paper, assert) {
  assertStemCleanliness(paper, assert, 'stop-phrase ');
  assertOptionLabelsStripped(paper, assert, 'stop-phrase ');
  assert('stop-phrase: conversion stopped at the phrase',
    paper.stoppedAt === REAL_EXPECTS.stopAt, 'stoppedAt=' + paper.stoppedAt);
  assert('stop-phrase: 40 MCQs kept, no essays parsed',
    paper.questions.length === 40 &&
    paper.questions.every((q) => q.type === 'multichoice' && q.section === 'A'),
    'got ' + paper.questions.length + ' mixed=' +
    paper.questions.filter((q) => q.type !== 'multichoice').length);
  assert('stop-phrase: one "Conversion stopped" warning recorded',
    paper.parseWarnings.filter((t) => /^Conversion stopped at the stop-phrase/.test(t)).length === 1,
    'warnings=' + JSON.stringify(paper.parseWarnings));
  assert('stop-phrase: skipped content stays visible ([after stop phrase] lines)',
    paper.droppedLines.length > 1 &&
    paper.droppedLines.some((t) => t === REAL_EXPECTS.afterStopSection) &&
    paper.droppedLines.some((t) => t === REAL_EXPECTS.afterStopBoilerplate),
    'stopLine=' + paper.droppedLines.includes(REAL_EXPECTS.afterStopSection) +
    ' count=' + paper.droppedLines.length);
  const xml = buildMoodleXml(paper);
  assert('stop-phrase: moodle.xml validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const doc = parseXml(xml, 'golden stop-phrase moodle.xml');
  const qs = Array.from(doc.documentElement.children);
  const byType = (t) => qs.filter((x) => x.localName === 'question' && x.getAttribute('type') === t);
  assert('stop-phrase: writer exports 40 multichoice, 0 essays, 1 category (Section A only)',
    byType('multichoice').length === 40 && byType('essay').length === 0 && byType('category').length === 1,
    'mcq=' + byType('multichoice').length + ' essay=' + byType('essay').length +
    ' cat=' + byType('category').length);
}

/** Equation toggle: convertEquations=false → plain text everywhere, no $$ LaTeX
 *  delimiters in the model or the export (equations still counted as content). */
function checkGoldenEquationsOff(paper, assert) {
  assertStemCleanliness(paper, assert, 'equations-off ');
  assertOptionLabelsStripped(paper, assert, 'equations-off ');
  const mathTotal = paper.questions.reduce((s, q) => s + (q.mathCount || 0), 0);
  assert('equations-off: equations still captured as content (mathCount > 0)',
    mathTotal > 0, 'mathCount=' + mathTotal);
  const dollarFound = paper.questions.some((q) =>
    (q.html || '').includes('$$') || (q.text || '').includes('$$') ||
    (q.graderInfo || '').includes('$$') ||
    (q.options || []).some((o) => (o.html || '').includes('$$') || (o.plain || '').includes('$$')));
  assert('equations-off: no $$ LaTeX delimiters anywhere in the model',
    !dollarFound, 'found $$ in the model');
  const xml = buildMoodleXml(paper);
  assert('equations-off: moodle.xml validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  assert('equations-off: export carries no LaTeX delimiters',
    !xml.includes('$$'), '$$ found in export');
}

/** Gate-3 writer options: literal name prefix, category-path override, and the
 *  no-prefix / dash-tolerant prefix edge cases (D-11), asserted via the writer
 *  against the golden model so the shapes stay end-to-end. */
function checkGoldenWriterOptions(paper, assert) {
  // run.settings preset in the registry: namePrefixMode='FMT', categoryBase='Custom bank path'
  const xml = buildMoodleXml(paper);
  assert('writer-options: moodle.xml validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const doc = parseXml(xml, 'golden writer-options moodle.xml');
  const qs = Array.from(doc.documentElement.children);
  const cats = qs.filter((x) => x.getAttribute('type') === 'category');
  const mcqs = qs.filter((x) => x.getAttribute('type') === 'multichoice');
  assert('writer-options: literal prefix FMT → names FMT-A01 …',
    mcqs[0].getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent === 'FMT-A01',
    mcqs[0].getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent);
  assert('writer-options: categoryBase override beats the cover-derived path',
    cats[0].getElementsByTagName('text')[0].textContent === '$course$/top/Custom bank path/Section A - MCQ' &&
    cats[1].getElementsByTagName('text')[0].textContent === '$course$/top/Custom bank path/Section B - SAQ',
    cats.map((c) => c.getElementsByTagName('text')[0].textContent).join(' | '));
  const wopts = Array.from(doc.getElementsByTagName('file'));
  assert('writer-options: D-20 embeds ride the prefix/category overrides — 4 decls, unsubstituted names',
    wopts.length === 4 && (xml.match(/@@PLUGINFILE@@\//g) || []).length === 4 &&
      wopts[0].getAttribute('name') === 'image1.png' && wopts[2].getAttribute('name') === 'image3.emf' &&
      wopts.every((f) => f.getAttribute('encoding') === 'base64' && f.getAttribute('path') === '/'),
    wopts.length + ' decls');
  const snapPrefix = SETTINGS.namePrefixMode;
  const snapCat = SETTINGS.categoryBase;
  try {
    SETTINGS.namePrefixMode = '';
    let x2 = buildMoodleXml(paper);
    let d2 = parseXml(x2, 'writer-options no-prefix');
    assert('writer-options: namePrefixMode "" → bare A01 names',
      d2.getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent === 'A01',
      d2.getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent);
    SETTINGS.namePrefixMode = 'PROG-';
    x2 = buildMoodleXml(paper);
    d2 = parseXml(x2, 'writer-options dashed prefix');
    assert('writer-options: literal prefix already ending in "-" is not doubled',
      d2.getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent === 'PROG-A01',
      d2.getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent);
    SETTINGS.categoryBase = '';
    x2 = buildMoodleXml(paper);
    d2 = parseXml(x2, 'writer-options default category');
    assert('writer-options: empty categoryBase → cover-derived category restored',
      d2.getElementsByTagName('category')[0].getElementsByTagName('text')[0].textContent ===
      REAL_EXPECTS.category,
      d2.getElementsByTagName('category')[0].getElementsByTagName('text')[0].textContent);
  } finally {
    SETTINGS.namePrefixMode = snapPrefix;
    SETTINGS.categoryBase = snapCat;
  }
}

/** H caps seam round 2 (27 Nov) + I cue-case rider (27 Nov), revised D-29
 *  (Round J): the golden under the cue-words switch, both partitions:
 *  'cue-only' (the re-partitioned base — bolds everywhere EXCEPT the
 *  options) and 'cue-answers' (the new cue-words-bold-in-answers switch
 *  on — the I-era both-switches bytes return, pin carried; the retired
 *  'caps-bold' mode never differed from them on the golden). Cue census
 *  unchanged from the I round: the 10 caps matches hold (7 MCQ stems
 *  A12/A14/A17/A18/A22/A37/A38 + essay stem B3 in questiontext; marking
 *  notes B1/B5) and case-insensitive matching adds EXACTLY 19 more in
 *  their original case — questiontext: A13 "not", A16 "except", A31
 *  "not", B1-essay "or not", B4-essay "not" (5); options: A1 opt 2, A2
 *  opt 2, A26 opt 3, all lowercase "not" (3 — behind the answers switch);
 *  marking notes: B1 +4, B2 +4, B3 +3 (11). Cue-only exports 26 bolds;
 *  cue-answers 29: 10 NOT + 13-or-16 not + 2 Not + 1 except. Ordinary
 *  prose bolds by user-accepted design (a marking note and one MCQ
 *  option carry their cue words). TRUE stays plain, no caps EXCEPT
 *  appears. */
function checkGoldenCueBold(paper, assert, ctx, mode) {
  const tag = mode + ': ';
  const withAnswers = mode === 'cue-answers';   // J/D-29: cues with the answers partition resolved
  const stems = ['A12','A14','A17','A18','A22','A37','A38','B3'];
  const model = {};
  for (const q of paper.questions) model[q.id] = q;
  for (const id of stems) {
    assert(tag + id + ' stem gains exactly one <strong>NOT</strong>',
      (model[id].html.match(/<strong>NOT<\/strong>/g) || []).length === 1,
      model[id].html.slice(0, 90));
  }
  assert(tag + 'B3 keeps the author\'s own <strong>(3 marks)</strong> untouched beside the new cue bold',
    model['B3'].html.indexOf('<strong>(3 marks)</strong>') >= 0,
    model['B3'].html.slice(0, 90));
  assert(tag + 'essay marking notes B1+B5 gain one caps NOT each; B2/B3/B4/B6 gain none',
    (model['B1'].graderInfo.match(/<strong>NOT<\/strong>/g) || []).length === 1 &&
    (model['B5'].graderInfo.match(/<strong>NOT<\/strong>/g) || []).length === 1 &&
    ['B2','B3','B4','B6'].every(function (id) {
      return (model[id].graderInfo.match(/<strong>NOT<\/strong>/g) || []).length === 0;
    }),
    'graderInfo caps-NOT counts wrong');
  assert(tag + 'I case-fold adds in questiontext: A13/A31/B1/B4-essay gain one "not", A16 one "except" (census 27 Nov)',
    (model['A13'].html.match(/<strong>not<\/strong>/g) || []).length === 1 &&
    (model['A31'].html.match(/<strong>not<\/strong>/g) || []).length === 1 &&
    (model['B1'].html.match(/<strong>not<\/strong>/g) || []).length === 1 &&
    (model['B4'].html.match(/<strong>not<\/strong>/g) || []).length === 1 &&
    (model['A16'].html.match(/<strong>except<\/strong>/g) || []).length === 1,
    'A13/A31/B1/B4/A16 questiontext case-fold adds wrong');
  if (withAnswers) {
    assert(tag + 'I case-fold adds in options: A1/A2/A26 gain exactly one lowercase "not" each (opt 2/2/3) — answers switch ON',
      (model['A1'].options[2].html.match(/<strong>not<\/strong>/g) || []).length === 1 &&
      (model['A2'].options[2].html.match(/<strong>not<\/strong>/g) || []).length === 1 &&
      (model['A26'].options[3].html.match(/<strong>not<\/strong>/g) || []).length === 1,
      'A1/A2/A26 option case-fold adds wrong');
  } else {
    assert(tag + 'answers switch OFF: every option of every question stays free of cue bolds (the J re-partition — answers need their own switch)',
      paper.questions.every(function (q) {
        return q.type !== 'multichoice' || q.options.every(function (o) {
          return (o.html.match(/<strong>(?:not|Not|NOT|except|Except|EXCEPT)<\/strong>/g) || []).length === 0;
        });
      }),
      'a cue bold survived inside an option');
  }
  assert(tag + 'I case-fold adds in marking notes: B1 +4 ("not" ×2 + "Not" ×2), B2 +4, B3 +3; B4/B5/B6 none',
    (model['B1'].graderInfo.match(/<strong>not<\/strong>/g) || []).length === 2 &&
    (model['B1'].graderInfo.match(/<strong>Not<\/strong>/g) || []).length === 2 &&
    (model['B2'].graderInfo.match(/<strong>not<\/strong>/g) || []).length === 4 &&
    (model['B3'].graderInfo.match(/<strong>not<\/strong>/g) || []).length === 3 &&
    ['B4','B5','B6'].every(function (id) {
      return (model[id].graderInfo.match(/<strong>(not|Not|except)<\/strong>/g) || []).length === 0;
    }),
    'B1/B2/B3/B4/B5/B6 graderInfo case-fold adds wrong');
  assert(tag + 'no TRUE emphasis anywhere; no caps <strong>EXCEPT</strong> (A16\'s "except" carries its own case)',
    paper.questions.every(function (q) {
      return q.html.indexOf('<strong>TRUE</strong>') < 0 &&
             q.html.indexOf('<strong>EXCEPT</strong>') < 0 &&
             (typeof q.graderInfo !== 'string' ||
              (q.graderInfo.indexOf('<strong>TRUE</strong>') < 0 &&
               q.graderInfo.indexOf('<strong>EXCEPT</strong>') < 0));
    }),
    'unexpected TRUE/caps-EXCEPT emphasis');
  const xml = buildMoodleXml(paper);
  assert(tag + 'moodle.xml validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const cued = function (s) { return (xml.match(new RegExp('<strong>' + s + '</strong>', 'g')) || []).length; };
  const optAdds = withAnswers ? 3 : 0;   // the A1/A2/A26 lowercase "not"s or their absence
  assert(tag + 'export carries the ' + (26 + optAdds) + ' cue bolds in their cased forms: 10 NOT + ' + (13 + optAdds) +
    ' not + 2 Not + 1 except (the J answers-split of the 27 Nov census)',
    cued('NOT') === 10 && cued('not') === 13 + optAdds && cued('Not') === 2 && cued('except') === 1,
    'NOT=' + cued('NOT') + ' not=' + cued('not') + ' Not=' + cued('Not') + ' except=' + cued('except'));
  let answersCue = 0;
  for (const m of (xml.match(/<answer[\s\S]*?<\/answer>/g) || [])) {
    answersCue += (m.match(/<strong>not<\/strong>/g) || []).length
      + (m.match(/<strong>Not<\/strong>/g) || []).length
      + (m.match(/<strong>NOT<\/strong>/g) || []).length
      + (m.match(/<strong>except<\/strong>/g) || []).length;
  }
  assert(tag + (withAnswers
      ? 'answers gain exactly the three case-fold option adds (A1/A2/A26), all lowercase "not"'
      : 'answers gain NO cue bolds — the new cue-words-bold-in-answers switch is off'),
    answersCue === optAdds, answersCue + ' cue bolds in answers');
  // The census-equivalent, on real bytes: vs the same golden parsed under
  // DEFAULT settings (golden/default keeps its paper in ctx), the ON
  // export earns exactly the censused cue bolds and nothing else — every
  // add is a word-level cue match, never a whole-piece rule (D-29 deleted
  // that rule; any drift past the census is a bold regression).
  const offPaper = ctx.papers['golden'];
  const offXml = offPaper ? buildMoodleXml(offPaper) : null;
  const strongs = function (x) { return (x.match(/<strong>/g) || []).length; };
  assert(tag + 'census on real bytes: ON export = DEFAULT export + exactly ' + (26 + optAdds) + ' bolds (nothing outside the cue census)',
    !!offXml && strongs(xml) === strongs(offXml) + 26 + optAdds,
    offXml ? 'delta=' + (strongs(xml) - strongs(offXml)) : 'default-parse paper not kept');
  const sha = sha256Text(xml);
  assert(tag + 'output deterministic (two builds → same SHA-256)',
    sha === sha256Text(buildMoodleXml(paper)), sha.slice(0, 12) + '…');
  console.log('WRITER_XML_SHA256 ' + mode + ' ' + sha);
  const pinKey = withAnswers ? 'cueAnswersXmlSha256' : 'cueBoldXmlSha256';
  const pin = GOLDEN[pinKey];
  if (pin) {
    assert(tag + 'golden ON-export SHA-256 matches pin',
      sha === pin, 'pin=' + pin.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  } else {
    assert(tag + 'PIN THIS SHA (GOLDEN.' + pinKey + ') once the suite is green — deliberate red',
      false, 'GOLDEN.' + pinKey + ' = "' + sha + '"');
  }
  // D-29: the cue-only-vs-caps-bold cross-pin assert retired with the
  // caps-bold suite (its pin equalled this one by construction; the retired
  // GOLDEN.capsBoldXmlSha256 key was its only reader).
}

/** J/D-29 safety suite — the NEW cue-words-bold-in-answers switch may touch
 *  one thing only: the text of the MCQ answer options. Run from the
 *  golden/cue-answers-on suite (both cue switches on); the required
 *  sibling parses arrive by suite order (the existing keepPaper pattern):
 *  ctx.papers['golden'] = the DEFAULT parse (golden/default),
 *  ctx.papers['golden-cue'] = the cue-only parse (guarded/stashed by the
 *  golden/cue-only suite immediately before). Asserts, model-level and
 *  byte-level: (a) the marked-answer census (MCQ names, marks, correct
 *  sets, grades, marks vectors) is identical across ALL THREE parses;
 *  (b) essay graderInfo bytes equal the cue-only parse — marking surfaces
 *  never see the answers switch; (c) question stems equal it too;
 *  (d) stripping every <answer> block makes the two cue exports
 *  byte-identical — nothing outside options moved; (e) no <strong
 *  data-cue> marker and no marking red (#FF0000 as a span) reach the
 *  export. The D-21 lettering mirror stays pinned by its own suites (the
 *  switch never touches plain text or numbering — census (a) covers the
 *  option text equality on the parse side). */
function checkCueAnswersSafety(paper, assert, ctx) {
  const cuePaper = ctx.papers['golden-cue'];
  const offPaper = ctx.papers['golden'];
  assert('cue-answers/safety: sibling parses present (suite order: golden/default → golden/cue-only → here)',
    !!cuePaper && !!offPaper, 'cue=' + !!cuePaper + ' default=' + !!offPaper);
  if (!cuePaper || !offPaper) return;
  const census = function (p) {
    return p.questions.filter((q) => q.type === 'multichoice').map(function (q) {
      return q.name + '|' + q.grade + '|' + q.options.map(function (o) {
        return (o.correct ? 'Y' : 'n') + ':' + JSON.stringify(o.marks || {});
      }).join(',');
    }).join('\n');
  };
  const answersCensus = census(paper);
  assert('cue-answers/safety: marked-answer census unchanged across ALL THREE parses (names, marks, correct sets, marks vectors)',
    answersCensus === census(cuePaper) && answersCensus === census(offPaper),
    answersCensus === census(cuePaper) ? 'differs from the DEFAULT parse' : 'differs from the cue-only parse');
  const essayBytes = function (p) {
    return p.questions.filter((q) => q.type === 'essay').map((q) => q.id + '\x01' + q.graderInfo).join('\x02');
  };
  assert('cue-answers/safety: essay model answers (graderInfo) byte-equal under the answers switch — cue bolding NEVER enters marking surfaces',
    essayBytes(paper) === essayBytes(cuePaper),
    'graderInfo moved with the answers switch');
  const stemsBytes = function (p) {
    return p.questions.map((q) => q.id + '\x01' + q.html).join('\x02');
  };
  assert('cue-answers/safety: question stems byte-equal under the answers switch',
    stemsBytes(paper) === stemsBytes(cuePaper), 'stems moved with the answers switch');
  const xml = buildMoodleXml(paper);
  const cueXml = buildMoodleXml(cuePaper);
  const stripAnswers = function (x) { return String(x).split(/<answer[\s\S]*?<\/answer>/).join('<answer-block/>'); };
  assert('cue-answers/safety: strip the <answer> blocks and the two cue exports are byte-identical — the switch moves options text only',
    stripAnswers(xml) === stripAnswers(cueXml), 'bytes outside <answer> differ');
  assert('cue-answers/safety: no <strong data-cue> marker and no marking-red span reach the export',
    xml.indexOf('data-cue') < 0 && xml.indexOf('color:#FF0000') < 0, '');
}

/* ── E1 colour-writer suites (Round I, Part 1 — verifier-approved 27 Nov) ──
 *  The invariants under every toggle × marking combination, on real bytes:
 *  (a) OFF byte-exactness: colour/colvar-default pins the colour-variants
 *      OFF export to the pre-E1 hash, and every pre-E1 default-pin suite
 *      asserts unchanged bytes (no markers exist when both toggles are off).
 *  (b) ON = OFF + EXACTLY the colour spans: the ON export with its colour
 *      spans stripped (stack-matched, so w2m-math and strong survive) equals
 *      the same fixture's OFF export byte-for-byte — nothing else moves.
 *  (c) marking hexes never paint: FF0000 and every configured
 *      textColourValues hex appears in ZERO colour spans anywhere —
 *      colour/marking-guard runs red marking ACTIVE together with both
 *      toggles on (the red option resolves correct yet stays unpainted);
 *      colour/synthetic-guard proves a red-only fixture exports bytes
 *      IDENTICAL with both toggles on.
 *  (e) grader answers are never painted: zero spans + byte-equal after strip. */

/** suite-only: remove the real colour spans (stack-matched — a math span's
 *  close is preserved, a colour span's close is dropped). Tokenizer note
 *  (Round I): the catch-all excludes '<' so an answer CDATA whose content
 *  STARTS with a painted span cannot glue '<![CDATA[<span style=…>' into one
 *  'other' token (that swallowed the open, its close then survived the pop,
 *  and the xml strip-compare red-flagged a correct export). */
function stripColourSpansForAssert(html) {
  if (!html || html.indexOf('color:#') < 0) return html;
  const re = /<span style="color:#[0-9A-F]{6}">|<\/span>|<[^<>]*>/g;
  const out = [];
  const stack = [];
  let last = 0, m;
  while ((m = re.exec(html))) {
    if (m.index > last) out.push(html.slice(last, m.index));
    last = re.lastIndex;
    if (m[0].indexOf('<span style="color:#') === 0) stack.push(true);
    else if (m[0] === '</span>') { if (stack.pop() !== true) out.push('</span>'); }
    else out.push(m[0]);
  }
  if (last < html.length) out.push(html.slice(last));
  return out.join('');
}
/** suite-only: per-hex colour-span counts of one html string. */
function colourCountIn(html) {
  const m2 = {};
  for (const x of ((html || '').match(/<span style="color:#[0-9A-F]{6}">/g) || [])) {
    const hex = x.slice(-8, -2);
    m2[hex] = (m2[hex] || 0) + 1;
  }
  return m2;
}
function colourTotalIn(html) {
  return ((html || '').match(/<span style="color:#[0-9A-F]{6}">/g) || []).length;
}
function colourSameCounts(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

/** colour/colvar-default — the OFF story on the E1 fixture itself. */
function checkColourColvarDefault(paper, assert) {
  const xml = buildMoodleXml(paper);
  const sha = sha256Text(xml);
  assert('colvar/default: OFF export, both toggles default OFF (pin re-minted after H1 moved the categories inline \u2014 18FBF742…)',
    sha === COLVAR_OFF_PIN,
    'got=' + sha.slice(0, 12) + '…');
  assert('colvar/default: moodle.xml validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  assert('colvar/default: OFF export carries ZERO colour spans of any hex',
    xml.indexOf('color:#') < 0, '');
  const A3 = ID(paper, 'A3');
  assert('colvar/default: A3 stem stays plain (the blue/green/red author runs wait for the toggle)',
    !!A3 && A3.html.indexOf('span') < 0 && A3.html.indexOf(REAL_NEEDLES.graphLn) >= 0,
    JSON.stringify((A3 || { html: '' }).html).slice(0, 120));
  assert('colvar/default: no marker survives (the both-off parse emitted none)',
    xml.indexOf('data-c') < 0 && JSON.stringify(paper.questions).indexOf('data-c') < 0, '');
}

/** colour/*-both-on — the shared real-paper paint suite. opts: { qtext, opts,
 *  pin, custom? } — the counts are the I/E1 census measurements (raw
 *  w:color runs minus whitespace-only runs; a colour never wraps empties). */
function checkRealPaperColourOn(paper, assert, ctx, fixture, opts, label) {
  const xml = buildMoodleXml(paper);
  assert(label + ': moodle.xml validates under both colour toggles on',
    !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  let qtext = {}, otxt = {}, graderSpans = 0;
  for (const q of paper.questions) {
    const a = colourCountIn(q.html);
    for (const k in a) qtext[k] = (qtext[k] || 0) + a[k];
    for (const o of (q.options || [])) {
      const b = colourCountIn(o.html);
      for (const k in b) otxt[k] = (otxt[k] || 0) + b[k];
    }
    graderSpans += colourTotalIn(q.graderInfo);
  }
  assert(label + ': question-text colour spans exactly as censused (' + JSON.stringify(opts.qtext) + ')',
    colourSameCounts(qtext, opts.qtext), 'got=' + JSON.stringify(qtext));
  assert(label + ': answer-option colour spans exactly as censused (' + JSON.stringify(opts.opts) + ')',
    colourSameCounts(otxt, opts.opts), 'got=' + JSON.stringify(otxt));
  assert(label + ': grader answers carry ZERO colour spans (never painted, any combination)',
    graderSpans === 0, graderSpans + ' spans leaked');
  assert(label + ': no marker survives finalisation anywhere',
    JSON.stringify(paper.questions).indexOf('data-c') < 0, '');
  const offPaper = ctx.papers[fixture];
  const offXml = offPaper ? buildMoodleXml(offPaper) : null;
  const strippedOn = stripColourSpansForAssert(xml);
  let stripDetail;
  if (!offXml) stripDetail = 'default-parse paper not kept';
  else if (strippedOn === offXml) stripDetail = 'stripped==off: true';
  else {
    let i = 0;
    while (i < Math.min(strippedOn.length, offXml.length) && strippedOn[i] === offXml[i]) i++;
    stripDetail = 'firstDiff@' + i + ' off≈' + JSON.stringify(offXml.slice(Math.max(0, i - 40), i + 55)) +
      ' on≈' + JSON.stringify(strippedOn.slice(Math.max(0, i - 40), i + 55));
  }
  assert(label + ': ON export = OFF export + exactly the colour spans (strip-compare byte-for-byte)',
    !!offXml && strippedOn === offXml, stripDetail);
  assert(label + ': xml carries no marking red as a colour span',
    xml.indexOf('color:#FF0000') < 0, '');
  if (opts.custom) opts.custom(paper, assert);
  const sha = sha256Text(xml);
  assert(label + ': output deterministic (two builds → same SHA-256)',
    sha === sha256Text(buildMoodleXml(paper)), sha.slice(0, 12) + '…');
  console.log('WRITER_XML_SHA256 colour ' + fixture + ' ' + sha);
  if (opts.pin) {
    assert(label + ': both-ON export SHA-256 matches the E1 pin',
      sha === opts.pin, 'pin=' + opts.pin.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  } else {
    assert(label + ': PIN THIS SHA (COLOUR_ON_PINS["' + fixture + '"]) once the suite is green — deliberate red',
      false, 'COLOUR_ON_PINS["' + fixture + '"] = "' + sha + '"');
  }
}

/** colour/marking-guard — red marking ACTIVE and both toggles ON at once:
 *  the red-marked option must resolve as the correct answer while its html
 *  stays byte-identical to the plain parse (marking colour never paints),
 *  and the essay red answer blocks stay unpainted. */
function checkColourMarkingGuard(paper, assert, ctx) {
  const xml = buildMoodleXml(paper);
  assert('colour-guard: moodle.xml validates (red marking + both colour toggles)',
    !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  assert('colour-guard: no marking red as a colour span anywhere in the export',
    xml.indexOf('color:#FF0000') < 0, '');
  const A20 = ID(paper, 'A20');
  const idx = A20 ? A20.options.map((o) => (o.plain || '').trim())
    .indexOf(REAL_NEEDLES.tgPhraseOption) : -1;
  assert('colour-guard: the red-marked option resolves CORRECT with red marking on',
    idx >= 0 && A20.options[idx].correct === true,
    idx < 0 ? 'option not found' : 'correct=' + A20.options[idx].correct);
  const offPaper = ctx.papers['variant'];
  assert('colour-guard: the red option html byte-identical to the plain parse (suppressed, not painted)',
    !!offPaper && idx >= 0 &&
      A20.options[idx].html === ID(offPaper, 'A20').options[idx].html, '');
  assert('colour-guard: grader answers byte-identical to the plain parse (never painted)',
    !!offPaper && paper.questions.every((q) => {
      const off = ID(offPaper, q.id);
      return off && (off.graderInfo || '') === (q.graderInfo || '');
    }), '');
  assert('colour-guard: every option = plain-parse option + at most invisible colour spans (strip-compare)',
    !!offPaper && paper.questions.every((q) => (q.options || []).every((o, i) =>
      stripColourSpansForAssert(o.html) === (ID(offPaper, q.id).options[i].html || ''))), '');
  let otxt = {};
  for (const q of paper.questions)
    for (const o of (q.options || [])) {
      const b = colourCountIn(o.html);
      for (const k in b) otxt[k] = (otxt[k] || 0) + b[k];
    }
  assert('colour-guard: option spans are the family census blacks only (zero reds painted)',
    colourSameCounts(otxt, { '000000': 6 }), 'got=' + JSON.stringify(otxt));
  assert('colour-guard: no marker survives finalisation',
    JSON.stringify(paper.questions).indexOf('data-c') < 0, '');
}

/** colour/synthetic-guard — a red-only fixture exports bytes IDENTICAL with
 *  both toggles on: the one red run is marking, marking never paints, so the
 *  colour path has literally nothing to add. */
function checkSyntheticColourGuard(paper, assert, ctx) {
  const xml = buildMoodleXml(paper);
  const offPaper = ctx.papers['synthetic-marks'];
  const offXml = offPaper ? buildMoodleXml(offPaper) : null;
  assert('colour-synth: both colour toggles ON export bytes IDENTICAL to the default parse',
    !!offXml && xml === offXml, offXml ? 'identical' : 'default-parse paper not kept (keepPaper)');
  assert('colour-synth: no colour span, no marker, no marking red anywhere',
    xml.indexOf('color:#') < 0 && xml.indexOf('data-c') < 0, '');
}

/** Real-paper cue-ON pins (Round J, D-29 re-scope) — the cue switch alone,
 *  the two REAL papers, censused in-page. contA: ON export = DEFAULT +
 *  EXACTLY its censused batch of case-fold cue bolds, every one a lowercase
 *  "not" inside an option (any drift past the census is a bold regression;
 *  its I-era pin stands because Switch 1 never contributed a byte). contB:
 *  ON = DEFAULT + 8 case-fold "not" (6 options, both stems); the H-era
 *  <strong>DELTA</strong> option retired with Switch 1 — its both-switches
 *  pin re-measures deliberately red here; 6 of the 8 bolds sit inside
 *  <answer> blocks. The OFF exports and the default writer pin never
 *  move. */
function checkRealPaperCapsOn(paper, assert, ctx, fixture, opts, label) {
  const xml = buildMoodleXml(paper);
  assert(label + ': moodle.xml validates under the cue switch on',
    !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const offPaper = ctx.papers[fixture];
  const offXml = offPaper ? buildMoodleXml(offPaper) : null;
  const strongs = function (x) { return (x.match(/<strong>/g) || []).length; };
  assert(label + ': ON export = DEFAULT export + exactly ' + opts.delta + ' bold(s)' + (opts.censusNote || ' (I census 27 Nov)'),
    !!offXml && strongs(xml) === strongs(offXml) + opts.delta,
    offXml ? 'delta=' + (strongs(xml) - strongs(offXml)) : 'default-parse paper not kept');
  if (typeof opts.answersDelta === 'number') {
    const inAnswers = function (x) {
      let n = 0;
      for (const m of (x.match(/<answer[\s\S]*?<\/answer>/g) || [])) n += (m.match(/<strong>/g) || []).length;
      return n;
    };
    assert(label + ': the bolds split exactly as censused — ' + opts.answersDelta + ' inside <answer> blocks, ' +
      (opts.delta - opts.answersDelta) + ' in question text',
      !!offXml && inAnswers(xml) - inAnswers(offXml) === opts.answersDelta,
      offXml ? 'answers delta=' + (inAnswers(xml) - inAnswers(offXml)) : 'default-parse paper not kept');
  }
  if (opts.byteEqualDefault) {
    assert(label + ': ON export IS the DEFAULT export, byte-for-byte — no hash pin exists for this state (the J re-partition: none of this paper\'s cue bolds live outside its options)',
      !!offXml && xml === offXml, offXml ? 'identical bytes' : 'default-parse paper not kept');
  } else if (typeof opts.pin === 'string') {
    assert(label + ': ON export SHA-256 matches the censused pin (deliberate-red → pinned)',
      sha256Text(xml) === opts.pin, 'pin=' + opts.pin.slice(0, 12) + '… got=' + sha256Text(xml).slice(0, 12) + '…');
  } else {
    const pinKey = opts.pinKey || ('CUE_ON_PINS["' + fixture + '"]');
    assert(label + ': PIN THIS SHA (' + pinKey + ') once the suite is green — deliberate red',
      false, pinKey + ' = "' + sha256Text(xml) + '"');
  }
  assert(label + ': output deterministic (two builds → same SHA-256)',
    sha256Text(xml) === sha256Text(buildMoodleXml(paper)), sha256Text(xml).slice(0, 12) + '…');
  console.log('WRITER_XML_SHA256 ' + label + ' ' + sha256Text(xml));
  if (opts.custom) opts.custom(paper, assert, ctx);
}

/** D-21 lettering mirror (PREVIEW-ONLY, registered for BOTH regression
 *  fixtures): under every Moodle answernumbering scheme, (a) the label the
 *  preview paints is byte-for-byte what the 4.x renderer
 *  number_in_style()/number_html() computes, (b) the writer still exports
 *  the chosen scheme to <answernumbering> untouched (the golden/default
 *  pin is asserted in checkGoldenWriter under DEFAULT settings only — this
 *  suite deliberately never pins non-default export bytes), and (c) every
 *  option row's text equals the exported answer CDATA across the XML seam
 *  — both sides derive from the one parse-time §5.2 prefix strip. (D-11
 *  capitalise/full-stop toggles are writer-side export presentation and
 *  stay off at default settings.) */
function checkGoldenLettering(paper, assert) {
  const mcqs = paper.questions.filter((q) => q.type === 'multichoice');
  const keep = SETTINGS.answerNumbering;
  const wantLabel = (s, i) =>
    s === 'ABCD' ? String.fromCharCode(65 + i) + '. '
    : s === 'abc' ? String.fromCharCode(97 + i) + '. '
    : s === '123' ? String(i + 1) + '. '
    : s === 'iii' ? toRomanLower(i + 1) + '. '
    : s === 'IIII' ? toRomanLower(i + 1).toUpperCase() + '. '
    : '';                                  /* 'none' → no label, like the renderer */
  try {
    for (const scheme of ['ABCD', 'abc', '123', 'iii', 'IIII', 'none']) {
      SETTINGS.answerNumbering = scheme;
      let labels = 'ok';
      outer:
      for (const q of mcqs) {
        for (let i = 0; i < q.options.length; i++)
          if (moodleOptionNumber(i) !== wantLabel(scheme, i)) {
            labels = q.id + ' opt ' + (i + 1) + ': painted ' + JSON.stringify(moodleOptionNumber(i)) +
              ' want ' + JSON.stringify(wantLabel(scheme, i));
            break outer;
          }
      }
      assert('lettering ' + scheme + ': preview labels mirror Moodle number_in_style/number_html for every MCQ option',
        labels === 'ok', labels);
      const doc = parseXml(buildMoodleXml(paper), 'lettering ' + scheme);
      const wrote = doc.getElementsByTagName('answernumbering')[0].textContent;
      assert('lettering ' + scheme + ': writer still exports the scheme to <answernumbering> (PREVIEW-ONLY seam keeps export semantics)',
        wrote === scheme, wrote);
    }
    SETTINGS.answerNumbering = keep;
    /* export parity across the XML seam: non-rich option rows are compared
     * fully (label excluded on the export side — Moodle paints it there);
     * img/table options keep the rich preview block, so the XML side is
     * asserted label-free instead. */
    const doc = parseXml(buildMoodleXml(paper), 'lettering parity');
    const norm = (t) => t.replace(/\s+/g, ' ').trim();
    let plainBad = 'ok', plainCount = 0, richBad = 'ok', richCount = 0;
    const xmcqs = Array.from(doc.documentElement.children)
      .filter((x) => x.getAttribute('type') === 'multichoice');
    xmcqs.forEach((xq, qi) => {
      const q = mcqs[qi];
      const answers = Array.from(xq.getElementsByTagName('answer'));
      if (!q || answers.length !== q.options.length) {
        plainBad = 'question/answer pairing mismatch at index ' + qi;
        return;
      }
      answers.forEach((a, i) => {
        const opt = q.options[i];
        const raw = a.getElementsByTagName('text')[0].textContent;
        if (!/<img|<table/.test(opt.html || '')) {
          plainCount++;
          const host = document.createElement('div');
          host.innerHTML = raw;
          if (norm(host.textContent) !== norm(opt.text))
            plainBad = q.id + ' opt ' + (i + 1) + ': preview ' + JSON.stringify(opt.text) +
              ' export ' + JSON.stringify(norm(host.textContent));
        } else {
          richCount++;
          if (/^\s*(<p[^>]*>)?\s*[A-Ea-e][.)\]]/.test(raw))
            richBad = q.id + ' opt ' + (i + 1) + ': export carries a Word-style label prefix';
        }
      });
    });
    assert('lettering parity: non-rich option text mirrors the exported answer CDATA (one §5.2 strip feeds both — ' + plainCount + ' pairs)',
      plainBad === 'ok', plainBad);
    assert('lettering parity: rich img/table options (' + richCount + ' pairs) keep their rich preview block; the export side stays label-free',
      richBad === 'ok', richBad);
  } finally { SETTINGS.answerNumbering = keep; }
}

/** A — student-view suites (user ask, 26 Nov): PREVIEW-ONLY, model-level on a
 *  detached fragment (no card render — the runner already gives every suite
 *  DEFAULT_SETTINGS + run.settings). The label mirror is asserted under 'raw'
 *  math view for byte-determinism, sweeping all six answernumbering schemes
 *  including 'none'; a typeset pass then proves the same census survives the
 *  KaTeX render. Chrome exclusion = ZERO matches for every author-only
 *  control/class inside the student container. graderinfo is asserted ABSENT
 *  per essay — the surface must never leak the indicative answer. The writer
 *  is never invoked here; the golden writer suites carry the export pin in
 *  this same matrix. The synthetic ride-along (accepted from the D-21 round)
 *  proves the label prefix comes from the SCHEME, never from the source: an
 *  option reading “A. already lettered…” keeps its source letters verbatim
 *  and gains the scheme prefix; a multi-answer synthetic gets checkboxes by
 *  the writer's own <single> rule. */
function checkStudentView(paper, assert, label) {
  label = label || '';
  const keepMath = SETTINGS.mathView, keepShuffle = SETTINGS.shuffleAnswers,
    keepNumbering = SETTINGS.answerNumbering;
  try {
    const blobMap = new Map();   // detached: unsupported pictures surface as neutral sv-pictnotes
    const mcqs = paper.questions.filter((q) => q.type === 'multichoice');
    const essays = paper.questions.filter((q) => q.type !== 'multichoice');
    const wantType = (q) =>
      ((q.options || []).filter((o) => o.correct).length > 1 ? 'checkbox' : 'radio');
    let sv = null, badLabel = '', badType = '', badGrp = '', badHint = '';
    SETTINGS.mathView = 'raw';   // deterministic text for the label mirror
    for (const scheme of ['ABCD', 'abc', '123', 'iii', 'IIII', 'none']) {
      SETTINGS.answerNumbering = scheme;
      sv = renderStudentPaper(paper, blobMap);
      mcqs.forEach((q, qi) => {
        const qd = sv.querySelectorAll('.sv-mcq')[qi];
        const ins = Array.from(qd.querySelectorAll('input'));
        if (ins.length !== (q.options || []).length) badType += scheme + ':' + q.id + ':count ';
        ins.forEach((inp, i) => {
          if (inp.type !== wantType(q)) badType += scheme + ':' + q.id + ':' + i + ' ';
          if (inp.name !== 'sv-' + q.id) badGrp += q.id + ':' + i + ' ';
          if (inp.checked || inp.getAttribute('data-correct') !== null ||
              /correct|wrong/.test(inp.className)) badHint += q.id + ':' + i + ' ';
          const t = inp.parentElement.querySelector('.otext');
          const source = String(q.options[i].text == null || q.options[i].text === ''
            ? '(no text)' : q.options[i].text);
          /* the prefix comes from the scheme, the source follows VERBATIM —
           * never stripped, never re-derived (source letters stay source
           * letters; the D-21 mirror feeds this surface for free). */
          if (!t || t.textContent !== moodleOptionNumber(i) + source)
            badLabel += scheme + ':' + q.id + ':' + i + ' ';
        });
      });
    }
    assert(label + 'student-view label mirror: every option paints ' +
      'moodleOptionNumber(i) + its own text verbatim under all six schemes ' +
      '(' + mcqs.length + ' MCQ \/ ' +
      mcqs.reduce((s, q) => s + (q.options || []).length, 0) + ' options)',
      badLabel === '', 'first mismatch: ' + (badLabel || 'none'));
    assert(label + 'student-view input types: radios — and checkboxes exactly ' +
      'where the writer would export single=false (>1 marked correct)',
      badType === '', 'first: ' + (badType || 'none'));
    assert(label + 'student-view grouping: one input name per question (sv-<id>)',
      badGrp === '', 'first: ' + (badGrp || 'none'));
    assert(label + 'student-view key-free: no input carries checked, ' +
      'data-correct or any correct/wrong class hint',
      badHint === '', 'first: ' + (badHint || 'none'));
    assert(label + 'student-view census: one block per parsed question (' +
      paper.questions.length + '), MCQ/essay counts mirror the model',
      sv.querySelectorAll('.sv-q').length === paper.questions.length &&
      sv.querySelectorAll('.sv-mcq').length === mcqs.length &&
      sv.querySelectorAll('.sv-essay').length === essays.length,
      sv.querySelectorAll('.sv-q').length + ' q / ' +
      sv.querySelectorAll('.sv-mcq').length + ' mcq / ' +
      sv.querySelectorAll('.sv-essay').length + ' essay');
    assert(label + 'student-view banner: exactly one, and it opens the surface',
      sv.querySelectorAll('.sv-banner').length === 1 &&
      sv.textContent.indexOf('Student view') === 0);
    const stemMisses = Array.from(sv.querySelectorAll('.sv-q'))
      .filter((q) => !q.querySelector('.sv-stem')).length;
    assert(label + 'student-view stems: every question renders its stem block',
      stemMisses === 0, stemMisses + ' missing');
    const richWant = mcqs.reduce((s, q) =>
      s + (q.options || []).filter((o) => /<img|<table/.test(o.html || '')).length, 0);
    assert(label + 'student-view rich options: img/table options keep their ' +
      'rich block exactly once (' + richWant + '), labels stay label-only',
      sv.querySelectorAll('.sv-orich').length === richWant,
      sv.querySelectorAll('.sv-orich').length + ' vs ' + richWant);
    const chrome = sv.querySelectorAll('input.mark-input, .chip, .optwrap, .optrow, ' +
      '.picbtn, .picrow, .qname, .qtype, .emf-note, [data-pict], details.q').length;
    assert(label + 'student-view chrome-free: ZERO author controls or ' +
      'marking classes inside the surface',
      chrome === 0, chrome + ' found');
    assert(label + 'student-view essays: plain answer box per essay (' +
      essays.length + ')',
      sv.querySelectorAll('.sv-essay textarea.sv-answer').length === essays.length);
    let leak = '';
    for (const q of essays) {
      if (!q.graderInfo) continue;
      const gi = el('div');
      gi.innerHTML = String(q.graderInfo);   // tag-strip only; the probe is plain text
      const probe = gi.textContent.replace(/\s+/g, ' ').trim().slice(0, 60);
      if (probe && sv.textContent.indexOf(probe) >= 0) leak += q.id + ' ';
    }
    assert(label + 'student-view confidentiality: graderinfo (indicative ' +
      'answer) never appears on the student surface',
      leak === '', 'leaked: ' + (leak || 'none'));
    assert(label + 'student-view shuffle note: absent while shuffleanswers OFF',
      sv.querySelectorAll('.sv-shuffle').length === 0);
    SETTINGS.shuffleAnswers = true;
    const svShuffled = renderStudentPaper(paper, blobMap);
    assert(label + 'student-view shuffle note: present exactly once when ' +
      'shuffleanswers is exported ON',
      svShuffled.querySelectorAll('.sv-shuffle').length === 1);
    SETTINGS.mathView = 'typeset';
    const svT = renderStudentPaper(paper, blobMap);
    /* once-only equation census (the D-18 dedup holds on this surface too):
     * stems + rich blocks carry the parser's class="w2m-math" spans verbatim in
     * BOTH views; non-rich option labels gain their spans only in typeset —
     * so the expectation comes from the MODEL, never from the raw fragment
     * (raw-vs-typeset differ BY DESIGN: raw shows the $$..$$ source text for
     * label equations; the author surface behaves identically). */
    const svMath = svT.querySelectorAll('.w2m-math').length;
    const spanTags = (s) => (String(s || '').match(/class="w2m-math"/g) || []).length;
    const pairs = (s) => ((String(s || '').match(/\$\$/g) || []).length) / 2;
    let wantMath = 0;
    for (const q of paper.questions) {
      wantMath += spanTags(q.html);
      for (const o of (q.options || [])) {
        if (/<img|<table/.test(o.html || '')) wantMath += spanTags(o.html);   // rich block carried whole
        else wantMath += pairs(o.text);                                        // label-row equation (typeset-only span creation)
      }
    }
    assert(label + 'student-view typeset: every equation renders exactly once — ' +
      'census ' + svMath + ' == model-expected ' + wantMath +
      ' (stems + rich blocks + option labels; the once-only dedup holds here too)',
      svT.querySelectorAll('.sv-q').length === paper.questions.length &&
      svMath === wantMath,
      wantMath + ' expected vs ' + svMath + ' rendered');
    SETTINGS.answerNumbering = '123';
    const synth = { fileName: 'synthetic.docx', meta: {},
      questions: [
        { id: 'S1', type: 'multichoice', html: '<p>Which option is right?</p>', graderInfo: '',
          options: [
            { text: 'A. already lettered source text', html: '', correct: true },
            { text: 'B) parenthesised source letter', html: '', correct: false },
            { text: '(C) bracketed source letter', html: '', correct: false } ],
          flags: [], files: [] },
        { id: 'S2', type: 'multichoice', html: '<p>Pick both.</p>', graderInfo: '',
          options: [
            { text: 'one', html: '', correct: true },
            { text: 'two', html: '', correct: true } ],
          flags: [], files: [] },
        { id: 'S3', type: 'essay', html: '<p>Discuss.</p>',
          graderInfo: '<p>MARKER-ONLY: the model answer text</p>', flags: [], files: [] } ] };
    const ssv = renderStudentPaper(synth, blobMap);
    let sBad = '';
    const s1ins = Array.from(ssv.querySelectorAll('.sv-mcq')[0].querySelectorAll('input'));
    s1ins.forEach((inp, i) => {
      const t = inp.parentElement.querySelector('.otext');
      if (!t || t.textContent !== moodleOptionNumber(i) + synth.questions[0].options[i].text)
        sBad += 'label:' + i + ' ';
    });
    if (!s1ins.every((i) => i.type === 'radio')) sBad += 'single-radio ';
    const s2ins = Array.from(ssv.querySelectorAll('.sv-mcq')[1].querySelectorAll('input'));
    if (!s2ins.every((i) => i.type === 'checkbox')) sBad += 'multi-checkbox ';
    if (s2ins.length > 0 && new Set(s2ins.map((i) => i.name)).size !== 1) sBad += 'multi-group ';
    if (ssv.textContent.indexOf('MARKER-ONLY') >= 0) sBad += 'grader-leak ';
    if (ssv.querySelectorAll('.sv-essay textarea.sv-answer').length !== 1) sBad += 'essay-box ';
    assert(label + 'student-view synthetic ride-along: the scheme label ' +
      'prefixes the SOURCE text verbatim (source letters never stripped or ' +
      're-derived — “123” over “A. already lettered…” paints ' +
      '“1. A. already lettered…”), checkbox rules follow the writer, and ' +
      'graderinfo stays invisible',
      sBad === '', 'first: ' + (sBad || 'none'));
  } finally {
    SETTINGS.mathView = keepMath;
    SETTINGS.shuffleAnswers = keepShuffle;
    SETTINGS.answerNumbering = keepNumbering;
  }
}

/* ---------- F (26 Nov): new-paper recognition — the continuous suites -------
   The two new real exam papers pin the recognition contract as measured on
   this build: content-keyed parsing (no A/B section headings), part-heading
   policy switches, module-code mining (the inline cover-label token on
   contA, the guarded file-name token on contB), the stray-extra-option
   review flag (verifier call of 26 Nov: keep the option, ask for review)
   and the loud-by-design essay flags for Part-2 model-answer notes.
   Classic A/B papers are untouched by construction: the prescan never
   marks them continuous, so the golden suites keep pinning byte-for-byte. */
function checkContA(paper, assert) {
  const label = 'continuous contA: ';
  assert(label + 'recognised as a content-keyed (continuous) paper',
    paper.continuous === true, 'continuous=' + paper.continuous);
  assert(label + 'module code mined from the inline cover-label token',
    paper.meta.moduleCode === REAL_EXPECTS.contAModuleCode, 'module=' + paper.meta.moduleCode);
  assert(label + '60 MCQ questions, zero essays',
    paper.questions.length === 60 &&
      paper.questions.every((q) => q.type === 'multichoice'),
    'n=' + paper.questions.length);
  assert(label + 'ids A1..A60 sequential (auto numbering reconstructed, mixed literal)',
    paper.questions.every((q, i) => q.id === 'A' + (i + 1) && q.number === i + 1),
    'first=' + paper.questions.slice(0, 3).map((q) => q.id).join(',') +
      ' last=' + paper.questions.slice(-3).map((q) => q.id).join(','));
  assert(label + 'every question: 5 options, highlight marking, exactly one correct',
    paper.questions.every((q) => q.options.length === 5 &&
      q.markingStyle === 'highlight' &&
      q.options.filter((o) => o.correct).length === 1),
    'offenders=' + paper.questions.filter((q) => q.options.length !== 5 ||
      q.markingStyle !== 'highlight' ||
      q.options.filter((o) => o.correct).length !== 1).length);
  assert(label + 'zero question flags, zero warnings, one review line (stray \\)',
    paper.questions.reduce((a, q) => a + q.flags.length, 0) === 0 &&
      paper.parseWarnings.length === 0 &&
      paper.droppedLines.length === 1 && paper.droppedLines[0] === '\\',
    'flags=' + paper.questions.reduce((a, q) => a + q.flags.length, 0) +
      ' warn=' + paper.parseWarnings.length + ' drop=' + JSON.stringify(paper.droppedLines));
  const a39 = ID(paper, 'A39');
  assert(label + 'A39 mixed auto+literal option runs resolve to 5 clean options',
    a39 && a39.options.length === 5 &&
      JSON.stringify(a39.options.map((o) => o.plain.trim())) ===
        JSON.stringify(['0 J', '1585 J', '162 J', '39.6 J', '980 J']) &&
      a39.options.map((o, i) => o.correct ? i : -1).filter((x) => x >= 0).join('|') === '1',
    JSON.stringify(a39 && a39.options.map((o) => o.plain)));
  const a59 = ID(paper, 'A59');
  assert(label + 'A59 stem from a level-2 numbering definition reconstructs and parses',
    a59 && a59.options.length === 5 &&
      String(a59.text || '').indexOf(REAL_NEEDLES.contAAnchor59) >= 0,
    a59 ? String(a59.text).slice(0, 60) : 'missing');
  const a33 = ID(paper, 'A33');
  assert(label + 'A33 opens the second auto-numbering block (restart at 33)',
    a33 && a33.options.length === 5 &&
      String(a33.text || '').indexOf(REAL_NEEDLES.contAAnchor33) >= 0,
    a33 ? String(a33.text).slice(0, 60) : 'missing');
}

function checkContB(paper, assert) {
  const label = 'continuous contB: ';
  const mcqs = paper.questions.filter((q) => q.type === 'multichoice');
  const essays = paper.questions.filter((q) => q.type === 'essay');
  assert(label + 'recognised as a content-keyed (continuous) paper',
    paper.continuous === true, 'continuous=' + paper.continuous);
  assert(label + 'no module code in content — backstop mines the file-name token',
    paper.meta.moduleCode === REAL_EXPECTS.contBModuleCode, 'module=' + paper.meta.moduleCode);
  assert(label + 'Part 1 → 40 MCQ A1..A40; Part 2 → 5 essays B1..B5 (restarted numbers)',
    mcqs.length === 40 && essays.length === 5 &&
      mcqs.every((q, i) => q.id === 'A' + (i + 1)) &&
      essays.every((q, i) => q.id === 'B' + (i + 1) && q.number === i + 1),
    'mcq=' + mcqs.length + ' essay=' + essays.length + ' seam=' +
      paper.questions.slice(39, 42).map((q) => q.id).join(','));
  assert(label + 'no duplicate ids across parts (the Part-2-restart hazard)',
    paper.questions.length ===
      Array.from(new Set(paper.questions.map((q) => q.id))).length,
    'ids=' + paper.questions.map((q) => q.id).join(','));
  assert(label + 'both part headings review-visible, nothing else dropped, no warnings',
    JSON.stringify(paper.droppedLines) === JSON.stringify([
      '[continuous paper] part heading: Part 1: MCQs',
      '[continuous paper] part heading: Part 2: Essay Questions']) &&
      paper.parseWarnings.length === 0,
    'drop=' + JSON.stringify(paper.droppedLines) + ' warn=' + paper.parseWarnings.length);
  assert(label + 'every MCQ: highlight marking, at least one correct; 5 options (A22 keeps its stray 6th)',
    mcqs.every((q) => q.markingStyle === 'highlight' &&
      q.options.filter((o) => o.correct).length >= 1 &&
      (q.options.length === 5 || q.id === 'A22')),
    'offenders=' + mcqs.filter((q) => q.markingStyle !== 'highlight' ||
      q.options.filter((o) => o.correct).length < 1 ||
      (q.options.length !== 5 && q.id !== 'A22')).length);
  assert(label + 'A1 triple highlight → multiple-correct-answers flag (even credit split, verified)',
    ID(paper, 'A1').flags.map((f) => f.code).join('+') === 'multiple-correct-answers' &&
      ID(paper, 'A1').options.map((o, i) => o.correct ? i : -1)
        .filter((x) => x >= 0).join('|') === '0|1|4',
    ID(paper, 'A1').flags.map((f) => f.code).join('+'));
  if (REAL_PRESENT) {
    assert(label + 'A22 stray 6th option KEPT and flagged (verifier call)',
      ID(paper, 'A22').options.length === 6 &&
        ID(paper, 'A22').options[5].plain.trim() === REAL_NEEDLES.contA22Opt &&
        ID(paper, 'A22').flags.map((f) => f.code).join('+') === 'unexpected-extra-option',
      ID(paper, 'A22').flags.map((f) => f.code).join('+'));
  }
  assert(label + 'A29 br-glued options split into 5 clean options',
    ID(paper, 'A29').options.length === 5 &&
      ID(paper, 'A29').options[0].plain.indexOf('dermomyotome') >= 0,
    'n=' + ID(paper, 'A29').options.length);
  if (REAL_PRESENT) {
    assert(label + 'A40 unlettered list options: labels discarded, highlight kept',
      ID(paper, 'A40').options.length === 5 &&
        ID(paper, 'A40').options[2].plain.trim() === REAL_NEEDLES.contA40Opt &&
        ID(paper, 'A40').options[2].correct === true,
      ID(paper, 'A40').options[2].plain);
  }
  assert(label + 'Part-2 essays: loud missing-model-answer + missing-marks, grade 0, notes kept in body',
    essays.every((q) =>
      q.flags.map((f) => f.code).join('+') === 'missing-model-answer+missing-marks' &&
      q.grade === 0 && !q.graderInfo && String(q.text || '').trim().length > 0),
    essays.map((q) => q.flags.map((f) => f.code).join('+')).join(' ; '));
  assert(label + 'essay bodies intact (B1 ANR notes, B3 FGF notes, B5 forelimb)',
    String(essays[0].text).indexOf('ANR') >= 0 &&
      String(essays[2].text).indexOf('FGF') >= 0 &&
      String(essays[4].text).indexOf('forelimb') >= 0,
    'lens=' + essays.map((q) => String(q.text || '').length).join(','));
  assert(label + 'essay preview labels follow D-16 (SAQ-01..) while model ids stay B1..B5',
    essays.every((q, i) => previewLabel(q) === 'SAQ-0' + (i + 1) && q.id === 'B' + (i + 1)),
    previewLabel(essays[0]) + '|' + essays[0].id);
  assert(label + 'exactly 12 question flags (1 A1 + 1 A22 + 5×2 essays), zero paper flags',
    paper.questions.reduce((a, q) => a + q.flags.length, 0) === 12 &&
      paper.flags.length === 0,
    'total=' + paper.questions.reduce((a, q) => a + q.flags.length, 0));
}

/* F units: the continuous-mode decisions, exercise by exercise. The policy
   cases pin the Part-2 case regression measured at 26 Nov — the capture
   group keeps the document's case, so “Essay” (not “essay”) must route to
   essay policy or Part 2 collapses into duplicate-id MCQs restarting at 1. */
function checkContinuousUnits(assert) {
  assert('[unit] F policy: “Essay” (Part-2 capture keeps case) → essay policy',
    continuousPartPolicy('Essay') === 'E', String(continuousPartPolicy('Essay')));
  assert('[unit] F policy: ALL-CAPS “ESSAY” → essay policy',
    continuousPartPolicy('ESSAY') === 'E', String(continuousPartPolicy('ESSAY')));
  assert('[unit] F policy: “Short answers”, “SAQs”, “saq” → essay policy',
    continuousPartPolicy('Short answers') === 'E' &&
      continuousPartPolicy('SAQs') === 'E' &&
      continuousPartPolicy('saq') === 'E',
    continuousPartPolicy('Short answers') + continuousPartPolicy('SAQs') +
      continuousPartPolicy('saq'));
  assert('[unit] F policy: “MCQs”, “Multiple choice”, empty capture → MCQ policy',
    continuousPartPolicy('MCQs') === 'C' &&
      continuousPartPolicy('Multiple choice') === 'C' &&
      continuousPartPolicy('') === 'C',
    continuousPartPolicy('MCQs') + continuousPartPolicy('') === 'CC');
  const mp1 = RE_CONT_PART.exec('Part 1: MCQs');
  const mp2 = RE_CONT_PART.exec('Part 2: Essay Questions');
  const mp3 = RE_CONT_PART.exec('PART 2: ESSAY QUESTIONS');
  assert('[unit] F heading: “Part 1: MCQs” → capture “MCQs”, policy C',
    mp1 && mp1[1] === 'MCQs' && continuousPartPolicy(mp1[1]) === 'C',
    String(mp1 && mp1[1]));
  assert('[unit] F heading: “Part 2: Essay Questions” → capture “Essay”, policy E (regression case)',
    mp2 && mp2[1] === 'Essay' && continuousPartPolicy(mp2[1]) === 'E',
    String(mp2 && mp2[1]));
  assert('[unit] F heading: caps-blind match “PART 2: ESSAY QUESTIONS” → policy E',
    mp3 && continuousPartPolicy(mp3[1]) === 'E', String(mp3 && mp3[1]));
  if (REAL_PRESENT) {
    assert('[unit] F heading: content lines never match (typed stem, numbered topic, instruction)',
      !RE_CONT_PART.test(REAL_NEEDLES.contBStem40) &&
        !RE_CONT_PART.test(REAL_NEEDLES.rubricBooklet) &&
        !RE_CONT_PART.test(REAL_NEEDLES.rubricAnswerAll),
      '');
  }
  if (REAL_PRESENT) {
    const d1 = continuousStemDecision(REAL_NEEDLES.stem57, 57);
    assert('[unit] F stem: typed “57. …” at expected number accepts, separator consumed',
      d1.accept === true && d1.number === 57 && d1.gap === false &&
        d1.rest === REAL_NEEDLES.stem57Rest, JSON.stringify(d1));
    const d2 = continuousStemDecision(REAL_NEEDLES.stem59, 50);
    assert('[unit] F stem: forward gap accepts with gap=true (papers renumber; warns at parse time)',
      d2.accept === true && d2.number === 59 && d2.gap === true, JSON.stringify(d2));
    const d3 = continuousStemDecision(REAL_NEEDLES.stem314, 4);
    assert('[unit] F stem: decimals are content, never stems',
      d3.accept === false && d3.number === null, JSON.stringify(d3));
    const d4 = continuousStemDecision(REAL_NEEDLES.stem41, 45);
    assert('[unit] F stem: numbers going backward stay question text',
      d4.accept === false && d4.number === 41, JSON.stringify(d4));
    assert('[unit] F stem: option lines never open questions (“a) …”)',
      continuousStemDecision(REAL_NEEDLES.optionAnchorB, 5).accept === false, '');
    assert('[unit] F stem: no leading number → no decision',
      continuousStemDecision(REAL_NEEDLES.discuss, 5).number === null, '');
    const d5 = continuousStemDecision(REAL_NEEDLES.stem59, 1);
    assert('[unit] F stem: a number far ahead of the expected sequence accepts with gap=true (warn-and-continue)',
      d5.accept === true && d5.number === 59 && d5.gap === true, JSON.stringify(d5));
  }
  /* I/Round I (D-38 J1) — stripLeadingQuestionLabel unit rows. Live witness
   * (synthetic-gaps): typed “B1. 1. Describe…” stems left the typed “1. ”
   * copy in the stem TEXT before J1 (measured: every one of the six stems
   * carried it); with the default ON the pair-strip removes exactly that
   * copy at BOTH accept sites, and OFF returns the pre-J1 bytes to the byte
   * (measured live on the whole export). These rows pin the recognizer's
   * four separator forms, the protected-content defeats (decimals, ranges,
   * four-digit years — by lookahead shape, not by list), the E1 transparent-
   * marker html correlation, the OFF fallback, and the fold-site immunity:
   * only the LEADING label of the question's own first part moves; an
   * embedded rejected line (“…findings.\nB5. 5. Discuss…”) keeps its bytes
   * so the J4 banner still sees the gap's text. */
  const j1a = stripLeadingQuestionLabel({ html: '1. Describe the alpha zone.', plain: '1. Describe the alpha zone.' });
  const j1b = stripLeadingQuestionLabel({ html: '12) Explain the beta linkage.', plain: '12) Explain the beta linkage.' });
  const j1c = stripLeadingQuestionLabel({ html: '3 - Discuss the gamma zone.', plain: '3 - Discuss the gamma zone.' });
  const j1d = stripLeadingQuestionLabel({ html: '7 Which marker is unique?', plain: '7 Which marker is unique?' });
  assert('[unit] J1 strip: on (the default) — “1.”, “12)”, “3 -” and bare “7 ” all leave the stem text (J1-strip)',
    j1a.plain === 'Describe the alpha zone.' && j1a.html === 'Describe the alpha zone.' &&
      j1b.plain === 'Explain the beta linkage.' &&
      j1c.plain === 'Discuss the gamma zone.' &&
      j1d.plain === 'Which marker is unique?',
    JSON.stringify([j1a, j1b, j1c, j1d]));
  const j1h = stripLeadingQuestionLabel({ html: '<span data-c="FF0000">1.</span> Describe.', plain: '1. Describe.' });
  assert('[unit] J1 strip: the html cut tracks the plain cut through the E1 transparent marker (a coloured label run still strips; J1-strip)',
    j1h.plain === 'Describe.' && j1h.html === 'Describe.', JSON.stringify(j1h));
  assert('[unit] J1 strip: decimals, ranges and years never match — content keeps every byte (J1-strip)',
    stripLeadingQuestionLabel({ plain: '1.5 mL of saline is added' }).plain === '1.5 mL of saline is added' &&
      stripLeadingQuestionLabel({ plain: '3 - 4 mL remains' }).plain === '3 - 4 mL remains' &&
      stripLeadingQuestionLabel({ plain: '2016-2020 were studied' }).plain === '2016-2020 were studied' &&
      stripLeadingQuestionLabel({ plain: '2020. A year marker' }).plain === '2020. A year marker', '');
  SETTINGS.stripQuestionNumbers = false;
  try {
    assert('[unit] J1 strip: OFF keeps every label exactly as typed (yesterday’s bytes return; J1-strip)',
      stripLeadingQuestionLabel({ html: '1. Describe', plain: '1. Describe' }).plain === '1. Describe' &&
        stripLeadingQuestionLabel({ html: '12) Explain', plain: '12) Explain' }).plain === '12) Explain', '');
  } finally {
    SETTINGS.stripQuestionNumbers = true;
  }
  assert('[unit] J1 strip: only the leading label moves — embedded rejected lines keep their bytes for the J4 banner (J1-strip)',
    stripLeadingQuestionLabel({ plain: '3. Summarise the findings.\nB5. 5. Discuss the trade-offs.' })
      .plain === 'Summarise the findings.\nB5. 5. Discuss the trade-offs.',
    '');
  /* R1 route-fix rider (FIX-2) — the markup twin's unit rows. The twin
   *  (cutEscapedPrefixThroughMarkup) is PURE like its strict sibling, so
   *  its letter forms pin here exactly as measured live; every vector
   *  repeats the reader's own html constructions (the shapes the
   *  synthetic-html-labels fixture measures end to end): bold labels,
   *  bold-SPLIT runs, the builder's em-outer/strong-inner order, spaces
   *  inside the label run, the space-interleaved separator, the plain
   *  typed echo — plus the two phases' boundary behaviour (reopen at the
   *  cut, the whitespace budget, the run-boundary divergence family the
   *  byte phase can never align) and the four declines (void tag, crossed
   *  close, sequence mismatch inside the tolerant phase, prose before the
   *  label). */
  const r1t = cutEscapedPrefixThroughMarkup;
  assert('[unit] R1 twin: byte-exact cut through inline markup — bold, bold-split digits, nested strong-in-em, space-in-run, interleaved separator, three-run split, plain echo (R1-markup)',
    r1t('<strong>7.</strong> Which zone', '7. ') === 'Which zone' &&
      r1t('<strong>1</strong><strong>0</strong><strong>.</strong> Which', '10. ') === 'Which' &&
      r1t('<em><strong>4.</strong></em> Which', '4. ') === 'Which' &&
      r1t('<strong>6. </strong>Which', '6. ') === 'Which' &&
      r1t('<strong>9 . </strong>Which', '9 . ') === 'Which' &&
      r1t('<u>2</u><u>)</u><u> </u>Limit case', '2) ') === 'Limit case' &&
      r1t('5. Which', '5. ') === 'Which',
    '');
  assert('[unit] R1 twin: the byte phase declines and the whitespace-tolerant phase cuts the run-boundary divergence family without eating a body byte (R1-markup)',
    r1t('<strong>13.</strong>Which zone', '13. ') === 'Which zone' &&
      r1t('<strong>5.</strong>  two', '5. ') === ' two' &&
      r1t('<strong>5.</strong>  two', '5.  ') === 'two',
    '');
  assert('[unit] R1 twin: a tag still open at the cut re-opens verbatim on the tail so the output stays balanced (R1-markup)',
    r1t('<strong>5. Which zone here</strong>', '5. ') === '<strong>Which zone here</strong>', '');
  assert('[unit] R1 twin: the four declines keep the whole html — void tag mid-window, crossed close, tolerant sequence mismatch, prose before the label (R1-markup)',
    r1t('<img src="x">5. body', '5. ') === null &&
      r1t('<strong>5.</em> body', '5. ') === null &&
      r1t('<strong>2</strong><strong>  </strong>) body', '2) ') === null &&
      r1t('Hydrogen 5. body', '5. ') === null,
    '');
  /* R1 route-fix rider (FIX-1) — the word-first section header grammar and
   *  its policy mapping, unit rows; the fixture fixtures measure them end
   *  to end. Accept forms as measured; fences: plural, prose tails past
   *  the ≤3 family words, digit-led stem lines, prose before the section
   *  word; the LETTER is the policy source, never the keyword tail. */
  const r1wa = RE_SECTION_WORDFIRST.exec('Section A : Multiple Choice Questions');
  assert('[unit] R1 heading: word-first section headers capture the letter — family tail, short tail, caps-blind with a dash, bare letter (R1-wordfirst)',
    r1wa && r1wa[1] === 'A' &&
      RE_SECTION_WORDFIRST.exec('Section B : Essay')[1] === 'B' &&
      RE_SECTION_WORDFIRST.exec('SECTION B – SAQs')[1] === 'B' &&
      RE_SECTION_WORDFIRST.test('Section A'),
    '');
  assert('[unit] R1 heading: the fences hold — plural, family-less tails, digit-led stems and preceding prose never announce a section (R1-wordfirst)',
    !RE_SECTION_WORDFIRST.test('Sections A and B cover the rest') &&
      !RE_SECTION_WORDFIRST.test('Section A of the paper covers electrolysis') &&
      !RE_SECTION_WORDFIRST.test('2. Which section is which?') &&
      !RE_SECTION_WORDFIRST.test('The section A test refers to the omega zone'),
    '');
  assert('[unit] R1 heading: the letter is the policy source — A→C, B→E, case-blind, every other capture the MCQ default (R1-wordfirst)',
    wordFirstSectionPolicy('A') === 'C' && wordFirstSectionPolicy('a') === 'C' &&
      wordFirstSectionPolicy('B') === 'E' && wordFirstSectionPolicy('b') === 'E' &&
      wordFirstSectionPolicy('C') === 'C' && wordFirstSectionPolicy('') === 'C',
    wordFirstSectionPolicy('A') + wordFirstSectionPolicy('B'));
  if (REAL_PRESENT) {
    assert('[unit] F module: file-name token mines when content has none (contB case)',
      moduleCodeFromFileName(REAL_UNIT_INPUTS.contBFileName) === REAL_EXPECTS.contBModuleCode,
      String(moduleCodeFromFileName(REAL_UNIT_INPUTS.contBFileName)));
    assert('[unit] F module: contA-style names mine identically',
      moduleCodeFromFileName(REAL_UNIT_INPUTS.contAFileName) === REAL_EXPECTS.contAModuleCode,
      String(moduleCodeFromFileName(REAL_UNIT_INPUTS.contAFileName)));
  }
  assert('[unit] F module: guard rejects words, year-only, short and long tokens',
    moduleCodeFromFileName('mock-zero-questions.docx') === null &&
      moduleCodeFromFileName('Exam 2026.docx') === null &&
      moduleCodeFromFileName('2026 resit.docx') === null &&
      moduleCodeFromFileName('P3 2026.docx') === null &&
      moduleCodeFromFileName('BIOCHEM2026.docx') === null,
    '');
  const sp = splitExportablePapers([{ fileName: 'a.docx', questions: [{}] },
    { fileName: 'b.docx', questions: [] }]);
  assert('[unit] F split: usable and empty papers separated',
    sp.usable.length === 1 && sp.usable[0].fileName === 'a.docx' &&
      sp.empty.length === 1 && sp.empty[0].fileName === 'b.docx',
    JSON.stringify(sp));
  assert('[unit] F split: an all-empty set exports nothing',
    splitExportablePapers([{ fileName: 'x.docx', questions: [] }]).usable.length === 0, '');
  assert('[unit] F split: nothing held splits cleanly',
    splitExportablePapers([]).usable.length === 0 &&
      splitExportablePapers([]).empty.length === 0, '');

  /* E1 author-colour writer — pure-function units (settings touched are
     restored in place; the selftest page never persists anything). */
  assert('[unit] E1 strip: markers removed, content kept exactly',
    paintAuthorColours('a<span data-c="123456">b</span>c', 'strip') === 'abc',
    paintAuthorColours('a<span data-c="123456">b</span>c', 'strip'));
  assert('[unit] E1 paint: marker → real span, exact hex',
    paintAuthorColours('<span data-c="123456">boy</span>', 'paint') ===
      '<span style="color:#123456">boy</span>', '');
  assert('[unit] E1 paint: strong nests INSIDE the colour span (accum order)',
    paintAuthorColours('<span data-c="000000"><strong>b</strong></span>', 'paint') ===
      '<span style="color:#000000"><strong>b</strong></span>', '');
  assert('[unit] E1 paint: FF0000 never paints under default marking config',
    paintAuthorColours('<span data-c="FF0000">x</span>', 'paint') === 'x', '');
  const unitSavedTextColours = SETTINGS.textColourValues;
  SETTINGS.textColourValues = ['ABCDEF'];
  assert('[unit] E1 paint: a CONFIGURED marking hex is suppressed even with its detection off (verifier call, 27 Nov)',
    paintAuthorColours('<span data-c="ABCDEF">x</span>', 'paint') === 'x', '');
  SETTINGS.textColourValues = unitSavedTextColours;
  assert('[unit] E1 walk: math spans survive paint untouched (stack-matched closes)',
    paintAuthorColours('<span class="w2m-math">$$x$$</span><span data-c="0A0A0A">y</span>', 'paint') ===
      '<span class="w2m-math">$$x$$</span><span style="color:#0A0A0A">y</span>', '');
  assert('[unit] E1 fast path: markerless html returns untouched (OFF byte-exactness)',
    paintAuthorColours('<p>plain <strong>bold</strong> $$x$$</p>', 'paint') ===
      '<p>plain <strong>bold</strong> $$x$$</p>', '');
  /* J/D-29 cue-marker resolution — the three Behaviours every surface gets:
     default keep (attribute stripped, bytes identical to pre-J cue output),
     answers-off unwrap (plain text), and nesting inside painted colour. */
  assert('[unit] cue resolution: default surfaces keep the bold, attribute stripped (both colour modes)',
    paintAuthorColours('a <strong data-cue>not</strong> b', 'strip') === 'a <strong>not</strong> b' &&
      paintAuthorColours('a <strong data-cue>NOT</strong> b', 'paint') === 'a <strong>NOT</strong> b',
      paintAuthorColours('a <strong data-cue>not</strong> b', 'strip'));
  assert('[unit] cue resolution: answers-off (cueAnswers=false) unwraps the marker to plain text',
    paintAuthorColours('a <strong data-cue>not</strong> b', 'strip', false) === 'a not b' &&
      paintAuthorColours('a <strong data-cue>not</strong> b', 'paint', false) === 'a not b',
      paintAuthorColours('a <strong data-cue>not</strong> b', 'strip', false));
  assert('[unit] cue resolution: nests inside a painted colour span; cue switch off fast-path never sees a marker',
    paintAuthorColours('<span data-c="ABCDEF">x<strong data-cue>not</strong></span>', 'paint', false) ===
      '<span style="color:#ABCDEF">xnot</span>' &&
      paintAuthorColours('<span data-c="ABCDEF">x<strong data-cue>not</strong></span>', 'paint') ===
      '<span style="color:#ABCDEF">x<strong>not</strong></span>',
      paintAuthorColours('<span data-c="ABCDEF">x<strong data-cue>not</strong></span>', 'paint', false));
  if (REAL_PRESENT) {
    assert('[unit] E1 cut: plain escaped prefix cuts exactly as before E1',
      cutEscapedPrefix(REAL_NEEDLES.e1PlainSrc, REAL_NEEDLES.sixtyLabel) === REAL_NEEDLES.e1PlainRest, '');
    assert('[unit] E1 cut: span-wrapped label splits — the colour re-opens on the body (contB grey stem)',
      cutEscapedPrefix(REAL_NEEDLES.e1DescribeSrc, REAL_NEEDLES.twoLabel) ===
        REAL_NEEDLES.e1DescribeRest, '');
    assert('[unit] E1 cut: a label that IS the whole coloured piece drops its marker entirely (contA census)',
      cutEscapedPrefix(REAL_NEEDLES.e1WholeLabel60, REAL_NEEDLES.sixtyLabel) === REAL_NEEDLES.e1PlainRest, '');
    assert('[unit] E1 cut: any other tag in the prefix window still falls back (null) — H parity',
      cutEscapedPrefix(REAL_NEEDLES.e1Strong60, REAL_NEEDLES.sixtyLabel) === null, '');
    assert('[unit] E1 cut: no markers + no head match → null (yesterday’s keep-html fallback)',
      cutEscapedPrefix('Xûnïcode rest', REAL_NEEDLES.sixtyLabel) === null, '');
  }
  assert('[unit] E1 cut: entity-escaped prefixes cut cleanly',
    cutEscapedPrefix('A &amp; B rest', 'A &amp; ') === 'B rest', '');
  if (REAL_PRESENT) {
    assert('[unit] E1 cut: visible text disagreeing with the label MISSES — reconstructed continuous stem stays whole (contA census)',
      cutEscapedPrefix(REAL_NEEDLES.e1RunnerSrc, REAL_NEEDLES.e1RunnerLabel) === null, '');
    assert('[unit] E1 cut: the prefix may complete in the trailing text after the last tag (contB census)',
      cutEscapedPrefix(REAL_NEEDLES.e1ChemSrc, REAL_NEEDLES.chemLabel) === REAL_NEEDLES.e1ChemRest,
      JSON.stringify(cutEscapedPrefix(REAL_NEEDLES.e1ChemSrc, REAL_NEEDLES.chemLabel)));
  }
}

/* ══════════════ D-28 edit suites (Round B, 27 Nov 2026) ══════════════
 * The four records at the tail of SELFTEST_SUITES. Purity rules hold:
 * each suite passes its OWN store map (the live SESSION_EDITS is never
 * touched by self-test), re-derives everything from a freshly parsed
 * fixture, and leaves zero global state behind. The canonical edit bytes
 * below are the exact bytes that produced EDIT_PINS (each hashed from
 * two independent parses before pinning), and every pinned suite first
 * re-asserts the standing zero-edit default pin — hand edits never move
 * it. Behavioural facts asserted here were measured live 27–28 Nov:
 * hand-written colour spans survive the writer at DEFAULT toggles
 * exactly once (no settings dependency), marks vectors / correctness /
 * marking style stay capture-frozen across text edits, deleting the
 * marked-correct option trips the guard as exactly A1/no-correct-answer,
 * and an override keyed to the edited arrangement marks the row the user
 * saw with markingStyle 'manual'. */

function checkEditsUnits(assert) {
  const mk = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
  assert('edits-unit: plainFromModelHtml decodes every entity the parser emits, amp LAST (double-unescape safe)',
    plainFromModelHtml('x &lt;y&gt; &quot;q&quot; &#39;s&#39; a&nbsp;b &amp; c') === 'x <y> "q" \'s\' a\u00A0b & c' &&
      plainFromModelHtml('<p><strong>a</strong><em>b</em></p>') === 'ab' && plainFromModelHtml(null) === '',
    JSON.stringify(plainFromModelHtml('x &lt;y&gt; &quot;q&quot; &#39;s&#39; a&nbsp;b &amp; c')));
  assert('edits-unit: normSpace collapses runs and trims, never null-unsafe',
    normSpace('  a \n b  ') === 'a b' && normSpace(null) === '' && normSpace(5) === '5', '');
  assert('edits-unit: colourHexValue — named colours, #RGB, #RRGGBB, anything else null',
    colourHexValue('color:red') === 'FF0000' && colourHexValue('COLOR:#0F0') === '00FF00' &&
      colourHexValue('font-weight:bold;color:#AbCdEf') === 'ABCDEF' &&
      colourHexValue('color:#12345') === null && colourHexValue('color:rgb(1,2,3)') === null &&
      colourHexValue('font-weight:bold') === null, '');
  assert('edits-unit: toolbar bold/italic serialise into the writer dialect (execCommand <b>/<i> → strong/em)',
    serialiseEditable(mk('plain <b>bold</b> and <i>it</i>'), null, false).html ===
      '<p>plain <strong>bold</strong> and <em>it</em></p>',
    JSON.stringify(serialiseEditable(mk('plain <b>bold</b> and <i>it</i>'), null, false).html));
  assert('edits-unit: toolbar colour serialises into the E1 span shape (execCommand <font color=…>)',
    serialiseEditable(mk('<font color="red">hot</font> tail'), null, false).html ===
      '<p><span style="color:#FF0000">hot</span> tail</p>',
    JSON.stringify(serialiseEditable(mk('<font color="red">hot</font> tail'), null, false).html));
  assert('edits-unit: Enter paragraphs (contentEditable divs) become model <p> paragraphs',
    serialiseEditable(mk('<div>a</div><div>b</div>'), null, false).html === '<p>a</p><p>b</p>',
    JSON.stringify(serialiseEditable(mk('<div>a</div><div>b</div>'), null, false).html));
  assert('edits-unit: a paste-nested p-in-p unwraps in place (the model dialect never nests)',
    (() => {
      const region = document.createElement('div');
      const outer = document.createElement('p');
      outer.textContent = 'a';
      const inner = document.createElement('div');
      inner.textContent = 'b';
      outer.append(inner, 'c');
      region.append(outer);
      return serialiseEditable(region, null, false).html === '<p>abc</p>';
    })(), '');
  assert('edits-unit: typed quotes re-escape to the parser\'s escapeHtml form (&#39; / &quot;)',
    serialiseEditable(mk('don\'t say "hi"'), null, false).html === '<p>don&#39;t say &quot;hi&quot;</p>',
    JSON.stringify(serialiseEditable(mk('don\'t say "hi"'), null, false).html));
  assert('edits-unit: &nbsp; serialisation folds back to the raw char (Word-byte parity)',
    serialiseEditable(mk('a&nbsp;b'), null, false).html === '<p>a\u00A0b</p>',
    JSON.stringify(serialiseEditable(mk('a&nbsp;b'), null, false).html));
  assert('edits-unit: math spans canonicalise from data-raw — junk styles stripped, source re-escaped exactly',
    serialiseEditable(mk('<span class="w2m-math" style="background:#eee" data-raw="$$a &lt; b$$">RENDERED</span> done'), null, false).html ===
      '<p><span class="w2m-math">$$a &lt; b$$</span> done</p>',
    JSON.stringify(serialiseEditable(mk('<span class="w2m-math" style="background:#eee" data-raw="$$a &lt; b$$">RENDERED</span> done'), null, false).html));
  const mappedImg = serialiseEditable(mk('<p><img src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\'%3E%3C/svg%3E" alt=""></p>'),
    new Map([['image1.png', 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\'%3E%3C/svg%3E']]), false);
  assert('edits-unit: preview images map back through the blob map to the parser\'s @@PLUGINFILE@@ <img> shape',
    mappedImg.html === '<p><img src="@@PLUGINFILE@@/image1.png" alt=""></p>',
    JSON.stringify(mappedImg));
  assert('edits-unit: an un-mapped picture drops LOUDLY (reported), text survives',
    (() => { const r = serialiseEditable(mk('keep <img src="data:image/svg+xml,%3Ccircle xmlns=\'http://www.w3.org/2000/svg\'/%3E"> this'), null, false);
      return r.html === '<p>keep  this</p>' && !!r.dropped && r.dropped.length === 1 &&
        /picture/.test(r.dropped[0]); })(),
    JSON.stringify(serialiseEditable(mk('keep <img src="data:image/svg+xml,%3Ccircle xmlns=\'http://www.w3.org/2000/svg\'/%3E"> this'), null, false)));
  assert('edits-unit: stashOriginalImages + serialise re-emit the parser <img> bytes behind an emf placeholder',
    (() => {
      const region = mk('<p>before <span class="emf-note" data-pict="p7.emf">(Moodle cannot show this picture)</span> after</p>');
      const model = '<p>before <img src="@@PLUGINFILE@@/p7.emf" alt=""> after</p>';
      stashOriginalImages(region, model);
      const r = serialiseEditable(region, new Map(), false);
      return r.html === model && !r.dropped;
    })(),
    (() => {
      const region = mk('<p>before <span class="emf-note" data-pict="p7.emf">(Moodle cannot show this picture)</span> after</p>');
      stashOriginalImages(region, '<p>before <img src="@@PLUGINFILE@@/p7.emf" alt=""> after</p>');
      return JSON.stringify(serialiseEditable(region, new Map(), false));
    })());
  assert('edits-unit: flat option serialisation — paragraphs flatten to <br>, trailing separators trim',
    serialiseEditable(mk('<p>line one</p><p>line two</p>'), null, true).html === 'line one<br>line two' &&
      serialiseEditable(mk('<p>only</p>'), null, true).html === 'only', '');
  assert('edits-unit: bare typed text wraps into the paragraph normal form; empty stays empty',
    serialiseEditable(mk('just text'), null, false).html === '<p>just text</p>' &&
      serialiseEditable(mk(''), null, false).html === '', '');
  assert('edits-unit: tags the model cannot express unwrap to their text (links, lists) — underline now KEEPS as <u> (J/F3)',
    serialiseEditable(mk('<u>u</u>, <a href="http://x">link</a>, <ol><li>item</li></ol>'), null, false).html ===
      '<p><u>u</u>, link, item</p>', '');
  assert('edits-unit: J/F3 underline round-trip — pasted <ins> converts to model <u> with children kept, flat options keep it too',
    serialiseEditable(mk('<ins>under</ins> this'), null, false).html === '<p><u>under</u> this</p>' &&
      serialiseEditable(mk('<u>first</u> rest'), null, true).html === '<u>first</u> rest',
      JSON.stringify(serialiseEditable(mk('<ins>under</ins> this'), null, false).html));
  assert('edits-unit: J/F4 inserted-picture capture — a data: URL registered in the region\'s blob map inverts to the canonical @@PLUGINFILE@@ <img>; an unregistered one drops like a pasted picture',
    serialiseEditable(mk('<p>x <img src="data:image/png;base64,QUJD"> y</p>'),
      new Map([['pick1.png', 'data:image/png;base64,QUJD']]), false).html ===
      '<p>x <img src="@@PLUGINFILE@@/pick1.png" alt=""> y</p>' &&
      (() => {
        const r = serialiseEditable(mk('<p>x <img src="data:image/png;base64,Zm9v"> y</p>'),
          new Map([['pick1.png', 'data:image/png;base64,QUJD']]), false);
        return r.html === '<p>x  y</p>' && /a pasted picture/.test(r.dropped || '');
      })(),
      'round-trip wrong');
  assert('edits-unit: J/F4 insert naming — sanitized, sniff-extensioned pickups; collisions number -2/-3 off the same stem; no name roots to inserted-picture',
    insertMediaName('Quality Check.png', 'png', new Set()) === 'Quality-Check.png' &&
      insertMediaName('Quality Check.png', 'png', new Set(['Quality-Check.png'])) === 'Quality-Check-2.png' &&
      insertMediaName('Quality Check.png', 'png',
        new Set(['Quality-Check.png', 'Quality-Check-2.png'])) === 'Quality-Check-3.png' &&
      insertMediaName('', 'jpg', new Set()) === 'inserted-picture.jpg',
      '');
  assert('edits-unit: J/F4 media attach — a replace swaps bytes under the SAME name, an insert attaches fresh bytes on the ref, a ref-less entry stays dormant',
    (() => {
      const p = { questions: [
        { id: 'M1', type: 'essay', html: '<p><img src="@@PLUGINFILE@@/pic.png" alt=""></p>',
          graderInfo: '', files: [{ name: 'pic.png', ext: 'png', supported: true, base64: 'OLD' }],
          options: [] } ] };
      applyEditorMedia(new Map([['f.docx#M1#pic.png', { ext: 'png', base64: 'NEW', insert: false }]]), 'f.docx', p);
      const f0 = p.questions[0].files[0];
      const sw = f0.name === 'pic.png' && f0.base64 === 'NEW' && f0.supported === true && p.questions[0].files.length === 1;
      p.questions[0].graderInfo = '<p>g <img src="@@PLUGINFILE@@/new1.png" alt=""></p>';
      applyEditorMedia(new Map([['f.docx#M1#new1.png', { ext: 'png', base64: 'N1', insert: true }]]), 'f.docx', p);
      const add = p.questions[0].files.some((f) => f.name === 'new1.png' && f.base64 === 'N1' && f.supported === true);
      applyEditorMedia(new Map([['f.docx#M1#ghost.png', { ext: 'png', base64: 'G', insert: true }]]), 'f.docx', p);
      const skip = p.questions[0].files.every((f) => f.name !== 'ghost.png');
      return sw && add && skip;
    })(), '');
  assert('edits-unit: J/F4 visibility marks — every referenced editor picture marks its own question (added/replaced); unreferenced or other questions mark nothing',
    (() => {
      const saved = Array.from(EDITOR_MEDIA.entries());
      EDITOR_MEDIA.clear();
      EDITOR_MEDIA.set('g.docx#A2#quality-check.png', { ext: 'png', base64: 'X', insert: true });
      EDITOR_MEDIA.set('g.docx#A1#image1.png', { ext: 'png', base64: 'Y', insert: false });
      const m1 = editorMediaMarks({ fileName: 'g.docx' },
        { id: 'A2', html: '<p><img src="@@PLUGINFILE@@/quality-check.png" alt=""></p>', graderInfo: '', options: [] });
      const m2 = editorMediaMarks({ fileName: 'g.docx' }, { id: 'A3', html: 'x', graderInfo: '', options: [] });
      const m3 = editorMediaMarks({ fileName: 'g.docx' },
        { id: 'A1', html: '<p><img src="@@PLUGINFILE@@/image1.png" alt=""></p>', graderInfo: '', options: [] });
      const m4 = editorMediaMarks({ fileName: 'other.docx' },
        { id: 'A2', html: '<p><img src="@@PLUGINFILE@@/quality-check.png" alt=""></p>', graderInfo: '', options: [] });
      EDITOR_MEDIA.clear();
      for (const [k, v] of saved) EDITOR_MEDIA.set(k, v);
      return JSON.stringify(m1) === JSON.stringify([{ name: 'quality-check.png', insert: true }]) &&
        m2.length === 0 && m4.length === 0 &&
        JSON.stringify(m3) === JSON.stringify([{ name: 'image1.png', insert: false }]);
    })(), '');
  assert('edits-unit: span styles filter to the colour alone; colour-less spans unwrap',
    serialiseEditable(mk('<span style="color:#0f0;font-weight:bold">g</span><span style="font-weight:bold">p</span>'), null, false).html ===
      '<p><span style="color:#00FF00">g</span>p</p>', '');
  assert('edits-unit: applySessionEdits replays structure with original/add tags and drops stale keys without crash',
    (() => {
      const makePaper = () => ({ fileName: 't.docx', questions: [{ id: 'A1', type: 'multichoice',
        markingStyle: 'highlight', html: '<p>h</p>', text: 'h', options: [
          { html: 'a', plain: 'a', text: 'a', correct: true, marks: {}, flags: [] },
          { html: 'b', plain: 'b', text: 'b', correct: false, marks: {}, flags: [] }] }] });
      const st = new Map();
      st.set('t.docx#A1', { deleted: new Set([0]), added: [{ html: '<em>new</em>' }] });
      st.set('t.docx#GONE', { stem: '<p>x</p>' });
      const p = makePaper();
      applySessionEdits(st, 't.docx', p);
      const q = p.questions[0];
      return q.options.length === 2 && q.options[0].origIdx === 1 && q.options[1].addIdx === 0 &&
        q.options[1].plain === 'new' && q.markingStyle === 'highlight' &&
        !st.has('t.docx#GONE') && st.has('t.docx#A1') &&
        !entryHasEdits({}) && !entryHasEdits({ added: [] }) && entryHasEdits({ stem: 'x' });
    })(), '');
}

/** edits/golden-text — the canonical hand-edited session (stem + option
 *  bytes) replayed into a fresh parse; the export is pinned by EDIT_PINS. */
async function checkEditsGoldenText(paper, assert) {
  const nm = paper.fileName;
  assert('edits-text: zero-edit export still matches the standing default pin (edits never move it)',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const STEMB = '<p><strong>E</strong>ditor&#39;s <span style="color:#FF0000">marking</span> check: <span class="w2m-math">' +
    escapeHtml('$$x^{2}$$') + '</span> survives.</p>';
  const OPT = '<span style="color:#0000FF">ox</span>idation state';
  const pre = ID(paper, 'A1');
  const preMarks = JSON.stringify(pre.options[0].marks);
  const store = new Map();
  store.set(nm + '#A2', { stem: STEMB });
  store.set(nm + '#A1', { optTexts: { 0: OPT } });
  applySessionEdits(store, nm, paper);
  assert('edits-text: editing text never touches marking — marks vector, correctness, style stay capture-frozen',
    ID(paper, 'A1').options[0].correct === pre.options[0].correct &&
      ID(paper, 'A1').markingStyle === pre.markingStyle &&
      JSON.stringify(ID(paper, 'A1').options[0].marks) === preMarks, '');
  assert('edits-text: edited stem bytes land in the model exactly; text re-derives from the edited html',
    ID(paper, 'A2').html === STEMB &&
      ID(paper, 'A2').text === 'Editor\'s marking check: $$x^{2}$$ survives.',
    JSON.stringify(ID(paper, 'A2').html).slice(0, 160));
  assert('edits-text: edited option bytes land in the model exactly; plain/text re-derive',
    ID(paper, 'A1').options[0].html === OPT &&
      ID(paper, 'A1').options[0].plain === 'oxidation state' &&
      ID(paper, 'A1').options[0].text === 'oxidation state', '');
  const xml = buildMoodleXml(paper);
  assert('edits-text: the edited stem html carries to the export verbatim (CDATA)',
    xml.indexOf('ditor&#39;s <span style="color:#FF0000">marking</span> check') > 0 &&
      xml.indexOf('<span class="w2m-math">$$x^{2}$$</span> survives.</p>') > 0, '');
  assert('edits-text: hand-written colour spans survive the writer at DEFAULT toggles, exactly once each',
    xml.split('<span style="color:#FF0000">marking</span>').length === 2 &&
      xml.split('<span style="color:#0000FF">ox</span>').length === 2, '');
  assert('edits-text: edited export still validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const sha = sha256Text(xml);
  const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applySessionEdits(store, again.fileName, again);
  assert('edits-text: replay deterministic — a second independent parse + the same store give identical bytes',
    sha === sha256Text(buildMoodleXml(again)), '');
  assert('edits-text: edited export SHA-256 matches the Round-B pin (EDIT_PINS.goldenTextSha256)',
    sha === EDIT_PINS.goldenTextSha256,
    'pin=' + EDIT_PINS.goldenTextSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
}

/** edits/golden-structure — option delete + add replayed; guard interplay,
 *  override-keying interplay, original/add identity tags. */
async function checkEditsGoldenStructure(paper, assert) {
  const nm = paper.fileName;
  assert('edits-structure: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  assert('edits-structure: the default golden parse is guard-free',
    exportBlockers(paper).length === 0, JSON.stringify(exportBlockers(paper)));
  const A1 = ID(paper, 'A1');
  const cor = A1.options.findIndex((o) => o.correct);
  assert('edits-structure: A1 carries exactly one marked-correct option, at ORIGINAL index 0 (the canonical delete)',
    cor === 0 && A1.options.filter((o) => o.correct).length === 1, 'cor=' + cor);
  const goneText = A1.options[0].plain;
  const store = new Map();
  store.set(nm + '#A1', { deleted: new Set([cor]), added: [{ html: '<em>New final option</em>' }] });
  applySessionEdits(store, nm, paper);
  assert('edits-structure: replay = survivors in original order (origIdx tags) + the add (addIdx tag), never re-flowed',
    A1.options.length === 4 && A1.options.map((o) => o.origIdx).join(',') === '1,2,3,'
      && A1.options[3].addIdx === 0 && A1.options[3].plain === 'New final option', '');
  assert('edits-structure: an added option starts unmarked — marks null, correct false, no flags (override supplies correctness)',
    A1.options[3].marks === null && A1.options[3].correct === false &&
      Array.isArray(A1.options[3].flags) && A1.options[3].flags.length === 0, '');
  const blockers = exportBlockers(paper);
  assert('edits-structure: deleting the marked-correct option trips the guard on exactly A1 (existing allow-anyway path)',
    blockers.length === 1 && blockers[0].id === 'A1' &&
      blockers[0].codes && blockers[0].codes.length === 1 && blockers[0].codes[0] === 'no-correct-answer',
    JSON.stringify(blockers));
  const xml = buildMoodleXml(paper);
  assert('edits-structure: the deleted option\'s bytes are gone from the export; the added option is in',
    !!goneText && xml.indexOf(goneText) < 0 && xml.indexOf('New final option') > 0, '');
  assert('edits-structure: structure-edited export validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const sha = sha256Text(xml);
  const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applySessionEdits(store, again.fileName, again);
  assert('edits-structure: replay deterministic — second independent parse + the same store give identical bytes',
    sha === sha256Text(buildMoodleXml(again)), '');
  assert('edits-structure: structure-edited export SHA-256 matches EDIT_PINS.goldenStructureSha256',
    sha === EDIT_PINS.goldenStructureSha256,
    'pin=' + EDIT_PINS.goldenStructureSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  /* Overrides replay against the EDITED arrangement: the index the user
   * clicked is the row they saw — original #1 (tagged origIdx 1). */
  applyManualOverrides(new Map([[nm + '#A1', [0]]]), nm, paper);
  assert('edits-structure: override keyed to the edited arrangement marks the row the user saw; style flips to manual',
    A1.options[0].correct === true && A1.options[0].origIdx === 1 && A1.markingStyle === 'manual' &&
      A1.options.filter((o) => o.correct).length === 1, '');
  assert('edits-structure: the guard clears once the edit-then-override question has its answer',
    exportBlockers(paper).length === 0, JSON.stringify(exportBlockers(paper)));
  assert('edits-structure: edits + override export validates',
    !validateMoodleXml(buildMoodleXml(paper)), validateMoodleXml(buildMoodleXml(paper)) || 'ok');
}

/** edits/grader — marking notes edited on the golden's first essay (B1). */
async function checkEditsGrader(paper, assert) {
  const nm = paper.fileName;
  assert('edits-grader: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const first = paper.questions.filter((q) => q.type !== 'multichoice')
    .find((q) => String(q.graderInfo || '').length > 0);
  assert('edits-grader: the golden\'s first essay with marking notes is B1 (canonical grader target)',
    !!first && first.id === 'B1', first ? first.id : 'none');
  const GR = '<p>Marker&#39;s note: <strong>both</strong> parts required.</p>';
  const store = new Map();
  store.set(nm + '#B1', { grader: GR });
  applySessionEdits(store, nm, paper);
  assert('edits-grader: edited marking notes land in graderInfo byte-exact',
    ID(paper, 'B1').graderInfo === GR, JSON.stringify((ID(paper, 'B1') || { graderInfo: '' }).graderInfo).slice(0, 160));
  const xml = buildMoodleXml(paper);
  assert('edits-grader: the edited grader bytes carry to the export (graderinfo CDATA)',
    xml.indexOf('Marker&#39;s note: <strong>both</strong> parts required.') > 0, '');
  assert('edits-grader: edited export validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const sha = sha256Text(xml);
  const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applySessionEdits(store, again.fileName, again);
  assert('edits-grader: replay deterministic — second independent parse + the same store give identical bytes',
    sha === sha256Text(buildMoodleXml(again)), '');
  assert('edits-grader: grader-edited export SHA-256 matches EDIT_PINS.goldenGraderSha256',
    sha === EDIT_PINS.goldenGraderSha256,
    'pin=' + EDIT_PINS.goldenGraderSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
}

/** edits/golden-underline (Round J, F3) — the U button's writer-side
 *  contract: UNDERLINE IS APPEARANCE ONLY. A stem underlined in the
 *  editor lands in the model as <u>…</u> and exports verbatim inside the
 *  CDATA; nothing about marking moves. The marking-side hasUnderline is
 *  a PARSE-TIME Word-run capture (w:u runs snapshot into o.marks BEFORE
 *  the editor exists) — pinned here to prove an editor-set <u> can never
 *  reach it: marks vectors, correctness and markingStyle stay
 *  capture-frozen under the edit. */
async function checkEditsGoldenUnderline(paper, assert) {
  const nm = paper.fileName;
  assert('edits-underline: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const pre = ID(paper, 'A2');
  const preMarks = JSON.stringify(pre.options.map((o) => o.marks));
  const preStyle = pre.markingStyle;
  const STEMU = '<p>Underline the word <u>always</u> here.</p>';
  const store = new Map();
  store.set(nm + '#A2', { stem: STEMU });
  applySessionEdits(store, nm, paper);
  assert('edits-underline: the underlined stem lands in the model with <u> byte-exact; text re-derives',
    ID(paper, 'A2').html === STEMU && ID(paper, 'A2').text === 'Underline the word always here.',
    JSON.stringify((ID(paper, 'A2') || { html: '' }).html).slice(0, 120));
  assert('edits-underline: marking is appearance-frozen — marks vectors, correctness, markingStyle never move (an editor <u> can never feed the parse-time hasUnderline / detectUnderline capture)',
    ID(paper, 'A2').markingStyle === preStyle &&
      JSON.stringify(ID(paper, 'A2').options.map((o) => o.marks)) === preMarks, '');
  const xml = buildMoodleXml(paper);
  assert('edits-underline: <u>…</u> serialises into the export CDATA verbatim',
    xml.indexOf('Underline the word <u>always</u> here.') > 0, '');
  assert('edits-underline: edited export validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const sha = sha256Text(xml);
  const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applySessionEdits(store, again.fileName, again);
  assert('edits-underline: replay deterministic — second independent parse + the same store give identical bytes',
    sha === sha256Text(buildMoodleXml(again)), '');
  if (typeof EDIT_PINS.goldenUnderlineSha256 === 'string') {
    assert('edits-underline: underlined-stem export SHA-256 matches EDIT_PINS.goldenUnderlineSha256',
      sha === EDIT_PINS.goldenUnderlineSha256,
      'pin=' + EDIT_PINS.goldenUnderlineSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  } else {
    assert('edits-underline: PIN THIS SHA (EDIT_PINS.goldenUnderlineSha256) once the suite is green — deliberate red',
      false, 'EDIT_PINS.goldenUnderlineSha256 = "' + sha + '"');
  }
}

/** edits/golden-image-insert (Round J, F4) — the insert path's writer-side
 *  contract on a golden stem: a picked picture rides the docx media
 *  pipeline untouched — canonical @@PLUGINFILE@@ ref in the model html,
 *  bytes in q.files, the D-20 embedded <file> declaration inside the
 *  questiontext field that references it, student view rendering inline
 *  with zero author chrome. The stem bytes are the question's own plus
 *  the inserted picture in its canonical captured form. */
async function checkEditsImageInsert(paper, assert) {
  const nm = paper.fileName;
  assert('edits-image-insert: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const pngBytes = (() => {
    const bin = atob(SYNTH_PNG_B64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  })();
  assert('edits-image-insert: the synthetic pick bytes sniff as PNG (magic bytes, never the picker label)',
    sniffImageType(pngBytes) === 'png', '');
  const a2html0 = ID(paper, 'A2').html;
  assert('edits-image-insert: A2 is a picture-free stem (canonical insert target)',
    (a2html0 || '').indexOf('<img') < 0 && (ID(paper, 'A2').files || []).length === 0,
    (a2html0 || '').slice(0, 60));
  const IMG = '<p>Editor-inserted quality check: <img src="@@PLUGINFILE@@/quality-check.png" alt=""></p>';
  const store = new Map([[nm + '#A2', { stem: a2html0 + IMG }]]);
  const mediaMap = new Map([[nm + '#A2#quality-check.png',
    { ext: 'png', base64: SYNTH_PNG_B64, insert: true }]]);
  applySessionEdits(store, nm, paper);
  applyEditorMedia(mediaMap, nm, paper);
  assert('edits-image-insert: the inserted ref lands in the model stem byte-exact after the original bytes',
    ID(paper, 'A2').html === a2html0 + IMG, (ID(paper, 'A2').html || '').slice(-140));
  assert('edits-image-insert: applyEditorMedia attaches the picked bytes as a supported model file',
    (() => {
      const f = (ID(paper, 'A2').files || []).find((x) => x.name === 'quality-check.png');
      return !!f && f.base64 === SYNTH_PNG_B64 && f.supported === true && f.ext === 'png';
    })(), '');
  const xml = buildMoodleXml(paper);
  assert('edits-image-insert: the export carries the ref + the embedded bytes inside the questiontext field (the D-20 native declaration)',
    xml.indexOf('Editor-inserted quality check: <img src="@@PLUGINFILE@@/quality-check.png" alt="">') > 0 &&
      xml.indexOf('<file name="quality-check.png" path="/" encoding="base64">' + SYNTH_PNG_B64 + '</file>') > 0, '');
  assert('edits-image-insert: export validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const svHtml = renderStudentPaper(paper,
    new Map([['quality-check.png', 'data:image/png;base64,' + SYNTH_PNG_B64]])).outerHTML;
  assert('edits-image-insert: the student view renders the inserted picture inline with ZERO author chrome',
    svHtml.indexOf('data:image/png;base64,' + SYNTH_PNG_B64) >= 0 && !/picbtn|editbar/.test(svHtml), '');
  const sha = sha256Text(xml);
  const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applySessionEdits(new Map([[again.fileName + '#A2', { stem: a2html0 + IMG }]]), again.fileName, again);
  applyEditorMedia(new Map([[again.fileName + '#A2#quality-check.png',
    { ext: 'png', base64: SYNTH_PNG_B64, insert: true }]]), again.fileName, again);
  assert('edits-image-insert: replay deterministic — second parse, same store + same media map → identical bytes',
    sha === sha256Text(buildMoodleXml(again)), '');
  if (typeof EDIT_PINS.goldenImageInsertSha256 === 'string') {
    assert('edits-image-insert: inserted-picture export SHA-256 matches EDIT_PINS.goldenImageInsertSha256',
      sha === EDIT_PINS.goldenImageInsertSha256,
      'pin=' + EDIT_PINS.goldenImageInsertSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  } else {
    assert('edits-image-insert: PIN THIS SHA (EDIT_PINS.goldenImageInsertSha256) once the suite is green — deliberate red',
      false, 'EDIT_PINS.goldenImageInsertSha256 = "' + sha + '"');
  }
}

/** edits/golden-image-replace (Round J, F4) — the replace path: picked bytes
 *  swap under the media name the docx gave the picture — the ref, its
 *  position and the reference count never move; the export bytes swap;
 *  the D-17 rename machinery is never involved (replacements stays empty)
 *  and every other picture in the paper keeps its own bytes. */
async function checkEditsImageReplace(paper, assert) {
  const nm = paper.fileName;
  assert('edits-image-replace: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const a1 = ID(paper, 'A1');
  const media = (a1.files || []).filter((f) => f.supported);
  assert('edits-image-replace: A1 carries exactly one supported docx picture (canonical replace target)',
    media.length === 1 && /@@PLUGINFILE@@\//.test(a1.html || ''),
    media.map((f) => f.name).join(','));
  const picName = media[0].name;
  const origB64 = media[0].base64;
  assert('edits-image-replace: the original picture bytes differ from the synthetic pick',
    typeof origB64 === 'string' && origB64 !== SYNTH_PNG_B64, '');
  applyEditorMedia(new Map([[nm + '#A1#' + picName,
    { ext: 'png', base64: SYNTH_PNG_B64, insert: false }]]), nm, paper);
  const swapped = (a1.files || []).find((f) => f.name === picName);
  assert('edits-image-replace: byte swap under the SAME name — name kept, bytes + type swapped, still supported',
    !!swapped && swapped.name === picName && swapped.base64 === SYNTH_PNG_B64 &&
      swapped.supported === true && swapped.ext === 'png' && (a1.files || []).length === media.length,
      '');
  assert('edits-image-replace: the html refs never move (the swap is bytes-only) and D-17 markers stay empty',
    (a1.html || '').split('@@PLUGINFILE@@/' + picName).length === 2 && !(a1.replacements || []).length,
      (a1.html || '').slice(0, 80));
  const a27 = ID(paper, 'A27');
  assert('edits-image-replace: other pictures keep their own bytes — A27 emf unsupported with its flag intact',
    (() => {
      const f = (a27.files || []).find((x) => x.name === 'image3.emf');
      return !!f && f.supported === false && f.base64 !== SYNTH_PNG_B64 &&
        a27.flags.some((fl) => fl.code === 'unsupported-image');
    })(), '');
  const xml = buildMoodleXml(paper);
  assert('edits-image-replace: the export embeds the NEW bytes under the unchanged name; the original bytes are gone from the export entirely',
    xml.indexOf('<file name="' + picName + '" path="/" encoding="base64">' + SYNTH_PNG_B64 + '</file>') > 0 &&
      xml.indexOf(origB64) < 0 && (xml.match(/@@PLUGINFILE@@\//g) || []).length === 4,
      'refs=' + (xml.match(/@@PLUGINFILE@@\//g) || []).length);
  assert('edits-image-replace: export validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const sha = sha256Text(xml);
  const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applyEditorMedia(new Map([[again.fileName + '#A1#' + picName,
    { ext: 'png', base64: SYNTH_PNG_B64, insert: false }]]), again.fileName, again);
  assert('edits-image-replace: replay deterministic — second parse + the same media map give identical bytes',
    sha === sha256Text(buildMoodleXml(again)), '');
  if (typeof EDIT_PINS.goldenImageReplaceSha256 === 'string') {
    assert('edits-image-replace: replaced-picture export SHA-256 matches EDIT_PINS.goldenImageReplaceSha256',
      sha === EDIT_PINS.goldenImageReplaceSha256,
      'pin=' + EDIT_PINS.goldenImageReplaceSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  } else {
    assert('edits-image-replace: PIN THIS SHA (EDIT_PINS.goldenImageReplaceSha256) once the suite is green — deliberate red',
      false, 'EDIT_PINS.goldenImageReplaceSha256 = "' + sha + '"');
  }
}

/** edits/golden-image-sa (Round J, F4) — the SA-answer insert: essays export
 *  exactly questiontext + graderinfo, so a picture inserted into the SA
 *  answer surface lands in graderInfo and embeds its bytes inside the
 *  GRADERINFO field's own declaration — and the student view shows NONE
 *  of it (that surface is marker-only: a student must never see even the
 *  indicative answer, picture included). */
async function checkEditsImageSa(paper, assert) {
  const nm = paper.fileName;
  assert('edits-image-sa: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const b1 = ID(paper, 'B1');
  assert('edits-image-sa: B1 is the golden\'s essay with marking notes (the SA answer surface)',
    b1.type === 'essay' && typeof b1.graderInfo === 'string' && b1.graderInfo.length > 0, b1.type);
  const g0 = b1.graderInfo;
  const IMG = '<p>Indicative answer diagram: <img src="@@PLUGINFILE@@/answer-diagram.png" alt=""></p>';
  const store = new Map([[nm + '#B1', { grader: g0 + IMG }]]);
  const mediaMap = new Map([[nm + '#B1#answer-diagram.png',
    { ext: 'png', base64: SYNTH_PNG_B64, insert: true }]]);
  applySessionEdits(store, nm, paper);
  applyEditorMedia(mediaMap, nm, paper);
  assert('edits-image-sa: the inserted ref lands in graderInfo byte-exact after the original notes',
    ID(paper, 'B1').graderInfo === g0 + IMG, (ID(paper, 'B1').graderInfo || '').slice(-140));
  assert('edits-image-sa: the picked bytes attach to the essay question (the graderinfo declaration rides q.files)',
    (() => {
      const f = (ID(paper, 'B1').files || []).find((x) => x.name === 'answer-diagram.png');
      return !!f && f.base64 === SYNTH_PNG_B64 && f.supported === true;
    })(), '');
  const xml = buildMoodleXml(paper);
  assert('edits-image-sa: the picture travels exactly twice — ref + embedded bytes, both INSIDE the owning graderinfo field',
    (xml.match(/answer-diagram\.png/g) || []).length === 2 &&
      (() => {
        const gi = (xml.match(/<graderinfo[\s\S]*?<\/graderinfo>/g) || [])
          .find((x) => x.indexOf('answer-diagram.png') >= 0);
        return !!gi && gi.indexOf('@@PLUGINFILE@@/answer-diagram.png') >= 0 &&
          gi.indexOf('<file name="answer-diagram.png" path="/" encoding="base64">' + SYNTH_PNG_B64 + '</file>') >= 0;
      })(), '');
  const svHtml = renderStudentPaper(paper,
    new Map([['answer-diagram.png', 'data:image/png;base64,' + SYNTH_PNG_B64]])).outerHTML;
  assert('edits-image-sa: the student view shows NO trace of the answer picture or the marking notes (marker-only stays marker-only)',
    svHtml.indexOf('answer-diagram') < 0 && svHtml.indexOf('Indicative answer diagram') < 0 &&
      svHtml.indexOf('indicative answer \u2014') < 0, '');
  const sha = sha256Text(xml);
  const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applySessionEdits(new Map([[again.fileName + '#B1', { grader: g0 + IMG }]]), again.fileName, again);
  applyEditorMedia(new Map([[again.fileName + '#B1#answer-diagram.png',
    { ext: 'png', base64: SYNTH_PNG_B64, insert: true }]]), again.fileName, again);
  assert('edits-image-sa: replay deterministic — second parse, same store + same media map → identical bytes',
    sha === sha256Text(buildMoodleXml(again)), '');
  if (typeof EDIT_PINS.goldenImageSaSha256 === 'string') {
    assert('edits-image-sa: SA-answer-picture export SHA-256 matches EDIT_PINS.goldenImageSaSha256',
      sha === EDIT_PINS.goldenImageSaSha256,
      'pin=' + EDIT_PINS.goldenImageSaSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  } else {
    assert('edits-image-sa: PIN THIS SHA (EDIT_PINS.goldenImageSaSha256) once the suite is green — deliberate red',
      false, 'EDIT_PINS.goldenImageSaSha256 = "' + sha + '"');
  }
}

/** edits/golden-image-combined (Round J, F3 × F4) — one stem carries BOTH an
 *  F3 underline and an F4 picture in one capture: both land byte-exact in
 *  the model, both export verbatim inside the questiontext CDATA with the
 *  picture bytes embedded beside them, marking stays appearance-frozen,
 *  and no F2 cue marker can ever leak into html bytes. */
async function checkEditsImageCombined(paper, assert) {
  const nm = paper.fileName;
  assert('edits-image-combined: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const preMarks = JSON.stringify(ID(paper, 'A2').options.map((o) => o.marks));
  const preStyle = ID(paper, 'A2').markingStyle;
  const STEM = '<p><u>Underlined</u> lead-in with picture: <img src="@@PLUGINFILE@@/combo-shot.png" alt=""></p>';
  applySessionEdits(new Map([[nm + '#A2', { stem: STEM }]]), nm, paper);
  applyEditorMedia(new Map([[nm + '#A2#combo-shot.png',
    { ext: 'png', base64: SYNTH_PNG_B64, insert: true }]]), nm, paper);
  assert('edits-image-combined: underline + picture land in the model byte-exact together',
    ID(paper, 'A2').html === STEM, (ID(paper, 'A2').html || '').slice(0, 90));
  assert('edits-image-combined: text re-derives clean (tags out, no cruft, no marker leak)',
    (ID(paper, 'A2').text || '').replace(/\s+$/, '') === 'Underlined lead-in with picture:' &&
      (ID(paper, 'A2').text || '').indexOf('<') < 0, ID(paper, 'A2').text);
  assert('edits-image-combined: marking stays appearance-frozen (marks vectors + style)',
    ID(paper, 'A2').markingStyle === preStyle &&
      JSON.stringify(ID(paper, 'A2').options.map((o) => o.marks)) === preMarks, '');
  const xml = buildMoodleXml(paper);
  assert('edits-image-combined: <u> and the picture export verbatim, bytes embedded beside them',
    xml.indexOf('<u>Underlined</u> lead-in with picture: <img src="@@PLUGINFILE@@/combo-shot.png" alt="">') > 0 &&
      xml.indexOf('<file name="combo-shot.png" path="/" encoding="base64">' + SYNTH_PNG_B64 + '</file>') > 0, '');
  assert('edits-image-combined: no cue marker and no author-colour attribute leak into export bytes',
    xml.indexOf('data-cue') < 0 && xml.indexOf('data-c="') < 0, '');
  assert('edits-image-combined: export validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  const sha = sha256Text(xml);
  const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applySessionEdits(new Map([[again.fileName + '#A2', { stem: STEM }]]), again.fileName, again);
  applyEditorMedia(new Map([[again.fileName + '#A2#combo-shot.png',
    { ext: 'png', base64: SYNTH_PNG_B64, insert: true }]]), again.fileName, again);
  assert('edits-image-combined: replay deterministic — second parse, same inputs → identical bytes',
    sha === sha256Text(buildMoodleXml(again)), '');
  if (typeof EDIT_PINS.goldenImageCombinedSha256 === 'string') {
    assert('edits-image-combined: combined-edit export SHA-256 matches EDIT_PINS.goldenImageCombinedSha256',
      sha === EDIT_PINS.goldenImageCombinedSha256,
      'pin=' + EDIT_PINS.goldenImageCombinedSha256.slice(0, 12) + '… got=' + sha.slice(0, 12) + '…');
  } else {
    assert('edits-image-combined: PIN THIS SHA (EDIT_PINS.goldenImageCombinedSha256) once the suite is green — deliberate red',
      false, 'EDIT_PINS.goldenImageCombinedSha256 = "' + sha + '"');
  }
}

/** edits/golden-image-revert (Round J, F4) — ↺ semantics: deleting a
 *  question's session edit entry AND its editor-media entries returns the
 *  question to its docx bytes exactly while other questions' pictures
 *  ride on; with nothing staged the export re-pins the standing default
 *  pin BIT-EXACT. Plus the orphan-bytes rule: editor bytes whose ref is
 *  nowhere in the model never attach, never export. */
async function checkEditsImageRevert(paper, assert) {
  const nm = paper.fileName;
  assert('edits-image-revert: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const a2html0 = ID(paper, 'A2').html;
  const b1g0 = ID(paper, 'B1').graderInfo;
  const stemImg = '<p><img src="@@PLUGINFILE@@/quality-check.png" alt=""></p>';
  const graderImg = '<p><img src="@@PLUGINFILE@@/answer-diagram.png" alt=""></p>';
  const picA1 = (ID(paper, 'A1').files || []).find((f) => f.supported);
  assert('edits-image-revert: A1 has a supported docx picture to swap (staging precondition)',
    !!picA1, (ID(paper, 'A1').files || []).map((f) => f.name).join(','));
  const store = new Map([[nm + '#A2', { stem: a2html0 + stemImg }],
    [nm + '#B1', { grader: b1g0 + graderImg }]]);
  const media = new Map([
    [nm + '#A2#quality-check.png', { ext: 'png', base64: SYNTH_PNG_B64, insert: true }],
    [nm + '#B1#answer-diagram.png', { ext: 'png', base64: SYNTH_PNG_B64, insert: true }],
    [nm + '#A1#' + (picA1 ? picA1.name : 'image1.png'),
      { ext: 'png', base64: SYNTH_PNG_B64, insert: false }]]);
  applySessionEdits(store, nm, paper);
  applyEditorMedia(media, nm, paper);
  assert('edits-image-revert: staged state (A2 insert + B1 insert + A1 byte swap) moves the export off the default pin',
    sha256Text(buildMoodleXml(paper)) !== GOLDEN.moodleXmlSha256, 'staging failed to move the bytes');
  /* ↺A2: the question's session entry + its editor-media keys drop together */
  store.delete(nm + '#A2');
  const restMedia = new Map(Array.from(media.entries())
    .filter(([k]) => k.indexOf(nm + '#A2#') !== 0));
  const p2 = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applySessionEdits(store, p2.fileName, p2);
  applyEditorMedia(restMedia, p2.fileName, p2);
  const xml2 = buildMoodleXml(p2);
  assert('edits-image-revert: ↺A2 returns that question to its docx bytes — inserted ref gone, file entry gone',
    xml2.indexOf('quality-check.png') < 0 && ID(p2, 'A2').html === a2html0 &&
      !(ID(p2, 'A2').files || []).some((f) => f.name === 'quality-check.png'), '');
  assert('edits-image-revert: the ↺\'d question\'s siblings ride on — B1\'s insert and A1\'s byte swap survive it',
    xml2.indexOf('<file name="answer-diagram.png" path="/" encoding="base64">' + SYNTH_PNG_B64 + '</file>') > 0 &&
      xml2.indexOf('<file name="' + picA1.name + '" path="/" encoding="base64">' + SYNTH_PNG_B64 + '</file>') > 0, '');
  /* full revert: nothing staged at all */
  const p3 = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  assert('edits-image-revert: full revert pins the standing default BIT-EXACT — editor pictures never leave a residue',
    sha256Text(buildMoodleXml(p3)) === GOLDEN.moodleXmlSha256, '');
  /* orphan bytes: media present, no refs anywhere → nothing attaches, nothing exports */
  const p4 = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
  applyEditorMedia(new Map([[nm + '#A2#orphan.png',
    { ext: 'png', base64: SYNTH_PNG_B64, insert: true }]]), nm, p4);
  assert('edits-image-revert: orphan bytes never attach or export (no ref → dormant)',
    sha256Text(buildMoodleXml(p4)) === GOLDEN.moodleXmlSha256, '');
}

/** edits/live-wiring (Round B-bis, 28 Nov) — the REAL wiring behind the live
 *  probes, driven headlessly: each region is built with the card's own lines
 *  (previewMarkup + bindEditable), live text nodes mutate, the real 'input'
 *  then 'blur' events fire, and every assertion reads the app's own handlers
 *  and state — data-dirty cleared, the LIVE SESSION_EDITS gains the entry,
 *  q.html/q.text re-derive, blob: preview URLs invert back to the ORIGINAL
 *  <img> bytes, structure carries through the REAL onAddOption /
 *  onDeleteOption (unmarked adds; add-then-delete leaves no residue), the
 *  chip / audit line / guardbox render through renderPaperCard itself, and
 *  the export bytes move deterministically onto the B-bis pin. The suite
 *  paper runs under a synthetic file name so its LIVE-store keys can never
 *  collide with a real session; it removes every key it wrote. Offline only.
 *  A no-op capture (bytes round-trip to the model, caught live 28 Nov) and
 *  a stashed original <img> behind an unsupported-picture placeholder are
 *  pinned along the way. */
async function checkEditsLiveWiring(paper, assert) {
  assert('live-wiring: zero-edit export still matches the standing default pin',
    sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256, '');
  const A1 = ID(paper, 'A1'), A2 = ID(paper, 'A2'), B1 = ID(paper, 'B1');
  assert('live-wiring: the pristine RAW parse is guard-free with untagged option rows',
    exportBlockers(paper).length === 0 &&
      A1.options.every((o) => o.origIdx == null && o.addIdx == null),
    A1.options.map((o) => String(o.origIdx) + '/' + String(o.addIdx)).join(','));
  const SYNT = 'live-wiring-suite.dummy.docx';
  paper.fileName = SYNT;   // suite-only keys in the LIVE store; removed in finally
  /* The render pipeline stamps identity tags on unedited rows before any
   * card binds (reparseAll: origIdx = parse order); the live structure
   * handlers rely on them — onDeleteOption re-keys ADD rows by skipping
   * rows that carry an origIdx. A raw parseDocx result deliberately has
   * no tags, so the suite applies the same stamp the app itself applies,
   * and the wiring below runs under the live path's exact precondition. */
  for (const q of paper.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
  assert('live-wiring: after the pipeline stamp, every option row carries its ORIGINAL identity tag',
    A1.options.map((o) => o.origIdx).join(',') === '0,1,2,3' &&
      A2.options.map((o) => o.origIdx).join(',') === '0,1,2,3',
    A1.options.map((o) => String(o.origIdx) + '/' + String(o.addIdx)).join(','));
  const keyOf = (id) => SYNT + '#' + id;
  const urls = [];         // real object URLs, revoked in finally
  const blobMap = new Map();
  for (const q of paper.questions)
    for (const f of (q.files || []))
      if (f.supported && !blobMap.has(f.name)) {
        const u = URL.createObjectURL(new Blob(['live-wiring']));
        blobMap.set(f.name, u);
        urls.push(u);
      }
  const TK = 'WIR1';
  const fire = (r, t) => r.dispatchEvent(new Event(t, { bubbles: t === 'input' }));
  const typeInto = (r, tok) => {
    let last = null;
    (function walk(n) {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) last = c;
        else if (c.nodeType === 1 && !c.classList.contains('w2m-math')) walk(c);
      }
    })(r);
    if (last) last.appendData(tok); else r.append(document.createTextNode(tok));
  };
  const occurs = (s, t) => s.split(t).length - 1;
  const size0 = SESSION_EDITS.size;
  try {
    /* stem: focus+blur with no input records NOTHING; then the real capture */
    const stem0 = A1.html;
    assert('live-wiring: the stem token is absent from the golden bytes', occurs(stem0, TK) === 0, '');
    const rich = el('div', 'preview-rich');
    rich.innerHTML = previewMarkup(stem0, blobMap);   // the card's own line
    bindEditable(rich, paper, A1, 'stem', blobMap, stem0);
    fire(rich, 'blur');                               // dirty never set
    assert('live-wiring: focus+blur with NO input creates NO store entry',
      !SESSION_EDITS.has(keyOf('A1')) && A1.html === stem0 && SESSION_EDITS.size === size0, '');
    typeInto(rich, ' ' + TK);
    fire(rich, 'input');
    assert('live-wiring: the real input event sets data-dirty', rich.dataset.dirty === '1', '');
    fire(rich, 'blur');
    assert('live-wiring: the blur capture CLEARS data-dirty', rich.dataset.dirty === '', '');
    const eA = SESSION_EDITS.get(keyOf('A1'));
    assert('live-wiring: the handler wrote the LIVE store entry (stem surface) and moved q.html',
      !!eA && typeof eA.stem === 'string' && eA.stem === A1.html && A1.html !== stem0, '');
    assert('live-wiring: the capture is the exact model bytes + the token once — blob: img inverted back, nothing dropped, no flags raised',
      occurs(A1.html, TK) === 1 && A1.html.split(' ' + TK).join('') === stem0 &&
        A1.html.indexOf('<img src="@@PLUGINFILE@@/image1.png" alt="">') > 0 &&
        A1.html.indexOf('blob:') < 0 && flagCodes(paper, 'A1').indexOf('edit-dropped') < 0, '');
    /* Parse-time q.text carries [image:\u2026] markers and paragraph breaks
     * the model bytes never have; the blur handler AND the replay re-derive
     * it through plainFromModelHtml, so that is the byte-comparable base. */
    assert('live-wiring: q.text re-derives through the shared plain derivation',
      occurs(A1.text, TK) === 1 && A1.text.split(' ' + TK).join('') === plainFromModelHtml(stem0), '');
    /* a no-op RE-capture: bytes round-trip to the bind-time model — the
     * handler's early return path (caught live 28 Nov); a previous real
     * edit on the same region stays untouched. */
    rich.innerHTML = previewMarkup(stem0, blobMap);
    fire(rich, 'input'); fire(rich, 'blur');
    assert('live-wiring: a no-op capture records nothing and leaves the previous real edit untouched',
      SESSION_EDITS.get(keyOf('A1')).stem === A1.html && A1.html !== stem0 &&
        SESSION_EDITS.size === size0 + 1, '');

    /* option row, original #1 — flat single-line capture keyed by ORIGINAL idx */
    const opt0 = A1.options[1].html, optText0 = A1.options[1].text;
    assert('live-wiring: the option token is absent from the golden bytes', occurs(opt0, TK) === 0, '');
    const richOpt = /<img|<table/.test(opt0 || '');
    const orow = el(richOpt ? 'div' : 'span', richOpt ? 'preview-rich orichEdit' : 'ohtml');
    orow.innerHTML = previewMarkup(opt0, blobMap);
    if (!richOpt) for (const s of orow.querySelectorAll('.w2m-math')) s.dataset.mode = 'inline';
    bindEditable(orow, paper, A1, { opt: A1.options[1], origIdx: 1 }, blobMap, opt0);
    typeInto(orow, TK);
    fire(orow, 'input'); fire(orow, 'blur');
    /* the option model ends in a trailing-space text run (Word bytes), so
     * the token joins that run: capture = model bytes + token exactly, and
     * the re-derived text = parse-time text + that same separator space. */
    assert('live-wiring: option capture lands e.optTexts[1], re-derives text, keeps the ORIGINAL identity',
      orow.dataset.dirty === '' && eA.optTexts && eA.optTexts['1'] === A1.options[1].html &&
        occurs(A1.options[1].html, TK) === 1 && A1.options[1].html.split(TK).join('') === opt0 &&
        occurs(A1.options[1].text, TK) === 1 && A1.options[1].text === optText0 + ' ' + TK,
      JSON.stringify(eA.optTexts || {}));

    /* grader (B1 marking notes) — the third capture surface */
    const grd0 = B1.graderInfo;
    assert('live-wiring: the grader token is absent from the golden bytes', occurs(grd0, TK) === 0, '');
    const gi = el('div', 'preview-rich');
    gi.innerHTML = previewMarkup(grd0, blobMap);
    bindEditable(gi, paper, B1, 'grader', blobMap, grd0);
    typeInto(gi, ' ' + TK);
    fire(gi, 'input'); fire(gi, 'blur');
    assert('live-wiring: grader capture lands e.grader and moves q.graderInfo byte-exact',
      !!SESSION_EDITS.get(keyOf('B1')) && SESSION_EDITS.get(keyOf('B1')).grader === B1.graderInfo &&
        occurs(B1.graderInfo, TK) === 1 && B1.graderInfo.split(' ' + TK).join('') === grd0, '');

    /* structure through the REAL handlers */
    onAddOption(paper, A1);
    assert('live-wiring: onAddOption appends an UNMARKED row tagged addIdx and records the add',
      A1.options.length === 5 && A1.options[4].addIdx === 0 && A1.options[4].origIdx == null &&
        A1.options[4].marks === null && A1.options[4].correct === false &&
        A1.options[4].flags.length === 0 && eA.added.length === 1 && eA.added[0].html === '',
      JSON.stringify(eA.added));
    const addedRow = A1.options[4];   // an added row is itself an editable region, keyed by ADD slot
    const ar = el('span', 'ohtml');
    ar.innerHTML = previewMarkup(addedRow.html, blobMap);
    bindEditable(ar, paper, A1, { opt: addedRow, addIdx: 0 }, blobMap, addedRow.html);
    typeInto(ar, TK);
    fire(ar, 'input'); fire(ar, 'blur');
    assert('live-wiring: an added row captures through its ADD slot — e.added[0].html and the row model move together',
      eA.added[0].html === TK && addedRow.html === TK && addedRow.text === TK,
      JSON.stringify(eA.added));
    const goneHtml = A1.options[0].html;   // the marked-correct original (canonical delete)
    onDeleteOption(paper, A1, { opt: A1.options[0], origIdx: 0 });
    assert('live-wiring: onDeleteOption(original#0) records the delete, keeps the text edit on original#1, trips the guard on exactly A1',
      eA.deleted && eA.deleted.size === 1 && eA.deleted.has(0) &&
        eA.optTexts['1'] === A1.options[0].html && A1.options.length === 4 &&
        A1.options.every((o) => !o.correct) &&
        exportBlockers(paper).length === 1 && exportBlockers(paper)[0].id === 'A1',
      JSON.stringify(exportBlockers(paper)));

    /* add-then-delete residue pair on a PRISTINE question (A2) */
    const A2before = JSON.stringify(A2.options);
    onAddOption(paper, A2); onAddOption(paper, A2);
    assert('live-wiring: two adds on a pristine question key exactly one entry with two add slots',
      SESSION_EDITS.has(keyOf('A2')) && SESSION_EDITS.get(keyOf('A2')).added.length === 2 &&
        A2.options.length === 6 && A2.options[4].addIdx === 0 && A2.options[5].addIdx === 1, '');
    onDeleteOption(paper, A2, { opt: A2.options[4], addIdx: 0 });
    assert('live-wiring: deleting an added row RE-KEYS the surviving adds (addIdx re-flowed)',
      SESSION_EDITS.get(keyOf('A2')).added.length === 1 && A2.options.length === 5 &&
        A2.options[4].addIdx === 0, '');
    onDeleteOption(paper, A2, { opt: A2.options[4], addIdx: 0 });
    assert('live-wiring: add-then-delete leaves NO residue — the entry self-removes and the options are the pristine four',
      !SESSION_EDITS.has(keyOf('A2')) && A2.options.length === 4 &&
        JSON.stringify(A2.options) === A2before, '');

    /* the stashed ORIGINAL <img> behind an unsupported-picture placeholder:
     * the app's own stash + serialise re-emit the parser bytes byte-exactly. */
    const emfRegion = el('div', 'preview-rich');
    emfRegion.innerHTML = '<p>lead <span class="emf-note" data-pict="imageZ.emf">placeholder</span> tail</p>';
    stashOriginalImages(emfRegion, '<p>lead <img src="@@PLUGINFILE@@/imageZ.emf" alt="diagram"> tail</p>');
    const emfCap = serialiseEditable(emfRegion, new Map(), false);
    assert('live-wiring: the stashed original <img> re-emits byte-identical through the serialiser',
      emfCap.dropped == null &&
        emfCap.html === '<p>lead <img src="@@PLUGINFILE@@/imageZ.emf" alt="diagram"> tail</p>',
      JSON.stringify(emfCap.html));

    /* the chip, the audit line, the guardbox — through the app's card render */
    const host = el('div');   // detached: the card never touches the page
    const card = renderPaperCard(host, paper);
    const a1f = card.querySelector('details.q[data-qid="A1"]');
    const a2f = card.querySelector('details.q[data-qid="A2"]');
    const b1f = card.querySelector('details.q[data-qid="B1"]');
    assert('live-wiring: the hand-edited chip renders on A1 and B1 through the card builder',
      !!a1f && a1f.textContent.indexOf('hand-edited (this conversion only)') >= 0 &&
        !!b1f && b1f.textContent.indexOf('hand-edited (this conversion only)') >= 0, '');
    assert('live-wiring: the residue-clean A2 renders NO chip (the residue proof, at the render)',
      !!a2f && a2f.textContent.indexOf('hand-edited') < 0, '');
    const audits = Array.from(card.querySelectorAll('p.export-note')).map((n) => n.textContent);
    assert('live-wiring: the audit line renders all five surfaces verbatim',
      audits.indexOf('Hand edits in this export: MCQ-01 question text \u00b7 option 2 \u00b7 option 1 deleted \u00b7 1 option added \u00b7 SAQ-01 marking notes \u2014 session-only: the source .docx is untouched and every edit is discarded on reload.') >= 0,
      JSON.stringify(audits));
    const guard = Array.from(card.querySelectorAll('.guardbox'))
      .map((n) => n.textContent.replace(/\s+/g, ' '));
    assert('live-wiring: the guardbox renders paused on exactly the deleted-correct question, with the allow-anyway consent — and hides the download',
      guard.length === 1 &&
        guard[0].indexOf('Download paused \u2014 1 question still without a resolved answer: A1 (no marked answer).') === 0 &&
        guard[0].indexOf('I have checked these questions \u2014 allow the download anyway') >= 0 &&
        !card.querySelector('button.download'), JSON.stringify(guard));

    /* export: bytes moved, deterministic, pinned — then replay identity */
    const xml = buildMoodleXml(paper);
    const pos1 = xml.indexOf(REAL_EXPECTS.mcqNameA01), pos2 = xml.indexOf(REAL_EXPECTS.mcqNameA02);
    const zone = pos1 >= 0 && pos2 > pos1 ? xml.slice(pos1, pos2) : '';
    assert('live-wiring: the A1 XML zone carries 4 unmarked answers (the marked-correct option is gone, the edited add is in)',
      !!zone && (zone.match(/<answer /g) || []).length === 4 &&
        zone.indexOf('fraction="100"') < 0 && (zone.match(/fraction="0"/g) || []).length === 4, '');
    assert('live-wiring: all four captured surfaces reach the export bytes (token x4); the deleted option bytes stay gone',
      occurs(xml, TK) === 4 && xml.indexOf(A1.options[0].html) > 0 && xml.indexOf(goneHtml) < 0, '');
    assert('live-wiring: edited export validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
    const sha = sha256Text(xml);
    assert('live-wiring: the wired session MOVED the export bytes off the standing default pin',
      sha !== GOLDEN.moodleXmlSha256, '');
    assert('live-wiring: wired export SHA-256 matches EDIT_PINS.liveWiringSha256 (Round B-bis pin)',
      sha === EDIT_PINS.liveWiringSha256,
      'pin=' + EDIT_PINS.liveWiringSha256 + ' got=' + sha);
    const again = await parseDocx(new File([SELFTEST_BYTES['golden']], FIXTURE_PINS['golden'].path.split('/').pop()));
    const store2 = new Map();   // the store the app ITSELF wrote, re-keyed onto the fresh parse
    for (const [k, e] of SESSION_EDITS.entries()) {
      if (k.indexOf(SYNT + '#') !== 0) continue;
      const c = {};
      for (const [kk, vv] of Object.entries(e)) {
        if (vv instanceof Set) c[kk] = new Set(vv);
        else if (Array.isArray(vv)) c[kk] = vv.map((x) => Object.assign({}, x));
        else if (vv && typeof vv === 'object') c[kk] = Object.assign({}, vv);
        else c[kk] = vv;
      }
      store2.set(again.fileName + k.slice(SYNT.length), c);
    }
    applySessionEdits(store2, again.fileName, again);
    assert('live-wiring: REPLAY IDENTITY — the real-wired store on a second independent parse reproduces identical bytes',
      sha === sha256Text(buildMoodleXml(again)), '');
  } finally {
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(SYNT + '#') === 0) SESSION_EDITS.delete(k);
    for (const u of urls) URL.revokeObjectURL(u);
  }
}

/* ── K/Round K suites ("add the missing answer", 28 Nov 2026) ── the
 *    synthetic-unanswered matrix: an unmarked MCQ plus two essays with
 *    neither an indicative answer nor marks. Every state below rides the
 *    app's own machinery — the parser for the census, exportBlockers and
 *    renderPaperCard for the surfaces, bindEditable + real input/blur
 *    events for the typed answers, the real mark-input click for the
 *    manual tick, and the app's own re-parse for the untick-all return.
 *    Offline and deterministic: every parse comes from the drop store
 *    (SELFTEST_BYTES), nothing fetches, and the only scratchpads touched
 *    (FILES/PAPERS/#cards, SESSION_EDITS, MANUAL_OVERRIDES,
 *    ALLOW_ANYWAY, EDITING_ON) are snapshot-restored in each finally. */
const UNANSWERED_FILE = 'synthetic-unanswered.docx';

function checkUnansweredDefault(paper, assert) {
  assert('unanswered: parses exactly three questions in order (A1, B1, B2)',
    paper.questions.length === 3 &&
      paper.questions.map((q) => q.id).join(',') === 'A1,B1,B2', '');
  const A1 = ID(paper, 'A1'), B1 = ID(paper, 'B1'), B2 = ID(paper, 'B2');
  assert('unanswered: A1 = MCQ, 4 unmarked options, no-correct-answer, needs review',
    A1.type === 'multichoice' && A1.options.length === 4 &&
      A1.options.every((o) => !o.correct) && A1.markingStyle == null &&
      flagCodes(paper, 'A1').join(',') === 'no-correct-answer' &&
      A1.needsReview === true, '');
  assert('unanswered: B1/B2 = essays, empty graderInfo, both flags in the parser\u2019s own words',
    [B1, B2].every((q) => q.type === 'essay' &&
      String(q.graderInfo || '').length === 0 &&
      flagCodes(paper, q.id).join(',') === 'missing-marks,missing-model-answer' &&
      q.needsReview === true) &&
      [B1, B2].every((q) => q.flags.some((f) => f.code === 'missing-model-answer' &&
        f.message === 'No indicative answer block found (highlighted \u201cIndicative answer(s)\u201d or \u201cAnswer:\u201d).')), '',
    flagCodes(paper, 'B1').join(','));
  /* K guard extension: essay questions count as unresolved until answered */
  const blockers = exportBlockers(paper);
  assert('unanswered: the export guard now sees all three (A1 no-marked, B1/B2 missing model answer)',
    blockers.length === 3 &&
      blockers.map((b) => b.id + ':' + b.codes.join('+')).join('|') ===
        'A1:no-correct-answer|B1:missing-model-answer|B2:missing-model-answer',
    JSON.stringify(blockers));
  assert('unanswered: plainFlag speaks the essay reason plainly',
    plainFlag('missing-model-answer') === 'missing model answer', '');
  assert('unanswered: the shared predicate agrees with the flags (guard vs chips can never drift)',
    modelAnswerMissing(B1) === true && modelAnswerMissing(B2) === true &&
      modelAnswerMissing(A1) === false, '');
  /* surfaces, through the app's own card render (read mode) */
  const host = el('div');
  const card = renderPaperCard(host, paper);
  const addBtns = Array.from(card.querySelectorAll('button'))
    .filter((b) => b.textContent === '\u270E Add the missing answer');
  assert('unanswered: exactly the two flagged essays carry the Add-the-missing-answer button',
    addBtns.length === 2, '');
  assert('unanswered: the button names its outcome and its guarantees (title verbatim)',
    addBtns.every((b) => b.title === 'Opens the answer region below and puts the caret there \u2014 the typed ' +
      'answer becomes the answer markers see (students never do). Turns on editing if needed. ' +
      'This conversion only: the .docx on disk is never touched, \u21BA inside the question reverts it, ' +
      'and reloading the page discards it.'), addBtns.map((b) => b.title).join(' ~ '));
  assert('unanswered: read mode stays quiet without an answer — no region note, no placeholder, no download',
    card.textContent.indexOf('indicative answer (shown to markers only, via graderinfo):') < 0 &&
      card.textContent.indexOf('(type the missing model answer') < 0 &&
      !card.querySelector('button.download'), '');
  assert('unanswered: the folds still carry the warning chips in the parser\u2019s vocabulary',
    !!card.querySelector('details.q[data-qid="B1"]') &&
      card.querySelector('details.q[data-qid="B1"]').textContent
        .indexOf('missing-model-answer: No indicative answer block found') >= 0, '');
  const guardText = String((card.querySelector('.guardbox') || {}).textContent || '')
    .replace(/\s+/g, ' ');
  assert('unanswered: the guardbox names all three resolutions and names the essay remedy',
    guardText.indexOf('Download paused \u2014 3 questions still without a resolved answer: ' +
      'A1 (no marked answer), B1 (missing model answer), B2 (missing model answer).') === 0 &&
      guardText.indexOf('type the missing model answer') >= 0 &&
      guardText.indexOf('allow the download anyway') >= 0, guardText);
  /* export: no answer bytes anywhere yet, and the deliberate-red default pin */
  const xml = buildMoodleXml(paper);
  assert('unanswered: default export validates with both essay graderinfo elements EMPTY (an untyped answer exports as empty CDATA — nothing is ever invented)',
    !validateMoodleXml(xml) &&
      (xml.match(/<graderinfo/g) || []).length === 2 &&
      (xml.match(/<graderinfo format="html"><text><!\[CDATA\[\]\]><\/text><\/graderinfo>/g) || []).length === 2,
    validateMoodleXml(xml) || 'ok');
  const sha = sha256Text(xml);
  assert('unanswered: DEFAULT export SHA-256 matches K_PINS.unansweredDefaultSha256',
    sha === K_PINS.unansweredDefaultSha256,
    'pin=' + K_PINS.unansweredDefaultSha256 + ' got=' + sha);
}

async function checkUnansweredTyped(paper, assert) {
  const name = paper.fileName;
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: true }));
  const occurs = (s, t) => String(s).split(t).length - 1;
  const before = SESSION_EDITS.size;
  EDITING_ON.add(name);   /* staged paper state; cleaned in the finally below */
  try {
    const host = el('div');
    const card = renderPaperCard(host, paper);
    const regionOf = (qid) =>
      card.querySelector('details.q[data-qid="' + qid + '"] [data-edrole="grader"]');
    const addBtns = Array.from(card.querySelectorAll('button'))
      .filter((b) => b.textContent === '\u270E Add the missing answer');
    const routeOk = addBtns.every((b) => {
      try { b.click(); } catch (err) { return false; } return true; });
    assert('typed-answer: editing mode renders both empty answer regions, and the EASE route fires harmlessly (editing already on)',
      !!regionOf('B1') && !!regionOf('B2') &&
        regionOf('B1').textContent === '' && regionOf('B2').textContent === '' &&
        addBtns.length === 2 && routeOk, '');
    const typeInto = (region, text) => {
      region.textContent = text; fire(region, 'input'); fire(region, 'blur');
    };
    /* B1 gets its answer typed through the real capture pipeline */
    typeInto(regionOf('B1'), 'First parse, then flag, then type the answer, then export.');
    assert('typed-answer: B1 loses missing-model-answer the moment the typed answer lands (missing-marks stays)',
      flagCodes(paper, 'B1').join(',') === 'missing-marks' &&
        ID(paper, 'B1').needsReview === true &&
        exportBlockers(paper).map((b) => b.id).join(',') === 'A1,B2',
      flagCodes(paper, 'B1').join(','));
    const eB1 = SESSION_EDITS.get(name + '#B1');
    assert('typed-answer: the capture stored the answer with the from-empty sticky for the audit',
      !!eB1 && typeof eB1.grader === 'string' && eB1.grader.length > 0 &&
        eB1.graderFromEmpty === true && SESSION_EDITS.size === before + 1,
      JSON.stringify(eB1 || {}));
    assert('typed-answer: the audit names it "typed answer", never "marking notes"',
      editsAuditList(paper).join('|') === 'SAQ-01 typed answer',
      editsAuditList(paper).join('|'));
    /* the re-render reflects the LIVE model: the chip and the Add button
     * leave the answered question and stay on the still-missing one */
    const card2 = renderPaperCard(el('div'), paper);
    const b1f = card2.querySelector('details.q[data-qid="B1"]');
    const b2f = card2.querySelector('details.q[data-qid="B2"]');
    const addBtn2 = Array.from(card2.querySelectorAll('button'))
      .filter((b) => b.textContent === '\u270E Add the missing answer');
    assert('typed-answer: re-render clears the missing-model-answer chip + Add button on B1 and renders the typed answer; B2 keeps both',
      b1f.textContent.indexOf('missing-model-answer:') < 0 &&
        b1f.textContent.indexOf('missing-marks:') >= 0 &&
        b1f.textContent.indexOf('type the answer, then export') >= 0 &&
        b2f.textContent.indexOf('missing-model-answer:') >= 0 &&
        addBtn2.length === 1, '');
    /* B2 typed too — then only the unmarked MCQ is left */
    typeInto(regionOf('B2'), 'Mechanism A precedes mechanism B; the paper itself is the example.');
    const blockers = exportBlockers(paper);
    assert('typed-answer: with both essays answered the guard holds ONLY the unmarked MCQ',
      blockers.length === 1 && blockers[0].id === 'A1' &&
        blockers[0].codes.join(',') === 'no-correct-answer', JSON.stringify(blockers));
    const eB2 = SESSION_EDITS.get(name + '#B2');
    assert('typed-answer: the second typed answer stores the same way (two entries, both sticky)',
      !!eB2 && typeof eB2.grader === 'string' && eB2.grader.length > 0 &&
        eB2.graderFromEmpty === true && SESSION_EDITS.size === before + 2, '');
    assert('typed-answer: the audit now names both typed answers, one line each',
      editsAuditList(paper).join('|') === 'SAQ-01 typed answer|SAQ-02 typed answer',
      editsAuditList(paper).join('|'));
    /* export: the answers reach the marker-only channel exactly once each */
    const xml = buildMoodleXml(paper);
    const gi1 = xml.indexOf('<graderinfo');
    const gi2 = gi1 >= 0 ? xml.indexOf('<graderinfo', gi1 + 1) : -1;
    const closeOf = (from) => (from >= 0 ? xml.indexOf('</graderinfo>', from) : -1);
    const p1 = xml.indexOf('then type the answer, then export');
    const p2 = xml.indexOf('the paper itself is the example');
    assert('typed-answer: both typed answers reach the export bytes exactly once each',
      occurs(xml, 'then type the answer, then export') === 1 &&
        occurs(xml, 'the paper itself is the example') === 1, '');
    assert('typed-answer: each typed answer sits ONLY inside its own graderinfo element (marker-only channel)',
      gi1 >= 0 && gi2 > gi1 && p1 > gi1 && p1 < closeOf(gi1) &&
        p2 > gi2 && p2 < closeOf(gi2) && occurs(xml, '<graderinfo') === 2, '');
    assert('typed-answer: the typed-answers export validates', !validateMoodleXml(xml),
      validateMoodleXml(xml) || 'ok');
    const sha = sha256Text(xml);
    assert('typed-answer: typed export SHA-256 matches K_PINS.unansweredTypedSha256',
      sha === K_PINS.unansweredTypedSha256,
      'pin=' + K_PINS.unansweredTypedSha256 + ' got=' + sha);
    /* replay identity: an independent parse + the app's own store replay */
    const again = await parseDocx(new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE));
    assert('typed-answer: a fresh parse re-flags both essays (the parse stays the ground truth)',
      flagCodes(again, 'B1').join(',') === 'missing-marks,missing-model-answer' &&
        String(ID(again, 'B1').graderInfo || '').length === 0, '');
    const store2 = new Map();
    for (const [k, e] of SESSION_EDITS.entries()) {
      if (k.indexOf(name + '#') !== 0) continue;
      const c = {};
      for (const [kk, vv] of Object.entries(e)) {
        if (vv instanceof Set) c[kk] = new Set(vv);
        else if (Array.isArray(vv)) c[kk] = vv.map((x) => Object.assign({}, x));
        else if (vv && typeof vv === 'object') c[kk] = Object.assign({}, vv);
        else c[kk] = vv;
      }
      store2.set(k, c);
    }
    applySessionEdits(store2, again.fileName, again);
    assert('typed-answer: REPLAY IDENTITY — the store replayed on a second independent parse resolves + reproduces the bytes (re-parse survival)',
      sha === sha256Text(buildMoodleXml(again)) &&
        flagCodes(again, 'B1').join(',') === 'missing-marks' &&
        flagCodes(again, 'B2').join(',') === 'missing-marks',
      'replay=' + sha256Text(buildMoodleXml(again)));
    /* residue contract: a clean third parse with no store = default bytes back */
    const residue = await parseDocx(new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE));
    assert('typed-answer: residue — with the store discarded the DEFAULT pin returns bit-exact (reload semantics)',
      sha256Text(buildMoodleXml(residue)) === K_PINS.unansweredDefaultSha256,
      'got=' + sha256Text(buildMoodleXml(residue)));
  } finally {
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    EDITING_ON.delete(name);
  }
}

async function checkUnansweredManual(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const seedPaper = paper;
  FILES.push(file);                           /* the live scratchpads, staged */
  PAPERS.push({ file, paper: seedPaper, freshParse: true });
  renderAllCards();
  const readState = () => {
    const entry = PAPERS[0] || {};
    const card = entry.cardEl;
    if (!card) return { gone: true };
    const det = card.querySelector('details.q[data-qid="A1"]');
    const qA1 = PAPERS[0].paper.questions.find((x) => x.id === 'A1');
    return {
      card, det, qA1,
      ticks: det ? Array.from(det.querySelectorAll('.mark-input')).map((c) => c.checked) : [],
      guards: Array.from(card.querySelectorAll('.guardbox'))
        .map((n) => n.textContent.replace(/\s+/g, ' ')),
      notes: Array.from(card.querySelectorAll('p.export-note')).map((n) => n.textContent),
      download: !!card.querySelector('button.download'),
      manualNote: !!(det && Array.from(det.querySelectorAll('.note'))
        .find((n) => n.textContent.indexOf('Marked by your manual choice') >= 0)),
      correct: qA1.options.map((o) => !!o.correct),
      style: qA1.markingStyle,
      flags: qA1.flags.map((f) => f.code),
    };
  };
  try {
    const s0 = readState();
    assert('manual-mark: the staged fresh render auto-opens the flagged fold and blocks the download on all three resolutions',
      !!s0.det && s0.det.open === true && s0.guards.length === 1 && !s0.download &&
        s0.guards[0].indexOf('A1 (no marked answer), B1 (missing model answer), B2 (missing model answer)') >= 0,
      s0.guards[0] || '(no guardbox)');
    /* the real tick, through the rendered checkbox */
    s0.det.querySelectorAll('.mark-input')[1].click();
    const s1 = readState();
    assert('manual-mark: the real checkbox tick resolves A1 — manual style, option 2 correct, flag and review clear',
      s1.style === 'manual' && s1.correct.join(',') === 'false,true,false,false' &&
        s1.flags.length === 0 && s1.qA1.needsReview === false,
      JSON.stringify({ style: s1.style, correct: s1.correct, flags: s1.flags }));
    assert('manual-mark: the rerendered fold keeps the tick and the manual-choice note',
      s1.ticks.join(',') === 'false,true,false,false' && s1.manualNote === true, '');
    assert('manual-mark: the guard now holds ONLY the two essays (the K extension, read through the app\u2019s own render)',
      s1.guards.length === 1 && !s1.download &&
        s1.guards[0].indexOf('Download paused \u2014 2 questions still without a resolved answer: B1 (missing model answer), B2 (missing model answer).') === 0 &&
        s1.guards[0].indexOf('type the missing model answer') >= 0, s1.guards[0]);
    assert('manual-mark: the manual tick joins the never-silent audit — model and rendered line agree verbatim',
      editsAuditList(PAPERS[0].paper).join('|') === 'MCQ-01 manual marks: option 2' &&
        s1.notes.indexOf('Hand edits in this export: MCQ-01 manual marks: option 2 \u2014 session-only: the source .docx is untouched and every edit is discarded on reload.') >= 0,
      JSON.stringify(s1.notes));
    const shaManual = sha256Text(buildMoodleXml(PAPERS[0].paper));
    assert('manual-mark: manual-mark export SHA-256 matches K_PINS.unansweredManualSha256',
      shaManual === K_PINS.unansweredManualSha256,
      'pin=' + K_PINS.unansweredManualSha256 + ' got=' + shaManual);
    /* allow-anyway interplay: explicit consent still unblocks the paused card */
    s1.card.querySelector('.guardbox input[type="checkbox"]').click();
    const s2 = readState();
    assert('manual-mark: allow-anyway consent still unblocks the paused download (per-card, explicit)',
      s2.download === true && ALLOW_ANYWAY.has(name), '');
    ALLOW_ANYWAY.delete(name);   /* back to paused for the untick leg */
    /* the A1 headline: untick-to-empty runs the app's own revert route */
    readState().det.querySelectorAll('.mark-input')[1].click();
    let reborn = null;
    for (let i = 0; i < 400 && !reborn; i++) {
      await new Promise((r) => setTimeout(r, 10));
      if (PAPERS.length && PAPERS[0].paper && PAPERS[0].paper !== seedPaper &&
          PAPERS[0].cardEl &&
          PAPERS[0].cardEl.querySelector('details.q[data-qid="A1"]')) reborn = PAPERS[0];
    }
    assert('manual-mark: the untick-to-empty re-parse lands (the click-to-empty branch runs the real revert route)',
      !!reborn, 'poll expired');
    if (reborn) {
      const s3 = readState();
      assert('manual-mark: A1 fix — untick-all returns A1 exactly to its parsed state (the ghost tick is gone)',
        s3.style == null && s3.correct.join(',') === 'false,false,false,false' &&
          s3.ticks.join(',') === 'false,false,false,false' &&
          s3.flags.join(',') === 'no-correct-answer' &&
          !MANUAL_OVERRIDES.has(name + '#A1') && s3.manualNote === false &&
          editsAuditList(reborn.paper).length === 0,
        JSON.stringify({ style: s3.style, correct: s3.correct, ticks: s3.ticks, flags: s3.flags }));
      assert('manual-mark: the guard re-blocks all three resolutions after the untick',
        s3.guards.length === 1 && !s3.download &&
          s3.guards[0].indexOf('A1 (no marked answer), B1 (missing model answer), B2 (missing model answer)') >= 0,
        s3.guards[0] || '');
      const shaBack = sha256Text(buildMoodleXml(reborn.paper));
      assert('manual-mark: residue zero — after the untick the export is the DEFAULT pin bit-exact',
        shaBack === K_PINS.unansweredDefaultSha256,
        'pin=' + K_PINS.unansweredDefaultSha256 + ' got=' + shaBack);
    }
  } finally {
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    ALLOW_ANYWAY.delete(name);
    EDITING_ON.delete(name);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ---- C/Round C1 ("remove a question", 29 Nov 2026) — the lifecycle suite.
 *  The whole user contract driven through the app's own machinery, the
 *  checkUnansweredManual staging pattern: one click on the real edit-mode
 *  ✕ bar button takes MCQ-01 out of THIS export (preview, student view,
 *  guard, XML) while the parse keeps all three questions — no name ever
 *  renumbers; the removal stays loud (tombstone rows, card chip, one
 *  "<label> removed" audit part); it rides the app's own full re-parse
 *  (reparseAll -> poll-for-reborn) unchanged; one restore click returns
 *  the K DEFAULT pin bit-exact; removing B1 next proves a removal never
 *  resolves another question; a second fixture proves the combined bundle
 *  loses exactly the removed question; and read mode proves the ✕
 *  affordance is edit-mode-only while the tombstone's one-click restore
 *  stays loud. The scratchpads are staged and returned in the finally. */
async function checkRemovedLifecycle(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const seedPaper = paper;
  FILES.push(file);                           /* the live scratchpads, staged */
  PAPERS.push({ file, paper: seedPaper, freshParse: true });
  EDITING_ON.add(name);
  renderAllCards();
  const readState = () => {
    const entry = PAPERS[0] || {};
    const card = entry.cardEl;
    if (!card) return { gone: true };
    const p = entry.paper;
    const tombEl = Array.from(card.querySelectorAll('details.q')).find((d) => {
      const n = d.querySelector('summary .qname');
      return n && n.textContent === 'Removed from this export';
    });
    const chips = Array.from(card.querySelectorAll('.chip')).map((c) => c.textContent);
    return {
      card, p, chips,
      foldA1: card.querySelector('details.q[data-qid="A1"]'),
      foldB1: card.querySelector('details.q[data-qid="B1"]'),
      foldB2: card.querySelector('details.q[data-qid="B2"]'),
      removeBtns: Array.from(card.querySelectorAll('details.q button'))
        .filter((b) => b.textContent === '\u2715 Remove question'),
      tombEl, hasTomb: !!tombEl,
      tombNote: tombEl ? tombEl.querySelector('summary .note').textContent : '',
      restoreRows: tombEl
        ? Array.from(tombEl.querySelectorAll('.editrow .editadd')).map((b) => b.textContent) : [],
      restoreBtn: tombEl ? tombEl.querySelector('.editrow .editadd') : null,
      status: (card.querySelector('div.status') || { textContent: '' }).textContent,
      flagChip: chips.find((c) => /flag(s)? to review/.test(c)) || '',
      notes: Array.from(card.querySelectorAll('p.export-note')).map((n) => n.textContent),
      guards: Array.from(card.querySelectorAll('.guardbox'))
        .map((n) => n.textContent.replace(/\s+/g, ' ')),
      download: !!card.querySelector('button.download'),
      qids: p.questions.map((q) => q.id).join(','),
      names: p.questions.map((q) => q.name).join(','),
      labels: p.questions.map(previewLabel).join(','),
    };
  };
  try {
    const s0 = readState();
    assert('remove-lifecycle: staged render — three folds, one guard holding all three resolutions, no removal UI yet',
      s0.foldA1 && s0.foldB1 && s0.foldB2 &&
        s0.guards.length === 1 && !s0.download && !s0.hasTomb && s0.restoreRows.length === 0 &&
        !s0.chips.some((c) => /^removed:/.test(c)) &&
        s0.guards[0].indexOf('3 questions still without a resolved answer: ' +
          'A1 (no marked answer), B1 (missing model answer), B2 (missing model answer).') >= 0,
      s0.guards[0] || '(no guardbox)');
    assert('remove-lifecycle: the \u2715 bar sits on every question in edit mode, its plain-English title verbatim (edit-mode-only affordance)',
      s0.removeBtns.length === 3 &&
        s0.removeBtns.every((b) => b.title ===
          'Remove this question from this export \u2014 it disappears from the export, the student view and the download guard (one fewer question to resolve), and the \u201cRemoved from this export\u201d list on this card restores it in one click. Session-only: reload brings it back and the .docx on disk is never touched.'),
      s0.removeBtns[0] ? s0.removeBtns[0].title : '(no bar)');
    /* the one-click removal, through the real bar button */
    const barA1 = Array.from(s0.foldA1.querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question');
    barA1.click();
    const s1 = readState();
    assert('remove-lifecycle: one click takes MCQ-01 out — fold gone, model untouched (3 questions, every name byte-stable, nothing renumbered)',
      !s1.foldA1 && !!s1.foldB1 && !!s1.foldB2 && s1.p === seedPaper &&
        s1.qids === 'A1,B1,B2' && s1.names === 'A01,B01,B02' && s1.labels === 'MCQ-01,SAQ-01,SAQ-02' &&
        REMOVED_QUESTIONS.get(name + '#A1') === 'MCQ-01',
      JSON.stringify({ qids: s1.qids, names: s1.names, labels: s1.labels }));
    assert('remove-lifecycle: never silent — the tombstone row and the card chip carry the label; the status line stays the parse\u2019s own census, the export chips read the keeps',
      s1.hasTomb &&
        s1.tombNote === '1 question \u00b7 session-only \u2014 \u21BA restores, reload brings everything back' &&
        s1.restoreRows.join('|') === '\u21BA Restore MCQ-01' &&
        s1.restoreBtn && s1.restoreBtn.title ===
          'Put MCQ-01 back into the export, the preview, the student view and the download guard \u2014 one click, session store only. The .docx on disk was never touched.' &&
        s1.chips.indexOf('removed: MCQ-01') >= 0 &&
        s1.status === s0.status && s1.status.indexOf('parsed: 3 questions') === 0 &&
        s1.flagChip.indexOf('4 flags to review') === 0 && s1.flagChip.indexOf('A1 \u2192') < 0,
      JSON.stringify({ tombNote: s1.tombNote, rows: s1.restoreRows,
        flagChip: s1.flagChip, status: s1.status }));
    assert('remove-lifecycle: the audit is exactly one "<label> removed" part — model and rendered line agree verbatim',
      editsAuditList(s1.p).join('|') === 'MCQ-01 removed' &&
        s1.notes.indexOf('Hand edits in this export: MCQ-01 removed \u2014 ' +
          'session-only: the source .docx is untouched and every edit is discarded on reload.') >= 0,
      JSON.stringify(s1.notes));
    assert('remove-lifecycle: the guard drops only the removed blocker — the download stays paused and removing never resolves another question',
      s1.guards.length === 1 && !s1.download &&
        s1.guards[0].indexOf('Download paused \u2014 2 questions still without a resolved answer: ' +
          'B1 (missing model answer), B2 (missing model answer).') === 0 &&
        exportBlockers(s1.p).map((b) => b.id).join(',') === 'B1,B2' &&
        flaggedCrossRefs(s1.p).length === 2 &&
        !flaggedCrossRefs(s1.p).some((x) => x.indexOf('A1 ') === 0),
      s1.guards[0] || '');
    const xml = buildMoodleXml(s1.p);
    assert('remove-lifecycle: the per-file export drops A1 whole — no stem, no name, B01/B02 once each, no MCQ left — and still validates',
      xml.indexOf('Zone one: choose the odd one out') < 0 && xml.indexOf('A01') < 0 &&
        xml.indexOf('B01') >= 0 && xml.indexOf('B02') >= 0 &&
        (xml.match(/<question type="multichoice">/g) || []).length === 0 &&
        (xml.match(/<question type="essay">/g) || []).length === 2 &&
        paperMediaFiles(s1.p).length === 0 && !validateMoodleXml(xml),
      validateMoodleXml(xml) || 'ok');
    const sv = renderStudentPaper(s1.p, new Map());
    assert('remove-lifecycle: the student view export shows exactly the two kept questions — the student never sees a removed one',
      sv.querySelectorAll('.sv-q').length === 2 &&
        sv.textContent.indexOf('Zone one: choose the odd one out') < 0, '');
    const shaRemoved = sha256Text(xml);
    assert('remove-lifecycle: the A1-removed export SHA-256 matches C_PINS.removedDefaultSha256 (deliberate-red: filled from this suite\u2019s first measure only)',
      shaRemoved === C_PINS.removedDefaultSha256,
      'pin=' + C_PINS.removedDefaultSha256 + ' got=' + shaRemoved);
    /* re-parse survival: the app's own full re-parse (the settings-commit
     * route), the store survived by being read, never replayed */
    reparseAll();
    let reborn = null;
    for (let i = 0; i < 400 && !reborn; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e = PAPERS[0] || {};
      if (e.paper && e.paper !== seedPaper && e.cardEl &&
          !e.cardEl.querySelector('details.q[data-qid="A1"]')) reborn = e;
    }
    assert('remove-lifecycle: the removal rides the app\u2019s own full re-parse unchanged — same key, tombstone back on the reborn card, same bytes',
      !!reborn && REMOVED_QUESTIONS.get(name + '#A1') === 'MCQ-01' &&
        sha256Text(buildMoodleXml(reborn.paper)) === shaRemoved &&
        editsAuditList(reborn.paper).join('|') === 'MCQ-01 removed',
      reborn ? 're-parse landed' : 'poll expired');
    const s2 = readState();
    assert('remove-lifecycle: the reborn guard still holds exactly the two essays (a removed question cannot block from outside the export)',
      s2.guards.length === 1 && !s2.download &&
        s2.guards[0].indexOf('Download paused \u2014 2 questions still without a resolved answer: ' +
          'B1 (missing model answer), B2 (missing model answer).') === 0,
      s2.guards[0] || '(no guardbox)');
    /* the one-click restore, on the reborn card */
    assert('remove-lifecycle: the reborn card carries the same one-click restore row', !!s2.restoreBtn, '');
    if (s2.restoreBtn) {
      s2.restoreBtn.click();
      const s3 = readState();
      assert('remove-lifecycle: one restore click puts MCQ-01 back — fold, parsed flags, all three blockers, the store flushed to zero',
        !!s3.foldA1 && !!s3.foldB1 && !!s3.foldB2 && REMOVED_QUESTIONS.size === 0 &&
          !s3.hasTomb && s3.restoreRows.length === 0 &&
          flagCodes(s3.p, 'A1').join(',') === 'no-correct-answer' &&
          exportBlockers(s3.p).map((b) => b.id).join(',') === 'A1,B1,B2' &&
          editsAuditList(s3.p).length === 0,
        JSON.stringify({ a1: flagCodes(s3.p, 'A1') }));
      assert('remove-lifecycle: residue — the restored export is the K DEFAULT pin bit-exact (A1\u2019s own parsed bytes came back with it)',
        sha256Text(buildMoodleXml(s3.p)) === K_PINS.unansweredDefaultSha256,
        'pin=' + K_PINS.unansweredDefaultSha256 +
          ' got=' + sha256Text(buildMoodleXml(s3.p)));
    }
    /* reload semantics at the honest moment: the store is empty right now
     * (pack 3 restored everything), so a fresh parse of the same bytes is
     * exactly what a reloaded page parses — the session-only contract.
     * (A fresh parse while a removal IS stored keeps the removal by file
     * name — that is pack 2's re-parse survival, not a reload.) */
    const residue = await parseDocx(new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE));
    assert('remove-lifecycle: reload semantics — with the store empty a fresh parse of the same bytes is the K DEFAULT pin bit-exact (the store never touches the parse)',
      sha256Text(buildMoodleXml(residue)) === K_PINS.unansweredDefaultSha256,
      'got=' + sha256Text(buildMoodleXml(residue)));
    /* B1 out: an essay removal plays by the same contract — and a
     * removal NEVER resolves another question */
    const barB1 = Array.from(readState().foldB1.querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question');
    barB1.click();
    const s4 = readState();
    assert('remove-lifecycle: removing an essay leaves every other blocker standing — names and labels byte-stable, audit \u201cSAQ-01 removed\u201d',
      !s4.foldB1 && !!s4.foldA1 && !!s4.foldB2 &&
        exportBlockers(s4.p).map((b) => b.id).join(',') === 'A1,B2' &&
        s4.names === 'A01,B01,B02' && previewLabel(ID(s4.p, 'B1')) === 'SAQ-01' &&
        s4.restoreRows.indexOf('\u21BA Restore SAQ-01') >= 0 &&
        editsAuditList(s4.p).join('|') === 'SAQ-01 removed',
      editsAuditList(s4.p).join('|'));
    const marksPaper = await parseDocx(
      new File([SELFTEST_BYTES['synthetic-marks']], 'synthetic-marks.docx'));
    /* presence/absence markers derived from the MODEL's own stems — assert
     * text can never drift from what the parser actually reads */
    const stemFrag = (qid) =>
      String(ID(s4.p, qid).text || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    const b1Frag = stemFrag('B1'), b2Frag = stemFrag('B2');
    const comb = buildCombinedExport([s4.p, marksPaper]);
    const blocks = (comb.xml.match(/<question type="multichoice">/g) || []).length +
      (comb.xml.match(/<question type="essay">/g) || []).length;
    assert('remove-lifecycle: the combined bundle loses exactly B1 — every other paper\u2019s questions present, census matches the keeps, audit part unchanged',
      !comb.error &&
        comb.xml.indexOf(b1Frag) < 0 &&
        comb.xml.indexOf(b2Frag) >= 0 &&
        comb.xml.indexOf('Zone one: choose the odd one out') >= 0 &&
        marksPaper.questions.every((q) => comb.xml.indexOf(q.name) >= 0) &&
        blocks === 2 + marksPaper.questions.length &&
        editsAuditList(s4.p).join('|') === 'SAQ-01 removed' &&
        editsAuditList(marksPaper).length === 0,
      comb.error || ('blocks=' + blocks + ' marks=' + marksPaper.questions.length));
    /* read mode: the ✕ affordance is edit-mode-only; the tombstone and its
     * one-click restore stay loud (the K read-mode-quiet precedent) */
    EDITING_ON.delete(name);
    renderAllCards();
    const s5 = readState();
    assert('remove-lifecycle: read mode stays quiet on removal affordances — no \u2715 bars — but the tombstone\u2019s one-click restore stays loud',
      s5.removeBtns.length === 0 && s5.hasTomb &&
        s5.restoreRows.indexOf('\u21BA Restore SAQ-01') >= 0, '');
    EDITING_ON.add(name);
    renderAllCards();
  } finally {
    for (const k of Array.from(REMOVED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) REMOVED_QUESTIONS.delete(k);
    /* I/J2: the re-parse leg seeds the rest-state grouping row — file-keyed,
     *  so it goes back with the file (the un-tick marker likewise, by belt) */
    PAPER_GROUPING.delete(name);
    GROUPING_USER_OFF.delete(name);
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ---- C/Round C2 ("add a question", 29 Nov 2026) — the two add suites. ----
 *  add/mcq: the blank added MCQ through the app's own machinery — one click
 *  on the real add row, the blank blocks on its constructed flag (zero
 *  options have no tick to clear), options grown through the real ➕ /
 *  option-typing captures, the answer supplied through the real A1 manual
 *  tick — then the resolved export is pinned as bytes (addedMcqSha256),
 *  the whole thing rides the app's own full re-parse (replay identity), and
 *  ↺ discards the addition back to the K DEFAULT pin.
 *  add/saq: the blank added essay rides the existing K1 route verbatim —
 *  flags in the parser's own words, the real ✎ Add-the-missing-answer click
 *  plus a typed grader answer through the real capture, the resolved export
 *  pinned (addedSaqSha256), re-parse identity, ↺ discard back to default.
 *  Both: pre-existing names byte-stable, the status line stays the parse's
 *  census, the never-silent chip + audit carry "<label> added", and the add
 *  affordance is edit-mode-only while the addition itself stays visible. */
async function checkAddedMcq(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const seedPaper = paper;
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: true }));
  FILES.push(file);
  PAPERS.push({ file, paper: seedPaper, freshParse: true });
  EDITING_ON.add(name);
  renderAllCards();
  const foldOf = (card, qid) => card.querySelector('details.q[data-qid="' + qid + '"]');
  const settle = () => new Promise((r) => setTimeout(r, 12));
  try {
    const s0card = PAPERS[0].cardEl;
    /* exact-text finds: every fold also carries an editadd Add-an-option
     * row, so a prefix match cannot tell them apart — the card's own two
     * add-question buttons are found by their exact texts. */
    const addMcqBtn = Array.from(s0card.querySelectorAll('button.editadd'))
      .find((b) => b.textContent === '\u271A Add MCQ');
    const addSaqBtn = Array.from(s0card.querySelectorAll('button.editadd'))
      .find((b) => b.textContent === '\u271A Add SAQ / essay');
    assert('add-mcq: the add row is visible in edit mode — two buttons, plain-English titles verbatim, model untouched (3 questions)',
      !!addMcqBtn && !!addSaqBtn &&
        addMcqBtn.title === 'Append a blank multiple-choice question at the end of this paper \u2014 a new MCQ-NN continuing this paper\u2019s MCQ numbering. It starts with no options and no correct answer: add option(s) below, tick one, and the download guard lifts. This conversion only \u2014 the .docx on disk is never touched and reloading the page discards it.' &&
        addSaqBtn.title === 'Append a blank essay question at the end of this paper \u2014 a new SAQ-NN continuing this paper\u2019s SAQ numbering. It starts without a model answer and without marks, exactly like a parsed essay that has neither: type the model answer and the download guard lifts (the marks stay 0 \u2014 typing an answer never invents marks). This conversion only \u2014 the .docx on disk is never touched and reloading the page discards it.' &&
        seedPaper.questions.length === 3,
      JSON.stringify([addMcqBtn ? addMcqBtn.textContent : null, addSaqBtn ? addSaqBtn.textContent : null]));
    addMcqBtn.click();
    const card = PAPERS[0].cardEl;
    const foldA2 = foldOf(card, 'A2');
    assert('add-mcq: one click appends the blank MCQ-02 at the end — fold present and opened by the route, everything before it byte-stable',
      !!foldA2 && foldA2.open === true &&
        previewLabel(ID(seedPaper, 'A2')) === 'MCQ-02' && ID(seedPaper, 'A2').name === 'A02' &&
        seedPaper.questions.length === 4 &&
        seedPaper.questions.slice(0, 3).map((q) => q.name).join(',') === 'A01,B01,B02' &&
        card.querySelectorAll('details.q').length === 4,
      seedPaper.questions.map((q) => q.name).join(','));
    const A2 = ID(seedPaper, 'A2');
    const rec = ADDED_QUESTIONS.get(name + '#A2');
    assert('add-mcq: the skeleton is finaliseQuestion\u2019s blank — MCQ convention grade 1, zero options, the constructed flag in plain English, flagged for review exactly like the parsed unmarked MCQ',
      !!rec && rec.id === 'A2' && rec.name === 'A02' && rec.number === 2 && rec.type === 'multichoice' &&
        A2.sessionAdded === true && A2.type === 'multichoice' && A2.options.length === 0 &&
        A2.grade === 1 && A2.markingStyle === null && A2.text === '' &&
        A2.flags.length === 1 && A2.flags[0].code === 'no-correct-answer' &&
        A2.flags[0].message === ADDED_MCQ_NO_ANSWER_MESSAGE && A2.needsReview === true &&
        foldA2.textContent.indexOf('no-correct-answer: ' + ADDED_MCQ_NO_ANSWER_MESSAGE) >= 0,
      JSON.stringify(A2.flags));
    assert('add-mcq: never silent — the added chip and the audit part carry the label; the status line stays the parse\u2019s census',
      Array.from(card.querySelectorAll('.chip')).some((c) => c.textContent === 'added: MCQ-02') &&
        editsAuditList(seedPaper).join('|') === 'MCQ-02 added' &&
        (card.querySelector('div.status') || { textContent: '' }).textContent.indexOf('parsed: 3 questions') === 0,
      (card.querySelector('div.status') || { textContent: '' }).textContent);
    assert('add-mcq: the blank MCQ blocks the download honestly — nothing to tick, the other three resolutions unchanged',
      exportBlockers(seedPaper).map((b) => b.id + ':' + b.codes.join('+')).join('|') ===
        'A1:no-correct-answer|B1:missing-model-answer|B2:missing-model-answer|A2:no-correct-answer' &&
        foldA2.querySelectorAll('.mark-input').length === 0 &&
        (Array.from(card.querySelectorAll('.guardbox')).pop() || { textContent: '' })
          .textContent.replace(/\s+/g, ' ').indexOf('Download paused \u2014 4 questions still without a resolved answer: ' +
            'A1 (no marked answer), B1 (missing model answer), B2 (missing model answer), A2 (no marked answer).') === 0,
      JSON.stringify(exportBlockers(seedPaper)));
    assert('add-mcq: an added question\u2019s bar carries the ONE undo that fits it — \u21BA discard, no remove, no parsed-question revert',
      Array.from(foldA2.querySelectorAll('button'))
        .filter((b) => b.textContent === '\u21BA Discard added question').length === 1 &&
        Array.from(foldA2.querySelectorAll('button'))
          .every((b) => b.textContent !== '\u2715 Remove question' && b.textContent !== '\u21BA question') &&
        Array.from(foldA2.querySelectorAll('button'))
          .find((b) => b.textContent === '\u21BA Discard added question').title ===
          'Discard this added question entirely \u2014 it was never in the .docx, so it does not go to the \u201cRemoved from this export\u201d list: its text, options, typed answer and manual marking leave this conversion at once, via an immediate re-parse. Reloading the page does the same. The .docx on disk is never touched.',
      '');
    /* grow the question through the real ➕ rows and option-typing captures */
    for (let k = 0; k < 2; k++) {
      const plus = Array.from(foldOf(PAPERS[0].cardEl, 'A2').querySelectorAll('button'))
        .find((b) => b.textContent === '\u271A Add an option (appends at the end)');
      plus.click();
      await settle();
    }
    assert('add-mcq: two \u271A clicks grow two blank options (structure edits, live model + store)',
      A2.options.length === 2 &&
        ((SESSION_EDITS.get(name + '#A2') || {}).added || []).length === 2,
      JSON.stringify({ options: A2.options.length }));
    const OPT = ['First added option', 'Second added option'];
    for (let k = 0; k < 2; k++) {
      const regions = foldOf(PAPERS[0].cardEl, 'A2').querySelectorAll('[data-edrole="option"]');
      regions[k].textContent = OPT[k];
      fire(regions[k], 'input'); fire(regions[k], 'blur');
      await settle();
    }
    assert('add-mcq: the typed option texts ride the real capture — model + store agree',
      A2.options.map((o) => o.text).join('|') === OPT.join('|') &&
        SESSION_EDITS.get(name + '#A2').added.map((a) => a.html).join('|') === OPT.join('|'),
      A2.options.map((o) => o.text).join('|'));
    /* the answer, through the real A1 manual tick */
    const fold = foldOf(PAPERS[0].cardEl, 'A2');
    const ticks = Array.from(fold.querySelectorAll('.mark-input'));
    assert('add-mcq: two options render two manual-tick controls (a zero-option blank had none)',
      ticks.length === 2 && ticks.every((c) => !c.checked), '');
    ticks[1].click();
    const A2b = ID(PAPERS[0].paper, 'A2');
    assert('add-mcq: the A1 manual tick resolves the added MCQ — manual style, option 2 correct, flag cleared, guard holds only the parsed three',
      A2b.markingStyle === 'manual' && A2b.flags.length === 0 && A2b.needsReview === false &&
        A2b.options.map((o) => !!o.correct).join(',') === 'false,true' &&
        exportBlockers(PAPERS[0].paper).map((b) => b.id).join(',') === 'A1,B1,B2' &&
        editsAuditList(PAPERS[0].paper).join('|') === 'MCQ-02 added \u00b7 2 options added \u00b7 manual marks: option 2',
      JSON.stringify(A2b.flags));
    const xml = buildMoodleXml(PAPERS[0].paper);
    const shaMcq = sha256Text(xml);
    assert('add-mcq: the resolved added MCQ reaches the export — its own name line exactly once, both option texts, the manual tick as the only full-credit fraction, in a 2-MCQ + 2-essay document around untouched parsed bytes',
      (xml.match(/<name><text>[^<]*A02<\/text><\/name>/g) || []).length === 1 &&
        xml.indexOf(OPT[0]) >= 0 && xml.indexOf(OPT[1]) >= 0 &&
        (xml.match(/<question type="multichoice">/g) || []).length === 2 &&
        (xml.match(/<question type="essay">/g) || []).length === 2 &&
        (xml.match(/fraction="100"/g) || []).length === 1 && !validateMoodleXml(xml),
      validateMoodleXml(xml) || 'ok');
    assert('add-mcq: the default-plus-A2 export SHA-256 matches C_PINS.addedMcqSha256 (deliberate-red: filled from this suite\u2019s first measure only)',
      shaMcq === C_PINS.addedMcqSha256,
      'pin=' + C_PINS.addedMcqSha256 + ' got=' + shaMcq);
    /* re-parse identity: the addition + its options/texts/tick all replay */
    reparseAll();
    let reborn = null;
    for (let i = 0; i < 400 && !reborn; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e = PAPERS[0] || {};
      if (e.paper && e.paper !== seedPaper && e.cardEl && foldOf(e.cardEl, 'A2')) reborn = e;
    }
    const A2r = reborn && ID(reborn.paper, 'A2');
    const rebGrouped = reborn && PAPER_GROUPING.get(name) === 'mcq';   /* the I/J2 rest seed rode the re-parse */
    PAPER_GROUPING.delete(name);   /* I/J2: flatten ONLY the seed's own row — the pure store-replay byte claim below; re-seeded right after */
    const flatSha = reborn ? sha256Text(buildMoodleXml(reborn.paper)) : null;
    PAPER_GROUPING.set(name, 'mcq');
    assert('add-mcq: the addition rides the app\u2019s own full re-parse — same skeleton, same option texts, same manual tick — and the I/J2 rest seed re-applies with it: the reborn paper is GROUPED, so the added MCQ now sits at the end of its OWN section (names A01,A02,B01,B02, still BARE — additions alone never trip the stamps); flatten the seed\u2019s own row and the bytes are shaMcq bit-exact (the store replay itself changed nothing)',
      !!reborn && A2r && A2r.sessionAdded === true &&
        A2r.options.map((o) => o.text).join('|') === OPT.join('|') &&
        A2r.markingStyle === 'manual' && A2r.options.map((o) => !!o.correct).join(',') === 'false,true' &&
        rebGrouped &&
        (buildMoodleXml(reborn.paper).match(/<name><text>([^<]+)<\/text>/g) || [])
          .map((s) => s.replace(/<[^>]+>/g, '')).join(',') === 'A01,A02,B01,B02' &&
        flatSha === shaMcq,
      reborn ? A2r.options.map((o) => o.text).join('|') : 'poll expired');
    /* ↺ discards the addition whole — reload semantics, back to default bytes */
    const beforeDiscard = reborn.paper;
    Array.from(reborn.cardEl.querySelectorAll('details.q[data-qid="A2"] button'))
      .find((b) => b.textContent === '\u21BA Discard added question').click();
    let gone = null;
    for (let i = 0; i < 400 && !gone; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e = PAPERS[0] || {};
      if (e.paper && e.paper !== beforeDiscard && e.cardEl) gone = e;
    }
    assert('add-mcq: \u21BA discards the addition entirely — no A2 anywhere, every store row for it gone, the export is the K DEFAULT pin bit-exact',
      !!gone && gone.paper.questions.length === 3 &&
        !foldOf(gone.cardEl, 'A2') && ADDED_QUESTIONS.size === 0 &&
        !SESSION_EDITS.has(name + '#A2') && !MANUAL_OVERRIDES.has(name + '#A2') &&
        editsAuditList(gone.paper).length === 0 &&
        sha256Text(buildMoodleXml(gone.paper)) === K_PINS.unansweredDefaultSha256,
      gone ? 'discarded' : 'poll expired');
  } finally {
    /* I/J2: the re-parse leg seeds the rest-state grouping row — file-keyed,
     *  so it goes back with the file (the un-tick marker likewise, by belt) */
    PAPER_GROUPING.delete(name);
    GROUPING_USER_OFF.delete(name);
    for (const k of Array.from(ADDED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

async function checkAddedSaq(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const seedPaper = paper;
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: true }));
  const ANSWER = 'Compare mechanism A and mechanism B, then give the example from the paper.';
  const settle = () => new Promise((r) => setTimeout(r, 12));
  FILES.push(file);
  PAPERS.push({ file, paper: seedPaper, freshParse: true });
  EDITING_ON.add(name);
  renderAllCards();
  const foldOf = (card, qid) => card.querySelector('details.q[data-qid="' + qid + '"]');
  try {
    const addSaq = Array.from(PAPERS[0].cardEl.querySelectorAll('.editrow .editadd'))
      .find((b) => b.textContent === '\u271A Add SAQ / essay');
    addSaq.click();
    const card = PAPERS[0].cardEl;
    const foldB3 = foldOf(card, 'B3');
    assert('add-saq: one click appends the blank SAQ-03 at the end — fold opened, parsed names byte-stable, nothing renumbered',
      !!foldB3 && foldB3.open === true && seedPaper.questions.length === 4 &&
        previewLabel(ID(seedPaper, 'B3')) === 'SAQ-03' && ID(seedPaper, 'B3').name === 'B03' &&
        seedPaper.questions.slice(0, 3).map((q) => q.name).join(',') === 'A01,B01,B02',
      seedPaper.questions.map((q) => q.name).join(','));
    const B3 = ID(seedPaper, 'B3');
    const rec = ADDED_QUESTIONS.get(name + '#B3');
    assert('add-saq: the skeleton carries the parser\u2019s own flag pair verbatim — the K const and the missing-marks message — grade 0, empty graderinfo',
      !!rec && rec.id === 'B3' && rec.name === 'B03' && rec.number === 3 && rec.type === 'essay' &&
        B3.sessionAdded === true && B3.type === 'essay' && B3.grade === 0 &&
        String(B3.graderInfo || '').length === 0 && B3.text === '' &&
        /* flagCodes sorts, so the sorted pair is the shared helper's own
         * output; the model's push order is the parser's own — asserted via
         * the two verbatim flag messages below. */
        flagCodes(seedPaper, 'B3').join(',') === 'missing-marks,missing-model-answer' &&
        B3.flags.some((f) => f.message === MISSING_MODEL_ANSWER_MESSAGE) &&
        B3.flags.some((f) => f.message === 'No \u201c(N marks)\u201d found in the question body \u2014 defaultgrade would be 0.') &&
        B3.needsReview === true,
      flagCodes(seedPaper, 'B3').join(','));
    assert('add-saq: never silent — added chip, audit part, status line still the parse\u2019s census, and the guard names B3 in the parser\u2019s words',
      Array.from(card.querySelectorAll('.chip')).some((c) => c.textContent === 'added: SAQ-03') &&
        editsAuditList(seedPaper).join('|') === 'SAQ-03 added' &&
        (card.querySelector('div.status') || { textContent: '' }).textContent.indexOf('parsed: 3 questions') === 0 &&
        (Array.from(card.querySelectorAll('.guardbox')).pop() || { textContent: '' })
          .textContent.replace(/\s+/g, ' ').indexOf('Download paused \u2014 4 questions still without a resolved answer: ' +
            'A1 (no marked answer), B1 (missing model answer), B2 (missing model answer), B3 (missing model answer).') === 0,
      JSON.stringify(exportBlockers(seedPaper)));
    /* K1 rides verbatim: the ✎ route + the real capture into the empty region */
    const addAnswer = Array.from(foldB3.querySelectorAll('button'))
      .find((b) => b.textContent === '\u270E Add the missing answer');
    assert('add-saq: the blank added essay carries K1\u2019s route verbatim (same button, same title) and the fold renders the empty grader region',
      !!addAnswer && addAnswer.title === 'Opens the answer region below and puts the caret there \u2014 the typed ' +
        'answer becomes the answer markers see (students never do). Turns on editing if needed. ' +
        'This conversion only: the .docx on disk is never touched, \u21BA inside the question ' +
        'reverts it, and reloading the page discards it.' &&
        !!foldB3.querySelector('[data-edrole="grader"]') &&
        foldB3.querySelector('[data-edrole="grader"]').textContent === '',
      addAnswer ? addAnswer.title : '(no button)');
    addAnswer.click();
    const region = foldOf(PAPERS[0].cardEl, 'B3').querySelector('[data-edrole="grader"]');
    region.textContent = ANSWER;
    fire(region, 'input'); fire(region, 'blur');
    await settle();
    const eB3 = SESSION_EDITS.get(name + '#B3');
    assert('add-saq: the typed answer resolves the added essay exactly like a parsed one — the capture stores the model-dialect bytes, flag clears, missing-marks stays, sticky audit word',
      !!eB3 && typeof eB3.grader === 'string' && eB3.grader.length > 0 &&
        eB3.grader === ID(seedPaper, 'B3').graderInfo &&
        plainFromModelHtml(eB3.grader) === ANSWER && eB3.graderFromEmpty === true &&
        flagCodes(seedPaper, 'B3').join(',') === 'missing-marks' &&
        ID(seedPaper, 'B3').needsReview === true &&
        exportBlockers(seedPaper).map((b) => b.id).join(',') === 'A1,B1,B2' &&
        editsAuditList(seedPaper).join('|') === 'SAQ-03 added \u00b7 typed answer',
      flagCodes(seedPaper, 'B3').join(','));
    assert('add-saq: the grade stays 0 — typing an answer never fabricates marks (the standing D-28 rule)',
      ID(seedPaper, 'B3').grade === 0, '');
    const xml = buildMoodleXml(seedPaper);
    const shaSaq = sha256Text(xml);
    assert('add-saq: the typed answer reaches the export exactly once, in the marker-only channel; the parsed bytes around it untouched',
      xml.split(ANSWER).length === 2 &&
        (xml.match(/<question type="essay">/g) || []).length === 3 &&
        (xml.match(/<question type="multichoice">/g) || []).length === 1 &&
        !validateMoodleXml(xml),
      validateMoodleXml(xml) || 'ok');
    assert('add-saq: the default-plus-B3 export SHA-256 matches C_PINS.addedSaqSha256 (deliberate-red: filled from this suite\u2019s first measure only)',
      shaSaq === C_PINS.addedSaqSha256,
      'pin=' + C_PINS.addedSaqSha256 + ' got=' + shaSaq);
    /* re-parse identity — byte shape: the replayed graderinfo is the SAME
     * model-dialect bytes the live capture stored (K's replay-identity shape) */
    const saqBytes = ID(seedPaper, 'B3').graderInfo;
    reparseAll();
    let reborn = null;
    for (let i = 0; i < 400 && !reborn; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e = PAPERS[0] || {};
      if (e.paper && e.paper !== seedPaper && e.cardEl && foldOf(e.cardEl, 'B3')) reborn = e;
    }
    const B3r = reborn && ID(reborn.paper, 'B3');
    assert('add-saq: the addition + typed answer ride the app\u2019s own full re-parse unchanged — same skeleton, same bytes (replay identity)',
      !!reborn && B3r && B3r.sessionAdded === true &&
        B3r.graderInfo === saqBytes && flagCodes(reborn.paper, 'B3').join(',') === 'missing-marks' &&
        sha256Text(buildMoodleXml(reborn.paper)) === shaSaq,
      reborn ? 're-parse landed' : 'poll expired');
    /* read mode: the add affordance hides; the addition stays loud */
    EDITING_ON.delete(name);
    renderAllCards();
    const readCard = PAPERS[0].cardEl;
    assert('add-saq: read mode hides the add affordance (edit-mode-only, disclosed) while the addition stays visible and never silent',
      !Array.from(readCard.querySelectorAll('button'))
        .some((b) => b.textContent === '\u271A Add MCQ' || b.textContent === '\u271A Add SAQ / essay') &&
        !!foldOf(readCard, 'B3') &&
        Array.from(readCard.querySelectorAll('.chip')).some((c) => c.textContent === 'added: SAQ-03'),
      '');
    EDITING_ON.add(name);
    renderAllCards();
    /* ↺ discards the addition whole */
    const beforeDiscard = PAPERS[0].paper;
    Array.from(PAPERS[0].cardEl.querySelectorAll('details.q[data-qid="B3"] button'))
      .find((b) => b.textContent === '\u21BA Discard added question').click();
    let gone = null;
    for (let i = 0; i < 400 && !gone; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e = PAPERS[0] || {};
      if (e.paper && e.paper !== beforeDiscard && e.cardEl) gone = e;
    }
    assert('add-saq: \u21BA discards the addition entirely — no B3 anywhere, stores flushed, the export is the K DEFAULT pin bit-exact',
      !!gone && gone.paper.questions.length === 3 &&
        !foldOf(gone.cardEl, 'B3') && ADDED_QUESTIONS.size === 0 &&
        !SESSION_EDITS.has(name + '#B3') && editsAuditList(gone.paper).length === 0 &&
        sha256Text(buildMoodleXml(gone.paper)) === K_PINS.unansweredDefaultSha256,
      gone ? 'discarded' : 'poll expired');
  } finally {
    /* I/J2: the re-parse leg seeds the rest-state grouping row — file-keyed,
     *  so it goes back with the file (the un-tick marker likewise, by belt) */
    PAPER_GROUPING.delete(name);
    GROUPING_USER_OFF.delete(name);
    for (const k of Array.from(ADDED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ════ D/Round D1 — the whole-card reset, suite-staged like the C suites ════
 *  One click returns ONE paper to its .docx parse: the mixed state (typed
 *  answer, manual tick, removal, addition — one real surface action each)
 *  plus the seeded picture rows (the pickers cannot run headless — the
 *  J/F4 store-seed precedent; disclosed) go at once, and the export is the
 *  K DEFAULT pin bit-exact. The HARD leg: a SECOND paper (synthetic-marks —
 *  the same second fixture C1's combined leg already requires) carries its
 *  OWN removal across the reset; its store rows and its export bytes must
 *  survive bit-exact. NO new export pin is minted by this round: the reset
 *  target IS the pinned K default, and paper B asserts before/after HASH
 *  EQUALITY of its own measured bytes.
 *  I/J2 (30 Nov): the rest state is now the SEEDED MCQ-first grouping, so
 *  both papers are staged the way the live load stages every paper —
 *  applyGroupingDefaults fires right after the staging push (live-mirror,
 *  one seed per file, the same call reparseAll makes), and the one click
 *  re-seeds both with the re-parse: reset restores the START state, which
 *  since J2 is the grouped default ('mcq' row present, no un-tick
 *  marker). Byte-stability is unchanged: synthetic-unanswered groups to
 *  its own document order (bare — the K pin holds), and paper B's
 *  before/after equality is measured under the SAME seeded state on both
 *  sides — the isolation claim exactly as it was, now under the J2 rest
 *  state. */
async function checkResetPaper(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const preA = name + '#';
  const fileA = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const seedA = paper;
  const fileB = new File([SELFTEST_BYTES['synthetic-marks']], 'synthetic-marks.docx');
  const nameB = fileB.name;
  const preB = nameB + '#';
  const calcB = await parseDocx(fileB);
  const qB = calcB.questions.find((q) => q.type === 'multichoice') || calcB.questions[0];
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: true }));
  const foldOf = (card, qid) => card.querySelector('details.q[data-qid="' + qid + '"]');
  const rowsIn = (store, pre) =>
    Array.from(store.keys()).filter((k) => k.indexOf(pre) === 0).length;
  FILES.push(fileA, fileB);
  PAPERS.push({ file: fileA, paper: seedA, freshParse: true },
              { file: fileB, paper: calcB, freshParse: true });
  applyGroupingDefaults(name);    /* I/J2 live-mirror: the load's own rest seed — both cards enter grouped, exactly what reparseAll would have staged */
  applyGroupingDefaults(nameB);
  EDITING_ON.add(name);
  EDITING_ON.add(nameB);
  renderAllCards();
  try {
    const resetBtnOn = (card) => Array.from(card.querySelectorAll('button'))
      .find((b) => b.textContent === '\u21BA Reset this paper');
    assert('reset: a two-paper drop renders both cards, each with its own one-click reset row (verbatim label, verbatim scope title)',
      !!PAPERS[0].cardEl && !!PAPERS[1].cardEl &&
        !!resetBtnOn(PAPERS[0].cardEl) && !!resetBtnOn(PAPERS[1].cardEl) &&
        resetBtnOn(PAPERS[0].cardEl).title.indexOf('Discard every change made on this paper in this session at once') === 0 &&
        resetBtnOn(PAPERS[0].cardEl).title.indexOf('.docx on disk is never touched') >= 0,
      JSON.stringify({ a: !!PAPERS[0].cardEl, b: !!PAPERS[1].cardEl }));
    /* the mixed state on paper A — the exact four families the user named,
     *  each through its real surface (real capture, real click) */
    const rgA = foldOf(PAPERS[0].cardEl, 'B1').querySelector('[data-edrole="grader"]');
    rgA.textContent = 'Typed before the reset, gone after it.';
    fire(rgA, 'input'); fire(rgA, 'blur');
    Array.from(foldOf(PAPERS[0].cardEl, 'B2').querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question').click();
    Array.from(PAPERS[0].cardEl.querySelectorAll('button.editadd'))
      .find((b) => b.textContent === '\u271A Add MCQ').click();
    foldOf(PAPERS[0].cardEl, 'A1').querySelectorAll('.mark-input')[1].click();
    await new Promise((r) => setTimeout(r, 20));   /* the capture/rerender macrotasks land */
    PICTURE_REPLACEMENTS.set(name + '#reset-suite.emf',
      { chosenName: 'reset-suite.png', ext: 'png', base64: SYNTH_PNG_B64 });
    EDITOR_MEDIA.set(name + '#B1#reset-suite-pic.png',
      { ext: 'png', base64: SYNTH_PNG_B64, insert: false });
    assert('reset: the mixed state is staged and NEVER silent — the audit carries one verbatim part per family (manual marks, typed answer, removal, addition)',
      MANUAL_OVERRIDES.has(preA + 'A1') &&
        rowsIn(SESSION_EDITS, preA) === 1 &&
        REMOVED_QUESTIONS.has(preA + 'B2') &&
        rowsIn(ADDED_QUESTIONS, preA) === 1 &&
        editsAuditList(PAPERS[0].paper).join('|') ===
          'MCQ-01 manual marks: option 2|SAQ-01 typed answer|SAQ-02 removed|MCQ-02 added',
      editsAuditList(PAPERS[0].paper).join('|'));
    assert('reset: the seeded picture rows sit in A\u2019s own prefix of both picture stores (picker routes cannot run headless — store-seeded, disclosed)',
      rowsIn(PICTURE_REPLACEMENTS, preA) === 1 && rowsIn(EDITOR_MEDIA, preA) === 1, '');
    /* paper B builds its own session edit: a removal through its own card */
    const shaB0 = sha256Text(buildMoodleXml(PAPERS[1].paper));
    Array.from(foldOf(PAPERS[1].cardEl, qB.id).querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question').click();
    const shaB = sha256Text(buildMoodleXml(PAPERS[1].paper));
    assert('reset: paper B carries its own live session edit (a removal, its bytes changed) — the isolation leg\u2019s before-state',
      REMOVED_QUESTIONS.has(preB + qB.id) && shaB !== shaB0 &&
        rowsIn(REMOVED_QUESTIONS, preB) === 1,
      'shaB0=' + shaB0.slice(0, 12) + ' shaB=' + shaB.slice(0, 12));
    /* THE one click — on A\u2019s card only */
    resetBtnOn(PAPERS[0].cardEl).click();
    let rebornA = null, rebornB = null;
    for (let i = 0; i < 400 && !(rebornA && rebornB); i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e0 = PAPERS[0] || {}, e1 = PAPERS[1] || {};
      if (e0.paper && e0.paper !== seedA && e0.cardEl &&
          e0.cardEl.querySelector('details.q[data-qid="B2"]')) rebornA = e0;
      if (e1.paper && e1.paper !== calcB && e1.cardEl &&
          !e1.cardEl.querySelector('details.q[data-qid="' + qB.id + '"]')) rebornB = e1;
    }
    assert('reset: one click re-parses both papers — A\u2019s reborn card has B2 back (its removal gone), B\u2019s reborn card still lacks its removed question',
      !!rebornA && !!rebornB, 'poll expired');
    if (rebornA && rebornB) {
      assert('reset: EVERY one of A\u2019s store rows went at once — all six families, zero rows left under its prefix, in ONE click; the I/J2 rest seed then re-applies with the re-parse (the \u2018mcq\u2019 row is back, no un-tick marker: reset restores the start state, which since J2 is the grouped default)',
        rowsIn(SESSION_EDITS, preA) === 0 && rowsIn(MANUAL_OVERRIDES, preA) === 0 &&
          rowsIn(REMOVED_QUESTIONS, preA) === 0 && rowsIn(ADDED_QUESTIONS, preA) === 0 &&
          rowsIn(EDITOR_MEDIA, preA) === 0 && rowsIn(PICTURE_REPLACEMENTS, preA) === 0 &&
          PAPER_GROUPING.get(name) === 'mcq' && !GROUPING_USER_OFF.has(name),
        '');
      const shaA = sha256Text(buildMoodleXml(rebornA.paper));
      assert('reset: A\u2019s reborn export is the K DEFAULT pin bit-exact — the typed answer, manual tick, removal, addition and picture rows are fully discarded (no new pin: the target IS the pinned default)',
        shaA === K_PINS.unansweredDefaultSha256,
        'pin=' + K_PINS.unansweredDefaultSha256 + ' got=' + shaA);
      assert('reset: the reborn card reads default — no tombstone, no added fold, no hand-edit audit at all',
        !Array.from(rebornA.cardEl.querySelectorAll('summary .qname'))
          .some((n) => n.textContent === 'Removed from this export') &&
          !rebornA.cardEl.querySelector('details.q[data-qid="A2"]') &&
          editsAuditList(rebornA.paper).length === 0,
        editsAuditList(rebornA.paper).join('|'));
      assert('reset: MULTI-PAPER ISOLATION — B\u2019s own removal SURVIVES A\u2019s reset untouched (same store row, same reborn card state)',
        REMOVED_QUESTIONS.has(preB + qB.id) && rowsIn(REMOVED_QUESTIONS, preB) === 1 &&
          !rebornB.cardEl.querySelector('details.q[data-qid="' + qB.id + '"]'),
        'B removal rows: ' + rowsIn(REMOVED_QUESTIONS, preB));
      assert('reset: B\u2019s export bytes are identical bit-exact across A\u2019s reset (before == after, measured — no pin involved)',
        sha256Text(buildMoodleXml(rebornB.paper)) === shaB,
        'before=' + shaB + ' after=' + sha256Text(buildMoodleXml(rebornB.paper)));
      assert('reset: view state is not content — both cards keep their editing mode across the reset (disclosed choice), and the reborn author card still carries the reset row',
        EDITING_ON.has(name) && EDITING_ON.has(nameB) && !!resetBtnOn(rebornA.cardEl), '');
    }
  } finally {
    for (const nm of [name, nameB]) {
      const pre = nm + '#';
      for (const store of [SESSION_EDITS, MANUAL_OVERRIDES, REMOVED_QUESTIONS,
        ADDED_QUESTIONS, EDITOR_MEDIA, PICTURE_REPLACEMENTS])
        for (const k of Array.from(store.keys()))
          if (k.indexOf(pre) === 0) store.delete(k);
      PAPER_GROUPING.delete(nm);   /* I/J2: both papers leave with their staged rest seed — the next suite opens on a clean slate */
      GROUPING_USER_OFF.delete(nm);
      EDITING_ON.delete(nm);
      STUDENT_VIEW.delete(nm);
      ALLOW_ANYWAY.delete(nm);
    }
    const fiA = FILES.indexOf(fileA);
    if (fiA >= 0) FILES.splice(fiA, 1);
    const fiB = FILES.indexOf(fileB);
    if (fiB >= 0) FILES.splice(fiB, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && (PAPERS[i].file === fileA || PAPERS[i].file === fileB))
        PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ════ D/Round D4 — the per-card expand/collapse control, suite-staged ════
 *  One click opens every QUESTION fold on the card, one more closes them
 *  (reversible, disclosed by the live label). The fresh render auto-opens
 *  the flagged folds (D-18), so the control starts offering "Collapse all
 *  questions" on this fixture. EDIT MODE runs the same two-way leg with a
 *  staged removal: the tombstone fold ("Removed from this export" — no
 *  data-qid) must never be forced open or closed by the control. The
 *  reopen pipeline keeps the expanded state across a plain re-render. */
async function checkFoldsControl(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const seedPaper = paper;
  FILES.push(file);                           /* the live scratchpad, staged */
  PAPERS.push({ file, paper: seedPaper, freshParse: true });
  renderAllCards();
  try {
    const foldsBtnOn = (card) => Array.from(card.querySelectorAll('button'))
      .find((b) => b.textContent === 'Expand all questions' ||
                   b.textContent === 'Collapse all questions');
    const qFolds = (card) => Array.from(card.querySelectorAll('details.q[data-qid]'));
    const tombOn = (card) => Array.from(card.querySelectorAll('details.q'))
      .find((d) => {
        const n = d.querySelector('summary .qname');
        return n && n.textContent === 'Removed from this export';
      });
    /* READ MODE: the fresh render auto-opens every flagged fold — the
     *  whole card starts open, so the control offers Collapse first */
    const c0 = PAPERS[0].cardEl;
    const foldsBtn0 = foldsBtnOn(c0);
    assert('folds: read mode — one fold control on the card; the fresh render auto-opened all three flagged folds, so the label offers "Collapse all questions"',
      !!foldsBtn0 && foldsBtn0.textContent === 'Collapse all questions' &&
        qFolds(c0).length === 3 && qFolds(c0).every((d) => d.open), '');
    foldsBtn0.click();
    assert('folds: one click closes every question fold, and the label flips to "Expand all questions"',
      qFolds(c0).every((d) => !d.open) &&
        foldsBtnOn(c0).textContent === 'Expand all questions', '');
    foldsBtnOn(c0).click();
    assert('folds: a second click opens them all again (reversible, label back to "Collapse all questions")',
      qFolds(c0).every((d) => d.open) &&
        foldsBtnOn(c0).textContent === 'Collapse all questions', '');
    /* EDIT MODE with a staged removal: the tombstone must stay outside
     *  the control's reach (no data-qid — the sieve) */
    EDITING_ON.add(name);
    renderAllCards();
    let c1 = PAPERS[0].cardEl;
    Array.from(c1.querySelector('details.q[data-qid="B2"]').querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question').click();
    await new Promise((r) => setTimeout(r, 20));   /* the removal's rerender macrotask lands */
    c1 = PAPERS[0].cardEl;
    const tomb1 = tombOn(c1);
    assert('folds: edit mode — the removal rendered the tombstone fold closed, and the question folds read live',
      !!tomb1 && tomb1.open === false && !!foldsBtnOn(c1), '');
    foldsBtnOn(c1).click();                       /* collapse-all: every question fold was open */
    assert('folds: edit mode — collapse closes every question fold and leaves the tombstone exactly as it was',
      qFolds(c1).every((d) => !d.open) && tomb1.open === false &&
        foldsBtnOn(c1).textContent === 'Expand all questions', '');
    foldsBtnOn(c1).click();                       /* expand-all past a closed tombstone */
    assert('folds: edit mode — expand opens every question fold (even with the removal staged) and never forces the tombstone open',
      qFolds(c1).every((d) => d.open) && tomb1.open === false, '');
    /* the reopened state survives a plain re-render (D-19 reopen pipeline) */
    renderAllCards();
    const c2 = PAPERS[0].cardEl;
    assert('folds: the expanded state survives a re-render (reopen pipeline), and the control recomputes its label from the live fold states',
      qFolds(c2).every((d) => d.open) &&
        foldsBtnOn(c2).textContent === 'Collapse all questions' &&
        tombOn(c2) && tombOn(c2).open === false, '');
  } finally {
    for (const k of Array.from(REMOVED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) REMOVED_QUESTIONS.delete(k);
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}
/* ════ D/Round D5 — the student surface never shows an author control ════
 *  The never-present contract grows its next member: the ✎ editing toggle
 *  (and with it every author control — the D1 reset row, the D4 fold
 *  control, the editing note) never renders on the student surface; the
 *  exit pair stays one click each way, and the author card behind it keeps
 *  its full row. The toggles are view-only by construction: the model and
 *  its bytes never move (the default pin proves it at both ends). */
async function checkStudentSurfaceToggle(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const seedPaper = paper;
  FILES.push(file);                           /* the live scratchpad, staged */
  PAPERS.push({ file, paper: seedPaper, freshParse: true });
  EDITING_ON.add(name);                       /* staged: editing was on when the user switched */
  renderAllCards();
  try {
    const textsOn = (card) => Array.from(card.querySelectorAll('button'))
      .map((b) => b.textContent);
    const c0 = PAPERS[0].cardEl;
    assert('student-surface: the author card offers the student view with its verbatim label, and the ✎ toggle reads on (staged state, unchanged semantics)',
      textsOn(c0).indexOf('See student view (Moodle)') >= 0 &&
        textsOn(c0).indexOf('\u270E Editing on — click to turn off') >= 0 &&
        textsOn(c0).indexOf('\u21BA Reset this paper') >= 0 &&
        !!c0.querySelector('.editnote') && EDITING_ON.has(name),
      JSON.stringify(textsOn(c0)));
    Array.from(c0.querySelectorAll('button'))
      .find((b) => b.textContent === 'See student view (Moodle)').click();
    const c1 = PAPERS[0].cardEl;
    const t1 = textsOn(c1);
    assert('student-surface: the student surface shows the banner and ONLY the exit button — NO ✎ toggle, NO reset, NO fold control, NO edit note (the never-present contract, next member)',
      !!c1.querySelector('.studentview') &&
        c1.textContent.indexOf('Student view — what a student sees in Moodle') >= 0 &&
        t1.indexOf('Back to author view') >= 0 && t1.length === 1 &&
        !c1.querySelector('.editnote') &&
        !c1.querySelector('.editbar') && !c1.querySelector('[data-edrole]'),
      JSON.stringify(t1));
    assert('student-surface: the staged editing state SURVIVES the surface switch untouched (view-only: no store row was written by either toggle)',
      EDITING_ON.has(name) && STUDENT_VIEW.has(name), '');
    Array.from(c1.querySelectorAll('button'))
      .find((b) => b.textContent === 'Back to author view').click();
    const c2 = PAPERS[0].cardEl;
    const t2 = textsOn(c2);
    assert('student-surface: one click back returns the author card whole — ✎ toggle, reset row, fold control and editing note all present again, exit label back to "See student view (Moodle)"',
      t2.indexOf('See student view (Moodle)') >= 0 &&
        t2.indexOf('\u270E Editing on — click to turn off') >= 0 &&
        t2.indexOf('\u21BA Reset this paper') >= 0 &&
        (t2.indexOf('Expand all questions') >= 0 || t2.indexOf('Collapse all questions') >= 0) &&
        !!c2.querySelector('.editnote') && !STUDENT_VIEW.has(name),
      JSON.stringify(t2));
    assert('student-surface: view-only both ways — the model never moved: the export is the K DEFAULT pin bit-exact',
      sha256Text(buildMoodleXml(PAPERS[0].paper)) === K_PINS.unansweredDefaultSha256,
      'got=' + sha256Text(buildMoodleXml(PAPERS[0].paper)));
  } finally {
    STUDENT_VIEW.delete(name);
    EDITING_ON.delete(name);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ════ E/Round E1 — the quick-add row, suite-staged ════
 *  The user ask (29 Nov): the add buttons "just under the top4 buttons" as
 *  well as at the end. ONE builder renders both rows, so the suite pins the
 *  PARITY (same note, labels, titles), the top row's placement directly
 *  under the card-top controls, the read-mode and student-surface absences
 *  (the D-28/D5 rules, now for both rows), and the mechanism the standing
 *  suites ride: the FIRST ".editadd" in document order is the TOP row's
 *  button — find()-based lookups click the quick-add row and must get
 *  exactly the C2 behaviour (one click, one blank question at the end). */
async function checkQuickAddRows(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  FILES.push(file);                           /* the live scratchpad, staged */
  PAPERS.push({ file, paper, freshParse: true });
  try {
    renderAllCards();
    const textOf = (root) => Array.from(root.querySelectorAll('button')).map((b) => b.textContent);
    const quickRows = (c) => Array.from(c.querySelectorAll('.editrow.quickadd'));
    let c0 = PAPERS[0].cardEl;
    assert('quickadd: read mode stays quiet — no add buttons anywhere, no quick-add row (the D-28 read-mode rule holds for BOTH rows)',
      quickRows(c0).length === 0 &&
        textOf(c0).indexOf('\u271A Add MCQ') < 0 && textOf(c0).indexOf('\u271A Add SAQ / essay') < 0,
      JSON.stringify(textOf(c0)));
    EDITING_ON.add(name);
    renderAllCards();
    c0 = PAPERS[0].cardEl;
    const addqs = Array.from(c0.querySelectorAll('.editrow.addq'));
    const sig = (row) => JSON.stringify({
      note: (row.querySelector('span.note') || { textContent: null }).textContent,
      buttons: Array.from(row.querySelectorAll('button.editadd')).map((b) => [b.textContent, b.title]),
    });
    assert('quickadd: editing on — the quick-add row sits DIRECTLY under the card-top controls, and the bottom row keeps its place at the end (exactly two add rows, top one marked)',
      quickRows(c0).length === 1 && addqs.length === 2 &&
        c0.querySelector('.card-actions').nextElementSibling === quickRows(c0)[0] &&
        !!addqs[0].classList.contains('quickadd') && !addqs[1].classList.contains('quickadd'),
      'rows=' + addqs.length);
    assert('quickadd: the rows are byte-identical affordances — same verbatim note, same labels, same titles (one builder, two mounts)',
      addqs.length === 2 && sig(addqs[0]) === sig(addqs[1]) &&
        JSON.parse(sig(addqs[0])).buttons[0][0] === '\u271A Add MCQ' &&
        JSON.parse(sig(addqs[0])).buttons[1][0] === '\u271A Add SAQ / essay',
      sig(addqs[0]) + ' vs ' + sig(addqs[1]));
    const firstMcq = Array.from(c0.querySelectorAll('button.editadd'))
      .find((b) => b.textContent === '\u271A Add MCQ');
    assert('quickadd: the FIRST ".editadd" in document order IS the quick-add row\u2019s button — the find() contract the standing suites ride',
      !!firstMcq && firstMcq.closest('.editrow.quickadd') === quickRows(c0)[0] &&
        firstMcq.title === addqs[1].querySelectorAll('button.editadd')[0].title,
      '');
    firstMcq.click();
    await new Promise((r) => setTimeout(r, 20));   /* the addition's rerender macrotask lands */
    c0 = PAPERS[0].cardEl;
    const added = PAPERS[0].paper.questions.find((q) => q.sessionAdded);
    assert('quickadd: one click on the TOP row\u2019s \u271A Add MCQ appends the question exactly as the bottom row does — the C2 path unchanged (fold present, chip "added: MCQ-02", audit "MCQ-02 added")',
      !!added && added.id === 'A2' &&
        !!c0.querySelector('details.q[data-qid="A2"]') &&
        Array.from(c0.querySelectorAll('.chip')).some((x) => x.textContent === 'added: MCQ-02') &&
        editsAuditList(PAPERS[0].paper).join('|') === 'MCQ-02 added',
      editsAuditList(PAPERS[0].paper).join('|'));
    STUDENT_VIEW.add(name);
    renderAllCards();
    const sv = PAPERS[0].cardEl;
    assert('quickadd: the student surface never shows EITHER add row (the D5 never-present contract\u2019s E1 member) — and the exit stays the surface\u2019s one button',
      !sv.querySelector('.editrow.quickadd') && !sv.querySelector('button.editadd') &&
        Array.from(sv.querySelectorAll('button')).length === 1,
      JSON.stringify(textOf(sv)));
  } finally {
    STUDENT_VIEW.delete(name);
    EDITING_ON.delete(name);
    for (const k of Array.from(ADDED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ════ E/Round E2 — reorder lifecycle, suite-staged ════
 *  The custom question order through the app's own surfaces: keyboard
 *  (Move up / Move down, real clicks) AND HTML5 drag (real dragstart /
 *  drop events on the grip and the fold), one effective order everywhere
 *  (folds, student view, media manifest, guard, exported names + the new
 *  pin), the tombstone sticky slot under a custom order (a restore returns
 *  the question to ITS position, never the end), additions appending at
 *  the effective end, read-mode RESULT visibility (order + chip stay, the
 *  controls hide), the student surface order with zero new controls (the
 *  D5 never-present contract's E members), marks/flags/guard invariance
 *  under moves, the re-parse replay identity (the store row survives an
 *  independent parse; both bytes pinned), the extended D1 reset (one
 *  click clears the order row and returns the K DEFAULT pin bit-exact)
 *  and the QUESTION_MOVED console records (QUESTION_REMOVED's vocabulary). */
async function checkReorderLifecycle(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  FILES.push(file);                           /* the live scratchpad, staged */
  PAPERS.push({ file, paper, freshParse: true });
  /* the QUESTION_MOVED collector — installed around the two move legs only,
   * pass-through to the real console, restored in the finally even on a
   * mid-suite throw (the aggregate harvest never misses a record). */
  const realLog = console.log;
  const moved = [];
  const collecting = () => console.log !== realLog;
  const startCollect = () => {
    console.log = function () {
      try { realLog.apply(console, arguments); } catch (e) { /* keep the suite alive */ }
      try {
        const s = String(arguments[0] || '');
        if (s.indexOf('QUESTION_MOVED') === 0 || s.indexOf('QUESTION_DROP_REFUSED') === 0)
          moved.push(String(arguments[1] || ''));
      } catch (e) { /* never fail a suite on its own probe */ }
    };
  };
  const stopCollect = () => { console.log = realLog; };
  try {
    renderAllCards();
    const foldOf = (card, qid) => card.querySelector('details.q[data-qid="' + qid + '"]');
    const moveBtn = (fold, label) => Array.from(fold.querySelectorAll('button'))
      .find((b) => b.textContent === label);
    const foldIds = (card) => Array.from(card.querySelectorAll('details.q[data-qid]'))
      .map((d) => d.dataset.qid);
    const nameSeq = (p) => (buildMoodleXml(p).match(/<name><text>([^<]+)<\/text>/g) || [])
      .map((s) => s.replace(/<[^>]+>/g, ''));
    let c0 = PAPERS[0].cardEl;
    assert('reorder: clean slate \u2014 no order/grouping rows for this file (staged UNGROUPED: the J2 rest seed deliberately not applied \u2014 the cross-type move lanes of this suite need the ungrouped baseline; the grouped rest state is E3\u2019s own first row); read mode shows no grip, no move buttons and no custom-order chip; folds sit in the parse\u2019s own order',
      !QUESTION_ORDER.has(name) && !PAPER_GROUPING.has(name) &&
        !c0.querySelector('.grip') && !c0.querySelector('.qhead') &&
        Array.from(c0.querySelectorAll('button')).every((b) =>
          b.textContent !== 'Move up' && b.textContent !== 'Move down') &&
        !Array.from(c0.querySelectorAll('.chip')).some((ch) =>
          ch.textContent.indexOf('question order: custom') === 0) &&
        foldIds(c0).join(',') === 'A1,B1,B2',
      foldIds(c0).join(','));
    EDITING_ON.add(name);
    renderAllCards();
    c0 = PAPERS[0].cardEl;
    const blockersPre = JSON.stringify(exportBlockers(paper).map((b) => [b.id, b.codes]).sort());   /* the guard's rows follow the card's effective order by design — compare id-sorted */
    const flagsPre = JSON.stringify(paper.questions.map((q) => [q.id, q.flags.map((f) => f.code)]));
    const censusPre = JSON.stringify(paper.questions.map((q) =>
      [q.id, q.markingStyle, (q.options || []).map((o) => o.correct)]));
    assert('reorder: edit mode \u2014 every kept fold carries the grip in its summary and both move buttons in its edit bar, and the lane boundaries are VISIBLE (first question\u2019s Move up disabled, last\u2019s Move down disabled)',
      ['A1', 'B1', 'B2'].every((id) => {
        const f = foldOf(c0, id);
        return f && !!f.querySelector('.grip') && !!moveBtn(f, 'Move up') && !!moveBtn(f, 'Move down');
      }) &&
        moveBtn(foldOf(c0, 'A1'), 'Move up').disabled &&
        !moveBtn(foldOf(c0, 'A1'), 'Move down').disabled &&
        !moveBtn(foldOf(c0, 'B2'), 'Move up').disabled &&
        moveBtn(foldOf(c0, 'B2'), 'Move down').disabled,
      '');
    startCollect();
    moveBtn(foldOf(c0, 'A1'), 'Move down').click();
    await new Promise((r) => setTimeout(r, 20));   /* the move's rerender lands */
    c0 = PAPERS[0].cardEl;
    assert('reorder: one Move down on A1 \u2014 the store writes the exact cross-type order B1,A1,B2, the folds follow, the verbatim chip appears, and QUESTION_MOVED logs the button route',
      JSON.stringify(QUESTION_ORDER.get(name)) === JSON.stringify(['B1', 'A1', 'B2']) &&
        foldIds(c0).join(',') === 'B1,A1,B2' &&
        Array.from(c0.querySelectorAll('.chip')).some((ch) =>
          ch.textContent === 'question order: custom \u2014 the preview, the student view and the download all follow your order (\u21BA Reset this paper restores the original order)') &&
        moved.some((m) => m.indexOf('"question":"A1"') >= 0 && m.indexOf('"via":"button"') >= 0),
      JSON.stringify(QUESTION_ORDER.get(name)));
    assert('reorder: the moved export is the pinned FREE-ORDER bytes \u2014 names stamped in the new sequence 001 \u00b7 B01,002 \u00b7 A01,003 \u00b7 B02 (H2: a non-empty order row turns the stamps on), and the audit carries the two verbatim "moved" parts',
      sha256Text(buildMoodleXml(paper)) === E_PINS.reorderFreeSha256 &&
        nameSeq(paper).join(',') === '001 \u00b7 B01,002 \u00b7 A01,003 \u00b7 B02' &&
        editsAuditList(paper).join('|') === 'SAQ-01 moved to position 1|MCQ-01 moved to position 2',
      'sha=' + sha256Text(buildMoodleXml(paper)) + ' names=' + nameSeq(paper).join(',') +
        ' audit=' + editsAuditList(paper).join('|'));
    const shaMoved = sha256Text(buildMoodleXml(paper));
    const replay = await parseDocx(new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE));
    assert('reorder: replay identity \u2014 a SECOND independent parse (fresh paper object) reproduces the SAME bytes while the order row survives the re-parse untouched (both hashes pinned)',
      replay !== paper &&
        sha256Text(buildMoodleXml(replay)) === shaMoved &&
        sha256Text(buildMoodleXml(replay)) === E_PINS.replayOrderSha256,
      'replay=' + sha256Text(buildMoodleXml(replay)));
    /* the HTML5 drag route: B2 drops onto A1 and lands immediately before it */
    const dt = ('DataTransfer' in window) ? new DataTransfer()
      : { setData() {}, getData() { return 'B2'; } };   /* idiom: synthesised drag payloads, live-learned */
    const dstart = new Event('dragstart', { bubbles: true });
    dstart.dataTransfer = dt;
    foldOf(c0, 'B2').querySelector('.grip').dispatchEvent(dstart);
    const ddrop = new Event('drop', { bubbles: true });
    ddrop.dataTransfer = dt;
    foldOf(c0, 'A1').dispatchEvent(ddrop);
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    /* the three flagged folds auto-opened at the fresh render; the D-19
       reopen pipeline keeps them open through BOTH move re-renders */
    assert('reorder: the drag route \u2014 dragstart on B2\u2019s grip plus drop on A1\u2019s fold lands B2 immediately before A1 (store B1,B2,A1, folds follow, QUESTION_MOVED logs the drag route), and the open folds stay open through the re-render',
      JSON.stringify(QUESTION_ORDER.get(name)) === JSON.stringify(['B1', 'B2', 'A1']) &&
        foldIds(c0).join(',') === 'B1,B2,A1' &&
        moveBtn(foldOf(c0, 'B1'), 'Move up').disabled &&
        moveBtn(foldOf(c0, 'A1'), 'Move down').disabled &&
        Array.from(c0.querySelectorAll('details.q[data-qid]')).slice(0, 3).every((d) => d.open) &&
        moved.some((m) => m.indexOf('"via":"drag"') >= 0 && m.indexOf('"question":"B2"') >= 0),
      JSON.stringify(QUESTION_ORDER.get(name)));
    stopCollect();
    assert('reorder: reordering NEVER touches marking \u2014 flags, marking census and the guard\u2019s id/code list are identical before vs after the two kinds of move (the guard\u2019s rows follow the effective order by design, so the id/code list is compared sorted)',
      JSON.stringify(exportBlockers(paper).map((b) => [b.id, b.codes]).sort()) === blockersPre &&
        JSON.stringify(paper.questions.map((q) => [q.id, q.flags.map((f) => f.code)])) === flagsPre &&
        JSON.stringify(paper.questions.map((q) =>
          [q.id, q.markingStyle, (q.options || []).map((o) => o.correct)])) === censusPre,
      '');
    /* tombstone sticky slot: remove B2, then restore — it returns to ITS slot */
    Array.from(foldOf(c0, 'B2').querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question').click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    const tomb2 = Array.from(c0.querySelectorAll('details.q')).find((d) => {
      const n = d.querySelector('summary .qname');
      return n && n.textContent === 'Removed from this export';
    });
    assert('reorder: a removal under a custom order stays slot-honest \u2014 B2 leaves the kept folds and the export (names 001 \u00b7 B01,002 \u00b7 A01), the tombstone lists SAQ-02 with no grip of its own, the guard no longer carries B2, and the audit keeps the removal part INSIDE the walk at B2\u2019s own slot (between B1 and A1 — never appended at the end)',
      !!tomb2 && foldIds(c0).join(',') === 'B1,A1' &&
        nameSeq(paper).join(',') === '001 \u00b7 B01,002 \u00b7 A01' &&
        !!tomb2.querySelector('button[title^="Put SAQ-02 back"]') &&
        !tomb2.querySelector('.grip') &&
        JSON.stringify(exportBlockers(paper)).indexOf('"id":"B2"') < 0 &&
        editsAuditList(paper).join('|') ===
          'SAQ-01 moved to position 1|SAQ-02 removed|MCQ-01 moved to position 2',
      editsAuditList(paper).join('|'));
    tomb2.querySelector('button[title^="Put SAQ-02 back"]').click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('reorder: the restore returns B2 to ITS OWN slot \u2014 B1,B2,A1 again, not the end \u2014 folds and export names included',
      JSON.stringify(QUESTION_ORDER.get(name)) === JSON.stringify(['B1', 'B2', 'A1']) &&
        foldIds(c0).join(',') === 'B1,B2,A1' &&
        nameSeq(paper).join(',') === '001 \u00b7 B01,002 \u00b7 B02,003 \u00b7 A01',
      foldIds(c0).join(','));
    /* additions land at the EFFECTIVE end (C2 placement, composed) */
    Array.from(c0.querySelectorAll('.editrow.quickadd button.editadd'))
      .find((b) => b.textContent === '\u271A Add MCQ').click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('reorder: a question added under a custom order appends at the EFFECTIVE end \u2014 fold order B1,B2,A1,A2, export names 001 \u00b7 B01,002 \u00b7 B02,003 \u00b7 A01,004 \u00b7 A02, and the audit walks the custom sequence (B2 restored: NO removal part, its moved part back in place, the addition last)',
      foldIds(c0).join(',') === 'B1,B2,A1,A2' &&
        nameSeq(paper).join(',') === '001 \u00b7 B01,002 \u00b7 B02,003 \u00b7 A01,004 \u00b7 A02' &&
        editsAuditList(paper).join('|') ===
          'SAQ-01 moved to position 1|SAQ-02 moved to position 2|MCQ-01 moved to position 3|MCQ-02 added',
      editsAuditList(paper).join('|'));
    EDITING_ON.delete(name);
    renderAllCards();
    c0 = PAPERS[0].cardEl;
    assert('reorder: read mode hides BOTH routes (no grip, no move buttons) while the RESULT stays \u2014 folds still in the custom order and the verbatim custom-order chip still on the card',
      !c0.querySelector('.grip') &&
        Array.from(c0.querySelectorAll('button')).every((b) =>
          b.textContent !== 'Move up' && b.textContent !== 'Move down') &&
        foldIds(c0).join(',') === 'B1,B2,A1,A2' &&
        Array.from(c0.querySelectorAll('.chip')).some((ch) =>
          ch.textContent.indexOf('question order: custom') === 0),
      foldIds(c0).join(','));
    STUDENT_VIEW.add(name);
    renderAllCards();
    const sv = PAPERS[0].cardEl;
    assert('reorder: the student surface follows the SAME effective order (essay, essay, MCQ, MCQ \u2014 the class sequence proves it, removal-filtered) and gains NO new control: no grip, no move buttons, no headers, no add row, exactly the one exit button (the D5 never-present contract\u2019s E members)',
      Array.from(sv.querySelectorAll('.sv-q')).map((d) => d.className).join(' | ') ===
        'sv-q sv-essay | sv-q sv-essay | sv-q sv-mcq | sv-q sv-mcq' &&
        !sv.querySelector('.grip') && !sv.querySelector('.qhead') &&
        !sv.querySelector('.editrow') &&
        Array.from(sv.querySelectorAll('button')).length === 1 &&
        Array.from(sv.querySelectorAll('button')).every((b) =>
          b.textContent !== 'Move up' && b.textContent !== 'Move down'),
      JSON.stringify(Array.from(sv.querySelectorAll('.sv-q')).map((d) => d.className)));
    STUDENT_VIEW.delete(name);
    EDITING_ON.add(name);
    renderAllCards();
    Array.from(PAPERS[0].cardEl.querySelectorAll('button'))
      .find((b) => b.textContent === '\u21BA Reset this paper').click();
    let reborn = null;
    for (let i = 0; i < 400 && !reborn; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e0 = PAPERS[0] || {};
      if (e0.paper && e0.paper !== paper && e0.cardEl) reborn = e0;   /* the paper object replaced = the re-parse landed */
    }
    assert('reorder: ONE reset click clears the custom order, discards the addition and rebuilds the card in the .docx order \u2014 and the re-parse RE-SEEDS the I/J2 rest state (the \u2018mcq\u2019 grouping row back, no un-tick marker: reset restores the start state, which since J2 is the grouped default; grouped == natural on this paper, so the export is the standing K DEFAULT pin bit-exact \u2014 the D1 reset, extended and re-proven)',
      !!reborn && !QUESTION_ORDER.has(name) &&
        PAPER_GROUPING.get(name) === 'mcq' && !GROUPING_USER_OFF.has(name) &&
        foldIds(reborn.cardEl).join(',') === 'A1,B1,B2' &&
        !reborn.cardEl.querySelector('details.q[data-qid="A2"]') &&
        editsAuditList(reborn.paper).length === 0 &&
        sha256Text(buildMoodleXml(reborn.paper)) === K_PINS.unansweredDefaultSha256,
      reborn ? foldIds(reborn.cardEl).join(',') : 'poll expired');
  } finally {
    if (collecting()) stopCollect();
    QUESTION_ORDER.delete(name);   /* E-store hygiene: both rows are file-keyed, no '#' prefix to ride the family loops */
    PAPER_GROUPING.delete(name);
    GROUPING_USER_OFF.delete(name);   /* I/J2: the rest-state seed / un-tick marker goes back with the file too */
    STUDENT_VIEW.delete(name);
    EDITING_ON.delete(name);
    ALLOW_ANYWAY.delete(name);
    for (const store of [SESSION_EDITS, MANUAL_OVERRIDES, REMOVED_QUESTIONS,
      ADDED_QUESTIONS, EDITOR_MEDIA, PICTURE_REPLACEMENTS])
      for (const k of Array.from(store.keys()))
        if (k.indexOf(name + '#') === 0) store.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ════ E/Round E3 — the grouping toggle, suite-staged (I/J2 re-authored) ════
 *  I/J2 makes the grouped state the REST state: every freshly loaded paper
 *  enters with the seeded 'mcq' row (applyGroupingDefaults — the same call
 *  the live re-parse makes, staged here right after the push), so the
 *  suite OPENS on the rest row (grouped, headers, chip) with the bytes on
 *  the standing K DEFAULT pin: grouped == natural on this fixture, so the
 *  order-predicated stamp rule (10-writer, I/J2) keeps the names BARE —
 *  the H-era tick-on pin COLLAPSES onto the default bytes and re-mints as
 *  groupedMcqFirst (asserted beside the K pin), while the masked boundary
 *  state keeps the H-era stamped bytes under the new name groupedMasked.
 *  The lifecycle: the deliberate un-tick (the GROUPING_USER_OFF marker,
 *  write disclosed) and its re-tick, Essay / SAQ first = the
 *  groupedEssaysFirst pin (genuinely re-ordered) with flipped headers, the
 *  permuted guardbox, the export-note line and NO free-order row (a
 *  partition writes no QUESTION_ORDER row and no audit parts), the
 *  cross-type drag refusal under grouping (logged, store untouched),
 *  one-click reversibility, a within-section move (the lane shrinks to
 *  the section), the boundary-wins rule (a cross-type free order pinned
 *  to stamped equivalence by the partition; direct store staging of the
 *  E2 state, disclosed), the OFF leg exposing the free order (E2's own
 *  pin, reused — cross-suite coherence), grouped additions landing at
 *  their own section's end, the D4 folds control still working grouped,
 *  the student surface (grouped order, zero new controls) and the
 *  extended D1 reset restoring the GROUPED start state (the re-parse
 *  re-seeds: 'mcq' row back, marker gone) with the K DEFAULT pin. */
async function checkGroupingToggle(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  FILES.push(file);                           /* the live scratchpad, staged */
  PAPERS.push({ file, paper, freshParse: true });
  applyGroupingDefaults(name);   /* I/J2 live-mirror: the rest seed the live load applies — the card enters grouped */
  const realLog = console.log;                /* the collector for the refusal + move records (restored in the finally) */
  const moved = [];
  let collectOn = false;
  const startCollect = () => {
    collectOn = true;
    console.log = function () {
      try { realLog.apply(console, arguments); } catch (e) { /* keep the suite alive */ }
      try {
        const s = String(arguments[0] || '');
        if (s.indexOf('QUESTION_MOVED') === 0 || s.indexOf('QUESTION_DROP_REFUSED') === 0)
          moved.push(String(arguments[1] || ''));
      } catch (e) { /* never fail a suite on its own probe */ }
    };
  };
  const stopCollect = () => { collectOn = false; console.log = realLog; };
  try {
    renderAllCards();
    const foldOf = (card, qid) => card.querySelector('details.q[data-qid="' + qid + '"]');
    const foldIds = (card) => Array.from(card.querySelectorAll('details.q[data-qid]'))
      .map((d) => d.dataset.qid);
    const nameSeq = (p) => (buildMoodleXml(p).match(/<name><text>([^<]+)<\/text>/g) || [])
      .map((s) => s.replace(/<[^>]+>/g, ''));
    /* V2 re-point: the QOG fold moved HOME \u2014 cards mount no details.qgroup
     *  any more, so this helper resolves the LIVE settings-side block by
     *  this row\u2019s one staged file name (re-queried on every call: a rebuilt
     *  host is always the one found, stale card nodes are never consulted).
     *  The card argument stays so every call site keeps its shape. */
    const qgroupOn = (card) => document.querySelector(
      '#settings-grouping div.qgroup-per[data-file="' + name + '"] details.qgroup');
    const headsOn = (card) => Array.from(card.querySelectorAll('.qhead')).map((h) => h.textContent);
    const groupBox = () => Array.from(PAPERS[0].cardEl.querySelectorAll('.chip'))
      .find((ch) => ch.textContent.indexOf('question groups: on') === 0);
    const isMcq = (id) => paper.questions.find((x) => x.id === id).type === 'multichoice';
    let c0 = PAPERS[0].cardEl;
    const blockersPre = exportBlockers(paper).map((b) => b.id);
    assert('grouping: I/J2 REST STATE \u2014 every freshly loaded paper ENTERS grouped (the staged seed, the same call the live re-parse makes): the \u2018mcq\u2019 row with no un-tick marker and no order row, headers in the grouped order, the verbatim groups chip, folds in the parse\u2019s own sequence (grouped MCQs-first IS the .docx order here), the paper object itself (an overlay, never a re-parse), EMPTY audit \u2014 and the bytes stay the standing K DEFAULT pin: grouped == natural, so the order-predicated stamp rule (I/J2) keeps the names BARE',
      PAPER_GROUPING.get(name) === 'mcq' && !GROUPING_USER_OFF.has(name) &&
        !QUESTION_ORDER.has(name) &&
        headsOn(c0).join('|') === 'MCQ questions (1)|Essay / SAQ questions (2)' &&
        editsAuditList(paper).length === 0 &&
        foldIds(c0).join(',') === 'A1,B1,B2' &&
        !!groupBox() && groupBox().textContent === 'question groups: on \u2014 MCQ questions first' &&
        PAPERS[0].paper === paper &&
        nameSeq(paper).join(',') === 'A01,B01,B02' &&
        sha256Text(buildMoodleXml(paper)) === K_PINS.unansweredDefaultSha256,
      headsOn(c0).join(';'));
    assert('grouping: the controls surface in READ mode exactly where the user looks for settings \u2014 the settings panel\u2019s own block for this paper (the V2 moved-home fold, data-file keyed; cards mount none) with the verbatim summary, the checkbox TICKED at rest (I/J2: the default is on), the MCQs-first radio the checked one, BOTH radios enabled, and the plain-English hint',
      !!qgroupOn(c0) &&
        qgroupOn(c0).querySelector('summary').textContent === 'Question order and grouping' &&
        qgroupOn(c0).querySelector('input[type=checkbox]').checked &&
        Array.from(qgroupOn(c0).querySelectorAll('input[type=radio]')).length === 2 &&
        Array.from(qgroupOn(c0).querySelectorAll('input[type=radio]')).every((r) => !r.disabled) &&
        Array.from(qgroupOn(c0).querySelectorAll('input[type=radio]'))
          .find((r) => r.checked).value === 'mcq' &&
        qgroupOn(c0).querySelector('.hint').textContent.indexOf('When off, the paper keeps its own question order.') === 0 &&
        qgroupOn(c0).textContent.indexOf('Separate MCQ questions from essay / SAQ questions (two sections in the preview and the download)') >= 0,
      JSON.stringify(headsOn(c0)));
    qgroupOn(c0).querySelector('summary').click();   /* open the fold the user way — the open state is a stored VIEW row */
    const cbChange = () => qgroupOn(PAPERS[0].cardEl)
      .querySelector('input[type=checkbox]').click();
    cbChange();   /* OFF — the deliberate un-tick: the paper leaves the rest state (I/J2 marker) */
    await new Promise((r) => setTimeout(r, 20));   /* the toggle's re-render macrotask */
    const offMarker = GROUPING_USER_OFF.has(name);   /* captured at the OFF moment, asserted once the roundtrip closes */
    const offHeads = headsOn(PAPERS[0].cardEl).length === 0 && !groupBox();
    const offBytes = sha256Text(buildMoodleXml(paper));
    cbChange();   /* back ON — the deliberate re-tick ends the un-tick */
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('grouping: the un-tick / re-tick roundtrip against the I/J2 rest seed \u2014 un-ticking leaves the rest state DELIBERATELY (the GROUPING_USER_OFF marker written, headers and groups chip gone, radios disabled again; no order row exists, so OFF is exactly the parse\u2019s own order and the bare default bytes, the K pin), and the re-tick ends the un-tick (marker gone, \u2018mcq\u2019 row back, headers/chip back, radios enabled, the fold stays OPEN across both re-renders) with the bytes the re-minted groupedMcqFirst pin BESIDE the K DEFAULT pin: grouped == natural, so the order-predicated rule renders the H trio\u2019s collapse (tick-on, re-tick and back-to-MCQ are these bytes now; only the masked boundary keeps the stamped ones)',
      offMarker && offHeads &&
        offBytes === K_PINS.unansweredDefaultSha256 &&
        PAPER_GROUPING.get(name) === 'mcq' && !GROUPING_USER_OFF.has(name) &&
        headsOn(c0).join('|') === 'MCQ questions (1)|Essay / SAQ questions (2)' &&
        !!groupBox() && groupBox().textContent === 'question groups: on \u2014 MCQ questions first' &&
        PAPERS[0].paper === paper &&
        qgroupOn(c0).open &&
        Array.from(qgroupOn(c0).querySelectorAll('input[type=radio]')).every((r) => !r.disabled) &&
        foldIds(c0).join(',') === 'A1,B1,B2' &&
        editsAuditList(paper).length === 0 &&
        nameSeq(paper).join(',') === 'A01,B01,B02' &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.groupedMcqFirstSha256 &&
        E_PINS.groupedMcqFirstSha256 === K_PINS.unansweredDefaultSha256,
      headsOn(c0).join('|'));
    Array.from(qgroupOn(c0).querySelectorAll('input[type=radio]'))
      .find((r) => r.value === 'essay').click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    const idsNow = exportBlockers(paper).map((b) => b.id);
    assert('grouping: Essay / SAQ first \u2014 the SECOND section runs first in every export-describing surface: folds B1,B2,A1, headers flip, the chip flips, the download guard lists the essay blockers first, the export-note line carries the verbatim order, and the bytes are the groupedEssaysFirst pin; NO free-order row exists (a partition is not a move) and the audit stays empty',
      PAPER_GROUPING.get(name) === 'essay' &&
        foldIds(c0).join(',') === 'B1,B2,A1' &&
        headsOn(c0).join('|') === 'Essay / SAQ questions (2)|MCQ questions (1)' &&
        !!groupBox() && groupBox().textContent === 'question groups: on \u2014 Essay / SAQ questions first' &&
        JSON.stringify(idsNow) === JSON.stringify(
          blockersPre.filter((id) => !isMcq(id)).concat(blockersPre.filter(isMcq))) &&
        Array.from(c0.querySelectorAll('p.export-note')).some((p) =>
          p.textContent === 'Question order in this export: two sections \u2014 Essay / SAQ questions (2) first, then MCQ questions (1). Session-only: \u21BA Reset this paper restores the original order.') &&
        nameSeq(paper).join(',') === '001 \u00b7 B01,002 \u00b7 B02,003 \u00b7 A01' &&
        !QUESTION_ORDER.has(name) &&
        editsAuditList(paper).length === 0 &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.groupedEssaysFirstSha256,
      'headers=' + headsOn(c0).join('|') + ' sha=' + sha256Text(buildMoodleXml(paper)));
    /* the cross-type drag: refused under grouping, logged, state untouched */
    EDITING_ON.add(name);
    renderAllCards();
    c0 = PAPERS[0].cardEl;
    startCollect();
    const dt = ('DataTransfer' in window) ? new DataTransfer()
      : { setData() {}, getData() { return 'B1'; } };
    const dstart = new Event('dragstart', { bubbles: true });
    dstart.dataTransfer = dt;
    foldOf(c0, 'B1').querySelector('.grip').dispatchEvent(dstart);
    const ddrop = new Event('drop', { bubbles: true });
    ddrop.dataTransfer = dt;
    foldOf(c0, 'A1').dispatchEvent(ddrop);
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('grouping: a CROSS-TYPE drag is refused while sections rule \u2014 B1 onto A1 logs QUESTION_DROP_REFUSED with the plain-English why, writes NO order row, keeps the folds exactly as grouped, and clears the in-flight drag state',
      moved.some((m) => m.indexOf('\u2014 move inside the section or turn grouping off') >= 0 &&
          m.indexOf('"question":"B1"') >= 0 && m.indexOf('"target":"A1"') >= 0) &&
        !QUESTION_ORDER.has(name) &&
        foldIds(c0).join(',') === 'B1,B2,A1' &&
        QUESTION_DRAGGING === null,
      JSON.stringify(moved));
    Array.from(qgroupOn(c0).querySelectorAll('input[type=radio]'))
      .find((r) => r.value === 'mcq').click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('grouping: one click back to MCQ-first \u2014 instant and reversible, headers and chip flip back (grouping stays ON; no order row exists), and the bytes return to the re-minted groupedMcqFirst pin, which on this fixture ARE the bare default bytes: grouped == natural, so the I/J2 order-predicated rule keeps the names BARE while grouping is on \u2014 the H-era stamped trio\u2019s collapse (J2-grouping re-mint), asserted BESIDE the K DEFAULT pin',
      PAPER_GROUPING.get(name) === 'mcq' &&
        foldIds(c0).join(',') === 'A1,B1,B2' &&
        headsOn(c0).join('|') === 'MCQ questions (1)|Essay / SAQ questions (2)' &&
        groupBox().textContent === 'question groups: on \u2014 MCQ questions first' &&
        nameSeq(paper).join(',') === 'A01,B01,B02' &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.groupedMcqFirstSha256 &&
        E_PINS.groupedMcqFirstSha256 === K_PINS.unansweredDefaultSha256,
      headsOn(c0).join('|'));
    const moveBtn = (fold, label) => Array.from(fold.querySelectorAll('button'))
      .find((b) => b.textContent === label);
    moveBtn(foldOf(c0, 'B2'), 'Move up').click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('grouping: a move inside the section \u2014 Move up on B2 swaps only within its OWN type (store A1,B2,B1; folds follow, export names stamp into place: 001 \u00b7 A01,002 \u00b7 B02,003 \u00b7 B01; the groupedWithinMove pin) \u2014 QUESTION_MOVED logs the button route, BOTH displaced questions get their verbatim audit parts, and B2\u2019s Move up turns VISIBLE-disabled at the section top',
      JSON.stringify(QUESTION_ORDER.get(name)) === JSON.stringify(['A1', 'B2', 'B1']) &&
        foldIds(c0).join(',') === 'A1,B2,B1' &&
        nameSeq(paper).join(',') === '001 \u00b7 A01,002 \u00b7 B02,003 \u00b7 B01' &&
        editsAuditList(paper).join('|') === 'SAQ-02 moved to position 2|SAQ-01 moved to position 3' &&
        moveBtn(foldOf(c0, 'B2'), 'Move up').disabled &&
        !moveBtn(foldOf(c0, 'B1'), 'Move up').disabled &&
        moved.some((m) => m.indexOf('"question":"B2"') >= 0 && m.indexOf('"via":"button"') >= 0) &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.groupedWithinMoveSha256,
      'store=' + JSON.stringify(QUESTION_ORDER.get(name)) + ' audit=' + editsAuditList(paper).join('|'));
    stopCollect();
    /* boundary wins: the E2 free-order state, staged directly (the same
       state Move-down produces — disclosed), hidden by the boundary */
    QUESTION_ORDER.set(name, ['B1', 'A1', 'B2']);
    renderAllCards();   /* the staged row reaches the surfaces the same way a click does */
    c0 = PAPERS[0].cardEl;
    assert('grouping: the BOUNDARY beats the free order \u2014 with the cross-type order B1,A1,B2 active but grouping MCQs-first, the export runs A1 first again: the groupedMasked pin bytes (the FREE-ROW stamps render the exported A1,B1,B2 \u2014 the H-era groupedMcqFirst hash, kept byte-identical under its new J2-grouping name as the trio SPLIT: only this masked state still carries them), while chip and audit STILL report the custom order and its verbatim moved parts (an order may be set but masked; the audit never lies)',
      foldIds(c0).join(',') === 'A1,B1,B2' &&
        Array.from(c0.querySelectorAll('.chip')).some((ch) =>
          ch.textContent.indexOf('question order: custom') === 0) &&
        editsAuditList(paper).join('|') === 'SAQ-01 moved to position 1|MCQ-01 moved to position 2' &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.groupedMaskedSha256,
      'folds=' + foldIds(c0).join(','));
    cbChange();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('grouping: unticking EXPOSES the free order \u2014 grouping OFF with the custom order still set runs B1,A1,B2: headers gone, groups chip gone, the custom-order chip stays, BOTH radios go disabled again, the grouped export-note line disappears, the I/J2 un-tick marker is written (a later re-parse must NOT re-seed this paper), and the bytes are E2\u2019s own reorderFree pin (cross-suite coherence: OFF means \u201Cthe paper keeps its own order\u201D only when none was made)',
      !PAPER_GROUPING.has(name) && GROUPING_USER_OFF.has(name) &&
        headsOn(c0).length === 0 && !groupBox() &&
        foldIds(c0).join(',') === 'B1,A1,B2' &&
        Array.from(c0.querySelectorAll('.chip')).some((ch) =>
          ch.textContent.indexOf('question order: custom') === 0) &&
        Array.from(qgroupOn(c0).querySelectorAll('input[type=radio]')).every((r) => r.disabled) &&
        !Array.from(c0.querySelectorAll('p.export-note')).some((p) =>
          p.textContent.indexOf('Question order in this export: two sections') === 0) &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.reorderFreeSha256,
      'folds=' + foldIds(c0).join(','));
    /* grouped additions land at their OWN section's end — with Essay / SAQ
       running first, a new essay must NOT land after the MCQ section */
    cbChange();
    await new Promise((r) => setTimeout(r, 20));
    Array.from(qgroupOn(PAPERS[0].cardEl).querySelectorAll('input[type=radio]'))
      .find((r) => r.value === 'essay').click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    const addRows = Array.from(c0.querySelectorAll('.editrow.addq'));
    assert('grouping: the add rows tell the truth under grouping \u2014 BOTH mounts swap to the verbatim section note and the verbatim section title tails (one builder, still identical by construction)',
      addRows.length === 2 &&
        addRows.every((row) => row.querySelector('span.note').textContent ===
          'Add a question (appended at the end of its section):') &&
        addRows.every((row) => {
          const saq = Array.from(row.querySelectorAll('button.editadd'))
            .find((b) => b.textContent === '\u271A Add SAQ / essay');
          return !!saq && saq.title.indexOf('at the end of this paper\u2019s essay section') >= 0;
        }),
      JSON.stringify(addRows.map((r) => !!r.querySelector('span.note'))));
    Array.from(addRows[0].querySelectorAll('button.editadd'))
      .find((b) => b.textContent === '\u271A Add SAQ / essay').click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('grouping: a question added under grouping lands at ITS OWN section\u2019s end, never the paper\u2019s \u2014 the new SAQ-03 runs before the MCQ section (folds B1,B2,B3,A1), the headers RECOUNT on the spot (Essay 3, MCQ 1), export names run 001 \u00b7 B01,002 \u00b7 B02,003 \u00b7 B03,004 \u00b7 A01, and the audit weaves the addition part into the order sequence',
      foldIds(c0).join(',') === 'B1,B2,B3,A1' &&
        headsOn(c0).join('|') === 'Essay / SAQ questions (3)|MCQ questions (1)' &&
        nameSeq(paper).join(',') === '001 \u00b7 B01,002 \u00b7 B02,003 \u00b7 B03,004 \u00b7 A01' &&
        editsAuditList(paper).join('|') ===
          'SAQ-01 moved to position 1|MCQ-01 moved to position 2|SAQ-03 added',
      editsAuditList(paper).join('|'));
    let foldBtn = Array.from(c0.querySelectorAll('button'))
      .find((b) => b.textContent === 'Expand all questions' || b.textContent === 'Collapse all questions');
    foldBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    foldBtn = Array.from(c0.querySelectorAll('button'))
      .find((b) => b.textContent === 'Expand all questions' || b.textContent === 'Collapse all questions');
    if (foldBtn.textContent === 'Expand all questions') foldBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    c0 = PAPERS[0].cardEl;
    assert('grouping: the D4 folds control still works on a grouped card \u2014 one click ends with every question fold open, headers and all',
      Array.from(c0.querySelectorAll('details.q[data-qid]')).every((d) => d.open) &&
        foldIds(c0).join(',') === 'B1,B2,B3,A1',
      foldIds(c0).join(','));
    STUDENT_VIEW.add(name);
    renderAllCards();
    const sv = PAPERS[0].cardEl;
    assert('grouping: the student surface carries the grouped ORDER (essay, essay, essay, then MCQ \u2014 the class sequence proves it) and NOTHING author-side \u2014 no headers, no controls fold, no add rows, no grip, no move buttons, exactly the one exit button (the D5 never-present contract\u2019s E members)',
      Array.from(sv.querySelectorAll('.sv-q')).map((d) => d.className).join(' | ') ===
        'sv-q sv-essay | sv-q sv-essay | sv-q sv-essay | sv-q sv-mcq' &&
        !sv.querySelector('.qhead') && !sv.querySelector('details.qgroup') &&
        !sv.querySelector('.editrow') && !sv.querySelector('.grip') &&
        Array.from(sv.querySelectorAll('button')).length === 1 &&
        Array.from(sv.querySelectorAll('button')).every((b) =>
          b.textContent !== 'Move up' && b.textContent !== 'Move down'),
      JSON.stringify(Array.from(sv.querySelectorAll('.sv-q')).map((d) => d.className)));
    STUDENT_VIEW.delete(name);
    EDITING_ON.delete(name);
    renderAllCards();
    Array.from(PAPERS[0].cardEl.querySelectorAll('button'))
      .find((b) => b.textContent === '\u21BA Reset this paper').click();
    let reborn = null;
    for (let i = 0; i < 400 && !reborn; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e0 = PAPERS[0] || {};
      if (e0.paper && e0.paper !== paper && e0.cardEl) reborn = e0;
    }
    assert('grouping: ONE reset click restores the I/J2 START state \u2014 the order row and the addition gone, audit empty, and the re-parse RE-SEEDS the rest grouping: \u2018mcq\u2019 row back, un-tick marker gone, headers and groups chip back on the reborn card, checkbox TICKED with enabled radios, folds in the .docx order, and the standing K DEFAULT pin bit-exact (D1 extended, re-proven: reset restores the grouped default)',
      !!reborn && !QUESTION_ORDER.has(name) &&
        PAPER_GROUPING.get(name) === 'mcq' && !GROUPING_USER_OFF.has(name) &&
        foldIds(reborn.cardEl).join(',') === 'A1,B1,B2' &&
        headsOn(reborn.cardEl).join('|') === 'MCQ questions (1)|Essay / SAQ questions (2)' &&
        !Array.from(reborn.cardEl.querySelectorAll('.chip')).some((ch) =>
          ch.textContent.indexOf('question order: custom') === 0) &&
        Array.from(reborn.cardEl.querySelectorAll('.chip')).some((ch) =>
          ch.textContent.indexOf('question groups: on') === 0) &&
        qgroupOn(reborn.cardEl).querySelector('input[type=checkbox]').checked &&
        editsAuditList(reborn.paper).length === 0 &&
        sha256Text(buildMoodleXml(reborn.paper)) === K_PINS.unansweredDefaultSha256,
      reborn ? foldIds(reborn.cardEl).join(',') : 'poll expired');
  } finally {
    if (collectOn) stopCollect();
    QUESTION_ORDER.delete(name);   /* E-store hygiene: both rows are file-keyed, no '#' prefix to ride the family loops */
    PAPER_GROUPING.delete(name);
    GROUPING_USER_OFF.delete(name);   /* I/J2: the rest seed / un-tick marker goes back with the file too */
    QGROUP_OPEN.delete(name);
    STUDENT_VIEW.delete(name);
    EDITING_ON.delete(name);
    ALLOW_ANYWAY.delete(name);
    for (const store of [SESSION_EDITS, MANUAL_OVERRIDES, REMOVED_QUESTIONS,
      ADDED_QUESTIONS, EDITOR_MEDIA, PICTURE_REPLACEMENTS])
      for (const k of Array.from(store.keys()))
        if (k.indexOf(name + '#') === 0) store.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ════ E/Round E4 — the order composite, suite-staged ════
 *  Everything at once on paper A, every piece through its real surface,
 *  one export at the end: an added question, a typed answer, a manual
 *  tick, a removal, a free-order move past the tombstone's sticky slot,
 *  and the grouping overlay — then the download guard's byte identity
 *  (the orderComposite pin) and the EXACT woven audit string. Then the
 *  two-paper discipline: paper B (synthetic-marks) carries its own
 *  removal plus its own order row, and ONE reset on A clears every A
 *  row while B's overlays survive B's re-parse with byte-identical
 *  output (the E rows replay like REMOVED_QUESTIONS always did). */
async function checkOrderComposite(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const preA = name + '#';
  const fileA = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const fileB = new File([SELFTEST_BYTES['synthetic-marks']], 'synthetic-marks.docx');
  const nameB = fileB.name;
  const preB = nameB + '#';
  const paperB = await parseDocx(fileB);
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: true }));
  const idsB = paperB.questions.map((q) => q.id);
  const qB = paperB.questions.find((q) => q.type === 'multichoice') || paperB.questions[0];
  const shaB0 = sha256Text(buildMoodleXml(paperB));   /* B’s pristine parse — the isolation leg’s zero mark */
  FILES.push(fileA, fileB);
  PAPERS.push({ file: fileA, paper, freshParse: true },
              { file: fileB, paper: paperB, freshParse: true });
  EDITING_ON.add(name);
  EDITING_ON.add(nameB);
  try {
    renderAllCards();
    const foldOf = (card, qid) => card.querySelector('details.q[data-qid="' + qid + '"]');
    const foldIds = (card) => Array.from(card.querySelectorAll('details.q[data-qid]'))
      .map((d) => d.dataset.qid);
    const nameSeq = (p) => (buildMoodleXml(p).match(/<name><text>([^<]+)<\/text>/g) || [])
      .map((s) => s.replace(/<[^>]+>/g, ''));
    const headsOn = (card) => Array.from(card.querySelectorAll('.qhead')).map((h) => h.textContent);
    const findBtn = (card, label) => Array.from(card.querySelectorAll('button'))
      .find((b) => b.textContent === label);
    let cA = PAPERS[0].cardEl;
    assert('composite: the two-paper stage is live and clean \u2014 both cards render, A\u2019s audit is empty, and neither paper owns an order or grouping row yet (staged UNGROUPED: the J2 rest seed deliberately not applied \u2014 this suite\u2019s cross-type move and Essay-first overlay are USER actions atop the paper\u2019s own order; the resting default is E3\u2019s own first row)',
      !!cA && !!PAPERS[1].cardEl &&
        editsAuditList(paper).length === 0 &&
        editsAuditList(paperB).length === 0 &&
        !QUESTION_ORDER.has(name) && !PAPER_GROUPING.has(name) &&
        !REMOVED_QUESTIONS.has(preB + qB.id),
      JSON.stringify({ a: !!cA, b: !!PAPERS[1].cardEl }));
    /* paper B builds its own E state first: a removal through its real
       surface, then its own order row (staged directly — the same array a
       drag would write, disclosed; removed ids ride their sticky slot) */
    Array.from(PAPERS[1].cardEl.querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question' && b.closest('details.q')
        && b.closest('details.q').dataset.qid === qB.id).click();
    await new Promise((r) => setTimeout(r, 20));
    const orderB = idsB.slice(1).concat(idsB[0]);   /* a one-slot rotation — B’s own custom order */
    QUESTION_ORDER.set(nameB, orderB);
    renderAllCards();
    const shaB2 = sha256Text(buildMoodleXml(paperB));
    assert('composite: paper B carries its own live E state \u2014 its removal through its own card plus its own order row CHANGED its bytes (the isolation leg\u2019s before-state, measured)',
      REMOVED_QUESTIONS.has(preB + qB.id) &&
        JSON.stringify(QUESTION_ORDER.get(nameB)) === JSON.stringify(orderB) &&
        shaB2 !== shaB0 &&
        !PAPERS[1].cardEl.querySelector('details.q[data-qid="' + qB.id + '"]'),
      'shaB2=' + shaB2.slice(0, 12));
    cA = PAPERS[0].cardEl;
    /* paper A's composite — every piece through its real surface */
    Array.from(cA.querySelectorAll('.editrow.quickadd button.editadd'))
      .find((b) => b.textContent === '\u271A Add MCQ').click();          /* an added question */
    await new Promise((r) => setTimeout(r, 20));
    cA = PAPERS[0].cardEl;
    const rgA = foldOf(cA, 'B1').querySelector('[data-edrole="grader"]');  /* a typed answer */
    rgA.textContent = 'Typed in the composite round.';
    fire(rgA, 'input'); fire(rgA, 'blur');
    foldOf(cA, 'A1').querySelectorAll('.mark-input')[1].click();          /* a manual tick */
    await new Promise((r) => setTimeout(r, 20));
    cA = PAPERS[0].cardEl;
    Array.from(foldOf(cA, 'B2').querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question').click();  /* a removal */
    await new Promise((r) => setTimeout(r, 20));
    cA = PAPERS[0].cardEl;
    assert('composite: four families staged, model order intact \u2014 the audit reads exactly the D1-era weave (no order parts yet), and no QUESTION_ORDER row exists',
      !QUESTION_ORDER.has(name) &&
        editsAuditList(paper).join('|') ===
          'MCQ-01 manual marks: option 2|SAQ-01 typed answer|SAQ-02 removed|MCQ-02 added',
      editsAuditList(paper).join('|'));
    Array.from(foldOf(cA, 'A1').querySelectorAll('button'))
      .find((b) => b.textContent === 'Move down').click();               /* a free-order move past the tombstone slot */
    await new Promise((r) => setTimeout(r, 20));
    cA = PAPERS[0].cardEl;
    const cbTick = () => document.querySelector(
      '#settings-grouping div.qgroup-per[data-file="' + name + '"] details.qgroup input[type=checkbox]').click();
    /* V2 re-point: the fold lives in the settings home now \u2014 the row\u2019s own file key
       resolves paper A\u2019s block (cards mount none). */
    cbTick();                                                            /* grouping on (MCQs-first default) */
    await new Promise((r) => setTimeout(r, 20));
    cA = PAPERS[0].cardEl;
    Array.from(document.querySelectorAll(
      '#settings-grouping div.qgroup-per[data-file="' + name + '"] details.qgroup input[type=radio]'))
      .find((r) => r.value === 'essay').click();                        /* Essay / SAQ first */
    await new Promise((r) => setTimeout(r, 20));
    cA = PAPERS[0].cardEl;
    assert('composite: the whole weave is live on the card \u2014 the stored order keeps the tombstone in ITS slot (B1,A1,B2,A2), the grouping overlay runs Essay first with recounted headers, both E chips sit beside the four hand-edit chips, and the folds read B1,A1,A2',
      JSON.stringify(QUESTION_ORDER.get(name)) === JSON.stringify(['B1', 'A1', 'B2', 'A2']) &&
        PAPER_GROUPING.get(name) === 'essay' &&
        foldIds(cA).join(',') === 'B1,A1,A2' &&
        headsOn(cA).join('|') === 'Essay / SAQ questions (1)|MCQ questions (2)' &&
        Array.from(cA.querySelectorAll('.chip')).some((ch) =>
          ch.textContent.indexOf('question order: custom') === 0) &&
        Array.from(cA.querySelectorAll('.chip')).some((ch) =>
          ch.textContent.indexOf('question groups: on \u2014 Essay / SAQ questions first') === 0),
      'folds=' + foldIds(cA).join(','));
    assert('composite: the ONE export — names 001 \u00b7 B01,002 \u00b7 A01,003 \u00b7 A02, the EXACT woven audit string (typed answer + moved part, manual marks + moved part, removal in its slot, addition at its section-composed end), and the bytes are the orderComposite pin',
      nameSeq(paper).join(',') === '001 \u00b7 B01,002 \u00b7 A01,003 \u00b7 A02' &&
        editsAuditList(paper).join('|') ===
          'SAQ-01 typed answer \u00b7 moved to position 1|MCQ-01 manual marks: option 2 \u00b7 moved to position 2|SAQ-02 removed|MCQ-02 added' &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.orderCompositeSha256,
      'sha=' + sha256Text(buildMoodleXml(paper)) + ' audit=' + editsAuditList(paper).join('|'));
    STUDENT_VIEW.add(name);
    renderAllCards();
    const svA = PAPERS[0].cardEl;
    assert('composite: the student preview mirrors the composite export \u2014 essay first, then the two MCQs, exactly the sequence the download carries',
      Array.from(svA.querySelectorAll('.sv-q')).map((d) => d.className).join(' | ') ===
        'sv-q sv-essay | sv-q sv-mcq | sv-q sv-mcq',
      JSON.stringify(Array.from(svA.querySelectorAll('.sv-q')).map((d) => d.className)));
    STUDENT_VIEW.delete(name);
    renderAllCards();
    /* THE reset — on A's card only */
    Array.from(PAPERS[0].cardEl.querySelectorAll('button'))
      .find((b) => b.textContent === '\u21BA Reset this paper').click();
    let rebornA = null, rebornB = null;
    for (let i = 0; i < 400 && !(rebornA && rebornB); i++) {
      await new Promise((r) => setTimeout(r, 10));
      const eA = PAPERS[0] || {}, eB = PAPERS[1] || {};
      if (eA.paper && eA.paper !== paper && eA.cardEl) rebornA = eA;
      if (eB.paper && eB.paper !== paperB && eB.cardEl) rebornB = eB;
    }
    assert('composite: ONE reset on A clears A\u2019s whole composite \u2014 the six families AND the order row, empty audit, folds back to the .docx order, and the I/J2 rest seed re-applies with the re-parse (\u2018mcq\u2019 row back, no un-tick marker: reset restores the grouped start state), so A\u2019s bytes are the standing K DEFAULT pin bit-exact',
      !!rebornA && !!rebornB &&
        !QUESTION_ORDER.has(name) &&
        PAPER_GROUPING.get(name) === 'mcq' && !GROUPING_USER_OFF.has(name) &&
        !REMOVED_QUESTIONS.has(preA + 'B2') && !MANUAL_OVERRIDES.has(preA + 'A1') &&
        !ADDED_QUESTIONS.has(preA + 'A2') && !SESSION_EDITS.has(preA + 'B1') &&
        editsAuditList(rebornA.paper).length === 0 &&
        foldIds(rebornA.cardEl).join(',') === 'A1,B1,B2' &&
        sha256Text(buildMoodleXml(rebornA.paper)) === K_PINS.unansweredDefaultSha256,
      rebornA ? foldIds(rebornA.cardEl).join(',') : 'poll expired');
    assert('composite: paper B SURVIVED A\u2019s reset byte-for-byte \u2014 its removal row and its own order row replay across B\u2019s re-parse (REMOVED_QUESTIONS\u2019 old discipline, now the E rows\u2019 too), and the I/J2 rest seed correctly SKIPS it: B carries its own user order row, so no grouping row is seeded for B (a moved paper is not at rest), its tombstone is back on the reborn card, and its measured bytes are unchanged (before == after)',
      REMOVED_QUESTIONS.has(preB + qB.id) &&
        JSON.stringify(QUESTION_ORDER.get(nameB)) === JSON.stringify(orderB) &&
        !PAPER_GROUPING.has(nameB) &&
        !rebornB.cardEl.querySelector('details.q[data-qid="' + qB.id + '"]') &&
        sha256Text(buildMoodleXml(rebornB.paper)) === shaB2,
      'shaB-reborn=' + sha256Text(buildMoodleXml(rebornB.paper)).slice(0, 12) +
        ' expected=' + shaB2.slice(0, 12));
  } finally {
    QUESTION_ORDER.delete(name);
    PAPER_GROUPING.delete(name);
    GROUPING_USER_OFF.delete(name);   /* I/J2: the rest seed / un-tick marker is file-keyed — back with the file */
    QGROUP_OPEN.delete(name);
    QUESTION_ORDER.delete(nameB);
    PAPER_GROUPING.delete(nameB);
    GROUPING_USER_OFF.delete(nameB);
    QGROUP_OPEN.delete(nameB);
    STUDENT_VIEW.delete(name);
    STUDENT_VIEW.delete(nameB);
    EDITING_ON.delete(name);
    EDITING_ON.delete(nameB);
    ALLOW_ANYWAY.delete(name);
    ALLOW_ANYWAY.delete(nameB);
    for (const nm of [name, nameB])
      for (const store of [SESSION_EDITS, MANUAL_OVERRIDES, REMOVED_QUESTIONS,
        ADDED_QUESTIONS, EDITOR_MEDIA, PICTURE_REPLACEMENTS])
        for (const k of Array.from(store.keys()))
          if (k.indexOf(nm + '#') === 0) store.delete(k);
    for (const f of [fileA, fileB]) {
      const fi = FILES.indexOf(f);
      if (fi >= 0) FILES.splice(fi, 1);
    }
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && (PAPERS[i].file === fileA || PAPERS[i].file === fileB))
        PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ════ H/order-stamps — the Moodle import drill, suite-staged ════
 *  Round H makes the export survive a real Moodle import: H1 moves each
 *  section's category block immediately before that section's first
 *  exported question (Moodle binds a question to the category that
 *  precedes it), and H2 prefixes the export-only names with their
 *  position — pad3 + ' · ' — so Name-sort == import order, active
 *  EXACTLY when this file has a manual question-order row (a move) or
 *  grouping that actually REORDERS the export (the I/J2 order-predicated
 *  rule: the J2 rest seed keeps the names BARE wherever grouped ==
 *  natural, so no bank sort ever needs retelling). This suite walks the
 *  whole contract on the synthetic-unanswered paper: the default export
 *  (bare names, inline category blocks, the standing K DEFAULT pin), the
 *  R1 rider's aria surface (role=textbox + the verbatim label on the
 *  model-answer box, edit mode only, UI-only so the bytes cannot move),
 *  grouped Essay / SAQ first (stamped names, Name-sort == order, every
 *  <idnumber> empty, stamps only inside <name><text>, the B-block first
 *  and the A-block before the first MCQ, the groupedEssaysFirst pin —
 *  genuinely re-ordered), grouped MCQs-first (staged directly: grouped ==
 *  natural, so the names stay BARE and the bytes collapse onto the
 *  re-minted groupedMcqFirst pin, asserted beside the K DEFAULT —
 *  cross-suite coherence with E3's J2 re-mint), the interleaved free
 *  order (the Section B block REPEATED, byte-identical text, the
 *  reorderFree pin), and the emptied section (both essays removed
 *  through the C-suite button: Section A is the ONLY declared category
 *  — a home section with zero exported questions is NEVER declared).
 *  Stamps are EXPORT-ONLY: the card never shows one. Pins nothing of
 *  its own — every byte identity asserted here already lives in the
 *  re-minted K/E pins; the emptied-section leg is shape-only by
 *  design. */
async function checkOrderStamps(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  FILES.push(file);                           /* the live scratchpad, staged */
  PAPERS.push({ file, paper, freshParse: true });
  try {
    renderAllCards();
    const foldOf = (card, qid) => card.querySelector('details.q[data-qid="' + qid + '"]');
    const xmlOf = (p) => buildMoodleXml(p);
    const typeSeq = (x) => (x.match(/<question type="([a-z]+)"/g) || [])
      .map((s) => s.slice(s.indexOf('"') + 1, -1));
    const catTexts = (x) => (x.match(/<category><text>[^<]*<\/text>/g) || [])
      .map((s) => s.replace(/<[^>]+>/g, ''));
    const nameSeq = (p) => (xmlOf(p).match(/<name><text>([^<]+)<\/text>/g) || [])
      .map((s) => s.replace(/<[^>]+>/g, ''));
    let c0 = PAPERS[0].cardEl;
    /* H1+H2 at rest (staged ungrouped — the J2 rest grouping is E3's own
     * first row; this suite walks the WRITER contract state by state):
     * the default export keeps bare names, moves the category blocks
     * inline, and re-pins as the standing K DEFAULT */
    assert('order-stamps: clean slate \u2014 no order row, no grouping row, the default names stay BARE (A01,B01,B02 \u2014 stamps are OFF until a manual order row or reordering grouping exists, the I/J2 order-predicated rule), and H1 has moved the category blocks INLINE: the type sequence runs category,multichoice,category,essay,essay \u2014 Section A\u2019s block immediately before the first MCQ, Section B\u2019s before the first essay \u2014 while the bytes stay the standing K DEFAULT pin bit-exact',
      !QUESTION_ORDER.has(name) && !PAPER_GROUPING.has(name) &&
        nameSeq(paper).join(',') === 'A01,B01,B02' &&
        typeSeq(xmlOf(paper)).join(',') === 'category,multichoice,category,essay,essay' &&
        catTexts(xmlOf(paper)).join('|') ===
          '$course$/top/Section A - MCQ|$course$/top/Section B - SAQ' &&
        sha256Text(xmlOf(paper)) === K_PINS.unansweredDefaultSha256,
      'types=' + typeSeq(xmlOf(paper)).join(',') + ' names=' + nameSeq(paper).join(','));
    /* R1: the grader box's aria surface — UI-only, both modes measured */
    const shaPre = sha256Text(xmlOf(paper));
    EDITING_ON.add(name);
    renderAllCards();
    c0 = PAPERS[0].cardEl;
    const noteGi = Array.from(foldOf(c0, 'B1').querySelectorAll('.note'))
      .find((n) => n.textContent.indexOf('indicative answer (shown to markers only, via graderinfo):') === 0);
    const gi = noteGi ? noteGi.nextElementSibling : null;
    assert('order-stamps: R1 in edit mode \u2014 the essay\u2019s model-answer contenteditable (the flagged-empty answer region, class grader-missing) sits right after the indicative-answer note and declares itself to the accessibility tree: role="textbox", the verbatim aria-label "Model answer \u2014 edit the indicative answer markers will see (graderinfo)", and a live editable region',
      !!gi && gi.classList.contains('preview-rich') && gi.classList.contains('grader-missing') &&
        gi.getAttribute('role') === 'textbox' &&
        gi.getAttribute('aria-label') === 'Model answer \u2014 edit the indicative answer markers will see (graderinfo)' &&
        gi.isContentEditable,
      gi ? gi.getAttribute('aria-label') : 'no box after the note');
    EDITING_ON.delete(name);
    renderAllCards();
    c0 = PAPERS[0].cardEl;
    assert('order-stamps: R1 out of edit mode \u2014 read mode stays quiet (no indicative-answer note on this empty-answer fixture, no textbox role, no editable region anywhere on the card) and the export bytes are UNTOUCHED across the whole toggle (the standing K DEFAULT pin, captured before it)',
      Array.from(foldOf(c0, 'B1').querySelectorAll('.note')).every((n) =>
          n.textContent.indexOf('indicative answer') !== 0) &&
        !c0.querySelector('[role="textbox"]') &&
        !c0.querySelector('[contenteditable="true"]') &&
        sha256Text(xmlOf(paper)) === shaPre &&
        shaPre === K_PINS.unansweredDefaultSha256,
      sha256Text(xmlOf(paper)).slice(0, 12) + '\u2026');
    /* Essay / SAQ first — stamps on, every stamp shape checked */
    PAPER_GROUPING.set(name, 'essay');
    renderAllCards();
    c0 = PAPERS[0].cardEl;
    const namesNow = nameSeq(paper);
    assert('order-stamps: grouping Essay / SAQ first (staged, the same row the tick + radio write \u2014 disclosed) \u2014 the names carry the position stamps 001 \u00B7 B01,002 \u00B7 B02,003 \u00B7 A01, Name-sort == export order (the pad3 prefix imports in listed order), every <idnumber> stays empty, the stamps live ONLY inside <name><text> (exactly three, nowhere else in the XML), the type sequence runs category,essay,essay,category,multichoice (Section B\u2019s block first, Section A\u2019s before the first MCQ), the card itself shows NO padded position stamp anywhere (the draft names stay the plain display renames \u2014 SAQ-01, SAQ-02, MCQ-01 \u2014 while the card\u2019s own \u00B7 separators in the parse-meta row and flags row stay, of course), and the bytes are the groupedEssaysFirst pin',
      nameSeq(paper).join(',') === '001 \u00B7 B01,002 \u00B7 B02,003 \u00B7 A01' &&
        namesNow.slice().sort().join(',') === namesNow.join(',') &&
        (xmlOf(paper).match(/<idnumber>[^<]*<\/idnumber>/g) || [])
          .every((s) => s === '<idnumber></idnumber>') &&
        (xmlOf(paper).match(/\d{3} \u00B7 /g) || []).length === 3 &&
        !/\d{3} \u00B7 /.test(xmlOf(paper).replace(/<name><text>[^<]*<\/text>/g, '')) &&
        typeSeq(xmlOf(paper)).join(',') === 'category,essay,essay,category,multichoice' &&
        catTexts(xmlOf(paper)).join('|') ===
          '$course$/top/Section B - SAQ|$course$/top/Section A - MCQ' &&
        !/\d{3} \u00B7 /.test(c0.textContent) &&
        sha256Text(xmlOf(paper)) === E_PINS.groupedEssaysFirstSha256,
      'names=' + nameSeq(paper).join(',') + ' sha=' + sha256Text(xmlOf(paper)).slice(0, 12) + '\u2026');
    /* MCQs-first — the J2 collapse: grouped == natural keeps the names
     * BARE and the bytes on the K DEFAULT; the re-minted pin asserted
     * beside it (cross-suite coherence with E3's own re-mint rows) */
    PAPER_GROUPING.set(name, 'mcq');
    renderAllCards();
    assert('order-stamps: grouping MCQs-first (staged) \u2014 on this fixture the arrangement equals the parse\u2019s own, so the I/J2 order-predicated rule keeps the names BARE (A01,B01,B02, zero stamps) and the bytes COLLAPSE onto the bare default: the re-minted groupedMcqFirst pin, asserted BESIDE the K DEFAULT pin (E3\u2019s same collapse \u2014 the H-era trio SPLIT, only the masked boundary keeps the stamped bytes)',
      nameSeq(paper).join(',') === 'A01,B01,B02' &&
        (xmlOf(paper).match(/\d{3} \u00B7 /g) || []).length === 0 &&
        sha256Text(xmlOf(paper)) === E_PINS.groupedMcqFirstSha256 &&
        sha256Text(xmlOf(paper)) === K_PINS.unansweredDefaultSha256,
      nameSeq(paper).join(','));
    /* the interleaved free order — every switch re-emits its block */
    PAPER_GROUPING.delete(name);
    QUESTION_ORDER.set(name, ['B1', 'A1', 'B2']);
    renderAllCards();
    assert('order-stamps: the interleaved free order B1,A1,B2 (staged, the same row a Move down writes \u2014 disclosed) \u2014 every section switch re-emits its category block: the type sequence runs category,essay,category,multichoice,category,essay with Section B\u2019s block REPEATED at the tail (byte-identical text), the names run 001 \u00B7 B01,002 \u00B7 A01,003 \u00B7 B02, and the bytes are the reorderFree pin (cross-suite coherence with E2)',
      typeSeq(xmlOf(paper)).join(',') === 'category,essay,category,multichoice,category,essay' &&
        catTexts(xmlOf(paper)).length === 3 &&
        catTexts(xmlOf(paper))[0] === catTexts(xmlOf(paper))[2] &&
        catTexts(xmlOf(paper))[0] === '$course$/top/Section B - SAQ' &&
        nameSeq(paper).join(',') === '001 \u00B7 B01,002 \u00B7 A01,003 \u00B7 B02' &&
        sha256Text(xmlOf(paper)) === E_PINS.reorderFreeSha256,
      'types=' + typeSeq(xmlOf(paper)).join(','));
    /* the emptied section — an empty home section is never declared */
    EDITING_ON.add(name);
    renderAllCards();
    c0 = PAPERS[0].cardEl;
    for (const qid of ['B1', 'B2']) {
      Array.from(foldOf(c0, qid).querySelectorAll('button'))
        .find((b) => b.textContent === '\u2715 Remove question').click();
      await new Promise((r) => setTimeout(r, 20));
      c0 = PAPERS[0].cardEl;
    }
    assert('order-stamps: the emptied section \u2014 with both essays removed through the C-suite button, the export declares ONLY Section A (the type sequence runs category,multichoice and Section B\u2019s category text appears NOWHERE in the XML): a home section with zero exported questions is NEVER declared; the surviving MCQ keeps its position stamp 001 \u00B7 A01 (shape-only, no new pin \u2014 every byte identity here already belongs to the K/E pins)',
      typeSeq(xmlOf(paper)).join(',') === 'category,multichoice' &&
        catTexts(xmlOf(paper)).length === 1 &&
        catTexts(xmlOf(paper))[0] === '$course$/top/Section A - MCQ' &&
        xmlOf(paper).indexOf('Section B - SAQ') < 0 &&
        nameSeq(paper).join(',') === '001 \u00B7 A01',
      'types=' + typeSeq(xmlOf(paper)).join(',') + ' names=' + nameSeq(paper).join(','));
  } finally {
    QUESTION_ORDER.delete(name);
    PAPER_GROUPING.delete(name);
    GROUPING_USER_OFF.delete(name);   /* I/J2 rest-state hygiene: file-keyed, back with the file */
    QGROUP_OPEN.delete(name);
    STUDENT_VIEW.delete(name);
    EDITING_ON.delete(name);
    ALLOW_ANYWAY.delete(name);
    for (const store of [SESSION_EDITS, MANUAL_OVERRIDES, REMOVED_QUESTIONS,
      ADDED_QUESTIONS, EDITOR_MEDIA, PICTURE_REPLACEMENTS])
      for (const k of Array.from(store.keys()))
        if (k.indexOf(name + '#') === 0) store.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    /* hand the results view back exactly as it was found */
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}


/* ── G/Round G2 (30 Nov 2026): the trilingual UI quartet — pl-PL + fa-IR on
 *  the 00-i18n dictionary. Three fixture-less rows (the dictionary and the
 *  document-locale contract are pure JS/DOM), plus one golden-riding row
 *  (export identity needs a real paper). Every switching row ends in
 *  setUiLang('en') — a finally guard, so an assert thrown mid-row still
 *  hands the next row the locale it found (self-test forces en at boot).
 *  The two G2_PINS hashes are minted through the deliberate-red protocol;
 *  every other byte identity in the rows is a cross-pin (golden default,
 *  or locale-equality) — no third hash exists. */
function checkI18nCompleteness(assert) {
  const enKeys = Object.keys(I18N.en);
  const fnCount = enKeys.filter((k) => typeof I18N.en[k] === 'function').length;
  /* I/Round I (D-38 J1): the stripQuestionNumbers settings pair adds two
   * pl-string keys to the en universe, moving the census 345→347 (strings
   * 246→248; the fn count unchanged). Tandem with the dictionary splice,
   * disclosed; the key-set freeze above records the same move as its re-mint. */
  /* I/Round I J3: the per-type subset export quartet adds two pl-string
   * keys and two parameterised fns (the -aria variants take the filename),
   * moving the census 347→351 (strings 248→250; fns 99→101). Same tandem
   * discipline; the freeze above records the move as its own re-mint. */
  /* I/Round I J4: the missing-questions recovery set adds 12 pl-string
   *  keys and 5 parameterised fns (banner, recover, dialog-title,
   *  preview-code, confirm), moving the census 351 to 368 (strings 250
   *  to 262; fns 101 to 106). Same tandem discipline; the freeze above
   *  records the move as its own re-mint. */
  /* R1 route-fix rider (1 Dec): the sectionNoQuestions warning fn (FIX-1,
   *  the never-silent empty-section message) plus the two pl-strings of
   *  the stripQuestionNumbersThroughMarkup settings pair (FIX-2, label +
   *  hint) move the census 368→371 (strings 262→264; fns 106→107). Same
   *  tandem discipline as J1/J3/J4; the freeze above re-mints with them. */
  /* Round U (U1, 2 Dec): the parse auto-admit audit note (one
   *  parameterised fn, 'parse.note.autoAdmit') moves the census 371→372
   *  (strings 264 unchanged; fns 107→108). The faComposeSample freeze
   *  stays - the sample composes none of the new key. */
  /* Round U (U2): paste-to-add adds four string keys to every culture -
   *  the add row's third button plus its grouped/plain tooltips and the
   *  dialog's own title - moving the census 372→376 (strings 264→268;
   *  fns 108 unchanged). Same tandem discipline: the G2 freeze above
   *  re-mints with them (its comment records the measured got). */
  /* Round V (V1): the folded rules strip's caption adds ONE string key
   *  to every culture - 'ui.editnote.summary' (the body byte-frozen to
   *  ui.editnote) - moving the census 376\u2192377 (strings 268\u2192269;
   *  fns 108 unchanged). Same tandem discipline: the G2 freeze above
   *  re-mints with it (its comment records the measured got). */
  /* Round V (V2): the QOG home's empty line adds ONE string key to every
   *  culture - 'ui.settings.grouping-empty' - moving the census
   *  377\u2192378 (strings 269\u2192270; fns 108 unchanged). Same tandem
   *  discipline: the G2 freeze above re-mints with it (its comment
   *  records the measured got). */
   /* Round V part 2 (V4 \u2014 the app bar, 3 Dec): the sticky bar mints
    *  NINE string keys to every culture \u2014 the brand line, the Settings
    *  trigger's own label, the Help overlay's heading + its five concise
    *  paragraphs, and the Donate anchor's word \u2014 moving the census
    *  378\u2192387 (strings 270\u2192279; fns 108 unchanged). Same tandem
    *  discipline: the G2 freeze above re-mints with them (its comment
    *  records the measured got). */
   /* Round V part 5 (V5, 5 Dec): the marks ladder mints THIRTEEN keys to
    *  every culture - the marking fold's quartet (its four label/hint
    *  pairs = eight strings), the toolbar marks pair and the card
    *  total/zero pair TWELVE strings in all, plus the export audit's
    *  own part as ONE parameterised function - moving the census 387 to
    *  400 (strings 279 to 291; fns 108 to 109). Same tandem discipline:
    *  the G2 freeze above re-mints with them (its comment records the
    *  measured got). */
   /* Round V part 6 (V6, 5 Dec - the clean-workspace broom): the
    *  clears-papers bar item mints TWO string keys to every culture -
    *  the aria belt that names the icon-only item at every tier, and
    *  the two-step disarm's toast line - moving the census
    *  400\u2192402 (strings 291\u2192293; fns 109 unchanged). Same
    *  tandem discipline: the G2 freeze above re-mints with them (its
    *  comment records the measured got). */
   /* Round V part 7 (V7, 5 Dec - the marks-display amendment): the fold
    *  summary's MCQ marks chip mints ONE parameterised fn to every
    *  culture - 'ui.folds.marks-chip', the same resolved reading the
    *  marks box and the card total take - moving the census
    *  402\u2192403 (strings 293 unchanged; fns 109\u2192110). Same
    *  tandem discipline: the G2 freeze above re-mints with it (its
    *  comment records the measured got). */
    /* Round VI (V8, 5 Dec \u2014 the theme trio): the light/dark/auto bar
     *  item mints FOUR keys to every culture \u2014 the ONE parameterised
     *  label restating the CURRENT state (the aria belt + the
     *  self-hide toast) plus the three state words \u2014 moving the
     *  census 403\u2192407 (strings 293\u2192296; fns 110\u2192111). Same
     *  tandem discipline: the G2 freeze above re-mints with them
     *  (its comment records the measured got). */
    /* Round V part 9 (V9, 6 Dec \u2014 the marks-provenance voices): the
     *  default rung of the summary voices mints ONE parameterised fn to
     *  every culture \u2014 'ui.folds.marks-assumed', the title/aria
     *  restatement that names the assumed mark beside the dashed cue
     *  (colour never alone) \u2014 moving the census 407\u2192408 (strings
     *  296 unchanged; fns 111\u2192112). Same tandem discipline: the G2
     *  freeze above re-mints with it (its comment records the
     *  measured got). */
    /* Round part 11 (V11, 6 Dec \u2014 the picture-revert keep-note): the
     *  per-question revert's LAST missed layer (the D-17 map, the round's
     *  functional rider) mints ONE string key to every culture \u2014
     *  'ui.picknote.shared-picture', the loud keep-note when a swapped
     *  picture is shared with other questions and its row must stay (the
     *  writer's one-picture-per-name law forbids deleting a shared row,
     *  so the keep is disclosed, never silent) \u2014 moving the census
     *  410\u2192411 (strings 298\u2192299; fns 112 unchanged). Same
     *  tandem discipline: the G2 freeze above re-mints with it (the
     *  fill is idempotence-guarded, carried in the dated ledger line;
     *  the first-red draw ran the stale pin \u2014 the authorised trio). */
  assert('i18n/completeness: the en universe holds the census (414 keys: 299 strings + 115 parameterised functions; J1/J3/J4 + the R1 rider the prior cuts, U1 the auto-admit audit fn, U2 the paste-to-add set, V1 the folded-rules caption, V2 the QOG-home empty line, V4 the app bar\\u2019s nine, V5 the marks ladder\\u2019s thirteen, V6 the workspace broom\\u2019s two, V7 the marks display\\u2019s one, V8 the theme trio\\u2019s four, V9 the marks-provenance restatement\\u2019s one, V10 the word-crop pair, V11 the revert keep-note, V12 the first-load chips)',
    enKeys.length === 414 && fnCount === 115, 'got=' + enKeys.length + ' keys / ' + fnCount + ' fns');
  for (const lang of ['pl', 'fa']) {
    const table = I18N[lang];
    const keys = Object.keys(table);
    assert('i18n/completeness: ' + lang + ' carries exactly the en key count',
      keys.length === enKeys.length, 'got=' + keys.length);
    assert('i18n/completeness: ' + lang + ' key set equals en (none missing, none extra)',
      keys.slice().sort().join('|') === enKeys.slice().sort().join('|'), '');
    const typeBad = enKeys.filter((k) => typeof I18N.en[k] !== typeof table[k]);
    assert('i18n/completeness: ' + lang + ' holds per-key type parity (string vs function)',
      typeBad.length === 0, typeBad.slice(0, 5).join(','));
    const arityBad = enKeys.filter((k) => typeof I18N.en[k] === 'function' && I18N.en[k].length !== table[k].length);
    assert('i18n/completeness: ' + lang + ' holds per-key arity parity (every parameterised key still composes)',
      arityBad.length === 0, arityBad.slice(0, 5).join(','));
    const neverTranslate = lang === 'pl'
      ? ['shell.selftest.h2', 'shell.selftest.p', 'about.p2', 'about.p3', 'about.p4']
      : ['shell.selftest.h2', 'shell.selftest.p'];
    const verbatimBad = neverTranslate.filter((k) => I18N.en[k] !== table[k]);
    assert('i18n/completeness: ' + lang + ' keeps the disclosed never-translate set byte-English (harness lines; pl\u2019s legal trio; fa\u2019s about set superseded by U7 \u2014 the author\u2019s own words)',
      verbatimBad.length === 0, verbatimBad.join(','));
  }
  const sha = sha256Text(Object.keys(I18N.pl).join('|') + '~~' + Object.keys(I18N.fa).join('|'));
  assert('i18n/completeness: the pl+fa key-set freeze matches G2_PINS.localeKeySetsSha256',
    sha === G2_PINS.localeKeySetsSha256, 'pin=' + G2_PINS.localeKeySetsSha256 + ' got=' + sha);
}

function checkI18nCycle(assert) {
  const storageLangValue = () => { try { return localStorage.getItem('ui.lang'); } catch (e) { return null; } };
  const h1 = () => document.querySelector('h1[data-i18n="shell.h1"]').textContent;
  const enH1 = h1();
  const enTitle = document.title;
  const storedBefore = storageLangValue();
  try {
    setUiLang('pl');
    const plH1 = h1();
    assert('i18n/cycle: pl re-hydrates the shell headline (Polish text over the en bytes)',
      plH1 !== enH1 && plH1.length > 10, JSON.stringify(plH1.slice(0, 40)));
    setUiLang('fa');
    const faH1 = h1();
    assert('i18n/cycle: fa re-hydrates it again (distinct Persian text — not en, not pl)',
      faH1 !== enH1 && faH1 !== plH1 && faH1.length > 10, JSON.stringify(faH1.slice(0, 40)));
    assert('i18n/cycle: an unknown key renders its own name (loud, never silent)',
      uiT('no.such.key.g2') === 'no.such.key.g2', '');
    const sample = [
      uiT('shell.h1'), uiT('shell.lang.label'), uiT('shell.dropzone.hint'),
      uiT('ui.card.status', 21, 13, 8, 'MOD', 'x'),
      uiT('flagmsg.answer-key-extra.not-in-paper', 'B', '31'),
      uiT('ui.folds.essay-qtype', '12'),
      uiT('ui.guard.paused', 2, 'A1, B2'),
      uiT('ui.folds.opt-ghost'), uiT('ui.folds.grader-ghost'),
    ].join('\u0001');
    assert('i18n/cycle: fa composes Western digits only (no Persian/Arabic digit codepoint anywhere in the sample)',
      !/[\u06F0-\u06F9\u0660-\u0669]/.test(sample), '');
    const sha = sha256Text(sample);
    assert('i18n/cycle: the fa composition freeze matches G2_PINS.faComposeSampleSha256',
      sha === G2_PINS.faComposeSampleSha256, 'pin=' + G2_PINS.faComposeSampleSha256 + ' got=' + sha);
  } finally {
    setUiLang('en');
  }
  assert('i18n/cycle: the round trip restores the en headline + tab title byte-for-byte',
    h1() === enH1 && document.title === enTitle, JSON.stringify(h1().slice(0, 30)));
  assert('i18n/cycle: the self-test page never touches the stored ui.lang (snapshot equals re-read, the standing storage rule)',
    storageLangValue() === storedBefore, 'before=' + storedBefore + ' after=' + storageLangValue());
}

function checkI18nRtl(assert) {
  const root = document.documentElement;
  try {
    setUiLang('fa');
    assert('i18n/rtl: fa alone turns the document RTL (dir="rtl" + lang="fa-IR" on the root)',
      root.getAttribute('dir') === 'rtl' && root.getAttribute('lang') === 'fa-IR',
      'dir=' + root.getAttribute('dir') + ' lang=' + root.getAttribute('lang'));
    setUiLang('pl');
    assert('i18n/rtl: pl stays LTR (lang="pl-PL", dir attribute gone again)',
      root.getAttribute('dir') === null && root.getAttribute('lang') === 'pl-PL',
      'dir=' + root.getAttribute('dir') + ' lang=' + root.getAttribute('lang'));
  } finally {
    setUiLang('en');
  }
  assert('i18n/rtl: en restores the original document state (lang="en-GB", no dir attribute)',
    root.getAttribute('lang') === 'en-GB' && root.getAttribute('dir') === null,
    'lang=' + root.getAttribute('lang') + ' dir=' + root.getAttribute('dir'));
}

async function checkI18nExportIdentity(paper, assert) {
  const shaEn = sha256Text(buildMoodleXml(paper));
  try {
    setUiLang('pl');
    const shaPl = sha256Text(buildMoodleXml(paper));
    assert('i18n/export-identity: the pl-locale export is byte-identical to en (uiT prose never reaches the writer)',
      shaPl === shaEn, 'en=' + shaEn.slice(0, 12) + ' pl=' + shaPl.slice(0, 12));
    setUiLang('fa');
    const shaFa = sha256Text(buildMoodleXml(paper));
    assert('i18n/export-identity: the fa-locale export is byte-identical too (dir="rtl" flips pixels, never bytes)',
      shaFa === shaEn, 'en=' + shaEn.slice(0, 12) + ' fa=' + shaFa.slice(0, 12));
    const basename = FIXTURE_PINS['golden'].path.split('/').pop();
    const shaFaParse = sha256Text(buildMoodleXml(await parseDocx(
      new File([SELFTEST_BYTES['golden']], basename))));
    assert('i18n/export-identity: a FRESH parse under fa still exports the same bytes (parse-time prose lives in flags, never in the XML)',
      shaFaParse === shaEn, 'en=' + shaEn.slice(0, 12) + ' fa-parse=' + shaFaParse.slice(0, 12));
  } finally {
    setUiLang('en');
  }
  assert('i18n/export-identity: and the byte-identity is the pinned golden default (cross-pin; the round mints no third hash)',
    shaEn === GOLDEN.moodleXmlSha256, 'pin=' + GOLDEN.moodleXmlSha256 + ' got=' + shaEn);
}

/* ============ I/Round I Stage J batch (pack Stage J, 30 Nov) ==============================
 *  The J checkers. Fixture witnesses: the synthetic-gaps cornerstone (the
 *  parse census; the PURE classifier over the fixture-family paste, its
 *  grammar pinned case by case; the REAL recovery route \u2014 banner, dialog,
 *  paste, confirm, then the re-parse replay; its per-type subset pins in
 *  J_PINS) and the TENTH author witness (byte length + parse counts + one
 *  gap code ONLY \u2014 its bytes are never edited, copied or quoted; file
 *  name + counts + hashes, the pack witness rule; its export stays
 *  live-only, never pinned). J3: the golden per-type subset pins, asserted
 *  to be the combined export's own rows before anything is pinned. J5: the
 *  per-question reset rows (golden + colour-variants riders on the
 *  EDIT/OVERRIDE pin family, the golden row carrying the one SAQ grader
 *  leg), every J5 assert tagged J5-reset-restores-default, both resets
 *  driven through the REAL editbar button \u2014 the residue legs re-assert
 *  the standing default pins bit-exact, so the batch mints NO new J5 pin
 *  by design (the defect was the answer-key override surviving the reset;
 *  the fix deletes the override row with the text row). All new export
 *  hashes deliberate red until their first :9102 measure. Hashes only,
 *  never content beyond the self-authored synthetic family (D-09 + the
 *  witness rule). */
const J4_GAP_PASTE =
  'B4. 4. Which statement about the delta zone boundary is correct?\n' +
  'A. It runs north along the ridge\nB. It runs south along\nthe aquifer\n' +
  'C. It runs east of the marker\nD. It runs west of the trial\nCorrect answer: B';

function checkGapsFixture(paper, assert) {
  const ids = paper.questions.map((q) => q.id);
  const types = paper.questions.map((q) => q.type);
  assert('gaps-census: the J2 interleaved rest \u2014 six parsed questions, B-essays first, then A-MCQs',
    ids.join() === 'B1,B2,B3,A1,A2,A3' &&
      types.join() === 'essay,essay,essay,multichoice,multichoice,multichoice' &&
      paper.questions.map((q) => q.section).join() === 'B,B,B,A,A,A',
    ids.join() + ' / ' + types.join());
  assert('gaps-census: the classic fold records the numbering gap beside its standing wrap',
    paper.gaps.length === 1 && paper.gaps[0].section === 'B' && paper.gaps[0].number === 4 &&
      Object.keys(paper.gaps[0]).length === 2,
    JSON.stringify(paper.gaps));
  assert('gaps-census: cover facts \u2014 SYNTH7 / Synthetic Materials / January 2027 / period 1 (parsed under paper.meta, the house path)',
    paper.meta.moduleCode === 'SYNTH7' && paper.meta.moduleName === 'Synthetic Materials' &&
      paper.meta.periodDate === 'January 2027' && paper.meta.periodNumber === 1 &&
      Array.isArray(paper.meta.coverRows) && paper.meta.coverRows.length === 2,
    String(paper.meta.moduleCode) + ' / ' + String(paper.meta.periodDate));
  assert('gaps-census: exactly one standing parse warning (the out-of-sequence fold)',
    paper.parseWarnings.length === 1, 'count=' + String(paper.parseWarnings.length));
  assert('gaps-census: the typed DOUBLE label strips (scheme letter + typed number) \u2014 the essay stem starts at the verb',
    ID(paper, 'B1').text === 'Describe the alpha zone and its boundary markers.',
    JSON.stringify(ID(paper, 'B1').text));
  assert('gaps-census: the typed label strips on the MCQ stems too',
    ID(paper, 'A1').text === 'Which zone hosts the omega trial?',
    JSON.stringify(ID(paper, 'A1').text));
  assert('gaps-census: the out-of-sequence block five stays WRAPPED inside B3 \u2014 the fold never re-opens over a gap',
    ID(paper, 'B3').text.indexOf('Discuss the delta zone trade-offs') > 0,
    JSON.stringify(ID(paper, 'B3').text).slice(0, 120));
  assert('gaps-census: MCQ marking census \u2014 highlight style, keys at 2/2/4, no flags',
    ['A1', 'A2', 'A3'].map((id) => ID(paper, id).options.map((o) => o.correct ? 1 : 0).join('')).join('|') === '0100|0100|0001' &&
      ['A1', 'A2', 'A3'].every((id) => ID(paper, id).markingStyle === 'highlight' &&
        flagCodes(paper, id).length === 0 && ID(paper, id).grade === 1), '');
  assert('gaps-census: the essays carry the no-answer family flags \u2014 missing model answer + missing marks (flagCodes canonical order)',
    ['B1', 'B2', 'B3'].every((id) => flagCodes(paper, id).join(',') === 'missing-marks,missing-model-answer' &&
      ID(paper, id).grade === 0 && ID(paper, id).markingStyle == null &&
      ID(paper, id).graderInfo === ''), '');
}

function checkGapsClassifier(paper, assert) {
  const ctxG = { letter: 'B', number: 4 };
  const rich = classifyPastedQuestion(J4_GAP_PASTE, ctxG);
  assert('gaps-clf: the rich option-bearing paste phases to a fully keyed MCQ \u2014 identity composed from the GAP, never the paste',
    rich.detectedType === 'multichoice' && rich.id === 'B4' && rich.name === 'B04' &&
      rich.number === 4 && rich.section === 'B',
    JSON.stringify({ id: rich.id, name: rich.name, type: rich.detectedType }));
  assert('gaps-clf: the stem labels strip \u2014 the lettered scheme label first, then the typed whole-number copy',
    rich.stem === 'Which statement about the delta zone boundary is correct?',
    JSON.stringify(rich.stem));
  assert('gaps-clf: lettered options key themselves; a wrapped prose line joins its option; the cue letter keys the mark',
    JSON.stringify(rich.options.map((o) => o.label)) === JSON.stringify(['A', 'B', 'C', 'D']) &&
      rich.options.map((o) => o.correct ? 1 : 0).join('') === '0100' &&
      rich.options[1].text === 'It runs south along the aquifer' &&
      rich.correctLetters.join(',') === 'B',
    JSON.stringify(rich.options));
  assert('gaps-clf: the cue line stays raw for the preview and nothing leaks into the model answer',
    rich.cueLines.join('|') === 'Correct answer: B' && rich.modelAnswer === '',
    JSON.stringify(rich.cueLines));
  const cueOpt = classifyPastedQuestion('Correct answer: A. It runs north along the ridge', ctxG);
  assert('gaps-clf: a cue whose tail names an option then explains \u2014 the label keys it, the prose stays visible in the raw cue',
    cueOpt.correctLetters.join(',') === 'A' && cueOpt.cueLines.length === 1 &&
      cueOpt.detectedType === 'essay' && cueOpt.stem === '' && cueOpt.modelAnswer === '',
    JSON.stringify(cueOpt));
  const saq = classifyPastedQuestion('B4. 4. Discuss the delta zone trade-offs.\nAnswer: The boundary runs south while the aquifer is recharged, so the trade-off is seasonal.', ctxG);
  assert('gaps-clf: the SAQ route \u2014 a prose cue tail opens the model answer; the stem strips its labels; no option ever shapes it',
    saq.detectedType === 'essay' &&
      saq.modelAnswer === 'The boundary runs south while the aquifer is recharged, so the trade-off is seasonal.' &&
      saq.stem === 'Discuss the delta zone trade-offs.' && saq.options.length === 0 && saq.cueLines.length === 0,
    JSON.stringify(saq));
  const inline = classifyPastedQuestion('Which statement guards the delta zone?\nModel answers: the boundary follows the aquifer.', ctxG);
  assert('gaps-clf: the inline model-answer heading carries its own tail into the model answer',
    inline.modelAnswer === 'the boundary follows the aquifer.' &&
      inline.stem === 'Which statement guards the delta zone?',
    JSON.stringify(inline));
  const ahead = classifyPastedQuestion('Discuss the delta zone.\nIndicative answers:\nThe boundary follows the aquifer.', ctxG);
  assert('gaps-clf: the full-line answer-block heading routes every later line to the model answer',
    ahead.modelAnswer === 'The boundary follows the aquifer.' &&
      ahead.stem === 'Discuss the delta zone.', JSON.stringify(ahead));
  const num = classifyPastedQuestion('Which zones share a boundary?\n1. alpha\n2. beta\n3. gamma', ctxG);
  assert('gaps-clf: numbered options only run \u2014 an opening 1 after a stem ascends; none of them is ever marked',
    num.detectedType === 'multichoice' &&
      JSON.stringify(num.options.map((o) => [o.label, o.text, o.correct])) ===
        JSON.stringify([['1', 'alpha', false], ['2', 'beta', false], ['3', 'gamma', false]]) &&
      num.correctLetters.length === 0,
    JSON.stringify(num.options));
  const dec = classifyPastedQuestion('B4. 5.5 mL of solute is administered over 2 hours. Discuss the trade-offs.', ctxG);
  assert('gaps-clf: a decimal continuation is a quantity, not a label \u2014 nothing strips, the line stays whole',
    dec.stem === 'B4. 5.5 mL of solute is administered over 2 hours. Discuss the trade-offs.',
    JSON.stringify(dec.stem));
  const restore = SETTINGS.stripQuestionNumbers;
  try {
    const typedOn = classifyPastedQuestion('5. Which statement about the beta linkage is correct?\nA. north\nB. south', ctxG);
    SETTINGS.stripQuestionNumbers = false;
    const typedOff = classifyPastedQuestion('5. Which statement about the beta linkage is correct?\nA. north\nB. south', ctxG);
    assert('gaps-clf: the settings toggle rides the typed-label copy \u2014 on strips it, off keeps it (both default-true here)',
      typedOn.stem === 'Which statement about the beta linkage is correct?' &&
        typedOff.stem === '5. Which statement about the beta linkage is correct?' && restore === true,
      JSON.stringify({ on: typedOn.stem, off: typedOff.stem }));
  } finally {
    SETTINGS.stripQuestionNumbers = restore;
  }
  const stub = classifyPastedQuestion(J4_GAP_PASTE);
  assert('gaps-clf: a stub context classifies text only \u2014 every identity field stays null and only the GAP can supply the code',
    stub.id === null && stub.name === null && stub.number === null && stub.section === null &&
      stub.detectedType === 'multichoice' && stub.stem === rich.stem,
    JSON.stringify({ id: stub.id, name: stub.name, type: stub.detectedType }));
}

function j5StagingKit(paper, fixtureKey) {
  const host = $('#cards');
  const saved = Array.from(host.children);   /* the results view, restored in the finally */
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES[fixtureKey]], FIXTURE_PINS[fixtureKey].path.split('/').pop());
  FILES.push(file);                           /* the live scratchpads, staged */
  PAPERS.push({ file, paper, freshParse: true });
  EDITING_ON.add(name);
  renderAllCards();
  const entry = () => PAPERS.find((e) => e.file === file);
  const fold = (id) => { const e = entry(); return e && e.cardEl ?
    e.cardEl.querySelector('details.q[data-qid="' + id + '"]') : null; };
  const revertBtn = (id) => { const f = fold(id); return f ?
    Array.from(f.querySelectorAll('button')).find((b) => b.title === uiT('ui.toolbar.revert-title')) : null; };
  const flip = (id, idx) => { const f = fold(id); f.open = true;
    f.querySelectorAll('.mark-input')[idx].click(); };
  const waitReborn = async (id, prevPaper) => { let reborn = null;
    for (let i = 0; i < 400 && !reborn; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e = entry();
      if (e && e.paper && e.paper !== prevPaper && e.cardEl &&
          e.cardEl.querySelector('details.q[data-qid="' + id + '"]')) reborn = e;
    }
    return reborn;
  };
  /* the A1 cleanup contract, plus the grouping rest-key the re-parse may seed */
  const cleanup = () => {
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    PAPER_GROUPING.delete(name);
    ALLOW_ANYWAY.delete(name);
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(host.children)) node.remove();
    for (const node of saved) host.append(node);
  };
  return { name, file, entry, fold, revertBtn, flip, waitReborn, cleanup };
}

async function checkGapsRecovery(paper, assert) {
  const kit = j5StagingKit(paper, 'synthetic-gaps');
  const name = kit.name;
  try {
    const e0 = kit.entry();
    const bannerBtn = e0 && e0.cardEl ?
      e0.cardEl.querySelector('.gaps-banner button.gapbtn') : null;
    assert('gaps-insert: the live card carries the banner with its one recover button (the J4 surface)',
      !!bannerBtn, bannerBtn ? 'ok' : 'no banner button');
    if (!bannerBtn) return;
    /* ONE synchronous chain: banner click, dialog, paste, confirm \u2014 the
     * real route, exactly as the author drives it (the input event is what
     * arms the confirm; the classifier runs inside the dialog itself) */
    bannerBtn.click();
    const dlg = document.querySelector('dialog.recovery');
    const ta = dlg.querySelector('textarea');
    ta.value = J4_GAP_PASTE;
    ta.dispatchEvent(new Event('input'));
    dlg.querySelector('button.confirm').click();
    const B4 = paper.questions.find((q) => q.id === 'B4');
    assert('gaps-insert: the confirmed recovery lands at the GAP slot of the live model \u2014 after the last lower number of its section',
      !!B4 && paper.questions.map((q) => q.id).join() === 'B1,B2,B3,B4,A1,A2,A3',
      paper.questions.map((q) => q.id).join());
    if (!B4) return;
    assert('gaps-insert: the classified content rides the standing editors \u2014 stem html, 4 added options, the cue letter as a manual override',
      B4.html === '<p>Which statement about the delta zone boundary is correct?</p>' &&
        B4.type === 'multichoice' && B4.section === 'B' && B4.name === 'B04' &&
        B4.number === 4 && B4.sessionAdded === true && B4.markingStyle === 'manual' &&
        B4.grade === 1 && B4.graderInfo === '' &&
        B4.options.map((o) => o.html).join('|') ===
          '<p>It runs north along the ridge</p>|<p>It runs south along the aquifer</p>|' +
          '<p>It runs east of the marker</p>|<p>It runs west of the trial</p>' &&
        B4.options.map((o) => o.correct ? 1 : 0).join('') === '0100' &&
        B4.options.every((o, i) => o.origIdx == null && o.addIdx === i) &&
        flagCodes(paper, 'B4').length === 0,
      JSON.stringify({ stem: B4.html, opts: B4.options.length, marks: B4.markingStyle }));
    assert('gaps-insert: the three stores hold the frozen rec, the edit entry and the override row (file#qid keys)',
      JSON.stringify(ADDED_QUESTIONS.get(name + '#B4')) ===
        '{"id":"B4","name":"B04","number":4,"type":"multichoice","gap":"B"}' &&
        SESSION_EDITS.get(name + '#B4') &&
        SESSION_EDITS.get(name + '#B4').stem === '<p>Which statement about the delta zone boundary is correct?</p>' &&
        Array.isArray(SESSION_EDITS.get(name + '#B4').added) &&
        SESSION_EDITS.get(name + '#B4').added.length === 4 &&
        MANUAL_OVERRIDES.get(name + '#B4').join(',') === '1',
      JSON.stringify(ADDED_QUESTIONS.get(name + '#B4')));
    assert('gaps-insert: the banner retires and the recovery joins the never-silent audit',
      !kit.entry().cardEl.querySelector('.gaps-banner') &&
        editsAuditList(paper).join('|') ===
          'MCQ-04 added \u00B7 question text \u00B7 4 options added \u00B7 manual marks: option 2',
      editsAuditList(paper).join('|'));
    const shaPre = sha256Text(buildMoodleXml(paper));
    assert('gaps-insert: the recovered export is deterministic (two builds, the same bytes; live-only \u2014 never pinned)',
      shaPre === sha256Text(buildMoodleXml(paper)), 'got=' + shaPre);
    /* the re-parse replay: the app rebuilds everything from the dropped
     * bytes + the three stores \u2014 the exact path every settings change runs */
    const old = paper;
    await reparseAll();
    const reborn = await kit.waitReborn('B4', old);
    assert('gaps-insert: the re-parse replay lands (poll for the reborn card)',
      !!reborn, 'poll expired');
    if (reborn) {
      const p = reborn.paper;
      const R = p.questions.find((q) => q.id === 'B4');
      assert('gaps-insert: replay identity \u2014 the rec re-lands at its OWN slot with the same content, marks and audit',
        p.questions.map((q) => q.id).join() === 'B1,B2,B3,B4,A1,A2,A3' &&
          R.html === B4.html && R.markingStyle === 'manual' &&
          R.options.map((o) => o.html).join('|') === B4.options.map((o) => o.html).join('|') &&
          R.options.map((o) => o.correct ? 1 : 0).join('') === '0100' &&
          flagCodes(p, 'B4').length === 0 &&
          editsAuditList(p).join('|') === editsAuditList(paper).join('|') &&
          !reborn.cardEl.querySelector('.gaps-banner'),
        p.questions.map((q) => q.id).join());
      const shaPost = sha256Text(buildMoodleXml(p));
      assert('gaps-insert: the replayed export is deterministic from the second independent parse (byte-equal twin builds)',
        shaPost === sha256Text(buildMoodleXml(p)) && shaPost.length === 64, 'got=' + shaPost);
    }
    /* the PURE rule table \u2014 the slot rules and the builder flags, on bare arrays (no live state) */
    const cloneIds = (insert) => {
      const base = [{ id: 'B1', section: 'B', number: 1 }, { id: 'B2', section: 'B', number: 2 },
        { id: 'B3', section: 'B', number: 3 }, { section: 'B', id: 'B5', number: 5 },
        { id: 'A1', section: 'A', number: 1 }, { id: 'A2', section: 'A', number: 2 }];
      const pl = { questions: base.map((o) => Object.assign({}, o)) };
      insertGapQuestion(pl, insert);
      return pl.questions.map((o) => o.id).join();
    };
    assert('gaps-insert: rule table \u2014 after the last lower number of the section (B4 into 1,2,3,5)',
      cloneIds({ id: 'B4', section: 'B', number: 4 }) === 'B1,B2,B3,B4,B5,A1,A2',
      cloneIds({ id: 'B4', section: 'B', number: 4 }));
    assert('gaps-insert: rule table \u2014 no lower number: before the section first higher (B0)',
      cloneIds({ id: 'B0', section: 'B', number: 0 }) === 'B0,B1,B2,B3,B5,A1,A2',
      cloneIds({ id: 'B0', section: 'B', number: 0 }));
    assert('gaps-insert: rule table \u2014 a section with no questions lands at the array end',
      cloneIds({ id: 'C1', section: 'C', number: 1 }) === 'B1,B2,B3,B5,A1,A2,C1',
      cloneIds({ id: 'C1', section: 'C', number: 1 }));
    const mcqGap = buildAddedQuestion({ id: 'B4', name: 'B04', number: 4, type: 'multichoice', gap: 'B' });
    const essayGap = buildAddedQuestion({ id: 'B4', name: 'B04', number: 4, type: 'essay', gap: 'B' });
    assert('gaps-insert: the builder \u2014 the GAP section wins over the type default; the blank MCQ carries exactly the no-correct-answer flag',
      mcqGap.section === 'B' && mcqGap.grade === 1 && mcqGap.sessionAdded === true &&
        JSON.stringify(mcqGap.flags.map((f) => f.code)) === '["no-correct-answer"]',
      JSON.stringify(mcqGap.flags.map((f) => f.code)));
    assert('gaps-insert: the builder \u2014 the blank recovered SAQ carries the no-answer flag census',
      essayGap.section === 'B' && essayGap.grade === 0 &&
        JSON.stringify(essayGap.flags.map((f) => f.code)) ===
          '["missing-model-answer","missing-marks"]',
      JSON.stringify(essayGap.flags.map((f) => f.code)));
    const FAKE2 = 'suite-gap-replay-fake.docx';
    try {
      ADDED_QUESTIONS.set(FAKE2 + '#B4', { id: 'B4', name: 'B04', number: 4, type: 'multichoice', gap: 'B' });
      const replayed = { fileName: FAKE2, questions: [{ id: 'B1', section: 'B', number: 1 },
        { id: 'B2', section: 'B', number: 2 }, { id: 'B3', section: 'B', number: 3 },
        { section: 'B', id: 'B5', number: 5 }, { id: 'A1', section: 'A', number: 1 },
        { id: 'A2', section: 'A', number: 2 }] };
      const count = replayAddedQuestions(FAKE2, replayed);
      assert('gaps-insert: the replay counter \u2014 one rec, one re-insertion, at the gap slot (deterministic from the rec identity)',
        count === 1 && replayed.questions.map((o) => o.id).join() === 'B1,B2,B3,B4,B5,A1,A2',
        replayed.questions.map((o) => o.id).join());
    } finally {
      ADDED_QUESTIONS.delete(FAKE2 + '#B4');
    }
  } finally {
    ADDED_QUESTIONS.delete(name + '#B4');
    kit.cleanup();
  }
}

function subsetRowsOf(xml, label) {
  const doc = parseXml(xml, label);
  const qs = Array.from(doc.documentElement.children);
  return {
    rows: qs.filter((x) => x.getAttribute('type') !== 'category')
      .map((x) => ({ type: x.getAttribute('type'),
        name: x.getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent })),
    cats: qs.filter((x) => x.getAttribute('type') === 'category')
      .map((x) => x.getElementsByTagName('text')[0].textContent),
  };
}

function checkSubsetSplit(paper, assert, pins, mcqKey, saqKey, fam) {
  const combined = buildMoodleXml(paper);
  const mcq = buildMoodleXml(paper, { typeFilter: 'multichoice' });
  const saq = buildMoodleXml(paper, { typeFilter: 'essay' });
  const R = { all: subsetRowsOf(combined, fam + ' combined subsets xml'),
    m: subsetRowsOf(mcq, fam + ' mcq-only xml'), s: subsetRowsOf(saq, fam + ' saq-only xml') };
  const nM = R.all.rows.filter((r) => r.type === 'multichoice').length;
  const nS = R.all.rows.filter((r) => r.type === 'essay').length;
  assert(fam + '-subsets: the combined export holds ' + nM + ' MCQs and ' + nS + ' essays; both subset exports validate',
    R.m.rows.length === nM && R.s.rows.length === nS &&
      !validateMoodleXml(mcq) && !validateMoodleXml(saq),
    validateMoodleXml(mcq) || validateMoodleXml(saq) || 'ok');
  assert(fam + '-subsets: MCQ-only rows are the combined export OWN MCQ rows, byte-for-byte (names and order)',
    JSON.stringify(R.m.rows) === JSON.stringify(R.all.rows.filter((r) => r.type === 'multichoice')), '');
  assert(fam + '-subsets: SAQ-only rows are the combined export OWN essay rows, byte-for-byte',
    JSON.stringify(R.s.rows) === JSON.stringify(R.all.rows.filter((r) => r.type === 'essay')), '');
  assert(fam + '-subsets: the category discipline \u2014 each subset declares ONLY its home section; the combined file still carries both',
    R.m.cats.length === 1 && R.s.cats.length === 1 &&
      R.m.cats[0].slice(-15) === 'Section A - MCQ' && R.s.cats[0].slice(-15) === 'Section B - SAQ' &&
      R.all.cats.indexOf(R.m.cats[0]) >= 0 && R.all.cats.indexOf(R.s.cats[0]) >= 0,
    JSON.stringify(R.m.cats) + ' | ' + JSON.stringify(R.s.cats));
  assert(fam + '-subsets: both subset exports deterministic (two builds each, the same bytes)',
    sha256Text(mcq) === sha256Text(buildMoodleXml(paper, { typeFilter: 'multichoice' })) &&
      sha256Text(saq) === sha256Text(buildMoodleXml(paper, { typeFilter: 'essay' })), '');
  const shaM = sha256Text(mcq);
  const shaS = sha256Text(saq);
  if (pins[mcqKey]) {
    assert(fam + '-subsets: MCQ-only export SHA-256 matches the pin', shaM === pins[mcqKey],
      'pin=' + pins[mcqKey] + ' got=' + shaM);
  } else {
    assert(fam + '-subsets: PIN THIS SHA (deliberate red until the first :9102 measure \u2014 MCQ-only)',
      false, mcqKey + ' = "' + shaM + '"');
  }
  if (pins[saqKey]) {
    assert(fam + '-subsets: SAQ-only export SHA-256 matches the pin', shaS === pins[saqKey],
      'pin=' + pins[saqKey] + ' got=' + shaS);
  } else {
    assert(fam + '-subsets: PIN THIS SHA (deliberate red until the first :9102 measure \u2014 SAQ-only)',
      false, saqKey + ' = "' + shaS + '"');
  }
}

function checkTenthCounts(paper, assert) {
  assert('gaps-tenth: identity discipline \u2014 the held bytes are exactly the ratified byte length (counts + hashes only, content never read)',
    SELFTEST_BYTES['tenth'].length === REAL_TENTH.byteLength,
    'len=' + String(SELFTEST_BYTES['tenth'].length));
  /* R1 route-fix re-mint (1 Dec): FIX-1 routes the word-first "Section
   *  A/B" headers, so the censused count moves 39 -> 43 (the 4 essay
   *  questions become real: ids B1..B4 on the B side, marks + model
   *  answers), and the essay bodies the pre-fix parse silently dropped
   *  leave the dropped-lines census. Counts + structure codes only,
   *  never content \u2014 the deliberate re-mint of the round, disclosed
   *  like J1/J3/J4.
   *  U1 re-mint (Round U, 2 Dec): the known-gap pattern class is
   *  admitted AT PARSE TIME, so the {A,19} question joins the census -
   *  43 -> 44 total, MCQ 39 -> 40, section A 39 -> 40 - the gap ledger
   *  empties, the one audit note replaces the one gap warning, and the
   *  six stray lines leave the dropped-lines census (8 -> 2). The same
   *  count families, censused again the same way. */
  assert('gaps-tenth: the parse holds exactly the censused count (R1 route-fix + U1 auto-admit re-mints)',
    paper.questions.length === REAL_TENTH.total &&
      paper.questions.filter((q) => q.type === 'multichoice').length === REAL_TENTH.mcq &&
      paper.questions.filter((q) => q.type !== 'multichoice').length === REAL_TENTH.other,
    'count=' + String(paper.questions.length));
  assert('gaps-tenth: every id is a sectioned scheme code \u2014 the B side holds exactly the censused essay ids, structure codes only, never content',
    paper.questions.every((q) => /^[AB]\d+$/.test(q.id)) &&
      paper.questions.filter((q) => q.section === 'B').map((q) => q.id).join(',') === REAL_TENTH.bIds,
    paper.questions.map((q) => q.id).filter((id) => !/^[AB]\d+$/.test(id)).join(','));
  assert('gaps-tenth: the section census matches the censused pair \u2014 the word-first headers route both letters',
    (function () { const s = paper.questions.reduce((a, q) => { a[q.section] = (a[q.section] || 0) + 1; return a; }, {});
      return s.A === REAL_TENTH.aCount && s.B === REAL_TENTH.bCount && Object.keys(s).length === 2; })(),
    JSON.stringify(paper.questions.reduce((a, q) => { a[q.section] = (a[q.section] || 0) + 1; return a; }, {})));
  assert('gaps-tenth: U1 auto-admit \u2014 the known pattern class is admitted AT PARSE TIME, the gap ledger is EMPTY, and the audit records the admission + cause',
    paper.gaps.length === REAL_TENTH.gapCount &&
      paper.autoAdmits.length === 1 &&
      paper.autoAdmits[0].section === REAL_TENTH.autoAdmitSection &&
      paper.autoAdmits[0].number === REAL_TENTH.autoAdmitNumber &&
      paper.autoAdmits[0].cause === 'blankLead' &&
      paper.parseWarnings.length === REAL_TENTH.noteCount &&
      paper.parseWarnings[0] === I18N.en['parse.note.autoAdmit'](REAL_TENTH.autoAdmitNumber, REAL_TENTH.autoAdmitSection),
    JSON.stringify({ gaps: paper.gaps.length, autoAdmits: paper.autoAdmits.length }));
  assert('gaps-tenth: the review list holds the U1 census \u2014 the admitted question\u2019s six stray lines left the list, counts only',
    paper.droppedLines.length === REAL_TENTH.droppedCount,
    'dropped=' + String(paper.droppedLines.length));
  assert('gaps-tenth: the module code matches the file-name witness (parsed under paper.meta)',
    paper.meta.moduleCode === REAL_TENTH.moduleCode, String(paper.meta.moduleCode));
}

/* ========== Round U (U1, 2 Dec): the parse auto-admit twin checks ========
 *  All quoted strings are the minter's own self-authored text
 *  (tools/make-u1-synthetic-fixtures.ps1), so these rows quote content
 *  freely - the twin carries no real material. The known-gap pattern
 *  class measured on the tenth real-paper witness: a stem paragraph
 *  OPENS with a blank first line-chunk (a leading <w:br/>), its label
 *  + stem on the next chunk, admitted at parse time ONLY when the
 *  label equals the sequence's next number; essay policy gets the same
 *  class; the negatives (no-label lead, forward jump) keep today's J4
 *  road - strays + the gap ledger + banner + paste recovery. */
function checkU1AutoAdmit(paper, assert) {
  const by = {};
  for (const q of paper.questions) by[q.id] = q;
  const types = paper.questions.reduce((a, q) => { a[q.type] = (a[q.type] || 0) + 1; return a; }, {});
  assert('u1-autoadmit: the twin census \u2014 SYNTHU1 continuous, 4 MCQ + 3 essay, the blank-lead questions sit INSIDE the sequence (ids A1,A2,A3,A7 + B1,B2,B3)',
    paper.continuous === true && paper.meta.moduleCode === 'SYNTHU1' &&
      paper.questions.length === 7 && types.multichoice === 4 && types.essay === 3 &&
      !!by.A1 && !!by.A2 && !!by.A3 && !!by.A7 && !!by.B1 && !!by.B2 && !!by.B3,
    JSON.stringify({ count: paper.questions.length, types: types }));
  assert('u1-autoadmit: the blank-lead MCQ is admitted AT PARSE TIME \u2014 A2 carries the sequence number and its marked first option survives the admission',
    by.A2.type === 'multichoice' && by.A2.section === 'A' && by.A2.number === 2 &&
      by.A2.options.length === 4 && by.A2.options[0].correct === true,
    'number=' + String((by.A2 || {}).number));
  assert('u1-autoadmit: the blank-lead class admits under ESSAY policy too \u2014 B2 carries marks 4 with a model answer',
    by.B2.type === 'essay' && by.B2.section === 'B' && by.B2.number === 2 &&
      by.B2.grade === 4 && !!(by.B2.graderInfo && by.B2.graderInfo.trim()),
    'grade=' + String((by.B2 || {}).grade));
  assert('u1-autoadmit: the ordinary neighbours keep the sequence \u2014 A1 5-option-free census, B1 marks 5, B3 marks 6 (the admission disturbs nothing)',
    by.A1.options.length === 4 && by.A3.options.length === 4 && by.A7.options.length === 4 &&
      by.B1.grade === 5 && by.B3.grade === 6,
    'grades=' + String((by.B1 || {}).grade) + ',' + String((by.B3 || {}).grade));
  assert('u1-autoadmit: the audit ledger names exactly the two admissions with the class cause \u2014 and the review notes carry the same fact, never two truths',
    paper.autoAdmits.length === 2 &&
      paper.autoAdmits[0].section === 'A' && paper.autoAdmits[0].number === 2 &&
      paper.autoAdmits[1].section === 'B' && paper.autoAdmits[1].number === 2 &&
      paper.autoAdmits.every((r) => r.cause === 'blankLead') &&
      paper.parseWarnings.length === 3 &&
      paper.parseWarnings[0] === I18N.en['parse.note.autoAdmit'](2, 'A') &&
      paper.parseWarnings[2] === I18N.en['parse.note.autoAdmit'](2, 'B'),
    JSON.stringify(paper.autoAdmits));
  assert('u1-autoadmit: the J4 gap machinery stays for the UNKNOWN patterns \u2014 the refused forward jump keeps gaps {A,4},{A,5},{A,6} + its continuousGap warning',
    paper.gaps.length === 3 &&
      paper.gaps.map((g) => g.section + g.number).join(',') === 'A4,A5,A6' &&
      paper.parseWarnings[1].indexOf('7') >= 0 && paper.parseWarnings[1].length > 30,
    JSON.stringify(paper.gaps));
  assert('u1-autoadmit: the negatives ride today\u2019s road \u2014 the no-label lead and the refused 6-stem land on the review list beside the two part-heading notes',
    paper.droppedLines.length === 4 &&
      paper.droppedLines.filter((d) => d.indexOf('[continuous paper] part heading:') === 0).length === 2 &&
      paper.droppedLines.some((d) => d.indexOf('No label rides this lead line at all.') === 0) &&
      paper.droppedLines.some((d) => d.indexOf('6. A forward-jumped stem the fence must refuse.') === 0),
    JSON.stringify(paper.droppedLines));
}

/* ========== Round U (U2): paste-to-add on the add-question row ===========
 *  The add row's THIRD path: one paste box, the type detected or picked,
 *  the SAME existing fields through the ONE shared applier the J4
 *  recovery rides (storeParsedQuestion) - zero network, zero AI, editing
 *  exactly as today. Every paste quoted here is the J4 twin itself
 *  (J4_GAP_PASTE above - one pure classifier, two surfaces) or this
 *  suite's own self-authored prose; nothing quotes real material. */
const U2_SAQ_PASTE =
  'Explain how the delta zone water budget changes through the season.\n' +
  'Model answer: The delta zone recharges the aquifer in winter and loses the budget to evaporation in summer.';
const U2_PLAIN_MCQ_PASTE =
  'Which season recharges the delta aquifer most?\n' +
  'A. Winter\nB. Spring\nC. Summer\nD. Autumn';

async function checkU2PasteAdd(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const fireInput = (n) => n.dispatchEvent(new Event('input', { bubbles: true }));
  FILES.push(file);
  PAPERS.push({ file, paper, freshParse: true });
  const entry = () => PAPERS.find((e) => e.file === file);
  const foldOf = (cardEl, qid) => cardEl ?
    cardEl.querySelector('details.q[data-qid="' + qid + '"]') : null;
  const liveDlg = () => {   /* the newest pasteadd dialog - body-appended */
    const list = document.querySelectorAll('dialog.recovery.pasteadd');
    return list.length ? list[list.length - 1] : null;
  };
  const rowsNow = () => Array.from(entry().cardEl.querySelectorAll('.editrow.addq'));
  const pasteBtn = (row) => Array.from(row.querySelectorAll('button.editadd'))
    .find((b) => b.textContent === uiT('ui.add.paste'));
  const selfRows = (store) => Array.from(store.keys())
    .filter((k) => k.indexOf(name + '#') === 0).length;
  /* the closed dialog's remove() rides the queued close event - poll it
   * gone between passes and after cancel, never a hard sleep */
  const waitDialogsGone = async () => {
    for (let i = 0; i < 80 && document.querySelectorAll('dialog.recovery').length; i++)
      await new Promise((r) => setTimeout(r, 25));
    return document.querySelectorAll('dialog.recovery').length === 0;
  };
  try {
    renderAllCards();
    const textOf = (root) => Array.from(root.querySelectorAll('button'))
      .map((b) => b.textContent);
    let c0 = entry().cardEl;
    assert('u2-pasteadd: read mode stays quiet \u2014 no add rows and no paste button anywhere (the D-28 gate holds for the THIRD path too)',
      textOf(c0).indexOf('\u271A Add MCQ') < 0 &&
        textOf(c0).indexOf(uiT('ui.add.paste')) < 0,
      JSON.stringify(textOf(c0)));
    EDITING_ON.add(name);
    renderAllCards();
    c0 = entry().cardEl;
    const addqs = Array.from(c0.querySelectorAll('.editrow.addq'));
    const sig = (row) => JSON.stringify({
      note: (row.querySelector('span.note') || { textContent: null }).textContent,
      buttons: Array.from(row.querySelectorAll('button.editadd'))
        .map((b) => [b.textContent, b.title]),
    });
    const s0 = addqs.length === 2 ? JSON.parse(sig(addqs[0])) : null;
    assert('u2-pasteadd: editing on \u2014 BOTH mounts carry the third button and the rows stay byte-twins: the standing two keep their labels and titles untouched, the paste button lands third with its own',
      addqs.length === 2 && sig(addqs[0]) === sig(addqs[1]) &&
        !!s0 && s0.buttons.length === 3 &&
        s0.buttons[0][0] === '\u271A Add MCQ' &&
        s0.buttons[1][0] === '\u271A Add SAQ / essay' &&
        s0.buttons[2][0] === uiT('ui.add.paste') &&
        s0.buttons[2][1] === uiT('ui.add.paste-title'),
      sig(addqs[0]) + ' vs ' + sig(addqs[1]));
    /* the dialog passes, fenced: zero network, the QUESTION_ADDED records
     * captured through the real console - both restored in a nested
     * finally, so a mid-leg throw still hands the page back its hooks */
    let A2 = null, B3 = null, A3 = null;   /* the replay + discard legs read these past the fence */
    let netCalls = 0;
    const hookLog = [];
    const origLog = console.log;
    const origFetch = window.fetch ? window.fetch.bind(window) : null;
    const origOpen = XMLHttpRequest.prototype.open;
    const origBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
    console.log = function (tag, payload) {
      if (tag === 'QUESTION_ADDED') hookLog.push(String(payload));
      return origLog.apply(console, arguments);
    };
    if (origFetch) window.fetch = function () {
      netCalls++; return origFetch.apply(null, arguments); };
    XMLHttpRequest.prototype.open = function () {
      netCalls++; return origOpen.apply(this, arguments); };
    if (origBeacon) navigator.sendBeacon = function () {
      netCalls++; return origBeacon.apply(null, arguments); };
    try {
      pasteBtn(rowsNow()[0]).click();   /* the quick-add row's own third button */
      const dlg = liveDlg();
      const ta = dlg ? dlg.querySelector('textarea') : null;
      const selEl = dlg ? dlg.querySelector('select') : null;
      const confirmBtn = dlg ? dlg.querySelector('button.confirm') : null;
      const cancelBtn = dlg ? Array.from(dlg.querySelectorAll('button'))
        .find((b) => b.textContent === uiT('ui.gaps.cancel')) : null;
      assert('u2-pasteadd: the dialog is the J4 recovery surface minus the gap \u2014 a modal <dialog> on <body> (class recovery pasteadd, zero new CSS), its own title, the J4 paste surface verbatim (label, hint, type select), and confirm armed ONLY by text',
        !!dlg && dlg.open === true && dlg.parentElement === document.body &&
          dlg.querySelector('h2').textContent === uiT('ui.pasteadd.dialog-title') &&
          !!ta && ta.id.indexOf('pasteadd-paste-') === 0 &&
          !!selEl && selEl.id.indexOf('pasteadd-type-') === 0 &&
          Array.from(selEl.options).map((o) => o.value).join(',') === 'multichoice,essay' &&
          dlg.querySelector('label').textContent === uiT('ui.gaps.paste-label') &&
          dlg.querySelector('.recovery-hint').textContent === uiT('ui.gaps.paste-hint') &&
          !!confirmBtn && !!cancelBtn && confirmBtn.disabled === true &&
          confirmBtn.textContent === uiT('ui.gaps.confirm', nextAddedIdentity(paper, 'essay').name),
        dlg ? 'open' : 'no dialog');
      if (!dlg) return;
      ta.value = '   ';
      fireInput(ta);
      assert('u2-pasteadd: the empty gate \u2014 a whitespace paste keeps confirm disabled and the preview on the J4 preview-empty line (nothing enters the model from silence)',
        confirmBtn.disabled === true &&
          Array.from(dlg.querySelectorAll('.recovery-empty')).length === 1 &&
          dlg.querySelector('.recovery-empty').textContent === uiT('ui.gaps.preview-empty'),
        '');
      ta.value = J4_GAP_PASTE;   /* the J4 twin paste \u2014 one classifier, two surfaces */
      fireInput(ta);
      const c = classifyPastedQuestion(J4_GAP_PASTE, {});
      const pl = Array.from(dlg.querySelectorAll('.recovery-line'));
      const opts = Array.from(dlg.querySelectorAll('.recovery-opt'));
      assert('u2-pasteadd: the live preview is the PURE classifier\u2019s own mirror over the STUB context \u2014 the code row from the live C2 identity (A02), the stem row, the option rows with the (correct) cue badge, the keys row; confirm reads the same identity and the type select auto-detects MCQ',
        confirmBtn.disabled === false &&
          confirmBtn.textContent === uiT('ui.gaps.confirm', 'A02') &&
          selEl.value === 'multichoice' &&
          pl.length === 4 &&
          pl[0].textContent === uiT('ui.gaps.preview-code', 'A02') &&
          pl[1].textContent === uiT('ui.gaps.preview-stem') + c.stem &&
          pl[2].textContent === uiT('ui.gaps.preview-options') &&
          opts.map((x) => x.textContent).join('|') === c.options.map((o) =>
            o.label + '. ' + (o.text || uiT('ui.noText')) +
            (o.correct ? ' ' + uiT('ui.gaps.option-correct') : '')).join('|') &&
          pl[3].textContent === uiT('ui.gaps.preview-keys') + c.correctLetters.join(', '),
        JSON.stringify(pl.map((x) => x.textContent)));
      confirmBtn.click();
      A2 = ID(paper, 'A2');
      const eA2 = SESSION_EDITS.get(name + '#A2');
      assert('u2-pasteadd: confirm appends the classified MCQ AT THE TAIL \u2014 the C2 A02 skeleton carrying the parse: stem html, four added options with the cue letter as a manual tick, zero flags left, and the blockers back to the parsed three',
        !!A2 && paper.questions.map((q) => q.id).join(',') === 'A1,B1,B2,A2' &&
          A2.type === 'multichoice' && A2.section === 'A' && A2.name === 'A02' &&
          A2.number === 2 && A2.sessionAdded === true &&
          A2.markingStyle === 'manual' && A2.grade === 1 && A2.graderInfo === '' &&
          A2.html === '<p>Which statement about the delta zone boundary is correct?</p>' &&
          A2.options.map((o) => o.html).join('|') ===
            '<p>It runs north along the ridge</p>|<p>It runs south along the aquifer</p>|' +
            '<p>It runs east of the marker</p>|<p>It runs west of the trial</p>' &&
          A2.options.map((o) => o.correct ? 1 : 0).join('') === '0100' &&
          A2.options.every((o, i) => o.origIdx == null && o.addIdx === i) &&
          flagCodes(paper, 'A2').length === 0 &&
          JSON.stringify(ADDED_QUESTIONS.get(name + '#A2')) ===
            '{"id":"A2","name":"A02","number":2,"type":"multichoice"}' &&
          !!eA2 && eA2.stem === '<p>Which statement about the delta zone boundary is correct?</p>' &&
          Array.isArray(eA2.added) && eA2.added.length === 4 &&
          eA2.added.every((o, i) => o.html === A2.options[i].html && o.marks === null) &&
          !('grader' in eA2) &&
          MANUAL_OVERRIDES.get(name + '#A2').join(',') === '1' &&
          exportBlockers(paper).map((b) => b.id).join(',') === 'A1,B1,B2',
        paper.questions.map((q) => q.id).join(','));
      const cA2 = entry().cardEl;
      const xml = buildMoodleXml(paper);
      assert('u2-pasteadd: the opened fold is an ORDINARY added question \u2014 the "added: MCQ-02" chip, the same audit composition the J4 recovery mints, the fold opened by the route, and the export carries the A02 name once with the cue tick as the only full credit',
        Array.from(cA2.querySelectorAll('.chip'))
          .some((x) => x.textContent === 'added: MCQ-02') &&
          !!foldOf(cA2, 'A2') && foldOf(cA2, 'A2').open === true &&
          editsAuditList(paper).join('|') ===
            'MCQ-02 added \u00b7 question text \u00b7 4 options added \u00b7 manual marks: option 2' &&
          (xml.match(/<name><text>A02<\/text><\/name>/g) || []).length === 1 &&
          xml.indexOf('It runs south along the aquifer') >= 0 &&
          (xml.match(/fraction="100"/g) || []).length === 1 &&
          (xml.match(/<question type="multichoice">/g) || []).length === 2 &&
          !validateMoodleXml(xml),
        editsAuditList(paper).join('|'));
      const fA2 = foldOf(cA2, 'A2');
      assert('u2-pasteadd: editing stays exactly as today \u2014 the fold renders the ordinary editor surface (one mark input per pasted option, the Add-an-option row, the added-question discard button), nothing bespoke for the pasted path',
        fA2.querySelectorAll('.mark-input').length === 4 &&
          Array.from(fA2.querySelectorAll('button'))
            .some((b) => b.textContent === '\u271a Add an option (appends at the end)') &&
          Array.from(fA2.querySelectorAll('button'))
            .filter((b) => b.textContent === '\u21BA Discard added question').length === 1,
        '');
      await waitDialogsGone();
      pasteBtn(rowsNow()[1]).click();   /* the BOTTOM row's button this time \u2014 both mounts do the same thing */
      const dlg2 = liveDlg();
      const ta2 = dlg2.querySelector('textarea');
      ta2.value = U2_SAQ_PASTE;
      fireInput(ta2);
      dlg2.querySelector('button.confirm').click();
      B3 = ID(paper, 'B3');
      const eB3 = SESSION_EDITS.get(name + '#B3');
      assert('u2-pasteadd: the SAQ paste rides the same road \u2014 auto-detected essay, appended B03 carrying the stem html and the model answer as graderInfo, grade 0 (marks are NEVER invented), the resolver clears missing-model-answer and keeps missing-marks, and the audit uses the marking-notes word (a paste is an edit, not an empty-region typing)',
        dlg2.querySelector('select').value === 'essay' &&
          paper.questions.map((q) => q.id).join(',') === 'A1,B1,B2,A2,B3' &&
          !!B3 && B3.type === 'essay' && B3.section === 'B' && B3.name === 'B03' &&
          B3.number === 3 && B3.sessionAdded === true && B3.grade === 0 &&
          B3.html === '<p>Explain how the delta zone water budget changes through the season.</p>' &&
          B3.graderInfo ===
            '<p>The delta zone recharges the aquifer in winter and loses the budget to evaporation in summer.</p>' &&
          flagCodes(paper, 'B3').join(',') === 'missing-marks' &&
          JSON.stringify(ADDED_QUESTIONS.get(name + '#B3')) ===
            '{"id":"B3","name":"B03","number":3,"type":"essay"}' &&
          !!eB3 && eB3.stem === B3.html && eB3.grader === B3.graderInfo &&
          !Array.isArray(eB3.added) && !MANUAL_OVERRIDES.has(name + '#B3') &&
          editsAuditList(paper)
            .indexOf('SAQ-03 added \u00b7 question text \u00b7 marking notes') >= 0 &&
          Array.from(entry().cardEl.querySelectorAll('.chip'))
            .some((x) => x.textContent === 'added: MCQ-02 \u00b7 SAQ-03') &&
          exportBlockers(paper).map((b) => b.id).join(',') === 'A1,B1,B2',
        paper.questions.map((q) => q.id).join(','));
      await waitDialogsGone();
      pasteBtn(rowsNow()[0]).click();
      const dlg3 = liveDlg();
      const ta3 = dlg3.querySelector('textarea');
      ta3.value = U2_PLAIN_MCQ_PASTE;
      fireInput(ta3);
      const keyLine = Array.from(dlg3.querySelectorAll('.recovery-line'))
        .filter((x) => x.textContent.indexOf(uiT('ui.gaps.preview-keys')) === 0);
      assert('u2-pasteadd: the no-cue MCQ NEGATIVE in preview \u2014 the keys row shows the em-dash (nothing detected), the four options still preview, and confirm admits it anyway (never a silent refusal)',
        keyLine.length === 1 &&
          keyLine[0].textContent === uiT('ui.gaps.preview-keys') + '\u2014' &&
          dlg3.querySelectorAll('.recovery-opt').length === 4 &&
          dlg3.querySelector('button.confirm').disabled === false,
        keyLine.map((x) => x.textContent).join('|'));
      dlg3.querySelector('button.confirm').click();
      A3 = ID(paper, 'A3');
      assert('u2-pasteadd: the no-cue MCQ lands FLAGGED, never invented marks \u2014 four unmarked options, markingStyle stays null, no override row anywhere, and the export blockers stay honest (A3 joins the list)',
        paper.questions.map((q) => q.id).join(',') === 'A1,B1,B2,A2,B3,A3' &&
          !!A3 && A3.type === 'multichoice' && A3.markingStyle === null &&
          A3.options.length === 4 &&
          A3.options.map((o) => o.plain).join('|') === 'Winter|Spring|Summer|Autumn' &&
          A3.options.every((o) => !o.correct) &&
          flagCodes(paper, 'A3').join(',') === 'no-correct-answer' &&
          !MANUAL_OVERRIDES.has(name + '#A3') &&
          editsAuditList(paper)
            .indexOf('MCQ-03 added \u00b7 question text \u00b7 4 options added') >= 0 &&
          exportBlockers(paper).map((b) => b.id).sort().join(',') === 'A1,A3,B1,B2',
        flagCodes(paper, 'A3').join(','));
      await waitDialogsGone();
      pasteBtn(rowsNow()[1]).click();
      const dlg4 = liveDlg();
      dlg4.querySelector('textarea').value = 'Explain nothing. This prose must never land.';
      fireInput(dlg4.querySelector('textarea'));
      Array.from(dlg4.querySelectorAll('button'))
        .find((b) => b.textContent === uiT('ui.gaps.cancel')).click();
      await waitDialogsGone();
      assert('u2-pasteadd: cancel is a NO-OP \u2014 dialog gone from the DOM, model unchanged, every store row untouched',
        document.querySelectorAll('dialog.recovery').length === 0 &&
          paper.questions.map((q) => q.id).join(',') === 'A1,B1,B2,A2,B3,A3' &&
          selfRows(ADDED_QUESTIONS) === 3 && selfRows(SESSION_EDITS) === 3,
        'dialogs=' + document.querySelectorAll('dialog.recovery').length +
          ' rows=' + selfRows(ADDED_QUESTIONS) + ',' + selfRows(SESSION_EDITS));
    } finally {
      console.log = origLog;
      if (origFetch) window.fetch = origFetch;
      XMLHttpRequest.prototype.open = origOpen;
      if (origBeacon) navigator.sendBeacon = origBeacon;
    }
    assert('u2-pasteadd: every confirm logs the CLICK PATH\u2019s own QUESTION_ADDED record \u2014 the same three fields, the same frozen identity, three additions',
      hookLog.length === 3 &&
        hookLog.map((r) => JSON.stringify(JSON.parse(r))).join('|') ===
          JSON.stringify({ file: UNANSWERED_FILE, question: 'A2', type: 'multichoice' }) + '|' +
          JSON.stringify({ file: UNANSWERED_FILE, question: 'B3', type: 'essay' }) + '|' +
          JSON.stringify({ file: UNANSWERED_FILE, question: 'A3', type: 'multichoice' }),
      hookLog.join('|'));
    assert('u2-pasteadd: the parse stays on this device \u2014 zero fetch / XHR.open / sendBeacon across every dialog pass (pure classifier, pure stores, no AI anywhere)',
      netCalls === 0, 'netCalls=' + netCalls);
    /* the re-parse replay: dropped bytes + the three stores rebuild every
     * pasted addition - the exact path every settings change runs */
    const auditBefore = editsAuditList(paper).join('|');
    const before = paper;
    reparseAll();
    let reborn = null;
    for (let i = 0; i < 400 && !reborn; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const e = entry() || {};
      if (e.paper && e.paper !== before && e.cardEl && foldOf(e.cardEl, 'A2')) reborn = e;
    }
    const rp = reborn ? reborn.paper : null;
    assert('u2-pasteadd: the re-parse replay \u2014 the dropped bytes plus the three stores rebuild all three additions at the same tail, with the same content, marks, model answer, flags and audit (the pasted path stores NOTHING bespoke)',
      !!reborn && rp.questions.map((q) => q.id).join(',') === 'A1,B1,B2,A2,B3,A3' &&
        !!ID(rp, 'A2') && ID(rp, 'A2').html === A2.html &&
        ID(rp, 'A2').options.map((o) => o.html).join('|') ===
          A2.options.map((o) => o.html).join('|') &&
        ID(rp, 'A2').markingStyle === 'manual' &&
        ID(rp, 'A2').options.map((o) => o.correct ? 1 : 0).join('') === '0100' &&
        flagCodes(rp, 'A2').length === 0 &&
        ID(rp, 'B3').graderInfo === B3.graderInfo &&
        flagCodes(rp, 'B3').join(',') === 'missing-marks' &&
        ID(rp, 'A3').markingStyle === null &&
        flagCodes(rp, 'A3').join(',') === 'no-correct-answer' &&
        editsAuditList(rp).join('|') === auditBefore,
      reborn ? editsAuditList(rp).join('|') : 'poll expired');
    /* the discard-citizen leg: the added-question's own discard route takes
     * the PASTED addition whole, exactly like a clicked one (guarded the
     * J5 way: if the replay poll ever expired this leg steps aside, never
     * letting its own throw mask the replay assert's failure detail) */
    if (reborn) {
      const preDiscard = rp;
      Array.from(foldOf(reborn.cardEl, 'A2').querySelectorAll('button'))
        .find((b) => b.textContent === '\u21BA Discard added question').click();
      let gone = null;
      for (let i = 0; i < 400 && !gone; i++) {
        await new Promise((r) => setTimeout(r, 10));
        const e = entry() || {};
        if (e.paper && e.paper !== preDiscard && e.cardEl && foldOf(e.cardEl, 'A3')) gone = e;
      }
      assert('u2-pasteadd: the discard button takes the PASTED addition whole \u2014 the A2 fold, its three store rows and its audit line all go, while B3 and A3 keep their places at the tail',
        !!gone && gone.paper.questions.map((q) => q.id).join(',') === 'A1,B1,B2,B3,A3' &&
          !foldOf(gone.cardEl, 'A2') &&
          !ADDED_QUESTIONS.has(name + '#A2') && !SESSION_EDITS.has(name + '#A2') &&
          !MANUAL_OVERRIDES.has(name + '#A2') &&
          editsAuditList(gone.paper).length === 2 &&
          editsAuditList(gone.paper).every((l) => l.indexOf('MCQ-02') !== 0),
        gone ? editsAuditList(gone.paper).join('|') : 'poll expired');
    }
  } finally {
    const belt = document.querySelector('dialog.recovery');
    if (belt) belt.remove();
    EDITING_ON.delete(name);
    STUDENT_VIEW.delete(name);
    for (const k of Array.from(ADDED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ========== U3 inline option-remove (Round U, 3 Dec) =========================
 * Spec (the backlog Round-U bullet): every MCQ option row carries its
 * own remove inline with its checkbox; the separate below-list remove
 * retires; the keyboard path stays usable; the student surface stays
 * untouched. INVENTORY FIRST (the honest shape): the inline per-row
 * \u2715 WITH its keep-guard predates the app split (git log -S optdel
 * lands in the G1 extract) and only the add button ever sat below the
 * list \u2014 the spec's end state already held at HEAD 153c20d, so
 * nothing below the list retires here. U3's real deltas: (1) the
 * control NAMES itself \u2014 aria-label = title, the H-rider edit-bar
 * precedent (tooltips are not accessible names; the guard's keep-note
 * must be the name assistive tech hears); zero new i18n keys, the G2
 * freeze stands. (2) The RIDER FIX the marking legs below forced:
 * onDeleteOption spliced q.options but left the manual override's
 * stored RENDER indices pointing past the splice \u2014 the next
 * override touch ticked a SURVIVOR (a marking jump) and a fresh click
 * on a survivor unticked instead of ticking (the stale index read
 * "already marked"); the store now rides the splice in onDeleteOption
 * itself: survivors pull down one, the deleted position drops out, and
 * an emptied entry takes the K-28 empty-untick route (the parsed
 * marking returns through the store-replaying re-parse). (3) THIS
 * DOM-driven suite: the standing suites exercised onDeleteOption only
 * through the reparse/replay applier at function level \u2014 never the
 * row control, never the \u2715-in-the-row shape the spec pins. Every
 * quoted string is the app's own uiT bytes on the synthetic-unanswered
 * seed; no real fixture material anywhere. */
async function checkU3OptRemove(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  FILES.push(file);
  PAPERS.push({ file, paper, freshParse: true });
  /* The runner hands this row a RAW parseDocx result - option tags
   *  deliberately absent (the D-suite discipline: "a raw parseDocx
   *  result deliberately has no tags"). Every REAL card is a reparseAll
   *  product and stamps them at load, so the staging mirrors the app's
   *  own stamp (12-ui reparseAll's line verbatim): originals get their
   *  Word-order tag, the add/remove routes stay honest through the row
   *  controls this suite drives. */
  for (const q of paper.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
  const entry = () => PAPERS.find((e) => e.file === file);
  const key = name + '#A1';
  const fold1 = () => { const en = entry(); return en && en.cardEl ?
    en.cardEl.querySelector('details.q[data-qid="A1"]') : null; };
  const rowsNow = () => { const f = fold1(); return f ?
    Array.from(f.querySelectorAll('.optwrap')) : []; };
  const delsNow = () => rowsNow().map((w) => w.querySelector('button.optdel'));
  const ticksNow = () => rowsNow().map((w) => {
    const cb = w.querySelector('input.mark-input');
    return cb ? cb.checked : null; });
  const q1 = () => { const en = entry(); return en && en.paper ?
    en.paper.questions.find((x) => x.id === 'A1') : null; };
  const marks = () => { const q = q1(); return q && q.options ?
    q.options.map((o) => (o.correct ? 1 : 0)).join('') : null; };
  const blockers = () => { const en = entry(); return en && en.paper ?
    exportBlockers(en.paper).map((b) => b.id + ':' + b.codes.join('+')).join('|') : null; };
  const expectAudit = (label, ...parts) =>
    uiT('ui.audit.entry', label, parts.join(' \u00b7 '));
  const audit = () => { const en = entry(); return en && en.paper ?
    editsAuditList(en.paper).join('|') : null; };
  const poll = async (cond) => {
    for (let i = 0; i < 400 && !cond(); i++)
      await new Promise((r) => setTimeout(r, 10));
    return cond();
  };
  /* the app's own EDIT_STRUCTURE records, captured through the real
   * console the way u2 captured QUESTION_ADDED - restored in the
   * finally, before the teardown, so the page always gets its hook back */
  const hookLog = [];
  const origLog = console.log;
  console.log = function (tag, payload) {
    if (tag === 'EDIT_STRUCTURE') hookLog.push(String(payload));
    return origLog.apply(console, arguments);
  };
  try {
    renderAllCards();
    /* LEG 0 - read mode stays quiet, the baseline guard sits open */
    const fold0 = fold1();
    assert('u3-optremove: read mode stays quiet \u2014 the fold renders zero remove controls while editing is off, and the untouched seed\u2019s guard sits open exactly as parsed',
      !!fold0 && fold0.querySelectorAll('button.optdel').length === 0 &&
        blockers() === 'A1:no-correct-answer|B1:missing-model-answer|B2:missing-model-answer',
      '');
    EDITING_ON.add(name);
    renderAllCards();
    let f1 = fold1();
    f1.open = true;
    const addBtn = () => f1 ?
      Array.from(f1.querySelectorAll('div.editrow button.editadd'))
        .find((b) => b.textContent === uiT('ui.folds.add-option')) : null;
    /* LEG 1 - add-then-remove nets to zero on the virgin stores */
    addBtn().click();
    await poll(() => rowsNow().length === 5);
    delsNow()[4].click();
    await poll(() => rowsNow().length === 4);
    assert('u3-optremove: add-then-remove nets to ZERO \u2014 the appended row\u2019s own \u2715 takes its store row with it: no edit entry, no override, no chip, no audit line, and the two EDIT_STRUCTURE records name the path (added 1, then the added row itself)',
      !!q1() && q1().options.length === 4 && !SESSION_EDITS.has(key) &&
        !MANUAL_OVERRIDES.has(key) && audit() === '' &&
        hookLog.length === 2 &&
        hookLog[0] === JSON.stringify({ file: name, question: 'A1', added: 1 }) &&
        hookLog[1] === JSON.stringify({ file: name, question: 'A1', deleted: 'added#0' }),
      JSON.stringify({ rows: rowsNow().length, log: hookLog }));
    /* LEG 2 - the spec's census: one control per row, inline with its
     * checkbox; a native focusable button; nothing removable below the
     * list anywhere (the only below-list affordance is the add button) */
    f1 = fold1();
    const rows = rowsNow();
    const dels = delsNow();
    assert('u3-optremove: every option row carries its own control IN ITS OWN ROW \u2014 one native focusable \u2715 per row (Tab + Enter by construction; the U5 rider now lays it on the row\u2019s second line with the editor, still inside its row), all of them inside their rows, and the only below-list affordance is the add button',
      rows.length === 4 && !!f1 &&
        f1.querySelectorAll('button.optdel').length === 4 &&
        f1.querySelectorAll('.optwrap button.optdel').length === 4 &&
        rows.every((w) => {
          const d = w.querySelector('button.optdel');
          const cb = w.querySelector('input.mark-input');
          return d && cb && d.tagName === 'BUTTON' && d.type === 'button' &&
            d.tabIndex === 0 && d.textContent === '\u2715' && !d.disabled &&
            w.querySelectorAll('button.optdel').length === 1 &&
            cb.type === 'checkbox';
        }) &&
        Array.from(f1.querySelectorAll('div.editrow'))
          .flatMap((r) => Array.from(r.querySelectorAll('button')))
          .every((b) => b.classList.contains('editadd') &&
            b.textContent === uiT('ui.folds.add-option')),
      JSON.stringify({ rows: rows.length, dels: dels.length }));
    assert('u3-optremove: the control NAMES itself \u2014 aria-label rides the state-appropriate title verbatim (the H-rider edit-bar precedent): the plain delete wording now, the keep-note in its place when the guard later disables it',
      dels.every((d) => d.title === uiT('ui.folds.optdel') &&
        d.getAttribute('aria-label') === uiT('ui.folds.optdel')),
      '');
    /* LEG 3 - the control is MCQ-only; essay folds stay control-free */
    const b1 = entry().cardEl.querySelector('details.q[data-qid="B1"]');
    assert('u3-optremove: the control is MCQ-only \u2014 essay folds carry no remove controls and no add-option row (their answer surface \u2014 the \u270e button \u2014 is untouched)',
      !!b1 && b1.querySelectorAll('button.optdel').length === 0 &&
        Array.from(b1.querySelectorAll('button'))
          .every((x) => x.textContent !== uiT('ui.folds.add-option')),
      '');
    /* LEG 4 - removing an ORIGINAL option: its Word identity, audit,
     * chip and record; nothing else moves */
    delsNow()[1].click();
    await poll(() => rowsNow().length === 3);
    const e4 = SESSION_EDITS.get(key);
    f1 = fold1();
    assert('u3-optremove: removing an ORIGINAL option \u2014 the store keeps its Word identity (deleted {1}), the audit line counts it, the hand-edited chip appears exactly as every other edit\u2019s does, the record names the original row, and the untouched guard is unchanged',
      !!q1() && q1().options.length === 3 &&
        q1().options.map((o) => o.origIdx).join(',') === '0,2,3' &&
        !!(e4 && e4.deleted && e4.deleted.size === 1 && e4.deleted.has(1)) &&
        audit() === expectAudit('MCQ-01', uiT('ui.audit.option-deleted', '2')) &&
        f1.textContent.indexOf(uiT('ui.folds.hand-edited')) >= 0 &&
        blockers() === 'A1:no-correct-answer|B1:missing-model-answer|B2:missing-model-answer' &&
        hookLog[2] === JSON.stringify({ file: name, question: 'A1', deleted: 'original#1' }),
      JSON.stringify({ audit: audit(), log: hookLog.slice(2) }));
    /* LEG 5a - two manual ticks on surviving rows 0 and 2; the store
     * composes [0,2], the guard opens, the audit reads Word labels */
    f1.querySelectorAll('.optwrap input.mark-input')[0].click();
    f1 = fold1();
    f1.querySelectorAll('.optwrap input.mark-input')[2].click();
    f1 = fold1();
    assert('u3-optremove: the row checkbox drives the override through the real control path \u2014 two ticks, override [0,2], the live flags and the rendered boxes agree, the guard opens, and the audit reads the ORIGINAL Word labels (1 and 4)',
      MANUAL_OVERRIDES.has(key) && MANUAL_OVERRIDES.get(key).join(',') === '0,2' &&
        marks() === '101' && ticksNow().join(',') === 'true,false,true' &&
        blockers() === 'B1:missing-model-answer|B2:missing-model-answer' &&
        audit() === expectAudit('MCQ-01',
          uiT('ui.audit.option-deleted', '2'),
          uiT('ui.audit.manual-marks', '1 + 4')),
      JSON.stringify({ ov: MANUAL_OVERRIDES.get(key), marks: marks(), audit: audit() }));
    /* LEG 5b - the rider fix's shift leg: removing the UNMARKED middle
     * row must pull the later tick's stored index down with it */
    delsNow()[1].click();
    await poll(() => rowsNow().length === 2);
    const e5 = SESSION_EDITS.get(key);
    assert('u3-optremove: the override RIDES the splice \u2014 removing the unmarked middle row pulls the later tick\u2019s stored index down with it ([0,2] -> [0,1]): the ticks stay on the SAME options, the guard stays open, the audit stays truthful, and the record names the original row',
      MANUAL_OVERRIDES.has(key) && MANUAL_OVERRIDES.get(key).join(',') === '0,1' &&
        !!q1() && q1().options.map((o) => o.origIdx).join(',') === '0,3' &&
        marks() === '11' && ticksNow().join(',') === 'true,true' &&
        blockers() === 'B1:missing-model-answer|B2:missing-model-answer' &&
        !!(e5 && e5.deleted && e5.deleted.size === 2) &&
        audit() === expectAudit('MCQ-01',
          uiT('ui.audit.option-deleted', '2 + 3'),
          uiT('ui.audit.manual-marks', '1 + 4')) &&
        hookLog[3] === JSON.stringify({ file: name, question: 'A1', deleted: 'original#2' }),
      JSON.stringify({ ov: MANUAL_OVERRIDES.get(key), audit: audit() }));
    /* LEG 5c - untick the lower survivor: the index the previous splice
     * MOVED is the one that comes out (store and ticked rows agree) */
    fold1().querySelectorAll('.optwrap input.mark-input')[1].click();
    assert('u3-optremove: unticking the lower mark after structure edits \u2014 the stored index the splice moved is the one that unticks: override [0], one tick left, the guard stays open, the audit thins to the surviving Word label',
      MANUAL_OVERRIDES.has(key) && MANUAL_OVERRIDES.get(key).join(',') === '0' &&
        marks() === '10' && ticksNow().join(',') === 'true,false' &&
        blockers() === 'B1:missing-model-answer|B2:missing-model-answer' &&
        audit() === expectAudit('MCQ-01',
          uiT('ui.audit.option-deleted', '2 + 3'),
          uiT('ui.audit.manual-marks', '1')),
      JSON.stringify({ ov: MANUAL_OVERRIDES.get(key), marks: marks() }));
    /* LEG 5d - the last mark goes WITH its option: removing the marked
     * row empties the override and takes the K-28 route; the stale [0]
     * that used to survive the splice was the defect (it ticked a
     * survivor on the next touch / swallowed the next tick) */
    delsNow()[0].click();
    const settled = await poll(() => !!q1() && rowsNow().length === 1 &&
      q1().markingStyle !== 'manual' && !MANUAL_OVERRIDES.has(key));
    f1 = fold1();
    const lastDel = delsNow()[0];
    assert('u3-optremove: removing the only marked row empties the override and takes the K-28 route \u2014 the question returns to its PARSED marking (unticked, guard flag back, blocker back), survives the re-parse with the SAME removals (only option 4 remains), and no stale override entry is left to jump a mark',
      settled && !MANUAL_OVERRIDES.has(key) &&
        !!q1() && q1().options.length === 1 &&
        q1().options[0].origIdx === 3 && marks() === '0' &&
        q1().markingStyle !== 'manual' &&
        blockers() === 'A1:no-correct-answer|B1:missing-model-answer|B2:missing-model-answer' &&
        audit() === expectAudit('MCQ-01', uiT('ui.audit.option-deleted', '1 + 2 + 3')) &&
        hookLog[4] === JSON.stringify({ file: name, question: 'A1', deleted: 'original#0' }),
      JSON.stringify({ ov: MANUAL_OVERRIDES.has(key), marks: marks(),
        audit: audit(), style: q1() && q1().markingStyle }));
    assert('u3-optremove: the keep-guard is the row\u2019s own visible no-op \u2014 the LAST row\u2019s \u2715 is disabled and its title AND aria-label together say the keep wording',
      !!lastDel && lastDel.disabled === true &&
        lastDel.title === uiT('ui.folds.optdel-keep') &&
        lastDel.getAttribute('aria-label') === uiT('ui.folds.optdel-keep'),
      lastDel ? lastDel.title : 'no row');
    lastDel.click();
    assert('u3-optremove: the disabled keep-guard click is a no-op by construction \u2014 the row survives, the store survives, the audit survives',
      rowsNow().length === 1 && !!q1() && q1().options.length === 1 &&
        audit() === expectAudit('MCQ-01', uiT('ui.audit.option-deleted', '1 + 2 + 3')),
      JSON.stringify({ rows: rowsNow().length }));
    /* LEG 5e - the survivor re-ticks CLEANLY: the click composes [0] from
     * the live rows - never the pre-fix stale read that unticked instead */
    fold1().querySelectorAll('.optwrap input.mark-input')[0].click();
    assert('u3-optremove: the survivor re-ticks after the marking rode the remove \u2014 the fresh click ends with a MARK (the pre-fix stale [0] read it as already-marked and reverted instead), and the audit\u2019s Word label follows the SURVIVOR (option 4)',
      MANUAL_OVERRIDES.has(key) && MANUAL_OVERRIDES.get(key).join(',') === '0' &&
        marks() === '1' && ticksNow().join(',') === 'true' &&
        blockers() === 'B1:missing-model-answer|B2:missing-model-answer' &&
        audit() === expectAudit('MCQ-01',
          uiT('ui.audit.option-deleted', '1 + 2 + 3'),
          uiT('ui.audit.manual-marks', '4')),
      JSON.stringify({ ov: MANUAL_OVERRIDES.get(key), marks: marks() }));
    /* LEG 6 - an ADDED row's own remove: the added bookkeeping empties,
     * the deletion entry STAYS (the original removals live in it), and
     * the override ABOVE the removed position never moves */
    f1 = fold1();
    Array.from(f1.querySelectorAll('div.editrow button.editadd'))
      .find((b) => b.textContent === uiT('ui.folds.add-option')).click();
    await poll(() => rowsNow().length === 2);
    delsNow()[1].click();
    await poll(() => rowsNow().length === 1);
    const e6 = SESSION_EDITS.get(key);
    assert('u3-optremove: an added row removes the same way \u2014 its store row empties while the question\u2019s entry STAYS (the original removals live in it), the override ticks nothing loose (the added row sat BELOW the mark), and the two records name the added path',
      !!(e6 && e6.deleted && e6.deleted.size === 3) &&
        Array.isArray(e6.added) && e6.added.length === 0 &&
        MANUAL_OVERRIDES.has(key) && MANUAL_OVERRIDES.get(key).join(',') === '0' &&
        !!q1() && q1().options.length === 1 && marks() === '1' &&
        audit() === expectAudit('MCQ-01',
          uiT('ui.audit.option-deleted', '1 + 2 + 3'),
          uiT('ui.audit.manual-marks', '4')) &&
        hookLog[5] === JSON.stringify({ file: name, question: 'A1', added: 1 }) &&
        hookLog[6] === JSON.stringify({ file: name, question: 'A1', deleted: 'added#0' }),
      JSON.stringify({ added: e6 && e6.added, log: hookLog.slice(5) }));
    /* LEG 7 - the student surface through every session edit this suite
     * made: no row control, no tick-box, no add row ever renders there */
    STUDENT_VIEW.add(name);
    renderAllCards();
    const stud = entry().cardEl;
    assert('u3-optremove: the student surface stays untouched \u2014 through three removals, a removal-emptied marking and a live tick, the student card never carries a remove control, a tick-box, an add row or a mark input (the NEVER-list holds)',
      stud.querySelectorAll('button.optdel').length === 0 &&
        stud.querySelectorAll('input.mark-input').length === 0 &&
        stud.querySelectorAll('button.editadd').length === 0 &&
        stud.querySelectorAll('div.editrow').length === 0,
      '');
    STUDENT_VIEW.delete(name);
  } finally {
    console.log = origLog;
    EDITING_ON.delete(name);
    STUDENT_VIEW.delete(name);
    for (const k of Array.from(ADDED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ========== U/Round U4 \u2014 the restrained readability pass (3 Dec) =========
 *  CSS-only: zero export bytes by construction, and the row proves the
 *  unit's headline LIVE \u2014 the seed's export bytes match U4_EXPORT_SHA256,
 *  minted designed-red from the hunt run's own detail line (the writer
 *  deliberate-red idiom). The pin is the SYNTHETIC seed's export SHA, a
 *  REAL_PRESENT-free value both worlds share; GOLDEN.moodleXmlSha256 is
 *  the REAL golden's pin and stays untouched. The rest of the row reads
 *  the LIVE stylesheet the real page loaded \u2014 CSSOM for authored
 *  rules, getComputedStyle on scratch nodes for resolved values: the
 *  readability delta (body + fa body 1.5 \u2192 1.6, fold-body air,
 *  .optwrap rows), the calmer warning surfaces (4px accents with BOTH
 *  [dir=rtl] mirrors moved in tandem; the gaps banner joining the
 *  warm-sand family, its pink literal retired), the focus/hover states
 *  (ONE keyboard ring; the primary CTA gaining its hover; the four
 *  hover-less chrome controls joining the standing blue-border idiom;
 *  the destructive pair getting the soft badbg hover), control
 *  consistency (.chip.edited folding onto the ok tokens), WCAG-AA
 *  computed LIVE from the resolved token pairs, and the author/student
 *  row parity surviving the pass. No staging, no FILES/PAPERS, no
 *  settings mutation \u2014 scratch nodes only, removed in the finally.
 *  World B runs this row too (synthetic seed, no REAL_PRESENT gate). */
async function checkU4Readability(paper, assert) {
  const U4_EXPORT_SHA256 = 'ACE6C964A3AE882D56248E0B88AADAA79BE4C03AB6C6DA07E6BE27638AD916A2';
  /* ^ minted from the hunt run's own red detail (the writer deliberate-
   *   red idiom): the seed's export SHA at HEAD b7f6e18, PRE-CSS \u2014 the
   *   pin holding green after the pass is the zero-export proof. */
  const sha = sha256Text(buildMoodleXml(paper));
  assert('u4-readability: ZERO export-byte changes \u2014 the pass is CSS-only and the writer stays byte-for-byte the seed\u2019s: the pre-CSS pin holds and the build is deterministic across twin runs',
    sha === U4_EXPORT_SHA256 && sha === sha256Text(buildMoodleXml(paper)),
    'GOT ' + sha);
  const sheet = Array.from(document.styleSheets).find((s) => (s.href || '').indexOf('css/app.css') >= 0);
  const allRules = [];
  if (sheet) {
    const walk = (list) => {
      for (const r of list) {
        if (r.style) allRules.push({ sel: String(r.selectorText || '').replace(/\s+/g, ''),
                                      css: String(r.style.cssText || '') });
        if (r.cssRules) walk(r.cssRules);
      }
    };
    walk(sheet.cssRules);
  }
  assert('u4-readability: the app stylesheet is the loaded, readable one \u2014 the pass\u2019s rules are live chrome on the page, not a parallel sheet',
    allRules.length > 100, 'rules=' + allRules.length);
  const ruleCss = (sel) => {
    const r = allRules.find((x) => x.sel === sel);
    return r ? r.css : '';
  };
  assert('u4-readability: typography breathing room, en base \u2014 the computed body leading reads 15px \u00d7 1.6 (24px)',
    getComputedStyle(document.body).lineHeight === '24px',
    'lh=' + getComputedStyle(document.body).lineHeight);
  assert('u4-readability: the fa body rule carries the SAME 1.6 \u2014 the authored siblings moved in tandem, fa/rtl mirror intact (en authored rule re-checked beside it)',
    ruleCss('body').indexOf('1.6') >= 0 && ruleCss('html[lang="fa-IR"]body').indexOf('1.6') >= 0,
    'en=' + ruleCss('body') + ' fa=' + ruleCss('html[lang="fa-IR"]body'));
  const scratch = [];
  try {
    const mk = (cls, parent) => {
      const el = document.createElement('div');
      el.className = cls;
      (parent || document.body).append(el);
      scratch.push(el);
      return el;
    };
    const comp = (el) => getComputedStyle(el);
    const banner = mk('banner');
    assert('u4-readability: calmer warning accents \u2014 the parse banner\u2019s warn edge halves to 4px and keeps the warn colour',
      comp(banner).borderLeftWidth === '4px' && comp(banner).borderLeftColor === 'rgb(138, 90, 0)',
      comp(banner).borderLeftWidth + '/' + comp(banner).borderLeftColor);
    assert('u4-readability: the rtl mirrors moved in tandem \u2014 [dir=rtl] .banner and [dir=rtl] .gaps-banner both read the 4px warn edge',
      ruleCss('[dir="rtl"].banner').indexOf('var(--warn)') >= 0 && ruleCss('[dir="rtl"].banner').indexOf('4px') >= 0 &&
        ruleCss('[dir="rtl"].gaps-banner').indexOf('var(--warn)') >= 0 && ruleCss('[dir="rtl"].gaps-banner').indexOf('4px') >= 0,
      'banner=' + ruleCss('[dir="rtl"].banner') + ' gaps=' + ruleCss('[dir="rtl"].gaps-banner'));
    const gaps = mk('gaps-banner');
    const guard = mk('guardbox');
    assert('u4-readability: one warm-sand warn family \u2014 the J4 gaps banner joins the guardbox\u2019s --warnbg (the odd pink literal retired) and halves its accent to 4px',
      comp(gaps).backgroundColor === 'rgb(253, 243, 223)' &&
        comp(gaps).backgroundColor === comp(guard).backgroundColor &&
        comp(gaps).borderLeftWidth === '4px',
      comp(gaps).backgroundColor + '/' + comp(gaps).borderLeftWidth);
    const dq = document.createElement('details');
    dq.className = 'q';
    document.body.append(dq);
    scratch.push(dq);
    const qbody = mk('body', dq);
    const wrap = mk('optwrap', qbody);
    assert('u4-readability: fold air \u2014 the question body\u2019s padding reads 6/16/14 and the option rows step to 2px',
      comp(qbody).paddingTop === '6px' && comp(qbody).paddingLeft === '16px' && comp(qbody).paddingBottom === '14px' &&
        comp(wrap).marginTop === '2px',
      comp(qbody).paddingTop + '/' + comp(qbody).paddingLeft + '/' + comp(qbody).paddingBottom +
        ' optwrap=' + comp(wrap).marginTop);
    const fv = allRules.filter((x) => x.sel.indexOf(':focus-visible') >= 0);
    assert('u4-readability: ONE keyboard ring \u2014 a single :focus-visible rule covers every interactive family (button, select, input, textarea, summary, contenteditable) in the theme blue',
      fv.length === 1 && fv[0].css.indexOf('var(--primary)') >= 0 &&
        fv[0].sel.indexOf('summary') >= 0 && fv[0].sel.indexOf('textarea') >= 0 &&
        fv[0].sel.indexOf('select') >= 0 && fv[0].sel.indexOf('[contenteditable="true"]') >= 0,
      'count=' + fv.length + ' css=' + (fv[0] ? fv[0].css : ''));
    assert('u4-readability: the primary CTA gains its hover \u2014 the Download button gets the primary-hover every other primary already had (back-to-top, picture-CTA)',
      ruleCss('button.download:hover').indexOf('var(--primary-hover)') >= 0 &&
        ruleCss('#back-to-top:hover').indexOf('var(--primary-hover)') >= 0,
      'download=' + ruleCss('button.download:hover') + ' top=' + ruleCss('#back-to-top:hover'));
    /* the browser serialises authored hex in rule cssText as rgb() in
     * some versions, hex in others \u2014 the probe accepts both forms. */
    const blueBorder = (sel) => {
      const css = ruleCss(sel);
      return css.indexOf('#2c6fb1') >= 0 || css.indexOf('rgb(44, 111, 177)') >= 0 ||
        css.indexOf('rgb(44,111,177)') >= 0;
    };
    assert('u4-readability: the four hover-less chrome controls join the standing blue-border hover idiom \u2014 editbar (danger excluded), add-row, settings buttons, swatches all read the theme blue like the standing picbtn/gapbtn/subset hovers',
      ['.editbarbutton:hover:not(.danger)', 'button.editadd:hover', 'button.settings-btn:hover',
       '.swatch:hover:not([disabled])', 'button.picbtn:hover', 'button.gapbtn:hover',
       'button.download.subset:hover'].every((s) => blueBorder(s)),
      'editbar=' + ruleCss('.editbarbutton:hover:not(.danger)') + ' picbtn=' + ruleCss('button.picbtn:hover'));
    assert('u4-readability: the destructive hover is its own family \u2014 the danger buttons and the option \u2715 get the soft badbg hover, never the blue chrome ring',
      ruleCss('button.danger:hover').indexOf('var(--badbg)') >= 0 &&
        ruleCss('button.optdel:hover:not([disabled])').indexOf('var(--badbg)') >= 0,
      'danger=' + ruleCss('button.danger:hover') + ' optdel=' + ruleCss('button.optdel:hover:not([disabled])'));
    const ed = mk('chip edited');
    const okc = mk('chip ok');
    assert('u4-readability: control consistency at the chips \u2014 the hand-edited chip folds onto the very --okbg/--ok tokens the ok chip wears (the near-duplicate green pair retired)',
      comp(ed).backgroundColor === comp(okc).backgroundColor && comp(ed).color === comp(okc).color &&
        comp(okc).backgroundColor === 'rgb(230, 246, 236)',
      comp(ed).backgroundColor + ' vs ' + comp(okc).backgroundColor);
    const lum = (c) => {
      const m = c.match(/\((\d+),\s*(\d+),\s*(\d+)/);
      const lin = (v) => { v = v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
      return .2126 * lin(+m[1]) + .7152 * lin(+m[2]) + .0722 * lin(+m[3]);
    };
    const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    const probe = mk('');
    const pair = (fgVar, bgVar) => {
      probe.style.color = 'var(' + fgVar + ')';
      probe.style.backgroundColor = 'var(' + bgVar + ')';
      const c = getComputedStyle(probe);
      return ratio(c.color, c.backgroundColor);
    };
    assert('u4-readability: WCAG-AA text contrast holds LIVE \u2014 muted-on-card, warn-on-warnbg, ok-on-okbg and bad-on-card all compute at 4.5:1 or better from the resolved tokens',
      pair('--muted', '--card') >= 4.5 && pair('--warn', '--warnbg') >= 4.5 &&
        pair('--ok', '--okbg') >= 4.5 && pair('--bad', '--card') >= 4.5,
      'muted=' + pair('--muted', '--card').toFixed(2) + ' warn=' + pair('--warn', '--warnbg').toFixed(2) +
        ' ok=' + pair('--ok', '--okbg').toFixed(2) + ' bad=' + pair('--bad', '--card').toFixed(2));
    const ar = mk('optrow');
    const sv = mk('sv-opt');
    assert('u4-readability: the author/student surface parity survives the pass \u2014 the option rows keep identical padding, radius and type size on both sides of the preview split',
      comp(ar).padding === comp(sv).padding && comp(ar).borderRadius === comp(sv).borderRadius &&
        comp(ar).fontSize === comp(sv).fontSize,
      comp(ar).padding + ' vs ' + comp(sv).padding);
  } finally {
    for (const el of scratch) el.remove();
  }
}

/* ========== Rider U5 \u2014 the author's two-line option row (3 Dec) =========
 *  Requirement of record, verbatim: option rows render as "line1:
 *  checkbox, line2: [remove btn] [option editor]". CSS-ONLY by decision,
 *  disclosed: the DOM already orders every piece (the marking label
 *  with its tick-box and Moodle position, then the editor, then the
 *  \u2715), so flex `order` in css/app.css lays out the author's shape
 *  \u2014 12-ui.js, the writer and every binding stay untouched and the
 *  export bytes cannot move by construction, which the headline pins
 *  live against BOTH standing seed pins (K_PINS.unansweredDefaultSha256
 *  === E_PINS.groupedMcqFirstSha256, the J2 byte-silence pair). :has()
 *  scopes the flex to EDIT rows alone (only they carry the \u2715), so
 *  read rows and the student surface keep today's pixels \u2014 pinned
 *  by the read-row block-flow check. The geometry asserts measure
 *  STRUCTURE through getBoundingClientRect relations only (no pixel
 *  constants): the tick-box strictly above the [\u2715][editor] pair,
 *  the pair sharing one visual line, the ltr pair in the author's
 *  order with line 2 starting at the marking row\u2019s own left edge,
 *  the Moodle position (.ornum) staying on line 1 with its tick-box
 *  (the disclosed reading of the two lines), and the dir=rtl mirror
 *  flipping the pair (the \u2715 reads FIRST from the right, line 2
 *  starting at the marking row\u2019s own right edge). The rtl leg is a LIVE layout attribute probe
 *  (the dir attribute drives the flow and every physical rule without
 *  an app re-render); restored in the finally with the staging.
 *  World B runs this row too (synthetic seed, no REAL_PRESENT gate). */
async function checkU5OptLayout(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const html = document.documentElement;
  const hadDir = html.getAttribute('dir');
  FILES.push(file);
  PAPERS.push({ file, paper, freshParse: true });
  /* the u3 lesson verbatim: the runner hands a RAW parseDocx result \u2014
   *  mirror reparseAll's option-tag stamp so the edit rows ride the same
   *  honest route every real card does. */
  for (const q of paper.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
  const entry = () => PAPERS.find((e) => e.file === file);
  const fold1 = () => { const en = entry(); return en && en.cardEl ?
    en.cardEl.querySelector('details.q[data-qid="A1"]') : null; };
  try {
    const sha = sha256Text(buildMoodleXml(paper));
    assert('u5-optlayout: ZERO export-byte changes \u2014 the layout pass is CSS-only, and the seed\u2019s export still equals BOTH standing seed pins (the J2 byte-silence pair), rebuilt deterministically inside the assert',
      sha === K_PINS.unansweredDefaultSha256 &&
        sha === E_PINS.groupedMcqFirstSha256 &&
        sha === sha256Text(buildMoodleXml(paper)),
      'GOT ' + sha);
    renderAllCards();
    const f0 = fold1();
    f0.open = true;
    const readWraps = Array.from(f0.querySelectorAll('.optwrap'));
    assert('u5-optlayout: read rows keep today\u2019s layout \u2014 with editing off (no \u2715 anywhere), the :has()-scoped flex never touches a non-edit row: every read .optwrap still resolves the base sheet\u2019s block flow',
      readWraps.length > 0 &&
        readWraps.every((w) => getComputedStyle(w).display === 'block'),
      readWraps.map((w) => getComputedStyle(w).display).join(','));
    EDITING_ON.add(name);
    renderAllCards();
    const f1 = fold1();
    f1.open = true;
    const box = (n) => n.getBoundingClientRect();
    const parts = (w) => ({
      row: box(w.querySelector('label.optrow')),
      cb: box(w.querySelector('input.mark-input')),
      orn: box(w.querySelector('span.ornum')),
      del: box(w.querySelector('button.optdel')),
      ed: box(w.querySelector('.ohtml, .orichEdit')) });
    const rows = Array.from(f1.querySelectorAll('.optwrap'));
    const ps = rows.map(parts);
    assert('u5-optlayout: line 1 is the checkbox \u2014 every option row\u2019s tick-box sits STRICTLY above its [\u2715][editor] pair, the two visual lines the author specified',
      ps.every((p) => p.cb.bottom <= Math.min(p.del.top, p.ed.top) + 0.5),
      JSON.stringify(ps.map((p) => [p.cb.bottom, p.del.top, p.ed.top])));
    assert('u5-optlayout: line 2 is the pair \u2014 the \u2715 and the option editor share ONE visual line in every row (their vertical ranges overlap)',
      ps.every((p) => p.del.top < p.ed.bottom - 1 && p.ed.top < p.del.bottom - 1),
      JSON.stringify(ps.map((p) => [p.del.top, p.del.bottom, p.ed.top, p.ed.bottom])));
    assert('u5-optlayout: the pair reads [remove btn] [option editor] in ltr \u2014 the \u2715 comes first exactly as the author wrote it, and line 2 starts under the marking row (the two rows\u2019 left edges align; the tick-box and the \u2715 glyph visually share the first column)',
      ps.every((p) => p.del.right <= p.ed.left + 0.5 && Math.abs(p.del.left - p.row.left) <= 1),
      JSON.stringify(ps.map((p) => [p.del.right, p.ed.left, p.del.left, p.row.left])));
    assert('u5-optlayout: the Moodle position stays on line 1 with its tick-box \u2014 the option letter rides the marking label, not the edit line (the disclosed reading of the author\u2019s two lines)',
      ps.every((p) => p.orn.top < p.cb.bottom - 1 && p.cb.top < p.orn.bottom - 1 &&
        p.orn.bottom <= Math.min(p.del.top, p.ed.top) + 0.5),
      JSON.stringify(ps.map((p) => [p.orn.top, p.orn.bottom, p.cb.top, p.cb.bottom])));
    /* the rtl mirror \u2014 a live layout flip only: the [dir] attribute
     *  drives the flow direction and every physical rule; no locale
     *  change, no re-render, no store touched; restored in the finally. */
    html.setAttribute('dir', 'rtl');
    const rp = rows.map(parts);
    assert('u5-optlayout: dir=rtl mirrors the pair \u2014 the \u2715 reads FIRST from the right (the editor falls to its LEFT), line 2 still starts at the marking row\u2019s own right edge (mirrored alignment), and the tick-box stays strictly above',
      rp.every((p) => p.ed.right <= p.del.left + 0.5 &&
        Math.abs(p.del.right - p.row.right) <= 1 &&
        p.cb.bottom <= Math.min(p.del.top, p.ed.top) + 0.5),
      JSON.stringify(rp.map((p) => [p.ed.right, p.del.left, p.del.right, p.row.right])));
  } finally {
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ========== Rider U6 \u2014 the review list finds its voice (3 Dec) ==========
 *  The author's ask: the review list section needs a DISTINCT colour so
 *  users notice it, ESCALATED when any warning-marked row is inside
 *  (the author wrote \u26A0). Chosen hooks, named for the report: the
 *  review fold carries .reviewfold (BOTH 12-ui render sites \u2014 the
 *  zero-question card and the normal card bottom) and the \u26A0-prefixed
 *  parse-warning rows carry .note-warn \u2014 a FOUR-LINE structural delta
 *  in 12-ui.js, disclosed, because the \u26A0 marker is ui.picknote.prefix
 *  TEXT, which no CSS selector can see; everything else lives in
 *  css/app.css. V3 (Round V part 1) found the teal voice; V4B (Round V
 *  part 2, the author's ruled re-voice) INVERTS it: the review tiles
 *  paint the STRONG amber family now \u2014 plain-distinct paints the
 *  #F9EECC field with the 4px var(--warn) edge (the DISCLOSED house
 *  reuse: an edge, never a field), and the escalated state DEEPENS
 *  WITHIN the family via :has(.note-warn) (the #F3DCA8 field, the
 *  #6B4500 edge DOUBLED to 8px, the .qname + note re-inked together)
 *  \u2014 structural cues beside the hue, never colour-alone; the retired
 *  teal quartet (#E2F3F0/#C9E6E1/#0F766E/#0B5D57) becomes the
 *  NEVER-PAINT set on review tiles; the question-side amber surfaces
 *  keep their own var(--warnbg)/var(--warn) untouched; and v4b also
 *  births the folds OPEN (12-ui, both build sites) with a >=8px
 *  .qname<->.note computed gap (flow-native margin-inline-start,
 *  asserted in the v3 row \u2014 v-rows are corpus-exempt). Probe
 *  method: three staged folds
 *  render through the app's real card path (a zero-question paper with
 *  a dropped line only = plain-distinct; one with a \u26A0 parse warning
 *  = escalated; the handed seed with a site-2 dropped line = the normal
 *  card's fold) and every colour is read as a RELATION through resolved
 *  computed styles \u2014 no notation assumptions (the U4 lesson): neutral
 *  is the same page's own question-fold summary, and every expected hue
 *  is resolved through a scratch probe set to the very token or literal,
 *  compared as computed strings. WCAG-AA is measured LIVE on the new
 *  surfaces. dir=rtl re-measures both the mirror (the edges flip to
 *  the right \u2014 the 4px plain edge and the DOUBLED 8px escalated edge
 *  alike) and the distinct/escalated relations; restored in the finally.
 *  Zero export bytes: the headline pins both standing seed exports.
 *  World B runs this row too (staged synthetics, no REAL_PRESENT gate). */
async function checkU6ReviewVoice(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const html = document.documentElement;
  const hadDir = html.getAttribute('dir');
  const savedDrop = paper.droppedLines;
  const fA = new File([SELFTEST_BYTES['synthetic-unanswered']], 'rider-u6-plain.docx');
  const fB = new File([SELFTEST_BYTES['synthetic-unanswered']], 'rider-u6-warn.docx');
  const fS = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const pA = { fileName: fA.name, questions: [], flags: [], meta: {},
    droppedLines: ['rider u6 site-1 dropped probe'], parseWarnings: [] };
  const pB = { fileName: fB.name, questions: [], flags: [], meta: {},
    droppedLines: [], parseWarnings: ['rider u6 parse-warning probe'] };
  const scratch = [];
  const mk = () => { const el = document.createElement('div');
    document.body.append(el); scratch.push(el); return el; };
  const probe = document.createElement('div');
  document.body.append(probe); scratch.push(probe);
  const resolveColor = (val) => { probe.style.color = val;
    return getComputedStyle(probe).color; };
  const sumOf = (f) => f ? f.querySelector(':scope > summary') : null;
  try {
    const sha = sha256Text(buildMoodleXml(paper));
    assert('u6-reviewvoice: ZERO export-byte changes \u2014 the treatment is presentational chrome, and the seed\u2019s export still equals BOTH standing seed pins (the J2 byte-silence pair), rebuilt deterministically inside the assert',
      sha === K_PINS.unansweredDefaultSha256 &&
        sha === E_PINS.groupedMcqFirstSha256 &&
        sha === sha256Text(buildMoodleXml(paper)),
      'GOT ' + sha);
    paper.droppedLines = ['rider u6 site-2 dropped probe'];
    FILES.push(fA, fB, fS);
    PAPERS.push({ file: fA, paper: pA, freshParse: false },
      { file: fB, paper: pB, freshParse: false },
      { file: fS, paper, freshParse: false });
    renderAllCards();
    const cardOf = (f) => { const en = PAPERS.find((e) => e.file === f);
      return en && en.cardEl ? en.cardEl : null; };
    const plainFold = cardOf(fA) ? cardOf(fA).querySelector('details.q.reviewfold') : null;
    const warnFold = cardOf(fB) ? cardOf(fB).querySelector('details.q.reviewfold') : null;
    const site2Fold = cardOf(fS) ? cardOf(fS).querySelector('details.q.reviewfold') : null;
    const neutralSum = cardOf(fS) ?
      sumOf(cardOf(fS).querySelector('details.q[data-qid="A1"]')) : null;
    const warnRows = warnFold ? Array.from(warnFold.querySelectorAll('.note-warn')) : [];
    assert('u6-reviewvoice: the hooks are live on both render sites \u2014 three review folds carry .reviewfold (the zero-question card\u2019s and the normal card\u2019s own builder roles), exactly the \u26A0-marked parse-warning rows carry .note-warn (the escalation\u2019s driver, its text really holding the \u26A0 marker), the plain-dropped-only folds carry none, and the normal card keeps its question folds beside the review fold',
      !!plainFold && !!warnFold && !!site2Fold && !!neutralSum &&
        warnRows.length === 1 && /\u26A0/.test(warnRows[0].textContent) &&
        plainFold.querySelectorAll('.note-warn').length === 0 &&
        site2Fold.querySelectorAll('.note-warn').length === 0 &&
        site2Fold.parentElement.querySelectorAll('details.q[data-qid]').length > 0,
      JSON.stringify({ plain: !!plainFold, warn: !!warnFold, site2: !!site2Fold }));
    /* every colour below is a RELATION on resolved computed strings \u2014
     *  literals and var() tokens pass through the same scratch probe, so
     *  any notation qualifies (the U4 lesson); no pixel constants ride:
     *  neutral reads as a clean scratch node\u2019s own background, the
     *  expected hues as the very tokens and literals of the house. */
    const expNoBg = getComputedStyle(probe).backgroundColor;
    /* V4B re-voice: the amber family owns the review tiles now. The local
     *  names keep their roles below: expDistinct/expEscalate are the tile
     *  FIELDS, expPrimary the plain EDGE ink (now the DISCLOSED house
     *  var(--warn) reuse \u2014 an edge, never a field), expWarn the
     *  escalated edge+title ink \u2014 while the two warn-house probes
     *  re-purpose as the QUESTION-side separation refs: fields must
     *  differ from var(--warnbg), the escalated ink from var(--warn),
     *  the plain edge MAY equal it; the four retired teal values join
     *  as the NEVER-PAINT probes folded into the two tile asserts. */
    const expDistinct = resolveColor('#F9EECC');       /* V4B: the plain strong-amber field */
    const expEscalate = resolveColor('#F3DCA8');       /* V4B: the deepened escalated field */
    const expPrimary = resolveColor('var(--warn)');    /* V4B: the plain edge \u2014 the DISCLOSED house reuse */
    const expWarn = resolveColor('#6B4500');            /* V4B: the deep amber ink, escalated */
    const expAmberBg = resolveColor('var(--warnbg)');  /* V4B: the QUESTION-side field ref \u2014 review fields must differ */
    const expAmberInk = resolveColor('var(--warn)');   /* V4B: the QUESTION-side ink ref \u2014 escalated ink must differ */
    const expRetiredField = resolveColor('#E2F3F0');   /* V4B: retired teal \u2014 NEVER-PAINT, plain field */
    const expRetiredDeep = resolveColor('#C9E6E1');    /* V4B: retired teal \u2014 NEVER-PAINT, escalated field */
    const expRetiredEdge = resolveColor('#0F766E');    /* V4B: retired teal \u2014 NEVER-PAINT, edges */
    const expRetiredInk = resolveColor('#0B5D57');     /* V4B: retired teal \u2014 NEVER-PAINT, inks */
    const expMuted = resolveColor('var(--muted)');     /* V3: the standing note voice, kept on the plain tile */
    const comp = (n2) => getComputedStyle(n2);
    const nooks = 'the .reviewfold/.note-warn hooks are absent \u2014 the 12-ui stamps are this unit\u2019s still-unlanded delta';
    const plainSum = sumOf(plainFold);
    const warnSum = sumOf(warnFold);
    const neutralBg = comp(neutralSum).backgroundColor;
    assert('u6-reviewvoice: PLAIN reads DISTINCT off the page-neutral \u2014 the review fold\u2019s summary paints the STRONG AMBER review tile (the #F9EECC field, DEEPER than the question-side warnbg surfaces, with the 4px var(--warn) edge \u2014 the DISCLOSED house reuse, an edge never a field; the V4B re-voice) while the very page\u2019s own question-fold summary keeps NO background beside it (the relation the author asked for; each side a resolved computed string, any notation)',
      !!plainSum &&
        comp(plainSum).backgroundColor === expDistinct &&
        comp(plainSum).backgroundColor !== neutralBg &&
        neutralBg === expNoBg &&
        parseFloat(comp(plainSum).borderLeftWidth) === 4 &&
        comp(plainSum).backgroundColor !== expAmberBg &&
        comp(plainSum).backgroundColor !== expRetiredField &&
        comp(plainSum).borderLeftColor === expPrimary &&
        comp(plainSum).borderLeftColor !== expRetiredEdge,
      plainSum ? JSON.stringify({ got: comp(plainSum).backgroundColor, neutral: neutralBg,
        edge: comp(plainSum).borderLeftWidth + '/' + comp(plainSum).borderLeftColor }) : nooks);
    assert('u6-reviewvoice: ESCALATED outranks plain-distinct \u2014 the fold holding a \u26A0-marked warning DEEPENS WITHIN the amber family (the #F3DCA8 field, the #6B4500 edge DOUBLED to 8px, the fold title AND its note line both re-inked in the same deep amber \u2014 structural cues beside the hue, so the escalation never rides colour alone), stays OFF the question-side warn surfaces and the retired teal quartet alike, and reads as a DIFFERENT colour from its plain-distinct sibling, whose strong-amber tile holds still (its note keeps the standing muted voice)',
      !!plainSum && !!warnSum &&
        comp(warnSum).backgroundColor === expEscalate &&
        comp(warnSum).backgroundColor !== comp(plainSum).backgroundColor &&
        comp(warnSum).borderLeftColor === expWarn &&
        comp(plainSum).borderLeftColor === expPrimary &&
        parseFloat(comp(plainSum).borderLeftWidth) === 4 &&
        parseFloat(comp(warnSum).borderLeftWidth) === 8 &&
        comp(warnSum).backgroundColor !== expAmberBg &&
        comp(warnSum).borderLeftColor !== expAmberInk &&
        comp(warnSum).backgroundColor !== expRetiredDeep &&
        comp(warnSum.querySelector('.qname')).color !== expRetiredInk &&
        comp(warnSum.querySelector('.qname')).color === expWarn &&
        comp(warnSum.querySelector('.note')).color === expWarn &&
        comp(plainSum.querySelector('.qname')).color === comp(neutralSum.querySelector('.qname')).color &&
        comp(plainSum.querySelector('.note')).color === expMuted,
      warnSum ? JSON.stringify({ got: comp(warnSum).backgroundColor,
        title: comp(warnSum.querySelector('.qname')).color,
        note: comp(warnSum.querySelector('.note')).color }) : nooks);
    /* WCAG-AA measured live on the very spans the tiles paint \u2014 u4\u2019s
     *  lum/ratio idiom verbatim, no authored constants. */
    const lum = (c) => {
      const m = c.match(/\((\d+),\s*(\d+),\s*(\d+)/);
      const lin = (v) => { v = v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
      return .2126 * lin(+m[1]) + .7152 * lin(+m[2]) + .0722 * lin(+m[3]);
    };
    const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    const tilePairs = [];
    for (const sum of [plainSum, warnSum]) {
      if (!sum) continue;
      for (const t of sum.children)
        if (t.textContent.trim())
          tilePairs.push((t.className || 'span') + ':' + ratio(comp(t).color, comp(sum).backgroundColor).toFixed(2));
    }
    assert('u6-reviewvoice: WCAG-AA measured LIVE on both new tiles \u2014 every text span the folded headers paint (the fold title and its note) holds 4.5:1 or better against its own tile, strong-amber plain and deepened-amber escalated alike (the V4B re-voice family, the resolved computed colours of today\u2019s sheet)',
      !!plainSum && !!warnSum && tilePairs.length >= 4 &&
        tilePairs.every((tag) => parseFloat(tag.split(':')[1]) >= 4.5),
      tilePairs.length ? JSON.stringify(tilePairs) : nooks);
    const site2Card = cardOf(fS);
    const otherSums = site2Card ?
      Array.from(site2Card.querySelectorAll('details.q:not(.reviewfold) > summary')) : [];
    assert('u6-reviewvoice: the voice is the REVIEW FOLD\u2019S ALONE \u2014 exactly one .reviewfold per staged card and no \u26A0 row outside the escalated fold, while on the normal card every OTHER fold (question folds, any tombstone) keeps the page\u2019s own plain header, so the colour reads as the review-list marker, never a page-wide restyle',
      cardOf(fA) && cardOf(fB) && site2Card &&
        cardOf(fA).querySelectorAll('.reviewfold').length === 1 &&
        cardOf(fB).querySelectorAll('.reviewfold').length === 1 &&
        site2Card.querySelectorAll('.reviewfold').length === 1 &&
        site2Card.querySelectorAll('.note-warn').length === 0 &&
        otherSums.length > 0 &&
        otherSums.every((s2) => comp(s2).backgroundColor === expNoBg),
      JSON.stringify({ s1: cardOf(fA) ? cardOf(fA).querySelectorAll('.reviewfold').length : -1,
        bgs: Array.from(new Set(otherSums.map((s2) => comp(s2).backgroundColor))) }));
    /* the rtl leg \u2014 the same live layout attribute probe as u5: the
     *  tile\u2019s edge rides border-inline-start, so dir=rtl moves it to
     *  the right with the flow itself; the assert measures the resolved
     *  physicals and so proves the mirror without a single [dir=rtl]
     *  mirror line in the sheet; the attribute is restored in the
     *  finally. */
    html.setAttribute('dir', 'rtl');
    assert('u6-reviewvoice: dir=rtl MIRRORS both tiles honestly \u2014 the flow-native inline edge moves to the right on both (the 4px var(--warn) edge on plain, the DOUBLED 8px deep-amber edge on escalated) while both colour relations still hold (distinct still off the page-neutral, escalated still apart from plain and still inside the amber family), the flip riding the same border-inline-start as the U5 pair',
      !!plainSum && !!warnSum &&
        parseFloat(comp(plainSum).borderRightWidth) === 4 &&
        parseFloat(comp(plainSum).borderLeftWidth) === 0 &&
        parseFloat(comp(warnSum).borderRightWidth) === 8 &&
        parseFloat(comp(warnSum).borderLeftWidth) === 0 &&
        comp(plainSum).borderRightColor === expPrimary &&
        comp(warnSum).borderRightColor === expWarn &&
        comp(plainSum).backgroundColor === expDistinct &&
        comp(warnSum).backgroundColor === expEscalate &&
        comp(plainSum).backgroundColor !== neutralBg,
      (plainSum && warnSum) ? JSON.stringify({
        pw: comp(plainSum).borderRightWidth, ww: comp(warnSum).borderRightWidth,
        pc: comp(plainSum).borderRightColor, wc: comp(warnSum).borderRightColor }) : nooks);
  } finally {
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    paper.droppedLines = savedDrop;
    for (const f of [fA, fB, fS]) {
      const i = FILES.indexOf(f);
      if (i >= 0) FILES.splice(i, 1);
    }
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && (PAPERS[i].file === fA || PAPERS[i].file === fB || PAPERS[i].file === fS))
        PAPERS.splice(i, 1);
    for (const node of scratch) node.remove();
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ========== Rider U7 \u2014 the fa About speaks the author's own words (3 Dec) ==========
 *  The author's ask: replace the fa VALUES of about.p1..p5 with the
 *  author's own Persian wording, VERBATIM; en and pl untouched; no key
 *  may move (the freeze must stand \u2014 values only, no mint). The old
 *  fa set was the Round-G placeholder: p1/p5 translated, p2/p3/p4 the
 *  untranslated English trio (the never-translate-set era for fa's
 *  About ended here; i18n/completeness's list re-scoped off fa in
 *  tandem, pl keeps its trio).
 *  Provenance, disclosed: two independent encodings of the relayed
 *  texts existed before the splice \u2014 the raw relay and this suite's
 *  own \uXXXX transcription \u2014 verified codepoint-for-codepoint by
 *  the audit script before anything was written. The suite composes
 *  its expected copy IN-SOURCE, so a corrupted dictionary value
 *  cannot self-pass by construction. 7 asserts, no fixture (the
 *  i18n-row house: runs on every bare-load sweep):
 *    1. fa carries the author's five byte-exact.
 *    2. en's five keep the Round-F master bytes (fa-only splice,
 *       collateral pinned).
 *    3. pl's five keep the G set (translated p1/p5 + the
 *       byte-verbatim legal trio \u2014 pl is NOT the exception; fa is).
 *    4. fa left the en-verbatim family on all five (the legal trio
 *       included).
 *    5. LIVE render identity: setUiLang('fa'), direct
 *       buildAboutPanel() (the self-test surface never mounts it \u2014
 *       13's tail gates on !SELFTEST_MODE), the five <p> nodes of
 *       #about .about-panel read in settled p1..p5 order, root
 *       dir=rtl while fa is live.
 *    6. key-set invisibility: the re-run freeze hash still equals
 *       G2_PINS.localeKeySetsSha256.
 *    7. no-trace finally: #about removed, root restored to en-GB
 *       with the dir attribute removed (en restore semantics).
 *  Zero export bytes, zero CSS, zero 12-ui stamps: dictionary VALUES
 *  only. World B runs this row too (no REAL_PRESENT gate). */
function checkU7AboutFa(assert) {
  const KEYS = ['about.p1', 'about.p2', 'about.p3', 'about.p4', 'about.p5'];
  const pk = (k) => k.slice(6);   /* 'about.p1' \u2192 'p1' */
  const head = (v) => JSON.stringify(String(v).slice(0, 22));

  /* The author's five, composed here from lowercase \uXXXX escapes. */
  const authored = {
    p1: '\u0628\u0631\u06AF\u0647\u200C\u0647\u0627\u06CC \u0627\u0645\u062A\u062D\u0627\u0646\u06CC Word (.docx) \u2192 Moodle XML. \u062A\u0628\u062F\u06CC\u0644 \u06A9\u0627\u0645\u0644\u0627\u064B \u062F\u0631 \u0645\u0631\u0648\u0631\u06AF\u0631 \u0634\u0645\u0627 \u0627\u0646\u062C\u0627\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F: \u0647\u06CC\u0686 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0634\u0628\u06A9\u0647\u200C\u0627\u06CC \u0627\u0645\u06A9\u0627\u0646\u200C\u067E\u0630\u06CC\u0631 \u0646\u06CC\u0633\u062A \u0648 \u0628\u0631\u06AF\u0647\u200C\u0647\u0627\u06CC \u0627\u0645\u062A\u062D\u0627\u0646\u06CC \u0647\u0631\u06AF\u0632 \u0627\u0632 \u062F\u0633\u062A\u06AF\u0627\u0647 \u0634\u0645\u0627 \u062E\u0627\u0631\u062C \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F.',
    p2: '(c) 2026 Mark Ghara. \u062A\u0645\u0627\u0645\u06CC \u062D\u0642\u0648\u0642 \u0645\u062D\u0641\u0648\u0638 \u0627\u0633\u062A.',
    p3: '\u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0631\u0627\u06CC\u06AF\u0627\u0646: \u0634\u062E\u0635\u06CC \u0648 \u063A\u06CC\u0631\u062A\u062C\u0627\u0631\u06CC\u060C \u0634\u0627\u0645\u0644 \u0647\u0645\u0647 \u06A9\u0627\u0631\u06A9\u0646\u0627\u0646 \u0648 \u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u06A9\u0627\u0644\u062C \u06A9\u06CC\u0646\u06AF \u0644\u0646\u062F\u0646.',
    p4: '\u06A9\u067E\u06CC\u060C \u062A\u0648\u0632\u06CC\u0639 \u0645\u062C\u062F\u062F \u06CC\u0627 \u0647\u0631\u06AF\u0648\u0646\u0647 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u062A\u062C\u0627\u0631\u06CC \u0646\u06CC\u0627\u0632 \u0628\u0647 \u0627\u062C\u0627\u0632\u0647 \u06A9\u062A\u0628\u06CC \u0642\u0628\u0644\u06CC \u0646\u0648\u06CC\u0633\u0646\u062F\u0647 \u062F\u0627\u0631\u062F - \u0628\u0647 \u0641\u0627\u06CC\u0644 LICENSE \u062F\u0631 \u0645\u062E\u0632\u0646 \u0645\u0646\u0628\u0639 \u0645\u0631\u0627\u062C\u0639\u0647 \u06A9\u0646\u06CC\u062F.',
    p5: '\u0633\u0627\u062E\u062A\u0647 \u0634\u062F\u0647 \u0628\u0627 \u06A9\u062A\u0627\u0628\u062E\u0627\u0646\u0647\u200C\u0647\u0627\u06CC \u0645\u0646\u0628\u0639 \u0628\u0627\u0632 JSZip (MIT) \u0648 KaTeX (MIT) - \u0627\u0637\u0644\u0627\u0639\u06CC\u0647\u200C\u0647\u0627\u06CC \u06A9\u0627\u0645\u0644 \u062F\u0631 THIRD-PARTY-NOTICES.md.'
  };
  /* The untouched twins, byte-pinned so collateral edits trip a red. */
  const enFroze = {
    p1: 'Word exam papers (.docx) \u2192 Moodle XML. The conversion happens entirely in your browser: no network requests are possible, and exam papers never leave your machine.',
    p2: '(c) 2026 Mark Ghara. All rights reserved.',
    p3: 'Free to use: personally and non-commercially, including all staff and students of King\u2019s College London.',
    p4: 'Copying, redistributing, or any commercial use needs the author\u2019s prior written permission \u2014 see the LICENSE file in the source repository.',
    p5: 'Built with the open-source libraries JSZip (MIT) and KaTeX (MIT) \u2014 full notices in THIRD-PARTY-NOTICES.md.'
  };
  const plFroze = {
    p1: 'Prace egzaminacyjne Word (.docx) \u2192 XML Moodle. Konwersja odbywa si\u0119 w ca\u0142o\u015Bci w Twojej przegl\u0105darce: \u017C\u0105dania sieciowe s\u0105 technicznie niemo\u017Cliwe, a prace egzaminacyjne nigdy nie opuszczaj\u0105 Twojego komputera.',
    p2: '(c) 2026 Mark Ghara. All rights reserved.',
    p3: 'Free to use: personally and non-commercially, including all staff and students of King\u2019s College London.',
    p4: 'Copying, redistributing, or any commercial use needs the author\u2019s prior written permission \u2014 see the LICENSE file in the source repository.',
    p5: 'Zbudowano z bibliotek open-source JSZip (MIT) i KaTeX (MIT) \u2014 pe\u0142ne teksty licencji w THIRD-PARTY-NOTICES.md.'
  };

  const faBad = KEYS.filter((k) => I18N.fa[k] !== authored[pk(k)]);
  assert('u7/about-fa: the fa table carries the author\u2019s five paragraphs byte-exact (the relayed wording verbatim, p1..p5)',
    faBad.length === 0,
    faBad.length ? faBad.map((k) => k + ' got ' + head(I18N.fa[k])).join(' ; ') : 'all five byte-identical');

  const enBad = KEYS.filter((k) => I18N.en[k] !== enFroze[pk(k)]);
  assert('u7/about-fa: en\u2019s five About rows keep the Round-F bytes (the splice is fa-only)',
    enBad.length === 0, enBad.join(',') || 'all five byte-identical');

  const plBad = KEYS.filter((k) => I18N.pl[k] !== plFroze[pk(k)]);
  assert('u7/about-fa: pl\u2019s five keep the G-era set (translated p1/p5 + the byte-verbatim legal trio)',
    plBad.length === 0, plBad.join(',') || 'all five byte-identical');

  const stillTwin = KEYS.filter((k) => I18N.fa[k] === I18N.en[k]);
  assert('u7/about-fa: fa left the en-verbatim family on all five (the untranslated-trio placeholder era ends here)',
    stillTwin.length === 0, stillTwin.join(',') || 'no fa value is still its en twin');

  let live = null;
  try {
    setUiLang('fa');
    buildAboutPanel();
    const panel = document.querySelector('#about .about-panel');
    const paras = panel ? Array.from(panel.querySelectorAll(':scope > p')) : [];
    const renderBad = KEYS.filter((k, i) => !paras[i] || paras[i].textContent !== authored[pk(k)]);
    live = { count: paras.length, dirAttr: document.documentElement.getAttribute('dir'),
      bad: renderBad.slice(0, 5) };
    assert('u7/about-fa: the live fa panel renders all five through uiT (direct buildAboutPanel, five <p> nodes in p1..p5 order) with the root dir=rtl',
      live.count === 5 && live.dirAttr === 'rtl' && live.bad.length === 0,
      'paras=' + live.count + ' dir=' + live.dirAttr + (live.bad.length ? ' bad=' + live.bad.join(',') : ''));
  } finally {
    const sec = document.getElementById('about');
    if (sec) sec.remove();
    setUiLang('en');
  }
  const sha = sha256Text(Object.keys(I18N.pl).join('|') + '~~' + Object.keys(I18N.fa).join('|'));
  assert('u7/about-fa: the value splice is key-set-invisible (the re-run freeze equals G2_PINS.localeKeySetsSha256)',
    sha === G2_PINS.localeKeySetsSha256, 'pin=' + G2_PINS.localeKeySetsSha256 + ' got=' + sha);
  const rootLang = document.documentElement.getAttribute('lang');
  const rootDir = document.documentElement.getAttribute('dir');
  assert('u7/about-fa: the finally leaves no trace (no #about node; root restored to en-GB, dir attribute removed)',
    !document.getElementById('about') && rootLang === 'en-GB' && rootDir === null,
    'lang=' + rootLang + ' dir=' + rootDir);
}

/* ========== Rider U8 \u2014 the three add-controls take their colour (3 Dec) ===
 *  The author's post-verdict ask (verbatim): "we need colour for the
 *  [Add MCQ] [Add SAQ] [Paste a question...] buttons; those are not
 *  really visible." CSS-ONLY by construction, disclosed: the hooks
 *  already exist \u2014 ONE builder (buildAddQuestionRow in 12-ui) paints
 *  BOTH add rows (the card-top twin and the long-standing bottom row)
 *  as div.editrow.addq with three button.editadd (labels ui.add.mcq /
 *  ui.add.saq / ui.add.paste) \u2014 so the treatment lives in css/app.css
 *  alone, scoped .editrow.addq .editadd because .editadd is a SHARED
 *  class (the option-add rows and the restore rows keep the base
 *  neutral sheet). The chosen treatment: the ok-family action tile \u2014
 *  a var(--okbg) field, a solid var(--ok) edge, ok ink \u2014 kin to
 *  .chip.edited and the green tick house; calm, not neon; the hover
 *  rides the D2 fill-deepen paradigm (button.download:hover) with
 *  card-white ink. No DOM delta, no label bytes, no new i18n key,
 *  zero export bytes. 7 asserts, fixture synthetic-unanswered (the u5
 *  staging route: the runner's raw paper plus the option-tag stamp,
 *  one staged real card):
 *    1. ZERO export-byte changes and the labels frozen \u2014 the seed's
 *       export equals BOTH standing seed pins (the J2 byte-silence
 *       pair) around the full stage/render cycle, and the six
 *       buttons carry the three ui.add.* label bytes verbatim
 *       through uiT (2+2+2 \u2014 no rename, no mint).
 *    2. Mode-gated and whole: read mode painted no .addq row
 *       anywhere (the D-28 quiet holds); edit mode paints BOTH rows
 *       with exactly three buttons each in the mcq/saq/paste order
 *       beside the note span.
 *    3. The trio leaves the neutral family \u2014 RELATIONS on resolved
 *       computed strings (the U4 lesson, any notation): every one of
 *       the six buttons paints a field off the page-neutral surfaces
 *       (the card's own white the base .editadd still wears, the page
 *       body's chrome), each edge steps off the neutral line grey the
 *       buttons wore before, and all six share ONE resolved field so
 *       the paired rows read as one coherent action.
 *    4. WCAG-AA measured LIVE on all six buttons: each control's own
 *       ink holds 4.5:1 or better against its own resolved field
 *       (u4's lum/ratio idiom verbatim, no authored constants).
 *    5. dir=rtl leg: the same relations plus the AA leg re-measured
 *       under the flipped flow \u2014 colour natives ride no physical
 *       sides, so zero [dir=rtl] mirror lines exist in this unit.
 *    6. Isolation: every OTHER .editadd on the staged card (the
 *       option-add rows inside the question folds; the restore rows
 *       whenever they exist) keeps the base sheet's plain-white
 *       field and the neutral line edge.
 *    7. No trace and no mint: the finally restores the card list,
 *       the editing flag, the staged file and the dir attribute, and
 *       the locale key-set freeze re-asserts G2_PINS (CSS painted
 *       existing labels; no key was added anywhere).
 *  World B runs this row too (synthetic seed, no REAL_PRESENT gate). */
async function checkU8AddColour(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const html = document.documentElement;
  const hadDir = html.getAttribute('dir');
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const name = paper.fileName;
  const scratch = [];
  const probe = document.createElement('div');
  document.body.append(probe); scratch.push(probe);
  const resolveColor = (val) => { probe.style.color = val;
    return getComputedStyle(probe).color; };
  const entry = () => PAPERS.find((e) => e.file === file);
  const rowsOf = () => { const en = entry(); return en && en.cardEl ?
    Array.from(en.cardEl.querySelectorAll('.editrow.addq')) : []; };
  const btnsOf = () => { const en = entry(); return en && en.cardEl ?
    Array.from(en.cardEl.querySelectorAll('.editrow.addq .editadd')) : []; };
  const comp = (n) => getComputedStyle(n);
  /* the u3 lesson verbatim: the runner hands a RAW parseDocx result \u2014
   *  mirror reparseAll's option-tag stamp so the rows ride the same
   *  honest route every real card does. */
  FILES.push(file);
  PAPERS.push({ file, paper, freshParse: true });
  for (const q of paper.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
  try {
    const sha = sha256Text(buildMoodleXml(paper));
    renderAllCards();
    const readRows = Array.from(cards.querySelectorAll('.editrow.addq'));
    EDITING_ON.add(name);
    renderAllCards();
    const btns = btnsOf();
    const rows = rowsOf();
    assert('u8-addcolour: ZERO export-byte changes and the labels stay frozen \u2014 the treatment is CSS-only, the seed\u2019s export equals BOTH standing seed pins (the J2 byte-silence pair) right around the full stage/render cycle, and the six buttons (two rows \u00d7 three controls) carry the three ui.add.* label bytes verbatim through uiT \u2014 no rename, no mint',
      btns.length === 6 &&
        btns.filter((b) => b.textContent === uiT('ui.add.mcq')).length === 2 &&
        btns.filter((b) => b.textContent === uiT('ui.add.saq')).length === 2 &&
        btns.filter((b) => b.textContent === uiT('ui.add.paste')).length === 2 &&
        sha === K_PINS.unansweredDefaultSha256 &&
        sha === E_PINS.groupedMcqFirstSha256 &&
        sha === sha256Text(buildMoodleXml(paper)),
      btns.length === 6 ? 'labels ' + JSON.stringify({
        mcq: btns.filter((b) => b.textContent === uiT('ui.add.mcq')).length,
        saq: btns.filter((b) => b.textContent === uiT('ui.add.saq')).length,
        paste: btns.filter((b) => b.textContent === uiT('ui.add.paste')).length }) +
        ' export ' + sha : 'buttons=' + btns.length);
    assert('u8-addcolour: the row pair reads mode-gated and whole \u2014 read mode painted no add row anywhere (the D-28 quiet holds), edit mode paints BOTH rows (the card-top twin and the long-standing bottom row, ONE builder behind them, so they can never drift) with exactly three buttons each in the mcq/saq/paste order beside the note span',
      readRows.length === 0 && rows.length === 2 &&
        rows.every((r) => { const bs = Array.from(r.querySelectorAll(':scope > button.editadd'));
        return bs.length === 3 && !!r.querySelector(':scope > span.note') &&
          bs[0].textContent === uiT('ui.add.mcq') &&
          bs[1].textContent === uiT('ui.add.saq') &&
          bs[2].textContent === uiT('ui.add.paste'); }),
      JSON.stringify({ read: readRows.length, edit: rows.length }));
    /* every colour below is a RELATION on resolved computed strings \u2014
     *  the U4 lesson: no notation assumptions, no authored constants;
     *  the neutral family resolves through the same scratch probe. */
    const expWhite = resolveColor('var(--card)');
    const expBody = resolveColor('var(--bg)');
    const expLine = resolveColor('var(--line)');
    const nooks = 'no add-row buttons found \u2014 the edit-mode add rows did not render on the staged card';
    const fields = btns.map((b) => comp(b).backgroundColor);
    assert('u8-addcolour: the trio leaves the neutral family \u2014 every one of the six buttons paints a RESOLVED field off the page-neutral surfaces (the card\u2019s own white the base .editadd still wears, the page body\u2019s chrome behind the cards), each edge steps off the neutral line grey the buttons wore before, and all six share ONE resolved field, so the paired rows read as one coherent action \u2014 the author\u2019s visibility ask answered',
      btns.length === 6 &&
        fields.every((f) => f !== expWhite && f !== expBody) &&
        fields.every((f) => f === fields[0]) &&
        btns.every((b) => comp(b).borderColor !== expLine),
      btns.length === 6 ? JSON.stringify({ fields: Array.from(new Set(fields)),
        edge: comp(btns[0]).borderColor, white: expWhite, body: expBody, line: expLine }) : nooks);
    /* WCAG-AA measured live on the very buttons \u2014 u4\u2019s lum/ratio
     *  idiom verbatim; each ratio against the button\u2019s own field. */
    const lum = (c) => {
      const m = c.match(/\((\d+),\s*(\d+),\s*(\d+)/);
      const lin = (v) => { v = v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
      return .2126 * lin(+m[1]) + .7152 * lin(+m[2]) + .0722 * lin(+m[3]);
    };
    const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    const liveRatios = () => btns.map((b) => ratio(comp(b).color, comp(b).backgroundColor).toFixed(2)).join(' ');
    assert('u8-addcolour: WCAG-AA measured LIVE on all six buttons \u2014 each control\u2019s own ink holds 4.5:1 or better against its own resolved field (u4\u2019s lum/ratio idiom verbatim, no authored constants), so the new colour stays a readable action, not just a visible one',
      btns.length === 6 &&
        btns.every((b) => ratio(comp(b).color, comp(b).backgroundColor) >= 4.5),
      btns.length === 6 ? liveRatios() : nooks);
    /* the rtl leg \u2014 the relations simply re-run under the flipped
     *  flow; the attribute itself restores in the finally. */
    html.setAttribute('dir', 'rtl');
    const rtlFields = btns.map((b) => comp(b).backgroundColor);
    assert('u8-addcolour: dir=rtl keeps the whole relation set \u2014 the six buttons still paint the one shared field, still off both page-neutral surfaces, and the AA leg re-measures green on every button under the flipped flow (colour natives ride no physical sides; no mirror lines anywhere in this unit)',
      btns.length === 6 &&
        rtlFields.every((f) => f === fields[0] && f !== expWhite && f !== expBody) &&
        btns.every((b) => ratio(comp(b).color, comp(b).backgroundColor) >= 4.5),
      btns.length === 6 ? liveRatios() : nooks);
    const otherAdds = (() => { const en = entry(); return en && en.cardEl ?
      Array.from(en.cardEl.querySelectorAll('.editrow:not(.addq) .editadd')) : []; })();
    assert('u8-addcolour: the colour is the ADD ROW\u2019S ALONE \u2014 every OTHER .editadd on the staged card (the option-add rows inside the question folds; the restore rows whenever they exist) keeps the base sheet\u2019s plain-white field and the neutral line edge, untouched by this unit\u2019s scope, so the green reads as the add action\u2019s own voice, never a page-wide restyle',
      otherAdds.length >= 1 &&
        otherAdds.every((b) => comp(b).backgroundColor === expWhite &&
          comp(b).borderColor === expLine),
      JSON.stringify({ others: otherAdds.length,
        field: otherAdds.length ? comp(otherAdds[0]).backgroundColor : 'none',
        edge: otherAdds.length ? comp(otherAdds[0]).borderColor : 'none' }));
  } finally {
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of scratch) node.remove();
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
  const shaKeys = sha256Text(Object.keys(I18N.pl).join('|') + '~~' + Object.keys(I18N.fa).join('|'));
  const trail = {
    cards: cards.children.length === saved.length,
    editing: !EDITING_ON.has(name),
    staged: !PAPERS.some((e) => e.file === file),
    dir: hadDir === null ? html.getAttribute('dir') === null : html.getAttribute('dir') === hadDir };
  assert('u8-addcolour: no trace and no mint \u2014 the finally restored the card list, withdrew the editing flag, unstaged the seed file and put the dir attribute back exactly as it stood, and the locale key-set freeze still equals G2_PINS.localeKeySetsSha256 (the treatment painted existing labels; no key was added anywhere)',
    trail.cards && trail.editing && trail.staged && trail.dir &&
      shaKeys === G2_PINS.localeKeySetsSha256,
    JSON.stringify(trail) + ' pin=' + G2_PINS.localeKeySetsSha256 + ' got=' + shaKeys);
}

/* ========== V (Round V part 1) \u2014 the quieter page: the editing rules
 * fold away; the add-row label breathes (3 Dec) ==========================
 * The author's scope: "the page is too busy; reduce the page noise but
 * keep every notification and highlight about the questions as-is". The
 * full-strip inventory found exactly ONE strip of this length and voice
 * (the always-on editing rules note): every other strip is already one
 * activation away (the fold bodies), a short state line (the echo
 * lines, the zero-status), or a notification the scope guards (the
 * review rows, the gaps banner). v1 folds the one busy strip behind a
 * NATIVE details \u2014 short caption always visible, full rules one
 * click away, BOTH texts riding uiT byte-frozen (ONE minted caption
 * key; the body keeps ui.editnote verbatim). The quieter-page scope
 * never deletes a word: the rules still render, on demand. The second
 * leg completes the D2 gap on the label side of the add row:
 * margin-inline-end, ONE logical property, so dir=rtl flips it with
 * the flow itself \u2014 zero mirror lines (the sealed rtl block
 * untouched). Presentational chrome only: no export byte, no store,
 * no control moved; the u8 tile and every other notification keep
 * their exact voices. */
async function checkV1QuietPage(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const html = document.documentElement;
  const hadDir = html.getAttribute('dir');
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const name = paper.fileName;
  const entry = () => PAPERS.find((e) => e.file === file);
  const cardOf = () => { const en = entry(); return en && en.cardEl ? en.cardEl : null; };
  /* the note\u2019s span to the row\u2019s first button, measured live on
   * resolved rects; the direction decides which physical pair \u2014 ltr
   * reads right-edge-to-left-edge, rtl reads the mirrored pair \u2014
   * ONE helper for both flows (the u6/u8 rtl-leg idiom, applied to
   * geometry). */
  const gapOf = (row) => {
    const note = row.querySelector(':scope > span.note');
    const btn = row.querySelector(':scope > button.editadd');
    if (!note || !btn) return null;
    const a = note.getBoundingClientRect(), b = btn.getBoundingClientRect();
    return html.getAttribute('dir') === 'rtl' ? a.left - b.right : b.left - a.right;
  };
  /* the u3 lesson verbatim: the runner hands a RAW parseDocx result \u2014
   * mirror reparseAll's option-tag stamp so the rows ride the same
   * honest route every real card does. */
  for (const q of paper.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
  FILES.push(file);
  PAPERS.push({ file, paper, freshParse: true });
  try {
    const sha = sha256Text(buildMoodleXml(paper));
    renderAllCards();
    const readNotes = cards.querySelectorAll('.editnote').length;
    EDITING_ON.add(name);
    renderAllCards();
    const c0 = cardOf();
    const note = c0 ? c0.querySelector('details.editnote') : null;
    const rows = c0 ? Array.from(c0.querySelectorAll('.editrow.addq')) : [];
    assert('v1-quietpage: ZERO export-byte changes \u2014 the treatment is presentational chrome, and the seed\u2019s export equals BOTH standing seed pins (the J2 byte-silence pair), rebuilt deterministically inside the assert',
      sha === K_PINS.unansweredDefaultSha256 &&
        sha === E_PINS.groupedMcqFirstSha256 &&
        sha === sha256Text(buildMoodleXml(paper)),
      'GOT ' + sha);
    assert('v1-quietpage: the rules strip is a NATIVE COLLAPSED DISCLOSURE \u2014 read mode still paints no strip anywhere (the D-28 gate untouched), edit mode mounts exactly ONE details.editnote, closed by default, its caption the only always-visible part: the busy paragraph sits one activation away, never deleted (the scope\u2019s "keep every notification" leg)',
      readNotes === 0 &&
        !!note && note.tagName === 'DETAILS' && note.open === false &&
        !!note.querySelector(':scope > summary') &&
        c0.querySelectorAll('.editnote').length === 1,
      JSON.stringify({ readNotes,
        mounted: c0 && c0.querySelector('.editnote') ?
          c0.querySelector('.editnote').tagName : 'none' }));
    const summary = note ? note.querySelector(':scope > summary') : null;
    const body = note ? note.querySelector(':scope > div') : null;
    assert('v1-quietpage: BOTH texts ride uiT frozen \u2014 the always-visible caption equals uiT(\'ui.editnote.summary\') exactly (the ONE minted key, this round\u2019s only string addition), and the folded body keeps ui.editnote BYTE-IDENTICAL: nothing was reworded, the strip\u2019s information just folds',
      !!summary && !!body &&
        summary.textContent === uiT('ui.editnote.summary') &&
        body.textContent === uiT('ui.editnote') &&
        summary.textContent !== body.textContent,
      summary ? JSON.stringify({ caption: summary.textContent,
        bodyFrozen: body ? body.textContent === uiT('ui.editnote') : false }) :
        'no details.editnote \u2014 the fold is this unit\u2019s still-unlanded delta');
    let roundTrip = false;
    if (note && summary) {
      summary.click();
      const opened = note.open;
      summary.click();
      roundTrip = opened === true && note.open === false;
    }
    assert('v1-quietpage: NATIVE details mechanics hold \u2014 one click on the caption opens the fold (the rules visible) and one click closes it again: platform semantics, keyboard-operable by construction, no managed listener',
      roundTrip, 'the caption click failed to toggle the fold');
    const ltrGaps = rows.map(gapOf);
    assert('v1-quietpage: LTR \u2014 every add-question row gives its label a REAL GAP \u2014 both rows (the card-top twin and the long-standing bottom row, ONE builder) measure the note\u2019s span clear of its first button at 8\u201312px live-computed, so the label stops touching the buttons without gaining a cushion',
      rows.length === 2 &&
        ltrGaps.every((g) => g !== null && g >= 8 && g <= 12),
      JSON.stringify({ rows: rows.length, gaps: ltrGaps }));
    html.setAttribute('dir', 'rtl');
    const rtlGaps = rows.map(gapOf);
    assert('v1-quietpage: RTL \u2014 the gap flows with the direction \u2014 under the flipped flow both rows keep the label 8\u201312px clear of the first button with ZERO mirror lines anywhere (ONE logical property, margin-inline-end; the sealed rtl block untouched)',
      rows.length === 2 &&
        rtlGaps.every((g) => g !== null && g >= 8 && g <= 12),
      JSON.stringify({ rows: rows.length, gaps: rtlGaps }));
  } finally {
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
  const trail = {
    cards: cards.children.length === saved.length,
    editing: !EDITING_ON.has(name),
    staged: !PAPERS.some((e) => e.file === file),
    dir: hadDir === null ? html.getAttribute('dir') === null : html.getAttribute('dir') === hadDir };
  assert('v1-quietpage: no trace \u2014 the finally restored the card list, withdrew the editing flag, unstaged the seed file and put the dir attribute back exactly as it stood (this unit MINTS its disclosed caption key; the i18n rows carry that re-mint, so no cross-row freeze rides here)',
    trail.cards && trail.editing && trail.staged && trail.dir,
    JSON.stringify(trail));
}

/* ========== V/Round V part 1 (v2, 3 Dec): the settings home + the gear ====
 * The author's scope: the page is too busy \u2014 reduce the page noise but
 *  keep every notification and highlight about the questions as-is;
 *  move 'Question order and grouping' into the settings; settings gets
 *  2 main collapsible sections ('How this paper marks the correct
 *  answers', 'Conversion, preview & download') plus the QOG home, all
 *  behind ONE settings entry point. V/Round V part 2 (v4, 3 Dec)
 *  RE-PINS this row to the app bar's address: the gear drawer retires,
 *  its ONE #settings panel becomes the Settings dropdown's content
 *  inside the sticky bar (a DIV, hidden at birth, three native
 *  details.part-fold sections \u2014 now COLLAPSED by default: the v4
 *  rest \u2014 Restore defaults hoisted to a .panel-actions footer
 *  beside the still-truthful customised chip), and the QOG fold stays
 *  byte-verbatim where it was (same keys, same wiring, same bytes
 *  \u2014 the groupedEssaysFirst pin, E3's own) with one block per
 *  paper, data-file keyed, plus the two-direction per-paper isolation
 *  and the round's minted empty-house hint (ui.settings.grouping-empty).
 *  The two seed papers stage like the E rows' isolation legs stage
 *  theirs. The finally + trail read green in BOTH shells on purpose
 *  (the v4 rest for the dropdown world, the drawer's own open rest for
 *  the pre-delta shell the red hunt still runs); the rest of the legs
 *  re-author to the bar's trigger address (14 asserts total). */
async function checkV2SettingsGear(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const html = document.documentElement;
  const hadDir = html.getAttribute('dir');
  const fileA = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const nameA = paper.fileName;
  const fileB = new File([SELFTEST_BYTES['synthetic-marks']], 'synthetic-marks.docx');
  const nameB = fileB.name;
  const paperB = await parseDocx(fileB);
  /* the u3 lesson verbatim: stamp BOTH raw parses like reparseAll
   *  option-tags them \u2014 every real card rides the same honest route. */
  for (const p of [paper, paperB]) for (const q of p.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
  const panelOf = () => $('#settings');
  const trigOf = () => document.getElementById('bar-settings');
  const openDropdown = () => { const p = panelOf(); const t = trigOf();
    if (p && t && p.tagName === 'DIV' && p.hidden === true) t.click(); };
  const closeDropdown = () => { const p = panelOf(); const t = trigOf();
    if (p && t && p.tagName === 'DIV' && p.hidden === false) t.click(); };
  const foldsOf = () => { const s = panelOf();
    return s ? Array.from(s.querySelectorAll('.panel-body > details.part-fold')) : []; };
  const hostOf = () => $('#settings-grouping');
  const blockOf = (nm) => { const h = hostOf();
    return h ? h.querySelector('div.qgroup-per[data-file="' + nm + '"]') : null; };
  const cardOf = (file) => { const e = PAPERS.find((x) => x.file === file);
    return e && e.cardEl ? e.cardEl : null; };
  const foldIds = (card) => card ? Array.from(card.querySelectorAll('details.q[data-qid]'))
    .map((d) => d.dataset.qid) : [];   /* the E3 observers, restaged */
  const headsOn = (card) => card ? Array.from(card.querySelectorAll('.qhead'))
    .map((h) => h.textContent) : [];
  const radioValue = (nm) => { const b = blockOf(nm);
    if (!b) return null;
    const r = b.querySelector('details.qgroup input[type=radio]:checked');
    return r ? r.value : null; };
  const drawerWas = (() => { const p = panelOf();
    /* dual-world capture: the v4 dropdown world has no drawer to carry
       (the finally's own DIV branch owns that rest); the retired drawer
       shell (the red hunt + the pre-delta world) captures its own */
    if (!p || (p.parentElement && p.parentElement.id === 'app-bar')) return false;
    const d = p.querySelector('details');
    return d ? d.open : false; })();
  FILES.push(fileA, fileB);
  PAPERS.push({ file: fileA, paper, freshParse: true },
              { file: fileB, paper: paperB, freshParse: true });
  applyGroupingDefaults(nameA);   /* I/J2 live-mirror: the load's own rest seed */
  applyGroupingDefaults(nameB);
  const bRest = sha256Text(buildMoodleXml(paperB));   /* B's grouped rest \u2014 the isolation legs' zero mark */
  try {
    renderAllCards();
    const sha = sha256Text(buildMoodleXml(paper));
    assert('v2-settingsgear: ZERO export-byte changes \u2014 the restructure is pure chrome with the bytes frozen by construction: paper A rests on the standing K DEFAULT pin == the grouped rest (grouped == natural here, the names BARE, folds A1,B1,B2), rebuilt deterministically inside the assert, and paper B\u2019s grouped rest is measured once as the isolation legs\u2019 zero mark \u2014 the move can never be a rewrite',
      foldIds(cardOf(fileA)).join(',') === 'A1,B1,B2' && !!cardOf(fileB) &&
        sha === K_PINS.unansweredDefaultSha256 && sha === E_PINS.groupedMcqFirstSha256 &&
        sha === sha256Text(buildMoodleXml(paper)) &&
        bRest === sha256Text(buildMoodleXml(paperB)),
      'GOT ' + sha);
    const trig = document.getElementById('bar-settings');
    const panel = panelOf();
    const chipHome = panel ? panel.querySelector('.panel-actions .customised') : null;
    assert('v2-settingsgear: THE TRIGGER (re-pinned \u2014 v4): the retired gear drawer\u2019s entry point is now the bar\u2019s #bar-settings button \u2014 a real BUTTON (type=button, aria-haspopup=true, aria-expanded=false at rest, the gear pictograph (the D3-ruled VS16 colour pair) beside the round\u2019s minted ui.settings.label: the 4.1.2 accessible name by content), and the ONE #settings panel is a DIV that mounts in BOTH modes (selftest included), rests hidden inside the bar (the drawer owns no flow footprint any more), its customised chip lives on in the .panel-actions footer beside the restore button, and the drawer\u2019s long summary label retires with its own tab (the mint list keeps the key; nothing re-pins its words here)',
      !!trig && trig.tagName === 'BUTTON' && trig.type === 'button' &&
        trig.getAttribute('aria-haspopup') === 'true' &&
        trig.getAttribute('aria-expanded') === 'false' &&
        !!trig.querySelector('span.pic') && trig.querySelector('span.pic').textContent === '\u2699\uFE0F' &&
        !!trig.querySelector('span.lbl') && trig.querySelector('span.lbl').textContent === uiT('ui.settings.label') &&
        !!panel && panel.tagName === 'DIV' && panel.hidden === true &&
        panel.parentElement === document.getElementById('app-bar') &&
        !!chipHome && !!panel.querySelector('.panel-actions button.settings-btn'),
      trig ? JSON.stringify({ aria: trig.getAttribute('aria-haspopup') + '/' + trig.getAttribute('aria-expanded'),
        lbl: trig.querySelector('span.lbl') ? trig.querySelector('span.lbl').textContent : 'none',
        panel: !!panel, hidden: panel ? panel.hidden : null, chip: !!chipHome }) :
        'no #bar-settings trigger \u2014 the v4 delta is still unlanded');
    const lum = (c) => {
      const m = c.match(/\((\d+),\s*(\d+),\s*(\d+)/);
      const lin = (v) => { v = v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
      return .2126 * lin(+m[1]) + .7152 * lin(+m[2]) + .0722 * lin(+m[3]);
    };
    const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    const sheer = (c) => !c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)';
    const bgAbove = (node) => { let n = node ? node.parentElement : null;
      while (n) { const c = getComputedStyle(n).backgroundColor; if (!sheer(c)) return c; n = n.parentElement; }
      return getComputedStyle(document.body).backgroundColor; };
    const ts = trig ? getComputedStyle(trig) : null;
    const tRect = trig ? trig.getBoundingClientRect() : null;
    const tField = ts && !sheer(ts.backgroundColor) ? ts.backgroundColor : null;
    const tBack = trig ? bgAbove(trig) : null;
    const tOk = !!tRect && tRect.width >= 43.5 && tRect.height >= 43.5 && !!ts &&
      ts.borderTopStyle === 'solid' && parseFloat(ts.borderTopWidth) >= 0.5;
    const edgeOk = !!ts && !!tBack && ratio(ts.borderTopColor, tBack) >= 3 &&
      (!tField || ratio(ts.borderTopColor, tField) >= 3);
    const inkOk = !!ts && !!(tField || tBack) && ratio(ts.color, tField || tBack) >= 3;
    assert('v2-settingsgear: the trigger clears every floor (re-pinned \u2014 v4 raises the tile 24\u219244) \u2014 the target runs at least 44\u00d744 (2.5.8) with a REAL outline (a solid edge, never a ghost; the used-width floor reads 0.5+ CSS px \u2014 Chromium snaps used borders to whole device pixels, so the authored 1px computes 0.666667px at dpr 1.5: the E-verdict closure), and BOTH the edge and the label ink compute at 3:1 or better live (1.4.11, the u4 maths): against the bar row on the outside and the tile field inside',
      tOk && edgeOk && inkOk,
      JSON.stringify({ box: tRect ? [tRect.width, tRect.height] : null,
        edge: ts ? ts.borderTopStyle + ' ' + ts.borderTopWidth + ' ' + ts.borderTopColor : 'none',
        edgeVsRow: ts && tBack ? ratio(ts.borderTopColor, tBack).toFixed(2) : 'none',
        inkVsField: ts && (tField || tBack) ? ratio(ts.color, tField || tBack).toFixed(2) : 'none' }));
    const sheet = Array.from(document.styleSheets).find((s) => (s.href || '').indexOf('css/app.css') >= 0);
    const setRules = [];
    if (sheet) {
      const walkR = (list) => { for (const r of list) {
        if (r.style && String(r.selectorText || '').indexOf('#settings') >= 0)
          setRules.push({ sel: String(r.selectorText || '').replace(/\s+/g, ''),
                          css: String(r.style.cssText || '').replace(/\s+/g, '') });
        if (r.cssRules) walkR(r.cssRules); } };
      walkR(sheet.cssRules);
    }
    const posRule = setRules.filter((x) => x.css.indexOf('absolute') >= 0)[0] || null;
    const mirrored = posRule ? posRule.css.split(';').map((d) => d.trim().toLowerCase()).filter(Boolean)
      .some((d) => d.indexOf('left:') === 0 || d.indexOf('right:') === 0) : true;
    let anchorOk = false;
    const anchorDetail = { fromStart: null, below: null };
    if (panelOf() && trig) {
      openDropdown();
      const sA = panelOf();
      const sRect = sA.getBoundingClientRect();
      const tRect = trig.getBoundingClientRect();
      anchorDetail.fromStart = tRect.left - sRect.left;
      anchorDetail.below = sRect.top - tRect.bottom;
      anchorOk = Math.abs(tRect.left - sRect.left) <= 1.5 && sRect.top >= tRect.bottom - 1;
      closeDropdown();
    }
    const sClosedStyle = panelOf() ? getComputedStyle(panelOf()) : null;
    assert('v2-settingsgear: LTR \u2014 the corner pin retires (re-pinned): the dropdown ANCHORS under its own trigger by measurement \u2014 the inline-start edges match within 1.5px, the menu hangs below the trigger, the JS-set inset-inline-start doing the geometry maths so the #settings rule carries NO physical left or right line anywhere (zero mirror rules, the sealed rtl block untouched), and the closed shell still leaves ZERO flow footprint \u2014 the hidden panel computes display:none, no box, no track, and the page keeps no horizontal scrollbar',
      !!posRule && !mirrored && anchorOk &&
        !!sClosedStyle && sClosedStyle.display === 'none' &&
        document.documentElement.scrollWidth <= window.innerWidth + 1,
      JSON.stringify({ rule: posRule ? posRule.sel : 'none', mirrored: mirrored,
        fromStart: anchorDetail.fromStart, below: anchorDetail.below,
        closedDisplay: sClosedStyle ? sClosedStyle.display : 'none',
        scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth }));
    html.setAttribute('dir', 'rtl');
    let anchorRtlOk = false;
    const anchorRtlDetail = { fromStart: null, below: null };
    if (panelOf() && trig) {
      openDropdown();
      const sR = panelOf();
      const sRectR = sR.getBoundingClientRect();
      const tRectR = trig.getBoundingClientRect();
      anchorRtlDetail.fromStart = tRectR.right - sRectR.right;
      anchorRtlDetail.below = sRectR.top - tRectR.bottom;
      anchorRtlOk = Math.abs(tRectR.right - sRectR.right) <= 1.5 && sRectR.top >= tRectR.bottom - 1;
      closeDropdown();
    }
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    assert('v2-settingsgear: RTL \u2014 the SAME measurement flipped (re-pinned): under dir=rtl the dropdown anchors its inline-start edge \u2014 now the RIGHT edge, inset-inline-start resolving the mirrored side from the same logical vocabulary \u2014 within 1.5px of the trigger\u2019s own right edge with the same below-the-trigger hang, still no second geometry and no [dir line anywhere new, and the row restores the dir attribute exactly as it found it',
      anchorRtlOk,
      JSON.stringify({ fromStart: anchorRtlDetail.fromStart, below: anchorRtlDetail.below }));
    let roundTrip = false;
    if (panelOf() && trig) {
      openDropdown();
      const opened = panelOf() ? panelOf().hidden === false : false;
      closeDropdown();
      const closed = panelOf() ? panelOf().hidden === true : false;
      roundTrip = opened === true && closed === true;
    }
    assert('v2-settingsgear: the trigger drives its own menu (re-pinned) \u2014 one click opens the dropdown (the settings body one activation away), one click closes it: one control only, keyboard-operable by construction, the managed closers enumerated by the v4 row alone',
      roundTrip, 'the trigger click failed to toggle the dropdown');
    openDropdown();   /* open \u2014 and leave the menu standing for the inventory below */
    const folds = foldsOf();
    const niceties = folds.map((f) => f.querySelector(':scope > summary'));
    assert('v2-settingsgear: THREE native sections, all COLLAPSED at rest (re-pinned \u2014 the v4 world\u2019s inverted birth: the v2 OPEN-at-rest carry inverts) \u2014 "How this paper marks the correct answers" first, "Conversion, preview & download" second, "Question order and grouping" THIRD (the author\u2019s own order), each a real details.part-fold whose summary keeps the standing .panel-part class and the BYTE-IDENTICAL existing title keys \u2014 zero rewording, zero new strings here \u2014 and the third owns the grouping host',
      niceties.length === 3 && niceties.every((s) => !!s) &&
        folds.every((f) => f.tagName === 'DETAILS' && f.open === false) &&
        niceties.every((s) => s.classList.contains('panel-part')) &&
        niceties.map((s) => s.textContent).join('|') ===
          [uiT('ui.settings.part-marking'), uiT('ui.settings.part-conversion'),
           uiT('ui.grouping.summary')].join('|') &&
        !!(folds.length === 3 ? folds[2].querySelector('#settings-grouping') : null),
      niceties.length ? niceties.map((s) => s ? s.textContent : 'no-summary').join('|') :
        'no part-folds \u2014 still-unlanded delta');
    let carryOk = false;
    const carryDetail = { third: null, menu: null };
    const foldsClose = foldsOf();
    if (foldsClose.length === 3 && foldsClose[2].querySelector(':scope > summary')) {
      foldsClose[2].querySelector(':scope > summary').click();   /* open the third \u2014 a VIEW row, not a setting */
      buildSettingsPanel();   /* the setUiLang route verbatim: swap, never stack */
      const foldsNew = foldsOf();
      const pNew = panelOf();
      carryDetail.third = foldsNew.length === 3 ? foldsNew[2].open : null;
      carryDetail.menu = pNew ? !pNew.hidden : null;
      carryOk = foldsNew.length === 3 &&
        foldsNew[2].open === true && foldsNew[0].open === false && foldsNew[1].open === false &&
        !!pNew && pNew.hidden === false &&
        pNew.parentElement === document.getElementById('app-bar') &&
        document.querySelectorAll('#settings').length === 1 &&
        pNew.querySelectorAll(':scope > .settings-brand').length === 0;
      const again = foldsOf();
      if (again.length === 3 && again[2].querySelector(':scope > summary'))
        again[2].querySelector(':scope > summary').click();   /* close \u2014 the view row takes the section back to the rest */
    }
    assert('v2-settingsgear: the view rows are CARRIES, never refresh accidents (re-pinned to the v4 rest) \u2014 opening the third section then rebuilding the whole panel (the setUiLang route: swap, never stack) carries everything at once: the opened section survives like the menu\u2019s own open state, the other two stay collapsed as the v4 rest began them, the rebuilt panel still lives inside the bar with no drawer islands (.settings-brand stays dead), and the per-paper blocks come back mounted (the rebuild re-runs the grouping render for every staged paper), one click closing the third again \u2014 a view row, not a setting',
      carryOk && foldsOf().length === 3 && foldsOf()[2].open === false &&
        !!hostOf() && hostOf().querySelectorAll('div.qgroup-per').length === 2,
      JSON.stringify(carryDetail));
    const cA = cardOf(fileA), cB = cardOf(fileB);
    const bA = blockOf(nameA), bB = blockOf(nameB);
    const verbatimFold = (bk) => { const q = bk ? bk.querySelector(':scope > details.qgroup') : null;
      if (!q) return false;
      const cb = q.querySelector('input[type=checkbox]');
      const rs = Array.from(q.querySelectorAll('input[type=radio]'));
      return !!(cb && cb.checked && rs.length === 2 && rs.every((r) => !r.disabled) &&
        rs.find((r) => r.checked).value === 'mcq' &&
        q.querySelector('summary').textContent === uiT('ui.grouping.summary') &&
        q.querySelector('.hint') &&
        q.querySelector('.hint').textContent.indexOf('When off, the paper keeps its own question order.') === 0 &&
        q.textContent.indexOf('Separate MCQ questions from essay / SAQ questions (two sections in the preview and the download)') >= 0); };
    assert('v2-settingsgear: the grouping controls MOVED HOME verbatim \u2014 neither card mounts a details.qgroup any more (the card-top noise the scope retires), the third section holds ONE block per staged paper, keyed data-file with the file name lead in front of the fold, and each fold is E3\u2019s byte-frozen surface: the ui.grouping.summary caption, the checkbox ticked at rest, exactly TWO enabled radios with MCQs-first checked, the plain-English hint and the section line \u2014 new address, same bytes',
      !!cA && !!cB && cA.querySelectorAll('details.qgroup').length === 0 &&
        cB.querySelectorAll('details.qgroup').length === 0 &&
        !!hostOf() && hostOf().querySelectorAll('div.qgroup-per').length === 2 &&
        !!bA && bA.getAttribute('data-file') === nameA && verbatimFold(bA) &&
        !!bA.querySelector(':scope > .qgroup-file') &&
        bA.querySelector(':scope > .qgroup-file').textContent === nameA &&
        !!bB && bB.getAttribute('data-file') === nameB && verbatimFold(bB) &&
        !!bB.querySelector(':scope > .qgroup-file') &&
        bB.querySelector(':scope > .qgroup-file').textContent === nameB,
      JSON.stringify({ cardMounts: [cA, cB].filter((c) =>
          c && c.querySelectorAll('details.qgroup').length).length,
        blocks: hostOf() ? hostOf().querySelectorAll('div.qgroup-per').length : 0 }));
    let essayA = false;
    const radioA = bA ? Array.from(bA.querySelectorAll('details.qgroup input[type=radio]'))
      .find((r) => r.value === 'essay') : null;
    if (radioA) { radioA.click(); await new Promise((r) => setTimeout(r, 20)); essayA = true; }
    assert('v2-settingsgear: the moved radio still DRIVES the paper \u2014 one click in A\u2019s own settings block flips A\u2019s card live (folds B1,B2,A1, the recounted headers), writes A\u2019s grouping row alone, and mills the exact groupedEssaysFirst pin (the effect BYTE-IDENTICAL after the move \u2014 E3\u2019s own bytes), while paper B\u2019s rest is untouched: its grouped rest bytes hold, its row still reads mcq and its own block still shows MCQs-first \u2014 one click, one paper, never both',
      essayA && PAPER_GROUPING.get(nameA) === 'essay' && radioValue(nameA) === 'essay' &&
        foldIds(cardOf(fileA)).join(',') === 'B1,B2,A1' &&
        headsOn(cardOf(fileA)).join('|') === 'Essay / SAQ questions (2)|MCQ questions (1)' &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.groupedEssaysFirstSha256 &&
        sha256Text(buildMoodleXml(paperB)) === bRest &&
        PAPER_GROUPING.get(nameB) === 'mcq' && radioValue(nameB) === 'mcq',
      JSON.stringify({ a: PAPER_GROUPING.get(nameA), b: PAPER_GROUPING.get(nameB) }));
    let essayB = false;
    const radioB = blockOf(nameB) ? Array.from(blockOf(nameB).querySelectorAll('details.qgroup input[type=radio]'))
      .find((r) => r.value === 'essay') : null;
    if (radioB) { radioB.click(); await new Promise((r) => setTimeout(r, 20)); essayB = true; }
    assert('v2-settingsgear: isolation runs BOTH directions \u2014 the same click in B\u2019s own block writes ONLY B (its row reads essay, its block flips to Essay-first) while A holds everything it just earned: the essay row, the flipped folds and the groupedEssaysFirst bytes, all live after B\u2019s re-render \u2014 the moved controls never reach across papers',
      essayB && PAPER_GROUPING.get(nameB) === 'essay' && radioValue(nameB) === 'essay' &&
        PAPER_GROUPING.get(nameA) === 'essay' && radioValue(nameA) === 'essay' &&
        foldIds(cardOf(fileA)).join(',') === 'B1,B2,A1' &&
        sha256Text(buildMoodleXml(paper)) === E_PINS.groupedEssaysFirstSha256,
      JSON.stringify({ a: PAPER_GROUPING.get(nameA), b: PAPER_GROUPING.get(nameB) }));
    const aBefore = sha256Text(buildMoodleXml(paper));
    const bBefore = sha256Text(buildMoodleXml(paperB));
    const findCb = () => { const p = panelOf();
      if (!p || !SETTING_LABELS.convertEquations) return null;
      for (const label of p.querySelectorAll('label.ctl')) {
        const cb = label.querySelector('input[type=checkbox]');
        if (cb && label.textContent.indexOf(SETTING_LABELS.convertEquations) === 0) return cb; }
      return null; };
    const cbeq = findCb();
    if (cbeq) {
      cbeq.click();   /* a REAL settings change: commit + the live re-parse of everything */
      await new Promise((r) => setTimeout(r, 20));
      cbeq.click();   /* and back on \u2014 the whole world re-renders again */
      await new Promise((r) => setTimeout(r, 20));
    }
    assert('v2-settingsgear: the carry across a settings change (re-pinned to the v4 rest) \u2014 one plain checkbox off and back on (the commit route: live re-parse, every re-render) leaves the whole new home standing: the dropdown still open, the part-folds still in their v4 rest (collapsed, the third back where the view row left it), both per-paper blocks still mounted with their essays-first states, and both papers\u2019 bytes return EXACTLY to themselves (deterministic rebuild)',
      !!cbeq && !!panelOf() && panelOf().hidden === false &&
        foldsOf().length === 3 && foldsOf().every((f) => f.open === false) &&
        radioValue(nameA) === 'essay' && radioValue(nameB) === 'essay' &&
        !!hostOf() && hostOf().querySelectorAll('div.qgroup-per').length === 2 &&
        sha256Text(buildMoodleXml(paper)) === aBefore &&
        sha256Text(buildMoodleXml(paperB)) === bBefore,
      JSON.stringify({ menu: panelOf() ? panelOf().hidden : null,
        folds: foldsOf().map((f) => f.open), a: radioValue(nameA), b: radioValue(nameB) }));
    /* V/Round V part 5 (v4e): the marks quartet's own panel shape - a READ
     *  at rest, never a flip (the interactions live in v4e/marks-ladder's
     *  own row): the marking section gains the ladder's four rows in the
     *  ladder's own order, and the v4 rest (three sections, all collapsed,
     *  the third owning the grouping host) holds around them. */
    const ladderKeys = ['marksFromTextMcq', 'marksFromTextSaq', 'marksMcqDefault', 'marksSaqDefault'];
    const ladderRows = ladderKeys.map((k) => {
      const p = panelOf();
      if (!p || !SETTING_LABELS[k]) return null;
      return Array.from(p.querySelectorAll('label.ctl'))
        .find((l) => l.textContent.indexOf(SETTING_LABELS[k]) >= 0) || null; });
    const fL = foldsOf();
    const fml = fL.length ? fL[0] : null;
    const ladderIn = !!fml && ladderRows.every((r) => r && fml.contains(r)) &&
      fL.length === 3 && !!(fL[2].querySelector('#settings-grouping'));
    const ladderShapes = ladderIn &&
      !!ladderRows[0].querySelector('input[type=checkbox]') &&
      !!ladderRows[1].querySelector('input[type=checkbox]') &&
      !!ladderRows[2].querySelector('input[type=number]') &&
      !!ladderRows[3].querySelector('input[type=number]');
    const ladderOrder = ladderShapes
      ? ladderRows.map((r) => Array.from(fml.querySelectorAll('label.ctl')).indexOf(r)) : [];
    const ladderValues = ladderShapes &&
      ladderRows[0].querySelector('input[type=checkbox]').checked === false &&
      ladderRows[1].querySelector('input[type=checkbox]').checked === true &&
      ladderRows[2].querySelector('input[type=number]').value === '1' &&
      ladderRows[3].querySelector('input[type=number]').value === '0' &&
      SETTINGS.marksFromTextMcq === false && SETTINGS.marksFromTextSaq === true &&
      SETTINGS.marksMcqDefault === 1 && SETTINGS.marksSaqDefault === 0;
    /* V/Round V10 (v4h wedge, pre-authorised, extend-never-weaken): the
     *  round's ONE checked setting enumerates in the SECOND fold, right
     *  beside the export guard - a READ at rest, the flips are
     *  v4h/word-crop's own. */
    const wcrRow = (() => { const p = panelOf();
      if (!p || !SETTING_LABELS.applyWordCrops) return null;
      return Array.from(p.querySelectorAll('label.ctl'))
        .find((l) => l.textContent.indexOf(SETTING_LABELS.applyWordCrops) >= 0) || null; })();
    const wcrFold = fL.find((f) => wcrRow && f.contains(wcrRow)) || null;
    const wcrCb = wcrRow ? wcrRow.querySelector('input[type=checkbox]') : null;
    const wcrHint = wcrRow ? wcrRow.querySelector('span.hint') : null;
    let wcrAdj = -1; let wcrAdvAt = -1; let wcrAt = -1; let wcrRowAt = -1;
    /* born-red fix (the v4g QIDS precedent, test-side only, disclosed): the
     *  advanced fold is the row's own SIBLING inside the part-fold's
     *  content root, never a direct child of the part-fold itself - the
     *  first-run probe read the fold's own children, measured wcrAdvAt
     *  -1 and reddened; the sibling layer holds. */
    if (wcrFold) {
      const ctlsF = Array.from(wcrFold.querySelectorAll('label.ctl'));
      const guardRow = ctlsF.find((l) => SETTING_LABELS.exportGuard &&
        l.textContent.indexOf(SETTING_LABELS.exportGuard) >= 0) || null;
      wcrAt = ctlsF.indexOf(wcrRow);
      wcrAdj = guardRow ? ctlsF.indexOf(guardRow) : -1;
      const kids = wcrRow && wcrRow.parentNode ? Array.from(wcrRow.parentNode.children) : [];
      const adv = kids.find((k) => k.classList && k.classList.contains('adv')) || null;
      wcrRowAt = kids.indexOf(wcrRow);
      wcrAdvAt = adv ? kids.indexOf(adv) : -1;
    }
    const wcrEnumOk = !!wcrRow && !!wcrCb && wcrCb.checked === false && !!wcrHint &&
      wcrHint.textContent === uiT('ui.settings.applyWordCrops-hint') &&
      fL.length === 3 && fL.indexOf(wcrFold) === 1 &&
      wcrAt === wcrAdj + 1 && wcrRowAt > -1 && wcrAdvAt > wcrRowAt &&
      SETTINGS.applyWordCrops === false;
    assert('v2-settingsgear: THE MARKS LADDER\u2019S QUARTET (re-pinned \u2014 v4e): the marking section gains FOUR rows \u2014 the MCQ text toggle, the SAQ text toggle, then the two per-type default numbers, the ladder\u2019s own order \u2014 every row a label.ctl findable by its minted SETTING_LABELS text with its own checkbox / number shape like the section\u2019s standing rows, all four inside the FIRST part-fold, and the panel\u2019s v4 rest holds around them (still THREE sections, all collapsed, the third still owning the grouping host) while the settled values are the DEFAULT quartet (MCQ text off, SAQ text on, defaults 1 / 0) \u2014 the shape moves, nothing else does; the interactions are v4e/marks-ladder\u2019s own, never this row\u2019s \u2014 and (the v4h wedge, extend-never-weaken) the SECOND fold gains the round\u2019s ONE word-crop row in the conversion family: findable by its own minted SETTING_LABELS text, an UNCHECKED checkbox (the DEFAULT OFF), the minted one-line hint beside it, sitting DIRECTLY after the export guard row and before the same section\u2019s advanced fold',
      ladderIn && ladderShapes &&
        ladderOrder.length === 4 && ladderOrder.every((v) => v >= 0) &&
        ladderOrder[0] < ladderOrder[1] && ladderOrder[1] < ladderOrder[2] && ladderOrder[2] < ladderOrder[3] &&
        ladderValues && wcrEnumOk,
      JSON.stringify({ rows: ladderRows.map((r) => !!r), order: ladderOrder,
        values: [SETTINGS.marksFromTextMcq, SETTINGS.marksFromTextSaq,
                 SETTINGS.marksMcqDefault, SETTINGS.marksSaqDefault],
        wcrRow: !!wcrRow, wcrFold: fL.indexOf(wcrFold), wcrAt: wcrAt, wcrAdj: wcrAdj,
        wcrRowAt: wcrRowAt, wcrAdvAt: wcrAdvAt, wcrChecked: !!(wcrCb && wcrCb.checked),
        wcrHint: !!(wcrHint && wcrHint.textContent === uiT('ui.settings.applyWordCrops-hint')) }));
  } finally {
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    PAPER_GROUPING.delete(nameA);   /* grouping writes no order row (E3), only this one row per paper */
    PAPER_GROUPING.delete(nameB);
    const fa = FILES.indexOf(fileA);
    if (fa >= 0) FILES.splice(fa, 1);
    const fb = FILES.indexOf(fileB);
    if (fb >= 0) FILES.splice(fb, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && (PAPERS[i].file === fileA || PAPERS[i].file === fileB)) PAPERS.splice(i, 1);
    const sect2 = $('#settings');
    if (sect2) {
      /* dual-world rest: the v4 dropdown (parented to the bar) collapses
         to its hidden birth state + the v4 fold rest; the retired drawer
         shell (the red hunt, the pre-delta world) restores its own open
         drawer + the OPEN fold rest its own trail still describes */
      const isDropdown = !!sect2.parentElement && sect2.parentElement.id === 'app-bar';
      if (isDropdown) {
        if (!sect2.hidden) {
          sect2.hidden = true;
          const trig2 = document.getElementById('bar-settings');
          if (trig2) trig2.setAttribute('aria-expanded', 'false');
        }
        for (const f of sect2.querySelectorAll('details.part-fold'))
          if (f.open && f.querySelector(':scope > summary')) f.querySelector(':scope > summary').click();
      } else {
        const d2 = sect2.querySelector('details');
        if (d2) d2.open = drawerWas;   /* the outer drawer ends exactly as it was found */
        for (const f of sect2.querySelectorAll('details.part-fold'))
          if (!f.open && f.querySelector(':scope > summary')) f.querySelector(':scope > summary').click();   /* the view rows end where they began: open */
      }
    }
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
  const emptyOk = (() => {
    if (typeof renderGroupingSection !== 'function') return false;
    renderGroupingSection();
    const h = hostOf();
    return !!h && h.querySelectorAll('div.qgroup-per').length === 0 &&
      Array.from(h.childNodes).some((n) => n.nodeType === 1 &&
        n.textContent === uiT('ui.settings.grouping-empty'));
  })();
  assert('v2-settingsgear: the empty house \u2014 with every paper unstaged the grouping host folds to its OWN empty line, the round\u2019s ONE minted key (ui.settings.grouping-empty) verbatim: a hint, never an error \u2014 the settings never render a paper that is not there (the i18n rows carry this key\u2019s deliberate freeze re-mint)',
    emptyOk && PAPERS.length === 0,
    typeof renderGroupingSection !== 'function' ?
      'renderGroupingSection is this unit\u2019s still-unlanded delta' :
      'blocks=' + (hostOf() ? hostOf().querySelectorAll('div.qgroup-per').length : 'no-host'));
  const trail = {
    cards: cards.children.length === saved.length,
    staged: !PAPERS.some((e) => e.file === fileA || e.file === fileB),
    storeClean: !PAPER_GROUPING.has(nameA) && !PAPER_GROUPING.has(nameB),
    home: (function (s) { if (!s) return true;
      if (s.parentElement && s.parentElement.id === 'app-bar')
        return s.hidden === true &&
          Array.from(s.querySelectorAll('details.part-fold')).every((f) => f.open === false);
      const d = s.querySelector('details');
      return (!d || d.open === drawerWas) &&
        Array.from(s.querySelectorAll('details.part-fold')).every((f) => f.open === true); })($('#settings')),
    dir: hadDir === null ? html.getAttribute('dir') === null : html.getAttribute('dir') === hadDir };
  assert('v2-settingsgear: no trace \u2014 the finally restored the card list, unstaged BOTH seed papers, cleared both grouping rows, and put the settings home back exactly where it found it (the v4 dropdown world: closed, every fold collapsed to the rest; the retired drawer shell: open as found, its three sections open like before), and set the dir attribute back exactly as it stood',
    Object.keys(trail).every((k) => trail[k]),
    JSON.stringify(trail));
}

/* ====== V/Round V part 2 (v4b, 3 Dec): the review voice's AMBER re-voice ====
 * The author's ruled re-voice: the teal quartet RETIRES as the
 *  NEVER-PAINT set; the review tiles paint the STRONG amber family
 *  (plain #F9EECC + the 4px var(--warn) edge \u2014 the DISCLOSED house
 *  reuse, an edge never a field; escalated #F3DCA8 + the #6B4500 edge
 *  DOUBLED to 8px, the title + note re-inked together), the folds birth
 *  OPEN at both 12-ui build sites, and the .qname title keeps a >=8px
 *  computed gap from its .note counts (one flow-native margin). The u6
 *  row re-pins its own asserts in tandem \u2014 THIS row (renamed
 *  v3/review-amber, the v-rows are corpus-exempt) locks the three-way
 *  ask as ramp + structure, the open-by-default birth, the gap law and
 *  the cue contract around them, designed red first: every product
 *  assert below reads a world only the v4b re-voice builds. Probe
 *  method: u6's staging verbatim \u2014 a zero-question plain card, a
 *  \u26A0-warning card, and the handed seed with a site-2 dropped line
 *  (its review fold = the normal card's own); every colour a RELATION
 *  on resolved computed strings, WCAG the live u4 lum/ratio idiom.
 *  9 asserts. Zero export bytes. World B runs this row too (staged
 *  synthetics, no REAL_PRESENT gate). */
async function checkV3ReviewAmber(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const html = document.documentElement;
  const hadDir = html.getAttribute('dir');
  const savedDrop = paper.droppedLines;
  const fA = new File([SELFTEST_BYTES['synthetic-unanswered']], 'round-v3-plain.docx');
  const fB = new File([SELFTEST_BYTES['synthetic-unanswered']], 'round-v3-warn.docx');
  const fS = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const pA = { fileName: fA.name, questions: [], flags: [], meta: {},
    droppedLines: ['round v3 site-1 dropped probe'], parseWarnings: [] };
  const pB = { fileName: fB.name, questions: [], flags: [], meta: {},
    droppedLines: [], parseWarnings: ['round v3 parse-warning probe'] };
  const scratch = [];
  const probe = document.createElement('div');
  document.body.append(probe); scratch.push(probe);
  const resolveColor = (val) => { probe.style.color = val;
    return getComputedStyle(probe).color; };
  const comp = (n2) => getComputedStyle(n2);
  const lum = (c) => {
    const m = c.match(/\((\d+),\s*(\d+),\s*(\d+)/);
    const lin = (v) => { v = v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    return .2126 * lin(+m[1]) + .7152 * lin(+m[2]) + .0722 * lin(+m[3]);
  };
  const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
  const fca = (n2) => getComputedStyle(n2).getPropertyValue('forced-color-adjust').trim();
  try {
    const sha = sha256Text(buildMoodleXml(paper));
    paper.droppedLines = ['round v3 site-2 dropped probe'];
    FILES.push(fA, fB, fS);
    PAPERS.push({ file: fA, paper: pA, freshParse: false },
      { file: fB, paper: pB, freshParse: false },
      { file: fS, paper, freshParse: false });
    renderAllCards();
    const cardOf = (f) => { const en = PAPERS.find((e) => e.file === f);
      return en && en.cardEl ? en.cardEl : null; };
    const sumOf = (f) => { const c = cardOf(f);
      const det = c ? c.querySelector('details.q.reviewfold') : null;
      return det ? det.querySelector(':scope > summary') : null; };
    const plainSum = sumOf(fA);
    const warnSum = sumOf(fB);
    const site2Sum = sumOf(fS);
    const neutralSum = (function () { const c = cardOf(fS);
      const q = c ? c.querySelector('details.q[data-qid="A1"]') : null;
      return q ? q.querySelector(':scope > summary') : null; })();
    const warnRow = cardOf(fB) ?
      cardOf(fB).querySelector('.reviewfold .note-warn') : null;
    assert('v3-reviewamber: the model is UNMOVED \u2014 the export still equals BOTH standing seed pins (the J2 byte-silence pair) and the three staged review folds mount through the app\u2019s real card path (the plain zero-question card, the \u26A0-escalated card, the normal card\u2019s own bottom fold) with exactly the one \u26A0 row carrying .note-warn, the U6 hooks unchanged beside its question folds \u2014 the v4b re-voice rides the css palette, the OPEN birth and the two builder sites\u2019 own stamp, and the writer stays zero-motion',
      !!plainSum && !!warnSum && !!site2Sum && !!neutralSum && !!warnRow &&
        /\u26A0/.test(warnRow.textContent) &&
        cardOf(fA).querySelectorAll('.reviewfold .note-warn').length === 0 &&
        cardOf(fB).querySelectorAll('.reviewfold .note-warn').length === 1 &&
        cardOf(fS).querySelectorAll('.reviewfold .note-warn').length === 0 &&
        cardOf(fS).querySelectorAll('details.q[data-qid]').length > 0 &&
        sha === K_PINS.unansweredDefaultSha256 &&
        sha === E_PINS.groupedMcqFirstSha256 &&
        sha === sha256Text(buildMoodleXml(paper)),
      JSON.stringify({ p: !!plainSum, w: !!warnSum, s: !!site2Sum, sha: sha.slice(0, 12) }));
    assert('v3-reviewamber: OPEN BY DEFAULT at both build sites \u2014 all three staged review folds mount already open (the zero-question card\u2019s own, the \u26A0-escalated card\u2019s, the normal card\u2019s bottom fold), so the review counts and rows read without a click \u2014 the ruled v4b ask: the review list never hides behind a collapsed header at birth',
      !!plainSum && !!warnSum && !!site2Sum &&
        plainSum.parentElement.open === true &&
        warnSum.parentElement.open === true &&
        site2Sum.parentElement.open === true,
      JSON.stringify({ p: plainSum ? plainSum.parentElement.open : null,
        w: warnSum ? warnSum.parentElement.open : null,
        s: site2Sum ? site2Sum.parentElement.open : null }));
    assert('v3-reviewamber: the COUNTS KEEP THEIR DISTANCE \u2014 the .qname title and its .note counts never collide on any mount: the flow-native margin between the pair computes 8px or more on all three review folds (ONE logical property, zero [dir=rtl] mirror lines; the dir=rtl leg below re-measures it under the flipped flow)',
      !!plainSum && !!warnSum && !!site2Sum &&
        [plainSum, warnSum, site2Sum].every((s) =>
          parseFloat(comp(s.querySelector('.note')).marginInlineStart) >= 8),
      JSON.stringify([plainSum, warnSum, site2Sum].map((s) =>
        s ? comp(s.querySelector('.note')).marginInlineStart : 'none')));
    /* the v4b ask as relations: the FIELDS apart from every question-
     *  highlight house (warnbg especially) plus the retired blue-info
     *  stripe, the page-neutral and the never-paint teal quartet; the
     *  plain edge is the DISCLOSED var(--warn) house reuse (an edge
     *  never a field), the escalated edge + ink their own deep amber
     *  apart from the question warn ink. */
    const expAmberField = resolveColor('#F9EECC');
    const expAmberEdge = resolveColor('var(--warn)');
    const expDeepField = resolveColor('#F3DCA8');
    const expDeepInk = resolveColor('#6B4500');
    const expRetiredField = resolveColor('#E2F3F0');   /* NEVER-PAINT quartet, retired by v4b */
    const expRetiredDeep = resolveColor('#C9E6E1');
    const expRetiredEdge = resolveColor('#0F766E');
    const expRetiredInk = resolveColor('#0B5D57');
    const expRetiredBlue = resolveColor('#edf4fc');
    const houses = ['var(--warn)', 'var(--warnbg)', 'var(--ok)',
      'var(--okbg)', 'var(--bad)', 'var(--badbg)'].map(resolveColor);
    const neutralBg = neutralSum ? comp(neutralSum).backgroundColor : '';
    assert('v3-reviewamber: THREE-WAY DISTINCT \u2014 every review surface paints the strong amber family (the plain + normal-card tiles the #F9EECC field, the escalated the #F3DCA8 deepening) while the page\u2019s own question-fold summary stays background-free, BOTH fields stand apart from every question-highlight house colour (the warm warn pair \u2014 warnbg especially \u2014 the ok pair, the bad pair), the retired blue-info stripe, the page-neutral and the retired teal quartet alike, and the edges read as ramp + structure: the plain edge is the DISCLOSED house reuse \u2014 it MAY equal var(--warn) exactly; the escalated edge + ink their own deep amber apart from the question warn ink \u2014 the author\u2019s "clearly different from the question highlights", read as computed strings',
      !!plainSum && !!warnSum && !!site2Sum &&
        comp(plainSum).backgroundColor === expAmberField &&
        comp(site2Sum).backgroundColor === expAmberField &&
        comp(warnSum).backgroundColor === expDeepField &&
        neutralBg === comp(probe).backgroundColor &&
        [comp(plainSum).backgroundColor, comp(warnSum).backgroundColor].every((f) =>
          houses.every((h) => f !== h) && f !== expRetiredBlue && f !== neutralBg &&
          f !== expRetiredField && f !== expRetiredDeep) &&
        comp(plainSum).borderLeftColor === expAmberEdge &&
        comp(plainSum).borderLeftColor !== expRetiredEdge &&
        comp(warnSum).borderLeftColor === expDeepInk &&
        comp(warnSum).borderLeftColor !== expAmberEdge &&
        comp(warnSum).borderLeftColor !== expRetiredInk,
      JSON.stringify({ plain: plainSum ? comp(plainSum).backgroundColor : 'none',
        deep: warnSum ? comp(warnSum).backgroundColor : 'none',
        neutral: neutralBg, houses: houses }));
    assert('v3-reviewamber: NEVER COLOUR-ALONE \u2014 the \u26A0 escalation carries its cues beside the hue, every one readable with colour off: the inline edge DOUBLES 4\u21928px, the field DEEPENS within the family, the title qname AND its note line both re-ink to the deep amber, and the \u26A0 marker itself stays TEXT inside the fold, while the plain tile keeps the page\u2019s standing voices (the qname in the neutral ink, the note in the muted)',
      !!plainSum && !!warnSum && !!neutralSum &&
        parseFloat(comp(plainSum).borderLeftWidth) === 4 &&
        parseFloat(comp(warnSum).borderLeftWidth) === 8 &&
        comp(plainSum).borderLeftColor === expAmberEdge &&
        comp(warnSum).borderLeftColor === expDeepInk &&
        comp(warnSum.querySelector('.qname')).color === expDeepInk &&
        comp(warnSum.querySelector('.note')).color === expDeepInk &&
        comp(plainSum.querySelector('.qname')).color === comp(neutralSum.querySelector('.qname')).color &&
        comp(plainSum.querySelector('.note')).color === resolveColor('var(--muted)'),
      JSON.stringify({ pw: plainSum ? comp(plainSum).borderLeftWidth : -1,
        ww: warnSum ? comp(warnSum).borderLeftWidth : -1 }));
    const tilePairs = [];
    for (const sum of [plainSum, warnSum, site2Sum]) {
      if (!sum) continue;
      for (const t of sum.children)
        if (t.textContent.trim())
          tilePairs.push((t.className || 'span') + ':' + ratio(comp(t).color, comp(sum).backgroundColor).toFixed(2));
    }
    assert('v3-reviewamber: WCAG-AA measured LIVE on every amber tile \u2014 every text span all three summaries paint (the titles and the note lines) holds 4.5:1 or better against its own resolved field, ltr first (u4\u2019s lum/ratio idiom verbatim, no authored constants)',
      !!plainSum && !!warnSum && !!site2Sum && tilePairs.length >= 6 &&
        tilePairs.every((tag) => parseFloat(tag.split(':')[1]) >= 4.5),
      tilePairs.length ? JSON.stringify(tilePairs) : 'no tiles staged');
    assert('v3-reviewamber: the EDGES clear the 1.4.11 non-text bar \u2014 each amber edge ink holds 3:1 or better against BOTH surfaces it touches, its own field behind the summary text and the card white the tile sits on, plain and escalated alike',
      !!plainSum && !!warnSum &&
        ratio(comp(plainSum).borderLeftColor, comp(plainSum).backgroundColor) >= 3 &&
        ratio(comp(warnSum).borderLeftColor, comp(warnSum).backgroundColor) >= 3 &&
        ratio(comp(plainSum).borderLeftColor, resolveColor('var(--card)')) >= 3 &&
        ratio(comp(warnSum).borderLeftColor, resolveColor('var(--card)')) >= 3,
      JSON.stringify({ pOwn: plainSum ? ratio(comp(plainSum).borderLeftColor, comp(plainSum).backgroundColor).toFixed(2) : '-1',
        wOwn: warnSum ? ratio(comp(warnSum).borderLeftColor, comp(warnSum).backgroundColor).toFixed(2) : '-1' }));
    assert('v3-reviewamber: FORCED-COLOURS-SAFE \u2014 the distinction rides a real border and real text only: no background-image, no box-shadow, no text-shadow on either summary, the edges resolve as solid non-zero borders, and forced-color-adjust stays auto on both (nothing opts out of the user agent\u2019s colours), so a forced-colours mode keeps the border and the system ink \u2014 the \u26A0 marker, the doubled edge and the re-inked title all survive the flattening by construction',
      !!plainSum && !!warnSum &&
        [plainSum, warnSum].every((s) =>
          comp(s).backgroundImage === 'none' && comp(s).boxShadow === 'none' &&
          comp(s).textShadow === 'none' && comp(s).borderLeftStyle === 'solid' &&
          parseFloat(comp(s).borderLeftWidth) > 0 && fca(s) === 'auto'),
      JSON.stringify({ img: plainSum ? comp(plainSum).backgroundImage : 'none',
        fca: plainSum ? fca(plainSum) : '?' }));
    html.setAttribute('dir', 'rtl');
    const rtlPairs = [];
    for (const sum of [plainSum, warnSum]) {
      if (!sum) continue;
      for (const t of sum.children)
        if (t.textContent.trim())
          rtlPairs.push(ratio(comp(t).color, comp(sum).backgroundColor).toFixed(2));
    }
    assert('v3-reviewamber: dir=rtl keeps the whole contract \u2014 the amber edges move to the RIGHT under the flipped flow (4px plain, the DOUBLED 8px escalated, the resolved physicals), the fields and the inks hold their ltr values untouched, the counts gap re-measures 8px or better (the flow-native margin flips with the pair), and the AA leg re-measures 4.5:1 or better on every span of both tiles under rtl (colour natives; no mirror lines anywhere in this unit)',
      !!plainSum && !!warnSum &&
        parseFloat(comp(plainSum).borderRightWidth) === 4 &&
        parseFloat(comp(warnSum).borderRightWidth) === 8 &&
        comp(plainSum).borderRightColor === expAmberEdge &&
        comp(warnSum).borderRightColor === expDeepInk &&
        comp(plainSum).backgroundColor === expAmberField &&
        comp(warnSum).backgroundColor === expDeepField &&
        parseFloat(comp(plainSum.querySelector('.note')).marginInlineStart) >= 8 &&
        parseFloat(comp(warnSum.querySelector('.note')).marginInlineStart) >= 8 &&
        rtlPairs.length >= 4 && rtlPairs.every((r) => parseFloat(r) >= 4.5),
      JSON.stringify({ pw: plainSum ? comp(plainSum).borderRightWidth : -1,
        ww: warnSum ? comp(warnSum).borderRightWidth : -1, r: rtlPairs }));
  } finally {
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    paper.droppedLines = savedDrop;
    for (const f of [fA, fB, fS]) {
      const i = FILES.indexOf(f);
      if (i >= 0) FILES.splice(i, 1);
    }
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && (PAPERS[i].file === fA || PAPERS[i].file === fB || PAPERS[i].file === fS))
        PAPERS.splice(i, 1);
    for (const node of scratch) node.remove();
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ========== V/Round V part 2 (v4, 3 Dec): the app bar ======================
 *  The author's scope (the relayed round ask): a page-level app bar that
 *  never scrolls away -- brand first, then Settings, the adopted language
 *  picker, About & License, Help & FAQ, the Clean-Workspace slot v5 fills
 *  next unit and the Theme slot v6 fills after it (the bar never ships a
 *  dead button), and Donate LAST, accent-tinted. The delta is JS+CSS
 *  only: 12-ui builds #app-bar as main's first child and REPARENTS the
 *  one existing #lang-picker into its .bar-lang slot at boot (HTML
 *  untouched), the ONE #settings panel becomes the Settings dropdown's
 *  content (the retired gear drawer disappears), the two overlays ride
 *  native <dialog> (Esc + backdrop click + focus returned to the opener),
 *  every part-fold collapses by default (the v2 OPEN-at-rest carry
 *  inverts), the native disclosure triangle returns house-wide, and
 *  Restore defaults hoists to a panel footer beside the customised chip.
 *
 *  DESIGNED RED FIRST: every product assert below reads a world only
 *  the v4 delta builds. Stash the delta (12-ui + the two css sheets
 *  here) and this row fails on every leg with its still-unlanded-delta
 *  strings while the standing rows stay green around it (the v2 row's
 *  own re-pin reds are this unit's declared address move, recorded in
 *  the stop report with the predicted counts); unstash and everything
 *  greens with zero assertion edits.
 *
 *  Probe staging: the runner's raw paper rides v3's honest route (the
 *  option-tag stamp, one staged real card, freshParse:false). The
 *  sticky-open addendum is asserted head-on: inside interactions keep
 *  the menu open, outside closes; the close rules close ONLY on Esc,
 *  outside pointer, focus leaving the bar+menu subtree, trigger
 *  re-toggle, or another bar popup opening (the language select's own
 *  native popup included -- the single-pick family). World B runs this
 *  row too (staged synthetics, no REAL_PRESENT gate). */
async function checkV4AppBar(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const html = document.documentElement;
  const hadDir = html.getAttribute('dir');
  const scrollWas = window.scrollY || 0;
  const aboutWasOwned = !!document.getElementById('about');
  const fileS = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const nameS = fileS.name;
  for (const q of paper.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });   /* the u3 lesson: staged real cards ride the honest route */
  const barOf = () => document.getElementById('app-bar');
  const rowOf = () => { const b = barOf(); return b ? b.querySelector(':scope > .bar-row') : null; };
  const trigOf = () => document.getElementById('bar-settings');
  const settingsOf = () => document.getElementById('settings');
  const foldsOf = () => { const s = settingsOf();
    return s ? Array.from(s.querySelectorAll('details.part-fold')) : []; };
  const isOpen = () => { const s = settingsOf(); return !!s && !s.hidden; };
  const openVia = () => { const t = trigOf(); if (t) t.click(); return isOpen(); };
  const closeViaDom = () => { const s = settingsOf(); if (s) s.hidden = true;
    const t = trigOf(); if (t) t.setAttribute('aria-expanded', 'false'); };
  const lum = (c) => {
    const m = c.match(/\((\d+),\s*(\d+),\s*(\d+)/);
    const lin = (v) => { v = v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    return .2126 * lin(+m[1]) + .7152 * lin(+m[2]) + .0722 * lin(+m[3]);
  };
  const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
  const sheer = (c) => !c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)';
  const bgOf = (node) => {
    if (!node) return null;
    let n = node;
    while (n) { const c = getComputedStyle(n).backgroundColor; if (!sheer(c)) return c; n = n.parentElement; }
    return getComputedStyle(document.body).backgroundColor;
  };
  /* the sheet walk (u4's allRules idiom, media-aware) */
  const allRules = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const walk = (list, media) => { for (const r of list) {
        if (r.type === 1) allRules.push({ sel: String(r.selectorText || ''),
          css: String(r.style.cssText || '').replace(/\s+/g, ' ').trim(), media: media });
        if (r.cssRules) walk(r.cssRules, r.media ? r.media.mediaText : media);
      } };
      walk(sheet.cssRules, '');
    } catch (e) {}   /* a sheet we may not read (vendored, cross-origin) never fails the walk */
  }
  try {
    FILES.push(fileS);
    PAPERS.push({ file: fileS, paper, freshParse: false });
    applyGroupingDefaults(nameS);   /* the load's own rest seed -- the honest boot route */
    renderAllCards();

    /* == A. the manifest: existence, stickiness, the flow order, the adoption == */
    const mainEl = document.querySelector('main');
    const bar = barOf();
    const row = rowOf();
    const orderIds = row ? Array.from(row.children).map((c) => c.id || '') : [];
    const expected = ['bar-brand', 'bar-settings', 'bar-lang', 'bar-about', 'bar-help', 'bar-donate'];
    const pos = expected.map((id) => orderIds.indexOf(id));
    const picker = document.getElementById('lang-picker');
    const barLang = document.getElementById('bar-lang');
    const brandEl = document.getElementById('bar-brand');
    const compBar = bar ? getComputedStyle(bar) : null;
    assert('v4-appbar: THE BAR \u2014 #app-bar mounts as main\u2019s FIRST child (page-level: above the h1, above every card, computed position:sticky at top:0 so it never scrolls away), the flow-start order is the author\u2019s (brand \u2192 Settings \u2192 Language \u2192 About & License \u2192 Help & FAQ \u2192 the slots v5/v6 fill \u2192 Donate LAST), every item carries its own label beside its pictograph, the brand renders per-locale through the round\u2019s own shell.brand mint (title-case, the one sanctioned house), and the ONE #lang-picker node lives INSIDE its .bar-lang slot \u2014 reparented at boot, never cloned (exactly one picker in the document, its select still the live #ui-lang-select), zero bar node ever stacks',
      !!bar && !!mainEl && mainEl.firstElementChild === bar && !!compBar &&
        compBar.position === 'sticky' && compBar.top === '0px' &&
        !!row && pos.every((p) => p >= 0) && pos.every((p, i) => i === 0 || p > pos[i - 1]) &&
        orderIds[orderIds.length - 1] === 'bar-donate' &&
        document.querySelectorAll('#app-bar').length === 1 &&
        document.querySelectorAll('#lang-picker').length === 1 &&
        !!picker && !!barLang && barLang.contains(picker) &&
        !!document.getElementById('ui-lang-select') &&
        !!brandEl && brandEl.textContent === uiT('shell.brand'),
      JSON.stringify({ first: mainEl && mainEl.firstElementChild ? (mainEl.firstElementChild.id || mainEl.firstElementChild.tagName) : 'none',
        pos: mainEl && bar ? compBar.position + '/' + compBar.top : 'no-bar', order: orderIds, idx: pos,
        pickers: document.querySelectorAll('#lang-picker').length,
        brand: brandEl ? brandEl.textContent : 'none' }));

    /* == B. pure chrome: the J2 byte-silence pair still holds == */
    const sha = sha256Text(buildMoodleXml(paper));
    assert('v4-appbar: PURE CHROME, the bytes frozen \u2014 the bar\u2019s build reparents chrome and touches no export path: the staged paper\u2019s export equals BOTH standing seed pins (the K DEFAULT and the grouped-MCQ rest, rebuilt live inside this assert), the dropzone still owns the #file-input drop surface, and no bar piece ever lands inside #cards',
      sha === K_PINS.unansweredDefaultSha256 && sha === E_PINS.groupedMcqFirstSha256 &&
        sha === sha256Text(buildMoodleXml(paper)) &&
        cards.children.length > 0 && !!document.getElementById('file-input') &&
        !!bar && !cards.contains(bar),
      'got=' + sha.slice(0, 12) + ' cards=' + cards.children.length);

    /* == C. sticky at depth + the anchor-jump room == */
    window.scrollTo(0, 480);
    const deepTop = bar ? bar.getBoundingClientRect().top : null;
    const padTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const barH = bar ? bar.getBoundingClientRect().height : 0;
    window.scrollTo(0, scrollWas);
    assert('v4-appbar: STICKY at depth + the jump room \u2014 scrolled 480px down, the bar still pins at the viewport\u2019s top edge (rect.top ~0, the sticky rule live), and html\u2019s scroll-padding-top covers the whole bar height plus its gap (in-page anchor jumps land BELOW the bar, never hidden under it), the page restored to its own scroll position',
      deepTop !== null && Math.abs(deepTop) <= 1 && padTop >= barH + 8 && barH > 0,
      JSON.stringify({ deepTop: deepTop, padTop: padTop, barH: barH }));

    /* == D. the dropdown: trigger semantics, birth state, the footer hoist == */
    const trig = trigOf();
    const panel = settingsOf();
    const chipHome = panel ? panel.querySelector('.panel-actions .customised') : null;
    assert('v4-appbar: THE SETTINGS DROPDOWN \u2014 the bar\u2019s trigger is a real BUTTON (aria-haspopup, aria-expanded=false at rest, the gear pictograph (the D3-ruled VS16 colour pair) + the round\u2019s own ui.settings.label; Alt+S toggles it \u2014 asserted below), and the ONE #settings panel is now the dropdown\u2019s content: it mounts in BOTH modes (this row runs on the self-test page), rests hidden inside the bar (the retired gear drawer owns no flow footprint), and at rest the closed shell carries the family \u2014 all THREE part-folds COLLAPSED by default (the v2 OPEN-at-rest carry inverts; an opened fold still survives every panel rebuild as a VIEW row \u2014 v2\u2019s own leg), Restore-defaults HOISTED to the panel footer (.panel-actions, outside every part-fold, beside the still-truthful customised chip), and the grouping host still lives in the THIRD fold',
      !!trig && trig.tagName === 'BUTTON' && trig.type === 'button' &&
        trig.getAttribute('aria-haspopup') === 'true' &&
        trig.getAttribute('aria-expanded') === 'false' &&
        !!trig.querySelector('span.pic') && trig.querySelector('span.pic').textContent === '\u2699\uFE0F' &&
        !!trig.querySelector('span.lbl') && trig.querySelector('span.lbl').textContent === uiT('ui.settings.label') &&
        !!panel && panel.tagName === 'DIV' && panel.hidden === true && panel.parentElement === bar &&
        foldsOf().length === 3 && foldsOf().every((f) => f.open === false) &&
        !!chipHome &&
        !!panel.querySelector('.panel-actions button.settings-btn') &&
        !panel.querySelector('details.part-fold .panel-actions') &&
        !!(foldsOf()[2] ? foldsOf()[2].querySelector('#settings-grouping') : null),
      JSON.stringify({ trig: !!trig,
        popup: trig ? trig.getAttribute('aria-haspopup') + '/' + trig.getAttribute('aria-expanded') : 'none',
        lbl: trig && trig.querySelector('span.lbl') ? trig.querySelector('span.lbl').textContent : 'none',
        panel: !!panel, folds: foldsOf().map((f) => f.open),
        chip: !!chipHome, thirdHost: !!(foldsOf()[2] && foldsOf()[2].querySelector('#settings-grouping')) }));

    /* == E. the sticky-open addendum + the no-track closed state == */
    openVia();
    let stillOpen = isOpen();
    let stays = 0;
    const foldSum = foldsOf()[0] ? foldsOf()[0].querySelector(':scope > summary') : null;
    if (stillOpen && foldSum) { foldSum.click(); stays++; stillOpen = stillOpen && isOpen(); }   /* a part-fold summary \u2014 a VIEW row, not a close trigger */
    const cb = panel && foldSum ? panel.querySelector('label.ctl input[type=checkbox]') : null;
    if (stillOpen && cb && foldsOf()[0] && foldsOf()[0].open) {
      cb.click(); await new Promise((r) => setTimeout(r, 15));   /* the commit route live once */
      cb.click(); await new Promise((r) => setTimeout(r, 15));   /* and back \u2014 the byte-pair leg re-proves below */
      stays++; stillOpen = stillOpen && isOpen();
    }
    const liveChip = panel ? panel.querySelector('button.swatch:not([disabled])') : null;
    if (stillOpen && liveChip) {
      liveChip.click(); await new Promise((r) => setTimeout(r, 15));   /* a real chip click \u2014 the disabled ones answer nothing; the live one commits */
      liveChip.click(); await new Promise((r) => setTimeout(r, 15));
      stays++; stillOpen = stillOpen && isOpen();
    }
    if (stillOpen && cb) { cb.focus(); stays++; stillOpen = stillOpen && isOpen(); }   /* a text-input surface (a checkbox input) holds focus INSIDE the menu */
    const outsideClosed = (() => {
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      return !isOpen();
    })();
    const sha2 = sha256Text(buildMoodleXml(paper));
    assert('v4-appbar: THE STICKY-OPEN ADDENDUM \u2014 inside interaction keeps the menu open (' + stays + ' interactions, still ' + (stillOpen ? 'open' : 'CLOSED \u2014 DEVELOPER DEFECT') + '), outside click closes: with the dropdown open, a part-fold summary (a VIEW row), the checkbox COMMIT route twice out-and-back (the live re-parse runs under the menu twice), a live swatch chip toggled and restored (the settings-disabled chips answer nothing), and focus held on an input inside the menu ALL leave it standing; one synthetic outside pointerdown then closes it. The settings end where they began (the flips restored: the export returns to BOTH standing seed pins), and the closed shell paints NO scrollbar track at any state \u2014 the hidden panel computes display:none (zero box, zero overflow) and the document never gains a horizontal scrollbar',
      stillOpen && stays >= 4 && outsideClosed &&
        getComputedStyle(panel).display === 'none' &&
        document.documentElement.scrollWidth <= window.innerWidth + 1 &&
        sha2 === K_PINS.unansweredDefaultSha256 && sha2 === E_PINS.groupedMcqFirstSha256,
      JSON.stringify({ stays: stays, stillOpen: stillOpen, outsideClosed: outsideClosed,
        disp: panel ? getComputedStyle(panel).display : 'none',
        scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth }));
    const probeLine = 'inside interaction keeps the menu open (' + stays + ' interactions, still open), outside click closes';
    if (!probeLine) return;   /* the string builds the stop-report probe line; never trips */

    /* == E-bis (the G rider, 4 Dec): the sticky-open law on REAL
       interactions. The user field report: a real click landing on
       NON-FOCUSABLE text (a checkbox row\u2019s hint, a label, a chip span)
       settles focus to body \u2014 and the old focusout rule read body as
       an outside landing and closed the menu, so every settings
       interaction ate the dropdown. The fix semantics live in 12-ui:
       body/null are inside-click residue and rebuild-time focus drops,
       never exits; ONLY a real Element beyond the subtree closes.
       Probes DISPATCH (FocusEvent/PointerEvent) \u2014 window-focus-
       independent, the H correction: native programmatic-focus events
       ride the window focus state and never power a leg again. */
    openVia();
    const gDrop = (node, related) => {
      node.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: related }));
      return isOpen();
    };
    const fsum0 = settingsOf() ? settingsOf().querySelector('details.part-fold > summary') : null;
    if (fsum0 && !fsum0.parentElement.open) fsum0.click();   /* the family goes visible first \u2014 a VIEW row, never a close */
    const gHint = settingsOf() ? settingsOf().querySelector('label.ctl span.hint') : null;
    const gCtl = settingsOf() ? settingsOf().querySelector('label.ctl') : null;
    if (gHint) gHint.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));   /* the real-user inside click, at the text */
    const gLeg1 = gCtl ? gDrop(gCtl, document.body) : null;
    assert('v4-appbar: THE STICKY-OPEN LAW, LEG ONE (the G family) \u2014 a pointerdown on a checkbox row\u2019s NON-FOCUSABLE hint text (the real-user inside click) with focus settling to body NEVER closes the menu: body is inside-click residue, never an exit',
      gLeg1 === true,
      JSON.stringify({ pointerdownAt: gHint ? 'hint-text' : 'absent', focusLanding: 'body', stayed: gLeg1 }));

    if (isOpen()) document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));   /* V4 (D1, 4 Dec): the prior G leg leaves the menu open \u2014
       \u2014 shut through the standing outside-pointer route so the next openVia measures its own law, never a re-toggle */
    openVia();
    const gCtl2 = settingsOf() ? settingsOf().querySelector('label.ctl') : null;
    const gLeg2 = gCtl2 ? gDrop(gCtl2, document.body) : null;
    assert('v4-appbar: THE STICKY-OPEN LAW, LEG TWO (the G family) \u2014 a bare dispatched focusout with relatedTarget=body (the same landing a panel rebuild makes when it withdraws the focused control) NEVER closes: the null/body class belongs to the other routes (Esc, outside pointer, re-toggle, another popup)',
      gLeg2 === true,
      JSON.stringify({ focusLanding: 'body', stayed: gLeg2 }));

    if (isOpen()) document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));   /* V4 (D1, 4 Dec): the prior G leg leaves the menu open \u2014
       \u2014 shut through the standing outside-pointer route so the next openVia measures its own law, never a re-toggle */
    openVia();
    const gDz = document.getElementById('dropzone');
    const gTrig = trigOf();
    const gLeg3 = (gDz && gTrig) ? !gDrop(gTrig, gDz) : null;   /* the one true exit MUST close */
    assert('v4-appbar: THE STICKY-OPEN LAW, THE BORDER LEG (the G family) \u2014 the same dispatched focusout TOWARD the outside dropzone (a real Element beyond the subtree) DOES close: the one true focus-exit stays guarded while body/null never close',
      gLeg3 === true,
      JSON.stringify({ toward: 'dropzone', closed: gLeg3 }));

    openVia();
    const gSums = settingsOf() ? Array.from(settingsOf().querySelectorAll('details.part-fold > summary')) : [];
    for (const sum of gSums) if (!sum.parentElement.open) sum.click();   /* every family visible \u2014 the sweep probes clickable surfaces */
    const gFam = [];
    const gProbe = (nm, node) => {
      if (!node) { gFam.push({ fam: nm, stayed: 'absent' }); return; }
      node.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));   /* pointerdown AT the text area */
      node.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
      gFam.push({ fam: nm, stayed: isOpen() });
      if (!isOpen()) openVia();   /* each family scores its own verdict */
    };
    const gS = settingsOf();
    gProbe('checkbox-row-label', gS ? gS.querySelector('label.ctl') : null);
    gProbe('select-row-label', (gS && gS.querySelector('select')) ? gS.querySelector('select').closest('label') : null);
    gProbe('part-fold-summary', gS ? gS.querySelector('details.part-fold > summary') : null);
    gProbe('customised-chip', gS ? gS.querySelector('.panel-actions .customised') : null);
    gProbe('restore-button', gS ? gS.querySelector('.panel-actions button.settings-btn') : null);
    gProbe('swatch-chip', gS ? gS.querySelector('button.swatch:not([disabled])') : null);
    const gLeg4 = gFam.length > 0 && gFam.every((r) => r.stayed === true);
    if (isOpen()) { document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })); }   /* closed for the next section */
    assert('v4-appbar: THE STICKY-OPEN LAW, THE FAMILY SWEEP (the G family) \u2014 every control family in the open menu probed at its TEXT (a checkbox row label, the select row\u2019s label, a part-fold summary, the carried customised chip, the restore button, a live swatch chip), each with pointerdown at its text area plus the body focus-drop: the menu STANDS through the WHOLE sweep',
      gLeg4 === true,
      JSON.stringify({ sweep: gFam }));

    openVia();
    const gLeg5 = await (async () => {
      const s0 = settingsOf();
      const cb0 = s0 ? s0.querySelector('label.ctl input[type=checkbox]') : null;
      if (!cb0) return null;
      const was = cb0.checked;
      cb0.click();   /* one real settings change on the commit route, the menu open */
      await new Promise((r) => setTimeout(r, 30));
      if (typeof buildSettingsPanel === 'function') buildSettingsPanel();   /* the rebuild a setUiLang drives, while open (the birth-state leg\u2019s own idiom) */
      await new Promise((r) => setTimeout(r, 30));
      const s1 = settingsOf();
      const oneHome = document.querySelectorAll('#settings').length === 1 && !!s1 && s1.parentElement === barOf();
      const stayed = !!s1 && !s1.hidden;   /* the hidden carry across the swap */
      const aria = !!trigOf() && trigOf().getAttribute('aria-expanded') === 'true';
      const anchored = !!(s1 && s1.style.insetInlineStart);   /* the open rebuild re-ran positionSettingsMenu */
      const cb1 = s1 ? s1.querySelector('label.ctl input[type=checkbox]') : null;
      if (cb1 && cb1.checked !== was) cb1.click();   /* the byte-pair discipline: the flip returns */
      await new Promise((r) => setTimeout(r, 30));
      const cb2 = settingsOf() ? settingsOf().querySelector('label.ctl input[type=checkbox]') : null;
      const restored = !!cb2 && cb2.checked === was;
      return { oneHome: oneHome, stayed: stayed, aria: aria, anchored: anchored, restored: restored };
    })();
    if (isOpen()) { document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })); }
    assert('v4-appbar: THE STICKY-OPEN LAW, THE REBUILD CARRY (the G family) \u2014 a full settings change on the commit route with the menu open, then the rebuild a setUiLang drives (buildSettingsPanel directly, the birth-state leg\u2019s own idiom), leaves exactly ONE #settings re-parented to the bar, still open, aria-expanded=true, re-anchored under its trigger, and the change itself restored (the byte-pair discipline)',
      !!gLeg5 && gLeg5.oneHome && gLeg5.stayed && gLeg5.aria && gLeg5.anchored && gLeg5.restored,
      JSON.stringify(gLeg5));


    /* == F. the close rules: Esc, re-toggle, focus-out, another popup == */
    openVia();
    const escOk = (() => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return !isOpen();
    })();
    openVia();
    const retoggleOk = (() => { const t = trigOf(); if (!t) return false; t.click(); return !isOpen(); })();
    openVia();
    const focusOk = (() => {   /* V4 (D, 4 Dec): the dispatch probe \u2014 native
      programmatic-focus events ride the window focus state; the rule is
      exercised by a dispatched FocusEvent with a REAL outside target */
      const dz = document.getElementById('dropzone');
      const inside = trigOf();
      if (!dz || !inside || !isOpen()) return false;
      inside.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: dz }));
      return !isOpen();
    })();
    openVia();
    const langOk = (() => {
      const sel = document.getElementById('ui-lang-select');
      if (!sel) return false;
      sel.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      return !isOpen();
    })();
    assert('v4-appbar: THE CLOSE RULES close the menu \u2014 and nothing else may: an Esc keydown closes it; a trigger re-toggle closes it; focus LEAVING the bar+menu subtree closes it (a dispatched focusout TOWARD the outside dropzone \u2014 the window-focus-independent probe, the standing D rule); opening the Language picker\u2019s own native dropdown (the select\u2019s pointerdown) closes the settings menu \u2014 the single-pick family never two popups deep, and the select never re-stacks (the ONE adopted node; the i18n rows\u2019 setUiLang cycles exercise the reparent under the bar rebuild). Every leg re-opened the dropdown first so each close measures its own rule alone',
      escOk && retoggleOk && focusOk && langOk,
      JSON.stringify({ esc: escOk, retoggle: retoggleOk, focus: focusOk, lang: langOk }));

    /* == G. the Help & FAQ overlay: content + mechanics == */
    const helpBtn = document.getElementById('bar-help');
    if (helpBtn) helpBtn.click();
    const helpDlg = document.getElementById('help');
    const helpOk = !!(helpDlg && helpDlg.open);
    const helpFocusIn = helpOk ? helpDlg.contains(document.activeElement) : false;
    const helpBody = helpDlg ? Array.from(helpDlg.querySelectorAll(':scope > p')) : [];
    const helpKeys = ['help.body.what', 'help.body.local', 'help.body.review-flags',
      'help.body.moodle-path', 'help.body.selftest'];
    const helpBad = helpKeys.filter((k, i) => !helpBody[i] || helpBody[i].textContent !== uiT(k));
    const helpHead = helpDlg ? helpDlg.querySelector(':scope > h2') : null;
    const helpClose = helpDlg ? Array.from(helpDlg.querySelectorAll('button'))
      .find((b) => b.textContent === uiT('about.close')) : null;
    const helpBackdropOk = (() => {   /* V4 (D2, 4 Dec): barDialogShut restores the opener synchronously \u2014
      the restored sample is deterministic; the close event is never a leg's clock */
      if (!helpDlg || !helpDlg.open) return false;
      helpDlg.dispatchEvent(new MouseEvent('click', { bubbles: false }));
      return !helpDlg.open && document.activeElement === helpBtn;
    })();
    assert('v4-appbar: HELP & FAQ \u2014 its bar item opens a small native <dialog> overlay (modal by platform: Esc + the backdrop click both close, focus STARTS inside the surface and RETURNS to the opener bar-help on close \u2014 the explicit __opener restore, activeElement measured), the content is the round\u2019s concise set: the heading rides the ui.help.label mint, the five short paragraphs render LIVE through the round\u2019s own help.body.* keys (what it does; everything local; the review flags: the red answer locator + the note-warn escalation; the Moodle path Question bank \u2192 Import \u2192 Moodle XML; the self-test pointer), and a close button labels itself with the EXISTING about.close house string (reuse where one truly fits \u2014 no mint)',
      helpOk && helpFocusIn && helpBad.length === 0 && helpBody.length === 5 &&
        !!helpHead && helpHead.textContent === uiT('ui.help.label') && !!helpClose && helpBackdropOk,
      JSON.stringify({ open: helpOk, focusIn: helpFocusIn, paras: helpBody.length,
        bad: helpBad.slice(0, 3), head: helpHead ? helpHead.textContent : 'none',
        backToOpener: helpBackdropOk }));

    /* == H. About & License reuses the 13-about-panel surface == */
    const aboutBtn = document.getElementById('bar-about');
    const aboutBefore = document.querySelectorAll('#about').length;
    if (aboutBtn) aboutBtn.click();
    const aboutDlg = document.getElementById('about');
    const aboutOk = !!(aboutDlg && aboutDlg.open);
    const aboutSurface = aboutDlg ? aboutDlg.querySelector('.about-panel') : null;
    const aboutParas = aboutSurface ? Array.from(aboutSurface.querySelectorAll(':scope > p')) : [];
    const aboutKeys = ['about.p1', 'about.p2', 'about.p3', 'about.p4', 'about.p5'];
    const aboutBad = aboutKeys.filter((k, i) => !aboutParas[i] || aboutParas[i].textContent !== uiT(k));
    const aboutFocusIn = aboutOk ? aboutDlg.contains(document.activeElement) : false;
    const aboutNewNodes = (aboutOk && aboutBefore === 0) ||
      (aboutBefore > 0 && aboutOk && aboutDlg.contains(aboutSurface));
    const aboutEscOk = (() => {   /* V4 (D2, 4 Dec): the same synchronous sample \u2014
      no close-event window, no race, the H correction honoured */
      if (!aboutDlg || !aboutDlg.open) return false;
      aboutDlg.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return !aboutDlg.open && document.activeElement === aboutBtn;
    })();
    assert('v4-appbar: ABOUT & LICENSE REUSED, no new content \u2014 the bar\u2019s About item opens the 13-about-panel surface as its overlay (the surface itself lazily mounts on the self-test page the moment the bar first opens it; the boot gate stands), the same .about-panel node family u7 pins renders h2 + the five license paragraphs LIVE through the existing about.* keys (byte-equal to uiT \u2014 zero content mints this leg), focus lands inside and returns to the opener bar-about on Esc, and u7\u2019s own row still owns its dictionary-side freeze untouched',
      aboutOk && aboutFocusIn && aboutBad.length === 0 && aboutParas.length === 5 &&
        aboutNewNodes && aboutEscOk,
      JSON.stringify({ open: aboutOk, wasOwned: aboutWasOwned, before: aboutBefore,
        paras: aboutParas.length, bad: aboutBad.slice(0, 3), focusIn: aboutFocusIn, escBack: aboutEscOk }));

    /* == I. the birth-state carry across a fresh rebuild == */
    openVia();
    if (typeof buildSettingsPanel === 'function') buildSettingsPanel();   /* the setUiLang swap route, driven directly */
    const settingsNow = settingsOf();
    const rebuilt = document.querySelectorAll('#settings').length === 1 &&
      !!settingsNow && settingsNow.parentElement === barOf() &&
      document.querySelectorAll('#settings > .settings-brand').length === 0;   /* the dropdown is content-only: no drawer islands ever rebuild */
    const rebuiltOpen = !!settingsNow && !settingsNow.hidden;   /* the open dropdown survives the swap */
    assert('v4-appbar: SWAP, NEVER STACK on the panel side \u2014 a full buildSettingsPanel rebuild (the setUiLang route) leaves exactly ONE #settings, it still lives inside the bar, an OPEN dropdown stays open across the swap (its hidden carry, the v2 drawer discipline), the folds keep their LIVE states (the view rows carry closed-or-open exactly as they stood \u2014 the birth default collapsed), and the bar itself never duplicates: exactly one #app-bar, one #lang-picker, one #help after the rebuild',
      rebuilt && rebuiltOpen && document.querySelectorAll('#app-bar').length === 1 &&
        document.querySelectorAll('#lang-picker').length === 1 &&
        document.querySelectorAll('#help').length === 1,
      JSON.stringify({ sets: document.querySelectorAll('#settings').length,
        bars: document.querySelectorAll('#app-bar').length,
        pickers: document.querySelectorAll('#lang-picker').length,
        helps: document.querySelectorAll('#help').length, open: rebuiltOpen }));

    /* == J. Alt+S with the input guard == */
    closeViaDom();
    if (typeof buildSettingsPanel === 'function') buildSettingsPanel();
    if (document.body) document.body.focus ? document.body.focus() : null;
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 's', code: 'KeyS', altKey: true, bubbles: true }));
    const altOpened = isOpen();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 's', code: 'KeyS', altKey: true, bubbles: true }));
    const altClosedAgain = !isOpen();
    openVia();
    const cb2 = settingsOf() ? settingsOf().querySelector('label.ctl input[type=checkbox]') : null;
    if (cb2 && foldsOf()[0]) {
      if (!foldsOf()[0].open && foldsOf()[0].querySelector(':scope > summary'))
        foldsOf()[0].querySelector(':scope > summary').click();
      cb2.focus();
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 's', code: 'KeyS', altKey: true, bubbles: true }));
    }
    const altGuarded = isOpen();   /* focus sits in a checkbox input: Alt+S must be inert, the menu stays */
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert('v4-appbar: ALT+S \u2014 the keyboard route toggles the Settings dropdown from a plain surface (opens, then closes on the second press), but is INERT while focus sits in an input, textarea or contentEditable surface (the checkbox\u2019s own input keeps the menu standing \u2014 no accidental toggle from a typing surface), and the dialogs\u2019 guard keeps the shortcut away from a modal (about/help open tested above; the close rules own them)',
      altOpened && altClosedAgain && altGuarded,
      JSON.stringify({ opened: altOpened, closedAgain: altClosedAgain, guarded: altGuarded }));

    /* == K. native disclosure triangles house-wide == */
    const summariesNow = Array.from(document.querySelectorAll('summary'));
    const markerBad = summariesNow.filter((s) => getComputedStyle(s).display !== 'list-item');
    assert('v4-appbar: NATIVE DISCLOSURE TRIANGLES every <summary> house-wide \u2014 the bar\u2019s world holds question-card summaries, review folds, grouping folds, part-folds and advanced folds, and EVERY one of them computes display:list-item (the UA\u2019s marker box: the retired flex display on the question-row summary was the one place the triangle ever died; list-style-position:inside settles the marker inside every tight gutter) \u2014 the affordance is the platform\u2019s own again, ltr and rtl alike',
      summariesNow.length >= 5 && markerBad.length === 0,
      'non-list-item summaries: ' + markerBad.map((s) => s.className || s.tagName).slice(0, 5).join(',') +
        ' (' + summariesNow.length + ' summaries)');

    /* == L. the tiers + donate-never-hidden + the one line == */
    const row2 = rowOf();
    const tierHide = allRules.filter((r) => r.media && r.media.indexOf('max-width') >= 0 &&
      r.sel.indexOf('.bar-item .lbl') >= 0 && r.css.replace(/ /g, '').indexOf('display:none') >= 0);
    const tierLangLbl = tierHide.filter((r) => r.sel.indexOf('#lang-picker label') >= 0);
    const tightest = allRules.filter((r) => r.media && r.media.indexOf('max-width') >= 0 &&
      r.sel.indexOf('#bar-brand') >= 0 && r.css.replace(/ /g, '').indexOf('display:none') >= 0);
    const donate = document.getElementById('bar-donate');
    const donateKills = [];
    if (donate) {
      for (const r of allRules) {
        let hit = false;
        for (const sel of r.sel.split(',')) {
          try { if (donate.matches(sel.trim())) { hit = true; break; } } catch (e) {}
        }
        if (hit && r.css.replace(/ /g, '').indexOf('display:none') >= 0) donateKills.push(r.sel);
      }
    }
    /* V4 R4 rider: the globe's kills-probe (the donateKills idiom, the
       same sheet walk) + the picker's BELTED name, tier-independent. */
    const globe = document.querySelector('#bar-lang .pic');
    const globeKills = [];
    if (globe) {
      for (const r of allRules) {
        let hit = false;
        for (const sel of r.sel.split(',')) {
          try { if (globe.matches(sel.trim())) { hit = true; break; } } catch (e) {}
        }
        if (hit && r.css.replace(/ /g, '').indexOf('display:none') >= 0) globeKills.push(r.sel);
      }
    }
    const pickSel = document.getElementById('ui-lang-select');
    const pickName = pickSel ? (pickSel.getAttribute('aria-label') || '') : '';
    assert('v4-appbar: THE TIERS + Donate NEVER disappears \u2014 the sheet ships the wide row (icon+label) and a max-width tier that hides the .bar-item labels (icon-only row; the language select keeps its own value, the chip hides with its label) \u2014 the R4 fold: the language WORD rides the SAME max-width tier with its siblings (#lang-picker label joins the ONE .lbl rule, no new hiding invention), the GLOBE stays visible at every tier (no rule that MATCHES it sets display:none), and the adopted select keeps a non-empty accessible name everywhere: the aria-label belt carries the EXISTING shell.lang.label per-locale (the Donate-anchor precedent, re-applied on every setUiLang rebuild \u2014 deterministically AFTER the data-i18n-aria-label hydration), the tightest tier hides the brand TOO, and NO rule anywhere that MATCHES #bar-donate ever sets display:none (the accent-tinted last item keeps its heart pictograph + its aria-label name at every tier), and this wide viewport holds the whole row on ONE line (no horizontal scrollbar in any state \u2014 the document\u2019s scroll width stays within the window)',
      tierHide.length >= 1 && tightest.length >= 1 && donateKills.length === 0 && !!row2 &&
        tierLangLbl.length >= 1 && globeKills.length === 0 &&
        pickName === uiT('shell.lang.label') &&
        row2.scrollWidth <= row2.clientWidth + 1 &&
        document.documentElement.scrollWidth <= window.innerWidth + 1,
      JSON.stringify({ tierRules: tierHide.length, tightestRules: tightest.length,
        donateKills: donateKills, tierLangLbl: tierLangLbl.length, globeKills: globeKills,
        pickName: pickName,
        rowOneLine: row2 ? row2.scrollWidth + '<=' + row2.clientWidth : 'no-row' }));

    /* == M. the house ring + the 44px targets == */
    const fv = allRules.filter((x) => x.sel.indexOf(':focus-visible') >= 0);
    const items = row2 ? Array.from(row2.querySelectorAll('button.bar-item, a.bar-item, #ui-lang-select')) : [];
    const smallTargets = [];
    for (const it of items) {
      const r = it.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) smallTargets.push((it.id || it.tagName) + ' ' + r.width.toFixed(0) + 'x' + r.height.toFixed(0));
    }
    assert('v4-appbar: THE HOUSE RING + the target floor \u2014 the standing ONE :focus-visible rule (u4\u2019s own lock, re-measured by its row) now takes a[href] beside its families, so the Donate ANCHOR wears the same theme-blue keyboard ring every button already did (still ONE rule, the u4 pair green beside it), and every printed target on the bar \u2014 Settings, About, Help, the Donate anchor, the adopted select \u2014 clears 44\u00d744 (2.5.8) with real outlines, keyboard-reachable in the flow order',
      fv.length === 1 && fv[0].sel.indexOf('a[href]') >= 0 &&
        fv[0].css.indexOf('var(--primary)') >= 0 &&
        items.length >= 5 && smallTargets.length === 0,
      JSON.stringify({ ring: fv.length, sel: fv[0] ? fv[0].sel : 'none',
        items: items.length, small: smallTargets }));

    /* == N. WCAG-AA on the light bar + the donate tint == */
    const aaBad = [];
    for (const it of items) {
      const st = getComputedStyle(it);
      const field = sheer(st.backgroundColor) ? bgOf(it.parentElement) : st.backgroundColor;
      if (!field) { aaBad.push((it.id || it.tagName) + ':no-field'); continue; }
      if (ratio(st.color, field) < 4.5)
        aaBad.push((it.id || it.tagName) + ':' + ratio(st.color, field).toFixed(2));
    }
    const donateSt = donate ? getComputedStyle(donate) : null;
    const donateField = donateSt ? (sheer(donateSt.backgroundColor) ? bgOf(donate.parentElement) : donateSt.backgroundColor) : null;
    const donateInk = donateSt && donateField ? ratio(donateSt.color, donateField) : 0;
    const donateEdge = donateSt && donateField ? ratio(donateSt.borderTopColor, donateField) : 0;
    const brandSt = brandEl ? getComputedStyle(brandEl) : null;
    const brandField = brandSt ? bgOf(brandEl.parentElement) : null;
    const brandInk = brandSt && brandField ? ratio(brandSt.color, brandField) : 0;
    assert('v4-appbar: WCAG-AA measured LIVE on the light bar \u2014 every bar item\u2019s ink (the visible pictograph + its label, one computed colour) holds 4.5:1 or better against its own resolved field (u4\u2019s lum/ratio idiom, no authored constants), the brand ink clears 4.5:1 on the row, and the accent-tinted Donate tile holds BOTH: ink 4.5:1+ inside its tint AND a real solid edge at 3:1+ against the row \u2014 the v6 theme row re-measures this whole family per mode',
      aaBad.length === 0 && donateInk >= 4.5 && donateEdge >= 3 && brandInk >= 4.5,
      JSON.stringify({ items: aaBad, donateInk: donateInk.toFixed(2),
        donateEdge: donateEdge.toFixed(2), brandInk: brandInk.toFixed(2) }));

    /* == N2. the design-parity family (4 Dec, user-ruled against the
       wireframe mock; approximate colours rebuilt on house tokens) == */
    const picSet = document.querySelector('#bar-settings .pic');
    const picAbout = document.querySelector('#bar-about .pic');
    const picHelp = document.querySelector('#bar-help .pic');
    const picLang = document.querySelector('#bar-lang .pic');
    const pickLbl = document.querySelector('#bar-lang label');
    const pickLblSt = pickLbl ? getComputedStyle(pickLbl) : null;
    const sibLbl = document.querySelector('#bar-settings .lbl');
    const sibLblSt = sibLbl ? getComputedStyle(sibLbl) : null;
    /* F1 (relay-ruled): the emoji stack's computed proof \u2014 ALL FIVE
       hosts (the four marks + the Donate heart), the used value live. */
    const picDon = document.querySelector('#bar-donate .pic');
    const picHosts = [picSet, picAbout, picHelp, picLang, picDon];
    const fontOk = picHosts.every((h) => !!h &&
      getComputedStyle(h).fontFamily.toLowerCase().indexOf('emoji') >= 0);
    assert('v4-appbar: DESIGN-PARITY PICTOGRAPHS + THE LANGUAGE ITEM \u2014 the four bar marks wear the user-ruled mock presentations, measured on the built bar (settings \u2699\uFE0F and about \u2139\uFE0F as VS16 colour pairs, help \u2753 the natively-coloured question, language \uD83C\uDF10 the globe), and the language item finally presents like its siblings: the globe rides beside the picker\u2019s OWN static label\u2014the ONE #lang-picker wrapper ships the <label data-i18n="shell.lang.label"> markup, hydrated per-locale through the standing G2 route, so NO key was minted for this round (the census and the key-set freeze hold their measured values; the label restyles to the sibling .lbl ink and size, G2\u2019s plain-muted retired)\u2014while the Donate heart re-inks into the accent family: N\u2019s own live ratio now reads inside the 4.5\u20136.0 accent band where the pre-parity decorative ink read 14.6, and every pictograph host \u2014 the four marks + the Donate heart \u2014 computes the ruled emoji stack live (F1: a MATCHED rule beats the inherited base stack; Windows\u2019 colour rests on Chromium\u2019s VS16 substitution alone, so the Segoe/Noto/Apple stack is the cross-platform guarantee)',
      !!picSet && picSet.textContent === '\u2699\uFE0F' &&
      !!picAbout && picAbout.textContent === '\u2139\uFE0F' &&
      !!picHelp && picHelp.textContent === '\u2753' &&
      !!picLang && picLang.textContent === '\uD83C\uDF10' &&
      !!pickLbl && pickLbl.textContent.length > 0 &&
      pickLbl.textContent === uiT('shell.lang.label') &&
      getComputedStyle(pickLbl).display !== 'none' &&
      !!pickLblSt && !!sibLblSt && pickLblSt.color === sibLblSt.color &&
      pickLblSt.fontSize === sibLblSt.fontSize &&
      donateInk >= 4.5 && donateInk <= 6 && fontOk,
      JSON.stringify({ set: picSet && picSet.textContent,
        about: picAbout && picAbout.textContent,
        help: picHelp && picHelp.textContent,
        lang: picLang && picLang.textContent,
        lbl: pickLbl && pickLbl.textContent, want: uiT('shell.lang.label'),
        lblDisplay: pickLbl ? getComputedStyle(pickLbl).display : 'gone',
        lblTwin: pickLblSt && sibLblSt ? pickLblSt.color + '/' + pickLblSt.fontSize : 'no',
        fonts: picHosts.map((h) => !!h ? (getComputedStyle(h).fontFamily.toLowerCase().indexOf('emoji') >= 0 ? 'emoji' : getComputedStyle(h).fontFamily.slice(0, 36)) : 'gone'),
        fontsSample: picSet ? getComputedStyle(picSet).fontFamily : 'gone',
        donateInk: donateInk.toFixed(2) }));

    /* == N2b. the stuck surface, the brand separator, the flow-end pin == */
    const barSt = getComputedStyle(document.getElementById('app-bar'));
    const rowR2 = row2 ? row2.getBoundingClientRect() : null;
    const donR2 = donate ? donate.getBoundingClientRect() : null;
    const brandSt3 = brandEl ? getComputedStyle(brandEl) : null;
    const ring3 = allRules.filter((x) => x.sel.indexOf(':focus-visible') >= 0);
    assert('v4-appbar: DESIGN-PARITY SURFACE \u2014 the stuck bar wears the mock\u2019s subtle shadow over the 44px floor (computed live: a real box-shadow, min-height 44+), the brand grows its inline-end separator on the house line token (a real solid non-transparent separator at the authored 1px \u2014 sub-pixel computed hairlines, the v2 floor precedent, tolerated \u2014 that the flow mirrors with zero [dir] mirror lines, so the sealed mirror set stays 16), Donate pins to the row\u2019s flow-end edge through ONE auto margin (its inline-end flush with the row\u2019s own content edge here in ltr, measured), and the ONE shared :focus-visible ring still covers the PANEL SUMMARIES with the same house accent every bar control wears (M\u2019s families + summary in ONE rule)',
      barSt.boxShadow !== 'none' && parseFloat(barSt.minHeight) >= 44 &&
      !!brandSt3 && brandSt3.borderInlineEndStyle === 'solid' &&
      parseFloat(brandSt3.borderInlineEndWidth) >= 0.5 &&
      !sheer(brandSt3.borderInlineEndColor) &&
      !!rowR2 && !!donR2 && Math.abs(rowR2.right - donR2.right) <= 1 &&
      ring3.length === 1 && ring3[0].sel.indexOf('summary') >= 0 &&
      ring3[0].sel.indexOf('a[href]') >= 0 &&
      ring3[0].css.indexOf('var(--primary)') >= 0,
      JSON.stringify({ shadow: barSt.boxShadow !== 'none',
        minHeight: barSt.minHeight,
        brandEdge: brandSt3 ? brandSt3.borderInlineEndWidth + ' ' + brandSt3.borderInlineEndStyle + ' ' +
          brandSt3.borderInlineEndColor : 'none',
        flushEnd: rowR2 && donR2 ? Math.abs(rowR2.right - donR2.right).toFixed(2) : 'no-rect',
        ring: ring3.length }));

    /* == O. RTL: the mirrored anchor + the sealed dir-rule set == */
    html.setAttribute('dir', 'rtl');
    openVia();
    const trigR = trigOf() ? trigOf().getBoundingClientRect() : null;
    const setR = settingsOf() ? settingsOf().getBoundingClientRect() : null;
    const rtlAnchor = !!trigR && !!setR &&
      Math.abs(trigR.right - setR.right) <= 1.5 && setR.top >= trigR.bottom - 1;
    const dirRules = allRules.filter((r) => r.sel.indexOf('[dir') >= 0);
    const dirSealOk = dirRules.length === 16;   /* V4 re-pin (B, 4 Dec): the CSSOM-wide standing set \u2014 the 14-rule sealed mirror block + the 2 PRE-EXISTING .gaps-banner mirrors; the v4 delta adds ZERO mirror lines */
    const rtlAA = (() => {
      const bad = [];
      for (const it of items) {
        const st = getComputedStyle(it);
        const field = sheer(st.backgroundColor) ? bgOf(it.parentElement) : st.backgroundColor;
        if (!field || ratio(st.color, field) < 4.5) bad.push(it.id || it.tagName);
      }
      return bad;
    })();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    assert('v4-appbar: RTL \u2014 the whole bar mirrors BY FLOW: dir=rtl anchors the dropdown\u2019s RIGHT edge under the trigger\u2019s right edge (inset-inline-start resolves the mirrored side from the SAME logical rule \u2014 the anchors re-measure ltr above and rtl here, no second geometry anywhere), the dropdown closes by the same outside rule, the AA family holds under the flipped flow, and the sheet\u2019s [dir-rule set still counts EXACTLY the standing 16 [dir selectors (the 14-rule sealed mirror block byte-untouched + the two PRE-EXISTING .gaps-banner mirrors; zero [dir=rtl] lines from the bar)',
      rtlAnchor && dirSealOk && rtlAA.length === 0,
      JSON.stringify({ anchor: rtlAnchor, rightDelta: trigR && setR ? (trigR.right - setR.right).toFixed(1) : null,
        dirRules: dirRules.length, aaBad: rtlAA.slice(0, 3) }));

    /* == P. an over-tall menu scrolls INTERNALLY, never the page == */
    openVia();
    const tallOk = (() => {
      const s = settingsOf();
      if (!s) return false;
      const filler = document.createElement('div');
      filler.style.cssText = 'height:4200px;';
      s.querySelector('.panel-body').append(filler);
      const sRect = s.getBoundingClientRect();
      const innerScroll = s.scrollHeight > s.clientHeight + 8;   /* the menu owns its overflow */
      const pageStill = document.documentElement.scrollHeight < 4200;   /* the page never inherits the filler */
      const fits = sRect.height <= window.innerHeight - 40;   /* the open menu never outgrows the viewport (its max-height + internal bar) */
      filler.remove();
      return innerScroll && pageStill && fits;
    })();
    assert('v4-appbar: the TALL MENU scrolls inside \u2014 a 4200px filler planted in the open dropdown makes the MENU scroll internally (its own overflow owns the bar; the UA paints that track INSIDE the menu, the open state\u2019s right \u2014 the closed state still shows no track anywhere), the open box never outgrows the viewport (max-height ties it to the window minus the bar), and the PAGE itself never gains the filler\u2019s height: the scroll contract is the menu\u2019s alone',
      tallOk, 'tall=' + tallOk);
  } finally {
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    const s = $('#settings');
    if (s && !s.hidden) {
      s.hidden = true;
      const t = trigOf();
      if (t) t.setAttribute('aria-expanded', 'false');
    }
    if (s) for (const f of Array.from(s.querySelectorAll('details.part-fold'))) {
      if (f.open && f.querySelector(':scope > summary')) f.querySelector(':scope > summary').click();
    }
    const h = document.getElementById('help');
    if (h && h.open) h.close();
    if (!aboutWasOwned) { const a = document.getElementById('about'); if (a) a.remove(); }
    else { const a = document.getElementById('about'); if (a && a.open) a.close(); }
    const fi = FILES.indexOf(fileS);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === fileS) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
    window.scrollTo(0, scrollWas);
  }
  const trail = {
    bar: document.querySelectorAll('#app-bar').length,
    settings: (function (s) { return !s || s.hidden === true; })($('#settings')),
    foldsCollapsed: (function (s) { return !s ||
      Array.from(s.querySelectorAll('details.part-fold')).every((f) => f.open === false); })($('#settings')),
    ariaOff: (function (t) { return !t || t.getAttribute('aria-expanded') === 'false'; })(document.getElementById('bar-settings')),
    helpShut: (function (h) { return !h || !h.open; })(document.getElementById('help')),
    about: !aboutWasOwned ? document.querySelectorAll('#about').length === 0 : true,
    pickerOne: document.querySelectorAll('#lang-picker').length === 1,
    pickerInBar: !!(document.getElementById('bar-lang') &&
      document.getElementById('bar-lang').contains(document.getElementById('lang-picker'))),
    cards: cards.children.length === saved.length,
    staged: !PAPERS.some((e) => e.file === fileS),
    dir: hadDir === null ? html.getAttribute('dir') === null : html.getAttribute('dir') === hadDir };
  assert('v4-appbar: NO TRACE \u2014 the finally closed the dropdown (its trigger\u2019s aria back at rest), collapsed every part-fold back to the v4 rest, shut any open dialog and removed the #about this row lazily mounted on the self-test surface (the normal-mode boot panel was never this row\u2019s to remove), restored the card list verbatim, unstaged the seed paper, and set the dir attribute + the scroll position back exactly as it found them',
    Object.keys(trail).every((k) => trail[k]),
    JSON.stringify(trail));
}

/* ========== V/Round V part 2 (v4c, 4 Dec)-the editnote caption badge =======
 * The relayed fa adjudication, its one fact: ui.editnote.summary keeps its
 * TEXT in all three cultures and swaps its leading '\u270e ' pencil run
 * for a house-drawn BLUE INFORMATION BADGE. The strings ride 00-i18n's
 * three value lines alone (the texts stay byte-identical minus the run;
 * the body ui.editnote, the \u270e ACTION pens and every key universe stay
  * byte-frozen - this round mints no new keys and moves no hash pin (the
  * key-set freeze hashes KEY universes only, the fa compose sample never
  * composed the caption); the later v4e marks-ladder mint moves the
  * census to 400/291/109 and re-mints the key-set freeze (its own ledger
  * in G2_PINS carries the measured got). The badge is 12-ui's
 * disclosed prepend (ONE inline svg as the summary's first child:
 * outline circle with its i-stem, one evenodd-knockout path, legible at
 * 1em, aria-hidden AND focusable both, fill=currentColor - never a
 * colour literal in the markup, never a dir-conditional line); the colour
 * lives in css/app.css alone (ONE new scoped family - the badge ALONE
 * resolves var(--primary); the summary's own text ink keeps the muted
 * flow it inherits; em-based sizing for every culture, ONE logical gap
 * for both flows, zero new hex, zero [dir] lines, and no other summary
 * in the app may gain it). DESIGNED RED FIRST: stash the 12-ui mount
 * alone and legs (a)+(b) red through the app's real card path while the
 * standing rows stay green around them (leg (c) rides the dictionary,
 * green either way); unstash and everything greens with zero assertion
 * edits. The mount legs take v1's double render and stage ONLY after
 * leg (c)'s language sweeps - every sweep fires the app's own
 * re-parse, which would drop a staged entry before any card mounts -
 * so only the severed badge reddens them. 4 asserts. World B runs
 * this row too (staged synthetics, no REAL_PRESENT gate). */
async function checkV4CEditnoteIcon(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const html = document.documentElement;
  const hadDir = html.getAttribute('dir');
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE);
  const scratch = [];
  const probe = document.createElement('div');
  document.body.append(probe); scratch.push(probe);
  const resolveColor = (val) => { probe.style.color = val;
    return getComputedStyle(probe).color; };
  /* leg (c)'s expectations live in-source (the u7 provenance rule): each
   * entry is the banked caption minus its leading '\u270e ' run. */
  const wants = [
    ['en', 'Editing is ON \u2014 the editing rules'],
    ['pl', 'Edycja W\u0141\u0104CZONA \u2014 zasady edycji'],
    ['fa', '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0631\u0648\u0634\u0646 \u0627\u0633\u062a \u2014 \u0642\u0648\u0627\u0639\u062f \u0648\u06cc\u0631\u0627\u06cc\u0634'],
  ];
  /* the u3 lesson verbatim: the runner hands a RAW parseDocx result -
   * mirror reparseAll's option-tag stamp so the card rides the same
   * honest route every real card does. */
  for (const q of paper.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
  try {
    /* leg (c) first - the dictionary reads ride the setUiLang idiom
     * (u7's: uiT-anchored per locale, en restored before the mount
     * legs) - and NOTHING is staged yet, because EVERY language sweep
     * fires the app's own locale-driven re-parse (12-ui registers
     * reparseAll as a ui rerenderer), which rebuilds PAPERS from FILES
     * and would drop a staged entry before any card mounts. */
    const culture = {};
    for (const w of wants) {
      setUiLang(w[0]);
      culture[w[0]] = uiT('ui.editnote.summary');
    }
    setUiLang('en');
    assert('v4c-editnote-icon: (c) the pencil returns to the pens - all three cultures keep the caption text byte-identical minus ONLY the leading \u270e run (uiT-anchored per locale through setUiLang), so the swapped badge never rewords the disclosure; the body ui.editnote and the \u270e action pens stay byte-frozen, the key universes hold their census, and BOTH G2 hash pins keep their v4 values (the key-set freeze hashes keys only; the fa compose sample never composed the caption)',
      wants.every((w) => culture[w[0]] === w[1] &&
        culture[w[0]].indexOf('\u270e') !== 0),
      JSON.stringify(culture));
    FILES.push(file);
    PAPERS.push({ file, paper, freshParse: true });
    /* the v1 idiom, staged after the sweeps: one render per mode -
     * settle the fresh entry read-mode first, the edit pass second -
     * so only the severed badge can redden legs (a)/(b). */
    renderAllCards();
    EDITING_ON.add(name);
    renderAllCards();
    const en = PAPERS.find((e) => e.file === file);
    const card = en && en.cardEl ? en.cardEl : null;
    const det = card ? card.querySelector('details.editnote') : null;
    const sum = det ? det.querySelector(':scope > summary') : null;
    const badge = sum ? sum.querySelector(':scope > svg:first-child') : null;
    const badgePath = badge ? badge.querySelector('path') : null;
    assert('v4c-editnote-icon: (a) every mounted details.editnote summary carries exactly ONE badge as its FIRST child - the house-drawn svg (one evenodd-knockout path: outline circle with its i-stem, legible at 1em) with BOTH accessibility attrs present, aria-hidden="true" AND focusable="false": decorative by construction, the css alone resolves its colour',
      !!det && !!sum && !!badge &&
        sum.querySelectorAll(':scope > svg').length === 1 &&
        sum.firstElementChild === badge &&
        !!badgePath && badgePath.getAttribute('fill-rule') === 'evenodd' &&
        badge.getAttribute('aria-hidden') === 'true' &&
        badge.getAttribute('focusable') === 'false' &&
        badge.getAttribute('fill') === 'currentColor',
      JSON.stringify({ mounted: !!det, svgs: sum ? sum.querySelectorAll(':scope > svg').length : -1 }));
    const blue = resolveColor('var(--primary)');
    const fillLtr = badge ? getComputedStyle(badge).fill : '';
    html.setAttribute('dir', 'rtl');
    const fillRtl = badge ? getComputedStyle(badge).fill : '';
    assert('v4c-editnote-icon: (b) the badge ALONE resolves blue - its computed fill equals the resolved var(--primary) in BOTH directions (the u4/v3 probe idiom, never an authored hex): ltr measured, dir=rtl re-measured, no flip, no mirror line, no dir-conditional anywhere - while the summary\'s own text ink keeps the muted flow it inherits (only the scoped svg child carries the family)',
      !!badge && fillLtr === blue && fillRtl === blue && fillLtr === fillRtl,
      JSON.stringify({ ltr: fillLtr, rtl: fillRtl, blue: blue }));
    const allBadges = Array.from(document.querySelectorAll('svg.ibadge'));
    const posterSums = Array.from(document.querySelectorAll('details.editnote > summary'));
    assert('v4c-editnote-icon: (d) SCOPE, never presence - every svg.ibadge on the live page sits inside a details.editnote poster summary and no editnote summary ever carries more than one (presence itself is leg (a), so a badgeless world keeps the scope vacuously green - by design the red hunt severs the mount and reddens legs (a)+(b) alone), so no summary outside details.editnote carries any badge: nothing else in the app gains the blue',
      allBadges.every((b) => b.parentElement === b.closest('details.editnote > summary')) &&
        posterSums.every((s) => s.querySelectorAll(':scope > svg.ibadge').length <= 1),
      JSON.stringify({ badges: allBadges.length, editnoteSums: posterSums.length }));
  } finally {
    if (hadDir === null) html.removeAttribute('dir');
    else html.setAttribute('dir', hadDir);
    setUiLang('en');
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of scratch) node.remove();
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ========== V/Round V part 4 (v4d, 5 Dec - the essay marks derivation
 *  goes LIVE) ==================================================
 *  The parse-time derivation is ONE shared helper now (09, beside its own
 *  summation) and every live essay-stem write re-derives grade +
 *  missing-marks from the (edited) text: the stem blur capture, the born
 *  and pasted additions, the edit-store replay. Every string quoted below
 *  is this suite's own self-authored prose or the standing synthetics'
 *  pinned content (synthetic-autoadmit's marked essays B1/B2/B3; synthetic-
 *  unanswered's unmarked pair, parsed in-row) - nothing quotes real
 *  material. 4 asserts, one per leg: (a) parity - the helper's live-input
 *  road (derive from the joined [q.text]) re-derives byte-equal to the
 *  landed per-part parse for every staged essay, marked and unmarked
 *  alike; (b) the real card path - a born blank's stem region through the
 *  app's own bindEditable blur: putting a "(7 marks)" run re-derives
 *  grade 7 and lifts the flag, removing it restores grade 0 with the
 *  parser's own flag back on; (c) born-derived - the real add-SAQ click
 *  births the blank with today's exact bytes (derived from its own empty
 *  text), and the real paste dialog births a marks-bearing essay ALREADY
 *  derived at mount - never grade 0 + missing-marks when the text carries
 *  marks; (d) export readback - after one further real blur re-put, the
 *  standing writer exports defaultgrade at the live re-derived values
 *  (B04 7, the pasted B05 6, the parsed B01 5) while every MCQ keeps the
 *  writer's own hardcode 1.0000000 byte-frozen (the marks ladder unit's
 *  target, never v4d's). */
async function checkV4dEssayLiveMarks(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['autoadmit']],
    FIXTURE_PINS['autoadmit'].path.split('/').pop());
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: t === 'input' }));
  const settle = () => new Promise((r) => setTimeout(r, 12));
  const FLAGS = (q) => q.flags.map((f) => f.code).join('+');
  const essays = (p) => p.questions.filter((q) => q.type === 'essay');
  const parity = (p) => essays(p).every((q) => {
    const c = { ...q, flags: q.flags.slice() };
    deriveEssayMarks(c);   // the live-input road: no per-part plains, derive from the text
    return c.grade === q.grade && FLAGS(c) === FLAGS(q) && c.needsReview === q.needsReview;
  });
  try {
    /* ---- (a) parity first, before any staging - the marked side is
     * autoadmit's three parsed essays (grades pinned 5/4/6 so the leg
     * can never pass vacuously), the unmarked side is synthetic-
     * unanswered's own in-row parse (grade 0, the pair standing). */
    const un = await parseDocx(new File([SELFTEST_BYTES['synthetic-unanswered']], UNANSWERED_FILE));
    const markedGrades = essays(paper).map((q) => q.grade).join(',');
    const unmarkedOk = essays(un).length === 2 &&
      essays(un).every((q) => q.grade === 0 && FLAGS(q).indexOf('missing-marks') >= 0);
    assert('v4d-essay-live-marks: (a) parity - every staged essay re-derives BYTE-EQUAL to its landed parse through the live-input road (deriveEssayMarks over the joined text, no per-part plains, the exact call shape every live site makes): same grade, same flag codes in the same push order, same needsReview - autoadmit\u2019s marked B1/B2/B3 (pinned 5/4/6) and synthetic-unanswered\u2019s unmarked pair parsed in-row alike, so as long as a text carries its marks the born and replay roads can never disagree with the parse',
      markedGrades === '5,4,6' && unmarkedOk && parity(paper) && parity(un),
      JSON.stringify({ marked: markedGrades, unmarked: essays(un).map((q) => FLAGS(q)) }));
    /* ---- staging: the v4c skeleton - stage the paper, settle it
     * read-mode first, then the edit-mode pass; stamp the option rows
     * exactly like reparseAll (the u3/v4c idiom). */
    FILES.push(file);
    PAPERS.push({ file, paper, freshParse: true });
    renderAllCards();
    EDITING_ON.add(name);
    renderAllCards();
    for (const q of paper.questions)
      (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
    const entry = () => PAPERS.find((e) => e.file === file);
    const foldOf = (c, qid) => c.querySelector('details.q[data-qid="' + qid + '"]');
    const stemRegion = (qid) => foldOf(entry().cardEl, qid).querySelector('[data-edrole="stem"]');
    /* ---- (b) the born blank + the real stem blur, both ways. */
    const addSaq = Array.from(entry().cardEl.querySelectorAll('.editrow .editadd'))
      .find((b) => b.textContent === '\u271A Add SAQ / essay');
    addSaq.click();
    const B4 = ID(paper, 'B4');
    const bornRec = ADDED_QUESTIONS.get(name + '#B4');
    /* the born snapshot - taken at the click, before any blur, for leg (c) */
    const born = [B4.grade, B4.text, FLAGS(B4), String(B4.needsReview),
      B4.flags.some((f) => f.message === MISSING_MODEL_ANSWER_MESSAGE),
      B4.flags.some((f) => f.message ===
        'No \u201c(N marks)\u201d found in the question body \u2014 defaultgrade would be 0.')];
    const region1 = stemRegion('B4');
    region1.textContent = 'Discuss how the delta channel pattern migrates each season. (7 marks)';
    fire(region1, 'input'); fire(region1, 'blur');
    await settle();
    const putStore = SESSION_EDITS.get(name + '#B4');
    const put = { grade: B4.grade, flags: FLAGS(B4),
      marks: B4.text.indexOf('(7 marks)') >= 0,
      stem: !!(putStore && typeof putStore.stem === 'string' && putStore.stem === B4.html) };
    const region2 = stemRegion('B4');   // the rebuilt card's own freshly-bound region
    region2.textContent = 'Discuss how the delta channel pattern migrates each season.';
    fire(region2, 'input'); fire(region2, 'blur');
    await settle();
    const removed = { grade: B4.grade, flags: FLAGS(B4),
      marks: B4.text.indexOf('(7 marks)') >= 0 };
    assert('v4d-essay-live-marks: (b) the real card path both ways - the born blank\u2019s own stem region through the app\u2019s bindEditable blur capture: putting a "(7 marks)" run re-derives grade 7 and lifts missing-marks (missing-model-answer alone stays - typing a stem never invents an answer either), the store carries the model bytes the live model now holds, and removing the run returns grade 0 with the parser\u2019s own flag back ON in the parse\u2019s push order',
      put.grade === 7 && put.flags === 'missing-model-answer' && put.marks && put.stem &&
        removed.grade === 0 && removed.flags === 'missing-model-answer+missing-marks' && !removed.marks,
      JSON.stringify({ put, removed }));
    /* ---- (c) born-derived: today's blank bytes + the paste path born
     * derived at mount (the u2 dialog idiom, self-authored paste). */
    const rows = Array.from(entry().cardEl.querySelectorAll('.editrow.addq'));
    const pasteBtn = rows.length >= 2 ? Array.from(rows[rows.length - 1]
        .querySelectorAll('button.editadd'))
      .find((b) => b.textContent === uiT('ui.add.paste')) : null;
    pasteBtn.click();
    const dlgs = document.querySelectorAll('dialog.recovery.pasteadd');
    const dlg = dlgs.length ? dlgs[dlgs.length - 1] : null;
    const ta = dlg ? dlg.querySelector('textarea') : null;
    ta.value = 'Explain how the delta flood pulse renews the side channels. (6 marks)\n' +
      'Model answer: The flood pulse reconnects the channels and resets succession.';
    fire(ta, 'input');
    dlg.querySelector('button.confirm').click();
    const B5 = ID(paper, 'B5');
    const pasteStore = SESSION_EDITS.get(name + '#B5');
    assert('v4d-essay-live-marks: (c) born-derived - the real add-SAQ click births the blank with TODAY\u2019S exact bytes (deriveEssayMarks over its own empty text: grade 0, empty stem, the parser\u2019s pair in the parse\u2019s push order, both verbatim messages, review-on, the C2 identity rec), and the real paste dialog births a marks-bearing essay ALREADY derived at mount - auto-detected essay, grade 6 from its own text, NO missing-marks, the model answer resolving missing-model-answer through the standing resolver - never grade 0 + flag when the text carries marks',
      born[0] === 0 && born[1] === '' && born[2] === 'missing-model-answer+missing-marks' &&
        born[3] === 'true' && born[4] && born[5] &&
        !!bornRec && bornRec.id === 'B4' && bornRec.name === 'B04' && bornRec.type === 'essay' &&
        !!B5 && B5.type === 'essay' && B5.sessionAdded === true && B5.grade === 6 &&
        FLAGS(B5) === '' && B5.text.indexOf('(6 marks)') >= 0 &&
        JSON.stringify(ADDED_QUESTIONS.get(name + '#B5')) ===
          '{"id":"B5","name":"B05","number":5,"type":"essay"}' &&
        !!pasteStore && typeof pasteStore.stem === 'string' &&
        pasteStore.stem === B5.html && typeof pasteStore.grader === 'string',
      JSON.stringify({ born, B5: B5 ? [B5.grade, FLAGS(B5)] : null }));
    /* ---- (d) export readback: one further real blur re-put, then the
     * standing writer over the live model. */
    const region3 = stemRegion('B4');
    region3.textContent = 'Discuss how the delta channel pattern migrates each season. (7 marks)';
    fire(region3, 'input'); fire(region3, 'blur');
    await settle();
    const xml = buildMoodleXml(paper);
    const doc = parseXml(xml, 'v4d-readback');
    const dg = {};
    for (const qel of Array.from(doc.getElementsByTagName('question'))) {
      const nameEl = qel.getElementsByTagName('name')[0];
      if (!nameEl) continue;   // the writer's inline category banners carry no name/defaultgrade (H1's inline filing)
      dg[nameEl.getElementsByTagName('text')[0].textContent] =
        qel.getElementsByTagName('defaultgrade')[0].textContent;
    }
    const mcqNames = paper.questions.filter((q) => q.type === 'multichoice').map((q) => q.name);
    const dgk = (nm) => ((paper.meta && paper.meta.moduleCode) ? paper.meta.moduleCode + '-' : '') + nm;
    /* the writer's own DEFAULT 'auto' prefix (D-11): the model name B04 exports
     * as SYNTHU1-B04, so the readback keys on the composed export name */
    assert('v4d-essay-live-marks: (d) export readback - after one further real blur re-put, the standing writer exports the LIVE re-derived values through its own defaultgrade line: the edited B04 carries 7.0000000, the pasted B05 6.0000000, the parsed marked B01 5.0000000, while every MCQ keeps the writer\u2019s own hardcode 1.0000000 byte-frozen (the queued marks-ladder unit\u2019s target, never v4d\u2019s) and the document stays valid',
      B4.grade === 7 && dg[dgk('B04')] === '7.0000000' && dg[dgk('B05')] === '6.0000000' &&
        dg[dgk('B01')] === '5.0000000' && mcqNames.length === 4 &&
        mcqNames.every((nm) => dg[dgk(nm)] === '1.0000000') && !validateMoodleXml(xml),
      JSON.stringify(dg));
  } finally {
    for (const k of Array.from(ADDED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    for (const d of Array.from(document.querySelectorAll('dialog.recovery'))) d.remove();
    EDITING_ON.delete(name);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ========== V/Round V part 5 (v4e, 5 Dec) — the marks ladder ================
 *  checkV4eMarksLadder (the 4 asserts below). Card A = synthetic-marks
 *  re-parsed IN-ROW (11 MCQs, stems deliberately marks-free — the per-type
 *  DEFAULT rung's world at DEFAULT settings), because the row REGISTERS on
 *  the autoadmit fixture (the runner's presence gate: both cards' bytes held
 *  before it ever runs); card B = autoadmit parsed
 *  in-row (4 MCQs + essays B1/B2/B3 pinned 5/4/6 by the v4d derivation — the
 *  TEXT rung for essays, SAQ toggle ON as it stands at DEFAULT). Every
 *  SETTINGS flip rides the REAL settings DOM — the #bar-settings dropdown,
 *  the marking part-fold's own summary click, label.ctl rows found by their
 *  SETTING_LABELS text, checkbox clicks and number 'change' fires — the
 *  commit route re-parses, so every paper/q reference is re-fetched through
 *  the PAPERS entry after each flip (the row's parsed args go stale exactly
 *  there), and every export claim walks the writer's defaultgrade lines. */
async function checkV4eMarksLadder(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const fileA = new File([SELFTEST_BYTES['synthetic-marks']], 'synthetic-marks.docx');
  const fileB = new File([SELFTEST_BYTES['autoadmit']],
    FIXTURE_PINS['autoadmit'].path.split('/').pop());
  /* the registration keys the runner's presence gate on the AUTOADMIT
   * fixture (the v4d staging law: every battery draw stages the eight
   * non-admit synthetics first and autoadmit LAST, so the row only ever
   * runs when BOTH cards' bytes are held - a W1-only staging leaves it
   * dormant, never crashed), so the runner's own pre-parse arg is the
   * wrong card: card A re-parses its own marks bytes in-row here. */
  paper = await parseDocx(fileA);
  const paper0 = paper;   // the row's own marks parse — valid until the first commit re-parse
  const nameA = paper.fileName;
  const paperB = await parseDocx(fileB);
  const nameB = fileB.name;
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: t === 'input' }));
  const settle = () => new Promise((r) => setTimeout(r, 40));
  const FLAGS = (q) => q.flags.map((f) => f.code).join('+');
  const essays = (p) => p.questions.filter((q) => q.type === 'essay');
  const mcqs = (p) => p.questions.filter((q) => q.type === 'multichoice');
  const stamp = (p) => { for (const q of p.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; }); };
  const panelOf = () => $('#settings');
  const foldsOf = () => { const s = panelOf();
    return s ? Array.from(s.querySelectorAll('.panel-body > details.part-fold')) : []; };
  /* the rowOf lookup law: SETTING_LABELS holds the culture's live row text,
   * and the hint span shares the label.ctl element, so a startsWith would
   * over-match - indexOf on the label text is the honest needle. */
  const rowOf = (key) => { const s = panelOf(); if (!s) return null;
    return Array.from(s.querySelectorAll('label.ctl'))
      .find((l) => l.textContent.indexOf(SETTING_LABELS[key]) >= 0) || null; };
  const flipCheck = async (key, wantOn) => {
    const row = rowOf(key); const cb = row ? row.querySelector('input[type=checkbox]') : null;
    if (cb && cb.checked !== wantOn) { cb.click(); await settle(); }
    return !!(row && cb && cb.checked === wantOn);
  };
  const setNum = async (key, want) => {
    const row = rowOf(key); const inp = row ? row.querySelector('input[type=number]') : null;
    if (inp) { inp.value = String(want); fire(inp, 'change'); await settle(); }
    return SETTINGS[key] === want;
  };
  const entryA = () => PAPERS.find((e) => e.file === fileA);
  const entryB = () => PAPERS.find((e) => e.file === fileB);
  const liveA = () => { const e = entryA(); return e && e.paper ? e.paper : paper0; };
  const liveB = () => { const e = entryB(); return e && e.paper ? e.paper : paperB; };
  const cardA = () => { const e = entryA(); return e && e.cardEl ? e.cardEl : null; };
  const cardB = () => { const e = entryB(); return e && e.cardEl ? e.cardEl : null; };
  const dkey = (p, nm) => ((p.meta && p.meta.moduleCode) ? p.meta.moduleCode + '-' : '') + nm;
  const dgMap = (p) => { const xml = buildMoodleXml(p);
    const out = { valid: !validateMoodleXml(xml), map: {} };
    for (const qel of Array.from(parseXml(xml, 'v4e-readback').getElementsByTagName('question'))) {
      const nameEl = qel.getElementsByTagName('name')[0];
      if (!nameEl) continue;   // the writer's inline category banners (H1's inline filing)
      out.map[nameEl.getElementsByTagName('text')[0].textContent] =
        qel.getElementsByTagName('defaultgrade')[0].textContent;
    }
    return out; };
  const totalLine = (c) => { const t = c ? c.querySelector('.marks-total') : null;
    return t ? t.textContent : null; };
  try {
    /* ---- (a) the DEFAULT world + parity, before any staging or flip: the
     * quartet sits at its DEFAULT values, synthetic-marks' 11 MCQs resolve
     * through the per-type default (1 - the retired hardcode's own bytes),
     * the autoadmit essays resolve through the live v4d derivation's OWN
     * product (SAQ text ON at DEFAULT), and the writer's defaultgrade lines
     * read every one of them back. No rung invented a flag, an answer or a
     * text edit anywhere in this leg. */
    const dflt = SETTINGS.marksFromTextMcq === false && SETTINGS.marksFromTextSaq === true &&
      SETTINGS.marksMcqDefault === 1 && SETTINGS.marksSaqDefault === 0;
    const aOk = mcqs(paper).length === 11 && mcqs(paper).every((q) => resolvedQuestionMarks(q) === 1);
    const bGrades = essays(paperB).map((q) => q.grade).join(',');
    const bOk = essays(paperB).length === 3 && bGrades === '5,4,6' &&
      essays(paperB).every((q) => resolvedQuestionMarks(q) === q.grade) &&
      mcqs(paperB).length === 4 && mcqs(paperB).every((q) => resolvedQuestionMarks(q) === 1);
    const da = dgMap(paper), db = dgMap(paperB);
    const exported = mcqs(paper).every((q) => da.map[dkey(paper, q.name)] === '1.0000000') &&
      essays(paperB).every((q) => db.map[dkey(paperB, q.name)] === q.grade + '.0000000') &&
      mcqs(paperB).every((q) => db.map[dkey(paperB, q.name)] === '1.0000000');
    assert('v4e-marks-ladder: (a) the DEFAULT world + parity — the quartet rests at DEFAULT (MCQ text OFF, SAQ text ON, per-type 1/0), every synthetic-marks MCQ resolves through the per-type default to the retired hardcode\u2019s own 1 (so a DEFAULT export can byte-equal yesterday\u2019s), every autoadmit essay resolves through the live v4d derivation\u2019s OWN product (grade in lockstep with the text at DEFAULT), and the standing writer\u2019s defaultgrade lines read the whole story back on both papers',
      dflt && aOk && bOk && exported && da.valid && db.valid,
      JSON.stringify({ dflt, a: mcqs(paper).map(resolvedQuestionMarks),
        b: essays(paperB).map((q) => [q.grade, resolvedQuestionMarks(q)]) }));
    /* ---- staging: both papers through the row's own honest route, then the
     * settings chrome opened through the REAL bar clicks (the v4 idiom). */
    stamp(paper); stamp(paperB);
    FILES.push(fileA, fileB);
    PAPERS.push({ file: fileA, paper, freshParse: true },
                { file: fileB, paper: paperB, freshParse: true });
    EDITING_ON.add(nameA); EDITING_ON.add(nameB);
    renderAllCards(); await settle();
    if (panelOf() && panelOf().hidden) { document.getElementById('bar-settings').click(); await settle(); }
    if (foldsOf().length && !foldsOf()[0].open)
      { foldsOf()[0].querySelector(':scope > summary').click(); await settle(); }
    /* ---- (b) the quartet rows + the two lower rungs through real flips. */
    const quartet = ['marksFromTextMcq', 'marksFromTextSaq', 'marksMcqDefault', 'marksSaqDefault'];
    const rowsOf = quartet.map((k) => rowOf(k));
    const f0 = foldsOf()[0] || null;
    const inFold = !!f0 && rowsOf.every((r) => r && f0.contains(r));
    const shapeOk = inFold &&
      !!rowsOf[0].querySelector('input[type=checkbox]') &&
      !!rowsOf[1].querySelector('input[type=checkbox]') &&
      !!rowsOf[2].querySelector('input[type=number]') &&
      !!rowsOf[3].querySelector('input[type=number]');
    const ordIdxs = inFold
      ? rowsOf.map((r) => Array.from(f0.querySelectorAll('label.ctl')).indexOf(r)) : [];
    const ordOk = ordIdxs.length === 4 && ordIdxs.every((v) => v >= 0) &&
      ordIdxs[0] < ordIdxs[1] && ordIdxs[1] < ordIdxs[2] && ordIdxs[2] < ordIdxs[3];
    const tglOn = await flipCheck('marksFromTextMcq', true);
    const numThree = await setNum('marksMcqDefault', 3);
    const numHalf = await setNum('marksSaqDefault', 3.5);
    const saqOff = await flipCheck('marksFromTextSaq', false);
    const essayDefault = essays(liveB()).every((q) => resolvedQuestionMarks(q) === 3.5) &&
      mcqs(liveB()).every((q) => resolvedQuestionMarks(q) === 3) &&
      mcqs(liveA()).every((q) => resolvedQuestionMarks(q) === 3);
    const saqBack = await flipCheck('marksFromTextSaq', true);
    const essayTextBack = essays(liveB()).every((q) => resolvedQuestionMarks(q) === q.grade);
    /* the MCQ text rung: a real stem capture on A1 (plain content preserved
     * plus one RE_MARKS run) — the K-edge holds at the parse too: an MCQ
     * stem write moves marks and NOTHING else. */
    const qA1 = ID(liveA(), 'A1');
    const a1Before = [qA1.text, FLAGS(qA1), qA1.markingStyle].join('|');
    const region1 = cardA().querySelector('details.q[data-qid="A1"] [data-edrole="stem"]');
    const put1 = (region1 && (() => { region1.textContent = qA1.text + ' (2 marks)';
      fire(region1, 'input'); fire(region1, 'blur'); return true; })()) || false;
    await settle();
    const qA1b = ID(liveA(), 'A1');
    const stemPutOk = put1 && qA1b.text.indexOf('(2 marks)') >= 0 &&
      [qA1b.text.replace(' (2 marks)', ''), FLAGS(qA1b), qA1b.markingStyle].join('|') === a1Before &&
      resolvedQuestionMarks(qA1b) === 2;
    const d1 = dgMap(liveA());
    const readb = d1.map[dkey(liveA(), 'A01')] === '2.0000000' &&
      mcqs(liveA()).filter((q) => q.id !== 'A1').every((q) => d1.map[dkey(liveA(), q.name)] === '3.0000000');
    assert('v4e-marks-ladder: (b) the quartet lives in the marking fold (labels findable by SETTING_LABELS text, MCQ toggle first, then SAQ toggle, then the two defaults - the ladder\u2019s own order, checkbox and number shapes like their neighbours), and real DOM flips walk the lower rungs: MCQ text ON + default 3 moves every marks-free MCQ to the per-type default (no-run falls back by design), SAQ OFF + default 3.5 moves the essays to the default then back to their texts on one live click, and one real stem capture on A01 - plain content preserved plus a single "(2 marks)" run - flips ITS text-derived mark to 2 while the parse\u2019s own flags, marking style and MCQ grade never move (the K-edge at the parse), the writer reading 2.0000000 against the other ten\u2019s 3.0000000',
      shapeOk && ordOk && tglOn && numThree && numHalf && saqOff && essayDefault && saqBack &&
        essayTextBack && stemPutOk && readb && d1.valid,
      JSON.stringify({ shapeOk, ordOk, tglOn, numThree, numHalf, saqOff, saqBack,
        essayDefault, essayTextBack, stemPutOk, readb }));
    /* ---- (c) MANUAL wins: the per-question edit-bar number input writes
     * the single `marks` field through the same file#qid entry, the ladder
     * renders it above every lower rung, and a blank deletes the field AND
     * the entry. The audit part names the rung (never silent). */
    const restNum = await setNum('marksMcqDefault', 1);
    const restSaq = await setNum('marksSaqDefault', 0);
    const tglOff = await flipCheck('marksFromTextMcq', false);
    const gateOk = resolvedQuestionMarks(ID(liveA(), 'A1')) === 1;   // toggle OFF gates the text rung
    const foldElA2 = cardA().querySelector('details.q[data-qid="A2"]');
    const inpA2 = foldElA2 ? foldElA2.querySelector('.editbar input.marks-input') : null;
    const Q2 = ID(liveA(), 'A2');
    const a2Before = [Q2.text, FLAGS(Q2), Q2.markingStyle].join('|');
    if (inpA2) { inpA2.value = '7'; fire(inpA2, 'change'); }
    await settle();
    const foldElB2 = cardB().querySelector('details.q[data-qid="B2"]');
    const inpB2 = foldElB2 ? foldElB2.querySelector('.editbar input.marks-input') : null;
    const b2Before = [ID(liveB(), 'B2').text, FLAGS(ID(liveB(), 'B2'))].join('|');
    if (inpB2) { inpB2.value = '9'; fire(inpB2, 'change'); }
    await settle();
    const q2 = ID(liveA(), 'A2'), qb2 = ID(liveB(), 'B2');
    const eA2 = SESSION_EDITS.get(nameA + '#A2'), eB2 = SESSION_EDITS.get(nameB + '#B2');
    const manualOk = !!eA2 && eA2.marks === 7 && q2.sessionMarks === 7 &&
      resolvedQuestionMarks(q2) === 7 &&
      [q2.text, FLAGS(q2), q2.markingStyle].join('|') === a2Before &&   // the K-edge: ONLY the mark moved
      !!eB2 && eB2.marks === 9 && qb2.sessionMarks === 9 &&
      resolvedQuestionMarks(qb2) === 9 &&
      [qb2.text, FLAGS(qb2)].join('|') === b2Before;   // the K-edge holds on the essay too
    const d2 = dgMap(liveA()), d3 = dgMap(liveB());
    const readc = d2.map[dkey(liveA(), 'A02')] === '7.0000000' &&
      mcqs(liveA()).filter((q) => q.id !== 'A2').every((q) => d2.map[dkey(liveA(), q.name)] === '1.0000000') &&
      d3.map[dkey(liveB(), 'B02')] === '9.0000000' &&
      d3.map[dkey(liveB(), 'B01')] === '5.0000000' &&
      d3.map[dkey(liveB(), 'B03')] === '6.0000000' &&
      mcqs(liveB()).every((q) => d3.map[dkey(liveB(), q.name)] === '1.0000000');
    const auditOk = editsAuditList(liveA()).some((l) => l.indexOf(uiT('ui.audit.marks', 7)) >= 0) &&
      editsAuditList(liveB()).some((l) => l.indexOf(uiT('ui.audit.marks', 9)) >= 0);
    /* the blank: ONE 'change' deletes field + entry + override together. */
    const blankA2 = cardA().querySelector('details.q[data-qid="A2"] .editbar input.marks-input');
    const e2 = SESSION_EDITS.get(nameA + '#A2');
    const canBlankA = !!(blankA2 && e2 && Object.keys(e2).length === 1 && e2.marks === 7);   // the entry holds ONLY the marks field - the blank must kill the entry itself
    if (blankA2) { blankA2.value = ''; fire(blankA2, 'change'); }
    await settle();
    const qA2c = ID(liveA(), 'A2');
    const blankOk = SESSION_EDITS.has(nameA + '#A2') === false &&
      !('sessionMarks' in qA2c) && resolvedQuestionMarks(qA2c) === 1 &&
      editsAuditList(liveA()).every((l) => l.indexOf(uiT('ui.audit.marks', 7)) < 0);
    const gateLive = restNum && restSaq && tglOff && gateOk;
    assert('v4e-marks-ladder: (c) MANUAL wins and never reaches beyond the mark — the per-question edit-bar number input writes the same file#qid entry\u2019s single `marks` field (A02: 7 over the per-type default\u2019s 1, B02: 9 over the live derivation\u2019s 4), the resolved mark alone moves (text, flags and marking style byte-hold - the K-edge), the writer reads 7.0000000 / 9.0000000 against the untouched neighbours, the export audit carries the manual-marks part per paper (never silent), and going OFF (the MCQ text toggle gates the stem\u2019s run back to the default: the ladder\u2019s own precedence) plus ONE blank deletes the field, the entry and the override together - the entry dies when it holds nothing else',
      gateLive && manualOk && readc && auditOk && canBlankA && blankOk,
      JSON.stringify({ gateLive, manualOk, readc, auditOk, canBlankA, blankOk }));
    /* ---- (d) the card reads the ladder too: the marks-total line + the
     * effective-zero alert (gaps-banner family, never a dialog), vanish-on-
     * restore, and the second paper's 15 proves no false banner. */
    const blankB2 = cardB().querySelector('details.q[data-qid="B2"] .editbar input.marks-input');
    if (blankB2) { blankB2.value = ''; fire(blankB2, 'change'); }
    await settle();
    const zeroOn = await setNum('marksMcqDefault', 0);
    await settle(); await settle();   // one extra beat: the card must re-read every resolved mark
    const zbA = cardA().querySelector('.zero-banner');
    const zbB = cardB().querySelector('.zero-banner');
    const restA = totalLine(cardA()), restB = totalLine(cardB());
    const zeroOk = zeroOn && !!zbA &&
      zbA.tagName === 'DIV' && zbA.getAttribute('role') === 'alert' &&
      zbA.className.indexOf('gaps-banner') >= 0 &&
      zbA.querySelector('strong').textContent === uiT('ui.card.marks-zero') &&
      !!cardB() && zbB === null &&
      restA === uiT('ui.card.marks-total') + ' 0' && restB === uiT('ui.card.marks-total') + ' 15';
    const backOne = await setNum('marksMcqDefault', 1);
    const zeroGone = cardA().querySelector('.zero-banner') === null &&
      totalLine(cardA()) === uiT('ui.card.marks-total') + ' 11';
    const gridHome = SETTINGS.marksFromTextMcq === false && SETTINGS.marksFromTextSaq === true &&
      SETTINGS.marksMcqDefault === 1 && SETTINGS.marksSaqDefault === 0;
    assert('v4e-marks-ladder: (d) the CARD reads the same ladder — the author card\u2019s own marks-total line (kept questions only) and, when the rungs\u2019 effective sum hits 0 with questions kept (the MCQ default run all the way down), the effective-zero alert arrives in the standing gaps-banner family (a role=alert DIV with the minted ui.card.marks-zero strong text — never a dialog, never a blocking message) while the second paper\u2019s essays keep a live 15 and NO banner (no false alarms across papers), and one real settings change (the default back to 1) clears the banner and returns the line — the grid resting at DEFAULT again',
      zeroOk && zeroGone && backOne && gridHome,
      JSON.stringify({ zeroOn, zeroOk, zeroGone, backOne, gridHome,
        a: restA, b: restB }));
  } finally {
    /* the settings home: fold the part-folds back, close the dropdown */
    const folds = foldsOf();
    for (const f of folds) if (f.open) f.open = false;
    const pnl = panelOf(), tg = document.getElementById('bar-settings');
    if (pnl && tg && pnl.hidden === false) tg.click();
    for (const nm of [nameA, nameB]) {
      for (const k of Array.from(ADDED_QUESTIONS.keys()))
        if (k.indexOf(nm + '#') === 0) ADDED_QUESTIONS.delete(k);
      for (const k of Array.from(SESSION_EDITS.keys()))
        if (k.indexOf(nm + '#') === 0) SESSION_EDITS.delete(k);
      for (const k of Array.from(MANUAL_OVERRIDES.keys()))
        if (k.indexOf(nm + '#') === 0) MANUAL_OVERRIDES.delete(k);
      EDITING_ON.delete(nm);
    }
    for (const d of Array.from(document.querySelectorAll('dialog.recovery'))) d.remove();
    for (const f of [fileA, fileB]) {
      const fi = FILES.indexOf(f);
      if (fi >= 0) FILES.splice(fi, 1);
      for (let i = PAPERS.length - 1; i >= 0; i--)
        if (PAPERS[i] && PAPERS[i].file === f) PAPERS.splice(i, 1);
    }
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/* ========== R1 route-fix rider (1 Dec) =====================================
 *  The three synthetic witnesses' check functions. Every quoted string is
 *  the minter's own self-authored text (tools/make-r1-synthetic-fixtures
 *  .ps1), so these rows quote content freely \u2014 the REAL tenth stays
 *  counts-only in checkTenthCounts above. All values measured live on
 *  current main before any assert was written; the OFF-mode rows are the
 *  measured truth too: the resolver's identity cut is the standing UNGATED
 *  one, so with either strip toggle OFF the plain keeps its stripped
 *  census while the html keeps today's label bytes (strict path unchanged,
 *  the twin never fires), and the two OFF modes measure byte-identical to
 *  each other on resolver-owned labels. */
function checkR1Wordfirst(paper, assert) {
  const by = {};
  for (const q of paper.questions) by[q.id] = q;
  const types = paper.questions.reduce((a, q) => { a[q.type] = (a[q.type] || 0) + 1; return a; }, {});
  const secs = paper.questions.reduce((a, q) => { a[q.section] = (a[q.section] || 0) + 1; return a; }, {});
  assert('r1-wordfirst: continuous census \u2014 SYNTHR1 parses continuous, the word-first headers route BOTH sections, 2 MCQ + 2 essay, zero gaps, zero warnings',
    paper.continuous === true && paper.meta.moduleCode === 'SYNTHR1' &&
      paper.questions.length === 4 && types.multichoice === 2 && types.essay === 2 &&
      secs.A === 2 && secs.B === 2 && paper.gaps.length === 0 &&
      paper.parseWarnings.length === 0,
    JSON.stringify({ count: paper.questions.length, types: types, secs: secs }));
  assert('r1-wordfirst: the LETTER selects the policy \u2014 A questions are MCQ, B questions are essay, per-section numbering restarts at 1',
    by.A1.type === 'multichoice' && by.A2.type === 'multichoice' &&
      by.B1.type === 'essay' && by.B2.type === 'essay' &&
      paper.questions.map((q) => [q.id, q.name, q.number].join(':')).join(' ') ===
        'A1:A01:1 A2:A02:2 B1:B01:1 B2:B02:2', '');
  assert('r1-wordfirst: both section headers drop TAGGED, exactly one each \u2014 the silent cover-swallow family never recurs',
    paper.droppedLines.length === 2 &&
      paper.droppedLines[0] === uiT('parse.drop.partHeading', 'Section A : Multiple Choice Questions') &&
      paper.droppedLines[1] === uiT('parse.drop.partHeading', 'Section B : Essay'),
    JSON.stringify(paper.droppedLines));
  assert('r1-wordfirst: MCQ census \u2014 four options each, marked answers B and C, grade 1',
    (by.A1.options || []).length === 4 && (by.A2.options || []).length === 4 &&
      by.A1.options.map((o) => o.correct ? 1 : 0).join('') === '0100' &&
      by.A2.options.map((o) => o.correct ? 1 : 0).join('') === '0010' &&
      by.A1.grade === 1 && by.A2.grade === 1, '');
  assert('r1-wordfirst: the B essays carry real marks \u2014 grades 6 and 4 from the "(N marks)" grammar, and NO missing-flags fire',
    by.B1.grade === 6 && by.B2.grade === 4 &&
      (by.B1.flags || []).length === 0 && (by.B2.flags || []).length === 0, '');
  assert('r1-wordfirst: essay stems keep their full model bytes \u2014 two-paragraph B1, single-paragraph B2, the marks stay echoed in the text',
    by.B1.text === 'Describe the alpha layer boundary with reference to the omega case. (6 marks)\nRefer to both diffusion and active transport in your answer.' &&
      by.B1.html === '<p>Describe the alpha layer boundary with reference to the omega case. (6 marks)</p><p>Refer to both diffusion and active transport in your answer.</p>' &&
      by.B2.text === 'Explain how the gamma layer responds to loading in cold conditions. (4 marks)' &&
      by.B2.html === '<p>Explain how the gamma layer responds to loading in cold conditions. (4 marks)</p>', '');
  assert('r1-wordfirst: "Indicative answer:" blocks land as model answers \u2014 the essays\' graderInfo holds the indicative-answer html',
    by.B1.graderInfo === '<p>The alpha boundary forms where gradients invert; the omega case shows a two-stage seal.</p>' &&
      by.B2.graderInfo === '<p>Cold loading stiffens the gamma layer; the response stays elastic above the theta threshold.</p>', '');
  const xml = buildMoodleXml(paper);
  assert('r1-wordfirst: the export declares BOTH sections \u2014 2 category blocks, 2 multichoice, 2 essay, section paths and per-section names',
    (xml.match(/<question type="([a-z]+)"/g) || []).map((s) => s.slice(s.indexOf('"') + 1, -1)).join(',') ===
      'category,multichoice,multichoice,category,essay,essay' &&
      (xml.match(/<category><text>[^<]*<\/text>/g) || []).map((s) => s.replace(/<[^>]+>/g, '')).join('\u0001') ===
        '$course$/top/SYNTHR1 P1 January 2027/Section A - MCQ\u0001$course$/top/SYNTHR1 P1 January 2027/Section B - SAQ' &&
      (xml.match(/<name><text>([^<]+)<\/text>/g) || []).map((s) => s.replace(/<[^>]+>/g, '')).join(',') ===
        'SYNTHR1-A01,SYNTHR1-A02,SYNTHR1-B01,SYNTHR1-B02', '');
}

function checkR1EmptySection(paper, assert) {
  const by = {};
  for (const q of paper.questions) by[q.id] = q;
  assert('r1-empty: continuous census \u2014 SYNTHR2 parses continuous, the A section yields 3 MCQs, zero gaps',
    paper.continuous === true && paper.meta.moduleCode === 'SYNTHR2' &&
      paper.questions.length === 3 &&
      paper.questions.map((q) => [q.id, q.name, q.number].join(':')).join(' ') ===
        'A1:A01:1 A2:A02:2 A3:A03:3' &&
      paper.gaps.length === 0, '');
  assert('r1-empty: never-silent \u2014 the ZERO-QUESTION section warning fires exactly ONCE for the twice-announced B (deduped per letter, cause-keyed)',
    paper.parseWarnings.length === 1 &&
      paper.parseWarnings[0] === uiT('parse.warn.sectionNoQuestions', 'B'),
    JSON.stringify(paper.parseWarnings));
  assert('r1-empty: all three headers drop TAGGED \u2014 the A header and BOTH B announcements; nothing swallows silently',
    paper.droppedLines.length === 3 &&
      paper.droppedLines[0] === uiT('parse.drop.partHeading', 'Section A : Multiple Choice Questions') &&
      paper.droppedLines[1] === uiT('parse.drop.partHeading', 'Section B : Essay Questions') &&
      paper.droppedLines[2] === uiT('parse.drop.partHeading', 'Section B : Essay'),
    JSON.stringify(paper.droppedLines));
  const xml = buildMoodleXml(paper);
  assert('r1-empty: the emptied section is never declared \u2014 export categories hold Section A only, 3 multichoice blocks, no B anywhere',
    (xml.match(/<question type="([a-z]+)"/g) || []).map((s) => s.slice(s.indexOf('"') + 1, -1)).join(',') ===
      'category,multichoice,multichoice,multichoice' &&
      xml.indexOf('Section B') < 0 && xml.indexOf('Section A - MCQ') >= 0 &&
      (xml.match(/<name><text>([^<]+)<\/text>/g) || []).map((s) => s.replace(/<[^>]+>/g, '')).join(',') ===
        'SYNTHR2-A01,SYNTHR2-A02,SYNTHR2-A03', '');
  assert('r1-empty: MCQ census intact \u2014 marked answers B, D, A',
    by.A1.options.map((o) => o.correct ? 1 : 0).join('') === '0100' &&
      by.A2.options.map((o) => o.correct ? 1 : 0).join('') === '0001' &&
      by.A3.options.map((o) => o.correct ? 1 : 0).join('') === '1000', '');
}

function checkR1HtmlLabels(paper, assert) {
  const by = {};
  for (const q of paper.questions) by[q.id] = q;
  const onPlains = [
    'Which layer hosts the omega trial?',
    'Which anchor holds the theta joint?',
    'Which seal resists the delta pressure?',
    'Which gate opens under the epsilon gradient?',
    'Which step follows the 1.5 mL addition?',
    'Which region binds the zeta marker?',
    'For dose steps 3 - 4 of the protocol, what changes first?',
    'Which zone lies furthest from the omega anchor?',
    'Which port pairs with the eta switch?',
    'Which head bolts onto the kappa flange?',
  ];
  assert('r1-labels: continuous census \u2014 SYNTHR3 parses continuous, TEN sequential MCQs A1..A10, zero gaps, zero warnings (the SPLIT two-digit label feeds number 10)',
    paper.continuous === true && paper.meta.moduleCode === 'SYNTHR3' &&
      paper.questions.length === 10 &&
      paper.questions.map((q) => q.id).join(',') === 'A1,A2,A3,A4,A5,A6,A7,A8,A9,A10' &&
      paper.questions.map((q) => q.name).join(',') === 'A01,A02,A03,A04,A05,A06,A07,A08,A09,A10' &&
      paper.gaps.length === 0 && paper.parseWarnings.length === 0, '');
  assert('r1-labels: the twin cuts the BOLD label grammars \u2014 single-run, digit-SPLIT separator, and the two-digit SPLIT digits of the tenth family',
    by.A1.text === onPlains[0] && by.A1.html === '<p>Which layer hosts the omega trial?</p>' &&
      by.A2.text === onPlains[1] && by.A2.html === '<p>Which anchor holds the theta joint?</p>' &&
      by.A10.text === onPlains[9] && by.A10.html === '<p>Which head bolts onto the kappa flange?</p>', '');
  assert('r1-labels: the twin cuts the ITALIC family \u2014 bare italic and the builder\'s em-outer/strong-inner nesting',
    by.A3.text === onPlains[2] && by.A3.html === '<p>Which seal resists the delta pressure?</p>' &&
      by.A4.text === onPlains[3] && by.A4.html === '<p>Which gate opens under the epsilon gradient?</p>', '');
  assert('r1-labels: whitespace-divergent labels cut whole \u2014 the space inside the run and the space-interleaved "9 ." separator leave no leading space',
    by.A6.text === onPlains[5] && by.A6.html === '<p>Which region binds the zeta marker?</p>' &&
      by.A9.text === onPlains[8] && by.A9.html === '<p>Which port pairs with the eta switch?</p>', '');
  assert('r1-labels: the PLAIN typed echo still falls to the strict byte cut \u2014 the strict path is unchanged by the rider',
    by.A8.text === onPlains[7] && by.A8.html === '<p>Which zone lies furthest from the omega anchor?</p>', '');
  assert('r1-labels: protected content keeps every byte \u2014 the "1.5 mL" decimal and the "3 - 4" range never enter the label window',
    by.A5.text === onPlains[4] && by.A5.html === '<p>Which step follows the 1.5 mL addition?</p>' &&
      by.A7.text === onPlains[6] && by.A7.html === '<p>For dose steps 3 - 4 of the protocol, what changes first?</p>', '');
  assert('r1-labels: marked-answer census \u2014 ten single-answer MCQs, four options each, grade 1, zero flags',
    paper.questions.map((q) => q.options.map((o) => o.correct ? 1 : 0).join('')).join(' ') ===
      '0100 0100 1000 0010 0100 0001 1000 0010 0001 0100' &&
      paper.questions.every((q) => (q.options || []).length === 4 && q.grade === 1 &&
        (q.flags || []).length === 0), '');
}

/* Both OFF-mode settings runs share one shape (as measured): identity is
 * resolver-first and ungated, so ids/numbers/gaps never move; the plain
 * keeps the stripped census; the html keeps today's label bytes. The
 * strip-off suite adds the cross-suite byte-equality proof. */
function checkR1LabelsOffShapes(paper, assert, tag) {
  const onPlains = [
    'Which layer hosts the omega trial?',
    'Which anchor holds the theta joint?',
    'Which seal resists the delta pressure?',
    'Which gate opens under the epsilon gradient?',
    'Which step follows the 1.5 mL addition?',
    'Which region binds the zeta marker?',
    'For dose steps 3 - 4 of the protocol, what changes first?',
    'Which zone lies furthest from the omega anchor?',
    'Which port pairs with the eta switch?',
    'Which head bolts onto the kappa flange?',
  ];
  const offHtmls = [
    '<p><strong>1.</strong> Which layer hosts the omega trial?</p>',
    '<p><strong>2</strong><strong>.</strong> Which anchor holds the theta joint?</p>',
    '<p><em>3)</em> Which seal resists the delta pressure?</p>',
    '<p><em><strong>4.</strong></em> Which gate opens under the epsilon gradient?</p>',
    '<p><strong>5.</strong> Which step follows the 1.5 mL addition?</p>',
    '<p><strong>6. </strong>Which region binds the zeta marker?</p>',
    '<p><strong>7.</strong> For dose steps 3 - 4 of the protocol, what changes first?</p>',
    '<p>Which zone lies furthest from the omega anchor?</p>',
    '<p><strong>9 . </strong>Which port pairs with the eta switch?</p>',
    '<p><strong>1</strong><strong>0</strong><strong>.</strong> Which head bolts onto the kappa flange?</p>',
  ];
  assert('r1-' + tag + ': identity, resolver-first \u2014 ten questions A1..A10, sequence intact, zero gaps, zero warnings (the knobs never touch identity)',
    paper.questions.length === 10 &&
      paper.questions.map((q) => q.id).join(',') === 'A1,A2,A3,A4,A5,A6,A7,A8,A9,A10' &&
      paper.gaps.length === 0 && paper.parseWarnings.length === 0, '');
  assert('r1-' + tag + ': the plain text keeps the standing identity census \u2014 every stem word-led, byte-equal to the ON parse',
    paper.questions.map((q) => q.text).join('\u0001') === onPlains.join('\u0001'), '');
  assert('r1-' + tag + ': the html keeps today\'s label bytes \u2014 the twin never fires when its toggle is OFF; the plain-typed A8 still falls to the strict byte cut',
    paper.questions.map((q) => q.html).join('\u0001') === offHtmls.join('\u0001'), '');
}

async function checkEditsGoldenReset(paper, assert) {
  const kit = j5StagingKit(paper, 'golden');
  const stems = ID(paper, 'A1').html;
  const grades = ID(paper, 'B1').graderInfo;
  const K1 = kit.name + '#A1', KB = kit.name + '#B1';
  const mapOf = (p, id) => (ID(p, id).options || []).map((o) => o.correct ? 1 : 0).join('');
  try {
    assert('J5-reset-restores-default: staging (zero-edit) \u2014 the fresh edit-mode render carries the per-question reset bar; both stores clean; the default export IS the standing pin',
      !!kit.revertBtn('A1') && !SESSION_EDITS.has(K1) && !MANUAL_OVERRIDES.has(K1) &&
        !SESSION_EDITS.has(KB) && !MANUAL_OVERRIDES.has(KB) &&
        sha256Text(buildMoodleXml(paper)) === GOLDEN.moodleXmlSha256,
      'sha=' + sha256Text(buildMoodleXml(paper)).slice(0, 12));
    /* the author route then the staged multi-select flip: two REAL mark-input clicks */
    kit.flip('A1', 1);
    assert('J5-reset-restores-default: the real tick makes it multi-select \u2014 manual style, the override row live with both indices',
      MANUAL_OVERRIDES.get(K1).join(',') === '0,1' && ID(paper, 'A1').markingStyle === 'manual' &&
        mapOf(paper, 'A1') === '1100',
      JSON.stringify(MANUAL_OVERRIDES.get(K1)));
    kit.flip('A1', 0);
    assert('J5-reset-restores-default: the second real click unticks the original \u2014 the manual choice stands alone',
      MANUAL_OVERRIDES.get(K1).join(',') === '1' && mapOf(paper, 'A1') === '0100',
      JSON.stringify(MANUAL_OVERRIDES.get(K1)));
    /* text edits riding the same stores: the stem row on A1, the grader row on B1 */
    SESSION_EDITS.set(K1, { stem: stems + '<p>J5 reset rider: stem.</p>' });
    SESSION_EDITS.set(KB, { grader: grades + '<p>J5 reset rider: grader.</p>' });
    applySessionEdits(SESSION_EDITS, kit.name, paper);
    assert('J5-reset-restores-default: the staged rows apply \u2014 stem and grader bytes move, the export leaves the default pin',
      ID(paper, 'A1').html.indexOf('J5 reset rider: stem.') > 0 &&
        ID(paper, 'B1').graderInfo.indexOf('J5 reset rider: grader.') > 0 &&
        sha256Text(buildMoodleXml(paper)) !== GOLDEN.moodleXmlSha256, '');
    /* THE REAL PER-QUESTION RESET \u2014 the editbar OWN button */
    kit.revertBtn('A1').click();
    const reborn = await kit.waitReborn('A1', paper);
    assert('J5-reset-restores-default: the real reset re-parse lands', !!reborn, 'poll expired');
    if (reborn) {
      assert('J5-reset-restores-default: THE FIX \u2014 the answer-key override row dies WITH the text row (the defect was the override surviving)',
        !SESSION_EDITS.has(K1) && !MANUAL_OVERRIDES.has(K1),
        JSON.stringify({ edits: SESSION_EDITS.has(K1), overrides: MANUAL_OVERRIDES.has(K1) }));
      assert('J5-reset-restores-default: A1 returns to its parsed default \u2014 marks, style, flags and stem bytes',
        mapOf(reborn.paper, 'A1') === '1000' && ID(reborn.paper, 'A1').markingStyle === 'highlight' &&
          flagCodes(reborn.paper, 'A1').length === 0 && ID(reborn.paper, 'A1').html === stems, '');
      assert('J5-reset-restores-default: strictly THIS question \u2014 the B1 grader edit rides on untouched (paper-level state outside)',
        SESSION_EDITS.has(KB) && ID(reborn.paper, 'B1').graderInfo.indexOf('J5 reset rider: grader.') > 0, '');
      /* the one SAQ leg: B1 OWN reset restores the parsed grader bytes */
      const btn = kit.revertBtn('B1');
      assert('J5-reset-restores-default: the reborn card carries the B1 reset bar too', !!btn, '');
      if (btn) {
        btn.click();
        const reborn2 = await kit.waitReborn('B1', reborn.paper);
        assert('J5-reset-restores-default: the B1 re-parse lands', !!reborn2, 'poll expired');
        if (reborn2) {
          assert('J5-reset-restores-default: residue zero \u2014 every store row gone, the grader bytes back, the audit empty, the paper whole',
            !SESSION_EDITS.has(KB) && !MANUAL_OVERRIDES.has(KB) &&
              ID(reborn2.paper, 'B1').graderInfo === grades &&
              editsAuditList(reborn2.paper).length === 0 &&
              reborn2.paper.questions.length === 46, '');
          const shaBack = sha256Text(buildMoodleXml(reborn2.paper));
          assert('J5-reset-restores-default: the export is BYTE-IDENTICAL to the never-touched default pin (the edit layer detects nothing)',
            shaBack === GOLDEN.moodleXmlSha256,
            'pin=' + GOLDEN.moodleXmlSha256 + ' got=' + shaBack);
        }
      }
    }
  } finally {
    kit.cleanup();
  }
}

async function checkEditsColvarReset(paper, assert) {
  /* the colvar twin: byte-identity cross-pins the colour OFF pin the
   * colour/colvar-default row already asserts (18FBF742\u2026) \u2014 the batch mints
   * no second colvar hash; everything else is captured in-run from the
   * twin (its words are the golden own, its colours are rider-neutral here) */
  const COLVAR_OFF_SHA = COLVAR_OFF_PIN;   // SCRUB-1: rides the overlay holder
  const kit = j5StagingKit(paper, 'colour-variants');
  const A1 = ID(paper, 'A1');
  const stems = A1.html;
  const style0 = A1.markingStyle;
  const flags0 = flagCodes(paper, 'A1').join(',');
  const map0 = (A1.options || []).map((o) => o.correct ? 1 : 0).join('');
  const KA1 = kit.name + '#A1';
  const correctIdx = (A1.options || []).findIndex((o) => o.correct);
  const otherIdx = correctIdx === 1 ? 0 : 1;
  try {
    assert('J5-reset-restores-default (colvar): staging \u2014 the edit-mode render carries the reset bar; the twin default export is its OWN standing OFF pin',
      !!kit.revertBtn('A1') && !MANUAL_OVERRIDES.has(KA1) && !SESSION_EDITS.has(KA1) &&
        sha256Text(buildMoodleXml(paper)) === COLVAR_OFF_SHA,
      'sha=' + sha256Text(buildMoodleXml(paper)).slice(0, 12));
    /* the multi-select flip through the REAL mark-input clicks */
    kit.flip('A1', otherIdx);
    assert('J5-reset-restores-default (colvar): the real tick makes it multi-select \u2014 the override row live with two indices',
      MANUAL_OVERRIDES.get(KA1).length === 2 && ID(paper, 'A1').markingStyle === 'manual',
      JSON.stringify(MANUAL_OVERRIDES.get(KA1)));
    kit.flip('A1', correctIdx);
    assert('J5-reset-restores-default (colvar): the second real click unticks the original \u2014 the manual choice stands alone',
      MANUAL_OVERRIDES.get(KA1).length === 1 && MANUAL_OVERRIDES.get(KA1)[0] === otherIdx,
      JSON.stringify(MANUAL_OVERRIDES.get(KA1)));
    /* a colour-marked stem edit rides the same session row */
    SESSION_EDITS.set(KA1, { stem: stems +
      '<p><span style="color:#0066CC;">J5 reset rider colvar</span></p>' });
    applySessionEdits(SESSION_EDITS, kit.name, paper);
    assert('J5-reset-restores-default (colvar): the staged rows apply \u2014 the coloured rider is in the model and the export leaves its default bytes',
      ID(paper, 'A1').html.indexOf('J5 reset rider colvar') > 0 &&
        sha256Text(buildMoodleXml(paper)) !== COLVAR_OFF_SHA, '');
    /* THE REAL PER-QUESTION RESET */
    kit.revertBtn('A1').click();
    const reborn = await kit.waitReborn('A1', paper);
    assert('J5-reset-restores-default (colvar): the real reset re-parse lands', !!reborn, 'poll expired');
    if (reborn) {
      assert('J5-reset-restores-default (colvar): the override row dies WITH the colour-marked text row \u2014 both stores empty',
        !MANUAL_OVERRIDES.has(KA1) && !SESSION_EDITS.has(KA1),
        JSON.stringify({ edits: SESSION_EDITS.has(KA1), overrides: MANUAL_OVERRIDES.has(KA1) }));
      assert('J5-reset-restores-default (colvar): A1 returns to its captured parsed default \u2014 marks, style, flags, stem bytes',
        (ID(reborn.paper, 'A1').options || []).map((o) => o.correct ? 1 : 0).join('') === map0 &&
          ID(reborn.paper, 'A1').markingStyle === style0 &&
          flagCodes(reborn.paper, 'A1').join(',') === flags0 &&
          ID(reborn.paper, 'A1').html === stems, '');
      const shaBack = sha256Text(buildMoodleXml(reborn.paper));
      assert('J5-reset-restores-default (colvar): the export is BYTE-IDENTICAL to the never-touched default (the colour/colvar-default OFF pin, cross-pinned)',
        shaBack === COLVAR_OFF_SHA, 'pin=' + COLVAR_OFF_SHA + ' got=' + shaBack);
    }
  } finally {
    kit.cleanup();
  }
}

/* ---------- named-fixture registry + runner (SECTION 11 core) --------------
   Drop-based in every mode since Gate 3 (CSP connect-src 'none'): the
   ?selftest=1 page asks for the pinned fixtures to be DROPPED onto it; each
   file is hash-matched to a pin and every suite whose fixture is held
   re-runs. All pinned fixtures together = the full matrix; the aggregate is
   the gate evidence (SELFTEST_ALL console record + window.__selftestAll). */
const FIXTURE_PINS = {
  'synthetic-marks': { label: 'synthetic-marks (D-10 matrix)',
                       path: 'fixtures/synthetic-marks.docx',
                       sha256: '2EF19CE70B71B55705384161B2AEC013E376875F037E11A96F946B7A4BAC898D' },
  'synthetic-multi': { label: 'synthetic-multi (multi-answer prototype, Gate 3/4)',
                       path: 'fixtures/synthetic-multi.docx',
                       sha256: '589364411DC7871276F58BD2805E2FCA0B84F59B2BF6C314BD2ABFD3A8EB218C' },
  'synthetic-key':  { label: 'synthetic-answer-key (D-13 matrix)',
                       path: 'fixtures/synthetic-answer-key.docx',
                       sha256: '1FD7D40755C64C365D0F1DB376CA11CE0FFFA8B5BDB2033537ED3626E9D92248' },
  // K/Round K (28 Nov): the no-answer fixture — one unmarked MCQ plus two
  // essays with neither an indicative-answer block nor marks. Built in the
  // synthetic family's flat-paragraph shape (the parser's own "A
  // SECTION:"/"B SECTION:" vocabulary), census-verified live on merged
  // main BEFORE any code edit: A1 no-correct-answer; B1/B2
  // missing-model-answer + missing-marks with empty graderInfo. The one
  // new fixture file Round K adds — every pinned byte above stays
  // untouched.
  'synthetic-unanswered': { label: 'synthetic-unanswered (K/Round K \u2014 no-answer SAQ + unmarked MCQ)',
                            path: 'fixtures/synthetic-unanswered.docx',
                            sha256: 'A6DB5633C869013312712DDFC0FB5382929B81164FDCCB0BCD9B42D170BDB96E' },
  // I/Round I Stage J (30 Nov): the J4 gap fixture — one self-authored
  // synthetic paper in the flat-paragraph family witnessing the round's
  // label grammar (typed leading numbers beside the scheme labels, the
  // interleaved MCQ/SAQ rest: B-essays first, then A-MCQs) and the
  // classic fold gap (1, 2, 3 then 5 — B04 recorded in paper.gaps, the
  // wrapper kept as question text under the standing discipline with its
  // one parse warning). Hash measured worktree-side 30 Nov, equal to the
  // committed bytes. Its per-type subset pins ride J_PINS; its
  // recovered-question export is live-only, never pinned.
  'synthetic-gaps': { label: 'synthetic-gaps (I/Stage J \u2014 gap recovery + interleaved rest + typed labels)',
                     path: 'fixtures/synthetic-gaps.docx',
                     sha256: '043D84E36631B6D2CD43729C2ED3CF15B27D8AE9F8222EF0716614F4B73EE2C1' },
  // R1 route-fix rider (1 Dec): the three synthetic witnesses, minted by
  // tools/make-r1-synthetic-fixtures.ps1 (deterministic regeneration,
  // byte-identical on re-run — shas re-measured after the second mint).
  // wordfirst: FIX-1 positive — word-first "Section A/B" headers in a
  // continuous paper, the B side yielding two real essay model questions
  // (marks + indicative answers, grades 6/4), zero warnings. empty-section:
  // FIX-1 negative — Section B announced twice with no questions after it:
  // the never-silent zero-question-section warning fires exactly once
  // (deduped per letter) and the emptied section is never declared in the
  // export. html-labels: FIX-2 — leading label grammars carried by inline
  // markup through the model html path (bold, bold-split, italic,
  // bold+italic, spaces inside the label run, the interleaved separator,
  // the plain typed echo, two-digit split digits) over ten sequential MCQs
  // with decimals and ranges in the bodies.
  'wordfirst':      { label: 'synthetic-wordfirst (R1 route-fix \u2014 word-first sections: MCQ + essay activation)',
                     path: 'fixtures/synthetic-wordfirst.docx',
                     sha256: '1AAB6FF4BBBBFE4F9E99553FCF37CE12AAC407A8B65C6EABFC33202B638D93DD' },
  'empty-section':  { label: 'synthetic-empty-section (R1 route-fix \u2014 the never-silent zero-question-section warning)',
                     path: 'fixtures/synthetic-empty-section.docx',
                     sha256: '702840EA071EF6401C21481D88D3DEF35C73949487A04B788070A67BBB6A05F7' },
  'html-labels':    { label: 'synthetic-html-labels (R1 route-fix \u2014 markup-carried leading labels on the model html)',
                     path: 'fixtures/synthetic-html-labels.docx',
                     sha256: 'F98935E0EAE0D2922F95EBDE83C0F15D4F2E3936E43417C48E9C9FFCBEC95165' },
  // Round U (U1, 2 Dec): the auto-admit witness, minted by tools/
  // make-u1-synthetic-fixtures.ps1 (deterministic regeneration,
  // byte-identical on re-run - sha re-measured after the second mint).
  // The KNOWN gap pattern class measured on the tenth real-paper
  // witness: a stem paragraph opening with a blank first line-chunk
  // (a leading <w:br/>), its label + stem on the next chunk, admitted
  // at parse time only when the label carries exactly the sequence's
  // own next number; the negatives (a no-label lead, a forward jump)
  // keep the J4 gap banner + paste recovery.
  'autoadmit':      { label: 'synthetic-autoadmit (Round U U1 \\u2014 the parse-time blank-lead admission)',
                     path: 'fixtures/synthetic-autoadmit.docx',
                     sha256: '4B91914F0964C420DCD983E9D2D13FF69D98BD21DA476FA7FE1EB43EAE263857' },
  /* SCRUB-1 (2 Dec 2026), R6: the six real-paper rows - registry identity,
     labels, file paths and pins - moved to the OPTIONAL local overlay that
     Rider U9 (3 Dec) now loads ON DEMAND at the loader just below this
     registry, self-test mode only (the product html no longer names the
     path - a plain load stays zero-request by construction). The merge
     below pours them back in whenever that overlay is present; the eight
     synthetic rows never moved. */
};

/* ---------- SCRUB-1 (R3, 2 Dec) + Rider U9 (3 Dec): the selftest-only overlay merge ----
   The real-paper identity — registry rows, golden metadata + xml pins,
   the cue/colour/edit pin tables, the colvar OFF pin, writer expects, census
   needles, the tenth counts and the two unit-probe file names — lives in
   the OPTIONAL local overlay that arrives through ONE path constant:
   window.__PCVT_REAL_PINS__ below. U9 removed the page's unconditional
   <script> line for that overlay (the product html now never references
   or fetches anything under its folder on any load); this file — the
   self-test's own territory — loads it ON DEMAND, and ONLY in self-test
   mode, with a same-origin dynamic <script> (CSP script-src 'self'
   admits exactly this; plain loads never inject, zero requests).
   mergeRealOverlay() pours it in; a silent no-op when the overlay is
   absent, corrupt or empty; nothing is written to window here.
   Readiness: every sweep awaits SELFTEST_REAL_READY, so no suite can
   ever race the merge — world A merges the real overlay, world B its
   stub, and the loader's onload repaints the live harness counts the
   moment the merge lands (12-ui's updateSelftestHint, guarded by
   typeof in case the merge beats 12-ui's eval).
   Load-order fact: 12-ui owns SELFTEST_MODE but loads AFTER this file,
   so the mode test is repeated inline here, byte-for-byte. */
var REAL_PRESENT = false;
var REAL_EXPECTS = null, REAL_NEEDLES = null, REAL_TENTH = null, REAL_UNIT_INPUTS = null;
var COLVAR_OFF_PIN = null;
var REAL_PINS_PATH = 'fixtures/pins-real.js';   /* U9: the ONE remaining reference — self-test side only */
function mergeRealOverlay() {
  try {
    var real = window.__PCVT_REAL_PINS__;
    if (!real || typeof real !== 'object') return;
    var merged = 0;
    if (real.rows && typeof real.rows === 'object') {
      Object.keys(real.rows).forEach(function (k) {
        if (!(k in FIXTURE_PINS)) { FIXTURE_PINS[k] = real.rows[k]; merged++; }
      });
    }
    function pour(dest, src) {
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(function (k) { dest[k] = src[k]; });
    }
    if (real.goldenMeta && typeof real.goldenMeta === 'object') {
      Object.keys(real.goldenMeta).forEach(function (k) { GOLDEN[k] = real.goldenMeta[k]; });
    }
    pour(CUE_ON_PINS, real.pins && real.pins.cueOn);
    pour(CUE_ANSWERS_ON_PINS, real.pins && real.pins.cueAnswersOn);
    pour(COLOUR_ON_PINS, real.pins && real.pins.colourOn);
    pour(EDIT_PINS, real.pins && real.pins.edits);
    if (real.pins && typeof real.pins.colvarOff === 'string') COLVAR_OFF_PIN = real.pins.colvarOff;
    REAL_EXPECTS = (real.expects && typeof real.expects === 'object') ? real.expects : null;
    REAL_NEEDLES = (real.needles && typeof real.needles === 'object') ? real.needles : null;
    REAL_TENTH = (real.tenth && typeof real.tenth === 'object') ? real.tenth : null;
    REAL_UNIT_INPUTS = (real.unitAssertInputs && typeof real.unitAssertInputs === 'object') ? real.unitAssertInputs : null;
    REAL_PRESENT = merged > 0;
  } catch (e) { /* SCRUB-1: corrupt overlay → silent no-op */ }
}
/* Rider U9: the selftest-only loader — ONE injected <script> per page,
   resolved come what may: loaded (merge + repaint), failed (silent
   no-op; REAL_PRESENT stays false), or the mode never asked. */
var SELFTEST_REAL_READY = (function () {
  if (!/[?&]selftest=1(\b|$)/.test(location.search)) return Promise.resolve(false);
  return new Promise(function (resolve) {
    var s = document.createElement('script');
    s.src = REAL_PINS_PATH;
    s.onload = function () {
      mergeRealOverlay();
      if (typeof updateSelftestHint === 'function') updateSelftestHint();
      resolve(true);
    };
    s.onerror = function () { resolve(false); };
    document.head.append(s);
  });
})();

const SELFTEST_SUITES = [
  { name: 'unit', fixture: null, settings: null,
    run: async (paper, assert, ctx) => checkUnits(assert) },
  { name: 'golden/default', fixture: 'golden', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => { runGoldenAsserts(paper, assert); await checkGoldenWriter(paper, assert); } },
  { name: 'golden/red-on', fixture: 'golden', settings: { detectRedFlags: true },
    run: async (paper, assert, ctx) => checkGoldenRedOn(paper, assert) },
  { name: 'golden/shading-off', fixture: 'golden', settings: { detectShading: false },
    run: async (paper, assert, ctx) => checkGoldenShadingOff(paper, assert) },
  { name: 'golden/stop-phrase', fixture: 'golden', settings: () => ({ stopPhrases: [REAL_EXPECTS.stopAt] }),
    run: async (paper, assert, ctx) => checkGoldenStopPhrase(paper, assert) },
  { name: 'golden/equations-off', fixture: 'golden', settings: { convertEquations: false },
    run: async (paper, assert, ctx) => checkGoldenEquationsOff(paper, assert) },
  { name: 'golden/writer-options', fixture: 'golden',
    settings: { namePrefixMode: 'FMT', categoryBase: 'Custom bank path' },
    run: async (paper, assert, ctx) => checkGoldenWriterOptions(paper, assert) },
  /* J/D-29 cue suites — the base cue switch bolds every surface except the
   * MCQ options; the NEW cue-words-bold-in-answers switch (default OFF)
   * alone controls the options. cue-only runs first and stashes its parse:
   * the answers suite byte-compares against it (suite order matters, the
   * same keepPaper contract the caps/colour suites already rely on). */
  { name: 'golden/cue-only', fixture: 'golden', settings: { allCapsCueWords: true },
    run: async (paper, assert, ctx) => {
      checkGoldenCueBold(paper, assert, ctx, 'cue-only');
      ctx.papers['golden-cue'] = paper;
    } },
  { name: 'golden/cue-answers-on', fixture: 'golden',
    settings: { allCapsCueWords: true, cueWordsBoldInAnswers: true },
    run: async (paper, assert, ctx) => {
      checkGoldenCueBold(paper, assert, ctx, 'cue-answers');
      checkCueAnswersSafety(paper, assert, ctx);
    } },
  /* D-29: the golden/caps-bold suite (both switches on) retired with
   * Switch 1 — the fence never bolded a golden byte, so its pin equalled
   * the cue-answers pin and its cross-pin assert went red for nothing. */
  { name: 'golden/picture-replace', fixture: 'golden',
    settings: { includePictures: true },   // D-20: the ZIP is the archive extra — seed it for the swap-bytes suite
    run: async (paper, assert, ctx) => checkGoldenPictureReplace(paper, assert) },
  { name: 'golden/lettering-mirror', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkGoldenLettering(paper, assert) },
  { name: 'golden/student-view', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkStudentView(paper, assert, 'golden/') },
  { name: 'variant/default', fixture: 'variant', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => checkVariantDefault(paper, assert, ctx) },
  { name: 'variant/underline-on', fixture: 'variant', settings: { detectUnderline: true },
    run: async (paper, assert, ctx) => checkVariantUnderlineOn(paper, assert) },
  { name: 'variant/red-on', fixture: 'variant', settings: { detectRedFlags: true },
    run: async (paper, assert, ctx) => checkVariantRedOn(paper, assert) },
  { name: 'variant/shading-off', fixture: 'variant', settings: { detectShading: false },
    run: async (paper, assert, ctx) => checkVariantShadingOff(paper, assert) },
  { name: 'variant/highlight-off', fixture: 'variant', settings: { detectHighlight: false },
    run: async (paper, assert, ctx) => checkVariantHighlightOff(paper, assert) },
  { name: 'variant/wording-off', fixture: 'variant', settings: { detectWordingMarker: false },
    run: async (paper, assert, ctx) => checkVariantWordingOff(paper, assert) },
  { name: 'variant/lettering-mirror', fixture: 'variant', settings: {},
    run: async (paper, assert, ctx) => checkGoldenLettering(paper, assert) },
  { name: 'variant/student-view', fixture: 'variant', settings: {},
    run: async (paper, assert, ctx) => checkStudentView(paper, assert, 'variant/') },
  { name: 'synthetic-marks/default', fixture: 'synthetic-marks', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => checkSyntheticMarks(paper, assert, ctx, SYNTH_MARKS.zones, '') },
  { name: 'synthetic-marks/all-on', fixture: 'synthetic-marks',
    settings: { detectRedFlags: true, detectUnderline: true },
    run: async (paper, assert, ctx) => checkSyntheticMarks(paper, assert, ctx, SYNTH_MARKS.allOn, 'all-on ') },
  { name: 'synthetic-multi/default', fixture: 'synthetic-multi', settings: {},
    run: async (paper, assert, ctx) => checkSyntheticMulti(paper, assert) },
  { name: 'synthetic-key/default', fixture: 'synthetic-key', settings: {},
    run: async (paper, assert, ctx) => checkSyntheticKey(paper, assert, SYNTH_KEY.on, '', true) },
  { name: 'synthetic-key/detect-off', fixture: 'synthetic-key', settings: { detectAnswerKey: false },
    run: async (paper, assert, ctx) => checkSyntheticKey(paper, assert, SYNTH_KEY.off, 'off ', false) },
  { name: 'continuous-units', fixture: null, settings: null,
    run: async (paper, assert, ctx) => checkContinuousUnits(assert) },
  { name: 'contA/default', fixture: 'contA', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => checkContA(paper, assert) },
  { name: 'contB/default', fixture: 'contB', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => checkContB(paper, assert) },
  { name: 'contB/student-view', fixture: 'contB', settings: {},
    run: async (paper, assert, ctx) => checkStudentView(paper, assert, 'contB/') },
  { name: 'contA/cue-on', fixture: 'contA',
    settings: { allCapsCueWords: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'contA', { delta: 0, answersDelta: 0, byteEqualDefault: true }, 'contA-cue-on') },
  { name: 'contA/cue-answers-on', fixture: 'contA',
    settings: { allCapsCueWords: true, cueWordsBoldInAnswers: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'contA', { delta: 13, answersDelta: 13,
        pin: CUE_ANSWERS_ON_PINS['contA'],
        pinKey: 'CUE_ANSWERS_ON_PINS["contA"]' }, 'contA-cue-answers') },
  { name: 'contB/cue-on', fixture: 'contB',
    settings: { allCapsCueWords: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'contB', { delta: 2, answersDelta: 0,
        pin: CUE_ON_PINS['contB'],
        pinKey: 'CUE_ON_PINS["contB"]' }, 'contB-cue-on') },
  { name: 'contB/cue-answers-on', fixture: 'contB',
    settings: { allCapsCueWords: true, cueWordsBoldInAnswers: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'contB', { delta: 8, answersDelta: 6,
        pin: CUE_ANSWERS_ON_PINS['contB'],
        pinKey: 'CUE_ANSWERS_ON_PINS["contB"]' }, 'contB-cue-answers') },
  { name: 'colour/colvar-default', fixture: 'colour-variants', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => checkColourColvarDefault(paper, assert) },
  { name: 'colour/golden-both-on', fixture: 'golden',
    settings: { colourQuestionText: true, colourAnswerOptions: true },
    run: async (paper, assert, ctx) => checkRealPaperColourOn(paper, assert, ctx, 'golden',
      { qtext: { '000000': 15 }, opts: { '000000': 6 },
        pin: COLOUR_ON_PINS['golden'] }, 'golden-colour') },
  { name: 'colour/colvar-both-on', fixture: 'colour-variants',
    settings: { colourQuestionText: true, colourAnswerOptions: true },
    run: async (paper, assert, ctx) => checkRealPaperColourOn(paper, assert, ctx, 'colour-variants',
      { qtext: { '45B0E1': 1, '3A7C22': 1, '000000': 15 }, opts: { '000000': 6 },
        pin: COLOUR_ON_PINS['colour-variants'],
        custom: (paper, assert) => {
          const A3 = ID(paper, 'A3');
          assert('colvar-colour: A3 stem paints the censused author colours — blue "graph", green "shows"',
            !!A3 && A3.html.indexOf(REAL_NEEDLES.colvarGraphSpan) >= 0 &&
              A3.html.indexOf(REAL_NEEDLES.colvarShowsSpan) >= 0,
            JSON.stringify((A3 || { html: '' }).html).slice(0, 200));
          assert('colvar-colour: the red author run never paints (marking red suppressed)',
            !!A3 && A3.html.indexOf('color:#FF0000') < 0 && A3.html.indexOf(REAL_NEEDLES.lnA) >= 0, '');
        } }, 'colvar-colour') },
  { name: 'colour/marking-guard', fixture: 'variant',
    settings: { colourQuestionText: true, colourAnswerOptions: true, detectRedFlags: true },
    run: async (paper, assert, ctx) => checkColourMarkingGuard(paper, assert, ctx) },
  { name: 'colour/contA-both-on', fixture: 'contA',
    settings: { colourQuestionText: true, colourAnswerOptions: true },
    run: async (paper, assert, ctx) => checkRealPaperColourOn(paper, assert, ctx, 'contA',
      { qtext: { '000000': 27 }, opts: { '000000': 82 },
        pin: COLOUR_ON_PINS['contA'],
        custom: (paper, assert) => {
          const q60 = paper.questions.find((q) => (q.text || '').indexOf(REAL_NEEDLES.medRecovery) >= 0);
          assert('contA-colour: the typed leading label cut clean, black re-opens on the stem body (census 27 Nov)',
            !!q60 && q60.html.indexOf(REAL_NEEDLES.medRecoveryHtml) === 0,
            JSON.stringify((q60 || { html: '' }).html).slice(0, 140));
        } }, 'contA-colour') },
  { name: 'colour/contB-both-on', fixture: 'contB',
    settings: { colourQuestionText: true, colourAnswerOptions: true },
    run: async (paper, assert, ctx) => checkRealPaperColourOn(paper, assert, ctx, 'contB',
      { qtext: { '000000': 35, '191919': 1 }, opts: { '000000': 42 },
        pin: COLOUR_ON_PINS['contB'],
        custom: (paper, assert) => {
          const q2 = paper.questions.find((q) => (q.text || '').indexOf(REAL_NEEDLES.demogAnchor) >= 0);
          assert('contB-colour: the grey typed stem cuts its label, grey re-opens on the body',
            !!q2 && q2.html.indexOf(REAL_NEEDLES.describeHtml) === 0 &&
              q2.text.indexOf(REAL_NEEDLES.describePlainPrefix) !== 0,
            JSON.stringify((q2 || { html: '' }).html).slice(0, 180));
        } }, 'contB-colour') },
  { name: 'colour/synthetic-guard', fixture: 'synthetic-marks',
    settings: { colourQuestionText: true, colourAnswerOptions: true },
    run: async (paper, assert, ctx) => checkSyntheticColourGuard(paper, assert, ctx) },
  /* J/D-29 cue × colour — the colour-variants twin under both cue switches:
   * the twin's option adds (3 case-fold A1/A2/A26) ride the answers switch,
   * and its stems/notes still carry the golden's own 26 cue words (the
   * colour edit changed colours, never words), so both-ON = DEFAULT + 29.
   * First strike at the 28 Nov gate run came back delta=29 against a +3
   * expectation — a test-side census slip (options-only transcribed as the
   * total), corrected here; the colvar/E1 pins never vary (cue markers
   * never colour anything). */
  { name: 'colour/colvar-cue-answers-on', fixture: 'colour-variants',
    settings: { allCapsCueWords: true, cueWordsBoldInAnswers: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'colour-variants', { delta: 29, answersDelta: 3,
        censusNote: ' (J census 28 Nov: the golden census 26 cue stem/notes bolds + the 3 case-fold option adds)',
        pin: CUE_ANSWERS_ON_PINS['colour-variants'],
        pinKey: 'CUE_ANSWERS_ON_PINS["colour-variants"]',
        custom: (paper, assert, ctx) => {
          const xml = buildMoodleXml(paper);
          assert('colvar-cue-answers: accidental-marking census unchanged — zero FF0000 spans anywhere (the A3 red author run stays plain text, never a span)',
            xml.indexOf('color:#FF0000') < 0, '');
          const offPaper = ctx.papers['colour-variants'];
          const census = (p) => JSON.stringify(p.questions.filter((q) => q.type === 'multichoice')
            .map((q) => [q.name, q.grade, q.options.map((o) => [o.correct, o.marks])]));
          assert('colvar-cue-answers: marked-answer census unchanged vs the default parse (E1 guard and the cue switch compose cleanly)',
            !!offPaper && census(paper) === census(offPaper), 'census moved');
        } }, 'colvar-cue-answers') },
  /* D-28 (Round B): in-preview editing — serializer units, then the three
   * canonical edited exports (EDIT_PINS) + guard/override interplay.
   * Round B-bis: edits/live-wiring drives the real bindEditable and
   * structure handlers end to end (EDIT_PINS.liveWiringSha256). */
  { name: 'edits/unit', fixture: null, settings: null,
    run: async (paper, assert, ctx) => checkEditsUnits(assert) },
  { name: 'edits/golden-text', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsGoldenText(paper, assert) },
  { name: 'edits/golden-structure', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsGoldenStructure(paper, assert) },
  { name: 'edits/grader', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsGrader(paper, assert) },
  { name: 'edits/golden-underline', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsGoldenUnderline(paper, assert) },
  /* J/F4 suites — editor pictures ride the docx media pipeline end to end
   * (insert / replace / SA answer / F3×F4 combined / ↺ revert identity). */
  { name: 'edits/golden-image-insert', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsImageInsert(paper, assert) },
  { name: 'edits/golden-image-replace', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsImageReplace(paper, assert) },
  { name: 'edits/golden-image-sa', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsImageSa(paper, assert) },
  { name: 'edits/golden-image-combined', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsImageCombined(paper, assert) },
  { name: 'edits/golden-image-revert', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsImageRevert(paper, assert) },
  { name: 'edits/live-wiring', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsLiveWiring(paper, assert) },
  /* K/Round K suites — the synthetic-unanswered matrix: the untouched
   * fixture; the typed-answers lifecycle (real capture -> guard -> audit
   * -> export -> replay identity -> residue); and the real-checkbox
   * manual tick with its untick-all return through the app's own
   * re-parse. The three deliberate-red K_PINS hashes go green at first
   * measure. */
  { name: 'unanswered/simple', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkUnansweredDefault(paper, assert) },
  { name: 'unanswered/typed', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkUnansweredTyped(paper, assert) },
  { name: 'unanswered/manual', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkUnansweredManual(paper, assert) },
  /* C/Round C suites — the remove / add lifecycle. C1 drives the removal
   * end to end through the app's own surfaces (one click out, re-parse
   * survival, one click back bit-exact, combined interplay, read-mode
   * affordance limits); C2's two suites pin the ADDED-question exports as
   * bytes. The three deliberate-red C_PINS hashes go green at their own
   * first measures. */
  { name: 'remove/lifecycle', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkRemovedLifecycle(paper, assert) },
  { name: 'add/mcq', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkAddedMcq(paper, assert) },
  { name: 'add/saq', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkAddedSaq(paper, assert) },
  /* D/Round D suites — the author/preview UI asks (29 Nov). D1: the
   *  whole-card reset through the app's own surfaces on a two-paper drop —
   *  the reset must clear ONLY its own paper's store rows (all families,
   *  one click) while the synthetic-marks second paper's own removal and
   *  export bytes survive bit-exact (multi-paper isolation is the hard
   *  requirement); the reset's target export is the EXISTING K DEFAULT
   *  pin — this round mints NO new export hash. */
  { name: 'reset/lifecycle', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkResetPaper(paper, assert) },
  /* D/Round D4: the per-card expand/collapse control — both modes through
   *  real clicks; the tombstone fold stays outside the control; the
   *  reopen pipeline keeps the expanded state across renders. View-only. */
  { name: 'folds/control', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkFoldsControl(paper, assert) },
  /* D/Round D5: the never-present contract grows — the student surface
   *  never renders the ✎ editing toggle (nor any other author control);
   *  the exit pair stays one click each way and view-only, the author
   *  card keeps its full row. */
  { name: 'student-surface/toggle', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkStudentSurfaceToggle(paper, assert) },
  /* E/Round E1 (user ask 29 Nov): the quick-add row under the card-top
   *  controls — parity with the bottom row (one builder), placement,
   *  read-mode/student-surface absences, and the find()-first mechanism
   *  the standing suites ride. View-only additions ride NO new pin. */
  { name: 'quickadd/rows', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkQuickAddRows(paper, assert) },
  /* E/Round E2 (user ask 29 Nov): drag-and-drop + keyboard reorder — ONE
   *  effective order everywhere (folds, student view, manifest, guard,
   *  export bytes); tombstone sticky slots; replay identity re-parsed;
   *  the extended D1 reset returns the K DEFAULT pin bit-exact. Mints the
   *  two order pins (free order + its re-parse replay twin) — deliberate
   *  red until their first :9102 measure. */
  { name: 'reorder/lifecycle', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkReorderLifecycle(paper, assert) },
  /* E/Round E3 (user ask 29 Nov): the per-paper grouping toggle — MCQ
   *  vs essay/SAQ sections, which one first, one-click reversible; the
   *  boundary beats cross-type orders; the section-scoped moves; grouped
   *  additions land in their own section. Mints the two grouping pins
   *  (essays-first + within-section move) — deliberate red until their
   *  first :9102 measure; reverses to K DEFAULT / E2 pins elsewhere. */
  { name: 'grouping/toggle', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkGroupingToggle(paper, assert) },
  /* E/Round E4: the order composite — every E surface at once on paper A
   *  (addition + typed answer + manual tick + removal + custom order +
   *  grouping), the ONE composite byte pin (orderCompositeSha256) and the
   *  exact woven audit string; the two-paper discipline (paper B's own
   *  removal + order row survive A's reset and B's re-parse, bytes
   *  before==after). The last deliberate red of the round. */
  { name: 'order/composite', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkOrderComposite(paper, assert) },
  /* H/Round H (29 Nov): the Moodle import drill on the synthetic paper —
   *  H1's inline category blocks, H2's position-stamped export-only
   *  names (active only under an order row or grouping), the R1 aria
   *  rider on the grader box (UI-only, bytes untouched), and the
   *  emptied-section rule (a section with no exported question is
   *  never declared). Pins nothing of its own — every byte identity
   *  it asserts belongs to the re-minted K/E pins (cross-suite
   *  coherence). */
  { name: 'h/order-stamps', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkOrderStamps(paper, assert) },
  /* G/Round G2 (30 Nov): the trilingual quartet — dictionary completeness
   *  (parity + the never-translate set + the locale key-set freeze pin),
   *  the setUiLang cycle (re-hydration + Western digits + the fa
   *  composition freeze pin + en restoration + the storage rule), the
   *  document-locale contract (fa alone flips dir; en restores byte-true),
   *  and export identity (the golden export byte-identical under pl, fa
   *  and a fresh fa re-parse — uiT can never reach the writer; cross-pins
   *  the golden default SHA). Three rows are fixture-less; the export row
   *  rides golden. The two deliberate-red G2_PINS hashes go green at first
   *  :9102 measure. */
  { name: 'i18n/completeness', fixture: null, settings: null,
    run: async (paper, assert, ctx) => checkI18nCompleteness(assert) },
  { name: 'i18n/cycle', fixture: null, settings: null,
    run: async (paper, assert, ctx) => checkI18nCycle(assert) },
  { name: 'i18n/rtl', fixture: null, settings: null,
    run: async (paper, assert, ctx) => checkI18nRtl(assert) },
  { name: 'i18n/export-identity', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkI18nExportIdentity(paper, assert) },
  /* ========== I/Round I Stage J rows (pack vectors, 30 Nov) ==============================
   *  Eight rows on the existing fixtures (no fixture bytes move): the
   *  cornerstone census + the PURE classifier + the REAL recovery route +
   *  the per-type subset pins on synthetic-gaps; identity + parse counts
   *  ONLY on the tenth witness (its export stays live-only); the golden
   *  per-type subsets (each asserted to be the combined file own rows);
   *  and the two J5 per-question reset riders (golden + colour-variants,
   *  every assert tagged J5-reset-restores-default, both driven through
   *  the REAL editbar button, both residue legs re-asserting the
   *  standing/own default pins bit-exact \u2014 the round mints NO new J5 pin). */
  { name: 'gaps/fixture', fixture: 'synthetic-gaps', settings: {},
    run: async (paper, assert, ctx) => checkGapsFixture(paper, assert) },
  { name: 'gaps/classifier', fixture: 'synthetic-gaps', settings: {},
    run: async (paper, assert, ctx) => checkGapsClassifier(paper, assert) },
  { name: 'gaps/insert', fixture: 'synthetic-gaps', settings: {},
    run: async (paper, assert, ctx) => checkGapsRecovery(paper, assert) },
  { name: 'subset/synthetic-gaps', fixture: 'synthetic-gaps', settings: {},
    run: async (paper, assert, ctx) => checkSubsetSplit(paper, assert, J_PINS,
      'syntheticGapsMcqOnlySha256', 'syntheticGapsSaqOnlySha256', 'synthetic-gaps') },
  { name: 'gaps/tenth', fixture: 'tenth', settings: {},
    run: async (paper, assert, ctx) => checkTenthCounts(paper, assert) },
  { name: 'subset/golden', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkSubsetSplit(paper, assert, GOLDEN,
      'goldenMcqOnlySha256', 'goldenSaqOnlySha256', 'golden') },
  { name: 'edits/golden-reset', fixture: 'golden', settings: {},
    run: async (paper, assert, ctx) => checkEditsGoldenReset(paper, assert) },
  { name: 'edits/colvar-reset', fixture: 'colour-variants', settings: {},
    run: async (paper, assert, ctx) => checkEditsColvarReset(paper, assert) },
  /* ========== R1 route-fix rider (1 Dec) ====================================
   *  Five rows on the three new synthetic witnesses (every pin minted from
   *  a measured live parse; the minter is in-repo and deterministic).
   *  wordfirst \u2014 FIX-1 positive: word-first "Section A/B" headers route
   *  A->MCQ, B->essay with marks + model answers and both sections
   *  declared in the export. empty-section \u2014 FIX-1 negative: a section
   *  announced TWICE with no questions fires the never-silent warning
   *  exactly once (deduped per letter) and is never declared. html-labels
   *  default \u2014 FIX-2: every markup-carried leading-label grammar cuts on
   *  the model html path over ten sequential MCQs while the strict plain
   *  echo and protected content (decimals, ranges) keep their bytes. The
   *  two OFF runs pin yesterday's byte shape (the through-markup toggle
   *  OFF, then the J1 strip knob OFF \u2014 measured byte-identical to each
   *  other, because both OFF modes leave the resolver's own ungated
   *  identity cut alone; cross-checked html census via ctx, the same
   *  suite-order discipline as the cue pair). The tenth's counts pin
   *  re-mints 39 -> 43 in checkTenthCounts, disclosed like J1/J3/J4; NO
   *  standing pin moves. */
  { name: 'r1/wordfirst', fixture: 'wordfirst', settings: {},
    run: async (paper, assert, ctx) => checkR1Wordfirst(paper, assert) },
  { name: 'r1/empty-section', fixture: 'empty-section', settings: {},
    run: async (paper, assert, ctx) => checkR1EmptySection(paper, assert) },
  { name: 'r1/html-labels-default', fixture: 'html-labels', settings: {},
    run: async (paper, assert, ctx) => checkR1HtmlLabels(paper, assert) },
  { name: 'r1/html-labels-through-off', fixture: 'html-labels',
    settings: { stripQuestionNumbersThroughMarkup: false },
    run: async (paper, assert, ctx) => {
      checkR1LabelsOffShapes(paper, assert, 'through-off');
      ctx.papers['r1-through-off'] = paper;
    } },
  { name: 'r1/html-labels-strip-off', fixture: 'html-labels',
    settings: { stripQuestionNumbers: false },
    run: async (paper, assert, ctx) => {
      checkR1LabelsOffShapes(paper, assert, 'strip-off');
      const twin = ctx.papers['r1-through-off'];
      assert('r1-strip-off: the two OFF modes hold the SAME census \u2014 html and plain byte-identical across the through-off parse (cross-suite)',
        !!twin && twin.questions.map((q) => q.html).join('\u0001') ===
          paper.questions.map((q) => q.html).join('\u0001') &&
          twin.questions.map((q) => q.text).join('\u0001') ===
            paper.questions.map((q) => q.text).join('\u0001'),
        twin ? 'census moved' : 'through-off parse missing');
    } },
  /* ========== Round U (U1, 2 Dec) ==========================================
   *  u1/autoadmit: the parse auto-admit twin (checkU1AutoAdmit above),
   *  7 asserts; world B runs it too - the twin is synthetic, so no
   *  REAL_PRESENT gating anywhere. The live-only re-mint on the tenth
   *  rides gaps/tenth (checkTenthCounts, now 7 asserts): census
   *  43 -> 44, the gap ledger EMPTY, the audit + autoAdmits + the
   *  review-note/dropped-lines census asserted. */
  { name: 'u1/autoadmit', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkU1AutoAdmit(paper, assert) },
  /* U2 (Round U): paste-to-add on the add-question row (checkU2PasteAdd
   *  above), 16 asserts on the synthetic-unanswered seed. The third
   *  button sits on BOTH mounts (the quick-add and bottom rows stay
   *  byte-twins through it); the dialog is the J4 recovery surface
   *  minus the gap (its own class pair, zero new CSS); every quoted
   *  paste is the J4 twin or the suite's own self-authored prose - no
   *  real material. Covers: read-mode quiet, the empty gate, the live
   *  preview as the pure classifier's mirror over the stub context with
   *  the live C2 identity, the MCQ confirm (model, stores, audit, chip,
   *  open fold, export), the unchanged editing surface, the SAQ flow,
   *  the no-cue negative (flagged, never invented marks), cancel no-op,
   *  the QUESTION_ADDED records matching the click path's own, the
   *  zero-network fence, the re-parse replay of the stores and the
   *  discard-citizen leg. World B runs it too (synthetic seed, no
   *  REAL_PRESENT gate). */
  { name: 'u2/pasteadd', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkU2PasteAdd(paper, assert) },
  /* U3 (Round U): inline option-remove (checkU3OptRemove above), 15
   *  asserts, all DOM-driven through the real row control. Inventory
   *  first: the inline per-row \u2715 with its keep-guard predates the
   *  split era and only the add button ever sat below the list \u2014
   *  the spec's shape already held at HEAD, so U3's deltas are the
   *  control's accessible NAME (aria-label = title, the H-rider
   *  edit-bar precedent; zero new i18n keys, the G2 freeze stands), the
   *  RIDER FIX the marking legs forced (onDeleteOption now remaps the
   *  manual override's stored render rows through the splice \u2014
   *  survivors pull down, the last mark rides out via the K-28
   *  parsed-state route; the stale index used to jump a marking onto a
   *  survivor and swallow the next tick), and this suite: read-mode
   *  quiet, the per-row census with its checkbox, the below-list
   *  retire by construction, the essay negative, the original and
   *  added removals with their stores, audit, records and guard
   *  states, the keep-guard no-op, the survivor re-tick, and the
   *  student card staying control-free. World B runs it too (synthetic
   *  seed, no REAL_PRESENT gate). */
  { name: 'u3/optremove', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkU3OptRemove(paper, assert) },
  /* U4 (Round U): the restrained readability pass (checkU4Readability
   *  above), 15 asserts, all CSS-reading: the export-zero headline with
   *  its OWN synthetic-seed pin minted designed-red pre-CSS (both worlds
   *  share the leg; GOLDEN.moodleXmlSha256 is the REAL golden's pin and
   *  stays untouched), then the LIVE sheet read exactly as the page
   *  loaded it: the 1.6 leading on BOTH authored body rules (fa sibling
   *  in tandem), the calmer 4px warn accents with both [dir=rtl]
   *  mirrors moved together, the gaps banner\u2019s pink literal retired
   *  onto the warm-sand family, the fold\u2019s air and the option rows,
   *  the ONE :focus-visible keyboard ring, the primary-CTA hover, the
   *  chrome-blue and destructive-soft-red hover families (stragglers
   *  joining the standing idiom), the .chip.edited fold onto the ok
   *  tokens, the live-computed WCAG-AA ratios, and the author/student
   *  row parity surviving the pass. Zero i18n keys, zero JS deltas
   *  (12-ui untouched this unit). World B runs it too (synthetic
   *  seed, no REAL_PRESENT gate). */
  { name: 'u4/readability', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkU4Readability(paper, assert) },
  /* Rider U5 (3 Dec, the author's post-delivery ask): the two-line
   *  option row (checkU5OptLayout above), 7 asserts. Requirement of
   *  record, verbatim: option rows render as "line1: checkbox, line2:
   *  [remove btn] [option editor]". Decision disclosed: CSS-ONLY \u2014
   *  the DOM already orders every piece (marking label with its
   *  tick-box and Moodle position, then the editor, then the \u2715),
   *  so flex `order` in css/app.css lays out the author's shape and
   *  :has() scopes the flex to EDIT rows alone (only they carry the
   *  \u2715); 12-ui.js, the writer and every binding stay untouched,
   *  zero export bytes by construction (pinned live against BOTH
   *  standing seed pins, the J2 byte-silence pair). Geometry asserts
   *  measure STRUCTURE through bounding-rect relations, never pixel
   *  constants: the tick-box strictly above the [\u2715][editor] pair,
   *  the pair on one visual line, the ltr pair ordered [remove][editor]
   *  with line 2 starting at the marking row\u2019s own left edge, the
   *  Moodle position on line 1 (the disclosed reading), and the
   *  dir=rtl mirror flipping the pair (the \u2715 reads FIRST from the
   *  right). World B runs it
   *  too (synthetic seed, no REAL_PRESENT gate). */
  { name: 'u5/optlayout', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkU5OptLayout(paper, assert) },
  /* Rider U6 (3 Dec, the author's post-delivery ask): the review list
   *  finds its voice (checkU6ReviewVoice above), 7 asserts. Hooks of
   *  record, named for the rider report: .reviewfold stamps the review
   *  fold on BOTH 12-ui render sites; .note-warn stamps the \u26A0-prefixed
   *  parse-warning rows there (the marker is ui.picknote.prefix TEXT,
   *  which no CSS selector can see \u2014 a FOUR-LINE structural delta in
   *  12-ui.js, disclosed; the parse banner\u2019s own \u26A0 rows stay out
   *  of scope, they already wear the u4 banner chrome). The colour
   *  lives in css/app.css alone, re-pinned by Round V part 1 v3 then
   *  RE-VOICED by v4b (the ruled amber round): the whole voice = the
   *  STRONG amber family \u2014 plain = the #F9EECC tile with the 4px
   *  var(--warn) inline edge (the DISCLOSED house reuse), escalated
   *  DEEPENS WITHIN it via :has(.note-warn) (the #F3DCA8 tile, the
   *  #6B4500 edge DOUBLED to 8px, the fold title in the same deep
   *  amber ink \u2014 structural cues beside the hue). Every
   *  colour assert is a RELATION on resolved computed strings (any
   *  notation \u2014 the U4 lesson), WCAG-AA is measured LIVE on both
   *  tiles (u4\u2019s lum/ratio idiom verbatim), the isolation assert
   *  guards every other fold\u2019s header, and the dir=rtl leg
   *  re-measures the mirrored edge (border-inline-start flips with
   *  the flow \u2014 ZERO physical mirror lines) plus both colour
   *  relations. Zero export bytes: the headline pins BOTH standing
   *  seed pins. World B runs this row too (staged synthetics, no
   *  REAL_PRESENT gate). */
  { name: 'u6/reviewvoice', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkU6ReviewVoice(paper, assert) },
  /* Rider U7 (3 Dec, the author's post-delivery ask): the fa About
   *  texts (checkU7AboutFa above), 7 asserts, no fixture. Values only
   *  \u2014 the five fa paragraphs spliced byte-exact as lowercase
   *  \uXXXX escapes in 00-i18n.js (the fa-section discipline); en/pl
   *  untouched, byte-pinned in-suite; the never-translate trio
   *  re-scoped off fa in checkI18nCompleteness (pl keeps its trio);
   *  the locale key-set freeze unmoved and re-asserted in-run. The
   *  suite composes its own expected copy in-source (the provenance
   *  rule) and drives the LIVE panel: setUiLang('fa') + direct
   *  buildAboutPanel() + the five <p> reads, panel removed + en
   *  restored in the finally. Zero export bytes, zero CSS, zero DOM
   *  stamps. World B runs this row too (no REAL_PRESENT gate). */
  { name: 'u7/about-fa', fixture: null, settings: null,
    run: async (paper, assert, ctx) => checkU7AboutFa(assert) },
  /* Rider U8 (3 Dec, the author's post-verdict ask): the three
   *  add-controls take their colour (checkU8AddColour above), 7
   *  asserts, CSS-only \u2014 ONE scoped rule paints the shared
   *  builder's whole family: .editrow.addq .editadd gets the
   *  ok-family action tile (var(--okbg) field, solid var(--ok)
   *  edge, ok ink) with the D2 fill-deepen hover; the option-add
   *  and restore .editadd rows stay neutral (the isolation assert
   *  pins them); the labels ride uiT byte-frozen (no new key \u2014
   *  the freeze re-asserts G2_PINS), zero export bytes (the J2
   *  byte-silence pair headline). World B runs this row too
   *  (synthetic seed, no REAL_PRESENT gate). */
  { name: 'u8/addcolour', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkU8AddColour(paper, assert) },
  /* V/Round V (part 1, 3 Dec \u2014 the author's scope: "the page is too
   *  busy; reduce the page noise but keep every notification and
   *  highlight about the questions as-is"): the full-strip inventory
   *  found exactly one strip of the rules-note's length and voice, and
   *  v1 folds it behind a NATIVE details \u2014 the minted caption
   *  (ui.editnote.summary) always visible, the full ui.editnote bytes
   *  one activation away (the i18n rows carry the disclosed re-mint)
   *  \u2014 while the add-row label gets the D2 courtesy its buttons
   *  already had: a real 8\u201312px gap riding ONE logical property,
   *  so dir=rtl flips it with the flow and the sealed mirror block
   *  stays untouched. Read-mode quiet, the student surface, the u8
   *  tile and every question highlight keep their exact voices; zero
   *  export bytes by construction (checkV1QuietPage above), 7 asserts.
   *  World B runs this row too (synthetic seed, no REAL_PRESENT gate). */
  { name: 'v1/quiet-page', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkV1QuietPage(paper, assert) },
  /* V/Round V part 1 (v2, 3 Dec \u2014 the author's scope: "move 'Question
   *  order and grouping' into the settings; settings gets 2 main
   *  collapsible sections ('How this paper marks the correct answers',
   *  'Conversion, preview & download') with 'Question order and
   *  grouping' as the 3rd; an obvious gear button, top-right for ltr
   *  and top-left for rtl, that opens the settings"): the panel mounts
   *  in BOTH modes and folds into three native details.part-fold
   *  sections behind ONE gear tab \u2014 the outer details' own summary
   *  with the glyph pictogram + the standing customised chip, named
   *  by the EXISTING ui.settings.summary via aria-label (4.1.2),
   *  sized at 24px+ (2.5.8) with a live-3:1 edge (1.4.11) \u2014 pinned
   *  to main's top corner BY FLOW: one position:absolute rule on
   *  inset-inline-end, zero mirror lines, zero closed-state footprint,
   *  clear of h1/sub/lang-picker/dropzone both directions. The QOG
   *  control leaves the cards entirely and moves VERBATIM \u2014 same
   *  keys, same wiring, same bytes (the groupedEssaysFirst pin
   *  beside the standing rest collapse) \u2014 into per-paper blocks in
   *  the third section (data-file keyed, file-name leads), with the
   *  isolation working both paper directions and the view rows (the
   *  open sections, the drawer) surviving rebuilds. The section
   *  titles and every QOG string stay byte-frozen; the round mints
   *  exactly ONE key (ui.settings.grouping-empty \u2014 the empty-house
   *  hint, en/pl + PROVISIONAL fa; the i18n rows carry that freeze's
   *  deliberate re-mint beside the census), 14 asserts
   *  (checkV2SettingsGear above). World B runs this row too
   *  (synthetic seeds, no REAL_PRESENT gate). */
  { name: 'v2/settings-gear', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkV2SettingsGear(paper, assert) },
  /* V/Round V part 2 (v4b, 3 Dec \u2014 the ruled re-voice + open birth):
   *  the review voice leaves the retired teal quartet for the STRONG
   *  amber family (checkV3ReviewAmber above, renamed from the v3 row
   *  \u2014 v-rows are corpus-exempt), now 9 asserts \u2014 both new legs
   *  this unit: the folds birth OPEN at both 12-ui build sites, and
   *  the .qname<->.note computed gap holds 8px+ ltr and rtl alike;
   *  the plain #F9EECC field + the 4px var(--warn) edge (the
   *  DISCLOSED house reuse) and the escalated #F3DCA8 + 8px #6B4500
   *  read live on all three .reviewfold mounts; the FIELDS hold apart
   *  from every question-highlight house (warnbg especially), the
   *  retired blue-info stripe, the page-neutral and the teal quartet
   *  (the never-paint set); the escalation never rides colour alone
   *  (the 4\u21928px edge, the deepened field, the re-inked title +
   *  note, the \u26A0 marker TEXT inside); WCAG-AA 4.5:1 measured live
   *  ltr and rtl, the 1.4.11 3:1 edge bar on both surfaces, and
   *  forced-colours safety by construction \u2014 with u6's own 7 asserts
   *  re-pinned to the same palette in tandem. Zero export bytes: the
   *  headline pins BOTH standing seed pins. World B runs this row
   *  too (staged synthetics, no REAL_PRESENT gate). */
  { name: 'v3/review-amber', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkV3ReviewAmber(paper, assert) },
  /* V/Round V part 2 (v4, 3 Dec \u2014 the app bar round): the page gets a
   *  sticky bar (checkV4AppBar above), 24 asserts \u2014 legs A-P + the N2 parity pair + the five
   *  trail: order brand \u2192 Settings \u2192 Language \u2192 About &
   *  License \u2192 Help & FAQ \u2192 the v5/v6 slots \u2192 Donate last;
   *  the ONE #settings panel re-parented as the Settings dropdown's
   *  content (div, hidden at birth, three part-folds COLLAPSED by
   *  default, Restore defaults hoisted to the .panel-actions footer,
   *  native triangles house-wide); about/help over native dialogs (lazy
   *  mount on the self-test surface, the boot gate stands); the ko-fi
   *  anchor alone and NEVER display:none; tiered labels; 44px floors;
   *  the standing ring extended to the anchor; AA measured live; the
   *  sealed 14 [dir rules untouched; the tall menu scrolls inside.
    *  The G-family legs (4 Dec): the sticky-open law on REAL interactions
    *  (body/null focus landings never close the menu), dispatch-based
    *  probes and post-close sampling \u2014 five asserts; census 24.
   *  Zero export bytes: the J2 byte-silence pair inside. World B runs
   *  this row too (staged synthetics, no REAL_PRESENT gate). */
  { name: 'v4/app-bar', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkV4AppBar(paper, assert) },
  /* V/Round V part 2 (v4c, 4 Dec - the fa adjudication's one-fact rider,
   *  the 6th and last): the editnote caption swaps its pencil RUNE for a
   *  house-drawn BLUE INFORMATION BADGE (checkV4CEditnoteIcon above),
   *  4 asserts - the run alone leaves each ui.editnote.summary value
   *  (texts byte-identical minus it, all three cultures; the body, the
    *  \u270e action pens and every key universe byte-frozen, so this round
    *  alone moves neither hash pin; the later v4e marks-ladder mint moves
    *  the census to 400/291/109 and re-mints the key-set freeze (its own
    *  ledger carries the measured got),
   *  12-ui prepends ONE inline svg as the summary's first child (outline
   *  circle + its i-stem, one evenodd-knockout path, aria-hidden AND
   *  focusable both, fill=currentColor, legible at 1em - never a colour
   *  literal in the markup, never a dir-conditional line), and css paints
   *  the badge ALONE blue through ONE new scoped family
   *  (details.editnote > summary > svg, em-sized, ONE logical gap, zero
   *  new hex, zero [dir] lines; the summary's own text ink keeps the
   *  muted flow). Legs: exactly-one badge + both a11y attrs; resolved
   *  fill = resolved var(--primary) ltr AND rtl (no flip); uiT-anchored
   *  banked-minus-run text per culture; scope - the badge lives on
   *  editnote summaries only. World B runs this row too (staged
   *  synthetics, no REAL_PRESENT gate). */
  { name: 'v4c/editnote-icon', fixture: 'synthetic-unanswered', settings: {},
    run: async (paper, assert, ctx) => checkV4CEditnoteIcon(paper, assert) },
  /* V/Round V part 4 (v4d, 5 Dec - the essay marks derivation goes live):
   *  the parse-time grade + missing-marks derivation lands as ONE shared
   *  helper (09, beside its own summation) and every essay-stem write
   *  site re-derives through it - the stem blur capture (12-ui), the
   *  born and pasted additions (buildAddedQuestion/mountParsedQuestion),
   *  the edit-store replay (applySessionEdits) - so grade + flag always
   *  describe the live text. Behavior byte-frozen where nothing changed:
   *  the parse passes the per-part plains and keeps its own push order;
   *  a born blank keeps today's exact flag pair; a markless paste keeps
   *  grade 0 + missing-marks (u2's pins); typing an answer still never
   *  fabricates marks (K's edge rides the grader lane). MCQ stays the
   *  writer's own 1.0000000 - the marks ladder is its own relay.
   *  checkV4dEssayLiveMarks above, 4 asserts - (a) parser parity both
   *  roads, marked and unmarked alike; (b) the real card blur both
   *  ways; (c) born + paste derived at birth; (d) export readback at
   *  the live values, MCQ hardcode frozen. World B runs this row too
   *  (staged synthetics, no REAL_PRESENT gate). */
  { name: 'v4d/essay-live-marks', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV4dEssayLiveMarks(paper, assert) },
  /* V/Round V part 5 (v4e, 5 Dec - the marks ladder): ONE resolver
   *  (09, resolvedQuestionMarks) now walks every exported <defaultgrade> and
   *  the card's own total read of it - MANUAL (the per-question edit-bar
   *  number input, the single `marks` field on the same file#qid entry,
   *  replayed by applySessionEdits; a typed mark never touches flags,
   *  answers or text - the K-edge) over TEXT (per-type toggles, the marking
   *  fold's own rows; essays through the v4d derivation's own product, MCQs
   *  through their stem-only plain - RE_MARKS the only text law) over
   *  PER-TYPE DEFAULTS (the quartet in 01's DEFAULT_SETTINGS) - parse
   *  behaviour outside the ladder byte-frozen, so a DEFAULT export
   *  byte-equals yesterday's (the retired MCQ hardcode's own 1). The card
   *  adds the marks-total line (kept questions only) and the effective-zero
   *  alert in the standing gaps-banner family (role=alert, never a dialog).
   *  checkV4eMarksLadder above, 4 asserts - (a) the DEFAULT world + parity
   *  (writer readback on both papers); (b) the quartet rows + the two lower
   *  rungs through real DOM flips + one real stem capture (the K-edge at the
   *  parse); (c) MANUAL wins + the blank cleanup + the audit part; (d) the
   *  card's total line + the zero banner + no false banner across papers.
   *  The round mints THIRTEEN keys to every culture (twelve strings + the
   *  audit fn) - the census moves 387/279/108 to 400/291/109 and the pl+fa
   *  key-set freeze re-mints with it (both records live in the i18n rows'
   *  own notes). World B runs this row too (staged synthetics, no
   *  REAL_PRESENT gate). The row registers on the AUTOADMIT fixture - the
   *  v4d staging law: W1-only draws leave it dormant, never crashed, and
   *  card A re-parses synthetic-marks in-row once the pair is held (the
   *  first measure drew it 0/1 crashed - SELFTEST_BYTES['autoadmit'] read
   *  undefined at a W1-only staging - forcing this repair, disclosed
   *  here). */
  { name: 'v4e/marks-ladder', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV4eMarksLadder(paper, assert) },
  /* V/Round V part 6 (v5, 5 Dec - the clean-workspace broom): ONE bar-
   *  family item in the v4 manifest\u2019s own open slot (between Help and
   *  Donate; Donate LAST keeps its law, the v4 subsequence order and
   *  the tier laws untouched), icon-only like the Donate anchor (named
   *  at every tier by the aria-label belt, the round\u2019s ui.broom.label
   *  mint), carrying the v4c chrome discipline: scoped css families
   *  only, the standing warn pair paints the armed look (zero new hex,
   *  zero [dir] lines), and the ONE status toast is non-blocking chrome
   *  (role=status, fixed, pointer-events none, never a dialog). The
   *  disarm protocol: click-1 arms + the toast states the rule; click-2
   *  within 4 seconds clears; expiry re-arms (a stale click is a fresh
   *  click-1, the timestamp law - the cosmetic timer only restates
   *  chrome). The clear sweeps every file-keyed session store row by
   *  the onResetPaper family list, releases the PAPER_BLOBS rows\u2019
   *  object URLs exactly the rebuild idiom\u2019s own way, empties FILES
   *  and PAPERS and re-renders, so the page returns to its papers
   *  surface (#cards empty, the standing dropzone untouched, the
   *  grouping host on its own empty hint) - the .docx files on disk
   *  are never touched. checkV5BroomClean above, 4 asserts - (a) the
   *  slot + the arm (the v4 order intact, the 44px floor, the toast
   *  chrome, zero byte motion); (b) the expiry law over an honest
   *  4.3-second wait (no seam, no fake time); (c) the click-2 sweep
   *  (every row the swept files own, gone across all twelve collections
   *  including the five file-keyed overlays and the blob columns, the
   *  surface back, the toast dismissed); (d) the empty-workspace no-op (never
   *  a false alarm). The row plants its store witnesses directly (the
   *  write paths are other rows\u2019 business; the sweep owns this unit)
   *  and the finally restores the model verbatim (the eleven
   *  snapshotted stores) with the blobs rebuilt fresh. The row
   *  registers on the AUTOADMIT fixture - the v4d/v4e staging law:
   *  W1-only draws leave it dormant, never crashed. The round mints
   *  TWO keys to every culture (fa PROVISIONAL) so the en census moves
   *  400/291/109 to 402/293/109 and the pl+fa key-set freeze
   *  re-mints again (the G2 ledger\u2019s dated line carries the measured
   *  got; the settings shape never moved, so v2/settings-gear stays
   *  byte-frozen at 15/15 - no re-pin, disclosed). World B runs this
   *  row too (staged synthetics, no REAL_PRESENT gate). */
  { name: 'v5/broom-clean', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV5BroomClean(paper, assert) },
  /* V/Round V part 7 (v4f, 5 Dec - the marks-display amendment, the
   *  author-reported defect fix): display-only, in three surfaces. (i)
   *  The per-question marks box PREFILLS the ladder's own resolved mark
   *  (09's resolver, quantised the card-total 1e7 way) - display only, so the byte-
   *  frozen 'change' handler keeps sole write authority and a blank
   *  commit re-fills the resolved rung on the rerender. (ii) An empty
   *  live value paints the standing warn pair on the box (the v5
   *  .armed precedent: one input listener toggles the class + the
   *  aria-invalid belt, cosmetic and non-blocking; zero never warns) -
   *  one scoped css rule, zero new hex. (iii) The MCQ fold summary
   *  gains ONE neutral marks chip after the snippet, before the
   *  marked-via chip (ONE new parameterised key per culture,
   *  fa PROVISIONAL), and the existing essay qtype chip re-points its
   *  grade argument from the parse-time q.grade to the same resolver -
   *  byte-identical at DEFAULT, ladder-true under quartet flips. The
   *  faComposeSample freeze stays (the sample composes essay-qtype's
   *  own fn bytes). checkV4fMarksDisplay above, 4 asserts - (a) the
   *  prefill (init + manual + blank refills), (b) the empty-warn law,
   *  (c) the chips + the flip pin (the resolver's 10 against the stale
   *  parse grade 5, round-tripped home), (d) the write lane +
   *  K-edge byte-holds under the display. The round mints ONE fn key
   *  per culture so the en census moves 402/293/109 to 403/293/110
   *  and the pl+fa key-set freeze re-mints again (the G2 ledger's
   *  dated line carries the measured got; the settings shape never
   *  moved, so v2/settings-gear stays byte-frozen at 15/15 - no
   *  re-pin, disclosed). Registers on the AUTOADMIT fixture, LAST in
   *  this battery (the v4d/v4e/v5 staging law: W1-only draws leave it
   *  dormant, never crashed); world B runs this row too (staged
   *  synthetics, no REAL_PRESENT gate). */
  { name: 'v4f/marks-display', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV4fMarksDisplay(paper, assert) },
  /* Round VI (v6, 5 Dec \u2014 the theme trio): ONE bar item cycles light
   *  (DEFAULT) / dark / auto; the resolved theme writes ONE attribute
   *  (html data-theme) through ONE live resolver; 'auto' resolves
   *  through the page's own matchMedia and ONE media listener
   *  re-resolves a system flip without a reload; every load boots
   *  light (no persistence seam exists in this house \u2014 disclosed in
   *  the round report). checkV6ThemeAuto below, 4 asserts \u2014 (a) the
   *  mount + the real-click cycle (the slot after the broom before
   *  the LAST Donate anchor, icon-only, the belt restating the
   *  CURRENT state, the standing singleton toast), (b) the dark
   *  computed-style road with every re-valued TEXT pair >= 4.5:1 and
   *  the light round-trip home, (c) the auto road through the
   *  in-row matchMedia stand-in driven by the page's OWN re-bind
   *  door (spiked live: Chromium mints a fresh MediaQueryList per
   *  call, so the stand-in re-binds initUiTheme's ONE listener
   *  rather than dispatching at a boot-captured object), (d) the
   *  byte-holds reading the SURVIVORS (amended at first-red, 6 Dec:
   *  v5/broom-clean's own standing (c) sweep clears the record host
   *  mid-battery, so a row registered after it reads what stands -
   *  v5's own and v4f's record cards, every surviving card outside
   *  the DISCLOSED freeze trio green; v2/settings-gear's 15/15 is
   *  witnessed at DRAW LEVEL with the rest of the earlier-record
   *  census: the settled aggregate plus the gate's rowdiff;
   *  DEFAULT_SETTINGS untouched in-row). Registers
   *  on the AUTOADMIT fixture, LAST in this battery (the v4d..v4f
   *  staging law: W1-only draws leave it dormant); world B runs this
   *  row too. The round mints FOUR keys per culture so the en
   *  census moves 403/293/110 to 407/296/111 and the pl+fa key-set
   *  freeze re-mints again (the G2 ledger's dated line carries the
   *  measured got). */
  { name: 'v6/theme-auto', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV6ThemeAuto(paper, assert) },
  /* Round V part 9 (v4g, 6 Dec \u2014 the marks-provenance voices): the
   *  summary\u2019s marks voice paints the rung that PRODUCED the displayed
   *  value \u2014 ONE canonical order on both types (qname -> [grip in
   *  edit mode] -> snippet -> THE MARKS VOICE -> the standing chips;
   *  the essay qtype voice moves after the snippet), ONE shared rung
   *  decision wiring both voices through the new resolvedMarksSource
   *  helper (text -> the standing ok family, default -> the standing
   *  warn family + ONE dashed cue + the title/aria restatement from
   *  the ONE new ui.folds.marks-assumed fn per culture (fa
   *  PROVISIONAL), manual -> the standing manual family; texts
   *  byte-identical, essays still never gain a second chip, the
   *  parser\u2019s own flag chips untouched beside the new paint), the
   *  three summary gaps ride ONE logical property each (8px, >= 4px
   *  computed, MCQ/SAQ identical, zero [dir] lines), and the D4 dark
   *  editor pair rides the D2 token pass: the edit surface\u2019s THREE
   *  value-conserved tokens plus the dark aliases, so editing text is
   *  the colour opposite of its background in BOTH themes (light
   *  bytes identical by construction; the v6 row\u2019s (b) enumeration
   *  extends to the trio through its standing amendment).
   *  checkV4gMarksProvenance below, 4 asserts \u2014 (a) the helper names
   *  the resolver\u2019s producing rung across the real quartet flips
   *  (the K-edge gated-out case pinned both ways, the settings home
   *  re-ensured in the finally), (b) the MCQ paint + the gap law
   *  (class/cue/title-aria per rung, the typed-7 manual repaint +
   *  the card total following), (c) the essay voice AFTER the snippet
   *  on the real DOM, painted by the same rung map, never a second
   *  chip (the staged-flag gap witness disclosed in-row), (d) the
   *  byte-holds (the export at DEFAULT byte-equal through the whole
   *  row, DEFAULT_SETTINGS untouched; the neighbours\u2019 census \u2014 the
   *  v4f/v6 amendment wedges aside, v2/settings-gear 15/15 included
   *  \u2014 is witnessed at DRAW LEVEL: the settled aggregate plus the
   *  gate\u2019s rowdiff). The round mints ONE fn key per culture so the
   *  en census moves 407/296/111 to 408/296/112 and the pl+fa key-set
   *  freeze re-mints again (the G2 ledger\u2019s dated line carries the
   *  measured got). Registers on the AUTOADMIT fixture, LAST in this
   *  battery (the v4d..v6 staging law: W1-only draws leave it
   *  dormant); world B runs this row too. */
  { name: 'v4g/marks-provenance', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV4gMarksProvenance(paper, assert) },
  /* v4h (Round V10, word-crop - the round's ONE row, registered
   *  LAST): ONE checked setting, applyWordCrops (DEFAULT OFF,
   *  DEFAULT_SETTINGS' one new key), ONE shared consult in 02
   *  (pictureCropFor) consumed by BOTH the preview markup and the
   *  writer's <file> embed, a toggle-INDEPENDENT warm cache
   *  (warmPictureCrops in 12-ui, the same election as the blob map),
   *  and 05 recording Word's a:srcRect facts on the file entries
   *  that already flow. The ZIP manifest and the student view keep
   *  today's bytes (disclosed boundaries); the picture NAME never
   *  moves. The round mints TWO string keys per culture (label +
   *  hint, fa PROVISIONAL) so the en census moves 408/296/112 to
   *  410/298/112 and the pl+fa key-set freeze re-mints (the G2
   *  ledger's dated line will carry the measured got; first-red runs
   *  the stale pin, the pre-authorised trio). The dark-walk pass
   *  rides the same round: the guardbox pair + the preview tile +
   *  both hover flashes + the recovery hint read the five new
   *  value-conserved tokens, dark aliases at STANDING tokens (zero
   *  new dark hex), with the v2/settings-gear quartet extended by
   *  the round's drawer enumeration and the v6/theme-auto (b)
   *  computed-style road extended to the guard pair (both
   *  pre-authorised wedges, extend-never-weaken).
   *  checkV4hWordCrop below, 5 asserts (verifier amendment (iv), 6
   *  Dec: the round's 4 grew by exactly +1) - (a) DEFAULT inertness
   *  over the staged srcRect-free + srcRect-bearing set (export +
   *  preview byte-identical, warm verified computed), (b) the REAL
   *  panel ON flip with post-flip re-staging (preview serves the
   *  crop, dims the exact fraction math, the K-edge identity across
   *  both questions), (c) the writer's embed swapping exactly the
   *  cropped bytes (name held, refs untouched, the plain entry
   *  byte-held), (d) the byte-holds (DEFAULT_SETTINGS verbatim, the
   *  drawer enumeration, staging dying with the home flip's
   *  re-parse, the export back at standing bytes), (e) the PARSE
   *  axis amendment: a row-built, DOMParser-parsed,
   *  namespace-declared paragraph with the REAL DrawingML shapes
   *  (a:srcRect the SIBLING of a:blip inside pic:blipFill, never
   *  staged inside the blip) drives REAL paragraphToLines through a
   *  stub package into a ROW-LOCAL ctx - the fact-bearing sibling
   *  records the planted facts, the empty self-closing sibling and
   *  the absent shape both record null - the axis's ONE watchdog,
   *  severable at exactly the recording line. Registers on the
   *  AUTOADMIT fixture, LAST in this battery (W1-only draws leave it
   *  dormant); world B runs this row too. */
  { name: 'v4h/word-crop', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV4hWordCrop(paper, assert) },
  /* v4i (Round V11, picture-revert - the round's ONE row, registered
   *  LAST; three riders beside it are i18n/css families verified by
   *  their own banks: the marks-ladders' label parentheticals cut in
   *  all three cultures, the v3 reviewfold amber family hoisted to
   *  value-conserved tokens with dark aliases, and the QOG
   *  per-paper tile re-emit background #fff -> var(--card) /
   *  heading #24435c -> var(--editink), the .panel-part precedent):
   *  THE functional rider is the per-question revert's missed D-17
   *  sweep - the handler cleared the text edits, the answer-key
   *  overrides and the editor pictures and never touched
   *  PICTURE_REPLACEMENTS, so a question whose picture had been
   *  swapped stayed wearing its replacement after its OWN revert
   *  (the re-parse below re-applies the swap map, 12-ui's
   *  reparseAll), while the paper-level reset and the F4 editor
   *  path always worked; the revert-title already promised
   *  "pictures added or replaced" in every culture, so the code,
   *  not the copy, was the debtor. Fix law: index q.replacements
   *  (written ONLY by applyPictureReplacements - the swap's source
   *  of truth), and per root count this paper's MODEL questions
   *  whose files carry the replacement - ONE host -> the map row
   *  dies by its EXACT fileName#mediaName key (never a prefix
   *  sweep), MORE -> the row stays (deleting would change other
   *  questions' rendered picture and break the writer's
   *  one-picture-per-name law) and ONE visible pick-note names
   *  the kept root(s); the note lands in the FRESH DOM after the
   *  awaited re-parse (keepOpen replays the open fold so the
   *  keeper's disclosure stays visible). The round mints ONE
   *  string key per culture (ui.picknote.shared-picture, fa
   *  PROVISIONAL) so the en census moves 410/298/112 to
   *  411/299/112 and the pl+fa key-set freeze re-mints (the G2
   *  ledger's dated line will carry the measured got; first-red
   *  runs the stale pin, the pre-authorised trio).
   *  checkV4iPictureRevert below, 5 asserts - (a) the sole-host
   *  revert (a REAL CTA pick, then the real revert click -> the
   *  fresh question back at its original name, bytes, placeholder
   *  and stem ref, the chip and marker gone), (b) the store
   *  hygiene + the note silence (the map row gone by its exact
   *  key, zero rows for the paper, no pick-note anywhere on the
   *  card), (c) the same-paper isolation (the sibling question's
   *  own replacement survives the revert untouched), (d) the
   *  shared geometry (a picture embedded by TWO questions keeps
   *  its swap on BOTH after reverting one, the map row alive, and
   *  ONE visible note names the kept root - pre-fix the swap
   *  staying was already true, so the born-red rides the missing
   *  disclosure) - born-red 4 of 5, and (e) rides today's green
   *  editor leg unchanged: the F4 regression wing (a real focus +
   *  the real edit-bar picture button + the real change ->
   *  EDITOR_MEDIA row set with bytes and preview swapped, the name
   *  and reference never moving; the same revert then deletes the
   *  row, the fresh question back at its staged bytes). The drives
   *  go through the REAL pick seams: the in-slot CTA click arms
   *  the shared hidden input (input.click() is the headless
   *  no-op, disclosed), then a constructed File rides a
   *  DataTransfer into the input's files and the real 'change'
   *  runs onReplacementPicked / onInsertPicked - NO store row is
   *  ever seeded (the D1 store-seed precedent is superseded). The
   *  staged paper is a ROW-BUILT package: the vendored JSZip over
   *  SELFTEST_BYTES['autoadmit'], a DOMParser-staged document.xml
   *  cloned from the synthetic's own shapes (five MCQ stems, each
   *  carrying a real DrawingML drawing - one part embedded by TWO
   *  questions, one supported png - under the auto-admitted
   *  module table + period + Part heading), the emf+png content
   *  type defaults, four deterministic media parts; parsed by the
   *  app's own parseDocx and staged under a never-fixture file
   *  name, so no pinned file's store rows are ever touched and no
   *  fixture file is written; the j5StagingKit cleanup laws hold
   *  in the finally. Registers on the AUTOADMIT fixture, LAST in
   *  this battery (W1-only draws leave it dormant); world B runs
   *  this row too. */
  { name: 'v4i/picture-revert', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV4iPictureRevert(paper, assert) },
  /* ====== V-7 (v7, 6 Dec): the FIRST-LOAD CHIPS - the card header reads its
   *  own export state the moment a paper parses, and keeps reading live. The
   *  four author-ratified laws: (1) placement - the standing .chips row, its
   *  TAIL (every standing chip keeps its order; the suite reads chips by
   *  membership, grepped: zero exact-list pins); (2) live lifecycle from
   *  parse onward, count>0-only renders, NO settings toggle anywhere - the
   *  chips derive on every render from the paper model (re-parse, C1
   *  removal's rerenderPaper, the K typed answer's re-render); (3) content -
   *  the always-on kept census chip reading effectiveQuestions (the
   *  multichoice vs non-multichoice split of the KEPT set - the parse's own
   *  status line stays the parse's), the unsupported-pictures action chip
   *  counting !f.supported over kept (LIVE through the D-17 fix: the pick
   *  flips files[idx].supported true and re-renders), and the
   *  missing-model-answer action chip counting its parser flag; (4)
   *  anti-scope - no flags chip (the D-18 flagChip stays the one flags
   *  surface), no replacement-pictures chip, no export surface moves. The
   *  two action chips are REAL buttons (button.chip.warn.link, the standing
   *  .chip.link clickable idiom; native button semantics, the accessible
   *  name is the chip's own CTA text) and each click runs the D-18 K route
   *  cloned and scoped: every affected fold opens, the first scrolls
   *  center. Riders: zero export bytes (the row pins the sha across every
   *  click), the i18n trio minted x3 cultures (G2 pin ritual: pre-fill
   *  drives ride the stale pin), fa PROVISIONAL riding \uXXXX escapes.
   *  checkV7FirstLoadChips below, FIVE asserts - the run order is
   *  (a)(c)(d)(e)(b): the removal drive is deliberately LAST (it mutates
   *  the kept set, so the riders leg's byte-identity evidence must be
   *  captured before it); the lettering is the per-leg map of
   *  v7-design.json. (a) the census chip: the staged paper (A1+A2 MCQ,
   *  B1+B2 essay) parses, renders, and the card carries the exact text
   *  "kept: 4 questions \u00b7 2 MCQ \u00b7 2 SAQ" reading the EFFECTIVE
   *  set with zero settings. (c) the unsupported chip click: A1's fold
   *  (AUTO-OPENED at the fresh render - A1 rides the parser's own
   *  unsupported-image flag, the D-18 spec-1 fresh-render default - so the
   *  leg re-closes it deliberately first, and the click's route is
   *  measured, never the default) OPENS through the real button.
   *  (d) the missing-model chip's full lifecycle: B2's fold (auto-opened at
   *  the fresh render by its flag, deliberately closed first so the route
   *  is measured) OPENS on the chip's click while B1 stays folded; the
   *  standing flagChip's own K route still works beside the new chips (the
   *  click re-opens the re-closed B2); and the K typed answer into B2's
   *  live grader region then lifts the flag and the chip LEAVES the card
   *  (count>0's own exit, through the real capture pipeline). (e) the
   *  riders leg, green from birth: exactly TWO button.chip on the card
   *  (nothing else in the chips row is a button), no chip text carries the
   *  replacement vocabulary, and buildMoodleXml's sha is byte-identical
   *  across every chip click. (b) the live lifecycle, LAST drive: the real
   *  edit-mode remove of A1 (the C1 click + rerenderPaper) re-derives the
   *  census to "kept: 3 questions \u00b7 1 MCQ \u00b7 2 SAQ" and the
   *  unsupported chip is GONE (its only picture left with A1) - both
   *  count>0 laws and both re-derivations in one leg. Born-red 4 of 5 on
   *  the pre-fix tree: (a) (b) (c) (d) all sever through the REAL card
   *  render path (the chips do not exist; uiT's missing-key law renders
   *  the key names, loud, never a throw), (e) rides true from birth. The
   *  staged package is the v4i recipe: the vendored JSZip over the pinned
   *  autoadmit bytes, a DOMParser-staged document.xml with the
   *  auto-admitted module table + period + Part 1/Part 2 headings (the F
   *  part policies: "Part 1 : MCQs" selects MCQ, "Part 2 : Essay
   *  Questions" selects essay, numbers restarting), 2 MCQs (A1 with ONE
   *  deterministic EMF part = the parser's own supported:false, A2 plain,
   *  both with the yellow-marked correct option; A1's one flag is the
   *  parser's own unsupported-image - the EMF's inherent flag, this
   *  round's own territory) + 2
   *  essays (B1 with an "Answer:" heading + indicative text = a native
   *  non-empty graderInfo, B2 with marks but no answer = the parser's OWN
   *  missing-model-answer flag; both bodies carry "(4 marks)" so no
   *  missing-marks noise), ONE image rel + the content-type default, parsed
   *  by the app's own parseDocx and staged under the never-fixture name
   *  v7-chips.docx; the j5StagingKit cleanup laws hold in the finally.
   *  Registers on the AUTOADMIT fixture, LAST in this battery (W1-only
   *  draws leave it dormant); world B runs this row too. */
  { name: 'v7/first-load-chips', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkV7FirstLoadChips(paper, assert) },

  /* W/Round W ("the web app manifest (PWA) round", 7 Dec 2026): the PART 3
   *  row. The PWA surface asserted at the page shell: the ONE manifest link,
   *  the GUARDED service-worker offer (http(s) only - the file:// USER mode
   *  is a SILENT NO-OP and that silence is pinned, not presumed), the
   *  directory-scoped live registration, the zero-DOM invisible surface, and
   *  the FULL offline census (the cache pconvert-w holding EXACTLY the 25
   *  designed asset urls - the offline proof by construction inside the
   *  standing suite, no fetch ever: CSP connect-src 'none' holds; the
   *  manifest/icon CONTENT gates live node-side in the Round-W banks). A
   *  PURE-READ row: no store, no card, no export byte, no fixture staging.
   *  Twin-true by protocol branch: the http(s) arms carry the born-red (all
   *  five legs designed red on the pre-build tree); the file arms pin the
   *  no-op POST-build. Registered LAST (after v7/first-load-chips, the
   *  battery order = the registration order); world B runs this row too. */
  { name: 'w/pwa-install', fixture: 'autoadmit', settings: {},
    run: async (paper, assert, ctx) => checkWPwaInstall(paper, assert) },

  /* v4j (Round V13, the student-view crop - the round's ONE row,
   *  registered LAST): the author's morning verdict (7 Dec 2026)
   *  OVERRULES the v4h disclosed boundary the v4h block above records
   *  ("The ZIP manifest and the student view keep today's bytes") -
   *  that block + 01:137 + the v4h commit message stay as the
   *  immutable historical record, never edited in place; the student
   *  view now serves the Word crop exactly like the author preview.
   *  The 12-ui fix is the consult mirror (studentPreviewMarkup gains
   *  the fileName consult FIRST in its replace - the exact 931-933
   *  mirror; both call sites pass paper.fileName). This row carries
   *  the round's born-red: three red legs on the pre-fix tree (the
   *  sv stem K-edge src identity, the sv stem parity, the sv
   *  rich-option parity) beside two standing green holds (the author
   *  reference - the stem + rich-option + plain sites through the
   *  landed v4h consult, the option site measured here for the
   *  first time - and the identity set: the plain blob parity,
   *  exactly one quiet sv-pictnote for the staged gone name, the
   *  OFF-mode + omitted-fileName byte-identities). Runs ON by its own
   *  Gate-3 registration overlay (settings { applyWordCrops: true }).
   *  checkV4jSvCrop below; world B runs this row too (B resynced
   *  BEFORE the born-red drive - the disclosed deviation the relay
   *  demanded). */
  { name: 'v4j/sv-crop', fixture: 'autoadmit',
    settings: { applyWordCrops: true },
    run: async (paper, assert, ctx) => checkV4jSvCrop(paper, assert) },
];

async function checkV5BroomClean(paper, assert) {
  const cards = $('#cards');
  const savedFiles = FILES.slice();
  const savedPapers = PAPERS.slice();
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['autoadmit']],
    FIXTURE_PINS['autoadmit'].path.split('/').pop());
  const snapMap = (m) => Array.from(m.entries());
  const snapSet = (s) => Array.from(s);
  const snapEdits = snapMap(SESSION_EDITS), snapManual = snapMap(MANUAL_OVERRIDES),
    snapRemoved = snapMap(REMOVED_QUESTIONS), snapAdded = snapMap(ADDED_QUESTIONS),
    snapMedia = snapMap(EDITOR_MEDIA), snapPictures = snapMap(PICTURE_REPLACEMENTS),
    snapOrder = snapMap(QUESTION_ORDER), snapGrouping = snapMap(PAPER_GROUPING);
  const snapUserOff = snapSet(GROUPING_USER_OFF), snapAllow = snapSet(ALLOW_ANYWAY),
    snapEditing = snapSet(EDITING_ON);
  try {
    for (const q of paper.questions)
      (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });   /* the u3 lesson: every staged card rides the honest route */
    FILES.push(file);
    PAPERS.push({ file, paper, freshParse: true });
    applyGroupingDefaults(name);
    renderAllCards();
    /* the store witnesses - planted DIRECTLY (the write paths are other
     *  rows' own business; this round owns the sweep, and the sweep is
     *  what these rows prove) */
    SESSION_EDITS.set(name + '#B1', { stem: 'planted witness' });
    MANUAL_OVERRIDES.set(name + '#A1', [0]);
    REMOVED_QUESTIONS.set(name + '#A2', 'planted witness');
    ADDED_QUESTIONS.set(name + '#Z9', { id: 'Z9', name: 'Z09', number: 9, type: 'essay' });
    QUESTION_ORDER.set(name, ['A1', 'A2']);
    GROUPING_USER_OFF.add(name);
    ALLOW_ANYWAY.add(name);
    EDITING_ON.add(name);
    const filesBefore = FILES.length, papersBefore = PAPERS.length;
    const shaBefore = sha256Text(buildMoodleXml(paper));
    const dlgBefore = document.querySelectorAll('dialog[open]').length;
    const btn = document.getElementById('bar-broom');
    const barRow = document.getElementById('app-bar');
    const orderIds = barRow ? Array.from(barRow.querySelector(':scope > .bar-row').children)
      .map((c) => c.id || '') : [];
    const helpAt = orderIds.indexOf('bar-help');
    const broomAt = orderIds.indexOf('bar-broom');
    const donAt = orderIds.indexOf('bar-donate');
    const rect = btn ? btn.getBoundingClientRect() : null;
    btn.click();   /* click-1: THE ARM */
    const toast = document.getElementById('app-toast');
    const tst = toast ? getComputedStyle(toast) : null;
    /* v6 wedge amendment (theme trio, 6 Dec): the round\u2019s ONE bar
     *  item claims the open slot between the broom and the Donate
     *  anchor, so this clause\u2019s v4-era broom\u2192donate ADJACENCY is
     *  retired in favour of Donate-LAST ordering (the broom still
     *  follows bar-help directly, Donate still terminates the row);
     *  v6\u2019s own row asserts the between-slot itself. */
    assert('v5-broom-clean: (a) THE SLOT + THE ARM - the broom is the bar\u2019s ONE new member: a button.bar-item in the v4 manifest\u2019s own open slot (immediately after bar-help, before bar-donate with Donate still LAST \u2014 the v6 amendment, 6 Dec: the theme trio\u2019s own icon-only bar item now owns the slot between the broom and the Donate anchor, so the v4-era broom\u2192donate ADJACENCY retired; the sequence spirit \u2014 help, broom, \u2026, Donate LAST \u2014 stands), icon-only like the Donate anchor and named at every tier by the round\u2019s ui.broom.label aria belt, resting un-armed and clearing the 44px floor, and click-1 ARMS ONLY: the armed look class, aria-pressed true, ONE non-blocking status toast (role=status, hidden off, the round\u2019s ui.broom.toast verbatim, fixed and pointer-events none, never a dialog, the open-dialog count unmoved) while not one byte moves (the files, the papers and the staged export all unchanged - pure chrome until the second click)',
      !!btn && btn.tagName === 'BUTTON' && btn.type === 'button' &&
        btn.classList.contains('bar-item') &&
        btn.getAttribute('aria-label') === uiT('ui.broom.label') &&
        helpAt >= 0 && broomAt === helpAt + 1 && donAt > broomAt &&
        orderIds[orderIds.length - 1] === 'bar-donate' &&
        !!rect && rect.width >= 43.5 && rect.height >= 43.5 &&
        FILES.length === filesBefore && PAPERS.length === papersBefore &&
        sha256Text(buildMoodleXml(paper)) === shaBefore &&
        btn.classList.contains('armed') && btn.getAttribute('aria-pressed') === 'true' &&
        !!toast && toast.getAttribute('role') === 'status' && toast.hidden === false &&
        toast.textContent === uiT('ui.broom.toast') &&
        document.querySelectorAll('#app-toast').length === 1 &&
        !!tst && tst.position === 'fixed' && tst.pointerEvents === 'none' &&
        document.querySelectorAll('dialog[open]').length === dlgBefore,
      JSON.stringify({ btn: !!btn, order: orderIds,
        rect: rect ? [rect.width, rect.height] : null,
        toast: toast ? { role: toast.getAttribute('role'), hidden: toast.hidden } : null }));
    /* (b) the expiry law - the honest clock, no seam, no fake time: the
     *  window truly lapses (4.3s), then one more click is a FRESH
     *  click-1: it re-arms and clears nothing. */
    await new Promise((res) => setTimeout(res, 4300));
    btn.click();
    assert('v5-broom-clean: (b) EXPIRY RE-ARMS - after the disarm window lapses (a real 4.3-second wait, the honest clock), one more click NEVER clears: the files and papers stand untouched while the broom RE-ARMS with fresh evidence (the armed class back, the toast stating the rule again after its cosmetic retirement at the 4-second mark) - a stale click is exactly a fresh click-1, the timestamp law',
      FILES.length === filesBefore && PAPERS.length === papersBefore &&
        btn.classList.contains('armed') && btn.getAttribute('aria-pressed') === 'true' &&
        !!toast && toast.hidden === false &&
        toast.textContent === uiT('ui.broom.toast'),
      JSON.stringify({ files: FILES.length, papers: PAPERS.length,
        armed: btn.classList.contains('armed'), toastHidden: toast ? toast.hidden : null }));
    /* (c) click-2, still inside the fresh window: THE SWEEP. The store
     *  check follows the B1 sweep letter: delete every cleared file's
     *  rows by the onResetPaper family list - never a raw map wipe. A
     *  row a swept file never owned is none of the broom's business
     *  (the first pre-fill draw reddened this leg on a raw all-maps
     *  emptiness that reached further than the prescribed sweep; the
     *  got is banked with this round's evidence). */
    btn.click();
    const sixMaps = [SESSION_EDITS, MANUAL_OVERRIDES, REMOVED_QUESTIONS,
      ADDED_QUESTIONS, EDITOR_MEDIA, PICTURE_REPLACEMENTS];
    const sixRowsGone = sixMaps.every((m) => Array.from(m.keys())
      .every((k) => k.indexOf(name + '#') !== 0));
    const overlaysGone = !QUESTION_ORDER.has(name) && !PAPER_GROUPING.has(name) &&
      !GROUPING_USER_OFF.has(name) && !ALLOW_ANYWAY.has(name) &&
      !EDITING_ON.has(name) && !PAPER_BLOBS.has(name) &&
      !ALLOW_ANYWAY.has('__combined__');
    const host = $('#settings-grouping');
    const emptyHint = host ? Array.from(host.childNodes).some((n) =>
      n.nodeType === 1 && n.textContent === uiT('ui.settings.grouping-empty')) : false;
    assert('v5-broom-clean: (c) CLICK-2 CLEARS EVERYTHING - the click inside the fresh window sweeps the whole workspace: FILES and PAPERS empty, every row the swept files own gone (the six file#qid maps carry none of their file# rows; their QUESTION_ORDER, PAPER_GROUPING, GROUPING_USER_OFF, ALLOW_ANYWAY and EDITING_ON rows gone; the PAPER_BLOBS row released and the combined allow row with them - the planted witnesses included), the cards host back to empty space, the grouping host on its OWN empty hint line, the standing dropzone still the #file-input surface, the armed look retired and the toast dismissed, and still never a dialog',
      FILES.length === 0 && PAPERS.length === 0 && sixRowsGone &&
        overlaysGone && cards.children.length === 0 && emptyHint &&
        !!document.getElementById('file-input') &&
        !btn.classList.contains('armed') && btn.getAttribute('aria-pressed') === 'false' &&
        (toast ? toast.hidden === true : false) &&
        document.querySelectorAll('dialog[open]').length === dlgBefore,
      JSON.stringify({ files: FILES.length, papers: PAPERS.length,
        sixRowsGone: sixRowsGone, overlays: overlaysGone,
        cards: cards.children.length,
        hint: emptyHint, armed: btn.classList.contains('armed') }));
    /* (d) the empty workspace: never a false alarm. */
    btn.click();
    assert('v5-broom-clean: (d) THE EMPTY NO-OP - with every paper gone the broom stays silent (a click arms NOTHING: no toast, no armed look, the swept workspace unmoved) - the two-step disarm never spends a false alarm on an already-clean page; the finally\u2019s own restore law then re-stages the live draw at exit (the model verbatim across the eleven snapshotted stores, the blob columns rebuilt fresh - the sweep released the old URLs per the house rebuild idiom, so node identity is the one thing the finally trades, its own disclosure)',
      FILES.length === 0 && PAPERS.length === 0 &&
        !btn.classList.contains('armed') && btn.getAttribute('aria-pressed') === 'false' &&
        (toast ? toast.hidden === true : false) &&
        cards.children.length === 0,
      JSON.stringify({ files: FILES.length, papers: PAPERS.length,
        toastHidden: toast ? toast.hidden : null }));
  } finally {
    broomArmedAt = 0;
    dismissAppToast();
    syncBroomChrome();
    FILES.length = 0;
    for (const f of savedFiles) FILES.push(f);
    PAPERS.length = 0;
    for (const e of savedPapers) PAPERS.push(e);
    SESSION_EDITS.clear(); for (const [k, v] of snapEdits) SESSION_EDITS.set(k, v);
    MANUAL_OVERRIDES.clear(); for (const [k, v] of snapManual) MANUAL_OVERRIDES.set(k, v);
    REMOVED_QUESTIONS.clear(); for (const [k, v] of snapRemoved) REMOVED_QUESTIONS.set(k, v);
    ADDED_QUESTIONS.clear(); for (const [k, v] of snapAdded) ADDED_QUESTIONS.set(k, v);
    EDITOR_MEDIA.clear(); for (const [k, v] of snapMedia) EDITOR_MEDIA.set(k, v);
    PICTURE_REPLACEMENTS.clear(); for (const [k, v] of snapPictures) PICTURE_REPLACEMENTS.set(k, v);
    QUESTION_ORDER.clear(); for (const [k, v] of snapOrder) QUESTION_ORDER.set(k, v);
    PAPER_GROUPING.clear(); for (const [k, v] of snapGrouping) PAPER_GROUPING.set(k, v);
    GROUPING_USER_OFF.clear(); for (const v of snapUserOff) GROUPING_USER_OFF.add(v);
    ALLOW_ANYWAY.clear(); for (const v of snapAllow) ALLOW_ANYWAY.add(v);
    EDITING_ON.clear(); for (const v of snapEditing) EDITING_ON.add(v);
    /* the sweep released the PAPER_BLOBS rows\u2019 object URLs (the rebuild
     *  idiom\u2019s own revoke, applied to the rows that leave), so the
     *  columns rebuild FRESH over the restored model - node identity is
     *  the one thing this finally trades, disclosed in the registration. */
    for (const entry of PAPERS) if (entry && entry.paper)
      rebuildPaperBlobs(entry.file.name, entry.paper);
    renderAllCards();
  }
}

/* V/Round V part 7 (v4f, 5 Dec - the marks-display amendment): the
 *  author-reported defect, restituted: the per-question marks box never
 *  showed the mark the conversion would use (it sat EMPTY at every
 *  parse-only rung of the v4e ladder, so only the card total told the
 *  truth), and the fold summary gave an MCQ no marks line at all while
 *  the essay chip parroted the parse-time grade - stale under every
 *  quartet flip. The amendment is display-only: the byte-frozen
 *  'change' handler stays the one write path, the new 'input' listener
 *  paints the empty-box truth and never writes. The box PREFILLS the
 *  ladder's own resolved mark (the same resolver + the card-total
 *  quantisation); ONE neutral marks chip lands after the MCQ snippet
 *  (essays keep exactly their one qtype chip, never a second); that
 *  essay chip re-points from q.grade to the same resolver -
 *  byte-identical at DEFAULT (resolved == grade there), ladder-true
 *  under flips. checkV4fMarksDisplay below keeps the v4d/v4e staging
 *  laws (a real autoadmit card, editing on through the store, honest
 *  settings flips through the real panel, a finally that restores every
 *  store row the row touched). Registers on the AUTOADMIT fixture (a
 *  W1-only draw leaves it dormant); world B runs it too (staged
 *  synthetics, no REAL_PRESENT gate). */
async function checkV4fMarksDisplay(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['autoadmit']],
    FIXTURE_PINS['autoadmit'].path.split('/').pop());
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: t === 'input' }));
  const settle = () => new Promise((r) => setTimeout(r, 40));
  const FLAGS = (q) => q.flags.map((f) => f.code).join('+');
  const stamp = (p) => { for (const q of p.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; }); };
  const panelOf = () => $('#settings');
  const foldsOf = () => { const s = panelOf();
    return s ? Array.from(s.querySelectorAll('.panel-body > details.part-fold')) : []; };
  const rowOf = (key) => { const s = panelOf(); if (!s) return null;
    return Array.from(s.querySelectorAll('label.ctl'))
      .find((l) => l.textContent.indexOf(SETTING_LABELS[key]) >= 0) || null; };
  const flipCheck = async (key, wantOn) => {
    const row = rowOf(key); const cb = row ? row.querySelector('input[type=checkbox]') : null;
    if (cb && cb.checked !== wantOn) { cb.click(); await settle(); }
    return !!(row && cb && cb.checked === wantOn);
  };
  const setNum = async (key, want) => {
    const row = rowOf(key); const inp = row ? row.querySelector('input[type=number]') : null;
    if (inp) { inp.value = String(want); fire(inp, 'change'); await settle(); }
    return SETTINGS[key] === want;
  };
  const paper0 = paper;   /* the runner's parse, live until the first flip re-parse */
  const entry = () => PAPERS.find((e) => e.file === file);
  const live = () => { const e = entry(); return e && e.paper ? e.paper : paper0; };
  const cardEl = () => { const e = entry(); return e && e.cardEl ? e.cardEl : null; };
  const byid = (id, type) => live().questions.find((q) => q.id === id && (!type || q.type === type));
  const inputOf = (qid) => { const c = cardEl(); return c
    ? c.querySelector('details.q[data-qid="' + qid + '"] .editbar input.marks-input') : null; };
  const summaryOf = (qid) => { const c = cardEl(); const f = c
    ? c.querySelector('details.q[data-qid="' + qid + '"]') : null;
    return f ? f.querySelector('summary') : null; };
  try {
    /* staging: the v4d skeleton - the read-mode pass first, then editing
     * on through the store. */
    stamp(paper);
    FILES.push(file);
    PAPERS.push({ file, paper, freshParse: true });
    renderAllCards();
    EDITING_ON.add(name);
    renderAllCards();
    await settle(); await settle();
    /* ---- (a) the prefill: the box shows the resolved mark at init, and
     * after every commit-rerender - a typed 7, then the blank kill. */
    const qB2 = byid('B2', 'essay'), qA1 = byid('A1', 'multichoice');
    const inpB2 = inputOf('B2'), inpA1 = inputOf('A1');
    const preEssay = !!inpB2 && inpB2.value === String(resolvedDisplayMarks(qB2)) &&
      qB2.grade === 4 && resolvedDisplayMarks(qB2) === 4;
    const preMcq = !!inpA1 && inpA1.value === String(resolvedDisplayMarks(qA1)) &&
      resolvedDisplayMarks(qA1) === 1;
    inpB2.value = '7'; fire(inpB2, 'change'); await settle(); await settle();
    const qB2m = byid('B2', 'essay');
    const manOk = inputOf('B2').value === '7' && qB2m.sessionMarks === 7 &&
      resolvedDisplayMarks(qB2m) === 7;
    const inpBlank = inputOf('B2');
    inpBlank.value = ''; fire(inpBlank, 'change'); await settle(); await settle();
    const qB2k = byid('B2', 'essay');
    const eB2 = SESSION_EDITS.get(name + '#B2');
    const blankOk = inputOf('B2').value === String(resolvedDisplayMarks(qB2k)) &&
      !eB2 && !('sessionMarks' in qB2k) && resolvedDisplayMarks(qB2k) === 4;
    assert('v4f-marks-display: (a) the marks box PREFILLS the ladder\u2019s own resolved mark \u2014 the same resolver + the card-total quantisation the export reads: the parse-only init (essay 4, MCQ 1), a typed 7 committing and the rerender re-reading the manual rung, and a blank commit re-filling the resolved text rung with the edit entry and the session override honestly gone (the v4e blank-capture law)',
      preEssay && preMcq && manOk && blankOk,
      JSON.stringify({ preEssay: preEssay, preMcq: preMcq, manOk: manOk, blankOk: blankOk,
        preB2: inpB2 ? inpB2.value : null, preA1: inpA1 ? inpA1.value : null,
        kill: qB2k ? resolvedDisplayMarks(qB2k) : null }));
    /* ---- (b) the empty-box truth: the render paints once, the ONE live
     * listener keeps it - the empty string warns, a typed number clears,
     * ZERO is a value and never warns. */
    const inpB3 = inputOf('B3');
    const initClean = !!inpB3 && !inpB3.classList.contains('mk-empty') &&
      inpB3.getAttribute('aria-invalid') === 'false';
    inpB3.value = ''; fire(inpB3, 'input');
    const emptyWarn = inpB3.classList.contains('mk-empty') &&
      inpB3.getAttribute('aria-invalid') === 'true';
    inpB3.value = '9'; fire(inpB3, 'input');
    const typedClean = !inpB3.classList.contains('mk-empty') &&
      inpB3.getAttribute('aria-invalid') === 'false';
    inpB3.value = '0'; fire(inpB3, 'input');
    const zeroClean = !inpB3.classList.contains('mk-empty') &&
      inpB3.getAttribute('aria-invalid') === 'false';
    assert('v4f-marks-display: (b) the empty-box truth \u2014 the rendered box paints its own state once (a filled box clean, aria-invalid false), and the ONE live input listener toggles the standing warn look live: the empty string paints .mk-empty with aria-invalid true, a typed finite number clears it, and ZERO is a VALUE that never warns \u2014 cosmetic only, the write lane never moves',
      initClean && emptyWarn && typedClean && zeroClean,
      JSON.stringify({ initClean: initClean, emptyWarn: emptyWarn,
        typedClean: typedClean, zeroClean: zeroClean }));
    /* ---- (c) the chips: ONE neutral marks chip on the MCQ summary, after
     * the snippet and before the style chip; essays keep their one qtype
     * chip and gain no marks chip; the real-DOM quartet flip proves the
     * re-point (the resolver's 10 against the stale parse grade 5), and
     * the round-trip home restores the DEFAULT byte-line. */
    const qB1 = byid('B1', 'essay');
    const resB1 = resolvedDisplayMarks(qB1);
    const sA1 = summaryOf('A1'), sB1 = summaryOf('B1');
    const chipsA1 = sA1 ? Array.from(sA1.children).filter((n) => n.classList.contains('chip')) : [];
    const chipsB1 = sB1 ? Array.from(sB1.children).filter((n) => n.classList.contains('chip')) : [];
    const chipOrderOk = chipsA1.length >= 2 &&
      chipsA1[0].textContent === uiT('ui.folds.marks-chip', resolvedDisplayMarks(byid('A1', 'multichoice'))) &&
      chipsA1[0].previousElementSibling === sA1.querySelector('.note') &&
      chipsA1[0].nextElementSibling === chipsA1[1] &&
      chipsA1[1].getAttribute('class') !== 'chip';
    const qtypeOk = resB1 === qB1.grade && !!sB1.querySelector('.qtype') &&
      sB1.querySelector('.qtype').textContent === uiT('ui.folds.essay-qtype', resB1);
    const noEssayChip = chipsB1.every((n) => n.textContent !== uiT('ui.folds.marks-chip', resB1));
    if (panelOf() && panelOf().hidden) { document.getElementById('bar-settings').click(); await settle(); }
    if (foldsOf().length && !foldsOf()[0].open)
      { foldsOf()[0].querySelector(':scope > summary').click(); await settle(); }
    const f0 = foldsOf()[0] || null;
    const inFold = !!f0 && !!rowOf('marksFromTextSaq') && !!rowOf('marksSaqDefault') &&
      f0.contains(rowOf('marksFromTextSaq')) && f0.contains(rowOf('marksSaqDefault'));
    const saqOff = await flipCheck('marksFromTextSaq', false);
    const defTen = await setNum('marksSaqDefault', 10);
    await settle(); await settle();
    const qB1f = byid('B1', 'essay');
    const chipFlip = !!summaryOf('B1') &&
      summaryOf('B1').querySelector('.qtype').textContent === uiT('ui.folds.essay-qtype', 10) &&
      qB1f.grade === 5 && resolvedDisplayMarks(qB1f) === 10;
    const saqBack = await flipCheck('marksFromTextSaq', true);
    const defZero = await setNum('marksSaqDefault', 0);
    await settle(); await settle();
    const qB1r = byid('B1', 'essay');
    const chipBack = !!summaryOf('B1') &&
      summaryOf('B1').querySelector('.qtype').textContent ===
        uiT('ui.folds.essay-qtype', resolvedDisplayMarks(qB1r)) &&
      resolvedDisplayMarks(qB1r) === 5;
    const gridHome = SETTINGS.marksFromTextSaq === true && SETTINGS.marksSaqDefault === 0 &&
      SETTINGS.marksFromTextMcq === false && SETTINGS.marksMcqDefault === 1;
    assert('v4f-marks-display: (c) the fold summary reads the same ladder \u2014 every MCQ summary carries ONE marks chip right after the snippet and before the style chip (the box\u2019s own resolved reading \u2014 the v4g provenance amendment re-voiced this chip: it now PAINTS the source rung through the standing families, and the essay\u2019s qtype voice sits AFTER the snippet on both types; this row\u2019s order + agreement law held byte-for-byte under the amendment\u2019s disclosed wedges), essays keep exactly ONE qtype chip and never a second marks chip, and the quartet\u2019s real-DOM flip (marksFromTextSaq OFF, marksSaqDefault 10) turns the essay chip to the RESOLVER\u2019s 10 while the parse-time grade stays 5 \u2014 the stale feed this round retired \u2014 the round-trip home restoring the DEFAULT byte-line and the grid',
      chipOrderOk && qtypeOk && noEssayChip && inFold && saqOff && defTen &&
        chipFlip && saqBack && defZero && chipBack && gridHome,
      JSON.stringify({ chipOrderOk: chipOrderOk, qtypeOk: qtypeOk, noEssayChip: noEssayChip,
        inFold: inFold, saqOff: saqOff, defTen: defTen, chipFlip: chipFlip,
        saqBack: saqBack, defZero: defZero, chipBack: chipBack, gridHome: gridHome }));
    /* ---- (d) the byte-holds under the display: ONE typed commit through
     * the unchanged 'change' handler lands the v4e lane (entry marks,
     * sessionMarks, the resolved 7, the writer readback) and the K-edge
     * tuple stays byte-frozen - the display round moves nothing. */
    const qB1d = byid('B1', 'essay');
    const tupleBefore = [qB1d.text, FLAGS(qB1d), qB1d.markingStyle].join('|');
    const inpD = inputOf('B1');
    inpD.value = '7'; fire(inpD, 'change'); await settle(); await settle();
    const qB1s = byid('B1', 'essay');
    const eB1 = SESSION_EDITS.get(name + '#B1');
    const tupleAfter = [qB1s.text, FLAGS(qB1s), qB1s.markingStyle].join('|');
    const xml = buildMoodleXml(live());
    const validXml = !validateMoodleXml(xml);
    let dgB1 = null;
    for (const qel of Array.from(parseXml(xml, 'v4f-readback').getElementsByTagName('question'))) {
      const nameEl = qel.getElementsByTagName('name')[0];
      if (!nameEl) continue;   /* the writer's inline category banners */
      if (nameEl.getElementsByTagName('text')[0].textContent ===
        ((live().meta && live().meta.moduleCode ? live().meta.moduleCode + '-' : '') + qB1s.name))
        dgB1 = qel.getElementsByTagName('defaultgrade')[0].textContent;
    }
    const laneOk = !!eB1 && eB1.marks === 7 && qB1s.sessionMarks === 7 &&
      resolvedDisplayMarks(qB1s) === 7 && validXml && dgB1 === '7.0000000' &&
      tupleBefore === tupleAfter;
    assert('v4f-marks-display: (d) the write lane under the display stays byte-frozen \u2014 ONE typed 7 through the unchanged change handler lands the v4e manual-walk lane (the edit entry\u2019s marks, q.sessionMarks, the resolved 7) and the standing writer\u2019s readback defaultgrade 7.0000000, while the K-edge tuple (text + flag codes + marking style) is byte-identical before and after \u2014 the display round moves nothing underneath',
      laneOk,
      JSON.stringify({ entry: eB1 ? eB1.marks : null, session: qB1s.sessionMarks,
        dg: dgB1, valid: validXml, tupleHeld: tupleBefore === tupleAfter }));
  } finally {
    /* the settings home: fold the part-folds back, close the dropdown */
    const folds = foldsOf();
    for (const f of folds) if (f.open) f.open = false;
    const pnl = panelOf(), tg = document.getElementById('bar-settings');
    if (pnl && tg && pnl.hidden === false) tg.click();
    for (const k of Array.from(ADDED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    EDITING_ON.delete(name);
    for (const d of Array.from(document.querySelectorAll('dialog.recovery'))) d.remove();
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/** v6 (Round VI part 1, 5 Dec): the theme trio row \u2014 light is the
 *  DEFAULT; dark and auto live behind ONE icon-only bar item. Runs
 *  LAST in this battery, so every earlier row computed under the
 *  light default. Every drive is the real path: real button clicks,
 *  the real singleton toast host, the live resolver and the page\u2019s
 *  own re-bind door (initUiTheme \u2014 the Chromium fact, spiked live:
 *  window.matchMedia mints a fresh MediaQueryList per call, so a
 *  boot-captured object is unreachable and the stand-in drive
 *  re-binds the ONE listener through the house\u2019s own boot seam).
 *  The freeze trio (i18n/completeness, u7/about-fa, u8/addcolour)
 *  sits OUTSIDE the (d) neighbour sweep on purpose: its two-state
 *  law (red under the stale pin at first-red, green once the
 *  minted pin lands) is witnessed at draw level, never here. The
 *  finally restores the media seam, re-binds the real media and
 *  cycles the state home to LIGHT with the belt restated in step. */
async function checkV6ThemeAuto(paper, assert) {
  const probe = document.createElement('div');
  document.body.append(probe);
  const resolveColor = (val) => { probe.style.color = val;
    return getComputedStyle(probe).color; };
  const lum = (c) => {
    const m = c.match(/\((\d+),\s*(\d+),\s*(\d+)/);
    const lin = (v) => { v = v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    return .2126 * lin(+m[1]) + .7152 * lin(+m[2]) + .0722 * lin(+m[3]);
  };
  const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
  const savedDflt = JSON.stringify(DEFAULT_SETTINGS);
  const savedMatchMedia = window.matchMedia;
  const root = document.documentElement;
  const btn = document.getElementById('bar-theme');
  const realq = savedMatchMedia.call(window, '(prefers-color-scheme: dark)');
  const realResolve = () => realq.matches ? 'dark' : 'light';
  const labelOf = (state) => uiT('ui.theme.label', uiT('ui.theme.state.' + state));
  const DARK = { 'var(--bg)': 'rgb(15, 22, 34)', 'var(--card)': 'rgb(26, 37, 50)',
    'var(--ink)': 'rgb(232, 238, 246)', 'var(--muted)': 'rgb(164, 179, 198)',
    'var(--line)': 'rgb(54, 69, 90)', 'var(--ok)': 'rgb(134, 217, 166)',
    'var(--okbg)': 'rgb(18, 41, 28)', 'var(--bad)': 'rgb(240, 168, 160)',
    'var(--badbg)': 'rgb(58, 26, 23)', 'var(--warn)': 'rgb(230, 196, 106)',
    'var(--warnbg)': 'rgb(58, 44, 16)',
    /* v4g amendment (pre-authorised, disclose-first, never weakened): the
     *  dark editor trio joins the enumeration \u2014 the v4g pair re-pointed
     *  at the standing aliases, read through the same computed-style
     *  road. */
    'var(--editink)': 'rgb(232, 238, 246)', 'var(--editbg)': 'rgb(15, 22, 34)',
    'var(--edline)': 'rgb(54, 69, 90)',
    /* v4h amendment (pre-authorised, extend-never-weaken): the guardbox
     *  pair joins the same road \u2014 the v4h hoists alias the standing
     *  warn family under dark, so both compute to the aliases' values. */
    'var(--guardbg)': 'rgb(58, 44, 16)', 'var(--guardline)': 'rgb(230, 196, 106)' };
  const LIGHT = { 'var(--bg)': 'rgb(244, 247, 250)', 'var(--card)': 'rgb(255, 255, 255)',
    'var(--ink)': 'rgb(21, 32, 43)', 'var(--muted)': 'rgb(91, 107, 124)',
    'var(--line)': 'rgb(215, 222, 230)', 'var(--ok)': 'rgb(10, 125, 51)',
    'var(--okbg)': 'rgb(230, 246, 236)', 'var(--bad)': 'rgb(179, 38, 30)',
    'var(--badbg)': 'rgb(252, 236, 235)', 'var(--warn)': 'rgb(138, 90, 0)',
    'var(--warnbg)': 'rgb(253, 243, 223)',
    'var(--editink)': 'rgb(36, 67, 92)', 'var(--editbg)': 'rgb(251, 253, 255)',
    'var(--edline)': 'rgba(0, 0, 0, 0.3)',
    /* v4h: the guardbox pair's own hoisted light literals \u2014 the byte-
     *  held #fdf3df / #e8d9a0 that light always computed. */
    'var(--guardbg)': 'rgb(253, 243, 223)', 'var(--guardline)': 'rgb(232, 217, 160)' };
  const TRIO = ['i18n/completeness', 'u7/about-fa', 'u8/addcolour'];
  try {
    /* ---- (a) the mount + the real-click cycle: the slot, the
     *  icon-only belt, the singleton toast following every step. */
    const pic = btn ? btn.querySelector('span.pic') : null;
    const mountOk = !!btn && btn.tagName === 'BUTTON' && btn.classList.contains('bar-item') &&
      btn.previousElementSibling && btn.previousElementSibling.id === 'bar-broom' &&
      btn.nextElementSibling && btn.nextElementSibling.id === 'bar-donate' &&
      !!pic && pic.textContent === '\uD83C\uDF13' && !btn.querySelector('.lbl') &&
      uiThemeState === 'light' && root.getAttribute('data-theme') === 'light' &&
      btn.getAttribute('aria-label') === labelOf('light');
    btn.click();
    const darkOk = uiThemeState === 'dark' && root.getAttribute('data-theme') === 'dark' &&
      btn.getAttribute('aria-label') === labelOf('dark');
    const to1 = document.getElementById('app-toast');
    const hostSingleton = !!to1 && to1.getAttribute('role') === 'status' &&
      !to1.hidden && to1.textContent === labelOf('dark') && appToastHost() === to1;
    btn.click();
    const bootAuto = realResolve();
    const autoOk = uiThemeState === 'auto' &&
      root.getAttribute('data-theme') === bootAuto &&
      btn.getAttribute('aria-label') === labelOf('auto');
    const autoToastOk = appToastHost() === to1 && !to1.hidden &&
      to1.textContent === labelOf('auto');
    btn.click();
    const broom = document.getElementById('bar-broom');
    const lightOk = uiThemeState === 'light' && root.getAttribute('data-theme') === 'light' &&
      btn.getAttribute('aria-label') === labelOf('light') &&
      (!broom || broom.getAttribute('aria-pressed') === 'false');
    assert('v6-theme-auto: (a) the mount + the trio cycle drive the real path \u2014 ONE icon-only bar-item in the standing slot (broom \u2192 theme \u2192 Donate, the LAST anchor untouched; no .lbl span; the standing emoji pict), the aria-label belt restating the CURRENT state at boot light, and three real clicks walking dark \u2192 auto \u2192 light with html data-theme, the belt and the standing #app-toast singleton (role=status, never a dialog, ONE host for the whole app) following every step, auto resolving through the LIVE media (the host\u2019s real scheme, robust both ways), and the broom\u2019s own chrome untouched',
      mountOk && darkOk && hostSingleton && autoOk && autoToastOk && lightOk,
      JSON.stringify({ mountOk: mountOk, darkOk: darkOk, hostSingleton: hostSingleton,
        autoOk: autoOk, autoToastOk: autoToastOk, lightOk: lightOk,
        bootResolved: bootAuto }));
    /* ---- (b) the dark road through the computed style: every token
     *  the scoped block re-values resolves to its dark literal, every
     *  re-valued TEXT pair clears 4.5:1, the primary pair is
     *  byte-held, and the round trip home computes today's exact
     *  light values \u2014 the token pass, never a restyle. */
    btn.click();   /* light \u2192 dark */
    const tDark = {};
    let darkByteOk = root.getAttribute('data-theme') === 'dark';
    for (const k of Object.keys(DARK)) {
      tDark[k] = resolveColor(k);
      if (tDark[k] !== DARK[k]) darkByteOk = false;
    }
    const primDark = resolveColor('var(--primary)');
    const primHeldDark = primDark === 'rgb(44, 111, 177)';
    const rr = {
      inkBg: ratio(tDark['var(--ink)'], tDark['var(--bg)']),
      inkCard: ratio(tDark['var(--ink)'], tDark['var(--card)']),
      mutedBg: ratio(tDark['var(--muted)'], tDark['var(--bg)']),
      mutedCard: ratio(tDark['var(--muted)'], tDark['var(--card)']),
      ok: ratio(tDark['var(--ok)'], tDark['var(--okbg)']),
      bad: ratio(tDark['var(--bad)'], tDark['var(--badbg)']),
      warn: ratio(tDark['var(--warn)'], tDark['var(--warnbg)']),
      editInkBg: ratio(tDark['var(--editink)'], tDark['var(--editbg)']),
      editInkCard: ratio(tDark['var(--editink)'], tDark['var(--card)']),
      guardText: ratio(tDark['var(--ink)'], tDark['var(--guardbg)']),
    };
    const contrastOk = Object.keys(rr).every((k) => rr[k] >= 4.5);
    const editSeven = rr.editInkBg >= 7 && rr.editInkCard >= 7;
    const guardSeven = rr.guardText >= 7;   /* v4h: the guardbox text pair */
    btn.click();   /* dark \u2192 auto */
    btn.click();   /* auto \u2192 light */
    let lightBackOk = uiThemeState === 'light' && root.getAttribute('data-theme') === 'light';
    for (const k of Object.keys(LIGHT)) {
      if (resolveColor(k) !== LIGHT[k]) lightBackOk = false;
    }
    assert('v6-theme-auto: (b) the dark valuation computes \u2014 under ONE real click to dark every token the scoped block re-values resolves to its dark literal (bg/card/ink/muted/line + the ok/bad/warn chip pairs), every re-valued TEXT pair clears 4.5:1 (ink/bg, ink/card, muted on bg + card, the three chip pairs), the --primary pair stays byte-held in both modes, and the round trip home (auto \u2192 light) computes back to TODAY\u2019S exact resolved light values \u2014 the attribute alone moved, the tokens did the painting \u2014 and (the v4g amendment\u2019s own extension, never weakened) the dark editor trio rides the same road: editink resolves to the dark ink alias with BOTH text pairs clear of 7:1 (on editbg and on the editbar\u2019s own card field), edline resolves to the dark line alias, and the light round trip computes back to the trio\u2019s own hoisted light literals (the byte-held #24435c / #fbfdff / rgba(0,0,0,.3)) \u2014 the editor pair differs only under dark \u2014 and (the v4h amendment\u2019s own third extension, extend-never-weaken) the guardbox pair rides the same road: guardbg resolves under dark to the standing warnbg alias value, the guardbox\u2019s own text pair (the inherited dark ink on guardbg) clears 7:1, guardline resolves to the warn alias, and the light round trip computes back to the pair\u2019s own hoisted light literals (the byte-held #fdf3df / #e8d9a0) \u2014 the guard look differs only under dark',
      darkByteOk && contrastOk && primHeldDark && lightBackOk && editSeven && guardSeven,
      JSON.stringify({ darkByteOk: darkByteOk, contrastOk: contrastOk,
        primHeldDark: primHeldDark, lightBackOk: lightBackOk, editSeven: editSeven,
        guardSeven: guardSeven, ratios: rr,
        lineDark: tDark['var(--line)'], primDark: primDark }));
    /* ---- (c) the auto road: the live resolver + the ONE listener,
     *  driven through the house\u2019s own re-bind door on an in-row
     *  matchMedia stand-in (read: the patched factory; write:
     *  dispatched change events through the re-bound listener),
     *  never a reload. */
    btn.click();   /* light \u2192 dark */
    btn.click();   /* dark \u2192 auto */
    const autoBoot = uiThemeState === 'auto' &&
      root.getAttribute('data-theme') === realResolve();
    const standIn = Object.assign(new EventTarget(),
      { media: '(prefers-color-scheme: dark)', matches: false });
    window.matchMedia = function (q) { return standIn; };
    initUiTheme();   /* the page\u2019s own re-bind door: the real listener leaves, the stand-in binds */
    const seamBound = uiThemeMediaQ === standIn;
    standIn.matches = true;
    standIn.dispatchEvent(new MediaQueryListEvent('change', { media: '(prefers-color-scheme: dark)', matches: true }));
    const evDark = root.getAttribute('data-theme') === 'dark';
    standIn.matches = false;
    standIn.dispatchEvent(new MediaQueryListEvent('change', { media: '(prefers-color-scheme: dark)', matches: false }));
    const evLight = root.getAttribute('data-theme') === 'light';
    window.matchMedia = savedMatchMedia;
    initUiTheme();   /* bind home: a fresh REAL MediaQueryList */
    const homeBound = !!uiThemeMediaQ && uiThemeMediaQ !== standIn;
    const resolvedHome = root.getAttribute('data-theme') === realResolve();
    const beforeLate = root.getAttribute('data-theme');
    standIn.matches = true;
    standIn.dispatchEvent(new MediaQueryListEvent('change', { media: '(prefers-color-scheme: dark)', matches: true }));
    const lateNoOp = root.getAttribute('data-theme') === beforeLate;
    assert('v6-theme-auto: (c) auto resolves LIVE and a media flip re-resolves without any reload \u2014 under auto the attribute equals the real media\u2019s reading (the host\u2019s own scheme, robust both ways), then the disclosed in-row matchMedia stand-in re-binds through the page\u2019s OWN initUiTheme door (ONE live listener at every instant; the spiked Chromium fact: window.matchMedia mints a fresh MediaQueryList per call, so the stand-in must re-bind the seam rather than dispatch at a boot-captured object), the dispatched change events flip the resolved theme dark \u2192 light through the LIVE resolver reading the patched factory, the restored factory re-binds the REAL media and re-resolves it, and a late stand-in dispatch moves NOTHING \u2014 the listener stack never grows',
      autoBoot && seamBound && evDark && evLight && homeBound && resolvedHome && lateNoOp,
      JSON.stringify({ autoBoot: autoBoot, seamBound: seamBound, evDark: evDark,
        evLight: evLight, homeBound: homeBound, resolvedHome: resolvedHome,
        lateNoOp: lateNoOp, realResolved: realResolve() }));
    /* ---- (d) the byte-holds: the theme round moves no neighbour.
     *  AMENDED AT FIRST-RED (6 Dec): v5/broom-clean's own standing
     *  green (c) sweep (its clause's law: the cards host back to
     *  empty space) wipes the record host mid-battery BEFORE this
     *  tail-registered row runs, so no full earlier-record census
     *  can exist here; (d) reads the SURVIVORS - every record card
     *  rendered after the broom's sweep (v5's own, then v4f's: the
     *  bar seam neighbour and the amendment predecessor, the two
     *  surfaces this round touches most), each green in the REAL
     *  DOM. The earlier-record census - everything outside the
     *  DISCLOSED stale-pin trio green, v2/settings-gear 15/15
     *  included - is witnessed at DRAW LEVEL: the settled aggregate
     *  and the gate's rowdiff, never re-asserted here. */
    const dfltHold = JSON.stringify(DEFAULT_SETTINGS) === savedDflt;
    const HEAD = 'Self-test \u00B7 ';
    const survivors = Array.from(document.querySelectorAll('#cards > section.card'))
      .filter((c) => { const h = c.querySelector('h3');
        return !!h && h.textContent.indexOf(HEAD) === 0; })
      .map((c) => { const v = c.querySelector('.stresult');
        return { name: c.querySelector('h3').textContent.slice(HEAD.length),
          text: v ? v.textContent : '',
          green: !!v && v.textContent.indexOf('PASS \u2014 ') >= 0 &&
            v.textContent.indexOf('FAIL') < 0 }; });
    const v4fGreen = survivors.some((s) => s.name === 'v4f/marks-display' &&
      s.green && s.text.indexOf('PASS \u2014 4/4 assertions') >= 0);
    const v5Green = survivors.some((s) => s.name === 'v5/broom-clean' &&
      s.green && s.text.indexOf('PASS \u2014 4/4 assertions') >= 0);
    const survivorsGreen = survivors.length >= 2 &&
      survivors.every((s) => s.green || TRIO.indexOf(s.name) >= 0);
    assert('v6-theme-auto: (d) the byte-holds read the SURVIVORS \u2014 v5/broom-clean\u2019s own standing sweep clears the record host mid-battery (its (c) clause\u2019s law, never this round\u2019s doing), so this tail row reads what still stands in the REAL DOM: v4f/marks-display\u2019s record at 4/4 and v5/broom-clean\u2019s own record at 4/4 (the amendment predecessor and the bar seam neighbour), every SURVIVING record card outside the DISCLOSED freeze trio green, and DEFAULT_SETTINGS byte-identical through the whole row; the full earlier-record census (the trio aside, v2/settings-gear 15/15 included) is witnessed at DRAW LEVEL \u2014 the settled aggregate plus the gate\u2019s rowdiff against the v4f captures \u2014 the theme moves no settings, no exports, no neighbouring surface',
      dfltHold && v4fGreen && v5Green && survivorsGreen,
      JSON.stringify({ dfltHold: dfltHold, v4fGreen: v4fGreen, v5Green: v5Green,
        survivorsGreen: survivorsGreen, survivors: survivors }));
  } finally {
    probe.remove();
    /* the seam first: the real media always back, then the page's
     * own door re-binds it (idempotent re-bind, never a stack). */
    if (window.matchMedia !== savedMatchMedia) window.matchMedia = savedMatchMedia;
    initUiTheme();
    /* the exit law: the page always leaves LIGHT, the belt in step. */
    let guard = 0;
    while (uiThemeState !== 'light' && guard < 4) {
      const b = document.getElementById('bar-theme');
      if (!b) break;
      b.click();
      guard++;
    }
    if (uiThemeState !== 'light') { uiThemeState = 'light'; applyUiTheme(); }
    const b = document.getElementById('bar-theme');
    if (b) b.setAttribute('aria-label', uiT('ui.theme.label',
      uiT('ui.theme.state.' + uiThemeState)));
    if (typeof dismissAppToast === 'function') dismissAppToast();
  }
}

/** v4g (Round V part 9, 6 Dec \u2014 the marks-provenance voices): the
 *  summary's marks voice paints the rung that PRODUCED the displayed
 *  value; ONE canonical order on both types (qname -> [grip in edit
 *  mode] -> snippet -> THE MARKS VOICE -> the standing chips), ONE
 *  shared rung decision (resolvedMarksSource, 12-ui's display-side
 *  mirror of 09's byte-frozen ladder) wiring BOTH voices through the
 *  standing families: text -> ok, default -> warn + the ONE dashed
 *  cue + the title/aria restatement (ui.folds.marks-assumed, the
 *  round's ONE new fn per culture), manual -> manual. The texts stay
 *  byte-identical; essays never gain a second marks voice; the
 *  parser's own standing flag chips sit untouched beside the new
 *  paint. checkV4gMarksProvenance keeps the v4d..v6 staging laws (a
 *  real autoadmit card, editing on through the store, honest
 *  quartet flips through the real panel, a finally that restores
 *  every store row it touched, the staged V4G-GAP flag code popped
 *  in-row with a finally belt). Registers on the AUTOADMIT fixture,
 *  LAST in the battery; world B runs it too. */
async function checkV4gMarksProvenance(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['autoadmit']],
    FIXTURE_PINS['autoadmit'].path.split('/').pop());
  const fire = (n, t) => n.dispatchEvent(new Event(t, { bubbles: t === 'input' }));
  const settle = () => new Promise((r) => setTimeout(r, 40));
  const stamp = (p) => { for (const q of p.questions)
    (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; }); };
  const panelOf = () => $('#settings');
  const foldsOf = () => { const s = panelOf();
    return s ? Array.from(s.querySelectorAll('.panel-body > details.part-fold')) : []; };
  const rowOf = (key) => { const s = panelOf(); if (!s) return null;
    return Array.from(s.querySelectorAll('label.ctl'))
      .find((l) => l.textContent.indexOf(SETTING_LABELS[key]) >= 0) || null; };
  const flipCheck = async (key, wantOn) => {
    const row = rowOf(key); const cb = row ? row.querySelector('input[type=checkbox]') : null;
    if (cb && cb.checked !== wantOn) { cb.click(); await settle(); }
    return !!(row && cb && cb.checked === wantOn);
  };
  const setNum = async (key, want) => {
    const row = rowOf(key); const inp = row ? row.querySelector('input[type=number]') : null;
    if (inp) { inp.value = String(want); fire(inp, 'change'); await settle(); }
    return SETTINGS[key] === want;
  };
  const paper0 = paper;   /* the runner's parse, live until the first flip re-parse */
  const entry = () => PAPERS.find((e) => e.file === file);
  const live = () => { const e = entry(); return e && e.paper ? e.paper : paper0; };
  const cardEl = () => { const e = entry(); return e && e.cardEl ? e.cardEl : null; };
  const byid = (id, type) => live().questions.find((q) => q.id === id && (!type || q.type === type));
  const inputOf = (qid) => { const c = cardEl(); return c
    ? c.querySelector('details.q[data-qid="' + qid + '"] .editbar input.marks-input') : null; };
  const summaryOf = (qid) => { const c = cardEl(); const f = c
    ? c.querySelector('details.q[data-qid="' + qid + '"]') : null;
    return f ? f.querySelector('summary') : null; };
  const voiceOf = (qid) => { const s = summaryOf(qid); return s ? s.querySelector('.mkv') : null; };
  const familyOf = (rung) => rung === 'text' ? 'ok' : rung === 'default' ? 'warn' : 'manual';
  const totalNumber = () => { const c = cardEl(); const t = c ? c.querySelector('.marks-total') : null;
    return t ? Number(String(t.textContent).trim().split(/\s+/).pop()) : NaN; };
  const QIDS = ['A1', 'A2', 'A3', 'A7', 'B1', 'B2', 'B3'];
  try {
    stamp(paper);
    FILES.push(file);
    PAPERS.push({ file, paper, freshParse: true });
    renderAllCards();
    EDITING_ON.add(name);
    renderAllCards();
    await settle(); await settle();
    const startXmlSha = sha256Text(buildMoodleXml(live()));
    const startDflt = JSON.stringify(DEFAULT_SETTINGS);
    /* ---- (a) the quartet: the helper names the resolver's producing
     *  rung across every real flip, each being mirrored per-house. */
    const cellRun = async (saqOn, mcqOn) => {
      const saqOk = await flipCheck('marksFromTextSaq', saqOn);
      const mcqOk = await flipCheck('marksFromTextMcq', mcqOn);
      await settle(); await settle();
      let ok = saqOk && mcqOk; let kedge = 0; let seen = 0;
      for (const id of QIDS) {
        const q = byid(id);
        if (!q) { ok = false; continue; }
        const gate = q.type === 'multichoice' ? mcqOn : saqOn;
        const hasRun = hasMarksRun(q.text);
        let mirror = 'default';
        let product = q.type === 'multichoice' ? SETTINGS.marksMcqDefault : SETTINGS.marksSaqDefault;
        if (typeof q.sessionMarks === 'number' && Number.isFinite(q.sessionMarks)) {
          mirror = 'manual'; product = q.sessionMarks;
        } else if (gate && hasRun) {
          mirror = 'text';
          product = q.type === 'multichoice' ? sumMarks([q.text]) : (Number(q.grade) || 0);
        }
        if (!gate && hasRun) { kedge++; if (mirror === 'default') seen++; }
        if (resolvedMarksSource(q) !== mirror) ok = false;
        if (Math.round(resolvedQuestionMarks(q) * 1e7) / 1e7 !== Math.round(product * 1e7) / 1e7) ok = false;
      }
      return { ok: ok, kedge: kedge, seen: seen };
    };
    const cellHome = await cellRun(true, false);   /* the DEFAULT grid itself */
    const cellBoth = await cellRun(true, true);
    const cellSaqOff = await cellRun(false, true);
    const cellAllOff = await cellRun(false, false);
    const cellsOk = cellHome.ok && cellBoth.ok && cellSaqOff.ok && cellAllOff.ok &&
      cellHome.kedge === cellHome.seen && cellBoth.kedge === cellBoth.seen &&
      cellSaqOff.kedge === cellSaqOff.seen && cellAllOff.kedge === cellAllOff.seen;
    const essayWitness = cellSaqOff.seen >= 3 && cellAllOff.seen >= 3;   /* the essays carry runs */
    await flipCheck('marksFromTextSaq', true); await flipCheck('marksFromTextMcq', false);
    await settle(); await settle();
    const gridHomeA = SETTINGS.marksFromTextSaq === true && SETTINGS.marksSaqDefault === 0 &&
      SETTINGS.marksFromTextMcq === false && SETTINGS.marksMcqDefault === 1;
    assert('v4g-marks-provenance: (a) the rung is HONEST under every quartet flip \u2014 resolvedMarksSource names the rung that PRODUCED the displayed value (09\u2019s own ladder mirrored per being: the manual rung first, then the per-type text gate, else the per-type default) and resolvedQuestionMarks equals that rung\u2019s product in all four real cells (saqT x mcqT through the real panel, each flip re-parsing), the K-edge belt holds (a run a toggle gates out reads DEFAULT, never text \u2014 the essays guarantee the witnesses at the saq-off cells), and the grid restores home through the same real panel',
      cellsOk && essayWitness && gridHomeA,
      JSON.stringify({ cells: [cellHome, cellBoth, cellSaqOff, cellAllOff],
        essayWitness: essayWitness, gridHomeA: gridHomeA }));
    /* ---- (b) the MCQ voice: default paint + cue + restatement, the
     *  gap law, the flip agreement, the typed-manual repaint + total. */
    const sA1 = summaryOf('A1'), qA1 = byid('A1', 'multichoice');
    const vA1 = voiceOf('A1');
    const nmA1 = sA1 ? sA1.querySelector('.qname') : null;
    const snA1 = sA1 ? sA1.querySelector('.note') : null;
    const resA1 = resolvedDisplayMarks(qA1);
    const assumeA1 = uiT('ui.folds.marks-assumed', resA1);
    const chipHome = !!vA1 && vA1.className === 'chip warn mkv' &&
      vA1.textContent === uiT('ui.folds.marks-chip', resA1) &&
      vA1.previousElementSibling === snA1 &&
      getComputedStyle(vA1).borderStyle === 'dashed';
    const cueRestated = !!vA1 && vA1.title === assumeA1 &&
      vA1.getAttribute('aria-label') === assumeA1;
    const gapName = (!!nmA1 && !!snA1) ?
      snA1.getBoundingClientRect().left - nmA1.getBoundingClientRect().right : -1;
    const gapSnip = (!!snA1 && !!vA1) ?
      vA1.getBoundingClientRect().left - snA1.getBoundingClientRect().right : -1;
    if (panelOf() && panelOf().hidden) { document.getElementById('bar-settings').click(); await settle(); }
    if (foldsOf().length && !foldsOf()[0].open)
      { foldsOf()[0].querySelector(':scope > summary').click(); await settle(); }
    const mcqOnOk = await flipCheck('marksFromTextMcq', true);
    await settle(); await settle();
    const qA1f = byid('A1', 'multichoice'), vA1f = voiceOf('A1');
    const agreeF = !!vA1f && vA1f.className ===
      'chip ' + familyOf(resolvedMarksSource(qA1f)) + ' mkv' &&
      vA1f.textContent === uiT('ui.folds.marks-chip', resolvedDisplayMarks(qA1f));
    await flipCheck('marksFromTextMcq', false);
    await settle(); await settle();
    const totalHome = totalNumber();
    const inpA1 = inputOf('A1');
    if (inpA1) { inpA1.value = '7'; fire(inpA1, 'change'); }
    await settle(); await settle();
    const qA1m = byid('A1', 'multichoice'), vA1m = voiceOf('A1');
    const manualOk = !!qA1m && qA1m.sessionMarks === 7 && !!vA1m &&
      vA1m.className === 'chip manual mkv' && !vA1m.title &&
      vA1m.getAttribute('aria-label') === null &&
      vA1m.textContent === uiT('ui.folds.marks-chip', 7) &&
      getComputedStyle(vA1m).borderStyle === 'none' &&
      totalNumber() === totalHome + 6;
    const killA1 = inputOf('A1');
    if (killA1) { killA1.value = ''; fire(killA1, 'change'); }
    await settle(); await settle();
    const qA1k = byid('A1', 'multichoice'), vA1k = voiceOf('A1');
    const homeBack = !!qA1k && !('sessionMarks' in qA1k) && !!vA1k &&
      vA1k.className === 'chip warn mkv' && totalNumber() === totalHome &&
      vA1k.title === uiT('ui.folds.marks-assumed', resolvedDisplayMarks(qA1k));
    assert('v4g-marks-provenance: (b) the MCQ voice PAINTS its rung and the gaps are LAW \u2014 at the DEFAULT grid the marks chip reads the standing warn family with the ONE dashed cue + the title/aria restatement (ui.folds.marks-assumed), the (N marks) text byte-identical, the canonical position right after the snippet, and the two flow-native gaps (qname\u2192snippet, snippet\u2192voice) at or over 4px computed; flipping marksFromTextMcq ON through the real panel keeps the chip in AGREEMENT with the helper whatever the stem carries; a typed 7 commits through the byte-frozen change lane to the manual family (cue and restatement gone, text the resolved 7, the card total +6) and the blank kill restores the home warn voice and the total',
      chipHome && cueRestated && gapName >= 4 && gapSnip >= 4 && mcqOnOk && agreeF && manualOk && homeBack,
      JSON.stringify({ chipHome: chipHome, cueRestated: cueRestated, gapName: gapName,
        gapSnip: gapSnip, mcqOnOk: mcqOnOk, agreeF: agreeF, manualOk: manualOk,
        homeBack: homeBack, totalHome: totalHome }));
    /* ---- (c) the essay voice: position + paint + the flip's cue pair
     *  + the staged-flag gap witness (disclosed, popped in-row). */
    const sB1 = summaryOf('B1'), qB1 = byid('B1', 'essay');
    const vB1 = voiceOf('B1');
    const snB1 = sB1 ? sB1.querySelector('.note') : null;
    const voiceHome = !!vB1 && vB1.className === 'qtype ok mkv' &&
      vB1.previousElementSibling === snB1 &&
      vB1.textContent === uiT('ui.folds.essay-qtype', resolvedDisplayMarks(qB1)) &&
      getComputedStyle(vB1).borderStyle === 'none' && !vB1.title;
    const noMarksChipB1 = sB1 ? Array.from(sB1.querySelectorAll('.chip')).every((n) =>
      n.textContent !== uiT('ui.folds.marks-chip', resolvedDisplayMarks(qB1))) : false;
    const oneVoiceB1 = sB1 ? sB1.querySelectorAll('.mkv').length === 1 : false;
    const saqOffOk = await flipCheck('marksFromTextSaq', false);
    const defTenOk = await setNum('marksSaqDefault', 10);
    await settle(); await settle();
    const qB1f = byid('B1', 'essay'), vB1f = voiceOf('B1');
    const warnCue = !!vB1f && vB1f.className === 'qtype warn mkv' &&
      vB1f.textContent === uiT('ui.folds.essay-qtype', 10) &&
      getComputedStyle(vB1f).borderStyle === 'dashed' &&
      vB1f.title === uiT('ui.folds.marks-assumed', 10) &&
      vB1f.getAttribute('aria-label') === uiT('ui.folds.marks-assumed', 10);
    const saqBackOk = await flipCheck('marksFromTextSaq', true);
    const defZeroOk = await setNum('marksSaqDefault', 0);
    await settle(); await settle();
    const qB1r = byid('B1', 'essay'), vB1r = voiceOf('B1');
    const homeBackB1 = !!vB1r && vB1r.className === 'qtype ok mkv' &&
      vB1r.textContent === uiT('ui.folds.essay-qtype', resolvedDisplayMarks(qB1r));
    const staged = byid('B1', 'essay');
    staged.flags.push({ code: 'V4G-GAP' });
    scheduleRerender(live());
    await settle(); await settle();
    const sB1g = summaryOf('B1'), vB1g = voiceOf('B1');
    const flagRow = sB1g ? Array.from(sB1g.querySelectorAll('.chip'))
      .find((c) => c.textContent.indexOf('V4G-GAP') >= 0) : null;
    const flagAfter = !!sB1g && !!vB1g && !!flagRow &&
      vB1g.previousElementSibling === sB1g.querySelector('.note') &&
      (flagRow.getBoundingClientRect().left - vB1g.getBoundingClientRect().right >= 4);
    const voiceHeld = !!vB1g && vB1g.className === 'qtype ok mkv' &&
      sB1g.querySelectorAll('.mkv').length === 1;
    assert('v4g-marks-provenance: (c) the essay voice sits AFTER the snippet and paints the same rung map \u2014 the qtype text byte-identical, the ok family at home (ONE voice, no cue, never a second marks chip), the real-DOM quartet flip (marksFromTextSaq OFF, marksSaqDefault 10) turning it to the warn family with the dashed cue + the title/aria restatement of the RESOLVER\u2019S 10 (colour never alone), the round-trip home restoring the ok voice; the voice\u2192first-chip gap rides a DISCLOSED staged flag chip (the parser\u2019s own standing flag row carrying the V4G-GAP code, appended beside the voice through scheduleRerender) at or over 4px computed \u2014 the staged code dies in-row before the byte-hold reads, with a finally belt',
      voiceHome && noMarksChipB1 && oneVoiceB1 && saqOffOk && defTenOk && warnCue &&
        saqBackOk && defZeroOk && homeBackB1 && flagAfter && voiceHeld,
      JSON.stringify({ voiceHome: voiceHome, noMarksChipB1: noMarksChipB1,
        oneVoiceB1: oneVoiceB1, saqOffOk: saqOffOk, defTenOk: defTenOk, warnCue: warnCue,
        saqBackOk: saqBackOk, defZeroOk: defZeroOk, homeBackB1: homeBackB1,
        flagAfter: flagAfter, voiceHeld: voiceHeld }));
    const qB1p = byid('B1', 'essay');
    qB1p.flags = qB1p.flags.filter((f) => f.code !== 'V4G-GAP');
    scheduleRerender(live());
    await settle(); await settle();
    const sB1z = summaryOf('B1');
    const stagedGone = !!sB1z && !Array.from(sB1z.querySelectorAll('.chip'))
      .some((c) => c.textContent.indexOf('V4G-GAP') >= 0);
    /* ---- (d) the byte-holds: blank revert, grid home, staged code
     *  gone, the export snapshot equal, DEFAULT_SETTINGS untouched. */
    const qA1z = byid('A1', 'multichoice');
    const blankHeld = !!qA1z && !('sessionMarks' in qA1z);
    const gridHomeD = SETTINGS.marksFromTextSaq === true && SETTINGS.marksSaqDefault === 0 &&
      SETTINGS.marksFromTextMcq === false && SETTINGS.marksMcqDefault === 1;
    const endXmlSha = sha256Text(buildMoodleXml(live()));
    assert('v4g-marks-provenance: (d) the byte-holds \u2014 the typed mark of (b) is blank-reverted (no sessionMarks left), the settings grid is home (all four values through the real panel), the staged flag code of (c) is popped in-row before the read, and the export at DEFAULT is byte-equal through the whole row (sha256Text of the buildMoodleXml snapshot at start vs end) with DEFAULT_SETTINGS byte-identical; the neighbours\u2019 census (the v4f/v6 amendment wedges aside, v2/settings-gear included, the freeze trio at its two-state law) is witnessed at DRAW LEVEL \u2014 the settled aggregate plus the gate\u2019s rowdiff',
      blankHeld && gridHomeD && stagedGone && endXmlSha === startXmlSha &&
        JSON.stringify(DEFAULT_SETTINGS) === startDflt,
      JSON.stringify({ blankHeld: blankHeld, gridHomeD: gridHomeD, stagedGone: stagedGone,
        xmlHeld: endXmlSha === startXmlSha,
        dfltHold: JSON.stringify(DEFAULT_SETTINGS) === startDflt }));
  } finally {
    const folds = foldsOf();
    for (const f of folds) if (f.open) f.open = false;
    const pnl = panelOf(), tg = document.getElementById('bar-settings');
    if (pnl && tg && pnl.hidden === false) tg.click();
    for (const k of Array.from(ADDED_QUESTIONS.keys()))
      if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
    for (const k of Array.from(SESSION_EDITS.keys()))
      if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
    for (const k of Array.from(MANUAL_OVERRIDES.keys()))
      if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
    EDITING_ON.delete(name);
    const lp = live();
    if (lp && lp.questions) for (const q of lp.questions) {
      if (q.flags && q.flags.some((f) => f.code === 'V4G-GAP'))
        q.flags = q.flags.filter((f) => f.code !== 'V4G-GAP');
      if ('sessionMarks' in q) delete q.sessionMarks;
    }
    for (const d of Array.from(document.querySelectorAll('dialog.recovery'))) d.remove();
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/** v4h (Round V10, 6 Dec - the word-crop round): ONE checked setting,
 *  applyWordCrops (DEFAULT OFF), moves nothing until it is ON. 05
 *  records the a:srcRect facts (amendment (iv), 6 Dec: a:srcRect is
 *  the SIBLING of a:blip inside pic:blipFill, never a descendant of
 *  the blip; raw l/t/r/b in 100000ths, UNQUALIFIED attrs; an empty
 *  <a:srcRect/> carries null, so every uncropped picture byte-holds).
 *  The re-parse warms a per-paper crop cache
 *  (12-ui warmPictureCrops - the same election as the blob map,
 *  toggle-INDEPENDENT, so flipping the toggle re-renders with NO
 *  re-read), and ONE shared consult (02 pictureCropFor, the round's
 *  one runtime seam) gates BOTH consumers: the card preview image and
 *  the writer's <file> embed - NEVER the ZIP manifest or the student
 *  view (disclosed boundaries). The cropped copy re-encodes as PNG
 *  (the one lossless form a cut bitmap can travel in; a JPEG source
 *  grows, disclosed) and the picture NAME never moves, so every
 *  @@PLUGINFILE@@ reference holds byte-identical. checkV4hWordCrop,
 *  5 asserts (amendment (iv), 6 Dec: +1, the parse-axis probe),
 *  registers on the AUTOADMIT fixture, LAST in this battery
 *  (W1-only draws leave it dormant) - so the row stages its own
 *  row-built deterministic bitmap, flips the REAL panel row,
 *  re-stages post-flip (the v4g precedent), drives the amendment's
 *  real-parse probe (a:srcRect recorded from its SIBLING home in
 *  pic:blipFill, never from inside the blip), and dies in-row. */
async function checkV4hWordCrop(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['autoadmit']],
    FIXTURE_PINS['autoadmit'].path.split('/').pop());
  const settle = () => new Promise((r) => setTimeout(r, 40));
  const panelOf = () => $('#settings');
  const foldsOf = () => { const s = panelOf();
    return s ? Array.from(s.querySelectorAll('.panel-body > details.part-fold')) : []; };
  const rowOf = (key) => { const s = panelOf(); if (!s) return null;
    return Array.from(s.querySelectorAll('label.ctl'))
      .find((l) => l.textContent.indexOf(SETTING_LABELS[key]) >= 0) || null; };
  const flipCheck = async (key, wantOn) => {
    const row = rowOf(key); const cb = row ? row.querySelector('input[type=checkbox]') : null;
    if (cb && cb.checked !== wantOn) { cb.click(); await settle(); }
    return !!(row && cb && cb.checked === wantOn);
  };
  const openPanel = () => { const s = panelOf(); const tg = document.getElementById('bar-settings');
    if (s && s.hidden === true && tg) tg.click(); return !!s && s.hidden === false; };
  const paper0 = paper;   /* the runner's parse, live until the first flip re-parse */
  const entry = () => PAPERS.find((e) => e.file === file);
  const live = () => { const e = entry(); return e && e.paper ? e.paper : paper0; };
  const byid = (id, type) => live().questions.find((q) => q.id === id && (!type || q.type === type));
  /* the row-built deterministic source bitmap (130x80) and the facts
   *  that crop it exactly like Word would: the same fraction math the
   *  02 helper runs - round(W*frac/100000) per side. */
  const srcBmp = document.createElement('canvas');
  srcBmp.width = 130; srcBmp.height = 80;
  const sc = srcBmp.getContext('2d');
  sc.fillStyle = '#d8e8f4'; sc.fillRect(0, 0, 130, 80);
  sc.fillStyle = '#6d94c4'; sc.fillRect(0, 0, 65, 40);
  sc.fillStyle = '#33507a'; sc.fillRect(65, 40, 65, 40);
  sc.fillStyle = '#f2f7fc'; sc.fillRect(50, 26, 30, 28);
  const SRC_URL = srcBmp.toDataURL('image/png');
  const SRC_B64 = SRC_URL.slice(SRC_URL.indexOf(',') + 1);
  const FACTS = { l: 20000, t: 25000, r: 30000, b: 12500 };
  const CROP_W = (130 - Math.round(130 * FACTS.r / 100000)) - Math.round(130 * FACTS.l / 100000);
  const CROP_H = (80 - Math.round(80 * FACTS.b / 100000)) - Math.round(80 * FACTS.t / 100000);
  const cropEntry = () => ({ relId: 'rIdV4HA', name: 'v4h-crop.png', ext: 'png',
    mime: 'image/png', supported: true, base64: SRC_B64, width: 130, height: 80,
    srcRect: Object.assign({}, FACTS), alt: 'v4h crop' });
  const plainEntry = () => ({ relId: 'rIdV4HB', name: 'v4h-plain.png', ext: 'png',
    mime: 'image/png', supported: true, base64: SRC_B64, width: 130, height: 80,
    srcRect: null, alt: 'v4h plain' });
  const REF = '<img src="@@PLUGINFILE@@/v4h-crop.png" alt="v4h crop">';
  const REFP = '<img src="@@PLUGINFILE@@/v4h-plain.png" alt="v4h plain">';
  /* belt: every staged mutation is logged and reverted in the finally,
   *  so a red anywhere still leaves the model it found. */
  const mutLog = [];
  const stage = () => {
    const a1 = byid('A1', 'multichoice'); const b1 = byid('B1', 'essay');
    if (!a1 || !b1) return false;
    if (!mutLog.some((m) => m.q === a1)) mutLog.push({ q: a1, html: a1.html, len: (a1.files || []).length });
    else mutLog.some((m) => { if (m.q === a1) { m.html = a1.html; m.len = (a1.files || []).length; return true; } return false; });
    if (!mutLog.some((m) => m.q === b1)) mutLog.push({ q: b1, html: b1.html, len: (b1.files || []).length });
    else mutLog.some((m) => { if (m.q === b1) { m.html = b1.html; m.len = (b1.files || []).length; return true; } return false; });
    (a1.files = a1.files || []).push(cropEntry(), plainEntry());
    (b1.files = b1.files || []).push(cropEntry());
    a1.html = (a1.html || '') + REF + REFP;
    b1.html = (b1.html || '') + REF;
    return true;
  };
  const reweave = async () => {
    rebuildPaperBlobs(name, live());
    await warmPictureCrops(name, live(), REPARSE_EPOCH);
    renderAllCards();
    await settle();
  };
  const cardEl = () => { const e = entry(); return e && e.cardEl ? e.cardEl : null; };
  const imgsOf = (qid) => { const c = cardEl(); const f = c
    ? c.querySelector('details.q[data-qid="' + qid + '"]') : null;
    return f ? Array.from(f.querySelectorAll('.preview-rich img')) : []; };
  let CROP_B64 = null;   /* the K-edge truth: the warmed record's own base64 */
  try {
    FILES.push(file);
    PAPERS.push({ file, paper, freshParse: true });
    renderAllCards();
    await settle(); await settle();
    const startXmlSha = sha256Text(buildMoodleXml(live()));
    const startDflt = JSON.stringify(DEFAULT_SETTINGS);
    openPanel();
    /* ---- (a) DEFAULT inertness: the facts are on the model and the
     *  warm cache even COMPUTED the crop (toggle-independent by
     *  design), but the consult stays shut, so the export bytes and
     *  the preview markup are byte-identical with the facts on the
     *  staged set vs surgically OFF it. */
    const staged0 = stage();
    await reweave();
    const atDefault = SETTINGS.applyWordCrops === false;
    const rec0 = PICTURE_CROPS.get(name + '#v4h-crop.png');
    const prec0 = PICTURE_CROPS.get(name + '#v4h-plain.png');
    const wmOk = !!rec0 && rec0.why === 'cropped' && !!rec0.crop &&
      rec0.crop.mime === 'image/png' &&
      rec0.crop.width === CROP_W && rec0.crop.height === CROP_H &&
      rec0.crop.base64 !== SRC_B64 &&
      JSON.stringify(rec0.srcRect) === JSON.stringify(FACTS);
    const pwOk = !!prec0 && prec0.why === 'no-facts' && prec0.crop === null && prec0.srcRect === null;
    const shaFacts = sha256Text(buildMoodleXml(live()));
    const a1f = byid('A1').files.find((f) => f.name === 'v4h-crop.png');
    const b1f = byid('B1').files.find((f) => f.name === 'v4h-crop.png');
    const sF1 = a1f.srcRect, sF2 = b1f.srcRect;
    a1f.srcRect = null; b1f.srcRect = null;
    const shaNoFacts = sha256Text(buildMoodleXml(live()));
    a1f.srcRect = sF1; b1f.srcRect = sF2;
    const blobMap0 = PAPER_BLOBS.get(name) || new Map();
    const a1html0 = byid('A1').html;
    const pvIdent = previewMarkup(a1html0, blobMap0) === previewMarkup(a1html0, blobMap0, name);
    assert('v4h/word-crop: (a) DEFAULT inertness holds through the whole staged set \u2014 the toggle is OFF, so the export bytes are byte-identical whether the srcRect facts sit on the staged entries or are surgically removed (the sha256 snapshot of buildMoodleXml with facts vs without), the preview markup is byte-identical as the standing 2-arg call vs the fileName 3-arg call (the consult shuts at DEFAULT), and the warm cache is STILL computed toggle-independently: the cropped record names itself cropped with the EXACT fraction math (65x50 at l/t/r/b 20000/25000/30000/12500, PNG re-encode, bytes differing from the source bitmap), while the facts-free entry records no-facts with a null crop AND a null srcRect (the empty <a:srcRect/> shape)',
      staged0 && atDefault && wmOk && pwOk && pvIdent && shaFacts === shaNoFacts,
      JSON.stringify({ staged0: staged0, atDefault: atDefault, wmOk: wmOk, pwOk: pwOk,
        pvIdent: pvIdent, bytesHeld: shaFacts === shaNoFacts,
        rec: rec0 ? { why: rec0.why, w: rec0.crop && rec0.crop.width, h: rec0.crop && rec0.crop.height,
          facts: rec0.srcRect } : null,
        prec: prec0 ? { why: prec0.why, crop: !!prec0.crop, srcRect: prec0.srcRect } : null,
        cropW: CROP_W, cropH: CROP_H }));
    /* ---- (b) the REAL panel flip ON: the row's own label.ctl, a real
     *  change, the commit re-parse, the staging RE-APPLIED to the
     *  fresh parse (the v4g precedent) - the preview then serves the
     *  crop through the shared consult, dims exactly the fraction
     *  math, and the facts-free picture never moves. */
    const prePaper = live();
    const flipOn = await flipCheck('applyWordCrops', true);
    await settle(); await settle();
    const reparsed = live() !== prePaper && SETTINGS.applyWordCrops === true;
    const staged1 = stage();
    await reweave();
    const rec1 = PICTURE_CROPS.get(name + '#v4h-crop.png');
    CROP_B64 = rec1 && rec1.crop ? rec1.crop.base64 : null;
    const a1Imgs = imgsOf('A1'); const b1Imgs = imgsOf('B1');
    const a1crop = a1Imgs.find((im) => im.getAttribute('alt') === 'v4h crop') || null;
    const b1crop = b1Imgs.find((im) => im.getAttribute('alt') === 'v4h crop') || null;
    const plainImg = a1Imgs.find((im) => im.getAttribute('alt') === 'v4h plain') || null;
    let dims = 'no-img';
    if (a1crop) {
      try { await a1crop.decode(); dims = [a1crop.naturalWidth, a1crop.naturalHeight]; }
      catch (e) { dims = 'decode-fail'; }
    }
    const servedKo = !!a1crop && !!CROP_B64 &&
      a1crop.src === 'data:image/png;base64,' + CROP_B64;
    const plainKo = !!plainImg && plainImg.src.indexOf('blob:') === 0;
    assert('v4h/word-crop: (b) the ON render flips through the REAL panel row \u2014 the row\u2019s own label.ctl found by its minted SETTING_LABELS text, a real click, the commit re-parse (a FRESH paper object) \u2014 and the staging re-applied onto the fresh parse and rewarmed, the card preview then serves the CROP: the img src is the warmed record\u2019s own data-URI (the K-edge identity, byte-equal in the second question\u2019s preview too), the decoded natural dims are exactly the fraction math (65x50, round(W*frac/100000) per side), while the facts-free picture keeps its blob: URL (no crop ever served without facts), the whole road consult-only (no re-parse for the render)',
      flipOn && reparsed && staged1 && !!CROP_B64 && servedKo && plainKo &&
        Array.isArray(dims) && dims[0] === CROP_W && dims[1] === CROP_H &&
        !!b1crop && b1crop.src === a1crop.src,
      JSON.stringify({ flipOn: flipOn, reparsed: reparsed, staged1: staged1,
        cropRec: !!CROP_B64, servedKo: servedKo, plainKo: plainKo, dims: dims,
        b1SameSrc: !!b1crop && !!a1crop && b1crop.src === a1crop.src }));
    /* ---- (c) the writer embed: exactly the cropped entry swaps, the
     *  name never moves, the bytes-free picture rides its own bytes. */
    const xml = buildMoodleXml(live());
    const declRe = /<file name="([^"]+)" path="\/" encoding="base64">([^<]*)<\/file>/g;
    const cropDecls = []; const plainDecls = []; let mm;
    while ((mm = declRe.exec(xml))) {
      if (mm[1] === 'v4h-crop.png') cropDecls.push(mm[2]);
      else if (mm[1] === 'v4h-plain.png') plainDecls.push(mm[2]);
    }
    const refC = (xml.match(/@@PLUGINFILE@@\/v4h-crop\.png/g) || []).length;
    const refP = (xml.match(/@@PLUGINFILE@@\/v4h-plain\.png/g) || []).length;
    const cropSwapKo = cropDecls.length === 2 && refC === 2 &&
      cropDecls.every((b) => b === CROP_B64) && !!CROP_B64 && CROP_B64 !== SRC_B64 &&
      xml.indexOf('name="v4h-crop.png"') >= 0;
    const plainHeldKo = plainDecls.length === 1 && refP === 1 && plainDecls[0] === SRC_B64;
    const homeBack = await flipCheck('applyWordCrops', false);
    await settle(); await settle();
    assert('v4h/word-crop: (c) the writer embed rides the SAME consult \u2014 the exported <file> decls for the cropped name (ONE per referencing question, two questions, the D-20 one-entry-per-name law) carry the cropped re-encode BYTE-EQUAL to the preview\u2019s served record (the K-edge: the same warmed base64, never the 130x80 source bytes), the picture NAME stays exact in every decl and every @@PLUGINFILE@@ reference (never a byte moves in the refs), and the facts-free entry byte-holds its own staged bytes in its own decl; the settings round-trips home through the same real panel row',
      cropSwapKo && plainHeldKo && homeBack,
      JSON.stringify({ cropDecls: cropDecls.length, refC: refC,
        cropPayloadsHeld: cropDecls.every((b) => b === CROP_B64),
        sourceNever: !!CROP_B64 && cropDecls.every((b) => b !== SRC_B64),
        plainDecls: plainDecls.length, refP: refP,
        plainByteHeld: plainDecls.length > 0 && plainDecls[0] === SRC_B64,
        homeBack: homeBack }));
    /* ---- (d) the byte-holds: DEFAULT_SETTINGS verbatim, the drawer
     *  enumeration, the staging dead after the home re-parse, the
     *  export back at its standing bytes. */
    const dfltOk = JSON.stringify(DEFAULT_SETTINGS) === startDflt;
    const offOk = SETTINGS.applyWordCrops === false;
    openPanel();
    const wRow = rowOf('applyWordCrops');
    const wCb = wRow ? wRow.querySelector('input[type=checkbox]') : null;
    const wHint = wRow ? wRow.querySelector('span.hint') : null;
    const fLh = foldsOf();
    const wFold = fLh.find((f) => wRow && f.contains(wRow)) || null;
    let wAt = -1; let gAt = -1; let advAfter = -1;
    if (wFold && wRow) {
      const ctlsW = Array.from(wFold.querySelectorAll('label.ctl'));
      wAt = ctlsW.indexOf(wRow);
      const gRow = ctlsW.find((l) => SETTING_LABELS.exportGuard &&
        l.textContent.indexOf(SETTING_LABELS.exportGuard) >= 0) || null;
      gAt = gRow ? ctlsW.indexOf(gRow) : -1;
      /* born-red fix (same sibling layer as the v2 wedge, disclosed): the
       *  adv fold shares the row's own container inside the part-fold. */
      const kidsW = wRow.parentNode ? Array.from(wRow.parentNode.children) : [];
      const advW = kidsW.find((k) => k.classList && k.classList.contains('adv')) || null;
      advAfter = advW ? kidsW.indexOf(advW) - kidsW.indexOf(wRow) : -1;   /* > 0: row sits before the adv fold */
    }
    const enumOk = !!wRow && !!wCb && wCb.checked === false && !!(wHint &&
      wHint.textContent === uiT('ui.settings.applyWordCrops-hint')) &&
      fLh.length === 3 && fLh.indexOf(wFold) === 1 && wAt === gAt + 1 && advAfter > 0;
    const cacheDead = !Array.from(PICTURE_CROPS.keys())
      .some((k) => k.indexOf(name + '#v4h-') === 0);
    const imgsDead = !Array.from(document.querySelectorAll('#cards img'))
      .some((im) => im.getAttribute('alt') === 'v4h crop' || im.getAttribute('alt') === 'v4h plain');
    const xmlEnd = buildMoodleXml(live());
    const xmlDead = xmlEnd.indexOf('v4h-crop.png') < 0 && xmlEnd.indexOf('v4h-plain.png') < 0;
    const endHeld = sha256Text(xmlEnd) === startXmlSha;
    assert('v4h/word-crop: (d) the byte-holds and the home rest \u2014 DEFAULT_SETTINGS JSON byte-identical (the round added exactly ONE key, OFF), the drawer enumerates the toggle (its label.ctl in the SECOND part-fold directly after the export guard, before the advanced fold, UNCHECKED, its one-line minted hint beside it), the staging DIES with the home flip\u2019s re-parse (no v4h- cache keys, no v4h- image in any card, no v4h- decl or ref in the export), and the export returns BYTE-EQUAL to its standing start (the sha256 snapshot before any staging); the neighbours\u2019 census is witnessed at DRAW LEVEL',
      dfltOk && offOk && enumOk && cacheDead && imgsDead && xmlDead && endHeld,
      JSON.stringify({ dfltOk: dfltOk, offOk: offOk, enumOk: enumOk,
        wRow: !!wRow, wFold: fLh.indexOf(wFold), wAt: wAt, gAt: gAt, advAfter: advAfter,
        checked: !!(wCb && wCb.checked),
        hint: !!(wHint && wHint.textContent === uiT('ui.settings.applyWordCrops-hint')),
        cacheDead: cacheDead, imgsDead: imgsDead, xmlDead: xmlDead, endHeld: endHeld }));
    /* ---- (e) the PARSE axis (verifier amendment (iv), 6 Dec): the only
     *  route by which REAL files ever get facts is 05's recording, so
     *  the row drives it here: a row-built, DOMParser-parsed,
     *  namespace-declared paragraph with the REAL DrawingML shapes
     *  (a:srcRect is the SIBLING of a:blip inside pic:blipFill, NEVER
     *  staged inside the blip - the staged shape IS the test), a stub
     *  package (imageData -> the staged entry) and a ROW-LOCAL ctx;
     *  no fixture bytes move, no SELFTEST_BYTES entry appears, and the
     *  staged entries never touch the live paper model. The assert is
     *  the axis's watchdog: it reddens iff the recording line dies. */
    const eNs = ' xmlns:w="' + NS.w + '" xmlns:wp="' + NS.wp + '" xmlns:a="' + NS.a +
      '" xmlns:r="' + NS.r + '" xmlns:pic="' + NS.pic + '"';
    const eDoc = (bid, blipFill) => '<w:r><w:drawing><wp:inline>' +
      '<wp:extent cx="5584047" cy="3321790"/><wp:docPr id="' + bid + '" name="ePic' + bid + '"/>' +
      '<a:graphic><a:graphicData uri="' + NS.pic + '"><pic:pic><pic:nvPicPr>' +
      '<pic:cNvPr id="' + bid + '" name="ePic' + bid + '"/><pic:cNvPicPr/></pic:nvPicPr>' +
      blipFill + '<pic:spPr/></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
    const eXml = '<w:p' + eNs + '>' +
      eDoc(1, '<pic:blipFill rotWithShape="1"><a:blip r:embed="rIdEX1"/>' +
        '<a:srcRect l="20000" t="25000" r="30000" b="12500" /><a:stretch /></pic:blipFill>') +
      eDoc(2, '<pic:blipFill rotWithShape="1"><a:blip r:embed="rIdEX2"><a:extLst>' +
        '<a:ext xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main" ' +
        'uri="{28A0092B-C50C-407E-A947-70E740481C1C}"><a14:useLocalDpi val="0"/></a:ext>' +
        '</a:extLst></a:blip><a:srcRect /><a:stretch><a:fillRect /></a:stretch></pic:blipFill>') +
      eDoc(3, '<pic:blipFill rotWithShape="1"><a:blip r:embed="rIdEX3"/><a:stretch /></pic:blipFill>') +
      '</w:p>';
    const eEnt = {
      rIdEX1: { relId: 'rIdEX1', name: 'v4h-e1.png', ext: 'png', mime: 'image/png',
        supported: true, base64: SRC_B64, width: 130, height: 80 },
      rIdEX2: { relId: 'rIdEX2', name: 'v4h-e2.png', ext: 'png', mime: 'image/png',
        supported: true, base64: SRC_B64, width: 130, height: 80 },
      rIdEX3: { relId: 'rIdEX3', name: 'v4h-e3.png', ext: 'png', mime: 'image/png',
        supported: true, base64: SRC_B64, width: 130, height: 80 } };
    const ePkg = { imageData: async (relId) =>
      (Object.prototype.hasOwnProperty.call(eEnt, relId) ? eEnt[relId] : null) };
    const eCtx = { flags: [], images: [], mathCount: 0 };
    const eDom = new DOMParser().parseFromString(eXml, 'text/xml');
    const eParsed = !!eDom.documentElement && eDom.documentElement.namespaceURI === NS.w &&
      eDom.documentElement.localName === 'p' &&
      eDom.getElementsByTagNameNS('*', 'parsererror').length === 0;
    await paragraphToLines(eDom.documentElement, eCtx, ePkg);
    const eRec = (nm) => {
      const r = eCtx.images.find((i) => i.name === nm) || null;
      if (!r) return 'no-record';
      return r.srcRect === undefined ? 'field-missing' : r.srcRect;
    };
    const e1 = eRec('v4h-e1.png'), e2 = eRec('v4h-e2.png'), e3 = eRec('v4h-e3.png');
    const factsOk = JSON.stringify(e1) === JSON.stringify(FACTS);
    const emptyOk = e2 === null;
    const absentOk = e3 === null;
    assert('v4h/word-crop: (e) the PARSE axis records the SIBLING, never the descendant (verifier amendment (iv), 6 Dec) \u2014 the row-built, DOMParser-parsed, namespace-declared paragraph carrying the REAL DrawingML shapes drives REAL paragraphToLines through a stub package (imageData into the staged entry) into a ROW-LOCAL ctx, and the recording reads a:srcRect from its real home, the SIBLING of a:blip inside pic:blipFill (the staged shape IS the test \u2014 srcRect is never staged inside the blip): the fact-bearing sibling records the planted facts JSON-equal (l/t/r/b 20000/25000/30000/12500, the same facts (a)-(c) stage at the model layer), the EMPTY self-closing <a:srcRect /> sibling after the extLst-carrying blip (the exact uncropped real shape) records null, and the no-srcRect blipFill records null; no fixture bytes move, no SELFTEST_BYTES entry appears, the staged entries never touch the live paper model, and the watchdog reddens iff the recording line dies',
      eParsed && eCtx.images.length === 3 && eCtx.flags.length === 0 &&
        factsOk && emptyOk && absentOk,
      JSON.stringify({ parsedOk: eParsed, recorded: eCtx.images.length,
        flags: eCtx.flags.length, facts: e1, emptySibling: e2, absent: e3,
        factsOk: factsOk, emptyOk: emptyOk, absentOk: absentOk }));
  } finally {
    /* the v4g finally belt + the round's own: revert every staged
     *  mutation, purge this paper's v4h- cache keys, rest the drawer,
     *  splice the row's file, restore the cards. */
    for (const m of mutLog) {
      try {
        if (typeof m.html === 'string') m.q.html = m.html;
        if (m.q.files && m.q.files.length > m.len) m.q.files.length = m.len;
      } catch (e) { /* a belt never throws */ }
    }
    for (const k of Array.from(PICTURE_CROPS.keys()))
      if (k.indexOf(name + '#v4h-') === 0) PICTURE_CROPS.delete(k);
    const folds = foldsOf();
    for (const f of folds) if (f.open) f.open = false;
    const pnl = panelOf(), tg = document.getElementById('bar-settings');
    if (pnl && tg && pnl.hidden === false) tg.click();
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/** v4i (Round V11, the picture-revert watchdog): the per-question revert
 *  must take a replaced D-17 picture back to its original media — by its
 *  EXACT map key when this question is the picture's only host, and by a
 *  loud keep-note when the picture is shared (the writer's
 *  one-picture-per-name law forbids deleting a shared row, so the keep is
 *  the only honest action and must never be silent). Every drive here is
 *  the REAL user road: real CTA clicks, real constructed-File picks through
 *  the shared hidden inputs' own 'change' handlers, real revert clicks, and
 *  the app's own reparseAll after each. NO store row is ever seeded. The
 *  staged paper is a row-built package (the vendored JSZip over the pinned
 *  autoadmit bytes, a DOMParser-staged document.xml, five DrawingML-carrying
 *  stems - imageA.emf/imageB.emf sole-hosted, imageS.emf embedded by two
 *  questions, imageP.png supported - and four deterministic media parts),
 *  under a never-fixture file name, so the pinned stores are never touched
 *  and no fixture file is written. (e) is the F4 regression wing: the
 *  editor-picture leg was always green and stays byte-held. */
async function checkV4iPictureRevert(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = 'v4i-pictures.docx';   /* never a fixture name: every store key below keys off it. */
  const PFX = uiT('ui.picknote.prefix');
  const settle = () => new Promise((r) => setTimeout(r, 40));
  const b64Bytes = (b64) => { const bin = atob(b64); const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  const textBytes = (s) => { const u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 0xff; return u; };
  /* deterministic EMF part bytes - plain ASCII, never real metafiles: the
   * parser keeps them base64-verbatim, so each question's ORIGINAL bytes are
   * asserted byte-equal after its revert. */
  const EMFA = textBytes('V4I deterministic placeholder bytes, part A - never a real metafile');
  const EMB = textBytes('V4I deterministic placeholder bytes, part B - never a real metafile');
  const EMS = textBytes('V4I deterministic placeholder bytes, part S - shared by two, never a real metafile');
  const EMFA_B64 = bytesToBase64(EMFA), EMB_B64 = bytesToBase64(EMB), EMS_B64 = bytesToBase64(EMS);
  const SYNTH_BYTES = b64Bytes(SYNTH_PNG_B64);
  /* the F4 pick: a row-canvas PNG (the v4h srcBmp recipe, its own drawing) so
   *  the swapped bytes differ from the staged part bytes the revert restores. */
  const f4c = document.createElement('canvas'); f4c.width = 130; f4c.height = 80;
  const fx = f4c.getContext('2d');
  fx.fillStyle = '#d8e8f4'; fx.fillRect(0, 0, 130, 80);
  fx.fillStyle = '#6d94c4'; fx.fillRect(0, 0, 65, 40);
  fx.fillStyle = '#33507a'; fx.fillRect(65, 40, 65, 40);
  fx.fillStyle = '#f2f7fc'; fx.fillRect(50, 26, 30, 28);
  const F4_URL = f4c.toDataURL('image/png');
  const F4_B64 = F4_URL.slice(F4_URL.indexOf(',') + 1);
  const F4_BYTES = b64Bytes(F4_B64);
  const pickNotes = (host) => host ? Array.from(host.querySelectorAll('.note'))
    .filter((n) => n.textContent.indexOf(PFX) === 0) : [];
  let file = null;
  try {
    /* ---- the row-built package: the pinned autoadmit bytes give the base
     *  zip (its 3 parts, cloned shapes), the staged document replaces
     *  word/document.xml, and the four media parts + their rels + the two
     *  content-type defaults ride along. Nothing is fetched (CSP
     *  connect-src 'none') and nothing is written. */
    const picRun = (rid, tag) => '<w:r><w:drawing><wp:inline>' +
      '<wp:extent cx="5584047" cy="3321790"/><wp:docPr id="' + tag + '" name="v4i pic ' + tag + '"/>' +
      '<a:graphic><a:graphicData uri="' + NS.pic + '"><pic:pic><pic:nvPicPr>' +
      '<pic:cNvPr id="' + tag + '" name="v4i pic ' + tag + '"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill rotWithShape="1"><a:blip r:embed="' + rid + '"/><a:stretch /></pic:blipFill>' +
      '<pic:spPr/></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
    const optP = (txt, mark) => '<w:p>' + (mark
      ? '<w:r><w:rPr><w:highlight w:val="yellow"/></w:rPr><w:t xml:space="preserve">' + txt + '</w:t></w:r>'
      : '<w:r><w:t xml:space="preserve">' + txt + '</w:t></w:r>') + '</w:p>';
    const optsP = () => optP('A. Opt alpha', false) + optP('B. Opt beta', true) +
      optP('C. Opt gamma', false) + optP('D. Opt delta', false);
    const qP = (n, stem, rid, tag) =>
      '<w:p><w:r><w:t xml:space="preserve">' + n + '. ' + stem + '</w:t></w:r>' +
      picRun(rid, tag) + '</w:p>' + optsP();
    const docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="' + NS.w + '" xmlns:wp="' + NS.wp + '" xmlns:a="' + NS.a +
      '" xmlns:r="' + NS.r + '" xmlns:pic="' + NS.pic + '"><w:body>' +
      '<w:tbl><w:tblPr/><w:tblGrid><w:gridCol/><w:gridCol/></w:tblGrid>' +
      '<w:tr><w:tc><w:tcPr/><w:p><w:r><w:t xml:space="preserve">Module code</w:t></w:r></w:p></w:tc>' +
      '<w:tc><w:tcPr/><w:p><w:r><w:t xml:space="preserve">SYNTHV4I</w:t></w:r></w:p></w:tc></w:tr>' +
      '<w:tr><w:tc><w:tcPr/><w:p><w:r><w:t xml:space="preserve">Module name</w:t></w:r></w:p></w:tc>' +
      '<w:tc><w:tcPr/><w:p><w:r><w:t xml:space="preserve">V4I Picture Revert Synthetics One</w:t></w:r></w:p></w:tc></w:tr></w:tbl>' +
      '<w:p><w:r><w:t xml:space="preserve">Examination period 1 : January 2027</w:t></w:r></w:p>' +
      '<w:p><w:r><w:t xml:space="preserve">Part 1 : MCQs</w:t></w:r></w:p>' +
      qP(1, 'Which layer hosts the sole picture?', 'rIdImgA', 101) +
      qP(2, 'Which anchor hosts the sibling picture?', 'rIdImgB', 102) +
      qP(3, 'Which seal shares its picture with another?', 'rIdImgS', 103) +
      qP(4, 'Which gate shares that same picture?', 'rIdImgS', 104) +
      qP(5, 'Which relay rides the supported png?', 'rIdImgP', 105) +
      '<w:sectPr/></w:body></w:document>';
    const stagedDom = new DOMParser().parseFromString(docXml, 'text/xml');
    const stagedOk = !!stagedDom.documentElement &&
      stagedDom.documentElement.namespaceURI === NS.w &&
      stagedDom.getElementsByTagNameNS('*', 'parsererror').length === 0;
    const docPart = stagedOk ? new XMLSerializer().serializeToString(stagedDom) : docXml;
    const relPart = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rIdImgA" Type="' + NS.r + '/image" Target="media/imageA.emf"/>' +
      '<Relationship Id="rIdImgB" Type="' + NS.r + '/image" Target="media/imageB.emf"/>' +
      '<Relationship Id="rIdImgS" Type="' + NS.r + '/image" Target="media/imageS.emf"/>' +
      '<Relationship Id="rIdImgP" Type="' + NS.r + '/image" Target="media/imageP.png"/>' +
      '</Relationships>';
    const zip = await JSZip.loadAsync(SELFTEST_BYTES['autoadmit']);
    const ctPart = (await zip.file('[Content_Types].xml').async('string')).replace('</Types>',
      '<Default Extension="emf" ContentType="image/x-emf"/>' +
      '<Default Extension="png" ContentType="image/png"/></Types>');
    zip.file('[Content_Types].xml', ctPart);
    zip.file('word/document.xml', docPart);
    zip.file('word/_rels/document.xml.rels', relPart);
    zip.file('word/media/imageA.emf', EMFA);
    zip.file('word/media/imageB.emf', EMB);
    zip.file('word/media/imageS.emf', EMS);
    zip.file('word/media/imageP.png', SYNTH_BYTES);
    const pkg = await zip.generateAsync({ type: 'uint8array' });
    file = new File([pkg], name);
    /* the app's own admit route - the same parseDocx the drop handler runs. */
    const stagedPaper = await parseDocx(file);
    FILES.push(file);
    PAPERS.push({ file, paper: stagedPaper, freshParse: true });
    EDITING_ON.add(name);
    rebuildPaperBlobs(name, stagedPaper);
    renderAllCards();
    await settle(); await settle();
    const entry = () => PAPERS.find((e) => e.file === file);
    const live = () => { const e = entry(); return (e && e.paper) ? e.paper : stagedPaper; };
    const fold = (qid) => { const e = entry(); return (e && e.cardEl)
      ? e.cardEl.querySelector('details.q[data-qid="' + qid + '"]') : null; };
    const fileOf = (q, nm) => (q && (q.files || []).find((f) => f.name === nm)) || null;
    const mapHas = (media) => PICTURE_REPLACEMENTS.has(name + '#' + media);
    const mapRowsFor = () => Array.from(PICTURE_REPLACEMENTS.keys())
      .filter((k) => k.indexOf(name + '#') === 0);
    const ctaOf = (qid, pict) => { const f = fold(qid);
      return f ? f.querySelector('.emf-note[data-pict="' + pict + '"] button.piccta') : null; };
    const revertBtn = (qid) => { const f = fold(qid);
      return f ? Array.from(f.querySelectorAll('button'))
        .find((b) => b.title === uiT('ui.toolbar.revert-title')) : null; };
    const reborn = async (prev) => {
      for (let i = 0; i < 400; i++) {
        await new Promise((r) => setTimeout(r, 10));
        const e = entry();
        if (e && e.paper && e.paper !== prev && e.cardEl) return e;
      }
      return null;
    };
    /* the REAL pick: the in-slot CTA click arms the shared hidden input
     *  (input.click() is the headless no-op), then the constructed File
     *  rides a DataTransfer into the input's files and the real 'change'
     *  runs onReplacementPicked - the sniff, the map row, the awaited
     *  re-parse. No store row is ever seeded. */
    const pick = async (qid, pict, pickedName, bytes) => {
      const cta = ctaOf(qid, pict);
      if (!cta) return false;
      cta.click();
      const input = onChoosePicture.input;
      if (!input || !onChoosePicture.target || onChoosePicture.target.mediaName !== pict) return false;
      const prev = live();
      const dt = new DataTransfer();
      dt.items.add(new File([bytes], pickedName));
      input.files = dt.files;
      input.dispatchEvent(new Event('change'));
      return !!(await reborn(prev));
    };
    const revert = async (qid) => {
      const f = fold(qid);
      if (!f) return false;
      f.open = true;      /* the author's own drive: the bar lives inside the open fold */
      const b = revertBtn(qid);
      if (!b) return false;
      const prev = live();
      b.click();
      return !!(await reborn(prev));
    };
    /* ---- the staged blueprint (rides (a)'s condition: a staging failure
     *  reddens (a) LOUD with its evidence rather than throwing). */
    const blue = stagedOk && stagedPaper.questions.length === 5 &&
      stagedPaper.questions.map((q) => q.id).join() === 'A1,A2,A3,A4,A5' &&
      !!fileOf(stagedPaper.questions[0], 'imageA.emf') && !fileOf(stagedPaper.questions[0], 'imageA.emf').supported &&
      !!fileOf(stagedPaper.questions[1], 'imageB.emf') && !fileOf(stagedPaper.questions[1], 'imageB.emf').supported &&
      !!fileOf(stagedPaper.questions[2], 'imageS.emf') && !fileOf(stagedPaper.questions[2], 'imageS.emf').supported &&
      !!fileOf(stagedPaper.questions[3], 'imageS.emf') && !fileOf(stagedPaper.questions[3], 'imageS.emf').supported &&
      !!fileOf(stagedPaper.questions[4], 'imageP.png') && fileOf(stagedPaper.questions[4], 'imageP.png').supported;
    /* ---- drive 1 + (a): the sole-host revert, end to end. */
    const picked1 = blue ? await pick('A1', 'imageA.emf', 'v4i-qa.png', SYNTH_BYTES) : false;
    const f1 = picked1 ? fileOf(live().questions[0], 'v4i-qa.png') : null;
    const rep1 = picked1 ? ((live().questions[0].replacements || [])
      .find((x) => x.from === 'imageA.emf') || null) : null;
    const note1 = picked1 && fold('A1') ? fold('A1').querySelector('.picrow .note') : null;
    const pickedOk = blue && !!picked1 && !!f1 && f1.supported && f1.base64 === SYNTH_PNG_B64 &&
      mapHas('imageA.emf') && !!rep1 && rep1.to === 'v4i-qa.png' && !!note1 &&
      note1.textContent.indexOf('v4i-qa.png') >= 0 &&
      !!fold('A1') && !fold('A1').querySelector('.emf-note[data-pict="imageA.emf"]');
    const rev1 = pickedOk ? await revert('A1') : false;
    const g1 = rev1 ? fileOf(live().questions[0], 'imageA.emf') : null;
    const revertedOk = !!rev1 && !!g1 && !g1.supported && g1.base64 === EMFA_B64 &&
      !((live().questions[0].replacements || []).some((x) => x.from === 'imageA.emf')) &&
      !!fold('A1') && !!fold('A1').querySelector('.emf-note[data-pict="imageA.emf"] button.piccta') &&
      !fold('A1').querySelector('.picrow .note') &&
      String((live().questions[0] || {}).html || '').indexOf('@@PLUGINFILE@@/imageA.emf') >= 0;
    assert('v4i/picture-revert: (a) the sole-host revert \u2014 the row-built package (the vendored JSZip over the pinned autoadmit bytes, a DOMParser-staged document.xml cloned from the synthetic\u2019s own shapes) admits five MCQs A1\u2013A5 whose stems carry real DrawingML drawings (imageA.emf/imageB.emf sole-hosted, imageS.emf embedded by BOTH A3 and A4, imageP.png supported), and through the REAL pick seam \u2014 the in-slot CTA click arming the shared hidden input, a constructed File riding a DataTransfer into the real change through onReplacementPicked, no store row ever seeded \u2014 A1 then wears v4i-qa.png (model name, sniffed-supported SYNTH bytes, the exact map row fileName#imageA.emf, the q.replacements marker, the replacing chip, the placeholder gone), and the REAL revert click on A1 returns the FRESH question from the re-parse to its original state: files back at imageA.emf with the staged EMF bytes, unsupported again, the marker and chip gone, the emf-note CTA back, the stem reference back at its original name \u2014 born-red on the pre-fix tree because the handler\u2019s sweep never touched the D-17 map, so the re-parse re-applied the replacement',
      blue && pickedOk && revertedOk,
      JSON.stringify({ blue: blue, stagedOk: stagedOk, picked1: picked1, pickedOk: pickedOk,
        rev1: rev1, revertedOk: revertedOk,
        freshQ1: (live().questions[0] || {}).files, rowAlive: mapHas('imageA.emf'),
        rep1: rep1, notesOnCard: pickNotes(entry() && entry().cardEl).length }));
    /* ---- (b): the store hygiene + the note silence, on the same drive. */
    const rowsAfter1 = mapRowsFor();
    const silence1 = pickNotes(entry() && entry().cardEl).length === 0;
    assert('v4i/picture-revert: (b) the store hygiene + the silence \u2014 after (a)\u2019s revert the map row fileName#imageA.emf is GONE by its EXACT key (never a prefix sweep), the paper holds ZERO replacement rows of any media name, and no pick-note (the standing \u26a0-prefixed family) stands anywhere on the fresh card: a sole-host revert is silent because nothing was kept \u2014 born-red on the pre-fix tree with the row still alive in the map',
      rev1 && !mapHas('imageA.emf') && rowsAfter1.length === 0 && silence1,
      JSON.stringify({ rowAlive: mapHas('imageA.emf'), rowsForPaper: rowsAfter1,
        pickNotesOnCard: pickNotes(entry() && entry().cardEl).length }));
    /* ---- drive 2 + (c): the same-paper isolation. */
    const picked2a = await pick('A1', 'imageA.emf', 'v4i-qa.png', SYNTH_BYTES);
    const picked2b = picked2a ? await pick('A2', 'imageB.emf', 'v4i-qb.png', SYNTH_BYTES) : false;
    const rev2 = picked2b ? await revert('A1') : false;
    const back1 = rev2 ? fileOf(live().questions[0], 'imageA.emf') : null;
    const kept2 = rev2 ? fileOf(live().questions[1], 'v4i-qb.png') : null;
    assert('v4i/picture-revert: (c) the same-paper isolation \u2014 A1 and A2 each carry their own replacement (two REAL CTA picks on this same drive), and the revert of A1 alone returns A1 to imageA.emf with its staged EMF bytes while A2 KEEPS its own v4i-qb.png (name, SYNTH bytes, its map row alive, its replacing chip on the live fold): one question\u2019s revert can never discard a sibling\u2019s swap \u2014 born-red on the pre-fix tree because A1\u2019s row was never deleted, so the re-parse re-applied it and the A2 pick could only start from the worn A1 state',
      !!rev2 && !!back1 && !back1.supported && back1.base64 === EMFA_B64 &&
        !!kept2 && kept2.supported && kept2.base64 === SYNTH_PNG_B64 &&
        mapHas('imageB.emf') && !mapHas('imageA.emf') &&
        !!fold('A2') && !!(fold('A2').querySelector('.picrow .note') &&
          fold('A2').querySelector('.picrow .note').textContent.indexOf('v4i-qb.png') >= 0),
      JSON.stringify({ picked2a: picked2a, picked2b: picked2b, rev2: rev2,
        back1: back1, kept2: kept2, rowA: mapHas('imageA.emf'), rowB: mapHas('imageB.emf') }));
    /* ---- drive 3 + (d): the shared geometry. */
    const picked3 = await pick('A3', 'imageS.emf', 'v4i-qs.png', SYNTH_BYTES);
    const s3 = picked3 ? fileOf(live().questions[2], 'v4i-qs.png') : null;
    const s4 = picked3 ? fileOf(live().questions[3], 'v4i-qs.png') : null;
    const shareOk = !!picked3 && !!s3 && !!s4 && s3.supported && s4.supported &&
      s3.base64 === SYNTH_PNG_B64 && s4.base64 === SYNTH_PNG_B64 &&
      !!((live().questions[3].replacements || []).find((x) => x.from === 'imageS.emf'));
    const rev3 = shareOk ? await revert('A3') : false;
    let note3 = null;   /* the keeper\u2019s disclosure lands AFTER the awaited re-parse, in the fresh DOM */
    if (rev3) for (let i = 0; i < 200 && !note3; i++) {
      await new Promise((r) => setTimeout(r, 10));
      const f3 = fold('A3');
      note3 = f3 ? (pickNotes(f3).find((n) => n.textContent.indexOf('imageS.emf') >= 0) || null) : null;
    }
    const k3 = rev3 ? fileOf(live().questions[2], 'v4i-qs.png') : null;
    const k4 = rev3 ? fileOf(live().questions[3], 'v4i-qs.png') : null;
    assert('v4i/picture-revert: (d) the shared geometry \u2014 imageS.emf is embedded by TWO questions, so the REAL CTA pick swaps BOTH (ONE map row rooted at the original name, ONE derived name v4i-qs.png, the writer\u2019s one-picture-per-name law), and reverting A3 alone then KEEPS the swap on both questions (the row alive by host count, both still replacement-named with SYNTH bytes) AND names the kept root: ONE visible pick-note stands in A3\u2019s FRESH fold carrying the standing \u26a0 prefix and the root name imageS.emf, while A4\u2019s fold stays note-free \u2014 a shared picture is never silently reverted anywhere \u2014 born-red on the pre-fix tree on the note clause alone: the swap staying was already true, the missing disclosure was the defect\u2019s silent half',
      shareOk && !!rev3 && mapHas('imageS.emf') && !!k3 && !!k4 &&
        k3.supported && k4.supported && k3.base64 === SYNTH_PNG_B64 && k4.base64 === SYNTH_PNG_B64 &&
        !!((live().questions[3].replacements || []).find((x) => x.from === 'imageS.emf')) &&
        !!fold('A4') && pickNotes(fold('A4')).length === 0 && !!note3,
      JSON.stringify({ shareOk: shareOk, rev3: rev3, rowS: mapHas('imageS.emf'),
        k3: !!k3, k4: !!k4, note3: note3 ? note3.textContent : 'none',
        noteOnA4: fold('A4') ? pickNotes(fold('A4')).length : -1 }));
    /* ---- drive 4 + (e): the F4 regression wing (today's green leg). */
    const f5 = fold('A5');
    if (f5) f5.open = true;      /* the edit bar and the stem region render inside the open fold */
    const region = f5 ? f5.querySelector('[data-edrole="stem"]') : null;
    let f4Picked = false, edRow = false, f4Img = 'none', f4Model = false;
    if (region && document.activeElement !== region) region.focus();
    if (region && document.activeElement === region) {
      const bar = fold('A5') ? fold('A5').querySelector('.editbar') : null;
      const picBtn = bar ? Array.from(bar.querySelectorAll('button'))
        .find((b) => b.title === uiT('ui.toolbar.picture')) : null;
      if (picBtn) {
        picBtn.click();          /* onInsertPicture reads the live focused region, arms its own input */
        const input = onInsertPicture.input;
        if (input && onInsertPicture.target) {
          const dt2 = new DataTransfer();
          dt2.items.add(new File([F4_BYTES], 'v4i-f4.png'));
          input.files = dt2.files;
          input.dispatchEvent(new Event('change'));   /* onInsertPicked's replace lane: bytes + preview swap; the NAME and reference never move */
          for (let i = 0; i < 200 && !f4Picked; i++) {
            await new Promise((r) => setTimeout(r, 10));
            edRow = EDITOR_MEDIA.has(name + '#A5#imageP.png');
            const f5n = fold('A5');
            const im = f5n ? f5n.querySelector('[data-edrole="stem"] img') : null;
            f4Img = im ? im.src : 'none';
            const q5m = live().questions[4];
            const g5 = q5m ? fileOf(q5m, 'imageP.png') : null;
            f4Model = !!g5 && g5.supported && g5.base64 === F4_B64;
            f4Picked = edRow && f4Model && f4Img === ('data:image/png;base64,' + F4_B64);
          }
        }
      }
    }
    const rev4 = f4Picked ? await revert('A5') : false;
    const back5 = rev4 ? fileOf(live().questions[4], 'imageP.png') : null;
    const edRowsAfter = Array.from(EDITOR_MEDIA.keys()).filter((k) => k.indexOf(name + '#') === 0);
    assert('v4i/picture-revert: (e) the F4 regression wing (today\u2019s green leg, byte-held) \u2014 a real focus into A5\u2019s stem region plus the edit bar\u2019s REAL picture button arm the editor\u2019s own hidden input, and the constructed File rides the DataTransfer into the real change through onInsertPicked, whose replace lane swaps ONLY bytes and preview (the F4 law: the picture\u2019s name, position and reference never move; the picked bytes differ from the staged part, drawn row-canvas): the EDITOR_MEDIA row fileName#A5#imageP.png stands, the live model entry wears the picked bytes, the region\u2019s img serves the same data: URL \u2014 and the SAME revert click then deletes the row by its standing prefix sweep, the fresh re-parse returns A5\u2019s picture to its staged SYNTH bytes under its original name, and no pick-note stands: the D-17 fix touches none of this',
      f4Picked && !!rev4 && !!back5 && back5.supported && back5.base64 === SYNTH_PNG_B64 &&
        edRowsAfter.length === 0 && !!fold('A5') && pickNotes(fold('A5')).length === 0,
      JSON.stringify({ f4Picked: f4Picked, edRow: edRow, f4Model: f4Model, f4Img: f4Img,
        rev4: rev4, back5: back5, edRowsAfter: edRowsAfter,
        notesOnA5: fold('A5') ? pickNotes(fold('A5')).length : -1 }));
  } finally {
    /* the j5StagingKit cleanup contract, widened to every store this row can
     *  touch (deleting, never seeding); a belt never throws. */
    try {
      for (const k of Array.from(PICTURE_REPLACEMENTS.keys()))
        if (k.indexOf(name + '#') === 0) PICTURE_REPLACEMENTS.delete(k);
      for (const k of Array.from(EDITOR_MEDIA.keys()))
        if (k.indexOf(name + '#') === 0) EDITOR_MEDIA.delete(k);
      for (const k of Array.from(PICTURE_CROPS.keys()))
        if (k.indexOf(name + '#') === 0) PICTURE_CROPS.delete(k);
      for (const k of Array.from(SESSION_EDITS.keys()))
        if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
      for (const k of Array.from(MANUAL_OVERRIDES.keys()))
        if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
      for (const k of Array.from(ADDED_QUESTIONS.keys()))
        if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
      for (const k of Array.from(REMOVED_QUESTIONS.keys()))
        if (k.indexOf(name + '#') === 0) REMOVED_QUESTIONS.delete(k);
      for (const k of Array.from(QUESTION_ORDER.keys()))
        if (k === name) QUESTION_ORDER.delete(k);
      PAPER_GROUPING.delete(name);
      GROUPING_USER_OFF.delete(name);
      ALLOW_ANYWAY.delete(name);
      PAPER_BLOBS.delete(name);
      EDITING_ON.delete(name);
      if (file) {
        const fi = FILES.indexOf(file);
        if (fi >= 0) FILES.splice(fi, 1);
        for (let i = PAPERS.length - 1; i >= 0; i--)
          if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
      }
      for (const node of Array.from(cards.children)) node.remove();
      for (const node of saved) cards.append(node);
    } catch (beltErr) {
      try { console.error('V4I_ROW_CLEANUP_FAILED', beltErr && beltErr.message); } catch (e2) { /* never */ }
    }
  }
}

async function checkV7FirstLoadChips(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);   /* the results view, restored in the finally */
  const name = 'v7-chips.docx';   /* never a fixture name: every store key below keys off it. */
  const settle = () => new Promise((r) => setTimeout(r, 40));
  const textBytes = (s) => { const u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 0xff; return u; };
  /* deterministic EMF part bytes - plain ASCII, never a real metafile (the
   * v4i recipe): the parser keeps them base64-verbatim with supported:false. */
  const EMFB = textBytes('V7 deterministic placeholder bytes, part E - never a real metafile');
  const fire = (r, t) => r.dispatchEvent(new Event(t, { bubbles: t === 'input' }));
  let file = null;
  try {
    /* ---- the row-built package: the pinned autoadmit bytes give the base
     * zip, the staged document replaces word/document.xml, and ONE media
     * part + its rel + the content-type default ride along. Nothing is
     * fetched (CSP connect-src 'none') and nothing is written. The F part
     * policies select the families: "Part 1 : MCQs" -> MCQ, "Part 2 :
     * Essay Questions" -> essay, numbers restarting per policy; the two
     * MCQs both carry the yellow-marked correct option (no marking flags;
     * A1's ONE flag is the parser's own unsupported-image - the EMF's
     * inherent flag, this round's own territory),
     * A1 holds the ONE unsupported EMF, B1 stages a native "Answer:"
     * heading + indicative text (non-empty graderInfo), B2 carries "(4
     * marks)" but no answer - the parser's own missing-model-answer flag. */
    const picRun = (rid, tag) => '<w:r><w:drawing><wp:inline>' +
      '<wp:extent cx="5584047" cy="3321790"/><wp:docPr id="' + tag + '" name="v7 pic ' + tag + '"/>' +
      '<a:graphic><a:graphicData uri="' + NS.pic + '"><pic:pic><pic:nvPicPr>' +
      '<pic:cNvPr id="' + tag + '" name="v7 pic ' + tag + '"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill rotWithShape="1"><a:blip r:embed="' + rid + '"/><a:stretch /></pic:blipFill>' +
      '<pic:spPr/></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
    const optP = (txt, mark) => '<w:p>' + (mark
      ? '<w:r><w:rPr><w:highlight w:val="yellow"/></w:rPr><w:t xml:space="preserve">' + txt + '</w:t></w:r>'
      : '<w:r><w:t xml:space="preserve">' + txt + '</w:t></w:r>') + '</w:p>';
    const optsP = () => optP('A. Opt alpha', false) + optP('B. Opt beta', true) +
      optP('C. Opt gamma', false) + optP('D. Opt delta', false);
    const bodyP = (t) => '<w:p><w:r><w:t xml:space="preserve">' + t + '</w:t></w:r></w:p>';
    const docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="' + NS.w + '" xmlns:wp="' + NS.wp + '" xmlns:a="' + NS.a +
      '" xmlns:r="' + NS.r + '" xmlns:pic="' + NS.pic + '"><w:body>' +
      '<w:tbl><w:tblPr/><w:tblGrid><w:gridCol/><w:gridCol/></w:tblGrid>' +
      '<w:tr><w:tc><w:tcPr/><w:p><w:r><w:t xml:space="preserve">Module code</w:t></w:r></w:p></w:tc>' +
      '<w:tc><w:tcPr/><w:p><w:r><w:t xml:space="preserve">SYNTHV7</w:t></w:r></w:p></w:tc></w:tr>' +
      '<w:tr><w:tc><w:tcPr/><w:p><w:r><w:t xml:space="preserve">Module name</w:t></w:r></w:p></w:tc>' +
      '<w:tc><w:tcPr/><w:p><w:r><w:t xml:space="preserve">V7 First Load Chips Synthetics One</w:t></w:r></w:p></w:tc></w:tr></w:tbl>' +
      '<w:p><w:r><w:t xml:space="preserve">Examination period 1 : January 2027</w:t></w:r></w:p>' +
      '<w:p><w:r><w:t xml:space="preserve">Part 1 : MCQs</w:t></w:r></w:p>' +
      '<w:p><w:r><w:t xml:space="preserve">1. Which tile hosts the unsupported picture?</w:t></w:r>' +
      picRun('rIdImgE', 201) + '</w:p>' + optsP() +
      '<w:p><w:r><w:t xml:space="preserve">2. Which tile carries no picture at all?</w:t></w:r></w:p>' + optsP() +
      '<w:p><w:r><w:t xml:space="preserve">Part 2 : Essay Questions</w:t></w:r></w:p>' +
      bodyP('1. Explain what the kept census reads for this staged paper. (4 marks)') +
      bodyP('Answer:') +
      bodyP('Indicative: the export follows the kept set and its one effective order.') +
      bodyP('2. State which answer is absent from this staged paper. (4 marks)') +
      '<w:sectPr/></w:body></w:document>';
    const stagedDom = new DOMParser().parseFromString(docXml, 'text/xml');
    const stagedOk = !!stagedDom.documentElement &&
      stagedDom.documentElement.namespaceURI === NS.w &&
      stagedDom.getElementsByTagNameNS('*', 'parsererror').length === 0;
    const docPart = stagedOk ? new XMLSerializer().serializeToString(stagedDom) : docXml;
    const relPart = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rIdImgE" Type="' + NS.r + '/image" Target="media/imageE.emf"/>' +
      '</Relationships>';
    const zip = await JSZip.loadAsync(SELFTEST_BYTES['autoadmit']);
    const ctPart = (await zip.file('[Content_Types].xml').async('string')).replace('</Types>',
      '<Default Extension="emf" ContentType="image/x-emf"/></Types>');
    zip.file('[Content_Types].xml', ctPart);
    zip.file('word/document.xml', docPart);
    zip.file('word/_rels/document.xml.rels', relPart);
    zip.file('word/media/imageE.emf', EMFB);
    const pkg = await zip.generateAsync({ type: 'uint8array' });
    file = new File([pkg], name);
    /* the app's own admit route - the same parseDocx the drop handler runs. */
    const stagedPaper = await parseDocx(file);
    FILES.push(file);
    PAPERS.push({ file, paper: stagedPaper, freshParse: true });
    EDITING_ON.add(name);
    rebuildPaperBlobs(name, stagedPaper);
    renderAllCards();
    await settle(); await settle();
    const entry7 = () => PAPERS.find((e) => e.file === file);
    const chipTexts = () => { const e = entry7(); return (e && e.cardEl)
      ? Array.from(e.cardEl.querySelectorAll('.chip')).map((c) => c.textContent) : []; };
    const buttonChips = () => { const e = entry7(); return (e && e.cardEl)
      ? Array.from(e.cardEl.querySelectorAll('button.chip')) : []; };
    const myChipBtn = (txt) => buttonChips().find((b) => b.textContent === txt) || null;
    const fold = (qid) => { const e = entry7(); return (e && e.cardEl)
      ? e.cardEl.querySelector('details.q[data-qid="' + qid + '"]') : null; };
    const keptTxt = uiT('ui.card.kept-chip', 2, 2);
    const unsupTxt = uiT('ui.card.unsupported-pictures-chip', 1);
    const modelTxt = uiT('ui.card.missing-model-chip', 1);
    const keptTxt3 = uiT('ui.card.kept-chip', 1, 2);
    /* the staged blueprint (a staging failure reddens (a) LOUD with its
     * evidence rather than throwing). */
    const blue = stagedOk && stagedPaper.questions.length === 4 &&
      stagedPaper.questions.map((q) => q.id).join() === 'A1,A2,B1,B2' &&
      stagedPaper.questions[0].type === 'multichoice' &&
      stagedPaper.questions[1].type === 'multichoice' &&
      stagedPaper.questions[2].type === 'essay' &&
      stagedPaper.questions[3].type === 'essay' &&
      !!stagedPaper.questions[0].files &&
      stagedPaper.questions[0].files.length === 1 &&
      stagedPaper.questions[0].files[0].name === 'imageE.emf' &&
      !stagedPaper.questions[0].files[0].supported &&
      stagedPaper.questions[0].flags.length === 1 &&
      stagedPaper.questions[0].flags[0].code === 'unsupported-image' &&
      !stagedPaper.questions[1].flags.length &&
      !!stagedPaper.questions[2].graderInfo &&
      !stagedPaper.questions[2].flags.length &&
      stagedPaper.questions[3].flags.some((f) => f.code === 'missing-model-answer') &&
      !stagedPaper.questions[3].flags.some((f) => f.code === 'missing-marks');
    const shaPre = blue ? sha256Text(buildMoodleXml(stagedPaper)) : '';
    /* ---- drive 1 + (a): the census chip on the fresh render. */
    const txtsA = blue ? chipTexts() : [];
    assert('v7/first-load-chips: (a) the kept census chip \u2014 the row-built package (the vendored JSZip over the pinned autoadmit bytes) parses through the app\u2019s own parseDocx into A1+A2 MCQ + B1+B2 essay, and the fresh card \u2014 at DEFAULT settings, no toggle anywhere \u2014 carries the always-on chip reading the EFFECTIVE set: exactly "kept: 4 questions \u00b7 2 MCQ \u00b7 2 SAQ" (the parse\u2019s own status line stays the parse\u2019s; THIS chip is the kept/export truth) \u2014 born-red on the pre-fix tree: the chip does not exist, and uiT\u2019s missing-key law renders the key name loud, never a throw',
      blue && txtsA.some((t) => t === keptTxt),
      JSON.stringify({ blue: blue, keptTxt: keptTxt, txtsA: txtsA }));
    /* ---- drive 2 + (c): the unsupported chip's click route. */
    const foldA1 = blue ? fold('A1') : null;
    if (foldA1 && foldA1.open) foldA1.open = false;   /* the fresh render
     * auto-opens A1 (D-18 spec 1: the parser's own unsupported-image flag
     * rides it) - the leg re-closes it DELIBERATELY so the route is
     * measured, never the default */
    const a1ClosedBefore = !!(blue && foldA1 && !foldA1.open);
    const unsupBtn = blue ? myChipBtn(unsupTxt) : null;
    let clickedC = false;
    if (blue && unsupBtn && a1ClosedBefore) { unsupBtn.click(); clickedC = true; }
    await settle();
    const a1OpenAfter = clickedC ? !!(fold('A1') && fold('A1').open) : false;
    /* v7 (e) boundary (post-(c)-click): the bytes across the chip click. */
    const shaPostC = clickedC ? sha256Text(buildMoodleXml(stagedPaper)) : undefined;
    assert('v7/first-load-chips: (c) the unsupported-pictures action chip \u2014 a REAL button (type=button, the standing .chip.warn.link clickable idiom, the accessible name is its own CTA text) whose text reads the staged count "1 unsupported picture \u2014 click to fix", and its click runs the D-18 K route cloned and scoped: every affected fold (here A1 alone - AUTO-OPENED at the fresh render by its own unsupported-image flag, the D-18 spec-1 default, so the leg closed it deliberately FIRST) OPENS \u2014 born-red on the pre-fix tree: no chip, no button, no route',
      clickedC && a1OpenAfter && !!unsupBtn && unsupBtn.type === 'button',
      JSON.stringify({ unsupTxt: unsupTxt, a1ClosedBefore: a1ClosedBefore,
        a1OpenAfter: a1OpenAfter, btnType: unsupBtn ? unsupBtn.type : 'none' }));
    /* ---- drive 3 + (d): the missing-model chip's own route, the standing
     * flagChip's route beside it, and the count>0 exit through the real
     * typing pipeline. B2's fold was auto-opened by its flag at the fresh
     * render; the leg CLOSES it first so the route is measured, not the
     * default. */
    const foldB2 = blue ? fold('B2') : null;
    if (foldB2) foldB2.open = false;
    const b1WasClosed = !!(blue && fold('B1') && !fold('B1').open);
    const modelBtn = blue ? myChipBtn(modelTxt) : null;
    let clickedD = false;
    if (blue && modelBtn && foldB2 && b1WasClosed) { modelBtn.click(); clickedD = true; }
    const dOpen = clickedD ? !!(fold('B2') && fold('B2').open) : false;
    const b1StillClosed = clickedD ? !!(fold('B1') && !fold('B1').open) : false;
    /* v7 (e) boundary (post-(d)-click, BEFORE the typed answer). */
    const shaPostDClick = clickedD ? sha256Text(buildMoodleXml(stagedPaper)) : undefined;
    const keptNow = blue ? effectiveQuestions(stagedPaper) : [];
    const flagTotalNow = blue ? keptNow.reduce((s, q) => s + q.flags.length, 0) +
      (stagedPaper.flags ? stagedPaper.flags.length : 0) : -1;
    const flagPrefix = uiT('ui.card.flags-to-review', flagTotalNow);
    const flagChipEl = blue ? Array.from(entry7() && entry7().cardEl
      ? entry7().cardEl.querySelectorAll('.chip') : [])
      .find((c) => c.textContent.indexOf(flagPrefix) === 0) || null : null;
    const chipsBeforeFlag = blue ? chipTexts().length : -1;
    let flagRouteOk = false;
    if (blue && flagChipEl && chipTexts().some((t) => t === modelTxt)) {
      const fb2 = fold('B2');
      if (fb2) fb2.open = false;
      flagChipEl.click();
      flagRouteOk = !!(fold('B2') && fold('B2').open &&
        chipTexts().length === chipsBeforeFlag);
    }
    /* v7 (e) boundary (post-flag-route-click; still pre-typed-answer). */
    const shaPostFlag = flagRouteOk ? sha256Text(buildMoodleXml(stagedPaper)) : undefined;
    const regionD = clickedD ? fold('B2').querySelector('[data-edrole="grader"]') : null;
    let typedD = false, modelGone = false;
    if (regionD) {
      regionD.textContent = 'The staged answer lands; the chip leaves by its own count law.';
      fire(regionD, 'input'); fire(regionD, 'blur');
      const edRowD = SESSION_EDITS.get(name + '#B2');
      typedD = !!edRowD && (edRowD.grader || '').length > 0 && edRowD.graderFromEmpty === true;
      renderAllCards();   /* the re-render every settings change rides - the chips re-derive from the live model */
      await settle(); await settle();
      const txtsD = chipTexts();
      modelGone = typedD && !txtsD.some((t) => t === modelTxt) &&
        txtsD.some((t) => t === keptTxt) && txtsD.some((t) => t === unsupTxt);
    }
    assert('v7/first-load-chips: (d) the missing-model-answer action chip\u2019s full lifecycle \u2014 the REAL button\u2019s click OPENS the deliberately re-closed flagged fold B2 (B1 stays folded; only B2\u2019s fold is targeted: the route is scoped, never the whole flagged family), the STANDING flag chip\u2019s own D-18 route still opens it beside the new chips (its chip count never moves), and the K typed answer into B2\u2019s live grader region (the standing capture pipeline: SESSION_EDITS with the from-empty sticky) then LIFTS the flag and the chip LEAVES the card at count 0 \u2014 the census and unsupported chips untouched beside it \u2014 born-red on the pre-fix tree: no chip, no button, no route',
      clickedD && dOpen && b1StillClosed && flagRouteOk && typedD && modelGone,
      JSON.stringify({ modelTxt: modelTxt, clickedD: clickedD, dOpen: dOpen,
        b1StillClosed: b1StillClosed, flagRouteOk: flagRouteOk,
        typedD: typedD, modelGone: modelGone }));
    const typedByD = typedD ? sha256Text(buildMoodleXml(stagedPaper)) : '';
    /* ---- (e): the riders, green from birth (zero buttons is "no more
     * than the two designed"; on a chip-less tree no click fires, so the
     * boundary set is empty and the leg holds vacuously). The byte law
     * is pinned AT THE CHIP-CLICK BOUNDARIES: shaPre - captured with
     * the staged blueprint BEFORE any click - must equal the sha
     * sampled after EVERY chip click the drives made (post-(c),
     * post-(d)-click, post-flag-route, all taken before the drive-3
     * typed answer). That typed answer is the standing SESSION_EDITS
     * pipeline re-bless of the export - its hand-edited chip shows
     * in the evidence: a legitimate export write, never a chip
     * click - disclosed post-write as typedByD, UNPINNED. RE-SCOPED
     * 2026-12-07 after the v7-P5 first-red catch (v7-firstred.json
     * deviation 1): the mint compared the pre-click sha against the
     * post-typed-write sha - one extra red, deterministic on both
     * worlds. */
    assert('v7/first-load-chips: (e) the riders leg \u2014 anti-scope + bytes, green from birth: no more than the TWO designed button chips ever ride the row (a flags-duplicate or replacement-pictures chip would breach it), NO chip text carries the replacement vocabulary, and buildMoodleXml\u2019s sha is byte-identical across every chip click the drives made \u2014 the chips are preview-only text; zero export bytes anywhere in the round - RE-SCOPED 2026-12-07 (the first-red catch): the byte law is pinned at the CHIP-CLICK BOUNDARIES - shaPre (captured pre-click), the post-(c)-click sha, the post-(d)-click sha taken BEFORE the typed answer, and the post-flag-route sha, all byte-equal the staged sha - while the drive-3 typed answer (the standing SESSION_EDITS re-bless of the export, its hand-edited chip visible in the evidence) is disclosed post-write as typedByD, never a chip click',
      blue && buttonChips().length <= 2 &&
        !chipTexts().some((t) => t.toLowerCase().indexOf('replac') >= 0) &&
        shaPre !== '' &&
        (shaPostC === undefined || shaPostC === shaPre) &&
        (shaPostDClick === undefined || shaPostDClick === shaPre) &&
        (shaPostFlag === undefined || shaPostFlag === shaPre),
      JSON.stringify({ buttonChips: buttonChips().length,
        chips: chipTexts(),
        shaPre: shaPre,
        shaPostC: shaPostC === undefined ? 'n/a' : shaPostC,
        shaPostDClick: shaPostDClick === undefined ? 'n/a' : shaPostDClick,
        shaPostFlag: shaPostFlag === undefined ? 'n/a' : shaPostFlag,
        typedByD: typedByD === '' ? 'n/a' : typedByD }));
    /* ---- drive 4 + (b): the live lifecycle, LAST (it mutates the kept
     * set; every rider evidence above predates it). The real C1 remove click
     * on A1 + the app's own rerenderPaper: the kept census re-derives to
     * 3 questions / 1 MCQ / 2 SAQ (the PARSE census would still say 4 - the
     * chip reads effectiveQuestions), and the unsupported chip is GONE: its
     * only picture left the paper with A1 (count>0's own exit law). */
    const foldA1b = blue ? fold('A1') : null;
    if (foldA1b) foldA1b.open = true;   /* the edit bar lives inside the open fold - the standing idiom */
    const removeBtn = foldA1b ? Array.from(foldA1b.querySelectorAll('button'))
      .find((b) => b.textContent === '\u2715 Remove question') : null;
    let removedB = false;
    if (removeBtn) {
      removeBtn.click();
      await settle(); await settle();
      removedB = REMOVED_QUESTIONS.has(name + '#A1');
    }
    const txtsB = chipTexts();
    assert('v7/first-load-chips: (b) the live lifecycle \u2014 the REAL edit-mode remove click on A1 (the C1 store write + the app\u2019s own light re-render) re-derives the whole chip family from the LIVE model: the census now reads "kept: 3 questions \u00b7 1 MCQ \u00b7 2 SAQ" (the effective set after the removal, not the parse\u2014the parse census still counts four) and the unsupported-pictures chip has LEFT the row (its count reached zero; count>0 renders BOTH ways) \u2014 born-red on the pre-fix tree: without the chips there is no re-derivation to observe',
      removedB && txtsB.some((t) => t === keptTxt3) &&
        !txtsB.some((t) => t === keptTxt) && !txtsB.some((t) => t === unsupTxt),
      JSON.stringify({ removedB: removedB, keptTxt3: keptTxt3, txtsB: txtsB }));
  } finally {
    /* the j5StagingKit cleanup contract verbatim (the v4i widening): every
     * store this row can touch, deleting by this row's own key prefix; a
     * belt never throws. */
    try {
      for (const k of Array.from(PICTURE_REPLACEMENTS.keys()))
        if (k.indexOf(name + '#') === 0) PICTURE_REPLACEMENTS.delete(k);
      for (const k of Array.from(EDITOR_MEDIA.keys()))
        if (k.indexOf(name + '#') === 0) EDITOR_MEDIA.delete(k);
      for (const k of Array.from(PICTURE_CROPS.keys()))
        if (k.indexOf(name + '#') === 0) PICTURE_CROPS.delete(k);
      for (const k of Array.from(SESSION_EDITS.keys()))
        if (k.indexOf(name + '#') === 0) SESSION_EDITS.delete(k);
      for (const k of Array.from(MANUAL_OVERRIDES.keys()))
        if (k.indexOf(name + '#') === 0) MANUAL_OVERRIDES.delete(k);
      for (const k of Array.from(ADDED_QUESTIONS.keys()))
        if (k.indexOf(name + '#') === 0) ADDED_QUESTIONS.delete(k);
      for (const k of Array.from(REMOVED_QUESTIONS.keys()))
        if (k.indexOf(name + '#') === 0) REMOVED_QUESTIONS.delete(k);
      for (const k of Array.from(QUESTION_ORDER.keys()))
        if (k === name) QUESTION_ORDER.delete(k);
      PAPER_GROUPING.delete(name);
      GROUPING_USER_OFF.delete(name);
      ALLOW_ANYWAY.delete(name);
      PAPER_BLOBS.delete(name);
      EDITING_ON.delete(name);
      if (file) {
        const fi = FILES.indexOf(file);
        if (fi >= 0) FILES.splice(fi, 1);
        for (let i = PAPERS.length - 1; i >= 0; i--)
          if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
      }
      for (const node of Array.from(cards.children)) node.remove();
      for (const node of saved) cards.append(node);
    } catch (beltErr) {
      try { console.error('V7_ROW_CLEANUP_FAILED', beltErr && beltErr.message); } catch (e2) { /* never */ }
    }
  }
}

/** W/Round W \u2014 the row's own body: five asserts, protocol-branched so the
 *  file:// USER mode (the silent no-op) and the http(s) worlds (the live PWA
 *  surface) both hold green at their own truth. NO fetch exists here (CSP
 *  connect-src 'none' \u2014 the manifest/icon content gates live node-side in
 *  the Round-W banks); the row never touches a store, a card, or an export
 *  byte; the ONLY await that can wait is the 8s-capped readiness race, so
 *  the pre-build tree pays one designed burn and RED, never a hang. */
async function checkWPwaInstall(paper, assert) {
  const head = document.head;
  const links = Array.from(head.querySelectorAll('link[rel="manifest"]'));
  const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
  const boot = window.__SW_BOOT__ || null;
  /* (a) the manifest link: exactly one, href manifest.json, same-origin */
  let same = false;
  try {
    const u = new URL(links[0] ? links[0].href : 'x-invalid:', location.href);
    same = u.origin === location.origin;
  } catch (e) { same = false; }
  assert('w/pwa-install: (a) the manifest link \u2014 the head carries EXACTLY ONE <link rel="manifest"> with href "manifest.json", and its resolved URL is same-origin (the offline shell owns its own file, never a cross-origin dependency) \u2014 born-red on the pre-build tree: the link does not exist',
    links.length === 1 && links[0].getAttribute('href') === 'manifest.json' && same,
    JSON.stringify({ count: links.length, href: links[0] ? links[0].getAttribute('href') : null, protocol: location.protocol }));
  /* (b) the protocol-branched offer: over http(s) the boot recorder carries
   *  the guarded shape; over every other scheme (the file:// USER mode
   *  first) the recorder is ABSENT - the registration never ran at all */
  const bHttp = isHttp && !!boot && boot.offered === true && boot.href === 'sw.js' &&
    boot.scope === './' && (boot.state === 'pending' || boot.state === 'ready' || boot.state === 'blocked');
  const bOther = !isHttp && !boot;
  assert('w/pwa-install: (b) the guarded offer \u2014 twin-true by protocol: over http(s) the boot recorded the registration offer ONCE (offered=true, href "sw.js", scope "./", a live state from the designed triad), over every other scheme the recorder is ABSENT (the registration never ran: a silent no-op, the app byte-identical in the USER file mode) \u2014 born-red on the pre-build tree: no recorder exists',
    bHttp || bOther,
    JSON.stringify({ protocol: location.protocol, boot: boot }));
  /* (c) the live registration: over http(s) a registration exists with the
   *  page directory scope, never wider; over other schemes the API was
   *  never touched (the guard never calls it) */
  let regOk = !isHttp, regDetail = { protocol: location.protocol, skipped: !isHttp };
  if (isHttp) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const expected = new URL('./', location.href).href;
      regOk = !!reg && reg.scope === expected;
      regDetail = { protocol: location.protocol, scope: reg ? reg.scope : null, expected: expected };
    } catch (err) {
      regOk = false;
      regDetail = { protocol: location.protocol, err: String(err) };
    }
  }
  assert('w/pwa-install: (c) the live registration \u2014 over http(s) the page carries a service-worker registration whose scope is EXACTLY the served directory ("./", never a byte wider: it can never intercept a sibling app), and the container API was never touched over any other scheme \u2014 born-red on the pre-build tree: nothing registers',
    regOk,
    JSON.stringify(regDetail));
  /* (d) the unblocked, invisible surface: the offer never recorded 'blocked'
   *  over http(s) (the sealed CSP admits the self sw.js: script-src 'self'),
   *  and the only PWA-visible DOM surface is the one head link */
  const dState = !isHttp || (!!boot && boot.state !== 'blocked');
  const pwaNodes = Array.from(document.body.querySelectorAll('[data-sw], [id^="sw-"], [class*="pwa"]')).length;
  assert('w/pwa-install: (d) the unblocked, invisible surface \u2014 over http(s) the recorded state is NEVER "blocked", and the BODY carries zero PWA-marked nodes (a boot-time behaviour with NO visible chrome of its own: no banner, no widget, no dialog, no store, no export byte) \u2014 born-red on the pre-build tree: no state exists to read',
    dState && pwaNodes === 0,
    JSON.stringify({ state: boot ? boot.state : null, pwaNodes: pwaNodes }));
  /* (e) the offline census: over http(s) the install stored the FULL shell
   *  (the cache pconvert-w holding EXACTLY the 25 designed asset urls), so
   *  the app opens with the server gone; over other schemes the caches API
   *  was never touched. The readiness await is race-capped at 8s: the
   *  pre-build tree pays the burn and reads the (empty) truth, it can
   *  never hang the battery. */
  let censusOk = !isHttp, censusDetail = { protocol: location.protocol, skipped: !isHttp };
  if (isHttp) {
    try {
      await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 8000))]);
      const keys = await caches.keys();
      const has = keys.indexOf('pconvert-w') >= 0;
      const cache = has ? await caches.open('pconvert-w') : null;
      const stored = cache ? (await cache.keys()).length : -1;
      censusOk = has && stored === 25;
      censusDetail = { protocol: location.protocol, caches: keys, stored: stored };
    } catch (err) {
      censusOk = false;
      censusDetail = { protocol: location.protocol, err: String(err) };
    }
  }
  assert('w/pwa-install: (e) the offline census \u2014 over http(s) the service worker reached readiness and the cache "pconvert-w" stores EXACTLY the 25 designed asset urls (the full offline shell: the served root + the shell page + the three stylesheets + the two vendored libraries + the fourteen app scripts + the one vendored font + the manifest + both icons), so the app opens with the server gone; over every other scheme the caches API was never touched \u2014 born-red on the pre-build tree: no worker ever installed, the cache never existed',
    censusOk,
    JSON.stringify(censusDetail));
}

/** v4j (Round V13, 7 Dec - the student-view crop round; the author's
 *  morning-verdict OVERRULE of the v4h disclosed boundary): the sv
 *  parity row, born-red on the pre-fix tree. The staging clones the
 *  v4h law row-local: one row-built 130x80 canvas bitmap, the same
 *  FACTS and the same fraction math, three staged entries + one
 *  gone-name ref with NO entry (the quiet-note branch) on A1's stem,
 *  plus the rich-option crop ref on options[0].html; the reweave
 *  reuses the real rebuildPaperBlobs + warmPictureCrops +
 *  renderAllCards road. Every staged mutation rides the mutLog belt
 *  (extended to the option html) and dies in the finally; the ON
 *  premise is the row's own Gate-3 registration overlay (no panel
 *  flip, no re-parse this row, so one staging suffices - the OFF
 *  flip inside leg (e) is a direct assignment that never re-parses
 *  and restores in place). The five legs: (a) the author reference
 *  (green by construction: the landed v4h consult serves the author
 *  card; the rich-option site is measured here for the first time),
 *  (b) the sv stem K-edge (RED pre-fix: the sv served the raw blob
 *  URL while the author served the crop), (c) the sv stem parity
 *  (RED), (d) the sv rich-option parity (RED), (e) the identity set
 *  (green both sides of the fix: the plain site's blob, exactly one
 *  quiet sv-pictnote for the gone name, the OFF-mode + 2-arg
 *  byte-identities - the fix never moves a byte the consult has no
 *  crop for). */
async function checkV4jSvCrop(paper, assert) {
  const cards = $('#cards');
  const saved = Array.from(cards.children);
  const name = paper.fileName;
  const file = new File([SELFTEST_BYTES['autoadmit']],
    FIXTURE_PINS['autoadmit'].path.split('/').pop());
  const settle = () => new Promise((r) => setTimeout(r, 40));
  const paper0 = paper;   /* the runner's parse; no flip, no re-parse this row */
  const entry = () => PAPERS.find((e) => e.file === file);
  const live = () => { const e = entry(); return e && e.paper ? e.paper : paper0; };
  const byid = (id, type) => live().questions.find((q) => q.id === id && (!type || q.type === type));
  const DATA_PNG = 'data:image/png;base64,';
  /* the v4h-cloned deterministic source bitmap (130x80) + the facts
   *  that crop it exactly like Word would: the same fraction math the
   *  02 helper runs - round(W*frac/100000) per side. */
  const srcBmp = document.createElement('canvas');
  srcBmp.width = 130; srcBmp.height = 80;
  const sc = srcBmp.getContext('2d');
  sc.fillStyle = '#d8e8f4'; sc.fillRect(0, 0, 130, 80);
  sc.fillStyle = '#6d94c4'; sc.fillRect(0, 0, 65, 40);
  sc.fillStyle = '#33507a'; sc.fillRect(65, 40, 65, 40);
  sc.fillStyle = '#f2f7fc'; sc.fillRect(50, 26, 30, 28);
  const SRC_URL = srcBmp.toDataURL('image/png');
  const SRC_B64 = SRC_URL.slice(SRC_URL.indexOf(',') + 1);
  const FACTS = { l: 20000, t: 25000, r: 30000, b: 12500 };
  const CROP_W = (130 - Math.round(130 * FACTS.r / 100000)) - Math.round(130 * FACTS.l / 100000);
  const CROP_H = (80 - Math.round(80 * FACTS.b / 100000)) - Math.round(80 * FACTS.t / 100000);
  const mkEntry = (relId, nm, alt, facts) => ({ relId: relId, name: nm, ext: 'png',
    mime: 'image/png', supported: true, base64: SRC_B64, width: 130, height: 80,
    srcRect: facts ? Object.assign({}, FACTS) : null, alt: alt });
  const REFC = '<img src="@@PLUGINFILE@@/v4j-crop.png" alt="v4j crop">';
  const REFO = '<img src="@@PLUGINFILE@@/v4j-opt.png" alt="v4j opt">';
  const REFP = '<img src="@@PLUGINFILE@@/v4j-plain.png" alt="v4j plain">';
  const REFG = '<img src="@@PLUGINFILE@@/v4j-gone.png" alt="v4j gone">';   /* NO entry: the quiet-note branch */
  /* belt: the staged mutations, logged once, reverted in the finally */
  let mutLog = null;
  const stage = () => {
    const a1 = byid('A1', 'multichoice');
    if (!a1 || !(a1.options || []).length) return false;
    mutLog = { q: a1, html: a1.html || '', len: (a1.files || []).length,
      optIdx: 0, optHtml: a1.options[0].html || '' };
    (a1.files = a1.files || []).push(
      mkEntry('rIdV4JA', 'v4j-crop.png', 'v4j crop', true),
      mkEntry('rIdV4JB', 'v4j-opt.png', 'v4j opt', true),
      mkEntry('rIdV4JC', 'v4j-plain.png', 'v4j plain', false));
    a1.html = (a1.html || '') + REFC + REFG + REFP;
    a1.options[0].html = (a1.options[0].html || '') + REFO;
    return true;
  };
  const reweave = async () => {
    rebuildPaperBlobs(name, live());
    await warmPictureCrops(name, live(), REPARSE_EPOCH);
    renderAllCards();
    await settle(); await settle();
  };
  const cardEl = () => { const e = entry(); return e && e.cardEl ? e.cardEl : null; };
  const imgsOf = (qid) => { const c = cardEl(); const f = c
    ? c.querySelector('details.q[data-qid="' + qid + '"]') : null;
    return f ? Array.from(f.querySelectorAll('.preview-rich img')) : []; };
  const imgByAlt = (root, alt) => root
    ? (Array.from(root.querySelectorAll('img')).find((im) => im.getAttribute('alt') === alt) || null)
    : null;
  try {
    FILES.push(file);
    PAPERS.push({ file, paper, freshParse: true });
    renderAllCards();
    await settle(); await settle();
    const on0 = SETTINGS.applyWordCrops === true;   /* the row's own overlay premise */
    const staged0 = stage();
    await reweave();
    const blobMap = PAPER_BLOBS.get(name) || new Map();
    /* ---- (a) the author reference: the warm records + the author card
     *  at the stem, the rich-option and the plain sites. */
    const rec = PICTURE_CROPS.get(name + '#v4j-crop.png');
    const recO = PICTURE_CROPS.get(name + '#v4j-opt.png');
    const recP = PICTURE_CROPS.get(name + '#v4j-plain.png');
    const CROP_B64 = rec && rec.crop ? rec.crop.base64 : null;
    const warmOk = !!rec && rec.why === 'cropped' && !!rec.crop &&
      rec.crop.mime === 'image/png' &&
      rec.crop.width === CROP_W && rec.crop.height === CROP_H &&
      rec.crop.base64 !== SRC_B64 &&
      JSON.stringify(rec.srcRect) === JSON.stringify(FACTS) &&
      !!recO && !!recO.crop && recO.crop.width === CROP_W && recO.crop.height === CROP_H &&
      recO.crop.base64 !== SRC_B64 &&
      !!recP && recP.why === 'no-facts' && recP.crop === null && recP.srcRect === null;
    const a1imgs = imgsOf('A1');
    const imgOf = (alt) => a1imgs.find((im) => im.getAttribute('alt') === alt) || null;
    const auCrop = imgOf('v4j crop');
    const auOpt = imgOf('v4j opt');
    const auPlain = imgOf('v4j plain');
    const authorOk = staged0 && !!CROP_B64 &&
      !!auCrop && auCrop.getAttribute('src') === DATA_PNG + CROP_B64 &&
      !!auOpt && auOpt.getAttribute('src') === DATA_PNG + CROP_B64 &&
      !!auPlain && (auPlain.getAttribute('src') || '').indexOf('blob:') === 0;
    assert('v4j/sv-crop: (a) the author reference, green by construction \u2014 the round\'s premise holds (applyWordCrops ON by the row\'s own Gate-3 registration overlay), the staging landed on A1 (three file entries + the stem refs + options[0].html) and one reweave ran through the real rebuildPaperBlobs + warmPictureCrops + renderAllCards road, the WARM records name themselves cropped with the EXACT fraction math (65x50 at l/t/r/b 20000/25000/30000/12500, PNG re-encode, bytes differing from the source bitmap, both crop-bearing names; the plain entry no-facts with a null crop AND a null srcRect), and the AUTHOR card serves through the landed v4h consult: both crop imgs\' srcs are the warmed record\'s own data-URI, at the STEM site AND at the rich-OPTION site (12-ui:3834 + :3898 both pass paper.fileName \u2014 the option site measured for the first time), while the plain site keeps its blob: URL',
      on0 && warmOk && authorOk,
      JSON.stringify({ on0: on0, staged0: staged0, warmOk: warmOk,
        cropW: CROP_W, cropH: CROP_H,
        rec: rec ? { why: rec.why, w: rec.crop && rec.crop.width, h: rec.crop && rec.crop.height } : null,
        recO: recO ? { w: recO.crop && recO.crop.width, h: recO.crop && recO.crop.height } : null,
        recP: recP ? { why: recP.why, crop: !!recP.crop, srcRect: recP.srcRect } : null,
        auCrop: !!auCrop, auOpt: !!auOpt, auPlain: !!auPlain,
        auCropSrc: auCrop ? String(auCrop.getAttribute('src')).slice(0, 30) : null,
        auOptSrc: auOpt ? String(auOpt.getAttribute('src')).slice(0, 30) : null,
        auPlainKind: auPlain ? String(auPlain.getAttribute('src')).slice(0, 5) : null }));
    /* ---- the student surface through the REAL builder (model-level,
     *  the standing route; the banner + the SV are the fixture's own). */
    const sv = renderStudentPaper(live(), blobMap);
    const svCrop = imgByAlt(sv, 'v4j crop');
    const svOpt = imgByAlt(sv, 'v4j opt');
    const svPlain = imgByAlt(sv, 'v4j plain');
    assert('v4j/sv-crop: (b) the sv stem K-edge \u2014 the student-view stem img serves the WARMED record\'s own cropped data-URI bytes (data:image/png;base64,<the record\'s base64>), never the raw blob URL: the crop a student sees is the exact crop the author\'s card + export carry, byte-equal (born-red on the pre-fix tree: the sv served the raw blob URL while the author card served the crop \u2014 the disclosed boundary this round overrules)',
      !!CROP_B64 && !!svCrop && svCrop.getAttribute('src') === DATA_PNG + CROP_B64,
      JSON.stringify({ svCrop: !!svCrop,
        svCropSrc: svCrop ? String(svCrop.getAttribute('src')).slice(0, 30) : null,
        kEdge: !!CROP_B64 }));
    assert('v4j/sv-crop: (c) the sv stem PARITY \u2014 the student view and the author preview agree on the SAME fact-bearing picture at the stem site: the sv img\'s src attribute byte-equals the author card\'s img src, with the same alt and the same max-width:100% style on both sides, so the two surfaces of ONE paper can never disagree about one picture again (born-red pre-fix)',
      !!CROP_B64 && !!svCrop && !!auCrop &&
        svCrop.getAttribute('src') === auCrop.getAttribute('src') &&
        svCrop.getAttribute('alt') === auCrop.getAttribute('alt') &&
        svCrop.getAttribute('style') === auCrop.getAttribute('style'),
      JSON.stringify({ svEqAu: !!svCrop && !!auCrop &&
          svCrop.getAttribute('src') === auCrop.getAttribute('src'),
        alt: svCrop ? svCrop.getAttribute('alt') : null,
        style: svCrop ? svCrop.getAttribute('style') : null,
        auStyle: auCrop ? auCrop.getAttribute('style') : null }));
    assert('v4j/sv-crop: (d) the sv rich-option PARITY \u2014 the option site rides the same consult: the sv\'s own .sv-orich block (renderStudentPaper\'s rich-option route for any <img-carrying option) serves the same cropped data-URI the author card serves in its own option rich block, byte-equal src + alt + style (born-red pre-fix: an option picture was never a second-class picture on the author surface \u2014 only on the student\'s)',
      !!CROP_B64 && !!svOpt && !!auOpt &&
        !!svOpt.closest('.sv-orich') &&
        svOpt.getAttribute('src') === DATA_PNG + CROP_B64 &&
        svOpt.getAttribute('src') === auOpt.getAttribute('src') &&
        svOpt.getAttribute('alt') === auOpt.getAttribute('alt') &&
        svOpt.getAttribute('style') === auOpt.getAttribute('style'),
      JSON.stringify({ svOpt: !!svOpt, inOrich: svOpt ? !!svOpt.closest('.sv-orich') : false,
        svOptSrc: svOpt ? String(svOpt.getAttribute('src')).slice(0, 30) : null,
        svEqAu: !!svOpt && !!auOpt &&
          svOpt.getAttribute('src') === auOpt.getAttribute('src') }));
    assert('v4j/sv-crop: (e) the identity set, green on both sides of the fix \u2014 the student view keeps TODAY\'S bytes everywhere the consult has no crop: the facts-free plain picture serves the SAME blob: URL the author card serves (byte-equal srcs, blob-kind both), the gone name (no entry, no blob) stays exactly ONE quiet sv-pictnote ON THIS PAPER\'S OWN STAGED SITE (naming v4j-gone.png, never a data-pict hook, never an emf-note on this surface), and the OFF-mode + 2-arg byte-identities hold: with the toggle flipped OFF in-row, the 3-arg markup call byte-equals the standing 2-arg call, off3 carrying no data: URI \u2014 so the OFF state and the omitted-fileName state stay identity through the whole surface',
      !!svPlain && !!auPlain &&
        svPlain.getAttribute('src') === auPlain.getAttribute('src') &&
        String(svPlain.getAttribute('src')).indexOf('blob:') === 0 &&
        Array.from(sv.querySelectorAll('.sv-pictnote'))
          .filter((n) => n.textContent.indexOf('v4j-gone.png') >= 0).length === 1 &&
        sv.innerHTML.indexOf('data-pict') < 0 &&
        sv.querySelectorAll('.emf-note').length === 0 &&
        (() => {
          const a1 = byid('A1', 'multichoice');
          if (!a1 || !mutLog) return false;
          const keep = SETTINGS.applyWordCrops;
          SETTINGS.applyWordCrops = false;
          const off3 = studentPreviewMarkup(a1.html, blobMap, name);
          const off2 = studentPreviewMarkup(a1.html, blobMap);
          SETTINGS.applyWordCrops = keep;
          return off3 === off2 && off3.indexOf(DATA_PNG) < 0 &&
            off3.indexOf('sv-pictnote') >= 0;
        })(),
      JSON.stringify({ svPlainEqAu: !!svPlain && !!auPlain &&
          svPlain.getAttribute('src') === auPlain.getAttribute('src'),
        plainKind: svPlain ? String(svPlain.getAttribute('src')).slice(0, 5) : null,
        goneNotes: Array.from(sv.querySelectorAll('.sv-pictnote'))
          .filter((n) => n.textContent.indexOf('v4j-gone.png') >= 0).length,
        totalNotes: sv.querySelectorAll('.sv-pictnote').length,
        emfNotes: sv.querySelectorAll('.emf-note').length }));
  } finally {
    /* the v4h finally belt, extended to the option html: revert every
     *  staged mutation, purge this paper's v4j- cache keys, splice the
     *  row's file + papers entry, restore the cards. No panel opened,
     *  no fold opened, no settings flip left standing (the harness
     *  restores SETTINGS; the OFF probe restored itself). */
    if (mutLog) {
      try {
        mutLog.q.html = mutLog.html;
        if (mutLog.q.files && mutLog.q.files.length > mutLog.len) mutLog.q.files.length = mutLog.len;
        if (mutLog.q.options && mutLog.q.options[mutLog.optIdx])
          mutLog.q.options[mutLog.optIdx].html = mutLog.optHtml;
      } catch (e) { /* a belt never throws */ }
    }
    for (const k of Array.from(PICTURE_CROPS.keys()))
      if (k.indexOf(name + '#v4j-') === 0) PICTURE_CROPS.delete(k);
    const fi = FILES.indexOf(file);
    if (fi >= 0) FILES.splice(fi, 1);
    for (let i = PAPERS.length - 1; i >= 0; i--)
      if (PAPERS[i] && PAPERS[i].file === file) PAPERS.splice(i, 1);
    for (const node of Array.from(cards.children)) node.remove();
    for (const node of saved) cards.append(node);
  }
}

/** Runs the self-test suites over the fixtures currently held. opts: { host?, bytes? }

 *  — bytes is the accumulated drop store (pin key → Uint8Array), Gate-3
 *  drop-based mode: no fetches exist any more (CSP connect-src 'none').
 *  Every run emits a SELFTEST_RESULT console record; the aggregate lands in
 *  SELFTEST_ALL (and window.__selftestAll) — the harvest format for gate notes. */
async function runSelfTestSuites(opts) {
  opts = opts || {};
  /* Rider U9: every sweep first awaits the selftest-only overlay loader's
   *  readiness promise (the top of this file) — merged, failed, or the
   *  mode never asked — so no suite can ever race the real-pins merge.
   *  Plain loads never call here at all. */
  await SELFTEST_REAL_READY;
  const host = opts.host || $('#cards');
  const ctx = { papers: {} };
  const bytes = opts.bytes || {};   // pin key → Uint8Array (drop-based, Gate 3)
  const records = [];
  const emitRecord = (record) => {
    records.push(record);
    console.log('SELFTEST_RESULT ' + JSON.stringify({
      name: record.name, fixture: record.fixture || null,
      passed: record.passed, total: record.total, allPassed: record.allPassed,
      failures: record.results.filter((r) => !r.ok).map((r) => ({ name: r.name, detail: r.detail })),
    }));
    renderSelfTestCard(host, record);
  };

  // identity: every fixture we hold bytes for must match its pinned hash
  // (bytes arrive via drops only — CSP connect-src 'none' means no fetches)
  for (const key of Object.keys(bytes)) {
    const { assert, done } = makeAssert();
    const sha = sha256Bytes(bytes[key]);
    assert('fixture identity: ' + key + ' bytes match pinned SHA-256',
      sha === FIXTURE_PINS[key].sha256, 'got=' + sha + ' pin=' + FIXTURE_PINS[key].sha256);
    emitRecord(Object.assign({ name: 'fixture-identity/' + key, fixture: key }, done()));
  }
  // run suites whose fixture is available (file:// drops: the rest are skipped)
  for (const run of SELFTEST_SUITES) {
    if (run.fixture && !bytes[run.fixture]) continue;
    if (run.fixture && !(run.fixture in FIXTURE_PINS)) continue;   // SCRUB-1: registry row absent (overlay missing) → skip cleanly
    const { assert, done } = makeAssert();
    let paper = null;
    // Gate 3: EVERY suite — units included — runs from DEFAULT_SETTINGS +
    // run.settings so the evidence never depends on whatever the user last
    // chose in the panel (or persisted in localStorage — the self-test page
    // never reads it). The live SETTINGS is snapshotted and restored after.
    const snap = Object.assign({}, SETTINGS);
    for (const k of Object.keys(SETTINGS)) delete SETTINGS[k];
    // SCRUB-1: settings may be a thunk — the overlay-bound stop-phrase row
    // defers its expects deref to run time; the suite is skipped whenever
    // the overlay is absent, so the thunk never runs there.
    Object.assign(SETTINGS, DEFAULT_SETTINGS,
      (typeof run.settings === 'function' ? run.settings() : run.settings) || {});
    try {
      if (run.fixture) {
        const basename = FIXTURE_PINS[run.fixture].path.split('/').pop();
        paper = await parseDocx(new File([bytes[run.fixture]], basename));
        if (run.keepPaper) ctx.papers[run.fixture] = paper;
        window.__lastPaper = paper;
      }
      await run.run(paper, assert, ctx);
    } catch (err) {
      assert(run.name + ': run completed without exception', false,
        (err && err.message) ? err.message : String(err));
    } finally {
      for (const k of Object.keys(SETTINGS)) delete SETTINGS[k];
      Object.assign(SETTINGS, snap);
    }
    emitRecord(Object.assign({ name: run.name, fixture: run.fixture || null }, done()));
  }

  const aggregate = {
    allPassed: records.length > 0 && records.every((r) => r.allPassed),
    runs: records.length,
    passed: records.reduce((s, r) => s + r.passed, 0),
    assertions: records.reduce((s, r) => s + r.total, 0),
    perRun: records.map((r) => ({ name: r.name, allPassed: r.allPassed, passed: r.passed, total: r.total })),
  };
  window.__selftestAll = aggregate;
  console.log('SELFTEST_ALL ' + JSON.stringify(aggregate));
  return aggregate;
}
