'use strict';
/* ════════════════════════════════════════════════════════════════════════
   SECTION 0 — I18N (Round G, D-36, 29 Nov 2026): the string dictionary.
   Every user-visible product string — shell chrome, cards, folds, chips,
   dialogs, banners, guards, the About panel — lives HERE as data; the
   modules render through uiT(). en is the DEFAULT CULTURE and byte-ratified:
   each en value equals the literal it replaced, so the self-test matrix
   re-measures every standing pin unchanged (the G1 gate). The pl + fa
   cultures arrive with G2.

   Key rules: stable ASCII keys namespaced by surface (shell, about, ui);
   non-ASCII values source-encoded \uXXXX (house style); an English comment
   above every key; parameterised strings are functions taking those
   parameters. NEVER localised: docx-derived content, export bytes, stamp
   names, idnumbers, file names, the LICENSE body, THIRD-PARTY-NOTICES.md,
   and self-test/harness chrome (those keys stay English in every culture,
   tagged HARNESS below). Counts render in Western digits in all cultures.

   Load order: first app script, but with NO side effects of its own —
   12-ui's wireUi() opens with initI18n() (SELFTEST_MODE exists there), so
   the first DOM render already sits at the effective locale. Self-test
   mode forces en and never reads or writes storage (the standing SETTINGS
   rule); normal mode reads localStorage 'ui.lang' — unreadable or blocked
   storage falls back to en with zero console errors. fa alone sets
   <html dir="rtl" lang="fa-IR">; en restores the document's original
   state (lang="en-GB", no dir attribute). The static shell nodes carry
   data-i18n hooks filled by hydrateShellTexts() at boot and on every
   switch; registerUiRerenderer() collects the per-surface rebuild hooks
   setUiLang() runs after a switch (G2 selector).
   ════════════════════════════════════════════════════════════════════════ */

const I18N_UI_LANGS = ['en', 'pl', 'fa'];
/* The document tag each culture sets on <html>. */
const I18N_LANG_TAG = { en: 'en-GB', pl: 'pl-PL', fa: 'fa-IR' };
/* Storage key for the chosen language (the G2 selector persists here). */
const I18N_LANG_STORAGE_KEY = 'ui.lang';

/* Effective locale — moved ONLY by initI18n()/setUiLang(). */
let UI_LANG = 'en';
/* Re-render hooks for a language switch (cards, settings, About — G2). */
const I18N_RERENDERERS = [];

function normalizeUiLang(raw) {
  const v = String(raw == null ? '' : raw).trim().toLowerCase();
  return I18N_UI_LANGS.indexOf(v) >= 0 ? v : '';
}
function readUiLang() {
  try {
    const v = normalizeUiLang(localStorage.getItem(I18N_LANG_STORAGE_KEY));
    return v || 'en';
  } catch (e) { return 'en'; }   /* blocked storage (file://) → English, never an error */
}
function uiT(key) {
  const args = Array.prototype.slice.call(arguments, 1);
  const table = (I18N[UI_LANG] && I18N[UI_LANG][key] !== undefined) ? I18N[UI_LANG] : I18N.en;
  const v = table[key];
  if (v === undefined) return key;   /* a missing key renders its own name — loud, never silent */
  return typeof v === 'function' ? v.apply(null, args) : v;
}
function i18nApplyDocumentLocale() {
  const root = document.documentElement;
  root.setAttribute('lang', I18N_LANG_TAG[UI_LANG] || 'en-GB');
  if (UI_LANG === 'fa') root.setAttribute('dir', 'rtl');
  else root.removeAttribute('dir');   /* en/pl stay LTR; en restores the original attribute state */
}
function hydrateShellTexts() {
  const doc = document;
  doc.querySelectorAll('[data-i18n]').forEach(function (n) {
    n.textContent = uiT(n.getAttribute('data-i18n'));
  });
  doc.querySelectorAll('[data-i18n-title]').forEach(function (n) {
    n.title = uiT(n.getAttribute('data-i18n-title'));
  });
  doc.querySelectorAll('[data-i18n-aria-label]').forEach(function (n) {
    n.setAttribute('aria-label', uiT(n.getAttribute('data-i18n-aria-label')));
  });
  if (I18N.en['shell.title'] !== undefined) doc.title = uiT('shell.title');
}
/** Modules register their per-surface rebuild hook here; setUiLang runs
 *  them after the locale + shell are applied (cards, settings, About). */
function registerUiRerenderer(fn) { if (typeof fn === 'function') I18N_RERENDERERS.push(fn); }
/** The boot decision — first statement of wireUi() (12-ui), when SELFTEST_MODE
 *  exists. Self-test forces en and never touches storage (deterministic
 *  evidence, the standing SETTINGS rule); normal mode reads ui.lang, and an
 *  unreadable or absent value defaults to en. */
function initI18n() {
  UI_LANG = (typeof SELFTEST_MODE !== 'undefined' && SELFTEST_MODE) ? 'en' : readUiLang();
  i18nApplyDocumentLocale();
  hydrateShellTexts();
}
/** Switch the effective locale (the G2 selector + its suites). Applies the
 *  root lang/dir, re-hydrates the shell, persists (never in self-test
 *  mode), then runs every registered re-renderer. */
function setUiLang(lang) {
  UI_LANG = normalizeUiLang(lang) || 'en';
  i18nApplyDocumentLocale();
  hydrateShellTexts();
  if (typeof SELFTEST_MODE === 'undefined' || !SELFTEST_MODE) {
    try { localStorage.setItem(I18N_LANG_STORAGE_KEY, UI_LANG); } catch (e) {}
  }
  for (const fn of I18N_RERENDERERS) fn();
}

const I18N = {
  en: {
    /* ── shell chrome (word-to-moodle.html static nodes) ─────────────── */
    /* Browser tab title. The shell SOURCE keeps the English text (the tab
       needs text before scripts run); hydration re-states it per locale. */
    'shell.title': 'Word exam papers \u2192 Moodle XML \u2014 offline converter',
    /* The page's h1 header line. */
    'shell.h1': 'Word exam papers \u2192 Moodle XML',
    /* V/Round V part 2 (v4): the app bar's brand line - the one sanctioned
       title-case mint of the bar family; the bar renders it per locale. */
    'shell.brand': 'Paper Converter',
    /* The intro paragraph under the h1 (en wrap bytes preserved exactly). */
    'shell.sub': 'Drop lecturer-prepared exam papers (.docx) below. Files are parsed locally, in your browser \u2014\n     nothing is uploaded anywhere. Review the preview and flags before any Moodle import.',
    /* Dropzone accessibility label (also the automation-facing button text). */
    'shell.dropzone.label': 'Choose or drop .docx exam papers',
    /* The dropzone main line. */
    'shell.dropzone.big': 'Drag & drop paper .docx files here \u2014 or click to choose',
    /* The dropzone hint line (middot separators, Western digits). */
    'shell.dropzone.hint': 'Multiple files welcome \u00B7 .docx only \u00B7 completely offline',
    /* The footer note under the cards (en wrap bytes preserved exactly). */
    'shell.note': 'Everything runs locally in your browser \u2014 no uploads. Review each paper\'s\n     preview and flags, adjust Settings if a paper marks answers a different way, then download\n     the Moodle XML package and import it into a Moodle question bank via\n     Question bank \u2192 Import \u2192 Moodle XML format. Self-test: add ?selftest=1\n     (docs/backlog.md has the gate status).',
    /* The self-test banner. HARNESS: self-test chrome stays English in every
       culture; its keys exist in all cultures with these English values. */
    'shell.selftest.h2': 'Self-test mode (?selftest=1)',
    'shell.selftest.p': 'Drop the pinned fixture .docx files below, in any order \u2014 one per fixture.\n       Every dropped file is hash-matched to its pinned fixture, then all available\n       suites re-run automatically (a summary and full checklist appear, and log to the console).\n       Load them all for the full matrix.',

    /* The G2 language selector: its visible label and its aria-label. The
       options themselves stay fixed (English / Polski / فارسی) \u2014 every
       language is named in its own language in every culture. */
    'shell.lang.label': 'Language',
    'shell.lang.aria': 'Choose the interface language',

    /* ── About & license panel (13-about-panel.js) ───────────────────── */
    /* The toggle button under the cards. */
    'about.toggle': 'About & license',
    /* Its hover-tooltip title (the spec's wording). */
    'about.toggleTitle': 'What this converter is, who owns it, and the licences of the libraries it contains.',
    /* Panel heading. */
    'about.h2': 'About this converter',
    /* What the converter is and the no-network promise. */
    'about.p1': 'Word exam papers (.docx) \u2192 Moodle XML. The conversion happens entirely in your browser: no network requests are possible, and exam papers never leave your machine.',
    /* Copyright line — legal text. en is the master; pl holds it
       byte-verbatim; fa carries the author's own words (Rider U7). */
    'about.p2': '(c) 2026 Mark Ghara. All rights reserved.',
    /* Free-to-use line — legal text. en is the master; pl holds it
       byte-verbatim; fa carries the author's own words (Rider U7). */
    'about.p3': 'Free to use: personally and non-commercially, including all staff and students of King\u2019s College London.',
    /* Permission line — legal text. en is the master; pl holds it
       byte-verbatim; fa carries the author's own words (Rider U7). */
    'about.p4': 'Copying, redistributing, or any commercial use needs the author\u2019s prior written permission \u2014 see the LICENSE file in the source repository.',
    /* Library credits — the MIT names and the notices filename never localise. */
    'about.p5': 'Built with the open-source libraries JSZip (MIT) and KaTeX (MIT) \u2014 full notices in THIRD-PARTY-NOTICES.md.',
    /* The panel's close button. */
    'about.close': 'Close',
    /* V/Round V part 2 (v4): the Help & FAQ overlay - the bar item's label
       (the overlay's own heading re-uses it) and five concise paragraphs,
       all rendered through uiT (v4's row reads them live, leg G). */
    'ui.help.label': 'Help & FAQ',
    /* V/Round V part 6 (v5, 5 Dec): the workspace broom \u2014 its own two
       keys come with the bar item: the aria belt (icon-only like the
       Donate anchor, so the label lives in the accessible name, never in
       a .lbl span) and the two-step disarm\u2019s non-blocking toast
       (role=status, fixed, never a dialog; the number of seconds is part
       of the contract, so it is part of the words). */
    'ui.broom.label': 'Clear all papers',
    'ui.broom.toast':
      'Click again within 4 seconds to clear every paper and its edits.',
    /* v6: the theme trio's keys come with the bar item: ONE
     *  parameterised label restates the CURRENT state for the
     *  aria-label belt AND the self-hide toast (icon-only like the
     *  broom, the name lives in the accessible name, never in a .lbl
     *  span); the three state words are its data. */
    'ui.theme.label': (state) => 'Theme: ' + state,
    'ui.theme.state.light': 'light',
    'ui.theme.state.dark': 'dark',
    'ui.theme.state.auto': 'auto',
    /* acceptpack (Round E, 9 Dec 2026): THE VIEW NOISE-CHECKLIST - the
       B audit-filter select retired with its dropdown; the same bar
       seat now carries the checklist button + its fieldset popup.
       bar-label is the opener button's aria name, hint its hover title
       (the aria belt), legend the popup's own fieldset legend; the
       family rows name the per-card families - the category rows
       above them reuse the standing taxonomy labels (the
       reuse-where-fits law). ALL-ON at birth = today's exact look;
       session-only, view-only. The round's net i18n census move: 8 view
       strings minted - the 2 audit-filter strings retired + the
       wrongpos warn fn minted at the warn family - the en universe
       509 \u2192 516 keys (382 \u2192 388 strings, 127 \u2192 128 fns),
               mirrored in pl + fa.
        acceptpack riders #1 + #2 (9 Dec, same seat, same round): the
        checklist redraws as an icon-only trigger + a five-column
        icon-chip grid, the hint re-mints SHORT (value-only, the key
        holds), and the four new families register - marked-manual +
        hand-edited REUSE the standing ui.folds.* chips' accessible
        names while marked-source + multi-correct mint fresh beside
        comments: +2 strings per locale, the census lands 518 keys
        (390 strings + 128 fns). */
    'ui.view.bar-label': 'Choose what shows in review',
    'ui.view.hint': 'View only \u2014 resets on reload.',
    'ui.view.legend': 'Show in review',
    'ui.view.marks': 'Marks chip',
    'ui.view.shuffle': 'Shuffle badge',
    'ui.view.negmark': 'Negative marking',
    'ui.view.correct': 'Correct-answer highlight',
    'ui.view.comments': 'Comments / grader notes',
    'ui.view.marked-source': 'Marked from source',
    'ui.view.multi-correct': 'Multiple correct',
    /* B/auditfaq (9 Dec 2026): the #help dialog becomes the categorised
       + searchable FAQ - seven born-open section folds over the real
       workflow, three question/answer pairs per fold, every byte
       uiT-composed (the search hint doubles as the search input placeholder
       + accessible name; the no-results line rides the total miss).
       The five-paragraph help.body set is superseded HERE: its five
       keys leave the dictionary, the content lives on re-worded in
       the pairs below. */
    'help.faq.search-hint': 'Search the FAQ',
    'help.faq.no-results': 'No FAQ entry matches this search.',
    'help.faq.s1': 'Loading a paper',
    'help.faq.s1.q1': 'Which files can I load?',
    'help.faq.s1.a1': 'A lecturer-prepared Word exam paper \u2014 the file name ends with the docx suffix; anything else is refused.',
    'help.faq.s1.q2': 'How do I add a paper?',
    'help.faq.s1.a2': 'Drop the file onto the big drop zone, or click the zone and pick the file. The paper parses right here and gets its own card.',
    'help.faq.s1.q3': 'Does my paper leave this machine?',
    'help.faq.s1.a3': 'Never. Everything runs locally in this page \u2014 no uploads, no accounts and no network requests.',
    'help.faq.s2': 'Reviewing and the audit panel',
    'help.faq.s2.q1': 'What do the coloured marks mean?',
    'help.faq.s2.a1': 'Red highlights and ticks mark the answers the parser found, and amber notes escalate anything needing a second look. Every mark is editable per question before export.',
    'help.faq.s2.q2': 'What is the audit panel?',
    'help.faq.s2.a2': 'The born-open fold at the top of each card. It groups every review note into five counted categories \u2014 parse warnings, dropped lines, flags, grading and source \u2014 so the state of a paper reads at a glance.',
    'help.faq.s2.q3': 'How does the top-bar filter work?',
    'help.faq.s2.a3': 'Pick a category in the select beside Help and every card shows only that category\u2019s section. The choice is session-only \u2014 a reload brings the full panel back.',
    'help.faq.s3': 'Answers and marking',
    'help.faq.s3.q1': 'How are correct answers found?',
    'help.faq.s3.a1': 'The parser reads the paper\u2019s own cues \u2014 highlighted text, shaded bars and answer-key sections \u2014 and ticks what it finds. Any option can be corrected before export.',
    'help.faq.s3.q2': 'What do the grading notes mean?',
    'help.faq.s3.a2': 'Marking fractions are checked as you set them: a total outside the safe range, a negative mark or a sum that does not resolve each raise an amber note on the question.',
    'help.faq.s3.q3': 'Where do manual marks show?',
    'help.faq.s3.a3': 'Options whose marks you set by hand carry a manual-marks note in the card\u2019s audit trail, so the export never guesses what you chose.',
    'help.faq.s4': 'Math and LaTeX',
    'help.faq.s4.q1': 'How is maths in the paper captured?',
    'help.faq.s4.a1': 'TeX in the paper\u2019s two house families \u2014 dollar displays and the inline paired parentheses \u2014 is captured and kept as LaTeX; Moodle renders the maths on import.',
    'help.faq.s4.q2': 'Can I edit a formula?',
    'help.faq.s4.a2': 'Yes. The editor keeps the raw TeX beside the rendered span; what you type becomes the stored formula, and the preview and the export follow it.',
    'help.faq.s4.q3': 'A paste looks plain \u2014 what now?',
    'help.faq.s4.a3': 'Edit it once and the capture stores your new text; the rendered span and the exported bytes both match the stored formula.',
    'help.faq.s5': 'Pictures and media',
    'help.faq.s5.q1': 'Do embedded pictures export?',
    'help.faq.s5.a1': 'Yes. Named pictures travel inside the Moodle XML file, named per question so Moodle keeps them apart.',
    'help.faq.s5.q2': 'Can I replace a picture?',
    'help.faq.s5.a2': 'Yes \u2014 swap the bytes right in the preview. A picture that other questions share keeps its replacement even when you revert one question \u2014 resetting the paper (or reloading) returns it everywhere.',
    'help.faq.s5.q3': 'What about Word\u2019s picture cropping?',
    'help.faq.s5.a3': 'Word\u2019s own crop travels with the picture: with the word-crop setting on, the exported image carries the crop; off by default, the full image exports.',
    'help.faq.s6': 'Settings',
    'help.faq.s6.q1': 'Where do the settings live?',
    'help.faq.s6.a1': 'The gear button in the top bar opens the settings drawer \u2014 marking, answer detection, grouping and the export mode all live there.',
    'help.faq.s6.q2': 'When do settings apply?',
    'help.faq.s6.a2': 'Immediately and everywhere: each settings change re-parses the whole set, and every paper you drop parses under the current choices.',
    'help.faq.s6.q3': 'What does the theme button do?',
    'help.faq.s6.a3': 'It walks light, dark and auto \u2014 auto follows your system\u2019s colour scheme live.',
    'help.faq.s7': 'Export and Moodle',
    'help.faq.s7.q1': 'How do I export?',
    'help.faq.s7.a1': 'The export writes a Moodle XML question-bank file \u2014 one file per paper, or one combined file for the whole set.',
    'help.faq.s7.q2': 'How do I import into Moodle?',
    'help.faq.s7.a2': 'In Moodle: Question bank \u2192 Import \u2192 Moodle XML format. Pick the downloaded file and the questions land in the bank.',
    'help.faq.s7.q3': 'How can I check the converter itself?',
    'help.faq.s7.a3': 'Open this page with ?selftest=1 to run the built-in check suites \u2014 docs/backlog.md tracks the gate status.',

    /* ── parser/writer surfaces (G1 boundary: modules 03, 05, 06, 09, 10) ──
       Every review chip message, parse warning and review-list prefix the
       PARSE composes at composition time. en values byte-equal the literals
       they replaced, so every standing pin re-measures unchanged (self-test
       forces en). fa/pl compose their own bytes at parse time too: flag
       prose never enters export bytes — codes drive blocking and the writer
       never serialises message text. A language switch re-parses, so these
       stored strings can never go locale-stale. */

    /* Essay/SA with no model answer — 10-writer's suite-pinned constant
       MISSING_MODEL_ANSWER_MESSAGE mirrors this value (reads it), so the
       name and the dictionary can never drift. */
    'flagmsg.missing-model-answer':
      'No indicative answer block found (highlighted \u201cIndicative answer(s)\u201d or \u201cAnswer:\u201d).',
    /* Blank appended MCQ, nothing ticked yet — 12-ui's suite-pinned
       ADDED_MCQ_NO_ANSWER_MESSAGE reads this value (wired in Phase B). */
    'flagmsg.no-correct-answer':
      'Added here \u2014 no options and no marked answer yet. Add option(s) below and tick one; until then this question cannot be exported.',
    /* Parsed MCQ whose marking styles found no correct option at all. */
    'flagmsg.no-correct-answer.parse':
      'No option is marked via wording marker, highlight, shading, red text or underline \u2014 mark the correct answer in Word before import.',
    /* No "(N marks)" in the body — defaultgrade falls to 0. */
    'flagmsg.missing-marks': 'No \u201c(N marks)\u201d found in the question body \u2014 defaultgrade would be 0.',
    /* Parsed essay with an empty question body. */
    'flagmsg.empty-question': 'Question body is empty.',
    /* MCQ without any stem text. */
    'flagmsg.empty-stem': 'Question has no stem text.',
    /* Continuous-paper MCQ stem glued to its number (the A31Aspirin shape)
       — carries the worked example. */
    'flagmsg.glued-stem.mcq':
      'Question stem is glued to its number (e.g. \u201cA31Aspirin\u201d) \u2014 no space. Check the stem text survived intact.',
    /* Continuous-paper essay stem glued to its number — no example. */
    'flagmsg.glued-stem.essay':
      'Question stem is glued to its number \u2014 no space. Check the stem text survived intact.',
    /* One option rendered empty. */
    'flagmsg.empty-option': 'Empty option text',
    /* Question-level twin of the flag above. */
    'flagmsg.empty-options': 'An option has no text.',
    /* One duplicated option. */
    'flagmsg.duplicate-option': 'Duplicate option text',
    /* Question-level twin of the flag above. */
    'flagmsg.duplicate-options': 'Two or more options share identical text.',
    /* Answer-key lines matching no entry pattern; n = line count. */
    'flagmsg.answer-key-unparsed': (n) =>
      n + ' answer-key line(s) did not match an entry pattern (expected e.g. \u201cA1: B\u201d, \u201c1. B\u201d, \u201cQuestion 3 \u2014 D\u201d) \u2014 listed in the dropped-lines review list and not exported.',
    /* Key entry pointing at a question the paper does not have. */
    'flagmsg.answer-key-extra.not-in-paper': (sec, num) =>
      'The answer key lists question ' + sec + num + ' which is not in the paper \u2014 check the key.',
    /* The same question listed twice by the key. */
    'flagmsg.answer-key-extra.more-than-once': (sec, num) =>
      'The answer key lists question ' + sec + num + ' more than once \u2014 only the first entry was applied.',
    /* Key marks more options than the question holds (refs = flagmsg.option-refs). */
    'flagmsg.answer-key-invalid': (refs, count) =>
      'The answer key marks ' + refs + ' but this question has only ' + count + ' option(s).',
    /* The key marks several options correct. */
    'flagmsg.multiple-correct.key': (n) =>
      n + ' options marked correct by the answer key \u2014 exported as a multiple-answer question (credit split evenly). Still worth a check.',
    /* Visual marking alone found several correct options, no key involved. */
    'flagmsg.multiple-correct.parse': (n) =>
      n + ' options marked correct \u2014 exported as a multiple-answer question (credit split evenly). Still worth a check in Word.',
    /* Manual override has ticked several options. */
    'flagmsg.multiple-correct.manual': (n) =>
      n + ' options marked correct by your manual override \u2014 exported as a multiple-answer question (credit split evenly). Still worth a check.',
    /* An MCQ the key omits keeps its visual marking. */
    'flagmsg.answer-key-missing': 'No answer-key entry for this question \u2014 its visual marking was kept. Add an entry or check the key.',
    /* Key vs visual marking disagree (refs = flagmsg.option-refs; style =
       the raw style code, shown in quotes, never localised). */
    'flagmsg.marking-conflict.key': (refs, style) =>
      'Answer key (' + refs + ') and the visual marking (\u201c' + style + '\u201d) disagree \u2014 the answer key was applied. Check the Word file.',
    /* Visual styles disagree with each other; precedence picks the winner. */
    'flagmsg.marking-conflict.styles': (style) =>
      'Marking styles disagree (different options carry different styles). Kept the higher-precedence style \u201c' + style + '\u201d \u2014 review in Word.',
    /* Fewer options than the Settings minimum. */
    'flagmsg.too-few-options': (found, min) =>
      'Found ' + found + ' options \u2014 needs at least ' + min + '.',
    /* Continuous-paper MCQ beyond the standard five options. */
    'flagmsg.unexpected-extra-option': (n) =>
      'Found ' + n + ' options \u2014 a standard MCQ has five (a\u2013e). Extra option(s) kept for review: check for copy-paste strays before import.',
    /* A file whose structure was not recognised — the red-card state. */
    'flagmsg.no-questions-found':
      'No questions were recognised in this file \u2014 the paper structure (section headings or numbered questions, with their option runs) was not understood. Nothing is exported: the download and the student view stay disabled for this paper.',
    /* marking-conflict fallback when the previous style was nothing at all. */
    'flagmsg.unmarked': 'unmarked',
    /* D-21 scheme-neutral ordinal list: "option 2" / "options 2, 4". */
    'flagmsg.option-refs': (n, ord) => 'option' + (n === 1 ? ' ' : 's ') + ord,
    /* Drawing with no embedded image part to resolve. */
    'flagmsg.drawing.noBlip': 'Drawing without an embedded image (ignored).',
    /* The .docx's own relationship entry could not be resolved. */
    'flagmsg.drawing.unresolvedRel': (rel) => 'Image relationship ' + rel + ' could not be resolved',
    /* Legacy w:object / w:pict content (tag = the element name). */
    'flagmsg.drawing.legacy': (tag) => 'Legacy embedded object (w:' + tag + ') is not supported \u2014 review by hand if it carries content.',
    /* An image in a format Moodle cannot display. */
    'flagmsg.imageUnsupported': (name, ext) =>
      'Image "' + name + '" is ' + String(ext).toUpperCase() + ' \u2014 Moodle cannot display it. Convert to PNG/JPEG in Word (author guideline).',
    /* The media part the relationship table points at is absent. */
    'flagmsg.mediaMissing': (part) => 'Media part missing from docx: ' + part,
    /* OMML the converter does not understand (plain = source text or ''). */
    'flagmsg.equationUnsupported': (plain, constructs) =>
      'Equation ' + (plain ? '\u201c' + plain.slice(0, 40) + '\u2026\u201d ' : '') +
      'uses unsupported OMML construct(s): ' + constructs + ' \u2014 exported as plain text; check by hand.',

    /* ── parse diagnostics (same modules): dropped-lines prefixes and parse
       warnings — the bracketed tags are ours; the payload after each tag is
       docx-derived content and stays verbatim in every culture. */
    /* Table skipped below the stop phrase (t = 60-char tail, '' = none). */
    'parse.drop.afterStopTable': (t) =>
      '[after stop phrase] table skipped \u2014 ' + (t || uiT('ui.noText')),
    /* Any content line skipped below the stop phrase. */
    'parse.drop.afterStopLine': (t) => '[after stop phrase] ' + t,
    /* Answer-key table row that is not an entry. */
    'parse.drop.keyRow': (t) => '[answer key, unrecognised table row] ' + t,
    /* Answer-key paragraph that is not an entry. */
    'parse.drop.keyLine': (t) => '[answer key, unrecognised line] ' + t,
    /* Continuous-paper part heading (visible, never exported). */
    'parse.drop.partHeading': (t) => '[continuous paper] part heading: ' + t,
    /* A table outside any question in section B. */
    'parse.warn.tableOutsideQuestion': 'Table in section B outside any question \u2014 skipped',
    /* Conversion hit the stop phrase (p = the phrase as configured). */
    'parse.warn.stoppedAt': (p) =>
      'Conversion stopped at the stop-phrase "' + p + '" \u2014 everything after it was skipped and is listed in the dropped-lines review list.',
    /* Continuous-paper numbering gap (num = actual, exp = expected). */
    'parse.warn.continuousGap': (t, num, exp) =>
      'Continuous paper: paragraph "' + t + '" starts question ' + num + ' but ' + exp + ' was expected \u2014 continuing from ' + num + '.',
    /* A stem-looking paragraph out of numbering sequence. */
    'parse.warn.outOfSequence': (t, sec, num, exp) =>
      'Paragraph "' + t + '" matches the ' + sec + '-stem pattern but ' + num + ' is out of sequence (expected ' + exp + ') \u2014 kept as question text.',
    /* Run-level marking beat paragraph-mark-only marking (style shown raw). */
    'parse.warn.paraOnlyIgnored': (id, style, count) =>
      id + ': ignored paragraph-mark-only ' + style + ' on ' + count + ' option(s); keeping the run-level marked answer',
    /* Several options marked by paragraph marks alone. */
    'parse.warn.paraOnlyMultiple': (id, count, style) =>
      id + ': ' + count + ' options marked via paragraph marks only (' + style + ')',
    /* R1 route-fix rider (FIX-1): a consumed word-first “Section A/B …”
       header announced a section that yielded no questions (letter shown). */
    'parse.warn.sectionNoQuestions': (letter) =>
      'Section ' + letter + ' was announced by a section heading but no questions were found in it \u2014 check the source near that heading.',
    /* Round U (U1): the parse-time auto-admit audit note - the review-card
       line recording a question that entered the model because its
       paragraph opened with a blank line and its label matched the
       sequence (number + model-letter section shown). */
    'parse.note.autoAdmit': (num, sec) =>
      '[auto-included] question ' + num + ' (' + sec + ') \u2014 its paragraph opened with a blank line and the label matched the sequence, so it was admitted at parse time.',
    /* allread (Round G, 10 Dec 2026): the classic-parse forward-jump
       admit note - the paragraph that opens a later-numbered question
       becomes its own question and the skipped numbers are recorded in
       the missing-questions gaps. */
    'parse.note.forwardAdmit': (t, num, sec, exp) =>
      '[forward jump] paragraph "' + t + '" starts question ' + num + ' (' + sec + ') while ' + exp + ' \u2014 admitted as its own question; the skipped numbers are listed in the missing-questions gaps.',

    /* ── our own thrown errors (shown on the failed-parse card as
       "error: {1}"). Vendor/JSZip exception text is not ours and stays
       English in every culture (disclosed once in the docs batch). */
    /* A part did not survive strict XML parsing (what = part name). */
    'err.malformedXml': (what) => 'Malformed XML part: ' + what,
    /* The vendored JSZip script tag never loaded. */
    'err.jszipMissing': 'Vendored JSZip failed to load (page corrupted?)',
    /* The dropped file has no word/document.xml part. */
    'err.notDocx': 'Not a Word .docx (word/document.xml missing)',
    /* A parsed document.xml with no body element at all. */
    'err.noBody': 'document.xml has no body',

    /* ── export-note tails (10-writer's embedNoteTail) — appended after the
       file name, so each value carries its leading space. */
    /* Self-contained bundle (n = embedded picture count). */
    'export.note.embedded': (n) =>
      ' \u2014 single self-contained moodle.xml (' + n + ' picture(s) embedded as base64: import this one file, no ZIP needed).',
    /* The bare single-file download. */
    'export.note.noImages': ' \u2014 single moodle.xml (no embedded images).',

    /* ── shared words (the 12-ui sweep reuses this one) ───────────────── */
    /* Placeholder where an option or piece has no text. */
    'ui.noText': '(no text)',

    /* ── 12-ui surfaces (Phase B sweep; families per the G round plan) ── */

    /* ui.colour.* — colour words shared by the settings swatch chips and
       the edit-bar colour buttons. Keys are stable ASCII; hex codes and
       Word colour enumerations stay data in the arrays. */
    'ui.colour.yellow': 'yellow',
    'ui.colour.light-grey': 'light grey',
    'ui.colour.silver': 'silver',
    'ui.colour.red': 'red',
    'ui.colour.dark-blue': 'dark blue',
    'ui.colour.green': 'green',
    'ui.colour.blue': 'blue',
    'ui.colour.black': 'black',

    /* ui.style.* — marking-style display names (D-10 census chips +
       D-16 per-question chips). Lookup keys are the RAW style codes
       (data, never localised); “red” is the code displayed as
       “text colour”. */
    'ui.style.answer-key': 'answer key',
    'ui.style.wording': 'wording marker',
    'ui.style.highlight': 'highlight',
    'ui.style.shading': 'shading',
    'ui.style.red': 'text colour',
    'ui.style.underline': 'underline',
    'ui.style.manual': 'manual choice',

    /* ui.toolbar.* — the per-question edit bar. */
    'ui.toolbar.bold-key': 'B',
    'ui.toolbar.bold': 'Bold',
    'ui.toolbar.italic-key': 'I',
    'ui.toolbar.italic': 'Italic',
    'ui.toolbar.underline-key': 'U',
    'ui.toolbar.underline': 'Underline',
    /* Colour-button title: the colour word arrives already translated. */
    'ui.toolbar.colour-text': (name) => name + ' text',
    'ui.toolbar.clear-label': '\u2715 formatting',
    'ui.toolbar.clear': 'Clear bold/italic/colour from the selection',
    /* edtex (V16, 8 Dec): the inline LaTeX pair - label is the literal
       delimiter pair, title is the behaviour. */
    'ui.toolbar.math-inline':
      'Insert inline LaTeX math \\( \u2026 \\) around the selected text (or the bare pair at the caret) \u2014 it typesets at once in this preview; the model keeps the TeX bytes exactly as typed, and Moodle renders the final maths on import.',
    'ui.toolbar.picture-label': '\ud83d\uddbc picture',
    'ui.toolbar.picture':
      'Insert a picture at the caret in this question\u2019s text or the answer (click into the text first). If the text already has exactly one picture, the pick replaces that picture\u2019s bytes \u2014 its file name, position and reference are kept. PNG, JPEG, GIF or WebP.',
    'ui.toolbar.move-up': 'Move up',
    'ui.toolbar.move-up-title':
      'Move this question one place up in this paper \u2014 the preview, the student view and the download all follow the new order. Session-only: \u21ba Reset this paper restores the original order.',
    'ui.toolbar.move-down': 'Move down',
    'ui.toolbar.move-down-title':
      'Move this question one place down in this paper \u2014 the preview, the student view and the download all follow the new order. Session-only: \u21ba Reset this paper restores the original order.',
    /* edtex (V16, 8 Dec): the source view/edit toggle. */
    'ui.toolbar.source-label': 'source',
    'ui.toolbar.source':
      'Show this question\u2019s source \u2014 the model html behind the stem, the options and the model answer \u2014 and edit it directly. Applied source edits are real content on the same path as the toolbar\u2019s edits; the download writes exactly these bytes.',
    'ui.toolbar.discard-added': '\u21ba Discard added question',
    'ui.toolbar.discard-added-title':
      'Discard this added question entirely \u2014 it was never in the .docx, so it does not go to the \u201cRemoved from this export\u201d list: its text, options, typed answer and manual marking leave this conversion at once, via an immediate re-parse. Reloading the page does the same. The .docx on disk is never touched.',
    'ui.toolbar.remove': '\u2715 Remove question',
    'ui.toolbar.remove-title':
      'Remove this question from this export \u2014 it disappears from the export, the student view and the download guard (one fewer question to resolve), and the \u201cRemoved from this export\u201d list on this card restores it in one click. Session-only: reload brings it back and the .docx on disk is never touched.',
    'ui.toolbar.revert': '\u21ba question',
    'ui.toolbar.revert-title':
      'Discard every hand edit on this question \u2014 text, options added or deleted, pictures added or replaced \u2014 via an immediate re-parse',
    /* V/Round V part 5 (v4e, 5 Dec): the manual-marks rung's own two keys —
       the bar's small input and its tooltip (the K-edge law in words: only
       the mark moves). */
    'ui.toolbar.marks-label': 'Marks:',
    'ui.toolbar.marks-title':
      'Marks for this question in the Moodle download \u2014 one small override: type it once and the card total, the exported <defaultgrade> and the download all follow. Leave empty and the ladder decides instead: the per-type \u201c(N marks)\u201d text rule, then the per-type default (Settings). Session-only like every edit here; only the mark moves \u2014 never flags, answers or text.',
    /* Loud inline warning after an un-typesettable equation (preview chrome
       only — scrubbed before any export serialisation). */
    'ui.toolbar.math-warn':
      '\u26a0 This equation could not be typeset \u2014 showing the raw LaTeX source instead. (The upload is unaffected: the same LaTeX is exported either way.)',

    /* ui.editdropped.* — serialiseEditable's loud, never-silent drop
       vocabulary, composed into the edit-dropped flag message. */
    'ui.editdropped.pasted-picture':
      'a pasted picture \u2014 only the paper\u2019s own pictures can be exported',
    'ui.editdropped.unsupported-placeholder': (p) =>
      'the unsupported-picture placeholder for ' + p,
    'ui.editdropped.message': (list) => 'removed while editing: ' + list,

    /* ui.flags.* — flag-display surfaces (codes themselves stay raw data). */
    /* Card-top chip cross-reference: A#/B# next to its preview label. */
    'ui.flags.crossref': (id, label) => id + ' \u2192 listed as ' + label + ' below',

    /* ui.pictures.* — picture surfaces. The author-side placeholder note:
       nm arrives HTML-escaped (escapeHtml at the call site), so the whole
       sentence can compose inside the innerHTML markup safely. */
    'ui.pictures.emf-note': (nm) =>
      'This picture is in a format web browsers can\u2019t display. Choose a replacement picture right here \u2014 or in Word: right-click the picture \u2192 Save as picture \u2192 PNG, replace it, then re-drop the file. (picture: ' + nm + ')',

    /* ui.student.* — the student surface (Moodle-mirror preview). */
    /* Quiet neutral picture note (nm arrives escaped, as above). */
    'ui.student.pictnote': (nm) => '[picture \u201c' + nm + '\u201d cannot be displayed in this preview]',
    'ui.student.banner':
      'Student view \u2014 what a student sees in Moodle. Correct answers and author notes are never shown on this page.',
    'ui.student.shuffle':
      'Moodle shuffles the options of every question \u2014 each student may see them in a different order.',
    'ui.student.essay-note': 'Students type their answer in Moodle.',
    'ui.student.essay-placeholder': 'students type their answer in Moodle',

    /* ui.equation.* — the D-15/D-17 per-question equation chip. */
    'ui.equation.stem': 'equation: ',
    'ui.equation.options': 'equation (in options): ',
    'ui.equation.grader': 'equation (in marking notes): ',
    'ui.equation.ellipsis': '\u2026',
    'ui.equation.more-tail': (n) => '  (+' + n + ' more)',

    /* ui.audit.* — the D-28 hand-edit audit vocabulary (per-card and
       combined export lines share these). */
    'ui.audit.removed': (label) => label + ' removed',
    'ui.audit.added': 'added',
    'ui.audit.question-text': 'question text',
    'ui.audit.typed-answer': 'typed answer',
    'ui.audit.marking-notes': 'marking notes',
    'ui.audit.option': (j) => 'option ' + j,
    'ui.audit.option-deleted': (j) => 'option ' + j + ' deleted',
    'ui.audit.options-added': (n) => n + ' option' + (n === 1 ? '' : 's') + ' added',
    'ui.audit.manual-marks': (j) => 'manual marks: option ' + j,
    /* v4e: the ladder's top rung in the export audit — distinct from the
       override-tick part above (that one names option numbers; this one
       the resolved mark itself). */
    'ui.audit.marks': (n) => 'marks: ' + n,
    'ui.audit.picture-added': (nm) => 'picture added: ' + nm,
    'ui.audit.picture-replaced': (nm) => 'picture bytes replaced: ' + nm,
    'ui.audit.moved': (pos) => 'moved to position ' + pos,
    /* Composite entry: "{label} {parts}" — the '·' joiner stays code-side
       (locale-neutral separator), so fa/pl reorder only words. */
    'ui.audit.entry': (label, rest) => label + ' ' + rest,
    /* B/auditfaq (9 Dec 2026): the audit panel taxonomy family - the
       five fixed categories in their fixed order (the cat labels ride
       the filter options; the count fns render the chip heads + the
       at-a-glance census line, Western digits in every culture), plus
       the paper-level flag-row label. The locale-neutral joiner stays
       code-side. */
    'ui.audit.cat.parse': 'Parse warnings',
    'ui.audit.cat.dropped': 'Dropped lines',
    'ui.audit.cat.flags': 'Flags',
    'ui.audit.cat.grading': 'Grading',
    'ui.audit.cat.source': 'Source editor',
    'ui.audit.paperflag': 'Whole paper',
    'ui.audit.count.parse': (n) => 'parse: ' + n,
    'ui.audit.count.dropped': (n) => 'dropped: ' + n,
    'ui.audit.count.flags': (n) => 'flags: ' + n,
    'ui.audit.count.grading': (n) => 'grading: ' + n,
    'ui.audit.count.source': (n) => 'source: ' + n,

    /* ui.echo.* — the per-run settings echo (usability row 3). The prose
       maps resolve SETTINGS tokens (data — never localised) to these keys;
       unknown tokens fall back to JSON.stringify exactly as before. Fallback
       value key for a missing module code. */
    'ui.echo.defaults': 'Settings used: defaults (zero-config path).',
    'ui.echo.changed': 'Settings used (changed from defaults): ',
    'ui.echo.segment': (l, v) => l + ' = ' + v,
    'ui.echo.mode-per-file': 'one Moodle XML file per paper',
    'ui.echo.mode-combined': 'one combined Moodle XML file for all loaded papers',
    'ui.echo.math-typeset':
      'preview equations typeset (KaTeX rendering \u2014 the upload is unaffected)',
    'ui.echo.math-raw':
      'preview equations as raw LaTeX source (the upload is byte-identical either way)',
    'ui.echo.embed-self':
      'export XML self-contained (every referenced picture embedded as base64 inside moodle.xml)',
    'ui.echo.embed-refs':
      'export XML references pictures only (@@PLUGINFILE@@) \u2014 no picture bytes inside the XML',
    'ui.echo.zip-on':
      'ZIP bundle download as well (moodle.xml + picture files \u2014 archive extra)',
    'ui.echo.zip-off': 'no ZIP bundle (the single moodle.xml is the download)',

    /* ui.settings.* — the Gate-3 settings panel. Schema rows store DICT KEYS
       in label/hint/part and the builders resolve them through uiT(), so a
       locale switch (panel rebuild) re-renders the whole panel; the Moodle
       lettering VALUES below stay raw data by contract. */
    /* V/Round V part 2 (v4): the app bar's bar-item labels - the Settings
       dropdown's trigger text (the retired drawer's own summary key below
       stays in place, its era past) and the Donate anchor's word. */
    'ui.settings.label': 'Settings',
    'ui.donate.label': 'Donate',
    'ui.settings.summary':
      '\u2699 Settings \u2014 how this converter reads answers and builds the file',
    'ui.settings.chip-customised': (n) => '\u00b7 customised (' + n + ' changed from defaults)',
    'ui.settings.chip-defaults': '\u00b7 defaults',
    /* Swatch chip: "{hex} — {colour word}" (word arrives translated). */
    'ui.settings.swatch-chip': (hex, name) => hex + ' \u2014 ' + name,

    'ui.settings.part-marking': 'How this paper marks the correct answers',
    'ui.settings.detectWordingMarker-label': 'Wording markers',
    'ui.settings.detectWordingMarker-hint':
      'A phrase like \u201c(correct answer)\u201d written in the option. The phrase is removed from the uploaded version.',
    'ui.settings.detectHighlight-label': 'Highlighting',
    'ui.settings.detectHighlight-hint': 'Colour behind the option text \u2014 the usual way papers mark answers.',
    'ui.settings.highlightAnyColour-label': 'Any highlight colour counts',
    'ui.settings.highlightAnyColour-hint':
      'Leave on unless the paper highlights other things too (case studies, definitions). Switch off to pick colours below.',
    'ui.settings.highlightColours-chips-label': 'Count only these highlight colours:',
    'ui.settings.highlightColours-chips-hint': 'Used when \u201cany colour\u201d is off.',
    'ui.settings.detectShading-label': 'Filled background behind a whole line',
    'ui.settings.detectShading-hint': 'A coloured bar across the option (yellow by default).',
    'ui.settings.shadingFills-chips-label': 'Background colours that count:',
    'ui.settings.detectRedFlags-label': 'Coloured text',
    'ui.settings.detectRedFlags-hint':
      'The option text itself is coloured (red by default). Red text always still finds essay model answers.',
    'ui.settings.textColourValues-chips-label': 'Text colours that count:',
    'ui.settings.detectUnderline-label': 'Underlined option text',
    'ui.settings.detectUnderline-hint': 'Off by default \u2014 some papers underline other things.',
    'ui.settings.detectAnswerKey-label': 'Answer key at the end of the paper',
    'ui.settings.detectAnswerKey-hint':
      'A key section lists the answers (\u201cA1: B\u201d, \u201c1. B\u201d). The key beats every style above.',
    /* V/Round V part 5 (v4e, 5 Dec): the marks-ladder quartet — two
       per-type text-marks toggles (MCQ off / SAQ on by default: SAQ ON is
       the standing v4d derivation) + two per-type defaults (MCQ 1, SAQ 0).
       At these defaults every export byte equals today's; the labels read
       in the panel's label+hint idiom, keyed like their neighbours. */
    'ui.settings.marksFromTextMcq-label': 'Take MCQ marks from the question text',
    'ui.settings.marksFromTextMcq-hint':
      'Off by default \u2014 every MCQ exports at the per-type default below, exactly as before. On: an MCQ whose stem carries at least one \u201c(N marks)\u201d run takes the sum those runs spell; an MCQ with no such run keeps the default below. A mark typed on the question itself (edit bar) always wins.',
    'ui.settings.marksFromTextSaq-label': 'Take essay / SAQ marks from the question text',
    'ui.settings.marksFromTextSaq-hint':
      'On by default \u2014 the \u201c(N marks)\u201d runs in the question body decide the essay\u2019s mark (the standing behaviour: text first, the default only when no run exists). Off: essays take the per-type default below unless a mark is typed on the question itself (edit bar).',
    'ui.settings.marksMcqDefault-label': 'Default MCQ marks per question:',
    'ui.settings.marksMcqDefault-hint':
      'Used when the text rule above is off, or the MCQ stem carries no \u201c(N marks)\u201d run, and no mark is typed on the question itself. Default: 1 (today\u2019s Moodle grade).',
    'ui.settings.marksSaqDefault-label': 'Default essay / SAQ marks per question:',
    'ui.settings.marksSaqDefault-hint':
      'Used only when the text rule above is off and the essay\u2019s text spells no marks. Default: 0.',
    'ui.settings.advMarking-wordingMarkers-label': 'Marker phrases to find (comma-separated)',
    'ui.settings.advMarking-wordingMarkers-hint': 'Phrase-level match, case-insensitive. Default: (correct answer)',
    'ui.settings.advMarking-highlightColours-label': 'Highlight colours that count (comma-separated)',
    'ui.settings.advMarking-highlightColours-hint':
      'Word colour names (yellow, green\u2026). Only used when \u201cany colour\u201d is off.',
    'ui.settings.advMarking-shadingFills-label': 'Background colours that count (comma-separated hex)',
    'ui.settings.advMarking-shadingFills-hint': 'Default: FFFF00 (yellow)',
    'ui.settings.advMarking-textColourValues-label': 'Marking text colours (comma-separated hex)',
    'ui.settings.advMarking-textColourValues-hint': 'Default: FF0000 (red)',
    'ui.settings.advMarking-answerKeyHeadings-label': 'Headings that start the answer key (comma-separated)',
    'ui.settings.advMarking-answerKeyHeadings-hint': 'Defaults: Answer Key, Answers, Solutions',
    'ui.settings.advMarking-answerKeyEntryPatterns-label': 'Custom key-entry patterns (one regex per line)',
    /* The regex example is DATA inside the hint — kept intact. */
    'ui.settings.advMarking-answerKeyEntryPatterns-hint':
      'Group 1 = question number, group 2 = answer letters \u2014 e.g. ^Q\\s*(\\d+)\\s*->\\s*([A-E])$',
    'ui.settings.advMarking-extraAnswerLabels-label': 'More phrases that start an essay model answer (one per line)',
    'ui.settings.advMarking-extraAnswerLabels-hint': 'Defaults built in: \u201cIndicative answer(s)\u201d / \u201cAnswer:\u201d',
    'ui.settings.advMarking-stopPhrases-label': 'Stop converting at these whole lines (one phrase per line)',
    'ui.settings.advMarking-stopPhrases-hint':
      'Everything after the matching line is skipped, listed in the card \u2014 e.g. a practice section or an answer discussion.',

    'ui.settings.part-conversion': 'Conversion, preview & download',
    'ui.settings.convertEquations-label': 'Convert equations to LaTeX ($$\u2026$$)',
    'ui.settings.convertEquations-hint':
      'Matches the Moodle maths display. The Math preview setting below chooses how equations appear in the preview \u2014 typeset or raw source; the upload is identical either way.',
    'ui.settings.mathView-label': 'Math preview:',
    'ui.settings.mathView-typeset':
      'Typeset \u2014 proper stacked fractions & big operators (what students should see)',
    'ui.settings.mathView-raw':
      'Raw LaTeX source ($$\u2026$$) \u2014 the honest byte-for-byte mirror of the upload',
    /* equs (Round A, 8 Dec 2026): the mathView affordance \u2014 one hint line
       beside the radio (the naive-user law): what the PREVIEW shows, that
       the upload is identical either way, and that Moodle renders the final
       maths on import. */
    'ui.settings.mathView-hint':
      'How equations appear in the PREVIEW and the editor \u2014 the typeset view draws every equation as students will see it; the raw view mirrors the exact $$\u2026$$ (and \\( \u2026 \\)) source bytes. The upload is identical either way; Moodle renders the final maths on import.',
    'ui.settings.allCapsCueWords-label': 'Bold cue words (not, except\u2026)',
    'ui.settings.allCapsCueWords-hint':
      'Whole-word matches of the cue-word list below in ANY capitalisation \u2014 \u201cnot\u201d, \u201cNot\u201d, \u201cNOT\u201d, \u201cexcept\u201d, \u201cExcept\u201d, \u201cEXCEPT\u201d all bold; words that merely start the same (\u201cNothing\u201d, \u201cNotice\u201d) never do. Mid-question too (\u201c\u2026is not correct?\u201d).',
    'ui.settings.cueWordsBoldInAnswers-label': 'Also bold cue words in the answer options',
    'ui.settings.cueWordsBoldInAnswers-hint':
      'Off (default): cue words bold in question text and marking notes only \u2014 the answer options keep today\u2019s exact bytes. On: the same cue bolding applies inside the answer options themselves. Never affects which option is correct, the marks, or the essay model answers.',
    'ui.settings.emphasisWords-label': 'Cue words to bold (comma-separated)',
    'ui.settings.emphasisWords-hint':
      'Matched as whole words in any capitalisation. Add your own \u2014 e.g. TRUE, ALWAYS, NEVER (the case you type is kept, every casing matches). Default: NOT, EXCEPT. Applies live while you type \u2014 about a third of a second after the last keystroke; leaving the field applies at once.',
    'ui.settings.colourQuestionText-label': 'Keep text colours in the question text',
    'ui.settings.colourQuestionText-hint':
      'Copy Word\u2019s text colours from stems and short-answer questions into the Moodle file and the preview \u2014 any colour, kept exactly (e.g. colour-cued words meant for students). Off (default): every exported byte stays identical to today. Answer-marking colours (red by default, and any you configured) are never copied \u2014 even when this is on.',
    'ui.settings.colourAnswerOptions-label': 'Keep text colours in the answer options',
    'ui.settings.colourAnswerOptions-hint':
      'Same, for MCQ options. Decorative colours the author used are kept as-is. Marking colours are never copied \u2014 Moodle marks the correct option itself, so colour must not reveal answers to students.',
    'ui.settings.stripQuestionNumbers-label': 'Strip leading question numbers',
    'ui.settings.stripQuestionNumbers-hint':
      'Default on: a leading \u201C1.\u201D, \u201C12)\u201D, \u201C3 -\u201D or bare \u201C7 \u201D number label is removed from the question text the preview shows and the export carries \u2014 the question\u2019s own number, name and section codes never move. Off keeps every label exactly as typed',
    'ui.settings.stripQuestionNumbersThroughMarkup-label': 'Also strip labels wrapped in formatting',
    'ui.settings.stripQuestionNumbersThroughMarkup-hint':
      'Default on: a number label wrapped in formatting (bold labels, bold split into runs, colours) is removed from the formatted question text too, so preview, editing, student view and the Moodle file all show the same question text. Off keeps the formatted copy exactly as before. Real numbers in the question text (quantities like \u201C1.5 mL\u201D, ranges) are never removed',
    'ui.settings.outputMode-label': 'Downloads:',
    'ui.settings.outputMode-per-file': 'One Moodle file per paper',
    'ui.settings.outputMode-combined': 'One combined Moodle file for all loaded papers',
    'ui.settings.exportGuard-label': 'Only download once every question\u2019s answer is resolved',
    'ui.settings.exportGuard-hint':
      'Blocks while a question has no resolved answer \u2014 no marked option, marking styles that disagree, or an essay with no model answer yet. Fix it in the question card (tick the correct option, or use the Add-the-missing-answer button to type it), or tick each card\u2019s \u201callow anyway\u201d box if you disagree.',
    /* v4h (Round V10, word-crop): the round's ONE new checked setting \u2014 two
     * string keys, minted to every culture (fa PROVISIONAL, riding \uXXXX
     * escapes like the dictionary's own style; the en census moves
     * 408/296/112 to 410/298/112). */
    'ui.settings.applyWordCrops-label': 'Apply Word picture crops (preview + export)',
    'ui.settings.applyWordCrops-hint':
      'Off by default: every picture exports exactly the bytes Word stored. On: a picture Word cropped on the page is cropped the same way in the preview, and its exported copy inside the Moodle XML is the cropped one \u2014 re-encoded as PNG (the one lossless way a cut bitmap can travel); the picture name never changes, and every picture Word did not crop keeps its bytes exactly.',
    'ui.settings.embedImages-label': 'Embed pictures inside the Moodle XML (self-contained single file)',
    'ui.settings.embedImages-hint':
      'Default ON \u2014 every referenced picture is written into the exported moodle.xml as base64 data, so the one XML file imports on its own with no ZIP needed. Off = the XML references pictures but does not carry their bytes.',
    'ui.settings.includePictures-label': 'Also bundle the picture files in a ZIP download',
    'ui.settings.includePictures-hint':
      'Archive extra (the download default until D-20): moodle.xml + the picture files, named to match @@PLUGINFILE@@ references. The XML itself carries the pictures either way.',
    'ui.settings.leadingZeros-label': 'Zero-pad exported question names (A01\u2026)',
    'ui.settings.leadingZeros-hint':
      'Export name only \u2014 the preview heading (MCQ-01/SAQ-01) never changes.',
    'ui.settings.shuffleAnswers-label': 'Shuffle answer options in Moodle',
    'ui.settings.capitaliseAnswers-label': 'Capitalise the first letter of each option',
    'ui.settings.trailingFullStop-label': 'Add a full stop to options that lack one',
    'ui.settings.answerNumbering-label': 'Option lettering in Moodle:',
    'ui.settings.namePrefixMode-label': 'Question-name prefix',
    'ui.settings.namePrefixMode-hint':
      'auto = module code from the cover page \u00b7 blank = no prefix \u00b7 other text = literal prefix',
    'ui.settings.categoryBase-label': 'Question-category folder override',
    'ui.settings.categoryBase-hint': 'Blank = derived from the cover page (module + period + section).',
    'ui.settings.minOptions-label': 'Minimum options per MCQ:',
    'ui.settings.minOptions-hint': 'Fewer than this raises a review flag.',
    /* gsp (Round V15, 8 Dec 2026): the round's ONE mint, x3 cultures \u2014 the
       grading + settings pack. 17 keys: 14 strings + 3 fns. The settings
       family gains the three panel rows (the show-standard-instruction
       toggle default ON, the strip-paper-formatting master default ON, the
       default-negative-% number row default 0); the new ui.grading.* family
       ships the per-question shuffle tri-state, the per-question
       wrong-default-% label and the per-answer % titles; the three fns carry
       the fraction WARN-NOT-BLOCK messages (UI-side only \u2014 they never gate
       the export). en universe 414 \u2192 431 keys (299 \u2192 313 strings +
       115 \u2192 118 fns). */
    'ui.settings.showStandardInstruction-label': 'Show Moodle\u2019s standard instruction above MCQs',
    'ui.settings.showStandardInstruction-hint':
      'Default ON \u2014 Moodle shows its own instruction line above every multiple-choice question. Off = the question text alone; the toggle remains available per question inside Moodle.',
    'ui.settings.stripFormatting-label': 'Strip paper formatting on import',
    'ui.settings.stripFormatting-hint':
      'Default ON \u2014 the import removes the .docx file\u2019s own bold/italic/underline/text-colour styling from questions and options (edits made in this app still apply; subscripts, superscripts, line breaks, tables, images and equations are never touched). Off = the file\u2019s formatting is kept byte-for-byte.',
    'ui.settings.defaultNegativePercent-label': 'Default negative % for wrong options (0\u2013100):',
    'ui.settings.defaultNegativePercent-hint':
      'Type the magnitude 0\u2013100 (e.g. 25) \u2014 the app stores and applies it as the negative voice (wrong options take \u221225%) on NEW questions added this session; imported questions are never changed by this setting, and a per-question value always wins.',
    'ui.grading.shuffle-title': 'Answer order',
    'ui.grading.shuffle-follow': 'Follow the export setting',
    'ui.grading.shuffle-on': 'Shuffle this question',
    'ui.grading.shuffle-off': 'Keep this question\u2019s order',
    'ui.grading.negpct-label': 'Wrong options take % (0\u2013100):',
    'ui.grading.negpct-title': 'Moodle marks every wrong option of this question at this negative percentage of the question total \u2014 type the magnitude 0\u2013100; the minus enters the stored value at the commit boundary, so Moodle ships the negative value. Applies to this question only.',
    'ui.grading.pct-placeholder': '0\u2013100',
    'ui.grading.pct-title': 'Moodle marks this CORRECT option at this percentage of the question total instead of the automatic split \u2014 the remaining correct options auto re-split to keep the total at exactly 100. Type a magnitude 0\u2013100.',
    'ui.grading.warn-range': (v) => v + '% is outside -100\u2026100 \u2014 Moodle rejects such a fraction on import.',
    'ui.grading.warn-sum': (s) => 'The options resolve to ' + s + '%, more than the 100% a question awards \u2014 Moodle keeps the values but the marking will be lopsided.',
    'ui.grading.warn-sign': (v) => 'A marked-correct option carries a negative value (' + v + '%) \u2014 students lose marks for choosing it; only do this on purpose.',
    /* acceptpack (Round E, 9 Dec 2026): the wrong-side positive-voice warn
       - the stale-voice reveal, WARN-NOT-BLOCK (the writer's own sign
       guard is the belt; this advice only says it out loud). */
    'ui.grading.warn-wrongpos': (v) => 'A wrong-marked option carries a positive value (' + v + '%) \u2014 wrong options never resolve positive: the export hard-guards the sign and writes it as \u2212' + Math.abs(v) + '%. Check the marking tick if this is unintended.',
    /* edtex (V16, 8 Dec): the source panel - raw model bytes per region. */
    'ui.source.note':
      'Source view: the actual model html behind this question\u2019s editable regions \u2014 the download writes exactly these bytes. Edits here are real edits: every change you type saves itself, nothing stripped or re-formatted.',
    'ui.source.stem': 'Stem',
    'ui.source.option': (n) => 'Option ' + n,
    'ui.source.grader': 'Model answer',
    'ui.source.warn':
      (label) => 'Applied \u2014 the ' + label + ' html is not well-formed, so it may preview oddly. The bytes are saved exactly as typed; fix them here any time.',
    /* accfix (Round C, 8 Dec 2026): the acts row died with the live-apply
       mandate - every source field applies itself after a 300ms trailing
       debounce; this note discloses the window in plain words. */
    'ui.source.live-note':
      'Live apply: every change saves itself \u2014 about a third of a second after you stop typing, the field writes into the paper and the download (badly-formed markup still saves, with a warning). While you type, the panel and your caret stay put; the card refreshes when you leave the field.',
    /* The two advanced folds' shared summary + the panel action button. */
    'ui.settings.show-advanced': 'Show advanced',
    'ui.settings.restore-defaults': 'Restore defaults',
    /* V/Round V2 (the round's ONE mint, x3 cultures): the QOG home's empty
       line \u2014 the third settings section when no paper is staged yet.
       A hint, never an error. */
    'ui.settings.grouping-empty':
      'No papers loaded yet \u2014 drop one and its question-order controls appear here.',

    /* ui.picknote.* — the transient picture-pick notes (flashPickNote).
       File/picture names arrive as raw data (never localised); the ⚠ prefix
       is part of the note itself. The emf-redirect text quotes the
       replacement-button wording — keep translations of the toolbar button
       and ui.picknote.emf-redirect in sync (they name the same button). */
    'ui.picknote.prefix': '\u26a0 ',
    'ui.picknote.replace-reject': (name) =>
      'Not a PNG, JPEG, GIF or WebP picture \u2014 \u201c' + name + '\u201d was not used. ' +
      '(D-17 does not convert image formats automatically: export a PNG from Word if needed.)',
    'ui.picknote.insert-reject': (name) =>
      'Not a picture browsers can display (only PNG, JPEG, GIF, WebP) \u2014 \u201c' + name +
      '\u201d was not used. Save the picture as a PNG and try again.',
    'ui.picknote.emf-redirect': (nm) =>
      'That picture (' + nm + ') is in a format browsers cannot display \u2014 use ' +
      'the \u201cChoose a replacement picture\u201d button where the picture is: it swaps both the ' +
      'bytes AND the file name to a format Moodle can show.',
    'ui.picknote.unreadable': 'Could not read that picture \u2014 nothing was changed.',
    'ui.picknote.no-region':
      'Click into the question text or the answer first \u2014 the picture lands at ' +
      'the caret. (When exactly one picture is already there, the pick replaces it instead.)',

    /* V11 (v4i, 6 Dec): the shared-picture keep-note \u2014 the per-question
       revert's ONE loud disclosure when the picture row is shared and must
       stay (the writer's one-picture-per-name law forbids deleting it, so
       the keep is the only honest action and must never be silent).
       flashPickNote prepends the standing \u26a0 prefix and the kept root
       name lands before the em-dash, so this sentence never repeats it.
       The remedy names the D1 paper reset tile in the standing
       'Session-only: \u21ba Reset this paper ...' family idiom, plus the
       reload alternative. A string key (the census fns stay 112): moves
       the en universe 410 \u2192 411 (strings 298 \u2192 299). */
    'ui.picknote.shared-picture': 'this picture is also used by other questions here, so it keeps its replacement \u2014 \u21ba Reset this paper (or reloading the page) returns it everywhere.',
    /* V12 (v7, 6 Dec): the first-load chips \u2014 the card-header census + the
       two count>0 action chips (the 12-ui chips-row tail). kept-chip takes
       (m, s): the multichoice vs non-multichoice split of the KEPT set, the
       total derived m+s (the parse's own status line stays the parse's
       census; THIS chip is the kept/export truth, always-on with a kept
       set). The two action keys take (n) with the house plural dance and
       name their own click action (the chips are REAL buttons; the
       accessible name is this text). All three are fn keys: the en
       universe 411 \u2192 414 (fns 112 \u2192 115). */
    'ui.card.kept-chip': (m, s) => 'kept: ' + (m + s) + ' questions \u00b7 ' + m + ' MCQ \u00b7 ' + s + ' SAQ',
    'ui.card.unsupported-pictures-chip': (n) => n + ' unsupported picture' + (n === 1 ? '' : 's') + ' \u2014 click to fix',
    'ui.card.missing-model-chip': (n) => n + ' question' + (n === 1 ? '' : 's') + ' without a model answer \u2014 click to view',

    /* ui.flags.* — plain-English flag-code labels (plainFlag; the export
       guard's blocker lists use these). The codes stay data (flag DATA
       codes are never localised); the label words are user-visible. */
    'ui.flags.no-marked-answer': 'no marked answer',
    'ui.flags.styles-disagree': 'marking styles disagree',
    'ui.flags.no-model-answer': 'missing model answer',

    /* ui.export.* — export-card lines shared by the combined and per-paper
       cards. File names, counts and @@PLUGINFILE@@ arrive as data; the
       ' · ' joins stay code-side. The ⬇ arrow is part of the button text.
       I/Round I J3: the mcq-only / saq-only quartet labels the per-type
       subset exports beside the main download; the -aria variants name
       the concrete file for screen readers (the visible labels alone do
       not carry the filename). */
    'ui.export.line': (filename, tail) => 'Export: ' + filename + tail,
    'ui.export.zip-tail-combined': (n) =>
      ' \u2014 ZIP bundle: moodle.xml + ' + n + ' image(s), names prefixed per paper to match the @@PLUGINFILE@@ references.',
    'ui.export.papers-count': (n) => ' (' + n + ' paper' + (n === 1 ? '' : 's') + ')',
    'ui.export.mcq-only': '\u2B07 Export MCQ only',
    'ui.export.mcq-only-aria': (filename) => 'Export MCQ only \u2014 file ' + filename,
    'ui.export.saq-only': '\u2B07 Export SAQ only',
    'ui.export.saq-only-aria': (filename) => 'Export SAQ only \u2014 file ' + filename,
    'ui.export.download': (filename) => '\u2b07 Download ' + filename,
    'ui.export.preparing': 'Preparing\u2026',
    'ui.export.failed': 'export failed',
    'ui.export.failed-detail': (m) => 'export failed: ' + m,
    'ui.export.blocked-detail': (m) => 'export blocked: ' + m,
    'ui.export.blocked-no-papers': 'export blocked: no loaded paper has recognised questions',
    'ui.export.not-exported': (names) =>
      'not exported \u2014 no questions recognised: ' + names + ' (red cards above)',

    /* ui.combined.* — the combined export card (outputMode='combined'). */
    'ui.combined.title': (n) => 'Combined export \u2014 ' + n + ' paper' + (n === 1 ? '' : 's'),
    'ui.combined.papers-line': (names) => 'Papers in this export: ' + names,
    'ui.combined.replacements': (list) =>
      'Picture replacements in this export: ' + list +
      ' \u2014 replacement bytes exported (ZIP entries when bundled, embedded in the XML otherwise), originals pruned. The source .docx files are untouched.',
    'ui.combined.hand-edits': (list) =>
      'Hand edits in this export: ' + list +
      ' \u2014 session-only: the source .docx files are untouched and every edit is discarded on reload.',
    'ui.combined.edit-in-file': (line, fileName) => line + ' in ' + fileName,

    /* ui.guard.* — the export guard (D-11). Blocker lists join code-side;
       cause labels arrive from ui.flags.* via plainFlag. */
    'ui.guard.paused': (n, list) =>
      'Download paused \u2014 ' + n + ' question(s) still without a resolved answer: ' + list + '.',
    'ui.guard.blocker': (id, fileName, causes) => id + ' in ' + fileName + ' (' + causes + ')',
    'ui.guard.allow-anyway': 'I have checked these questions \u2014 allow the download anyway',

    /* ui.grouping.* — the E3 per-card grouping fold. The two "first" wordings
       are shared with the card-top grouping chip (which uses them with NO
       leading space — the radio labels get the space composed code-side). */
    'ui.grouping.summary': 'Question order and grouping',
    'ui.grouping.toggle':
      'Separate MCQ questions from essay / SAQ questions (two sections in the preview and the download)',
    'ui.grouping.first-mcq': 'MCQ questions first',
    'ui.grouping.first-essay': 'Essay / SAQ questions first',
    'ui.grouping.hint':
      'When off, the paper keeps its own question order. When on, the two question types run as two sections in the preview and the download \u2014 choose which section goes first; dragging and Move up / Move down still reorder questions inside a section. Session-only: \u21ba Reset this paper turns grouping off.',

    /* ui.add.* — the E1 twin add-row builder. The grouping variants swap the
       note and title tails together ("end of its section"); MCQ-NN/SAQ-NN are
       idnumber species (never localised, kept inside the wording). */
    /* ui.gaps.* — I/Round I J4: the missing-questions recovery set. The
       banner is role=alert with icon AND text (the count arrives as data;
       the code list joins code-side, Western digits); the per-gap recover
       button and the paste-to-add dialog copy below. Plain strings carry
       the dialog lines; the five parameterised fns take the count or the
       gap code. */
    'ui.gaps.banner': (n) => n + ' missing question' + (n === 1 ? '' : 's') + ' detected:',
    'ui.gaps.recover': (code) => '\u21BA Recover question ' + code,
    'ui.gaps.dialog-title': (code) => 'Recover the missing question ' + code,
    'ui.gaps.paste-label': 'Paste the question text here (copied from Word is fine):',
    'ui.gaps.paste-hint': 'Plain text only \u2014 the preview classifies as you paste; formatting and pictures are not kept.',
    'ui.gaps.preview-empty': 'Paste the question above \u2014 this preview shows what will be added.',
    'ui.gaps.type-label': 'Question type:',
    'ui.gaps.type-mcq': 'MCQ \u2014 multiple choice',
    'ui.gaps.type-saq': 'SAQ \u2014 short answer / essay',
    'ui.gaps.preview-code': (code) => 'Code: ' + code,
    'ui.gaps.preview-stem': 'Question text:',
    'ui.gaps.preview-options': 'Options:',
    'ui.gaps.preview-keys': 'Correct answer:',
    'ui.gaps.preview-model': 'Model answer:',
    'ui.gaps.option-correct': '(correct)',
    'ui.gaps.confirm': (code) => 'Add question ' + code,
    'ui.gaps.cancel': 'Cancel',
    'ui.add.note-grouped': 'Add a question (appended at the end of its section):',
    'ui.add.note': 'Add a question (appended at the end of this paper):',
    'ui.add.mcq': '\u271a Add MCQ',
    'ui.add.mcq-title-grouped':
      'Append a blank multiple-choice question at the end of this paper\u2019s MCQ section \u2014 a new MCQ-NN continuing this paper\u2019s MCQ numbering. It starts with no options and no correct answer: add option(s) below, tick one, and the download guard lifts. This conversion only \u2014 the .docx on disk is never touched and reloading the page discards it.',
    'ui.add.mcq-title':
      'Append a blank multiple-choice question at the end of this paper \u2014 a new MCQ-NN continuing this paper\u2019s MCQ numbering. It starts with no options and no correct answer: add option(s) below, tick one, and the download guard lifts. This conversion only \u2014 the .docx on disk is never touched and reloading the page discards it.',
    'ui.add.saq': '\u271a Add SAQ / essay',
    'ui.add.essay-title-grouped':
      'Append a blank essay question at the end of this paper\u2019s essay section \u2014 a new SAQ-NN continuing this paper\u2019s SAQ numbering. It starts without a model answer and without marks, exactly like a parsed essay that has neither: type the model answer and the download guard lifts (the marks stay 0 \u2014 typing an answer never invents marks). This conversion only \u2014 the .docx on disk is never touched and reloading the page discards it.',
    'ui.add.essay-title':
      'Append a blank essay question at the end of this paper \u2014 a new SAQ-NN continuing this paper\u2019s SAQ numbering. It starts without a model answer and without marks, exactly like a parsed essay that has neither: type the model answer and the download guard lifts (the marks stay 0 \u2014 typing an answer never invents marks). This conversion only \u2014 the .docx on disk is never touched and reloading the page discards it.',
    /* U/Round U (U2): paste-to-add — the add row's third button plus its
       dialog title. The dialog reuses the ui.gaps.* recovery lines verbatim
       (the J4 shape, the J4 classifier grammar, the U2-shared applier); the
       two tooltips swap grouped/plain placement wording like the MCQ/essay
       pair above, and the same conversion-only tail caps the parse-split
       promise — classification is local and pure (nothing leaves this
       device), and a paste without a cue or model answer starts flagged,
       never invented marks. */
    'ui.add.paste': '\u271a Paste a question\u2026',
    'ui.add.paste-title-grouped': 'Paste a whole question as plain text \u2014 MCQ or SAQ / essay \u2014 and it is appended at the end of its section in this paper as a new MCQ-NN or SAQ-NN, the type detected or picked from the paste and the text split into the same editable fields: the stem, the options with the correct-answer cue, or the model answer. The parse runs on this device only \u2014 nothing is sent anywhere and no marks are invented: a paste without a cue or model answer starts flagged, exactly like the clicked-in blanks. This conversion only \u2014 the .docx on disk is never touched and reloading the page discards it.',
    'ui.add.paste-title': 'Paste a whole question as plain text \u2014 MCQ or SAQ / essay \u2014 and it is appended at the end of this paper as a new MCQ-NN or SAQ-NN, the type detected or picked from the paste and the text split into the same editable fields: the stem, the options with the correct-answer cue, or the model answer. The parse runs on this device only \u2014 nothing is sent anywhere and no marks are invented: a paste without a cue or model answer starts flagged, exactly like the clicked-in blanks. This conversion only \u2014 the .docx on disk is never touched and reloading the page discards it.',
    'ui.pasteadd.dialog-title': 'Add a question by pasting',

    /* ui.card.* — per-paper card chrome (renderPaperCard). The failed-parse
       status and the error chip; the error text passes through verbatim
       (thrown/vendor messages stay English by contract). */
    'ui.card.parse-failed': '\ud83d\udd58 parse failed',
    'ui.card.error': (m) => 'error: ' + m,

    /* ui.card.* (continued) — zero-question status, the D5/D2 view + control
       rows, the D1 reset. */
    'ui.card.zero-status': (m) => (m
      ? 'parsed: 0 questions \u00b7 0 MCQ \u00b7 0 essay \u00b7 module ' + m
      : 'parsed: 0 questions \u00b7 0 MCQ \u00b7 0 essay \u00b7 module ?'),
    'ui.card.not-recognised':
      'paper not recognised: 0 questions found \u2014 download and student view are disabled',
    'ui.card.editing-on': '\u270e Editing on \u2014 click to turn off',
    'ui.card.editing-off': '\u270e Turn on editing (question text, options, marking notes)',
    'ui.card.folds-title':
      'Open every question on this card at once \u2014 or close them all when every one is already open.',
    'ui.card.expand-all': 'Expand all questions',
    'ui.card.collapse-all': 'Collapse all questions',
    'ui.card.reset': '\u21ba Reset this paper',
    'ui.card.reset-title':
      'Discard every change made on this paper in this session at once \u2014 typed answers, manual ticks, text edits, options added or deleted, questions removed, questions added, picture changes, your custom question order and grouping \u2014 via an immediate re-parse, exactly like reloading the page. This conversion only: the .docx on disk is never touched and reloading the page does the same.',
    'ui.card.reset-aria': 'Reset this paper to its original conversion',

    /* ui.student.* (view toggle labels; the banner family lives above). */
    'ui.student.see': 'See student view (Moodle)',
    'ui.student.back': 'Back to author view',

    /* ui.folds.* — the review-list fold (both cards share it). */
    'ui.folds.review-list': 'Review list',
    'ui.folds.review-summary': (lines, notes) =>
      lines + ' line(s) not exported' + (notes ? ' \u00b7 ' + notes + ' note(s) from the conversion' : ''),

    /* ui.editnote — the permanent editing-mode note (D-28/D5). */
    'ui.editnote': '\u270e Editing is ON: type straight into a question, an option, or the marking notes, then click away to keep it. Bold/italic/colour: the B / I / U / colour buttons inside each question (Ctrl+B / Ctrl+I / Ctrl+U also work). \ud83d\uddbc picture inserts a PNG, JPEG, GIF or WebP at the caret in the question text or the answer \u2014 with exactly one picture already there, the pick swaps its bytes and keeps its file name. Enter never splits an option. \u271a appends an option; \u2715 deletes one (its marking goes with it; at least one option always remains). Edits apply to THIS conversion only \u2014 the .docx file on disk is never touched; \u21ba inside a question reverts that question; reloading the page discards all edits.',
    'ui.editnote.summary': 'Editing is ON \u2014 the editing rules',

    /* ui.folds ghosts — the two :empty::before placeholder texts: the
       D-28 empty-option hint and the Round-K flagged-essay answer hint.
       css/app.css reads content:attr(data-ph) and the render sites stamp
       this string on the empty element, so the hint follows the locale
       (G2); the en bytes are the old CSS literals verbatim, and the
       stylesheet itself is now language-free. */
    'ui.folds.opt-ghost': '(type the option)',
    'ui.folds.grader-ghost': '(type the missing model answer here \u2014 markers see it, students never do)',

    /* ui.card.* (continued) — the parsed status line and the card-top chips.
       The grouping chip reuses the ui.grouping.first-* wordings. */
    'ui.card.status': (qs, mcq, essay, m, p) =>
      'parsed: ' + qs + ' questions \u00b7 ' + mcq + ' MCQ \u00b7 ' + essay + ' essay \u00b7 module ' + m +
      (p ? ' \u00b7 ' + p : ''),
    /* V/Round V part 5 (v4e): the card's total-marks line (the ladder's own
       sum, code appends the number) and the effective-zero alert's strong
       text (never blocking, never a dialog — the banner family carries it). */
    'ui.card.marks-total': 'Total marks for this export:',
    'ui.card.marks-zero':
      'Marks alert: the total for this export resolves to 0 \u2014 every kept question exports at zero marks. Check the per-type defaults and the text-marks rules in Settings, or type marks on the questions themselves.',
    'ui.card.flags-to-review': (n) => n + ' flag' + (n === 1 ? '' : 's') + ' to review',
    'ui.card.flags-cross-ref': (refs) => ' \u2014 ' + refs + ' \u2014 click to open',
    'ui.card.answer-key': (code) => 'answer key: ' + code,
    'ui.card.math-chip': (n) => n + ' equations \u2192 LaTeX',
    'ui.card.images-chip': (n) => n + ' images',
    'ui.card.removed-chip': (list) => 'removed: ' + list,
    'ui.card.added-chip': (list) => 'added: ' + list,
    'ui.card.custom-order-chip':
      'question order: custom \u2014 the preview, the student view and the download all follow your order (\u21ba Reset this paper restores the original order)',
    'ui.card.grouping-chip': (first) => 'question groups: on \u2014 ' + first,
    'ui.card.dropped-chip': (n) => 'dropped boilerplate: ' + n + ' line(s)',
    'ui.card.census-chip': (txt) => 'marking census: ' + txt,
    'ui.card.stopped-chip': (phrase, n) =>
      'conversion stopped at \u201c' + phrase + '\u201d \u2014 ' + n +
      ' line(s) after it were skipped (full list in the review list at the bottom of the card)',

    /* ui.style.unmarked — the census word for questions with no marking
       style; the rest of ui.style.* lives above with STYLE_LABEL. */
    'ui.style.unmarked': 'unmarked',

    /* ui.grouping.* (continued) — the author-card section headers (E3). */
    'ui.grouping.section-mcq': (n) => 'MCQ questions (' + n + ')',
    'ui.grouping.section-essay': (n) => 'Essay / SAQ questions (' + n + ')',

    /* ui.folds.* (continued) — per-question fold summary chips + body notes.
       The ⡿ grip glyph and the ⚑ flag-glyph rows stay code-side: pure glyphs
       and data codes, no translatable words (disclosed once). */
    'ui.folds.grip-title':
      'Drag to move this question \u2014 drop it straight onto another question to place it right before it. Or use Move up / Move down in the editing buttons. While grouping is on, questions stay inside their own section.',
    'ui.folds.grip-aria': 'Drag to move this question within the paper',
    'ui.folds.essay-qtype': (grade) => grade ? 'essay \u00b7 ' + grade + ' marks' : 'essay',
    'ui.folds.marks-chip': (n) => '(' + n + ' marks)',
    'ui.folds.marks-assumed': (n) => 'assumed ' + n + ' marks \u2014 not stated in the paper, so the per-type default applies (type a mark in the marks box to override)',
    'ui.folds.marked-manual': 'marked via manual choice',
    'ui.folds.marked-via': (style) => 'marked via ' + style,
    'ui.folds.not-marked': 'not marked \u2014 tick the correct option below',
    /* equs (Round A, 8 Dec 2026): the per-question grading/shuffle badges --
       fold-summary chips composed after the marking-style chip (12-ui
       gradingBadges). The negative pair is a fn (the % rides in) guarded by
       its hover title; the shuffle pair of strings resolves the tri-state. */
    'ui.folds.neg-seeded-badge': (pct) => 'wrong options take ' + pct + '% \u00b7 set by the Settings default',
    'ui.folds.neg-explicit-badge': (pct) => 'wrong options take ' + pct + '% \u00b7 set on this question',
    'ui.folds.neg-badge-title': 'Grading for this question: wrong options take the shown % of the marks, and Moodle ships exactly this value \u2014 a negative value means wrong answers take that share AWAY. \u201cSet by the Settings default\u201d = the % was seeded when the question was added (Settings \u2192 Default negative % for wrong options); \u201cset on this question\u201d = typed on the question itself.',
    'ui.folds.shuffle-badge-on': 'answers shuffled \u00b7 forced on this question',
    'ui.folds.shuffle-badge-off': 'answers fixed \u00b7 forced off on this question',
    'ui.folds.shuffle-badge-follow-on': 'answers shuffled \u00b7 follows the export setting',
    'ui.folds.shuffle-badge-follow-off': 'answers fixed \u00b7 follows the export setting',
    'ui.folds.shuffle-badge-title': 'Answer order as Moodle will ship it \u2014 a forced on/off on the question beats the export setting; otherwise the export setting decides.',
    'ui.folds.pic-replaced': (from, to) => 'picture replaced: ' + from + ' \u2192 ' + to,
    'ui.folds.pic-added': (nm) => 'picture added: ' + nm,
    'ui.folds.pic-replaced-kept': (nm) => 'picture replaced (new bytes, name kept): ' + nm,
    'ui.folds.stem-empty': 'hand-edited stem is now empty',
    'ui.folds.hand-edited': 'hand-edited (this conversion only)',
    'ui.folds.preview-note': 'Preview \u2014 what students will see in Moodle:',
    /* accfix (Round C, 8 Dec 2026): the raw-pair edit hint - mounted on a
       question fold in edit mode while any bound region carries math. */
    'ui.folds.math-note':
      'An editable part of this question carries an equation: inside the editor the math stays as its raw pair ($$ \u2026 $$ or \\( \u2026 \\)) \u2014 what you edit is exactly the math source; the rendered equation reappears on the next read.',
    'ui.folds.options-note':
      'options (\u2713 = marked correct \u2014 tick/untick to override manually; tick several for a multiple-answer question):',
    'ui.folds.mark-title': 'Mark / unmark this option as a correct answer (manual override)',
    'ui.folds.optdel-keep': 'at least one option must remain',
    'ui.folds.optdel':
      'Delete this option \u2014 any marking on it goes as well (a question left without a marked-correct option pauses the download until resolved)',

    /* ui.folds.* (continued) — option add row, manual marking note, the
       SA/essay surfaces. The model-answer aria-label is a PINNED string
       (suite R1) — the en value is byte-identical. */
    'ui.folds.add-option': '\u271a Add an option (appends at the end)',
    'ui.folds.manual-note':
      'Marked by your manual choice \u2014 this overrides the Word marking for this question. Untick your choice to go back to automatic marking.',
    'ui.folds.indicative-note': 'indicative answer (shown to markers only, via graderinfo):',
    'ui.folds.model-answer-aria':
      'Model answer \u2014 edit the indicative answer markers will see (graderinfo)',
    'ui.folds.data-table': 'contains data table',
    'ui.folds.add-answer': '\u270e Add the missing answer',
    'ui.folds.add-answer-title':
      'Opens the answer region below and puts the caret there \u2014 the typed answer becomes the answer markers see (students never do). Turns on editing if needed. This conversion only: the .docx on disk is never touched, \u21ba inside the question reverts it, and reloading the page discards it.',

    /* ui.pictures.* (continued) — the embedded-pictures note, the in-slot
       CTA (253) and the quiet bottom-row buttons. "this format" is the CTA's
       fallback when the extension is unknown. */
    'ui.pictures.embedded-note': (list) => 'embedded picture(s): ' + list,
    'ui.pictures.unsupported-suffix':
      ' (a picture format Moodle cannot display \u2014 replace it right in the preview above, or replace it in Word and re-drop)',
    'ui.pictures.cta': (nm, ext) =>
      'Choose a replacement picture for ' + nm + ' (recommended \u2014 Moodle cannot display ' + ext.toUpperCase() + ')',
    'ui.pictures.this-format': 'this format',
    'ui.pictures.replacing': (from, to) =>
      'replacing ' + from + ' \u2192 ' + to + ' (this export only)',
    'ui.pictures.choose-different': 'Choose a different picture\u2026',
    'ui.pictures.choose-replacement': 'Choose a replacement picture\u2026',

    /* ui.remove.* — the C1 tombstone fold. The row glue (removed label +
       ' · ' + first 80 chars of the question text) is a pure data join and
       stays code-side. */
    'ui.remove.heading': 'Removed from this export',
    'ui.remove.summary': (n) => n + ' question' + (n === 1 ? '' : 's') +
      ' \u00b7 session-only \u2014 \u21ba restores, reload brings everything back',
    'ui.remove.restore': (lbl) => '\u21ba Restore ' + lbl,
    'ui.remove.restore-title': (lbl) => 'Put ' + lbl +
      ' back into the export, the preview, the student view and the download guard' +
      ' \u2014 one click, session store only. The .docx on disk was never touched.',

    /* ui.card.* (continued) — the clickable card-top flag chip (D-18 spec 4). */
    'ui.card.flag-chip-title': 'Open every flagged question and jump to the first',

    /* ui.export.* (continued) — the PER-CARD variants. The per-card ZIP tail
       says "named to match" (the combined tail says "names prefixed per
       paper"); replacements / hand-edits carry the singular "source .docx"
       wordings. grouped-order composes the ui.grouping.section-* headers,
       which arrive as data. */
    'ui.export.grouped-order': (a, b) =>
      'Question order in this export: two sections \u2014 ' + a + ' first, then ' + b +
      '. Session-only: \u21ba Reset this paper restores the original order.',
    'ui.export.combined-mode-note':
      'Downloads: one combined file for every loaded paper \u2014 see the combined export card at the bottom of the page.',
    'ui.export.zip-tail': (n) =>
      ' \u2014 ZIP bundle: moodle.xml + ' + n + ' image(s) named to match @@PLUGINFILE@@ references.',
    'ui.export.replacements-card': (list) =>
      'Picture replacements in this export: ' + list +
      ' \u2014 replacement bytes exported (ZIP entry when bundled, embedded in the XML otherwise), original picture pruned. The source .docx is untouched.',
    'ui.export.hand-edits-card': (list) =>
      'Hand edits in this export: ' + list +
      ' \u2014 session-only: the source .docx is untouched and every edit is discarded on reload.',
    'ui.export.allowed': (ids) => 'Download allowed: export guard waived for this paper' +
      (ids ? ' \u2014 still unresolved: ' + ids : '') + '.',

    /* ui.guard.* (continued) — the RICHER per-card pause box (the combined
       card's ui.guard.paused is the stripped variant; both wordings pin). */
    'ui.guard.paused-card': (n, list) =>
      'Download paused \u2014 ' + n + ' question' + (n === 1 ? '' : 's') +
      ' still without a resolved answer: ' + list +
      '. Open the question and tick the correct option or type the missing model answer' +
      ' (or tick below to download anyway).',

    /* ui.alerts / ui.btt — the wireUi tail: the non-.docx drop alert and the
       D3 back-to-top button (label + title). */
    'ui.alerts.docx-only': 'Only .docx files are supported.',
    'ui.btt.label': '\u2191 Back to top',
    'ui.btt.title': 'Scroll back to the top of the page',
  },
  pl: {
    /* Polish (pl-PL) - Round G2. Mirrors every en key, in en order: key parity
       is a suite assert. HARNESS + legal lines keep their English values (the
       self-test banner is the dev-facing surface; the licence lines are legal
       text) - disclosed in the Round-G report. */
    'shell.title': 'Prace egzaminacyjne Word \u2192 XML Moodle \u2014 konwerter offline',
    'shell.h1': 'Prace egzaminacyjne Word \u2192 XML Moodle',
    /* V/Round V part 2 (v4): the app bar's brand line - the bar renders it
       through uiT at boot and on every rebuild (setUiLang swaps, never stacks). */
    'shell.brand': 'Konwerter test\u00F3w',
    'shell.sub': 'Przeci\u0105gnij przygotowane przez wyk\u0142adowc\u00F3w prace egzaminacyjne (.docx) poni\u017Cej. Pliki s\u0105 analizowane lokalnie, w Twojej przegl\u0105darce \u2014 nic nie jest nigdzie wysy\u0142ane. Przejrzyj podgl\u0105d i flagi przed ka\u017Cdym importem do Moodle.',
    'shell.dropzone.label': 'Wybierz lub upu\u015B\u0107 prace egzaminacyjne .docx',
    'shell.dropzone.big': 'Przeci\u0105gnij i upu\u015B\u0107 tu pliki .docx pracy \u2014 albo kliknij, aby wybra\u0107',
    'shell.dropzone.hint': 'Mo\u017Cna wczyta\u0107 wiele plik\u00F3w \u00B7 tylko .docx \u00B7 ca\u0142kowicie offline',
    'shell.note': 'Wszystko dzia\u0142a lokalnie w Twojej przegl\u0105darce \u2014 niczego nie wysy\u0142amy. Przejrzyj podgl\u0105d i flagi ka\u017Cdej pracy, dostosuj Ustawienia, je\u015Bli praca oznacza odpowiedzi w inny spos\u00F3b, a nast\u0119pnie pobierz pakiet XML Moodle i zaimportuj go do banku pyta\u0144 Moodle przez Question bank \u2192 Import \u2192 Moodle XML format. Autotest: dodaj ?selftest=1 (status bramek w docs/backlog.md).',
    'shell.selftest.h2': 'Self-test mode (?selftest=1)',
    'shell.selftest.p': 'Drop the pinned fixture .docx files below, in any order \u2014 one per fixture.\n       Every dropped file is hash-matched to its pinned fixture, then all available\n       suites re-run automatically (a summary and full checklist appear, and log to the console).\n       Load them all for the full matrix.',
    'shell.lang.label': 'J\u0119zyk',
    'shell.lang.aria': 'Wybierz j\u0119zyk interfejsu',
    'about.toggle': 'Informacje i licencje',
    'about.toggleTitle': 'Czym jest ten konwerter, do kogo nale\u017Cy i jakie biblioteki zawiera.',
    'about.h2': 'O tym konwerterze',
    'about.p1': 'Prace egzaminacyjne Word (.docx) \u2192 XML Moodle. Konwersja odbywa si\u0119 w ca\u0142o\u015Bci w Twojej przegl\u0105darce: \u017C\u0105dania sieciowe s\u0105 technicznie niemo\u017Cliwe, a prace egzaminacyjne nigdy nie opuszczaj\u0105 Twojego komputera.',
    'about.p2': '(c) 2026 Mark Ghara. All rights reserved.',
    'about.p3': 'Free to use: personally and non-commercially, including all staff and students of King\u2019s College London.',
    'about.p4': 'Copying, redistributing, or any commercial use needs the author\u2019s prior written permission \u2014 see the LICENSE file in the source repository.',
    'about.p5': 'Zbudowano z bibliotek open-source JSZip (MIT) i KaTeX (MIT) \u2014 pe\u0142ne teksty licencji w THIRD-PARTY-NOTICES.md.',
    'about.close': 'Zamknij',
    /* V/Round V part 2 (v4): the Help & FAQ overlay - the bar item's label
       (the overlay's heading re-uses it) and five concise paragraphs, all
       rendered through uiT (v4's row reads them live, leg G). About's label
       re-uses about.toggle above; the close control re-uses about.close. */
    'ui.help.label': 'Pomoc i FAQ',
    /* v5: the workspace broom, pl culture (real wording). */
    'ui.broom.label': 'Wyczy\u015B\u0107 wszystkie dokumenty',
    'ui.broom.toast':
      'Kliknij ponownie w ci\u0105gu 4 sekund, aby wyczy\u015Bci\u0107 wszystkie dokumenty i ich zmiany.',
    /* v6: the theme trio, pl culture (real wording) - the label
     *  restates the CURRENT state, the three state words are data. */
    'ui.theme.label': (state) => 'Motyw: ' + state,
    'ui.theme.state.light': 'jasny',
    'ui.theme.state.dark': 'ciemny',
    'ui.theme.state.auto': 'automatyczny',
    /* acceptpack (Round E, 9 Dec 2026): THE VIEW NOISE-CHECKLIST - the
       B audit-filter select retired with its dropdown; the same bar
       seat now carries the checklist button + its fieldset popup.
       bar-label is the opener button's aria name, hint its hover title
       (the aria belt), legend the popup's own fieldset legend; the
       family rows name the per-card families - the category rows
       above them reuse the standing taxonomy labels (the
       reuse-where-fits law). ALL-ON at birth = today's exact look;
       session-only, view-only. The round's net i18n census move: 8 view
       strings minted - the 2 audit-filter strings retired + the
       wrongpos warn fn minted at the warn family - the en universe
       509 \u2192 516 keys (382 \u2192 388 strings, 127 \u2192 128 fns),
               mirrored in pl + fa.
        acceptpack riders #1 + #2 (9 Dec, same seat, same round): the
        checklist redraws as an icon-only trigger + a five-column
        icon-chip grid, the hint re-mints SHORT (value-only, the key
        holds), and the four new families register - marked-manual +
        hand-edited REUSE the standing ui.folds.* chips' accessible
        names while marked-source + multi-correct mint fresh beside
        comments: +2 strings per locale, the census lands 518 keys
        (390 strings + 128 fns). */
    'ui.view.bar-label': 'Wybierz, co wida\u0107 w panelu audytu',
    'ui.view.hint': 'Tylko podgl\u0105d \u2014 po od\u015Bwie\u017Ceniu wraca.',
    'ui.view.legend': 'Poka\u017C w panelu audytu',
    'ui.view.marks': 'Znacznik punktacji',
    'ui.view.shuffle': 'Znacznik tasowania',
    'ui.view.negmark': 'Punktacja ujemna',
    'ui.view.correct': 'Wyr\u00F3\u017Cnienie poprawnej odpowiedzi',
    'ui.view.comments': 'Komentarze / notatki oceniaj\u0105cego',
    'ui.view.marked-source': 'Oznaczone z pliku',
    'ui.view.multi-correct': 'Wiele poprawnych',
    /* B/auditfaq (9 Dec 2026): the #help dialog becomes the categorised
       + searchable FAQ - seven born-open section folds over the real
       workflow, three question/answer pairs per fold, every byte
       uiT-composed (the search hint doubles as the search input placeholder
       + accessible name; the no-results line rides the total miss).
       The five-paragraph help.body set is superseded HERE: its five
       keys leave the dictionary, the content lives on re-worded in
       the pairs below. */
    'help.faq.search-hint': 'Szukaj w FAQ',
    'help.faq.no-results': '\u017Baden wpis nie pasuje do tego wyszukiwania.',
    'help.faq.s1': 'Wczytywanie pracy',
    'help.faq.s1.q1': 'Jakie pliki mog\u0119 wczyta\u0107?',
    'help.faq.s1.a1': 'Prac\u0119 egzaminacyjn\u0105 Worda przygotowan\u0105 przez wyk\u0142adowc\u0119 \u2014 nazwa pliku ko\u0144czy si\u0119 sufiksem docx; wszystko inne jest odrzucane.',
    'help.faq.s1.q2': 'Jak doda\u0107 prac\u0119?',
    'help.faq.s1.a2': 'Upu\u015B\u0107 plik na stref\u0119 upuszczania albo kliknij stref\u0119 i wybierz plik. Praca jest przetwarzana na tej stronie i dostaje w\u0142asn\u0105 kart\u0119.',
    'help.faq.s1.q3': 'Czy praca opuszcza m\u00F3j komputer?',
    'help.faq.s1.a3': 'Nigdy. Wszystko dzia\u0142a lokalnie na tej stronie \u2014 bez wysy\u0142ania, bez kont i bez \u017C\u0105da\u0144 sieciowych.',
    'help.faq.s2': 'Przegl\u0105d i panel audytu',
    'help.faq.s2.q1': 'Co oznaczaj\u0105 kolorowe oznaczenia?',
    'help.faq.s2.a1': 'Czerwone pod\u015Bwietlenia i znaczniki wskazuj\u0105 odpowiedzi odnalezione przez parser, a bursztynowe notatki zwracaj\u0105 uwag\u0119 na wszystko, co wymaga drugiego spojrzenia. Ka\u017Cde oznaczenie jest edytowalne przy pytaniu przed eksportem.',
    'help.faq.s2.q2': 'Czym jest panel audytu?',
    'help.faq.s2.a2': 'Sekcja rozwini\u0119ta od razu, u g\u00F3ry ka\u017Cdej karty. Grupuje wszystkie notatki przegl\u0105du w pi\u0119\u0107 policzonych kategorii \u2014 ostrze\u017Cenia parsowania, pomini\u0119te wiersze, znaczniki, punktacj\u0119 i \u017Ar\u00F3d\u0142a \u2014 wi\u0119c stan pracy wida\u0107 jednym rzutem oka.',
    'help.faq.s2.q3': 'Jak dzia\u0142a filtr na pasku?',
    'help.faq.s2.a3': 'Wybierz kategori\u0119 w polu obok pozycji Pomoc, a ka\u017Cda karta poka\u017Ce tylko wybran\u0105 kategori\u0119. Wyb\u00F3r \u017Cyje tylko w tej sesji \u2014 po ponownym wczytaniu strony wraca pe\u0142ny panel.',
    'help.faq.s3': 'Odpowiedzi i punkty',
    'help.faq.s3.q1': 'Jak odnajdywane s\u0105 poprawne odpowiedzi?',
    'help.faq.s3.a1': 'Parser czyta wskaz\u00F3wki samej pracy \u2014 pod\u015Bwietlony tekst, paski w tle i sekcje klucza odpowiedzi \u2014 i zaznacza to, co znajdzie. Ka\u017Cd\u0105 opcj\u0119 mo\u017Cna poprawi\u0107 przed eksportem.',
    'help.faq.s3.q2': 'Co oznaczaj\u0105 notatki o punktacji?',
    'help.faq.s3.a2': 'U\u0142amki punktowe s\u0105 sprawdzane w trakcie ustawiania: suma poza bezpiecznym zakresem, warto\u015B\u0107 ujemna albo suma, kt\u00F3ra nie daje zera, ka\u017Cda wystawia bursztynow\u0105 notatk\u0119 przy pytaniu.',
    'help.faq.s3.q3': 'Gdzie wida\u0107 r\u0119czne punkty?',
    'help.faq.s3.a3': 'Opcje z punktami ustawionymi r\u0119cznie nios\u0105 notatk\u0119 w \u015Bcie\u017Cce audytu karty, wi\u0119c eksport nie zgaduje, co wybrano.',
    'help.faq.s4': 'Wzory matematyczne',
    'help.faq.s4.q1': 'Jak zapisywane s\u0105 wzory?',
    'help.faq.s4.a1': 'TeX w dw\u00F3ch domowych rodzinach zapisu \u2014 wy\u015Bwietlanie w dolarach i liniowe nawiasy \u2014 jest przechwytywany i zapisywany jako LaTeX; Moodle renderuje wzory po imporcie.',
    'help.faq.s4.q2': 'Czy mog\u0119 edytowa\u0107 wz\u00F3r?',
    'help.faq.s4.a2': 'Tak. Edytor trzyma surowy TeX obok wyrenderowanego fragmentu; to, co wpiszesz, staje si\u0119 zapisanym wzorem, a podgl\u0105d i eksport pod\u0105\u017Caj\u0105 za nim.',
    'help.faq.s4.q3': 'Wklejony wz\u00F3r wygl\u0105da zwykle \u2014 co robi\u0107?',
    'help.faq.s4.a3': 'Edytuj go raz, a przechwycenie zapisze nowy tekst; wyrenderowany fragment i wyeksportowane bajty b\u0119d\u0105 zgodne z zapisanym wzorem.',
    'help.faq.s5': 'Obrazy i multimedia',
    'help.faq.s5.q1': 'Czy wstawione obrazy s\u0105 eksportowane?',
    'help.faq.s5.a1': 'Tak. Nazwane obrazy podr\u00F3\u017Cuj\u0105 wewn\u0105trz pliku Moodle XML, z nazw\u0105 per pytanie, \u017Ceby Moodle je rozr\u00F3\u017Cnia\u0142.',
    'help.faq.s5.q2': 'Czy mog\u0119 podmieni\u0107 obraz?',
    'help.faq.s5.a2': 'Tak \u2014 zamie\u0144 bajty wprost w podgl\u0105dzie. Obraz u\u017Cywany te\u017C przez inne pytania zachowuje podmian\u0119 nawet przy przywracaniu jednego pytania \u2014 reset pracy (lub ponowne wczytanie strony) przywraca go wsz\u0119dzie.',
    'help.faq.s5.q3': 'A kadrowanie obrazu z Worda?',
    'help.faq.s5.a3': 'W\u0142asny kadr Worda w\u0119druje z obrazem: przy w\u0142\u0105czonym ustawieniu kadrowania wyeksportowany obraz niesie kadr; domy\u015Blnie wy\u0142\u0105czone, eksportowany jest pe\u0142ny obraz.',
    'help.faq.s6': 'Ustawienia',
    'help.faq.s6.q1': 'Gdzie s\u0105 ustawienia?',
    'help.faq.s6.a1': 'Przycisk z ko\u0142em z\u0119batym na g\u00F3rnym pasku otwiera szuflad\u0119 ustawie\u0144 \u2014 punktacja, wykrywanie odpowiedzi, grupowanie i tryb eksportu \u2014 wszystko jest tam.',
    'help.faq.s6.q2': 'Kiedy ustawienia obowi\u0105zuj\u0105?',
    'help.faq.s6.a2': 'Dla ca\u0142ego wczytanego zestawu: ka\u017Cda zmiana ustawie\u0144 przetwarza wszystko od nowa, a ka\u017Cdy upuszczony plik parsuje si\u0119 pod bie\u017C\u0105cymi wyborami.',
    'help.faq.s6.q3': 'Co robi przycisk motywu?',
    'help.faq.s6.a3': 'Przechodzi mi\u0119dzy jasnym, ciemnym i automatycznym \u2014 automatyczny pod\u0105\u017Ca za schematem kolor\u00F3w systemu na \u017Cywo.',
    'help.faq.s7': 'Eksport i Moodle',
    'help.faq.s7.q1': 'Jak wyeksportowa\u0107?',
    'help.faq.s7.a1': 'Eksport zapisuje plik Moodle XML banku pyta\u0144 \u2014 po jednym pliku na prac\u0119 albo jeden wsp\u00F3lny plik dla ca\u0142ego zestawu.',
    'help.faq.s7.q2': 'Jak zaimportowa\u0107 do Moodle?',
    'help.faq.s7.a2': 'W Moodle: Question bank \u2192 Import \u2192 Moodle XML format. Wybierz pobrany plik i pytania trafi\u0105 do banku.',
    'help.faq.s7.q3': 'Jak sprawdzi\u0107 sam konwerter?',
    'help.faq.s7.a3': 'Otw\u00F3rz t\u0119 stron\u0119 z dopiskiem ?selftest=1, aby uruchomi\u0107 wbudowane zestawy kontrolne \u2014 docs/backlog.md \u015Bledzi stan bramek.',
    'flagmsg.missing-model-answer': 'Nie znaleziono bloku odpowiedzi wzorcowej (wyr\u00F3\u017Cnione \u201EIndicative answer(s)\u201D lub \u201EAnswer:\u201D).',
    'flagmsg.no-correct-answer': 'Dodane tutaj \u2014 brak odpowiedzi i brak oznaczonej poprawnej odpowiedzi. Dodaj odpowiedzi poni\u017Cej i zaznacz jedn\u0105; do tego czasu tego pytania nie da si\u0119 wyeksportowa\u0107.',
    'flagmsg.no-correct-answer.parse': '\u017Badna odpowied\u017A nie jest oznaczona znacznikiem s\u0142ownym, wyr\u00F3\u017Cnieniem, wype\u0142nieniem t\u0142a, czerwonym tekstem ani podkre\u015Bleniem \u2014 oznacz poprawn\u0105 odpowied\u017A w programie Word przed importem.',
    'flagmsg.missing-marks': 'W tre\u015Bci pytania nie znaleziono \u201E(N marks)\u201D \u2014 defaultgrade wyniesie 0.',
    'flagmsg.empty-question': 'Tre\u015B\u0107 pytania jest pusta.',
    'flagmsg.empty-stem': 'Pytanie nie ma tre\u015Bci.',
    'flagmsg.glued-stem.mcq': 'Tre\u015B\u0107 pytania jest sklejona z jego numerem (np. \u201EA31Aspirin\u201D) \u2014 bez spacji. Sprawd\u017A, czy tekst pytania przetrwa\u0142 nietkni\u0119ty.',
    'flagmsg.glued-stem.essay': 'Tre\u015B\u0107 pytania jest sklejona z jego numerem \u2014 bez spacji. Sprawd\u017A, czy tekst pytania przetrwa\u0142 nietkni\u0119ty.',
    'flagmsg.empty-option': 'Pusta tre\u015B\u0107 odpowiedzi',
    'flagmsg.empty-options': 'Jedna z odpowiedzi nie ma tekstu.',
    'flagmsg.duplicate-option': 'Powt\u00F3rzona tre\u015B\u0107 odpowiedzi',
    'flagmsg.duplicate-options': 'Dwie lub wi\u0119cej odpowiedzi maj\u0105 identyczny tekst.',
    'flagmsg.answer-key-unparsed': (n) => n + ' wiersz(e) klucza odpowiedzi nie pasowa\u0142 do wzorca wpisu (oczekiwano np. \u201EA1: B\u201D, \u201E1. B\u201D, \u201EQuestion 3 \u2014 D\u201D) \u2014 wpisano je na list\u0119 pomini\u0119tych wierszy do przejrzenia i nie wyeksportowano.',
    'flagmsg.answer-key-extra.not-in-paper': (sec, num) => 'Klucz odpowiedzi podaje pytanie ' + sec + num + ', kt\u00F3rego nie ma w pracy \u2014 sprawd\u017A klucz.',
    'flagmsg.answer-key-extra.more-than-once': (sec, num) => 'Klucz odpowiedzi podaje pytanie ' + sec + num + ' wi\u0119cej ni\u017C raz \u2014 zastosowano tylko pierwszy wpis.',
    'flagmsg.answer-key-invalid': (refs, count) => 'Klucz odpowiedzi oznacza ' + refs + ', ale to pytanie ma tylko ' + count + ' odpowied\u017A(i).',
    'flagmsg.multiple-correct.key': (n) => n + ' odpowiedzi oznaczonych jako poprawne wed\u0142ug klucza odpowiedzi \u2014 wyeksportowano jako pytanie o wiele poprawnych odpowiedzi (punkty podzielone r\u00F3wno). Warto jeszcze sprawdzi\u0107.',
    'flagmsg.multiple-correct.parse': (n) => n + ' odpowiedzi oznaczonych jako poprawne \u2014 wyeksportowano jako pytanie o wiele poprawnych odpowiedzi (punkty podzielone r\u00F3wno). Warto jeszcze sprawdzi\u0107 w pliku Word.',
    'flagmsg.multiple-correct.manual': (n) => n + ' odpowiedzi oznaczonych jako poprawne przez Twoje r\u0119czne nadpisanie \u2014 wyeksportowano jako pytanie o wiele poprawnych odpowiedzi (punkty podzielone r\u00F3wno). Warto jeszcze sprawdzi\u0107.',
    'flagmsg.answer-key-missing': 'Brak wpisu klucza odpowiedzi dla tego pytania \u2014 zachowano jego oznaczenie wizualne. Dodaj wpis albo sprawd\u017A klucz.',
    'flagmsg.marking-conflict.key': (refs, style) => 'Klucz odpowiedzi (' + refs + ') i oznaczenie wizualne (\u201E' + style + '\u201D) si\u0119 r\u00F3\u017Cni\u0105 \u2014 zastosowano klucz odpowiedzi. Sprawd\u017A plik Word.',
    'flagmsg.marking-conflict.styles': (style) => 'Style oznaczania s\u0105 ze sob\u0105 sprzeczne (r\u00F3\u017Cne odpowiedzi nios\u0105 r\u00F3\u017Cne style). Zachowano style o wy\u017Cszym priorytecie \u201E' + style + '\u201D \u2014 przejrzyj w programie Word.',
    'flagmsg.too-few-options': (found, min) => 'Znaleziono ' + found + ' odpowied\u017A(i) \u2014 potrzeba co najmniej ' + min + '.',
    'flagmsg.unexpected-extra-option': (n) => 'Znaleziono ' + n + ' odpowiedzi \u2014 standardowe pytanie MCQ ma pi\u0119\u0107 (a\u2013e). Dodatkowe odpowiedzi pozostawiono do przejrzenia: przed importem sprawd\u017A, czy nie s\u0105 to przypadkowe pozosta\u0142o\u015Bci z kopiowania.',
    'flagmsg.no-questions-found': 'W tym pliku nie rozpoznano \u017Cadnego pytania \u2014 struktura pracy (nag\u0142\u00F3wki sekcji lub numerowane pytania wraz z ich ci\u0105gami odpowiedzi) nie zosta\u0142a zrozumiana. Nic nie jest eksportowane: pobieranie i widok studenta pozostaj\u0105 wy\u0142\u0105czone dla tej pracy.',
    'flagmsg.unmarked': 'nieoznaczone',
    'flagmsg.option-refs': (n, ord) => (n === 1 ? 'odpowied\u017A ' : 'odpowiedzi ') + ord,
    'flagmsg.drawing.noBlip': 'Rysunek bez osadzonego obrazu (pomini\u0119to).',
    'flagmsg.drawing.unresolvedRel': (rel) => 'Relacja obrazu ' + rel + ' nie mog\u0142a zosta\u0107 rozwi\u0105zana',
    'flagmsg.drawing.legacy': (tag) => 'Starszy obiekt osadzony (w:' + tag + ') nie jest obs\u0142ugiwany \u2014 sprawd\u017A r\u0119cznie, czy ni\u00F3s\u0142 tre\u015B\u0107.',
    'flagmsg.imageUnsupported': (name, ext) => 'Obraz \u201E' + name + '\u201D ma format ' + String(ext).toUpperCase() + ' \u2014 Moodle nie wy\u015Bwietli go. Konwertuj na PNG/JPEG w programie Word (zalecenie dla autor\u00F3w).',
    'flagmsg.mediaMissing': (part) => 'Brak cz\u0119\u015Bci multimedialnej w pliku docx: ' + part,
    'flagmsg.equationUnsupported': (plain, constructs) => 'R\u00F3wnanie ' + (plain ? '\u201E' + plain.slice(0, 40) + '\u2026\u201D ' : '') + 'u\u017Cywa nieobs\u0142ugiwanej konstrukcji OMML: ' + constructs + ' \u2014 wyeksportowano jako zwyk\u0142y tekst; sprawd\u017A r\u0119cznie.',
    'parse.drop.afterStopTable': (t) => '[po frazie stop] tabela pomini\u0119ta \u2014 ' + (t || uiT('ui.noText')),
    'parse.drop.afterStopLine': (t) => '[po frazie stop] ' + t,
    'parse.drop.keyRow': (t) => '[klucz odpowiedzi: nierozpoznany wiersz tabeli] ' + t,
    'parse.drop.keyLine': (t) => '[klucz odpowiedzi: nierozpoznany wiersz] ' + t,
    'parse.drop.partHeading': (t) => '[praca ci\u0105g\u0142a] nag\u0142\u00F3wek cz\u0119\u015Bci: ' + t,
    'parse.warn.tableOutsideQuestion': 'Tabela w sekcji B poza ka\u017Cdym pytaniem \u2014 pomini\u0119to',
    'parse.warn.stoppedAt': (p) => 'Konwersja zatrzymana na frazie stop \u201E' + p + '\u201D \u2014 wszystko po niej pomini\u0119to i wpisano na list\u0119 pomini\u0119tych wierszy do przejrzenia.',
    'parse.warn.continuousGap': (t, num, exp) => 'Praca ci\u0105g\u0142a: akapit \u201E' + t + '\u201D rozpoczyna pytanie ' + num + ', a oczekiwano ' + exp + ' \u2014 kontynuowano od ' + num + '.',
    'parse.warn.outOfSequence': (t, sec, num, exp) => 'Akapit \u201E' + t + '\u201D pasuje do wzorca trzonu ' + sec + ', ale numer ' + num + ' \u0142amie sekwencj\u0119 (oczekiwano ' + exp + ') \u2014 zachowano jako tre\u015B\u0107 pytania.',
    'parse.warn.paraOnlyIgnored': (id, style, count) => id + ': zignorowano oznaczenie \u201E' + style + '\u201D oparte tylko na znacznikach akapitu na ' + count + ' odpowiedzi; zachowano odpowied\u017A oznaczon\u0105 na poziomie tekstu',
    'parse.warn.paraOnlyMultiple': (id, count, style) => id + ': ' + count + ' odpowiedzi oznaczonych tylko znacznikami akapitu (' + style + ')',
    'parse.warn.sectionNoQuestions': (letter) =>
      'Sekcja ' + letter + ' zosta\u0142a og\u0142oszona nag\u0142\u00F3wkiem sekcji, ale nie znaleziono w niej \u017Cadnych pyta\u0144 \u2014 sprawd\u017A \u017Ar\u00F3d\u0142o przy tym nag\u0142\u00F3wku.',
    /* Round U (U1): polski odpowiednik adnotacji auto-admitu z en. */
    'parse.note.autoAdmit': (num, sec) =>
      '[w\u0142\u0105czono automatycznie] pytanie ' + num + ' (' + sec + ') \u2014 jego akapit zaczyna\u0142 si\u0119 pustym wierszem, a etykieta zgadza\u0142a si\u0119 z sekwencj\u0105, wi\u0119c zosta\u0142o przyj\u0119te przy parsowaniu.',
    /* allread (Round G, 10 Dec 2026): the Polish counterpart of the en
       forward-admit note:
       parse.note.forwardAdmit */
    'parse.note.forwardAdmit': (t, num, sec, exp) =>
      '[przeskok do przodu] akapit "' + t + '" rozpoczyna pytanie ' + num + ' (' + sec + '), mimo \u017Ce oczekiwano ' + exp + ' \u2014 przyj\u0119to jako osobne pytanie; pomini\u0119te numery wymieniono w brakuj\u0105cych pytaniach.',
    'err.malformedXml': (what) => 'Uszkodzona cz\u0119\u015B\u0107 XML: ' + what,
    'err.jszipMissing': 'Nie uda\u0142o si\u0119 wczyta\u0107 wbudowanej biblioteki JSZip (strona uszkodzona?)',
    'err.notDocx': 'To nie jest plik Word .docx (brak word/document.xml)',
    'err.noBody': 'Plik document.xml nie ma tre\u015Bci',
    'export.note.embedded': (n) => ' \u2014 jeden samodzielny plik moodle.xml (' + n + ' obrazy/osadzone jako base64: zaimportuj ten jeden plik, bez pliku ZIP).',
    'export.note.noImages': ' \u2014 jeden plik moodle.xml (bez osadzonych obraz\u00F3w).',
    'ui.noText': '(brak tekstu)',
    'ui.colour.yellow': '\u017C\u00F3\u0142ty',
    'ui.colour.light-grey': 'jasnoszary',
    'ui.colour.silver': 'srebrny',
    'ui.colour.red': 'czerwony',
    'ui.colour.dark-blue': 'ciemnoniebieski',
    'ui.colour.green': 'zielony',
    'ui.colour.blue': 'niebieski',
    'ui.colour.black': 'czarny',
    'ui.style.answer-key': 'klucz odpowiedzi',
    'ui.style.wording': 'znacznik s\u0142owny',
    'ui.style.highlight': 'wyr\u00F3\u017Cnienie',
    'ui.style.shading': 'wype\u0142nienie t\u0142a',
    'ui.style.red': 'kolor tekstu',
    'ui.style.underline': 'podkre\u015Blenie',
    'ui.style.manual': 'wyb\u00F3r r\u0119czny',
    'ui.toolbar.bold-key': 'B',
    'ui.toolbar.bold': 'Pogrubienie',
    'ui.toolbar.italic-key': 'I',
    'ui.toolbar.italic': 'Kursywa',
    'ui.toolbar.underline-key': 'U',
    'ui.toolbar.underline': 'Podkre\u015Blenie',
    'ui.toolbar.colour-text': (name) => 'Tekst ' + name.toLowerCase(),
    'ui.toolbar.clear-label': '\u2715 formatowanie',
    'ui.toolbar.clear': 'Wyczy\u015B\u0107 pogrubienie/kursyw\u0119/kolor z zaznaczenia',
    'ui.toolbar.math-inline':
      'Wstaw wz\u00F3r LaTeX \\( \u2026 \\) wok\u00F3\u0142 zaznaczonego tekstu (lub sam\u0105 par\u0119 w miejscu kursora) \u2014 od razu sk\u0142ada si\u0119 w tym podgl\u0105dzie; model zachowuje bajty TeX-a bez zmian, a Moodle renderuje ostateczne wzory po imporcie.',
    'ui.toolbar.picture-label': '\uD83D\uDDBC obraz',
    'ui.toolbar.picture': 'Wstaw obraz w miejscu kursora w tre\u015Bci tego pytania lub w odpowiedzi (najpierw kliknij w tekst). Je\u015Bli tekst ma ju\u017C dok\u0142adnie jeden obraz, wybrany plik podmienia jego bajty \u2014 nazwa pliku, pozycja i odniesienie zostaj\u0105 zachowane. PNG, JPEG, GIF lub WebP.',
    'ui.toolbar.move-up': 'Przenie\u015B w g\u00F3r\u0119',
    'ui.toolbar.move-up-title': 'Przenie\u015B to pytanie o jedno miejsce w g\u00F3r\u0119 w tej pracy \u2014 podgl\u0105d, widok studenta i pobieranie pod\u0105\u017Caj\u0105 za nowym porz\u0105dkiem. Tylko w tej sesji: \u21BA Przywr\u00F3\u0107 t\u0119 prac\u0119 wraca do pierwotnego porz\u0105dku.',
    'ui.toolbar.move-down': 'Przenie\u015B w d\u00F3\u0142',
    'ui.toolbar.move-down-title': 'Przenie\u015B to pytanie o jedno miejsce w d\u00F3\u0142 w tej pracy \u2014 podgl\u0105d, widok studenta i pobieranie pod\u0105\u017Caj\u0105 za nowym porz\u0105dkiem. Tylko w tej sesji: \u21BA Przywr\u00F3\u0107 t\u0119 prac\u0119 wraca do pierwotnego porz\u0105dku.',
    'ui.toolbar.source-label': '\u017Ar\u00F3d\u0142o',
    'ui.toolbar.source':
      'Poka\u017C \u017Ar\u00F3d\u0142o tego pytania \u2014 model HTML tworz\u0105cy tre\u015B\u0107 pytania, opcje i odpowied\u017A wzorcow\u0105 \u2014 i edytuj go bezpo\u015Brednio. Zastosowane edycje \u017Ar\u00F3d\u0142a s\u0105 pe\u0142noprawn\u0105 tre\u015Bci\u0105, tak\u0105 sam\u0105 jak edycje z paska narz\u0119dzi; pobierany plik zawiera dok\u0142adnie te bajty.',
    'ui.toolbar.discard-added': '\u21BA Odrzu\u0107 dodane pytanie',
    'ui.toolbar.discard-added-title': 'Odrzu\u0107 to dodane pytanie w ca\u0142o\u015Bci \u2014 nigdy nie by\u0142o w pliku .docx, wi\u0119c nie trafia na list\u0119 \u201EUsuni\u0119te z tego eksportu\u201D: jego tekst, odpowiedzi, wpisana odpowied\u017A i r\u0119czne oznaczenie znikaj\u0105 z tej konwersji od razu, przez natychmiastowe ponowne sparsowanie. Prze\u0142adowanie strony daje ten sam skutek. Plik .docx na dysku nigdy nie jest ruszany.',
    'ui.toolbar.remove': '\u2715 Usu\u0144 pytanie',
    'ui.toolbar.remove-title': 'Usu\u0144 to pytanie z tego eksportu \u2014 znika z eksportu, widoku studenta i blokady pobierania (o jedno pytanie do rozstrzygni\u0119cia mniej), a lista \u201EUsuni\u0119te z tego eksportu\u201D na tej karcie przywraca je jednym klikni\u0119ciem. Tylko w tej sesji: prze\u0142adowanie strony przywraca je, a plik .docx na dysku nigdy nie jest ruszany.',
    'ui.toolbar.revert': '\u21BA pytanie',
    'ui.toolbar.revert-title': 'Odrzu\u0107 wszystkie r\u0119czne zmiany w tym pytaniu \u2014 tekst, dodane lub usuni\u0119te odpowiedzi, dodane lub podmienione obrazy \u2014 przez natychmiastowe ponowne sparsowanie',
    /* V/Round V part 5 (v4e): the marks ladder's edit-bar keys, pl culture
       (real wording; the settings quartet below carries the panel side). */
    'ui.toolbar.marks-label': 'Punkty:',
    'ui.toolbar.marks-title':
      'Punkty tego pytania w pobieranym pliku Moodle \u2014 drobne nadpisanie: wpisujesz raz, a suma na karcie, warto\u015B\u0107 <defaultgrade> w eksporcie i pobieranie pod\u0105\u017Caj\u0105 za nim. Puste pole oddaje decyzj\u0119 regu\u0142om punktowania: zapisom \u201E(N marks)\u201D w tre\u015Bci, potem warto\u015Bci domy\u015Blnej danego typu (ustawienia). Tak samo jak ka\u017Cda edycja \u2014 tylko w tej sesji; rusza wy\u0142\u0105cznie punktacja \u2014 nigdy flagi, odpowiedzi ani tre\u015B\u0107.',
    'ui.toolbar.math-warn': '\u26A0 Tej r\u00F3wno\u015Bci nie uda\u0142o si\u0119 z\u0142o\u017Cy\u0107 \u2014 pokazano zamiast tego surowe \u017Ar\u00F3d\u0142o LaTeX. (Przes\u0142anie pozostaje nietkni\u0119te: ten sam LaTeX jest eksportowany w obu wypadkach.)',
    'ui.editdropped.pasted-picture': 'obraz wklejony ze schowka \u2014 wyeksportowa\u0107 mo\u017Cna tylko obrazy nale\u017C\u0105ce do samej pracy',
    'ui.editdropped.unsupported-placeholder': (p) => 'zast\u0119pnik nieobs\u0142ugiwanego obrazu dla ' + p,
    'ui.editdropped.message': (list) => 'usuni\u0119te podczas edycji: ' + list,
    'ui.flags.crossref': (id, label) => id + ' \u2192 wymienione jako ' + label + ' poni\u017Cej',
    'ui.pictures.emf-note': (nm) => 'Ten obraz jest w formacie, kt\u00F3rego przegl\u0105darki nie wy\u015Bwietl\u0105. Wybierz obraz zast\u0119pczy w tym miejscu \u2014 albo w programie Word: kliknij obraz prawym przyciskiem \u2192 Zapisz jako obraz \u2192 PNG, podmie\u0144 go i upu\u015B\u0107 plik ponownie. (obraz: ' + nm + ')',
    'ui.student.pictnote': (nm) => '[obrazu \u201E' + nm + '\u201D nie da si\u0119 wy\u015Bwietli\u0107 w tym podgl\u0105dzie]',
    'ui.student.banner': 'Widok studenta \u2014 to, co student widzi w Moodle. Poprawne odpowiedzi i notatki autora nigdy nie s\u0105 pokazane na tej stronie.',
    'ui.student.shuffle': 'Moodle miesza odpowiedzi ka\u017Cdego pytania \u2014 ka\u017Cdy student mo\u017Ce zobaczy\u0107 je w innej kolejno\u015Bci.',
    'ui.student.essay-note': 'Studenci wpisuj\u0105 swoj\u0105 odpowied\u017A w Moodle.',
    'ui.student.essay-placeholder': 'studenci wpisuj\u0105 swoj\u0105 odpowied\u017A w Moodle',
    'ui.equation.stem': 'r\u00F3wnanie: ',
    'ui.equation.options': 'r\u00F3wnanie (w odpowiedziach): ',
    'ui.equation.grader': 'r\u00F3wnanie (w notatkach do oceniania): ',
    'ui.equation.ellipsis': '\u2026',
    'ui.equation.more-tail': (n) => ' (+' + n + ' nast\u0119pne)',
    'ui.audit.removed': (label) => label + ' \u2014 usuni\u0119to',
    'ui.audit.added': 'dodano',
    'ui.audit.question-text': 'tre\u015B\u0107 pytania',
    'ui.audit.typed-answer': 'wpisana odpowied\u017A',
    'ui.audit.marking-notes': 'notatki do oceniania',
    'ui.audit.option': (j) => 'odpowied\u017A ' + j,
    'ui.audit.option-deleted': (j) => 'odpowied\u017A ' + j + ' usuni\u0119ta',
    'ui.audit.options-added': (n) => (n === 1 ? 'dodano ' + n + ' odpowied\u017A' : 'dodano ' + n + ' odpowiedzi'),
    'ui.audit.manual-marks': (j) => 'r\u0119czne oznaczenie: odpowied\u017A ' + j,
    /* v4e: the ladder's top rung joins the export audit, pl culture. */
    'ui.audit.marks': (n) => 'punkty: ' + n,
    'ui.audit.picture-added': (nm) => 'dodano obraz: ' + nm,
    'ui.audit.picture-replaced': (nm) => 'podmieniono bajty obrazu: ' + nm,
    'ui.audit.moved': (pos) => 'przeniesiono na pozycj\u0119 ' + pos,
    'ui.audit.entry': (label, rest) => label + ' ' + rest,
    /* B/auditfaq (9 Dec 2026): the audit panel taxonomy family - the
       five fixed categories in their fixed order (the cat labels ride
       the filter options; the count fns render the chip heads + the
       at-a-glance census line, Western digits in every culture), plus
       the paper-level flag-row label. The locale-neutral joiner stays
       code-side. */
    'ui.audit.cat.parse': 'Ostrze\u017Cenia parsowania',
    'ui.audit.cat.dropped': 'Pomini\u0119te wiersze',
    'ui.audit.cat.flags': 'Znaczniki',
    'ui.audit.cat.grading': 'Punktacja',
    'ui.audit.cat.source': 'Edytor \u017Ar\u00F3d\u0142a',
    'ui.audit.paperflag': 'Ca\u0142a praca',
    'ui.audit.count.parse': (n) => 'parsowanie: ' + n,
    'ui.audit.count.dropped': (n) => 'pomini\u0119te: ' + n,
    'ui.audit.count.flags': (n) => 'znaczniki: ' + n,
    'ui.audit.count.grading': (n) => 'punktacja: ' + n,
    'ui.audit.count.source': (n) => '\u017Ar\u00F3d\u0142a: ' + n,
    'ui.echo.defaults': 'U\u017Cyte ustawienia: domy\u015Blne (\u015Bcie\u017Cka bez konfiguracji).',
    'ui.echo.changed': 'U\u017Cyte ustawienia (zmienione wzgl\u0119dem domy\u015Blnych): ',
    'ui.echo.segment': (l, v) => l + ' = ' + v,
    'ui.echo.mode-per-file': 'jeden plik Moodle XML na ka\u017Cd\u0105 prac\u0119',
    'ui.echo.mode-combined': 'jeden wsp\u00F3lny plik Moodle XML dla wszystkich wczytanych prac',
    'ui.echo.math-typeset': 'r\u00F3wnania w podgl\u0105dzie sk\u0142adane (renderowanie KaTeX \u2014 na przes\u0142any plik nie ma to wp\u0142ywu)',
    'ui.echo.math-raw': 'r\u00F3wnania w podgl\u0105dzie jako surowe \u017Ar\u00F3d\u0142o LaTeX (przesy\u0142any plik jest bajtowo identyczny w obu wypadkach)',
    'ui.echo.embed-self': 'eksportowany XML jest samodzielny (ka\u017Cdy wskazany obraz osadzony jako base64 w moodle.xml)',
    'ui.echo.embed-refs': 'eksportowany XML wskazuje tylko obrazy (@@PLUGINFILE@@) \u2014 bez bajt\u00F3w obraz\u00F3w w XML',
    'ui.echo.zip-on': 'dodatkowo pakiet ZIP do pobrania (moodle.xml + pliki obraz\u00F3w \u2014 archiwum zamienne)',
    'ui.echo.zip-off': 'bez pakietu ZIP (jedynym plikiem do pobrania jest moodle.xml)',
    /* V/Round V part 2 (v4): the app bar's bar-item labels - the Settings
       dropdown's trigger text and the Donate anchor's word. */
    'ui.settings.label': 'Ustawienia',
    'ui.donate.label': 'Wesprzyj',
    'ui.settings.summary': '\u2699 Ustawienia \u2014 jak ten konwerter czyta odpowiedzi i buduje plik',
    'ui.settings.chip-customised': (n) => '\u00B7 zmienione (' + n + ' r\u00F3\u017Cnic wzgl\u0119dem domy\u015Blnych)',
    'ui.settings.chip-defaults': '\u00B7 domy\u015Blne',
    'ui.settings.swatch-chip': (hex, name) => hex + ' \u2014 ' + name,
    'ui.settings.part-marking': 'Jak ta praca oznacza poprawne odpowiedzi',
    'ui.settings.detectWordingMarker-label': 'Znaczniki s\u0142owne',
    'ui.settings.detectWordingMarker-hint': 'Fraza taka jak \u201E(correct answer)\u201D wpisana w odpowiedzi. Fraza jest usuwana z wersji przesy\u0142anej.',
    'ui.settings.detectHighlight-label': 'Wyr\u00F3\u017Cnienie kolorem',
    'ui.settings.detectHighlight-hint': 'Kolor za tekstem odpowiedzi \u2014 najcz\u0119stszy spos\u00F3b oznaczania odpowiedzi w pracach.',
    'ui.settings.highlightAnyColour-label': 'Ka\u017Cdy kolor wyr\u00F3\u017Cnienia si\u0119 liczy',
    'ui.settings.highlightAnyColour-hint': 'Zostaw w\u0142\u0105czone, chyba \u017Ce praca wyr\u00F3\u017Cnia te\u017C inne rzeczy (kazusy, definicje). Wy\u0142\u0105cz, aby wybra\u0107 kolory poni\u017Cej.',
    'ui.settings.highlightColours-chips-label': 'Licz tylko te kolory wyr\u00F3\u017Cnienia:',
    'ui.settings.highlightColours-chips-hint': 'U\u017Cywane, gdy \u201Eka\u017Cdy kolor\u201D jest wy\u0142\u0105czony.',
    'ui.settings.detectShading-label': 'Wype\u0142nione t\u0142o za ca\u0142ym wierszem',
    'ui.settings.detectShading-hint': 'Kolorowy pas w poprzek odpowiedzi (domy\u015Blnie \u017C\u00F3\u0142ty).',
    'ui.settings.shadingFills-chips-label': 'Kolory t\u0142a, kt\u00F3re si\u0119 licz\u0105:',
    'ui.settings.detectRedFlags-label': 'Kolorowy tekst',
    'ui.settings.detectRedFlags-hint': 'Sam tekst odpowiedzi jest kolorowy (domy\u015Blnie czerwony). Czerwony tekst zawsze znajduje te\u017C wzorcowe odpowiedzi pyta\u0144 otwartych.',
    'ui.settings.textColourValues-chips-label': 'Kolory tekstu, kt\u00F3re si\u0119 licz\u0105:',
    'ui.settings.detectUnderline-label': 'Podkre\u015Blony tekst odpowiedzi',
    'ui.settings.detectUnderline-hint': 'Domy\u015Blnie wy\u0142\u0105czone \u2014 niekt\u00F3re prace podkre\u015Blaj\u0105 te\u017C inne rzeczy.',
    'ui.settings.detectAnswerKey-label': 'Klucz odpowiedzi na ko\u0144cu pracy',
    'ui.settings.detectAnswerKey-hint': 'Sekcja klucza wylicza odpowiedzi (\u201EA1: B\u201D, \u201E1. B\u201D). Klucz wygrywa z ka\u017Cdym powy\u017Cszym stylem.',
    /* V/Round V part 5 (v4e): the marks-ladder quartet, pl culture - in
       the ladder's own order: the two text-run toggles, then the two
       per-type defaults. */
    'ui.settings.marksFromTextMcq-label': 'Bierz punkty MCQ z tre\u015Bci pytania',
    'ui.settings.marksFromTextMcq-hint':
      'Domy\u015Blnie wy\u0142\u0105czone \u2014 ka\u017Cde MCQ eksportuje z domy\u015Bln\u0105 punktacj\u0105 danego typu poni\u017Cej, dok\u0142adnie jak dot\u0105d. W\u0142\u0105czone: MCQ, kt\u00F3rego tre\u015B\u0107 zawiera co najmniej jeden zapis \u201E(N marks)\u201D, bierze sum\u0119, kt\u00F3r\u0105 te zapisy zapisuj\u0105; MCQ bez takiego zapisu zachowuje warto\u015B\u0107 domy\u015Bln\u0105. Punkty wpisane przy samym pytaniu (pasek edycji) zawsze wygrywaj\u0105.',
    'ui.settings.marksFromTextSaq-label': 'Bierz punkty pyta\u0144 otwartych z tre\u015Bci',
    'ui.settings.marksFromTextSaq-hint':
      'Domy\u015Blnie w\u0142\u0105czone \u2014 zapisy \u201E(N marks)\u201D w tre\u015Bci zadania decyduj\u0105 o jego punktacji (dotychczasowe zachowanie: najpierw tekst, domy\u015Blna tylko przy braku zapisu). Wy\u0142\u0101czone: pytania otwarte bior\u0105 domy\u015Bln\u0105 punktacj\u0119 danego typu poni\u017Cej, chyba \u017Ce punkty wpisano przy samym pytaniu (pasek edycji).',
    'ui.settings.marksMcqDefault-label': 'Domy\u015Blne punkty na pytanie MCQ:',
    'ui.settings.marksMcqDefault-hint':
      'Obowi\u0105zuje, gdy regu\u0142a tekstowa wy\u017Cej jest wy\u0142\u0105czona albo tre\u015B\u0107 MCQ nie zawiera zapisu \u201E(N marks)\u201D i nie wpisano punkt\u00F3w przy pytaniu. Domy\u015Blnie: 1 (dzisiejsza punktacja Moodle).',
    'ui.settings.marksSaqDefault-label': 'Domy\u015Blne punkty na pytanie otwarte:',
    'ui.settings.marksSaqDefault-hint':
      'Obowi\u0105zuje tylko przy wy\u0142\u0105czonej regule tekstowej powy\u017Cej. Domy\u015Blnie: 0.',
    'ui.settings.advMarking-wordingMarkers-label': 'Szukane frazy znacznik\u00F3w (oddzielone przecinkami)',
    'ui.settings.advMarking-wordingMarkers-hint': 'Dopasowanie na poziomie frazy, bez rozr\u00F3\u017Cniania wielko\u015Bci liter. Domy\u015Blnie: (correct answer)',
    'ui.settings.advMarking-highlightColours-label': 'Kolory wyr\u00F3\u017Cnienia, kt\u00F3re si\u0119 licz\u0105 (oddzielone przecinkami)',
    'ui.settings.advMarking-highlightColours-hint': 'Angielskie nazwy kolor\u00F3w (yellow, green\u2026). U\u017Cywane tylko, gdy \u201Eka\u017Cdy kolor\u201D jest wy\u0142\u0105czony.',
    'ui.settings.advMarking-shadingFills-label': 'Kolory t\u0142a, kt\u00F3re si\u0119 licz\u0105 (szesnastkowo, oddzielone przecinkami)',
    'ui.settings.advMarking-shadingFills-hint': 'Domy\u015Blnie: FFFF00 (\u017C\u00F3\u0142ty)',
    'ui.settings.advMarking-textColourValues-label': 'Kolory tekstu oznacze\u0144 (szesnastkowo, oddzielone przecinkami)',
    'ui.settings.advMarking-textColourValues-hint': 'Domy\u015Blnie: FF0000 (czerwony)',
    'ui.settings.advMarking-answerKeyHeadings-label': 'Nag\u0142\u00F3wki rozpoczynaj\u0105ce klucz odpowiedzi (oddzielone przecinkami)',
    'ui.settings.advMarking-answerKeyHeadings-hint': 'Domy\u015Blne: Answer Key, Answers, Solutions',
    'ui.settings.advMarking-answerKeyEntryPatterns-label': 'W\u0142asne wzorce wpis\u00F3w klucza (jedno wyra\u017Cenie regularne na wiersz)',
    'ui.settings.advMarking-answerKeyEntryPatterns-hint': 'Grupa 1 = numer pytania, grupa 2 = litery odpowiedzi \u2014 np. ^Q\\s*(\\d+)\\s*->\\s*([A-E])$',
    'ui.settings.advMarking-extraAnswerLabels-label': 'Wi\u0119cej fraz rozpoczynaj\u0105cych wzorcow\u0105 odpowied\u017A (jedna na wiersz)',
    'ui.settings.advMarking-extraAnswerLabels-hint': 'Wbudowane domy\u015Blne: \u201EIndicative answer(s)\u201D / \u201EAnswer:\u201D',
    'ui.settings.advMarking-stopPhrases-label': 'Zatrzymaj konwersj\u0119 na tych pe\u0142nych wierszach (jedna fraza na wiersz)',
    'ui.settings.advMarking-stopPhrases-hint': 'Wszystko po dopasowanym wierszu jest pomijane i wypisane na karcie \u2014 np. sekcja \u0107wiczeniowa albo om\u00F3wienie odpowiedzi.',
    'ui.settings.part-conversion': 'Konwersja, podgl\u0105d i pobieranie',
    'ui.settings.convertEquations-label': 'Konwertuj r\u00F3wnania do LaTeX ($$\u2026$$)',
    'ui.settings.convertEquations-hint': 'Pasuje do widoku matematyki w Moodle. Ustawienie \u201EPodgl\u0105d matematyki\u201D poni\u017Cej decyduje, jak r\u00F3wnania wygl\u0105daj\u0105 w podgl\u0105dzie \u2014 z\u0142o\u017Cone albo surowe; przes\u0142any plik jest identyczny w obu wypadkach.',
    'ui.settings.mathView-label': 'Podgl\u0105d matematyki:',
    'ui.settings.mathView-typeset': 'Z\u0142o\u017Cone \u2014 poprawnie pi\u0119trowe u\u0142amki i du\u017Ce operatory (to, co studenci powinni widzie\u0107)',
    'ui.settings.mathView-raw': 'Surowe \u017Ar\u00F3d\u0142o LaTeX ($$\u2026$$) \u2014 dok\u0142adne odbicie bajtowe przesy\u0142anego pliku',
    /* equs (Round A, 8 Dec 2026): the mathView affordance \u2014 one hint line
       beside the radio (the naive-user law), the en twin translated. */
    'ui.settings.mathView-hint':
      'Jak wzory wygl\u0105daj\u0105 w podgl\u0105dzie i edytorze \u2014 widok z\u0142o\u017Cony rysuje ka\u017Cdy wz\u00F3r tak, jak zobacz\u0105 go studenci; widok surowy daje dos\u0142owne bajty \u017Ar\u00F3d\u0142a $$\u2026$$ (i \\( \u2026 \\)). Przes\u0142any plik jest identyczny w obu trybach; Moodle renderuje ostateczne wzory po imporcie.',
    'ui.settings.allCapsCueWords-label': 'Pogrubienie s\u0142\u00F3w sygnalnych (not, except\u2026)',
    'ui.settings.allCapsCueWords-hint': 'Dopasowanie ca\u0142ych s\u0142\u00F3w z listy poni\u017Cej w DOWOLNEJ kapitalizacji \u2014 \u201Enot\u201D, \u201ENot\u201D, \u201ENOT\u201D, \u201Eexcept\u201D, \u201EExcept\u201D, \u201EEXCEPT\u201D wszystkie pogrubione; s\u0142owa tylko zaczynaj\u0105ce si\u0119 tak samo (\u201ENothing\u201D, \u201ENotice\u201D) nigdy. Tak\u017Ce w \u015Brodku pytania (\u201E\u2026is not correct?\u201D).',
    'ui.settings.cueWordsBoldInAnswers-label': 'Pogrubiaj te\u017C s\u0142owa sygnalne w odpowiedziach',
    'ui.settings.cueWordsBoldInAnswers-hint': 'Wy\u0142\u0105czone (domy\u015Blnie): s\u0142owa sygnalne pogrubione tylko w tre\u015Bci pyta\u0144 i notatkach do oceniania \u2014 odpowiedzi zachowuj\u0105 dzisiejsze dok\u0142adne bajty. W\u0142\u0105czone: to samo pogrubienie obowi\u0105zuje w samych odpowiedziach. Nigdy nie wp\u0142ywa na to, kt\u00F3ra odpowied\u017A jest poprawna, na punkty ani na wzorcowe odpowiedzi pyta\u0144 otwartych.',
    'ui.settings.emphasisWords-label': 'S\u0142owa sygnalne do pogrubienia (oddzielone przecinkami)',
    'ui.settings.emphasisWords-hint': 'Dopasowywane jako ca\u0142e s\u0142owa w dowolnej kapitalizacji. Dodaj w\u0142asne \u2014 np. TRUE, ALWAYS, NEVER (zachowana wielko\u015B\u0107 liter, jak\u0105 wpiszesz; dopasowanie w ka\u017Cdej postaci). Domy\u015Blne: NOT, EXCEPT. Dzia\u0142a na \u017Cywo podczas pisania \u2014 oko\u0142o trzeciej cz\u0119\u015Bci sekundy po ostatnim naci\u015Bni\u0119ciu klawisza; opuszczenie pola stosuje zmian\u0119 natychmiast.',
    'ui.settings.colourQuestionText-label': 'Zachowuj kolory tekstu w tre\u015Bci pytania',
    'ui.settings.colourQuestionText-hint': 'Kopiuje kolory tekstu z programu Word z trzon\u00F3w pyta\u0144 i pyta\u0144 kr\u00F3tkiej odpowiedzi do pliku Moodle i podgl\u0105du \u2014 dowolny kolor, zachowany dok\u0142adnie (np. s\u0142owa wskazane kolorem, przeznaczone dla student\u00F3w). Wy\u0142\u0105czone (domy\u015Blnie): ka\u017Cdy wyeksportowany bajt pozostaje identyczny z dzisiejszym. Kolory oznaczania odpowiedzi (domy\u015Blnie czerwony i wszystkie skonfigurowane) nigdy nie s\u0105 kopiowane \u2014 nawet gdy to jest w\u0142\u0105czone.',
    'ui.settings.colourAnswerOptions-label': 'Zachowuj kolory tekstu w odpowiedziach',
    'ui.settings.colourAnswerOptions-hint': 'To samo dla odpowiedzi MCQ. Kolory dekoracyjne u\u017Cyte przez autora zachowywane bez zmian. Kolory oznacze\u0144 nigdy nie s\u0105 kopiowane \u2014 Moodle sam oznacza poprawn\u0105 odpowied\u017A, wi\u0119c kolor nie mo\u017Ce zdradza\u0107 studentom odpowiedzi.',
    'ui.settings.stripQuestionNumbers-label': 'Usuwaj pocz\u0105tkowe numery pyta\u0144',
    'ui.settings.stripQuestionNumbers-hint':
      'Domy\u015Blnie w\u0142\u0105czone: pocz\u0105tkowa etykieta liczbowa (\u201E1.\u201D, \u201E12)\u201D, \u201E3 -\u201D albo sama \u201E7 \u201D) znika z tekstu pytania w podgl\u0105dzie i w pliku Moodle \u2014 numer, nazwa i kod sekcji pytania nigdy si\u0119 nie zmieniaj\u0105. Wy\u0142\u0105czone: ka\u017Cda etykieta zostaje dok\u0142adnie tak, jak zosta\u0142a wpisana',
    'ui.settings.stripQuestionNumbersThroughMarkup-label': 'Usuwaj te\u017C etykiety opakowane formatowaniem',
    'ui.settings.stripQuestionNumbersThroughMarkup-hint':
      'Domy\u015Blnie w\u0142\u0105czone: etykieta liczbowa opakowana formatowaniem (pogrubienie, pogrubienie rozbite na fragmenty, kolory) znika tak\u017Ce z tekstu sformatowanego, wi\u0119c podgl\u0105d, edycja, widok studenta i plik Moodle pokazuj\u0105 ten sam tekst pytania. Wy\u0142\u0105czone: kopia sformatowana zostaje dok\u0142adnie taka jak dot\u0105d. Prawdziwe liczby w tre\u015Bci pytania (np. \u201E1,5 ml\u201D, zakresy) nigdy nie s\u0105 usuwane',
    'ui.settings.outputMode-label': 'Do pobrania:',
    'ui.settings.outputMode-per-file': 'Jeden plik Moodle na ka\u017Cd\u0105 prac\u0119',
    'ui.settings.outputMode-combined': 'Jeden wsp\u00F3lny plik Moodle dla wszystkich wczytanych prac',
    'ui.settings.exportGuard-label': 'Pobieranie dopiero, gdy odpowied\u017A ka\u017Cdego pytania jest rozstrzygni\u0119ta',
    'ui.settings.exportGuard-hint': 'Blokuje, gdy pytanie nie ma rozstrzygni\u0119tej odpowiedzi \u2014 brak oznaczonej odpowiedzi, sprzeczne style oznaczania albo pytanie otwarte bez odpowiedzi wzorcowej. Napraw to w karcie pytania (zaznacz poprawn\u0105 odpowied\u017A albo u\u017Cyj przycisku Dodaj brakuj\u0105c\u0105 odpowied\u017A i wpisz j\u0105), albo zaznacz pole zgody na pobranie mimo to na ka\u017Cdej karcie, je\u015Bli si\u0119 nie zgadzasz.',
    'ui.settings.applyWordCrops-label': 'Zastosuj kadrowanie obraz\u00f3w z Worda',
    'ui.settings.applyWordCrops-hint':
      'Domy\u015blnie wy\u0142\u0105czone: ka\u017cdy obraz jest eksportowany dok\u0142adnie tak, jak zapisa\u0142 go Word. Po w\u0142\u0105czeniu: obraz, kt\u00f3ry Word przyci\u0105\u0142 na stronie, jest przycinany tak samo w podgl\u0105dzie, a w eksportowanym pliku Moodle jego kopi\u0105 jest wersja przyci\u0119ta \u2014 ponownie zakodowana jako PNG; nazwa obrazu nigdy si\u0119 nie zmienia, a obrazy nieprzyci\u0119te przez Word zachowuj\u0105 swoje bajty co do bajta.',
    'ui.settings.embedImages-label': 'Osadzaj obrazy wewn\u0105trz XML Moodle (samodzielny pojedynczy plik)',
    'ui.settings.embedImages-hint': 'Domy\u015Blnie W\u0141\u0104CZONE \u2014 ka\u017Cdy wskazany obraz jest zapisany do eksportowanego moodle.xml jako dane base64, wi\u0119c ten jeden plik XML importuje si\u0119 samodzielnie, bez ZIP. Wy\u0142\u0105czone = XML wskazuje obrazy, ale nie niesie ich bajt\u00F3w.',
    'ui.settings.includePictures-label': 'Do\u0142\u0105czaj pliki obraz\u00F3w w pobieraniu ZIP',
    'ui.settings.includePictures-hint': 'Archiwum dodatkowe (do D-20 domy\u015Blne pobieranie): moodle.xml + pliki obraz\u00F3w, nazwane tak, by pasowa\u0107 do odniesie\u0144 @@PLUGINFILE@@. Sam XML niesie obrazy tak czy inaczej.',
    'ui.settings.leadingZeros-label': 'Dope\u0142niaj zerami eksportowane nazwy pyta\u0144 (A01\u2026)',
    'ui.settings.leadingZeros-hint': 'Tylko nazwa eksportu \u2014 nag\u0142\u00F3wek podgl\u0105du (MCQ-01/SAQ-01) nigdy si\u0119 nie zmienia.',
    'ui.settings.shuffleAnswers-label': 'Mieszaj odpowiedzi w Moodle',
    'ui.settings.capitaliseAnswers-label': 'Zaczynaj ka\u017Cd\u0105 odpowied\u017A wielk\u0105 liter\u0105',
    'ui.settings.trailingFullStop-label': 'Dodawaj kropk\u0119 odpowiedziom, kt\u00F3re jej nie maj\u0105',
    'ui.settings.answerNumbering-label': 'Literowanie odpowiedzi w Moodle:',
    'ui.settings.namePrefixMode-label': 'Prefiks nazwy pytania',
    'ui.settings.namePrefixMode-hint': 'auto = kod modu\u0142u ze strony tytu\u0142owej \u00B7 puste = bez prefiksu \u00B7 inny tekst = prefiks dos\u0142owny',
    'ui.settings.categoryBase-label': 'Nadpisanie folderu kategorii pyta\u0144',
    'ui.settings.categoryBase-hint': 'Puste = wyliczone ze strony tytu\u0142owej (modu\u0142 + okres + sekcja).',
    'ui.settings.minOptions-label': 'Minimum odpowiedzi na MCQ:',
    'ui.settings.minOptions-hint': 'Mniejsza liczba podnosi flag\u0119 do przejrzenia.',
    /* gsp (Round V15, 8 Dec 2026): kultura pl \u2014 jedyna emisja rundy, x3:
       pakiet oceniania + ustawie\u0144 (PROVISIONAL wording like every mint;
       pure-ASCII escapes per the standing encoder discipline). 17 kluczy:
       14 string\u00f3w + 3 fn. Uniwersum pl 414 \u2192 431 (299 \u2192 313 string\u00f3w +
       115 \u2192 118 fn). */
    'ui.settings.showStandardInstruction-label': 'Pokazuj instrukcj\u0119 standardow\u0105 Moodle nad pytaniami',
    'ui.settings.showStandardInstruction-hint':
      'Domy\u015blnie W\u0141\u0104CZONE \u2014 Moodle pokazuje ponad ka\u017cdym pytaniem wielokrotnego wyboru sw\u00f3j standardowy wiersz instrukcji. Wy\u0142\u0105czone: pytanie zostaje samo w sobie; prze\u0142\u0105czka na poziomie pytania pozostaje dost\u0119pna w Moodle.',
    'ui.settings.stripFormatting-label': 'Usuwaj formatowanie pliku przy imporcie',
    'ui.settings.stripFormatting-hint':
      'Domy\u015blnie W\u0141\u0104CZONE \u2014 import usuwa w\u0142asne pogrubienia, kursywy, podkre\u015blenia i kolory tekstu pliku (edycje wykonane w tej aplikacji nadal obowi\u0105zuj\u0105; indeksy dolne/g\u00f3rne, \u0142amania linii, tabele, obrazy i r\u00f3wnania nigdy nie s\u0105 ruszane). Wy\u0142\u0105czone: formatowanie pliku zostaje co do bajta.',
    'ui.settings.defaultNegativePercent-label': 'Domy\u015Blny ujemny % za z\u0142e opcje (0\u2013100):',
    'ui.settings.defaultNegativePercent-hint':
      'Wpisz warto\u015B\u0107 0\u2013100 (np. 25) \u2014 aplikacja zapisuje j\u0105 ze znakiem minus (z\u0142e opcje zabieraj\u0105 \u221225%) i stosuje tylko w NOWYCH pytaniach dodanych w tej sesji; ju\u017C zaimportowanych pyta\u0144 nigdy to nie zmienia; warto\u015B\u0107 przy pytaniu zawsze wygrywa.',
    'ui.grading.shuffle-title': 'Kolejno\u015b\u0107 odpowiedzi',
    'ui.grading.shuffle-follow': 'Wed\u0142ug ustawienia eksportu',
    'ui.grading.shuffle-on': 'Mieszaj to pytanie',
    'ui.grading.shuffle-off': 'Zachowaj kolejno\u015b\u0107 tego pytania',
    'ui.grading.negpct-label': 'Z\u0142e opcje zabieraj\u0105 % (0\u2013100):',
    'ui.grading.negpct-title': 'Moodle rozlicza ka\u017Cd\u0105 z\u0142\u0105 opcj\u0119 tego pytania jako ten ujemny procent ca\u0142o\u015Bci pytania \u2014 wpisz warto\u015B\u0107 0\u2013100; minus trafia do zapisanej warto\u015Bci w chwili zatwierdzenia, wi\u0119c Moodle dostaje warto\u015B\u0107 ujemn\u0105. Dotyczy tylko tego pytania.',
    'ui.grading.pct-placeholder': '0\u2013100',
    'ui.grading.pct-title': 'Moodle rozlicza T\u0118 POPRAWN\u0104 opcj\u0119 jako ten procent ca\u0142o\u015Bci pytania, zamiast automatycznego podzia\u0142u \u2014 pozosta\u0142e poprawne opcje dobieraj\u0105 si\u0119 tak, by suma pozosta\u0142a dok\u0142adnie 100. Wpisz warto\u015B\u0107 0\u2013100.',
    'ui.grading.warn-range': (v) => v + '% le\u017cy poza zakresem -100\u2026100 \u2014 Moodle odrzuci tak\u0105 warto\u015b\u0107 przy imporcie.',
    'ui.grading.warn-sum': (s) => 'Opcje sumuj\u0105 si\u0119 do ' + s + '%, ponad 100% przyznawanych przez pytanie \u2014 Moodle zachowa warto\u015bci, ale punktacja b\u0119dzie nier\u00f3wna.',
    'ui.grading.warn-sign': (v) => 'Opcja zaznaczona jako poprawna ma warto\u015b\u0107 ujemn\u0105 (' + v + '%) \u2014 studenci trac\u0105 punkty za jej wyb\u00f3r; r\u00f3b to tylko \u015bwiadomie.',
    /* acceptpack (Round E, 9 Dec 2026): the wrong-side positive-voice warn
       - the stale-voice reveal, WARN-NOT-BLOCK (the writer's own sign
       guard is the belt; this advice only says it out loud). */
    'ui.grading.warn-wrongpos': (v) => 'Opcja zaznaczona jako z\u0142a ma warto\u015B\u0107 dodatni\u0105 (' + v + '%) \u2014 z\u0142e opcje nigdy nie wychodz\u0105 na plus: eksport pilnuje znaku i zapisuje j\u0105 jako \u2212' + Math.abs(v) + '%. Je\u015Bli to nie Tw\u00F3j zamiar, sprawd\u017A zaznaczenie.',
    'ui.source.note':
      'Widok \u017Ar\u00F3d\u0142a: rzeczywisty model HTML za edytowalnymi fragmentami tego pytania \u2014 pobierany plik zawiera dok\u0142adnie te bajty. Edycje tutaj to prawdziwe edycje: ka\u017Cda wpisana zmiana zapisuje si\u0119 sama, nic nie jest usuwane ani przeformatowywane.',
    'ui.source.stem': 'Tre\u015B\u0107 pytania',
    'ui.source.option': (n) => 'Opcja ' + n,
    'ui.source.grader': 'Odpowied\u017A wzorcowa',
    'ui.source.warn':
      (label) => 'Zastosowano \u2014 ale ' + label + ' nie jest poprawnie zbudowanym HTML-em, wi\u0119c podgl\u0105d mo\u017Ce wygl\u0105da\u0107 dziwnie. Bajty zapisano dok\u0142adnie tak, jak wpisano; mo\u017Cesz je tu poprawi\u0107 w dowolnej chwili.',
    'ui.source.live-note':
      'Zapis na \u017Cywo: ka\u017Cda zmiana zapisuje si\u0119 sama \u2014 oko\u0142o trzeciej cz\u0119\u015Bci sekundy po zako\u0144czeniu pisania pole zapisuje si\u0119 do pracy i pobieranego pliku (niepoprawne znaczniki te\u017C si\u0119 zapisuj\u0105, z ostrze\u017Ceniem). Podczas pisania panel i kursor zostaj\u0105 na miejscu; karta od\u015Bwie\u017Ca si\u0119 po opuszczeniu pola.',
    'ui.settings.show-advanced': 'Poka\u017C zaawansowane',
    'ui.settings.restore-defaults': 'Przywr\u00F3\u0107 domy\u015Blne',
    'ui.settings.grouping-empty':
      'Nie wczytano jeszcze \u017Cadnego arkusza \u2014 upu\u015B\u0107 jeden, a jego ustawienia kolejno\u015Bci pyta\u0144 pojawi\u0105 si\u0119 tutaj.',
    'ui.picknote.prefix': '\u26A0 ',
    'ui.picknote.replace-reject': (name) => 'To nie jest obraz PNG, JPEG, GIF ani WebP \u2014 \u201E' + name + '\u201D nie zosta\u0142 u\u017Cyty. (D-17 nie konwertuje format\u00F3w obraz\u00F3w automatycznie: w razie potrzeby zapisz obraz jako PNG z programu Word.)',
    'ui.picknote.insert-reject': (name) => 'To nie jest obraz, kt\u00F3ry przegl\u0105darki potrafi\u0105 wy\u015Bwietli\u0107 (tylko PNG, JPEG, GIF, WebP) \u2014 \u201E' + name + '\u201D nie zosta\u0142 u\u017Cyty. Zapisz obraz jako PNG i spr\u00F3buj ponownie.',
    'ui.picknote.emf-redirect': (nm) => 'Ten obraz (' + nm + ') jest w formacie, kt\u00F3rego przegl\u0105darki nie wy\u015Bwietl\u0105 \u2014 u\u017Cyj przycisku \u201EWybierz obraz zast\u0119pczy\u201D tam, gdzie jest obraz: podmienia on i bajty, i nazw\u0119 pliku na format, kt\u00F3ry Moodle potrafi pokaza\u0107.',
    'ui.picknote.unreadable': 'Nie uda\u0142o si\u0119 odczyta\u0107 tego obrazu \u2014 nic nie zmieniono.',
    'ui.picknote.no-region': 'Najpierw kliknij w tre\u015B\u0107 pytania albo w odpowied\u017A \u2014 obraz wstawi si\u0119 w miejscu kursora. (Gdy jest tam ju\u017C dok\u0142adnie jeden obraz, wyb\u00F3r podmienia go zamiast dodawa\u0107 nowy.)',

    /* V11 (v4i, 6 Dec): pl culture \u2014 the shared-picture keep-note (the
       standing \u26a0-prefixed pick-note family). The remedy names the D1
       paper reset tile in pl's own voice, the 'Tylko w tej sesji:
       \u21BA Przywr\u00F3\u0107 t\u0119 prac\u0119 ...' idiom. A string key: the pl
       universe moves with en, 410 \u2192 411. */
    'ui.picknote.shared-picture': 'ten obraz jest u\u017Cywany tak\u017Ce w innych pytaniach tej pracy, wi\u0119c zachowuje tu sw\u00F3j zamiennik \u2014 \u21BA Przywr\u00F3\u0107 t\u0119 prac\u0119 (albo ponowne wczytanie strony) przywraca go wsz\u0119dzie.',
    /* V12 (v7, 6 Dec): pl culture \u2014 the first-load chips (PROVISIONAL,
       label-form count wording; the full plural dance is a native-speaker
       refinement for a later round \u2014 the V11 precedent). Three fn keys:
       the pl universe 411 \u2192 414. The kept census keeps the MCQ/SAQ
       acronyms (the export families' own names); Western digits. */
    'ui.card.kept-chip': (m, s) => 'zachowane: ' + (m + s) + ' pytania \u00b7 ' + m + ' MCQ \u00b7 ' + s + ' SAQ',
    'ui.card.unsupported-pictures-chip': (n) => n + ' nieobs\u0142ugiwany obraz' + (n === 1 ? '' : 'y') + ' \u2014 kliknij, aby naprawi\u0107',
    'ui.card.missing-model-chip': (n) => n + ' pytanie bez odpowiedzi wzorcowej \u2014 kliknij, aby otworzy\u0107',
    'ui.flags.no-marked-answer': 'brak oznaczonej odpowiedzi',
    'ui.flags.styles-disagree': 'style oznaczania w sprzeczno\u015Bci',
    'ui.flags.no-model-answer': 'brak odpowiedzi wzorcowej',
    'ui.export.line': (filename, tail) => 'Eksport: ' + filename + tail,
    'ui.export.zip-tail-combined': (n) => ' \u2014 pakiet ZIP: moodle.xml + ' + n + ' obrazy, z nazwami z prefiksem pracy, by pasowa\u0142y do odniesie\u0144 @@PLUGINFILE@@.',
    'ui.export.papers-count': (n) => ' (' + n + (n === 1 ? ' praca' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' prace' : ' prac')) + ')',
    'ui.export.mcq-only': '\u2B07 Eksportuj tylko MCQ',
    'ui.export.mcq-only-aria': (filename) => 'Eksportuj tylko MCQ \u2014 plik ' + filename,
    'ui.export.saq-only': '\u2B07 Eksportuj tylko SAQ',
    'ui.export.saq-only-aria': (filename) => 'Eksportuj tylko SAQ \u2014 plik ' + filename,
    'ui.export.download': (filename) => '\u2B07 Pobierz ' + filename,
    'ui.export.preparing': 'Przygotowywanie\u2026',
    'ui.export.failed': 'eksport nieudany',
    'ui.export.failed-detail': (m) => 'eksport nieudany: ' + m,
    'ui.export.blocked-detail': (m) => 'eksport zablokowany: ' + m,
    'ui.export.blocked-no-papers': 'eksport zablokowany: \u017Cadna wczytana praca nie ma rozpoznanych pyta\u0144',
    'ui.export.not-exported': (names) => 'nie wyeksportowano \u2014 brak rozpoznanych pyta\u0144: ' + names + ' (czerwone karty powy\u017Cej)',
    'ui.combined.title': (n) => 'Eksport zbiorczy \u2014 ' + n + (n === 1 ? ' praca' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' prace' : ' prac')),
    'ui.combined.papers-line': (names) => 'Prace w tym eksporcie: ' + names,
    'ui.combined.replacements': (list) => 'Podmiany obraz\u00F3w w tym eksporcie: ' + list + ' \u2014 bajty zast\u0119pcze wyeksportowane (wpisy ZIP przy pakowaniu, osadzone w XML w przeciwnym razie), orygina\u0142y wyci\u0119te. \u0179r\u00F3d\u0142owe pliki .docx pozostaj\u0105 nietkni\u0119te.',
    'ui.combined.hand-edits': (list) => 'R\u0119czne zmiany w tym eksporcie: ' + list + ' \u2014 tylko w tej sesji: \u017Ar\u00F3d\u0142owe pliki .docx pozostaj\u0105 nietkni\u0119te, a ka\u017Cda zmiana znika po prze\u0142adowaniu strony.',
    'ui.combined.edit-in-file': (line, fileName) => line + ' w ' + fileName,
    'ui.guard.paused': (n, list) => 'Pobieranie wstrzymane \u2014 ' + n + (n === 1 ? ' pytanie' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' pytania' : ' pyta\u0144')) + ' nadal bez rozstrzygni\u0119tej odpowiedzi: ' + list + '.',
    'ui.guard.blocker': (id, fileName, causes) => id + ' w ' + fileName + ' (' + causes + ')',
    'ui.guard.allow-anyway': 'Te pytania s\u0105 sprawdzone \u2014 pozw\u00F3l pobra\u0107 mimo to',
    'ui.grouping.summary': 'Porz\u0105dek i grupowanie pyta\u0144',
    'ui.grouping.toggle': 'Rozdziel pytania MCQ od pyta\u0144 otwartych / SAQ (dwie sekcje w podgl\u0105dzie i w pobieranym pliku)',
    'ui.grouping.first-mcq': 'Najpierw pytania MCQ',
    'ui.grouping.first-essay': 'Najpierw pytania otwarte / SAQ',
    'ui.grouping.hint': 'Wy\u0142\u0105czone: praca zachowuje w\u0142asny porz\u0105dek pyta\u0144. W\u0142\u0105czone: oba typy pyta\u0144 tworz\u0105 dwie sekcje w podgl\u0105dzie i w pobieranym pliku \u2014 wybierz, kt\u00F3ra sekcja idzie pierwsza; przeci\u0105ganie oraz Przenie\u015B w g\u00F3r\u0119 / Przenie\u015B w d\u00F3\u0142 nadal zmieniaj\u0105 porz\u0105dek wewn\u0105trz sekcji. Tylko w tej sesji: \u21BA Przywr\u00F3\u0107 t\u0119 prac\u0119 wy\u0142\u0105cza grupowanie.',
    'ui.gaps.banner': (n) => 'Wykryto brakuj\u0105c' + (n === 1 ? 'e pytanie (' : (n >= 2 && n <= 4 ? 'e pytania (' : 'ych pyta\u0144 (')) + n + '):',
    'ui.gaps.recover': (code) => '\u21BA Odtw\u00F3rz pytanie ' + code,
    'ui.gaps.dialog-title': (code) => 'Odtw\u00F3rz brakuj\u0105ce pytanie ' + code,
    'ui.gaps.paste-label': 'Wklej tutaj tekst pytania (mo\u017Ce by\u0107 skopiowany z Worda):',
    'ui.gaps.paste-hint': 'Zwyk\u0142y tekst \u2014 podgl\u0105d klasyfikuje w trakcie wklejania; formatowanie i obrazy nie s\u0105 zachowywane.',
    'ui.gaps.preview-empty': 'Wklej pytanie powy\u017Cej \u2014 ten podgl\u0105d poka\u017Ce, co zostanie dodane.',
    'ui.gaps.type-label': 'Typ pytania:',
    'ui.gaps.type-mcq': 'MCQ \u2014 wielokrotny wyb\u00F3r',
    'ui.gaps.type-saq': 'SAQ \u2014 kr\u00F3tka odpowied\u017A / otwarte',
    'ui.gaps.preview-code': (code) => 'Kod: ' + code,
    'ui.gaps.preview-stem': 'Tre\u015B\u0107 pytania:',
    'ui.gaps.preview-options': 'Opcje:',
    'ui.gaps.preview-keys': 'Poprawna odpowied\u017A:',
    'ui.gaps.preview-model': 'Odpowied\u017A wzorcowa:',
    'ui.gaps.option-correct': '(poprawna)',
    'ui.gaps.confirm': (code) => 'Dodaj pytanie ' + code,
    'ui.gaps.cancel': 'Anuluj',
    'ui.add.note-grouped': 'Dodaj pytanie (na ko\u0144cu jego sekcji):',
    'ui.add.note': 'Dodaj pytanie (na ko\u0144cu tej pracy):',
    'ui.add.mcq': '\u271A Dodaj MCQ',
    'ui.add.mcq-title-grouped': 'Doklej puste pytanie wielokrotnego wyboru na ko\u0144cu sekcji MCQ tej pracy \u2014 nowe MCQ-NN kontynuuj\u0105ce numeracj\u0119 MCQ tej pracy. Zaczyna bez odpowiedzi i bez poprawnej odpowiedzi: dodaj odpowiedzi poni\u017Cej, zaznacz jedn\u0105, a blokada pobierania ust\u0105pi. Tylko ta konwersja \u2014 plik .docx na dysku nigdy nie jest ruszany, prze\u0142adowanie strony wyrzuca pytanie.',
    'ui.add.mcq-title': 'Doklej puste pytanie wielokrotnego wyboru na ko\u0144cu tej pracy \u2014 nowe MCQ-NN kontynuuj\u0105ce numeracj\u0119 MCQ tej pracy. Zaczyna bez odpowiedzi i bez poprawnej odpowiedzi: dodaj odpowiedzi poni\u017Cej, zaznacz jedn\u0105, a blokada pobierania ust\u0105pi. Tylko ta konwersja \u2014 plik .docx na dysku nigdy nie jest ruszany, prze\u0142adowanie strony wyrzuca pytanie.',
    'ui.add.saq': '\u271A Dodaj SAQ / otwarte',
    'ui.add.essay-title-grouped': 'Doklej puste pytanie otwarte na ko\u0144cu sekcji pyta\u0144 otwartych tej pracy \u2014 nowe SAQ-NN kontynuuj\u0105ce numeracj\u0119 SAQ tej pracy. Zaczyna bez odpowiedzi wzorcowej i bez punkt\u00F3w, dok\u0142adnie jak sparsowane pytanie otwarte, kt\u00F3re nie ma ani jednego, ani drugiego: wpisz odpowied\u017A wzorcow\u0105, a blokada pobierania ust\u0105pi (punkty zostaj\u0105 0 \u2014 wpisanie odpowiedzi nigdy nie wymy\u015Bla punkt\u00F3w). Tylko ta konwersja \u2014 plik .docx na dysku nigdy nie jest ruszany, prze\u0142adowanie strony wyrzuca pytanie.',
    'ui.add.essay-title': 'Doklej puste pytanie otwarte na ko\u0144cu tej pracy \u2014 nowe SAQ-NN kontynuuj\u0105ce numeracj\u0119 SAQ tej pracy. Zaczyna bez odpowiedzi wzorcowej i bez punkt\u00F3w, dok\u0142adnie jak sparsowane pytanie otwarte, kt\u00F3re nie ma ani jednego, ani drugiego: wpisz odpowied\u017A wzorcow\u0105, a blokada pobierania ust\u0105pi (punkty zostaj\u0105 0 \u2014 wpisanie odpowiedzi nigdy nie wymy\u015Bla punkt\u00F3w). Tylko ta konwersja \u2014 plik .docx na dysku nigdy nie jest ruszany, prze\u0142adowanie strony wyrzuca pytanie.',
    'ui.add.paste': '\u271A Wklej pytanie\u2026',
    'ui.add.paste-title-grouped': 'Wklej ca\u0142e pytanie jako zwyk\u0142y tekst \u2014 MCQ albo SAQ / otwarte \u2014 a zostanie doklejone na ko\u0144cu jego sekcji w tej pracy jako nowe MCQ-NN lub SAQ-NN; typ wykrywa wklejka albo wybierasz go sam, a tekst rozk\u0142ada si\u0119 na te same edytowalne pola: tre\u015b\u0107 pytania, opcje ze wskaz\u00f3wk\u0105 poprawnej odpowiedzi albo odpowied\u017a wzorcow\u0105. Analiza dzia\u0142a tylko na tym urz\u0105dzeniu \u2014 nic nigdzie nie jest wysy\u0142ane i \u017cadne punkty nie s\u0105 wymy\u015blane: wklejka bez wskaz\u00f3wki lub odpowiedzi wzorcowej zaczyna oflagowana, dok\u0142adnie jak klikni\u0119te puste pytanie. Tylko ta konwersja \u2014 plik .docx na dysku nigdy nie jest ruszany, prze\u0142adowanie strony wyrzuca pytanie.',
    'ui.add.paste-title': 'Wklej ca\u0142e pytanie jako zwyk\u0142y tekst \u2014 MCQ albo SAQ / otwarte \u2014 a zostanie doklejone na ko\u0144cu tej pracy jako nowe MCQ-NN lub SAQ-NN; typ wykrywa wklejka albo wybierasz go sam, a tekst rozk\u0142ada si\u0119 na te same edytowalne pola: tre\u015b\u0107 pytania, opcje ze wskaz\u00f3wk\u0105 poprawnej odpowiedzi albo odpowied\u017a wzorcow\u0105. Analiza dzia\u0142a tylko na tym urz\u0105dzeniu \u2014 nic nigdzie nie jest wysy\u0142ane i \u017cadne punkty nie s\u0105 wymy\u015blane: wklejka bez wskaz\u00f3wki lub odpowiedzi wzorcowej zaczyna oflagowana, dok\u0142adnie jak klikni\u0119te puste pytanie. Tylko ta konwersja \u2014 plik .docx na dysku nigdy nie jest ruszany, prze\u0142adowanie strony wyrzuca pytanie.',
    'ui.pasteadd.dialog-title': 'Dodaj pytanie przez wklejenie',
    'ui.card.parse-failed': '\uD83D\uDD58 sparsowanie nieudane',
    'ui.card.error': (m) => 'b\u0142\u0105d: ' + m,
    'ui.card.zero-status': (m) => (m ? 'sparsowano: 0 pyta\u0144 \u00B7 0 MCQ \u00B7 0 otwartych \u00B7 modu\u0142 ' + m : 'sparsowano: 0 pyta\u0144 \u00B7 0 MCQ \u00B7 0 otwartych \u00B7 modu\u0142 ?'),
    'ui.card.not-recognised': 'praca nierozpoznana: 0 pyta\u0144 \u2014 pobieranie i widok studenta s\u0105 wy\u0142\u0105czone',
    'ui.card.editing-on': '\u270E Edycja w\u0142. \u2014 kliknij, by wy\u0142\u0105czy\u0107',
    'ui.card.editing-off': '\u270E W\u0142\u0105cz edycj\u0119 (tre\u015B\u0107 pytania, odpowiedzi, notatki do oceniania)',
    'ui.card.folds-title': 'Otw\u00F3rz wszystkie pytania tej karty naraz \u2014 albo zamknij je wszystkie, gdy ka\u017Cde jest ju\u017C otwarte.',
    'ui.card.expand-all': 'Rozwi\u0144 wszystkie pytania',
    'ui.card.collapse-all': 'Zwi\u0144 wszystkie pytania',
    'ui.card.reset': '\u21BA Przywr\u00F3\u0107 t\u0119 prac\u0119',
    'ui.card.reset-title': 'Odrzu\u0107 naraz wszystkie zmiany wykonane na tej pracy w tej sesji \u2014 wpisane odpowiedzi, r\u0119czne zaznaczenia, edycje tekstu, odpowiedzi dodane lub usuni\u0119te, pytania usuni\u0119te, pytania dodane, zmiany obraz\u00F3w, Tw\u00F3j w\u0142asny porz\u0105dek pyta\u0144 i grupowanie \u2014 przez natychmiastowe ponowne sparsowanie, dok\u0142adnie jak prze\u0142adowanie strony. Tylko ta konwersja: plik .docx na dysku nigdy nie jest ruszany, a prze\u0142adowanie strony daje ten sam skutek.',
    'ui.card.reset-aria': 'Przywr\u00F3\u0107 t\u0119 prac\u0119 do pierwotnej konwersji',
    'ui.student.see': 'Zobacz widok studenta (Moodle)',
    'ui.student.back': 'Wr\u00F3\u0107 do widoku autora',
    'ui.folds.review-list': 'Do przejrzenia',
    'ui.folds.review-summary': (lines, notes) => lines + (lines === 1 ? ' wiersz' : ' wiersz(e)') + ' nie wyeksportowano' + (notes ? ' \u00B7 ' + notes + (notes === 1 ? ' notatka' : ' notatki') + ' z konwersji' : ''),
    'ui.editnote': '\u270E Edycja W\u0141\u0104CZONA: pisz wprost w pytanie, odpowied\u017A albo notatki do oceniania, a po klikni\u0119ciu obok zmiana zostanie zachowana. Pogrubienie/kursywa/kolor: przyciski B / I / U / kolor wewn\u0105trz ka\u017Cdego pytania (Ctrl+B / Ctrl+I / Ctrl+U te\u017C dzia\u0142aj\u0105). \uD83D\uDDBC obraz wstawia PNG, JPEG, GIF albo WebP w miejscu kursora w tre\u015Bci pytania lub w odpowiedzi \u2014 gdy jest tam ju\u017C dok\u0142adnie jeden obraz, wyb\u00F3r podmienia jego bajty i zachowuje nazw\u0119 pliku. Enter nigdy nie rozdziela odpowiedzi. \u271A dokleja odpowied\u017A; \u2715 usuwa j\u0105 (jej oznaczenie znika razem z ni\u0105; co najmniej jedna odpowied\u017A zawsze zostaje). Zmiany dotycz\u0105 TYLKO tej konwersji \u2014 plik .docx na dysku nigdy nie jest ruszany; \u21BA wewn\u0105trz pytania przywraca to pytanie; prze\u0142adowanie strony wyrzuca wszystkie zmiany.',
    'ui.editnote.summary': 'Edycja W\u0141\u0104CZONA \u2014 zasady edycji',
    'ui.folds.opt-ghost': '(tu wpisz tre\u015B\u0107 odpowiedzi)',
    'ui.folds.grader-ghost': '(tu wpisz brakuj\u0105c\u0105 odpowied\u017A wzorcow\u0105 \u2014 zobacz\u0105 j\u0105 sprawdzaj\u0105cy, studenci nigdy)',
    'ui.card.status': (qs, mcq, essay, m, p) => 'sparsowano: ' + qs + ' pyta\u0144 \u00B7 ' + mcq + ' MCQ \u00B7 ' + essay + ' otwartych \u00B7 modu\u0142 ' + m + (p ? ' \u00B7 ' + p : ''),
    /* V/Round V part 5 (v4e): the card's marks-total line + the zero alert's
       text, pl culture (banner family, never a dialog). */
    'ui.card.marks-total': 'Suma punkt\u00F3w w tym eksporcie:',
    'ui.card.marks-zero':
      'Ostrze\u017Cenie punktacji: suma punkt\u00F3w tego eksportu wychodzi 0 \u2014 ka\u017Cde zachowane pytanie eksportuje z zerow\u0105 punktacj\u0105. Sprawd\u017A domy\u015Blne warto\u015Bci i regu\u0142y tekstowe w ustawieniach albo wpisz punkty przy samych pytaniach.',
    'ui.card.flags-to-review': (n) => n + (n === 1 ? ' flaga' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' flagi' : ' flag')) + ' do przejrzenia',
    'ui.card.flags-cross-ref': (refs) => ' \u2014 ' + refs + ' \u2014 kliknij, aby otworzy\u0107',
    'ui.card.answer-key': (code) => 'klucz odpowiedzi: ' + code,
    'ui.card.math-chip': (n) => n + ' r\u00F3wnania \u2192 LaTeX',
    'ui.card.images-chip': (n) => n + (n === 1 ? ' obraz' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' obrazy' : ' obraz\u00F3w')),
    'ui.card.removed-chip': (list) => 'usuni\u0119te: ' + list,
    'ui.card.added-chip': (list) => 'dodane: ' + list,
    'ui.card.custom-order-chip': 'porz\u0105dek pyta\u0144: w\u0142asny \u2014 podgl\u0105d, widok studenta i pobieranie pod\u0105\u017Caj\u0105 za Twoim porz\u0105dkiem (\u21BA Przywr\u00F3\u0107 t\u0119 prac\u0119 wraca do porz\u0105dku pierwotnego)',
    'ui.card.grouping-chip': (first) => 'grupowanie pyta\u0144: w\u0142. \u2014 ' + first,
    'ui.card.dropped-chip': (n) => 'pomini\u0119te wiersze szablonowe: ' + n,
    'ui.card.census-chip': (txt) => 'spis oznacze\u0144: ' + txt,
    'ui.card.stopped-chip': (phrase, n) => 'konwersja zatrzymana na \u201E' + phrase + '\u201D \u2014 ' + n + (n === 1 ? ' wiersz' : ' wierszy') + ' po niej pomini\u0119to (pe\u0142na lista w dziale \u201EDo przejrzenia\u201D na dole karty)',
    'ui.style.unmarked': 'nieoznaczone',
    'ui.grouping.section-mcq': (n) => 'Pytania MCQ (' + n + ')',
    'ui.grouping.section-essay': (n) => 'Pytania otwarte / SAQ (' + n + ')',
    'ui.folds.grip-title': 'Przeci\u0105gnij, aby przesun\u0105\u0107 to pytanie \u2014 upu\u015B\u0107 je wprost na inne pytanie, by ustawi\u0107 je tu\u017C przed nim. Mo\u017Cesz te\u017C u\u017Cy\u0107 Przenie\u015B w g\u00F3r\u0119 / Przenie\u015B w d\u00F3\u0142 w przyciskach edycji. Przy w\u0142\u0105czonym grupowaniu pytania zostaj\u0105 we w\u0142asnej sekcji.',
    'ui.folds.grip-aria': 'Przeci\u0105gnij, aby przesun\u0105\u0107 to pytanie w tej pracy',
    'ui.folds.essay-qtype': (grade) => (grade ? 'otwarte \u00B7 ' + grade + ' pkt' : 'otwarte'),
    'ui.folds.marks-chip': (n) => '(' + n + ' pkt)',
    'ui.folds.marks-assumed': (n) => 'przyj\u0119to ' + n + ' pkt \u2014 w pracy nie podano punkt\u00F3w dla tego pytania, wi\u0119c obowi\u0105zuje warto\u015B\u0107 domy\u015Blna dla tego typu (wpisz punkty w polu punkt\u00F3w, aby to zmieni\u0107)',
    'ui.folds.marked-manual': 'oznaczone wyborem r\u0119cznym',
    'ui.folds.marked-via': (style) => 'oznaczone przez ' + style,
    'ui.folds.not-marked': 'nieoznaczone \u2014 zaznacz poprawn\u0105 odpowied\u017A poni\u017Cej',
    /* equs (Round A, 8 Dec 2026): per-question grading/shuffle badges (the
       fold-summary chips composed after the marking-style chip) \u2014 pl. */
    'ui.folds.neg-seeded-badge': (pct) => 'z\u0142e opcje zabieraj\u0105 ' + pct + '% \u00b7 z ustawienia domy\u015Blnego',
    'ui.folds.neg-explicit-badge': (pct) => 'z\u0142e opcje zabieraj\u0105 ' + pct + '% \u00b7 ustawione w tym pytaniu',
    'ui.folds.neg-badge-title': 'Naliczanie punkt\u00F3w: z\u0142e opcje zabieraj\u0105 podany procent punkt\u00F3w i Moodle wysy\u0142a dok\u0142adnie t\u0119 warto\u015B\u0107 \u2014 warto\u015B\u0107 ujemna oznacza, \u017Ce z\u0142a odpowied\u017A odejmuje w\u0142a\u015Bnie ten udzia\u0142. \u201EZ ustawienia domy\u015Blnego\u201D = procent wpisany automatycznie przy dodaniu pytania (Ustawienia \u2192 Domy\u015Blny ujemny % za z\u0142e opcje); \u201Eustawione w tym pytaniu\u201D = wpisany bezpo\u015Brednio w samym pytaniu.',
    'ui.folds.shuffle-badge-on': 'odpowiedzi tasowane \u00b7 wymuszone w tym pytaniu',
    'ui.folds.shuffle-badge-off': 'odpowiedzi w sta\u0142ej kolejno\u015Bci \u00b7 wymuszone w tym pytaniu',
    'ui.folds.shuffle-badge-follow-on': 'odpowiedzi tasowane \u00b7 wed\u0142ug ustawienia eksportu',
    'ui.folds.shuffle-badge-follow-off': 'odpowiedzi w sta\u0142ej kolejno\u015Bci \u00b7 wed\u0142ug ustawienia eksportu',
    'ui.folds.shuffle-badge-title': 'Kolejno\u015B\u0107 odpowiedzi, jak\u0105 wy\u015Ble Moodle \u2014 wymuszenie w\u0142\u0105czone/wy\u0142\u0105czone w tym pytaniu wygrywa z ustawieniem eksportu; w przeciwnym razie decyduje ustawienie eksportu.',
    'ui.folds.pic-replaced': (from, to) => 'obraz podmieniony: ' + from + ' \u2192 ' + to,
    'ui.folds.pic-added': (nm) => 'obraz dodany: ' + nm,
    'ui.folds.pic-replaced-kept': (nm) => 'obraz podmieniony (nowe bajty, stara nazwa pliku): ' + nm,
    'ui.folds.stem-empty': 'r\u0119cznie edytowany trzon pytania jest teraz pusty',
    'ui.folds.hand-edited': 'edytowane r\u0119cznie (tylko ta konwersja)',
    'ui.folds.preview-note': 'Podgl\u0105d \u2014 to, co studenci zobacz\u0105 w Moodle:',
    'ui.folds.math-note':
      'Edytowalny fragment tego pytania zawiera r\u00F3wnanie: w edytorze matematyka pozostaje jako para surowych znacznik\u00F3w ($$ \u2026 $$ albo \\( \u2026 \\)) \u2014 edytujesz dok\u0142adnie \u017Ar\u00F3d\u0142o matematyki; wyrenderowana posta\u0107 wr\u00F3ci przy nast\u0119pnym odczycie.',
    'ui.folds.options-note': 'odpowiedzi (\u2713 = zaznaczona jako poprawna \u2014 zaznacz/odznacz, by nadpisa\u0107 r\u0119cznie; zaznacz kilka, by utworzy\u0107 pytanie o wiele poprawnych odpowiedzi):',
    'ui.folds.mark-title': 'Oznacz / odznacz t\u0119 odpowied\u017A jako poprawn\u0105 (nadpisanie r\u0119czne)',
    'ui.folds.optdel-keep': 'przynajmniej jedna odpowied\u017A musi zosta\u0107',
    'ui.folds.optdel': 'Usu\u0144 t\u0119 odpowied\u017A \u2014 jej oznaczenie znika razem z ni\u0105 (pytanie bez oznaczonej poprawnej odpowiedzi wstrzymuje pobieranie do czasu rozstrzygni\u0119cia)',
    'ui.folds.add-option': '\u271A Dodaj odpowied\u017A (na ko\u0144cu)',
    'ui.folds.manual-note': 'Oznaczone Twoim r\u0119cznym wyborem \u2014 nadpisuje to oznaczenie z programu Word dla tego pytania. Odznacz sw\u00F3j wyb\u00F3r, by wr\u00F3ci\u0107 do oznaczania automatycznego.',
    'ui.folds.indicative-note': 'odpowied\u017A wzorcowa (widoczna tylko dla oceniaj\u0105cych, przez graderinfo):',
    'ui.folds.model-answer-aria': 'Odpowied\u017A wzorcowa \u2014 edytuj odpowied\u017A, kt\u00F3r\u0105 zobacz\u0105 oceniaj\u0105cy (graderinfo)',
    'ui.folds.data-table': 'zawiera tabel\u0119 danych',
    'ui.folds.add-answer': '\u270E Dodaj brakuj\u0105c\u0105 odpowied\u017A',
    'ui.folds.add-answer-title': 'Otwiera pole odpowiedzi poni\u017Cej i stawia kursor w nim \u2014 wpisana odpowied\u017A staje si\u0119 odpowiedzi\u0105 widzian\u0105 przez oceniaj\u0105cych (studenci nigdy jej nie widz\u0105). W\u0142\u0105cza edycj\u0119, je\u015Bli trzeba. Tylko ta konwersja: plik .docx na dysku nigdy nie jest ruszany, \u21BA wewn\u0105trz pytania przywraca je, a prze\u0142adowanie strony wyrzuca zmian\u0119.',
    'ui.pictures.embedded-note': (list) => 'osadzone obrazy: ' + list,
    'ui.pictures.unsupported-suffix': ' (format obrazu, kt\u00F3rego Moodle nie wy\u015Bwietli \u2014 podmie\u0144 go wprost w podgl\u0105dzie powy\u017Cej, albo podmie\u0144 w programie Word i upu\u015B\u0107 plik ponownie)',
    'ui.pictures.cta': (nm, ext) => 'Wybierz obraz zast\u0119pczy dla ' + nm + ' (zalecane \u2014 Moodle nie wy\u015Bwietli formatu ' + ext.toUpperCase() + ')',
    'ui.pictures.this-format': 'ten format',
    'ui.pictures.replacing': (from, to) => 'podmiana ' + from + ' \u2192 ' + to + ' (tylko ten eksport)',
    'ui.pictures.choose-different': 'Wybierz inny obraz\u2026',
    'ui.pictures.choose-replacement': 'Wybierz obraz zast\u0119pczy\u2026',
    'ui.remove.heading': 'Usuni\u0119te z tego eksportu',
    'ui.remove.summary': (n) => n + (n === 1 ? ' pytanie' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' pytania' : ' pyta\u0144')) + ' \u00B7 tylko ta sesja \u2014 \u21BA przywraca, prze\u0142adowanie strony zwraca wszystko',
    'ui.remove.restore': (lbl) => '\u21BA Przywr\u00F3\u0107 ' + lbl,
    'ui.remove.restore-title': (lbl) => 'Przywr\u00F3\u0107 \u201E' + lbl + '\u201D do eksportu, podgl\u0105du, widoku studenta i blokady pobierania \u2014 jedno klikni\u0119cie, tylko magazyn sesji. Plik .docx na dysku nigdy nie by\u0142 ruszany.',
    'ui.card.flag-chip-title': 'Otw\u00F3rz ka\u017Cde oflagowane pytanie i przeskocz do pierwszego',
    'ui.export.grouped-order': (a, b) => 'Porz\u0105dek pyta\u0144 w tym eksporcie: dwie sekcje \u2014 najpierw ' + a + ', potem ' + b + '. Tylko ta sesja: \u21BA Przywr\u00F3\u0107 t\u0119 prac\u0119 wraca do porz\u0105dku pierwotnego.',
    'ui.export.combined-mode-note': 'Do pobrania: jeden wsp\u00F3lny plik dla ka\u017Cdej wczytanej pracy \u2014 patrz karta eksportu zbiorczego na dole strony.',
    'ui.export.zip-tail': (n) => ' \u2014 pakiet ZIP: moodle.xml + ' + n + ' obrazy, nazwane tak, by pasowa\u0107 do odniesie\u0144 @@PLUGINFILE@@.',
    'ui.export.replacements-card': (list) => 'Podmiany obraz\u00F3w w tym eksporcie: ' + list + ' \u2014 bajty zast\u0119pcze wyeksportowane (wpis ZIP przy pakowaniu, osadzone w XML w przeciwnym razie), oryginalny obraz wyci\u0119ty. Plik \u017Ar\u00F3d\u0142owy .docx pozostaje nietkni\u0119ty.',
    'ui.export.hand-edits-card': (list) => 'R\u0119czne zmiany w tym eksporcie: ' + list + ' \u2014 tylko ta sesja: plik \u017Ar\u00F3d\u0142owy .docx pozostaje nietkni\u0119ty, a ka\u017Cda zmiana znika po prze\u0142adowaniu strony.',
    'ui.export.allowed': (ids) => 'Pobieranie dozwolone: blokada zdj\u0119ta dla tej pracy' + (ids ? ' \u2014 nadal nierozstrzygni\u0119te: ' + ids : '') + '.',
    'ui.guard.paused-card': (n, list) => 'Pobieranie wstrzymane \u2014 ' + n + (n === 1 ? ' pytanie' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' pytania' : ' pyta\u0144')) + ' nadal bez rozstrzygni\u0119tej odpowiedzi: ' + list + '. Otw\u00F3rz pytanie i zaznacz poprawn\u0105 odpowied\u017A albo wpisz brakuj\u0105c\u0105 odpowied\u017A wzorcow\u0105 (albo zaznacz poni\u017Cej, by pobra\u0107 mimo to).',
    'ui.alerts.docx-only': 'Obs\u0142ugiwane s\u0105 tylko pliki .docx.',
    'ui.btt.label': '\u2191 Wr\u00F3\u0107 na g\u00F3r\u0119',
    'ui.btt.title': 'Przewi\u0144 na pocz\u0105tek strony',
  },

  fa: {
    /* Persian (fa-IR) - Round G2. Same mirror, same English-verbatim keys.
       Persian punctuation and ZWNJ joiners live inside the \uXXXXescapes;
       digits render Western in every culture (mandated). */
    'shell.title': '\u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627\u06CC Word \u2192 XML Moodle \u2014 \u0645\u0628\u062F\u0644 \u0622\u0641\u0644\u0627\u06CC\u0646',
    'shell.h1': '\u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627\u06CC Word \u2192 XML Moodle',
    /* V/Round V part 2 (v4): the app bar's brand line - PROVISIONAL fa wording
       (the house fa pass polishes it); the bar renders it through uiT at boot
       and on every rebuild (setUiLang swaps, never stacks). */
    'shell.brand': '\u0645\u0628\u062F\u0651\u0644 \u0628\u0631\u06AF\u0647\u200C\u0647\u0627',
    'shell.sub': '\u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC \u0622\u0632\u0645\u0648\u0646\u0650 \u0622\u0645\u0627\u062F\u0647\u200C\u0634\u062F\u0647 \u062A\u0648\u0633\u0637 \u0645\u062F\u0631\u0633 (.docx) \u0631\u0627 \u062F\u0631 \u0632\u06CC\u0631 \u0631\u0647\u0627 \u06A9\u0646\u06CC\u062F. \u0641\u0627\u06CC\u0644\u200C\u0647\u0627 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0645\u062D\u0644\u06CC \u0648 \u062F\u0631 \u0645\u0631\u0648\u0631\u06AF\u0631 \u0634\u0645\u0627 \u062A\u062C\u0632\u06CC\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F \u2014 \u0647\u06CC\u0686\u200C\u0686\u06CC\u0632 \u0628\u0647 \u0647\u06CC\u0686\u200C\u062C\u0627\u06CC\u06CC \u0627\u0631\u0633\u0627\u0644 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F. \u067E\u06CC\u0634 \u0627\u0632 \u0647\u0631 \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u0628\u0647 Moodle\u060C \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0648 \u067E\u0631\u0686\u0645\u200C\u0647\u0627 \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    'shell.dropzone.label': '\u0627\u0646\u062A\u062E\u0627\u0628 \u06CC\u0627 \u0631\u0647\u0627\u06A9\u0631\u062F\u0646 \u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC \u0622\u0632\u0645\u0648\u0646 .docx',
    'shell.dropzone.big': '\u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC .docx \u0622\u0632\u0645\u0648\u0646 \u0631\u0627 \u0627\u06CC\u0646\u200C\u062C\u0627 \u0631\u0647\u0627 \u06A9\u0646\u06CC\u062F \u2014 \u06CC\u0627 \u0628\u0631\u0627\u06CC \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F',
    'shell.dropzone.hint': '\u0686\u0646\u062F \u0641\u0627\u06CC\u0644 \u0645\u062C\u0627\u0632 \u0627\u0633\u062A \u00B7 \u0641\u0642\u0637 .docx \u00B7 \u06A9\u0627\u0645\u0644\u0627\u064B \u0622\u0641\u0644\u0627\u06CC\u0646',
    'shell.note': '\u0647\u0645\u0647\u200C\u0686\u06CC\u0632 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0645\u062D\u0644\u06CC \u062F\u0631 \u0645\u0631\u0648\u0631\u06AF\u0631 \u0634\u0645\u0627 \u0627\u062C\u0631\u0627 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u0628\u062F\u0648\u0646 \u0647\u06CC\u0686 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC. \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0648 \u067E\u0631\u0686\u0645\u200C\u0647\u0627\u06CC \u0647\u0631 \u0622\u0632\u0645\u0648\u0646 \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F\u060C \u0648 \u0627\u06AF\u0631 \u0622\u0632\u0645\u0648\u0646\u06CC \u067E\u0627\u0633\u062E\u200C\u0647\u0627 \u0631\u0627 \u0628\u0647 \u0634\u06CC\u0648\u0647\u200C\u0627\u06CC \u0645\u062A\u0641\u0627\u0648\u062A \u0639\u0644\u0627\u0645\u062A \u0645\u06CC\u200C\u0632\u0646\u062F \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0631\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0647\u06CC\u062F\u060C \u0633\u067E\u0633 \u0628\u0633\u062A\u0647\u0654 XML Moodle \u0631\u0627 \u062F\u0627\u0646\u0644\u0648\u062F \u06A9\u0646\u06CC\u062F \u0648 \u0627\u0632 \u0645\u0633\u06CC\u0631 Question bank \u2192 Import \u2192 Moodle XML format \u0628\u0647 \u0628\u0627\u0646\u06A9 \u0633\u0624\u0627\u0644 Moodle \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u06A9\u0646\u06CC\u062F. \u062E\u0648\u062F\u0622\u0632\u0645\u0648\u0646: ?selftest=1 \u0631\u0627 \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u06CC\u062F (\u0648\u0636\u0639\u06CC\u062A \u06AF\u06CC\u062A\u200C\u0647\u0627 \u062F\u0631 docs/backlog.md).',
    'shell.selftest.h2': 'Self-test mode (?selftest=1)',
    'shell.selftest.p': 'Drop the pinned fixture .docx files below, in any order \u2014 one per fixture.\n       Every dropped file is hash-matched to its pinned fixture, then all available\n       suites re-run automatically (a summary and full checklist appear, and log to the console).\n       Load them all for the full matrix.',
    'shell.lang.label': '\u0632\u0628\u0627\u0646',
    'shell.lang.aria': '\u0627\u0646\u062A\u062E\u0627\u0628 \u0632\u0628\u0627\u0646 \u0631\u0627\u0628\u0637 \u06A9\u0627\u0631\u0628\u0631\u06CC',
    'about.toggle': '\u062F\u0631\u0628\u0627\u0631\u0647 \u0648 \u0645\u062C\u0648\u0632\u0647\u0627',
    'about.toggleTitle': '\u0627\u06CC\u0646 \u0645\u0628\u062F\u0644 \u0686\u06CC\u0633\u062A\u060C \u0645\u062A\u0639\u0644\u0642 \u0628\u0647 \u06A9\u06CC\u0633\u062A\u060C \u0648 \u0645\u062C\u0648\u0632 \u06A9\u062A\u0627\u0628\u062E\u0627\u0646\u0647\u200C\u0647\u0627\u06CC \u062F\u0631\u0648\u0646 \u0622\u0646 \u06A9\u062F\u0627\u0645\u200C\u0627\u0646\u062F.',
    'about.h2': '\u062F\u0631\u0628\u0627\u0631\u0647\u0654 \u0627\u06CC\u0646 \u0645\u0628\u062F\u0644',
    /* Rider U7 (3 Dec, the author's post-delivery ask): the five About
       paragraphs below carry the AUTHOR'S OWN WORDS verbatim (the relayed
       byte-exact set, lowercase \uXXXX escapes per the fa-section
       discipline). This supersedes the Round-G fa translation of p1/p5
       and the untranslated English trio of p2/p3/p4 — the
       never-translate-set era for fa's About ends here. en remains the
       master text and pl keeps its trio byte-verbatim;
       11-selftest-suites.js re-scopes the set in tandem. */
    'about.p1': '\u0628\u0631\u06AF\u0647\u200C\u0647\u0627\u06CC \u0627\u0645\u062A\u062D\u0627\u0646\u06CC Word (.docx) \u2192 Moodle XML. \u062A\u0628\u062F\u06CC\u0644 \u06A9\u0627\u0645\u0644\u0627\u064B \u062F\u0631 \u0645\u0631\u0648\u0631\u06AF\u0631 \u0634\u0645\u0627 \u0627\u0646\u062C\u0627\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F: \u0647\u06CC\u0686 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0634\u0628\u06A9\u0647\u200C\u0627\u06CC \u0627\u0645\u06A9\u0627\u0646\u200C\u067E\u0630\u06CC\u0631 \u0646\u06CC\u0633\u062A \u0648 \u0628\u0631\u06AF\u0647\u200C\u0647\u0627\u06CC \u0627\u0645\u062A\u062D\u0627\u0646\u06CC \u0647\u0631\u06AF\u0632 \u0627\u0632 \u062F\u0633\u062A\u06AF\u0627\u0647 \u0634\u0645\u0627 \u062E\u0627\u0631\u062C \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F.',
    'about.p2': '(c) 2026 Mark Ghara. \u062A\u0645\u0627\u0645\u06CC \u062D\u0642\u0648\u0642 \u0645\u062D\u0641\u0648\u0638 \u0627\u0633\u062A.',
    'about.p3': '\u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0631\u0627\u06CC\u06AF\u0627\u0646: \u0634\u062E\u0635\u06CC \u0648 \u063A\u06CC\u0631\u062A\u062C\u0627\u0631\u06CC\u060C \u0634\u0627\u0645\u0644 \u0647\u0645\u0647 \u06A9\u0627\u0631\u06A9\u0646\u0627\u0646 \u0648 \u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u06A9\u0627\u0644\u062C \u06A9\u06CC\u0646\u06AF \u0644\u0646\u062F\u0646.',
    'about.p4': '\u06A9\u067E\u06CC\u060C \u062A\u0648\u0632\u06CC\u0639 \u0645\u062C\u062F\u062F \u06CC\u0627 \u0647\u0631\u06AF\u0648\u0646\u0647 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u062A\u062C\u0627\u0631\u06CC \u0646\u06CC\u0627\u0632 \u0628\u0647 \u0627\u062C\u0627\u0632\u0647 \u06A9\u062A\u0628\u06CC \u0642\u0628\u0644\u06CC \u0646\u0648\u06CC\u0633\u0646\u062F\u0647 \u062F\u0627\u0631\u062F - \u0628\u0647 \u0641\u0627\u06CC\u0644 LICENSE \u062F\u0631 \u0645\u062E\u0632\u0646 \u0645\u0646\u0628\u0639 \u0645\u0631\u0627\u062C\u0639\u0647 \u06A9\u0646\u06CC\u062F.',
    'about.p5': '\u0633\u0627\u062E\u062A\u0647 \u0634\u062F\u0647 \u0628\u0627 \u06A9\u062A\u0627\u0628\u062E\u0627\u0646\u0647\u200C\u0647\u0627\u06CC \u0645\u0646\u0628\u0639 \u0628\u0627\u0632 JSZip (MIT) \u0648 KaTeX (MIT) - \u0627\u0637\u0644\u0627\u0639\u06CC\u0647\u200C\u0647\u0627\u06CC \u06A9\u0627\u0645\u0644 \u062F\u0631 THIRD-PARTY-NOTICES.md.',
    'about.close': '\u0628\u0633\u062A\u0646',
    /* V/Round V part 2 (v4): the Help & FAQ overlay - PROVISIONAL fa wording
       (the house fa pass polishes it) - the bar item's label (the overlay's
       heading re-uses it) and five concise paragraphs, all rendered through
       uiT (v4's row reads them live, leg G). About's label re-uses
       about.toggle above; the close control re-uses about.close. */
    'ui.help.label': '\u0631\u0627\u0647\u0646\u0645\u0627 \u0648 \u067E\u0631\u0633\u0634\u200C\u0647\u0627\u06CC \u0631\u0627\u06CC\u062C',
    /* v5: the workspace broom, fa culture (PROVISIONAL \u2014 the standing
       fa adjudication\u2019s own law: pure \uXXXX escapes, machine-minted
       until the fa round re-voices them). */
    'ui.broom.label': '\u067E\u0627\u06A9\u200C\u06A9\u0631\u062F\u0646\u0020\u0647\u0645\u0647\u0020\u0628\u0631\u06AF\u0647\u200C\u0647\u0627',
    'ui.broom.toast': '\u0628\u0631\u0627\u06CC\u0020\u067E\u0627\u06A9\u200C\u06A9\u0631\u062F\u0646\u0020\u0647\u0645\u0647\u0020\u0628\u0631\u06AF\u0647\u200C\u0647\u0627\u060C\u0020\u0638\u0631\u0641\u0020\u06F4\u0020\u062B\u0627\u0646\u06CC\u0647\u0020\u062F\u0648\u0628\u0627\u0631\u0647\u0020\u06A9\u0644\u06CC\u06A9\u0020\u06A9\u0646\u06CC\u062F\u002E',
    /* v6: the theme trio, fa culture (PROVISIONAL \u2014 the standing
       fa adjudication\u2019s own law: pure \uXXXX escapes, machine-minted
       until the fa round re-voices them). */
    'ui.theme.label': (state) => '\u067E\u0648\u0633\u062A\u0647\u003A\u0020' + state,
    'ui.theme.state.light': '\u0631\u0648\u0634\u0646',
    'ui.theme.state.dark': '\u062A\u0627\u0631\u06CC\u06A9',
    'ui.theme.state.auto': '\u062E\u0648\u062F\u06A9\u0627\u0631',
    /* acceptpack (Round E, 9 Dec 2026): THE VIEW NOISE-CHECKLIST - the
       B audit-filter select retired with its dropdown; the same bar
       seat now carries the checklist button + its fieldset popup.
       bar-label is the opener button's aria name, hint its hover title
       (the aria belt), legend the popup's own fieldset legend; the
       family rows name the per-card families - the category rows
       above them reuse the standing taxonomy labels (the
       reuse-where-fits law). ALL-ON at birth = today's exact look;
       session-only, view-only. The round's net i18n census move: 8 view
       strings minted - the 2 audit-filter strings retired + the
       wrongpos warn fn minted at the warn family - the en universe
       509 \u2192 516 keys (382 \u2192 388 strings, 127 \u2192 128 fns),
               mirrored in pl + fa.
        acceptpack riders #1 + #2 (9 Dec, same seat, same round): the
        checklist redraws as an icon-only trigger + a five-column
        icon-chip grid, the hint re-mints SHORT (value-only, the key
        holds), and the four new families register - marked-manual +
        hand-edited REUSE the standing ui.folds.* chips' accessible
        names while marked-source + multi-correct mint fresh beside
        comments: +2 strings per locale, the census lands 518 keys
        (390 strings + 128 fns). */
    'ui.view.bar-label': '\u0627\u0646\u062A\u062E\u0627\u0628 \u0645\u0648\u0627\u0631\u062F\u06CC \u06A9\u0647 \u062F\u0631 \u067E\u0646\u0644 \u0645\u0645\u06CC\u0632\u06CC \u062F\u06CC\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F',
    'ui.view.hint': '\u0641\u0642\u0637 \u0646\u0645\u0627\u06CC\u0634 \u2014 \u0628\u0627 \u062A\u0627\u0632\u0647\u200C\u0633\u0627\u0632\u06CC \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F.',
    'ui.view.legend': '\u0646\u0645\u0627\u06CC\u0634 \u062F\u0631 \u067E\u0646\u0644 \u0645\u0645\u06CC\u0632\u06CC',
    'ui.view.marks': '\u0628\u0631\u0686\u0633\u0628 \u0646\u0645\u0631\u0647',
    'ui.view.shuffle': '\u0646\u0634\u0627\u0646 \u062A\u0631\u062A\u06CC\u0628 \u062A\u0635\u0627\u062F\u0641\u06CC \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627',
    'ui.view.negmark': '\u0646\u0645\u0631\u0647 \u0645\u0646\u0641\u06CC',
    'ui.view.correct': '\u0628\u0631\u062C\u0633\u062A\u0647\u200C\u0633\u0627\u0632\u06CC \u067E\u0627\u0633\u062E \u062F\u0631\u0633\u062A',
    'ui.view.comments': '\u062F\u06CC\u062F\u06AF\u0627\u0647\u200C\u0647\u0627 / \u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u062A\u0635\u062D\u06CC\u062D',
    'ui.view.marked-source': '\u0639\u0644\u0627\u0645\u062A\u200C\u062E\u0648\u0631\u062F\u0647 \u0627\u0632 \u0641\u0627\u06CC\u0644',
    'ui.view.multi-correct': '\u0686\u0646\u062F\u067E\u0627\u0633\u062E\u06CC',
    /* B/auditfaq (9 Dec 2026): the #help dialog becomes the categorised
       + searchable FAQ - seven born-open section folds over the real
       workflow, three question/answer pairs per fold, every byte
       uiT-composed (the search hint doubles as the search input placeholder
       + accessible name; the no-results line rides the total miss).
       The five-paragraph help.body set is superseded HERE: its five
       keys leave the dictionary, the content lives on re-worded in
       the pairs below. */
    'help.faq.search-hint': '\u062C\u0633\u062A\u200C\u0648\u062C\u0648 \u062F\u0631 \u067E\u0631\u0633\u0634\u200C\u0647\u0627\u06CC \u0645\u062A\u062F\u0627\u0648\u0644',
    'help.faq.no-results': '\u0647\u06CC\u0686 \u067E\u0631\u0633\u0634\u06CC \u0628\u0627 \u0627\u06CC\u0646 \u062C\u0633\u062A\u200C\u0648\u062C\u0648 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.',
    'help.faq.s1': '\u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0622\u0632\u0645\u0648\u0646',
    'help.faq.s1.q1': '\u0686\u0647 \u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC\u06CC \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u0645 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u06A9\u0646\u0645\u061F',
    'help.faq.s1.a1': '\u0628\u0631\u06AF\u0647\u0654 \u0622\u0632\u0645\u0648\u0646 Word \u06A9\u0647 \u0645\u062F\u0631\u0633 \u0622\u0645\u0627\u062F\u0647 \u06A9\u0631\u062F\u0647 \u2014 \u0646\u0627\u0645 \u0641\u0627\u06CC\u0644 \u0628\u0647 \u067E\u0633\u0648\u0646\u062F docx \u062E\u062A\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0647\u0631 \u0686\u06CC\u0632 \u062F\u06CC\u06AF\u0631\u06CC \u0631\u062F \u0645\u06CC\u200C\u0634\u0648\u062F.',
    'help.faq.s1.q2': '\u0686\u06AF\u0648\u0646\u0647 \u0622\u0632\u0645\u0648\u0646\u06CC \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u0645\u061F',
    'help.faq.s1.a2': '\u0641\u0627\u06CC\u0644 \u0631\u0627 \u0631\u0648\u06CC \u0646\u0627\u062D\u06CC\u0647\u0654 \u0631\u0647\u0627\u06A9\u0631\u062F\u0646 \u0628\u06A9\u0634\u06CC\u062F \u06CC\u0627 \u0631\u0648\u06CC \u0646\u0627\u062D\u06CC\u0647 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F \u0648 \u0641\u0627\u06CC\u0644 \u0631\u0627 \u0628\u0631\u06AF\u0632\u06CC\u0646\u06CC\u062F. \u0622\u0632\u0645\u0648\u0646 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u0635\u0641\u062D\u0647 \u062A\u062C\u0632\u06CC\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u06A9\u0627\u0631\u062A \u062E\u0648\u062F\u0634 \u0631\u0627 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F.',
    'help.faq.s1.q3': '\u0622\u06CC\u0627 \u0622\u0632\u0645\u0648\u0646\u0645 \u0627\u0632 \u0627\u06CC\u0646 \u062F\u0633\u062A\u06AF\u0627\u0647 \u0628\u06CC\u0631\u0648\u0646 \u0645\u06CC\u200C\u0631\u0648\u062F\u061F',
    'help.faq.s1.a3': '\u0647\u0631\u06AF\u0632. \u0647\u0645\u0647\u200C\u0686\u06CC\u0632 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0645\u062D\u0644\u06CC \u062F\u0631 \u0647\u0645\u06CC\u0646 \u0635\u0641\u062D\u0647 \u0627\u062C\u0631\u0627 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u0628\u062F\u0648\u0646 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC\u060C \u0628\u062F\u0648\u0646 \u062D\u0633\u0627\u0628 \u0648 \u0628\u062F\u0648\u0646 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0634\u0628\u06A9\u0647.',
    'help.faq.s2': '\u0628\u0627\u0632\u0628\u06CC\u0646\u06CC \u0648 \u067E\u0646\u0644 \u0645\u0645\u06CC\u0632\u06CC',
    'help.faq.s2.q1': '\u0627\u06CC\u0646 \u0639\u0644\u0627\u0645\u062A\u200C\u0647\u0627\u06CC \u0631\u0646\u06AF\u06CC \u0686\u0647 \u0645\u0639\u0646\u0627\u06CC\u06CC \u062F\u0627\u0631\u0646\u062F\u061F',
    'help.faq.s2.a1': '\u0647\u0627\u06CC\u0644\u0627\u06CC\u062A\u200C\u0647\u0627 \u0648 \u062A\u06CC\u06A9\u200C\u0647\u0627\u06CC \u0642\u0631\u0645\u0632 \u067E\u0627\u0633\u062E\u200C\u0647\u0627\u06CC \u06CC\u0627\u0641\u062A\u200C\u0634\u062F\u0647\u0654 \u062A\u062C\u0632\u06CC\u0647\u200C\u06AF\u0631 \u0631\u0627 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u0646\u062F \u0648 \u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u06A9\u0647\u0631\u0628\u0627\u06CC\u06CC \u0647\u0631 \u0686\u06CC\u0632\u0650 \u0646\u06CC\u0627\u0632\u0645\u0646\u062F \u0646\u06AF\u0627\u0647 \u062F\u0648\u0645 \u0631\u0627 \u0628\u0631\u062C\u0633\u062A\u0647 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F. \u0647\u0631 \u0639\u0644\u0627\u0645\u062A \u067E\u06CC\u0634 \u0627\u0632 \u062E\u0631\u0648\u062C\u06CC\u060C \u062F\u0631 \u0647\u0645\u0627\u0646 \u067E\u0631\u0633\u0634 \u0642\u0627\u0628\u0644 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0627\u0633\u062A.',
    'help.faq.s2.q2': '\u067E\u0646\u0644 \u0645\u0645\u06CC\u0632\u06CC \u0686\u06CC\u0633\u062A\u061F',
    'help.faq.s2.a2': '\u0628\u062E\u0634\u0650 \u0647\u0645\u06CC\u0634\u0647\u200C\u06AF\u0634\u0648\u062F\u0647 \u062F\u0631 \u0628\u0627\u0644\u0627\u06CC \u0647\u0631 \u06A9\u0627\u0631\u062A. \u0647\u0645\u0647\u0654 \u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u0628\u0627\u0632\u0628\u06CC\u0646\u06CC \u0631\u0627 \u062F\u0631 \u067E\u0646\u062C \u062F\u0633\u062A\u0647\u0654 \u0634\u0645\u0631\u062F\u0647 \u06AF\u0631\u0648\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u0647\u0634\u062F\u0627\u0631\u0647\u0627\u06CC \u062A\u062C\u0632\u06CC\u0647\u060C \u0633\u0637\u0631\u0647\u0627\u06CC \u062D\u0630\u0641\u200C\u0634\u062F\u0647\u060C \u0646\u0634\u0627\u0646\u200C\u0647\u0627\u060C \u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC \u0648 \u0645\u0646\u0628\u0639 \u2014 \u062A\u0627 \u0648\u0636\u0639\u06CC\u062A \u0622\u0632\u0645\u0648\u0646 \u0628\u0627 \u06CC\u06A9 \u0646\u06AF\u0627\u0647 \u062F\u06CC\u062F\u0647 \u0634\u0648\u062F.',
    'help.faq.s2.q3': '\u067E\u0627\u0644\u0627\u06CC\u0647\u0654 \u0646\u0648\u0627\u0631 \u0628\u0627\u0644\u0627 \u0686\u06AF\u0648\u0646\u0647 \u06A9\u0627\u0631 \u0645\u06CC\u200C\u06A9\u0646\u062F\u061F',
    'help.faq.s2.a3': '\u062F\u0631 \u0641\u06CC\u0644\u062F \u06A9\u0646\u0627\u0631 \u00AB\u0631\u0627\u0647\u0646\u0645\u0627\u00BB \u06CC\u06A9 \u062F\u0633\u062A\u0647 \u0631\u0627 \u0628\u0631\u06AF\u0632\u06CC\u0646\u06CC\u062F \u062A\u0627 \u0647\u0631 \u06A9\u0627\u0631\u062A \u062A\u0646\u0647\u0627 \u0628\u062E\u0634 \u0647\u0645\u0627\u0646 \u062F\u0633\u062A\u0647 \u0631\u0627 \u0646\u0634\u0627\u0646 \u062F\u0647\u062F. \u0627\u06CC\u0646 \u0627\u0646\u062A\u062E\u0627\u0628 \u0641\u0642\u0637 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A \u0645\u06CC\u200C\u0645\u0627\u0646\u062F \u2014 \u0628\u0627 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u060C \u067E\u0646\u0644 \u06A9\u0627\u0645\u0644 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u062F.',
    'help.faq.s3': '\u067E\u0627\u0633\u062E\u200C\u0647\u0627 \u0648 \u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC',
    'help.faq.s3.q1': '\u067E\u0627\u0633\u062E\u200C\u0647\u0627\u06CC \u062F\u0631\u0633\u062A \u0686\u06AF\u0648\u0646\u0647 \u067E\u06CC\u062F\u0627 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u061F',
    'help.faq.s3.a1': '\u062A\u062C\u0632\u06CC\u0647\u200C\u06AF\u0631 \u0646\u0634\u0627\u0646\u0647\u200C\u0647\u0627\u06CC \u062E\u0648\u062F\u0650 \u0622\u0632\u0645\u0648\u0646 \u0631\u0627 \u0645\u06CC\u200C\u062E\u0648\u0627\u0646\u062F \u2014 \u0645\u062A\u0646 \u0647\u0627\u06CC\u0644\u0627\u06CC\u062A\u200C\u0634\u062F\u0647\u060C \u0646\u0648\u0627\u0631\u0647\u0627\u06CC \u0633\u0627\u06CC\u0647\u200C\u062F\u0627\u0631 \u0648 \u0628\u062E\u0634\u200C\u0647\u0627\u06CC \u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u2014 \u0648 \u0622\u0646\u0686\u0647 \u0631\u0627 \u0628\u06CC\u0627\u0628\u062F \u062A\u06CC\u06A9 \u0645\u06CC\u200C\u0632\u0646\u062F. \u0647\u0631 \u06AF\u0632\u06CC\u0646\u0647 \u067E\u06CC\u0634 \u0627\u0632 \u062E\u0631\u0648\u062C\u06CC \u0642\u0627\u0628\u0644 \u0627\u0635\u0644\u0627\u062D \u0627\u0633\u062A.',
    'help.faq.s3.q2': '\u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC \u0686\u0647 \u0645\u06CC\u200C\u06AF\u0648\u06CC\u0646\u062F\u061F',
    'help.faq.s3.a2': '\u06A9\u0633\u0631\u0647\u0627\u06CC \u0646\u0645\u0631\u0647 \u062F\u0631 \u0647\u0645\u0627\u0646 \u062D\u06CC\u0646\u0650 \u062A\u0646\u0638\u06CC\u0645 \u0628\u0631\u0631\u0633\u06CC \u0645\u06CC\u200C\u0634\u0648\u0646\u062F: \u0645\u062C\u0645\u0648\u0639 \u0628\u06CC\u0631\u0648\u0646 \u0627\u0632 \u0628\u0627\u0632\u0647\u0654 \u0627\u0645\u0646\u060C \u0639\u0644\u0627\u0645\u062A \u0645\u0646\u0641\u06CC \u06CC\u0627 \u0645\u062C\u0645\u0648\u0639\u06CC \u06A9\u0647 \u0628\u0647 \u0635\u0641\u0631 \u0646\u0645\u06CC\u200C\u0631\u0633\u062F\u060C \u0647\u0631 \u06CC\u06A9 \u06CC\u0627\u062F\u062F\u0627\u0634\u062A \u06A9\u0647\u0631\u0628\u0627\u06CC\u06CC \u0631\u0648\u06CC \u0647\u0645\u0627\u0646 \u067E\u0631\u0633\u0634 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0630\u0627\u0631\u0646\u062F.',
    'help.faq.s3.q3': '\u0646\u0645\u0631\u0647\u200C\u0647\u0627\u06CC \u062F\u0633\u062A\u06CC \u06A9\u062C\u0627 \u062F\u06CC\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u061F',
    'help.faq.s3.a3': '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC\u06CC \u06A9\u0647 \u0646\u0645\u0631\u0647\u0654 \u062F\u0633\u062A\u06CC \u06AF\u0630\u0627\u0634\u062A\u0647\u200C\u0627\u06CC\u062F \u062F\u0631 \u0631\u062F\u0651 \u0645\u0645\u06CC\u0632\u06CC \u06A9\u0627\u0631\u062A \u06CC\u0627\u062F\u062F\u0627\u0634\u062A \u0645\u06CC\u200C\u06AF\u06CC\u0631\u0646\u062F \u062A\u0627 \u062E\u0631\u0648\u062C\u06CC \u0647\u0631\u06AF\u0632 \u062D\u062F\u0633 \u0646\u0632\u0646\u062F \u0686\u0647 \u0627\u0646\u062A\u062E\u0627\u0628\u06CC \u06A9\u0631\u062F\u0647\u200C\u0627\u06CC\u062F.',
    'help.faq.s4': '\u0631\u06CC\u0627\u0636\u06CC\u0627\u062A \u0648 LaTeX',
    'help.faq.s4.q1': '\u0631\u06CC\u0627\u0636\u06CC\u0627\u062A\u0650 \u062F\u0631\u0648\u0646 \u0622\u0632\u0645\u0648\u0646 \u0686\u06AF\u0648\u0646\u0647 \u062B\u0628\u062A \u0645\u06CC\u200C\u0634\u0648\u062F\u061F',
    'help.faq.s4.a1': 'TeX \u062F\u0631 \u062F\u0648 \u062E\u0627\u0646\u0648\u0627\u062F\u0647\u0654 \u0646\u0634\u0627\u0646\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC \u062E\u0627\u0646\u0647 \u2014 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0644\u0627\u0631\u06CC \u0648 \u067E\u0631\u0627\u0646\u062A\u0632 \u062F\u0631\u0648\u0646\u200C\u062E\u0637\u06CC \u2014 \u06AF\u0631\u0641\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u0628\u0647\u200C\u0635\u0648\u0631\u062A LaTeX \u0646\u06AF\u0647 \u062F\u0627\u0634\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B Moodle \u0641\u0631\u0645\u0648\u0644\u200C\u0647\u0627\u06CC \u0646\u0647\u0627\u06CC\u06CC \u0631\u0627 \u067E\u0633 \u0627\u0632 \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u0646\u0645\u0627\u06CC\u0634 \u0645\u06CC\u200C\u062F\u0647\u062F.',
    'help.faq.s4.q2': '\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u0645 \u0641\u0631\u0645\u0648\u0644\u06CC \u0631\u0627 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u06A9\u0646\u0645\u061F',
    'help.faq.s4.a2': '\u0628\u0644\u0647. \u0648\u06CC\u0631\u0627\u06CC\u0634\u06AF\u0631 \u0645\u062A\u0646 \u062E\u0627\u0645 TeX \u0631\u0627 \u06A9\u0646\u0627\u0631 \u0628\u0627\u0632\u06AF\u0634\u062A \u0646\u0645\u0627\u06CC\u0634\u200C\u062F\u0627\u062F\u0647 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F\u061B \u0622\u0646\u0686\u0647 \u0628\u0646\u0648\u06CC\u0633\u06CC\u062F \u0641\u0631\u0645\u0648\u0644\u0650 \u0630\u062E\u06CC\u0631\u0647\u200C\u0634\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0648 \u062E\u0631\u0648\u062C\u06CC \u0627\u0632 \u0622\u0646 \u067E\u06CC\u0631\u0648\u06CC \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F.',
    'help.faq.s4.q3': '\u0686\u0633\u0628\u0627\u0646\u062F\u0646\u06CC \u0633\u0627\u062F\u0647 \u062F\u06CC\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u0686\u0647 \u06A9\u0646\u0645\u061F',
    'help.faq.s4.a3': '\u06CC\u06A9 \u0628\u0627\u0631 \u0648\u06CC\u0631\u0627\u06CC\u0634\u0634 \u06A9\u0646\u06CC\u062F \u062A\u0627 \u062B\u0628\u062A\u060C \u0645\u062A\u0646\u0650 \u062A\u0627\u0632\u0647 \u0631\u0627 \u0630\u062E\u06CC\u0631\u0647 \u06A9\u0646\u062F\u061B \u0628\u0627\u0632\u06AF\u0634\u062A\u0650 \u0631\u0646\u062F\u0631\u0634\u062F\u0647 \u0648 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u062E\u0631\u0648\u062C\u06CC \u0647\u0631 \u062F\u0648 \u0628\u0627 \u0641\u0631\u0645\u0648\u0644 \u0630\u062E\u06CC\u0631\u0647\u200C\u0634\u062F\u0647 \u0647\u0645\u06AF\u0627\u0645 \u0645\u06CC\u200C\u0645\u0627\u0646\u0646\u062F.',
    'help.faq.s5': '\u062A\u0635\u0627\u0648\u06CC\u0631 \u0648 \u0631\u0633\u0627\u0646\u0647',
    'help.faq.s5.q1': '\u062A\u0635\u0627\u0648\u06CC\u0631 \u062C\u0627\u0633\u0627\u0632\u06CC\u200C\u0634\u062F\u0647 \u062E\u0631\u0648\u062C\u06CC \u06AF\u0631\u0641\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u061F',
    'help.faq.s5.a1': '\u0628\u0644\u0647. \u062A\u0635\u0627\u0648\u06CC\u0631 \u0646\u0627\u0645\u200C\u062F\u0627\u0631 \u062F\u0631\u0648\u0646 \u0641\u0627\u06CC\u0644 Moodle XML \u0633\u0641\u0631 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F\u060C \u0628\u0627 \u0646\u0627\u0645\u0650 \u0647\u0631 \u067E\u0631\u0633\u0634\u060C \u062A\u0627 Moodle \u0622\u0646\u200C\u0647\u0627 \u0631\u0627 \u0627\u0632 \u0647\u0645 \u0628\u0627\u0632\u0634\u0646\u0627\u0633\u062F.',
    'help.faq.s5.q2': '\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u0645 \u062A\u0635\u0648\u06CC\u0631\u06CC \u0631\u0627 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u06A9\u0646\u0645\u061F',
    'help.faq.s5.a2': '\u0628\u0644\u0647 \u2014 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627 \u0631\u0627 \u062F\u0631 \u062E\u0648\u062F\u0650 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0639\u0648\u0636 \u06A9\u0646\u06CC\u062F. \u062A\u0635\u0648\u06CC\u0631\u06CC \u06A9\u0647 \u067E\u0631\u0633\u0634\u200C\u0647\u0627\u06CC \u062F\u06CC\u06AF\u0631 \u0647\u0645 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F\u060C \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u06CC\u200C\u0627\u0634 \u0631\u0627 \u062D\u062A\u06CC \u0628\u0627 \u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u06CC\u0650 \u06CC\u06A9 \u067E\u0631\u0633\u0634 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F \u2014 \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0622\u0632\u0645\u0648\u0646 (\u06CC\u0627 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647) \u0622\u0646 \u0631\u0627 \u0647\u0645\u0647\u200C\u062C\u0627 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F.',
    'help.faq.s5.q3': '\u0628\u0631\u0634 \u062A\u0635\u0648\u06CC\u0631 \u062F\u0631 Word \u0686\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F\u061F',
    'help.faq.s5.a3': '\u0628\u0631\u0634\u0650 \u062E\u0648\u062F\u0650 Word \u0647\u0645\u0631\u0627\u0647 \u062A\u0635\u0648\u06CC\u0631 \u062E\u0648\u0627\u0646\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F: \u0628\u0627 \u0631\u0648\u0634\u0646\u200C\u0628\u0648\u062F\u0646 \u062A\u0646\u0638\u06CC\u0645 \u0628\u0631\u0634 \u0648\u0627\u0698\u0647\u060C \u062A\u0635\u0648\u06CC\u0631\u0650 \u062E\u0631\u0648\u062C\u06CC \u0628\u0631\u0634 \u0631\u0627 \u0628\u0627 \u062E\u0648\u062F \u062F\u0627\u0631\u062F\u061B \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u062E\u0627\u0645\u0648\u0634 \u0627\u0633\u062A \u0648 \u062A\u0635\u0648\u06CC\u0631\u0650 \u06A9\u0627\u0645\u0644 \u0633\u0641\u0631 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'help.faq.s6': '\u062A\u0646\u0638\u06CC\u0645\u200C\u0647\u0627',
    'help.faq.s6.q1': '\u062A\u0646\u0638\u06CC\u0645\u200C\u0647\u0627 \u06A9\u062C\u0627 \u0647\u0633\u062A\u0646\u062F\u061F',
    'help.faq.s6.a1': '\u062F\u06A9\u0645\u0647\u0654 \u0686\u0631\u062E\u200C\u062F\u0646\u062F\u0647 \u062F\u0631 \u0646\u0648\u0627\u0631 \u0628\u0627\u0644\u0627 \u06A9\u0634\u0648\u06CC \u062A\u0646\u0638\u06CC\u0645\u200C\u0647\u0627 \u0631\u0627 \u0628\u0627\u0632 \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC\u060C \u0634\u0646\u0627\u0633\u0627\u06CC\u06CC \u067E\u0627\u0633\u062E\u200C\u0647\u0627\u060C \u06AF\u0631\u0648\u0647\u200C\u0628\u0646\u062F\u06CC \u0648 \u062D\u0627\u0644\u062A \u062E\u0631\u0648\u062C\u06CC \u0647\u0645\u0647 \u0622\u0646\u062C\u0627\u06CC\u0646\u062F.',
    'help.faq.s6.q2': '\u062A\u0646\u0638\u06CC\u0645\u200C\u0647\u0627 \u06A9\u0650\u06CC \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u061F',
    'help.faq.s6.a2': '\u0647\u0645\u06CC\u0634\u0647 \u0648 \u0647\u0645\u0647\u200C\u062C\u0627: \u0647\u0631 \u062A\u063A\u06CC\u06CC\u0631\u0650 \u062A\u0646\u0638\u06CC\u0645\u200C\u0647\u0627 \u06A9\u0644 \u0645\u062C\u0645\u0648\u0639\u0647 \u0631\u0627 \u0627\u0632 \u0646\u0648 \u062A\u062C\u0632\u06CC\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0648 \u0647\u0631 \u0641\u0627\u06CC\u0644\u0650 \u062A\u0627\u0632\u0647 \u0628\u0627 \u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0647\u0627\u06CC \u06A9\u0646\u0648\u0646\u06CC \u062A\u062C\u0632\u06CC\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.',
    'help.faq.s6.q3': '\u062F\u06A9\u0645\u0647\u0654 \u067E\u0648\u0633\u062A\u0647 \u0686\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F\u061F',
    'help.faq.s6.a3': '\u0645\u06CC\u0627\u0646 \u0631\u0648\u0634\u0646\u060C \u062A\u0627\u0631\u06CC\u06A9 \u0648 \u062E\u0648\u062F\u06A9\u0627\u0631 \u0645\u06CC\u200C\u06AF\u0631\u062F\u062F \u2014 \u062E\u0648\u062F\u06A9\u0627\u0631 \u0637\u0631\u062D\u0650 \u0631\u0646\u06AF\u06CC \u0633\u06CC\u0633\u062A\u0645 \u0634\u0645\u0627 \u0631\u0627 \u0632\u0646\u062F\u0647 \u062F\u0646\u0628\u0627\u0644 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'help.faq.s7': '\u062E\u0631\u0648\u062C\u06CC \u0648 Moodle',
    'help.faq.s7.q1': '\u0686\u06AF\u0648\u0646\u0647 \u062E\u0631\u0648\u062C\u06CC \u0628\u06AF\u06CC\u0631\u0645\u061F',
    'help.faq.s7.a1': '\u062E\u0631\u0648\u062C\u06CC \u06CC\u06A9 \u0641\u0627\u06CC\u0644 Moodle XML \u0627\u0632 \u0628\u0627\u0646\u06A9 \u067E\u0631\u0633\u0634\u200C\u0647\u0627 \u0645\u06CC\u200C\u0646\u0648\u06CC\u0633\u062F \u2014 \u06CC\u06A9 \u0641\u0627\u06CC\u0644 \u0628\u0631\u0627\u06CC \u0647\u0631 \u0622\u0632\u0645\u0648\u0646\u060C \u06CC\u0627 \u06CC\u06A9 \u0641\u0627\u06CC\u0644 \u062A\u0631\u06A9\u06CC\u0628\u06CC \u0628\u0631\u0627\u06CC \u06A9\u0644 \u0645\u062C\u0645\u0648\u0639\u0647.',
    'help.faq.s7.q2': '\u0686\u06AF\u0648\u0646\u0647 \u062F\u0631 Moodle \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u06A9\u0646\u0645\u061F',
    'help.faq.s7.a2': '\u062F\u0631 Moodle: Question bank \u2192 Import \u2192 Moodle XML format. \u0641\u0627\u06CC\u0644\u0650 \u06AF\u0631\u0641\u062A\u0647\u200C\u0634\u062F\u0647 \u0631\u0627 \u0628\u0631\u06AF\u0632\u06CC\u0646\u06CC\u062F \u0648 \u067E\u0631\u0633\u0634\u200C\u0647\u0627 \u062F\u0631 \u0628\u0627\u0646\u06A9 \u0645\u06CC\u200C\u0646\u0634\u06CC\u0646\u0646\u062F.',
    'help.faq.s7.q3': '\u0686\u06AF\u0648\u0646\u0647 \u062E\u0648\u062F\u0650 \u0645\u0628\u062F\u0644 \u0631\u0627 \u0628\u06CC\u0627\u0632\u0645\u0627\u06CC\u0645\u061F',
    'help.faq.s7.a3': '\u0647\u0645\u06CC\u0646 \u0635\u0641\u062D\u0647 \u0631\u0627 \u0628\u0627 ?selftest=1 \u0628\u0627\u0632 \u06A9\u0646\u06CC\u062F \u062A\u0627 \u0645\u062C\u0645\u0648\u0639\u0647\u200C\u0647\u0627\u06CC \u0628\u0627\u0632\u0628\u06CC\u0646\u06CC \u062F\u0631\u0648\u0646\u06CC \u0627\u062C\u0631\u0627 \u0634\u0648\u0646\u062F \u2014 docs/backlog.md \u0648\u0636\u0639\u06CC\u062A \u062F\u0631\u0648\u0627\u0632\u0647\u200C\u0647\u0627 \u0631\u0627 \u062F\u0646\u0628\u0627\u0644 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'flagmsg.missing-model-answer': '\u0647\u06CC\u0686 \u0628\u0644\u0648\u06A9 \u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647\u200C\u0627\u06CC \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F (\u0647\u0627\u06CC\u0644\u0627\u06CC\u062A\u200C\u0634\u062F\u0647 \u00ABIndicative answer(s)\u00BB \u06CC\u0627 \u00ABAnswer:\u00BB).',
    'flagmsg.no-correct-answer': '\u0627\u06CC\u0646\u062C\u0627 \u0627\u0636\u0627\u0641\u0647 \u0634\u062F \u2014 \u0647\u0646\u0648\u0632 \u0646\u0647 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC \u0647\u0633\u062A \u0648 \u0646\u0647 \u067E\u0627\u0633\u062E \u0635\u062D\u06CC\u062D\u06CC \u0639\u0644\u0627\u0645\u062A \u062E\u0648\u0631\u062F\u0647. \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0631\u0627 \u062F\u0631 \u0632\u06CC\u0631 \u0628\u06CC\u0641\u0632\u0627\u06CC\u06CC\u062F \u0648 \u06CC\u06A9\u06CC \u0631\u0627 \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F\u061B \u062A\u0627 \u0622\u0646 \u0632\u0645\u0627\u0646 \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0642\u0627\u0628\u0644 \u0635\u0627\u062F\u0631\u06A9\u0631\u062F\u0646 \u0646\u06CC\u0633\u062A.',
    'flagmsg.no-correct-answer.parse': '\u0647\u06CC\u0686 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC \u0628\u0627 \u0646\u0634\u0627\u0646\u06AF\u0631 \u0639\u0628\u0627\u0631\u062A\u06CC\u060C \u0647\u0627\u06CC\u0644\u0627\u06CC\u062A\u060C \u0633\u0627\u06CC\u0647\u060C \u0645\u062A\u0646 \u0642\u0631\u0645\u0632 \u06CC\u0627 \u0632\u06CC\u0631\u062E\u0637 \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u0646\u0634\u062F\u0647 \u2014 \u067E\u06CC\u0634 \u0627\u0632 \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC\u060C \u067E\u0627\u0633\u062E \u0635\u062D\u06CC\u062D \u0631\u0627 \u062F\u0631 Word \u0639\u0644\u0627\u0645\u062A \u0628\u0632\u0646\u06CC\u062F.',
    'flagmsg.missing-marks': '\u062F\u0631 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u00AB(N marks)\u00BB \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F \u2014 defaultgrade \u0628\u0631\u0627\u0628\u0631 0 \u062E\u0648\u0627\u0647\u062F \u0634\u062F.',
    'flagmsg.empty-question': '\u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u062E\u0627\u0644\u06CC \u0627\u0633\u062A.',
    'flagmsg.empty-stem': '\u0633\u0624\u0627\u0644 \u0645\u062A\u0646 \u0646\u062F\u0627\u0631\u062F.',
    'flagmsg.glued-stem.mcq': '\u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u0628\u0647 \u0634\u0645\u0627\u0631\u0647\u200C\u0627\u0634 \u0686\u0633\u0628\u06CC\u062F\u0647 \u0627\u0633\u062A (\u0645\u062B\u0644\u0627\u064B \u00ABA31Aspirin\u00BB) \u2014 \u0628\u062F\u0648\u0646 \u0641\u0627\u0635\u0644\u0647. \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F \u06A9\u0647 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u062F\u0633\u062A\u200C\u0646\u062E\u0648\u0631\u062F\u0647 \u0628\u0627\u0642\u06CC \u0645\u0627\u0646\u062F\u0647 \u0628\u0627\u0634\u062F.',
    'flagmsg.glued-stem.essay': '\u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u0628\u0647 \u0634\u0645\u0627\u0631\u0647\u200C\u0627\u0634 \u0686\u0633\u0628\u06CC\u062F\u0647 \u0627\u0633\u062A \u2014 \u0628\u062F\u0648\u0646 \u0641\u0627\u0635\u0644\u0647. \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F \u06A9\u0647 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u062F\u0633\u062A\u200C\u0646\u062E\u0648\u0631\u062F\u0647 \u0628\u0627\u0642\u06CC \u0645\u0627\u0646\u062F\u0647 \u0628\u0627\u0634\u062F.',
    'flagmsg.empty-option': '\u0645\u062A\u0646 \u06AF\u0632\u06CC\u0646\u0647 \u062E\u0627\u0644\u06CC \u0627\u0633\u062A',
    'flagmsg.empty-options': '\u06CC\u06A9\u06CC \u0627\u0632 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0645\u062A\u0646 \u0646\u062F\u0627\u0631\u062F.',
    'flagmsg.duplicate-option': '\u0645\u062A\u0646 \u06AF\u0632\u06CC\u0646\u0647 \u062A\u06A9\u0631\u0627\u0631\u06CC \u0627\u0633\u062A',
    'flagmsg.duplicate-options': '\u062F\u0648 \u06AF\u0632\u06CC\u0646\u0647 \u06CC\u0627 \u0628\u06CC\u0634\u062A\u0631 \u0645\u062A\u0646 \u06CC\u06A9\u0633\u0627\u0646 \u062F\u0627\u0631\u0646\u062F.',
    'flagmsg.answer-key-unparsed': (n) => n + ' \u0633\u0637\u0631 \u0627\u0632 \u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u0628\u0627 \u0647\u06CC\u0686 \u0627\u0644\u06AF\u0648\u06CC \u062F\u0631\u0633\u062A\u06CC \u0645\u0637\u0627\u0628\u0642\u062A \u0646\u062F\u0627\u0634\u062A (\u0645\u0627\u0646\u0646\u062F \u00ABA1: B\u00BB\u060C \u00AB1. B\u00BB\u060C \u00ABQuestion 3 \u2014 D\u00BB) \u2014 \u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0633\u0637\u0631\u0647\u0627\u06CC \u06A9\u0646\u0627\u0631\u06AF\u0630\u0627\u0634\u062A\u0647\u200C\u0634\u062F\u0647 \u0628\u0631\u0627\u06CC \u0628\u0631\u0631\u0633\u06CC \u0622\u0645\u062F\u0647\u200C\u0627\u0646\u062F \u0648 \u0635\u0627\u062F\u0631 \u0646\u0634\u062F\u0647\u200C\u0627\u0646\u062F.',
    'flagmsg.answer-key-extra.not-in-paper': (sec, num) => '\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u0633\u0624\u0627\u0644 ' + sec + num + ' \u0631\u0627 \u0630\u06A9\u0631 \u0645\u06CC\u200C\u06A9\u0646\u062F \u06A9\u0647 \u062F\u0631 \u0622\u0632\u0645\u0648\u0646 \u0646\u06CC\u0633\u062A \u2014 \u06A9\u0644\u06CC\u062F \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    'flagmsg.answer-key-extra.more-than-once': (sec, num) => '\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u0633\u0624\u0627\u0644 ' + sec + num + ' \u0631\u0627 \u0628\u06CC\u0634 \u0627\u0632 \u06CC\u06A9 \u0628\u0627\u0631 \u0630\u06A9\u0631 \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u062A\u0646\u0647\u0627 \u0646\u062E\u0633\u062A\u06CC\u0646 \u0645\u062F\u062E\u0644 \u0627\u0639\u0645\u0627\u0644 \u0634\u062F.',
    'flagmsg.answer-key-invalid': (refs, count) => '\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E ' + refs + ' \u0631\u0627 \u0639\u0644\u0627\u0645\u062A \u0645\u06CC\u200C\u0632\u0646\u062F\u060C \u0627\u0645\u0627 \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0641\u0642\u0637 ' + count + ' \u06AF\u0632\u06CC\u0646\u0647 \u062F\u0627\u0631\u062F.',
    'flagmsg.multiple-correct.key': (n) => n + ' \u06AF\u0632\u06CC\u0646\u0647 \u062A\u0648\u0633\u0637 \u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u0635\u062D\u06CC\u062D \u0639\u0644\u0627\u0645\u062A \u062E\u0648\u0631\u062F\u0647\u200C\u0627\u0646\u062F \u2014 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0633\u0624\u0627\u0644 \u0686\u0646\u062F\u067E\u0627\u0633\u062E\u06CC \u0635\u0627\u062F\u0631 \u0634\u062F (\u0646\u0645\u0631\u0647 \u0628\u0647\u200C\u062A\u0633\u0627\u0648\u06CC \u062A\u0642\u0633\u06CC\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F). \u0628\u0627\u0632 \u0647\u0645 \u0627\u0631\u0632\u0634 \u0628\u0631\u0631\u0633\u06CC \u062F\u0627\u0631\u062F.',
    'flagmsg.multiple-correct.parse': (n) => n + ' \u06AF\u0632\u06CC\u0646\u0647 \u0635\u062D\u06CC\u062D \u0639\u0644\u0627\u0645\u062A \u062E\u0648\u0631\u062F\u0647\u200C\u0627\u0646\u062F \u2014 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0633\u0624\u0627\u0644 \u0686\u0646\u062F\u067E\u0627\u0633\u062E\u06CC \u0635\u0627\u062F\u0631 \u0634\u062F (\u0646\u0645\u0631\u0647 \u0628\u0647\u200C\u062A\u0633\u0627\u0648\u06CC \u062A\u0642\u0633\u06CC\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F). \u062F\u0631 Word \u0628\u0627\u0632 \u0647\u0645 \u0627\u0631\u0632\u0634 \u0628\u0631\u0631\u0633\u06CC \u062F\u0627\u0631\u062F.',
    'flagmsg.multiple-correct.manual': (n) => n + ' \u06AF\u0632\u06CC\u0646\u0647 \u0628\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0633\u062A\u06CC \u0634\u0645\u0627 \u0635\u062D\u06CC\u062D \u0639\u0644\u0627\u0645\u062A \u062E\u0648\u0631\u062F\u0647\u200C\u0627\u0646\u062F \u2014 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0633\u0624\u0627\u0644 \u0686\u0646\u062F\u067E\u0627\u0633\u062E\u06CC \u0635\u0627\u062F\u0631 \u0634\u062F (\u0646\u0645\u0631\u0647 \u0628\u0647\u200C\u062A\u0633\u0627\u0648\u06CC \u062A\u0642\u0633\u06CC\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F). \u0628\u0627\u0632 \u0647\u0645 \u0627\u0631\u0632\u0634 \u0628\u0631\u0631\u0633\u06CC \u062F\u0627\u0631\u062F.',
    'flagmsg.answer-key-missing': '\u0645\u062F\u062E\u0644 \u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0648\u062C\u0648\u062F \u0646\u062F\u0627\u0631\u062F \u2014 \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u062F\u06CC\u062F\u0627\u0631\u06CC\u0650 \u062E\u0648\u062F\u0634 \u062D\u0641\u0638 \u0634\u062F. \u06CC\u06A9 \u0645\u062F\u062E\u0644 \u0628\u06CC\u0641\u0632\u0627\u06CC\u06CC\u062F \u06CC\u0627 \u06A9\u0644\u06CC\u062F \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    'flagmsg.marking-conflict.key': (refs, style) => '\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E (' + refs + ') \u0648 \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u062F\u06CC\u062F\u0627\u0631\u06CC (\u00AB' + style + '\u00BB) \u0628\u0627 \u0647\u0645 \u0646\u0627\u0633\u0627\u0632\u06AF\u0627\u0631\u0646\u062F \u2014 \u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u0627\u0639\u0645\u0627\u0644 \u0634\u062F. \u0641\u0627\u06CC\u0644 Word \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    'flagmsg.marking-conflict.styles': (style) => '\u0634\u06CC\u0648\u0647\u200C\u0647\u0627\u06CC \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u0646\u0627\u0633\u0627\u0632\u06AF\u0627\u0631\u0646\u062F (\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0645\u062E\u062A\u0644\u0641 \u0634\u06CC\u0648\u0647\u200C\u0647\u0627\u06CC \u0645\u062A\u0641\u0627\u0648\u062A\u06CC \u062F\u0627\u0631\u0646\u062F). \u0634\u06CC\u0648\u0647\u0654 \u0628\u0627 \u0627\u0648\u0644\u0648\u06CC\u062A \u0628\u0627\u0644\u0627\u062A\u0631 \u00AB' + style + '\u00BB \u0646\u06AF\u0647 \u062F\u0627\u0634\u062A\u0647 \u0634\u062F \u2014 \u062F\u0631 Word \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    'flagmsg.too-few-options': (found, min) => found + ' \u06AF\u0632\u06CC\u0646\u0647 \u067E\u06CC\u062F\u0627 \u0634\u062F \u2014 \u062F\u0633\u062A\u200C\u06A9\u0645 ' + min + ' \u0644\u0627\u0632\u0645 \u0627\u0633\u062A.',
    'flagmsg.unexpected-extra-option': (n) => n + ' \u06AF\u0632\u06CC\u0646\u0647 \u067E\u06CC\u062F\u0627 \u0634\u062F \u2014 \u06CC\u06A9 MCQ \u0627\u0633\u062A\u0627\u0646\u062F\u0627\u0631\u062F \u067E\u0646\u062C \u06AF\u0632\u06CC\u0646\u0647 \u062F\u0627\u0631\u062F (a\u2013e). \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0627\u0636\u0627\u0641\u0647 \u0628\u0631\u0627\u06CC \u0628\u0631\u0631\u0633\u06CC \u0646\u06AF\u0647 \u062F\u0627\u0634\u062A\u0647 \u0634\u062F\u0646\u062F: \u067E\u06CC\u0634 \u0627\u0632 \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC\u060C \u062C\u0627\u0628\u0647\u200C\u062C\u0627\u06CC\u06CC\u200C\u0647\u0627\u06CC \u0646\u0627\u062E\u0648\u0627\u0633\u062A\u0647\u0654 \u06A9\u067E\u06CC\u200C\u067E\u06CC\u0633\u062A \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    'flagmsg.no-questions-found': '\u062F\u0631 \u0627\u06CC\u0646 \u0641\u0627\u06CC\u0644 \u0647\u06CC\u0686 \u0633\u0624\u0627\u0644\u06CC \u062A\u0634\u062E\u06CC\u0635 \u062F\u0627\u062F\u0647 \u0646\u0634\u062F \u2014 \u0633\u0627\u062E\u062A\u0627\u0631 \u0622\u0632\u0645\u0648\u0646 (\u0639\u0646\u0648\u0627\u0646\u200C\u0647\u0627\u06CC \u0628\u062E\u0634 \u06CC\u0627 \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u0634\u0645\u0627\u0631\u0647\u200C\u062F\u0627\u0631\u060C \u0647\u0645\u0631\u0627\u0647 \u0628\u0627 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC\u0634\u0627\u0646) \u062F\u0631\u06A9 \u0646\u0634\u062F. \u0647\u06CC\u0686\u200C\u0686\u06CC\u0632 \u0635\u0627\u062F\u0631 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F: \u062F\u0627\u0646\u0644\u0648\u062F \u0648 \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u062E\u0627\u0645\u0648\u0634 \u0645\u06CC\u200C\u0645\u0627\u0646\u0646\u062F.',
    'flagmsg.unmarked': '\u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC\u200C\u0646\u0634\u062F\u0647',
    'flagmsg.option-refs': (n, ord) => (n === 1 ? '\u06AF\u0632\u06CC\u0646\u0647 ' : '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC ') + ord,
    'flagmsg.drawing.noBlip': '\u062A\u0631\u0633\u06CC\u0645 \u0628\u062F\u0648\u0646 \u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u0633\u0627\u0632\u06CC\u200C\u0634\u062F\u0647 (\u0646\u0627\u062F\u06CC\u062F\u0647 \u06AF\u0631\u0641\u062A\u0647 \u0634\u062F).',
    'flagmsg.drawing.unresolvedRel': (rel) => '\u0631\u0627\u0628\u0637\u0647\u0654 \u062A\u0635\u0648\u06CC\u0631 ' + rel + ' \u0642\u0627\u0628\u0644 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0646\u0628\u0648\u062F',
    'flagmsg.drawing.legacy': (tag) => '\u0634\u06CC\u0621 \u062C\u0627\u0633\u0627\u0632\u06CC\u200C\u0634\u062F\u0647\u0654 \u0642\u062F\u06CC\u0645\u06CC (w:' + tag + ') \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC \u0646\u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u0627\u06AF\u0631 \u0645\u062D\u062A\u0648\u0627 \u062F\u0627\u0631\u062F \u062F\u0633\u062A\u06CC \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F',
    'flagmsg.imageUnsupported': (name, ext) => '\u062A\u0635\u0648\u06CC\u0631 \u00AB' + name + '\u00BB \u0628\u0627 \u0642\u0627\u0644\u0628 ' + String(ext).toUpperCase() + ' \u0627\u0633\u062A \u2014 Moodle \u0646\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0622\u0646 \u0631\u0627 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0647\u062F. \u062F\u0631 Word \u0628\u0647 PNG/JPEG \u062A\u0628\u062F\u06CC\u0644 \u06A9\u0646\u06CC\u062F (\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0645\u0624\u0644\u0641\u0627\u0646).',
    'flagmsg.mediaMissing': (part) => '\u0628\u062E\u0634 \u0631\u0633\u0627\u0646\u0647 \u062F\u0631 docx \u0648\u062C\u0648\u062F \u0646\u062F\u0627\u0631\u062F: ' + part,
    'flagmsg.equationUnsupported': (plain, constructs) => '\u0645\u0639\u0627\u062F\u0644\u0647 ' + (plain ? '\u00AB' + plain.slice(0, 40) + '\u2026\u00BB ' : '') + '\u0627\u0632 \u0633\u0627\u062E\u062A\u0627\u0631(\u0647\u0627\u06CC) OMML\u0650 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC\u200C\u0646\u0634\u062F\u0647 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F: ' + constructs + ' \u2014 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0645\u062A\u0646 \u0633\u0627\u062F\u0647 \u0635\u0627\u062F\u0631 \u0634\u062F\u061B \u062F\u0633\u062A\u06CC \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    'parse.drop.afterStopTable': (t) => '[\u067E\u0633 \u0627\u0632 \u0639\u0628\u0627\u0631\u062A \u062A\u0648\u0642\u0641] \u062C\u062F\u0648\u0644 \u06A9\u0646\u0627\u0631 \u06AF\u0630\u0627\u0634\u062A\u0647 \u0634\u062F \u2014 ' + (t || uiT('ui.noText')),
    'parse.drop.afterStopLine': (t) => '[\u067E\u0633 \u0627\u0632 \u0639\u0628\u0627\u0631\u062A \u062A\u0648\u0642\u0641] ' + t,
    'parse.drop.keyRow': (t) => '[\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E\u060C \u0633\u0637\u0631 \u062C\u062F\u0648\u0644 \u0646\u0627\u0634\u0646\u0627\u062E\u062A\u0647] ' + t,
    'parse.drop.keyLine': (t) => '[\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E\u060C \u0633\u0637\u0631 \u0646\u0627\u0634\u0646\u0627\u062E\u062A\u0647] ' + t,
    'parse.drop.partHeading': (t) => '[\u0622\u0632\u0645\u0648\u0646 \u067E\u06CC\u0648\u0633\u062A\u0647] \u0639\u0646\u0648\u0627\u0646 \u0628\u062E\u0634: ' + t,
    'parse.warn.tableOutsideQuestion': '\u062C\u062F\u0648\u0644 \u062F\u0631 \u0628\u062E\u0634 B \u0628\u06CC\u0631\u0648\u0646 \u0627\u0632 \u0647\u0631 \u0633\u0624\u0627\u0644 \u2014 \u06A9\u0646\u0627\u0631 \u06AF\u0630\u0627\u0634\u062A\u0647 \u0634\u062F',
    'parse.warn.stoppedAt': (p) => '\u062A\u0628\u062F\u06CC\u0644 \u062F\u0631 \u0639\u0628\u0627\u0631\u062A \u062A\u0648\u0642\u0641 \u00AB' + p + '\u00BB \u0645\u062A\u0648\u0642\u0641 \u0634\u062F \u2014 \u0647\u0631\u0686\u0647 \u0628\u0639\u062F \u0627\u0632 \u0622\u0646 \u0628\u0648\u062F \u06A9\u0646\u0627\u0631 \u06AF\u0630\u0627\u0634\u062A\u0647 \u0634\u062F \u0648 \u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0633\u0637\u0631\u0647\u0627\u06CC \u06A9\u0646\u0627\u0631\u06AF\u0630\u0627\u0634\u062A\u0647\u200C\u0634\u062F\u0647 \u0628\u0631\u0627\u06CC \u0628\u0631\u0631\u0633\u06CC \u0641\u0647\u0631\u0633\u062A \u0634\u062F\u0647 \u0627\u0633\u062A.',
    'parse.warn.continuousGap': (t, num, exp) => '\u0622\u0632\u0645\u0648\u0646 \u067E\u06CC\u0648\u0633\u062A\u0647: \u0628\u0646\u062F \u00AB' + t + '\u00BB \u0633\u0624\u0627\u0644 ' + num + ' \u0631\u0627 \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0627\u0645\u0627 ' + exp + ' \u0627\u0646\u062A\u0638\u0627\u0631 \u0645\u06CC\u200C\u0631\u0641\u062A \u2014 \u0627\u0632 ' + num + ' \u0627\u062F\u0627\u0645\u0647 \u062F\u0627\u062F\u06CC\u0645.',
    'parse.warn.outOfSequence': (t, sec, num, exp) => '\u0628\u0646\u062F \u00AB' + t + '\u00BB \u0628\u0627 \u0627\u0644\u06AF\u0648\u06CC \u0645\u062A\u0646\u0650 ' + sec + ' \u0645\u0637\u0627\u0628\u0642\u062A \u062F\u0627\u0631\u062F \u0627\u0645\u0627 ' + num + ' \u062E\u0627\u0631\u062C \u0627\u0632 \u062A\u0648\u0627\u0644\u06CC \u0627\u0633\u062A (' + exp + ' \u0627\u0646\u062A\u0638\u0627\u0631 \u0645\u06CC\u200C\u0631\u0641\u062A) \u2014 \u0628\u0647\u200C\u0639\u0646\u0648\u0627\u0646 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u0646\u06AF\u0647 \u062F\u0627\u0634\u062A\u0647 \u0634\u062F.',
    'parse.warn.paraOnlyIgnored': (id, style, count) => id + ': \u0639\u0644\u0627\u0645\u062A\u0650 \u00AB' + style + '\u00BB \u06A9\u0647 \u0641\u0642\u0637 \u0628\u0627 \u0646\u0634\u0627\u0646\u06AF\u0631\u0647\u0627\u06CC \u0628\u0646\u062F \u0631\u0648\u06CC ' + count + ' \u06AF\u0632\u06CC\u0646\u0647 \u0632\u062F\u0647 \u0634\u062F\u0647 \u0628\u0648\u062F \u0646\u0627\u062F\u06CC\u062F\u0647 \u06AF\u0631\u0641\u062A\u0647 \u0634\u062F\u061B \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u062F\u0631 \u0633\u0637\u062D \u0645\u062A\u0646 \u062D\u0641\u0638 \u0634\u062F',
    'parse.warn.paraOnlyMultiple': (id, count, style) => id + ': ' + count + ' \u06AF\u0632\u06CC\u0646\u0647 \u0641\u0642\u0637 \u0628\u0627 \u0646\u0634\u0627\u0646\u06AF\u0631\u0647\u0627\u06CC \u0628\u0646\u062F \u0639\u0644\u0627\u0645\u062A \u062E\u0648\u0631\u062F\u0647\u200C\u0627\u0646\u062F (' + style + ')',
    'parse.warn.sectionNoQuestions': (letter) =>
      '\u0628\u062E\u0634 ' + letter + ' \u062F\u0631 \u0639\u0646\u0648\u0627\u0646\u06CC \u0645\u0637\u0631\u062D \u0634\u062F \u0627\u0645\u0627 \u0647\u06CC\u0686 \u067E\u0631\u0633\u0634\u06CC \u062F\u0631 \u0622\u0646 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F \u2014 \u0645\u0646\u0628\u0639 \u0631\u0627 \u0646\u0632\u062F\u06CC\u06A9 \u0647\u0645\u0627\u0646 \u0639\u0646\u0648\u0627\u0646 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    /* Round U (U1): \u0645\u0639\u0627\u062F\u0644 \u0641\u0627\u0631\u0633\u06CC \u06CC\u0627\u062F\u062F\u0627\u0634\u062A auto-admit \u0641\u0627\u06CC\u0644 en. */
    'parse.note.autoAdmit': (num, sec) =>
      '[\u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062E\u0648\u062F\u06A9\u0627\u0631 \u0627\u0641\u0632\u0648\u062F\u0647 \u0634\u062F] \u067E\u0631\u0633\u0634 ' + num + ' (' + sec + ') \u2014 \u0628\u0646\u062F \u0622\u0646 \u0628\u0627 \u062E\u0637 \u062E\u0627\u0644\u06CC \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u0634\u062F \u0648 \u0628\u0631\u0686\u0633\u0628 \u0622\u0646 \u0645\u0637\u0627\u0628\u0642 \u062A\u0648\u0627\u0644\u06CC \u0628\u0648\u062F\u060C \u067E\u0633 \u062F\u0631 \u0645\u0631\u062D\u0644\u0647 \u062A\u062C\u0632\u06CC\u0647 \u067E\u0630\u06CC\u0631\u0641\u062A\u0647 \u0634\u062F.',
    /* allread (Round G, 10 Dec 2026): the Persian counterpart of the en
       forward-admit note:
       parse.note.forwardAdmit */
    'parse.note.forwardAdmit': (t, num, sec, exp) =>
      '[\u067E\u0631\u0634 \u0628\u0647 \u062C\u0644\u0648] \u0628\u0646\u062F \u00AB' + t + '\u00BB \u067E\u0631\u0633\u0634 ' + num + ' (' + sec + ') \u0631\u0627 \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u06A9\u0646\u062F \u062F\u0631 \u062D\u0627\u0644\u06CC \u06A9\u0647 ' + exp + ' \u0627\u0646\u062A\u0638\u0627\u0631 \u0645\u06CC\u200C\u0631\u0641\u062A \u2014 \u0628\u0647\u200C\u0639\u0646\u0648\u0627\u0646 \u06CC\u06A9 \u067E\u0631\u0633\u0634 \u0645\u0633\u062A\u0642\u0644 \u067E\u0630\u06CC\u0631\u0641\u062A\u0647 \u0634\u062F\u061B \u0634\u0645\u0627\u0631\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u06CC\u062F\u0647\u200C\u06AF\u0631\u0641\u062A\u0647\u200C\u0634\u062F\u0647 \u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u067E\u0631\u0633\u0634\u200C\u0647\u0627\u06CC \u06AF\u0645\u200C\u0634\u062F\u0647 \u0622\u0645\u062F\u0647\u200C\u0627\u0646\u062F.',
    'err.malformedXml': (what) => '\u0628\u062E\u0634 XML \u0645\u0639\u06CC\u0648\u0628 \u0627\u0633\u062A: ' + what,
    'err.jszipMissing': '\u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC JSZip\u0650 \u062F\u0627\u062E\u0644\u06CC \u0634\u06A9\u0633\u062A \u062E\u0648\u0631\u062F (\u0635\u0641\u062D\u0647 \u062E\u0631\u0627\u0628 \u0627\u0633\u062A\u061F)',
    'err.notDocx': '\u0627\u06CC\u0646 \u0641\u0627\u06CC\u0644 Word .docx \u0646\u06CC\u0633\u062A (word/document.xml \u0645\u0648\u062C\u0648\u062F \u0646\u06CC\u0633\u062A)',
    'err.noBody': 'document.xml \u0628\u062F\u0646\u0647 \u0646\u062F\u0627\u0631\u062F',
    'export.note.embedded': (n) => ' \u2014 \u06CC\u06A9 moodle.xml \u062E\u0648\u062F\u06A9\u0641\u0627 (' + n + ' \u062A\u0635\u0648\u06CC\u0631 \u0628\u0647\u200C\u0635\u0648\u0631\u062A base64 \u062C\u0627\u0633\u0627\u0632\u06CC \u0634\u062F\u0647: \u0647\u0645\u06CC\u0646 \u06CC\u06A9 \u0641\u0627\u06CC\u0644 \u0631\u0627 \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u06A9\u0646\u06CC\u062F\u060C \u0628\u062F\u0648\u0646 \u0646\u06CC\u0627\u0632 \u0628\u0647 ZIP).',
    'export.note.noImages': ' \u2014 \u06CC\u06A9 moodle.xml (\u0628\u062F\u0648\u0646 \u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u0633\u0627\u0632\u06CC\u200C\u0634\u062F\u0647).',
    'ui.noText': '(\u0628\u062F\u0648\u0646 \u0645\u062A\u0646)',
    'ui.colour.yellow': '\u0632\u0631\u062F',
    'ui.colour.light-grey': '\u062E\u0627\u06A9\u0633\u062A\u0631\u06CC \u0631\u0648\u0634\u0646',
    'ui.colour.silver': '\u0646\u0642\u0631\u0647\u200C\u0627\u06CC',
    'ui.colour.red': '\u0642\u0631\u0645\u0632',
    'ui.colour.dark-blue': '\u0622\u0628\u06CC \u062A\u06CC\u0631\u0647',
    'ui.colour.green': '\u0633\u0628\u0632',
    'ui.colour.blue': '\u0622\u0628\u06CC',
    'ui.colour.black': '\u0633\u06CC\u0627\u0647',
    'ui.style.answer-key': '\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E',
    'ui.style.wording': '\u0646\u0634\u0627\u0646\u06AF\u0631 \u0639\u0628\u0627\u0631\u062A\u06CC',
    'ui.style.highlight': '\u0647\u0627\u06CC\u0644\u0627\u06CC\u062A',
    'ui.style.shading': '\u0633\u0627\u06CC\u0647',
    'ui.style.red': '\u0631\u0646\u06AF \u0645\u062A\u0646',
    'ui.style.underline': '\u0632\u06CC\u0631\u062E\u0637',
    'ui.style.manual': '\u0627\u0646\u062A\u062E\u0627\u0628 \u062F\u0633\u062A\u06CC',
    'ui.toolbar.bold-key': 'B',
    'ui.toolbar.bold': '\u062F\u0631\u0634\u062A',
    'ui.toolbar.italic-key': 'I',
    'ui.toolbar.italic': '\u0645\u0648\u0631\u0628',
    'ui.toolbar.underline-key': 'U',
    'ui.toolbar.underline': '\u0632\u06CC\u0631\u062E\u0637',
    'ui.toolbar.colour-text': (name) => '\u0645\u062A\u0646 ' + name,
    'ui.toolbar.clear-label': '\u2715 \u0642\u0627\u0644\u0628\u200C\u0628\u0646\u062F\u06CC',
    'ui.toolbar.clear': '\u067E\u0627\u06A9\u200C\u06A9\u0631\u062F\u0646 \u062F\u0631\u0634\u062A\u06CC/\u0645\u0648\u0631\u0628\u06CC/\u0631\u0646\u06AF \u0627\u0632 \u06AF\u0632\u06CC\u0646\u0634',
    'ui.toolbar.math-inline':
      '\u0641\u0631\u0645\u0648\u0644 LaTeX \u0631\u0627 \u0628\u0647 \u0634\u06A9\u0644 \\( \u2026 \\) \u062F\u0648\u0631 \u0645\u062A\u0646 \u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0634\u062F\u0647 \u062F\u0631\u062C \u06A9\u0646\u06CC\u062F (\u06CC\u0627 \u062A\u0646\u0647\u0627 \u062C\u0641\u062A \u0645\u0639\u0627\u062F\u0644 \u062F\u0631 \u062C\u0627\u06CC \u0645\u06A9\u0627\u0646\u200C\u0646\u0645\u0627) \u2014 \u0628\u0644\u0627\u0641\u0627\u0635\u0644\u0647 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u062D\u0631\u0648\u0641\u200C\u0686\u06CC\u0646\u06CC \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0645\u062F\u0644 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC TeX \u0631\u0627 \u062F\u0642\u06CC\u0642\u0627\u064B \u0645\u0627\u0646\u0646\u062F \u062A\u0627\u06CC\u067E \u062D\u0641\u0638 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0648 Moodle \u0641\u0631\u0645\u0648\u0644\u200C\u0647\u0627\u06CC \u0646\u0647\u0627\u06CC\u06CC \u0631\u0627 \u067E\u0633 \u0627\u0632 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0646\u0645\u0627\u06CC\u0634 \u0645\u06CC\u200C\u062F\u0647\u062F.',
    'ui.toolbar.picture-label': '\uD83D\uDDBC \u062A\u0635\u0648\u06CC\u0631',
    'ui.toolbar.picture': '\u062F\u0631 \u0645\u062D\u0644 \u0645\u06A9\u0627\u0646\u200C\u0646\u0645\u0627 \u062F\u0631 \u0645\u062A\u0646 \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u06CC\u0627 \u067E\u0627\u0633\u062E\u060C \u062A\u0635\u0648\u06CC\u0631 \u062F\u0631\u062C \u06A9\u0646\u06CC\u062F (\u0646\u062E\u0633\u062A \u062F\u0631 \u0645\u062A\u0646 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F). \u0627\u06AF\u0631 \u0645\u062A\u0646 \u0627\u0632 \u0642\u0628\u0644 \u062F\u0642\u06CC\u0642\u0627\u064B \u06CC\u06A9 \u062A\u0635\u0648\u06CC\u0631 \u062F\u0627\u0634\u062A\u0647 \u0628\u0627\u0634\u062F\u060C \u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0627\u0632\u0647 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u0647\u0645\u0627\u0646 \u062A\u0635\u0648\u06CC\u0631 \u0631\u0627 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u0646\u0627\u0645 \u0641\u0627\u06CC\u0644\u060C \u062C\u0627\u06CC \u0648 \u0627\u0631\u062C\u0627\u0639\u0634 \u062D\u0641\u0638 \u0645\u06CC\u200C\u0634\u0648\u062F. PNG\u060C JPEG\u060C GIF \u06CC\u0627 WebP.',
    'ui.toolbar.move-up': '\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u0628\u0627\u0644\u0627',
    'ui.toolbar.move-up-title': '\u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0631\u0627 \u06CC\u06A9 \u062C\u0627\u06CC \u0628\u0647 \u0628\u0627\u0644\u0627 \u062F\u0631 \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0628\u0631\u06CC\u062F \u2014 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634\u060C \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u0648 \u062F\u0627\u0646\u0644\u0648\u062F \u0647\u0645\u0647 \u0627\u0632 \u062A\u0631\u062A\u06CC\u0628 \u062A\u0627\u0632\u0647 \u067E\u06CC\u0631\u0648\u06CC \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A: \u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u062A\u0631\u062A\u06CC\u0628 \u0627\u0635\u0644\u06CC \u0631\u0627 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F.',
    'ui.toolbar.move-down': '\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u067E\u0627\u06CC\u06CC\u0646',
    'ui.toolbar.move-down-title': '\u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0631\u0627 \u06CC\u06A9 \u062C\u0627\u06CC \u0628\u0647 \u067E\u0627\u06CC\u06CC\u0646 \u062F\u0631 \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0628\u0631\u06CC\u062F \u2014 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634\u060C \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u0648 \u062F\u0627\u0646\u0644\u0648\u062F \u0647\u0645\u0647 \u0627\u0632 \u062A\u0631\u062A\u06CC\u0628 \u062A\u0627\u0632\u0647 \u067E\u06CC\u0631\u0648\u06CC \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A: \u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u062A\u0631\u062A\u06CC\u0628 \u0627\u0635\u0644\u06CC \u0631\u0627 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F.',
    'ui.toolbar.source-label': '\u0645\u0646\u0628\u0639',
    'ui.toolbar.source':
      '\u0645\u0646\u0628\u0639 \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0631\u0627 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0647\u06CC\u062F \u2014 \u0645\u062F\u0644 HTML \u067E\u0634\u062A \u0645\u062A\u0646 \u0633\u0624\u0627\u0644\u060C \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0648 \u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 \u2014 \u0648 \u0622\u0646 \u0631\u0627 \u0645\u0633\u062A\u0642\u06CC\u0645 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u06A9\u0646\u06CC\u062F. \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627\u06CC \u0645\u0646\u0628\u0639\u060C \u0645\u0627\u0646\u0646\u062F \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627\u06CC \u0646\u0648\u0627\u0631 \u0627\u0628\u0632\u0627\u0631\u060C \u0645\u062D\u062A\u0648\u0627\u06CC \u0648\u0627\u0642\u0639\u06CC \u0647\u0633\u062A\u0646\u062F\u061B \u062F\u0627\u0646\u0644\u0648\u062F \u062F\u0642\u06CC\u0642\u0627\u064B \u0647\u0645\u06CC\u0646 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627 \u0631\u0627 \u0645\u06CC\u200C\u0646\u0648\u06CC\u0633\u062F.',
    'ui.toolbar.discard-added': '\u21BA \u062F\u0648\u0631\u0627\u0646\u062F\u0627\u062E\u062A\u0646 \u0633\u0624\u0627\u0644 \u0627\u0641\u0632\u0648\u062F\u0647',
    'ui.toolbar.discard-added-title': '\u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0627\u0641\u0632\u0648\u062F\u0647 \u0631\u0627 \u0628\u0647\u200C\u06A9\u0644\u06CC \u062F\u0648\u0631 \u0628\u06CC\u0646\u062F\u0627\u0632\u06CC\u062F \u2014 \u0647\u0631\u06AF\u0632 \u062F\u0631 \u0641\u0627\u06CC\u0644 .docx \u0646\u0628\u0648\u062F\u0647\u060C \u067E\u0633 \u0628\u0647 \u0641\u0647\u0631\u0633\u062A \u00AB\u0627\u0632 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC \u062D\u0630\u0641\u200C\u0634\u062F\u0647\u00BB \u0646\u0645\u06CC\u200C\u0631\u0648\u062F: \u0645\u062A\u0646\u0634\u060C \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u060C \u067E\u0627\u0633\u062E \u062A\u0627\u06CC\u067E\u200C\u0634\u062F\u0647 \u0648 \u0639\u0644\u0627\u0645\u062A \u062F\u0633\u062A\u06CC\u200C\u0627\u0634 \u0628\u0644\u0627\u0641\u0627\u0635\u0644\u0647\u060C \u0627\u0632 \u0637\u0631\u06CC\u0642 \u06CC\u06A9 \u062A\u062C\u0632\u06CC\u0647\u0654 \u0641\u0648\u0631\u06CC\u060C \u0627\u0632 \u0627\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644 \u0628\u06CC\u0631\u0648\u0646 \u0645\u06CC\u200C\u0631\u0648\u0646\u062F. \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0647\u0645\u06CC\u0646 \u06A9\u0627\u0631 \u0631\u0627 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F.',
    'ui.toolbar.remove': '\u2715 \u062D\u0630\u0641 \u0633\u0624\u0627\u0644',
    'ui.toolbar.remove-title': '\u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0631\u0627 \u0627\u0632 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC \u062D\u0630\u0641 \u06A9\u0646\u06CC\u062F \u2014 \u0627\u0632 \u062E\u0631\u0648\u062C\u06CC\u060C \u0627\u0632 \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u0648 \u0627\u0632 \u0646\u06AF\u0647\u0628\u0627\u0646 \u062F\u0627\u0646\u0644\u0648\u062F \u0645\u062D\u0648 \u0645\u06CC\u200C\u0634\u0648\u062F (\u06CC\u06A9\u06CC \u0633\u0624\u0627\u0644\u0650 \u06A9\u0645\u062A\u0631 \u0628\u0631\u0627\u06CC \u062A\u0639\u06CC\u06CC\u0646)\u060C \u0648 \u0641\u0647\u0631\u0633\u062A \u00AB\u0627\u0632 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC \u062D\u0630\u0641\u200C\u0634\u062F\u0647\u00BB \u0631\u0648\u06CC \u0647\u0645\u06CC\u0646 \u06A9\u0627\u0631\u062A \u0628\u0627 \u06CC\u06A9 \u06A9\u0644\u06CC\u06A9 \u0622\u0646 \u0631\u0627 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A: \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0622\u0646 \u0631\u0627 \u0628\u0627\u0632\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F \u0648 \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F.',
    'ui.toolbar.revert': '\u21BA \u0633\u0624\u0627\u0644',
    'ui.toolbar.revert-title': '\u0647\u0645\u0647\u0654 \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627\u06CC \u062F\u0633\u062A\u06CC \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0631\u0627 \u062F\u0648\u0631 \u0628\u06CC\u0646\u062F\u0627\u0632\u06CC\u062F \u2014 \u0645\u062A\u0646\u060C \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0627\u0641\u0632\u0648\u062F\u0647 \u06CC\u0627 \u062D\u0630\u0641\u200C\u0634\u062F\u0647\u060C \u062A\u0635\u0648\u06CC\u0631\u0647\u0627\u06CC \u0627\u0641\u0632\u0648\u062F\u0647 \u06CC\u0627 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u200C\u0634\u062F\u0647 \u2014 \u0627\u0632 \u0637\u0631\u06CC\u0642 \u06CC\u06A9 \u062A\u062C\u0632\u06CC\u0647\u0654 \u0641\u0648\u0631\u06CC',
    /* V/Round V part 5 (v4e): the marks ladder's edit-bar keys, fa culture
       (PROVISIONAL wording; pure-ASCII escapes like the whole block). */
    'ui.toolbar.marks-label': '\u0646\u0645\u0631\u0647:',
    'ui.toolbar.marks-title':
      '\u0646\u0645\u0631\u0647\u0654 \u0627\u06CC\u0646 \u067E\u0631\u0633\u0686 \u062F\u0631 \u0641\u0627\u06CC\u0644 Moodle \u0627\u0633\u062A \u06A9\u0647 \u062F\u0627\u0646\u0644\u0648\u062F \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u06CC\u06A9 \u0628\u0627\u0632\u0646\u0648\u06CC\u0633\u06CC \u06A9\u0648\u0686\u06A9: \u06CC\u06A9 \u0628\u0627\u0631 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F \u0648 \u0645\u062C\u0645\u0648\u0639 \u06A9\u0627\u0631\u062A\u060C \u0645\u0642\u062F\u0627\u0631 <defaultgrade> \u062F\u0631 \u062E\u0631\u0648\u062C\u06CC \u0648 \u062F\u0627\u0646\u0644\u0648\u062F \u0647\u0645\u0647 \u067E\u06CC\u0631\u0648\u06CC \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F. \u062E\u0627\u0644\u06CC \u0628\u0627\u0634\u062F\u060C \u062A\u0635\u0645\u06CC\u0645 \u0628\u0647 \u0642\u0648\u0627\u0646\u06CC\u0646 \u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC \u0645\u06CC\u200C\u0631\u0633\u062F: \u0639\u0628\u0627\u0631\u062A \u00AB(N marks)\u00BB \u062F\u0631 \u0645\u062A\u0646\u060C \u0633\u067E\u0633 \u0645\u0642\u062F\u0627\u0631 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0646\u0648\u0639 (\u062A\u0646\u0638\u06CC\u0645\u0627\u062A). \u0645\u0627\u0646\u0646\u062F \u0647\u0631 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A\u061B \u0641\u0642\u0637 \u0646\u0645\u0631\u0647 \u062C\u0627\u0628\u062C\u0627 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u0647\u0631\u06AF\u0632 \u0646\u0634\u0627\u0646\u200C\u06AF\u0631\u0647\u0627\u060C \u067E\u0627\u0633\u062E\u200C\u0647\u0627 \u06CC\u0627 \u0645\u062A\u0646 \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F.',
    'ui.toolbar.math-warn': '\u26A0 \u0627\u06CC\u0646 \u0645\u0639\u0627\u062F\u0644\u0647 \u062D\u0631\u0648\u0641\u200C\u0686\u06CC\u0646\u06CC \u0646\u0634\u062F \u2014 \u0628\u0647\u200C\u062C\u0627\u06CC \u0622\u0646 \u062E\u0627\u0645\u0650 LaTeX \u0646\u0634\u0627\u0646 \u062F\u0627\u062F\u0647 \u0634\u062F. (\u0628\u0631 \u067E\u0631\u0648\u0646\u062F\u0647\u0654 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0627\u062B\u0631\u06CC \u0646\u062F\u0627\u0631\u062F: \u0647\u0645\u0627\u0646 LaTeX \u062F\u0631 \u0647\u0631 \u062F\u0648 \u062D\u0627\u0644\u062A \u0635\u0627\u062F\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F.)',
    'ui.editdropped.pasted-picture': '\u062A\u0635\u0648\u06CC\u0631 \u0686\u0633\u0628\u0627\u0646\u062F\u0647\u200C\u0634\u062F\u0647 \u2014 \u062A\u0646\u0647\u0627 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627\u06CC \u062E\u0648\u062F\u0650 \u0622\u0632\u0645\u0648\u0646 \u0642\u0627\u0628\u0644 \u0635\u0627\u062F\u0631\u06A9\u0631\u062F\u0646\u200C\u0627\u0646\u062F',
    'ui.editdropped.unsupported-placeholder': (p) => '\u062C\u0627\u0646\u06AF\u0647\u062F\u0627\u0631 \u062A\u0635\u0648\u06CC\u0631 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC\u200C\u0646\u0634\u062F\u0647 \u0628\u0631\u0627\u06CC ' + p,
    'ui.editdropped.message': (list) => '\u062F\u0631 \u062D\u06CC\u0646 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u062D\u0630\u0641 \u0634\u062F: ' + list,
    'ui.flags.crossref': (id, label) => id + ' \u2190 \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646 \u0628\u0647\u200C\u0639\u0646\u0648\u0627\u0646 ' + label + ' \u0641\u0647\u0631\u0633\u062A \u0634\u062F\u0647',
    'ui.pictures.emf-note': (nm) => '\u0627\u06CC\u0646 \u062A\u0635\u0648\u06CC\u0631 \u062F\u0631 \u0642\u0627\u0644\u0628\u06CC \u0627\u0633\u062A \u06A9\u0647 \u0645\u0631\u0648\u0631\u06AF\u0631\u0647\u0627\u06CC \u0648\u0628 \u0646\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u0646\u062F \u0646\u0645\u0627\u06CC\u0634 \u062F\u0647\u0646\u062F. \u0647\u0645\u06CC\u0646\u200C\u062C\u0627 \u06CC\u06A9 \u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F \u2014 \u06CC\u0627 \u062F\u0631 Word: \u0631\u0627\u0633\u062A\u200C\u06A9\u0644\u06CC\u06A9 \u0631\u0648\u06CC \u062A\u0635\u0648\u06CC\u0631 \u2192 Save as picture \u2192 PNG\u060C \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u0634 \u06A9\u0646\u06CC\u062F\u060C \u0633\u067E\u0633 \u0641\u0627\u06CC\u0644 \u0631\u0627 \u062F\u0648\u0628\u0627\u0631\u0647 \u0631\u0647\u0627 \u06A9\u0646\u06CC\u062F. (\u062A\u0635\u0648\u06CC\u0631: ' + nm + ')',
    'ui.student.pictnote': (nm) => '[\u062A\u0635\u0648\u06CC\u0631 \u00AB' + nm + '\u00BB \u062F\u0631 \u0627\u06CC\u0646 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0642\u0627\u0628\u0644 \u0646\u0645\u0627\u06CC\u0634 \u0646\u06CC\u0633\u062A]',
    'ui.student.banner': '\u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u2014 \u0622\u0646\u0686\u0647 \u062F\u0627\u0646\u0634\u062C\u0648 \u062F\u0631 Moodle \u0645\u06CC\u200C\u0628\u06CC\u0646\u062F. \u067E\u0627\u0633\u062E\u200C\u0647\u0627\u06CC \u0635\u062D\u06CC\u062D \u0648 \u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u0645\u0624\u0644\u0641 \u0647\u0631\u06AF\u0632 \u062F\u0631 \u0627\u06CC\u0646 \u0635\u0641\u062D\u0647 \u0646\u0634\u0627\u0646 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F.',
    'ui.student.shuffle': 'Moodle \u062A\u0631\u062A\u06CC\u0628 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0647\u0631 \u0633\u0624\u0627\u0644 \u0631\u0627 \u0628\u0647\u200C\u0647\u0645 \u0645\u06CC\u200C\u0631\u06CC\u0632\u062F \u2014 \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0647\u0631 \u062F\u0627\u0646\u0634\u062C\u0648 \u0622\u0646\u200C\u0647\u0627 \u0631\u0627 \u0628\u0627 \u062A\u0631\u062A\u06CC\u0628\u06CC \u0645\u062A\u0641\u0627\u0648\u062A \u0628\u0628\u06CC\u0646\u062F.',
    'ui.student.essay-note': '\u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u067E\u0627\u0633\u062E \u062E\u0648\u062F \u0631\u0627 \u062F\u0631 Moodle \u062A\u0627\u06CC\u067E \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F.',
    'ui.student.essay-placeholder': '\u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u067E\u0627\u0633\u062E \u062E\u0648\u062F \u0631\u0627 \u062F\u0631 Moodle \u062A\u0627\u06CC\u067E \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F',
    'ui.equation.stem': '\u0645\u0639\u0627\u062F\u0644\u0647: ',
    'ui.equation.options': '\u0645\u0639\u0627\u062F\u0644\u0647 (\u062F\u0631 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627): ',
    'ui.equation.grader': '\u0645\u0639\u0627\u062F\u0644\u0647 (\u062F\u0631 \u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u062A\u0635\u062D\u06CC\u062D): ',
    'ui.equation.ellipsis': '\u2026',
    'ui.equation.more-tail': (n) => ' (+' + n + ' \u0645\u0648\u0631\u062F \u062F\u06CC\u06AF\u0631)',
    'ui.audit.removed': (label) => label + ' \u2014 \u062D\u0630\u0641 \u0634\u062F',
    'ui.audit.added': '\u0627\u0641\u0632\u0648\u062F\u0647 \u0634\u062F',
    'ui.audit.question-text': '\u0645\u062A\u0646 \u0633\u0624\u0627\u0644',
    'ui.audit.typed-answer': '\u067E\u0627\u0633\u062E \u062A\u0627\u06CC\u067E\u200C\u0634\u062F\u0647',
    'ui.audit.marking-notes': '\u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u062A\u0635\u062D\u06CC\u062D',
    'ui.audit.option': (j) => '\u06AF\u0632\u06CC\u0646\u0647 ' + j,
    'ui.audit.option-deleted': (j) => '\u06AF\u0632\u06CC\u0646\u0647 ' + j + ' \u062D\u0630\u0641 \u0634\u062F',
    'ui.audit.options-added': (n) => n + ' \u06AF\u0632\u06CC\u0646\u0647 \u0627\u0641\u0632\u0648\u062F\u0647 \u0634\u062F',
    'ui.audit.manual-marks': (j) => '\u0639\u0644\u0627\u0645\u062A \u062F\u0633\u062A\u06CC: \u06AF\u0632\u06CC\u0646\u0647 ' + j,
    /* v4e: the ladder's top rung joins the export audit, fa culture
       (PROVISIONAL). */
    'ui.audit.marks': (n) => '\u0646\u0645\u0631\u0647: ' + n,
    'ui.audit.picture-added': (nm) => '\u062A\u0635\u0648\u06CC\u0631 \u0627\u0641\u0632\u0648\u062F\u0647 \u0634\u062F: ' + nm,
    'ui.audit.picture-replaced': (nm) => '\u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0634\u062F: ' + nm,
    'ui.audit.moved': (pos) => '\u0628\u0647 \u062C\u0627\u06CC\u06AF\u0627\u0647 ' + pos + ' \u0645\u0646\u062A\u0642\u0644 \u0634\u062F',
    'ui.audit.entry': (label, rest) => label + ' ' + rest,
    /* B/auditfaq (9 Dec 2026): the audit panel taxonomy family - the
       five fixed categories in their fixed order (the cat labels ride
       the filter options; the count fns render the chip heads + the
       at-a-glance census line, Western digits in every culture), plus
       the paper-level flag-row label. The locale-neutral joiner stays
       code-side. */
    'ui.audit.cat.parse': '\u0647\u0634\u062F\u0627\u0631\u0647\u0627\u06CC \u062A\u062C\u0632\u06CC\u0647',
    'ui.audit.cat.dropped': '\u0633\u0637\u0631\u0647\u0627\u06CC \u062D\u0630\u0641\u200C\u0634\u062F\u0647',
    'ui.audit.cat.flags': '\u0646\u0634\u0627\u0646\u200C\u0647\u0627',
    'ui.audit.cat.grading': '\u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC',
    'ui.audit.cat.source': '\u0648\u06CC\u0631\u0627\u06CC\u0634\u06AF\u0631 \u0645\u0646\u0628\u0639',
    'ui.audit.paperflag': '\u06A9\u0644\u0650 \u0622\u0632\u0645\u0648\u0646',
    'ui.audit.count.parse': (n) => '\u062A\u062C\u0632\u06CC\u0647: ' + n,
    'ui.audit.count.dropped': (n) => '\u062D\u0630\u0641\u200C\u0634\u062F\u0647: ' + n,
    'ui.audit.count.flags': (n) => '\u0646\u0634\u0627\u0646\u200C\u0647\u0627: ' + n,
    'ui.audit.count.grading': (n) => '\u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC: ' + n,
    'ui.audit.count.source': (n) => '\u0645\u0646\u0628\u0639: ' + n,
    'ui.echo.defaults': '\u062A\u0646\u0638\u06CC\u0645\u200C\u0647\u0627\u06CC \u0628\u0647\u200C\u06A9\u0627\u0631\u0631\u0641\u062A\u0647: \u067E\u06CC\u0634\u200C\u0641\u0631\u0636\u200C\u0647\u0627 (\u0645\u0633\u06CC\u0631 \u0628\u062F\u0648\u0646 \u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC).',
    'ui.echo.changed': '\u062A\u0646\u0638\u06CC\u0645\u200C\u0647\u0627\u06CC \u0628\u0647\u200C\u06A9\u0627\u0631\u0631\u0641\u062A\u0647 (\u0645\u062A\u0641\u0627\u0648\u062A \u0627\u0632 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636\u200C\u0647\u0627): ',
    'ui.echo.segment': (l, v) => l + ' = ' + v,
    'ui.echo.mode-per-file': '\u06CC\u06A9 \u0641\u0627\u06CC\u0644 Moodle XML \u0628\u0631\u0627\u06CC \u0647\u0631 \u0622\u0632\u0645\u0648\u0646',
    'ui.echo.mode-combined': '\u06CC\u06A9 \u0641\u0627\u06CC\u0644 Moodle XML \u062A\u0631\u06A9\u06CC\u0628\u06CC \u0628\u0631\u0627\u06CC \u0647\u0645\u0647\u0654 \u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627\u06CC \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC\u200C\u0634\u062F\u0647',
    'ui.echo.math-typeset': '\u0645\u0639\u0627\u062F\u0644\u0647\u200C\u0647\u0627\u06CC \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u062D\u0631\u0648\u0641\u200C\u0686\u06CC\u0646\u06CC\u200C\u0634\u062F\u0647 (\u0646\u0645\u0627\u06CC\u0634 KaTeX \u2014 \u0628\u0631 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0627\u062B\u0631\u06CC \u0646\u062F\u0627\u0631\u062F)',
    'ui.echo.math-raw': '\u0645\u0639\u0627\u062F\u0644\u0647\u200C\u0647\u0627\u06CC \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062E\u0627\u0645 LaTeX (\u067E\u0631\u0648\u0646\u062F\u0647\u0654 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0631 \u0647\u0631 \u062F\u0648 \u062D\u0627\u0644\u062A \u0628\u0627\u06CC\u062A\u200C\u0628\u0647\u200C\u0628\u0627\u06CC\u062A \u06CC\u06A9\u0633\u0627\u0646 \u0627\u0633\u062A)',
    'ui.echo.embed-self': 'XML \u062E\u0631\u0648\u062C\u06CC \u062E\u0648\u062F\u06A9\u0641\u0627\u0633\u062A (\u0647\u0631 \u062A\u0635\u0648\u06CC\u0631 \u0627\u0631\u062C\u0627\u0639\u200C\u0634\u062F\u0647 \u0628\u0647\u200C\u0635\u0648\u0631\u062A base64 \u062F\u0631\u0648\u0646 moodle.xml \u062C\u0627\u0633\u0627\u0632\u06CC \u0645\u06CC\u200C\u0634\u0648\u062F)',
    'ui.echo.embed-refs': 'XML \u062E\u0631\u0648\u062C\u06CC \u0641\u0642\u0637 \u0628\u0647 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u0627\u0631\u062C\u0627\u0639 \u0645\u06CC\u200C\u062F\u0647\u062F (@@PLUGINFILE@@) \u2014 \u0647\u06CC\u0686 \u0628\u0627\u06CC\u062A \u062A\u0635\u0648\u06CC\u0631\u06CC \u062F\u0631\u0648\u0646 XML \u0646\u06CC\u0633\u062A',
    'ui.echo.zip-on': '\u0647\u0645\u0686\u0646\u06CC\u0646 \u0628\u0633\u062A\u0647\u0654 ZIP \u0628\u0631\u0627\u06CC \u062F\u0627\u0646\u0644\u0648\u062F (moodle.xml + \u0641\u0627\u06CC\u0644 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u2014 \u0622\u0631\u0634\u06CC\u0648 \u0627\u0636\u0627\u0641\u06CC)',
    'ui.echo.zip-off': '\u0628\u062F\u0648\u0646 \u0628\u0633\u062A\u0647\u0654 ZIP (\u062A\u0646\u0647\u0627 \u0686\u06CC\u0632\u06CC \u06A9\u0647 \u062F\u0627\u0646\u0644\u0648\u062F \u0645\u06CC\u200C\u0634\u0648\u062F \u0647\u0645\u0627\u0646 moodle.xml \u0627\u0633\u062A)',
    /* V/Round V part 2 (v4): the app bar's bar-item labels - PROVISIONAL fa
       wording (the house fa pass polishes it). */
    'ui.settings.label': '\u062A\u0646\u0638\u06CC\u0645\u0627\u062A',
    'ui.donate.label': '\u062D\u0645\u0627\u06CC\u062A',
    'ui.settings.summary': '\u2699 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u2014 \u0627\u06CC\u0646 \u0645\u0628\u062F\u0644 \u0686\u06AF\u0648\u0646\u0647 \u067E\u0627\u0633\u062E\u200C\u0647\u0627 \u0631\u0627 \u0645\u06CC\u200C\u062E\u0648\u0627\u0646\u062F \u0648 \u0641\u0627\u06CC\u0644 \u0631\u0627 \u0645\u06CC\u200C\u0633\u0627\u0632\u062F',
    'ui.settings.chip-customised': (n) => '\u00B7 \u0633\u0641\u0627\u0631\u0634\u06CC\u200C\u0634\u062F\u0647 (' + n + ' \u062A\u0641\u0627\u0648\u062A \u0628\u0627 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636\u200C\u0647\u0627)',
    'ui.settings.chip-defaults': '\u00B7 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636\u200C\u0647\u0627',
    'ui.settings.swatch-chip': (hex, name) => hex + ' \u2014 ' + name,
    'ui.settings.part-marking': '\u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0686\u06AF\u0648\u0646\u0647 \u067E\u0627\u0633\u062E\u200C\u0647\u0627\u06CC \u0635\u062D\u06CC\u062D \u0631\u0627 \u0639\u0644\u0627\u0645\u062A \u0645\u06CC\u200C\u0632\u0646\u062F',
    'ui.settings.detectWordingMarker-label': '\u0646\u0634\u0627\u0646\u06AF\u0631\u0647\u0627\u06CC \u0639\u0628\u0627\u0631\u062A\u06CC',
    'ui.settings.detectWordingMarker-hint': '\u0639\u0628\u0627\u0631\u062A\u06CC \u0645\u0627\u0646\u0646\u062F \u00AB(correct answer)\u00BB \u062F\u0631\u0648\u0646 \u06AF\u0632\u06CC\u0646\u0647 \u0646\u0648\u0634\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F. \u0627\u06CC\u0646 \u0639\u0628\u0627\u0631\u062A \u0627\u0632 \u0646\u0633\u062E\u0647\u0654 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC\u200C\u0634\u062F\u0647 \u062D\u0630\u0641 \u0645\u06CC\u200C\u0634\u0648\u062F.',
    'ui.settings.detectHighlight-label': '\u0647\u0627\u06CC\u0644\u0627\u06CC\u062A',
    'ui.settings.detectHighlight-hint': '\u0631\u0646\u06AF\u06CC \u062F\u0631 \u067E\u0634\u062A \u0645\u062A\u0646 \u06AF\u0632\u06CC\u0646\u0647 \u2014 \u0631\u0627\u06CC\u062C\u200C\u062A\u0631\u06CC\u0646 \u0634\u06CC\u0648\u0647\u0654 \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u067E\u0627\u0633\u062E \u062F\u0631 \u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627.',
    'ui.settings.highlightAnyColour-label': '\u0647\u0631 \u0631\u0646\u06AF \u0647\u0627\u06CC\u0644\u0627\u06CC\u062A\u06CC \u0628\u0647 \u062D\u0633\u0627\u0628 \u0645\u06CC\u200C\u0622\u06CC\u062F',
    'ui.settings.highlightAnyColour-hint': '\u0631\u0648\u0634\u0646 \u0628\u06AF\u0630\u0627\u0631\u06CC\u062F \u0645\u06AF\u0631 \u0622\u0646\u200C\u06A9\u0647 \u0622\u0632\u0645\u0648\u0646 \u0686\u06CC\u0632\u0647\u0627\u06CC \u062F\u06CC\u06AF\u0631\u06CC \u0631\u0627 \u0647\u0645 \u0647\u0627\u06CC\u0644\u0627\u06CC\u062A \u06A9\u0646\u062F (\u0645\u0637\u0627\u0644\u0639\u0647\u200C\u0647\u0627\u06CC \u0645\u0648\u0631\u062F\u06CC\u060C \u062A\u0639\u0631\u06CC\u0641\u200C\u0647\u0627). \u0628\u0631\u0627\u06CC \u0627\u0646\u062A\u062E\u0627\u0628 \u0631\u0646\u06AF\u200C\u0647\u0627 \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646\u060C \u062E\u0627\u0645\u0648\u0634 \u06A9\u0646\u06CC\u062F.',
    'ui.settings.highlightColours-chips-label': '\u0641\u0642\u0637 \u0627\u06CC\u0646 \u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0647\u0627\u06CC\u0644\u0627\u06CC\u062A \u0628\u0647 \u062D\u0633\u0627\u0628 \u0628\u06CC\u0627\u06CC\u0646\u062F:',
    'ui.settings.highlightColours-chips-hint': '\u0628\u0647\u200C\u06A9\u0627\u0631 \u0645\u06CC\u200C\u0622\u06CC\u062F \u0648\u0642\u062A\u06CC \u00AB\u0647\u0631 \u0631\u0646\u06AF\u00BB \u062E\u0627\u0645\u0648\u0634 \u0627\u0633\u062A.',
    'ui.settings.detectShading-label': '\u067E\u0633\u200C\u0632\u0645\u06CC\u0646\u0647\u0654 \u067E\u0631\u0634\u062F\u0647 \u062F\u0631 \u067E\u0634\u062A \u06CC\u06A9 \u0633\u0637\u0631 \u06A9\u0627\u0645\u0644',
    'ui.settings.detectShading-hint': '\u0646\u0648\u0627\u0631 \u0631\u0646\u06AF\u06CC \u062F\u0631 \u0639\u0631\u0636 \u06AF\u0632\u06CC\u0646\u0647 (\u067E\u06CC\u0634\u200C\u0641\u0631\u0636: \u0632\u0631\u062F).',
    'ui.settings.shadingFills-chips-label': '\u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u067E\u0633\u200C\u0632\u0645\u06CC\u0646\u0647 \u06A9\u0647 \u0628\u0647 \u062D\u0633\u0627\u0628 \u0645\u06CC\u200C\u0622\u06CC\u0646\u062F:',
    'ui.settings.detectRedFlags-label': '\u0645\u062A\u0646 \u0631\u0646\u06AF\u06CC',
    'ui.settings.detectRedFlags-hint': '\u062E\u0648\u062F\u0650 \u0645\u062A\u0646 \u06AF\u0632\u06CC\u0646\u0647 \u0631\u0646\u06AF\u06CC \u0627\u0633\u062A (\u067E\u06CC\u0634\u200C\u0641\u0631\u0636: \u0642\u0631\u0645\u0632). \u0645\u062A\u0646 \u0642\u0631\u0645\u0632 \u0647\u0645\u06CC\u0634\u0647 \u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647\u0654 \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u062A\u0634\u0631\u06CC\u062D\u06CC \u0631\u0627 \u0647\u0645 \u067E\u06CC\u062F\u0627 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'ui.settings.textColourValues-chips-label': '\u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0645\u062A\u0646\u06CC \u06A9\u0647 \u0628\u0647 \u062D\u0633\u0627\u0628 \u0645\u06CC\u200C\u0622\u06CC\u0646\u062F:',
    'ui.settings.detectUnderline-label': '\u0645\u062A\u0646 \u06AF\u0632\u06CC\u0646\u0647 \u0632\u06CC\u0631\u062E\u0637\u200C\u062F\u0627\u0631',
    'ui.settings.detectUnderline-hint': '\u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u062E\u0627\u0645\u0648\u0634 \u2014 \u0628\u0639\u0636\u06CC \u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627 \u0686\u06CC\u0632\u0647\u0627\u06CC \u062F\u06CC\u06AF\u0631\u06CC \u0631\u0627 \u0647\u0645 \u0632\u06CC\u0631\u062E\u0637 \u0645\u06CC\u200C\u06A9\u0634\u0646\u062F.',
    'ui.settings.detectAnswerKey-label': '\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u062F\u0631 \u0627\u0646\u062A\u0647\u0627\u06CC \u0622\u0632\u0645\u0648\u0646',
    'ui.settings.detectAnswerKey-hint': '\u0628\u062E\u0634\u06CC \u0627\u0632 \u0622\u0632\u0645\u0648\u0646 \u067E\u0627\u0633\u062E\u200C\u0647\u0627 \u0631\u0627 \u0641\u0647\u0631\u0633\u062A \u0645\u06CC\u200C\u06A9\u0646\u062F (\u00ABA1: B\u00BB\u060C \u00AB1. B\u00BB). \u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u0628\u0631 \u0647\u0645\u0647\u0654 \u0634\u06CC\u0648\u0647\u200C\u0647\u0627\u06CC \u0628\u0627\u0644\u0627 \u0627\u0648\u0644\u0648\u06CC\u062A \u062F\u0627\u0631\u062F.',
    /* V/Round V part 5 (v4e, 5 Dec): the marks-ladder quartet, fa culture
       (PROVISIONAL wording, pure-ASCII escapes like the whole block) - the
       two text-run toggles, then the two per-type defaults, ladder order. */
    'ui.settings.marksFromTextMcq-label': '\u0646\u0645\u0631\u0647\u200C\u0647\u0627\u06CC MCQ \u0631\u0627 \u0627\u0632 \u0645\u062A\u0646 \u0633\u0648\u0627\u0644 \u0628\u06AF\u06CC\u0631\u06CC\u062F',
    'ui.settings.marksFromTextMcq-hint': '\u062E\u0627\u0645\u0648\u0634 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u2014 \u0647\u0631 MCQ\u060C \u0645\u062B\u0644 \u0642\u0628\u0644\u060C \u0628\u0627 \u0645\u0642\u062F\u0627\u0631 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0646\u0648\u0639 \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646. \u0631\u0648\u0634\u0646: \u062F\u0633\u062A\u200C\u06A9\u0645 \u06CC\u06A9 \u0639\u0628\u0627\u0631\u062A \u00AB(N marks)\u00BB \u062F\u0631 \u0645\u062A\u0646 \u06CC\u0639\u0646\u06CC \u0645\u062C\u0645\u0648\u0639\u0650 \u0647\u0645\u0627\u0646 \u0639\u0628\u0627\u0631\u062A\u200C\u0647\u0627\u061B \u0628\u062F\u0648\u0646 \u0622\u0646\u060C \u0645\u0642\u062F\u0627\u0631 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u067E\u0627\u06CC\u06CC\u0646. \u0646\u0645\u0631\u0647\u200C\u0627\u06CC \u06A9\u0647 \u0631\u0648\u06CC \u062E\u0648\u062F\u0650 \u0633\u0648\u0627\u0644 \u062A\u0627\u06CC\u067E \u0634\u0648\u062F (\u0646\u0648\u0627\u0631 \u0648\u06CC\u0631\u0627\u06CC\u0634) \u0647\u0645\u06CC\u0634\u0647 \u0645\u06CC\u200C\u0628\u0631\u062F.',
    'ui.settings.marksFromTextSaq-label': '\u0646\u0645\u0631\u0647\u200C\u0647\u0627\u06CC \u0633\u0648\u0627\u0644\u0627\u062A \u062A\u0634\u0631\u06CC\u062D\u06CC \u0631\u0627 \u0627\u0632 \u0645\u062A\u0646 \u0628\u06AF\u06CC\u0631\u06CC\u062F',
    'ui.settings.marksFromTextSaq-hint': '\u0631\u0648\u0634\u0646 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u2014 \u0639\u0628\u0627\u0631\u062A\u200C\u0647\u0627\u06CC \u00AB(N marks)\u00BB \u062F\u0631 \u0645\u062A\u0646 \u0633\u0648\u0627\u0644 \u0646\u0645\u0631\u0647 \u0631\u0627 \u062A\u0639\u06CC\u06CC\u0646 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F (\u0631\u0641\u062A\u0627\u0631 \u0647\u0645\u06CC\u0634\u06AF\u06CC: \u0627\u0648\u0644 \u0645\u062A\u0646). \u062E\u0627\u0645\u0648\u0634: \u0645\u0642\u062F\u0627\u0631 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0646\u0648\u0639 \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646\u060C \u0645\u06AF\u0631 \u0646\u0645\u0631\u0647\u200C\u0627\u06CC \u0631\u0648\u06CC \u062E\u0648\u062F\u0650 \u0633\u0648\u0627\u0644 \u062A\u0627\u06CC\u067E \u0634\u062F\u0647 \u0628\u0627\u0634\u062F (\u0646\u0648\u0627\u0631 \u0648\u06CC\u0631\u0627\u06CC\u0634).',
    'ui.settings.marksMcqDefault-label': '\u0646\u0645\u0631\u0647\u0654 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0647\u0631 \u0633\u0648\u0627\u0644 MCQ:',
    'ui.settings.marksMcqDefault-hint': '\u0648\u0642\u062A\u06CC \u0642\u0627\u0646\u0648\u0646 \u0645\u062A\u0646\u06CC \u0628\u0627\u0644\u0627 \u062E\u0627\u0645\u0648\u0634 \u0627\u0633\u062A\u060C \u06CC\u0627 \u0645\u062A\u0646 MCQ \u0639\u0628\u0627\u0631\u062A \u00AB(N marks)\u00BB \u0646\u062F\u0627\u0631\u062F \u0648 \u0646\u0645\u0631\u0647\u200C\u0627\u06CC \u0631\u0648\u06CC \u062E\u0648\u062F\u0650 \u0633\u0648\u0627\u0644 \u062A\u0627\u06CC\u067E \u0646\u0634\u062F\u0647. \u067E\u06CC\u0634\u200C\u0641\u0631\u0636: 1 (\u0646\u0645\u0631\u0647\u0654 \u0627\u0645\u0631\u0648\u0632 Moodle).',
    'ui.settings.marksSaqDefault-label': '\u0646\u0645\u0631\u0647\u0654 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0647\u0631 \u0633\u0648\u0627\u0644 \u062A\u0634\u0631\u06CC\u062D\u06CC:',
    'ui.settings.marksSaqDefault-hint': '\u0641\u0642\u0637 \u0648\u0642\u062A\u06CC \u0642\u0627\u0646\u0648\u0646 \u0645\u062A\u0646\u06CC \u0628\u0627\u0644\u0627 \u062E\u0627\u0645\u0648\u0634 \u0627\u0633\u062A \u0648 \u0645\u062A\u0646 \u062A\u0634\u0631\u06CC\u062D\u06CC \u0646\u0645\u0631\u0647\u200C\u0627\u06CC \u0646\u0645\u06CC\u200C\u06AF\u0648\u06CC\u062F. \u067E\u06CC\u0634\u200C\u0641\u0631\u0636: 0.',
    'ui.settings.advMarking-wordingMarkers-label': '\u0639\u0628\u0627\u0631\u062A\u200C\u0647\u0627\u06CC \u0646\u0634\u0627\u0646\u06AF\u0631\u06CC \u06A9\u0647 \u062C\u0633\u062A\u062C\u0648 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F (\u062C\u062F\u0627 \u0634\u062F\u0647 \u0628\u0627 \u06A9\u0627\u0645\u0627)',
    'ui.settings.advMarking-wordingMarkers-hint': '\u062A\u0637\u0628\u06CC\u0642 \u062F\u0631 \u0633\u0637\u062D \u0639\u0628\u0627\u0631\u062A\u060C \u0628\u062F\u0648\u0646 \u062D\u0633\u0627\u0633\u06CC\u062A \u0628\u0647 \u0628\u0632\u0631\u06AF\u06CC \u0648 \u06A9\u0648\u0686\u06A9\u06CC \u062D\u0631\u0648\u0641. \u067E\u06CC\u0634\u200C\u0641\u0631\u0636: (correct answer)',
    'ui.settings.advMarking-highlightColours-label': '\u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0647\u0627\u06CC\u0644\u0627\u06CC\u062A \u06A9\u0647 \u0628\u0647 \u062D\u0633\u0627\u0628 \u0645\u06CC\u200C\u0622\u06CC\u0646\u062F (\u062C\u062F\u0627 \u0634\u062F\u0647 \u0628\u0627 \u06A9\u0627\u0645\u0627)',
    'ui.settings.advMarking-highlightColours-hint': '\u0646\u0627\u0645\u200C\u0647\u0627\u06CC \u0631\u0646\u06AF\u06CC \u0627\u0646\u06AF\u0644\u06CC\u0633\u06CC (yellow, green\u2026). \u0641\u0642\u0637 \u0648\u0642\u062A\u06CC \u00AB\u0647\u0631 \u0631\u0646\u06AF\u00BB \u062E\u0627\u0645\u0648\u0634 \u0627\u0633\u062A \u0628\u0647\u200C\u06A9\u0627\u0631 \u0645\u06CC\u200C\u0631\u0648\u0646\u062F.',
    'ui.settings.advMarking-shadingFills-label': '\u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u067E\u0633\u200C\u0632\u0645\u06CC\u0646\u0647 \u06A9\u0647 \u0628\u0647 \u062D\u0633\u0627\u0628 \u0645\u06CC\u200C\u0622\u06CC\u0646\u062F (\u0647\u06AF\u0632\u060C \u062C\u062F\u0627 \u0634\u062F\u0647 \u0628\u0627 \u06A9\u0627\u0645\u0627)',
    'ui.settings.advMarking-shadingFills-hint': '\u067E\u06CC\u0634\u200C\u0641\u0631\u0636: FFFF00 (\u0632\u0631\u062F)',
    'ui.settings.advMarking-textColourValues-label': '\u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0645\u062A\u0646 \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC (\u0647\u06AF\u0632\u060C \u062C\u062F\u0627 \u0634\u062F\u0647 \u0628\u0627 \u06A9\u0627\u0645\u0627)',
    'ui.settings.advMarking-textColourValues-hint': '\u067E\u06CC\u0634\u200C\u0641\u0631\u0636: FF0000 (\u0642\u0631\u0645\u0632)',
    'ui.settings.advMarking-answerKeyHeadings-label': '\u0639\u0646\u0648\u0627\u0646\u200C\u0647\u0627\u06CC\u06CC \u06A9\u0647 \u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E \u0631\u0627 \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F (\u062C\u062F\u0627 \u0634\u062F\u0647 \u0628\u0627 \u06A9\u0627\u0645\u0627)',
    'ui.settings.advMarking-answerKeyHeadings-hint': '\u067E\u06CC\u0634\u200C\u0641\u0631\u0636\u200C\u0647\u0627: Answer Key\u060C Answers\u060C Solutions',
    'ui.settings.advMarking-answerKeyEntryPatterns-label': '\u0627\u0644\u06AF\u0648\u0647\u0627\u06CC \u0633\u0641\u0627\u0631\u0634\u06CC \u0645\u062F\u062E\u0644 \u06A9\u0644\u06CC\u062F (\u062F\u0631 \u0647\u0631 \u0633\u0637\u0631 \u06CC\u06A9 \u0639\u0628\u0627\u0631\u062A \u0628\u0627\u0642\u0627\u0639\u062F\u0647)',
    'ui.settings.advMarking-answerKeyEntryPatterns-hint': '\u06AF\u0631\u0648\u0647 1 = \u0634\u0645\u0627\u0631\u0647\u0654 \u0633\u0624\u0627\u0644\u060C \u06AF\u0631\u0648\u0647 2 = \u062D\u0631\u0648\u0641 \u067E\u0627\u0633\u062E \u2014 \u0645\u062B\u0644\u0627\u064B ^Q\\s*(\\d+)\\s*->\\s*([A-E])$',
    'ui.settings.advMarking-extraAnswerLabels-label': '\u0639\u0628\u0627\u0631\u062A\u200C\u0647\u0627\u06CC \u0628\u06CC\u0634\u062A\u0631 \u06A9\u0647 \u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647\u0654 \u0633\u0624\u0627\u0644 \u062A\u0634\u0631\u06CC\u062D\u06CC \u0631\u0627 \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F (\u062F\u0631 \u0647\u0631 \u0633\u0637\u0631 \u06CC\u06A9\u06CC)',
    'ui.settings.advMarking-extraAnswerLabels-hint': '\u067E\u06CC\u0634\u200C\u0641\u0631\u0636\u200C\u0647\u0627\u06CC \u062A\u0648\u06A9\u0627\u0631: \u00ABIndicative answer(s)\u00BB / \u00ABAnswer:\u00BB',
    'ui.settings.advMarking-stopPhrases-label': '\u062A\u0628\u062F\u06CC\u0644 \u062F\u0631 \u0627\u06CC\u0646 \u0633\u0637\u0631\u0647\u0627\u06CC \u06A9\u0627\u0645\u0644 \u0645\u062A\u0648\u0642\u0641 \u0634\u0648\u062F (\u062F\u0631 \u0647\u0631 \u0633\u0637\u0631 \u06CC\u06A9 \u0639\u0628\u0627\u0631\u062A)',
    'ui.settings.advMarking-stopPhrases-hint': '\u0647\u0631\u0686\u0647 \u0628\u0639\u062F \u0627\u0632 \u0633\u0637\u0631 \u0645\u0637\u0627\u0628\u0642 \u0628\u06CC\u0627\u06CC\u062F \u06A9\u0646\u0627\u0631 \u06AF\u0630\u0627\u0634\u062A\u0647 \u0648 \u062F\u0631 \u06A9\u0627\u0631\u062A \u0641\u0647\u0631\u0633\u062A \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u0645\u062B\u0644\u0627\u064B \u06CC\u06A9 \u0628\u062E\u0634 \u062A\u0645\u0631\u06CC\u0646\u06CC \u06CC\u0627 \u06AF\u0641\u062A\u200C\u0648\u06AF\u0648 \u062F\u0631\u0628\u0627\u0631\u0647\u0654 \u067E\u0627\u0633\u062E\u200C\u0647\u0627.',
    'ui.settings.part-conversion': '\u062A\u0628\u062F\u06CC\u0644\u060C \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0648 \u062F\u0627\u0646\u0644\u0648\u062F',
    'ui.settings.convertEquations-label': '\u062A\u0628\u062F\u06CC\u0644 \u0645\u0639\u0627\u062F\u0644\u0647\u200C\u0647\u0627 \u0628\u0647 LaTeX ($$\u2026$$)',
    'ui.settings.convertEquations-hint': '\u0628\u0627 \u0646\u0645\u0627\u06CC\u0634 \u0631\u06CC\u0627\u0636\u06CC Moodle \u0647\u0645\u200C\u062E\u0648\u0627\u0646 \u0627\u0633\u062A. \u062A\u0646\u0638\u06CC\u0645 \u00AB\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0631\u06CC\u0627\u0636\u06CC\u00BB \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646 \u062A\u0639\u06CC\u06CC\u0646 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0645\u0639\u0627\u062F\u0644\u0647\u200C\u0647\u0627 \u062F\u0631 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0686\u06AF\u0648\u0646\u0647 \u062F\u06CC\u062F\u0647 \u0634\u0648\u0646\u062F \u2014 \u062D\u0631\u0648\u0641\u200C\u0686\u06CC\u0646\u06CC\u200C\u0634\u062F\u0647 \u06CC\u0627 \u062E\u0627\u0645\u061B \u067E\u0631\u0648\u0646\u062F\u0647\u0654 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0631 \u0647\u0631 \u062F\u0648 \u062D\u0627\u0644\u062A \u06CC\u06A9\u0633\u0627\u0646 \u0627\u0633\u062A.',
    'ui.settings.mathView-label': '\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0631\u06CC\u0627\u0636\u06CC:',
    'ui.settings.mathView-typeset': '\u062D\u0631\u0648\u0641\u200C\u0686\u06CC\u0646\u06CC\u200C\u0634\u062F\u0647 \u2014 \u06A9\u0633\u0631\u0647\u0627\u06CC \u0686\u0646\u062F\u0637\u0628\u0642\u0647 \u0648 \u0639\u0645\u0644\u06AF\u0631\u0647\u0627\u06CC \u0628\u0632\u0631\u06AF (\u0622\u0646\u0686\u0647 \u062F\u0627\u0646\u0634\u062C\u0648 \u0628\u0627\u06CC\u062F \u0628\u0628\u06CC\u0646\u062F)',
    'ui.settings.mathView-raw': '\u062E\u0627\u0645 LaTeX ($$\u2026$$) \u2014 \u0628\u0627\u0632\u062A\u0627\u0628 \u062F\u0642\u06CC\u0642 \u0648 \u0628\u0627\u06CC\u062A\u200C\u0628\u0647\u200C\u0628\u0627\u06CC\u062A \u067E\u0631\u0648\u0646\u062F\u0647\u0654 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC',
    /* equs (Round A, 8 Dec 2026): the mathView affordance \u2014 one hint line
       beside the radio (the naive-user law), the en twin translated. */
    'ui.settings.mathView-hint':
      '\u0686\u06AF\u0648\u0646\u0647 \u0641\u0631\u0645\u0648\u0644\u200C\u0647\u0627 \u062F\u0631 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0648 \u0648\u06CC\u0631\u0627\u06CC\u0634\u06AF\u0631 \u062F\u06CC\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F \u2014 \u062D\u0627\u0644\u062A \u062D\u0631\u0648\u0641\u200C\u0686\u06CC\u0646\u06CC\u200C\u0634\u062F\u0647 \u0647\u0631 \u0645\u0639\u0627\u062F\u0644\u0647 \u0631\u0627 \u0645\u0627\u0646\u0646\u062F \u062F\u06CC\u062F \u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u0645\u06CC\u200C\u06A9\u0634\u062F\u061B \u062D\u0627\u0644\u062A \u062E\u0627\u0645 \u0647\u0645\u0627\u0646 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627 \u062F\u0642\u06CC\u0642 \u0645\u0646\u0628\u0639 $$\u2026$$ (\u0648 \\( \u2026 \\)) \u0631\u0627 \u0646\u0645\u0627\u06CC\u0634 \u0645\u06CC\u200C\u062F\u0647\u062F. \u067E\u0631\u0648\u0646\u062F\u0647\u0654 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0631 \u0647\u0631 \u062F\u0648 \u062D\u0627\u0644\u062A \u06CC\u06A9\u0633\u0627\u0646 \u0627\u0633\u062A\u061B Moodle \u0641\u0631\u0645\u0648\u0644\u200C\u0647\u0627\u06CC \u0646\u0647\u0627\u06CC\u06CC \u0631\u0627 \u067E\u0633 \u0627\u0632 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0646\u0645\u0627\u06CC\u0634 \u0645\u06CC\u200C\u062F\u0647\u062F.',
    'ui.settings.allCapsCueWords-label': '\u062F\u0631\u0634\u062A\u200C\u06A9\u0631\u062F\u0646 \u0648\u0627\u0698\u0647\u200C\u0647\u0627\u06CC \u06A9\u0644\u06CC\u062F\u06CC (not, except\u2026)',
    'ui.settings.allCapsCueWords-hint': '\u062A\u0637\u0628\u06CC\u0642\u0650 \u0648\u0627\u0698\u0647\u200C\u0628\u0647\u200C\u0648\u0627\u0698\u0647\u0654 \u0641\u0647\u0631\u0633\u062A \u067E\u0627\u06CC\u06CC\u0646 \u0628\u0627 \u0647\u0631 \u0628\u0632\u0631\u06AF\u200C\u0646\u0648\u06CC\u0633\u06CC \u2014 \u00ABnot\u00BB\u060C \u00ABNot\u00BB\u060C \u00ABNOT\u00BB\u060C \u00ABexcept\u00BB\u060C \u00ABExcept\u00BB\u060C \u00ABEXCEPT\u00BB \u0647\u0645\u06AF\u06CC \u062F\u0631\u0634\u062A \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u061B \u0648\u0627\u0698\u0647\u200C\u0647\u0627\u06CC\u06CC \u06A9\u0647 \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646\u200C\u0637\u0648\u0631 \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F (\u00ABNothing\u00BB\u060C \u00ABNotice\u00BB) \u0647\u0631\u06AF\u0632. \u0648\u0633\u0637 \u0633\u0624\u0627\u0644 \u0647\u0645 (\u00AB\u2026is not correct?\u00BB).',
    'ui.settings.cueWordsBoldInAnswers-label': '\u0647\u0645\u0686\u0646\u06CC\u0646 \u062F\u0631\u0634\u062A\u200C\u06A9\u0631\u062F\u0646 \u0648\u0627\u0698\u0647\u200C\u0647\u0627\u06CC \u06A9\u0644\u06CC\u062F\u06CC \u062F\u0631 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627',
    'ui.settings.cueWordsBoldInAnswers-hint': '\u062E\u0627\u0645\u0648\u0634 (\u067E\u06CC\u0634\u200C\u0641\u0631\u0636): \u0648\u0627\u0698\u0647\u200C\u0647\u0627\u06CC \u06A9\u0644\u06CC\u062F\u06CC \u0641\u0642\u0637 \u062F\u0631 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u0648 \u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u062A\u0635\u062D\u06CC\u062D \u062F\u0631\u0634\u062A \u0645\u06CC\u200C\u0634\u0648\u0646\u062F \u2014 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u0627\u0645\u0631\u0648\u0632 \u062E\u0648\u062F \u0631\u0627 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u0646\u062F. \u0631\u0648\u0634\u0646: \u0647\u0645\u06CC\u0646 \u062F\u0631\u0634\u062A\u200C\u06A9\u0631\u062F\u0646 \u062F\u0631 \u062E\u0648\u062F \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0647\u0645 \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F. \u0647\u0631\u06AF\u0632 \u0628\u0631 \u0627\u06CC\u0646\u06A9\u0647 \u06A9\u062F\u0627\u0645 \u06AF\u0632\u06CC\u0646\u0647 \u0635\u062D\u06CC\u062D \u0627\u0633\u062A\u060C \u0628\u0631 \u0646\u0645\u0631\u0647\u200C\u0647\u0627 \u0648 \u0628\u0631 \u067E\u0627\u0633\u062E\u200C\u0647\u0627\u06CC \u0646\u0645\u0648\u0646\u0647\u0654 \u062A\u0634\u0631\u06CC\u062D\u06CC\u200C\u0647\u0627 \u0627\u062B\u0631 \u0646\u062F\u0627\u0631\u062F.',
    'ui.settings.emphasisWords-label': '\u0648\u0627\u0698\u0647\u200C\u0647\u0627\u06CC \u06A9\u0644\u06CC\u062F\u06CC \u0628\u0631\u0627\u06CC \u062F\u0631\u0634\u062A\u200C\u06A9\u0631\u062F\u0646 (\u062C\u062F\u0627 \u0634\u062F\u0647 \u0628\u0627 \u06A9\u0627\u0645\u0627)',
    'ui.settings.emphasisWords-hint': '\u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0648\u0627\u0698\u0647\u0654 \u06A9\u0627\u0645\u0644 \u0628\u0627 \u0647\u0631 \u0628\u0632\u0631\u06AF\u200C\u0646\u0648\u06CC\u0633\u06CC \u062A\u0637\u0628\u06CC\u0642 \u0645\u06CC\u200C\u062E\u0648\u0631\u0646\u062F. \u0645\u0648\u0627\u0631\u062F \u062F\u0644\u062E\u0648\u0627\u0647 \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u06CC\u062F \u2014 \u0645\u062B\u0644\u0627\u064B TRUE, ALWAYS, NEVER (\u0634\u06A9\u0644 \u062A\u0627\u06CC\u067E\u06CC \u0634\u0645\u0627 \u062D\u0641\u0638 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u0647\u0631 \u0634\u06A9\u0644\u06CC \u062A\u0637\u0628\u06CC\u0642 \u0645\u06CC\u200C\u062E\u0648\u0631\u062F). \u067E\u06CC\u0634\u200C\u0641\u0631\u0636: NOT, EXCEPT. \u0647\u0646\u06AF\u0627\u0645 \u062A\u0627\u06CC\u067E \u0632\u0646\u062F\u0647 \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u062D\u062F\u0648\u062F \u06CC\u06A9\u200C\u0633\u0648\u0645 \u062B\u0627\u0646\u06CC\u0647 \u067E\u0633 \u0627\u0632 \u0622\u062E\u0631\u06CC\u0646 \u062D\u0631\u0641\u061B \u062A\u0631\u06A9 \u0641\u06CC\u0644\u062F \u0641\u0648\u0631\u0627\u064B \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'ui.settings.colourQuestionText-label': '\u062D\u0641\u0638 \u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0645\u062A\u0646 \u062F\u0631 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644',
    'ui.settings.colourQuestionText-hint': '\u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0645\u062A\u0646 Word \u0627\u0632 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644\u200C\u0647\u0627 \u0648 \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u06A9\u0648\u062A\u0627\u0647\u200C\u067E\u0627\u0633\u062E \u0628\u0647 \u0641\u0627\u06CC\u0644 Moodle \u0648 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u06A9\u067E\u06CC \u0645\u06CC\u200C\u0634\u0648\u0646\u062F \u2014 \u0647\u0631 \u0631\u0646\u06AF\u06CC\u060C \u062F\u0642\u06CC\u0642\u0627\u064B \u0647\u0645\u0627\u0646\u200C\u0637\u0648\u0631 \u06A9\u0647 \u0647\u0633\u062A (\u0645\u062B\u0644\u0627\u064B \u0648\u0627\u0698\u0647\u200C\u0647\u0627\u06CC \u0627\u0634\u0627\u0631\u0647\u200C\u06AF\u0631\u0650 \u0631\u0646\u06AF\u06CC \u06A9\u0647 \u0628\u0631\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u062F\u0631 \u0646\u0638\u0631 \u06AF\u0631\u0641\u062A\u0647 \u0634\u062F\u0647). \u062E\u0627\u0645\u0648\u0634 (\u067E\u06CC\u0634\u200C\u0641\u0631\u0636): \u0647\u0631 \u0628\u0627\u06CC\u062A \u0635\u0627\u062F\u0631\u0634\u062F\u0647 \u0647\u0645\u0627\u0646 \u0627\u0645\u0631\u0648\u0632 \u0645\u06CC\u200C\u0645\u0627\u0646\u062F. \u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u067E\u0627\u0633\u062E (\u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0642\u0631\u0645\u0632 \u0648 \u0647\u0631 \u0686\u0647 \u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC \u06A9\u0631\u062F\u0647\u200C\u0627\u06CC\u062F) \u0647\u0631\u06AF\u0632 \u06A9\u067E\u06CC \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F \u2014 \u062D\u062A\u06CC \u0648\u0642\u062A\u06CC \u0627\u06CC\u0646 \u062A\u0646\u0638\u06CC\u0645 \u0631\u0648\u0634\u0646 \u0627\u0633\u062A.',
    'ui.settings.colourAnswerOptions-label': '\u062D\u0641\u0638 \u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0645\u062A\u0646 \u062F\u0631 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627',
    'ui.settings.colourAnswerOptions-hint': '\u0647\u0645\u06CC\u0646\u060C \u0628\u0631\u0627\u06CC \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC MCQ. \u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u062A\u0632\u0626\u06CC\u0646\u06CC\u0650 \u0628\u0647\u200C\u06A9\u0627\u0631\u0631\u0641\u062A\u0647 \u0627\u0632 \u0633\u0648\u06CC \u0645\u0624\u0644\u0641 \u0647\u0645\u0627\u0646\u200C\u0637\u0648\u0631 \u06A9\u0647 \u0647\u0633\u062A\u0646\u062F \u062D\u0641\u0638 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F. \u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u0647\u0631\u06AF\u0632 \u06A9\u067E\u06CC \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F \u2014 \u062E\u0648\u062F Moodle \u06AF\u0632\u06CC\u0646\u0647\u0654 \u0635\u062D\u06CC\u062D \u0631\u0627 \u0639\u0644\u0627\u0645\u062A \u0645\u06CC\u200C\u0632\u0646\u062F\u060C \u067E\u0633 \u0631\u0646\u06AF \u0646\u0628\u0627\u06CC\u062F \u067E\u0627\u0633\u062E\u200C\u0647\u0627 \u0631\u0627 \u0628\u0647 \u062F\u0627\u0646\u0634\u062C\u0648 \u0644\u0648 \u0628\u062F\u0647\u062F.',
    'ui.settings.stripQuestionNumbers-label': '\u062D\u0630\u0641 \u0634\u0645\u0627\u0631\u0647\u200C\u0647\u0627\u06CC \u0627\u0628\u062A\u062F\u0627\u06CC \u0645\u062A\u0646 \u067E\u0631\u0633\u0634',
    'ui.settings.stripQuestionNumbers-hint':
      '\u0628\u0647\u200C\u0635\u0648\u0631\u062A \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0631\u0648\u0634\u0646 \u0627\u0633\u062A \u2014 \u0628\u0631\u0686\u0633\u0628 \u0634\u0645\u0627\u0631\u0647 \u062F\u0631 \u0627\u0628\u062A\u062F\u0627\u06CC \u0645\u062A\u0646 \u067E\u0631\u0633\u0634 (\u00AB1.\u00BB\u060C \u00AB12)\u00BB\u060C \u00AB3 -\u00BB \u06CC\u0627 \u062A\u0646\u0647\u0627 \u00AB7 \u00BB) \u0627\u0632 \u0645\u062A\u0646\u06CC \u06A9\u0647 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F \u0648 \u0641\u0627\u06CC\u0644 Moodle \u062D\u0645\u0644 \u0645\u06CC\u200C\u06A9\u0646\u062F \u062D\u0630\u0641 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u062E\u0648\u062F\u0650 \u0634\u0645\u0627\u0631\u0647\u060C \u0646\u0627\u0645 \u0648 \u06A9\u062F \u0628\u062E\u0634 \u067E\u0631\u0633\u0634 \u0647\u0631\u06AF\u0632 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F. \u062E\u0627\u0645\u0648\u0634: \u0647\u0631 \u0628\u0631\u0686\u0633\u0628 \u062F\u0642\u06CC\u0642\u0627\u064B \u0647\u0645\u0627\u0646\u200C\u0637\u0648\u0631 \u06A9\u0647 \u062A\u0627\u06CC\u067E \u0634\u062F\u0647 \u0628\u0627\u0642\u06CC \u0645\u06CC\u200C\u0645\u0627\u0646\u062F',
    'ui.settings.stripQuestionNumbersThroughMarkup-label': '\u0628\u0631\u0686\u0633\u0628\u200C\u0647\u0627\u06CC \u062F\u0627\u062E\u0644 \u0642\u0627\u0644\u0628\u200C\u0628\u0646\u062F\u06CC \u0631\u0627 \u0647\u0645 \u062D\u0630\u0641 \u06A9\u0646',
    'ui.settings.stripQuestionNumbersThroughMarkup-hint':
      '\u0628\u0647\u200C\u0635\u0648\u0631\u062A \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0631\u0648\u0634\u0646: \u0628\u0631\u0686\u0633\u0628 \u0639\u062F\u062F\u06CC \u06A9\u0647 \u062F\u0631 \u0642\u0627\u0644\u0628\u200C\u0628\u0646\u062F\u06CC \u067E\u06CC\u0686\u06CC\u062F\u0647 \u0634\u062F\u0647 (\u0628\u0631\u0686\u0633\u0628\u200C\u0647\u0627\u06CC \u067E\u0631\u0631\u0646\u06AF\u060C \u067E\u0631\u0631\u0646\u06AF \u062A\u06A9\u0647\u200C\u062A\u06A9\u0647\u200C\u0634\u062F\u0647\u060C \u0631\u0646\u06AF\u200C\u0647\u0627) \u0627\u0632 \u0645\u062A\u0646 \u0642\u0627\u0644\u0628\u200C\u062F\u0627\u0631 \u0647\u0645 \u062D\u0630\u0641 \u0645\u06CC\u200C\u0634\u0648\u062F\u060C \u067E\u0633 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634\u060C \u0648\u06CC\u0631\u0627\u06CC\u0634\u060C \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u0648 \u0641\u0627\u06CC\u0644 Moodle \u0647\u0645\u0627\u0646 \u0645\u062A\u0646 \u067E\u0631\u0633\u0634 \u0631\u0627 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u0646\u062F. \u062E\u0627\u0645\u0648\u0634: \u0646\u0633\u062E\u0647\u200C\u06CC \u0642\u0627\u0644\u0628\u200C\u062F\u0627\u0631 \u062F\u0642\u06CC\u0642\u0627\u064B \u0645\u0627\u0646\u0646\u062F \u067E\u06CC\u0634 \u0627\u0632 \u0627\u06CC\u0646 \u0645\u06CC\u200C\u0645\u0627\u0646\u062F. \u0627\u0639\u062F\u0627\u062F \u0648\u0627\u0642\u0639\u06CC \u062F\u0631 \u0645\u062A\u0646 \u067E\u0631\u0633\u0634 (\u0645\u0627\u0646\u0646\u062F \u00AB1.5 mL\u00BB \u0648 \u0628\u0627\u0632\u0647\u200C\u0647\u0627) \u0647\u0631\u06AF\u0632 \u062D\u0630\u0641 \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F',
    'ui.settings.outputMode-label': '\u062F\u0627\u0646\u0644\u0648\u062F\u0647\u0627:',
    'ui.settings.outputMode-per-file': '\u06CC\u06A9 \u0641\u0627\u06CC\u0644 Moodle \u0628\u0631\u0627\u06CC \u0647\u0631 \u0622\u0632\u0645\u0648\u0646',
    'ui.settings.outputMode-combined': '\u06CC\u06A9 \u0641\u0627\u06CC\u0644 Moodle \u0645\u0634\u062A\u0631\u06A9 \u0628\u0631\u0627\u06CC \u0647\u0645\u0647\u0654 \u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627\u06CC \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC\u200C\u0634\u062F\u0647',
    'ui.settings.exportGuard-label': '\u0641\u0642\u0637 \u0648\u0642\u062A\u06CC \u062F\u0627\u0646\u0644\u0648\u062F \u0634\u0648\u062F \u06A9\u0647 \u067E\u0627\u0633\u062E \u0647\u0645\u0647\u0654 \u0633\u0624\u0627\u0644\u200C\u0647\u0627 \u062A\u0639\u06CC\u06CC\u0646 \u0634\u062F\u0647 \u0628\u0627\u0634\u062F',
    'ui.settings.exportGuard-hint': '\u062A\u0627 \u0648\u0642\u062A\u06CC \u0633\u0624\u0627\u0644\u06CC \u067E\u0627\u0633\u062E \u062A\u0639\u06CC\u06CC\u0646\u200C\u0634\u062F\u0647 \u0646\u062F\u0627\u0631\u062F \u2014 \u06AF\u0632\u06CC\u0646\u0647\u0654 \u0639\u0644\u0627\u0645\u062A\u200C\u062E\u0648\u0631\u062F\u0647 \u0646\u062F\u0627\u0631\u062F\u060C \u0634\u06CC\u0648\u0647\u200C\u0647\u0627\u06CC \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC\u200C\u0627\u0634 \u0646\u0627\u0633\u0627\u0632\u06AF\u0627\u0631\u0646\u062F\u060C \u06CC\u0627 \u062A\u0634\u0631\u06CC\u062D\u06CC \u0627\u0633\u062A \u0628\u06CC\u200C\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 \u2014 \u0645\u06CC\u200C\u0628\u0646\u062F\u062F. \u062F\u0631 \u06A9\u0627\u0631\u062A\u0650 \u0647\u0645\u0627\u0646 \u0633\u0624\u0627\u0644 \u062F\u0631\u0633\u062A\u0634 \u06A9\u0646\u06CC\u062F (\u06AF\u0632\u06CC\u0646\u0647\u0654 \u0635\u062D\u06CC\u062D \u0631\u0627 \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F\u060C \u06CC\u0627 \u0628\u0627 \u062F\u06A9\u0645\u0647\u0654 \u0627\u0641\u0632\u0648\u062F\u0646 \u067E\u0627\u0633\u062E \u0645\u0641\u0642\u0648\u062F \u0622\u0646 \u0631\u0627 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F)\u060C \u06CC\u0627 \u0627\u06AF\u0631 \u0645\u062E\u0627\u0644\u0641\u06CC\u062F\u060C \u062C\u0639\u0628\u0647\u0654 \u00AB\u0627\u062C\u0627\u0632\u0647 \u0628\u0627 \u0627\u06CC\u0646 \u062D\u0627\u0644\u00BB \u0631\u0627 \u062F\u0631 \u0647\u0631 \u06A9\u0627\u0631\u062A \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F.',
    'ui.settings.applyWordCrops-label': '\u0627\u0639\u0645\u0627\u0644 \u0628\u0631\u0634\u200c\u0647\u0627\u06cc \u062a\u0635\u0648\u06cc\u0631 Word',
    'ui.settings.applyWordCrops-hint':
      '\u067e\u06cc\u0634\u200c\u0641\u0631\u0636 \u062e\u0627\u0645\u0648\u0634: \u0647\u0631 \u062a\u0635\u0648\u06cc\u0631 \u062f\u0642\u06cc\u0642\u0627\u064b \u0647\u0645\u0627\u0646\u200c\u0637\u0648\u0631 \u06a9\u0647 Word \u0630\u062e\u06cc\u0631\u0647 \u06a9\u0631\u062f\u0647 \u0635\u0627\u062f\u0631 \u0645\u06cc\u200c\u0634\u0648\u062f. \u0631\u0648\u0634\u0646: \u062a\u0635\u0648\u06cc\u0631\u06cc \u06a9\u0647 Word \u062f\u0631 \u0635\u0641\u062d\u0647 \u0628\u0631\u0634 \u06a9\u0631\u062f\u0647 \u0627\u0633\u062a\u060c \u062f\u0631 \u067e\u06cc\u0634\u200c\u0646\u0645\u0627\u06cc\u0634 \u0628\u0647 \u0647\u0645\u0627\u0646 \u0635\u0648\u0631\u062a \u0628\u0631\u0634 \u062f\u0627\u062f\u0647 \u0645\u06cc\u200c\u0634\u0648\u062f \u0648 \u062f\u0631 \u0641\u0627\u06cc\u0644 \u0635\u0627\u062f\u0631\u0627\u062a\u06cc \u0628\u0647\u200c\u062c\u0627\u06cc\u0634 \u0647\u0645\u0627\u0646 \u0646\u0633\u062e\u0647\u0654 \u0628\u0631\u0634\u200c\u062e\u0648\u0631\u062f\u0647 \u2014 \u06a9\u0647 \u0628\u0647 PNG \u0628\u0627\u0632\u06a9\u062f\u06af\u0630\u0627\u0631\u06cc \u0634\u062f\u0647 \u2014 \u0645\u06cc\u200c\u0646\u0634\u06cc\u0646\u062f\u061b \u0646\u0627\u0645 \u062a\u0635\u0648\u06cc\u0631 \u0647\u0631\u06af\u0632 \u062a\u063a\u06cc\u06cc\u0631 \u0646\u0645\u06cc\u200c\u06a9\u0646\u062f \u0648 \u062a\u0635\u0648\u06cc\u0631\u0647\u0627\u06cc\u06cc \u06a9\u0647 Word \u0628\u0631\u0634 \u0646\u06a9\u0631\u062f\u0647 \u0628\u0627\u06cc\u062a\u200c\u0647\u0627\u06cc \u062e\u0648\u062f \u0631\u0627 \u062f\u0642\u06cc\u0642\u0627\u064b \u0646\u06af\u0627\u0647 \u0645\u06cc\u200c\u062f\u0627\u0631\u0646\u062f.',
    'ui.settings.embedImages-label': '\u062C\u0627\u0633\u0627\u0632\u06CC \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u062F\u0631\u0648\u0646 XML Moodle (\u062A\u06A9\u200C\u067E\u0631\u0648\u0646\u062F\u0647\u0654 \u062E\u0648\u062F\u06A9\u0641\u0627)',
    'ui.settings.embedImages-hint': '\u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0631\u0648\u0634\u0646 \u2014 \u0647\u0631 \u062A\u0635\u0648\u06CC\u0631 \u0627\u0631\u062C\u0627\u0639\u200C\u0634\u062F\u0647 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062F\u0627\u062F\u0647\u0654 base64 \u062F\u0631\u0648\u0646 moodle.xml \u0635\u0627\u062F\u0631\u06CC \u0646\u0648\u0634\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F\u060C \u067E\u0633 \u0647\u0645\u06CC\u0646 \u06CC\u06A9 \u0641\u0627\u06CC\u0644 XML \u0628\u062F\u0648\u0646 \u0646\u06CC\u0627\u0632 \u0628\u0647 ZIP \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u0645\u06CC\u200C\u0634\u0648\u062F. \u062E\u0627\u0645\u0648\u0634 = XML \u0628\u0647 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u0627\u0631\u062C\u0627\u0639 \u0645\u06CC\u200C\u062F\u0647\u062F \u0648\u0644\u06CC \u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC\u0634\u0627\u0646 \u0631\u0627 \u0647\u0645\u0631\u0627\u0647 \u0646\u0645\u06CC\u200C\u0622\u0648\u0631\u062F.',
    'ui.settings.includePictures-label': '\u0647\u0645\u0686\u0646\u06CC\u0646 \u0628\u0633\u062A\u0646 \u0641\u0627\u06CC\u0644 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u062F\u0631 \u062F\u0627\u0646\u0644\u0648\u062F\u0650 ZIP',
    'ui.settings.includePictures-hint': '\u0622\u0631\u0634\u06CC\u0648 \u0627\u0636\u0627\u0641\u06CC (\u062F\u0627\u0646\u0644\u0648\u062F \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u062A\u0627 D-20): moodle.xml + \u0641\u0627\u06CC\u0644 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627\u060C \u0646\u0627\u0645\u200C\u06AF\u0630\u0627\u0631\u06CC\u200C\u0634\u062F\u0647 \u0628\u0631\u0627\u06CC \u062A\u0637\u0628\u06CC\u0642 \u0628\u0627 \u0627\u0631\u062C\u0627\u0639\u200C\u0647\u0627\u06CC @@PLUGINFILE@@. \u062E\u0648\u062F XML \u062F\u0631 \u0647\u0631 \u062D\u0627\u0644\u062A\u06CC \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u0631\u0627 \u0647\u0645\u0631\u0627\u0647 \u062F\u0627\u0631\u062F.',
    'ui.settings.leadingZeros-label': '\u067E\u064F\u0631\u06A9\u0631\u062F\u0646 \u0635\u062F\u0631\u0650 \u0646\u0627\u0645\u200C\u0647\u0627\u06CC \u0635\u0627\u062F\u0631\u0634\u062F\u0647\u0654 \u0633\u0624\u0627\u0644\u200C\u0647\u0627 \u0628\u0627 \u0635\u0641\u0631 (A01\u2026)',
    'ui.settings.leadingZeros-hint': '\u0641\u0642\u0637 \u0646\u0627\u0645 \u062E\u0631\u0648\u062C\u06CC \u2014 \u0639\u0646\u0648\u0627\u0646 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 (MCQ-01/SAQ-01) \u0647\u0631\u06AF\u0632 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'ui.settings.shuffleAnswers-label': '\u0628\u064F\u0631 \u0632\u062F\u0646 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u062F\u0631 Moodle',
    'ui.settings.capitaliseAnswers-label': '\u0628\u0632\u0631\u06AF\u200C\u06A9\u0631\u062F\u0646 \u062D\u0631\u0641 \u0646\u062E\u0633\u062A \u0647\u0631 \u06AF\u0632\u06CC\u0646\u0647',
    'ui.settings.trailingFullStop-label': '\u0627\u0641\u0632\u0648\u062F\u0646 \u0646\u0642\u0637\u0647\u0654 \u067E\u0627\u06CC\u0627\u0646\u06CC \u0628\u0647 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0628\u06CC\u200C\u0646\u0642\u0637\u0647',
    'ui.settings.answerNumbering-label': '\u062D\u0631\u0648\u0641\u200C\u06AF\u0630\u0627\u0631\u06CC \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u062F\u0631 Moodle:',
    'ui.settings.namePrefixMode-label': '\u067E\u06CC\u0634\u0648\u0646\u062F \u0646\u0627\u0645 \u0633\u0624\u0627\u0644',
    'ui.settings.namePrefixMode-hint': 'auto = \u06A9\u062F \u0645\u0627\u0698\u0648\u0644 \u0627\u0632 \u0635\u0641\u062D\u0647\u0654 \u062C\u0644\u062F \u00B7 \u062E\u0627\u0644\u06CC = \u0628\u062F\u0648\u0646 \u067E\u06CC\u0634\u0648\u0646\u062F \u00B7 \u0645\u062A\u0646 \u062F\u06CC\u06AF\u0631 = \u067E\u06CC\u0634\u0648\u0646\u062F \u062B\u0627\u0628\u062A',
    'ui.settings.categoryBase-label': '\u0628\u0627\u0632\u0646\u0648\u06CC\u0633\u06CC \u067E\u0648\u0634\u0647\u0654 \u062F\u0633\u062A\u0647\u0654 \u0633\u0624\u0627\u0644\u200C\u0647\u0627',
    'ui.settings.categoryBase-hint': '\u062E\u0627\u0644\u06CC = \u0628\u0631\u06AF\u0631\u0641\u062A\u0647 \u0627\u0632 \u0635\u0641\u062D\u0647\u0654 \u062C\u0644\u062F (\u0645\u0627\u0698\u0648\u0644 + \u062F\u0648\u0631\u0647 + \u0628\u062E\u0634).',
    'ui.settings.minOptions-label': '\u062D\u062F\u0627\u0642\u0644 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0647\u0631 MCQ:',
    'ui.settings.minOptions-hint': '\u06A9\u0645\u062A\u0631 \u0627\u0632 \u0627\u06CC\u0646 \u0645\u0642\u062F\u0627\u0631\u060C \u067E\u0631\u0686\u0645\u06CC \u0628\u0631\u0627\u06CC \u0628\u0631\u0631\u0633\u06CC \u0628\u0631\u0645\u06CC\u200C\u0627\u0646\u06AF\u06CC\u0632\u062F.',
    /* gsp (Round V15, 8 Dec 2026): kulture fa \u2014 jedyna emisja rundy, x3
       (PROVISIONAL wording like every mint; pure-ASCII escapes per the v4h
       encoder discipline; Western digits throughout like the v7 mints).
       17 kluczy: 14 string\u00f3w + 3 fn. Uniwersum fa 414 \u2192 431 (299 \u2192 313
       string\u00f3w + 115 \u2192 118 fn). */
    'ui.settings.showStandardInstruction-label': '\u0646\u0645\u0627\u06CC\u0634 \u062F\u0633\u062A\u0648\u0631\u200C\u06A9\u0627\u0631 \u0627\u0633\u062A\u0627\u0646\u062F\u0627\u0631\u062F Moodle \u062F\u0631 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634',
    'ui.settings.showStandardInstruction-hint':
      '\u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0631\u0648\u0634\u0646 \u2014 Moodle \u0628\u0627\u0644\u0627\u06CC \u0647\u0631 \u067E\u0631\u0633\u0634 \u0686\u0646\u062F\u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC \u062E\u0637 \u062F\u0633\u062A\u0648\u0631\u06A9\u0627\u0631 \u0627\u0633\u062A\u0627\u0646\u062F\u0627\u0631\u062F \u062E\u0648\u062F \u0631\u0627 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F. \u062E\u0627\u0645\u0648\u0634: \u067E\u0631\u0633\u0634 \u062A\u0646\u0647\u0627 \u0645\u06CC\u200C\u0645\u0627\u0646\u062F\u061B \u067E\u0633 \u062A\u0646\u0638\u06CC\u0645 \u0647\u0631 \u067E\u0631\u0633\u0634 \u062F\u0631 \u062F\u0633\u062A\u0631\u0633 \u062F\u0631\u0648\u0646 Moodle \u0645\u06CC\u200C\u0645\u0627\u0646\u062F.',
    'ui.settings.stripFormatting-label': '\u062D\u0630\u0641 \u0642\u0627\u0644\u0628\u200C\u0628\u0646\u062F\u06CC \u0645\u0627\u0644\u06CC \u067E\u0631\u0648\u0646\u062F\u0647 \u0647\u0646\u06AF\u0627\u0645 \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC',
    'ui.settings.stripFormatting-hint':
      '\u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0631\u0648\u0634\u0646 \u2014 \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u0628\u064F\u0644\u062F\u060C \u06A9\u062C\u060C \u0632\u06CC\u0631\u062E\u0637\u200C\u062F\u0627\u0631 \u0648 \u0631\u0646\u06AF \u0645\u0627\u0644\u06CC \u062E\u0648\u062F \u067E\u0631\u0648\u0646\u062F\u0647 \u0631\u0627 \u0627\u0632 \u067E\u0631\u0633\u0634\u200C\u0647\u0627 \u0648 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0628\u0631\u0645\u06CC\u200C\u062F\u0627\u0631\u062F (\u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627\u06CC \u0627\u06CC\u0646 \u0628\u0631\u0646\u0627\u0645\u0647 \u0647\u0646\u0648\u0632 \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u061B \u0632\u06CC\u0631\u0646\u0648\u06CC\u0633\u200C\u0647\u0627\u060C \u0628\u0627\u0644\u0627\u0646\u0648\u06CC\u0633\u200C\u0647\u0627\u060C \u0634\u06A9\u0633\u062A \u062E\u0637\u0648\u0637\u060C \u062C\u062F\u0648\u0644\u200C\u0647\u0627\u060C \u062A\u0635\u0627\u0648\u06CC\u0631 \u0648 \u0645\u0639\u0627\u062F\u0644\u0647\u200C\u0647\u0627 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A\u200C\u0646\u062E\u0648\u0631\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F). \u062E\u0627\u0645\u0648\u0634: \u0642\u0627\u0644\u0628\u200C\u0628\u0646\u062F\u06CC \u067E\u0631\u0648\u0646\u062F\u0647 \u0647\u0645\u06CC\u0646\u200C\u06AF\u0648\u0646\u0647 \u0646\u06AF\u0647\u062F\u0627\u0634\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.',
    'ui.settings.defaultNegativePercent-label': '\u062F\u0631\u0635\u062F \u0645\u0646\u0641\u06CC \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0628\u0631\u0627\u06CC \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A (0\u2013100):',
    'ui.settings.defaultNegativePercent-hint':
      '\u0645\u0642\u062F\u0627\u0631 0 \u062A\u0627 100 \u0631\u0627 \u0628\u0646\u0648\u06CC\u0633\u06CC\u062F (\u0645\u062B\u0644\u0627\u064B 25) \u2014 \u0628\u0631\u0646\u0627\u0645\u0647 \u0622\u0646 \u0631\u0627 \u0628\u0627 \u0639\u0644\u0627\u0645\u062A \u0645\u0646\u0641\u06CC \u0630\u062E\u06CC\u0631\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0648 \u0641\u0642\u0637 \u062F\u0631 \u067E\u0631\u0633\u0634\u200C\u0647\u0627\u06CC \u062A\u0627\u0632\u0647\u200C\u0627\u06CC \u06A9\u0647 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A \u0627\u0636\u0627\u0641\u0647 \u0645\u06CC\u200C\u06A9\u0646\u06CC\u062F \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F (\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A \u221225% \u0645\u06CC\u200C\u06AF\u06CC\u0631\u0646\u062F)\u061B \u067E\u0631\u0633\u0634\u200C\u0647\u0627\u06CC \u0645\u0648\u062C\u0648\u062F \u0647\u0631\u06AF\u0632 \u0628\u0627 \u0627\u06CC\u0646 \u062A\u0646\u0638\u06CC\u0645 \u0639\u0648\u0636 \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u061B \u0645\u0642\u062F\u0627\u0631 \u0647\u0631 \u067E\u0631\u0633\u0634 \u0647\u0645\u06CC\u0634\u0647 \u0628\u0631\u0646\u062F\u0647 \u0627\u0633\u062A.',
    'ui.grading.shuffle-title': '\u062A\u0631\u062A\u06CC\u0628 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627',
    'ui.grading.shuffle-follow': '\u0647\u0645\u0631\u0627\u0647 \u062A\u0646\u0638\u06CC\u0645 \u0628\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC',
    'ui.grading.shuffle-on': '\u0628\u0631 \u0632\u062F\u0646 \u0627\u06CC\u0646 \u067E\u0631\u0633\u0634',
    'ui.grading.shuffle-off': '\u062D\u0641\u0638 \u062A\u0631\u062A\u06CC\u0628 \u0627\u06CC\u0646 \u067E\u0631\u0633\u0634',
    'ui.grading.negpct-label': '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A % \u0645\u06CC\u200C\u06AF\u06CC\u0631\u0646\u062F (0\u2013100):',
    'ui.grading.negpct-title': 'Moodle \u0647\u0631 \u06AF\u0632\u06CC\u0646\u0647\u0654 \u0646\u0627\u062F\u0631\u0633\u062A \u0627\u06CC\u0646 \u067E\u0631\u0633\u0634 \u0631\u0627 \u0647\u0645\u06CC\u0646 \u062F\u0631\u0635\u062F \u0645\u0646\u0641\u06CC \u0627\u0632 \u06A9\u0644\u0650 \u067E\u0631\u0633\u0634 \u0645\u06CC\u200C\u0634\u0645\u0631\u062F \u2014 \u0645\u0642\u062F\u0627\u0631 0 \u062A\u0627 100 \u0631\u0627 \u0628\u0646\u0648\u06CC\u0633\u06CC\u062F\u061B \u0639\u0644\u0627\u0645\u062A \u0645\u0646\u0641\u06CC \u0647\u0646\u06AF\u0627\u0645 \u0630\u062E\u06CC\u0631\u0647\u200C\u0634\u062F\u0646 \u0627\u0636\u0627\u0641\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F\u060C \u067E\u0633 Moodle \u0645\u0642\u062F\u0627\u0631 \u0645\u0646\u0641\u06CC \u0631\u0627 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F. \u0641\u0642\u0637 \u0628\u0631\u0627\u06CC \u0647\u0645\u06CC\u0646 \u067E\u0631\u0633\u0634.',
    'ui.grading.pct-placeholder': '0\u2013100',
    'ui.grading.pct-title': 'Moodle \u0627\u06CC\u0646 \u06AF\u0632\u06CC\u0646\u0647\u0654 \u062F\u0631\u0633\u062A \u0631\u0627 \u0628\u0647\u200C\u062C\u0627\u06CC \u062A\u0642\u0633\u06CC\u0645 \u062E\u0648\u062F\u06A9\u0627\u0631 \u0628\u0627 \u0647\u0645\u06CC\u0646 \u062F\u0631\u0635\u062F \u0627\u0632 \u06A9\u0644\u0650 \u067E\u0631\u0633\u0634 \u0645\u06CC\u200C\u0634\u0645\u0631\u062F \u2014 \u0628\u0642\u06CC\u0647\u0654 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u062F\u0631\u0633\u062A \u062E\u0648\u062F\u0634\u0627\u0646 \u0628\u0627\u0632\u062A\u0642\u0633\u06CC\u0645 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F \u062A\u0627 \u062C\u0645\u0639 \u062F\u0642\u06CC\u0642\u0627\u064B 100 \u0628\u0645\u0627\u0646\u062F. \u0645\u0642\u062F\u0627\u0631 0 \u062A\u0627 100 \u0631\u0627 \u0628\u0646\u0648\u06CC\u0633\u06CC\u062F.',
    'ui.grading.warn-range': (v) => v + '% \u0628\u06CC\u0631\u0648\u0646 \u0627\u0632 \u0628\u0627\u0632\u0647\u0654 -100\u2026100 \u0627\u0633\u062A \u2014 Moodle \u0647\u0646\u06AF\u0627\u0645 \u062F\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u0686\u0646\u06CC\u0646 \u0645\u0642\u062F\u0627\u0631\u06CC \u0631\u0627 \u0631\u062F \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'ui.grading.warn-sum': (s) => '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0628\u0647 ' + s + '% \u0645\u06CC\u200C\u0631\u0633\u0646\u062F\u060C \u0628\u06CC\u0634 \u0627\u0632 100% \u06A9\u0647 \u067E\u0631\u0633\u0634 \u0645\u06CC\u200C\u062F\u0647\u062F \u2014 Moodle \u0645\u0642\u0627\u062F\u06CC\u0631 \u0631\u0627 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F \u0627\u0645\u0627 \u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC \u06A9\u062C \u0645\u06CC\u200C\u0634\u0648\u062F.',
    'ui.grading.warn-sign': (v) => '\u06AF\u0632\u06CC\u0646\u0647\u0654 \u062F\u0631\u0633\u062A\u060C \u0645\u0642\u062F\u0627\u0631 \u0645\u0646\u0641\u06CC \u062F\u0627\u0631\u062F (' + v + '%) \u2014 \u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u0628\u0627 \u0627\u0646\u062A\u062E\u0627\u0628\u0634 \u0646\u0645\u0631\u0647 \u0627\u0632 \u062F\u0633\u062A \u0645\u06CC\u200C\u062F\u0647\u0646\u062F\u061B \u0641\u0642\u0637 \u0622\u06AF\u0627\u0647\u0627\u0646\u0647 \u0686\u0646\u06CC\u0646 \u06A9\u0646\u06CC\u062F.',
    /* acceptpack (Round E, 9 Dec 2026): the wrong-side positive-voice warn
       - the stale-voice reveal, WARN-NOT-BLOCK (the writer's own sign
       guard is the belt; this advice only says it out loud). */
    'ui.grading.warn-wrongpos': (v) => '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC \u06A9\u0647 \u0646\u0627\u062F\u0631\u0633\u062A \u0639\u0644\u0627\u0645\u062A \u062E\u0648\u0631\u062F\u0647 \u0645\u0642\u062F\u0627\u0631 \u0645\u062B\u0628\u062A \u062F\u0627\u0631\u062F (' + v + '%) \u2014 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A \u0647\u0631\u06AF\u0632 \u0645\u062B\u0628\u062A \u062F\u0631 \u0646\u0645\u06CC\u200C\u0622\u06CC\u0646\u062F: \u0628\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u0639\u0644\u0627\u0645\u062A \u0631\u0627 \u0645\u06CC\u200C\u0633\u0646\u062C\u062F \u0648 \u0622\u0646 \u0631\u0627 \u2212' + Math.abs(v) + '% \u0645\u06CC\u200C\u0646\u0648\u06CC\u0633\u062F. \u0627\u06AF\u0631 \u0645\u0646\u0638\u0648\u0631\u062A\u0627\u0646 \u0627\u06CC\u0646 \u0646\u0628\u0648\u062F\u060C \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.',
    'ui.source.note':
      '\u0646\u0645\u0627\u06CC\u06CC \u0645\u0646\u0628\u0639: \u0645\u062F\u0644 HTML \u0648\u0627\u0642\u0639\u06CC \u067E\u0634\u062A \u0642\u0633\u0645\u062A\u200C\u0647\u0627\u06CC \u0642\u0627\u0628\u0644 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u2014 \u062F\u0627\u0646\u0644\u0648\u062F \u062F\u0642\u06CC\u0642\u0627\u064B \u0647\u0645\u06CC\u0646 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627 \u0631\u0627 \u0645\u06CC\u200C\u0646\u0648\u06CC\u0633\u062F. \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627\u06CC \u0627\u06CC\u0646\u200C\u062C\u0627 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0648\u0627\u0642\u0639\u06CC\u200C\u0627\u0646\u062F: \u0647\u0631 \u062A\u063A\u06CC\u06CC\u0631\u06CC \u06A9\u0647 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F \u062E\u0648\u062F\u0634 \u0630\u062E\u06CC\u0631\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0647\u06CC\u0686 \u0686\u06CC\u0632\u06CC \u062D\u0630\u0641 \u06CC\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u0642\u0627\u0644\u0628 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.',

    'ui.source.stem': '\u0645\u062A\u0646 \u0633\u0624\u0627\u0644',
    'ui.source.option': (n) => '\u06AF\u0632\u06CC\u0646\u0647 ' + n,
    'ui.source.grader': '\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647',
    'ui.source.warn':
      (label) => '\u0627\u0639\u0645\u0627\u0644 \u0634\u062F \u2014 \u0627\u0645\u0627 ' + label + ' HTML \u0628\u0627 \u0633\u0627\u062E\u062A\u0627\u0631 \u062F\u0631\u0633\u062A \u0646\u06CC\u0633\u062A\u060C \u067E\u0633 \u0634\u0627\u06CC\u062F \u062F\u0631 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0639\u062C\u06CC\u0628 \u0628\u0647 \u0646\u0638\u0631 \u0628\u0631\u062F. \u0628\u0627\u06CC\u062A\u200C\u0647\u0627 \u062F\u0642\u06CC\u0642\u0627\u064B \u0645\u0627\u0646\u0646\u062F \u062A\u0627\u06CC\u067E \u0630\u062E\u06CC\u0631\u0647 \u0634\u062F\u0646\u062F\u061B \u0647\u0631 \u0648\u0642\u062A \u0628\u062E\u0648\u0627\u0647\u06CC\u062F \u0627\u06CC\u0646\u200C\u062C\u0627 \u062F\u0631\u0633\u062A\u0634 \u06A9\u0646\u06CC\u062F.',
    'ui.source.live-note':
      '\u0630\u062E\u06CC\u0631\u0647\u0654 \u0632\u0646\u062F\u0647: \u0647\u0631 \u062A\u063A\u06CC\u06CC\u0631 \u062E\u0648\u062F\u0634 \u0630\u062E\u06CC\u0631\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u062D\u062F\u0648\u062F \u06CC\u06A9\u200C\u0633\u0648\u0645 \u062B\u0627\u0646\u06CC\u0647 \u067E\u0633 \u0627\u0632 \u062A\u0648\u0642\u0641 \u062A\u0627\u06CC\u067E\u060C \u0641\u06CC\u0644\u062F \u062F\u0631 \u06A9\u0627\u0631 \u0648 \u0641\u0627\u06CC\u0644 \u062F\u0627\u0646\u0644\u0648\u062F \u0646\u0648\u0634\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F (\u0646\u0634\u0627\u0646\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A \u0647\u0645 \u0630\u062E\u06CC\u0631\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u060C \u0628\u0627 \u0647\u0634\u062F\u0627\u0631). \u062A\u0627 \u062A\u0627\u06CC\u067E \u0645\u06CC\u200C\u06A9\u0646\u06CC\u062F \u067E\u0646\u0644 \u0648 \u0645\u06A9\u0627\u0646\u200C\u0646\u0645\u0627 \u0633\u0631 \u062C\u0627\u06CC \u062E\u0648\u062F \u0645\u06CC\u200C\u0645\u0627\u0646\u0646\u062F\u061B \u06A9\u0627\u0631\u062A \u067E\u0633 \u0627\u0632 \u062A\u0631\u06A9 \u0641\u06CC\u0644\u062F \u062A\u0627\u0632\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.',
    'ui.settings.show-advanced': '\u0646\u0645\u0627\u06CC\u0634 \u067E\u06CC\u0634\u0631\u0641\u062A\u0647',
    'ui.settings.restore-defaults': '\u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u062F\u0646 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636\u200C\u0647\u0627',
    'ui.settings.grouping-empty':
      '\u0647\u0646\u0648\u0632 \u0647\u06CC\u0686 \u0648\u0631\u0642\u0647\u200C\u0627\u06CC \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0646\u0634\u062F\u0647 \u0627\u0633\u062A \u2014 \u06CC\u06A9\u06CC \u0631\u0627 \u0627\u06CC\u0646\u200C\u062C\u0627 \u0631\u0647\u0627 \u06A9\u0646\u06CC\u062F \u062A\u0627 \u062A\u0646\u0638\u06CC\u0645\u200C\u0647\u0627\u06CC \u062A\u0631\u062A\u06CC\u0628 \u067E\u0631\u0633\u0634\u200C\u0647\u0627\u06CC\u0634 \u0647\u0645\u06CC\u0646\u200C\u062C\u0627 \u0638\u0627\u0647\u0631 \u0634\u0648\u0646\u062F.',
    'ui.picknote.prefix': '\u26A0 ',
    'ui.picknote.replace-reject': (name) => '\u0627\u06CC\u0646 \u062A\u0635\u0648\u06CC\u0631 PNG\u060C JPEG\u060C GIF \u06CC\u0627 WebP \u0646\u06CC\u0633\u062A \u2014 \u00AB' + name + '\u00BB \u0628\u0647\u200C\u06A9\u0627\u0631 \u0646\u0631\u0641\u062A. (D-17 \u0642\u0627\u0644\u0628 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u0631\u0627 \u062E\u0648\u062F\u06A9\u0627\u0631 \u062A\u0628\u062F\u06CC\u0644 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F: \u062F\u0631 \u0635\u0648\u0631\u062A \u0646\u06CC\u0627\u0632 \u0627\u0632 Word \u062E\u0631\u0648\u062C\u06CC PNG \u0628\u06AF\u06CC\u0631\u06CC\u062F.)',
    'ui.picknote.insert-reject': (name) => '\u0627\u06CC\u0646 \u062A\u0635\u0648\u06CC\u0631\u06CC \u0646\u06CC\u0633\u062A \u06A9\u0647 \u0645\u0631\u0648\u0631\u06AF\u0631\u0647\u0627 \u0628\u062A\u0648\u0627\u0646\u0646\u062F \u0646\u0645\u0627\u06CC\u0634 \u062F\u0647\u0646\u062F (\u0641\u0642\u0637 PNG\u060C JPEG\u060C GIF\u060C WebP) \u2014 \u00AB' + name + '\u00BB \u0628\u0647\u200C\u06A9\u0627\u0631 \u0646\u0631\u0641\u062A. \u062A\u0635\u0648\u06CC\u0631 \u0631\u0627 \u0628\u0647\u200C\u0635\u0648\u0631\u062A PNG \u0630\u062E\u06CC\u0631\u0647 \u06A9\u0646\u06CC\u062F \u0648 \u062F\u0648\u0628\u0627\u0631\u0647 \u0627\u0645\u062A\u062D\u0627\u0646 \u06A9\u0646\u06CC\u062F.',
    'ui.picknote.emf-redirect': (nm) => '\u0627\u06CC\u0646 \u062A\u0635\u0648\u06CC\u0631 (' + nm + ') \u062F\u0631 \u0642\u0627\u0644\u0628\u06CC \u0627\u0633\u062A \u06A9\u0647 \u0645\u0631\u0648\u0631\u06AF\u0631\u0647\u0627 \u0646\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u0646\u062F \u0646\u0645\u0627\u06CC\u0634 \u062F\u0647\u0646\u062F \u2014 \u0627\u0632 \u062F\u06A9\u0645\u0647\u0654 \u00AB\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u00BB \u0647\u0645\u0627\u0646\u200C\u062C\u0627 \u06A9\u0647 \u062A\u0635\u0648\u06CC\u0631 \u0647\u0633\u062A \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F: \u0647\u0645 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627 \u0648 \u0647\u0645 \u0646\u0627\u0645 \u0641\u0627\u06CC\u0644 \u0631\u0627 \u0628\u0647 \u0642\u0627\u0644\u0628\u06CC \u06A9\u0647 Moodle \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0646\u0634\u0627\u0646 \u062F\u0647\u062F \u0639\u0648\u0636 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'ui.picknote.unreadable': '\u0622\u0646 \u062A\u0635\u0648\u06CC\u0631 \u0642\u0627\u0628\u0644 \u062E\u0648\u0627\u0646\u062F\u0646 \u0646\u0628\u0648\u062F \u2014 \u0647\u06CC\u0686 \u0686\u06CC\u0632 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06A9\u0631\u062F.',
    'ui.picknote.no-region': '\u0646\u062E\u0633\u062A \u062F\u0631 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u06CC\u0627 \u062F\u0631 \u067E\u0627\u0633\u062E \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F \u2014 \u062A\u0635\u0648\u06CC\u0631 \u062F\u0631 \u0645\u062D\u0644 \u0645\u06A9\u0627\u0646\u200C\u0646\u0645\u0627 \u0645\u06CC\u200C\u0646\u0634\u06CC\u0646\u062F. (\u0648\u0642\u062A\u06CC \u0627\u0632 \u0642\u0628\u0644 \u062F\u0642\u06CC\u0642\u0627\u064B \u06CC\u06A9 \u062A\u0635\u0648\u06CC\u0631 \u0622\u0646\u200C\u062C\u0627 \u0628\u0627\u0634\u062F\u060C \u0627\u0646\u062A\u062E\u0627\u0628 \u0628\u0647\u200C\u062C\u0627\u06CC \u0627\u0641\u0632\u0648\u062F\u0646\u060C \u0647\u0645\u0627\u0646 \u0631\u0627 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0645\u06CC\u200C\u06A9\u0646\u062F.)',

    /* V11 (v4i, 6 Dec): fa culture \u2014 the shared-picture keep-note
       (PROVISIONAL wording, pure-ASCII escapes like the whole block, the
       v4h encoder discipline). The remedy names the D1 paper reset tile in
       fa's own voice (\u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646). A string key: the fa
       universe moves with en, 410 \u2192 411. */
    'ui.picknote.shared-picture': '\u0627\u06CC\u0646 \u062A\u0635\u0648\u06CC\u0631 \u062F\u0631 \u067E\u0631\u0633\u0634\u200C\u0647\u0627\u06CC \u062F\u06CC\u06AF\u0631 \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0647\u0645 \u0628\u0647\u200C\u06A9\u0627\u0631 \u0631\u0641\u062A\u0647 \u0627\u0633\u062A\u060C \u067E\u0633 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u0634 \u0631\u0627 \u0647\u0645\u06CC\u0646\u200C\u062C\u0627 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F \u2014 \u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 (\u06CC\u0627 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647) \u0622\u0646 \u0631\u0627 \u0647\u0645\u0647\u200C\u062C\u0627 \u0628\u0627\u0632\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F.',
    /* V12 (v7, 6 Dec): fa culture \u2014 the first-load chips (PROVISIONAL
       wording, pure-ASCII escapes like the whole block, the v4h encoder
       discipline). Three fn keys: the fa universe 411 \u2192 414. The census
       keeps the MCQ/SAQ acronyms; Western digits throughout. */
    'ui.card.kept-chip': (m, s) => '\u0628\u0627\u0642\u06cc\u200c\u0645\u0627\u0646\u062f\u0647: ' + (m + s) + ' \u0633\u0624\u0627\u0644 \u00b7 ' + m + ' MCQ \u00b7 ' + s + ' SAQ',
    'ui.card.unsupported-pictures-chip': (n) => n + ' \u062a\u0635\u0648\u06cc\u0631 \u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc\u200c\u0646\u0634\u062f\u0647 \u2014 \u0628\u0631\u0627\u06cc \u062a\u0635\u062d\u06cc\u062d \u06a9\u0644\u06cc\u06a9 \u06a9\u0646\u06cc\u062f',
    'ui.card.missing-model-chip': (n) => n + ' \u067e\u0631\u0633\u0634 \u0628\u062f\u0648\u0646 \u067e\u0627\u0633\u062e \u0646\u0645\u0648\u0646\u0647 \u2014 \u0628\u0631\u0627\u06cc \u0645\u0634\u0627\u0647\u062f\u0647 \u06a9\u0644\u06cc\u06a9 \u06a9\u0646\u06cc\u062f',
    'ui.flags.no-marked-answer': '\u0628\u062F\u0648\u0646 \u067E\u0627\u0633\u062E \u0639\u0644\u0627\u0645\u062A\u200C\u062E\u0648\u0631\u062F\u0647',
    'ui.flags.styles-disagree': '\u0646\u0627\u0633\u0627\u0632\u06AF\u0627\u0631\u06CC \u0634\u06CC\u0648\u0647\u200C\u0647\u0627\u06CC \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC',
    'ui.flags.no-model-answer': '\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 \u0645\u0641\u0642\u0648\u062F',
    'ui.export.line': (filename, tail) => '\u062E\u0631\u0648\u062C\u06CC: ' + filename + tail,
    'ui.export.zip-tail-combined': (n) => ' \u2014 \u0628\u0633\u062A\u0647\u0654 ZIP: moodle.xml + ' + n + ' \u062A\u0635\u0648\u06CC\u0631\u060C \u0628\u0627 \u067E\u06CC\u0634\u0648\u0646\u062F \u0646\u0627\u0645 \u0628\u0647\u200C\u0627\u0632\u0627\u06CC \u0647\u0631 \u0622\u0632\u0645\u0648\u0646\u060C \u0628\u0631\u0627\u06CC \u062A\u0637\u0628\u06CC\u0642 \u0628\u0627 \u0627\u0631\u062C\u0627\u0639\u200C\u0647\u0627\u06CC @@PLUGINFILE@@.',
    'ui.export.papers-count': (n) => ' (' + n + ' \u0622\u0632\u0645\u0648\u0646)',
    'ui.export.mcq-only': '\u2B07 \u062E\u0631\u0648\u062C\u06CC: \u0641\u0642\u0637 MCQ',
    'ui.export.mcq-only-aria': (filename) => '\u062E\u0631\u0648\u062C\u06CC: \u0641\u0642\u0637 MCQ \u2014 \u0641\u0627\u06CC\u0644 ' + filename,
    'ui.export.saq-only': '\u2B07 \u062E\u0631\u0648\u062C\u06CC: \u0641\u0642\u0637 SAQ',
    'ui.export.saq-only-aria': (filename) => '\u062E\u0631\u0648\u062C\u06CC: \u0641\u0642\u0637 SAQ \u2014 \u0641\u0627\u06CC\u0644 ' + filename,
    'ui.export.download': (filename) => '\u2B07 \u062F\u0627\u0646\u0644\u0648\u062F ' + filename,
    'ui.export.preparing': '\u062F\u0631 \u062D\u0627\u0644 \u0622\u0645\u0627\u062F\u0647\u200C\u0633\u0627\u0632\u06CC\u2026',
    'ui.export.failed': '\u062E\u0631\u0648\u062C\u06CC \u0634\u06A9\u0633\u062A \u062E\u0648\u0631\u062F',
    'ui.export.failed-detail': (m) => '\u062E\u0631\u0648\u062C\u06CC \u0634\u06A9\u0633\u062A \u062E\u0648\u0631\u062F: ' + m,
    'ui.export.blocked-detail': (m) => '\u062E\u0631\u0648\u062C\u06CC \u0645\u0633\u062F\u0648\u062F \u0634\u062F: ' + m,
    'ui.export.blocked-no-papers': '\u062E\u0631\u0648\u062C\u06CC \u0645\u0633\u062F\u0648\u062F \u0634\u062F: \u0647\u06CC\u0686 \u0622\u0632\u0645\u0648\u0646 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC\u200C\u0634\u062F\u0647\u200C\u0627\u06CC \u0633\u0624\u0627\u0644 \u062A\u0634\u062E\u06CC\u0635\u200C\u062F\u0627\u062F\u0647\u200C\u0634\u062F\u0647 \u0646\u062F\u0627\u0631\u062F',
    'ui.export.not-exported': (names) => '\u062E\u0631\u0648\u062C\u06CC \u06AF\u0631\u0641\u062A\u0647 \u0646\u0634\u062F \u2014 \u0647\u06CC\u0686 \u0633\u0624\u0627\u0644\u06CC \u062A\u0634\u062E\u06CC\u0635 \u062F\u0627\u062F\u0647 \u0646\u0634\u062F: ' + names + ' (\u06A9\u0627\u0631\u062A\u200C\u0647\u0627\u06CC \u0633\u0631\u062E \u062F\u0631 \u0628\u0627\u0644\u0627)',
    'ui.combined.title': (n) => '\u062E\u0631\u0648\u062C\u06CC \u062A\u0631\u06A9\u06CC\u0628\u06CC \u2014 ' + n + ' \u0622\u0632\u0645\u0648\u0646',
    'ui.combined.papers-line': (names) => '\u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627\u06CC \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC: ' + names,
    'ui.combined.replacements': (list) => '\u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u06CC \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u062F\u0631 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC: ' + list + ' \u2014 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0635\u0627\u062F\u0631 \u0634\u062F\u0646\u062F (\u062F\u0631 \u062D\u0627\u0644\u062A \u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0645\u062F\u062E\u0644 ZIP\u060C \u0648\u06AF\u0631\u0646\u0647 \u062C\u0627\u0633\u0627\u0632\u06CC\u200C\u0634\u062F\u0647 \u062F\u0631 XML) \u0648 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627\u06CC \u0627\u0635\u0644\u06CC \u0647\u0631\u06CC\u062F\u0647 \u0634\u062F\u0646\u062F. \u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC .docx \u0645\u0646\u0628\u0639 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u0646\u062F.',
    'ui.combined.hand-edits': (list) => '\u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627\u06CC \u062F\u0633\u062A\u06CC \u062F\u0631 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC: ' + list + ' \u2014 \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A: \u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC .docx \u0645\u0646\u0628\u0639 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u0646\u062F \u0648 \u0647\u0645\u0647\u0654 \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627 \u0628\u0627 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647 \u062F\u0648\u0631 \u0631\u06CC\u062E\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F.',
    'ui.combined.edit-in-file': (line, fileName) => line + ' \u062F\u0631 ' + fileName,
    'ui.guard.paused': (n, list) => '\u062F\u0627\u0646\u0644\u0648\u062F \u0646\u06AF\u0647 \u062F\u0627\u0634\u062A\u0647 \u0634\u062F \u2014 ' + n + ' \u0633\u0624\u0627\u0644 \u0647\u0646\u0648\u0632 \u0628\u062F\u0648\u0646 \u067E\u0627\u0633\u062E \u062A\u0639\u06CC\u06CC\u0646\u200C\u0634\u062F\u0647: ' + list + '.',
    'ui.guard.blocker': (id, fileName, causes) => id + ' \u062F\u0631 ' + fileName + ' (' + causes + ')',
    'ui.guard.allow-anyway': '\u0627\u06CC\u0646 \u0633\u0624\u0627\u0644\u200C\u0647\u0627 \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0631\u062F\u0647\u200C\u0627\u0645 \u2014 \u0628\u0627 \u0627\u06CC\u0646 \u062D\u0627\u0644 \u062F\u0627\u0646\u0644\u0648\u062F \u0631\u0627 \u0645\u062C\u0627\u0632 \u06A9\u0646',
    'ui.grouping.summary': '\u062A\u0631\u062A\u06CC\u0628 \u0648 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0633\u0624\u0627\u0644\u200C\u0647\u0627',
    'ui.grouping.toggle': '\u062C\u062F\u0627 \u06A9\u0631\u062F\u0646 \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC MCQ \u0627\u0632 \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u062A\u0634\u0631\u06CC\u062D\u06CC / SAQ (\u062F\u0648 \u0628\u062E\u0634 \u062F\u0631 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0648 \u062F\u0631 \u062F\u0627\u0646\u0644\u0648\u062F)',
    'ui.grouping.first-mcq': '\u0646\u062E\u0633\u062A \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC MCQ',
    'ui.grouping.first-essay': '\u0646\u062E\u0633\u062A \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u062A\u0634\u0631\u06CC\u062D\u06CC / SAQ',
    'ui.grouping.hint': '\u062E\u0627\u0645\u0648\u0634: \u0622\u0632\u0645\u0648\u0646 \u062A\u0631\u062A\u06CC\u0628 \u062E\u0648\u062F\u0634 \u0631\u0627 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F. \u0631\u0648\u0634\u0646: \u062F\u0648 \u0646\u0648\u0639 \u0633\u0624\u0627\u0644 \u062F\u0631 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0648 \u062F\u0631 \u062F\u0627\u0646\u0644\u0648\u062F \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062F\u0648 \u0628\u062E\u0634 \u0645\u06CC\u200C\u0622\u06CC\u0646\u062F \u2014 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F \u06A9\u062F\u0627\u0645 \u0628\u062E\u0634 \u0627\u0648\u0644 \u0628\u06CC\u0627\u06CC\u062F\u061B \u06A9\u0634\u06CC\u062F\u0646 \u0648 \u0631\u0647\u0627 \u06A9\u0631\u062F\u0646 \u0648 \u00AB\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u0628\u0627\u0644\u0627 / \u067E\u0627\u06CC\u06CC\u0646\u00BB \u0647\u0645\u0686\u0646\u0627\u0646 \u062F\u0631\u0648\u0646 \u0647\u0631 \u0628\u062E\u0634 \u062A\u0631\u062A\u06CC\u0628 \u0631\u0627 \u0639\u0648\u0636 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A: \u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0631\u0627 \u062E\u0627\u0645\u0648\u0634 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'ui.gaps.banner': (n) => '\u0634\u0646\u0627\u0633\u0627\u06CC\u06CC \u0634\u062F: ' + n + ' \u067E\u0631\u0633\u0634 \u06AF\u0645\u200C\u0634\u062F\u0647:',
    'ui.gaps.recover': (code) => '\u21BA \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u067E\u0631\u0633\u0634 ' + code,
    'ui.gaps.dialog-title': (code) => '\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u067E\u0631\u0633\u0634 \u06AF\u0645\u200C\u0634\u062F\u0647 ' + code,
    'ui.gaps.paste-label': '\u0645\u062A\u0646 \u067E\u0631\u0633\u0634 \u0631\u0627 \u0627\u06CC\u0646\u062C\u0627 \u0628\u0686\u0633\u0628\u0627\u0646\u06CC\u062F (\u0645\u062A\u0646 \u0633\u0627\u062F\u0647 \u06A9\u0627\u0641\u06CC \u0627\u0633\u062A):',
    'ui.gaps.paste-hint': '\u0645\u062A\u0646 \u0633\u0627\u062F\u0647 \u2014 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0647\u0645\u200C\u0632\u0645\u0627\u0646 \u0628\u0627 \u0686\u0633\u0628\u0627\u0646\u062F\u0646\u060C \u067E\u0631\u0633\u0634 \u0631\u0627 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0645\u06CC\u200C\u06A9\u0646\u062F\u061B \u0642\u0627\u0644\u0628\u200C\u0628\u0646\u062F\u06CC \u0648 \u062A\u0635\u0627\u0648\u06CC\u0631 \u062D\u0641\u0638 \u0646\u0645\u06CC\u200C\u0634\u0648\u0646\u062F.',
    'ui.gaps.preview-empty': '\u067E\u0631\u0633\u0634 \u0631\u0627 \u062F\u0631 \u0628\u0627\u0644\u0627 \u0628\u0686\u0633\u0628\u0627\u0646\u06CC\u062F \u2014 \u0627\u06CC\u0646 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F \u0686\u0647 \u0686\u06CC\u0632\u06CC \u0627\u0641\u0632\u0648\u062F\u0647 \u062E\u0648\u0627\u0647\u062F \u0634\u062F.',
    'ui.gaps.type-label': '\u0646\u0648\u0639 \u067E\u0631\u0633\u0634:',
    'ui.gaps.type-mcq': 'MCQ \u2014 \u0686\u0646\u062F\u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC',
    'ui.gaps.type-saq': 'SAQ \u2014 \u067E\u0627\u0633\u062E \u06A9\u0648\u062A\u0627\u0647 / \u062A\u0634\u0631\u06CC\u062D\u06CC',
    'ui.gaps.preview-code': (code) => '\u06A9\u062F: ' + code,
    'ui.gaps.preview-stem': '\u0645\u062A\u0646 \u067E\u0631\u0633\u0634:',
    'ui.gaps.preview-options': '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627:',
    'ui.gaps.preview-keys': '\u067E\u0627\u0633\u062E \u062F\u0631\u0633\u062A:',
    'ui.gaps.preview-model': '\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647:',
    'ui.gaps.option-correct': '(\u062F\u0631\u0633\u062A)',
    'ui.gaps.confirm': (code) => '\u0627\u0641\u0632\u0648\u062F\u0646 \u067E\u0631\u0633\u0634 ' + code,
    'ui.gaps.cancel': '\u0627\u0646\u0635\u0631\u0627\u0641',
    'ui.add.note-grouped': '\u0627\u0641\u0632\u0648\u062F\u0646 \u0633\u0624\u0627\u0644 (\u062F\u0631 \u0627\u0646\u062A\u0647\u0627\u06CC \u0628\u062E\u0634 \u062E\u0648\u062F\u0634):',
    'ui.add.note': '\u0627\u0641\u0632\u0648\u062F\u0646 \u0633\u0624\u0627\u0644 (\u062F\u0631 \u0627\u0646\u062A\u0647\u0627\u06CC \u0647\u0645\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646):',
    'ui.add.mcq': '\u271A \u0627\u0641\u0632\u0648\u062F\u0646 MCQ',
    'ui.add.mcq-title-grouped': '\u06CC\u06A9 \u0633\u0624\u0627\u0644 \u0686\u0646\u062F\u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC \u062E\u0627\u0644\u06CC \u0628\u0647 \u0627\u0646\u062A\u0647\u0627\u06CC \u0628\u062E\u0634 MCQ \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0686\u0633\u0628\u0627\u0646\u06CC\u062F \u2014 \u06CC\u06A9 MCQ-NN \u062A\u0627\u0632\u0647 \u062F\u0631 \u0627\u062F\u0627\u0645\u0647\u0654 \u0634\u0645\u0627\u0631\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC MCQ \u0647\u0645\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646. \u0628\u06CC\u200C\u06AF\u0632\u06CC\u0646\u0647 \u0648 \u0628\u06CC\u200C\u067E\u0627\u0633\u062E \u0635\u062D\u06CC\u062D \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u0634\u0648\u062F: \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0631\u0627 \u062F\u0631 \u0632\u06CC\u0631 \u0628\u06CC\u0641\u0632\u0627\u06CC\u06CC\u062F \u0648 \u06CC\u06A9\u06CC \u0631\u0627 \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F \u062A\u0627 \u0646\u06AF\u0647\u0628\u0627\u0646 \u062F\u0627\u0646\u0644\u0648\u062F \u0628\u0631\u062F\u0627\u0634\u062A\u0647 \u0634\u0648\u062F. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644 \u2014 \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F \u0648 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0622\u0646 \u0631\u0627 \u062F\u0648\u0631 \u0645\u06CC\u200C\u0631\u06CC\u0632\u062F.',
    'ui.add.mcq-title': '\u06CC\u06A9 \u0633\u0624\u0627\u0644 \u0686\u0646\u062F\u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC \u062E\u0627\u0644\u06CC \u0628\u0647 \u0627\u0646\u062A\u0647\u0627\u06CC \u0647\u0645\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0686\u0633\u0628\u0627\u0646\u06CC\u062F \u2014 \u06CC\u06A9 MCQ-NN \u062A\u0627\u0632\u0647 \u062F\u0631 \u0627\u062F\u0627\u0645\u0647\u0654 \u0634\u0645\u0627\u0631\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC MCQ \u0647\u0645\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646. \u0628\u06CC\u200C\u06AF\u0632\u06CC\u0646\u0647 \u0648 \u0628\u06CC\u200C\u067E\u0627\u0633\u062E \u0635\u062D\u06CC\u062D \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u0634\u0648\u062F: \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0631\u0627 \u062F\u0631 \u0632\u06CC\u0631 \u0628\u06CC\u0641\u0632\u0627\u06CC\u06CC\u062F \u0648 \u06CC\u06A9\u06CC \u0631\u0627 \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F \u062A\u0627 \u0646\u06AF\u0647\u0628\u0627\u0646 \u062F\u0627\u0646\u0644\u0648\u062F \u0628\u0631\u062F\u0627\u0634\u062A\u0647 \u0634\u0648\u062F. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644 \u2014 \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F \u0648 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0622\u0646 \u0631\u0627 \u062F\u0648\u0631 \u0645\u06CC\u200C\u0631\u06CC\u0632\u062F.',
    'ui.add.saq': '\u271A \u0627\u0641\u0632\u0648\u062F\u0646 SAQ / \u062A\u0634\u0631\u06CC\u062D\u06CC',
    'ui.add.essay-title-grouped': '\u06CC\u06A9 \u0633\u0624\u0627\u0644 \u062A\u0634\u0631\u06CC\u062D\u06CC \u062E\u0627\u0644\u06CC \u0628\u0647 \u0627\u0646\u062A\u0647\u0627\u06CC \u0628\u062E\u0634 \u062A\u0634\u0631\u06CC\u062D\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0686\u0633\u0628\u0627\u0646\u06CC\u062F \u2014 \u06CC\u06A9 SAQ-NN \u062A\u0627\u0632\u0647 \u062F\u0631 \u0627\u062F\u0627\u0645\u0647\u0654 \u0634\u0645\u0627\u0631\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC SAQ \u0647\u0645\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646. \u0628\u06CC\u200C\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 \u0648 \u0628\u06CC\u200C\u0646\u0645\u0631\u0647 \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u0634\u0648\u062F\u060C \u062F\u0642\u06CC\u0642\u0627\u064B \u0645\u0627\u0646\u0646\u062F \u06CC\u06A9 \u0633\u0624\u0627\u0644 \u062A\u0634\u0631\u06CC\u062D\u06CC \u062A\u062C\u0632\u06CC\u0647\u200C\u0634\u062F\u0647 \u06A9\u0647 \u0647\u06CC\u0686\u200C\u06A9\u062F\u0627\u0645 \u0631\u0627 \u0646\u062F\u0627\u0631\u062F: \u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 \u0631\u0627 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F \u062A\u0627 \u0646\u06AF\u0647\u0628\u0627\u0646 \u062F\u0627\u0646\u0644\u0648\u062F \u0628\u0631\u062F\u0627\u0634\u062A\u0647 \u0634\u0648\u062F (\u0646\u0645\u0631\u0647 0 \u0645\u06CC\u200C\u0645\u0627\u0646\u062F \u2014 \u062A\u0627\u06CC\u067E \u067E\u0627\u0633\u062E \u0647\u0631\u06AF\u0632 \u0646\u0645\u0631\u0647\u200C\u0627\u06CC \u0646\u0645\u06CC\u200C\u0633\u0627\u0632\u062F). \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644 \u2014 \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F \u0648 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0622\u0646 \u0631\u0627 \u062F\u0648\u0631 \u0645\u06CC\u200C\u0631\u06CC\u0632\u062F.',
    'ui.add.essay-title': '\u06CC\u06A9 \u0633\u0624\u0627\u0644 \u062A\u0634\u0631\u06CC\u062D\u06CC \u062E\u0627\u0644\u06CC \u0628\u0647 \u0627\u0646\u062A\u0647\u0627\u06CC \u0647\u0645\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0686\u0633\u0628\u0627\u0646\u06CC\u062F \u2014 \u06CC\u06A9 SAQ-NN \u062A\u0627\u0632\u0647 \u062F\u0631 \u0627\u062F\u0627\u0645\u0647\u0654 \u0634\u0645\u0627\u0631\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC SAQ \u0647\u0645\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646. \u0628\u06CC\u200C\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 \u0648 \u0628\u06CC\u200C\u0646\u0645\u0631\u0647 \u0622\u063A\u0627\u0632 \u0645\u06CC\u200C\u0634\u0648\u062F\u060C \u062F\u0642\u06CC\u0642\u0627\u064B \u0645\u0627\u0646\u0646\u062F \u06CC\u06A9 \u0633\u0624\u0627\u0644 \u062A\u0634\u0631\u06CC\u062D\u06CC \u062A\u062C\u0632\u06CC\u0647\u200C\u0634\u062F\u0647 \u06A9\u0647 \u0647\u06CC\u0686\u200C\u06A9\u062F\u0627\u0645 \u0631\u0627 \u0646\u062F\u0627\u0631\u062F: \u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 \u0631\u0627 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F \u062A\u0627 \u0646\u06AF\u0647\u0628\u0627\u0646 \u062F\u0627\u0646\u0644\u0648\u062F \u0628\u0631\u062F\u0627\u0634\u062A\u0647 \u0634\u0648\u062F (\u0646\u0645\u0631\u0647 0 \u0645\u06CC\u200C\u0645\u0627\u0646\u062F \u2014 \u062A\u0627\u06CC\u067E \u067E\u0627\u0633\u062E \u0647\u0631\u06AF\u0632 \u0646\u0645\u0631\u0647\u200C\u0627\u06CC \u0646\u0645\u06CC\u200C\u0633\u0627\u0632\u062F). \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644 \u2014 \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F \u0648 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0622\u0646 \u0631\u0627 \u062F\u0648\u0631 \u0645\u06CC\u200C\u0631\u06CC\u0632\u062F.',
    'ui.add.paste': '\u271A \u0686\u0633\u0628\u0627\u0646\u062F\u0646 \u06CC\u06A9 \u0633\u0624\u0627\u0644\u2026',
    'ui.add.paste-title-grouped': '\u06a9\u0644 \u0633\u0624\u0627\u0644 \u0631\u0627 \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u0645\u062a\u0646 \u0633\u0627\u062f\u0647 \u0628\u0686\u0633\u0628\u0627\u0646\u06cc\u062f \u2014 MCQ \u06cc\u0627 SAQ / \u062a\u0634\u0631\u06cc\u062d\u06cc \u2014 \u062a\u0627 \u062f\u0631 \u067e\u0627\u06cc\u0627\u0646 \u0628\u062e\u0634 \u062e\u0648\u062f\u0634 \u062f\u0631 \u0627\u06cc\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0647\u200c\u0634\u06a9\u0644 \u06cc\u06a9 MCQ-NN \u06cc\u0627 SAQ-NN \u062a\u0627\u0632\u0647 \u0636\u0645\u06cc\u0645\u0647 \u0634\u0648\u062f\u061b \u0646\u0648\u0639 \u0633\u0624\u0627\u0644 \u0631\u0627 \u062e\u0648\u062f\u0650 \u0686\u0633\u0628\u0627\u0646\u062f\u0647 \u0646\u0634\u0627\u0646 \u0645\u06cc\u200c\u062f\u0647\u062f \u06cc\u0627 \u062e\u0648\u062f\u062a\u0627\u0646 \u0628\u0631\u0645\u06cc\u200c\u06af\u0632\u06cc\u0646\u06cc\u062f \u0648 \u0645\u062a\u0646 \u0628\u0647 \u0647\u0645\u0627\u0646 \u0641\u06cc\u0644\u062f\u0647\u0627\u06cc \u0647\u0645\u06cc\u0634\u06af\u06cc \u0642\u0627\u0628\u0644\u200c\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0634\u06a9\u0633\u062a\u0647 \u0645\u06cc\u200c\u0634\u0648\u062f: \u0628\u062f\u0646\u0647\u0654 \u0633\u0624\u0627\u0644\u060c \u06af\u0632\u06cc\u0646\u0647\u200c\u0647\u0627 \u0628\u0627 \u0646\u0634\u0627\u0646\u0647\u0654 \u067e\u0627\u0633\u062e \u062f\u0631\u0633\u062a\u060c \u06cc\u0627 \u067e\u0627\u0633\u062e \u0646\u0645\u0648\u0646\u0647. \u062a\u062c\u0632\u06cc\u0647 \u0641\u0642\u0637 \u0631\u0648\u06cc \u0647\u0645\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647 \u0627\u062c\u0631\u0627 \u0645\u06cc\u200c\u0634\u0648\u062f \u2014 \u0647\u06cc\u0686 \u0686\u06cc\u0632\u06cc \u0628\u0647 \u0647\u06cc\u0686\u200c\u062c\u0627 \u0641\u0631\u0633\u062a\u0627\u062f\u0647 \u0646\u0645\u06cc\u200c\u0634\u0648\u062f \u0648 \u0647\u06cc\u0686 \u0646\u0645\u0631\u0647\u200c\u0627\u06cc \u0627\u0632 \u062e\u0648\u062f \u0633\u0627\u062e\u062a\u0647 \u0646\u0645\u06cc\u200c\u0634\u0648\u062f: \u0686\u0633\u0628\u0627\u0646\u062f\u0647\u200c\u0627\u06cc \u06a9\u0647 \u0646\u0634\u0627\u0646\u0647\u0654 \u067e\u0627\u0633\u062e \u06cc\u0627 \u067e\u0627\u0633\u062e \u0646\u0645\u0648\u0646\u0647 \u0646\u062f\u0627\u0631\u062f\u060c \u062f\u0642\u06cc\u0642\u0627\u064b \u0645\u0627\u0646\u0646\u062f \u0633\u0624\u0627\u0644 \u062e\u0627\u0644\u06cc\u200c\u0627\u06cc \u06a9\u0647 \u0628\u0627 \u06a9\u0644\u06cc\u06a9 \u0627\u0641\u0632\u0648\u062f\u0647 \u0634\u062f\u0647\u060c \u0628\u0627 \u067e\u0631\u0686\u0645 \u0634\u0631\u0648\u0639 \u0645\u06cc\u200c\u06a9\u0646\u062f. \u0641\u0642\u0637 \u0647\u0645\u06cc\u0646 \u062a\u0628\u062f\u06cc\u0644 \u2014 \u0641\u0627\u06cc\u0644 .docx \u0631\u0648\u06cc \u062f\u06cc\u0633\u06a9 \u0647\u0631\u06af\u0632 \u062f\u0633\u062a \u0646\u0645\u06cc\u200c\u062e\u0648\u0631\u062f \u0648 \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u062f\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062d\u0647 \u0622\u0646 \u0631\u0627 \u062f\u0648\u0631 \u0645\u06cc\u200c\u0631\u06cc\u0632\u062f.',
    'ui.add.paste-title': '\u06a9\u0644 \u0633\u0624\u0627\u0644 \u0631\u0627 \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u0645\u062a\u0646 \u0633\u0627\u062f\u0647 \u0628\u0686\u0633\u0628\u0627\u0646\u06cc\u062f \u2014 MCQ \u06cc\u0627 SAQ / \u062a\u0634\u0631\u06cc\u062d\u06cc \u2014 \u062a\u0627 \u062f\u0631 \u067e\u0627\u06cc\u0627\u0646 \u0647\u0645\u06cc\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0647\u200c\u0634\u06a9\u0644 \u06cc\u06a9 MCQ-NN \u06cc\u0627 SAQ-NN \u062a\u0627\u0632\u0647 \u0636\u0645\u06cc\u0645\u0647 \u0634\u0648\u062f\u061b \u0646\u0648\u0639 \u0633\u0624\u0627\u0644 \u0631\u0627 \u062e\u0648\u062f\u0650 \u0686\u0633\u0628\u0627\u0646\u062f\u0647 \u0646\u0634\u0627\u0646 \u0645\u06cc\u200c\u062f\u0647\u062f \u06cc\u0627 \u062e\u0648\u062f\u062a\u0627\u0646 \u0628\u0631\u0645\u06cc\u200c\u06af\u0632\u06cc\u0646\u06cc\u062f \u0648 \u0645\u062a\u0646 \u0628\u0647 \u0647\u0645\u0627\u0646 \u0641\u06cc\u0644\u062f\u0647\u0627\u06cc \u0647\u0645\u06cc\u0634\u06af\u06cc \u0642\u0627\u0628\u0644\u200c\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0634\u06a9\u0633\u062a\u0647 \u0645\u06cc\u200c\u0634\u0648\u062f: \u0628\u062f\u0646\u0647\u0654 \u0633\u0624\u0627\u0644\u060c \u06af\u0632\u06cc\u0646\u0647\u200c\u0647\u0627 \u0628\u0627 \u0646\u0634\u0627\u0646\u0647\u0654 \u067e\u0627\u0633\u062e \u062f\u0631\u0633\u062a\u060c \u06cc\u0627 \u067e\u0627\u0633\u062e \u0646\u0645\u0648\u0646\u0647. \u062a\u062c\u0632\u06cc\u0647 \u0641\u0642\u0637 \u0631\u0648\u06cc \u0647\u0645\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647 \u0627\u062c\u0631\u0627 \u0645\u06cc\u200c\u0634\u0648\u062f \u2014 \u0647\u06cc\u0686 \u0686\u06cc\u0632\u06cc \u0628\u0647 \u0647\u06cc\u0686\u200c\u062c\u0627 \u0641\u0631\u0633\u062a\u0627\u062f\u0647 \u0646\u0645\u06cc\u200c\u0634\u0648\u062f \u0648 \u0647\u06cc\u0686 \u0646\u0645\u0631\u0647\u200c\u0627\u06cc \u0627\u0632 \u062e\u0648\u062f \u0633\u0627\u062e\u062a\u0647 \u0646\u0645\u06cc\u200c\u0634\u0648\u062f: \u0686\u0633\u0628\u0627\u0646\u062f\u0647\u200c\u0627\u06cc \u06a9\u0647 \u0646\u0634\u0627\u0646\u0647\u0654 \u067e\u0627\u0633\u062e \u06cc\u0627 \u067e\u0627\u0633\u062e \u0646\u0645\u0648\u0646\u0647 \u0646\u062f\u0627\u0631\u062f\u060c \u062f\u0642\u06cc\u0642\u0627\u064b \u0645\u0627\u0646\u0646\u062f \u0633\u0624\u0627\u0644 \u062e\u0627\u0644\u06cc\u200c\u0627\u06cc \u06a9\u0647 \u0628\u0627 \u06a9\u0644\u06cc\u06a9 \u0627\u0641\u0632\u0648\u062f\u0647 \u0634\u062f\u0647\u060c \u0628\u0627 \u067e\u0631\u0686\u0645 \u0634\u0631\u0648\u0639 \u0645\u06cc\u200c\u06a9\u0646\u062f. \u0641\u0642\u0637 \u0647\u0645\u06cc\u0646 \u062a\u0628\u062f\u06cc\u0644 \u2014 \u0641\u0627\u06cc\u0644 .docx \u0631\u0648\u06cc \u062f\u06cc\u0633\u06a9 \u0647\u0631\u06af\u0632 \u062f\u0633\u062a \u0646\u0645\u06cc\u200c\u062e\u0648\u0631\u062f \u0648 \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u062f\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062d\u0647 \u0622\u0646 \u0631\u0627 \u062f\u0648\u0631 \u0645\u06cc\u200c\u0631\u06cc\u0632\u062f.',
    'ui.pasteadd.dialog-title': '\u0627\u0641\u0632\u0648\u062f\u0646 \u0633\u0624\u0627\u0644 \u0628\u0627 \u0686\u0633\u0628\u0627\u0646\u062f\u0646',
    'ui.card.parse-failed': '\uD83D\uDD58 \u062A\u062C\u0632\u06CC\u0647 \u0634\u06A9\u0633\u062A \u062E\u0648\u0631\u062F',
    'ui.card.error': (m) => '\u062E\u0637\u0627: ' + m,
    'ui.card.zero-status': (m) => (m ? '\u062A\u062C\u0632\u06CC\u0647 \u0634\u062F: 0 \u0633\u0624\u0627\u0644 \u00B7 0 MCQ \u00B7 0 \u062A\u0634\u0631\u06CC\u062D\u06CC \u00B7 \u0645\u0627\u0698\u0648\u0644 ' + m : '\u062A\u062C\u0632\u06CC\u0647 \u0634\u062F: 0 \u0633\u0624\u0627\u0644 \u00B7 0 MCQ \u00B7 0 \u062A\u0634\u0631\u06CC\u062D\u06CC \u00B7 \u0645\u0627\u0698\u0648\u0644 ?'),
    'ui.card.not-recognised': '\u0622\u0632\u0645\u0648\u0646 \u062A\u0634\u062E\u06CC\u0635 \u0646\u0634\u062F: 0 \u0633\u0624\u0627\u0644 \u2014 \u062F\u0627\u0646\u0644\u0648\u062F \u0648 \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u062E\u0627\u0645\u0648\u0634\u200C\u0627\u0646\u062F',
    'ui.card.editing-on': '\u270E \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0631\u0648\u0634\u0646 \u2014 \u0628\u0631\u0627\u06CC \u062E\u0627\u0645\u0648\u0634\u200C\u06A9\u0631\u062F\u0646 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F',
    'ui.card.editing-off': '\u270E \u0631\u0648\u0634\u0646\u200C\u06A9\u0631\u062F\u0646 \u0648\u06CC\u0631\u0627\u06CC\u0634 (\u0645\u062A\u0646 \u0633\u0624\u0627\u0644\u060C \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u060C \u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u062A\u0635\u062D\u06CC\u062D)',
    'ui.card.folds-title': '\u0647\u0645\u0647\u0654 \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u0627\u06CC\u0646 \u06A9\u0627\u0631\u062A \u0631\u0627 \u06CC\u06A9\u200C\u062C\u0627 \u0628\u0627\u0632 \u06A9\u0646\u06CC\u062F \u2014 \u06CC\u0627 \u0648\u0642\u062A\u06CC \u0647\u0645\u0647 \u0627\u0632 \u0642\u0628\u0644 \u0628\u0627\u0632\u0646\u062F\u060C \u0647\u0645\u0647 \u0631\u0627 \u0628\u0628\u0646\u062F\u06CC\u062F.',
    'ui.card.expand-all': '\u0628\u0627\u0632\u06A9\u0631\u062F\u0646 \u0647\u0645\u0647\u0654 \u0633\u0624\u0627\u0644\u200C\u0647\u0627',
    'ui.card.collapse-all': '\u0628\u0633\u062A\u0646 \u0647\u0645\u0647\u0654 \u0633\u0624\u0627\u0644\u200C\u0647\u0627',
    'ui.card.reset': '\u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646',
    'ui.card.reset-title': '\u0647\u0645\u0647\u0654 \u062A\u063A\u06CC\u06CC\u0631\u0627\u062A \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A \u0631\u0627 \u06CC\u06A9\u200C\u062C\u0627 \u062F\u0648\u0631 \u0628\u0631\u06CC\u0632\u06CC\u062F \u2014 \u067E\u0627\u0633\u062E\u200C\u0647\u0627\u06CC \u062A\u0627\u06CC\u067E\u200C\u0634\u062F\u0647\u060C \u062A\u06CC\u06A9\u200C\u0647\u0627\u06CC \u062F\u0633\u062A\u06CC\u060C \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0645\u062A\u0646\u060C \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0627\u0641\u0632\u0648\u062F\u0647 \u06CC\u0627 \u062D\u0630\u0641\u200C\u0634\u062F\u0647\u060C \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u062D\u0630\u0641\u200C\u0634\u062F\u0647\u060C \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u0627\u0641\u0632\u0648\u062F\u0647\u060C \u062A\u063A\u06CC\u06CC\u0631 \u062A\u0635\u0648\u06CC\u0631\u0647\u0627\u060C \u062A\u0631\u062A\u06CC\u0628 \u0648 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u062F\u0644\u062E\u0648\u0627\u0647 \u062E\u0648\u062F\u062A\u0627\u0646 \u2014 \u0627\u0632 \u0637\u0631\u06CC\u0642 \u06CC\u06A9 \u062A\u062C\u0632\u06CC\u0647\u0654 \u0641\u0648\u0631\u06CC\u060C \u062F\u0642\u06CC\u0642\u0627\u064B \u0645\u0627\u0646\u0646\u062F \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644: \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F \u0648 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0647\u0645\u06CC\u0646 \u06A9\u0627\u0631 \u0631\u0627 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'ui.card.reset-aria': '\u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u062F\u0646 \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0628\u0647 \u062A\u0628\u062F\u06CC\u0644 \u0627\u0635\u0644\u06CC\u200C\u0627\u0634',
    'ui.student.see': '\u062F\u06CC\u062F\u0646 \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 (Moodle)',
    'ui.student.back': '\u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0646\u0645\u0627\u06CC \u0645\u0624\u0644\u0641',
    'ui.folds.review-list': '\u0641\u0647\u0631\u0633\u062A \u0628\u0631\u0631\u0633\u06CC',
    'ui.folds.review-summary': (lines, notes) => lines + ' \u0633\u0637\u0631 \u062E\u0631\u0648\u062C\u06CC \u06AF\u0631\u0641\u062A\u0647 \u0646\u0634\u062F' + (notes ? ' \u00B7 ' + notes + ' \u06CC\u0627\u062F\u062F\u0627\u0634\u062A \u0627\u0632 \u062A\u0628\u062F\u06CC\u0644' : ''),
    'ui.editnote': '\u270E \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0631\u0648\u0634\u0646 \u0627\u0633\u062A: \u0645\u0633\u062A\u0642\u06CC\u0645 \u062F\u0631 \u0633\u0624\u0627\u0644\u060C \u062F\u0631 \u06AF\u0632\u06CC\u0646\u0647 \u06CC\u0627 \u062F\u0631 \u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627\u06CC \u062A\u0635\u062D\u06CC\u062D \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F \u0648 \u0628\u0631\u0627\u06CC \u062D\u0641\u0638 \u0634\u062F\u0646\u060C \u0628\u06CC\u0631\u0648\u0646 \u0627\u0632 \u0622\u0646 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F. \u062F\u0631\u0634\u062A\u06CC/\u0645\u0648\u0631\u0628\u06CC/\u0631\u0646\u06AF: \u062F\u06A9\u0645\u0647\u200C\u0647\u0627\u06CC B / I / U \u0648 \u0631\u0646\u06AF \u062F\u0631\u0648\u0646 \u0647\u0631 \u0633\u0624\u0627\u0644 (Ctrl+B / Ctrl+I / Ctrl+U \u0647\u0645 \u06A9\u0627\u0631 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F). \uD83D\uDDBC \u062A\u0635\u0648\u06CC\u0631 \u06CC\u06A9 PNG\u060C JPEG\u060C GIF \u06CC\u0627 WebP \u0631\u0627 \u062F\u0631 \u0645\u062D\u0644 \u0645\u06A9\u0627\u0646\u200C\u0646\u0645\u0627 \u062F\u0631 \u0645\u062A\u0646 \u0633\u0624\u0627\u0644 \u06CC\u0627 \u062F\u0631 \u067E\u0627\u0633\u062E \u062F\u0631\u062C \u0645\u06CC\u200C\u06A9\u0646\u062F \u2014 \u0627\u06AF\u0631 \u0627\u0632 \u0642\u0628\u0644 \u062F\u0642\u06CC\u0642\u0627\u064B \u06CC\u06A9 \u062A\u0635\u0648\u06CC\u0631 \u0622\u0646\u200C\u062C\u0627 \u0628\u0627\u0634\u062F\u060C \u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC\u0634 \u0631\u0627 \u0639\u0648\u0636 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0648 \u0646\u0627\u0645 \u0641\u0627\u06CC\u0644\u0634 \u0631\u0627 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F. Enter \u0647\u0631\u06AF\u0632 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC \u0631\u0627 \u0646\u0645\u06CC\u200C\u0634\u06A9\u0646\u062F. \u271A \u06AF\u0632\u06CC\u0646\u0647\u200C\u0627\u06CC \u0645\u06CC\u200C\u0627\u0641\u0632\u0627\u06CC\u062F\u061B \u2715 \u06CC\u06A9\u06CC \u0631\u0627 \u0645\u06CC\u200C\u06A9\u064E\u0646\u062F (\u0639\u0644\u0627\u0645\u062A\u200C\u0627\u0634 \u0647\u0645 \u0645\u06CC\u200C\u0631\u0648\u062F\u061B \u0647\u0645\u06CC\u0634\u0647 \u062F\u0633\u062A\u200C\u06A9\u0645 \u06CC\u06A9 \u06AF\u0632\u06CC\u0646\u0647 \u0628\u0627\u0642\u06CC \u0645\u06CC\u200C\u0645\u0627\u0646\u062F). \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627 \u0641\u0642\u0637 \u0628\u0647 \u0647\u0645\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644 \u0645\u0631\u0628\u0648\u0637\u200C\u0627\u0646\u062F \u2014 \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F\u061B \u21BA \u062F\u0631\u0648\u0646 \u0633\u0624\u0627\u0644 \u0647\u0645\u0627\u0646 \u0633\u0624\u0627\u0644 \u0631\u0627 \u0628\u0647 \u062D\u0627\u0644\u062A \u0627\u0648\u0644 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F\u061B \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0647\u0645\u0647\u0654 \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627 \u0631\u0627 \u062F\u0648\u0631 \u0645\u06CC\u200C\u0631\u06CC\u0632\u062F.',
    'ui.editnote.summary': '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0631\u0648\u0634\u0646 \u0627\u0633\u062a \u2014 \u0642\u0648\u0627\u0639\u062f \u0648\u06cc\u0631\u0627\u06cc\u0634',
    'ui.folds.opt-ghost': '(\u06AF\u0632\u06CC\u0646\u0647 \u0631\u0627 \u0627\u06CC\u0646\u200C\u062C\u0627 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F)',
    'ui.folds.grader-ghost': '(\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647\u0654 \u0645\u0641\u0642\u0648\u062F \u0631\u0627 \u0627\u06CC\u0646\u200C\u062C\u0627 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F \u2014 \u0645\u0635\u062D\u062D\u0627\u0646 \u0645\u06CC\u200C\u0628\u06CC\u0646\u0646\u062F\u060C \u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u0647\u0631\u06AF\u0632)',
    'ui.card.status': (qs, mcq, essay, m, p) => '\u062A\u062C\u0632\u06CC\u0647 \u0634\u062F: ' + qs + ' \u0633\u0624\u0627\u0644 \u00B7 ' + mcq + ' MCQ \u00B7 ' + essay + ' \u062A\u0634\u0631\u06CC\u062D\u06CC \u00B7 \u0645\u0627\u0698\u0648\u0644 ' + m + (p ? ' \u00B7 ' + p : ''),
    /* V/Round V part 5 (v4e): the card's marks-total line + the zero
       alert's text, fa culture (PROVISIONAL; banner family, never a dialog). */
    'ui.card.marks-total': '\u0645\u062C\u0645\u0648\u0639 \u0646\u0645\u0631\u0647\u200C\u0647\u0627\u06CC \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC:',
    'ui.card.marks-zero': '\u0647\u0634\u062F\u0627\u0631 \u0646\u0645\u0631\u0647: \u0645\u062C\u0645\u0648\u0639 \u0646\u0645\u0631\u0647\u200C\u0647\u0627\u06CC \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC 0 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 \u0647\u0631 \u0633\u0648\u0627\u0644 \u062D\u0641\u0638\u200C\u0634\u062F\u0647 \u0628\u0627 \u0646\u0645\u0631\u0647\u0654 0 \u0628\u0647 \u062E\u0631\u0648\u062C\u06CC \u0645\u06CC\u200C\u0631\u0648\u062F. \u0645\u0642\u062F\u0627\u0631\u200C\u0647\u0627\u06CC \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0648 \u0642\u0648\u0627\u0639\u0644\u062F \u0646\u0645\u0631\u0647\u0654 \u0645\u062A\u0646\u06CC \u0631\u0627 \u062F\u0631 \u062A\u0646\u0636\u06CC\u0645\u0627\u062A \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F\u060C \u06CC\u0627 \u0646\u0645\u0631\u0647\u200C\u0647\u0627 \u0631\u0627 \u0631\u0648\u06CC \u062E\u0648\u062F\u0650 \u0633\u0648\u0627\u0644\u200C\u0647\u0627 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F.',
    'ui.card.flags-to-review': (n) => n + ' \u067E\u0631\u0686\u0645 \u0628\u0631\u0627\u06CC \u0628\u0631\u0631\u0633\u06CC',
    'ui.card.flags-cross-ref': (refs) => ' \u2014 ' + refs + ' \u2014 \u0628\u0631\u0627\u06CC \u0628\u0627\u0632\u06A9\u0631\u062F\u0646 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F',
    'ui.card.answer-key': (code) => '\u06A9\u0644\u06CC\u062F \u067E\u0627\u0633\u062E: ' + code,
    'ui.card.math-chip': (n) => n + ' \u0645\u0639\u0627\u062F\u0644\u0647 \u2192 LaTeX',
    'ui.card.images-chip': (n) => n + ' \u062A\u0635\u0648\u06CC\u0631',
    'ui.card.removed-chip': (list) => '\u062D\u0630\u0641\u200C\u0634\u062F\u0647\u200C\u0647\u0627: ' + list,
    'ui.card.added-chip': (list) => '\u0627\u0641\u0632\u0648\u062F\u0647\u200C\u0647\u0627: ' + list,
    'ui.card.custom-order-chip': '\u062A\u0631\u062A\u06CC\u0628 \u0633\u0624\u0627\u0644\u200C\u0647\u0627: \u062F\u0644\u062E\u0648\u0627\u0647 \u2014 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634\u060C \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u0648 \u062F\u0627\u0646\u0644\u0648\u062F \u0647\u0645\u06AF\u06CC \u0627\u0632 \u062A\u0631\u062A\u06CC\u0628 \u0634\u0645\u0627 \u067E\u06CC\u0631\u0648\u06CC \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F (\u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u062A\u0631\u062A\u06CC\u0628 \u0627\u0635\u0644\u06CC \u0631\u0627 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F)',
    'ui.card.grouping-chip': (first) => '\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0633\u0624\u0627\u0644\u200C\u0647\u0627: \u0631\u0648\u0634\u0646 \u2014 ' + first,
    'ui.card.dropped-chip': (n) => '\u0633\u0637\u0631\u0647\u0627\u06CC \u0642\u0627\u0644\u0628\u06CC \u06A9\u0646\u0627\u0631\u06AF\u0630\u0627\u0634\u062A\u0647\u200C\u0634\u062F\u0647: ' + n,
    'ui.card.census-chip': (txt) => '\u0633\u0631\u0634\u0645\u0627\u0631\u06CC \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC: ' + txt,
    'ui.card.stopped-chip': (phrase, n) => '\u062A\u0628\u062F\u06CC\u0644 \u062F\u0631 \u00AB' + phrase + '\u00BB \u0645\u062A\u0648\u0642\u0641 \u0634\u062F \u2014 ' + n + ' \u0633\u0637\u0631 \u0628\u0639\u062F \u0627\u0632 \u0622\u0646 \u06A9\u0646\u0627\u0631 \u06AF\u0630\u0627\u0634\u062A\u0647 \u0634\u062F (\u0641\u0647\u0631\u0633\u062A \u06A9\u0627\u0645\u0644 \u062F\u0631 \u00AB\u0641\u0647\u0631\u0633\u062A \u0628\u0631\u0631\u0633\u06CC\u00BB \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646 \u06A9\u0627\u0631\u062A)',
    'ui.style.unmarked': '\u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC\u200C\u0646\u0634\u062F\u0647',
    'ui.grouping.section-mcq': (n) => '\u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC MCQ (' + n + ')',
    'ui.grouping.section-essay': (n) => '\u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u062A\u0634\u0631\u06CC\u062D\u06CC / SAQ (' + n + ')',
    'ui.folds.grip-title': '\u0628\u0631\u0627\u06CC \u062C\u0627\u0628\u0647\u200C\u062C\u0627\u06CC\u06CC \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0628\u06A9\u0634\u06CC\u062F \u2014 \u0622\u0646 \u0631\u0627 \u0645\u0633\u062A\u0642\u06CC\u0645 \u0631\u0648\u06CC \u0633\u0624\u0627\u0644 \u062F\u06CC\u06AF\u0631\u06CC \u0631\u0647\u0627 \u06A9\u0646\u06CC\u062F \u062A\u0627 \u062F\u0631\u0633\u062A \u062C\u0644\u0648\u062A\u0631 \u0627\u0632 \u0622\u0646 \u0628\u0646\u0634\u06CC\u0646\u062F. \u06CC\u0627 \u0627\u0632 \u00AB\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u0628\u0627\u0644\u0627 / \u067E\u0627\u06CC\u06CC\u0646\u00BB \u062F\u0631 \u062F\u06A9\u0645\u0647\u200C\u0647\u0627\u06CC \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F. \u062A\u0627 \u0648\u0642\u062A\u06CC \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0631\u0648\u0634\u0646 \u0627\u0633\u062A\u060C \u0633\u0624\u0627\u0644\u200C\u0647\u0627 \u062F\u0631 \u0628\u062E\u0634 \u062E\u0648\u062F\u0634\u0627\u0646 \u0645\u06CC\u200C\u0645\u0627\u0646\u0646\u062F.',
    'ui.folds.grip-aria': '\u062C\u0627\u0628\u0647\u200C\u062C\u0627\u06CC\u06CC \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u062F\u0631 \u0633\u0631\u0627\u0633\u0631 \u0647\u0645\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646',
    'ui.folds.essay-qtype': (grade) => (grade ? '\u062A\u0634\u0631\u06CC\u062D\u06CC \u00B7 ' + grade + ' \u0646\u0645\u0631\u0647' : '\u062A\u0634\u0631\u06CC\u062D\u06CC'),
    'ui.folds.marks-chip': (n) => '(' + n + ' \u0646\u0645\u0631\u0647)',
    'ui.folds.marks-assumed': (n) => '\u0645\u0641\u0631\u0636 ' + n + ' \u0646\u0645\u0631\u0647 \u2014 \u062F\u0631 \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u0647\u06CC\u0686 \u0646\u0645\u0631\u0647\u200C\u0627\u06CC \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0630\u06A9\u0631 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A\u060C \u067E\u0633 \u0645\u0642\u062F\u0627\u0631 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0627\u06CC\u0646 \u0646\u0648\u0639 \u0633\u0624\u0627\u0644 \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F (\u0628\u0631\u0627\u06CC \u062A\u063A\u06CC\u06CC\u0631\u060C \u0646\u0645\u0631\u0647 \u0631\u0627 \u062F\u0631 \u06A9\u0627\u062F\u0631 \u0646\u0645\u0631\u0647 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F)',
    'ui.folds.marked-manual': '\u0639\u0644\u0627\u0645\u062A\u200C\u062E\u0648\u0631\u062F\u0647 \u0628\u0627 \u0627\u0646\u062A\u062E\u0627\u0628 \u062F\u0633\u062A\u06CC',
    'ui.folds.marked-via': (style) => '\u0639\u0644\u0627\u0645\u062A\u200C\u062E\u0648\u0631\u062F\u0647 \u0628\u0627 ' + style,
    'ui.folds.not-marked': '\u0628\u06CC\u200C\u0639\u0644\u0627\u0645\u062A \u2014 \u06AF\u0632\u06CC\u0646\u0647\u0654 \u0635\u062D\u06CC\u062D \u0631\u0627 \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646 \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F',
    /* equs (Round A, 8 Dec 2026): per-question grading/shuffle badges (the
       fold-summary chips composed after the marking-style chip) \u2014 fa. */
    'ui.folds.neg-seeded-badge': (pct) => '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A ' + pct + '% \u0645\u06CC\u200C\u06AF\u06CC\u0631\u0646\u062F \u00b7 \u0627\u0632 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A',
    'ui.folds.neg-explicit-badge': (pct) => '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A ' + pct + '% \u0645\u06CC\u200C\u06AF\u06CC\u0631\u0646\u062F \u00b7 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u067E\u0631\u0633\u0634 \u062A\u0646\u0638\u06CC\u0645 \u0634\u062F\u0647',
    'ui.folds.neg-badge-title': '\u0646\u0645\u0631\u0647\u200C\u062F\u0647\u06CC \u0627\u06CC\u0646 \u067E\u0631\u0633\u0634: \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A \u0646\u0634\u0627\u0646\u200C\u062F\u0627\u062F\u0647\u200C\u0634\u062F\u0647 \u0627\u0632 \u0646\u0645\u0631\u0647 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u0646\u062F \u0648 Moodle \u062F\u0642\u06CC\u0642\u0627\u064B \u0647\u0645\u06CC\u0646 \u0645\u0642\u062F\u0627\u0631 \u0631\u0627 \u0645\u06CC\u200C\u0641\u0631\u0633\u062A\u062F \u2014 \u0645\u0642\u062F\u0627\u0631 \u0645\u0646\u0641\u06CC \u06CC\u0639\u0646\u06CC \u06AF\u0632\u06CC\u0646\u0647\u0654 \u0646\u0627\u062F\u0631\u0633\u062A \u0647\u0645\u06CC\u0646 \u0633\u0647\u0645 \u0631\u0627 \u0627\u0632 \u0646\u0645\u0631\u0647 \u06A9\u0645 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u00AB\u0627\u0632 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A\u00BB = \u0647\u0646\u06AF\u0627\u0645 \u0627\u0641\u0632\u0648\u062F\u0646 \u067E\u0631\u0633\u0634 \u062E\u0648\u062F\u06A9\u0627\u0631 \u0646\u0648\u0634\u062A\u0647 \u0634\u062F\u0647 (\u062F\u0631 \u0628\u062E\u0634 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A: \u062F\u0631\u0635\u062F \u0645\u0646\u0641\u06CC \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0628\u0631\u0627\u06CC \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0627\u062F\u0631\u0633\u062A)\u061B \u00AB\u062F\u0631 \u0647\u0645\u06CC\u0646 \u067E\u0631\u0633\u0634 \u062A\u0646\u0638\u06CC\u0645 \u0634\u062F\u0647\u00BB = \u0645\u0642\u062F\u0627\u0631\u06CC \u06A9\u0647 \u062E\u0648\u062F \u0634\u0645\u0627 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u067E\u0631\u0633\u0634 \u0648\u0627\u0631\u062F \u06A9\u0631\u062F\u0647\u200C\u0627\u06CC\u062F.',
    'ui.folds.shuffle-badge-on': '\u062A\u0631\u062A\u06CC\u0628 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u062A\u0635\u0627\u062F\u0641\u06CC \u00b7 \u0648\u0627\u062C\u0628 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u067E\u0631\u0633\u0634',
    'ui.folds.shuffle-badge-off': '\u062A\u0631\u062A\u06CC\u0628 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u062B\u0627\u0628\u062A \u00b7 \u0648\u0627\u062C\u0628 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u067E\u0631\u0633\u0634',
    'ui.folds.shuffle-badge-follow-on': '\u062A\u0631\u062A\u06CC\u0628 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u062A\u0635\u0627\u062F\u0641\u06CC \u00b7 \u0647\u0645\u0631\u0627\u0647 \u062A\u0646\u0638\u06CC\u0645 \u0628\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC',
    'ui.folds.shuffle-badge-follow-off': '\u062A\u0631\u062A\u06CC\u0628 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u062B\u0627\u0628\u062A \u00b7 \u0647\u0645\u0631\u0627\u0647 \u062A\u0646\u0638\u06CC\u0645 \u0628\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC',
    'ui.folds.shuffle-badge-title': '\u062A\u0631\u062A\u06CC\u0628 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0647\u0645\u0627\u0646\u200C\u0637\u0648\u0631\u06CC \u06A9\u0647 Moodle \u0645\u06CC\u200C\u0641\u0631\u0633\u062A\u062F \u2014 \u0627\u0646\u062A\u062E\u0627\u0628 \u0627\u062C\u0628\u0627\u0631\u06CC \u0631\u0648\u0634\u0646/\u062E\u0627\u0645\u0648\u0634 \u062F\u0631 \u0647\u0645\u06CC\u0646 \u067E\u0631\u0633\u0634 \u0628\u0631 \u062A\u0646\u0638\u06CC\u0645 \u0628\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u063A\u0644\u0628\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F\u061B \u062F\u0631 \u063A\u06CC\u0631 \u0627\u06CC\u0646 \u0635\u0648\u0631\u062A \u062A\u0646\u0638\u06CC\u0645 \u0628\u0631\u0648\u0646\u200C\u0631\u06CC\u0632\u06CC \u062A\u0639\u06CC\u06CC\u0646 \u0645\u06CC\u200C\u06A9\u0646\u062F.',
    'ui.folds.pic-replaced': (from, to) => '\u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0634\u062F: ' + from + ' \u2192 ' + to,
    'ui.folds.pic-added': (nm) => '\u062A\u0635\u0648\u06CC\u0631 \u0627\u0641\u0632\u0648\u062F\u0647 \u0634\u062F: ' + nm,
    'ui.folds.pic-replaced-kept': (nm) => '\u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0634\u062F (\u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u062A\u0627\u0632\u0647\u060C \u0646\u0627\u0645 \u0642\u0628\u0644\u06CC): ' + nm,
    'ui.folds.stem-empty': '\u0645\u062A\u0646 \u0633\u0624\u0627\u0644\u0650 \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0634\u062F\u0647 \u0628\u0627 \u062F\u0633\u062A \u0627\u06A9\u0646\u0648\u0646 \u062E\u0627\u0644\u06CC \u0627\u0633\u062A',
    'ui.folds.hand-edited': '\u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0634\u062F\u0647 \u0628\u0627 \u062F\u0633\u062A (\u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644)',
    'ui.folds.preview-note': '\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u2014 \u0622\u0646\u0686\u0647 \u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u062F\u0631 Moodle \u062E\u0648\u0627\u0647\u0646\u062F \u062F\u06CC\u062F:',
    'ui.folds.math-note':
      '\u0628\u062E\u0634 \u0642\u0627\u0628\u0644 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0627\u06CC\u0646 \u067E\u0631\u0633\u0634 \u062F\u0627\u0631\u0627\u06CC \u0645\u0639\u0627\u062F\u0644\u0647 \u0627\u0633\u062A: \u062F\u0631 \u0648\u06CC\u0631\u0627\u06CC\u0634\u06AF\u0631 \u0631\u06CC\u0627\u0636\u06CC \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062C\u0641\u062A \u062E\u0627\u0645 \u062E\u0648\u062F ($$ \u2026 $$ \u06CC\u0627 \\( \u2026 \\)) \u0645\u06CC\u200C\u0645\u0627\u0646\u062F \u2014 \u0686\u06CC\u0632\u06CC \u06A9\u0647 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0645\u06CC\u200C\u06A9\u0646\u06CC\u062F \u062F\u0642\u06CC\u0642\u0627\u064B \u0645\u062A\u0646 \u0645\u0646\u0628\u0639 \u0631\u06CC\u0627\u0636\u06CC \u0627\u0633\u062A\u061B \u0634\u06A9\u0644 \u06A9\u0634\u06CC\u062F\u0647\u200C\u0634\u062F\u0647 \u062F\u0631 \u062E\u0648\u0627\u0646\u062F\u0646 \u0628\u0639\u062F\u06CC \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u062F.',
    'ui.folds.options-note': '\u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 (\u2713 = \u0639\u0644\u0627\u0645\u062A\u200C\u062E\u0648\u0631\u062F\u0647 \u0628\u0647\u200C\u0639\u0646\u0648\u0627\u0646 \u0635\u062D\u06CC\u062D \u2014 \u0628\u0631\u0627\u06CC \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0633\u062A\u06CC \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F \u06CC\u0627 \u0628\u0631\u062F\u0627\u0631\u06CC\u062F\u061B \u0628\u0631\u0627\u06CC \u0633\u0624\u0627\u0644 \u0686\u0646\u062F\u067E\u0627\u0633\u062E\u06CC \u0686\u0646\u062F \u06AF\u0632\u06CC\u0646\u0647 \u0631\u0627 \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F):',
    'ui.folds.mark-title': '\u0639\u0644\u0627\u0645\u062A\u200C\u0632\u062F\u0646 \u06CC\u0627 \u0628\u0631\u062F\u0627\u0634\u062A\u0646 \u0639\u0644\u0627\u0645\u062A \u0627\u06CC\u0646 \u06AF\u0632\u06CC\u0646\u0647 \u0628\u0647\u200C\u0639\u0646\u0648\u0627\u0646 \u067E\u0627\u0633\u062E \u0635\u062D\u06CC\u062D (\u062A\u063A\u06CC\u06CC\u0631 \u062F\u0633\u062A\u06CC)',
    'ui.folds.optdel-keep': '\u062F\u0633\u062A\u200C\u06A9\u0645 \u06CC\u06A9 \u06AF\u0632\u06CC\u0646\u0647 \u0628\u0627\u06CC\u062F \u0628\u0645\u0627\u0646\u062F',
    'ui.folds.optdel': '\u062D\u0630\u0641 \u0627\u06CC\u0646 \u06AF\u0632\u06CC\u0646\u0647 \u2014 \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u0631\u0648\u06CC\u0634 \u0647\u0645 \u0645\u06CC\u200C\u0631\u0648\u062F (\u0633\u0624\u0627\u0644\u06CC \u06A9\u0647 \u06AF\u0632\u06CC\u0646\u0647\u0654 \u0635\u062D\u06CC\u062D\u0650 \u0639\u0644\u0627\u0645\u062A\u200C\u062E\u0648\u0631\u062F\u0647 \u0646\u062F\u0627\u0631\u062F\u060C \u062A\u0627 \u062A\u0639\u06CC\u06CC\u0646 \u0646\u0634\u0648\u062F\u060C \u062F\u0627\u0646\u0644\u0648\u062F \u0631\u0627 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F)',
    'ui.folds.add-option': '\u271A \u0627\u0641\u0632\u0648\u062F\u0646 \u06AF\u0632\u06CC\u0646\u0647 (\u062F\u0631 \u0627\u0646\u062A\u0647\u0627)',
    'ui.folds.manual-note': '\u0628\u0627 \u0627\u0646\u062A\u062E\u0627\u0628 \u062F\u0633\u062A\u06CC \u0634\u0645\u0627 \u0639\u0644\u0627\u0645\u062A \u062E\u0648\u0631\u062F\u0647 \u2014 \u0628\u0631\u0627\u06CC \u0647\u0645\u06CC\u0646 \u0633\u0624\u0627\u0644 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC Word \u0645\u06CC\u200C\u0634\u0648\u062F. \u0628\u0631\u0627\u06CC \u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u062E\u0648\u062F\u06A9\u0627\u0631\u060C \u0627\u0646\u062A\u062E\u0627\u0628 \u062E\u0648\u062F \u0631\u0627 \u0628\u0631\u062F\u0627\u0631\u06CC\u062F.',
    'ui.folds.indicative-note': '\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 (\u0641\u0642\u0637 \u0628\u0631\u0627\u06CC \u0645\u0635\u062D\u062D\u0627\u0646\u060C \u0627\u0632 \u0637\u0631\u06CC\u0642 graderinfo):',
    'ui.folds.model-answer-aria': '\u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647 \u2014 \u067E\u0627\u0633\u062E\u06CC \u0631\u0627 \u06A9\u0647 \u0645\u0635\u062D\u062D\u0627\u0646 \u062E\u0648\u0627\u0647\u0646\u062F \u062F\u06CC\u062F \u0648\u06CC\u0631\u0627\u06CC\u0634 \u06A9\u0646\u06CC\u062F (graderinfo)',
    'ui.folds.data-table': '\u062F\u0627\u0631\u0627\u06CC \u062C\u062F\u0648\u0644 \u062F\u0627\u062F\u0647',
    'ui.folds.add-answer': '\u270E \u0627\u0641\u0632\u0648\u062F\u0646 \u067E\u0627\u0633\u062E \u0645\u0641\u0642\u0648\u062F',
    'ui.folds.add-answer-title': '\u0646\u0627\u062D\u06CC\u0647\u0654 \u067E\u0627\u0633\u062E \u0631\u0627 \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646 \u0628\u0627\u0632 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0648 \u0645\u06A9\u0627\u0646\u200C\u0646\u0645\u0627 \u0631\u0627 \u0647\u0645\u0627\u0646\u200C\u062C\u0627 \u0645\u06CC\u200C\u06AF\u0630\u0627\u0631\u062F \u2014 \u067E\u0627\u0633\u062E \u062A\u0627\u06CC\u067E\u200C\u0634\u062F\u0647 \u0647\u0645\u0627\u0646 \u067E\u0627\u0633\u062E\u06CC \u0645\u06CC\u200C\u0634\u0648\u062F \u06A9\u0647 \u0645\u0635\u062D\u062D\u0627\u0646 \u0645\u06CC\u200C\u0628\u06CC\u0646\u0646\u062F (\u062F\u0627\u0646\u0634\u062C\u0648\u06CC\u0627\u0646 \u0647\u0631\u06AF\u0632 \u0646\u0645\u06CC\u200C\u0628\u06CC\u0646\u0646\u062F). \u062F\u0631 \u0635\u0648\u0631\u062A \u0646\u06CC\u0627\u0632 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0631\u0627 \u0631\u0648\u0634\u0646 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u062A\u0628\u062F\u06CC\u0644: \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F\u060C \u21BA \u062F\u0631\u0648\u0646 \u0633\u0624\u0627\u0644 \u0622\u0646 \u0631\u0627 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F\u060C \u0648 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u0635\u0641\u062D\u0647 \u0622\u0646 \u0631\u0627 \u062F\u0648\u0631 \u0645\u06CC\u200C\u0631\u06CC\u0632\u062F.',
    'ui.pictures.embedded-note': (list) => '\u062A\u0635\u0648\u06CC\u0631\u0647\u0627\u06CC \u062C\u0627\u0633\u0627\u0632\u06CC\u200C\u0634\u062F\u0647: ' + list,
    'ui.pictures.unsupported-suffix': ' (\u0642\u0627\u0644\u0628 \u062A\u0635\u0648\u06CC\u0631\u06CC\u200C\u0627\u06CC \u06A9\u0647 Moodle \u0646\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0646\u0645\u0627\u06CC\u0634 \u062F\u0647\u062F \u2014 \u0647\u0645\u06CC\u0646\u200C\u062C\u0627 \u062F\u0631 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0628\u0627\u0644\u0627 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u0634 \u06A9\u0646\u06CC\u062F\u060C \u06CC\u0627 \u062F\u0631 Word \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u06A9\u0646\u06CC\u062F \u0648 \u0641\u0627\u06CC\u0644 \u0631\u0627 \u062F\u0648\u0628\u0627\u0631\u0647 \u0631\u0647\u0627 \u06A9\u0646\u06CC\u062F)',
    'ui.pictures.cta': (nm, ext) => '\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0628\u0631\u0627\u06CC ' + nm + ' (\u062A\u0648\u0635\u06CC\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u2014 Moodle \u0646\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F ' + ext.toUpperCase() + ' \u0631\u0627 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0647\u062F)',
    'ui.pictures.this-format': '\u0627\u06CC\u0646 \u0642\u0627\u0644\u0628',
    'ui.pictures.replacing': (from, to) => '\u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u06CC ' + from + ' \u2192 ' + to + ' (\u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC)',
    'ui.pictures.choose-different': '\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0635\u0648\u06CC\u0631 \u0645\u062A\u0641\u0627\u0648\u062A\u2026',
    'ui.pictures.choose-replacement': '\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0635\u0648\u06CC\u0631 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u2026',
    'ui.remove.heading': '\u062D\u0630\u0641\u200C\u0634\u062F\u0647 \u0627\u0632 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC',
    'ui.remove.summary': (n) => n + ' \u0633\u0624\u0627\u0644 \u00B7 \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A \u2014 \u21BA \u0628\u0627\u0632\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F\u060C \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647 \u0647\u0645\u0647 \u0631\u0627 \u0628\u0627\u0632\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F',
    'ui.remove.restore': (lbl) => '\u21BA \u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u062F\u0646 ' + lbl,
    'ui.remove.restore-title': (lbl) => '\u00AB' + lbl + '\u00BB \u0631\u0627 \u0628\u0647 \u062E\u0631\u0648\u062C\u06CC\u060C \u0628\u0647 \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634\u060C \u0628\u0647 \u0646\u0645\u0627\u06CC \u062F\u0627\u0646\u0634\u062C\u0648 \u0648 \u0628\u0647 \u0646\u06AF\u0647\u0628\u0627\u0646 \u062F\u0627\u0646\u0644\u0648\u062F \u0628\u0631\u06AF\u0631\u062F\u0627\u0646\u06CC\u062F \u2014 \u06CC\u06A9 \u06A9\u0644\u06CC\u06A9\u060C \u0641\u0642\u0637 \u0645\u062D\u0641\u0638\u0647\u0654 \u0646\u0634\u0633\u062A. \u0641\u0627\u06CC\u0644 .docx \u0631\u0648\u06CC \u062F\u06CC\u0633\u06A9 \u0647\u0631\u06AF\u0632 \u062F\u0633\u062A \u0646\u062E\u0648\u0631\u062F\u0647 \u0628\u0648\u062F.',
    'ui.card.flag-chip-title': '\u0647\u0645\u0647\u0654 \u0633\u0624\u0627\u0644\u200C\u0647\u0627\u06CC \u067E\u0631\u0686\u0645\u200C\u062F\u0627\u0631 \u0631\u0627 \u0628\u0627\u0632 \u06A9\u0646\u06CC\u062F \u0648 \u0628\u0647 \u0646\u062E\u0633\u062A\u06CC\u0646 \u0633\u0624\u0627\u0644 \u0628\u067E\u0631\u06CC\u062F',
    'ui.export.grouped-order': (a, b) => '\u062A\u0631\u062A\u06CC\u0628 \u0633\u0624\u0627\u0644\u200C\u0647\u0627 \u062F\u0631 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC: \u062F\u0648 \u0628\u062E\u0634 \u2014 \u0646\u062E\u0633\u062A ' + a + '\u060C \u0622\u0646\u200C\u06AF\u0627\u0647 ' + b + '. \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A: \u21BA \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u062A\u0631\u062A\u06CC\u0628 \u0627\u0635\u0644\u06CC \u0631\u0627 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u0627\u0646\u062F.',
    'ui.export.combined-mode-note': '\u062F\u0627\u0646\u0644\u0648\u062F\u0647\u0627: \u06CC\u06A9 \u0641\u0627\u06CC\u0644 \u0645\u0634\u062A\u0631\u06A9 \u0628\u0631\u0627\u06CC \u0647\u0645\u0647\u0654 \u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627\u06CC \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC\u200C\u0634\u062F\u0647 \u2014 \u06A9\u0627\u0631\u062A \u062E\u0631\u0648\u062C\u06CC \u062A\u0631\u06A9\u06CC\u0628\u06CC \u0631\u0627 \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646 \u0635\u0641\u062D\u0647 \u0628\u0628\u06CC\u0646\u06CC\u062F.',
    'ui.export.zip-tail': (n) => ' \u2014 \u0628\u0633\u062A\u0647\u0654 ZIP: moodle.xml + ' + n + ' \u062A\u0635\u0648\u06CC\u0631\u060C \u0646\u0627\u0645\u200C\u06AF\u0630\u0627\u0631\u06CC\u200C\u0634\u062F\u0647 \u0628\u0631\u0627\u06CC \u062A\u0637\u0628\u06CC\u0642 \u0628\u0627 \u0627\u0631\u062C\u0627\u0639\u200C\u0647\u0627\u06CC @@PLUGINFILE@@.',
    'ui.export.replacements-card': (list) => '\u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u06CC \u062A\u0635\u0648\u06CC\u0631\u0647\u0627 \u062F\u0631 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC: ' + list + ' \u2014 \u0628\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0635\u0627\u062F\u0631 \u0634\u062F\u0646\u062F (\u062F\u0631 \u062D\u0627\u0644\u062A \u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0645\u062F\u062E\u0644 ZIP\u060C \u0648\u06AF\u0631\u0646\u0647 \u062C\u0627\u0633\u0627\u0632\u06CC\u200C\u0634\u062F\u0647 \u062F\u0631 XML) \u0648 \u062A\u0635\u0648\u06CC\u0631 \u0627\u0635\u0644\u06CC \u0647\u0631\u06CC\u062F\u0647 \u0634\u062F. \u0641\u0627\u06CC\u0644 .docx \u0645\u0646\u0628\u0639 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F.',
    'ui.export.hand-edits-card': (list) => '\u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627\u06CC \u062F\u0633\u062A\u06CC \u062F\u0631 \u0627\u06CC\u0646 \u062E\u0631\u0648\u062C\u06CC: ' + list + ' \u2014 \u0641\u0642\u0637 \u0647\u0645\u06CC\u0646 \u0646\u0634\u0633\u062A: \u0641\u0627\u06CC\u0644 .docx \u0645\u0646\u0628\u0639 \u062F\u0633\u062A \u0646\u0645\u06CC\u200C\u062E\u0648\u0631\u062F \u0648 \u0647\u0645\u0647\u0654 \u0648\u06CC\u0631\u0627\u06CC\u0634\u200C\u0647\u0627 \u0628\u0627 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062F\u0648\u0628\u0627\u0631\u0647 \u062F\u0648\u0631 \u0631\u06CC\u062E\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F.',
    'ui.export.allowed': (ids) => '\u062F\u0627\u0646\u0644\u0648\u062F \u0645\u062C\u0627\u0632 \u0627\u0633\u062A: \u0646\u06AF\u0647\u0628\u0627\u0646 \u062E\u0631\u0648\u062C\u06CC \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0622\u0632\u0645\u0648\u0646 \u06A9\u0646\u0627\u0631 \u06AF\u0630\u0627\u0634\u062A\u0647 \u0634\u062F' + (ids ? ' \u2014 \u0647\u0646\u0648\u0632 \u062A\u0639\u06CC\u06CC\u0646\u200C\u0646\u0634\u062F\u0647: ' + ids : '') + '.',
    'ui.guard.paused-card': (n, list) => '\u062F\u0627\u0646\u0644\u0648\u062F \u0646\u06AF\u0647 \u062F\u0627\u0634\u062A\u0647 \u0634\u062F \u2014 ' + n + ' \u0633\u0624\u0627\u0644 \u0647\u0646\u0648\u0632 \u0628\u062F\u0648\u0646 \u067E\u0627\u0633\u062E \u062A\u0639\u06CC\u06CC\u0646\u200C\u0634\u062F\u0647: ' + list + '. \u0633\u0624\u0627\u0644 \u0631\u0627 \u0628\u0627\u0632 \u06A9\u0646\u06CC\u062F \u0648 \u06AF\u0632\u06CC\u0646\u0647\u0654 \u0635\u062D\u06CC\u062D \u0631\u0627 \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F \u06CC\u0627 \u067E\u0627\u0633\u062E \u0646\u0645\u0648\u0646\u0647\u0654 \u0645\u0641\u0642\u0648\u062F \u0631\u0627 \u062A\u0627\u06CC\u067E \u06A9\u0646\u06CC\u062F (\u06CC\u0627 \u0628\u0631\u0627\u06CC \u062F\u0627\u0646\u0644\u0648\u062F \u0628\u0627 \u0627\u06CC\u0646 \u062D\u0627\u0644\u060C \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0646 \u062A\u06CC\u06A9 \u0628\u0632\u0646\u06CC\u062F).',
    'ui.alerts.docx-only': '\u0641\u0642\u0637 \u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC .docx \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC \u0645\u06CC\u200C\u0634\u0648\u0646\u062F.',
    'ui.btt.label': '\u2191 \u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0628\u0627\u0644\u0627',
    'ui.btt.title': '\u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0628\u0627\u0644\u0627\u06CC \u0635\u0641\u062D\u0647',
  },
};


