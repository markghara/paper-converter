'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 1 — CONSTANTS & NAMESPACES
   ══════════════════════════════════════════════════════════════════════════ */
const NS = {
  w:  'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
  m:  'http://schemas.openxmlformats.org/officeDocument/2006/math',
  a:  'http://schemas.openxmlformats.org/drawingml/2006/main',
  r:  'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  pic:'http://schemas.openxmlformats.org/drawingml/2006/picture',
  wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing',
  pr: 'http://schemas.openxmlformats.org/package/2006/relationships',
};

/** Default conversion settings (D-10 marking · D-11 writer · D-13 answer key ·
 *  Gate-3 settings panel). SETTINGS is a live working clone of the defaults:
 *  the panel, "Restore defaults" and the self-test suites all rebuild from
 *  DEFAULT_SETTINGS so self-test evidence stays deterministic whatever was
 *  last chosen in the UI (self-test mode never reads localStorage at all). */
const DEFAULT_SETTINGS = {
  /* D-10 marking framework (amends D-06). Precedence — the highest style that
     marks any option wins: wording marker > highlight (colour set below) >
     shading (fills below) > text colour (font colours below; MCQ options
     only — the SAQ red answer-locator is untouched) > underline.
     Two styles marking DIFFERENT options in one question → higher wins + a
     per-question ‘marking-conflict’ flag. Zero marked → ‘no-correct-answer’. */
  detectWordingMarker: true,  // markers below also get STRIPPED from exported option text
  wordingMarkers: ['(correct answer)'],
  detectHighlight: true,      // primary (D-06); colour set decided by the chips below
  highlightAnyColour: true,   // Gate-3 chip master switch: any highlight colour counts…
  highlightColours: [],       // …or only the picked colours when the switch is off
  detectShading: true,        // shading fill as marking (golden/variant A5/A6 evidence)
  shadingFills: ['FFFF00'],   // fills that count — default yellow; the grey F5F5F5
                               // advice-box fill stays excluded (census evidence)
  detectRedFlags: false,      // MCQ answer marking via coloured text (off by default)
  textColourValues: ['FF0000'], // font colours that count (default: red text)
  detectUnderline: false,    // MCQ answer marking via underline (off by default)
  answerRedAlwaysForSaq: true, // red font always locates SAQ answer blocks (B4 evidence)
  /* D-13 answer-key section (Gate-2 seam). If the paper ends in a key section
     (heading phrase from answerKeyHeadings — case-insensitive full match,
     trailing punctuation tolerated), its entries supply correct answers by
     question number: ‘A1: B’, ‘1. B’, ‘Question 3 — D’, multi-letter
     ‘4. B and D’ (→ multiple-correct-answers) and two-column Q#|Answer table
     rows. The key beats every visual style; disagreement raises
     marking-conflict; questions absent from the key get answer-key-missing
     while keeping their visual marking. With detection off the section is
     not intercepted at all — heading and entries fall to the dropped-lines
     review list and marking stays purely visual. */
  detectAnswerKey: true,
  answerKeyHeadings: ['Answer Key', 'Answers', 'Solutions'],
  /* Gate-3 parsing options (defaults = exact Gate-2 behaviour) */
  answerKeyEntryPatterns: [], // custom entry regexes; group 1 = question number, 2 = answer letters
  extraAnswerLabels: [],      // extra phrases that head a SAQ model-answer block
  stopPhrases: [],            // whole lines that end conversion; the rest is skipped (visible)
  allCapsCueWords: false,     // H Switch 2 → J/D-29: cue words → <strong data-cue> markers at parse,
                              // whole-word in ANY capitalisation (I rider 27 Nov; \b unchanged);
                              // finalisation keeps the bolds everywhere except the MCQ answer
                              // options, which the switch below alone controls. D-29: the Switch-1
                              // ALL-CAPS runs switch is retired (deleted above with its fence/length
                              // machinery and its settings row — defaults never moved)
  cueWordsBoldInAnswers: false, // J/D-29 (Round J, user ask 28 Nov): NEW switch, default OFF — when
                              // on, cue bolds appear inside the MCQ answer options too. OFF keeps
                              // every option byte exactly today's (the markers unwrap to plain text);
                              // never touches marking, marks or the essay model answers
  emphasisWords: ['NOT', 'EXCEPT'], // the cue list — user-editable (was H's D-24 fixed const)
  stripQuestionNumbers: true,  // I/Round I (D-38 J1): a leading whole-number label (“1.”,
                              // “12)”, “3 -”, “7 ”) leaves the STEM TEXT the preview renders
                              // and the export serialises. Identity — questions' A#/B# numbers,
                              // names, section codes, ids — derives from the resolver's own
                              // label consumption BEFORE this strip, so nothing but the visible
                              // text moves; decimals (“1.5 mL”) and ranges (“2016-2020”,
                              // “3 - 4”) never match the recognizer by construction. OFF =
                              // every label stays exactly as typed (the pre-J1 behavior).
  stripQuestionNumbersThroughMarkup: true, // R1 route-fix rider (FIX-2): the SAME strip, html side.
                              // Measured defect (the tenth real-paper witness): all stems keep their
                              // typed label in the model html while the plain already lost it —
                              // the label runs are bold/bold-split, and the strict cut
                              // (cutEscapedPrefix) declines any non-marker tag inside the
                              // label window, so read preview, edit fields, student view and
                              // export all disagreed with the plain parse. ON: a markup-aware
                              // cut (05-inline-content-lines.js) removes exactly the SAME
                              // byte window the plain lost — the provenance is unchanged (the
                              // esc comes from the plain's own consumed prefix, per segment
                              // verified), so real-content numbers can never be eaten. OFF:
                              // today's byte behavior exactly (strict cut only, whole-html
                              // fallback). Both toggles off = the pre-J1 bytes. Identity is
                              // never involved: the resolver consumed the labels first.
  colourQuestionText: false,  // E1 (Round I, verifier-approved 27 Nov): author run colours →
                              // <span style="color:#…"> in question text (stems + SAQ bodies).
                              // OFF (default) = zero markers at parse = pre-E1 bytes exactly
  colourAnswerOptions: false, // E1: author run colours → MCQ options. Marking hexes (FF0000 +
                              // configured textColourValues) never paint anywhere, in any combination
  convertEquations: true,     // OMML → LaTeX; off = plain-text equations only
  mathView: 'typeset',        // D-19 PREVIEW-ONLY: 'typeset' = KaTeX renders the
                              // equation spans in the preview (display mode); 'raw'
                              // = today’s $$…$$ source mirror. Writer/export untouched.
  /* D-11 conversion options (writer + model) */
  leadingZeros:    true,   // A01 … A40, B01 … names
  answerNumbering: 'ABCD',
  shuffleAnswers:  false,  // D-11: default OFF (briefly true at Gate 2 — corrected 23 Nov)
  capitaliseAnswers: false, // writer: uppercase the first letter of each answer text
  trailingFullStop: false,  // writer: append “.” to answers that lack terminal punctuation
  embedImages: true,        // D-20: referenced pictures travel INSIDE moodle.xml as base64 <file>
                           // decls — the single XML file is self-contained for Moodle import
  includePictures: false,  // D-20: the ZIP bundle is the ARCHIVE EXTRA now (true was the
                           // D-11–D-19 default; the XML carries the pictures either way)
  namePrefixMode:  'auto', // 'auto' = module code from cover, '' = none, other = literal prefix (Gate 3)
  minOptions:      2,
  /* Gate-3 export options */
  categoryBase: '',         // '' = category derived from the cover page (module + period)
  outputMode: 'per-file',   // 'per-file' | 'combined'
  exportGuard: true,        // block download while marking flags are unresolved
  /* V/Round V part 5 (v4e, 5 Dec) — the marks ladder quartet. Every exported
     <defaultgrade> resolves through ONE ladder (09's resolvedQuestionMarks,
     the writer's own lines): manual marks (the per-question edit-bar input,
     replayed through SESSION_EDITS as the single `marks` field on the exact
     stem/grader-capture entry shape) > text-derived marks (RE_MARKS — the
     ONLY text law — summing the question's own text when the per-type toggle
     is on) > the per-type default here. Defaults reproduce TODAY's exports
     byte-for-byte: MCQ text off + MCQ default 1 gives the retired writer
     hardcode its own '1.0000000'; SAQ text on + SAQ default 0 keeps the v4d
     essay derivation exactly where it stands. Parse behaviour outside the
     ladder is byte-frozen — these four keys move export bytes only. */
  marksFromTextMcq: false,   // MCQs by stem-only text when enabled (off by default)
  marksMcqDefault:  1,       // the MCQ rung when no text marks apply
  marksFromTextSaq: true,    // essays by stem text — the standing v4d derivation
  marksSaqDefault:  0,       // the essay rung when no text marks apply
  /* v4h (Round V10, 6 Dec -- Word picture crops, the round's ONE checked
     setting): OFF by default -- every exported picture stays exactly
     today's bytes (the srcRect facts 05 records on the file entries ride
     the model; nothing consumes them until this is ON). When ON, a
     picture Word cropped on the page is cropped the same way in the
     card preview AND its <file> embed exports the cropped re-encode
     (PNG -- the one lossless form a cut bitmap can keep; a JPEG source
     grows, disclosed) through the ONE shared consult in 02; the
     picture NAME never moves (PLUGINFILE references byte-held), and
     the ZIP manifest route + the student view keep today's bytes
     (disclosed boundaries). Entries without facts -- the empty
     <a:srcRect/> and every uncropped picture -- are byte-identical in
     every state. */
  applyWordCrops: false,
  /* gsp (Round V15, 7 Dec) - the grading + settings trio. All three are
     writer/parse-visible only where the author acts: (1) the ssi toggle
     rides the per-question <showstandardinstruction> emission (the
     writer's own consult; the panel row sits in the conversion family);
     (2) the strip master toggle gates the PARSE-TIME formatting
     normalizer (09's finaliseQuestion, LAST in the styling pipeline -
     paper-derived wrappers die while ON, marking detection + flags stay
     computed pre-strip; session edits replay AFTER the parse, so the
     strip never runs on author-made changes, VERBATIM LAW); stored
     settings WITHOUT the field keep the default = ON (the loader's
     DEFAULT-known-keys law, so old stored settings never break);
     (3) the settings-level default negative % seeds ONLY the
     author-added MCQs (the onAddQuestion click writes it into that
     question's session entry) - ZERO parse-time auto-apply, so an
     untouched parsed question NEVER picks it up and untouched exports
     stay byte-legacy. */
  showStandardInstruction: true,   // per-question <showstandardinstruction>1|0</showstandardinstruction>; back-compat: stored-absent reads as 1
  stripFormatting: true,          // parse-time strip of paper-derived strong/em/u/colour spans; OFF = byte-faithful legacy
  defaultNegativePercent: 0,      // seeds NEW (session-added) questions' wrong answers; 0 = no seed
};
const SETTINGS = Object.assign({}, DEFAULT_SETTINGS);

