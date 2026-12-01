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
   *  D-10 iterate trail (Gate 2): A5/A6 were 'no-correct-answer' under D-06
   *  because highlighting was the only recognised marking and nothing is
   *  highlighted in them. The marking-variants census (tools/marking-census.ps1)
   *  showed FFFF00 paragraph-mark SHADING on A5 opt1 / A6 opt2; D-10 admits
   *  paragraph-mark shading (same rule as A27's paragraph-mark highlight) so
   *  both questions are now marked and their flags clear. User can veto via
   *  the detectShading toggle (restores D-06 exactly — asserted in suite). */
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
  moduleCode: '4BBP0133', moduleName: 'Science of Medicines',
  periodDate: 'August 2026', periodNumber: 3,
  equationUnsupportedFlags: 0,
  droppedBoilerplate: ['Answer all 6 questions.'],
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
  moodleXmlSha256: '0AEC6B7C2F3BA2E7D04B19189B3FE7666B257C90B2873FF6E6DFCA1582DF3548',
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
  cueBoldXmlSha256: 'B5057F634C7D3D0271FEFFB45B19ADBB164D57F9FBDEF709FD1B52C3C4A33CE9',
  // J/D-29 pinned at the :9102 gates (28 Nov; deliberate red at build, green
  //  before the pin): the answers-OFF cue export = DEFAULT + the 26 cued
  //  stem/notes bolds. cueAnswersXmlSha256 below is the separate parity pin
  //  (both switches ON == I-era bytes), asserted by the cue-answers suite.
  cueAnswersXmlSha256: '12180BCBC2EFCEC167808C4B1429829D50E3FA4AEC2EF81B94AE635575192B8D',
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
  goldenMcqOnlySha256: '540C2BD525A0086A3598FBA51266745FFF1E75C6368AAB52E65D1A8060017C5B',
  goldenSaqOnlySha256: '4E73D85B9500D3A6ABB8EB2A8139F90C217D761843AFCFF4F1B1F04A9C047BF1',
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
 *  base state): 4BBA1003's 13 cue bolds ALL live in its options, so with
 *  the answers switch off its ON export IS the default export,
 *  byte-for-byte — pinned by that equality in the suite (no hash needed;
 *  the null convention). 5BBA2300 keeps only its two stem "not" bolds
 *  (B2/B4) outside the options — deliberate-red re-measure. The H/I-era
 *  measured hashes for these rows moved behind the answers switch (see
 *  CUE_ANSWERS_ON_PINS); 5BBA's BD52B01F… went further — it also carried
 *  the DELTA whole-piece bold Switch 1 contributed, which D-29 retired.
 *  Hashes only, never content (D-09). */
const CUE_ON_PINS = {
  'continuous-4bba': null,
  'continuous-5bba': '9580ABF890D780FE6C95462025A927DC3E26F5C46713DED205138CBEC85858EE',   // H re-mint (29 Nov): H1 moved the file inline — every multi-section paper
};
/** J/D-29 answers-ON pins (cue switch + cue-words-bold-in-answers on):
 *  4BBA1003 returns EXACTLY its measured I-era bytes (90714C08… — all 13
 *  cue bolds restored in the options; Switch 1 never contributed a byte,
 *  so the hash moves nowhere); 5BBA2300 and the colour-variants twin
 *  re-measure (every DELTA-less cue bold in place: 5BBA = DEFAULT + 8 =
 *  6 options + 2 stems; colvar = DEFAULT + 29 — its 26 cue stem/notes
 *  bolds are the golden's own census (the colour edit changed colours,
 *  never words) plus the twin's 3 case-fold option adds; the +3-only
 *  first-strike census in the suite was test-side, corrected at the
 *  28 Nov gate run).
 *  Hashes only, never content (D-09). */
const CUE_ANSWERS_ON_PINS = {
  'continuous-4bba': '90714C08985A946DDA36D91D7A459317D99DAE6ACCD754801CF16AAFE6128CD9',
  'continuous-5bba': 'E501DDFC5DB8F76D44B42BAD38B8CDB0F78C5C00863CFF65FEE74D3349AB13CE',   // H re-mint (29 Nov): same H1 move — 4bba's single-section pin above is untouched
  'colour-variants': '1B2F345058216F7E554075A0D660F1DCDFFC3351C83ADC916B09498DC1488F8E',   // H re-mint (29 Nov): the H1 inline-category move
};
/** E1 colour pins — both toggles ON, hashes only (D-09; never content).
 *  Measured on the first I/E1 build (27 Nov) from the in-page probes, the
 *  colour-era equivalent of the caps deliberate-red flow: the suites assert
 *  them, so any drift is a red. OFF exports are pinned by construction (no
 *  markers exist when both toggles are off — the OFF bytes ride the
 *  standing default pins, re-minted 29 Nov after H1 moved the categories
 *  inline (the 4BBA single-section pin never moved), asserted by the
 *  default suites + colour/colvar-default). Deltas censused
 *  27 Nov: golden family +15 qtext / +6 option black spans (plus, for the
 *  colour-variants fixture, the A3 blue "graph" + green "shows"); 4BBA +27 /
 *  +82; 5BBA +36 black + 1 grey in question text, +42 in options — every raw
 *  w:color census count minus its whitespace-only runs (a colour never wraps
 *  an empty piece); marking hexes (FF0000 + configured) painted ZERO times
 *  anywhere, in any combination. */
