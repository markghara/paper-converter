'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 12 — UI (dropzone · per-paper cards · export download · self-test suite views)
   ══════════════════════════════════════════════════════════════════════════ */
const SELFTEST_MODE = /[?&]selftest=1(\b|$)/.test(location.search);
const SELFTEST_BYTES = {};          // pin key → Uint8Array, accumulated across drops (Gate 3)
const SELFTEST_LOADED = new Set();  // pins matched this page lifetime

function updateSelftestHint() {
  const hint = $('#dropzone .hint');
  if (!hint) return;
  const keys = Object.keys(FIXTURE_PINS);
  const got = SELFTEST_LOADED.size;
  const missing = keys.filter((k) => !SELFTEST_LOADED.has(k))
    .map((k) => FIXTURE_PINS[k].path.split('/').pop());
  hint.textContent = got < keys.length
    ? got + ' of ' + keys.length + ' pinned fixtures loaded — still needed: ' + missing.join(' · ')
    : 'All ' + keys.length + ' pinned fixtures loaded — full matrix ran below this line.';
  /* U/Rider U9: the self-test banner's live blurb paints HERE with the hint
     (the same FIXTURE_PINS count), so the selftest-only overlay loader in
     11-selftest-suites can repaint both the moment its dynamic merge lands
     — the boot chrome can never sit stale at a pre-merge count. Harness
     English both, by mandate. */
  const banner = $('#selftest-banner');
  const blurb = (banner && !banner.hidden) ? banner.querySelector('p') : null;
  if (blurb) blurb.textContent =
    'Drop the pinned fixture .docx files below, in any order \u2014 ' + keys.length +
    ' of them are pinned files. Every dropped file is hash-matched to its pinned SHA-256, ' +
    'then every suite whose fixture is held re-runs automatically (a summary and full checklist ' +
    'appear, and log to the console). Load all ' + keys.length + ' for the full matrix.';
}

function el(tag, cls, textContent) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (textContent !== undefined) node.textContent = textContent;  // textContent-only: XSS-safe (rules §4)
  return node;
}

function chip(text, cls) { return el('span', 'chip' + (cls ? ' ' + cls : ''), text); }

/* ── Gate-3 UI state (D-10/D-11/D-13/D-14/D-15/D-16) ── */
const FILES = [];                    // dropped Files held for the live re-parse (normal mode)
const PAPERS = [];                    // { file, paper, cardEl? } — current parse per file, drop order
const MANUAL_OVERRIDES = new Map();   // '<file name>#<question id>' → [option indices] (manual marking)
const PICTURE_REPLACEMENTS = new Map();  // '<file name>#<image name>' → { chosenName, ext, base64 } — D-17 swap map (session-only, MANUAL_OVERRIDES lifecycle: never persisted, lost on reload)
const ALLOW_ANYWAY = new Set();       // file names (or '__combined__') whose export guard was waived
const SESSION_EDITS = new Map();      // D-28: '<file name>#<question id>' → { stem?, grader?, optTexts?, deleted?:Set, added? } — session-only (see applySessionEdits)
const EDITING_ON = new Set();         // D-28: '<file name>' → the card's editing toggle is on (session-only, same lifecycle)
const SOURCE_OPEN = new Set();        // edtex (V16, 8 Dec 2026): '<file name>#<question id>' → the question's source panel is open (session-only, SESSION_EDITS' lifecycle). PURE CHROME: only the panel's composition reads it — the set never moves a byte.
const SRC_WARN = new Map();           // edtex (V16): '<file name>#<question id>' → [region labels] — this question's last Apply's badly-parsed regions (session-only, warn-never-block; Cancel clears, the next Apply overwrites).
const REMOVED_QUESTIONS = new Map();  // C/Round C1: '<file name>#<question id>' → the preview label it carried when removed — session-only (removal never touches the parse, so every surface just reads the store live)
const ADDED_QUESTIONS = new Map();    // C/Round C2: '<file name>#<question id>' → { id, name, number, type } — the FROZEN identity of a question added in this session (session-only; content rides SESSION_EDITS / MANUAL_OVERRIDES by the same id)
const PAPER_BLOBS = new Map();        // file name → Map(image name → blob: URL) for the D-14 preview
const QUESTION_ORDER = new Map();     // E/Round E2: '<file name>' → array of question ids — this paper's custom ORDER overlay. Kept AND removed ids both keep their slot (a restore returns the question where it was, never to the end); ids the model does not have — questions added after the last move — land at the end in model-append order. Session-only READ-ONLY overlay, REMOVED_QUESTIONS' own discipline: the parse never writes it, so it survives every re-parse without a replay of its own and is gone on reload.
const PAPER_GROUPING = new Map();     // E/Round E3: '<file name>' → 'mcq' | 'essay' — which question type runs FIRST while grouping is on; ABSENT = grouping OFF (byte-silent by construction). Session-only like QUESTION_ORDER. I/J2: every freshly-parsed paper ENTERS with the 'mcq' row (applyGroupingDefaults — the rest state is the MCQ-first grouped order).
const GROUPING_USER_OFF = new Set(); // I/Round I J2: '<file name>' membership — the user UN-TICKED this paper's grouping, so the rest-state seed must NOT re-apply on any later re-parse; a deliberate re-tick or onResetPaper clears it (reset restores the start state, which since J2 is grouped). Session-only like PAPER_GROUPING.
let QUESTION_DRAGGING = null;         // E/Round E2: { file, id } while a grip drag is in flight (HTML5 dragstart → drop); cleared on drop or refusal.
/* acceptpack (Round E, 9 Dec 2026 + the same-day riders #1+#2): THE VIEW
 * NOISE CHECKLIST - the retired B dropdown's state successor, now the
 * REGISTRY HOME for every on-card overlay family: one key + one
 * accessible name + one icon + ONE render-site gate per family.
 * VIEW_NOISE_KEYS fixes the FOURTEEN-family enumeration in the
 * checklist's own displayed order (the five taxonomy categories reusing
 * the panel's ui.audit.cat.* labels, then the five card families in
 * their fixed order, then the riders' four - marked-manual,
 * marked-source, hand-edited, multi-correct; a 'multiple-correct-
 * answers' code answers to the multi-correct key ALONE, exempt from the
 * flags key); VIEW_NOISE is the in-view set (a
 * key rides IN view while its chip holds checked). All-ON at birth =
 * today's exact look; SESSION-ONLY: survives re-parses + re-renders +
 * every bar rebuild (each rebuild re-derives the checks from the set) and
 * is forgotten on reload - ZERO persistence, the storage surfaces never
 * hear about it. View-only by construction: every read is a render-site
 * gate, no model or writer byte ever moves. */
const VIEW_NOISE_KEYS = ['parse', 'dropped', 'flags', 'grading', 'source',
  'marks', 'shuffle', 'negmark', 'correct', 'comments',
  'marked-manual', 'marked-source', 'hand-edited', 'multi-correct'];
const VIEW_NOISE = new Set(VIEW_NOISE_KEYS);
/* acceptpack rider #3 (10 Dec 2026): THE ICON-LEGEND REGISTRY - the
 * key->glyph map lives HERE, beside the key registry, as the ONE source:
 * the menu chip AND every page message site consume it (never a literal
 * duplicated at a mount). Page glyphs are DECORATIVE spans (aria-hidden,
 * WCAG 1.1.1 - the site's own text carries the accessible name), plain
 * inline leading elements, so RTL flipping rides dir with zero
 * positioning code. Zero i18n churn, zero model/writer/export bytes, zero
 * app.css - the inline cssText is rider #1's own house idiom. */
const VIEW_NOISE_GLYPHS = { parse: '\uD83D\uDCC4', dropped: '\uD83D\uDDD1', flags: '\u2691',
  grading: '\u2696\uFE0F', source: '\uD83D\uDD0D',
  marks: '\uD83C\uDFAF', shuffle: '\uD83D\uDD00', negmark: '\u2796',
  correct: '\u2705', comments: '\uD83D\uDCAC',
  'marked-manual': '\u270D\uFE0F', 'marked-source': '\uD83D\uDD8D\uFE0F',
  'hand-edited': '\u270F\uFE0F', 'multi-correct': '\u2611\uFE0F' };
function vmGlyphEl(key) {
  const g = el('span', 'vnoise-glyph', VIEW_NOISE_GLYPHS[key] || '');
  g.setAttribute('aria-hidden', 'true');
  g.style.cssText = 'pointer-events:none;margin-inline-end:4px';
  return g;
}
let FAQ_SEARCH = '';                  // B/auditfaq (9 Dec 2026): the FAQ dialog's held search state - reset on every open (the helpBtn route), re-applied verbatim to the fresh mounts at every locale re-mount
const SETTINGS_STORAGE_KEY = 'word-to-moodle.settings.v1';

/* ════ C/Round C1 ("remove a question", 29 Nov 2026) — session-only removal ════
 *  One click per question removes it from THIS conversion's export, preview,
 *  student view and download guard; the parse and the model are untouched by
 *  construction, so every kept question's name, number and bytes are exactly
 *  the parse's and nothing is ever renumbered. The overlay store is keyed
 *  file#qid like SESSION_EDITS (never persisted, lost on reload) and survives
 *  every re-parse without a replay of its own — the render, guard, student
 *  view and writer re-read it on every pass. The visible "Removed from this
 *  export" list restores a question with one click; the card chip plus a
 *  "<label> removed" part in the "Hand edits in this export" line carry the
 *  removal all the way to the download (never silent). The remove button
 *  itself lives in the per-question edit bar — editing mode only, the K
 *  read-mode-quiet precedent; restoring is its loud, one-click opposite. */
/** C1: is this question removed from this paper's export? Reads the store,
 *  never the parse — a paper without a file name (unit fixture) can never
 *  match a real removal key. */
function isQuestionRemoved(paper, q) {
  return REMOVED_QUESTIONS.has((((paper && paper.fileName) || '') + '#' + ((q && q.id) || '')));
}
/** C1: this paper's removed questions, in model (parse) order. */
function removedQuestions(paper) {
  const out = [];
  for (const q of (paper && paper.questions) || [])
    if (isQuestionRemoved(paper, q)) out.push(q);
  return out;
}
/** C1: the removal's display label — what the user was told when it went,
 *  previewLabel-shaped, kept in the store for the audit + the tombstone. */
function removedLabel(paper, q) {
  return REMOVED_QUESTIONS.get(paper.fileName + '#' + q.id) || previewLabel(q);
}
/** C1 click (edit bar): remove one question — a store write plus the same
 *  light in-place re-render a structure edit gets. The model never changed,
 *  so there is nothing to re-parse; open folds keep their state. */
function onRemoveQuestion(paper, q) {
  const key = paper.fileName + '#' + q.id;
  if (!REMOVED_QUESTIONS.has(key)) REMOVED_QUESTIONS.set(key, previewLabel(q));
  console.log('QUESTION_REMOVED', JSON.stringify({ file: paper.fileName, question: q.id }));
  const entry = PAPERS.find((e) => e.paper === paper);
  if (entry && entry.cardEl) rerenderPaper(entry);
  else renderAllCards();
}
/** C1 click (tombstone row): put it back — the same light route, one click. */
function onRestoreQuestion(paper, q) {
  REMOVED_QUESTIONS.delete(paper.fileName + '#' + q.id);
  console.log('QUESTION_RESTORED', JSON.stringify({ file: paper.fileName, question: q.id }));
  const entry = PAPERS.find((e) => e.paper === paper);
  if (entry && entry.cardEl) rerenderPaper(entry);
  else renderAllCards();
}

/* ════ D/Round D1 ("reset a whole paper", 29 Nov 2026) — one-click back to
 *  the .docx parse ════
 *  The card-level opposite of a whole session's worth of changes at once:
 *  every store row THIS file owns goes (typed answers, manual ticks, text
 *  and structure edits, questions removed, questions added, editor
 *  pictures, picture swaps — all six '#'-keyed families, one prefix each —
 *  plus, since E, the file-keyed custom question order and grouping
 *  overlays), then the app's own immediate re-parse renders the paper from
 *  its .docx bytes: exactly what reloading the page produces, minus the reload. Multi-paper
 *  isolation holds by construction — only `<this file>#…` keys are
 *  touched, so resetting one card can never discard another card's edits
 *  (suite-asserted on a two-paper drop). View state is not content and
 *  stays as the user left it: EDITING_ON and STUDENT_VIEW keep their
 *  membership, and an export-guard waiver (ALLOW_ANYWAY) is a deliberate
 *  human safety choice, not a change — disclosed in the gate-3 note.
 *  Session-only like every store it clears: the .docx on disk is never
 *  touched. */
function onResetPaper(paper) {
  const pre = paper.fileName + '#';
  for (const store of [SESSION_EDITS, MANUAL_OVERRIDES, REMOVED_QUESTIONS,
    ADDED_QUESTIONS, EDITOR_MEDIA, PICTURE_REPLACEMENTS])
    for (const k of Array.from(store.keys()))
      if (k.indexOf(pre) === 0) store.delete(k);
  /* E/Round E + I/J2: the file-keyed overlays carry no '#qid' suffix — one
   *  whole-paper row each — so they go by their own delete. With them go
   *  their chips, section headers and audit parts; the I/J2 un-tick marker
   *  dies here too, so the re-parse below re-seeds the I/J2 rest state —
   *  the .docx questions in the default MCQ-first grouping: reset restores
   *  the START state, which since J2 is grouped. Multi-paper isolation
   *  holds the same way: only THIS file's rows go. */
  QUESTION_ORDER.delete(paper.fileName);
  PAPER_GROUPING.delete(paper.fileName);
  GROUPING_USER_OFF.delete(paper.fileName);
  console.log('PAPER_RESET', JSON.stringify({ file: paper.fileName }));
  reparseAll();
}

/* ════ E/Round E2 ("reorder the questions", 29 Nov 2026) — session-only
 *  question order ════
 *  User ask (verbatim): "Also I want to be able to reorder the question in
 *  2 ways: 1- order questions in any order we want (drag and drop)".
 *  ONE effective order everywhere: the author card's folds, the student
 *  view, the media manifest, the download guard and the exported bytes all
 *  read the same effectiveQuestions(paper) sequence, so the preview and
 *  the download can never disagree. The order is an overlay in C1's own
 *  discipline — the parse is never touched, ids (and every derived label:
 *  export names, MCQ-NN preview labels) stay pinned to the QUESTION, never
 *  the position, so moving never renumbers anything. Two mechanisms, both
 *  edit-mode-only: an HTML5 grip drag in the fold summary (drop ON a
 *  question = the dragged question lands immediately before it) and plain
 *  Move up / Move down buttons in the per-question edit bar (swap with the
 *  nearest kept neighbour on that side). Removed questions keep their
 *  slot in the stored sequence — a tombstone is never draggable and never
 *  a drop target, and restoring returns the question to ITS slot, never to
 *  the end; a question added after the last move lands at the effective
 *  end (the C2 placement rule composition). Moves swap KEPT questions
 *  only; tombstone slots never move. Never silent: a chip states the
 *  custom order while it is active, the hand-edit audit line grows a
 *  verbatim "moved to position N" part per displaced question, and every
 *  move/drop writes a QUESTION_MOVED console record in QUESTION_REMOVED's
 *  vocabulary (a refused cross-type drop logs QUESTION_DROP_REFUSED).
 *  Reversible like everything session-only: ↺ Reset this paper (D1, now
 *  extended to these two rows) or a page reload restores the .docx order.
 *  Grouping (E3) is a pure overlay ON TOP of this order — the partition
 *  only restricts what a move/drop may cross, and toggling it never
 *  destroys the free arrangement. */
/** E2: EVERY question of the paper in the stored order — model order when
 *  no custom order exists (exactly the C1-era sequence), otherwise the
 *  stored ids first (removed questions INCLUDED — the slot is sticky —
 *  then any ids the stored order does not name, i.e. questions added
 *  after the last move, in model-append order at the end). The comparison
 *  base for the audit's "moved to position" parts and the tombstone row
 *  order; a paper without a file name (unit fixture) can never match a
 *  real overlay row. */
function allQuestionsInOrder(paper) {
  const model = (paper && paper.questions) || [];
  const free = QUESTION_ORDER.get((paper && paper.fileName) || '');
  if (!free || !free.length) return model;
  const byId = new Map(model.map((q) => [q.id, q]));
  const out = [];
  const seen = new Set();
  for (const id of free) {
    const q = byId.get(id);
    if (q && !seen.has(q.id)) { out.push(q); seen.add(q.id); }
  }
  for (const q of model)
    if (!seen.has(q.id)) { out.push(q); seen.add(q.id); }
  return out;
}
/** E2: THE effective order — this paper's KEPT questions, in the custom
 *  order when one exists, then the grouping partition when grouping is on
 *  (E3; a stable partition: the chosen type's questions first in their
 *  within-group order, the other type's after — an overlay, never a
 *  re-parse, and the boundary always beats cross-type moves). With BOTH
 *  overlays empty this is exactly C1's kept filter — same members, same
 *  model order — so every standing pin holds byte-exact (the zero-E legs
 *  of the standing suites prove it at every matrix run). Every
 *  export-describing surface reads this ONE function. I/J2: the LIVE
 *  rest state now carries the seeded mcq-first row (applyGroupingDefaults)
 *  — a paper whose grouped order equals its document order stays BARE
 *  either way (the order-predicated stamp rule, 10-writer), so the
 *  seeded default moves NO standing pin. */
function effectiveQuestions(paper) {
  const model = (paper && paper.questions) || [];
  const name = (paper && paper.fileName) || '';
  const free = QUESTION_ORDER.get(name);
  const grouped = PAPER_GROUPING.get(name);
  let kept;
  if (free && free.length) {
    const seen = new Set();
    kept = [];
    for (const q of allQuestionsInOrder(paper)) {
      if (seen.has(q.id) || isQuestionRemoved(paper, q)) continue;
      kept.push(q); seen.add(q.id);
    }
  } else {
    kept = model.filter((q) => !isQuestionRemoved(paper, q));
  }
  if (grouped) {
    const first = grouped === 'mcq' ? 'multichoice' : 'essay';
    kept = kept.filter((q) => q.type === first).concat(kept.filter((q) => q.type !== first));
  }
  return kept;
}
/** E2: the question's movement lane — the KEPT questions; under grouping
 *  (E3) only the SAME TYPE'S kept questions (a cross-type move would land
 *  where the group boundary hides it, so it never happens). Shared by the
 *  click handler and the buttons' disabled states, so the affordance and
 *  the action can never disagree. */
function moveContext(paper, q) {
  const seq = allQuestionsInOrder(paper).filter((x) => !isQuestionRemoved(paper, x));
  const grouped = PAPER_GROUPING.get(paper.fileName);
  const lane = grouped
    ? seq.filter((x) => (x.type === 'multichoice') === (q.type === 'multichoice'))
    : seq;
  return { seq, lane, at: lane.indexOf(q) };
}
/** E2: the light in-place re-render C1/C2 already use — open folds keep
 *  their state through every move and drop. */
function rerenderQuestions(paper) {
  const entry = PAPERS.find((e) => e.paper === paper);
  if (entry && entry.cardEl) rerenderPaper(entry);
  else renderAllCards();
}
/** E2 click (edit bar): Move up / Move down — swap this question with the
 *  nearest KEPT neighbour on that side (within its own section while
 *  grouping is on). Tombstone slots never move — the swap happens at the
 *  two lane ids' positions in the FULL walk (allQuestionsInOrder, removed
 *  questions included), so the stored row rides every tombstone in its own
 *  sticky slot (E-gates fix: the kept-only write silently dropped removed
 *  ids, so a move after a removal re-appended the tombstone at the end);
 *  at the lane's first/last question the button is visibly disabled and
 *  this returns. */
function onMoveQuestion(paper, q, dir) {
  const ctx = moveContext(paper, q);
  const to = ctx.at + dir;
  if (ctx.at < 0 || to < 0 || to >= ctx.lane.length) return;
  const ids = allQuestionsInOrder(paper).map((x) => x.id);
  const a = ids.indexOf(ctx.lane[ctx.at].id);
  const b = ids.indexOf(ctx.lane[to].id);
  const tmp = ids[a]; ids[a] = ids[b]; ids[b] = tmp;
  QUESTION_ORDER.set(paper.fileName, ids);
  console.log('QUESTION_MOVED', JSON.stringify({ file: paper.fileName,
    question: q.id, to: to + 1, via: 'button', order: ids.join(',') }));
  rerenderQuestions(paper);
}
/** E2 (HTML5 drag): grip dragstart — record the question and, when the
 *  engine allows it outside a real drag gesture, prime the drag payload
 *  too; the drop handler works from either (the record is also what
 *  synthesised in-suite drags ride). */
function onDragQuestionStart(paper, q, ev) {
  QUESTION_DRAGGING = { file: paper.fileName, id: q.id };
  try {
    if (ev && ev.dataTransfer) {
      ev.dataTransfer.setData('text/plain', q.id);
      ev.dataTransfer.effectAllowed = 'move';
    }
  } catch (e) { /* an engine that refuses off-gesture setData still works via QUESTION_DRAGGING */ }
}
/** E2 (HTML5 drag): drop ON a question = the dragged question lands
 *  immediately BEFORE it (the target visibly shifts down). Tombstones
 *  never receive — and never drag; while grouping is on a CROSS-TYPE drop
 *  is refused (it would be invisible behind the section boundary) and the
 *  refusal is logged — never silent. */
function onDropQuestion(paper, targetQ, ev) {
  try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (e) { /* detached/synthesised events */ }
  let dragId = null;
  try {
    dragId = ev && ev.dataTransfer ? ev.dataTransfer.getData('text/plain') : null;
  } catch (e) { /* getData outside a live drag gesture */ }
  if (!dragId && QUESTION_DRAGGING && QUESTION_DRAGGING.file === paper.fileName) dragId = QUESTION_DRAGGING.id;
  QUESTION_DRAGGING = null;
  const dragged = paper.questions.find((x) => x.id === dragId);
  if (!dragged || dragged === targetQ) return;
  if (isQuestionRemoved(paper, dragged) || isQuestionRemoved(paper, targetQ)) return;
  const grouped = PAPER_GROUPING.get(paper.fileName);
  if (grouped && (dragged.type === 'multichoice') !== (targetQ.type === 'multichoice')) {
    console.log('QUESTION_DROP_REFUSED', JSON.stringify({ file: paper.fileName,
      question: dragId, target: targetQ.id,
      why: 'grouped sections never interleave \u2014 move inside the section or turn grouping off' }));
    return;
  }
  const ids = allQuestionsInOrder(paper).map((x) => x.id);
  const from = ids.indexOf(dragged.id);
  if (from < 0) return;
  ids.splice(from, 1);
  const to = ids.indexOf(targetQ.id);   // re-measured on the shortened array
  if (to < 0) return;
  ids.splice(to, 0, dragged.id);
  QUESTION_ORDER.set(paper.fileName, ids);
  console.log('QUESTION_MOVED', JSON.stringify({ file: paper.fileName,
    question: dragged.id, before: targetQ.id, via: 'drag', order: ids.join(',') }));
  rerenderQuestions(paper);
}

/* ════ C/Round C2 ("add a question", 29 Nov 2026) — session-only additions ════
 *  The mirror of C1's removal: a question that was never in the .docx joins
 *  THIS conversion at the end of the paper, blank, and rides the surfaces
 *  that already exist — no new grade machinery, no new edit flow. The
 *  addition is an overlay record ({ id, name, number, type }, frozen at the
 *  click) plus a blank skeleton pushed into the live model; every re-parse
 *  replays the skeleton BEFORE the SESSION_EDITS/MANUAL_OVERRIDES stores
 *  (their keys name the addition's id and would be orphan-deleted otherwise),
 *  so the typed text, options and manual ticks replay onto the rebuilt
 *  question exactly as D-28 already does for parsed ones. Placement is the
 *  end of the paper and the number continues the SAME TYPE's sequence
 *  (removed-in-session questions still count — ids are never reused, nothing
 *  renumbers); names honour leadingZeros like the parse's own. A blank
 *  added MCQ blocks the download on its constructed no-correct-answer flag
 *  (zero options cannot be ticked, so only the explicit allow-anyway
 *  escapes); a blank added essay carries the parser's missing-model-answer +
 *  missing-marks flag pair verbatim and resolves through K1's typed-answer
 *  route, grade staying 0 (the standing D-28 rule: typing never fabricates
 *  marks). One undo for an added question: ↺ discards the WHOLE addition
 *  from its edit bar (an added question was never in the .docx, so it has no
 *  Remove-from-export route and no tombstone — mutually exclusive by
 *  design). The add affordance itself is edit-mode-only, like the ✕ bar,
 *  and the card chip + the audit's "<label> added" part keep it never
 *  silent. Session-only like every edit store: reload discards. */
/** C2: the constructed flag a blank added MCQ carries — plain English, in
 *  the parser's own flag vocabulary, readable all the way to the guard. */
/* Round G (D-36): the copy lives in 00-i18n; this name remains because the
   self-test suites pin it by name, and it can never drift \u2014 it reads the
   en dictionary value directly. Product sites compose via uiT. */
const ADDED_MCQ_NO_ANSWER_MESSAGE = I18N.en['flagmsg.no-correct-answer'];
/** C2: the next added question's identity — same-type sequence continuation.
 *  Letter = the LAST same-type question's id letter (digits stripped), else
 *  the section default (A for MCQ, B for essay); number = one past the
 *  highest same-type number (removed-in-session questions still count),
 *  bumped further on any id collision. The identity is computed ONCE, at
 *  the click, and stored — re-parses never recompute it. */
function nextAddedIdentity(paper, type) {
  const isMcq = type === 'multichoice';
  const same = (paper && paper.questions || []).filter((q) =>
    isMcq ? q.type === 'multichoice' : q.type !== 'multichoice');
  const letter = same.length
    ? String(same[same.length - 1].id || '').replace(/[0-9]+$/, '') || (isMcq ? 'A' : 'B')
    : (isMcq ? 'A' : 'B');
  let number = 1;
  for (const q of same) {
    const n = parseInt(String(q.id || '').replace(/^[A-Za-z]/, ''), 10) || q.number || 0;
    if (n >= number) number = n + 1;
  }
  while (paper.questions.some((q) => q.id === letter + number)) number++;
  const name = SETTINGS.leadingZeros ? letter + pad2(number) : letter + String(number);
  return { id: letter + number, name, number, type: isMcq ? 'multichoice' : 'essay' };
}
/** C2: ONE builder — the click path and every replay build the SAME blank
 *  skeleton (finaliseQuestion's shape, letter for letter): no options, no
 *  text, no marks; grade follows the parser convention for each type; the
 *  flags are the ones the corresponding parsed blank would carry.
 *  I/Round I J4: a gap-recovered addition (rec.gap = the gap's section
 *  letter) keeps the GAP's own section — its code stays in the paper's
 *  numbering scheme (…-A04 style) whatever type the author picked in the
 *  recovery dialog; the tail additions keep the C2 section-by-type rule. */
function buildAddedQuestion(rec) {
  const blank = { id: rec.id, name: rec.name, number: rec.number, sessionAdded: true,
    html: '', text: '', files: [], mathCount: 0 };
  let q;
  if (rec.type === 'multichoice') {
    q = Object.assign(blank, { type: 'multichoice', section: rec.gap || 'A', options: [],
      grade: 1, graderInfo: '', markingStyle: null,
      flags: [{ code: 'no-correct-answer', message: ADDED_MCQ_NO_ANSWER_MESSAGE }] });
  } else {
    q = Object.assign(blank, { type: 'essay', section: rec.gap || 'B', grade: 0, graderInfo: '',
      flags: [ { code: 'missing-model-answer', message: uiT('flagmsg.missing-model-answer') } ] });
    deriveEssayMarks(q);   // v4d: a born essay derives marks from its own text - a blank keeps the parser's byte-identical flag pair (missing-marks rides second, the parse's own order)
  }
  recomputeNeedsReview(q);
  return q;
}
/** I/Round I J4 — a gap-recovered question's insertion position: the GAP's
 *  own slot in the document order — immediately after the last question of
 *  its section carrying a lower number, else before the section's first
 *  higher number, else the array end (the section has no questions at
 *  all). Deterministic from the rec's own identity (letter + number), so
 *  the click path and every replay land it in the same place; the
 *  projections (grouping, custom order) do the rest, untouched. */
function insertGapQuestion(paper, q) {
  let at = -1;
  for (let i = 0; i < paper.questions.length; i++) {
    const o = paper.questions[i];
    if (o.section === q.section && o.number < q.number) at = i + 1;   // AFTER the last lower one
  }
  if (at < 0) {
    const first = paper.questions.findIndex(
      (o) => o.section === q.section && o.number > q.number);
    at = first >= 0 ? first : paper.questions.length;
  }
  paper.questions.splice(at, 0, q);
}
/** C2: re-apply this session's additions to a fresh parse — insertion order
 *  (a Map never reorders), each after the last, so a second added question
 *  of the same type lands after the first exactly as it was clicked. Runs
 *  in reparseAll BEFORE applySessionEdits (the id-keyed stores would
 *  orphan-delete otherwise). I/Round I J4: a gap-recovered addition
 *  (rec.gap) re-lands at its OWN gap slot through the same insert rule the
 *  click used; the tail additions keep the tail, click order intact. */
function replayAddedQuestions(fileName, paper) {
  let replayed = 0;
  for (const [key, rec] of ADDED_QUESTIONS.entries()) {
    const h = key.indexOf('#');
    if (h < 0 || key.slice(0, h) !== fileName || !rec) continue;
    if (paper.questions.some((q) => q.id === rec.id)) continue;   // never twice
    if (rec.gap) insertGapQuestion(paper, buildAddedQuestion(rec));
    else paper.questions.push(buildAddedQuestion(rec));
    replayed++;
  }
  return replayed;
}
/* ===== gsp (V15, 8 Dec 2026): the grading + settings pack's UI module pieces
 *  - the two helpers the suites reach (the NEW-question seed, pure on its
 *  entry; the warn-not-block walker) and the ONE per-answer % commit (the
 *  marks-input law); the panel rows live in PANEL_SCHEMA below, the fold
 *  chrome at the options zone. ===== */

/** THE SEEDING (the fraction model's settings level): called at the
 *  add-question CLICK on the fresh session entry - never from a parse - it
 *  writes the settings-level default negative onto NEW MCQ questions only.
 *  PURE on its entry: a 0 (or non-finite) setting adds NOTHING (the key
 *  stays absent - no ghost entry); a non-zero finite value writes negPct
 *  and, beside it (equs, Round A, 8 Dec 2026), the ORIGIN MARKER
 *  negPctSeeded true - exactly those two fields, the FIRST the writer
 *  survives on, the SECOND consumed only by the per-question badge read
 *  (buildMoodleXml never reads the marker; entryHasEdits ignores it; the
 *  author's own per-question write path deletes it - the explicit route);
 *  a pre-set voice survives verbatim; idempotent on repeat. The entry is
 *  the carrier: applySessionEdits replays negPct - never the marker - onto
 *  the live q.sessionNegPct through every re-parse, so the seed survives
 *  live re-parses exactly like every session voice. */
function applyNewQuestionSeed(entry) {
  if (!entry) return;
  const v = SETTINGS.defaultNegativePercent;
  if (typeof v === 'number' && Number.isFinite(v) && v !== 0) {
    entry.negPct = v;
    entry.negPctSeeded = true;
  }
}

/** equs (Round A, 8 Dec 2026): the PER-QUESTION GRADING/SHUFFLE BADGES —
 *  a PURE read returning the question fold's 0-2 badge chips as DESCRIPTORS
 *  { text, cls, title } (the summary composes them between the
 *  marking-style chip and the equation chip; the gsp row's own changes
 *  already rerender this fold live). Essays carry none. Every MCQ carries
 *  the SHUFFLE chip resolved exactly the way the writer ships it (the ONE
 *  truth — resolvedShuffle): force-on / force-off, or follow-global
 *  resolved against the live setting; a shuffled outcome rides the ok
 *  family, a fixed one the warn family. The NEGATIVE chip rides the model
 *  voice only (q.sessionNegPct, finite and non-zero); its ORIGIN comes
 *  from the SESSION_EDITS entry — negPctSeeded true beside a matching
 *  negPct reads the Settings-default seeded route (applyNewQuestionSeed
 *  wrote both at the add-click); every other voice (an author-typed
 *  percent deletes the marker on its own write path) reads the explicit
 *  form. ZERO export-byte impact: buildMoodleXml never consumes the
 *  marker, the replay never copies it, entryHasEdits ignores it — this
 *  fn only READS. */
function gradingBadges(paper, q) {
  const out = [];
  if (!q || q.type !== 'multichoice') return out;
  if (typeof q.sessionNegPct === 'number' && Number.isFinite(q.sessionNegPct) && q.sessionNegPct !== 0) {
    const key = paper && paper.fileName ? paper.fileName + '#' + q.id : String(q.id);
    const e = SESSION_EDITS.get(key);
    const seeded = !!(e && e.negPctSeeded === true && e.negPct === q.sessionNegPct);
    out.push({
      text: uiT(seeded ? 'ui.folds.neg-seeded-badge' : 'ui.folds.neg-explicit-badge', q.sessionNegPct),
      cls: 'warn',
      title: uiT('ui.folds.neg-badge-title'),
    });
  }
  out.push({
    text: uiT(q.sessionShuffle === 'on' ? 'ui.folds.shuffle-badge-on'
      : q.sessionShuffle === 'off' ? 'ui.folds.shuffle-badge-off'
      : resolvedShuffle(q) === 'true' ? 'ui.folds.shuffle-badge-follow-on'
      : 'ui.folds.shuffle-badge-follow-off'),
    cls: resolvedShuffle(q) === 'true' ? 'ok' : 'warn',
    title: uiT('ui.folds.shuffle-badge-title'),
  });
  return out;
}

/** acceptpack (Round E, 9 Dec 2026) THE WRONG-SIDE WARN - the warn-not-block
 *  helper adds the stale-voice reveal: a POSITIVE override on a MARKED-WRONG
 *  answer raises ui.grading.warn-wrongpos (the wrong side can never resolve
 *  positive - the writer's own sign guard ships every such voice negated,
 *  so a positive here is a stale pre-round carrier: the advise says so,
 *  warn, never block). A NEGATIVE on a wrong answer is ordinary negative
 *  marking - never warned. The range + sum + correct-side sign warns hold;
 *  the call never touches q.flags (flags feed the export guard; a fraction
 *  value must never trip it) and never the writer. */
function fractionWarnsFor(q) {
  const opts = (q && q.options) || [];
  const warns = [];
  for (const o of opts) {
    if (typeof o.sessionFrac !== 'number' || !Number.isFinite(o.sessionFrac)) continue;
    if (Math.abs(o.sessionFrac) > 100 && warns.indexOf('ui.grading.warn-range') < 0)
      warns.push('ui.grading.warn-range');
    if (o.correct && o.sessionFrac < 0 && warns.indexOf('ui.grading.warn-sign') < 0)
      warns.push('ui.grading.warn-sign');
    if (!o.correct && o.sessionFrac > 0 && warns.indexOf('ui.grading.warn-wrongpos') < 0)
      warns.push('ui.grading.warn-wrongpos');
  }
  const resolvedSum = (typeof answerFractionsFor === 'function')
    ? answerFractionsFor(q).reduce((t, s) => t + Number(s), 0) : 0;
  if (resolvedSum > 100 && warns.indexOf('ui.grading.warn-sum') < 0)
    warns.push('ui.grading.warn-sum');
  return warns;
}

/** acceptpack (Round E, 9 Dec 2026) THE WRONG-SIDE RETIREMENT + THE AUTO
 *  RE-SPLIT. The % inputs ride beside CORRECT options only (the wrong-side
 *  family retired loud: the advisor's census measured live 4 inputs per
 *  single-correct question, 3 of them on wrong rows - Case A now shows the
 *  ONE correct-side input, the wrong rows show none). Every finite edit:
 *  the author's typed voice wins its slot (the entry's fracs carrier, o by
 *  original index / a by added index - the same two indices the option
 *  replay itself uses - plus the live model field), then THE AUTO RE-SPLIT
 *  mirrors the writer's own headroom ladder live: the remaining correct
 *  answers without an author voice take splitBudget(100 - the typed
 *  correct sum) shares (the 7-dp last-absorbs law; 0s when the headroom is
 *  spent), so the correct total stays EXACTLY 100 and the author never
 *  does arithmetic. Machine-written shares ride a marker beside the values
 *  (fracs.auto, consumed HERE alone): a share is re-splittable on every
 *  later edit while an author's own typed voice - its marker deleted at
 *  its own edit - holds its slot; a fully typed correct side is the
 *  honest residue the sum warn names. A blank clears the field's own
 *  voice + marker through the entryHasEdits cleanup, the standing law. */
function onAnswerPctChange(paper, q, where, input) {
  const key = paper.fileName + '#' + q.id;
  const raw = input.value === '' ? NaN : Number(input.value);
  /* acceptpack rider #4: a % voice lives in [0,100] - a non-blank
   *  out-of-domain or junk commit dies at the gate: the box reverts to
   *  the standing voice, no model byte moves, and blank keeps the
   *  standing clear law (junk previously cleared the voice). */
  if (input.value !== '' && !(Number.isFinite(raw) && raw >= 0 && raw <= 100)) {
    input.value = typeof where.opt.sessionFrac === 'number' && Number.isFinite(where.opt.sessionFrac) ?
      String(where.opt.sessionFrac) : '';
    return;
  }
  const side = where.origIdx != null ? 'o' : 'a';
  const ownIdx = where.origIdx != null ? where.origIdx : where.addIdx;
  const autoKey = side + ':' + ownIdx;
  if (Number.isFinite(raw)) {
    const entry = sessionEditEntry(key);
    if (!entry.fracs) entry.fracs = {};
    if (!entry.fracs[side]) entry.fracs[side] = {};
    if (entry.fracs.auto) delete entry.fracs.auto[autoKey];   /* typed now - the machine share dies with it */
    entry.fracs[side][ownIdx] = raw;
    where.opt.sessionFrac = raw;
    /* the AUTO RE-SPLIT: the writer's own headroom ladder, mirrored live. */
    const opts = q.options || [];
    const autoOf = (o) => !!(entry.fracs.auto &&
      entry.fracs.auto[(o.origIdx != null ? 'o:' + o.origIdx : 'a:' + o.addIdx)]);
    const voiceOf = (o) =>
      (typeof o.sessionFrac === 'number' && Number.isFinite(o.sessionFrac)) ? o.sessionFrac : null;
    const typedSum = opts.reduce((s, o) => s +
      (o.correct && voiceOf(o) !== null && !autoOf(o) ? voiceOf(o) : 0), 0);
    const rest = opts.filter((o) => o.correct && (voiceOf(o) === null || autoOf(o)));
    const shares = (100 - typedSum) > 0 ? splitBudget(100 - typedSum, rest.length)
      : rest.map(() => '0');
    rest.forEach((o, i) => {
      const share = Number(shares[i]);
      o.sessionFrac = share;
      const os = o.origIdx != null ? 'o' : 'a';
      const oi = o.origIdx != null ? o.origIdx : o.addIdx;
      if (!entry.fracs[os]) entry.fracs[os] = {};
      entry.fracs[os][oi] = share;
      if (!entry.fracs.auto) entry.fracs.auto = {};
      entry.fracs.auto[os + ':' + oi] = true;   /* a machine share: re-splittable, never a slot-winner */
    });
  } else {
    const entry = SESSION_EDITS.get(key);
    if (entry && entry.fracs) {
      const mine = entry.fracs[side];
      if (mine) {
        delete mine[ownIdx];
        if (!Object.keys(mine).length) delete entry.fracs[side];
      }
      if (entry.fracs.auto) {
        delete entry.fracs.auto[autoKey];
        if (!Object.keys(entry.fracs.auto).length) delete entry.fracs.auto;
      }
      /* acceptpack rider #4: a machine share is RE-SPLITTABLE, never a
       * slot-winner, so the voice that just left invalidates the whole
       * standing ladder - every surviving auto share dies at BOTH sides
       * (store row + live model voice). The writer's headroom re-splits
       * the voiceless side and the next render refills the boxes from
       * the resolved ladder. A TYPED sibling (marker already gone)
       * keeps its slot untouched. */
      if (entry.fracs.auto) {
        for (const o of (q.options || [])) {
          const os = o.origIdx != null ? 'o' : 'a';
          const oi = o.origIdx != null ? o.origIdx : o.addIdx;
          if (entry.fracs.auto[os + ':' + oi]) {
            delete entry.fracs.auto[os + ':' + oi];
            if (entry.fracs[os]) {
              delete entry.fracs[os][oi];
              if (!Object.keys(entry.fracs[os]).length) delete entry.fracs[os];
            }
            delete o.sessionFrac;
          }
        }
        if (!Object.keys(entry.fracs.auto).length) delete entry.fracs.auto;
      }
      if (!entry.fracs.o && !entry.fracs.a) delete entry.fracs;
      if (!entryHasEdits(entry)) SESSION_EDITS.delete(key);
    }
    delete where.opt.sessionFrac;
  }
  console.log('ANSWER_PCT', JSON.stringify({ file: paper.fileName, question: q.id,
    option: where.origIdx != null ? where.origIdx : 'add' + where.addIdx,
    value: Number.isFinite(raw) ? raw : null }));
  scheduleRerender(paper);
}

/** C2 click (add-question row): one click, blank at the end — the identity
 *  is frozen into the store, the skeleton is pushed into the live model and
 *  the card re-renders by the same light in-place route C1's remove uses.
 *  The new fold opens and scrolls into view (the K1 route's idiom). The
 *  heavy work — editing — rides the surfaces that already exist. */
function onAddQuestion(paper, type) {
  const rec = nextAddedIdentity(paper, type);
  ADDED_QUESTIONS.set(paper.fileName + '#' + rec.id, rec);
  paper.questions.push(buildAddedQuestion(rec));
  /* gsp (V15, 8 Dec 2026): the settings-level default negative seeds the NEW
   *  question AT THE CLICK - MCQ only, never a parse: the pure seed writes
   *  the carrier entry, the live model mirrors it so the fold reads the
   *  value before any re-parse, and applySessionEdits rewrites both sides
   *  identically on every replay. A 0 (or non-finite) setting seeds
   *  NOTHING - not even a ghost entry. */
  const nq = paper.questions[paper.questions.length - 1];
  const seedV = SETTINGS.defaultNegativePercent;
  if (nq && nq.type === 'multichoice' &&
      typeof seedV === 'number' && Number.isFinite(seedV) && seedV !== 0) {
    applyNewQuestionSeed(sessionEditEntry(paper.fileName + '#' + nq.id));
    nq.sessionNegPct = seedV;
  }
  console.log('QUESTION_ADDED', JSON.stringify({ file: paper.fileName,
    question: rec.id, type: rec.type }));
  const entry = PAPERS.find((e) => e.paper === paper);
  if (entry && entry.cardEl) {
    rerenderPaper(entry);
    const det = entry.cardEl.querySelector('details.q[data-qid="' + rec.id + '"]');
    if (det) { det.open = true; det.scrollIntoView({ block: 'center' }); }
  } else renderAllCards();
}
/** C2 click (added question's ↺): discard the addition whole — every store
 *  row keyed to it goes (its identity disappears, so unlike a parsed
 *  question's text revert, its manual marks and removal key go with it),
 *  then the app's own immediate re-parse renders the paper without it.
 *  I/Round I J4: this is ALSO the recovered question's undo — the gap rec
 *  rides the same stores, so the one undo fits it too, and the re-parse
 *  that follows returns the gap to the banner. */
function onDiscardAddedQuestion(paper, q) {
  const pre = paper.fileName + '#' + q.id;
  ADDED_QUESTIONS.delete(pre);
  SESSION_EDITS.delete(pre);
  MANUAL_OVERRIDES.delete(pre);
  REMOVED_QUESTIONS.delete(pre);
  for (const k of Array.from(EDITOR_MEDIA.keys()))
    if (k.indexOf(pre + '#') === 0) EDITOR_MEDIA.delete(k);
  console.log('QUESTION_DISCARDED', JSON.stringify({ file: paper.fileName, question: q.id }));
  reparseAll();
}
/** I/Round I J4 (pack: missing questions, loud alert + paste-to-add recovery)
 *  ══ the recovery family, module level like the C2 add family it extends ══
 *  The paper's gap ledger (recorded by the parser's two stem gates) drives
 *  three surfaces: gapsForPaper (the live gaps — a number occupied by ANY
 *  question in the model, parsed, recovered or clicked-in, is not missing),
 *  buildGapsBanner (the loud role=alert banner: icon AND text, never
 *  colour-only — R1; one action button per gap) and openGapRecovery (the
 *  paste-to-add dialog). Everything is session-only and rides the SAME
 *  stores the standing edit layer rides: identity in ADDED_QUESTIONS
 *  (rec.gap marks the section scheme), content in SESSION_EDITS by the
 *  addition's frozen id, correct-answer cues in MANUAL_OVERRIDES — so the
 *  re-parse replays a recovery exactly (the app's own appliers, byte for
 *  byte), the ↺ discard returns the gap to the banner, and a reload drops
 *  the whole recovery, like every edit. The EASE rule holds end to end:
 *  one obvious button per gap, one paste box, one preview, one confirm. */
function gapCodeOf(gap) {
  return SETTINGS.leadingZeros ? gap.section + pad2(gap.number)
    : gap.section + String(gap.number);
}
function gapsForPaper(paper) {
  return (paper.gaps || []).filter((g) => !paper.questions.some(
    (q) => q.section === g.section && q.number === g.number));
}
function buildGapsBanner(paper) {
  const gaps = gapsForPaper(paper);
  if (!gaps.length) return null;
  const banner = el('div', 'gaps-banner');
  banner.setAttribute('role', 'alert');
  /* R1: the icon is never the message — the strong text carries it; the
   *  decoration is aria-hidden. role=alert makes the insertion announce. */
  const ic = el('span', 'gaps-icon');
  ic.setAttribute('aria-hidden', 'true');
  ic.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 3 L1 21 L23 21 Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><line x1="12" y1="9.5" x2="12" y2="15" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="18.3" r="1.5" fill="currentColor"/></svg>';
  const txt = el('div', 'gaps-text');
  txt.append(el('strong', '', uiT('ui.gaps.banner', gaps.length)), ' ' +
    gaps.map(gapCodeOf).join(', ') + '.');
  banner.append(ic, txt);
  const actions = el('div', 'gap-actions');
  for (const g of gaps) {
    const b = el('button', 'gapbtn', uiT('ui.gaps.recover', gapCodeOf(g)));
    b.type = 'button';
    /* the banner is rebuilt on every render — resolve the LIVE entry at
     *  click, never a captured card state (the checkbox-rotation lesson). */
    b.addEventListener('click', () => {
      const live = PAPERS.find((en) => en.paper === paper);
      if (live) openGapRecovery(live, g);
    });
    actions.append(b);
  }
  banner.append(actions);
  return banner;
}
/** V/Round V part 5 (v4e, 5 Dec): the EFFECTIVE-ZERO alert of the marks
 *  ladder — the card computes the paper's total once through the SAME kept
 *  walk and the SAME per-question resolver the export walks, and when a
 *  paper WITH kept questions resolves to zero marks every one of them
 *  reaches Moodle at defaultgrade 0: loud, but never blocking. The standing
 *  gaps-banner family (buildGapsBanner's own shape; acceptpack rider #3:
 *  the icon is the MARKS registry glyph, still aria-hidden per R1 - the
 *  strong text carries the message) and
 *  the same role=alert announce; no dialog anywhere in this round. A paper
 *  with NO kept question never mounts it (C1's blocked messaging owns
 *  that card — an empty export is not a zero-marks export). */
function buildMarksZeroBanner() {
  const banner = el('div', 'gaps-banner zero-banner');
  banner.setAttribute('role', 'alert');
  const ic = vmGlyphEl('marks');   /* rider #3: the family's registry glyph replaces the bespoke SVG - one icon language, zero app.css */
  const txt = el('div', 'gaps-text');
  txt.append(el('strong', '', uiT('ui.card.marks-zero')));
  banner.append(ic, txt);
  return banner;
}
/** U2 (Round U): the paste-content applier — ONE site, two surfaces. The
 *  J4 gap recovery and U2's paste-to-add dialog both write the classified
 *  paste through the standing editors' own transport (re-parse survival by
 *  construction): stem/grader html, options as the added-option shape,
 *  cue letters as a manual correct-answer override. The caller owns
 *  identity (the gap rec's fix or the C2 next-number rule) and placement
 *  (the gap slot or the click path's tail); nothing here invents marks,
 *  touches the export or reaches anywhere off the device. */
function storeParsedQuestion(file, rec, c, chosenType) {
  const e = sessionEditEntry(file + '#' + rec.id);
  const htmlOf = (t) => '<p>' + escapeHtml(String(t == null ? '' : t)) + '</p>';
  if (c.stem) e.stem = htmlOf(c.stem);
  if (chosenType !== 'multichoice' && c.modelAnswer) e.grader = htmlOf(c.modelAnswer);
  if (chosenType === 'multichoice' && c.options.length) {
    e.added = c.options.map((o) => ({ html: htmlOf(o.text), marks: null }));
    const idx = c.options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0);
    if (idx.length) MANUAL_OVERRIDES.set(file + '#' + rec.id, idx);
  }
  return e;   // the confirm's mount composes the live twin from this row
}

/** U2 fix: the LIVE twin of the parsed row — the click path's own pattern
 *  (mutate the model; the stores carry the re-parse replay). The edit
 *  replay is a reparse-only applier (parsed-state semantics: its e.added
 *  branch APPENDS onto whatever options are live), so a live confirm that
 *  ran it re-appended earlier rows' added options on every pass — the U2
 *  suite caught a pasted MCQ reaching twelve options after three dialogs
 *  on one paper. This composes field-for-field what the replay rebuilds
 *  from the same row (stem html + plain text, grader html + the typed
 *  answer re-resolve, the added-option shape with addIdx provenance), so
 *  live and replayed stay identical by construction. applyManualOverrides
 *  stays live-safe to call beside it: it only re-sets the same marks
 *  and correct answers (idempotent). */
function mountParsedQuestion(rec, e) {
  const q = buildAddedQuestion(rec);
  if (typeof e.stem === 'string') {
    q.html = e.stem; q.text = plainFromModelHtml(q.html);
    deriveEssayMarks(q);   // v4d: the stored form re-validates at mount - a marks-bearing paste is born derived, never grade 0 + flag
  }
  if (typeof e.grader === 'string' && q.type !== 'multichoice') {
    q.graderInfo = e.grader;
    resolveModelAnswer(q);
  }
  if (q.type === 'multichoice' && Array.isArray(e.added) && e.added.length) {
    q.options = e.added.map((a, k) => {
      const plain = plainFromModelHtml(a.html);
      return { html: a.html, plain, text: normSpace(plain),
        marks: a.marks == null ? null : a.marks, correct: false, flags: [],
        origIdx: null, addIdx: k };
    });
  }
  return q;
}

/** J4: the recovery dialog — the app's first <dialog>. Plain-text paste
 *  (rich paste flattens: the browser delivers text/plain on .value), a
 *  LIVE preview of the classified question via the PURE classifier, one
 *  type override, confirm/cancel. Modal by the browser's own dialog
 *  machinery (focus trapped, Escape cancels); mounted on <body> so a card
 *  re-render can never orphan it mid-flow; removed on close, so the
 *  app's standing one-#settings/one-drawer invariants never see it. */
function openGapRecovery(entry, gap) {
  const paper = entry.paper;
  const file = paper.fileName;
  const code = gapCodeOf(gap);
  const dlg = document.createElement('dialog');
  dlg.className = 'recovery';
  const title = el('h2', '', uiT('ui.gaps.dialog-title', code));
  const stamp = String(Date.now());
  const pasteLabel = el('label', '', uiT('ui.gaps.paste-label'));
  const pasteBox = document.createElement('textarea');
  pasteBox.rows = 10;
  pasteBox.id = 'recovery-paste-' + stamp;   // label[for] without a page-level census
  pasteLabel.setAttribute('for', pasteBox.id);
  const hint = el('div', 'recovery-hint', uiT('ui.gaps.paste-hint'));
  const typeLabel = el('label', '', uiT('ui.gaps.type-label'));
  const typeSel = document.createElement('select');
  typeSel.id = 'recovery-type-' + stamp;
  typeLabel.setAttribute('for', typeSel.id);
  const optMcq = document.createElement('option');
  optMcq.value = 'multichoice'; optMcq.textContent = uiT('ui.gaps.type-mcq');
  const optSaq = document.createElement('option');
  optSaq.value = 'essay'; optSaq.textContent = uiT('ui.gaps.type-saq');
  typeSel.append(optMcq, optSaq);
  const preview = el('div', 'recovery-preview');
  const confirmBtn = el('button', 'gapbtn confirm', uiT('ui.gaps.confirm', code));
  confirmBtn.type = 'button';
  confirmBtn.disabled = true;
  const cancelBtn = el('button', 'gapbtn', uiT('ui.gaps.cancel'));
  cancelBtn.type = 'button';
  const stage = el('div', 'recovery-stage');
  stage.append(pasteLabel, pasteBox, hint);
  const typerow = el('div', 'recovery-typerow');
  typerow.append(typeLabel, typeSel);
  const actionsRow = el('div', 'recovery-actions');
  actionsRow.append(confirmBtn, cancelBtn);
  dlg.append(title, stage, typerow, preview, actionsRow);
  document.body.append(dlg);
  dlg.showModal();
  dlg.addEventListener('close', () => dlg.remove());
  let overridden = false;
  const update = () => {
    const c = classifyPastedQuestion(pasteBox.value,
      { letter: gap.section, number: gap.number });
    if (!overridden) typeSel.value = c.detectedType;
    const chosen = typeSel.value === 'multichoice' ? 'multichoice' : 'essay';
    preview.textContent = '';
    const hasText = String(pasteBox.value || '').trim().length > 0;
    confirmBtn.disabled = !hasText;
    if (!hasText) {
      preview.append(el('div', 'recovery-empty', uiT('ui.gaps.preview-empty')));
      return;
    }
    const row = (k, v) => {
      const line = el('div', 'recovery-line', v == null ? '\u2014' : v);
      if (k != null) line.prepend(el('span', 'recovery-k', k));
      return line;
    };
    preview.append(row(null, uiT('ui.gaps.preview-code', code)));
    preview.append(row(uiT('ui.gaps.preview-stem'), c.stem || null));
    if (chosen === 'multichoice' && c.options.length) {
      preview.append(row(uiT('ui.gaps.preview-options'), ''));
      for (const o of c.options)
        preview.append(el('div', 'recovery-opt',
          o.label + '. ' + (o.text || uiT('ui.noText')) +
          (o.correct ? ' ' + uiT('ui.gaps.option-correct') : '')));
      preview.append(row(uiT('ui.gaps.preview-keys'),
        c.correctLetters.length ? c.correctLetters.join(', ') : null));
    } else if (chosen === 'multichoice') {
      preview.append(row(uiT('ui.gaps.preview-keys'), null));
    } else if (c.modelAnswer) {
      preview.append(row(uiT('ui.gaps.preview-model'), c.modelAnswer));
    }
  };
  pasteBox.addEventListener('input', update);
  typeSel.addEventListener('change', () => { overridden = true; update(); });
  confirmBtn.addEventListener('click', () => {
    const c = classifyPastedQuestion(pasteBox.value, { letter: gap.section, number: gap.number });
    const chosenType = typeSel.value === 'multichoice' ? 'multichoice' : 'essay';
    const rec = { id: gap.section + String(gap.number), name: code,
      number: gap.number, type: chosenType, gap: gap.section };
    ADDED_QUESTIONS.set(file + '#' + rec.id, rec);
    /* content rides the standing editors' own transport (re-parse survival
     *  by construction) — U2: one applier, two callers; this confirm and
     *  the paste-to-add dialog share the single content site. */
    const e = storeParsedQuestion(file, rec, c, chosenType);
    insertGapQuestion(paper, mountParsedQuestion(rec, e));
    /* U2 fix: the replay applier (applySessionEdits) is parsed-state
     *  semantics only — the mount above already composed its exact output
     *  onto the live question; overrides re-set the same marks (idempotent). */
    applyManualOverrides(MANUAL_OVERRIDES, file, paper);
    console.log('GAP_RECOVERED', JSON.stringify({ file, question: rec.id, type: rec.type }));
    dlg.close();
    rerenderPaper(entry);
    const det = entry.cardEl.querySelector('details.q[data-qid="' + rec.id + '"]');
    if (det) { det.open = true; det.scrollIntoView({ block: 'center' }); }
  });
  cancelBtn.addEventListener('click', () => dlg.close());
  update();
  pasteBox.focus();
}

/** U2 (Round U): paste-to-add — the add-question row's third path. The J4
 *  recovery dialog's own shape (one paste box, a live preview through the
 *  PURE classifier, one detected-or-picked type override, confirm/cancel)
 *  minus the gap: identity comes from the C2 next-number rule
 *  (nextAddedIdentity — the click path's own), the classifier runs with a
 *  STUB context (this path owns identity; the paste never supplies it)
 *  and the question lands at the tail like every clicked addition. Zero
 *  network, zero AI: the parse is the same module-level pure function and
 *  everything happens on this device. The paste splits into the SAME
 *  existing fields through the one applier the J4 recovery shares
 *  (storeParsedQuestion), so editing stays exactly as today — the fold
 *  that opens is an ordinary added question with the ordinary chip, audit
 *  line, undo and validation. Mounted on <body>, modal, removed on close,
 *  so the one-#settings invariants never see it. */
function openPasteAdd(paper) {
  const file = paper.fileName;
  const dlg = document.createElement('dialog');
  dlg.className = 'recovery pasteadd';
  const title = el('h2', '', uiT('ui.pasteadd.dialog-title'));
  const stamp = String(Date.now());
  const pasteLabel = el('label', '', uiT('ui.gaps.paste-label'));
  const pasteBox = document.createElement('textarea');
  pasteBox.rows = 10;
  pasteBox.id = 'pasteadd-paste-' + stamp;
  pasteLabel.setAttribute('for', pasteBox.id);
  const hint = el('div', 'recovery-hint', uiT('ui.gaps.paste-hint'));
  const typeLabel = el('label', '', uiT('ui.gaps.type-label'));
  const typeSel = document.createElement('select');
  typeSel.id = 'pasteadd-type-' + stamp;
  typeLabel.setAttribute('for', typeSel.id);
  const optMcq = document.createElement('option');
  optMcq.value = 'multichoice'; optMcq.textContent = uiT('ui.gaps.type-mcq');
  const optSaq = document.createElement('option');
  optSaq.value = 'essay'; optSaq.textContent = uiT('ui.gaps.type-saq');
  typeSel.append(optMcq, optSaq);
  const preview = el('div', 'recovery-preview');
  const confirmBtn = el('button', 'gapbtn confirm', uiT('ui.gaps.confirm', ''));
  confirmBtn.type = 'button';
  confirmBtn.disabled = true;
  const cancelBtn = el('button', 'gapbtn', uiT('ui.gaps.cancel'));
  cancelBtn.type = 'button';
  const stage = el('div', 'recovery-stage');
  stage.append(pasteLabel, pasteBox, hint);
  const typerow = el('div', 'recovery-typerow');
  typerow.append(typeLabel, typeSel);
  const actionsRow = el('div', 'recovery-actions');
  actionsRow.append(confirmBtn, cancelBtn);
  dlg.append(title, stage, typerow, preview, actionsRow);
  document.body.append(dlg);
  dlg.showModal();
  dlg.addEventListener('close', () => dlg.remove());
  let overridden = false;
  const update = () => {
    /* a STUB context: the classifier reads the paste only. The identity
     *  the preview shows is the C2 rule's own, recomputed live under the
     *  detected/picked type — exactly what confirm will freeze. */
    const c = classifyPastedQuestion(pasteBox.value, {});
    if (!overridden) typeSel.value = c.detectedType;
    const chosen = typeSel.value === 'multichoice' ? 'multichoice' : 'essay';
    const ident = nextAddedIdentity(paper, chosen);
    confirmBtn.textContent = uiT('ui.gaps.confirm', ident.name);
    preview.textContent = '';
    const hasText = String(pasteBox.value || '').trim().length > 0;
    confirmBtn.disabled = !hasText;
    if (!hasText) {
      preview.append(el('div', 'recovery-empty', uiT('ui.gaps.preview-empty')));
      return;
    }
    const row = (k, v) => {
      const line = el('div', 'recovery-line', v == null ? '\u2014' : v);
      if (k != null) line.prepend(el('span', 'recovery-k', k));
      return line;
    };
    preview.append(row(null, uiT('ui.gaps.preview-code', ident.name)));
    preview.append(row(uiT('ui.gaps.preview-stem'), c.stem || null));
    if (chosen === 'multichoice' && c.options.length) {
      preview.append(row(uiT('ui.gaps.preview-options'), ''));
      for (const o of c.options)
        preview.append(el('div', 'recovery-opt',
          o.label + '. ' + (o.text || uiT('ui.noText')) +
          (o.correct ? ' ' + uiT('ui.gaps.option-correct') : '')));
      preview.append(row(uiT('ui.gaps.preview-keys'),
        c.correctLetters.length ? c.correctLetters.join(', ') : null));
    } else if (chosen === 'multichoice') {
      preview.append(row(uiT('ui.gaps.preview-keys'), null));
    } else if (c.modelAnswer) {
      preview.append(row(uiT('ui.gaps.preview-model'), c.modelAnswer));
    }
  };
  pasteBox.addEventListener('input', update);
  typeSel.addEventListener('change', () => { overridden = true; update(); });
  confirmBtn.addEventListener('click', () => {
    const c = classifyPastedQuestion(pasteBox.value, {});
    const chosenType = typeSel.value === 'multichoice' ? 'multichoice' : 'essay';
    const rec = nextAddedIdentity(paper, chosenType);   // fresh at confirm, exactly the click path's freeze
    ADDED_QUESTIONS.set(file + '#' + rec.id, rec);
    const e = storeParsedQuestion(file, rec, c, chosenType);
    paper.questions.push(mountParsedQuestion(rec, e));
    /* U2 fix: the replay applier (applySessionEdits) is parsed-state
     *  semantics only — the mount above already composed its exact output
     *  onto the live question; overrides re-set the same marks (idempotent). */
    applyManualOverrides(MANUAL_OVERRIDES, file, paper);
    console.log('QUESTION_ADDED', JSON.stringify({ file, question: rec.id,
      type: rec.type }));   // the same record the click path logs
    dlg.close();
    const entry = PAPERS.find((e) => e.paper === paper);
    if (entry && entry.cardEl) {
      rerenderPaper(entry);
      const det = entry.cardEl.querySelector('details.q[data-qid="' + rec.id + '"]');
      if (det) { det.open = true; det.scrollIntoView({ block: 'center' }); }
    } else renderAllCards();
  });
  cancelBtn.addEventListener('click', () => dlg.close());
  update();
  pasteBox.focus();
}

const MIMES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
  bmp: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff', webp: 'image/webp' };  // J/F4: webp — the editor picker (and the sniff) accept it; the rebuilt preview must serve it typed honestly
/** Word highlight names → swatch colour (D-11 chips; ECMA-376 enumeration). */
const HIGHLIGHT_SWATCHES = { yellow: '#ffff00', brightGreen: '#00ff00', green: '#008000',
  cyan: '#00ffff', magenta: '#ff00ff', blue: '#0000ff', red: '#ff0000', darkBlue: '#000080',
  darkCyan: '#008080', darkGreen: '#006400', darkMagenta: '#800080', darkRed: '#800000',
  darkYellow: '#808000', darkGray: '#555555', lightGray: '#c0c0c0', black: '#000000', white: '#ffffff' };
/** Hex swatch presets shown as chips for shading / text-colour marking. */
const HEX_SWATCHES = [['FFFF00', 'ui.colour.yellow'], ['D9D9D9', 'ui.colour.light-grey'], ['C0C0C0', 'ui.colour.silver'],
  ['FF0000', 'ui.colour.red'], ['1F4E79', 'ui.colour.dark-blue'], ['008000', 'ui.colour.green']];
/** Marking-style → plain English (D-10 census chips + D-16 per-question chips). */
/* G: values are 00-i18n keys now \u2014 the display words live in the
   dictionary while the raw style codes (data, never localised) remain
   the lookup keys. All consumers wrap reads in uiT(). */
const STYLE_LABEL = { 'answer-key': 'ui.style.answer-key', wording: 'ui.style.wording', highlight: 'ui.style.highlight',
  shading: 'ui.style.shading', red: 'ui.style.red', underline: 'ui.style.underline', manual: 'ui.style.manual' };

/** D-16: preview-only heading — “MCQ-01”/“SAQ-01” (position within the section,
 *  1:1 with A#/B#) so nobody reads the section letter “A” as an answer letter.
 *  Derived from id/number; NEVER written to question.name/id or the export. */
function previewLabel(q) {
  const n = pad2(q.number || parseInt(String(q.id || '').replace(/^[A-Za-z]/, ''), 10) || 0);
  return (q.type === 'multichoice' ? 'MCQ-' : 'SAQ-') + n;
}

/** D-16 hard boundary, asserted in the unit suite: labels derive from, but never
 *  replace, the model identifiers. */
function assertPreviewLabelIsolation() {
  const stub = { id: 'B1', number: 1, type: 'essay', name: 'B01' };
  const label = previewLabel(stub);
  return label === 'SAQ-01' && stub.name === 'B01' && stub.id === 'B1';
}


/** B/auditfaq (9 Dec 2026): the grading-note text factory - the ONE
 *  three-branch composition behind BOTH surfaces: the MCQ fold's own
 *  growEl rows and the audit panel's taxonomy rows read the SAME
 *  ui.grading text for the same question (the census measures the pair),
 *  so no surface ever hand-copies the other's chrome. Returns null
 *  when the branch's own condition finds nothing - callers append
 *  only what composes. */
function gradingNoteText(q, w) {
  if (w === 'ui.grading.warn-range') {
    const o = (q.options || []).find((oo) =>
      typeof oo.sessionFrac === 'number' && Math.abs(oo.sessionFrac) > 100);
    return o ? uiT('ui.grading.warn-range', o.sessionFrac) : null;
  }
  if (w === 'ui.grading.warn-sign') {
    const o = (q.options || []).find((oo) =>
      oo.correct && typeof oo.sessionFrac === 'number' && oo.sessionFrac < 0);
    return o ? uiT('ui.grading.warn-sign', o.sessionFrac) : null;
  }
  /* acceptpack (Round E, 9 Dec 2026): the wrong-side advise - the first
   * stale POSITIVE wrong-side voice rides the note with its magnitude
   * (composed by the same factory the MCQ fold + the audit panel render). */
  if (w === 'ui.grading.warn-wrongpos') {
    const o = (q.options || []).find((oo) =>
      !oo.correct && typeof oo.sessionFrac === 'number' && oo.sessionFrac > 0);
    return o ? uiT('ui.grading.warn-wrongpos', o.sessionFrac) : null;
  }
  if (w === 'ui.grading.warn-sum') {
    const s = (typeof answerFractionsFor === 'function')
      ? answerFractionsFor(q).reduce((t, ss) => t + Number(ss), 0) : 0;
    return uiT('ui.grading.warn-sum', Math.round(s * 1e7) / 1e7);
  }
  return null;
}

/** B/auditfaq: the audit taxonomy collector - the card's every review
 *  evidence grouped under the fixed five categories in their house
 *  order: parse and dropped from the parse's own arrays, then the
 *  kept questions' flags (question rows first, the paper-level row
 *  last), the grading rows through the SAME fractionWarnsFor +
 *  gradingNoteText pair the MCQ fold renders, and the source rows
 *  through the SAME ui.source.warn line the src panel renders. The
 *  kept set rides effectiveQuestions - the export's own order. VIEW
 *  ONLY: reads the stores, writes nothing - the export bytes never
 *  hear about this panel. acceptpack rider #2: every flags row now
 *  carries its own flag CODE - the collector stays COMPLETE (zero view
 *  logic here); the panel builder splits the codes between the flags
 *  key and the multi-correct exemption. */
function auditTaxonomyRows(paper) {
  const kept = effectiveQuestions(paper);
  const cats = {};
  cats.parse = (paper.parseWarnings || []).map((t) =>
    ({ warn: true, text: uiT('ui.picknote.prefix') + t }));
  cats.dropped = (paper.droppedLines || []).map((t) => ({ warn: false, text: t }));
  const flags = [];
  for (const q of kept)
    for (const f of (q.flags || []))
      flags.push({ warn: false, code: f.code, text: previewLabel(q) + ' \u00b7 ' + f.code + ': ' + f.message });
  for (const f of (paper.flags || []))
    flags.push({ warn: false, code: f.code, text: uiT('ui.audit.paperflag') + ' \u00b7 ' + f.code + ': ' + f.message });
  cats.flags = flags;
  const grading = [];
  for (const q of kept)
    for (const w of fractionWarnsFor(q)) {
      const txt = gradingNoteText(q, w);
      if (txt) grading.push({ warn: false, text: previewLabel(q) + ' \u00b7 ' + txt });
    }
  cats.grading = grading;
  const source = [];
  for (const q of kept)
    for (const lbl of (SRC_WARN.get(paper.fileName + '#' + q.id) || []))
      source.push({ warn: false, text: previewLabel(q) + ' \u00b7 ' + uiT('ui.source.warn', lbl) });
  cats.source = source;
  return cats;
}

/** B/auditfaq: THE AUDIT PANEL - the card's review fold at both render
 *  sites becomes the fixed five-category taxonomy itself. The mount
 *  law: under the all filter the fold still mounts on the standing
 *  review-worthy condition (dropped lines or parse warnings - zero
 *  standing-pin drift); under a category filter it mounts whenever
 *  THAT category holds a row. The view law: the fold stays
 *  details.q.reviewfold BORN OPEN with the standing summary pair - the
 *  qname title plus the standing law head exactly while parse or
 *  dropped is in view - and the one category-count line joins it
 *  under all only (the single-category view needs no census line:
 *  the chip head carries the label + the count); the body holds one
 *  .auditsec per non-empty category in the fixed order, each headed
 *  by its own warn chip and carrying the category's rows. The U6
 *  hooks law carries: the parse rows ride .note-warn with the
 *  picknote prefix, the dropped rows plain notes. Returns null when
 *  the filter leaves nothing in view. VIEW ONLY: the panel reads the
 *  stores and writes nothing. */
function buildAuditPanel(paper) {
  /* acceptpack (Round E, 9 Dec 2026): the B dropdown's single-choice state
   * retired with the select - the SAME builder now reads the VIEW NOISE
   * checklist's in-view set. The mount law: the fold mounts whenever ANY
   * in-view category holds a row (the B-era parse/dropped-or-nothing
   * condition retired - a grading/flags/source-only paper now mounts,
   * disclosed); the sections render the in-view AND non-empty categories
   * in the fixed house order; the summary law head renders exactly while
   * BOTH parse + dropped ride in view (their own counts carried over,
   * empty or not); the count line composes ONLY the in-view non-empty
   * categories. All-ON = today's exact bytes on every standing witness.
   * acceptpack rider #2 (the registration law's panel arm): the flags
   * section splits its rows - a 'multiple-correct-answers' row rides
   * the multi-correct chip alone, every other code rides the flags
   * chip (the on-card flag chip's LOUD registration mirrors here), so
   * every count + row the fold renders rides the FILTERED set while
   * the collector stays pure. */
  const cats = auditTaxonomyRows(paper);
  const order = ['parse', 'dropped', 'flags', 'grading', 'source'];
  const inView = (k) => typeof VIEW_NOISE !== 'undefined' && VIEW_NOISE.has(k);
  const rowInView = (k, row) => k === 'flags'
    ? (row.code === 'multiple-correct-answers' ? inView('multi-correct') : inView('flags'))
    : inView(k);
  const nView = {};
  for (const k of order) nView[k] = cats[k].filter((row) => rowInView(k, row)).length;
  const visible = order.filter((k) => nView[k] > 0);
  if (!visible.length) return null;
  const det = el('details', 'q reviewfold');
  const summary = el('summary');
  summary.append(el('span', 'qname', uiT('ui.folds.review-list')));
  if (inView('parse') && inView('dropped'))
    summary.append(el('span', 'note',
      uiT('ui.folds.review-summary', paper.droppedLines.length, paper.parseWarnings.length)));
  summary.append(el('span', 'note', visible
    .map((k) => uiT('ui.audit.count.' + k, nView[k]))
    .join(' \u00b7 ')));
  det.append(summary);
  const rbody = el('div', 'body');
  for (const k of visible) {
    const sec = el('div', 'auditsec');
    const head = chip(uiT('ui.audit.count.' + k, nView[k]), 'warn');
    head.prepend(vmGlyphEl(k));   /* rider #3: the category's own registry glyph leads the card head (rows stay plain by scope) */
    sec.append(head);
    for (const row of cats[k])
      if (rowInView(k, row))
        sec.append(el('div', row.warn ? 'note note-warn' : 'note', row.text));
    rbody.append(sec);
  }
  det.append(rbody);
  det.open = true;   /* V4B carry: born open - the review list never hides behind a collapsed header at birth. */
  return det;
}

/** D-18 (verifier spec item 4): the card-top flag chip cross-references the
 *  flagged questions in BOTH vocabularies — review/export language is A#/B#
 *  while the preview fold headings are D-16’s “MCQ-NN”/“SAQ-NN” — so “A27”
 *  stops hiding behind “MCQ-27”. PREVIEW-ONLY text: nothing exported. */
function flaggedCrossRefs(paper) {
  return effectiveQuestions(paper).filter((q) => q.flags.length)   // C/Round C1 (removed: no fold to jump to) + E/Round E: the card's cross-reference list follows the effective fold order
    .map((q) => uiT('ui.flags.crossref', q.id, previewLabel(q)));
}

/** D-14: blob: URLs for PREVIEW rendering only — images stay byte-pristine in
 *  the export (no re-encoding; the XML/ZIP never sees these URLs). Revoked +
 *  rebuilt on every re-parse; unsupported formats are simply absent. */
function rebuildPaperBlobs(fileName, paper) {
  const old = PAPER_BLOBS.get(fileName);
  if (old) for (const url of old.values()) URL.revokeObjectURL(url);
  const map = new Map();
  for (const q of paper.questions) {
    for (const f of (q.files || [])) {
      if (f.supported && f.base64 && !map.has(f.name)) {
        try {
          const bin = atob(f.base64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          map.set(f.name, URL.createObjectURL(
            new Blob([bytes], { type: MIMES[(f.ext || '').toLowerCase()] || 'application/octet-stream' })));
        } catch (e) { /* a bad image never breaks the preview */ }
      }
    }
  }
  PAPER_BLOBS.set(fileName, map);
  return map;
}

/** v4h (Round V10 -- word-crop): the warm crop-cache fill. Mirrors the blob
 *  election above (first supported + base64 per name, same question walk,
 *  same order) so cache and preview can never disagree about which bitmap a
 *  name means. Fires on EVERY re-parse, toggle-INDEPENDENT -- flipping
 *  applyWordCrops re-renders from the warm cache with no re-parse (the 02
 *  consult is the only gate). Facts-free and failing entries get their
 *  why-record too (the map is the round's telemetry surface; the consult
 *  serves nothing without a crop). The epoch check after the decode
 *  awaits keeps a superseded run from writing stale records. */
async function warmPictureCrops(fileName, paper, epoch) {
  const elected = new Map();
  for (const q of paper.questions) {
    for (const f of (q.files || [])) {
      if (f.supported && f.base64 && !elected.has(f.name)) elected.set(f.name, f);
    }
  }
  const names = Array.from(elected.keys());
  const recs = await Promise.all(names.map((nm) => pictureCropFromFacts(elected.get(nm))));
  if (epoch !== REPARSE_EPOCH) return;   // superseded -- never write
  for (const k of Array.from(PICTURE_CROPS.keys()))
    if (k.indexOf(fileName + '#') === 0) PICTURE_CROPS.delete(k);
  names.forEach((nm, i) => PICTURE_CROPS.set(fileName + '#' + nm, recs[i]));
}

/** D-14 parser-html → preview markup: PLUGINFILE refs become blob: URLs;
 *  unsupported formats become the plain-English placeholder. D-17: the
 *  “Choose a replacement picture” control lives in the UI; D-18: the slot
 *  carries data-pict so the card can mount the prominent CTA right where
 *  the missing image is. Image/alt were escapeHtml-ed when built. */
function previewMarkup(html, blobMap, fileName) {
  /* v4h (Round V10): fileName (third arg) = the paper's file name; when the
   *  shared consult (02 pictureCropFor) has a warmed crop for this name,
   *  the cropped PNG data-URI takes the img slot instead of the blob URL
   *  (dims prove via decode, not attrs). Omitted (every standing 2-arg
   *  caller) = identity, byte-for-byte today's markup. */
  const out = String(html || '')
    .replace(/<img src="@@PLUGINFILE@@\/([^"]*)" alt="([^"]*)">/g, (whole, name, alt) => {
      const crop = fileName ? pictureCropFor(fileName, name) : null;
      if (crop) return '<img src="data:' + crop.mime + ';base64,' + crop.base64 +
        '" alt="' + alt + '" style="max-width:100%">';
      if (blobMap.has(name)) return '<img src="' + blobMap.get(name) + '" alt="' + alt +
        '" style="max-width:100%">';
      return '<span class="emf-note" data-pict="' + escapeHtml(name) + '">' +
        uiT('ui.pictures.emf-note', escapeHtml(name)) + '</span>';
    });
  /* accfix (Round C, 8 Dec 2026) item 3: the model-region pair wrap at the
   *  author read transform - a bare hand-typed $$ / \( pair in a stem or
   *  rubric presents ONCE, rendered (the lean span the per-question pass
   *  typesets). RAW is the honest full mirror (its delimiters ARE the
   *  canonical raw presentation), so the wrap never runs there;
   *  parser-wrapped regions arrive already spanned and are spared inside
   *  the helper - every standing surface is byte-identity by construction. */
  return SETTINGS.mathView === 'raw' ? out : wrapRichModelMath(out);
}

/* ── mathfix (Round D, 8 Dec 2026): THE MATH EDIT-HONESTY PACK ──────────────
 * The two author symptoms reproduced live on the pristine build (the
 * paste-over-pair discard: pasted bytes lost to a stale data-raw while
 * the empty mint re-emitted from the cache, litter on every face and
 * the model; the deletion-resurrection: an emptied stamped span
 * resurrected its cache at capture — the author's deleted math came
 * back, on the author face, both student views and the model) mint the
 * THREE LAWS this pack now holds at every capture:
 *   1. NO-RESURRECTION — an author deletion/emptying is final: a
 *      capture never re-derives a stale data-raw;
 *   2. PASTE-ADOPT — bytes the author pastes or types over/into a math
 *      span are adopted as that span's NEW RAW TRUTH ($$…$$ the display
 *      family, \( … \) the inline family — family BY DELIMITERS — bare
 *      TeX residue inline-wrapped per the equs boundary), and the stale
 *      cache is discarded;
 *   3. EMPTY-PAIR HYGIENE — a bare-delimiter span never enters the
 *      model: unstamped at render, dropped whole at capture — no litter
 *      in the author view, the student views, the export or the census.
 * The DRAIN travels by data-raw ABSENCE (it survives cloneNode, so the
 * serialiser reads it) through the module surfaces below: the truth map
 * (span → last-seen live bytes: baselined at bind, re-baselined after
 * every render) and the drain set (the author has spoken over this
 * span; its cache died). Pinned row-for-row by the mathfix/edit-honesty
 * suite (11, registered LAST). */
const MATH_AUTHOR_TRUTH = new WeakMap();
const MATH_DRAINED = new WeakSet();

/* mathfix (Round D): the sync the bind/input routes run — the author's
 *  live bytes are the only truth a capture may read once they touched
 *  the span. A span whose live text moved since the map's baseline
 *  loses its render cache (data-raw/data-latex/data-mode + the
 *  math-done/math-fallback classes) and is marked drained; a span the
 *  map has not yet met is adopted (a fresh mint — nothing to kill); an
 *  untouched span keeps byte-identical canonical captures. */
function mathSpanTruthSync(root) {
  if (!root || !root.querySelectorAll) return;
  for (const span of root.querySelectorAll('.w2m-math')) {
    const live = span.textContent;
    const prior = MATH_AUTHOR_TRUTH.get(span);
    if (prior === live) continue;
    if (prior !== undefined) {
      delete span.dataset.raw;
      delete span.dataset.latex;
      delete span.dataset.mode;
      span.classList.remove('math-done', 'math-fallback');
      MATH_DRAINED.add(span);
    }
    MATH_AUTHOR_TRUTH.set(span, live);
  }
}

/** D-19 typeset-math view (PREVIEW-ONLY, verifier-spec 25 Nov): KaTeX — vendored
 *  inline for zero-network single-file use — renders each equation span
 *  (DISPLAY mode for stem/rubric spans — stacked fractions, real
 *  superscripts; INLINE mode for option-row spans, D-19 round 2,
 *  data-mode="inline") straight into the preview DOM. Everything else is
 *  untouched: the model, the chips, the writer,
 *  the XML/ZIP bytes (the golden pin is the standing proof). The raw $$…$$
 *  source stays checkable in BOTH views — toggle the “Math preview” setting to
 *  “raw”, or read each span’s data-raw attribute — so the 14 == 14 equation
 *  census (verifier methodology, 25 Nov) survives with typeset as the default.
 *  A span KaTeX cannot parse keeps its raw source and gains a VISIBLE warning
 *  — never silent. A27 caveat: its LJ equation is the image3.emf picture, not
 *  a w2m-math span, so this layer never meets it (equation-PNG stays the
 *  route there). */
function applyMathView(root, view) {
  const mode = view || SETTINGS.mathView;
  if (mode !== 'typeset') return;   // 'raw': the fresh render IS the source
  if (typeof katex === 'undefined') return;   // vendor missing → stays raw (suite asserts guard the load)
  for (const span of root.querySelectorAll('.w2m-math')) {
    if (span.classList.contains('math-done') || span.classList.contains('math-fallback')) continue;
    const raw = (span.dataset.raw || span.textContent).trim();
    /* edtex (V16, 8 Dec 2026): the INLINE family \( … \) joins the standing
     *  display family $$ … $$ on the same w2m-math path — inline BY
     *  DEFINITION wherever it sits (the option-row d-19 law carried to
     *  the new family): data-mode=inline, displayMode:false. Anything
     *  else is not a math span — untouched. */
    const inline = /^\\\([\s\S]*\\\)$/.test(raw);
    if (!inline && !/^\$\$[\s\S]*\$\$$/.test(raw)) continue;   // not an equation span — untouched
    /* mathfix (Round D, 8 Dec 2026): the EMPTY pair is NEVER STAMPED. The
     *  pre-D code stamped data-raw/data-latex BEFORE its empty-pair guard
     *  (the live repro measured data-raw="\(\)" on a fresh Sigma mint — the
     *  cache that carried the empty pair into the model as litter), so the
     *  quiet clause moved AHEAD of the stamps: a bare-delimiter span in
     *  either family stays raw, unstamped and unrendered, never cried at;
     *  the capture drops it whole (EMPTY-PAIR HYGIENE). */
    if (!raw.slice(2, -2).trim()) continue;
    span.dataset.raw = raw;
    span.dataset.latex = raw.slice(2, -2).trim();   // SAME slice indices: both delimiters are 2 bytes
    if (inline) span.dataset.mode = 'inline';
    try {
      /* inline family: option-row + author-inserted spans (data-mode=inline)
       * render inline; stem/rubric display spans keep display mode. */
      span.innerHTML = katex.renderToString(span.dataset.latex,
        { displayMode: span.dataset.mode !== 'inline', throwOnError: true });
      span.classList.add('math-done');
      /* mathfix (Round D): the render pass owns the truth-map baseline —
       *  the POST-render live bytes (KaTeX markup) are what the next
       *  input sync compares against, so an untouched rendered span
       *  never false-drains (mid-span glyph text is STABLE between
       *  input events; only an author edit moves it). */
      MATH_AUTHOR_TRUTH.set(span, span.textContent);
    } catch (err) {
      span.textContent = raw;   // the raw $$…$$ / \( … \) source stays
      span.classList.add('math-fallback');   // loud fail, never a blank gap
      /* mathfix (Round D): the fallback render re-baselines the truth map
       *  too (the raw bytes are now the live ones) — one map, one law. */
      MATH_AUTHOR_TRUTH.set(span, span.textContent);
      const warn = document.createElement('span');
      warn.className = 'math-render-warn';
      warn.textContent = uiT('ui.toolbar.math-warn');
      span.after(warn);
    }
  }
}

/** equs (Round A, 8 Dec 2026) THE INSERT PASS - the mid-state closer. After
 *  the toolbar's execCommand the freshly-inserted LaTeX pair stayed raw
 *  until the next rerender (the blur capture at best - only once the author
 *  left the region); the naive user saw raw delimiters after insert.
 *  Called by the insert click RIGHT AFTER execCommand: it typesets the
 *  just-wrapped pair AT ONCE on the focused editable. raw mode is a no-op
 *  (applyMathView's own head test - the pair keeps its delimiters, which
 *  IS the canonical raw view); a fresh EMPTY pair stays raw with no warn
 *  (the empty-pair guard); already-done spans keep their render (the
 *  math-done guard). Pure chrome: no model byte, no export byte. */
function typesetFocusedEditable() {
  const node = document.activeElement;
  if (!node || node.nodeType !== 1 || !node.isContentEditable) return;
  applyMathView(node, SETTINGS.mathView);
}

/** D-19 census helper (verifier methodology): every equation span's raw
 *  $$…$$ source, in document order — works identically in both views (raw
 *  textContent vs data-raw), so counts stay checkable with typeset default. */
function mathRawList(root) {
  return Array.from(root.querySelectorAll('.w2m-math'))
    .map((s) => (s.dataset.raw || s.textContent || '').trim())
    .filter((r) => /^\$\$[\s\S]*\$\$$/.test(r));
}

/** D-19 option-row equations (verifier mid-build find, 25 Nov): the eight
 *  option-hosted equations live ONLY in the label row after the D-18
 *  once-only dedup — this wraps their $$…$$ into inline w2m-math spans so
 *  KaTeX renders them in place (INLINE mode — the right typography for an
 *  option line; display mode stays for stem/rubric spans). Called only for
 *  options that emit NO rich-preview block; an option with pictures/tables
 *  keeps today's plain label (its equation shows exactly once, in that
 *  block). Raw view = today's plain-text mirror, byte-honest; the model,
 *  the chips, the writer and the export bytes are untouched (data-raw
 *  keeps the 14 == 14 census checkable in both views). */
function optionTextSpan(prefix, text, view) {
  const host = el('span', 'otext');
  text = String(text == null || text === '' ? uiT('ui.noText') : text);
  const mode = view || SETTINGS.mathView;
  /* equs (Round A, 8 Dec 2026) EQUATION PRESENTATION INTEGRITY: the wrap
   *  extends to BOTH math families (the adjudicated $$-only boundary - the
   *  root cause of the inline pair sitting raw in a plain option's label
   *  lived inside it): the combined regex wraps $$…$$ and \( … \) into the
   *  SAME span shape, so an inserted inline pair renders like a display
   *  one - ONE canonical presentation per mode on the option row. The raw
   *  view keeps the honest full-mirror bytes for both families; the
   *  model, the chips, the writer and the export bytes are untouched
   *  (data-raw keeps the census checkable in both views). */
  if (mode !== 'typeset' || !/\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)/.test(text) || typeof katex === 'undefined') {
    host.textContent = prefix + text;   // raw mirror (or vendor missing)
    return host;
  }
  host.append(document.createTextNode(prefix));
  const re = /\$\$([\s\S]+?)\$\$|\\\(([\s\S]+?)\\\)/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) host.append(document.createTextNode(text.slice(last, m.index)));
    const span = document.createElement('span');
    span.className = 'w2m-math';
    span.dataset.mode = 'inline';
    span.dataset.raw = m[0];
    span.dataset.latex = (m[1] !== undefined ? m[1] : m[2]).trim();
    span.textContent = m[0];   // applyMathView typesets it on the card pass
    host.append(span);
    last = m.index + m[0].length;
  }
  if (last < text.length) host.append(document.createTextNode(text.slice(last)));
  return host;
}

/** equs (Round A, 8 Dec 2026) THE LABEL DEDUP (the naive-user law): the
 *  RICH-option label is a text mirror only - its equation lives in the
 *  rich block beside it, EXACTLY ONCE (the D-18 once-only intent the old
 *  label mint leaked: opt.text keeps the raw pairs - no math strip at
 *  09:888 - so the label showed the formula twice, once raw, beside the
 *  block's typeset equation). This helper strips BOTH math families WHOLE
 *  (the $$ display pair, the inline \( \) pair - the whole pair goes, the
 *  inner text never kept) and collapses the whitespace the pair leaves
 *  behind. Pure on strings; MODE-INDEPENDENT (raw and typeset both get the
 *  deduped text - the canonical presentation of the equation is the
 *  block); plain (non-rich) options never see it (optionTextSpan owns
 *  their in-label rendering, the D-19 option-row law). The MINT keeps the
 *  standing noText placeholder exactly when the original text was EMPTY;
 *  an all-math text gives an EMPTY mirror label - never the placeholder. */
function labelTextWithoutMath(text) {
  return String(text == null ? '' : text)
    .replace(/\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** equs (Round A, 8 Dec 2026) THE BLOCK PASS — the label dedup's block twin:
 *  a rich-option block (img/table option) whose html carries a BARE math pair
 *  gets the pair wrapped into the same w2m-math span shape optionTextSpan
 *  mints for the plain rows (data-mode=inline — the option-row demotion),
 *  so the fold/sv applyMathView pass typesets it and the naive reader sees
 *  the equation ONCE, in the block — never raw delimiters beside the
 *  deduped label. Parser-fed options already carry their mints, so the
 *  helper SPARES every existing .w2m-math span (the split below — a
 *  re-wrap would nest double spans); real fixtures are byte-identical,
 *  and no bare pair (or vendor missing) returns the input untouched.
 *  READ surfaces only (the sv block + the author card's read-mode block):
 *  the edit-mode editable is the Capture Path and keeps its verbatim
 *  markup — the model, the chips, the writer and the export bytes are
 *  untouched (data-raw keeps the census checkable in both views). */
function wrapRichOptionMath(html) {
  const src = String(html || '');
  if (!/\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)/.test(src)) return src;
  const re = /\$\$([\s\S]+?)\$\$|\\\(([\s\S]+?)\\\)/;
  const parts = src.split(/(<span class="w2m-math"[\s\S]*?<\/span>)/);
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) { out += parts[i]; continue; }   // an existing span — spared
    out += parts[i].replace(re, (whole, disp, inl) =>
      '<span class="w2m-math" data-mode="inline" data-raw="' + escapeHtml(whole) +
      '" data-latex="' + escapeHtml((disp !== undefined ? disp : inl).trim()) +
      '">' + escapeHtml(whole) + '</span>');
  }
  return out;
}

/* accfix (Round C, 8 Dec 2026) THE MODEL-REGION WRAPPER - the equs
 *  option-row law's model-region twin (the author's item-3 acceptance
 *  cell: a hand-typed math pair in a stem or rubric "is not really
 *  working correctly"). A BARE $$ display pair wraps into the canonical
 *  lean model span (NO data-mode - the stem/rubric display law); a bare
 *  \( inline pair wraps into the SAME span with data-mode="inline"
 *  (inline BY DEFINITION wherever it sits, the edtex V16 family law) -
 *  so every READ surface presents the equation ONCE, rendered by the
 *  standing per-question applyMathView pass, never raw delimiters beside
 *  the text. Existing spans are SPARED (this same split-and-skip walk -
 *  never a double wrap); an empty pair or a pair-less line is
 *  BYTE-IDENTITY. The inner bytes ride VERBATIM: model html arrives
 *  already escaped, so no re-escape (the lean span is exactly the shape
 *  the edit-mode serialiser restores its data-raw spans into - the
 *  standing capture contract). Wired ONLY inside previewMarkup +
 *  studentPreviewMarkup behind the mathView gate: RAW keeps the honest
 *  full mirror (its delimiters ARE the canonical raw presentation).
 *  ZERO writer/export bytes; applyMathView re-derives data-raw and
 *  data-latex from the span's own text at read time. */
function wrapRichModelMath(html) {
  const src = String(html || '');
  if (!/\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)/.test(src)) return src;
  const re = /\$\$([\s\S]+?)\$\$|\\\(([\s\S]+?)\\\)/;
  const parts = src.split(/(<span class="w2m-math"[\s\S]*?<\/span>)/);
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) { out += parts[i]; continue; }   // an existing span - spared
    out += parts[i].replace(re, (whole, disp) =>
      disp !== undefined
        ? '<span class="w2m-math">' + whole + '</span>'
        : '<span class="w2m-math" data-mode="inline">' + whole + '</span>');
  }
  return out;
}

/* ════ D-28 (cont.): the capture path — serialiser, toolbar, row structure ════
 * The editable regions are the same preview-rich blocks the card already
 * renders (blob: images, KaTeX spans) — capture serialises them back into
 * the model dialect ONLY when the user actually typed (dirty flag), so a
 * zero-edit session never rewrites a byte and the standing pins stay safe
 * by construction. Math spans serialise by the MATH EDIT-HONESTY law
 * (mathfix, Round D): an UNTOUCHED cache (data-raw, non-bare) re-emits
 * canonically, byte-identical (the parser's exact bytes, section 5 —
 * the input-time sync drains an author-touched span's stamp, so a cache
 * the capture still reads is a cache the author never touched); a
 * CACHE-LESS span reads the author's LIVE bytes: emptied or bare pairs
 * drop whole (a deletion is deliberate — never drop-reported), a
 * complete $$…$$ / \( … \) pair adopts as the span's new raw truth,
 * bare TeX residue inline-wraps per the equs boundary, plain prose
 * degrades to text; preview img blob: URLs map back to
 * @@PLUGINFILE@@ names in the parser's own <img src alt> shape; toolbar/
 * paste junk (b/i/font, arbitrary styles) normalises to the writer dialect
 * (strong/em + <span style="color:#RRGGBB"> — the exact shape E1 paints on
 * exports). Measured browser facts this path relies on (27 Nov): tables
 * inside <p> hoist out on serialisation (edited table stems take the DOM's
 * normal form — since only edited branches serialise, no pin ever sees
 * this); text nodes serialise ' and " raw while the parser's escapeHtml
 * writes &#39;/&quot; — restored in the final pass; &nbsp; entities map back
 * to the raw char the Word bytes carry. Enter is refused inside option
 * regions (options are single-line runs — parser census, 1,061 options,
 * zero <p>); a pasted multi-line option flattens to <br>-separated text,
 * deterministically. Toolbar actions run on execCommand (offline, no CDN);
 * anything the whitelist cannot express unwraps to plain text, and
 * dropped content is reported loudly, never silently. */

const EDIT_COLOURS = [
  { key: 'red', hex: 'FF0000' },
  { key: 'blue', hex: '0000FF' },
  { key: 'green', hex: '008000' },
  { key: 'black', hex: '000000' },
];

function sessionEditEntry(key) {
  let e = SESSION_EDITS.get(key);
  if (!e) { e = {}; SESSION_EDITS.set(key, e); }
  return e;
}

function entryHasEdits(e) {
  return !!((typeof e.stem === 'string') || (typeof e.grader === 'string') ||
    (typeof e.marks === 'number') || (e.optTexts && Object.keys(e.optTexts).length) || (e.deleted && e.deleted.size) ||
    (Array.isArray(e.added) && e.added.length) ||
    /* gsp (V15, 8 Dec 2026): the pack's three voices are content too - a
     *  tri-state shuffle, a per-question negPct or a per-answer % must
     *  keep the entry alive through the blank-capture cleanup law, or
     *  the next text commit would erase the author's grading choices. */
    (e.shuffle === 'on' || e.shuffle === 'off') || (typeof e.negPct === 'number') ||
    (e.fracs && (Object.keys(e.fracs.o || {}).length || Object.keys(e.fracs.a || {}).length)));
}

function scheduleRerender(paper) {
  /* Deferred to the next macrotask: the blur that fires a capture sits
   * inside a mousedown on another control — that click must complete on the
   * still-live node before the card rebuilds (and the download button now
   * rebuilds its blob from live model bytes at click, so nothing stale). */
  setTimeout(() => {
    const entry = PAPERS.find((en) => en.paper === paper);
    if (entry) rerenderPaper(entry);
  }, 0);
}

function serialiseEditable(root, blobMap, flat) {
  const canon = [];
  const dropped = [];
  const clone = root.cloneNode(true);
  const ph = (s) => document.createTextNode('\uE000' + (canon.push(s) - 1) + '\uE001');
  for (const warn of Array.from(clone.querySelectorAll('.math-render-warn'))) warn.remove();   // preview chrome
  /* mathfix (Round D, 8 Dec 2026): the THREE-WAY math law at the capture.
   *  The drain rides to the clone as data-raw ABSENCE (the input-time
   *  sync deleted the stamp on the live span BEFORE the clone was made),
   *  so the three cases read from clone bytes alone, zero live state:
   *  (1) a NON-BARE cache the author never touched — canonical bytes
   *  from the cache, the standing capture contract, byte-identical;
   *  (2) cache-less (or a cached bare pair) — the author's LIVE bytes
   *  are the only truth (the pre-D clause resurrected a stale cache
   *  here: deleted math came back, pasted bytes never arrived): an
   *  emptied or bare pair drops WHOLE (NO-RESURRECTION — the deletion
   *  empties the model too, and stays silent: it is the author's act,
   *  not dropped content), a complete $$…$$ / \( … \) pair ADOPTS as
   *  the new raw truth (family BY DELIMITERS — data-mode never
   *  serialises), bare TeX residue (\ characters, braces, exponents)
   *  inline-wraps per the equs boundary, plain prose degrades to text —
   *  no span husk ever reaches the model (EMPTY-PAIR HYGIENE end to
   *  end). */
  const barePair = (t) =>
    (/^\$\$[\s\S]*\$\$$/.test(t) || /^\\\([\s\S]*\\\)$/.test(t)) && !t.slice(2, -2).trim();
  for (const span of Array.from(clone.querySelectorAll('.w2m-math'))) {
    const cached = ((span.dataset && span.dataset.raw) || '').trim();
    if (cached && !barePair(cached)) {
      span.replaceWith(ph('<span class="w2m-math">' + escapeHtml(cached) + '</span>'));
      continue;
    }
    const live = (span.textContent || '').trim();
    if (!live || barePair(live)) { span.remove(); continue; }
    if (/^\$\$[\s\S]*\$\$$/.test(live) || /^\\\([\s\S]*\\\)$/.test(live)) {
      span.replaceWith(ph('<span class="w2m-math">' + escapeHtml(live) + '</span>'));
      continue;
    }
    if (/[\\{}^_]/.test(live)) {
      span.replaceWith(ph('<span class="w2m-math">' + escapeHtml('\\(' + live + '\\)') + '</span>'));
      continue;
    }
    span.replaceWith(document.createTextNode(live));
  }
  const rev = new Map();
  if (blobMap) for (const [nm, url] of blobMap.entries()) rev.set(url, nm);
  /* v4h (Round V10): with applyWordCrops ON, a preview img's src is the
   *  warmed cropped PNG data-URI, not the blob URL -- map those too (the
   *  region's edfile tag, set by bindEditable, scopes the lookup) so an
   *  edit save restores the ORIGINAL @@PLUGINFILE@@ reference and the
   *  model never carries a single crop byte. */
  const edFile = (root.dataset && root.dataset.edfile) || '';
  if (edFile) {
    for (const [k, rec] of PICTURE_CROPS.entries()) {
      if (k.indexOf(edFile + '#') !== 0 || !rec || !rec.crop) continue;
      rev.set('data:' + rec.crop.mime + ';base64,' + rec.crop.base64, k.slice(edFile.length + 1));
    }
  }
  for (const img of Array.from(clone.querySelectorAll('img'))) {
    const nm = rev.get(img.getAttribute('src') || '');
    if (nm) img.replaceWith(ph('<img src="@@PLUGINFILE@@/' + escapeHtml(nm) +
      '" alt="' + escapeHtml(img.getAttribute('alt') || '') + '">'));
    else { img.remove(); dropped.push(uiT('ui.editdropped.pasted-picture')); }
  }
  for (const note of Array.from(clone.querySelectorAll('.emf-note[data-pict]'))) {
    if (note.dataset.origimg) note.replaceWith(ph(decodeURIComponent(note.dataset.origimg)));
    else { note.remove(); dropped.push(uiT('ui.editdropped.unsupported-placeholder', note.dataset.pict)); }
  }
  const KEEP = new Set(['p', 'br', 'sub', 'sup', 'table', 'tbody', 'tr', 'td', 'th', 'span', 'u']);
  /* Enter in a contentEditable makes <div> paragraphs (Chrome's default
   * separator) and rich paste nests them — divs become <p> here so the
   * paragraph normal form below stays authoritative, and any p-within-p
   * that survives a paste unwraps in place (the model dialect never nests). */
  for (const d of Array.from(clone.querySelectorAll('div'))) {
    const p = document.createElement('p');
    while (d.firstChild) p.append(d.firstChild);
    d.replaceWith(p);
  }
  for (const p of Array.from(clone.querySelectorAll('p p'))) p.replaceWith(...Array.from(p.childNodes));
  for (const node of Array.from(clone.querySelectorAll('*'))) {
    const tag = node.tagName.toLowerCase();
    /* execCommand emits exactly this junk — <b>, <i>, <u>, <font color=…>
     * (all measured browser behaviour) — converted HERE in the DOM with
     * children kept, because a plain unwrap would silently drop the
     * user's bold, italic, underline or colour. The post-string swaps
     * stay as second-line defence. */
    if (tag === 'b' || tag === 'strong') {
      const s = document.createElement('strong');
      while (node.firstChild) s.append(node.firstChild);
      node.replaceWith(s);   // strong→strong: attributes never survive
      continue;
    }
    if (tag === 'i' || tag === 'em') {
      const s = document.createElement('em');
      while (node.firstChild) s.append(node.firstChild);
      node.replaceWith(s);
      continue;
    }
    if (tag === 'u' || tag === 'ins') {   // J/F3: paste/execCommand ins and u both land on model <u>
      const s = document.createElement('u');
      while (node.firstChild) s.append(node.firstChild);
      node.replaceWith(s);
      continue;
    }
    if (tag === 'font') {
      const hex = colourHexValue('color:' + (node.getAttribute('color') || ''));
      if (hex) {
        const s = document.createElement('span');
        s.setAttribute('style', 'color:#' + hex);
        while (node.firstChild) s.append(node.firstChild);
        node.replaceWith(s);
      } else node.replaceWith(...Array.from(node.childNodes));
      continue;
    }
    if (!KEEP.has(tag)) { node.replaceWith(...Array.from(node.childNodes)); continue; }   // other paste traits → unwrap
    let hex = null;
    if (tag === 'span' && node.getAttribute('style')) hex = colourHexValue(node.getAttribute('style'));
    for (const at of Array.from(node.attributes)) node.removeAttribute(at.name);
    if (hex) node.setAttribute('style', 'color:#' + hex);
    else if (tag === 'span') node.replaceWith(...Array.from(node.childNodes));   // span with no expressible colour is not model dialect
  }
  if (flat) {
    for (const p of Array.from(clone.querySelectorAll('p'))) {
      p.after(document.createElement('br'));
      p.replaceWith(...Array.from(p.childNodes));   // options are flat: paragraphs flatten to br separators
    }
  } else {
    /* paragraph normal form: text runs wrap in <p>, tables stay top-level
     * (the DOM already hoisted them out of <p> — determinism over mimicry). */
    const out = [];
    let run = [];
    for (const n of Array.from(clone.childNodes)) {
      if (n.nodeType === 1 && (n.tagName === 'P' || n.tagName === 'TABLE')) {
        if (run.length) { const p = document.createElement('p'); run.forEach((x) => p.append(x)); out.push(p); run = []; }
        out.push(n);
      } else if (n.nodeType !== 3 || n.textContent !== '') run.push(n);
    }
    if (run.length) { const p = document.createElement('p'); run.forEach((x) => p.append(x)); out.push(p); }
    clone.replaceChildren(...out);
  }
  let s = clone.innerHTML;
  s = s.replace(/<b(\s[^>]*)?>/g, '<strong>').replace(/<\/b>/g, '</strong>');   // execCommand junk → dialect
  s = s.replace(/<i(\s[^>]*)?>/g, '<em>').replace(/<\/i>/g, '</em>');
  s = s.replace(/<ins(\s[^>]*)?>/g, '<u>').replace(/<\/ins>/g, '</u>');   // J/F3: pasted semantic underline → model u
  s = s.replace(/<font\b([^>]*)>([\s\S]*?)<\/font>/g, (w, attrs, body) => {
    const m = /color\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const hex = m ? colourHexValue(m[1] || m[2] || '') : null;
    return hex ? '<span style="color:#' + hex + '">' + body + '</span>' : body;
  });
  s = s.replace(/&nbsp;/g, '\u00A0');          // Word bytes carry the raw char — the entity is a browser artefact
  s = s.replace(/<[^>]*>|[^<]+/g, (tok) => tok[0] === '<' ? tok
    : tok.replace(/"/g, '&quot;').replace(/'/g, '&#39;'));   // escapeHtml parity for text runs
  s = s.replace(/\uE000(\d+)\uE001/g, (w, ix) => canon[Number(ix)]);   // canonical math/img bytes back in place
  if (flat) s = s.replace(/(?:<br>)+$/, '');
  return { html: s, dropped: dropped.length ? dropped : null };
}

/** D-28: remember the parser's exact <img> bytes behind an unsupported-picture
 *  placeholder, so serialising an edited stem re-emits the ORIGINAL image
 *  reference byte-for-byte even though the preview never rendered it. */
function stashOriginalImages(region, modelHtml) {
  for (const note of region.querySelectorAll('.emf-note[data-pict]')) {
    const nm = String(note.dataset.pict || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const m = nm && new RegExp('<img src="@@PLUGINFILE@@/' + nm + '" alt="([^"]*)">').exec(String(modelHtml || ''));
    if (m) note.dataset.origimg = encodeURIComponent(m[0]);
  }
}

/** D-28: wire one editable region. where: 'stem' | 'grader' |
 *  { opt, origIdx } | { opt, addIdx } — original rows key their captures by
 *  ORIGINAL index (replay identity), added rows by their add slot. */
function bindEditable(region, paper, q, where, blobMap, modelHtml) {
  region.contentEditable = 'true';
  /* J/F4: region identity for the picture picker — which paper/question
   *  this region belongs to and which editable surface it is (the stem and
   *  the SA answer are the two picture surfaces); the region's own blob
   *  map rides along so a picked data: URL registers in the very map this
   *  region's blur capture inverts (the blob-inversion seam). The tags sit
   *  on the region element — serialiseEditable reads only innerHTML, so
   *  nothing ever leaks into model bytes. */
  region.dataset.edfile = paper.fileName;
  region.dataset.edqid = q.id;
  region.dataset.edrole = (where === 'stem' || where === 'grader') ? where : 'option';
  region.w2mBlobMap = blobMap;
  /* mathfix (Round D): bind-time adoption — every span in the fresh
   *  region enters the truth map at bind (its live bytes are the truth
   *  from the first keystroke); the render pass then re-baselines the
   *  spans it renders. A span the map has not met is adopted WITHOUT a
   *  drain (a fresh Sigma mint — nothing to kill); only a span whose
   *  live bytes CHANGED since the map learned them drains. */
  mathSpanTruthSync(region);
  stashOriginalImages(region, modelHtml);
  if (where !== 'stem' && where !== 'grader')
    region.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ev.preventDefault(); });   // options stay single-line
  /* J/F3: Ctrl+U in a contentEditable is NOT an editing chord in every
   * browser (Chrome uses it for view-source) — capture it here, offline
   * and deterministic: apply the model-serialisable underline via
   * execCommand and never let the page navigate. Same mousedown story as
   * the toolbar: nothing but the caret moves. */
  region.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey &&
        (ev.key === 'u' || ev.key === 'U')) {
      ev.preventDefault();
      document.execCommand('underline');
      region.dataset.dirty = '1';
    }
  });
  /* mathfix (Round D, 8 Dec 2026): the input-time truth sync — bytes the
   *  author types or pastes over a math span drain its stale render
   *  cache AT THE MOMENT they land (deletion is final; the paste becomes
   *  the span's new raw truth; the drain rides to the capture as data-raw
   *  absence), while a span whose live bytes did not move keeps its
   *  byte-identical canonical capture. */
  region.addEventListener('input', () => { region.dataset.dirty = '1'; mathSpanTruthSync(region); });
  region.addEventListener('blur', () => {
    if (!region.dataset.dirty) return;
    region.dataset.dirty = '';
    const flat = where !== 'stem' && where !== 'grader';
    const cap = serialiseEditable(region, blobMap, flat);
    if (cap.html === modelHtml) {
      /* A no-op capture (click in, type, undo, click out — caught live
       * in a user session, 28 Nov: a B2 chip appeared untouched): the
       * serialised bytes round-trip to the model exactly, so this is
       * not an edit — no chip, no store entry. Any PREVIOUS real edit
       * on this region is already stored and equal to these bytes, so
       * it stays untouched; added rows keep their ADD (the structure
       * is the edit, only its text is unchanged). */
      return;
    }
    const key = paper.fileName + '#' + q.id;
    const e = sessionEditEntry(key);
    if (where === 'stem') {
      e.stem = cap.html; q.html = cap.html; q.text = plainFromModelHtml(cap.html);
      deriveEssayMarks(q);   // v4d: an edited essay stem re-derives grade + missing-marks from the text it now carries (MCQ stems no-op through the guard)
    } else if (where === 'grader') {
      const fromEmpty = modelAnswerMissing(q);   // K/Round K: BEFORE the write — was this answer missing?
      e.grader = cap.html; q.graderInfo = cap.html;
      e.graderFromEmpty = !!e.graderFromEmpty || fromEmpty;   // sticky: the audit keeps saying "typed answer" once an answer was typed into a question that had none
      resolveModelAnswer(q);
    } else {
      if (where.addIdx != null) {
        if (!Array.isArray(e.added)) e.added = [];
        if (!e.added[where.addIdx]) e.added[where.addIdx] = { html: '' };
        e.added[where.addIdx].html = cap.html;
      } else {
        if (!e.optTexts) e.optTexts = {};
        e.optTexts[where.origIdx] = cap.html;
      }
      where.opt.html = cap.html;
      where.opt.plain = plainFromModelHtml(cap.html);
      where.opt.text = normSpace(where.opt.plain);
    }
    /* J/F4: the capture may have added or removed a picture's
     *  @@PLUGINFILE@@ reference — attach (or detach) the referenced editor
     *  picture bytes on the live model now, so the live-rebuild download,
     *  the image census chip and the picture rows always see consistent
     *  bytes. */
    attachEditorMediaLive(paper, q);
    if (!entryHasEdits(e)) SESSION_EDITS.delete(key);
    if (cap.dropped) {
      const msg = uiT('ui.editdropped.message', cap.dropped.join(', '));
      if (!q.flags.some((f) => f.code === 'edit-dropped' && f.message === msg))
        q.flags.push({ code: 'edit-dropped', message: msg });
    }
    console.log('EDIT_CAPTURED', JSON.stringify({ file: paper.fileName, question: q.id,
      where: (where === 'stem' || where === 'grader') ? where : 'option',
      bytes: cap.html.length, dropped: cap.dropped ? cap.dropped.length : 0 }));
    /* cuepost (Round F, 10 Dec 2026): the card-edit commit calls the same
     *  bridge reparseAll runs after applySessionEdits - the committed
     *  region (and any other replay-erased region of this paper) carries
     *  its cue bold exactly like a re-parsed one, NO untick/tick needed;
     *  the stored bytes stay verbatim (the bridge mints the live model
     *  only), the quiet worlds byte-held (the E-bridge identity laws). */
    reapplyCueToEdits(SESSION_EDITS, paper.fileName, paper);
    scheduleRerender(paper);
  });
}

/* ── edtex (Round V16, 8 Dec 2026): the editor source + LaTeX pack ──
 *  One law above all: the author's bytes ARE the model bytes. The panel
 *  below reveals the model html behind the rendered editor (stem,
 *  options, model answer) and saves edits through applySourceEdit — a
 *  callable core (the U2 storePasteContent precedent) sharing the blur
 *  capture's exact per-branch carrier law, so an applied source edit and
 *  a toolbar edit store the SAME entry shape and replay identically. The
 *  strip is parse-time only; source bytes never meet it in any state (the
 *  agent.md 13(d) editor-exempt law carries VERBATIM). */

function inlineMathSpanHtml(tex) {
  /* Pure builder (row-testable): the canonical inline span. escapeHtml
   *  lands the delimiters + TeX as text nodes in the editable DOM; the
   *  capture's placeholder re-emit produces the SAME canonical bytes from
   *  the raw, so the model form is byte-identical whichever route wrote
   *  it. TeX letters, braces and backslashes are never escape targets. */
  return '<span class="w2m-math">' + escapeHtml('\\(' + String(tex || '') + '\\)') + '</span>';
}

function applySourceEdit(paper, q, where, bytes) {
  const isStem = where === 'stem';
  const isGrader = where === 'grader';
  const current = isStem ? (q.html || '')
    : isGrader ? (q.graderInfo || '')
    : ((where.opt && where.opt.html) || '');
  if (bytes === current) return;   // the no-op law (the 1356 capture law): same-bytes apply mints NO entry
  const key = paper.fileName + '#' + q.id;
  const e = sessionEditEntry(key);
  if (isStem) {
    e.stem = bytes; q.html = bytes; q.text = plainFromModelHtml(bytes);
    deriveEssayMarks(q);   // v4d: an edited essay stem re-derives grade + missing-marks (MCQ stems no-op through the guard)
  } else if (isGrader) {
    const fromEmpty = modelAnswerMissing(q);   // K/Round K: BEFORE the write — was this answer missing?
    e.grader = bytes; q.graderInfo = bytes;
    e.graderFromEmpty = !!e.graderFromEmpty || fromEmpty;   // sticky: the audit keeps saying "typed answer" once true
    resolveModelAnswer(q);
  } else {
    if (where.addIdx != null) {
      if (!Array.isArray(e.added)) e.added = [];
      if (!e.added[where.addIdx]) e.added[where.addIdx] = { html: '' };
      e.added[where.addIdx].html = bytes;
    } else {
      if (!e.optTexts) e.optTexts = {};
      e.optTexts[where.origIdx] = bytes;
    }
    where.opt.html = bytes;
    where.opt.plain = plainFromModelHtml(bytes);
    where.opt.text = normSpace(where.opt.plain);
  }
  /* The same tail every blur capture runs — the media attach, the
   *  blank-entry cleanup, one console marker, one rerender. THE BYTES
   *  ARE STORED VERBATIM: no serialiser walk, no whitelist, no strip —
   *  the export replay replaces the region wholesale, so the writer
   *  writes exactly these bytes through the CDATA passthrough. */
  attachEditorMediaLive(paper, q);
  if (!entryHasEdits(e)) SESSION_EDITS.delete(key);
  console.log('SOURCE_EDIT', JSON.stringify({ file: paper.fileName, question: q.id,
    where: (isStem || isGrader) ? where : 'option', bytes: bytes.length }));
  /* cuepost (Round F, 10 Dec 2026): the source-apply twin of the
   *  blur-commit bridge above - the committed region re-composes its cue
   *  bold exactly like a re-parse (the stored bytes stay verbatim, the
   *  bridge mints the live model only; the quiet worlds byte-held). */
  reapplyCueToEdits(SESSION_EDITS, paper.fileName, paper);
  scheduleRerender(paper);
}

/** edtex (V16): the DOMParser well-formedness probe behind the panel's
 *  warn-never-block Apply — XHTML-parse the region bytes; a parsererror
 *  (or a throwing parse) means unbalanced tags or unescaped markup. The
 *  note lands in SRC_WARN and shows in the fresh panel LOUDLY, but NEVER
 *  blocks: the author bytes are the point. */
function srcWellFormed(bytes) {
  try {
    const doc = new DOMParser().parseFromString('<div>' + bytes + '</div>', 'application/xhtml+xml');
    return !doc.querySelector('parsererror');
  } catch (err) {
    return false;
  }
}

function sourcePanel(paper, q) {
  /* accfix (Round C, 8 Dec 2026) LIVE APPLY (the author's item-4 mandate,
   *  verbatim: "I do not want to have apply and cancel btn for html
   *  source, I WANT ANY CHANGES ON THE SOURCE BE VISIBLE ON THE EDITOR
   *  as soon as the change happened"). The fold body's LAST content
   *  section while the Source toggle opened it: raw model bytes per
   *  editable region, one textarea each. THE ACTS ROW IS GONE (the
   *  apply/cancel pair died with its two i18n keys): every textarea
   *  applies BY ITSELF after a 300ms trailing debounce through the SAME
   *  applySourceEdit per-branch carrier - the entry verbatim, the export
   *  replay untouched, one console marker + one scheduled rerender per
   *  apply. SRC_WARN is rewritten PER APPLY (the fresh panel's warn
   *  lines = exactly the latest apply's notes, warn-never-block carried:
   *  badly-formed bytes still save, loudly noted). TYPING-IS-TRUTH:
   *  while a textarea of this panel is FOCUSED the card rebuild defers
   *  (rerenderPaper's guard) and the first unfocused moment recomposes -
   *  the author's in-flight typing is the truth, its value + caret +
   *  focus held across the deferral. The revert path is the question's
   *  own reset arrow, never a panel control. The panel itself still
   *  moves ZERO bytes - the export reads the same model with or without
   *  it. Its own class 'srcpanel': never 'editrow' (that class is the
   *  add-option census family) and never 'gsprow'. */
  const key = paper.fileName + '#' + q.id;
  const panel = el('div', 'srcpanel');
  panel.style.cssText = 'margin-top:8px;border:1px dashed var(--line);border-radius:8px;padding:8px 10px';
  panel.append(el('div', 'note', uiT('ui.source.note')));
  panel.append(el('div', 'note', uiT('ui.source.live-note')));
  for (const label of (SRC_WARN.get(key) || []))
    panel.append(el('div', 'note', uiT('ui.source.warn', label)));
  const liveBytes = (w) => w === 'stem' ? (q.html || '')
    : w === 'grader' ? (q.graderInfo || '')
    : ((w.opt && w.opt.html) || '');
  const mkArea = (label, where, current) => {
    const wrap = el('div', 'ctl');
    wrap.style.cssText = 'margin-top:6px';
    const lbl = el('label', '', label);
    lbl.style.cssText = 'display:block;font-size:.78rem';
    wrap.append(lbl);
    const ta = el('textarea');
    ta.rows = 4;
    ta.spellcheck = false;
    ta.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin-top:2px;padding:6px;border:1px solid var(--line);border-radius:6px;font:.78rem/1.4 ui-monospace,Consolas,monospace';
    ta.value = current;
    /* THE LIVE APPLY: a 300ms trailing debounce per textarea, through
     *  the same carrier the blur capture and the toolbar ride; the
     *  same-bytes no-op law holds BEFORE the warn rewrite (the
     *  was-already-true world mints nothing). The timer is a plain
     *  closure captive - the node and its timer die together with the
     *  panel. */
    let liveTo = null;
    ta.addEventListener('input', () => {
      clearTimeout(liveTo);
      liveTo = setTimeout(() => {
        liveTo = null;
        const bytes = ta.value;
        if (bytes === liveBytes(where)) return;   // the no-op law
        SRC_WARN.set(key, srcWellFormed(bytes) ? [] : [label]);
        applySourceEdit(paper, q, where, bytes);   // warn NEVER blocks: the save happens regardless
      }, 300);
    });
    /* TYPING-IS-TRUTH: when a rebuild deferred while THIS panel was
     *  focused, the first unfocused moment recomposes the card from
     *  the live model bytes. Deferred one macrotask - the
     *  scheduleRerender law: a focusout sits inside a click on another
     *  control, and that click must complete on the still-live node. */
    ta.addEventListener('focusout', () => {
      setTimeout(() => {
        const entry = PAPERS.find((en) => en.paper === paper);
        if (entry && entry.recomposeAfterFocus) rerenderPaper(entry);
      }, 0);
    });
    wrap.append(ta);
    panel.append(wrap);
  };
  mkArea(uiT('ui.source.stem'), 'stem', q.html || '');
  if (q.type === 'multichoice') {
    q.options.forEach((opt, i) => {
      const where = opt.origIdx != null ? { opt, origIdx: opt.origIdx } : { opt, addIdx: opt.addIdx };
      mkArea(uiT('ui.source.option', moodleOptionNumber(i)), where, opt.html || '');
    });
  } else if (q.graderInfo || modelAnswerMissing(q)) {   // the 4227 edit-mode law
    mkArea(uiT('ui.source.grader'), 'grader', q.graderInfo || '');
  }
  return panel;
}

function onAddOption(paper, q) {
  const key = paper.fileName + '#' + q.id;
  const e = sessionEditEntry(key);
  if (!Array.isArray(e.added)) e.added = [];
  e.added.push({ html: '' });
  q.options.push({ html: '', plain: '', text: '', marks: null, correct: false, flags: [],
    origIdx: null, addIdx: e.added.length - 1 });
  console.log('EDIT_STRUCTURE', JSON.stringify({ file: paper.fileName, question: q.id, added: e.added.length }));
  scheduleRerender(paper);
}

function onDeleteOption(paper, q, where) {
  const key = paper.fileName + '#' + q.id;
  const e = sessionEditEntry(key);
  if (where.addIdx != null) {
    if (Array.isArray(e.added)) e.added.splice(where.addIdx, 1);
    /* gsp (V15, 8 Dec 2026): the deleted added row's per-answer % voice
     *  follows it, and the survivors' voices shift into the dense addIdx
     *  space the renormaliser below rebuilds - fracs.a stays keyed to the
     *  arrangement the author sees, like the added rows themselves. */
    if (e.fracs && e.fracs.a) {
      const shifted = {};
      Object.keys(e.fracs.a).forEach((k0) => {
        const n0 = Number(k0);
        if (n0 === where.addIdx) return;
        shifted[n0 > where.addIdx ? n0 - 1 : n0] = e.fracs.a[k0];
      });
      e.fracs.a = shifted;
      if (!Object.keys(shifted).length) delete e.fracs.a;
      if (e.fracs && !e.fracs.o && !e.fracs.a) delete e.fracs;
    }
  } else {
    if (!e.deleted) e.deleted = new Set();
    e.deleted.add(where.origIdx);
    if (e.optTexts) delete e.optTexts[where.origIdx];
    /* gsp: an original row's % voice drops with it - origIdx is a stable
     *  identity, so the surviving voices never re-key. */
    if (e.fracs && e.fracs.o) {
      delete e.fracs.o[where.origIdx];
      if (!Object.keys(e.fracs.o).length) delete e.fracs.o;
      if (e.fracs && !e.fracs.o && !e.fracs.a) delete e.fracs;
    }
  }
  const at = q.options.indexOf(where.opt);
  q.options.splice(at, 1);
  let k = 0;
  for (const o of q.options) if (o.origIdx == null) o.addIdx = k++;
  /* U3 (Round U): a manual override stores the RENDER rows it was ticked
   *  on (the reparseAll contract: edits replay first so override indices
   *  stay consistent with the arrangement the user saw — until now that
   *  contract held only across RE-parses, because this, the one live
   *  option-splice site, left the stored indices pointing past the
   *  splice: the next override touch re-applied the deleted row's index
   *  onto a SURVIVOR (a marking jump), and a fresh click on a survivor
   *  unticked instead of ticking (the stale index read "already
   *  marked"). The remap keeps the store in the rendered rows' own
   *  frame: survivors below the splice pull down one, the deleted
   *  position drops out — and when the option carried the ONLY mark the
   *  entry empties and takes the K-28 route: the override goes, the
   *  parsed marking returns (the re-parse replays the store). The
   *  addIdx renormaliser above is the same discipline for added rows. */
  const ov = MANUAL_OVERRIDES.get(key);
  if (Array.isArray(ov)) {
    const kept = ov.filter((j) => j !== at)
      .map((j) => (j > at ? j - 1 : j)).sort((a, b) => a - b);
    if (kept.length) MANUAL_OVERRIDES.set(key, kept);
    else {
      MANUAL_OVERRIDES.delete(key);   // the last mark went with the option
      reparseAll();                   // the K-28 empty-untick route, verbatim
    }
  }
  if (!entryHasEdits(e)) SESSION_EDITS.delete(key);
  console.log('EDIT_STRUCTURE', JSON.stringify({ file: paper.fileName, question: q.id,
    deleted: where.addIdx != null ? 'added#' + where.addIdx : 'original#' + where.origIdx }));
  scheduleRerender(paper);
}

/* v4f (Round V, the marks-display amendment): the one display-side marks
 *  reading every surface re-takes - the ladder's resolved mark (09's own
 *  resolver, manual rung first) quantised exactly like the card-total line
 *  (12 decimals of headroom, no float dust in the strings). Display only:
 *  no write path ever goes through this helper. */
function resolvedDisplayMarks(q) {
  return Math.round(resolvedQuestionMarks(q) * 1e7) / 1e7;
}

/* v4g (Round V, the marks-provenance voices): the one display-side
 *  reading of WHERE the displayed mark came from - 09's byte-frozen
 *  ladder mirrored exactly (manual over text over per-type default,
 *  the same null-guard precedence, the same per-type toggle and
 *  marks-run gate); the summary voices paint the rung THIS helper
 *  names, so a default-rung mark (not from the paper) reads
 *  differently at a glance than a from-the-paper mark. Display
 *  only: it writes nothing; the ladder stays byte-frozen in 09. */
function resolvedMarksSource(q) {
  if (!q) return 'default';
  if (typeof q.sessionMarks === 'number' && Number.isFinite(q.sessionMarks)) return 'manual';
  const isMcq = q.type === 'multichoice';
  if ((isMcq ? SETTINGS.marksFromTextMcq : SETTINGS.marksFromTextSaq) && hasMarksRun(q.text))
    return 'text';
  return 'default';
}

/** D-28: per-question toolbar — offline execCommand bold/italic, J/F3
 *  underline (the U button + the Ctrl+U chord bound in bindEditable;
 *  appearance only — never marking), the E2 palette (red/blue/green/
 *  black — the writer dialect's span colours), a clear-formatting pass
 *  (✕ removeFormat clears bold/italic/colour AND underline), the J/F4
 *  insert/replace picture button (stems + SA answers; bytes ride the docx
 *  media pipeline), the loud one-click revert (↺ re-parse) of the
 *  question's whole edit entry — text, structure and editor pictures — and,
 *  C/Round C1, the one-click ✕ Remove-question button (session-only
 *  overlay; the card's "Removed from this export" list restores it).
 *  C/Round C2: an ADDED question has exactly one undo instead — ↺ discard
 *  the whole addition (it was never in the .docx, so there is no
 *  remove-from-export route and no tombstone for it; mutually exclusive
 *  by design, so the two ↺s can never be confused).
 *  mousedown is prevented so the caret/selection never leaves the
 *  editable region mid-click. */
function questionEditBar(paper, q) {
  const bar = el('div', 'editbar');
  const btn = (label, title, fn, cls) => {
    const b = el('button', cls || '', label);
    b.type = 'button'; b.title = title;
    b.setAttribute('aria-label', title);
    b.addEventListener('mousedown', (ev) => ev.preventDefault());
    b.addEventListener('click', fn);
    bar.append(b); return b;
  };
  btn(uiT('ui.toolbar.bold-key'), uiT('ui.toolbar.bold'), () => document.execCommand('bold'));
  btn(uiT('ui.toolbar.italic-key'), uiT('ui.toolbar.italic'), () => document.execCommand('italic'));
  btn(uiT('ui.toolbar.underline-key'), uiT('ui.toolbar.underline'), () => document.execCommand('underline'));   // J/F3: appearance only — never marking
  bar.append(el('span', 'sep'));
  for (const c of EDIT_COLOURS)
    btn('', uiT('ui.toolbar.colour-text', uiT('ui.colour.' + c.key)), () => document.execCommand('foreColor', false, '#' + c.hex), 'swb')
      .style.background = '#' + c.hex;
  bar.append(el('span', 'sep'));
  btn(uiT('ui.toolbar.clear-label'), uiT('ui.toolbar.clear'),
    () => document.execCommand('removeFormat'));
  /* edtex (V16, 8 Dec 2026): the LATEX INLINE-PAIR insert — the same
   *  w2m-math path the standing $$…$$ display math owns, in the inline
   *  form \( … \). The toolbar's mousedown-prevent keeps the selection;
   *  the click wraps the selected text between the delimiters (an empty
   *  selection inserts the bare pair for the author to type into — the
   *  title carries the behaviour). Offline execCommand insertHTML, the
   *  picture button's own family. mathfix (Round D) re-pin: the bare
   *  mint is NEVER stamped (EMPTY-PAIR HYGIENE — applyMathView's quiet
   *  clause now sits AHEAD of its stamps) and a mint-only session
   *  commits NOTHING (the capture drops the bare span whole — no
   *  litter ever reaches the model, the author face, the student views,
   *  the export or the census); what the author types into the pair
   *  ADOPTS at the capture as its raw truth (family BY DELIMITERS —
   *  \( … \) inline, $$…$$ display; bare TeX residue wraps inline,
   *  plain prose degrades to text), and applyMathView typesets a
   *  filled pair INLINE (never .katex-display). TeX bytes reach the
   *  model unchanged. */
  btn('\\( \\)', uiT('ui.toolbar.math-inline'), () => {
    const sel = String(window.getSelection());
    document.execCommand('insertHTML', false, inlineMathSpanHtml(sel));
    typesetFocusedEditable();   // equs: the fresh pair typesets AT ONCE - no mid-state
    console.log('LATEX_INLINE', JSON.stringify({ file: paper.fileName,
      question: q.id, wrapped: sel.length > 0 }));
  });
  const picBtn = btn(uiT('ui.toolbar.picture-label'), uiT('ui.toolbar.picture'),
    () => onInsertPicture(paper, q, picBtn));
  bar.append(el('span', 'sep'));
  /* E/Round E2: the plain keyboard route the user asked to exist beside
   *  drag — Move up / Move down swap with the nearest kept neighbour
   *  inside the question's own section (grouping on) or anywhere in the
   *  paper (grouping off). First/last of the section is a VISIBLE
   *  disabled button, never a silent no-op. */
  const moveUp = btn(uiT('ui.toolbar.move-up'),
    uiT('ui.toolbar.move-up-title'),
    () => onMoveQuestion(paper, q, -1));
  const moveDown = btn(uiT('ui.toolbar.move-down'),
    uiT('ui.toolbar.move-down-title'),
    () => onMoveQuestion(paper, q, +1));
  const lane = moveContext(paper, q);
  moveUp.disabled = lane.at <= 0;
  moveDown.disabled = lane.at < 0 || lane.at >= lane.lane.length - 1;
  bar.append(el('span', 'sep'));
  /* edtex (V16, 8 Dec 2026): SOURCE VIEW/EDIT toggle — opens the question's
   *  source panel at the fold's end: the model html behind the editable
   *  regions (stem, options, model answer) as raw textareas; Apply saves
   *  through applySourceEdit — the same per-branch carrier law as the
   *  toolbar's blur capture, so a source edit IS a real edit on the same
   *  SESSION_EDITS entry (the agent.md 13(d) editor-exempt law carries:
   *  bytes are stored verbatim, never stripped, never serialiser-walked).
   *  Pure chrome state: SOURCE_OPEN only decides whether the panel renders.
   *  The button toggles + rerenders; the panel's own Cancel closes it.
   *  equs (Round A, 8 Dec 2026): the ACTIVE FACE — the button carries the
   *  STABLE class srcbtn and, at birth, the pressed class src-open while
   *  the key holds (an open panel is visible chrome on the control itself:
   *  a naive author sees which fold owns it). The card rebuilds on every
   *  rerender and the mint reads the key, so no stale state can outlive a
   *  rebuild — both close paths delete the key + rerender, REMOVAL BY
   *  CONSTRUCTION; the paint rule lives in css/app.css beside the editbar
   *  family. */
  const srcKey = paper.fileName + '#' + q.id;
  btn(uiT('ui.toolbar.source-label'), uiT('ui.toolbar.source'), () => {
    if (SOURCE_OPEN.has(srcKey)) SOURCE_OPEN.delete(srcKey);
    else SOURCE_OPEN.add(srcKey);
    scheduleRerender(paper);
  }, SOURCE_OPEN.has(srcKey) ? 'srcbtn src-open' : 'srcbtn');
  if (q.sessionAdded) {   /* C/Round C2: an added question has the ONE undo that fits it */
    btn(uiT('ui.toolbar.discard-added'),
      uiT('ui.toolbar.discard-added-title'),
      () => onDiscardAddedQuestion(paper, q), 'danger');
  } else {
    /* C/Round C1: one click, plain English. The question leaves this export
     *  (preview, student view, guard, XML) until the one-click Restore; its
     *  own edits ride back with it untouched. */
    btn(uiT('ui.toolbar.remove'), uiT('ui.toolbar.remove-title'),
      () => onRemoveQuestion(paper, q), 'danger');
    /* I/Round I J5 (defect fix, author-reported): the per-question reset —
     *  ONE ↺, strictly THIS question — must return the question to its
     *  parsed default state across EVERY per-question store. The sweep
     *  already took the text edits (SESSION_EDITS carries stem, option and
     *  grader html — colour and style edits ride the same rows) and the
     *  editor pictures (EDITOR_MEDIA); it MISSED the answer-key override
     *  layer (MANUAL_OVERRIDES, keyed file#qid exactly like the edits) —
     *  so an author who overrode which option(s) are correct, single- or
     *  multi-select, then reset only that question, kept the WRONG
     *  override and a wrong answer could reach Moodle. The row goes with
     *  the rest now; flags and chips come back by recomputation and the
     *  re-parse below, exactly the paper-level reset's own semantics
     *  scoped to one question. Paper-level state is untouched here: order,
     *  moves, removed/added questions (their own undos), grouping, J4
     *  recoveries and settings all keep their separate stores. */
    btn(uiT('ui.toolbar.revert'), uiT('ui.toolbar.revert-title'),
      /* V11 (v4i, 6 Dec): the reset’s LAST missed layer, author-reported —
       *  the D-17 picture-swap map. The handler already swept the text
       *  edits, the answer-key overrides and the editor pictures, but never
       *  touched PICTURE_REPLACEMENTS, so a question whose picture had been
       *  swapped stayed wearing its replacement after its OWN reset (the
       *  re-parse below re-applies the map, 10’s applyPictureReplacements)
       *  while the paper-level reset (D1) and the F4 editor path always
       *  worked; the revert-title has promised “pictures added or
       *  replaced” in every culture since Round J. The q.replacements
       *  markers (written ONLY by applyPictureReplacements) are the index:
       *  per root, count this paper’s MODEL questions whose files carry the
       *  replacement — ONE host means this question was the sole wearer, so
       *  the map row dies by its EXACT fileName#mediaName key (never a
       *  prefix sweep: the whole key IS the writer’s one-picture-per-name
       *  unit); MORE means the picture is shared and the row must STAY
       *  (deleting it would change other questions’ rendered picture), so
       *  the keep is disclosed loudly — ONE self-removing pick-note on the
       *  fresh fold, naming the kept root(s) and the paper-level way out. */
      async () => {
        SESSION_EDITS.delete(paper.fileName + '#' + q.id);
        MANUAL_OVERRIDES.delete(paper.fileName + '#' + q.id);
        for (const k of Array.from(EDITOR_MEDIA.keys()))   // J/F4: the question's editor pictures revert with it — docx bytes return
          if (k.indexOf(paper.fileName + '#' + q.id + '#') === 0) EDITOR_MEDIA.delete(k);
        const keptRoots = [];
        for (const rep of (q.replacements || [])) {
          const hosts = paper.questions
            .filter((mq) => (mq.files || []).some((f) => f.name === rep.to));
          if (hosts.length === 1) PICTURE_REPLACEMENTS.delete(paper.fileName + '#' + rep.from);
          else keptRoots.push(rep.from);   // shared (>1) stays loud; 0 is not reachable while markers mirror the parse
        }
        await reparseAll();   // the ONE re-parse, awaited: the note must land on the FRESH fold, not the one this button dies in
        if (keptRoots.length) {
          const fresh = PAPERS.find((e) => e.file && e.file.name === paper.fileName);
          if (fresh && fresh.paper && fresh.paper !== paper && fresh.cardEl) {
            const fold = fresh.cardEl.querySelector('details.q[data-qid="' + q.id + '"]');
            const btnEl = fold ? Array.from(fold.querySelectorAll('button'))
              .find((b) => b.title === uiT('ui.toolbar.revert-title')) : null;
            if (btnEl) flashPickNote(btnEl, keptRoots.join(', ') + ' \u2014 ' + uiT('ui.picknote.shared-picture'));
          }
        }
      });
  }
  /* V/Round V part 5 (v4e, 5 Dec): the per-question MANUAL MARKS rung —
   * the top rung of the marks ladder as ONE small number input in this
   * bar (edit-mode only by construction: the bar renders only while
   * EDITING_ON holds the paper). It writes through the SAME `file#qid`
   * SESSION_EDITS entry the stem/grader captures use, as the single
   * `marks` field (a Number), plus q.sessionMarks, then hands the
   * re-render to the standing scheduleRerender — so the card's own total
   * and every export re-read the ladder at once. 'change' commits (the
   * panel rows' own law, never per-keystroke); a blank or unparsable
   * value deletes BOTH the field and the live override, so the
   * blank-capture cleanup law (entryHasEdits) keeps entries honest.
   * mousedown is deliberately NOT prevented here: unlike the bar's
   * execCommand buttons this is a real focusable input — the caret must
   * land in it. The K-edge holds: typing a mark NEVER touches flags,
   * answers, text or the parsed grade — only the resolved mark moves. */
  bar.append(el('span', 'sep'));
  const mkLbl = el('label', 'mk');
  mkLbl.append(document.createTextNode(uiT('ui.toolbar.marks-label')));
  const mkIn = el('input', 'marks-input');
  mkIn.type = 'number';
  mkIn.step = 'any';
  /* v4f (D1, the reported defect): the box PREFILLS the ladder's own
   *  resolved mark - the exact reading the card total and the export take -
   *  quantised the marks-total way, so it never sits as a stale blank.
   *  Display only: the byte-frozen 'change' handler below stays the one
   *  write path, and a blank commit re-fills the resolved rung on the
   *  rerender. */
  mkIn.value = String(resolvedDisplayMarks(q));
  /* v4f (D2-adjacent): the empty-box truth painted once at init - an
   *  'input' listener never fires at construction. Zero is a VALUE: only
   *  the empty string warns. */
  const mkEmpty = mkIn.value === '';
  mkIn.classList.toggle('mk-empty', mkEmpty);
  mkIn.setAttribute('aria-invalid', mkEmpty ? 'true' : 'false');
  mkIn.title = uiT('ui.toolbar.marks-title');
  mkIn.addEventListener('change', () => {
    const key = paper.fileName + '#' + q.id;
    const raw = mkIn.value === '' ? NaN : Number(mkIn.value);
    /* acceptpack rider #4: marks floor at 0, no cap - a non-blank
     *  negative or junk commit dies at the gate: the box reverts to
     *  the ladder's own resolved rung, blank keeps the standing clear
     *  law (junk previously cleared the voice). */
    if (mkIn.value !== '' && !(Number.isFinite(raw) && raw >= 0)) {
      mkIn.value = String(resolvedDisplayMarks(q));
      return;
    }
    if (Number.isFinite(raw)) {
      const e = sessionEditEntry(key);
      e.marks = raw;
      q.sessionMarks = raw;
      console.log('MARKS_SET', JSON.stringify({ file: paper.fileName, question: q.id, marks: raw }));
    } else {
      const e = SESSION_EDITS.get(key);
      if (e) { delete e.marks; if (!entryHasEdits(e)) SESSION_EDITS.delete(key); }
      delete q.sessionMarks;
      console.log('MARKS_SET', JSON.stringify({ file: paper.fileName, question: q.id, marks: null }));
    }
    scheduleRerender(paper);
  });
  /* v4f (D2-adjacent): the live half of the empty-box truth - ONE 'input'
   *  listener toggles the standing warn look plus the aria-invalid belt as
   *  the value changes. Cosmetic only: it never touches the edit store and
   *  never blocks anything; 'change' stays the one commit path above. */
  mkIn.addEventListener('input', () => {
    const emptyNow = mkIn.value === '';
    mkIn.classList.toggle('mk-empty', emptyNow);
    mkIn.setAttribute('aria-invalid', emptyNow ? 'true' : 'false');
  });
  mkLbl.append(mkIn);
  bar.append(mkLbl);
  return bar;
}

/** D-28: the card's hand-edit audit list (D-17 philosophy: the change stays
 *  visible all the way to the download). Option labels use the ORIGINAL
 *  Word order (origIdx + 1), matching the store's identity — never the
 *  rendered arrangement. J/F4 restructure: the list walks the paper's
 *  questions (model order, same line content per question) so an editor
 *  picture swap can audit a question even when no text edit sits in the
 *  store — a replaced picture's bytes changed with no SESSION_EDITS entry
 *  in sight; picture parts append last, in the same vocabulary as the
 *  fold chips. E/Round E2: the walk follows the paper's EFFECTIVE sequence
 *  (still model order with no custom order) and each displaced question
 *  appends its own "moved to position N" part — group partitions never
 *  write parts (a partition is not a move). */
function editsAuditList(paper) {
  const out = [];
  const pre = paper.fileName + '#';
  const modelKeptIds = paper.questions.filter((q) => !isQuestionRemoved(paper, q)).map((q) => q.id);
  const freeKeptIds = allQuestionsInOrder(paper)
    .filter((q) => !isQuestionRemoved(paper, q)).map((q) => q.id);
  const movedTo = new Map();   // id → 1-based position among the KEPT questions under the FREE order
  if (freeKeptIds.join(',') !== modelKeptIds.join(','))
    freeKeptIds.forEach((id, i) => { if (modelKeptIds[i] !== id) movedTo.set(id, i + 1); });
  for (const q of allQuestionsInOrder(paper)) {
    if (isQuestionRemoved(paper, q)) {   // C/Round C1: one part for the removal itself — its edit parts are gone with the question; E2: the removal keeps its slot in the stored sequence, like the tombstone row
      out.push(uiT('ui.audit.removed', removedLabel(paper, q)));
      continue;
    }
    const e = SESSION_EDITS.get(pre + q.id);
    const parts = [];
    if (q.sessionAdded) parts.push(uiT('ui.audit.added'));   // C/Round C2: the addition itself is a hand edit — first part, so its edits read "added · …"
    if (e) {
      if (typeof e.stem === 'string') parts.push(uiT('ui.audit.question-text'));
      if (typeof e.grader === 'string' && q.type !== 'multichoice')
        parts.push(e.graderFromEmpty ? uiT('ui.audit.typed-answer') : uiT('ui.audit.marking-notes'));   // K/Round K: an answer TYPED INTO a question that had none gets its own plain word
      const texts = Object.keys(e.optTexts || {}).map(Number).sort((a, b) => a - b);
      if (texts.length) parts.push(uiT('ui.audit.option', texts.map((i) => i + 1).join(' + ')));
      if (e.deleted && e.deleted.size)
        parts.push(uiT('ui.audit.option-deleted', Array.from(e.deleted).sort((a, b) => a - b).map((i) => i + 1).join(' + ')));
      if (Array.isArray(e.added) && e.added.length)
        parts.push(uiT('ui.audit.options-added', e.added.length));
      /* V/Round V part 5 (v4e): the manual marks rung joins the audit —
       *  never silent all the way to the download (K's own law for the
       *  override ticks): the part names the resolved mark the ladder's
       *  top rung contributes, distinct from the override tick part
       *  above ("manual marks: option N"). */
      if (typeof e.marks === 'number')
        parts.push(uiT('ui.audit.marks', e.marks));
    }
    /* K/Round K (never silent, D-17): manual marks join the audit — the
     * D-11 fold chip and note already said what happened at the fold; now
     * the export audit line says it too. Labels use the ORIGINAL Word
     * order like every other part. */
    const ov = MANUAL_OVERRIDES.get(pre + q.id);
    if (ov && ov.length) {
      const lbls = ov.map((ix) => {
        const o = (q.options || [])[ix];
        return ((o && o.origIdx != null) ? o.origIdx : ix) + 1;
      }).sort((a, b) => a - b);
      parts.push(uiT('ui.audit.manual-marks', lbls.join(' + ')));
    }
    for (const m of editorMediaMarks(paper, q))
      parts.push(m.insert ? uiT('ui.audit.picture-added', m.name) : uiT('ui.audit.picture-replaced', m.name));
    /* E/Round E2: per-question detail for the order — every question whose
     *  kept-position under the free order differs from the .docx's own
     *  gets a plain part; the reset (or a reload) removes it with the
     *  custom order itself. */
    const pos = movedTo.get(q.id);
    if (pos) parts.push(uiT('ui.audit.moved', pos));
    if (parts.length) out.push(uiT('ui.audit.entry', previewLabel(q), parts.join(' \u00b7 ')));
  }
  return out;
}

/** A — student view (user ask, 26 Nov; verifier design pre-checked point-for-point).
 *  PREVIEW-ONLY, per paper: the one-click toggle on each card re-renders that
 *  paper through this builder instead of the author card. The student surface
 *  shows EXACTLY what a student sees in Moodle and nothing else: question text
 *  through the same previewMarkup/applyMathView pipeline as the author preview
 *  (typeset equations, inline images), options in model order with the SAME
 *  D-21 mirror labels Moodle itself paints (optionTextSpan +
 *  moodleOptionNumber), one input group per question — radios, or checkboxes
 *  for a multi-answer question by the writer's own <single> rule (>1 marked
 *  correct) — and a plain essay answer box. E/Round E: the QUESTION
 *  sequence follows the paper's EFFECTIVE order (custom order + grouping
 *  overlay) — exactly what this export exports; no section headers ever
 *  render here (Moodle shows an ordered sequence; headers are author-side
 *  preview text). NEVER present on this surface:
 *  chips, flags, marking notes, mark-inputs, override/picture-replace CTAs,
 *  correct/wrong classes, qname/qtype labels, export cards — and graderinfo
 *  (marker-only: a student must never see even the indicative answer).
 *  Unsupported pictures get a quiet neutral note, never the author
 *  replacement CTA. Our dialect exports no generalfeedback (the per-answer
 *  <feedback> elements stay empty), so v1 renders no post-submit feedback
 *  line; the slot exists for a later build. When shuffleanswers is exported
 *  ON, an honest note appears: Moodle shuffles per student, and this preview
 *  cannot know each student's order. Toggling back rebuilds the author card;
 *  open folds do not survive a student visit (flagged folds still auto-open
 *  on the next fresh drop). The model, the writer and the export bytes are
 *  untouched by construction. */
const STUDENT_VIEW = new Set();   // '<file name>' → student surface shown (session-only, MANUAL_OVERRIDES lifecycle: survives re-parse/re-render, lost on reload)

/** previewMarkup without author chrome: the same @@PLUGINFILE@@ rewriting for
 *  supported images, but a missing/unsupported picture becomes a quiet neutral
 *  note — never the “Choose a replacement picture” CTA and never [data-pict]
 *  (the author picker's hook), so no author control can ever mount here. */
function studentPreviewMarkup(html, blobMap, fileName) {
  /* v4j (Round V13): the v4h consult mirrored onto the student surface.
   *  fileName (third arg) = the paper's file name; when the shared
   *  consult (02 pictureCropFor) has a warmed crop for this name, the
   *  student sees the SAME cropped PNG data-URI the author card serves
   *  -- one paper, one picture, one crop, both surfaces (the author's
   *  morning verdict overruling the v4h disclosed boundary: the student
   *  view is a VIEW of the same paper the author exports, never a
   *  second source of truth). Omitted (every standing 2-arg caller) =
   *  identity, byte-for-byte today's markup. */
  const out = String(html || '')
    .replace(/<img src="@@PLUGINFILE@@\/([^"]*)" alt="([^"]*)">/g, (whole, name, alt) => {
      const crop = fileName ? pictureCropFor(fileName, name) : null;
      if (crop) return '<img src="data:' + crop.mime + ';base64,' + crop.base64 +
        '" alt="' + alt + '" style="max-width:100%">';
      if (blobMap && blobMap.has(name))
        return '<img src="' + blobMap.get(name) + '" alt="' + alt + '" style="max-width:100%">';
      return '<span class="sv-pictnote">' +
        uiT('ui.student.pictnote', escapeHtml(name)) + '</span>';
    });
  /* accfix (Round C, 8 Dec 2026) item 3: the student surface mirrors the
   *  author read transform - a bare pair wraps to its lean span and the
   *  standing per-question pass typesets it ONCE; RAW keeps the honest
   *  full mirror; pair-less bytes stay byte-identity. */
  return SETTINGS.mathView === 'raw' ? out : wrapRichModelMath(out);
}

/** Build the student surface for one paper (detached — the student-view
 *  suites call it model-level without any card render; the live page passes
 *  PAPER_BLOBS so supported pictures show inline, like the author preview). */
function renderStudentPaper(paper, blobMap) {
  blobMap = blobMap || new Map();
  const wrap = el('div', 'studentview');
  wrap.append(el('p', 'sv-banner', uiT('ui.student.banner')));
  /* gsp (V15, 8 Dec 2026): the shuffle note is RESOLVED-TRUTH driven now -
   *  it renders when ANY exported multichoice question resolves shuffle
   *  true (resolvedShuffle: a forced-on question under a global OFF shows
   *  it; global ON unchanged where the follow-global questions resolve
   *  true; every question forced OFF hides it) - the tri-state's honest
   *  student surface, never a global-blind banner. Essays never resolve. */
  if (effectiveQuestions(paper).some((qq) =>
    qq.type === 'multichoice' && resolvedShuffle(qq) === 'true'))
    wrap.append(el('p', 'sv-note sv-shuffle', uiT('ui.student.shuffle')));
  for (const q of effectiveQuestions(paper)) {   // E/Round E: the student sees exactly what exports, in this paper's effective order (C/Round C1: removed questions exclude at the source); options stay in the question's own order — Moodle's own presentation rule
    const qd = el('div', 'sv-q');
    const stem = el('div', 'sv-stem preview-rich');
    stem.innerHTML = studentPreviewMarkup(q.html, blobMap, paper.fileName);
    qd.append(stem);
    if (q.type === 'multichoice') {
      qd.classList.add('sv-mcq');
      const nMarked = (q.options || []).filter((o) => o.correct).length;   // the writer's own <single> rule
      (q.options || []).forEach((opt, i) => {
        /* same rich-block rule as the author row (D-18): img/table options keep
         * their rich preview — so any equation they host shows exactly once,
         * in that block, never duplicated in the label row. */
        const richOpt = /<img|<table/.test(opt.html || '');
        const lbl = el('label', 'sv-opt');
        const inp = el('input');
        inp.type = nMarked > 1 ? 'checkbox' : 'radio';
        inp.name = 'sv-' + q.id;          // one input group per question — Moodle's own grouping
        lbl.append(inp);
        /* equs (Round A, 8 Dec 2026) THE LABEL DEDUP: a rich-option label is
         *  a TEXT mirror — labelTextWithoutMath strips both math families
         *  whole, so the equation lives exactly once, in the rich block
         *  below (the D-18 once-only law the old mint leaked: the label
         *  showed the raw $$ beside the typeset block). The noText
         *  placeholder holds exactly when opt.text was EMPTY; an all-math
         *  text mints an EMPTY mirror label, never the placeholder. */
        lbl.append(richOpt
          ? el('span', 'otext', moodleOptionNumber(i) +
            (opt.text ? labelTextWithoutMath(opt.text) : uiT('ui.noText')))
          : optionTextSpan(moodleOptionNumber(i), opt.text));
        qd.append(lbl);
        if (richOpt) {
          const om = el('div', 'sv-orich preview-rich');
          om.style.margin = '2px 0 4px 26px';
          /* equs (Round A, 8 Dec 2026): the block pass wraps a BARE math pair
           *  into the block (parser-fed options arrive already minted — the
           *  helper spares them), so the per-question applyMathView below
           *  typesets it exactly once. */
          om.innerHTML = wrapRichOptionMath(
            studentPreviewMarkup(opt.html, blobMap, paper.fileName));
          qd.append(om);
        }
      });
    } else {
      qd.classList.add('sv-essay');
      qd.append(el('p', 'sv-note', uiT('ui.student.essay-note')));
      const box = el('textarea', 'sv-answer');
      box.rows = 4;
      box.placeholder = uiT('ui.student.essay-placeholder');
      qd.append(box);
    }
    applyMathView(qd, SETTINGS.mathView);   // same D-19 pass as the author card body
    wrap.append(qd);
  }
  return wrap;
}

/** D-15 “equation” chip, extended by D-17 verification item 4a (23 Nov): the
 *  count covers EVERY equation in the question — stem, options and, for
 *  essays, the marking notes — so an equation never renders invisibly (8
 *  option-hosted equations per real paper previously got no chip). The first
 *  equation is shown as labelled monospace LaTeX; “(+N more)” carries the rest. */
function equationChipCount(q) {
  const pairs = (s) => ((String(s || '').match(/\$\$/g) || []).length) / 2;
  const opt = (q.options || []).reduce((s, o) => s + pairs(o.html), 0);
  return { stem: pairs(q.html), opt, grader: pairs(q.graderInfo) };
}
function questionEquationChip(q) {
  const c = equationChipCount(q);
  const total = c.stem + c.opt + c.grader;
  if (!total) return null;
  const source = c.stem ? String(q.html || '')
    : c.opt ? ((q.options || []).map((o) => o.html || '')
        .find((h) => h.indexOf('$$') >= 0) || '')
    : String(q.graderInfo || '');
  const latex = source.match(/\$\$(.+?)\$\$/);
  const label = c.stem ? uiT('ui.equation.stem')
    : c.opt ? uiT('ui.equation.options') : uiT('ui.equation.grader');
  return label + latex[1].slice(0, 48) + (latex[1].length > 48 ? uiT('ui.equation.ellipsis') : '') +
    (total > 1 ? uiT('ui.equation.more-tail', total - 1) : '');
}

/** Settings persistence — DEFAULT-known keys only, never read in self-test
 *  mode (self-test suites run from DEFAULT_SETTINGS + run.settings). */
function loadPersistedSettings() {
  if (SELFTEST_MODE) return;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return;
    const stored = JSON.parse(raw);
    for (const k of Object.keys(DEFAULT_SETTINGS))
      if (k in stored) SETTINGS[k] = stored[k];
    /* acceptpack (Round E, 9 Dec 2026) sign belt, load-time alone: a
     *  STORED legacy positive defaultNegativePercent settles NEGATIVE -
     *  the wrong side can never carry a positive voice, so an old build's
     *  stored sign normalises on the ONE route that reads storage (never
     *  a parse, never an export; DEFAULT_SETTINGS' own 0 is untouched and
     *  a stored negative passes through verbatim). */
    if (typeof SETTINGS.defaultNegativePercent === 'number' && SETTINGS.defaultNegativePercent > 0)
      SETTINGS.defaultNegativePercent = -Math.abs(SETTINGS.defaultNegativePercent);
    /* H legacy mapping — see applyLegacyCapsSettings below. */
    applyLegacyCapsSettings(stored, SETTINGS);
    /* D-21 legacy repair: the pre-D-21 panel offered 'III', which is NOT a
     * Moodle scheme — 4.x number_in_style() would paint 'ERR' on every
     * option. A value stored by an old build is remapped to Moodle's real
     * upper-roman tag on load; every other stored value passes through
     * as-is (the mirror then paints whatever Moodle would). */
    if (SETTINGS.answerNumbering === 'III') SETTINGS.answerNumbering = 'IIII';
  } catch (e) { /* corrupted storage → defaults; never fatal */ }
}

/** H legacy mapping (user-approved 27 Nov), updated D-29: a pre-H stored
 *  `allCapsBold: true` was the COMBINED switch; with Switch 1 retired it
 *  maps to the one switch that remains — the cue-words switch on — so
 *  everyone who had the old box ticked keeps the surviving behaviour;
 *  everyone else stays OFF. It only fires while neither split key was ever
 *  saved: the first post-H persist writes the split keys and drops the
 *  legacy one (SETTINGS no longer carries it), so a later load can never
 *  re-force the old value over the user's new choice. A stored key the
 *  defaults no longer carry (the retired allCapsRunsBold) suppresses the
 *  force exactly like a saved allCapsCueWords does — those users' cue
 *  choice was saved alongside and loads on its own. Pure — the unit
 *  suite exercises it without touching localStorage. */
function applyLegacyCapsSettings(stored, settings) {
  if (stored &&
      typeof stored.allCapsBold === 'boolean' && stored.allCapsBold &&
      !('allCapsRunsBold' in stored) && !('allCapsCueWords' in stored)) {
    settings.allCapsCueWords = true;
  }
}
function persistSettings() {
  if (SELFTEST_MODE) return;
  try { localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(SETTINGS)); } catch (e) {}
}

/** Comma-separated (or custom-separator) text input → clean string list. */
function splitList(raw, sep) {
  return String(raw || '').split(sep || ',').map((s) => s.trim()).filter(Boolean);
}

/** Usability row 3 (“active settings echoed per run”): plain-English echo of
 *  every non-default setting — the label map lives in the panel schema. */
const SETTING_LABELS = {};
function settingsEcho() {
  const changed = Object.keys(DEFAULT_SETTINGS).filter((k) =>
    JSON.stringify(SETTINGS[k]) !== JSON.stringify(DEFAULT_SETTINGS[k]));
  if (!changed.length) return uiT('ui.echo.defaults');
  // Prose for select values whose JSON form reads like a setting dump
  // (verifier 23 Nov: combined mode echoed "Downloads: = \"combined\"").
  // G: the maps resolve SETTINGS tokens (data) to dictionary keys.
  const MODE_PROSE = { 'per-file': 'ui.echo.mode-per-file',
    combined: 'ui.echo.mode-combined' };
  const MATH_PROSE = { typeset: 'ui.echo.math-typeset',
    raw: 'ui.echo.math-raw' };
  const EMBED_PROSE = { true: 'ui.echo.embed-self',
    false: 'ui.echo.embed-refs' };
  const ZIP_PROSE = { true: 'ui.echo.zip-on',
    false: 'ui.echo.zip-off' };
  return uiT('ui.echo.changed') + changed.map((k) => {
    const lbl = (SETTING_LABELS[k] || k).replace(/:$/, '');
    const pick = (m) => (m[SETTINGS[k]] ? uiT(m[SETTINGS[k]]) : JSON.stringify(SETTINGS[k]));
    const val = k === 'outputMode' ? pick(MODE_PROSE)
      : k === 'mathView' ? pick(MATH_PROSE)
      : k === 'embedImages' ? pick(EMBED_PROSE)
      : k === 'includePictures' ? pick(ZIP_PROSE)
      : JSON.stringify(SETTINGS[k]);
    return uiT('ui.echo.segment', lbl, val);
  }).join(' · ');
}

/** Gate-3 settings panel (D-11 usability: plain-English labels + one-line
 *  hints, progressive disclosure by part-folds + "Show advanced" folds,
 *  live re-parse on every change, localStorage persistence + "Restore
 *  defaults"). V2 builds the PANEL in both modes (pure chrome over
 *  SETTINGS plus the QOG home; only the persisted load stays normal-mode
 *  \u2014 the suites read its DOM directly); V4 (Round V part 2) homes it as
 *  the Settings dropdown's content inside the sticky app bar: a DIV,
 *  hidden at birth, parented to the bar, swap never stack. */
/** V4 (Round V part 2): the three section folds rest COLLAPSED now \u2014 the
 *  v2 OPEN-at-rest carry inverts. A user-OPENED section survives every
 *  panel rebuild (the setUiLang swap route) exactly like the dropdown's
 *  own hidden carry. Keyed by the section's title key, session-only,
 *  gone on reload. */
const PART_FOLD_OPEN = new Set();
/** V/Round V2: the QOG home \u2014 the third settings section's own render:
 *  ONE block per staged paper (the file-name lead + the verbatim E3 fold)
 *  and no other home any more (cards mount nothing). Re-run by every
 *  buildSettingsPanel / renderAllCards / rerenderPaper pass; swap, never
 *  stack. The empty state is a one-line hint \u2014 the round's One minted
 *  key, never an error. */
function renderGroupingSection() {
  const host = document.getElementById('settings-grouping');
  if (!host) return;   /* the panel is not mounted \u2014 nothing to keep in sync */
  host.textContent = '';
  if (!PAPERS.length) {
    host.append(el('div', 'hint', uiT('ui.settings.grouping-empty')));
    return;
  }
  for (const entry of PAPERS) {
    const p = entry.paper;
    if (!p) continue;   /* an error entry owns no question order to set */
    const block = el('div', 'qgroup-per');
    block.setAttribute('data-file', p.fileName);
    block.append(el('div', 'qgroup-file', p.fileName));
    block.append(buildGroupingControls(p));
    host.append(block);
  }
}

function buildSettingsPanel() {
  const PANEL_SCHEMA = [
    { part: 'ui.settings.part-marking' },
    { type: 'check', key: 'detectWordingMarker', label: 'ui.settings.detectWordingMarker-label',
      hint: 'ui.settings.detectWordingMarker-hint' },
    { type: 'check', key: 'detectHighlight', label: 'ui.settings.detectHighlight-label',
      hint: 'ui.settings.detectHighlight-hint',
      subs: [
        { type: 'check', key: 'highlightAnyColour', label: 'ui.settings.highlightAnyColour-label',
          hint: 'ui.settings.highlightAnyColour-hint' },
        { type: 'chips', key: 'highlightColours', label: 'ui.settings.highlightColours-chips-label',
          hint: 'ui.settings.highlightColours-chips-hint' } ] },
    { type: 'check', key: 'detectShading', label: 'ui.settings.detectShading-label',
      hint: 'ui.settings.detectShading-hint',
      subs: [ { type: 'chips', key: 'shadingFills', label: 'ui.settings.shadingFills-chips-label', hexish: true } ] },
    { type: 'check', key: 'detectRedFlags', label: 'ui.settings.detectRedFlags-label',
      hint: 'ui.settings.detectRedFlags-hint',
      subs: [ { type: 'chips', key: 'textColourValues', label: 'ui.settings.textColourValues-chips-label', hexish: true } ] },
    { type: 'check', key: 'detectUnderline', label: 'ui.settings.detectUnderline-label',
      hint: 'ui.settings.detectUnderline-hint' },
    { type: 'check', key: 'detectAnswerKey', label: 'ui.settings.detectAnswerKey-label',
      hint: 'ui.settings.detectAnswerKey-hint' },
    /* V/Round V part 5 (v4e, 5 Dec) — the marks-ladder quartet: the two
     * per-type text-marks toggles (MCQ off / SAQ on by default — SAQ on IS
     * the standing v4d derivation) and the two per-type defaults. Inside the
     * marking fold, AFTER detectAnswerKey and BEFORE the advanced fold, in
     * the ladder's own order (toggles, then defaults); every standing
     * first-`label.ctl input[type=checkbox]` read above keeps its exact
     * target. Rows like their neighbours: label.ctl + hint; the defaults
     * take any finite number (never the 2..8 clamp of the adv number row —
     * marks live at 0, halves included). */
    { type: 'check', key: 'marksFromTextMcq', label: 'ui.settings.marksFromTextMcq-label',
      hint: 'ui.settings.marksFromTextMcq-hint' },
    { type: 'check', key: 'marksFromTextSaq', label: 'ui.settings.marksFromTextSaq-label',
      hint: 'ui.settings.marksFromTextSaq-hint' },
    { type: 'number', key: 'marksMcqDefault', label: 'ui.settings.marksMcqDefault-label',
      hint: 'ui.settings.marksMcqDefault-hint' },
    { type: 'number', key: 'marksSaqDefault', label: 'ui.settings.marksSaqDefault-label',
      hint: 'ui.settings.marksSaqDefault-hint' },
    { advMarking: [
      { type: 'list', key: 'wordingMarkers', label: 'ui.settings.advMarking-wordingMarkers-label',
        hint: 'ui.settings.advMarking-wordingMarkers-hint' },
      { type: 'list', key: 'highlightColours', label: 'ui.settings.advMarking-highlightColours-label',
        hint: 'ui.settings.advMarking-highlightColours-hint' },
      { type: 'list', key: 'shadingFills', label: 'ui.settings.advMarking-shadingFills-label',
        hint: 'ui.settings.advMarking-shadingFills-hint' },
      { type: 'list', key: 'textColourValues', label: 'ui.settings.advMarking-textColourValues-label',
        hint: 'ui.settings.advMarking-textColourValues-hint' },
      { type: 'list', key: 'answerKeyHeadings', label: 'ui.settings.advMarking-answerKeyHeadings-label',
        hint: 'ui.settings.advMarking-answerKeyHeadings-hint' },
      { type: 'textarea', key: 'answerKeyEntryPatterns',
        label: 'ui.settings.advMarking-answerKeyEntryPatterns-label',
        hint: 'ui.settings.advMarking-answerKeyEntryPatterns-hint' },
      { type: 'textarea', key: 'extraAnswerLabels',
        label: 'ui.settings.advMarking-extraAnswerLabels-label',
        hint: 'ui.settings.advMarking-extraAnswerLabels-hint' },
      { type: 'textarea', key: 'stopPhrases',
        label: 'ui.settings.advMarking-stopPhrases-label',
        hint: 'ui.settings.advMarking-stopPhrases-hint' } ] },
    { part: 'ui.settings.part-conversion' },
    { type: 'check', key: 'convertEquations', label: 'ui.settings.convertEquations-label',
      hint: 'ui.settings.convertEquations-hint' },
    { type: 'radio', key: 'mathView', label: 'ui.settings.mathView-label', options: [
      ['typeset', 'ui.settings.mathView-typeset'],
      ['raw', 'ui.settings.mathView-raw'] ], hint: 'ui.settings.mathView-hint' },
    /* D-29 (Round J): the "Show ALL-CAPS word runs in bold" row is retired
       with the switch — nothing replaces it; the two cue rows below are
       byte-identical to before. */
    { type: 'check', key: 'allCapsCueWords', label: 'ui.settings.allCapsCueWords-label',
      hint: 'ui.settings.allCapsCueWords-hint',
      subs: [
        { type: 'check', key: 'cueWordsBoldInAnswers', label: 'ui.settings.cueWordsBoldInAnswers-label',
          hint: 'ui.settings.cueWordsBoldInAnswers-hint' } ] },
    { type: 'list', key: 'emphasisWords', label: 'ui.settings.emphasisWords-label',
      hint: 'ui.settings.emphasisWords-hint' },
    /* accfix (Round C, 8 Dec 2026): the STRIP MASTER'S NEW SEAT - the
     *  author's item-1 acceptance fix, PLACEMENT ONLY. The row moved from
     *  its V15 seat (between mathView and the cue family) to sit AFTER
     *  the whole cue family (emphasisWords directly above) and directly
     *  BEFORE the two colour rows it greys: one explicit order a naive
     *  author reads top to bottom - convertEquations, mathView, the cue
     *  family, the strip master, the colour pair. NOTHING semantic moves
     *  (the accfix/row-order (b) law): the default stays ON, the strip
     *  keeps its parse-time seat (LAST in the finalise order, before
     *  resolveCueMarkers), the greying census stays exactly the TWO
     *  colour rows, and every channel byte is unchanged. The gsp greying
     *  law carries verbatim: while ON the two colour rows below ride
     *  their dimWhen marker and render disabled (the strip removes their
     *  product at parse time - the painted spans - so a live row would
     *  lie); the marking-detection rows stay live (flags compute
     *  pre-strip); OFF = every row re-enables + the file's formatting
     *  survives byte-faithful. The equs cue/strip decoupling carries too:
     *  the cue family rides no dimWhen (cue bolds apply ON TOP of the
     *  stripped model), so those rows stay live and honest while the
     *  strip is on. The V15 "between mathView and the cue rows" clause
     *  above is SUPERSEDED by this seat. */
    { type: 'check', key: 'stripFormatting', label: 'ui.settings.stripFormatting-label',
      hint: 'ui.settings.stripFormatting-hint' },
    { type: 'check', key: 'colourQuestionText', label: 'ui.settings.colourQuestionText-label',
      hint: 'ui.settings.colourQuestionText-hint', dimWhen: 'stripFormatting' },
    { type: 'check', key: 'colourAnswerOptions', label: 'ui.settings.colourAnswerOptions-label',
      hint: 'ui.settings.colourAnswerOptions-hint', dimWhen: 'stripFormatting' },
    /* I/Round I (D-38 J1): default ON — remainders skip the settings dive by
       design: every change re-parses live (commit()), one click both ways. */
    { type: 'check', key: 'stripQuestionNumbers', label: 'ui.settings.stripQuestionNumbers-label',
      hint: 'ui.settings.stripQuestionNumbers-hint' },
    /* R1 route-fix rider (FIX-2): the html side of the same strip — default
       ON; OFF is byte-exact today (strict cut only, whole-html fallback). */
    { type: 'check', key: 'stripQuestionNumbersThroughMarkup',
      label: 'ui.settings.stripQuestionNumbersThroughMarkup-label',
      hint: 'ui.settings.stripQuestionNumbersThroughMarkup-hint' },
    { type: 'radio', key: 'outputMode', label: 'ui.settings.outputMode-label', options: [
      ['per-file', 'ui.settings.outputMode-per-file'],
      ['combined', 'ui.settings.outputMode-combined'] ] },
    { type: 'check', key: 'exportGuard', label: 'ui.settings.exportGuard-label',
      hint: 'ui.settings.exportGuard-hint' },
    /* v4h (Round V10): the round's ONE new checked setting, placed in the
     *  conversion family beside exportGuard -- applyWordCrops, OFF by
     *  default (DEFAULT_SETTINGS gains exactly this one key). */
    { type: 'check', key: 'applyWordCrops', label: 'ui.settings.applyWordCrops-label',
      hint: 'ui.settings.applyWordCrops-hint' },
    { advConversion: [
      { type: 'check', key: 'embedImages', label: 'ui.settings.embedImages-label',
        hint: 'ui.settings.embedImages-hint' },
      { type: 'check', key: 'includePictures', label: 'ui.settings.includePictures-label',
        hint: 'ui.settings.includePictures-hint' },
      { type: 'check', key: 'leadingZeros', label: 'ui.settings.leadingZeros-label',
        hint: 'ui.settings.leadingZeros-hint' },
      { type: 'check', key: 'shuffleAnswers', label: 'ui.settings.shuffleAnswers-label' },
      /* gsp (Round V15, 8 Dec 2026): the SHOWSTANDARDINSTRUCTION row - the
       *  ratified placement: inside the conversion advanced fold directly
       *  after the shuffle row (before capitaliseAnswers), default ON: the
       *  writer ALWAYS emits the element on MCQs, this consult alone
       *  decides the 1|0 digit. */
      { type: 'check', key: 'showStandardInstruction', label: 'ui.settings.showStandardInstruction-label',
        hint: 'ui.settings.showStandardInstruction-hint' },
      { type: 'check', key: 'capitaliseAnswers', label: 'ui.settings.capitaliseAnswers-label' },
      { type: 'check', key: 'trailingFullStop', label: 'ui.settings.trailingFullStop-label' },
      { type: 'select', key: 'answerNumbering', label: 'ui.settings.answerNumbering-label',
        options: ['ABCD', 'abc', '123', 'iii', 'IIII', 'none'] }, /* D-21: IIII is Moodle's own
        upper-roman scheme — the pre-D-21 'III' entry would render 'ERR' on every option at Moodle.
        G: these VALUES stay raw by contract (Moodle scheme tokens read back into SETTINGS). */
      { type: 'text', key: 'namePrefixMode', label: 'ui.settings.namePrefixMode-label',
        hint: 'ui.settings.namePrefixMode-hint' },
      { type: 'text', key: 'categoryBase', label: 'ui.settings.categoryBase-label',
        hint: 'ui.settings.categoryBase-hint' },
      { type: 'number', key: 'minOptions', label: 'ui.settings.minOptions-label',
        hint: 'ui.settings.minOptions-hint' },
      /* gsp (Round V15, 8 Dec 2026): the settings-level default negative % -
       *  the seeding source for NEW questions at the add-click, never a
       *  parse; any finite number (the generic number law), reading 0 at
       *  the default. THE FRACTION MODEL's third level. */
      { type: 'number', key: 'defaultNegativePercent', label: 'ui.settings.defaultNegativePercent-label',
        hint: 'ui.settings.defaultNegativePercent-hint' } ] },
  ];

  const wrap = el('div');   /* V4 (Round V part 2): the settings home becomes the dropdown's
                              content \u2014 a DIV hidden at birth, parented to the sticky bar;
                              the retired gear drawer owns no flow footprint any more. */
  wrap.id = 'settings';
  /* V2's gear tile retires with the drawer: the mint list keeps the
     ui.settings.summary key (its words never re-pinned), while the ONE
     customised chip moves seat \u2014 created here as ever, re-synced by
     syncCustomised, landed in the .panel-actions footer below. */
  const customised = el('span', 'customised', '');
  const body = el('div', 'panel-body');
  wrap.append(body);
  /* G2: the panel-rebuild rerenderer (every setUiLang switch, normal mode)
   * calls this a second+ time \u2014 13-about-panel taught the pattern: swap,
   * never stack. V4: the outgoing panel's HIDDEN state carries now, so an
   * open dropdown survives a language switch like the old drawer's open
   * tab once did. */
  const prev = $('#settings');
  const prevOpen = prev ? !prev.hidden : false;
  /* V2 (the v-row's carry lesson): a close click and a panel rebuild can
   * land inside ONE task \u2014 the fold's own toggle event (which records
   * the Set row) only runs in the NEXT task, so a rebuild in the same
   * task as the click would lose the close. The LIVE open property of
   * the outgoing folds read HERE is the one truth that survives an
   * in-task rebuild; the Set stays as the first-build fallback. */
  const prevFoldOpen = prev
    ? Array.from(prev.querySelectorAll('.panel-body > details.part-fold')).map((f) => f.open)
    : [];
  if (prev) prev.remove();
  const barHost = document.getElementById('app-bar');   /* V4: built already by the wireUi order; the defensive main fall-back keeps a lone rebuild honest */
  (barHost || document.querySelector('main')).appendChild(wrap);
  wrap.hidden = !prevOpen;   /* V4: hidden at birth \u2014 a rebuild while open stays open across the swap */

  const refreshers = [];
  const syncCustomised = () => {
    const changed = Object.keys(DEFAULT_SETTINGS).filter((k) =>
      JSON.stringify(SETTINGS[k]) !== JSON.stringify(DEFAULT_SETTINGS[k]));
    customised.textContent = changed.length
      ? uiT('ui.settings.chip-customised', changed.length)
      : uiT('ui.settings.chip-defaults');
  };
  const commit = () => {   // every change: persist + live re-parse
    persistSettings();
    syncCustomised();
    for (const r of refreshers) r();
    reparseAll();
  };

  const addListInput = (parent, item, sep) => {
    const label = el('label', '', uiT(item.label));
    label.append(el('span', 'hint', item.hint ? uiT(item.hint) : ''));
    const input = el('input');
    input.type = 'text';
    SETTING_LABELS[item.key] = uiT(item.label);
    /* gsp (V15, 8 Dec 2026): the dimWhen rider - a list row gated by the
     *  strip master renders disabled while the master holds ON; the
     *  refresher re-evaluates live on every commit, like the check rows. */
    if (item.dimWhen) {
      const dim0 = !!SETTINGS[item.dimWhen];
      input.disabled = dim0;
      label.classList.toggle('dim', dim0);
      refreshers.push(() => {
        const dim = !!SETTINGS[item.dimWhen];
        input.disabled = dim;
        label.classList.toggle('dim', dim);
      });
    }
    refreshers.push(() => { input.value = (SETTINGS[item.key] || []).join(sep || ', '); });
    input.value = (SETTINGS[item.key] || []).join(sep || ', ');
    /* accfix (Round C, 8 Dec 2026) item 2 - THE LIST-ROW LIVE-APPLY (the
     *  second half of the cue-words symptom: a typed word used to sit
     *  inert until the author blurred the field): the emphasisWords row
     *  commits TYPED edits by itself - a 300ms trailing debounce through
     *  the SAME splitList + commit carrier, so the live re-parse follows
     *  the commit law exactly; the change/blur commit carries (it clears
     *  a pending timer first - never applied twice). The other list rows
     *  hold their blur-commit law unchanged (the verdict adjudicated the
     *  emphasis row alone; the row hint discloses the window). */
    let typeTimer = null;
    const commitList = () => {
      clearTimeout(typeTimer);
      typeTimer = null;
      SETTINGS[item.key] = splitList(input.value, sep || ',');
      commit();
    };
    input.addEventListener('change', commitList);
    if (item.key === 'emphasisWords') {
      input.addEventListener('input', () => {
        clearTimeout(typeTimer);
        typeTimer = setTimeout(commitList, 300);
      });
    }
    parent.append(label, input);
  };
  const addTextarea = (parent, item) => {
    const label = el('label', '', uiT(item.label));
    label.append(el('span', 'hint', item.hint ? uiT(item.hint) : ''));
    const ta = el('textarea');
    ta.rows = 2;
    ta.style.cssText = 'width:100%;max-width:520px;display:block;font:inherit;font-size:.85rem;' +
      'padding:4px 8px;border:1px solid #d7dee6;border-radius:6px';
    SETTING_LABELS[item.key] = uiT(item.label);
    refreshers.push(() => { ta.value = (SETTINGS[item.key] || []).join('\n'); });
    ta.value = (SETTINGS[item.key] || []).join('\n');
    ta.addEventListener('change', () => {
      SETTINGS[item.key] = splitList(ta.value, '\n');
      commit();
    });
    parent.append(label, ta);
  };
  const swatchState = [];
  const refreshSwatches = () => {
    for (const s of swatchState) {
      const list = SETTINGS[s.key] || [];
      const on = list.some((v) => String(v).toLowerCase() === String(s.code).toLowerCase());
      s.btn.classList.toggle('on', on);
      s.btn.disabled = !SETTINGS[s.gate.master] ||
        (s.gate.unlessAnyColour ? !!SETTINGS[s.gate.unlessAnyColour] : false);
    }
  };
  refreshers.push(refreshSwatches);
  const addChips = (parentEl, item, gate) => {
    parentEl.style.marginLeft = '18px';
    parentEl.append(el('div', 'hint', uiT(item.label)));
    const row = el('div', 'swatches');
    SETTING_LABELS[item.key] = uiT(item.label);
    const entries = item.hexish
      ? HEX_SWATCHES.map(([hex, key]) => [hex, uiT('ui.settings.swatch-chip', hex, uiT(key))])
      : Object.entries(HIGHLIGHT_SWATCHES);
    for (const [code, text] of entries) {
      const dot = el('span', 'dot');
      dot.style.background = item.hexish ? '#' + code : HIGHLIGHT_SWATCHES[code];
      const btn = el('button', 'swatch', text);
      btn.type = 'button';
      btn.prepend(dot);
      swatchState.push({ btn, code, key: item.key, gate });
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const list = SETTINGS[item.key] || [];
        const already = list.some((v) => String(v).toLowerCase() === String(code).toLowerCase());
        SETTINGS[item.key] = already
          ? list.filter((v) => String(v).toLowerCase() !== String(code).toLowerCase())
          : list.concat([code]);
        commit();
      });
      row.append(btn);
    }
    parentEl.append(row);
    if (item.hint) parentEl.append(el('div', 'hint', uiT(item.hint)));
  };

  /* V/Round V4: the two main sections stay native details.part-folds
   * (COLLAPSED at rest now; a VIEW row carries a user's OPEN across every
   * swap-rebuild, the dropdown's own hidden discipline). The titles ride
   * the existing { part } schema markers + the standing .panel-part class,
   * byte-identical \u2014 only the rest state changes: each section's rows
   * land inside its own fold, one activation away behind the bar trigger. */
  let partFoldIdx = 0;
  const makePartFold = (titleKey) => {
    const idx = partFoldIdx++;
    const fold = el('details', 'part-fold');
    fold.append(el('summary', 'panel-part', uiT(titleKey)));
    const inner = el('div', 'part-body');
    fold.append(inner);
    fold.open = idx < prevFoldOpen.length ? prevFoldOpen[idx]   /* V4: the LIVE carry stays \u2014 see the prevFoldOpen note above */
      : PART_FOLD_OPEN.has(titleKey);   /* V4: the rest inverts \u2014 the folds are born COLLAPSED now */
    fold.addEventListener('toggle', () => {
      if (!fold.isConnected) return;   /* a queued toggle on a swapped-out fold is never a state source (the qgroup idiom) */
      if (fold.open) PART_FOLD_OPEN.add(titleKey);
      else PART_FOLD_OPEN.delete(titleKey);
    });
    body.append(fold);
    return inner;   /* the fold's own content root \u2014 the schema's rows land inside their section */
  };
  let parent = null;
  for (const row of PANEL_SCHEMA) {
    if (row.part) {
      parent = makePartFold(row.part);
      continue;
    }
    if (row.type === 'check') {
      const ctl = el('label', 'ctl');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!SETTINGS[row.key];
      SETTING_LABELS[row.key] = uiT(row.label);
      /* gsp (V15, 8 Dec 2026): the dimWhen rider - while the named master
       *  (the strip) holds ON this row renders disabled+dim: its product
       *  is parse-time-removed, a live row would lie. Birth state HERE,
       *  live re-eval in the refresher (one master click flips every rider
       *  with no rebuild); the native [disabled] look is the dimming. */
      const dimAtBirth = row.dimWhen ? !!SETTINGS[row.dimWhen] : false;
      if (dimAtBirth) { cb.disabled = true; ctl.classList.add('dim'); }
      refreshers.push(() => {
        cb.checked = !!SETTINGS[row.key];
        const dim = row.dimWhen ? !!SETTINGS[row.dimWhen] : false;
        cb.disabled = dim;
        ctl.classList.toggle('dim', dim);
      });
      ctl.append(cb, document.createTextNode(uiT(row.label)));
      if (row.hint) ctl.append(el('span', 'hint', uiT(row.hint)));
      cb.addEventListener('change', () => { SETTINGS[row.key] = cb.checked; commit(); });
      parent.append(ctl);
      if (row.subs) {
        const holder = el('div');
        for (const sub of row.subs) {
          if (sub.type === 'check') {
            const s = el('label', 'ctl');
            s.style.marginLeft = '18px';
            const cb2 = el('input'); cb2.type = 'checkbox'; cb2.checked = !!SETTINGS[sub.key];
            SETTING_LABELS[sub.key] = uiT(sub.label);
            /* gsp: the sub-row's own dimWhen rider (cueWordsBoldInAnswers
             *  greys with its parent row under the strip master). */
            const subDim0 = sub.dimWhen ? !!SETTINGS[sub.dimWhen] : false;
            if (subDim0) { cb2.disabled = true; s.classList.add('dim'); }
            refreshers.push(() => {
              cb2.checked = !!SETTINGS[sub.key];
              const dim = sub.dimWhen ? !!SETTINGS[sub.dimWhen] : false;
              cb2.disabled = dim;
              s.classList.toggle('dim', dim);
            });
            s.append(cb2, document.createTextNode(uiT(sub.label)));
            if (sub.hint) s.append(el('span', 'hint', uiT(sub.hint)));
            cb2.addEventListener('change', () => { SETTINGS[sub.key] = cb2.checked; commit(); });
            holder.append(s);
          } else if (sub.type === 'chips') {
            const gate = sub.key === 'highlightColours'
              ? { master: 'detectHighlight', unlessAnyColour: 'highlightAnyColour' }
              : sub.key === 'shadingFills' ? { master: 'detectShading' } : { master: 'detectRedFlags' };
            addChips(holder, sub, gate);
          }
        }
        if (holder.childNodes.length) parent.append(holder);
      }
    } else if (row.type === 'radio') {
      const line = el('div', 'ctl');
      SETTING_LABELS[row.key] = uiT(row.label);
      line.append(document.createTextNode(uiT(row.label)));
      for (const [val, text] of row.options) {
        const one = el('label', 'ctl');
        one.style.display = 'inline-flex';
        one.style.alignItems = 'baseline';
        one.style.marginRight = '16px';
        const rb = el('input'); rb.type = 'radio';
        rb.name = 'w2m-' + row.key; rb.value = val; rb.checked = SETTINGS[row.key] === val;
        refreshers.push(() => { rb.checked = SETTINGS[row.key] === val; });
        one.append(rb, document.createTextNode(uiT(text)));
        rb.addEventListener('change', () => { if (rb.checked) { SETTINGS[row.key] = val; commit(); } });
        line.append(one);
      }
      /* equs (Round A, 8 Dec 2026): the radio-row HINT — generic for every
       *  radio row (the mathView affordance is its first user): one
       *  span.hint after the options, the check rows' own family. */
      if (row.hint) line.append(el('span', 'hint', uiT(row.hint)));
      parent.append(line);
    } else if (row.type === 'list') {
      addListInput(parent, row);
    } else if (row.type === 'number') {
      /* V/Round V part 5 (v4e): the main loop's first NUMBER rows (the
       * adv folds owned the idiom until now — same shape, minus their
       * 2..8 clamp: the ladder's defaults take any finite number or the
       * DEFAULT back, never a silent edit; refreshers keep the input
       * honest across the culture-swap rebuilds; SETTING_LABELS wires it
       * into the customised chip + the active-settings echo). */
      const nl = el('label', 'ctl');
      nl.append(document.createTextNode(row.label ? uiT(row.label) + ' ' : ''));
      const input = el('input'); input.type = 'number'; input.step = 'any';
      input.style.cssText = 'width:4.5em;padding:4px 8px;border:1px solid var(--line);border-radius:6px;font-size:.85rem';
      SETTING_LABELS[row.key] = uiT(row.label);
      refreshers.push(() => { input.value = String(SETTINGS[row.key]); });
      input.value = String(SETTINGS[row.key]);
      if (row.hint) nl.append(el('span', 'hint', uiT(row.hint)));
      nl.append(input);
      input.addEventListener('change', () => {
        const n = input.value === '' ? NaN : Number(input.value);
        SETTINGS[row.key] = Number.isFinite(n) ? n : DEFAULT_SETTINGS[row.key];
        input.value = String(SETTINGS[row.key]);
        commit();
      });
      parent.append(nl);
    }
    if (row.advMarking || row.advConversion) {
      const adv = el('details', 'adv');
      adv.append(el('summary', '', uiT('ui.settings.show-advanced')));
      const advBody = el('div', 'adv-body');
      adv.append(advBody);
      for (const item of (row.advMarking || row.advConversion)) {
        if (item.type === 'check') {
          const ctl = el('label', 'ctl');
          const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!SETTINGS[item.key];
          SETTING_LABELS[item.key] = uiT(item.label);
          refreshers.push(() => { cb.checked = !!SETTINGS[item.key]; });
          ctl.append(cb, document.createTextNode(uiT(item.label)));
          if (item.hint) ctl.append(el('span', 'hint', uiT(item.hint)));
          cb.addEventListener('change', () => { SETTINGS[item.key] = cb.checked; commit(); });
          advBody.append(ctl);
        } else if (item.type === 'list') addListInput(advBody, item);
        else if (item.type === 'textarea') addTextarea(advBody, item);
        else if (item.type === 'text') {
          const label = el('label', '', uiT(item.label));
          label.append(el('span', 'hint', item.hint ? uiT(item.hint) : ''));
          const input = el('input'); input.type = 'text';
          SETTING_LABELS[item.key] = uiT(item.label);
          refreshers.push(() => { input.value = SETTINGS[item.key]; });
          input.value = SETTINGS[item.key];
          input.addEventListener('change', () => { SETTINGS[item.key] = input.value.trim(); commit(); });
          advBody.append(label, input);
        } else if (item.type === 'number') {
          /* acceptpack (Round E, 9 Dec 2026): the sign belt rides THIS
           *  key alone - defaultNegativePercent shows its MAGNITUDE 0-100
           *  with the minus rendered OUTSIDE the input (the label tail),
           *  commits the NEGATIVE voice the writer ships, and takes ANY
           *  finite number (the 2..-and-up family clamp is the other
           *  number rows' own law, untouched). */
          const dnpScope = item.key === 'defaultNegativePercent';
          const label = el('label', '', uiT(item.label) + (dnpScope ? ' \u2212 ' : ' '));
          const input = el('input'); input.type = 'number';
          if (dnpScope) { input.min = '0'; input.max = '100'; input.step = 'any'; }   /* rider #4: the % family takes decimals (the standing step gap, closed) */
          else { input.min = '2'; input.max = '8'; }
          input.style.cssText = 'width:5em;padding:4px 8px;border:1px solid #d7dee6;border-radius:6px;font-size:.85rem';
          SETTING_LABELS[item.key] = uiT(item.label);
          refreshers.push(() => {
            input.value = dnpScope ? String(Math.abs(SETTINGS[item.key])) : SETTINGS[item.key];
          });
          input.value = dnpScope ? String(Math.abs(SETTINGS[item.key])) : SETTINGS[item.key];
          label.append(input);
          label.append(el('span', 'hint', item.hint ? uiT(item.hint) : ''));
          input.addEventListener('change', () => {
            if (dnpScope) {
              /* acceptpack rider #4: the magnitude lives in [0,100] - an
               *  out-of-domain or junk commit dies at the gate: the field
               *  reverts to the standing voice and writes nothing (junk
               *  previously reset to the stored default; commit() then
               *  persists the unchanged truth, a no-op on reject). */
              const n = Number(input.value);
              if (Number.isFinite(n) && n >= 0 && n <= 100)
                SETTINGS[item.key] = -Math.abs(n);
              input.value = String(Math.abs(SETTINGS[item.key]));
            } else {
              const n = parseInt(input.value, 10);
              SETTINGS[item.key] = Number.isFinite(n) && n >= 2 ? n : DEFAULT_SETTINGS[item.key];
              input.value = SETTINGS[item.key];
            }
            commit();
          });
          advBody.append(label);
        } else if (item.type === 'select') {
          const label = el('label', '', uiT(item.label) + ' ');
          const sel = el('select');
          sel.style.cssText = 'padding:4px 8px;border:1px solid #d7dee6;border-radius:6px;font-size:.85rem';
          SETTING_LABELS[item.key] = uiT(item.label);
          for (const o of item.options) sel.append(el('option', '', o));
          sel.value = SETTINGS[item.key];
          refreshers.push(() => { sel.value = SETTINGS[item.key]; });
          sel.addEventListener('change', () => { SETTINGS[item.key] = sel.value; commit(); });
          label.append(sel);
          advBody.append(label);
        }
      }
      parent.append(adv);   /* V2: the advanced folds ride INSIDE their own section's fold */
    }
  }
  const actions = el('div', 'panel-actions');
  const restore = el('button', 'settings-btn', uiT('ui.settings.restore-defaults'));
  restore.type = 'button';
  restore.addEventListener('click', () => {
    for (const k of Object.keys(SETTINGS)) delete SETTINGS[k];
    Object.assign(SETTINGS, DEFAULT_SETTINGS);
    for (const f of refreshers) f();
    commit();
  });
  actions.append(restore, customised);   /* V4: the carried chip rides beside its restore pointer \u2014 .panel-actions is the dropdown's own footer now */
  /* V4: the footer hoists OUT of every section fold \u2014 appended at the panel tail below (body.append), so no details.part-fold ever owns it */
  /* V2: the THIRD section \u2014 "Question order and grouping" moves HOME
   *  here verbatim (the per-card fold the quiet-page scope retires): one
   *  block per staged paper, data-file keyed, built by buildGroupingControls
   *  itself. renderGroupingSection owns the fill: swap, never stack. */
  const groupingInner = makePartFold('ui.grouping.summary');
  const qhost = el('div');
  qhost.id = 'settings-grouping';
  groupingInner.append(qhost);
  body.append(actions);   /* V4 (A-repair, 4 Dec): the footer rides the panel tail \u2014 the restore pointer +
     the carried chip land OUTSIDE every part-fold, exactly where the leg pins them */
  syncCustomised();
  renderGroupingSection();
  if (!wrap.hidden) positionSettingsMenu();   /* V4: an open dropdown re-anchors under its own trigger after its own rebuild (the setUiLang route) */
  syncSettingsTrigger();   /* V4: the bar trigger's aria face stays in step with every build */
}

/* ========== V/Round V part 2 (v4, 3 Dec): the sticky app bar family ========
 * The page-level chrome. buildAppBar mounts the sticky header as main's
 * first child (wireUi, BEFORE buildSettingsPanel, so the panel can parent
 * itself into the bar at its own build tail) and re-builds on every
 * setUiLang (registered after the btt chrome). The row order is the
 * author's own: brand, Settings, the adopted language picker, About &
 * License, Help & FAQ, and Donate LAST, accent-tinted. The ONE #settings
 * panel is the Settings dropdown's content: a DIV born hidden, parented
 * to the bar so the bar's own focusout rule sees the menu inside the bar
 * subtree, its geometry set per-open by positionSettingsMenu (ONE logical
 * inset for both flows, zero [dir=rtl] mirror lines). About + Help ride
 * native <dialog> through openBarOverlay: lazily built when absent (the
 * self-test surface mounts #about only through that route), Esc + the
 * backdrop click close them, focus returns to the opener (__opener). The
 * global close rules (wireAppBarGlobalRules, once-flagged) close the
 * dropdown on an outside pointer, Esc, focus leaving the bar subtree, the
 * trigger's re-toggle, or another bar popup opening (the language
 * select's own native dropdown included \u2014 the single-pick family);
 * Alt+S toggles it, inert over text entry and open dialogs alike. Pure
 * chrome everywhere: no export path, no SETTINGS writer, no localStorage.
 * ========================================================================== */
let APP_BAR_RULES_WIRED = false;

/** V4: the trigger's aria face never drifts from the panel's hidden state
 *  \u2014 every build (buildSettingsPanel's tail) and every open/close route
 *  lands here, so re-toggles and rebuilds desync nothing. */
function syncSettingsTrigger() {
  const trig = document.getElementById('bar-settings');
  const panel = document.getElementById('settings');
  if (!trig || !panel) return;
  trig.setAttribute('aria-expanded', String(!panel.hidden));
}

/** V4: the dropdown's per-open geometry \u2014 inline-start pins the menu under
 *  its own trigger by ONE logical property (dir=rtl reads the mirrored
 *  side from the same rule: no second geometry, no mirror line; the sheet
 *  rule carries no physical side either), and the live max-height ties the
 *  open box to the window minus the bar and its gap, so a tall menu
 *  scrolls INTERNALLY, never the page. */
function positionSettingsMenu() {
  const panel = document.getElementById('settings');
  const trig = document.getElementById('bar-settings');
  const bar = document.getElementById('app-bar');
  if (!panel || !trig || !bar || panel.hidden) return;
  const tr = trig.getBoundingClientRect();
  const br = bar.getBoundingClientRect();
  const rtl = document.documentElement.getAttribute('dir') === 'rtl';
  panel.style.insetInlineStart = (rtl ? br.right - tr.right : tr.left - br.left) + 'px';
  panel.style.maxHeight = (window.innerHeight - (br.height + 24)) + 'px';
}

/** V4: the open route \u2014 unhide, re-anchor, sync, then park focus ON the
 *  trigger itself: the bar's focusout rule needs the focus inside the bar
 *  subtree, so the dropzone taking focus right after a real open measures
 *  as the close it genuinely is. */
function openSettingsMenu() {
  const panel = document.getElementById('settings');
  const trig = document.getElementById('bar-settings');
  if (!panel || !trig) return;
  closeViewMenu();   /* acceptpack: the bar's single-popup law, both directions */
  panel.hidden = false;
  positionSettingsMenu();
  syncSettingsTrigger();
  trig.focus();
}

/** V4: the close route \u2014 every managed closer lands here, so the hidden
 *  state and the trigger aria move as one. */
function closeSettingsMenu() {
  const panel = document.getElementById('settings');
  if (!panel || panel.hidden) return;
  panel.hidden = true;
  syncSettingsTrigger();
}

/** V4: the trigger's own toggle \u2014 one control: a closed menu opens, an
 *  open one closes (the re-toggle is a close, never a re-anchor). */
function toggleSettingsMenu() {
  const panel = document.getElementById('settings');
  if (!panel) return;
  if (panel.hidden) openSettingsMenu();
  else closeSettingsMenu();
}

/** acceptpack (Round E, 9 Dec 2026): the view-menu trio - the same
 *  open/close/toggle discipline the settings dropdown owns, with the two
 *  this popup's own laws added: the open parks focus INTO the
 *  REMEMBERED chip (rider #1: the in-menu focus slot remembered across
 *  opens + rebuilds - birth = the first chip; the noise checklist is a
 *  real keyboard list, never a focus trap next to the trigger), and
 *  every close RESTORES focus to the
 *  button (the help-dialog focus laws). The bar's single-popup law holds
 *  in both directions: the view open retires an open settings menu and
 *  an open view menu steps aside for the settings open. View state is
 *  the module's alone - nothing here ever reads or writes storage. */
/* acceptpack rider #1 (9 Dec): the remembered in-menu focus slot - the
 * chips' focus listeners record their index; every open (and every bar
 * rebuild while open) parks focus back there. Birth = the first chip. */
let viewFocusIdx = 0;
function syncViewTrigger() {
  const btn = document.getElementById('bar-view');
  const menu = document.getElementById('view-menu');
  if (!btn) return;
  btn.setAttribute('aria-expanded', String(!!menu && !menu.hidden));
}

function openViewMenu() {
  const menu = document.getElementById('view-menu');
  const btn = document.getElementById('bar-view');
  if (!menu || !btn) return;
  closeSettingsMenu();   /* the bar's single-popup law, both directions */
  menu.hidden = false;
  syncViewTrigger();
  const boxes = menu.querySelectorAll('input[type="checkbox"]');
  const box = boxes[Math.min(viewFocusIdx, boxes.length - 1)];
  if (box) box.focus();   /* rider #1: the REMEMBERED chip - birth = the first */
}

function closeViewMenu() {
  const menu = document.getElementById('view-menu');
  const btn = document.getElementById('bar-view');
  if (!menu || menu.hidden) return;
  menu.hidden = true;
  syncViewTrigger();
  if (btn) btn.focus();   /* focus restore: every close lands back on the trigger */
}

function toggleViewMenu() {
  const menu = document.getElementById('view-menu');
  if (!menu) return;
  if (menu.hidden) openViewMenu();
  else closeViewMenu();
}

/** B/auditfaq (9 Dec 2026): the #help dialog becomes THE CATEGORIZED +
 *  SEARCHABLE FAQ - seven born-open per-locale section folds over the
 *  real workflow, three question/answer pairs each, every byte
 *  uiT-composed inside the round's own i18n universe (zero hardcoded
 *  copy here; the superseded five-paragraph help.body set is GONE from
 *  the dictionary - its census move enumerated at the B1 cut).
 *  freshHelpDialog composes the surface; buildHelpDialog stays the
 *  lazy-once gate; the client-side search runs over the composed
 *  per-locale question + answer text, case-insensitive, never over key
 *  names, and the round's own no-results line rides the total miss. */
function freshHelpDialog() {
  const wrap = el('dialog');
  wrap.id = 'help';
  wrap.append(el('h2', '', uiT('ui.help.label')));
  const search = el('input');
  search.type = 'search';
  search.setAttribute('placeholder', uiT('help.faq.search-hint'));
  search.setAttribute('aria-label', uiT('help.faq.search-hint'));
  search.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin:2px 0 8px;padding:6px 10px;border:1px solid var(--line);border-radius:6px;font-size:.9rem';
  search.value = FAQ_SEARCH;
  search.addEventListener('input', () => { FAQ_SEARCH = search.value; applyFaqFilter(wrap); });
  wrap.append(search);
  for (let s = 1; s <= 7; s++) {
    const det = el('details', 'adv');
    det.open = true;   /* born open - the whole FAQ stands readable at first sight; a section hides only while a live search says so */
    const sum = el('summary');
    sum.textContent = uiT('help.faq.s' + s);
    det.append(sum);
    for (let p = 1; p <= 3; p++) {
      det.append(el('p', '', uiT('help.faq.s' + s + '.q' + p)));
      det.append(el('p', '', uiT('help.faq.s' + s + '.a' + p)));
    }
    wrap.append(det);
  }
  const none = el('p', 'note', uiT('help.faq.no-results'));
  none.hidden = true;
  wrap.append(none);
  const close = el('button', 'svbtn', uiT('about.close'));
  close.type = 'button';
  close.addEventListener('click', () => { barDialogShut(wrap); });
  wrap.append(close);
  applyFaqFilter(wrap);   /* the held search state re-applies to every fresh mount - a locale switch re-measures the same needle against the new culture */
  return wrap;
}

/** B/auditfaq: the client-side search filter - case-insensitive
 *  substring over the composed question + answer text; a fold stays
 *  visible while any of its six paragraphs holds the needle, and the
 *  no-results line shows exactly while a needle is set and nothing
 *  matches (never on the empty search - the full view is the default). */
function applyFaqFilter(dlg) {
  dlg = dlg || document.getElementById('help');
  if (!dlg) return;
  const input = dlg.querySelector(':scope > input');
  const needle = (input ? input.value : '').toLowerCase();
  let visible = 0;
  for (const det of Array.from(dlg.querySelectorAll(':scope > details.adv'))) {
    const hit = !needle || Array.from(det.querySelectorAll(':scope > p'))
      .some((p) => p.textContent.toLowerCase().includes(needle));
    det.hidden = !hit;
    if (hit) visible++;
  }
  const none = dlg.querySelector(':scope > p.note');
  if (none) none.hidden = !needle || visible > 0;
}

/** B/auditfaq: the lazy-once gate - the bar route and the locale
 *  re-mount both build through freshHelpDialog; the setUiLang routes
 *  never stack it (one id, one node). */
function buildHelpDialog() {
  let wrap = document.getElementById('help');
  if (wrap) return wrap;
  wrap = freshHelpDialog();
  document.body.append(wrap);
  wireDialogChrome(wrap);
  return wrap;
}

/** V4: the overlay shut route \u2014 one close gate; the 'close' listener
 *  (wireDialogChrome) returns focus to the opener. */
function barDialogShut(dlg) {
  /* V4 (D2, 4 Dec): the sync restore comes AFTER close() \u2014 while a modal
     dialog is open the rest of the document is inert, and an inert element
     is not a focusable area, so restoring BEFORE close() would be a silent
     no-op and focus would fall to <body>. close() flips dlg.open false
     synchronously, the document un-inerts, and the restore lands in the
     same tick \u2014 the zero close-event-dependence route. The close-listener restore
     (wireDialogChrome) stays as the belt: idempotent, and it covers any
     route that shuts without this gate (the native Esc in a focused window). */
  const op = dlg && dlg.__opener;
  if (dlg && dlg.open) dlg.close();
  if (op && typeof op.focus === 'function') op.focus();
}

/** V4: the two dialogs' shared chrome \u2014 Esc closes only the TOP overlay
 *  (the native cancel lands on the same close), a click outside the
 *  dialog rect (the backdrop \u2014 the suite's zero-coordinate synthetic
 *  click included) closes it, and the 'close' event hands focus back to
 *  the bar item that opened it (__opener), so a keyboard user never
 *  falls to <body> after a close. */
function wireDialogChrome(dlg) {
  if (!dlg || dlg.__barChrome) return;
  dlg.__barChrome = true;
  dlg.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    const open = document.querySelectorAll('dialog[open]');
    if (open[open.length - 1] !== dlg) return;
    ev.preventDefault();
    barDialogShut(dlg);
  });
  dlg.addEventListener('click', (ev) => {
    const rect = dlg.getBoundingClientRect();
    if (ev.clientX < rect.left || ev.clientX > rect.right ||
        ev.clientY < rect.top || ev.clientY > rect.bottom) barDialogShut(dlg);
  });
  dlg.addEventListener('close', () => {
    const op = dlg.__opener;
    if (op && typeof op.focus === 'function') op.focus();   /* the explicit __opener restore */
  });
}

/** V4: the bar's ONE overlay route \u2014 lazily builds the surface when
 *  absent (13-about-panel's own tail gate is normal-mode, so on the
 *  self-test page #about mounts only through this route; #help likewise),
 *  records the opener for the close-time focus restore, shows it modally. */
function openBarOverlay(id, buildFn, opener) {
  let dlg = document.getElementById(id);
  if (!dlg && typeof buildFn === 'function') dlg = buildFn();
  if (!dlg || typeof dlg.showModal !== 'function') return;
  dlg.__opener = opener || null;
  dlg.showModal();
}

/* \u2550\u2550 V/Round V part 6 (v5, 5 Dec): the workspace broom \u2014 clear
 *  every held paper in two clicks, never an accident \u2550\u2550
 *  ONE bar-family item (the v5 slot the bar\u2019s own v4 manifest order
 *  left open between Help and Donate, Donate still LAST) carries the
 *  broom pictograph, named at every tier by its aria-label belt (the
 *  Donate-anchor precedent: icon-only, no .lbl span, so no tier needs a
 *  new hiding line and the row keeps its one-line law). The disarm
 *  protocol: click-1 ARMS \u2014 the armed look plus ONE non-blocking
 *  status toast (role=status, fixed, pointer-events none, never a
 *  dialog) states the rule \u2014 click-2 within 4 seconds CLEARS; a click
 *  after the window has lapsed is a FRESH click-1 (expiry re-arms,
 *  never clears). The clear sweeps every file-keyed session store row
 *  by the onResetPaper family list (the six file#qid maps, then the
 *  file-keyed QUESTION_ORDER / PAPER_GROUPING / GROUPING_USER_OFF /
 *  ALLOW_ANYWAY / EDITING_ON rows and the PAPER_BLOBS rows \u2014 their
 *  object URLs released exactly the rebuild idiom\u2019s own revoke, applied
 *  to the rows that leave), empties FILES/PAPERS and re-renders, so the
 *  page returns to its papers surface (#cards empty, the standing
 *  dropzone untouched, the grouping host on its own empty hint). An
 *  empty workspace never arms (no paper, no toast \u2014 never a false
 *  alarm). Session-only like every sweep here: the .docx files on disk
 *  are never touched. */
const BROOM_DISARM_MS = 4000;
let broomArmedAt = 0;
let appToastEl = null;
/** v5: the ONE toast host \u2014 a body-level singleton, never inside the
 *  swapped bar or #cards, so no rebuild ever stacks or adopts it. */
function appToastHost() {
  if (!appToastEl) {
    appToastEl = el('div', 'app-toast');
    appToastEl.id = 'app-toast';
    appToastEl.setAttribute('role', 'status');
    appToastEl.hidden = true;
    document.body.append(appToastEl);
  }
  return appToastEl;
}
function showAppToast() {
  const t = appToastHost();
  t.textContent = uiT('ui.broom.toast');
  t.hidden = false;
}
function dismissAppToast() {
  if (appToastEl) appToastEl.hidden = true;
}
/** v5: the armed look + the belt, re-applied at every bar rebuild (the
 *  toast line re-reads uiT, so a locale switch mid-arm restates the
 *  rule in the new language). */
function syncBroomChrome() {
  const armed = !!(broomArmedAt && (Date.now() - broomArmedAt <= BROOM_DISARM_MS));
  const b = document.getElementById('bar-broom');
  if (b) {
    b.classList.toggle('armed', armed);
    b.setAttribute('aria-pressed', armed ? 'true' : 'false');
  }
  if (armed && appToastEl && !appToastEl.hidden)
    appToastEl.textContent = uiT('ui.broom.toast');
}
/** v5: THE SWEEP \u2014 every held paper goes, its every store row with it. */
function clearAllPapers() {
  const names = PAPERS.map((e) => e.file.name);
  for (const store of [SESSION_EDITS, MANUAL_OVERRIDES, REMOVED_QUESTIONS,
    ADDED_QUESTIONS, EDITOR_MEDIA, PICTURE_REPLACEMENTS])
    for (const k of Array.from(store.keys()))
      if (names.some((n) => k.indexOf(n + '#') === 0)) store.delete(k);
  for (const urlMap of PAPER_BLOBS.values())     /* the leaving rows\u2019 URLs */
    for (const url of urlMap.values()) URL.revokeObjectURL(url);
  for (const n of names) {
    QUESTION_ORDER.delete(n);
    PAPER_GROUPING.delete(n);
    GROUPING_USER_OFF.delete(n);
    ALLOW_ANYWAY.delete(n);
    EDITING_ON.delete(n);
  }
  ALLOW_ANYWAY.delete('__combined__');          /* the combined card goes too */
  PAPER_BLOBS.clear();
  FILES.length = 0;
  PAPERS.length = 0;
  QUESTION_DRAGGING = null;
  console.log('WORKSPACE_CLEARED', JSON.stringify({ files: names.length }));
  renderAllCards();
}
/** v5: the disarm protocol \u2014 the click decision is timestamp law (the
 *  cosmetic timer only restates chrome; a missed tick can never make a
 *  stale click clear). An empty workspace never arms. */
function onBroomClick() {
  if (!PAPERS.length) return;                   /* nothing to sweep \u2014 never a false alarm */
  const now = Date.now();
  if (broomArmedAt && now - broomArmedAt <= BROOM_DISARM_MS) {
    broomArmedAt = 0;
    dismissAppToast();
    clearAllPapers();
  } else {
    broomArmedAt = now;
    showAppToast();
    const stamp = broomArmedAt;
    setTimeout(() => {                          /* the window lapses: chrome follows */
      if (broomArmedAt === stamp) {
        broomArmedAt = 0;
        dismissAppToast();
      }
      syncBroomChrome();
    }, BROOM_DISARM_MS);
  }
  syncBroomChrome();
}
/** v6 (Round VI, 5 Dec): the theme trio \u2014 light (the DEFAULT) / dark / auto.
 *  ONE session-scoped state cycles on ONE icon-only bar item (the
 *  broom/Donate precedent: bar-family button, aria-label belt as the
 *  accessible name, standing emoji pict, never an svg \u2014 the 2==2
 *  createElementNS law). The resolved theme writes ONE attribute \u2014 html
 *  data-theme \u2014 and nothing else: no re-render, no class sweep, no
 *  inline style; app.css's scoped token block does all the painting, so
 *  every export surface is untouched by construction. 'auto' resolves
 *  LIVE through the page's own matchMedia('(prefers-color-scheme:
 *  dark)'), and the ONE media listener re-resolves a system flip
 *  without a reload. No persistence seam exists in this house: the
 *  state lives in the page session alone and every load boots light
 *  (disclosed in the round report). The restatement rides the standing
 *  #app-toast singleton (role=status, never a dialog), self-hiding in
 *  ~2.2s under a text-capture guard so a later writer (the broom's own
 *  toast) is never hidden by a stale timer. */
const UI_THEME_NEXT = { light: 'dark', dark: 'auto', auto: 'light' };
let uiThemeState = 'light';
/** v6: the live resolver \u2014 the media query is read fresh on every
 *  resolve (never captured), so the self-test's stand-in seam drives
 *  the auto rung without a reload. */
function resolveUiTheme() {
  if (uiThemeState !== 'auto') return uiThemeState;
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  return (mq && mq.matches) ? 'dark' : 'light';
}
/** v6: the ONE write \u2014 the attribute alone, always applied at boot. */
function applyUiTheme() {
  document.documentElement.setAttribute('data-theme', resolveUiTheme());
}
/** v6: the accessible name restates the CURRENT state; recomposed at
 *  every bar rebuild, so a locale switch re-voices the belt. */
function themeAriaLabel() {
  return uiT('ui.theme.label', uiT('ui.theme.state.' + uiThemeState));
}
let uiThemeToastTimer = 0;
/** v6: the non-blocking restatement \u2014 the same singleton host, its
 *  own ~2.2s self-hide; the timer only hides what it showed (the
 *  text capture), so the broom's toast is never eaten. */
function showThemeToast() {
  const t = appToastHost();
  const msg = themeAriaLabel();
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(uiThemeToastTimer);
  uiThemeToastTimer = setTimeout(() => { if (t.textContent === msg) t.hidden = true; }, 2200);
}
/** v6: the cycle \u2014 one click advances the trio, the attribute
 *  follows, the belt restates and ONE toast speaks the new state. */
function onThemeClick(btn) {
  uiThemeState = UI_THEME_NEXT[uiThemeState] || 'light';
  applyUiTheme();
  if (btn) btn.setAttribute('aria-label', themeAriaLabel());
  showThemeToast();
}
/** v6: the boot + the re-bind door \u2014 idempotent: apply once, then
 *  keep ONE live 'change' listener (the old binding leaves before the
 *  new one lands; a same-object re-init is a no-op). The door exists
 *  because window.matchMedia mints a fresh object per call in
 *  Chromium (spiked live), so the self-test's stand-in drive re-binds
 *  here rather than dispatching at a boot-captured object \u2014 still
 *  one listener, still the real media at every production instant. */
let uiThemeMediaQ = null;
function initUiTheme() {
  applyUiTheme();
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (mq === uiThemeMediaQ) return;
  if (uiThemeMediaQ && typeof uiThemeMediaQ.removeEventListener === 'function')
    uiThemeMediaQ.removeEventListener('change', applyUiTheme);
  uiThemeMediaQ = mq;
  if (mq && typeof mq.addEventListener === 'function')
    mq.addEventListener('change', applyUiTheme);
}
/** V4: the sticky header \u2014 main's first child, built at boot (before its
 *  dropdown content) and on every setUiLang. Swap, never stack: the ONE
 *  #settings panel (with its live hidden state), the ONE #lang-picker and
 *  the trigger aria all carry across \u2014 the carried nodes are ADOPTED
 *  into the fresh bar before the old bar leaves the DOM \u2014 and a
 *  carried-open menu re-anchors + re-syncs after the swap. Every label
 *  re-renders at the current locale (the brand rides the round's own
 *  shell.brand mint; the About item re-uses the existing about.toggle; the
 *  Donate anchor is named at every tier by its aria-label). */
function buildAppBar() {
  const mainEl = document.querySelector('main');
  if (!mainEl) return;
  const settings = document.getElementById('settings');   /* adopted below \u2014 swap, never stack */
  const openCarried = !!(settings && !settings.hidden);
  const viewCarried = !!(document.getElementById('view-menu') &&
    !document.getElementById('view-menu').hidden);   /* acceptpack riders: the checklist popup carries its open state through the rebuild too */
  const picker = document.getElementById('lang-picker');
  const oldBar = document.getElementById('app-bar');
  const bar = el('header');
  bar.id = 'app-bar';
  const row = el('div', 'bar-row');
  const brandEl = el('span', '', uiT('shell.brand'));
  brandEl.id = 'bar-brand';
  row.append(brandEl);
  const trig = el('button', 'bar-item');
  trig.id = 'bar-settings';
  trig.type = 'button';
  trig.setAttribute('aria-haspopup', 'true');
  trig.setAttribute('aria-expanded', 'false');
  trig.append(el('span', 'pic', '\u2699\uFE0F'));
  trig.append(el('span', 'lbl', uiT('ui.settings.label')));
  trig.append(el('span', 'caret', '\u25BE'));
  trig.addEventListener('click', () => { toggleSettingsMenu(); });
  row.append(trig);
  const langSlot = el('div', 'bar-lang');
  langSlot.id = 'bar-lang';
  /* V4 design-parity (4 Dec, user-ruled): the language item gains the
   *  mock\u2019s globe pictograph beside the picker\u2019s OWN static label \u2014 the ONE
   *  #lang-picker wrapper ships the <label data-i18n="shell.lang.label">
   *  markup in word-to-moodle.html, rendered per-locale by the standing
   *  data-i18n hydration, so the visible label needs nothing new here:
   *  zero mints, zero added spans, and the census and the key-set freeze
   *  hold their measured values. The ONE adopted wrapper and its select
   *  stay the SAME nodes (never cloned); the globe line was the v4-parity
   *  presentation \u2014 the R4 rider right below belts the select's name. */
  langSlot.append(el('span', 'pic', '\uD83C\uDF10'));
  if (picker) langSlot.append(picker);   /* the ONE picker node moves, never clones */
  if (picker) {
    const pickSelEl = picker.querySelector('select');
    /* V4 (R4, user-ruled): the select's accessible-name belt -- the
     *  Donate-anchor precedent (the anchor is named at every tier by its
     *  aria-label): the label WORD joins the 900px .lbl tier with its
     *  siblings, so the name rides the EXISTING shell.lang.label key,
     *  per-locale; buildAppBar re-runs on every setUiLang AFTER the
     *  data-i18n-aria-label hydration (00-i18n setUiLang: hydrate, then
     *  the rerenderer walk), so the belt wins deterministically at every
     *  tier and locale. ZERO new i18n keys, zero [dir] mirror lines. */
    if (pickSelEl) pickSelEl.setAttribute('aria-label', uiT('shell.lang.label'));
  }
  row.append(langSlot);
  const aboutBtn = el('button', 'bar-item');
  aboutBtn.id = 'bar-about';
  aboutBtn.type = 'button';
  aboutBtn.append(el('span', 'pic', '\u2139\uFE0F'));
  aboutBtn.append(el('span', 'lbl', uiT('about.toggle')));
  aboutBtn.addEventListener('click', () => { openBarOverlay('about', buildAboutPanel, aboutBtn); });
  row.append(aboutBtn);
  const helpBtn = el('button', 'bar-item');
  helpBtn.id = 'bar-help';
  helpBtn.type = 'button';
  helpBtn.append(el('span', 'pic', '\u2753'));   /* V4 design-parity: the mock\u2019s natively-coloured mark, not a bare ASCII question */
  helpBtn.append(el('span', 'lbl', uiT('ui.help.label')));
  helpBtn.addEventListener('click', () => {
    /* B/auditfaq: the RESET-ON-OPEN law - the search state clears
       BEFORE the modal opens, so a reopened dialog never shows a stale
       filtered view; the live input follows the state and the fresh
       view re-filters (the reset-on-open is the ONE state-clearing
       route: the locale re-mount re-applies the held state verbatim). */
    FAQ_SEARCH = '';
    openBarOverlay('help', buildHelpDialog, helpBtn);
    const dlg = document.getElementById('help');
    if (dlg) {
      const inp = dlg.querySelector(':scope > input');
      if (inp) inp.value = '';
      applyFaqFilter(dlg);
    }
  });
  row.append(helpBtn);
  /* acceptpack (Round E, 9 Dec 2026 + the same-day riders #1+#2) THE
     VIEW-MENU SEAT: the same slot between Help & FAQ and the broom
     (adjacency chain unchanged: help,
     this seat, broom, theme, Donate LAST) carries the author's noise
     checklist - ONE button.bar-item, ICON-ONLY on the broom/donate
     idiom (rider #1: no .lbl span; the name rides the aria-label +
     title pair through ui.view.bar-label, aria-expanded managed)
     opening ONE #view-menu FIELDSET popup, inline-styled on the
     #settings idiom,
     hidden at birth. Rider #1 redrew the body: the legend clips out
     of sight (AT-only, 1px + clip-path - the tree keeps it) with the
     re-minted SHORT hint visible above a FIVE-COLUMN icon-chip grid -
     every chip ONE label wrapping one clip-hidden (1px, opaque,
     clip-path) yet focusable + operable native checkbox plus one
     emoji span.pic (aria-hidden); the accessible name lives on the
     INPUT (aria-label, the uiT name) with the label's own title
     beside it; ON/OFF never by colour alone (ON = var(--okbg) field +
     var(--ok) border, OFF = transparent field + var(--line) border +
     the icon at .35 opacity); the FOCUS RING is a JS-painted
     boxShadow (the zero-css/app.css rider choice, disclosed in the
     round report) - NO transitions anywhere, so the
     prefers-reduced-motion law holds by construction; every chip
     clears the 44px target floor. FOURTEEN chips in the fixed
     VIEW_NOISE_KEYS order (rider #2's four families appended), ALL
     checked at birth (ALL-ON default = today's exact look), each in
     its OWN label: the five category rows re-voice
     the SAME ui.audit.cat.* heads the panel renders, the five standing
     family rows ride their minted ui.view.* labels, marked-manual +
     hand-edited reuse the standing ui.folds.* chip names, marked-source
     + multi-correct ride their fresh mints. Session-only VIEW state,
     never localStorage: the ONE change carrier per box owns the module
     state + one card re-render (the bar + menu never rebuild here - the
     checklist stays put, and the cosmetic ON/OFF repaint rides its own
     SECOND listener behind the carrier); every bar rebuild re-derives
     every check from VIEW_NOISE and carries the open state + the
     remembered chip focus (the openCarried idiom). View-only by
     construction: zero model bytes, zero export bytes, zero
     persistence - the reload alone forgets. */
  const auditSlot = el('div', 'bar-audit');
  auditSlot.id = 'bar-audit';
  const viewBtn = el('button', 'bar-item');
  viewBtn.id = 'bar-view';
  viewBtn.type = 'button';
  viewBtn.setAttribute('aria-label', uiT('ui.view.bar-label'));
  viewBtn.setAttribute('title', uiT('ui.view.bar-label'));
  viewBtn.setAttribute('aria-expanded', 'false');
  viewBtn.append(el('span', 'pic', '\uD83D\uDC41'));   /* rider #1: icon-only like the broom - the name rides the aria-label + title pair, never a .lbl */
  viewBtn.addEventListener('click', () => { toggleViewMenu(); });
  auditSlot.append(viewBtn);
  const viewMenu = el('fieldset');
  viewMenu.id = 'view-menu';
  viewMenu.style.cssText = 'position:absolute;top:100%;z-index:50;margin:0;max-height:calc(100vh - 76px);overflow-y:auto;width:min(360px, calc(100vw - 32px));border:1px solid var(--line);border-radius:10px;background:var(--card);box-shadow:0 8px 22px rgba(21,32,43,.16);padding:10px 14px 12px;font-size:.9rem;color:var(--ink)';
  viewMenu.hidden = true;
  const vmLegend = el('legend', '', uiT('ui.view.legend'));
  vmLegend.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;padding:0';   /* rider #1: AT-only legend - clipped from sight, never from the tree */
  viewMenu.append(vmLegend);
  const vmHint = el('span', 'hint', uiT('ui.view.hint'));
  vmHint.style.cssText = 'display:block;font-size:.78rem;color:var(--muted);margin:2px 0 8px';
  viewMenu.append(vmHint);
  const vmCat = { parse: 1, dropped: 1, flags: 1, grading: 1, source: 1 };
  const vmIcon = VIEW_NOISE_GLYPHS;   /* rider #3: the ONE glyph source - the registry beside VIEW_NOISE_KEYS */
  const vmNameOf = (key) =>
    key === 'marked-manual' ? uiT('ui.folds.marked-manual')
    : key === 'marked-source' ? uiT('ui.view.marked-source')
    : key === 'hand-edited' ? uiT('ui.folds.hand-edited')
    : key === 'multi-correct' ? uiT('ui.view.multi-correct')
    : uiT(vmCat[key] ? 'ui.audit.cat.' + key : 'ui.view.' + key);
  const VM_RING = '0 0 0 2px var(--card), 0 0 0 4px var(--ink)';   /* rider #1: a 2px card gap + the ink ring - JS-painted, the zero-css choice */
  const vmGrid = el('div');
  vmGrid.style.cssText = 'display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:2px 0 0';
  let vmIdx = 0;
  for (const key of VIEW_NOISE_KEYS) {
    const vmName = vmNameOf(key);
    const chipLab = el('label');
    chipLab.title = vmName;   /* mouse hover names the chip */
    chipLab.style.cssText = 'position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:44px;min-height:44px;margin:0;padding:4px 2px;cursor:pointer;user-select:none;border:1px solid var(--line);border-radius:8px;background:transparent';
    const cb = el('input');
    cb.type = 'checkbox';
    cb.checked = VIEW_NOISE.has(key);
    cb.setAttribute('aria-label', vmName);   /* the chip's accessible name - rider #1 took the visible label icon-only */
    cb.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0;clip-path:inset(50%);margin:0;padding:0;border:0';
    cb.addEventListener('change', () => {   /* the ONE change carrier: module state + the cards alone */
      if (cb.checked) VIEW_NOISE.add(key); else VIEW_NOISE.delete(key);
      renderAllCards();
    });
    const pic = el('span', 'pic', vmIcon[key]);
    pic.setAttribute('aria-hidden', 'true');
    pic.style.cssText = 'font-size:1.15rem;line-height:1.25;pointer-events:none';
    chipLab.append(cb, pic);
    const vmPaint = () => {   /* rider #1: ON/OFF never colour alone - border + field flip and the icon dims on OFF */
      chipLab.style.background = cb.checked ? 'var(--okbg)' : 'transparent';
      chipLab.style.borderColor = cb.checked ? 'var(--ok)' : 'var(--line)';
      pic.style.opacity = cb.checked ? '1' : '.35';
    };
    vmPaint();
    cb.addEventListener('change', () => { vmPaint(); });   /* the cosmetic repaint - pure chrome, second listener behind the ONE carrier */
    const idx = vmIdx++;
    cb.addEventListener('focus', () => {   /* the JS focus ring + the remembered slot (rider #1) */
      viewFocusIdx = idx;
      chipLab.style.boxShadow = VM_RING;
    });
    cb.addEventListener('blur', () => { chipLab.style.boxShadow = ''; });
    vmGrid.append(chipLab);
  }
  viewMenu.append(vmGrid);
  auditSlot.append(viewMenu);
  row.append(auditSlot);
  /* v5: the workspace broom \u2014 the v4 manifest\u2019s own open slot (between
   *  Help and Donate; Donate LAST keeps its law). Icon-only like the
   *  Donate anchor, named everywhere by the aria-label belt. */
  const broomBtn = el('button', 'bar-item');
  broomBtn.id = 'bar-broom';
  broomBtn.type = 'button';
  broomBtn.setAttribute('aria-label', uiT('ui.broom.label'));
  broomBtn.setAttribute('aria-pressed', 'false');
  broomBtn.append(el('span', 'pic', '\uD83E\uDDF9'));
  broomBtn.addEventListener('click', () => { onBroomClick(); });
  row.append(broomBtn);
  syncBroomChrome();
  /* v6: the theme trio \u2014 the bar's next open slot (right after the
   *  broom; Donate stays LAST). Icon-only like its neighbours: the aria
   *  belt restates the CURRENT state, recomposed at every rebuild (a
   *  locale switch re-voices it \u2014 the rerenderer re-runs buildAppBar). */
  const themeBtn = el('button', 'bar-item');
  themeBtn.id = 'bar-theme';
  themeBtn.type = 'button';
  themeBtn.setAttribute('aria-label', themeAriaLabel());
  themeBtn.append(el('span', 'pic', '\uD83C\uDF13'));
  themeBtn.addEventListener('click', () => { onThemeClick(themeBtn); });
  row.append(themeBtn);
  const donate = el('a', 'bar-item');   /* the ONE anchor: joins the house ring's a[href] family */
  donate.id = 'bar-donate';
  donate.href = 'https://ko-fi.com/markghara';
  donate.target = '_blank';
  donate.rel = 'noopener';
  donate.setAttribute('aria-label', uiT('ui.donate.label'));
  donate.append(el('span', 'pic', '\u2764'));
  row.append(donate);   /* Donate LAST \u2014 no tier ever hides it */
  bar.append(row);
  if (settings) bar.append(settings);   /* a DIRECT child: the menu belongs to the bar subtree */
  if (oldBar) oldBar.remove();
  mainEl.prepend(bar);
  /* V4 (G-repair, 4 Dec): the focus law \u2014 leaving the whole subtree
   *  toward a REAL element closes the menu. A body/null landing is
   *  inside-click residue (a click on checkbox hint text or any
   *  non-focusable label settles focus back to body) or a rebuild-time
   *  focus withdrawal \u2014 never an exit; those close paths belong to
   *  Esc, the outside pointer, the re-toggle and the other popups (the
   *  user field report: every settings interaction ate the dropdown). */
  bar.addEventListener('focusout', (ev) => {
    const vm = document.getElementById('view-menu');
    if (vm && !vm.hidden) {
      const vrt = ev.relatedTarget;
      if (!vrt || vrt === document.body || vrt === document.documentElement) return;   /* G: body/null residue \u2014 never an exit */
      if (bar.contains(vrt)) return;   /* still inside the bar or its popup */
      closeViewMenu();   /* acceptpack: the same real-exit law the settings dropdown owns */
      return;
    }
    const panel = document.getElementById('settings');
    if (!panel || panel.hidden) return;
    const rt = ev.relatedTarget;
    if (!rt || rt === document.body || rt === document.documentElement) return;   /* G: body/null residue \u2014 never an exit */
    if (bar.contains(rt)) return;   /* still inside the bar or its dropdown */
    closeSettingsMenu();
  });
  if (openCarried) positionSettingsMenu();
  /* acceptpack riders #1+#2: the checklist popup CARRIES through every
   *  bar rebuild (the openCarried idiom): a rebuild while open re-opens
   *  the fresh sheet, re-derives every check from VIEW_NOISE and parks
   *  focus back on the remembered chip - never a silent close. */
  if (viewCarried) {
    const vmCarried = document.getElementById('view-menu');
    if (vmCarried) {
      vmCarried.hidden = false;
      const vBoxes = vmCarried.querySelectorAll('input[type="checkbox"]');
      const vTarget = vBoxes[Math.min(viewFocusIdx, vBoxes.length - 1)];
      if (vTarget) vTarget.focus();
    }
  }
  syncViewTrigger();
  syncSettingsTrigger();
}

/** V4: the global close rules \u2014 wired once (the flag guards a re-run): the
 *  pointer rule keeps an inside-menu interaction, keeps an on-bar
 *  interaction EXCEPT the language select's own native popup (never two
 *  bar popups deep), and closes on any outside pointer; the key rule
 *  closes on Esc (unless a dialog owns the moment) and toggles on Alt+S,
 *  inert over text-entry surfaces and open dialogs alike. */
function wireAppBarGlobalRules() {
  if (APP_BAR_RULES_WIRED) return;
  APP_BAR_RULES_WIRED = true;
  document.addEventListener('pointerdown', (ev) => {
    const vm = document.getElementById('view-menu');
    if (vm && !vm.hidden) {
      const vt = ev.target;   /* untrusted dispatches land here the same way */
      const vbtn = document.getElementById('bar-view');
      if (vt && vm.contains(vt)) return;   /* inside the checklist: its own world */
      if (vt && vbtn && (vt === vbtn || vbtn.contains(vt))) return;   /* on the trigger: its own toggle route (click) */
      closeViewMenu();   /* acceptpack: any outside pointer closes - bar items, cards, the page */
      return;   /* the view menu owns the moment; the settings panel is hidden by its own single-popup law */
    }
    const panel = document.getElementById('settings');
    if (!panel || panel.hidden) return;
    const t = ev.target;   /* an untrusted dispatch lands here the same way */
    if (t && panel.contains(t)) return;   /* inside the dropdown: its own world */
    const bar = document.getElementById('app-bar');
    if (bar && t && bar.contains(t)) {
      const sel = document.getElementById('ui-lang-select');
      if (sel && (sel === t || sel.contains(t))) closeSettingsMenu();
      return;   /* the bar keeps everything but the language select's own popup */
    }
    closeSettingsMenu();
  });
  document.addEventListener('keydown', (ev) => {
    const anyDialog = document.querySelector('dialog[open]');
    if (ev.key === 'Escape') {
      const vm = document.getElementById('view-menu');
      if (vm && !vm.hidden) {
        if (anyDialog) return;   /* an open overlay outranks the view menu too */
        closeViewMenu();   /* acceptpack: Esc from anywhere inside the popup (it bubbles) closes + restores focus */
        return;   /* the view menu owns the moment */
      }
      const panel = document.getElementById('settings');
      if (!panel || panel.hidden) return;
      if (anyDialog) return;   /* an open overlay outranks the dropdown */
      closeSettingsMenu();
      return;
    }
    if (!ev.altKey || ev.ctrlKey || ev.metaKey || ev.key !== 's' || ev.code !== 'KeyS') return;
    if (anyDialog) return;   /* inert while an overlay is open */
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) return;   /* never a typing surface */
    ev.preventDefault();
    toggleSettingsMenu();
  });
}

/** Manual override click (D-11): toggle the clicked option within the FULL
 *  correct set (multi-answer = click several), keyed `file name#question id`
 *  in MANUAL_OVERRIDES — outside the parse, so it survives the live re-parse
 *  every settings change triggers. Empty set deletes the entry → back to
 *  automatic marking. Then one card re-render (open questions kept open). */
function onOverrideClick(fileName, paper, q, i) {
  const key = fileName + '#' + q.id;
  const current = MANUAL_OVERRIDES.has(key) ? MANUAL_OVERRIDES.get(key).slice()
    : q.options.map((o, ix) => (o.correct ? ix : -1)).filter((ix) => ix >= 0);
  const next = current.includes(i) ? current.filter((x) => x !== i)
    : current.concat([i]).sort((a, b) => a - b);
  console.log('OVERRIDE', JSON.stringify({ file: fileName, question: q.id, correct: next }));
  if (next.length) {
    MANUAL_OVERRIDES.set(key, next);
    applyManualOverrides(MANUAL_OVERRIDES, fileName, paper);
    const entry = PAPERS.find((e) => e.paper === paper);
    if (entry) rerenderPaper(entry);
  } else {
    /* K/Round K (bug caught live on merged main, 28 Nov): unticking the
     * LAST manual mark used to leave a ghost — the override entry was
     * deleted, but the model kept the manual marking, the checkbox
     * re-rendered ticked, no flag came back and the export guard stayed
     * open. The empty branch now takes the app's own revert route (the
     * ↺ handler's): a full re-parse from the dropped bytes, so the
     * question returns to its parsed state — machine marking where the
     * paper carried it, the no-correct-answer flag and the guard return —
     * and the surviving session edits and overrides replay in their order.
     * The D-11 fold note "Untick your choice to go back to automatic
     * marking" is now true for the last tick too. */
    MANUAL_OVERRIDES.delete(key);
    reparseAll();
  }
}

/** D-17: “Choose a replacement picture” — one shared hidden file input
 *  (accepts PNG/JPEG/GIF/WebP); the click target is remembered, then the
 *  picked bytes are sniffed, stored in PICTURE_REPLACEMENTS (session-only)
 *  and re-applied through a full re-parse + re-render. Anything the sniff
 *  rejects surfaces as a visible note — never silently swallowed. */
function onChoosePicture(fileName, mediaName, btn) {
  if (!onChoosePicture.input) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/gif,image/webp';
    input.style.display = 'none';
    document.body.append(input);
    input.addEventListener('change', onReplacementPicked);
    onChoosePicture.input = input;
  }
  onChoosePicture.target = { fileName, mediaName, btn };   // singleton target
  onChoosePicture.input.value = '';
  onChoosePicture.input.click();
}

async function onReplacementPicked(ev) {
  const target = onChoosePicture.target || {};
  const file = ev.target.files && ev.target.files[0];
  if (!target.fileName || !file) return;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = sniffImageType(bytes);
    if (!ext) {
      flashPickNote(target.btn, uiT('ui.picknote.replace-reject', file.name));
      return;
    }
    PICTURE_REPLACEMENTS.set(target.fileName + '#' + target.mediaName,
      { chosenName: file.name, ext, base64: bytesToBase64(bytes) });
    console.log('PICTURE_REPLACED', JSON.stringify({
      file: target.fileName, media: target.mediaName, chosen: file.name, type: ext }));
    await reparseAll();   // model rewrite + blobs + cards — the epoch guard makes races safe
  } catch (err) {
    console.error('PICTURE_REPLACE_FAILED', target.fileName, target.mediaName, err);
    flashPickNote(target.btn, uiT('ui.picknote.unreadable'));
  }
}

/** Visible-but-transient pick feedback (D-17): an inline note near the button,
 *  self-removing; survives nothing (the map stores only accepted picks). */
function flashPickNote(btn, msg) {
  const host = (btn && btn.closest && btn.closest('.body')) || $('#cards') || document.body;
  const n = el('div', 'note', uiT('ui.picknote.prefix') + msg);
  host.append(n);
  setTimeout(() => n.remove(), 12000);
}

/** allread (Round G, 10 Dec 2026) - SEAT 4.
 *  The option rows become the third insert surface beside the question
 *  stem and the grader answer; every other role stays closed. The
 *  predicate accepts exactly the roles the editor binding seats on a
 *  region:
 *  edrole / bindEditable */
function pictureRegionsAccept(edrole) {
  return edrole === 'stem' || edrole === 'grader' || edrole === 'option';
}

/** J/F4: “Insert picture” — the caret region's own picker (the F4 surfaces:
 *  the question stem and the SA/essay answer). The hidden input accepts
 *  image/*; the sniff still gates the four formats Moodle renders, so an
 *  honest note — never silent — rejects anything else. One deterministic
 *  rule tells INSERT from REPLACE before any DOM move: the selection
 *  spanning exactly one of the region's pictures, or a region that holds
 *  exactly one picture, targets THAT picture — the pick reuses its media
 *  name (bytes and preview swap; file name, position and reference never
 *  move). Anything else INSERTS a fresh collision-checked picture at the
 *  caret. An unsupported EMF/WMF placeholder stays D-17's job (that swap
 *  must rename .emf → .png to render), so the pick points the user at the
 *  in-slot button instead of silently producing a mismatched name. */
function onInsertPicture(paper, q, btn) {
  const active = document.activeElement;
  const region = (active && active.dataset &&
    active.dataset.edfile === paper.fileName && active.dataset.edqid === q.id &&
    pictureRegionsAccept(active.dataset.edrole)) ? active : null;
  if (!region) {
    flashPickNote(btn, uiT('ui.picknote.no-region'));
    return;
  }
  if (!onInsertPicture.input) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    document.body.append(input);
    input.addEventListener('change', onInsertPicked);
    onInsertPicture.input = input;
  }
  onInsertPicture.target = { paper, q, region, btn };   // singleton target
  onInsertPicture.input.value = '';
  onInsertPicture.input.click();
}

async function onInsertPicked(ev) {
  const t = onInsertPicture.target || {};
  const file = ev.target.files && ev.target.files[0];
  if (!t.paper || !file) return;
  const { paper, q, region, btn } = t;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = sniffImageType(bytes);
    if (!ext) {
      flashPickNote(btn, uiT('ui.picknote.insert-reject', file.name));
      return;
    }
    const base64 = bytesToBase64(bytes);
    const dataUrl = 'data:image/' + (ext === 'jpg' ? 'jpeg' : ext) + ';base64,' + base64;
    const blobMap = region.w2mBlobMap || PAPER_BLOBS.get(paper.fileName) || new Map();
    const rev = new Map();
    for (const [nm, url] of blobMap.entries()) rev.set(url, nm);
    const imgs = Array.from(region.querySelectorAll('img'));
    const known = imgs.filter((im) => rev.has(im.getAttribute('src') || ''));
    /* (1) the selection names the picture the user covered themselves */
    let selKnown = [];
    try {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && region.contains(sel.anchorNode)) {
        const r = sel.getRangeAt(0);
        selKnown = known.filter((im) => r.intersectsNode(im));
      }
    } catch (e) { selKnown = []; }
    let name = null, replace = false, targetImg = null;
    if (selKnown.length === 1) {
      name = rev.get(selKnown[0].getAttribute('src')); replace = true; targetImg = selKnown[0];
    } else if (known.length === 1 && imgs.length === 1) {
      name = rev.get(known[0].getAttribute('src')); replace = true; targetImg = known[0];
    } else if (known.length === 0 && imgs.length === 0 &&
               region.querySelectorAll('.emf-note[data-pict]').length) {
      const nm = region.querySelector('.emf-note[data-pict]').dataset.pict;
      flashPickNote(btn, uiT('ui.picknote.emf-redirect', nm));
      return;
    }
    if (replace) {
      /* Reuse the media name: the reference bytes never move, only the
       * picture's own bytes (and the live preview) swap. */
      EDITOR_MEDIA.set(paper.fileName + '#' + q.id + '#' + name, { ext, base64, insert: false });
      if (!q.files) q.files = [];
      const idx = q.files.findIndex((f) => f.name === name);
      if (idx >= 0) q.files[idx] = Object.assign({}, q.files[idx], { ext, supported: true, base64 });
      else q.files.push({ name, ext, supported: true, base64 });
      blobMap.set(name, dataUrl);
      targetImg.setAttribute('src', dataUrl);   // instant visual swap
      console.log('PICTURE_REPLACED_EDITOR', JSON.stringify({
        file: paper.fileName, question: q.id, media: name, chosen: file.name, type: ext }));
      scheduleRerender(paper);   // chip + audit visibility (D-17: never silent)
    } else {
      /* INSERT: fresh collision-checked name; the data: URL lands in this
       *  region's own blob map so the blur capture inverts it through the
       *  same @@PLUGINFILE@@ seam, and the bytes ride EDITOR_MEDIA — the
       *  capture attaches them to the live model (attachEditorMediaLive)
       *  and a re-parse re-attaches them onto the surviving ref. */
      const taken = new Set();
      for (const qq of paper.questions) for (const f of (qq.files || [])) taken.add(f.name);
      for (const k of EDITOR_MEDIA.keys()) {
        const h1 = k.indexOf('#');
        const h2 = k.indexOf('#', h1 + 1);
        if (h1 >= 0 && h2 > 0 && k.slice(0, h1) === paper.fileName) taken.add(k.slice(h2 + 1));
      }
      name = insertMediaName(file.name, ext, taken);
      blobMap.set(name, dataUrl);
      EDITOR_MEDIA.set(paper.fileName + '#' + q.id + '#' + name, { ext, base64, insert: true });
      document.execCommand('insertImage', false, dataUrl);
      region.dataset.dirty = '1';   // the blur capture writes the ref into the model
      console.log('PICTURE_INSERTED', JSON.stringify({
        file: paper.fileName, question: q.id, media: name, chosen: file.name, type: ext }));
    }
  } catch (err) {
    console.error('PICTURE_INSERT_FAILED', paper.fileName, q.id, err);
    flashPickNote(btn, uiT('ui.picknote.unreadable'));
  }
}

/** Guard / plain-English flag codes (D-11 export guard; K/Round K adds the
 *  essay-side missing-model-answer). */
function plainFlag(code) {
  return { 'no-correct-answer': uiT('ui.flags.no-marked-answer'),
           'marking-conflict': uiT('ui.flags.styles-disagree'),
           'missing-model-answer': uiT('ui.flags.no-model-answer') }[code] || code;
}

/** Re-render ONE paper card in place (override clicks, allow-anyway ticks).
 *  Keeps the fold-state of open questions so the click feels instant. */
function rerenderPaper(entry) {
  if (!entry.cardEl) return;
  /* accfix (Round C, 8 Dec 2026) TYPING-IS-TRUTH: while a source-panel
   *  textarea of this card is FOCUSED, the rebuild defers - the author's
   *  in-flight typing is the truth; the same node, its value and its
   *  caret must survive every scheduled rebuild the debounced live
   *  applies fire (every apply schedules one rerender). The pending flag
   *  rides the entry; the panel's focusout handler recomposes the card
   *  at the first unfocused moment. Only SOURCE-panel textareas defer
   *  (the raw-bytes surface the accfix item-4 mandate owns) - every
   *  other rebuild path is untouched. Any rebuild that runs clears the
   *  flag, so no stale deferral ever survives. */
  const typing = document.activeElement;
  if (typing && typing.tagName === 'TEXTAREA' && entry.cardEl.contains(typing) &&
      typing.closest && typing.closest('.srcpanel')) {
    entry.recomposeAfterFocus = true;
    return;
  }
  entry.recomposeAfterFocus = false;
  const openIds = new Set(Array.from(entry.cardEl.querySelectorAll('details.q[open]'))
    .map((d) => d.dataset.qid));
  entry.cardEl = renderPaperCard(null, entry.paper, null,
    { reopen: openIds, replaceCard: entry.cardEl });
  renderGroupingSection();   /* V2: a grouping click re-renders one card \u2014 its own QOG block must restate too (swap, never stack) */
}

/** D-19 fold-retention fix (verifier find, 25 Nov): the reopen pipeline has
 *  two shapes — reparseAll hands each rebuilt PAPERS entry a Set of open
 *  question ids, while a live card's opens are read straight from the DOM.
 *  The previous inline capture gated on `open.length`, which is undefined
 *  for a Set, so every settings-driven re-parse (the Math preview toggle,
 *  any marking change, re-drops) silently dropped the user's open folds and
 *  collapsed all cards — the flagged auto-open went with it, since it only
 *  fires on the fresh-parse rule. (The earlier “user-close survives a
 *  settings re-parse” checks passed vacuously against the collapse.) One
 *  helper, both shapes, one array. */
function entryOpenIds(entry) {
  if (entry.cardEl)
    return Array.from(entry.cardEl.querySelectorAll('details.q[open]'), (d) => d.dataset.qid);
  return Array.from(entry.reopen || []);   // reparseAll's Set — or [] on fresh drops
}

/** Re-render every card + the combined card (no re-parse). */
function renderAllCards() {
  const host = $('#cards');
  const reopenMap = new Map();
  for (const entry of PAPERS) {
    const open = entryOpenIds(entry);
    if (open.length) reopenMap.set(entry, new Set(open));
  }
  host.textContent = '';
  for (const entry of PAPERS) {
    if (entry.error) { renderPaperCard(host, entry.file.name, entry.error); continue; }
    /* D-18: `fresh` = this card has NEVER rendered (drop/reload) — the
     * initial render opens flagged folds and scrolls to the first flagged
     * one. User-driven re-renders (settings change, override ticks,
     * allow-anyway) always come through with rendered cards and carry the
     * user's own open/closed state instead. */
    const fresh = !!entry.freshParse && !entry.cardEl;
    entry.cardEl = renderPaperCard(host, entry.paper, null, { reopen: reopenMap.get(entry), fresh });
    entry.freshParse = false;
    entry.reopen = null;
  }
  renderCombinedCard(host);
  syncAboutChrome();   /* F2b (29 Nov): D5 for page chrome — #about never shows while any card is in student view */
  renderGroupingSection();   /* V2: the QOG home restates its blocks after every full render \u2014 the panel owns the only details.qgroup left */
}

/** acceptpack (Round E, 9 Dec 2026) THE CUE-WORDS LIVE FIX, compose-on-replay.
 *  The author's 9 Dec evidence: both settings routes committed (the box
 *  change + the 300ms typed-list debounce) yet ZERO cue bolds reached an
 *  edited region's model, card or export - even after a full reset +
 *  re-parse. The root (this round's own live probe, the a2 seat): the
 *  deliberate edit-honesty law - applySessionEdits replays every edited
 *  region's STORED bytes verbatim over the freshly parsed model - sits
 *  AFTER the parse's own cue composition, so every edited stem, answer or
 *  option text erased the just-composed markers before the finalise
 *  resolve could see them. The fix mirrors the parse's own composition
 *  over EXACTLY the replay-erased regions: markCueWordsOnLine +
 *  resolveCueMarkers re-compose with the parser's own gates (the cue box
 *  inside the matcher; the answers switch for option texts; no-marker
 *  input resolves to itself), so an edited region now carries its cue
 *  bold exactly like an unedited one. The quiet worlds are byte-held:
 *  cue OFF or no listed word = an identity chain (the matcher's own
 *  switch law + the resolve's marker-free identity), so the standing
 *  golden pins hold through the fix. Author additions ride their own
 *  capture bytes and stay untouched (the same scope the replay erases -
 *  e.stem, e.grader, e.optTexts - nothing more). The const is the row
 *  gate: every acceptpack/cue leg reads its typeof, so a stale served
 *  bundle reads the same red the pre-build tree does. */
const CUE_REAPPLY = 'acceptpack/live-cue-bridge: after applySessionEdits replays the author bytes over the parsed model, the same 05/09 cue factories re-compose the replay-erased regions (stem, grader answer, option texts) so the cue family reaches an edited region exactly like an unedited one - live-first proven at the a2 seat on the round\'s own day servers, 9 Dec 2026.';
function reapplyCueToEdits(store, fileName, paper) {
  for (const [key, e] of (store.entries ? store.entries() : [])) {
    const hash = key.indexOf('#');
    if (hash < 0 || key.slice(0, hash) !== fileName || !e) continue;
    const q = paper.questions.find((x) => x.id === key.slice(hash + 1));
    if (!q) continue;
    if (typeof e.stem === 'string')
      q.html = resolveCueMarkers(markCueWordsOnLine(q.html));
    if (typeof e.grader === 'string' && q.type !== 'multichoice')
      q.graderInfo = resolveCueMarkers(markCueWordsOnLine(q.graderInfo));
    if (q.type === 'multichoice' && e.optTexts) {
      (q.options || []).forEach((o) => {
        if (o.origIdx != null && typeof e.optTexts[o.origIdx] === 'string')
          o.html = resolveCueMarkers(markCueWordsOnLine(o.html),
            !!SETTINGS.cueWordsBoldInAnswers);
      });
    }
  }
}

/** Live re-parse (D-11): parse every held file from the CURRENT settings,
 *  re-apply manual overrides, rebuild the preview blobs, re-render. Called by
 *  every settings change and every drop. Re-entrancy guard (verifier advisory,
 *  23 Nov): each run takes an epoch; a settings change landing while an unzip/
 *  parse await is in flight supersedes this run, which stops BEFORE touching
 *  PAPERS — the newer run owns the rebuild, so cards can never render from a
 *  mixed half-execution. */
let REPARSE_EPOCH = 0;
async function reparseAll() {
  const epoch = ++REPARSE_EPOCH;
  const keepOpen = new Map();        // file name → Set(open question ids)
  for (const entry of PAPERS) {
    if (entry.cardEl) keepOpen.set(entry.file.name, new Set(
      Array.from(entry.cardEl.querySelectorAll('details.q[open]')).map((d) => d.dataset.qid)));
  }
  PAPERS.length = 0;
  for (const file of FILES) {
    let paper = null; let failed = null;
    try {
      paper = await parseDocx(file);
    } catch (err) {
      console.error('PARSE_FAILED', file.name, err);
      failed = err && err.message ? err.message : String(err);
    }
    if (epoch !== REPARSE_EPOCH) return;   // superseded — the newer run renders
    if (failed) {
      PAPERS.push({ file, paper: null, error: failed,
        reopen: keepOpen.get(file.name) || [] });
      continue;
    }
    window.__lastPaper = paper;   // local debugging/evidence hook (no I/O)
    applyPictureReplacements(PICTURE_REPLACEMENTS, file.name, paper);   // D-17: swaps re-applied after every re-parse
    /* C/Round C2: the session's ADDED questions are rebuilt BEFORE the edit
     *  stores replay — their text, options, typed answers and manual ticks
     *  live in SESSION_EDITS/MANUAL_OVERRIDES keyed by the addition's frozen
     *  id, and applySessionEdits orphan-DELETES keys whose question is not
     *  in the model (its stale-key branch): additions must already exist
     *  when the edit replay runs. The builder is the same one the click
     *  used, so the skeleton can never drift from what was rendered. */
    replayAddedQuestions(file.name, paper);
    /* D-28: text/structure edits BEFORE overrides — both stores index the
     * question arrangement the user saw (edits replay first, so override
     * indices — always captured on the rendered rows — stay consistent),
     * and after picture replacements so edited bytes address final media
     * names. Unedited questions get their origIdx row tags here. */
    applySessionEdits(SESSION_EDITS, file.name, paper);
    reapplyCueToEdits(SESSION_EDITS, file.name, paper);   /* acceptpack: the cue families re-compose over the replay-erased regions (the live-fix's own carrier - author bytes first, the composition second, mirrors the parse) */
    applyEditorMedia(EDITOR_MEDIA, file.name, paper);   // J/F4: editor picture bytes re-attach after the edit replay (refs live first, bytes second)
    for (const q of paper.questions)
      (q.options || []).forEach((o, i) => { if (o.origIdx == null && o.addIdx == null) o.origIdx = i; });
    applyManualOverrides(MANUAL_OVERRIDES, file.name, paper);
    rebuildPaperBlobs(file.name, paper);
    /* v4h: warm the crop cache BEFORE any card can render from it (same
     *  epoch law -- a superseded run writes nothing). Toggle-independent
     *  by design: the re-parse cost is one concurrent decode batch over
     *  fact-bearing names; the OFF state never consults. */
    await warmPictureCrops(file.name, paper, epoch);
    applyGroupingDefaults(file.name);   // I/J2: the per-file rest-state seed (the E3 block below) — fires only for a paper truly at its rest state
    /* D-18: freshParse = this file's card has never rendered (a drop/reload),
     * vs a settings-driven re-parse of an already-rendered card — the
     * initial render opens the flagged folds and scrolls to the first one. */
    PAPERS.push({ file, paper, reopen: keepOpen.get(file.name) || [],
      freshParse: !keepOpen.has(file.name) });
    console.log('PARSED', JSON.stringify({
      file: file.name, questions: paper.questions.length,
      flags: paper.questions.reduce((s, q) => s + q.flags.length, 0),
    }));
  }
  if (epoch !== REPARSE_EPOCH) return;   // superseded — do not double-render
  renderAllCards();
}

/** Gate-3 combined export card (outputMode='combined'): one download for all
 *  loaded papers; the export guard spans every question of every paper. */
function renderCombinedCard(host) {
  if (SELFTEST_MODE || SETTINGS.outputMode !== 'combined' || !PAPERS.length) return;
  const papers = PAPERS.map((e) => e.paper).filter(Boolean);
  if (papers.length !== PAPERS.length) return;   // a paper failed to parse — per-file cards show it
  /* F (26 Nov) — zero-question papers never join a combined export: they
   *  are named here and carry their red state on their own cards. Never a
   *  silent empty entry inside the bundle. */
  const split = splitExportablePapers(papers);
  const card = el('section', 'card');
  if (split.empty.length)
    card.append(chip(uiT('ui.export.not-exported',
      split.empty.map((p) => p.fileName).join(' \u00b7')), 'bad'));
  if (!split.usable.length) {
    card.append(chip(uiT('ui.export.blocked-no-papers'), 'bad'));
    host.append(card);
    return;
  }
  card.append(el('h3', '', uiT('ui.combined.title', split.usable.length)));
  const exportData = buildCombinedExport(split.usable);
  if (exportData.error) { card.append(chip(uiT('ui.export.blocked-detail', exportData.error), 'bad')); host.append(card); return; }
  card.append(el('p', 'export-note',
    uiT('ui.export.line', exportData.filename, (exportData.files.length
      ? uiT('ui.export.zip-tail-combined', exportData.files.length)
      : embedNoteTail(exportData.xml)))));
  card.append(el('p', 'export-note', uiT('ui.combined.papers-line', split.usable.map((p) => p.fileName).join(' \u00b7'))));
  /* D-17: combined-card audit line — every paper’s substitutions in one view. */
  const repList = [];
  for (const p of papers) for (const q of p.questions) {
    if (isQuestionRemoved(p, q)) continue;   // C/Round C1: a removed question's replacements leave with it
    for (const x of (q.replacements || []))
      repList.push(q.id + ' ' + x.from + ' \u2192 ' + x.to);
  }
  if (repList.length) card.append(el('p', 'export-note',
    uiT('ui.combined.replacements', repList.join(' \u00b7'))));
  /* D-28: combined hand-edit audit — every paper's session edits in one view. */
  const editList = [];
  for (const p of papers) for (const line of editsAuditList(p)) editList.push(uiT('ui.combined.edit-in-file', line, p.fileName));
  if (editList.length) card.append(el('p', 'export-note',
    uiT('ui.combined.hand-edits', editList.join(' \u00b7'))));
  const allBlockers = [];
  for (const p of papers) for (const b of exportBlockers(p))
    allBlockers.push(uiT('ui.guard.blocker', b.id, p.fileName, b.codes.map(plainFlag).join(' + ')));
  const waived = !SETTINGS.exportGuard || ALLOW_ANYWAY.has('__combined__');
  if (allBlockers.length && !waived) {
    const box = el('div', 'guardbox');
    box.append(el('div', '', uiT('ui.guard.paused', allBlockers.length, allBlockers.join(', '))));
    const lbl = el('label', '');
    const cb = el('input'); cb.type = 'checkbox';
    lbl.append(cb, document.createTextNode(' ' + uiT('ui.guard.allow-anyway')));
    cb.addEventListener('change', () => {
      if (cb.checked) { ALLOW_ANYWAY.add('__combined__'); renderAllCards(); }
    });
    box.append(lbl);
    card.append(box);
  } else {
    /* D-28: live rebuild at click (see the per-card note) — one bundle for
     * every loaded paper, from the live models. */
    const btn = el('button', 'download',
      uiT('ui.export.download', exportData.filename) + uiT('ui.export.papers-count', papers.length));
    btn.type = 'button';
    btn.addEventListener('click', () => {
      btn.disabled = true;
      btn.textContent = uiT('ui.export.preparing');
      const fresh = buildCombinedExport(split.usable);
      moodleExportBlob(fresh).then((out) => {
        btn.disabled = false;
        btn.textContent = uiT('ui.export.download', out.filename) +
          uiT('ui.export.papers-count', papers.length);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(out.blob);
        a.download = out.filename;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      }).catch((err) => {
        btn.textContent = uiT('ui.export.failed');
        card.append(chip(uiT('ui.export.failed-detail', err && err.message ? err.message : String(err)), 'bad'));
      });
    });
    card.append(btn);
  }
  host.append(card);
}

/** One paper card. prefs (Gate 3): { reopen:Set<qid>, replaceCard:Element } —
 *  in-place re-render for override clicks / allow-anyway ticks, keeping open
 *  questions open. Returns the card element. */
/* ════ E/Round E3 ("separate the question types", 29 Nov 2026) — session-only
 *  grouping ════
 *  User ask (verbatim): "2- having an option ion the settings that separate
 *  SAQ /essay from MCQs and we can select which group be shown first (also
 *  we still be able to reorder questions inside the group)".
 *  A per-paper choice in a settings-style fold on the card (the app's ONE
 *  per-paper settings surface — the global panel persists via localStorage,
 *  so per-paper session state cannot live there): a checkbox turns the two
 *  question types into two sections, a radio pair picks which section runs
 *  FIRST, both instant and reversible — a pure overlay on the effective
 *  order, NEVER a re-parse (the model object does not move; toggling never
 *  destroys the free custom order underneath). The section boundary is the
 *  hard rule: it beats any cross-type free order, and moves/drops are
 *  restricted to inside a section while grouping it is on (drag/drop refusal
 *  logged, E2). Plain-English headers sit between the folds on the AUTHOR
 *  card only; the student view shows the grouped ORDER, never the headers
 *  (Moodle presents an ordered sequence — headers are author-side preview
 *  text). A question added while grouping is on lands at the end of ITS
 *  OWN section (which is that section's end — the bottom row stays
 *  truthful: the shared E1 builder swaps the note/tails to "its section"
 *  wording). Marks, flags, blockers and the marking census are untouched
 *  by construction (the partition re-orders kept questions, nothing
 *  else). Absent from the store = OFF = exactly the parse's own order
 *  (byte-silent); ↺ Reset this paper (D1, extended) clears the row. */
const QGROUP_OPEN = new Set();   // E3: '<file name>' → the grouping fold is open on this card (VIEW state, not content — EDITING_ON's own lifecycle: session-only, survives re-render, gone on reload)
/** E3 click (checkbox/radio): write or clear the overlay row, log, and
 *  re-render this card alone — the same light route every E control uses,
 *  so open question folds keep their state. The fold's OWN open state
 *  rides along too: the details' toggle event is a queued task that fires
 *  on the element this re-render replaces (it can never carry the just-
 *  set open state into the rebuild), so the change path reads the live
 *  fold here and writes the view row itself — E-gates fix: without it,
 *  a tick inside a just-opened fold closed it again. */
/** I/J2 — the rest state of EVERY freshly-parsed paper is the MCQ-first
 *  grouping (the pack's default order: all multichoice questions first,
 *  then all essay questions, the E3 visuals). ONE definition, ONE home:
 *  applied per file at the end of the live re-parse loop. The seed fires
 *  only for a paper truly at REST — no grouping row (no user choice yet),
 *  no question-order row ("fresh parse, no user reorder": a moved paper
 *  is not at rest; QUESTION_ORDER guards it), and no deliberate un-tick
 *  (GROUPING_USER_OFF). Anything else keeps exactly what the user gave
 *  it. Byte safety: a seeded paper whose grouped order equals its
 *  document order exports BARE names under the order-predicated stamp
 *  rule (10-writer) — pure-MCQ, pure-essay and mcq-first papers stay
 *  byte-identical to the pre-J2 export; only interleaved papers gain
 *  their (correct, H2-mandated) stamps at rest, pinned as J2-grouping. */
function applyGroupingDefaults(fileName) {
  if (!fileName) return null;
  if (PAPER_GROUPING.has(fileName) || GROUPING_USER_OFF.has(fileName) ||
      QUESTION_ORDER.has(fileName)) return null;
  PAPER_GROUPING.set(fileName, 'mcq');
  console.log('PAPER_GROUPING', JSON.stringify({ file: fileName,
    on: true, first: 'mcq', via: 'default' }));
  return 'mcq';
}
function onGroupingChange(paper, on, first, detEl) {
  if (detEl) {
    if (detEl.open) QGROUP_OPEN.add(paper.fileName);
    else QGROUP_OPEN.delete(paper.fileName);
  }
  if (on) {
    PAPER_GROUPING.set(paper.fileName, first || 'mcq');
    GROUPING_USER_OFF.delete(paper.fileName);   // I/J2: a deliberate tick ends the un-tick — later re-parses may hold the chosen state
  } else {
    PAPER_GROUPING.delete(paper.fileName);
    GROUPING_USER_OFF.add(paper.fileName);      // I/J2: the paper leaves the rest state until a re-tick or a reset
  }
  console.log('PAPER_GROUPING', JSON.stringify({ file: paper.fileName,
    on: !!on, first: on ? (first || 'mcq') : null, userOff: !on }));
  rerenderQuestions(paper);
}
/** E3: the per-PAPER grouping controls \u2014 V2 moved them HOME: the settings'
 *  third section renders this exact surface once per paper (the cards
 *  mount nothing now); same keys, same wiring, same bytes, new address.
 *  EASE: one obvious click (the checkbox), the state stays visible on the
 *  paper's own card (chip + headers), and every choice is one click back. */
function buildGroupingControls(paper) {
  const name = paper.fileName;
  const on = PAPER_GROUPING.has(name);
  const first = on ? PAPER_GROUPING.get(name) : 'mcq';
  const det = el('details', 'qgroup');
  const summary = el('summary', '', uiT('ui.grouping.summary'));
  det.append(summary);
  const body = el('div', 'qgroup-body');
  const cbLabel = el('label', 'ctl');
  const cb = el('input');
  cb.type = 'checkbox';
  cb.checked = on;
  cbLabel.append(cb, document.createTextNode(' ' + uiT('ui.grouping.toggle')));
  cb.addEventListener('change', () => onGroupingChange(paper, cb.checked,
    (Array.from(body.querySelectorAll('input[type=radio]')).find((r) => r.checked) || { value: 'mcq' }).value, det));
  body.append(cbLabel);
  for (const key of ['mcq', 'essay']) {
    const lbl = el('label', 'ctl');
    const r = el('input');
    r.type = 'radio';
    r.name = 'w2m-groupfirst-' + name;
    r.value = key;
    r.checked = on && first === key;
    r.disabled = !on;   // EASE: a visible state, not a hidden trap — the pair waits for the checkbox
    r.addEventListener('change', () => {
      if (r.checked && PAPER_GROUPING.has(name)) onGroupingChange(paper, true, r.value, det);
    });
    lbl.append(r, document.createTextNode(' ' +
      (key === 'mcq' ? uiT('ui.grouping.first-mcq') : uiT('ui.grouping.first-essay'))));
    body.append(lbl);
  }
  const hint = el('span', 'hint');
  hint.textContent = uiT('ui.grouping.hint');
  body.append(hint);
  det.append(body);
  det.addEventListener('toggle', () => {
    if (!det.isConnected) return;   /* a queued toggle on the element a re-render just replaced is never a state source */
    if (det.open) QGROUP_OPEN.add(name);
    else QGROUP_OPEN.delete(name);
  });
  det.open = QGROUP_OPEN.has(name);   // view state survives the re-render a change triggers (the loop above re-derives cb/radio from the store)
  return det;
}

/** E/Round E1 (user ask, 29 Nov: "I also want when the editing mode is on
 *  we see add MCQ & add SAQ/essay buttons just under the top4 buttons as
 *  well as we see them at the end"): the SAME two add buttons in TWO rows
 *  per editing card — one directly under the card-top controls, the
 *  long-standing one at the end of the folds. ONE builder renders both
 *  (labels, titles and click actions are literally the same objects twice,
 *  so the rows can never drift apart); the click path is C2's own
 *  onAddQuestion, unchanged — identity frozen at the click, blank question
 *  appended at the end, everything else rides the existing surfaces.
 *  Edit-mode-only like the bottom row it twins (D-28 read mode stays
 *  quiet; D5: neither row ever renders on the student surface). The
 *  E3 grouping variants swap the note/tails for "end of its section"
 *  wording inside this same builder, so both rows stay truthful
 *  together; every string is recorded verbatim in the gate-3 note. */
function buildAddQuestionRow(paper, extra) {
  const grouped = PAPER_GROUPING.has(paper.fileName);   // E/Round E3: both mounts swap note + title tails together — the row stays truthful under grouping
  const row = el('div', 'editrow addq' + (extra ? ' ' + extra : ''));
  row.append(el('span', 'note', grouped
    ? uiT('ui.add.note-grouped')
    : uiT('ui.add.note')));
  const addMcq = el('button', 'editadd', uiT('ui.add.mcq'));
  addMcq.type = 'button';
  addMcq.title = grouped ? uiT('ui.add.mcq-title-grouped') : uiT('ui.add.mcq-title');
  addMcq.addEventListener('click', () => onAddQuestion(paper, 'multichoice'));
  const addSaq = el('button', 'editadd', uiT('ui.add.saq'));
  addSaq.type = 'button';
  addSaq.title = grouped ? uiT('ui.add.essay-title-grouped') : uiT('ui.add.essay-title');
  addSaq.addEventListener('click', () => onAddQuestion(paper, 'essay'));
  /* U2 (Round U): the third path — paste-to-add. One dialog sibling of the
   *  J4 recovery: the same pure classifier, the same preview grammar, the
   *  same store transport. The two pick-type buttons above stay untouched
   *  (labels, titles, order), so every standing find-by-text contract —
   *  the quick-add row's own included — holds byte for byte. */
  const addPaste = el('button', 'editadd', uiT('ui.add.paste'));
  addPaste.type = 'button';
  addPaste.title = grouped ? uiT('ui.add.paste-title-grouped') : uiT('ui.add.paste-title');
  addPaste.addEventListener('click', () => openPasteAdd(paper));
  row.append(addMcq, addSaq, addPaste);
  return row;
}

function renderPaperCard(host, paper, error, prefs) {
  const card = el('section', 'card');
  if (error) {
    card.append(el('h3', '', paper), el('div', 'status', uiT('ui.card.parse-failed')));
    card.append(chip(uiT('ui.card.error', error), 'bad'));
    host.append(card);
    return;
  }
  const fileTitle = el('h3', '', paper.fileName);
  card.append(fileTitle);
  /* F (26 Nov) — zero-question loudness: a paper whose structure was not
   *  recognised is a red failure state, never a silent empty export. The
   *  affordances that presuppose content (student view, download) are not
   *  rendered at all; the paper-level flag and the review list explain why. */
  if (!paper.questions.length) {
    const zStat = el('div', 'status');
    zStat.textContent = uiT('ui.card.zero-status', paper.meta && paper.meta.moduleCode ? paper.meta.moduleCode : '');
    card.append(zStat);
    card.append(chip(uiT('ui.card.not-recognised'), 'bad'));
    for (const f of (paper.flags || []))
      card.append(chip(f.code + ': ' + f.message, 'bad'));
    /* B/auditfaq (9 Dec 2026): THE AUDIT PANEL - the review fold at
       BOTH mounts becomes the fixed five-category taxonomy over the
       parse's own evidence (parse, dropped, flags incl. the paper-level
       row, grading, source); buildAuditPanel owns the mount + filter
       law and returns null when nothing is in view. The U6 hooks law
       carries - .reviewfold on the fold, .note-warn on the parse rows. */
    const auditFold = buildAuditPanel(paper);
    if (auditFold) card.append(auditFold);
    if (prefs && prefs.replaceCard) prefs.replaceCard.replaceWith(card);
    else host.append(card);
    return card;
  }
  /* A (user ask, 26 Nov) — the one-click student-view toggle (EASE rule: one
   * obvious click on, one click back — no settings dive). Visibility: the
   * button always names the view you will GET, and the student card opens
   * with a banner naming where you are. PREVIEW-ONLY: the toggle re-renders
   * cards, nothing else — the writer and the export bytes are never involved. */
  const svBtn = el('button', 'svbtn',
    STUDENT_VIEW.has(paper.fileName) ? uiT('ui.student.back') : uiT('ui.student.see'));
  svBtn.type = 'button';
  svBtn.addEventListener('click', () => {
    if (STUDENT_VIEW.has(paper.fileName)) STUDENT_VIEW.delete(paper.fileName);
    else STUDENT_VIEW.add(paper.fileName);
    renderAllCards();
  });
  /* D/Round D2 (user ask, 29 Nov: "a bit of gap between the buttons"): the
   *  card-top controls (and the D1/D4 controls joining them below) share ONE
   *  row with a real gap — they never touch, whatever the label length or
   *  wrap. The row renders on both surfaces; its members stay per-surface
   *  (D5 gates the author-only ones to the author card). */
  const student = STUDENT_VIEW.has(paper.fileName);
  const actions = el('div', 'card-actions');
  actions.append(svBtn);
  /* D-28: the card's editing toggle (EASE: one obvious click, visibly on,
   *  one click back — and the always-on note names the rules while editing).
   *  Session-only, same lifecycle as the edit store itself. */
  const editBtn = el('button', 'svbtn',
    EDITING_ON.has(paper.fileName)
      ? uiT('ui.card.editing-on')
      : uiT('ui.card.editing-off'));
  editBtn.type = 'button';
  editBtn.addEventListener('click', () => {
    if (EDITING_ON.has(paper.fileName)) EDITING_ON.delete(paper.fileName);
    else EDITING_ON.add(paper.fileName);
    renderAllCards();
  });
  /* D/Round D5 (user ask, 29 Nov): the student surface shows ONLY the exit
   *  button — the ✎ editing toggle joins the never-present contract (never
   *  rendered there, like the marking notes it can lead to), and every
   *  author control (D1 reset, D4 folds, the editing note) stays
   *  author-side: nothing on the student surface can start an edit. The
   *  appends wait until all three controls exist, then gate on `student`. */
  /* D/Round D4 (user ask, 29 Nov): the per-card fold control — opens and
   *  closes every QUESTION fold on this card in one click, read and edit
   *  mode alike (the row renders in both). The label always names the
   *  action the NEXT click performs; the live fold states stay the source
   *  of truth (the reopen pipeline keeps user choices across renders).
   *  The sieve is [data-qid] — the tombstone and review-list folds carry
   *  no qid, so they are never touched. View-only. */
  const foldsBtn = el('button', 'svbtn', '');
  foldsBtn.type = 'button';
  foldsBtn.title = uiT('ui.card.folds-title');
  const foldsSync = () => {
    const dets = Array.from(card.querySelectorAll('details.q[data-qid]'));
    foldsBtn.textContent = dets.some((d) => !d.open)
      ? uiT('ui.card.expand-all') : uiT('ui.card.collapse-all');
  };
  foldsBtn.addEventListener('click', () => {
    const dets = Array.from(card.querySelectorAll('details.q[data-qid]'));
    const expand = dets.some((d) => !d.open);
    for (const det of dets) det.open = expand;
    foldsBtn.textContent = expand ? uiT('ui.card.collapse-all') : uiT('ui.card.expand-all');
  });
  /* D/Round D1 (user ask, 29 Nov): the whole-card reset — ONE click, every
   *  session change on THIS paper goes at once via the app's own immediate
   *  re-parse (title names the full scope, in the standing session-only
   *  vocabulary). Other cards' edits are untouched by construction (their
   *  store rows key on their own file names). Destructive accent (D2). */
  const resetBtn = el('button', 'svbtn danger', uiT('ui.card.reset'));
  resetBtn.type = 'button';
  resetBtn.title = uiT('ui.card.reset-title');
  resetBtn.setAttribute('aria-label', uiT('ui.card.reset-aria'));
  resetBtn.addEventListener('click', () => onResetPaper(paper));
  if (!student)
    actions.append(editBtn, foldsBtn, resetBtn);
  card.append(actions);
  /* I/Round I J4 — the LOUD missing-questions banner: role=alert, icon AND
   *  text (R1), one recover button per gap, between the card-top controls
   *  and everything else. Author surface only (D5: its buttons start an
   *  edit); the review fold's parse warnings stay untouched as the audit
   *  trail — this banner is the user-facing one. A gap filled by ANY
   *  question in the model never renders; a discarded recovery returns the
   *  next render. Papers without gaps append nothing (byte-identical card
   *  composition to the standing pins). */
  if (!student) {
    const gapsBanner = buildGapsBanner(paper);
    if (gapsBanner) card.append(gapsBanner);
  }
  /* E/Round E1: the quick-add row — the two add buttons directly under the
   *  card-top controls while editing is on. The bottom row at the end of
   *  the folds stays; author card only (never the student surface). */
  if (!student && EDITING_ON.has(paper.fileName))
    card.append(buildAddQuestionRow(paper, 'quickadd'));
  /* V/Round V2: the per-paper grouping fold moved HOME \u2014 the settings
   *  panel's third section renders it per paper (renderGroupingSection);
   *  cards mount zero details.qgroup now (the card-top noise the scope
   *  retires; student surfaces never did see it, D5). */
  /* D/Round D5: gates with the rest — the editing note never renders on
   *  the student surface either (the toggle above it is never there to
   *  have turned it on). */
  if (!student && EDITING_ON.has(paper.fileName)) {
    /* V/Round V (part 1): the one busy strip of the quieter-page scope
     *  folds behind a NATIVE collapsed details \u2014 the minted short
     *  caption stays visible, the full rules ride the body one
     *  activation away. Both texts via uiT (the body byte-frozen to
     *  ui.editnote); the mount point, the D5 gate and the note\u2019s own
     *  information are untouched. */
    const enote = el('details', 'editnote');
    /* V/Round V part 2 (v4c, 4 Dec): the caption swaps its pencil run for a
     *  house-drawn BLUE INFORMATION BADGE - one inline svg PREPENDS as the
     *  summary's first child (outline circle with its i-stem, one
     *  evenodd-knockout path, legible at 1em): aria-hidden AND focusable
     *  both, fill=currentColor so the css alone resolves the var(--primary)
     *  blue - never a colour literal in the markup, never a
     *  dir-conditional line. The caption texts live in 00-i18n (R1's three
     *  value lines, the runs alone removed); the note's own information is
     *  untouched. */
    const esum = el('summary', '', uiT('ui.editnote.summary'));
    const netsvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const netpath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    netsvg.setAttribute('class', 'ibadge');
    netsvg.setAttribute('viewBox', '0 0 16 16');
    netsvg.setAttribute('aria-hidden', 'true');
    netsvg.setAttribute('focusable', 'false');
    netsvg.setAttribute('fill', 'currentColor');
    netpath.setAttribute('fill-rule', 'evenodd');
    netpath.setAttribute('d', 'M8 .5a7.5 7.5 0 110 15a7.5 7.5 0 110-15z'
      + 'M8 1.7a6.3 6.3 0 110 12.6a6.3 6.3 0 110-12.6z'
      + 'M8 3.55a1.15 1.15 0 110 2.3a1.15 1.15 0 110-2.3z'
      + 'M6.85 7.4h2.3v4.2a1.15 1.15 0 01-2.3 0z');
    netsvg.append(netpath);
    esum.prepend(netsvg);
    enote.append(esum);
    enote.append(el('div', '', uiT('ui.editnote')));
    card.append(enote);
  }
  if (student) {
    card.append(renderStudentPaper(paper, PAPER_BLOBS.get(paper.fileName) || new Map()));
    if (prefs && prefs.replaceCard) prefs.replaceCard.replaceWith(card);
    else host.append(card);
    return card;
  }
  /* C/Round C2: the census below stays the PARSE's own (the added chip
   *  below counts additions; a session's questions are never described as
   *  parsed). Removing changes nothing here either — C1's rule. */
  const parsedQuestions = paper.questions.filter((q) => !q.sessionAdded);
  const mcq = parsedQuestions.filter((x) => x.type === 'multichoice').length;
  const essay = parsedQuestions.filter((x) => x.type === 'essay').length;
  const status = el('div', 'status');
  status.textContent = uiT('ui.card.status', parsedQuestions.length, mcq, essay,
    paper.meta.moduleCode || '?', paper.meta.periodDate);

  const chips = el('div', 'chips');
  const kept = effectiveQuestions(paper);   // C/Round C1 + E/Round E2: every export-describing surface below reads the ONE effective order (custom order + grouping overlays; empty stores = the C1 kept filter, byte-stable with every standing pin; the status line above stays the parse's own census)
  /* V/Round V part 5 (v4e, 5 Dec): the card's own TOTAL MARKS line + the
   * effective-zero alert — ONE sum per render through the export's own
   * pair: the SAME kept walk the writer takes (effectiveQuestions) and
   * the SAME per-question resolver its <defaultgrade> lines walk
   * (resolvedQuestionMarks, 09), so the card can never disagree with the
   * download. Author card only (the student early-return above never
   * reaches here); a paper with NO kept question mounts neither — C1's
   * blocked messaging already owns that card, and an empty export is not
   * a zero-marks export. The zero case is loud but never blocking: a
   * role=alert in the standing gaps-banner family (buildMarksZeroBanner),
   * never a dialog. The reading-side rounds the writer's own 7-decimal
   * scale (float dust off, trailing zeros trimmed). */
  const marksTotal = kept.reduce((s, qt) => s + resolvedQuestionMarks(qt), 0);
  const marksLine = el('div', 'marks-total');
  marksLine.textContent = uiT('ui.card.marks-total') + ' ' +
    String(Math.round(marksTotal * 1e7) / 1e7);
  card.append(status);
  if (kept.length) {
    card.append(marksLine);
    /* acceptpack rider #2 (the registration sweep): the marks family
     *  owns the card's zero-marks alert banner too - the per-fold
     *  voices and this role=alert mount read the ONE key. */
    if (marksTotal === 0 && VIEW_NOISE.has('marks')) card.append(buildMarksZeroBanner());
  }
  const grouped = PAPER_GROUPING.get(paper.fileName);   // E/Round E3 (declared with E2): absent = grouping OFF
  const removedQs = QUESTION_ORDER.has(paper.fileName)
    ? allQuestionsInOrder(paper).filter((q) => isQuestionRemoved(paper, q))   // E2: the tombstone rows keep each removed question's OWN slot — restoring returns it there, never to the end
    : removedQuestions(paper);
  const flagTotal = kept.reduce((s, q) => s + q.flags.length, 0)
    + (paper.flags ? paper.flags.length : 0);
  /* D-18 (spec 4): with flags present the chip cross-references the preview
   * fold labels (A27 → listed as MCQ-27 below) and becomes clickable —
   * expand + scroll handled after the folds exist. PREVIEW-ONLY text. */
  const flaggedQs = kept.filter((q) => q.flags.length);
  let flagChipTxt = uiT('ui.card.flags-to-review', flagTotal);
  if (flaggedQs.length)
    flagChipTxt += uiT('ui.card.flags-cross-ref', flaggedCrossRefs(paper).join(' \u00b7 '));
  const flagChip = chip(flagChipTxt, flagTotal ? 'warn' : 'ok');
  chips.append(flagChip);
  const seenPaperFlags = new Set();
  for (const f of (paper.flags || [])) {
    if (seenPaperFlags.has(f.code)) continue;
    seenPaperFlags.add(f.code);
    chips.append(chip(uiT('ui.card.answer-key', f.code), 'warn'));
  }
  const mathTotal = kept.reduce((s, q) => s + (q.mathCount || 0), 0);
  if (mathTotal) chips.append(chip(uiT('ui.card.math-chip', mathTotal), 'ok'));
  const imgTotal = kept.reduce((s, q) => s + (q.files ? q.files.length : 0), 0);
  if (imgTotal) chips.append(chip(uiT('ui.card.images-chip', imgTotal), 'ok'));
  if (removedQs.length) chips.append(chip(uiT('ui.card.removed-chip',   // C/Round C1: never silent — the removal sits on the card, in the audit line and in the fold gap
    removedQs.map((q) => removedLabel(paper, q)).join(' \u00b7 ')), 'edited'));
  const addedQs = kept.filter((q) => q.sessionAdded);   // C/Round C2: additions are export-describing (kept set), never re-counted as parsed
  if (addedQs.length) chips.append(chip(uiT('ui.card.added-chip', addedQs.map(previewLabel).join(' \u00b7 ')), 'edited'));
  /* E/Round E2: never silent — the custom order shows on the card in every
   *  mode (the RESULT stays when the controls hide); the reset (or a
   *  reload) is named as the one-click way back. */
  if (QUESTION_ORDER.has(paper.fileName))
    chips.append(chip(uiT('ui.card.custom-order-chip'), 'edited'));
  if (grouped)   // E3: the grouping overlay is a live choice — see the "Question order and grouping" fold on this card
    chips.append(chip(uiT('ui.card.grouping-chip',
      grouped === 'mcq' ? uiT('ui.grouping.first-mcq') : uiT('ui.grouping.first-essay')), 'edited'));
  if (paper.droppedLines.length) chips.append(chip(uiT('ui.card.dropped-chip', paper.droppedLines.length), 'warn'));
  // D-10/Q&A census chip (Gate 3): counts per marking style — the evidence a
  // module team needs to decide which style toggles fit their paper.
  const census = new Map();
  for (const q of kept) {
    if (q.type !== 'multichoice') continue;
    const style = q.markingStyle || 'unmarked';
    census.set(style, (census.get(style) || 0) + 1);
  }
  const censusOrder = ['answer-key', 'manual', 'wording', 'highlight', 'shading',
    'red', 'underline', 'unmarked'];
  const censusTxt = censusOrder.filter((s) => census.has(s))
    .map((s) => (s === 'unmarked' ? uiT('ui.style.unmarked') : uiT(STYLE_LABEL[s] || s)) + ' ' + census.get(s)).join(' · ');
  if (censusTxt) chips.append(chip(uiT('ui.card.census-chip', censusTxt), census.get('unmarked') ? 'warn' : 'ok'));
  if (paper.stoppedAt) {
    const after = paper.droppedLines.filter((t) => t.indexOf('[after stop phrase]') === 0).length;
    chips.append(chip(uiT('ui.card.stopped-chip', paper.stoppedAt, after), 'warn'));
  }
  /* v7 (Round 7, 6 Dec): the first-load chips - the kept/export truth rides
   * the card header, live from parse onward (every render re-derives from
   * the model: fresh parses, the C1 removal rerender, the D-17 fix pick's
   * scheduleRerender, settings re-renders). PREVIEW-ONLY: zero export
   * bytes. The census span always renders with a kept set (kept>0); each
   * action chip renders iff its count tops zero, is a REAL button
   * (type=button, native semantics, the accessible name is its own CTA
   * text) on the standing .chip clickable idiom, and its click is the
   * D-18 K route scoped to its own family (every affected fold opens, the
   * first scrolls center). NO flags chip (the standing flagChip stays the
   * one flags surface), no replacement-pictures chip, no settings toggle
   * anywhere. */
  const keptMcqs = kept.reduce((s, q) => s + (q.type === 'multichoice' ? 1 : 0), 0);
  if (kept.length) chips.append(chip(uiT('ui.card.kept-chip', keptMcqs, kept.length - keptMcqs), 'ok'));
  const unsupTotal = kept.reduce((s, q) => s +
    (q.files ? q.files.filter((f) => !f.supported).length : 0), 0);
  const noModelQs = kept.filter((q) => q.flags.some((f) => f.code === 'missing-model-answer'));
  let unsupChip = null, modelChip = null;
  if (unsupTotal) {
    unsupChip = el('button', 'chip warn link',
      uiT('ui.card.unsupported-pictures-chip', unsupTotal));
    unsupChip.type = 'button';   /* a REAL button: never a submit */
    chips.append(unsupChip);
  }
  if (noModelQs.length) {
    modelChip = el('button', 'chip warn link',
      uiT('ui.card.missing-model-chip', noModelQs.length));
    modelChip.type = 'button';
    chips.append(modelChip);
  }
  card.append(chips);
  card.append(el('div', 'note', settingsEcho()));

  const freshRender = !!(prefs && prefs.fresh);
  const editOn = EDITING_ON.has(paper.fileName);   // D-28: the card's editing toggle (session-only)
  const flaggedDets = [];
  const unsupDets = [], noModelDets = [];   /* v7: the two action chips' scoped K routes collect their own folds */

  let seenSectionType = null;   // E/Round E3: the header sits before each type's FIRST kept fold
  for (const q of kept) {
    /* E/Round E3: while grouping is on, a plain-English section header
     *  interleaves the folds (AUTHOR card only — the student surface shows
     *  the grouped ORDER, never headers: Moodle presents an ordered
     *  sequence; headers are author-side preview text). The chosen type's
     *  header comes first, then the other type's — the second header
     *  renders only if the paper HAS questions of that type (a one-type
     *  paper never reads an empty section). Divs, NEVER details.q — the
     *  existing fold-count contracts stay untouched. */
    if (grouped && seenSectionType !== q.type) {
      seenSectionType = q.type;
      const mcqNum = kept.filter((x) => x.type === 'multichoice').length;
      card.append(el('div', 'qhead', q.type === 'multichoice'
        ? uiT('ui.grouping.section-mcq', mcqNum)
        : uiT('ui.grouping.section-essay', kept.length - mcqNum)));
    }
    const det = el('details', 'q');
    det.dataset.qid = q.id;
    /* E/Round E2: drag-to-reorder — every kept question's fold is a drop
     *  target while editing is on (dragover highlights, drop lands the
     *  dragged question right before this one). The grip in the summary
     *  starts the drag. Read mode gets neither, and the tombstone fold is
     *  not draggable and never a target; folds open/close state and the
     *  D4 control are untouched by all of it (the light re-render keeps
     *  the user's open folds). */
    if (editOn) {
      det.addEventListener('dragover', (ev) => {
        if (QUESTION_DRAGGING && QUESTION_DRAGGING.file === paper.fileName && ev.preventDefault) {
          try { ev.preventDefault(); } catch (e) { /* never break on a guarded event */ }
          det.classList.add('drag-over');
        }
      });
      det.addEventListener('dragleave', () => det.classList.remove('drag-over'));
      det.addEventListener('drop', (ev) => {
        det.classList.remove('drag-over');
        onDropQuestion(paper, q, ev);
      });
    }
    const summary = el('summary');
    if (editOn) {
      /* E/Round E2: the grip — first thing in the summary row, edit mode
       *  only. One obvious affordance: drag it onto another question. */
      const grip = el('span', 'grip', '\u283f');
      grip.draggable = true;
      grip.title = uiT('ui.folds.grip-title');
      grip.setAttribute('aria-label', uiT('ui.folds.grip-aria'));
      grip.addEventListener('dragstart', (ev) => onDragQuestionStart(paper, q, ev));
      summary.append(grip);
    }
    /* D-16 (23 Nov): preview heading “MCQ-01”/“SAQ-01” — position within the
     * section, 1:1 with A#/B# — because module-team staff were reading the
     * section letter “A” as an answer letter. Exported names and flag chips
     * stay in paper A#/B# terms (hard boundary; unit-asserted). */
    const nameSpan = el('span', 'qname', previewLabel(q));
    summary.append(nameSpan);
    const snip = el('span', 'note', (q.text || '').replace(/\s+/g, ' ').slice(0, 110));
    summary.append(snip);
    /* v4f (D2): ONE marks chip after the snippet, before the style chip -
     *  the same resolved reading + quantisation as the prefill box; essays
     *  keep their own qtype voice and never gain a second chip (the
     *  round's ruling, byte-held).
     *  v4g (Round V, the marks-provenance voices): the canonical order is
     *  ONE on both types - qname -> [grip in edit mode] -> snippet -> THE
     *  MARKS VOICE -> the standing chips - so the essay qtype voice moves
     *  after the snippet, and BOTH voices paint the rung that PRODUCED the
     *  displayed value (resolvedMarksSource - 09's own ladder mirrored
     *  display-side, ONE decision wiring both): a text-derived mark reads
     *  the standing ok family, a default-rung mark (NOT from the paper)
     *  reads the standing warn family plus the dashed cue and the
     *  title/aria restatement (ui.folds.marks-assumed, the ONE new key -
     *  colour never alone), a typed manual mark reads the standing manual
     *  family. The texts stay byte-identical (the MCQ keeps its
     *  '(N marks)' chip text and the essay its qtype text), and the paint
     *  names its producer HONESTLY: a marks-run a toggle gates out never
     *  paints 'text'. */
    /* acceptpack (Round E, 9 Dec 2026): the marks family - the view
     *  checklist's 'marks' key owns THIS voice's mount alone (every chip
     *  + note beside it stands): off = zero .mkv nodes on the fold, on =
     *  today's exact rung-painted voice. */
    if (VIEW_NOISE.has('marks')) {
      const rung = resolvedMarksSource(q);
      const rungCls = rung === 'text' ? 'ok' : rung === 'default' ? 'warn' : 'manual';
      const voice = q.type === 'multichoice'
        ? chip(uiT('ui.folds.marks-chip', resolvedDisplayMarks(q)), rungCls + ' mkv')
        : el('span', 'qtype ' + rungCls + ' mkv', uiT('ui.folds.essay-qtype', resolvedDisplayMarks(q)));
      voice.prepend(vmGlyphEl('marks'));   /* rider #3: the registry glyph leads the family's voice */
      if (rung === 'default') {
        const assumed = uiT('ui.folds.marks-assumed', resolvedDisplayMarks(q));
        voice.title = assumed;
        voice.setAttribute('aria-label', assumed);
      }
      summary.append(voice);
    }
    /* D-10/D-11: per-question marking-style chip (inline styles at a glance) */
    if (q.type === 'multichoice') {
      const style = q.markingStyle;
      /* acceptpack rider #2 (the four new families): marked-manual owns
       *  the manual-marking chip (and the fold's manual note below - it
       *  reuses the ui.folds.marked-manual name), while marked-source
       *  owns the marked-via + not-marked pair - the marking-style
       *  state stays whole, the chips split by family. */
      /* acceptpack rider #3: each chip leads with its family's own
       *  registry glyph - the menu legend and the page speak one icon
       *  language. */
      if (style === 'manual' && VIEW_NOISE.has('marked-manual')) {
        const chipManual = chip(uiT('ui.folds.marked-manual'), 'manual');
        chipManual.prepend(vmGlyphEl('marked-manual'));
        summary.append(chipManual);
      } else if (style && VIEW_NOISE.has('marked-source')) {
        const chipVia = chip(uiT('ui.folds.marked-via', uiT(STYLE_LABEL[style] || style)), 'ok');
        chipVia.prepend(vmGlyphEl('marked-source'));
        summary.append(chipVia);
      } else if (!style && VIEW_NOISE.has('marked-source')) {
        const chipNot = chip(uiT('ui.folds.not-marked'), 'bad');
        chipNot.prepend(vmGlyphEl('marked-source'));
        summary.append(chipNot);
      }
    }
    /* equs (Round A, 8 Dec 2026): the PER-QUESTION GRADING/SHUFFLE BADGES —
     * the live localized pair (the resolved negative % with its ORIGIN
     * marker read from the session entry, the resolved shuffle tri-state),
     * composed between the marking-style chip and the equation chip.
     * Pure reads of the same truth the writer exports: zero model
     * bytes, zero export bytes; a live render on every rerender. */
    /* acceptpack (Round E, 9 Dec 2026): the shuffle + negmark families
     *  gate their BADGE mounts by each badge's own composed title (the
     *  pure factory never learns the view; its descriptors stand for
     *  every other consumer - the shuffle CYCLE chip in the grading row
     *  rides a different title and belongs to no view family). */
    const vmShuffleTitle = uiT('ui.folds.shuffle-badge-title');
    const vmNegTitle = uiT('ui.folds.neg-badge-title');
    for (const gd of gradingBadges(paper, q)) {
      if (!VIEW_NOISE.has('shuffle') && gd.title === vmShuffleTitle) continue;
      if (!VIEW_NOISE.has('negmark') && gd.title === vmNegTitle) continue;
      const gchip = chip(gd.text, gd.cls);
      gchip.title = gd.title;
      gchip.setAttribute('aria-label', gd.title);
      if (gd.title === vmNegTitle) gchip.prepend(vmGlyphEl('negmark'));
      else if (gd.title === vmShuffleTitle) gchip.prepend(vmGlyphEl('shuffle'));   /* rider #3: the badge leads with its family's glyph */
      summary.append(gchip);
    }
    /* D-15: equation chip — labelled, monospace LaTeX, at question level
     * (D-17 item 4a: counts every equation — stem, options, marking notes) */
    const eqTxt = questionEquationChip(q);
    if (eqTxt) summary.append(chip(eqTxt, 'eq'));
    /* acceptpack rider #2 (the hand-edited family): every on-card
     *  EDIT-STATE BADGE packs under the ONE key - the pic-replaced +
     *  pic-added/kept announcement chips (disclosed packing:
     *  edit-state badges like their siblings), the hand-edited chip
     *  and the escalated stem-empty variant; the export's own edit
     *  trail (never-silent D-17 law) stays mounted OUTSIDE this gate. */
    if (VIEW_NOISE.has('hand-edited')) {
      /* rider #3: every chip in this edit-state pack leads with the family glyph. */
      const vmPack = (txt, cls) => {
        const c = chip(txt, cls);
        c.prepend(vmGlyphEl('hand-edited'));
        return c;
      };
      /* D-17: replacement visibility at fold level — the per-question chip from
       *  the record (“picture replaced: image3.emf → image3.png”). */
      for (const rep of (q.replacements || []))
        summary.append(vmPack(uiT('ui.folds.pic-replaced', rep.from, rep.to), 'ok'));
      /* J/F4: editor pictures stay visible at fold level (D-17 philosophy:
       *  never silent) — an inserted picture advertises its media name; an
       *  in-place byte swap says so and that the file name was kept. */
      for (const m of editorMediaMarks(paper, q))
        summary.append(vmPack(m.insert ? uiT('ui.folds.pic-added', m.name)
          : uiT('ui.folds.pic-replaced-kept', m.name), 'ok'));
      /* D-28: always-visible hand-edited state — the chip stays for as long as
       *  the session edit entry exists (D-17: never silent). An emptied stem
       *  escalates to the loud variant. */
      const edits0 = SESSION_EDITS.get(paper.fileName + '#' + q.id);
      if (edits0) {
        if (typeof edits0.stem === 'string' && !normSpace(plainFromModelHtml(edits0.stem)))
          summary.append(vmPack(uiT('ui.folds.stem-empty'), 'bad'));
        else summary.append(vmPack(uiT('ui.folds.hand-edited'), 'edited'));
      }
    }
    /* acceptpack rider #2 (the registration law, LOUD): the on-card
     *  flag chip was the sweep's UNGATED family - it registers now:
     *  every code but the multiple-correct one rides the flags key,
     *  while a 'multiple-correct-answers' code rides the multi-correct
     *  key alone (informational, never blocking). All-ON keeps today's
     *  single combined chip byte-exact. */
    if (q.flags.length) {
      const vmMc = q.flags.filter((f) => f.code === 'multiple-correct-answers');
      const vmOther = q.flags.filter((f) => f.code !== 'multiple-correct-answers');
      const vmShowMc = VIEW_NOISE.has('multi-correct');
      const vmShowFlags = VIEW_NOISE.has('flags');
      /* rider #3: the family glyphs lead the chip and the interior flag
       *  separators re-source the ONE registry, so the standing text
       *  bytes stay identical; the prepend runs in reverse so the spans
       *  land in registry order. */
      const vmSep = ' ' + VIEW_NOISE_GLYPHS.flags + ' ';
      const vmFlag = (glyphKeys, codes) => {
        const c = chip(codes.join(vmSep), 'warn');
        for (let gi = glyphKeys.length - 1; gi >= 0; gi--)
          c.prepend(vmGlyphEl(glyphKeys[gi]));
        return c;
      };
      if (vmShowMc && vmShowFlags)
        summary.append(vmFlag(['flags', 'multi-correct'], q.flags.map((f) => f.code)));
      else if (vmShowFlags && vmOther.length)
        summary.append(vmFlag(['flags'], vmOther.map((f) => f.code)));
      else if (vmShowMc && vmMc.length)
        summary.append(vmFlag(['multi-correct'], vmMc.map((f) => f.code)));
    }
    det.append(summary);

    const body = el('div', 'body');
    const blobMap = PAPER_BLOBS.get(paper.fileName) || new Map();
    /* D-14: rich preview — the parser html with images (blob: URLs, preview
     * only; the export XML/ZIP stays byte-pristine). EMF/WMF → placeholder. */
    body.append(el('div', 'note', uiT('ui.folds.preview-note')));
    /* accfix (Round C, 8 Dec 2026) item 3 - the in-app edit hint
     *  (adjudicated: the typeset-inside-the-editable was REJECTED - it
     *  would serialise chrome back into the model): while any BOUND
     *  region of this question carries math bytes, the note tells the
     *  author the raw pair is the editing truth; the render lands outside
     *  the editable's walls (the serialiser's standing capture law). */
    if (editOn) {
      const mth = /\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)|w2m-math/;
      if (mth.test(q.html || '') || mth.test(q.graderInfo || '') ||
          (q.options || []).some((o) => mth.test(o.html || '')))
        body.append(el('div', 'note', uiT('ui.folds.math-note')));
    }
    if (editOn) body.append(questionEditBar(paper, q));
    const rich = el('div', 'preview-rich');
    /* v4h: the fileName third arg lets the crop consult (02) swap a warmed
     *  cropped PNG in when applyWordCrops is ON; every standing 2-arg
     *  caller (11 rows, placeholder paths) stays identity. */
    rich.innerHTML = previewMarkup(q.html, blobMap, paper.fileName);
    if (editOn) bindEditable(rich, paper, q, 'stem', blobMap, q.html);
    body.append(rich);
    if (q.type === 'multichoice') {
      body.append(el('div', 'note', uiT('ui.folds.options-note')));
      /* acceptpack (Round E, 9 Dec 2026): birth values come from the
       *  writer's own resolved ladder, computed ONCE per question - the
       *  % inputs mount BESIDE CORRECT MARKS alone (the wrong rows show
       *  none: the advisor's census measured four live inputs per
       *  single-correct question, three of them on wrong rows - Case A
       *  now shows the ONE correct-side input), and an un-voiced correct
       *  row opens showing the exact share today's export ships. */
      const resolvedFracs = answerFractionsFor(q);
      q.options.forEach((opt, i) => {
        /* acceptpack: the correct family paints its own class alone -
           the .wrong rows never move; correct-off un-paints, never a
           row removal. */
        const rowWrap = el('div', 'optwrap' +
          (!opt.correct ? ' wrong' : (VIEW_NOISE.has('correct') ? ' correct' : '')));
        const row = el('label', 'optrow');
        const cb = el('input', 'mark-input'); cb.type = 'checkbox'; cb.checked = !!opt.correct;
        cb.title = uiT('ui.folds.mark-title');
        if (opt.correct && VIEW_NOISE.has('correct')) row.append(vmGlyphEl('correct'));   /* rider #3: beside the edge marker, behind the family's own paint gate, never inside the text */
        row.append(cb);
        /* gsp (V15, 8 Dec 2026): the per-answer % input rides beside the
         *  marking tick (both read + edit modes, MCQ only): a small signed
         *  number input, entry-backed through the fracs carrier; blank = no
         *  override, the automatic ladder holds. Its own aria name; a click
         *  inside targets the input itself, never the tick; the change
         *  handler follows the marks-input law. The where pick hoists here
         *  so both modes share it. */
        const where = opt.origIdx != null ? { opt, origIdx: opt.origIdx }
          : { opt, addIdx: opt.addIdx };
        if (opt.correct) {   /* acceptpack: the wrong-side % rows retire - correct marks alone */
          const pct = el('input', 'pct-input');
          pct.type = 'number';
          pct.step = 'any';
          pct.style.cssText = 'width:4.5em;padding:2px 6px;border:1px solid var(--line);border-radius:6px;font-size:.8rem';
          pct.placeholder = uiT('ui.grading.pct-placeholder');
          pct.title = uiT('ui.grading.pct-title');
          pct.setAttribute('aria-label', pct.title);
          pct.value = typeof opt.sessionFrac === 'number' ? String(opt.sessionFrac)
            : (resolvedFracs[i] || '');
          pct.addEventListener('change', () => onAnswerPctChange(paper, q, where, pct));
          row.append(pct);
        }
        /* D-19 round 2 (verifier find): options WITHOUT a rich-preview block
         * typeset their equations INLINE right in the label row — the 8
         * option-hosted equations after the D-18 once-only dedup; options
         * WITH a rich block keep the plain label (their equation shows
         * exactly once, in that block). */
        const richOpt = /<img|<table/.test(opt.html || '');
        if (editOn) {
          /* D-28: editing swaps label-flow for box-flow — the editable region
           * renders the EXPORT html (the exact bytes the writer emits) and
           * sits OUTSIDE the label, so typing can never toggle the marking.
           * Read mode keeps today's plain mirror (the D-21 label contract and
           * the student-view suite stay untouched). */
          row.append(el('span', 'ornum', moodleOptionNumber(i)));
          rowWrap.append(row);
          let editable;
          if (richOpt) {
            editable = el('div', 'preview-rich orichEdit');
            editable.innerHTML = previewMarkup(opt.html, blobMap, paper.fileName);
          } else {
            editable = el('span', 'ohtml');
            editable.innerHTML = previewMarkup(opt.html, blobMap, paper.fileName);
            /* G2: the empty-option ghost — css/app.css shows attr(data-ph)
             * on :empty, so the hint follows the locale (self-test: en). */
            editable.dataset.ph = uiT('ui.folds.opt-ghost');
            for (const s of editable.querySelectorAll('.w2m-math')) s.dataset.mode = 'inline';
          }
          bindEditable(editable, paper, q, where, blobMap, opt.html);
          rowWrap.append(editable);
          const del = el('button', 'optdel', '\u2715');
          del.type = 'button';
          del.title = q.options.length <= 1 ? uiT('ui.folds.optdel-keep')
            : uiT('ui.folds.optdel');
          /* U3 (Round U): the row's own control declares itself to the
           *  accessibility tree - the H-rider aria-label = title the
           *  edit-bar buttons use, so the state-appropriate name (the
           *  disabled keep-note included) is what assistive tech hears.
           *  A native <button> keeps the keyboard path implicit (Tab +
           *  Enter/Space); zero new keys, the i18n freeze stands. */
          del.setAttribute('aria-label', del.title);
          del.disabled = q.options.length <= 1;
          del.addEventListener('click', () => onDeleteOption(paper, q, where));
          rowWrap.append(del);
        } else {
          /* D-21: the painted prefix is moodleOptionNumber(i) — the EXACT
           *  label Moodle's renderer paints for the chosen scheme.
           *  equs (Round A, 8 Dec 2026): the READ-MODE twin of the label
           *  dedup — the rich-option label is a text mirror (both math
           *  families stripped whole), the equation exactly once in the
           *  block; the noText placeholder holds exactly when the text
           *  was empty, never for an all-math text. */
          row.append(richOpt
            ? el('span', 'otext', moodleOptionNumber(i) +
              (opt.text ? labelTextWithoutMath(opt.text) : uiT('ui.noText')))
            : optionTextSpan(moodleOptionNumber(i), opt.text));
          rowWrap.append(row);
          if (richOpt) {
            const om = el('div', 'preview-rich');
            om.style.margin = '2px 0 4px 26px';
            /* equs (Round A, 8 Dec 2026): the sv block pass's AUTHOR twin —
             *  read mode only; the edit-mode editable (the Capture Path)
             *  above keeps its verbatim markup. */
            om.innerHTML = wrapRichOptionMath(
              previewMarkup(opt.html, blobMap, paper.fileName));
            rowWrap.append(om);
          }
        }
        for (const f of opt.flags || []) {   /* riders #2+#3: the family's GLYPH is
           *  decoration and gates by its own key; the flag message itself is
           *  substance and never hides under a cosmetics key. */
          const ofc = chip(f.code, 'warn');
          const fKey = f.code === 'multiple-correct-answers' ? 'multi-correct' : 'flags';
          if (VIEW_NOISE.has(fKey)) ofc.prepend(vmGlyphEl(fKey));
          rowWrap.append(ofc);
        }
        cb.addEventListener('change', () => onOverrideClick(paper.fileName, paper, q, i));
        body.append(rowWrap);
      });
      if (editOn) {
        const addRow = el('div', 'editrow');
        const addBtn = el('button', 'editadd', uiT('ui.folds.add-option'));
        addBtn.type = 'button';
        addBtn.addEventListener('click', () => onAddOption(paper, q));
        addRow.append(addBtn);
        body.append(addRow);
      }
      /* gsp (V15, 8 Dec 2026): the MCQ fold's GRADING ROW - the per-question
       *  shuffle tri-state (a cycle chip: follow-global -> always-on ->
       *  always-off -> follow-global) + the per-question wrong-default %
       *  input + the warn-not-block notes beneath (UI-side only: a fraction
       *  value NEVER trips the export guard). Both modes ride it; the state
       *  reads the entry-backed model voice at every render; every change
       *  follows the marks-input law - entry write + live model write +
       *  ONE scheduleRerender. The row carries its OWN class 'gsprow',
       *  never 'editrow': that class is the standing add-row family's
       *  own (the u3 census law reads every div.editrow button as the
       *  add-option control), and a grading row holding the shuffle chip
       *  inside it would break that law's every() - found live at the
       *  first regreen driver. */
      const growEl = el('div', 'gsprow');
      growEl.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:baseline;margin-top:6px';
      const shufChip = el('button');
      shufChip.type = 'button';
      shufChip.style.cssText = 'border:1px solid var(--line);border-radius:999px;padding:2px 10px;font:inherit;font-size:.8rem;background:transparent;cursor:pointer';
      shufChip.textContent = uiT(q.sessionShuffle === 'on' ? 'ui.grading.shuffle-on'
        : q.sessionShuffle === 'off' ? 'ui.grading.shuffle-off'
        : 'ui.grading.shuffle-follow');
      shufChip.title = uiT('ui.grading.shuffle-title');
      shufChip.setAttribute('aria-label', shufChip.title);
      shufChip.addEventListener('click', () => {
        const key = paper.fileName + '#' + q.id;
        const next = q.sessionShuffle === 'on' ? 'off'
          : q.sessionShuffle === 'off' ? null : 'on';
        if (next) {
          sessionEditEntry(key).shuffle = next;
          q.sessionShuffle = next;
        } else {
          const e = SESSION_EDITS.get(key);
          if (e) { delete e.shuffle; if (!entryHasEdits(e)) SESSION_EDITS.delete(key); }
          delete q.sessionShuffle;
        }
        console.log('SHUFFLE_PERQ', JSON.stringify({ file: paper.fileName,
          question: q.id, state: next || 'follow' }));
        scheduleRerender(paper);
      });
      growEl.append(shufChip);
      if (VIEW_NOISE.has('negmark')) {   /* acceptpack: the negative-marking family - badge + values row as ONE row */
        const negpctLbl = el('label', 'ctl');
        negpctLbl.append(document.createTextNode(uiT('ui.grading.negpct-label') + ' \u2212 '));
        const negpctIn = el('input');
        negpctIn.type = 'number';
        negpctIn.step = 'any';
        negpctIn.min = '0';
        negpctIn.max = '100';
        negpctIn.style.cssText = 'width:4.5em;padding:2px 8px;border:1px solid var(--line);border-radius:6px;font-size:.85rem';
        negpctIn.placeholder = uiT('ui.grading.pct-placeholder');
        negpctIn.title = uiT('ui.grading.negpct-title');
        negpctIn.setAttribute('aria-label', negpctIn.title);
        negpctIn.value = typeof q.sessionNegPct === 'number' ? String(Math.abs(q.sessionNegPct)) : '';
        negpctIn.addEventListener('change', () => {
          const key = paper.fileName + '#' + q.id;
          const raw = negpctIn.value === '' ? NaN : Number(negpctIn.value);
          /* acceptpack rider #4: the wrong-take magnitude lives in [0,100]
           *  - a non-blank out-of-domain or junk commit dies at the gate:
           *  the box reverts to the standing voice, no entry, no model
           *  byte (junk previously cleared the voice; blank still clears). */
          if (negpctIn.value !== '' && !(Number.isFinite(raw) && raw >= 0 && raw <= 100)) {
            negpctIn.value = typeof q.sessionNegPct === 'number' && Number.isFinite(q.sessionNegPct) ?
              String(Math.abs(q.sessionNegPct)) : '';
            return;
          }
          if (Number.isFinite(raw)) {
            /* acceptpack sign belt: the field takes the wrong-take
               magnitude 0-100 with the minus rendered OUTSIDE the input
               (its own label); the COMMIT writes the NEGATIVE voice the
               writer ships - the author route owns the origin. */
            const entry = sessionEditEntry(key);
            entry.negPct = -Math.abs(raw);
            delete entry.negPctSeeded;   /* equs: the author route owns the origin - explicit */
            q.sessionNegPct = -Math.abs(raw);
            console.log('NEG_PCT', JSON.stringify({ file: paper.fileName, question: q.id, value: -Math.abs(raw) }));
          } else {
            const e = SESSION_EDITS.get(key);
            if (e) { delete e.negPct; delete e.negPctSeeded; if (!entryHasEdits(e)) SESSION_EDITS.delete(key); }
            delete q.sessionNegPct;
            console.log('NEG_PCT', JSON.stringify({ file: paper.fileName, question: q.id, value: null }));
          }
          scheduleRerender(paper);
        });
        negpctLbl.append(negpctIn);
        growEl.append(negpctLbl);
      }
      /* acceptpack rider #2 (the registration sweep): the MCQ fold's
       *  grading-note rows ride the SAME grading key the panel's
       *  grading section reads - previously ungated, registered now. */
      if (VIEW_NOISE.has('grading'))
        for (const w of fractionWarnsFor(q)) {
          /* B/auditfaq (9 Dec 2026): the ONE gradingNoteText factor -
             the MCQ fold and the audit panel render the SAME ui.grading
             text for the same question (the census pair), zero
             hand-copied chrome on either side. */
          const txt = gradingNoteText(q, w);
          if (txt) {
            const gnote = el('div', 'note', txt);
            gnote.prepend(vmGlyphEl('grading'));   /* rider #3: the note leads with the family glyph (the panel rows stay plain by scope) */
            growEl.append(gnote);
          }
        }
      body.append(growEl);
      /* acceptpack rider #2: the marked-manual family owns the fold's
       *  manual-marking note too (badge + fold render under one key). */
      if (q.markingStyle === 'manual' && VIEW_NOISE.has('marked-manual')) {
        const mnote = el('div', 'note', uiT('ui.folds.manual-note'));
        mnote.prepend(vmGlyphEl('marked-manual'));   /* rider #3 */
        body.append(mnote);
      }
    } else {
      /* K/Round K ("add the missing answer"): a flagged essay with NO model
       * answer renders an EMPTY answer region to type into — the same
       * grader surface the answer-edit has, so the typed answer rides the
       * exact same capture → SESSION_EDITS → graderinfo pipeline (students
       * NEVER see graderinfo by construction — the student-view NEVER-list
       * stays untouched). Read mode without an answer stays quiet: the
       * flag chip and the Add-the-missing-answer route carry the state. */
      /* acceptpack (Round E, 9 Dec 2026): the comments family gates the
       *  grader-notes case alone; the answer-missing edit AFFORDANCE (no
       *  graderInfo, edit mode) stays mounted - it is editing chrome, not
       *  a note. The carried block now names its family: 'preview-rich
       *  gnotes' at this seat. */
      const giGhost = !q.graderInfo && editOn && modelAnswerMissing(q);
      if (VIEW_NOISE.has('comments') ? (!!q.graderInfo || giGhost) : giGhost) {
        const inote = el('div', 'note', uiT('ui.folds.indicative-note'));
        /* riders #2+#3: the comments glyph is family decoration - it rides the
         *  key alone; the note itself (author substance + the edit affordance
         *  that mounts even with the key off) never hides. */
        if (VIEW_NOISE.has('comments')) inote.prepend(vmGlyphEl('comments'));
        body.append(inote);
        const gi = el('div', 'preview-rich' + (q.graderInfo ? ' gnotes' : ' grader-missing'));
        if (q.graderInfo) gi.innerHTML = previewMarkup(q.graderInfo, blobMap, paper.fileName);
        else gi.dataset.ph = uiT('ui.folds.grader-ghost');   /* G2: empty-answer ghost via attr(data-ph) — follows the locale */
        if (editOn) {
          /* H/Round H rider R1 (29 Nov): the answer contenteditable declares
           *  itself to the accessibility tree — role + aria-label name what
           *  the box edits. UI-only: the capture serialises innerHTML, so
           *  nothing here can ever move an export byte; visible-state
           *  behavior unchanged. */
          gi.setAttribute('role', 'textbox');
          gi.setAttribute('aria-label', uiT('ui.folds.model-answer-aria'));
          bindEditable(gi, paper, q, 'grader', blobMap, q.graderInfo || '');
        }
        body.append(gi);
      }
      if (q.html.includes('<table')) body.append(chip(uiT('ui.folds.data-table'), 'ok'));
    }
    if (q.files && q.files.length) {
      body.append(el('div', 'note', uiT('ui.pictures.embedded-note', q.files.map((f) => f.name +
        (f.supported ? '' : uiT('ui.pictures.unsupported-suffix'))).join(', '))));
      /* D-18 (spec 2–3): the unsupported picture's CTA mounts INSIDE the
       * preview placeholder slot — where the missing image is — as a
       * prominent accent button, instead of hiding at the fold bottom.
       * ONE entry point per picture: the bottom row yields for exactly the
       * names the slot serves (orphans with no rendered placeholder fall
       * back to the bottom row); supported/replaced pictures keep today's
       * quiet bottom control; post-replacement the placeholder — and with
       * it the CTA — is gone, so the quiet “replacing …” row takes over. */
      const slotServed = new Set();
      for (const note of body.querySelectorAll('.emf-note[data-pict]')) {
        const nm = note.dataset.pict;
        if (slotServed.has(nm)) continue;   // one button per picture
        const fe = q.files.find((f) => f.name === nm);
        if (fe && fe.supported) continue;   // replaced already → bottom row owns it
        slotServed.add(nm);
        const cta = el('button', 'picbtn piccta');
        cta.type = 'button';
        cta.contentEditable = 'false';   // D-28: stay a clickable button inside an editable region
        cta.textContent = uiT('ui.pictures.cta', nm, (fe && fe.ext) || uiT('ui.pictures.this-format'));
        /* re-picks stay rooted at the same media name the slot serves (the
         * ORIGINAL for an unreplaced picture) — latest choice wins. */
        cta.addEventListener('click', () => onChoosePicture(paper.fileName, nm, cta));
        note.append(cta);
      }
      /* D-17: per-picture replacement controls — every embedded picture gets
       * one entry point (D-18: in-slot for unsupported, bottom row for the
       * rest). The swap is per conversion: the .docx on disk is never
       * modified. */
      for (const f of q.files) {
        /* rep: this CURRENT picture is a replacement (marker keyed by root) */
        const rep = (q.replacements || []).find((x) => x.to === f.name);
        if (!rep && slotServed.has(f.name)) continue;   // the slot carries the one button
        const row = el('div', 'picrow');
        if (rep) row.append(el('span', 'note',
          uiT('ui.pictures.replacing', rep.from, rep.to)));
        const btn = el('button', 'picbtn');
        btn.type = 'button';
        btn.textContent = rep ? uiT('ui.pictures.choose-different')
          : uiT('ui.pictures.choose-replacement');
        if (!f.supported)
          btn.textContent = uiT('ui.pictures.cta', f.name, f.ext || uiT('ui.pictures.this-format'));
        /* re-picks stay rooted at the ORIGINAL media name so the latest
         * choice wins (one map entry, one marker — never a chain). */
        btn.addEventListener('click', () => onChoosePicture(paper.fileName,
          rep ? rep.from : f.name, btn));
        row.append(btn);
        body.append(row);
      }
    }
    /* D-19: PREVIEW-ONLY typeset math — KaTeX rewrites just the equation
     * spans inside the preview containers (stem/options/marking notes all
     * live under body). Raw view = the untouched parser markup; the toggle
     * re-renders through reparseAll, so both views are one click. Model,
     * chips, writer and export bytes never see this layer. */
    applyMathView(body, SETTINGS.mathView);

    for (const f of q.flags) {   /* riders #2+#3: the GLYPH rides its key (decoration);
      *  the flag message never hides (substance - the guardbox precedent). */
      const fbc = chip(f.code + ': ' + f.message, 'warn');
      const fKey = f.code === 'multiple-correct-answers' ? 'multi-correct' : 'flags';
      if (VIEW_NOISE.has(fKey)) fbc.prepend(vmGlyphEl(fKey));
      body.append(fbc);
    }
    /* K/Round K (EASE: the flagged card itself carries the route to the
     * remedy, the label names the outcome): one click turns editing on if
     * needed, opens this fold and puts the caret in the empty answer
     * region. Visible whenever the answer is missing — the fold is the
     * flagged card's surface the card-top cross-reference already jumps to. */
    if (modelAnswerMissing(q)) {
      const addBtn = el('button', 'svbtn', uiT('ui.folds.add-answer'));
      addBtn.type = 'button';
      addBtn.title = uiT('ui.folds.add-answer-title');
      addBtn.addEventListener('click', () => {
        const entry = PAPERS.find((en) => en.paper === paper);
        if (!EDITING_ON.has(paper.fileName)) {
          EDITING_ON.add(paper.fileName);
          renderAllCards();
        }
        const host2 = entry && entry.cardEl;
        if (!host2) return;
        const det2 = host2.querySelector('details.q[data-qid="' + q.id + '"]');
        if (det2) det2.open = true;
        const region = det2 && det2.querySelector('[data-edrole="grader"]');
        if (region) { region.scrollIntoView({ block: 'center' }); region.focus(); }
      });
      body.append(addBtn);
    }
    /* edtex (V16, 8 Dec 2026): the fold's LAST content section - the
     *  source panel. edit-mode only (the panel edits model bytes, exactly
     *  like the editbar); its open state is the toolbar's own toggle
     *  (SOURCE_OPEN, session-only). It composes AFTER the markers, chips
     *  and add-answer button, and AFTER applyMathView - the panel is form
     *  values (textareas), never math spans, so the typeset pass cannot
     *  see it. Pure chrome: with or without the panel, the export reads
     *  the same model and writes the same bytes. */
    if (editOn && SOURCE_OPEN.has(paper.fileName + '#' + q.id))
      body.append(sourcePanel(paper, q));
    det.append(body);
    /* D-18 (spec 1): reopen preferences always win; on the FIRST render after
     * a fresh parse a flagged fold defaults OPEN — a default, not a
     * preference: nothing is written into the reopen pipeline, users close
     * folds freely, and later re-renders honor exactly their choices. */
    const reopenHas = !!(prefs && prefs.reopen && prefs.reopen.has(q.id));
    if (reopenHas) det.open = true;
    if (q.flags.length) {
      flaggedDets.push(det);
      if (freshRender && !reopenHas) det.open = true;
    }
    card.append(det);
    if (q.files && q.files.some((f) => !f.supported)) unsupDets.push(det);   /* v7 */
    if (q.flags.some((f) => f.code === 'missing-model-answer')) noModelDets.push(det);   /* v7 */

  }
  /* D/Round D4: every question fold now exists — the control's label
   *  settles from the live fold states (fresh renders auto-open the
   *  flagged ones, onto a mostly-closed card: "Expand all questions"). */
  foldsSync();
  /* D-18 (spec 4): the card-top flag chip is now a control — click opens
   * every flagged fold and jumps to the first; its text already carries the
   * preview-label cross-references (A27 → listed as MCQ-27 below). Exported
   * names stay A#/B# (hard D-16 boundary). */
  if (flaggedQs.length && flaggedDets.length) {
    flagChip.classList.add('link');
    flagChip.title = uiT('ui.card.flag-chip-title');
    flagChip.addEventListener('click', () => {
      for (const d of flaggedDets) d.open = true;
      flaggedDets[0].scrollIntoView({ block: 'center' });
    });
  }
  /* v7: the two action chips' scoped K routes - the D-18 flag-chip route
   * cloned per family. PREVIEW-ONLY text: no store writes, no model
   * changes, zero export bytes; count>0 re-derives on every render, so
   * a fixed picture or a typed answer drops its chip by its own count
   * law on the next re-render. */
  if (unsupChip && unsupDets.length) {
    unsupChip.addEventListener('click', () => {
      for (const d of unsupDets) d.open = true;
      unsupDets[0].scrollIntoView({ block: 'center' });
    });
  }
  if (modelChip && noModelDets.length) {
    modelChip.addEventListener('click', () => {
      for (const d of noModelDets) d.open = true;
      noModelDets[0].scrollIntoView({ block: 'center' });
    });
  }

  /* C/Round C1: the visible, restorable tombstone — one row per removed
   *  question, its label + first words, one click back. Rendered in read
   *  mode too (never silent); the remove button itself is edit-mode-only. */
  if (removedQs.length) {
    const det = el('details', 'q');
    const summary = el('summary');
    summary.append(el('span', 'qname', uiT('ui.remove.heading')));
    summary.append(el('span', 'note', uiT('ui.remove.summary', removedQs.length)));
    det.append(summary);
    const body = el('div', 'body');
    for (const q of removedQs) {
      const row = el('div', 'editrow');
      row.append(el('span', 'note', removedLabel(paper, q) + ' \u00b7 ' +
        (q.text || '').replace(/\s+/g, ' ').slice(0, 80)));
      const restore = el('button', 'editadd', uiT('ui.remove.restore', removedLabel(paper, q)));
      restore.type = 'button';
      restore.title = uiT('ui.remove.restore-title', removedLabel(paper, q));
      restore.addEventListener('click', () => onRestoreQuestion(paper, q));
      row.append(restore);
      body.append(row);
    }
    det.append(body);
    card.append(det);
  }
  /* C/Round C2: the add-question row at the end of the card — edit-mode-only,
   *  like the ✕ bar (the low-stakes answer to "my question is missing":
   *  append a blank, type it, done). Placement: the end of the paper; the
   *  number continues the same type's sequence, honouring leadingZeros like
   *  the parse's own. E/Round E1: this is the SECOND mount of the same
   *  builder that renders the quick-add row under the card-top controls —
   *  note, labels and titles stay verbatim, the two rows identical by
   *  construction. */
  if (EDITING_ON.has(paper.fileName))
    card.append(buildAddQuestionRow(paper));
  /* Gate-3 review list (D-13 wording): dropped boilerplate, [after stop
   *  phrase] lines and parse notes stay reviewable — never silently deleted. */
  /* B/auditfaq (9 Dec 2026): THE AUDIT PANEL - the same builder as the
     zero-question mount: the card's review fold groups the parse's own
     dropped lines and parse warnings with the flags, grading and
     source evidence of the kept questions, every category labeled +
     counted in the fixed taxonomy order, the view narrowed by the
     top-bar filter. The U6 hooks law carries - .reviewfold on the
     fold, .note-warn on the parse rows; the export bytes never hear
     about any of it (view-only collector). */
  const auditFold = buildAuditPanel(paper);
  if (auditFold) card.append(auditFold);

  // D-11 export: validate, bundle (moodle.xml + images when present), offer
  // the download — gated by the Gate-3 export guard and the output mode.
  // Errors surface as chips — never silent.
  const exportData = buildMoodleExport(paper);
  /* E/Round E3: the grouped-order export note shared by BOTH output-mode
   *  branches — the order this download carries stays visible all the way
   *  to the file (D-17: never silent; a partition is a real order choice,
   *  the standing export note lines stay true in their own words). */
  const groupedOrderNote = grouped
    ? uiT('ui.export.grouped-order',
      grouped === 'mcq'
        ? uiT('ui.grouping.section-mcq', kept.filter((x) => x.type === 'multichoice').length)
        : uiT('ui.grouping.section-essay', kept.filter((x) => x.type !== 'multichoice').length),
      grouped === 'mcq'
        ? uiT('ui.grouping.section-essay', kept.filter((x) => x.type !== 'multichoice').length)
        : uiT('ui.grouping.section-mcq', kept.filter((x) => x.type === 'multichoice').length))
    : '';
  if (exportData.error) {
    card.append(chip(uiT('ui.export.blocked-detail', exportData.error), 'bad'));
  } else if (SETTINGS.outputMode === 'combined') {
    card.append(el('p', 'export-note', uiT('ui.export.combined-mode-note')));
    if (grouped) card.append(el('p', 'export-note', groupedOrderNote));
  } else {
    card.append(el('p', 'export-note',
      uiT('ui.export.line', exportData.filename, exportData.files.length
        ? uiT('ui.export.zip-tail', exportData.files.length)
        : embedNoteTail(exportData.xml))));
    if (grouped) card.append(el('p', 'export-note', groupedOrderNote));
    /* D-17: export-card audit line — the substitution stays visible all the
     * way to the download (chip + this line; never silent). */
    const repList = [];
    for (const q of kept) for (const x of (q.replacements || []))
      repList.push(q.id + ' ' + x.from + ' \u2192 ' + x.to);
    if (repList.length) card.append(el('p', 'export-note',
      uiT('ui.export.replacements-card', repList.join(' · '))));
    /* D-28: hand-edit audit line — the session's edits stay visible all the
     * way to the download (D-17: never silent). */
    const editAudits = editsAuditList(paper);
    if (editAudits.length) card.append(el('p', 'export-note',
      uiT('ui.export.hand-edits-card', editAudits.join(' · '))));
    const blockers = exportBlockers(paper);
    const waived = !SETTINGS.exportGuard || ALLOW_ANYWAY.has(paper.fileName);
    if (blockers.length && !waived) {
      /* Gate-3 export guard (D-11): download paused while questions lack a
       * resolved answer. Allow-anyway is an explicit, per-card human choice. */
      const box = el('div', 'guardbox');
      box.append(el('div', '', uiT('ui.guard.paused-card', blockers.length,
        blockers.map((b) => b.id + ' (' + b.codes.map(plainFlag).join(' + ') + ')').join(', '))));
      const lbl = el('label', '');
      const cb = el('input'); cb.type = 'checkbox';
      lbl.append(cb, document.createTextNode(' ' + uiT('ui.guard.allow-anyway')));
      cb.addEventListener('change', () => {
        if (cb.checked) {
          ALLOW_ANYWAY.add(paper.fileName);
          const entry = PAPERS.find((e) => e.paper === paper);
          if (entry) rerenderPaper(entry);
        }
      });
      box.append(lbl);
      card.append(box);
    } else {
      /* D-28: the bundle builds at CLICK from the live model — a capture
       * whose blur fired inside the very click at Download is always in the
       * bytes. Same user-facing shape as the prepared-blob wiring, minus
       * the staleness window. I/Round I J3: the same one wiring carries
       * the per-type subset exports (Export MCQ only / Export SAQ only)
       * — one fresh build per click, one code path for all three. */
      const wireDownload = (btn, opts, labelText) => {
        btn.type = 'button';
        btn.addEventListener('click', () => {
          btn.disabled = true;
          btn.textContent = uiT('ui.export.preparing');
          const fresh = buildMoodleExport(paper, opts);
          if (fresh.error) {
            btn.textContent = uiT('ui.export.failed');
            card.append(chip(uiT('ui.export.blocked-detail', fresh.error), 'bad'));
            return;
          }
          moodleExportBlob(fresh).then((out) => {
            btn.disabled = false;
            btn.textContent = labelText(out.filename);
            const a = document.createElement('a');
            a.href = URL.createObjectURL(out.blob);
            a.download = out.filename;
            document.body.append(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 10000);
          }).catch((err) => {
            btn.textContent = uiT('ui.export.failed');
            card.append(chip(uiT('ui.export.failed-detail', err && err.message ? err.message : String(err)), 'bad'));
          });
        });
      };
      const controls = el('div', 'export-controls');
      const btn = el('button', 'download', uiT('ui.export.download', exportData.filename));
      wireDownload(btn, null, (f) => uiT('ui.export.download', f));
      controls.append(btn);
      /* I/Round I J3 (pack: two new controls beside the existing export
       * control): the per-type subset export of one question type. A
       * control renders only when its type is PRESENT in the kept set —
       * an affordance that presupposes content does not render (the
       * card-top precedent) — so the file can never be an empty quiz.
       * Both share the main download's guard posture (this branch IS
       * the unblocked one) and its button.download class family, so the
       * guard's own absence rows stay truthful. The aria variant names
       * the concrete file (the visible label alone does not carry it);
       * the filename comes from the writer's own naming rule via a
       * render-time probe of the SAME builder the click re-runs. */
      const subsetExport = (moodleType, labelKey, ariaKey, typeSuffix) => {
        const n = kept.filter((x) => (moodleType === 'multichoice'
          ? x.type === 'multichoice' : x.type !== 'multichoice')).length;
        if (!n) return;
        const probe = buildMoodleExport(paper, { typeFilter: moodleType, typeSuffix: typeSuffix });
        if (probe.error) {
          card.append(chip(uiT('ui.export.blocked-detail', probe.error), 'bad'));
          return;
        }
        const b = el('button', 'download subset', uiT(labelKey));
        b.setAttribute('aria-label', uiT(ariaKey, probe.filename));
        wireDownload(b, { typeFilter: moodleType, typeSuffix: typeSuffix }, () => uiT(labelKey));
        controls.append(b);
      };
      subsetExport('multichoice', 'ui.export.mcq-only', 'ui.export.mcq-only-aria', '-MCQ');
      subsetExport('essay', 'ui.export.saq-only', 'ui.export.saq-only-aria', '-SAQ');
      card.append(controls);
      if (blockers.length && waived)
        card.append(el('div', 'note', uiT('ui.export.allowed',
          blockers.length ? blockers.map((b) => b.id).join(', ') : '')));
    }
  }
  if (prefs && prefs.replaceCard) prefs.replaceCard.replaceWith(card);
  else host.append(card);
  /* D-18 (spec 1): fresh parse, first render — scroll the FIRST flagged fold
   * into view (several fresh drops each scroll their own card; the last one
   * lands in view). Targeted re-renders (replaceCard) never scroll. */
  if (freshRender && flaggedDets.length)
    flaggedDets[0].scrollIntoView({ block: 'center' });
  return card;
}

function renderSelfTestCard(host, record) {
  const card = el('section', 'card');
  card.append(el('h3', '', 'Self-test · ' + record.name));
  const verdict = el('div', 'stresult', record.allPassed ? '✅ PASS — ' + record.passed + '/' + record.total + ' assertions' : '❌ FAIL — ' + record.passed + '/' + record.total + ' assertions');
  card.append(verdict);
  const table = document.createElement('table');
  table.className = 'assert';
  table.innerHTML = '<thead><tr><th>assertion</th><th>detail</th><th>result</th></tr></thead>';
  for (const r of record.results) {
    const tr = document.createElement('tr');
    const td1 = el('td', '', r.name);
    const td2 = el('td', 'v', r.detail);
    const td3 = el('td', '', r.ok ? 'PASS' : 'FAIL');
    td3.className = r.ok ? 'pass' : 'fail';
    tr.append(td1, td2, td3);
    table.append(tr);
  }
  card.append(table);
  host.append(card);
}

async function handleFiles(files) {
  const host = $('#cards');
  if (SELFTEST_MODE) {
    /* Gate 3: drop-based self-test in every mode (CSP connect-src 'none' —
     * nothing is fetched). Matching drops accumulate in a page-lifetime
     * store, then the whole matrix re-runs over everything held so far. */
    const noMatch = [];
    for (const file of files) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const sha = sha256Bytes(bytes);
      const key = Object.keys(FIXTURE_PINS).find((k) => FIXTURE_PINS[k].sha256 === sha);
      if (!key) {
        noMatch.push({ name: file.name, sha });
        console.error('SELFTEST_NO_MATCH', file.name, sha);
      } else {
        SELFTEST_BYTES[key] = bytes;
        if (!SELFTEST_LOADED.has(key)) SELFTEST_LOADED.add(key);
      }
    }
    host.textContent = '';
    for (const nm of noMatch) renderPaperCard(host, nm.name,
      'self-test: dropped file matches no pinned fixture (sha256=' + nm.sha + ')');
    await runSelfTestSuites({ host, bytes: Object.assign({}, SELFTEST_BYTES) });
    updateSelftestHint();
    return;
  }
  /* Gate 3 (D-11 live re-parse): files are HELD; every drop re-parses
   * everything so settings, manual overrides and the export guard all apply
   * to the whole loaded set. The file NAME is the identity — overrides,
   * allow-anyway and blob previews are keyed by it — so a re-dropped same-
   * name file replaces the older copy. */
  for (const file of files) {
    const ix = FILES.findIndex((f) => f.name === file.name);
    if (ix >= 0) FILES[ix] = file; else FILES.push(file);
  }
  await reparseAll();
}

function wireUi() {
  initI18n();   /* G/Round G: the locale decision runs before any boot render (00-i18n) */
  const zone = $('#dropzone');
  const input = $('#file-input');
  if (SELFTEST_MODE) {
    const banner = $('#selftest-banner');
    banner.hidden = false;
    const blurb = banner.querySelector('p');
    /* K/Round K (copy rider): the banner count derives from FIXTURE_PINS —
       it can never go stale again as fixtures join the pinned set.
       U/Rider U9: the blurb itself now paints inside updateSelftestHint
       (called just below, and again by 11's loader when its dynamic
       merge lands), so the count follows the overlay instead of the
       stale boot-time snapshot. */
    zone.querySelector('.big').textContent = 'Self-test: drop the fixture .docx files here — any order';
    updateSelftestHint();
    /* G2: the three nodes above are the self-test's own harness chrome —
     * English by mandate, and LIVE (they carry the pinned/loaded counts).
     * Strip their data-i18n hooks so a suite-driven setUiLang re-hydration
     * can never clobber the live counting text with the static dictionary
     * copy. The banner h2 keeps its hook: it renders the mandated harness
     * key (shell.selftest.h2), byte-English in every locale. */
    if (blurb) blurb.removeAttribute('data-i18n');
    zone.querySelector('.big').removeAttribute('data-i18n');
    const selftestHint = zone.querySelector('.hint');
    if (selftestHint) selftestHint.removeAttribute('data-i18n');
  } else {
    /* Gate-3 settings panel (D-11): persisted settings stay NORMAL-MODE
     *  only \u2014 the self-test page never reads localStorage and always runs
     *  suites from DEFAULT_SETTINGS. V2 builds the PANEL itself in both
     *  modes though: it is pure chrome over SETTINGS plus the QOG home,
     *  and the suites read its DOM directly. */
    loadPersistedSettings();
  }
  buildAppBar();   /* V4 (Round V part 2): the bar mounts BEFORE its content \u2014 the ONE picker is adopted here, the ONE #settings panel parents itself into the bar at its own tail below, and the trigger is born truthful by that same tail */
  buildSettingsPanel();   /* V2: BOTH modes \u2014 the panel mounts everywhere; V4 homes it inside the bar (the retired drawer's gear tab and tile are past) */
  initUiTheme();   /* v6: attribute first (light under the default), then the ONE live media listener for the auto rung \u2014 both modes; the self-test's own row drives this same door */
  /* G/Round G2 (D-36): the language selector is live in BOTH modes (the
   * suites drive setUiLang too); a switch persists 'ui.lang' (normal mode
   * only — 00-i18n's rule) and runs the registered rerenderers. Registered
   * here, in order: (1) the selector value sync (a programmatic switch keeps
   * the <select> honest); (2) the settings panel rebuild — SETTING_LABELS and
   * the built panel cache uiT at build time, so the panel must re-build at
   * the new locale (normal mode only: self-test builds the panel once at boot, English, and its own rows keep the language explicit); (3)
   * reparseAll, the DEEP rerenderer — it re-composes every card at the new
   * locale from the same stored bytes and re-applies picture replacements,
   * added questions, session edits and manual overrides (reparseAll's own
   * keepOpen/edit/override replay), so a language switch never loses session
   * state and never touches export bytes (self-test forces en; the writer
   * never serialises message prose). 13-about-panel registers its own
   * re-mount at ITS load (normal mode, after this wireUi() call returns). */
  const langSel = $('#ui-lang-select');
  if (langSel) {
    langSel.value = UI_LANG;
    langSel.addEventListener('change', () => setUiLang(langSel.value));
    registerUiRerenderer(() => { langSel.value = UI_LANG; });
  }
  if (!SELFTEST_MODE) registerUiRerenderer(() => buildSettingsPanel());
  registerUiRerenderer(() => { reparseAll(); });
  /* B/auditfaq: the FAQ re-mount - a locale switch rebuilds the
     per-locale surface exactly once (remove + rebuild, the 13-about
     idiom; ZERO stacking), an OPEN overlay survives the re-mount
     still open, and the held search state re-applies verbatim to the
     fresh mounts (the honest re-measure at the new culture). The
     !old guard keeps it inert until the dialog first mounts; the
     about walker's normal-mode-only gate is deliberately absent
     here - the self-test page drives this law too. */
  registerUiRerenderer(() => {
    const old = document.getElementById('help');
    if (!old) return;
    const wasOpen = !!old.open;
    old.remove();
    buildHelpDialog();
    if (wasOpen) {
      const dlg = document.getElementById('help');
      if (dlg && typeof dlg.showModal === 'function') { try { dlg.showModal(); } catch (e) {} }
    }
  });
  zone.addEventListener('click', () => input.click());
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') input.click(); });
  input.addEventListener('change', () => { if (input.files.length) handleFiles(Array.from(input.files)); input.value = ''; });
  ['dragenter', 'dragover'].forEach((evt) => zone.addEventListener(evt, (e) => {
    e.preventDefault(); zone.classList.add('drag');
  }));
  ['dragleave', 'drop'].forEach((evt) => zone.addEventListener(evt, (e) => {
    e.preventDefault(); zone.classList.remove('drag');
  }));
  zone.addEventListener('drop', (e) => {
    const files = Array.from(e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files : []);
    const docx = files.filter((f) => /\.docx$/i.test(f.name));
    if (files.length && !docx.length) { alert(uiT('ui.alerts.docx-only')); return; }
    if (docx.length) handleFiles(docx);
  });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());
  /* D/Round D3 (user ask, 29 Nov): "Back to top" — page-level, appears only
   *  once the page is scrolled (past ~one drop-zone height; hidden at the
   *  top), scrolls back smoothly on one click, and never interferes with
   *  the cards (fixed, outside #cards, no card state is touched). The
   *  passive listener is the whole wiring: DOM-only, view-only. */
  const btt = el('button', '', uiT('ui.btt.label'));
  btt.type = 'button';
  btt.id = 'back-to-top';
  btt.title = uiT('ui.btt.title');
  btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const bttSync = () => btt.classList.toggle('show',
    (window.scrollY || document.documentElement.scrollTop || 0) > 300);
  window.addEventListener('scroll', bttSync, { passive: true });
  bttSync();
  document.body.append(btt);
  /* G2: the back-to-top chrome composes from uiT too, but it lives outside
   * #cards and outside the shell hooks — the hydrate + reparseAll pair
   * would otherwise miss it on every language switch. Its re-registration
   * completes the rerenderer set: shell (hydrateShellTexts), cards
   * (reparseAll), settings (panel rebuild), About (13-about-panel's own
   * self-mount), selector sync, and this. */
  registerUiRerenderer(() => {
    btt.textContent = uiT('ui.btt.label');
    btt.title = uiT('ui.btt.title');
  });
  registerUiRerenderer(() => { buildAppBar(); });   /* V4: the bar re-builds on every setUiLang \u2014 after the btt chrome, so the rerenderer order ends ...btt, bar, about (13 registers its own at load); the carried nodes re-home into the fresh bar before the old one leaves */
  wireAppBarGlobalRules();   /* V4: the once-flagged document chrome (the pointer + key close rules live in the bar family block above) */
}

wireUi();

/* W/Round W (7 Dec 2026): the guarded service-worker registration - the PWA
 * layer can never break the boot. The guard chain, in order: scheme (http: or
 * https: ONLY - the file:// USER mode and every other protocol is a SILENT
 * NO-OP: the recorder is never created and the app behaves byte-identically
 * there, pinned by the w/pwa-install suite's protocol-branched legs), API
 * ('serviceWorker' in navigator + isSecureContext), and the whole block
 * inside try/catch. The one boot-time observable is the recorder
 * window.__SW_BOOT__ = { offered, href, scope, state, err } - the suite's
 * in-page channel; the registration promise is never awaited by the boot.
 * sw.js itself is the app's own local file (script-src 'self' admits it);
 * its cache holds exactly the 25 local assets it declares at install. */
(function () {
  try {
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    window.__SW_BOOT__ = { offered: true, href: 'sw.js', scope: './', state: 'pending', err: null };
    navigator.serviceWorker.register('sw.js', { scope: './' })
      .then(function () { window.__SW_BOOT__.state = 'ready'; })
      .catch(function (err) { window.__SW_BOOT__.state = 'blocked'; window.__SW_BOOT__.err = String(err); });
  } catch (err) { /* the PWA layer can never break the boot */ }
})();