/** v4h (Round V10 -- word-crop): the warm per-paper crop cache. Keyed
 *  fileName + '#' + part name, value { why, srcRect, crop:
 *  { base64, mime, width, height } | null } -- written by the
 *  reparseAll warm fill (12-ui, toggle-INDEPENDENT so any repaint that
 *  consults serves the crop without re-deriving anything), read only by
 *  02's pictureCropFor -- the ONE toggle consult of the round. */
const PICTURE_CROPS = new Map();

/** Word highlight colours — the closed enumeration of w:highlight (ECMA-376). */
const ALL_HIGHLIGHT_COLOURS = new Set(['yellow', 'brightGreen', 'green', 'cyan', 'magenta', 'blue',
  'red', 'darkBlue', 'darkCyan', 'darkGreen', 'darkMagenta', 'darkRed', 'darkYellow',
  'darkGray', 'lightGray', 'black', 'white']);
/** Gate-3 colour chips: the effective allowlists are derived from SETTINGS at
 *  parse time (every settings change re-parses, so capture re-intersects).
 *  Raw values are capured per run/line/paragraph; only the intersection with
 *  these sets counts as marking. Defaults reproduce the Gate-2 behaviour
 *  exactly: any highlight colour · yellow shading · red text. The grey
 *  F5F5F5 advice-box fill (census evidence in both real fixtures) stays
 *  excluded because it is not in the default fill list. */