const COLOUR_ON_PINS = {
  'golden': '9E52F3976649150CD15B3B263D6E203A84D1E1910C9D71E282B11B2B0A857BE8',
  'colour-variants': 'C06F4F71B7A38AF31504871100BDFFA62D394A51DB5CE8559CE9077A0F0E4767',
  'continuous-4bba': 'A02BCE294F58EBD75BE15C1AFA2B37CB070DBC18EFF55C5EC5A9B0FA53F0608B',
  'continuous-5bba': '5F0BAAB784971D365285E5BC3FD0D7D9144BA38C734D0D1CCB1A1B9A2CC99498',
};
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
const EDIT_PINS = {
  goldenTextSha256: 'C718A9BA5FB6BEA46B5DD509447656FF5CE228B70F008A474B301BFBCF5E287B',
  goldenStructureSha256: '4F72554756C927154E0AA0070B33B48A42A2334C9EB978B5FF641B5914689937',
  goldenGraderSha256: 'A1ECC8FF4E4D33850FF87F275A6C834FCBA0FF329E1DFC8F37218DF1C3956C29',
  liveWiringSha256: '734714E74C06E30C68253D269AB5B05D063228DF3B30148975E67C781D20B56D',
  /* J/F3 (Round J): the underlined-stem edit — same deliberate-red →
   *  measure → pin discipline as the four above (measured 28 Nov at the
   *  :9102 gate; red at build, pinned once the suite was green). */
  goldenUnderlineSha256: '896B287B9596D6F4D54CE883C4FC302EB7528FB1BEC20EF959A0381DB992C18E',
  /* J/F4 (Round J): the editor-image states, same deliberate-red →
   *  measure → pin discipline — insert-on-golden-stem, replace-existing
   *  (byte swap under the SAME media name), SA-answer insert, and the
   *  F3×F4 combined stem (all measured 28 Nov at the :9102 gate; red at
   *  build, pinned once their suites were green). The revert suite pins
   *  no new hash: its whole point is the standing default pin returning
   *  bit-exact. */
  goldenImageInsertSha256: 'CCC9ACF4F574137E03D46D4AAC48F1CAE8A15E1E80CF0C5AD89D43C09424FFC9',
  goldenImageReplaceSha256: 'F7E14FAA91097918B501E272AA76EB99CEA091329CA761DD12D2C9F26DA75D18',
  goldenImageSaSha256: '9C065F88BF70E7AF313CC122B39D2070647BF69F9052D983897E818128B1167E',
  goldenImageCombinedSha256: '9DE22F127AD81FE29B51C79CABE0E22832DD9ADBE20067977CCEFE14AA649FA3',
};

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
  localeKeySetsSha256: 'EAB97E4BF36B526315535238AA1AAC67B33664F705B863D14C9561728C03F90B',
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
  assert(label + 'module code = 4BBP0133', paper.meta.moduleCode === GOLDEN.moduleCode, String(paper.meta.moduleCode));
  assert(label + 'module name = Science of Medicines', paper.meta.moduleName === GOLDEN.moduleName, String(paper.meta.moduleName));
  assert(label + 'period = August 2026', paper.meta.periodDate === GOLDEN.periodDate, String(paper.meta.periodDate));
  assert(label + 'period number = 3', paper.meta.periodNumber === GOLDEN.periodNumber, String(paper.meta.periodNumber));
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
    q('A1').text.startsWith('A chemical reaction has DH'), q('A1').text.slice(0, 40));
  assert('stem fix: A3 (spaced “A3 ”) text starts with the stem content',
    q('A3').text.startsWith('The graph below shows'), q('A3').text.slice(0, 40));
  assert('stem fix: A31 (tab after the number) text starts clean and is NOT flagged glued',
    q('A31').text.startsWith('Aspirin is not stable') &&
    !q('A31').flags.some((f) => f.code === 'glued-stem'),
    q('A31').text.slice(0, 40) + ' flags=' + q('A31').flags.map((f) => f.code).join(','));
  // Option-label fix (§5.2, verifier 23 Nov): MCQ-09/MCQ-10 options are
  // br-chunks whose Word text STARTS with whitespace — inside the label run
  // (“ A. To reduce ionisation”) or as a space-only run before the label run
  // (MCQ-10 opt b) — so the match/trim disagreement left the author
  // “A./B./C./D.” labels beside Moodle’s own a)…d) re-lettering. Both shapes
  // must resolve to the bare content in the stored plain the writer exports.
  assert('option fix: MCQ-09 options (label inside a space-led run) start at the content',
    q('A9').options[0].plain === 'To reduce ionisation' &&
    q('A9').options[1].plain === 'To increase lipid solubility' &&
    q('A9').options[2].plain.startsWith('To improve water solubility by forming an ionised') &&
    q('A9').options[3].plain === 'To enhance intestinal permeability',
    q('A9').options.map((o) => JSON.stringify(o.plain.slice(0, 30))).join(' '));
  assert('option fix: MCQ-10 options (incl. the space-only-run shape on opt b) start clean',
    q('A10').options.map((o) => o.plain).join('|') ===
      'Solubility is high but permeability is low|Solubility is low but permeability is high|Both solubility and permeability are high|Both solubility and permeability are low',
    q('A10').options.map((o) => JSON.stringify(o.plain)).join(' '));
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
  assert('module code = 4BBP0133', paper.meta.moduleCode === GOLDEN.moduleCode, String(paper.meta.moduleCode));
  assert('module name = Science of Medicines', paper.meta.moduleName === GOLDEN.moduleName, String(paper.meta.moduleName));
  assert('period = August 2026', paper.meta.periodDate === GOLDEN.periodDate, String(paper.meta.periodDate));
  assert('period number = 3', paper.meta.periodNumber === GOLDEN.periodNumber, String(paper.meta.periodNumber));

  // boilerplate
  const dropped = paper.droppedLines.map((t) => t.replace(/\s+/g, ' ').trim());
  assert('dropped boilerplate = ' + GOLDEN.droppedBoilerplate.join(' | '),
    dropped.length === GOLDEN.droppedBoilerplate.length &&
    dropped.every((t, i) => t === GOLDEN.droppedBoilerplate[i]),
    'dropped: ' + JSON.stringify(dropped));

  // content spot-checks (tiny, non-confidential)
  const a1 = q('A1');
  assert('A1 option A text begins “K2”', a1 && a1.options[0].text.startsWith('K2'),
    a1 ? a1.options[0].text.slice(0, 12) : '?');
  const a21 = q('A21');
  assert('A21 (table layout) stem mentions “polymer network”',
    a21 && a21.text.toLowerCase().includes('polymer network'), a21 ? a21.text.slice(0, 60) : '?');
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
  assert('variant option fix: MCQ-10 opt b — space run, “B.” label and wording marker all resolved',
    ID(paper, 'A10').options[1].plain === 'Solubility is low but permeability is high' &&
    ID(paper, 'A10').options[1].html === 'Solubility is low but permeability is high' &&
    ID(paper, 'A10').options.filter((o) => o.correct).length === 1 &&
    ID(paper, 'A10').markingStyle === 'wording',
    JSON.stringify(ID(paper, 'A10').options[1].plain));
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
      stripWordingMarkers('High (correct answer)') === 'High' &&
      stripWordingMarkers('Answer (CORRECT ANSWER) and more') === 'Answer and more',
      stripWordingMarkers('Answer (CORRECT ANSWER) and more'));
    const strippedHtml = stripWordingMarkersFromHtml('Answer <strong>(correct</strong> answer), more');
    assert('[unit] stripWordingMarkersFromHtml tolerates inline tags inside the marker',
      strippedHtml === 'Answer <strong>, more', strippedHtml);
    // D-11 answer transforms
    SETTINGS.capitaliseAnswers = true;
    SETTINGS.trailingFullStop = true;
    assert('[unit] answerTextTransform: capitalise + trailing full stop',
      answerTextTransform('low Tg') === 'Low Tg.' &&
      answerTextTransform('K2 &gt; K1.') === 'K2 &gt; K1.',
      answerTextTransform('low Tg'));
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
      questionEquationChip({ mathCount: 1, html: '<p>Rate <span class="w2m-math">$$Ae^{-Ea/RT}$$</span></p>' })
        === 'equation: Ae^{-Ea/RT}' && questionEquationChip({ mathCount: 0, html: '<p>none</p>' }) === null,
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
    assert('[unit] D-18 cross-ref: flagged ids map to preview labels only (A27 -> MCQ-27); clean/essay-aware',
      flaggedCrossRefs({ questions: [
        { id: 'A27', number: 27, type: 'multichoice', flags: [{ code: 'unsupported-image' }] },
        { id: 'B4', number: 4, type: 'essay', flags: [] },
        { id: 'A5', number: 5, type: 'multichoice', flags: [{ code: 'glued-stem' }, { code: 'marking-conflict' }] }] })
        .join('|') === 'A27 \u2192 listed as MCQ-27 below|A5 \u2192 listed as MCQ-05 below' &&
      flaggedCrossRefs({ questions: [{ id: 'A1', number: 1, type: 'multichoice', flags: [] }] }).length === 0,
      'cross-refs wrong');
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
    {
      const keepNum = SETTINGS.answerNumbering;
      SETTINGS.answerNumbering = 'iii';
      const rowSpan = optionTextSpan(moodleOptionNumber(2), 'K2 exceeds K1 in magnitude', 'raw');
      SETTINGS.answerNumbering = 'none';
      const bare = optionTextSpan(moodleOptionNumber(0), 'x', 'raw');
      SETTINGS.answerNumbering = keepNum;
      assert('[unit] D-21 preview rows: scheme label + stored text stitched byte-exactly through optionTextSpan (none → no label, no stray space)',
        rowSpan.textContent === 'iii. K2 exceeds K1 in magnitude' && bare.textContent === 'x',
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
  assert('writer: category = $course$/top/4BBP0133 P3 August 2026/Section A - MCQ',
    catText === '$course$/top/4BBP0133 P3 August 2026/Section A - MCQ', catText);
  const mcqEls = byType('multichoice'), essayEls = byType('essay');
  const nameOf = (x) => x.getElementsByTagName('name')[0].getElementsByTagName('text')[0].textContent;
  assert('writer: first MCQ name = 4BBP0133-A01 (auto prefix)', nameOf(mcqEls[0]) === '4BBP0133-A01',
    nameOf(mcqEls[0]));
  assert('writer: last essay name = 4BBP0133-B06',
    nameOf(essayEls[essayEls.length - 1]) === '4BBP0133-B06', nameOf(essayEls[essayEls.length - 1]));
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
  assert('writer: D-20: default download is the bare self-contained XML (4BBP0133-moodle.xml, no ZIP)',
    bundle.filename === '4BBP0133-moodle.xml' && bundle.files.length === 0,
    bundle.filename + ' / ' + bundle.files.length + ' files');
  // Archive-extra ZIP + the embed-off byte lineage, seeded in-run and restored.
  const snapInc = SETTINGS.includePictures;
  const snapEmb = SETTINGS.embedImages;
  try {
    SETTINGS.includePictures = true;
    const zipBundle = buildMoodleExport(paper);
    assert('writer: D-20: ZIP bundle (includePictures on) keeps the D-11 shape — 4BBP0133-moodle.zip',
      !zipBundle.error && zipBundle.filename === '4BBP0133-moodle.zip' &&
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
        sha256Text(legacy) === '72A76E4500AB56DAF7FEDFEB1045B99F8EAF3CF9A48189B62683887B771B7039',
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
 *  (“B section.”, raw-XML probe 23 Nov) stops conversion exactly there, so
 *  the model keeps the 40 MCQs and skips every essay — visibly. */
function checkGoldenStopPhrase(paper, assert) {
  assertStemCleanliness(paper, assert, 'stop-phrase ');
  assertOptionLabelsStripped(paper, assert, 'stop-phrase ');
  assert('stop-phrase: conversion stopped at the phrase',
    paper.stoppedAt === 'B section.', 'stoppedAt=' + paper.stoppedAt);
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
    paper.droppedLines.some((t) => t === '[after stop phrase] B section.') &&
    paper.droppedLines.some((t) => t === '[after stop phrase] Answer all 6 questions.'),
    'stopLine=' + paper.droppedLines.includes('[after stop phrase] B section.') +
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
      '$course$/top/4BBP0133 P3 August 2026/Section A - MCQ',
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
 *  prose bolds by user-accepted design ("Does not evaporate" is a
 *  marking note; "the liquid spreads but does not wet the surface" an
 *  MCQ option). TRUE stays plain, no caps EXCEPT appears. */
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
    sha === '18FBF7420AC8AD40A1DA47BCC5B1013BF5471D0667DFFC85636E927DE3326047',
    'got=' + sha.slice(0, 12) + '…');
  assert('colvar/default: moodle.xml validates', !validateMoodleXml(xml), validateMoodleXml(xml) || 'ok');
  assert('colvar/default: OFF export carries ZERO colour spans of any hex',
    xml.indexOf('color:#') < 0, '');
  const A3 = ID(paper, 'A3');
  assert('colvar/default: A3 stem stays plain (the blue/green/red author runs wait for the toggle)',
    !!A3 && A3.html.indexOf('span') < 0 && A3.html.indexOf('The graph below shows a plot of ln[A]') >= 0,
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
    .indexOf('The polymer has a low Tg') : -1;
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
 *  the two REAL papers, censused in-page. 4BBA1003: ON export = DEFAULT +
 *  EXACTLY the 13 case-fold cue bolds, every one a lowercase "not" inside
 *  an option ("Does not relay…", "Adhesions are not known to occur." — any
 *  drift past 13 is a bold regression; its I-era pin stands because Switch
 *  1 never contributed a byte). 5BBA2300: ON = DEFAULT + 8 case-fold
 *  "not" (6 options incl. A28 ×4, stems B2/B4); the H-era <strong>DELTA</strong>
 *  (A20 option C) retired with Switch 1 — its both-switches pin re-measures
 *  deliberately red here; 6 of the 8 bolds sit inside <answer> blocks. The
 *  OFF exports and the default writer pin never move. */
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
   policy switches, module-code mining (inline cover-label token 4BBA,
   guarded file-name token 5BBA), the stray-extra-option review flag
   (verifier call of 26 Nov: keep the option, ask for review) and the
   loud-by-design essay flags for Part-2 model-answer notes. Classic A/B
   papers are untouched by construction: the prescan never marks them
   continuous, so the golden suites keep pinning byte-for-byte. */
function checkContinuous4BBA(paper, assert) {
  const label = 'continuous 4BBA: ';
  assert(label + 'recognised as a content-keyed (continuous) paper',
    paper.continuous === true, 'continuous=' + paper.continuous);
  assert(label + 'module code mined from the inline cover-label token',
    paper.meta.moduleCode === '4BBA1003', 'module=' + paper.meta.moduleCode);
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
      String(a59.text || '').indexOf('neuroplasticity') >= 0,
    a59 ? String(a59.text).slice(0, 60) : 'missing');
  const a33 = ID(paper, 'A33');
  assert(label + 'A33 opens the second auto-numbering block (restart at 33)',
    a33 && a33.options.length === 5 &&
      String(a33.text || '').indexOf('cranial nerves') >= 0,
    a33 ? String(a33.text).slice(0, 60) : 'missing');
}

function checkContinuous5BBA(paper, assert) {
  const label = 'continuous 5BBA: ';
  const mcqs = paper.questions.filter((q) => q.type === 'multichoice');
  const essays = paper.questions.filter((q) => q.type === 'essay');
  assert(label + 'recognised as a content-keyed (continuous) paper',
    paper.continuous === true, 'continuous=' + paper.continuous);
  assert(label + 'no module code in content — backstop mines the file-name token',
    paper.meta.moduleCode === '5BBA2300', 'module=' + paper.meta.moduleCode);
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
  assert(label + 'A22 stray 6th option KEPT and flagged (verifier call)',
    ID(paper, 'A22').options.length === 6 &&
      ID(paper, 'A22').options[5].plain.trim() === 'Low levels of SHH and FGf8 signalling' &&
      ID(paper, 'A22').flags.map((f) => f.code).join('+') === 'unexpected-extra-option',
    ID(paper, 'A22').flags.map((f) => f.code).join('+'));
  assert(label + 'A29 br-glued options split into 5 clean options',
    ID(paper, 'A29').options.length === 5 &&
      ID(paper, 'A29').options[0].plain.indexOf('dermomyotome') >= 0,
    'n=' + ID(paper, 'A29').options.length);
  assert(label + 'A40 unlettered list options: labels discarded, highlight kept',
    ID(paper, 'A40').options.length === 5 &&
      ID(paper, 'A40').options[2].plain.trim() === 'Mesenchyme, blood, epidermis' &&
      ID(paper, 'A40').options[2].correct === true,
    ID(paper, 'A40').options[2].plain);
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
  assert('[unit] F heading: content lines never match (typed stem, numbered topic, instruction)',
    !RE_CONT_PART.test('40. Cells from the ventral marginal region give rise to:') &&
      !RE_CONT_PART.test('1. Multiple choice questions are answered in the booklet') &&
      !RE_CONT_PART.test('Answer all multiple choice questions carefully'),
    '');
  const d1 = continuousStemDecision('57. Which of the following is true?', 57);
  assert('[unit] F stem: typed “57. …” at expected number accepts, separator consumed',
    d1.accept === true && d1.number === 57 && d1.gap === false &&
      d1.rest === 'Which of the following is true?', JSON.stringify(d1));
  const d2 = continuousStemDecision('59. What is the definition of neuroplasticity?', 50);
  assert('[unit] F stem: forward gap accepts with gap=true (papers renumber; warns at parse time)',
    d2.accept === true && d2.number === 59 && d2.gap === true, JSON.stringify(d2));
  const d3 = continuousStemDecision('3.14 m per second', 4);
  assert('[unit] F stem: decimals are content, never stems',
    d3.accept === false && d3.number === null, JSON.stringify(d3));
  const d4 = continuousStemDecision('41. Wrapped continuation of question 40', 45);
  assert('[unit] F stem: numbers going backward stay question text',
    d4.accept === false && d4.number === 41, JSON.stringify(d4));
  assert('[unit] F stem: option lines never open questions (“a) vegT…”)',
    continuousStemDecision('a) all derived from mesoderm', 5).accept === false, '');
  assert('[unit] F stem: no leading number → no decision',
    continuousStemDecision('Discuss the mechanisms', 5).number === null, '');
  const d5 = continuousStemDecision('59. What is the definition of neuroplasticity?', 1);
  assert('[unit] F stem: a number far ahead of the expected sequence accepts with gap=true (warn-and-continue)',
    d5.accept === true && d5.number === 59 && d5.gap === true, JSON.stringify(d5));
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
  assert('[unit] F module: file-name token mines when content has none (5BBA case)',
    moduleCodeFromFileName('5BBA2300 P3 2026 RAS 2025-6 (2 hour).docx') === '5BBA2300',
    String(moduleCodeFromFileName('5BBA2300 P3 2026 RAS 2025-6 (2 hour).docx')));
  assert('[unit] F module: 4BBA-style names mine identically',
    moduleCodeFromFileName('4BBA1003 P3 2026.docx') === '4BBA1003',
    String(moduleCodeFromFileName('4BBA1003 P3 2026.docx')));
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
  assert('[unit] E1 cut: plain escaped prefix cuts exactly as before E1',
    cutEscapedPrefix('60 . In the context', '60 . ') === 'In the context', '');
  assert('[unit] E1 cut: span-wrapped label splits — the colour re-opens on the body (5BBA grey stem)',
    cutEscapedPrefix('<span data-c="191919">2. Describe the body</span>', '2. ') ===
      '<span data-c="191919">Describe the body</span>', '');
  assert('[unit] E1 cut: a label that IS the whole coloured piece drops its marker entirely (4BBA "60 .")',
    cutEscapedPrefix('<span data-c="000000">60 . </span>In the context', '60 . ') === 'In the context', '');
  assert('[unit] E1 cut: any other tag in the prefix window still falls back (null) — H parity',
    cutEscapedPrefix('<strong>60 . </strong>In the context', '60 . ') === null, '');
  assert('[unit] E1 cut: no markers + no head match → null (yesterday’s keep-html fallback)',
    cutEscapedPrefix('Xûnïcode rest', '60 . ') === null, '');
  assert('[unit] E1 cut: entity-escaped prefixes cut cleanly',
    cutEscapedPrefix('A &amp; B rest', 'A &amp; ') === 'B rest', '');
  assert('[unit] E1 cut: visible text disagreeing with the label MISSES — reconstructed continuous stem stays whole (4BBA A28 census)',
    cutEscapedPrefix(' <span data-c="000000">A runner increases</span>', '28 . ') === null, '');
  assert('[unit] E1 cut: the prefix may complete in the trailing text after the last tag (5BBA A22 census)',
    cutEscapedPrefix('<span data-c="000000">22</span>. Retinoic acid', '22. ') === 'Retinoic acid',
    JSON.stringify(cutEscapedPrefix('<span data-c="000000">22</span>. Retinoic acid', '22. ')));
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
  const SYNT = 'live-wiring-suite-4BBP0133.docx';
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
    const pos1 = xml.indexOf('4BBP0133-A01'), pos2 = xml.indexOf('4BBP0133-A02');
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
    /* the K2 headline: untick-to-empty runs the app's own revert route */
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
      assert('manual-mark: K2 fix — untick-all returns A1 exactly to its parsed state (the ghost tick is gone)',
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
 *  option-typing captures, the answer supplied through the real K2 manual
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
    /* the answer, through the real K2 manual tick */
    const fold = foldOf(PAPERS[0].cardEl, 'A2');
    const ticks = Array.from(fold.querySelectorAll('.mark-input'));
    assert('add-mcq: two options render two manual-tick controls (a zero-option blank had none)',
      ticks.length === 2 && ticks.every((c) => !c.checked), '');
    ticks[1].click();
    const A2b = ID(PAPERS[0].paper, 'A2');
    assert('add-mcq: the K2 manual tick resolves the added MCQ — manual style, option 2 correct, flag cleared, guard holds only the parsed three',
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
    const qgroupOn = (card) => card.querySelector('details.qgroup');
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
    assert('grouping: the controls surface in READ mode exactly where the user looks for settings \u2014 a details fold under the card-top controls with the verbatim summary, the checkbox TICKED at rest (I/J2: the default is on), the MCQs-first radio the checked one, BOTH radios enabled, and the plain-English hint',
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
    const cbTick = () => cA.querySelector('details.qgroup input[type=checkbox]').click();
    cbTick();                                                            /* grouping on (MCQs-first default) */
    await new Promise((r) => setTimeout(r, 20));
    cA = PAPERS[0].cardEl;
    Array.from(cA.querySelectorAll('details.qgroup input[type=radio]'))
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
  assert('i18n/completeness: the en universe holds the census (371 keys: 264 strings + 107 parameterised functions; J1/J3/J4 the prior cuts, the R1 rider the warning fn + the markup-toggle pair)',
    enKeys.length === 371 && fnCount === 107, 'got=' + enKeys.length + ' keys / ' + fnCount + ' fns');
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
    const verbatimBad = ['shell.selftest.h2', 'shell.selftest.p', 'about.p2', 'about.p3', 'about.p4']
      .filter((k) => I18N.en[k] !== table[k]);
    assert('i18n/completeness: ' + lang + ' keeps the harness + legal lines byte-English (the disclosed never-translate set)',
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
  /* the K2 cleanup contract, plus the grouping rest-key the re-parse may seed */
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
    SELFTEST_BYTES['tenth'].length === 676698,
    'len=' + String(SELFTEST_BYTES['tenth'].length));
  /* R1 route-fix re-mint (1 Dec): FIX-1 routes the word-first "Section
   *  A/B" headers, so the censused count moves 39 -> 43 (the 4 essay
   *  questions become real: ids B1..B4 on the B side, marks + model
   *  answers), and the essay bodies the pre-fix parse silently dropped
   *  leave the dropped-lines census. Counts + structure codes only,
   *  never content \u2014 the deliberate re-mint of the round, disclosed
   *  like J1/J3/J4. */
  assert('gaps-tenth: the parse holds exactly the censused count \u2014 43 questions: 39 MCQ + 4 essay (R1 route-fix re-mint)',
    paper.questions.length === 43 &&
      paper.questions.filter((q) => q.type === 'multichoice').length === 39 &&
      paper.questions.filter((q) => q.type !== 'multichoice').length === 4,
    'count=' + String(paper.questions.length));
  assert('gaps-tenth: every id is a sectioned scheme code \u2014 the B side holds exactly B1..B4, structure codes only, never content',
    paper.questions.every((q) => /^[AB]\d+$/.test(q.id)) &&
      paper.questions.filter((q) => q.section === 'B').map((q) => q.id).join(',') === 'B1,B2,B3,B4',
    paper.questions.map((q) => q.id).filter((id) => !/^[AB]\d+$/.test(id)).join(','));
  assert('gaps-tenth: the section census is A39/B4 \u2014 the word-first headers route both letters',
    (function () { const s = paper.questions.reduce((a, q) => { a[q.section] = (a[q.section] || 0) + 1; return a; }, {});
      return s.A === 39 && s.B === 4 && Object.keys(s).length === 2; })(),
    JSON.stringify(paper.questions.reduce((a, q) => { a[q.section] = (a[q.section] || 0) + 1; return a; }, {})));
  assert('gaps-tenth: the gap ledger names exactly the censused missing question \u2014 one gap at A19',
    paper.gaps.length === 1 && paper.gaps[0].section === 'A' && paper.gaps[0].number === 19 &&
      Object.keys(paper.gaps[0]).length === 2,
    JSON.stringify(paper.gaps));
  assert('gaps-tenth: the module code matches the file-name witness (parsed under paper.meta)',
    paper.meta.moduleCode === '5BBG0203', String(paper.meta.moduleCode));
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
  const COLVAR_OFF_SHA = '18FBF7420AC8AD40A1DA47BCC5B1013BF5471D0667DFFC85636E927DE3326047';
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
  'golden':          { label: 'golden 4BBP0133 P3 2026 (regression fixture #1)',
                       path: 'fixtures/4BBP0133 P3 2026 MCQ & SAQ.docx',
                       sha256: '5BDE6F7A7568C735F42A89516F2F76807F31C5678299CCB103BBF4B18731B690' },
  'variant':         { label: 'marking-variants 4BBP0133 (regression fixture #2, D-10)',
                       path: 'fixtures/4BBP0133 marking-variants.docx',
                       sha256: '254A73D0853938E23F9FFB8F5DCBA261B6F22D90C8F737615F15593489F819A3' },
  'synthetic-marks': { label: 'synthetic-marks (D-10 matrix)',
                       path: 'fixtures/synthetic-marks.docx',
                       sha256: '2EF19CE70B71B55705384161B2AEC013E376875F037E11A96F946B7A4BAC898D' },
  'synthetic-multi': { label: 'synthetic-multi (multi-answer prototype, Gate 3/4)',
                       path: 'fixtures/synthetic-multi.docx',
                       sha256: '589364411DC7871276F58BD2805E2FCA0B84F59B2BF6C314BD2ABFD3A8EB218C' },
  'synthetic-key':  { label: 'synthetic-answer-key (D-13 matrix)',
                       path: 'fixtures/synthetic-answer-key.docx',
                       sha256: '1FD7D40755C64C365D0F1DB376CA11CE0FFFA8B5BDB2033537ED3626E9D92248' },
  'continuous-4bba': { label: 'continuous 4BBA1003 (new-paper recognition fixture #1, F)',
                       path: 'fixtures/4BBA1003 P3 2026.docx',
                       sha256: 'BCB9FC6FF41B9F118CD4EBCF7DEA43D542077FF03F2E3B5D82083AA717E444C9' },
  'continuous-5bba': { label: 'continuous 5BBA2300 (new-paper recognition fixture #2, F)',
                       path: 'fixtures/5BBA2300 P3 2026 RAS 2025-6 (2 hour).docx',
                       sha256: 'B1544BC0B396C35CF3322A7396EC0B795F558D100B86AF9D230CC091DD19F956' },
  // identity-only at I: this in-place colour edit of the golden (saved out at
  // H so the original stayed byte-pristine) is the E1 colour-writer fixture.
  // Registered in this round (hash measured main-side + worktree-side +
  // verifier-confirmed, gate 2 of Round I); its colour SUITES join when E1
  // builds — gated on the user's Moodle colour rider (Round I, Part 1).
  'colour-variants': { label: 'colour-variants 4BBP0133 (E1 colour-writer fixture, Round I)',
                       path: 'fixtures/4BBP0133 colour-variants.docx',
                       sha256: '05528730DDFCA64B2D5B99B3005DE5108C03795F7B345022242BFCB186FBF903' },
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
  // I/Round I Stage J WITNESS (pack addendum, 30 Nov): the ratified real
  // exam paper. NEVER edit its bytes, NEVER copy it anywhere, NEVER quote
  // its content \u2014 file name + counts + hashes ONLY, exactly what the
  // identity and counts rows assert below. sha256 = the verifier-ratified
  // value, re-measured worktree-side 30 Nov; git blob
  // c2ec1f98df74192179f513a963d0756887b69ace; 676,698 bytes. Its export
  // is asserted LIVE ONLY (the pack's own rule), never pinned.
  'tenth':          { label: 'tenth 5BBG0203 witness (I/Stage J \u2014 identity + counts only, never content)',
                     path: 'fixtures/5BBG0203 January 2027 P1 exam paper.docx',
                     sha256: '6F4678BD5D500797E536DC5B04524C736B5C397A9B2D4717D38223901E159A18' },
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
};

const SELFTEST_SUITES = [
  { name: 'unit', fixture: null, settings: null,
    run: async (paper, assert, ctx) => checkUnits(assert) },
  { name: 'golden/default', fixture: 'golden', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => { runGoldenAsserts(paper, assert); await checkGoldenWriter(paper, assert); } },
  { name: 'golden/red-on', fixture: 'golden', settings: { detectRedFlags: true },
    run: async (paper, assert, ctx) => checkGoldenRedOn(paper, assert) },
  { name: 'golden/shading-off', fixture: 'golden', settings: { detectShading: false },
    run: async (paper, assert, ctx) => checkGoldenShadingOff(paper, assert) },
  { name: 'golden/stop-phrase', fixture: 'golden', settings: { stopPhrases: ['B section.'] },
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
  { name: 'continuous-4bba/default', fixture: 'continuous-4bba', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => checkContinuous4BBA(paper, assert) },
  { name: 'continuous-5bba/default', fixture: 'continuous-5bba', settings: {}, keepPaper: true,
    run: async (paper, assert, ctx) => checkContinuous5BBA(paper, assert) },
  { name: 'continuous-5bba/student-view', fixture: 'continuous-5bba', settings: {},
    run: async (paper, assert, ctx) => checkStudentView(paper, assert, 'continuous-5bba/') },
  { name: 'continuous-4bba/cue-on', fixture: 'continuous-4bba',
    settings: { allCapsCueWords: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'continuous-4bba', { delta: 0, answersDelta: 0, byteEqualDefault: true }, '4bba-cue-on') },
  { name: 'continuous-4bba/cue-answers-on', fixture: 'continuous-4bba',
    settings: { allCapsCueWords: true, cueWordsBoldInAnswers: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'continuous-4bba', { delta: 13, answersDelta: 13,
        pin: CUE_ANSWERS_ON_PINS['continuous-4bba'],
        pinKey: 'CUE_ANSWERS_ON_PINS["continuous-4bba"]' }, '4bba-cue-answers') },
  { name: 'continuous-5bba/cue-on', fixture: 'continuous-5bba',
    settings: { allCapsCueWords: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'continuous-5bba', { delta: 2, answersDelta: 0,
        pin: CUE_ON_PINS['continuous-5bba'],
        pinKey: 'CUE_ON_PINS["continuous-5bba"]' }, '5bba-cue-on') },
  { name: 'continuous-5bba/cue-answers-on', fixture: 'continuous-5bba',
    settings: { allCapsCueWords: true, cueWordsBoldInAnswers: true },
    run: async (paper, assert, ctx) => checkRealPaperCapsOn(paper, assert, ctx,
      'continuous-5bba', { delta: 8, answersDelta: 6,
        pin: CUE_ANSWERS_ON_PINS['continuous-5bba'],
        pinKey: 'CUE_ANSWERS_ON_PINS["continuous-5bba"]' }, '5bba-cue-answers') },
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
            !!A3 && A3.html.indexOf('<span style="color:#45B0E1">graph</span>') >= 0 &&
              A3.html.indexOf('<span style="color:#3A7C22">shows</span>') >= 0,
            JSON.stringify((A3 || { html: '' }).html).slice(0, 200));
          assert('colvar-colour: the red "ln[A]" author run never paints (marking red suppressed)',
            !!A3 && A3.html.indexOf('color:#FF0000') < 0 && A3.html.indexOf('ln[A]') >= 0, '');
        } }, 'colvar-colour') },
  { name: 'colour/marking-guard', fixture: 'variant',
    settings: { colourQuestionText: true, colourAnswerOptions: true, detectRedFlags: true },
    run: async (paper, assert, ctx) => checkColourMarkingGuard(paper, assert, ctx) },
  { name: 'colour/4bba-both-on', fixture: 'continuous-4bba',
    settings: { colourQuestionText: true, colourAnswerOptions: true },
    run: async (paper, assert, ctx) => checkRealPaperColourOn(paper, assert, ctx, 'continuous-4bba',
      { qtext: { '000000': 27 }, opts: { '000000': 82 },
        pin: COLOUR_ON_PINS['continuous-4bba'],
        custom: (paper, assert) => {
          const q60 = paper.questions.find((q) => (q.text || '').indexOf('stroke recovery') >= 0);
          assert('4bba-colour: the typed "60 ." label cut clean, black re-opens on the stem body (census 27 Nov)',
            !!q60 && q60.html.indexOf('<p><span style="color:#000000">In the context of stroke recovery') === 0,
            JSON.stringify((q60 || { html: '' }).html).slice(0, 140));
        } }, '4bba-colour') },
  { name: 'colour/5bba-both-on', fixture: 'continuous-5bba',
    settings: { colourQuestionText: true, colourAnswerOptions: true },
    run: async (paper, assert, ctx) => checkRealPaperColourOn(paper, assert, ctx, 'continuous-5bba',
      { qtext: { '000000': 35, '191919': 1 }, opts: { '000000': 42 },
        pin: COLOUR_ON_PINS['continuous-5bba'],
        custom: (paper, assert) => {
          const q2 = paper.questions.find((q) => (q.text || '').indexOf('trigger male versus female') >= 0);
          assert('5bba-colour: the grey "2. Describe…" stem cuts its label, grey re-opens on "Describe"',
            !!q2 && q2.html.indexOf('<p><span style="color:#191919"><strong>Describe the different mechanisms') === 0 &&
              q2.text.indexOf('2. Describe') !== 0,
            JSON.stringify((q2 || { html: '' }).html).slice(0, 180));
        } }, '5bba-colour') },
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
];

/** Runs the self-test suites over the fixtures currently held. opts: { host?, bytes? }
 *  — bytes is the accumulated drop store (pin key → Uint8Array), Gate-3
 *  drop-based mode: no fetches exist any more (CSP connect-src 'none').
 *  Every run emits a SELFTEST_RESULT console record; the aggregate lands in
 *  SELFTEST_ALL (and window.__selftestAll) — the harvest format for gate notes. */
async function runSelfTestSuites(opts) {
  opts = opts || {};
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
    const { assert, done } = makeAssert();
    let paper = null;
    // Gate 3: EVERY suite — units included — runs from DEFAULT_SETTINGS +
    // run.settings so the evidence never depends on whatever the user last
    // chose in the panel (or persisted in localStorage — the self-test page
    // never reads it). The live SETTINGS is snapshotted and restored after.
    const snap = Object.assign({}, SETTINGS);
    for (const k of Object.keys(SETTINGS)) delete SETTINGS[k];
    Object.assign(SETTINGS, DEFAULT_SETTINGS, run.settings || {});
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