const effectiveHighlightColours = () =>
  SETTINGS.highlightAnyColour ? ALL_HIGHLIGHT_COLOURS : new Set(SETTINGS.highlightColours);
const effectiveShadingFills = () =>
  new Set((SETTINGS.shadingFills || []).map((f) => String(f).toUpperCase()));
const effectiveTextColours = () =>
  new Set((SETTINGS.textColourValues || []).map((c) => String(c).toUpperCase()));

function hasWordingMarker(text) {
  return SETTINGS.wordingMarkers.some((m) => text.toLowerCase().includes(m.toLowerCase()));
}
function stripWordingMarkers(text) {
  let out = text;
  for (const m of SETTINGS.wordingMarkers) {
    const rx = new RegExp(m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    out = out.replace(rx, '');
  }
  /* End-of-option markers (variant A10 evidence) leave trailing whitespace —
   * otherwise stripped text would never equal the golden text. */
  return out.replace(/\s+([.,;:)])/g, '$1').replace(/ {2,}/g, ' ').trim();
}
/** Wording-marker strip for escaped HTML content — tolerant of inline tags
 *  (<strong>…) inside the marker, since Word can split it across runs. */
function stripWordingMarkersFromHtml(html) {
  let out = html;
  for (const m of SETTINGS.wordingMarkers) {
    let body = '';
    for (const ch of escapeHtml(m)) {
      body += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:<\\/?[a-zA-Z][^>]*>)?';
    }
    out = out.replace(new RegExp(body, 'gi'), '');
  }
  return out.replace(/\s+([.,;:)])/g, '$1').replace(/ {2,}/g, ' ').trim();
}

/** D-13 answer-key helpers (patterns defined with the other RE_ constants).
 *  The key is a sixth marking style ABOVE wording: entries are only parsed
 *  once a heading phrase matched and key collection is active. */
function normalizeKeyHeading(s) {
  return String(s).replace(/\s+/g, ' ').trim().replace(/[:.]+$/, '').trim().toLowerCase();
}
const isAnswerKeyHeading = (s) => {
  const n = normalizeKeyHeading(s);
  return !!n && SETTINGS.answerKeyHeadings.some((h) => normalizeKeyHeading(h) === n);
};
function keyLetterList(group) {
  const letters = String(group).split(/(?:\s*[,&+]\s*)|(?:\s+and\s+)|\s+/i)
    .map((t) => t.trim().toUpperCase()).filter(Boolean);
  return letters.length && letters.every((l) => /^[A-E]$/.test(l)) ? letters : null;
}
/** `A1: B`, `1. B`, `Question 3 — D`, `4. B and D` → { number, section, letters }.
 *  Gate-3 answer-label patterns (D-11): SETTINGS.answerKeyEntryPatterns is tried
 *  FIRST — each string is a case-insensitive regex, group 1 = question number,
 *  group 2 = answer letters. Custom patterns exist for keys the default shape
 *  does not cover; the default stays last so built-in behaviour is unchanged. */
function customKeyEntry(text, patterns) {
  for (const pat of (patterns || [])) {
    let re;
    try { re = new RegExp(pat, 'i'); } catch (e) { continue; }   // invalid regexes are skipped, not fatal
    const m = re.exec(String(text).replace(/\s+/g, ' ').trim());
    if (!m || m[1] === undefined || m[2] === undefined) continue;
    // group 1 must read as a question reference ("12", "Q12", "A12" — RE_KEY_QREF);
    // group 2 as answer letters (A–E, any of the separators).
    const qref = RE_KEY_QREF.exec(String(m[1]).replace(/\s+/g, ' ').trim());
    const letters = keyLetterList(m[2]);
    if (qref && letters) {
      return { number: parseInt(qref[2], 10),
               section: qref[1] ? qref[1].toUpperCase() : null,
               letters, source: 'custom' };
    }
  }
  return null;
}
function parseKeyEntry(text) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  const custom = customKeyEntry(t, SETTINGS.answerKeyEntryPatterns);
  if (custom) return custom;
  const m = RE_KEY_ENTRY.exec(t);
  if (!m) return null;
  const letters = keyLetterList(m[3]);
  if (!letters) return null;
  return { number: parseInt(m[2], 10), section: m[1] ? m[1].toUpperCase() : null, letters };
}
/** Entry-shaped text? (activation lookahead + key-mode line consumption). */
function isKeyEntryText(t) {
  const s = String(t).replace(/\s+/g, ' ').trim();
  return RE_KEY_ENTRY.test(s) || !!customKeyEntry(s, SETTINGS.answerKeyEntryPatterns);
}
/** Two-column Q#|Answer table row (extra cells fold into the letters column). */
function parseKeyTableRow(qCol, aCol) {
  const q = RE_KEY_QREF.exec(String(qCol).replace(/\s+/g, ' ').trim());
  const a = RE_KEY_LETTERS.exec(String(aCol).replace(/\s+/g, ' ').trim());
  if (!q || !a) return null;
  const letters = keyLetterList(a[1]);
  if (!letters) return null;
  return { number: parseInt(q[2], 10), section: q[1] ? q[1].toUpperCase() : null, letters };
}

/** D-10 capture-time style vector of one parsed line (toggles are NOT applied
 *  here — resolution decides what counts). wording is phrase-level and filled
 *  in finaliseQuestion from the option's final text. redRun means "one of the
 *  chip-selected font colours" (default: red) — hasRed (fixed red) only feeds
 *  the SAQ answer locator. */
function lineMarkVector(line) {
  return {
    highlightRun: !!line.hasHighlight,
    highlightPara: !!line.paragraphMarkHighlighted,
    shadingRun: !!line.hasShading,
    shadingPara: !!(line.paragraphMarkShadingFills && line.paragraphMarkShadingFills.length),
    redRun: !!line.hasTextColour,
    underlineRun: !!line.hasUnderline,
  };
}
function mergeMarkVectors(dst, src) {
  for (const k of ['highlightRun', 'highlightPara', 'shadingRun', 'shadingPara', 'redRun', 'underlineRun']) {
    dst[k] = dst[k] || src[k];
  }
  return dst;
}
function mergeMarkVectorMap(cell) {   // table-cell capture (renderTable unions)
  return {
    highlightRun: !!cell.hasHighlight, highlightPara: !!cell.hasParaMark,
    shadingRun: !!cell.hasShading,    shadingPara: !!cell.hasParaMarkShading,
    redRun: !!cell.hasTextColour,     underlineRun: !!cell.hasUnderline,
  };
}

/* D-10 marking resolution (amends D-06). Precedence per decision record:
 *   wording marker > highlight (any allowlisted colour) > shading
 *   (allowlisted fill; grey F5F5F5 deliberately excluded) > red text
 *   (MCQ options only — the SAQ red locator is untouched) > underline.
 * Within ONE style, run-level marking beats paragraph-mark-only (A29
 * "Hard-sphere" evidence); paragraph-mark-only counts when it is the only
 * marking of that style in the question (A27 pure-OMML precedent; A5/A6
 * paragraph-mark shading). Two styles marking DIFFERENT options → the higher
 * style wins and the question carries a marking-conflict flag. */
function resolveMarking(options) {
  const STYLES = ['wording', 'highlight', 'shading', 'red', 'underline'];
  const TOGGLE = { wording: 'detectWordingMarker', highlight: 'detectHighlight',
                   shading: 'detectShading', red: 'detectRedFlags', underline: 'detectUnderline' };
  const marked = {};
  for (const style of STYLES) {
    const run = [], para = [];
    options.forEach((o, i) => {
      const m = (o && o.marks) || {};
      if (style === 'wording') { if (m.wording) run.push(i); return; }
      if (m[style + 'Run']) run.push(i);
      else if (m[style + 'Para']) para.push(i);
    });
    marked[style] = { run, para, on: !!SETTINGS[TOGGLE[style]] };
  }
  for (const style of STYLES) {
    const s = marked[style];
    if (!s.on || (s.run.length === 0 && s.para.length === 0)) continue;
    const indices = s.run.length ? s.run : s.para;
    const conflict = STYLES.slice(STYLES.indexOf(style) + 1)
      .filter((x) => marked[x].on)
      .some((x) => marked[x].run.concat(marked[x].para).some((i) => !indices.includes(i)));
    return { style, indices, runLevel: s.run.length > 0,
             demotedPara: s.run.length ? s.para : [], conflict };
  }
  return { style: null, indices: [], runLevel: false, demotedPara: [], conflict: false };
}

/** Stems per agent.md §5.2: `^([AB])\s*(\d{1,3})([.)\s:]+|$)` — the separator
 *  class is CONSUMED (fixed 23 Nov: dotted stems like “A1.” used to leak
 *  “. ” into the exported question text; user-observed in the preview).
 *  The taped §5.2 class is kept verbatim as group 3, with two zero-width
 *  branches for the §5.2 tolerance cases the literal class can't reach:
 *  glued “A31Aspirin” (next char is a capital, e.g. A31 evidence) and a bare
 *  number at end-of-line (question-table stem cells, e.g. “A21”). */
const RE_STEM = /^([AB])\s{0,2}(\d{1,3})(?:([.)\s:]+)|(?=[A-Z])|$)/;
/** allread (Round G, 10 Dec 2026) - THE SAQ STEM LABEL.
 *  The essay (SAQ) stem label - the second witness asks its essay stems
 *  as:
 *  "SAQ1." ... "SAQ 6."
 *  The section letter is never written into the stem (the first-word
 *  heading announces it itself). Same shape as the main pattern minus the
 *  section letter, with the SAQ word in that slot - case-insensitive, the
 *  same 0-2 spaces tolerance, the same separator class, the same
 *  zero-width letter and end-of-line branches. The answer-looking row
 *  that re-references a live question stays backward content - the
 *  continuous-admit path requires the expected number, and this prefix
 *  maps to the essay section letter so the continuous rails read one
 *  grammar:
 *  RE_STEM -> RE_STEM_SAQ -> 'B' */
const RE_STEM_SAQ = /^saq\s{0,2}(\d{1,3})(?:([.)\s:]+)|(?=[A-Za-z])|$)/i;
/** Option markers: `A. …` `a) …` `b)NoSpace` — a letter, one of . ) ] , then anything. */
const RE_OPTION = /^\(?([A-Ea-e])(?:[.)\]])(?=\s|\S)/;
/** Answer-block markers inside SAQs. */
const RE_ANSWER_HEADING = /^\s*(?:[AB]\d{0,3}[.\s]\s*)?indicative\s+answers?\s*(?:\(\s*s\s*\))?\s*[:.]?\s*$/i;
const RE_ANSWER_TAG     = /^\s*answers?\s*[.:]?\s*$/i;
/** Answer-block heading decision (module level so the self-test can exercise
 *  it). Built-in patterns first; then the Gate-3 custom labels
 *  (SETTINGS.extraAnswerLabels) — a direct phrase list for "Model answer:",
 *  "Examiner notes:", …; case-insensitive full match, trailing : or . trimmed. */
function isAnswerBlockHeading(plain) {
  const t = String(plain).replace(/\s+/g, ' ').trim();
  if (RE_ANSWER_HEADING.test(t) || RE_ANSWER_TAG.test(t)) return true;
  const stripped = t.replace(/[.:]+$/, '').trim();
  if (!stripped) return false;
  for (const phrase of (SETTINGS.extraAnswerLabels || [])) {
    const p = String(phrase || '').replace(/\s+/g, ' ').trim();
    if (p && stripped.toLowerCase() === p.toLowerCase()) return true;
  }
  return false;
}
/** Gate-3 stop-converting phrases (D-11): a whole line equal to one of these
 *  (case-insensitive, whitespace-normalised) ends conversion there. Later
 *  content is skipped but every non-blank line stays visible in the
 *  dropped-lines review list — never silent. Returns the matched phrase. */
function matchesStopPhrase(text) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  if (!t) return null;
  for (const phrase of (SETTINGS.stopPhrases || [])) {
    const p = String(phrase || '').replace(/\s+/g, ' ').trim();
    if (p && t.toLowerCase() === p.toLowerCase()) return p;
  }
  return null;
}
/** D-13 answer-key section entries (distinct from the SAQ answer blocks above;
 *  these are parsed only while key collection is active). Letters A–E only,
 *  separators ‘,’ ‘&’ ‘+’ ‘and’ or whitespace; dashes: hyphen/en/em. */
const RE_KEY_ENTRY   = /^\s*(?:question\s+)?(?:([AB])\s*)?(\d{1,3})\s*[.):\]]?\s*(?:[-–—]\s+)?((?:[A-Ea-e])(?:(?:\s*[,&+]\s*|\s+and\s+|\s+)[A-Ea-e])*)\s*[.)]?\s*$/i;
const RE_KEY_QREF    = /^\s*(?:q(?:uestion)?\s*)?([AB])?\s*(\d{1,3})\s*[.):]?\s*$/i;
const RE_KEY_LETTERS = /^\s*((?:[A-Ea-e])(?:(?:\s*[,&+]\s*|\s+and\s+|\s+)[A-Ea-e])*)\s*[.)]?\s*$/i;
/** Boilerplate dropped from the B preamble (e.g. "Answer all questions."). */
const RE_BOILERPLATE = /^\s*answer\s+(?:all|any|the)\b/i;
/** Trailing paper furniture ("End of examination", "END OF SECTION" …). */
const RE_END = /^\s*(?:[\*\s]*)end\s+of\s+(?:the\s+)?(?:exam(?:ination)?|paper|section|questions)\b/i;
/** Marks: sum every parenthesised `N marks` / `0.5 mark` in the QUESTION BODY only. */
const RE_MARKS = /\((\d+(?:\.\d+)?)\s*marks?\)/gi;
/** Section headers. */
const RE_SECTION = /^\s*\(?([AB])\)?\s*section\s*[.:]?\s*$/i;

/** F (26 Nov, new-paper recognition) — continuous papers: part headings.
 *  “Part 1: MCQs” / “PART 2: Essay Questions” / “Short answers” style lines
 *  select the parse policy for the CONTENT that follows (MCQ vs essay).
 *  Full-line match only — a stem like “2. Multiple choice questions …” can
 *  never match because the number precedes the keyword anchor. */
const RE_CONT_PART = /^\s*(?:part\s*\d+\s*)?(?:[:.)\-]\s*)?(mcqs?|multiple\s*choice|essays?|saqs?|short\s*answers?|short[ -]answer(?:\s+questions?)?)\s*(?:questions?)?\s*[.:]?\s*$/i;

/** R1 route-fix rider (FIX-1) — word-first section headers: “Section A …” /
 *  “Section B …” (the section word FIRST, then the letter, then a short
 *  family-word tail). Measured on the tenth real-paper witness: the paper carries
 *  exactly two such full-line headers — section word + letter A with an
 *  mcq-family tail, and section word + letter B with an essay-family tail —
 *  and today NEITHER recognizer sees them: RE_SECTION wants the letter
 *  FIRST (“(A) Section”), RE_CONT_PART wants the keyword first (“Part 1:
 *  MCQs”), so the A header was cover-swallowed silently and the B header
 *  dropped as a raw stray, its four SAQ paragraphs never activating.
 *  Full-line match, the same fence RE_CONT_PART uses — a stem (“2. Which
 *  section…”) can never reach the letter branch: the digits precede; prose
 *  dies at the $ anchor (the tail admits only family words, ≤3 of them);
 *  “sections” plural dies at the \b after the word. The tail is an ornament
 *  of the MEASURED lines, never the policy source: the LETTER is (“A” →
 *  MCQ policy, “B” → essay policy — the same model-letter mapping the
 *  (1y) accept site already enforces). */
const RE_SECTION_WORDFIRST =
  /^\s*section\b\s*(?:[^\sA-Za-z0-9]{0,3}\s*)?([AB])\b\s*(?:[^\sA-Za-z0-9]{0,3}\s*)?(?:(?:mcqs?|multiple\s*choice(?:\s+questions?)?|essays?|essay[ -]type(?:\s+questions?)?|saqs?|short\s*answers?|short[ -]answer(?:\s+questions?)?|questions?)\b[\s.:]*){0,3}$/i;

/** F — continuous papers: letter-less stems, typed (“57. …”, “1) …”) or
 *  RECONSTRUCTED: the caller prepends the numbering.xml display label, so
 *  “56.” + “ Which of the following…” is tested as one string. Same shape as
 *  RE_STEM minus the section letter. */
const RE_STEM_CONT = /^\s*(\d{1,3})(?:([.)\s:]+)|(?=[A-Za-z])|$)/;

/** F — the continuous-stem decision, module level so the unit suite can
 *  exercise every branch letter-for-letter. effText = reconstructed list
 *  label + typed text; expected = the question number the sequence wants
 *  next. Rejects: no number, letters first (“A. 0 J”, “a) all derived…”),
 *  decimals (“1.5 m·s-1” — anything after the separator that starts with a
 *  digit), and numbers that go BACKWARD (a wrapped “3.14 …” continuation
 *  mid-question can never re-open a question). A forward gap (number >
 *  expected) warns and continues — papers can renumber, evidence stays. */
function continuousStemDecision(effText, expected) {
  const s = String(effText || '');
  const m = RE_STEM_CONT.exec(s);
  if (!m) return { number: null, accept: false, gap: false, glued: false, rest: s };
  const rest = s.slice(m[0].length);
  if (/^\d/.test(rest)) return { number: null, accept: false, gap: false, glued: false, rest: rest };
  /* allread (Round G, 10 Dec 2026) - THE COVER-STUB KILL.
   *  A number glued directly onto an uppercase Latin letter with no
   *  separator is never a question starter in a real document - it is
   *  cover furniture. The live census on the second witness: its cover
   *  line was read as the glued starter of question four before the
   *  cover walk finished, minted a poisoned question, and that paragraph
   *  swallowed the whole document (1 admitted, 185 dropped):
   *  4BBP0134/Chemistry of Drugs
   *  Typed and reconstructed starters always carry the separator the
   *  document gave them - period, closing bracket, colon, a space or the
   *  end of the line; the glued continuation with lowercase letters stays
   *  admissible exactly as before, and the lone number at the end of a
   *  line never has a tail to test. The rest of the text takes the same
   *  path a never-matched paragraph would take, so the cover is swallowed
   *  silently - the standing cover contract, unchanged. */
  if (!m[2] && /^[A-Z]/.test(rest))
    return { number: null, accept: false, gap: false, glued: false, rest: s };
  const number = parseInt(m[1], 10);
  if (number < expected) return { number: number, accept: false, gap: false, glued: false, rest: rest };
  return { number: number, accept: true, gap: number !== expected,
           glued: !m[2] && /^[A-Za-z]/.test(rest), rest: rest };
}

/** I/Round I (D-38 J1) — strip a leading whole-number question label from the
 *  first text part pushed at a question's stem (BOTH accept sites, (1y) and
 *  (3)): 1–3 ASCII digits, then one or more “.”/”)”/“-” runs — each freely
 *  interleaved with spaces, so “1. ”, “12) ”, “3 - ” and “1 .” are all
 *  labels — or a bare whitespace run (“7 Which…”), always ending just
 *  before the first word. Decimals can never match (the separator must be
 *  followed by a NON-DIGIT) and neither can ranges: the whitespace-only branch
 *  fires just before a LETTER, so “2016-2020” (4 digits), “1.5 mL” (digit
 *  after “.”) and “3 - 4 mL” (separator before a digit) all keep intact.
 *  The label the resolver consumed for identity was already stripped upstream,
 *  so this pass only cleans the TEXT: x-numbers, names, section codes and ids
 *  are untouchable here. html strips through the same escaped-prefix cut as
 *  the resolver's own stripStemHtmlPrefix (E1 colour markers stay
 *  transparent); R1 route-fix rider (FIX-2): when the strict cut declines
 *  (a non-marker tag inside the label window — bold labels, bold-split
 *  runs) and the markup toggle is ON, the cut retried markup-aware
 *  (cutEscapedPrefixThroughMarkup) so the html loses exactly the byte
 *  window the plain lost and every rendering surface agrees with the plain
 *  parse. OFF (the toggle, or J1 itself) keeps the standing whole-html
 *  fallback — yesterday's bytes exactly. Module level and PURE so the
 *  suites pin every letter form. */
const RE_STEM_PLAIN_LABEL = /^(\d{1,3})(?:(?:[ \t]*[.)-]+)+[ \t]*(?=[^\s\d])|[ \t]+(?=[A-Za-z]))/;
function stripLeadingQuestionLabel(pair) {
  if (!SETTINGS.stripQuestionNumbers) return pair;
  const plain = String((pair && pair.plain) || '');
  const m = RE_STEM_PLAIN_LABEL.exec(plain);
  if (!m) return pair;
  const esc = escapeHtml(m[0]);
  const html = String((pair && pair.html) || '');
  const cut = cutEscapedPrefix(html, esc);
  if (cut !== null) return { html: cut, plain: plain.slice(m[0].length) };
  if (SETTINGS.stripQuestionNumbersThroughMarkup) {
    const through = cutEscapedPrefixThroughMarkup(html, esc);
    if (through !== null) return { html: through, plain: plain.slice(m[0].length) };
  }
  return { html: html, plain: plain.slice(m[0].length) };
}

/** F — which continuous policy a part-heading capture selects: 'E' essay
 *  ('Part 2: Essay Questions', SAQs, short answers) or 'C' MCQ. Module level
 *  so the unit suite pins the branch that shipped wrong first (26 Nov):
 *  RE_CONT_PART matches case-BLINDLY but the capture group keeps the
 *  document's own case — “Part 2: Essay Questions” captures “Essay”, not
 *  “essay” — so the test needs /i or Part 2 re-routes to MCQ policy and the
 *  essays came out as duplicate-id MCQs restarting at 1. */
function continuousPartPolicy(captured) {
  return /essay|saq|short/i.test(String(captured || '')) ? 'E' : 'C';
}

/** R1 route-fix rider (FIX-1) — the policy a word-first “Section A/B …”
 *  header selects: 'A' → 'C' (MCQ), 'B' → 'E' (essay), symmetric to the
 *  letter-first classic grammar and to continuousPartPolicy's families.
 *  Module level and PURE so the unit suite pins the mapping upright — the
 *  letter is the measured policy source; the header's keyword tail is an
 *  ornament (the (1y) accept site maps the policies back to model letters
 *  A/B itself, so questions keep the standing id/name/section shapes). */
function wordFirstSectionPolicy(letter) {
  return String(letter || '').toUpperCase() === 'B' ? 'E' : 'C';
}

/** I/Round I J4 (pack: missing questions, paste-to-add recovery) — the PURE
 *  classifier for pasted question text. Input: raw text as copied from
 *  Word (rich paste is the caller's to flatten — classification is
 *  plain-text by contract), plus paperContext = { letter, number } (the gap
 *  the recovery will fill; a stub context classifies text only). Output —
 *  the expected question object the suite rows pin:
 *    { detectedType: 'multichoice'|'essay',  // 2+ option lines ⇒ MCQ, else SAQ
 *      stem: joined stem lines (leading label stripped — lettered scheme
 *            labels always, typed whole-number labels per the J1 toggle),
 *      options: [{ label: 'A', text, correct }],   // correct = cue∩labels
 *      correctLetters: [...],   // the cue's letters, upper, as detected
 *      cueLines: [...],         // every raw cue line, verbatim for preview
 *      modelAnswer: joined model-answer lines ('' when none),
 *      id, name, number, section }                  // composed from the gap
 *  Grammar (first match wins, per line): a correct-answer cue (the existing
 *  answer-key patterns — the letters shape is RE_KEY_LETTERS'), then the
 *  existing grader-info heading patterns (isAnswerBlockHeading, full-line,
 *  incl. the custom label list; plus the two built-ins inline with their
 *  first content line), then an option line (RE_OPTION lettered, or a
 *  numbered run: counted only when it ascends 1, 2, 3… — a stem label or
 *  prose list never misfires as an option), then prose — stem while no
 *  option was seen (wrapped stem lines join), continuation of the LAST
 *  option afterwards (Word wrap). Once a model-answer heading is seen, the
 *  rest flows to the model answer. Nothing drops silently: cue lines stay
 *  raw in the output and the dialog renders what it got. Module level and
 *  PURE (no DOM) so the suites pin it letter-for-letter, exactly like its
 *  siblings above. */
const J4_INLINE_MODEL_HEADING =
  /^\s*(?:model\s+answers?|indicative\s+answers?)\s*[:.]\s*(.+)$/i;
const J4_CUE_PREFIX = /^\s*(?:correct\s+answer|answers?|ans)\s*[:.\-]\s*(.*)$/i;
const J4_NUMBERED_OPTION = /^\(?(\d{1,2})[.)]\s*(.+)$/;
function classifyPastedQuestion(text, paperContext) {
  const ctx = paperContext || {};
  const letter = typeof ctx.letter === 'string' && ctx.letter ? ctx.letter : null;
  const number = Number.isInteger(ctx.number) ? ctx.number : null;
  const lines = [];
  for (const raw of String(text == null ? '' : text).split(/\r?\n/)) {
    const t = raw.replace(/[^\S\n]+/g, ' ').trim();
    if (t) lines.push(t);
  }
  const stemLines = [];
  const options = [];      // { label, text, correct }
  const cueLines = [];
  const correctLetters = [];
  const modelLines = [];
  let phase = 'stem';      // 'stem' | 'options' | 'model'
  let lastNumbered = null;   // the value of the last numbered option, if any
  for (const line of lines) {
    if (phase === 'model') { modelLines.push(line); continue; }
    const cue = J4_CUE_PREFIX.exec(line);
    if (cue) {
      const tail = cue[1].trim();
      if (RE_KEY_LETTERS.test(tail)) {
        cueLines.push(line);
        for (const ch of tail.toUpperCase()) {
          if (ch >= 'A' && ch <= 'E' && correctLetters.indexOf(ch) < 0)
            correctLetters.push(ch);
        }
        continue;
      }
      /* “Answer: A. Oral…” — a cue whose tail names an option then explains:
         the option label keys the answer; the rest of the tail is visible
         through the raw cue line the preview renders. Anything else after
         an answer prefix is the answer itself (the SAQ case) — the prefix
         is structural, the content flows to the model answer, the same
         heading-vs-content rule the parser applies. */
      const opt = RE_OPTION.exec(tail);
      if (opt) {
        cueLines.push(line);
        const up = opt[1].toUpperCase();
        if (correctLetters.indexOf(up) < 0) correctLetters.push(up);
        continue;
      }
      phase = 'model';
      if (tail) modelLines.push(tail);
      continue;
    }
    if (isAnswerBlockHeading(line)) { phase = 'model'; continue; }
    const inlineModel = J4_INLINE_MODEL_HEADING.exec(line);
    if (inlineModel) { phase = 'model'; modelLines.push(inlineModel[1].trim()); continue; }
    const lettered = RE_OPTION.exec(line);
    if (lettered) {
      phase = 'options'; lastNumbered = null;
      options.push({ label: lettered[1].toUpperCase(),
        text: line.slice(lettered[0].length).trim(), correct: false });
      continue;
    }
    const numbered = J4_NUMBERED_OPTION.exec(line);
    if (numbered) {
      const value = parseInt(numbered[1], 10);
      const ascending = lastNumbered !== null && value === lastNumbered + 1;
      const opening = !options.length && value === 1 && stemLines.length > 0;
      if (ascending || opening) {
        phase = 'options'; lastNumbered = value;
        options.push({ label: numbered[1], text: numbered[2].trim(), correct: false });
        continue;
      }
    }
    if (phase === 'options' && options.length) {
      options[options.length - 1].text += ' ' + line;   // Word wrap
      continue;
    }
    stemLines.push(line);
  }
  /* the stem's own label — the question's code comes from the GAP, never
   *  the paste: the lettered scheme label goes first (the parser's own
   *  stem rule consumes it, toggle-independent), then the typed
   *  whole-number copy under it (the J1 toggle's own stripper). A rest
   *  that CONTINUES a decimal (“A 1.5 m·s-1…”) is a quantity, not a
   *  label — the same digit evidence the continuous gate rejects on;
   *  every other rest is strippable, typed copy included. */
  if (stemLines.length) {
    const st = RE_STEM.exec(stemLines[0]);
    if (st) {
      const rest0 = stemLines[0].slice(st[0].length).trim();
      if (!/^\d+\.\d/.test(rest0)) {
        if (rest0) stemLines[0] = rest0;
        else stemLines.shift();
      }
    }
    const stripped = stripLeadingQuestionLabel({ html: '', plain: stemLines[0] || '' });
    stemLines[0] = String(stripped.plain || '').trim();
  }
  const stem = stemLines.filter(Boolean).join(' ');
  const detectedType = options.length >= 2 ? 'multichoice' : 'essay';
  for (const o of options) o.correct = detectedType === 'multichoice' &&
    correctLetters.indexOf(o.label) >= 0;
  const modelAnswer = modelLines.join(' ');
  const id = letter ? letter + String(number) : null;
  const name = letter ? (SETTINGS.leadingZeros ? letter + pad2(number)
    : letter + String(number)) : null;
  return {
    detectedType,
    stem, options, correctLetters, cueLines, modelAnswer,
    id, name, number, section: letter,
  };
}

/** F (verifier 26 Nov) — module-code backstop from the file name. Papers
 *  with no module code anywhere in their CONTENT (cover-less papers: no
 *  cover table, code absent from every paragraph) still carry it as the
 *  leading token the lecturer typed into the file name (“SAMPLE001 ….docx”). Guarded:
 *  alphanumerics only, 5–8 chars, at least one letter AND one digit — so
 *  “Exam”, “2026”, “mock-zero-questions” never mine. */
function moduleCodeFromFileName(name) {
  const bare = String(name || '').replace(/\.[A-Za-z0-9]+$/, '');
  const tok = (bare.split(/\s+/)[0]) || '';
  if (!/^[A-Za-z0-9]{5,8}$/.test(tok)) return null;
  if (!/[A-Za-z]/.test(tok) || !/[0-9]/.test(tok)) return null;
  return tok;
}

/** F — zero-question loudness/combined split: papers with questions export;
 *  papers without are named and excluded — never a silent empty export. */
function splitExportablePapers(papers) {
  const usable = papers.filter((p) => p && p.questions && p.questions.length);
  const empty = papers.filter((p) => p && (!p.questions || !p.questions.length));
  return { usable: usable, empty: empty };
}

/** Media we can embed for Moodle; anything else is flagged unsupported. */
const SUPPORTED_MEDIA = { png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg',
                          gif:'image/gif', webp:'image/webp', bmp:'image/bmp' };

const MATH_SYMBOL_MAP = {
  '×':'\\times ', '·':'\\cdot ', '−':'-', '–':'-', '—':'-', '≈':'\\approx ',
  '≤':'\\le ', '≥':'\\ge ', '≠':'\\ne ', '±':'\\pm ', '°':'^{\\circ}',
  '⁻':'^{-}', '¹':'^1', '²':'^2', '³':'^3', '⁴':'^4', '⁰':'^0',
  'α':'\\alpha ', 'β':'\\beta ', 'γ':'\\gamma ', 'δ':'\\delta ', 'ε':'\\epsilon ',
  'θ':'\\theta ', 'λ':'\\lambda ', 'μ':'\\mu ', 'ν':'\\nu ', 'π':'\\pi ',
  'ρ':'\\rho ', 'σ':'\\sigma ', 'τ':'\\tau ', 'φ':'\\phi ', 'ω':'\\omega ',
  'Γ':'\\Gamma ', 'Δ':'\\Delta ', 'Θ':'\\Theta ', 'Λ':'\\Lambda ', 'Σ':'\\Sigma ',
  'Φ':'\\Phi ', 'Ω':'\\Omega ', '→':'\\to ', '⇌':'\\rightleftharpoons ',
  'ℝ':'\\mathbb{R}', 'ℤ':'\\mathbb{Z}', '∞':'\\infty ',
};

