'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 10 — MOODLE XML WRITER (Gate 2 — spec docs/agent.md §6, D-11 options)
   Pure model→XML: categories, multichoice, essay, CDATA escaping, @@PLUGINFILE@@
   image references + D-20 EMBEDDED files: every referenced picture travels
   inside the XML as a Moodle-native <file name path="/" encoding="base64">
   declaration, a direct child of the field that references it — the exact
   element Moodle 4.x qformat_xml writes and imports (write_files /
   import_files_as_draft; 4.0/4.4/4.5 source-verified), so a single moodle.xml
   imports self-contained with no ZIP. D-11 delivery: the ZIP bundle
   (moodle.xml + @@PLUGINFILE@@-named images) is the ARCHIVE EXTRA behind
   includePictures (default OFF since D-20 — the XML carries the pictures).
   The exact Moodle dialect (category strings, period
   abbreviation) stays provisional until D-08 supplies the reference export —
   see the gate-2 note. Missing/ambiguous marks surface as flags, never
   guesses. Gate-3 multi-answer rule (D-11): exactly one marked option →
   single=true + fraction-100; two or more marked → single=false with the
   100% split evenly across the marked options; none marked → all fractions 0
   and the question stays flagged for review.
   ══════════════════════════════════════════════════════════════════════════ */
function xmlEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
/** CDATA-wrap, splitting the terminator per §6: `]]>` → `]]]]><![CDATA[>`. */
function cdata(content) {
  return '<![CDATA[' + String(content).replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';
}
/** D-20 (user requirement — verifier-relayed 25 Nov: “save it as data”):
 *  picture bytes EMBEDDED in the exported XML. embeddedFileDecls returns the
 *  Moodle-native declaration block for ONE field of ONE question — every
 *  model file whose `@@PLUGINFILE@@/<name>` reference appears in that field
 *  becomes `<file name path="/" encoding="base64">BASE64</file>`, exactly the
 *  element Moodle 4.x qformat_xml writes (write_files) and reads
 *  (import_files_as_draft: files are direct children of the field that owns
 *  the draft itemid — questiontext / graderinfo / answer alike). Bytes come
 *  from the QUESTION's own model files, so D-17 replacement bytes ride the
 *  XML exactly as they ride the ZIP; a
 *  file with no bytes is skipped — the
 *  export guard surfaces missing media with its long-standing error and the
 *  writer never fabricates content. Returns '' whenever embedImages is off
 *  or the field references nothing, so picture-free exports keep their exact
 *  pre-D-20 bytes. Match is a substring of the FULL file name (never
 *  tokenised), so exotic media names cannot split.
 *
 * allread (Round G, 10 Dec 2026) - THE MINT-FILES RAIL.
 *  The minted data-URI files ride these same rails through the
 *  fourth parameter: a field with no model files can still carry its
 *  minted declarations, because the field's rewritten bytes hold the
 *  minted @@PLUGINFILE@@/q-pasted reference; a file with no bytes is
 *  skipped here exactly like any other and the writer never fabricates
 *  content.
 *  mintFiles */
function embeddedFileDecls(q, fieldHtml, state, mintFiles) {
  const mints = mintFiles || [];
  if (!SETTINGS.embedImages || !q || (!(q.files || []).length && !mints.length)) return '';
  const h = String(fieldHtml || '');
  const pre = (state && state.mediaPrefix) || '';
  const seen = new Set();
  const L = [];
  for (const f of (q.files || []).concat(mints)) {
    if (seen.has(f.name) || h.indexOf('@@PLUGINFILE@@/' + f.name) < 0) continue;
    seen.add(f.name);
    if (f.base64 === null || f.base64 === undefined) continue;
    /* v4h (Round V10 -- word-crop): the ONE shared consult (02) -- only the
     * BYTES swap, never the name: the prefix + the part name stay
     * byte-identical, so PLUGINFILE references and every standing pin hold;
     * at DEFAULT / absent facts / degenerate or decode failure this is
     * exactly today's line. */
    const crop = (state && state.fileName) ? pictureCropFor(state.fileName, f.name) : null;
    L.push('<file name="' + xmlEsc(pre + f.name) + '" path="/" encoding="base64">' +
      (crop ? crop.base64 : f.base64) + '</file>');
  }
  return L.join('');
}
/** D-20 media manifest — ONE entry per referenced name, model bytes, question
 *  order; shared by the ZIP collector and the missing-bytes guard so the two
 *  routes can never disagree. `prefix` is the combined-export per-paper name
 *  prefix. I/J3: `typeFilter` restricts the manifest to one question type —
 *  the per-type export's own pictures only (zero cross-type content in the
 *  ZIP bundle too; the missing-bytes guard then covers the subset alone). */
function paperMediaFiles(paper, prefix, typeFilter) {
  const seen = new Set();
  const files = [];
  for (const q of paper ? effectiveQuestions(paper) : []) {   // E/Round E: the manifest follows the card's effective order; C/Round C1: media still follows its question out of the export
    if (isQuestionRemoved(paper, q)) continue;   // defence: effectiveQuestions already excludes removed questions
    if (typeFilter && q.type !== typeFilter) continue;   // I/J3: the other type's pictures ride only its own export
    for (const f of q.files || []) {
      const name = (prefix || '') + f.name;
      if (!seen.has(name)) { seen.add(name); files.push({ name, base64: f.base64 }); }
    }
    /* The mints ride the package manifest beside the document's own
     *  files, in the same visit order the export emit reads (a
     *  multiple-choice question: stem first, then its options; an essay
     *  question: stem first, then the grader text), so the outbound
     *  package can never disagree with the outbound text over a name or
     *  a byte - remembering the names keeps them stable, whichever path
     *  mints them first. */
    if (dataUriMintGateOn()) {
      const fields = q.type === 'essay' ? [q.html, q.graderInfo]
        : [q.html].concat((q.options || []).map((o) => (o && o.html) || ''));
      for (const fh of fields) {
        for (const m of mintDataUriField(q, fh).minted) {
          const name = (prefix || '') + m.name;
          if (!seen.has(name)) { seen.add(name); files.push({ name, base64: m.base64 }); }
        }
      }
    }
  }
  return files;
}

/** allread (Round G, 10 Dec 2026) - THE DATA-URI MINT.
 *  Pasted or source-edited images reach the model as raw data: URI
 *  tags (capture drops unknown pasted images; the source panel carries
 *  the bytes untouched) and Moodle's importers shun data: URIs at the
 *  door - the third witness's pictorial answers died exactly in that
 *  seam. The mint runs only at export time: every model byte stays
 *  untouched, SESSION_EDITS included. Every
 *  data:image/(png|jpe?g|gif|webp);base64,
 *  source in an outbound field becomes a real image file: a stable,
 *  collision-free q<id>-pasted-<k>.<ext> name (bumped past the
 *  question's own model files and its own minted names), the
 *  rewritten @@PLUGINFILE@@/<name> reference, and the bytes decoded
 *  and seated from the same <file> declaration and ZIP rails the
 *  document's own images ride. Idempotent per question: a WeakMap
 *  memo carries the uri -> file mapping across every export of a
 *  session, so two buildMoodleXml calls are byte-identical and the
 *  ZIP collector never disagrees over a name or a byte. Gated on the
 *  two image keys (either carries the outbound file): with both off,
 *  the bytes stand still - the export then carries the raw data: URI
 *  verbatim, exactly the pre-round behaviour. EMF/WMF data URIs are
 *  never minted (the D-17 name-rewrite chain owns that path; an
 *  unsupported placeholder stays a placeholder, never a fabricated
 *  file). */
const RE_DATA_URI_IMG = /<img\b[^>]*\bsrc="data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+\/=\s]+)"[^>]*>/gi;
/* Per-question memo: data URI -> minted entry:
 * uri -> {name, base64, ext} */
const DATA_URI_MINTS = new WeakMap();
function dataUriMintGateOn() {
  return !!(SETTINGS.embedImages || SETTINGS.includePictures);
}
/** One field of one question: mint every data-URI image that field
 *  holds. The return carries two members - the rewritten text when the
 *  mint gate is open and the field holds a mintable source (otherwise
 *  the Word-edit field bytes, the same fast path that keeps
 *  picture-free exports byte-exact) and this field's mints in document
 *  order, remembered on the question; the outbound reference rewrite
 *  swaps only the data text inside the matched tag - the same
 *  split/join idiom the mediaPrefix rewrite uses:
 *  mintDataUriField -> { html, minted } */
function mintDataUriField(q, fieldHtml) {
  const out = String(fieldHtml || '');
  const res = { html: out, minted: [] };
  if (!q || !dataUriMintGateOn() || out.indexOf('src="data:image/') < 0) return res;
  let map = DATA_URI_MINTS.get(q);
  if (!map) { map = new Map(); DATA_URI_MINTS.set(q, map); }
  const taken = new Set();
  for (const f of (q.files || [])) taken.add(f.name);
  for (const en of map.values()) taken.add(en.name);
  res.html = out.replace(RE_DATA_URI_IMG, function (whole, rawExt, rawB64) {
    const nameExt = rawExt === 'jpeg' ? 'jpg' : rawExt;
    const uri = 'data:image/' + rawExt + ';base64,' + rawB64;
    let entry = map.get(uri);
    if (!entry) {
      const base64 = String(rawB64).replace(/\s+/g, '');
      const stem = 'q' + String(q.id || 'x').replace(/[^\w.-]+/g, '-') + '-pasted';
      /* The counter counts this extension's earlier mints in the
       *  question's own memo, then walks the name up past the taken
       *  ones (the question's own files + every mint already
       *  remembered); a fresh extension numbers from 1 and a pre-taken
       *  name walks up - no two mints ever collide. */
      let k = 1;
      for (const en of map.values()) if (en.ext === nameExt) k++;
      let name = stem + '-' + k + '.' + nameExt;
      while (taken.has(name)) { k++; name = stem + '-' + k + '.' + nameExt; }
      entry = { name: name, base64: base64, ext: nameExt };
      map.set(uri, entry);
    }
    taken.add(entry.name);
    res.minted.push(entry);
    return whole.split(uri).join('@@PLUGINFILE@@/' + entry.name);
  });
  return res;
}
/** D-11 answer-text transforms: capitalise first letter, trailing full stop.
 *  Tolerates leading inline tags (<strong>…); the full stop is appended only
 *  when the visible tail lacks terminal punctuation. */
function answerTextTransform(html) {
  let out = String(html || '');
  if (SETTINGS.capitaliseAnswers) {
    const m = /^((?:<\/?[a-zA-Z][^>]*>|\s)*)\s*([a-z])/.exec(out);
    if (m) out = out.slice(0, m[0].length - 1) + m[2].toUpperCase() + out.slice(m[0].length);
  }
  if (SETTINGS.trailingFullStop) {
    const tail = out.replace(/<\/?[a-zA-Z][^>]*>/g, '').replace(/\s+$/, '');
    if (tail && !/[.?!;:]$/.test(tail)) out += '.';
  }
  return out;
}

/** Mirror of question_utils::int_to_roman (question/engine/lib.php,
 *  source-verified 26 Nov — moodle-src in TEMP tooling, never committed):
 *  subtractive tables m/c/x/i-units, so 4 → 'iv', 9 → 'ix', 1994 → 'mcmxciv'.
 *  Moodle throws outside 1–3999; this mirror degrades to '' in a UI path
 *  (the preview can never reach the range — option indexes). */
function toRomanLower(n) {
  n = Math.floor(n);
  if (n < 1 || n > 3999) return '';
  return (['', 'm', 'mm', 'mmm'][Math.floor(n / 1000)]) +
    ['', 'c', 'cc', 'ccc', 'cd', 'd', 'dc', 'dcc', 'dccc', 'cm'][Math.floor(n / 100) % 10] +
    ['', 'x', 'xx', 'xxx', 'xl', 'l', 'lx', 'lxx', 'lxxx', 'xc'][Math.floor(n / 10) % 10] +
    ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'][n % 10];
}

/** D-21 (user requirement, verifier-relayed 26 Nov — “the preview should say
 *  what Moodle will say”): mirror Moodle 4.x option numbering CLIENT-SIDE:
 *  question/type/multichoice renderer.php number_in_style() computes the
 *  label SERVER-side — abc/ABCD → chr(ord('a'|'A') + i), 123 → i + 1,
 *  iii/IIII → int_to_roman(i + 1) lower/UPPER, 'none' → no label at all,
 *  and any OTHER scheme returns 'ERR' (the switch default) — then
 *  number_html appends '. '. The PREVIEW option rows paint exactly these
 *  strings. PREVIEW-ONLY: the writer is untouched — answernumbering
 *  semantics and the export bytes stay as pinned (7C1EAC17…F46A6). The
 *  qformat_xml importer passes the element through unvalidated
 *  (format.php: getpath(…, 'abc')), so an invalid scheme (the pre-D-21
 *  panel's 'III') would reach Moodle alive and render 'ERR' on every
 *  option — the panel now offers the six valid schemes, and
 *  loadPersistedSettings normalises a legacy stored 'III'. */
function moodleOptionNumber(i) {
  const s = SETTINGS.answerNumbering;
  let t;
  if (s === 'abc') t = String.fromCharCode(97 + i);
  else if (s === 'ABCD') t = String.fromCharCode(65 + i);
  else if (s === '123') t = String(i + 1);
  else if (s === 'iii') t = toRomanLower(i + 1);
  else if (s === 'IIII') t = toRomanLower(i + 1).toUpperCase();
  else if (s === 'none') return '';
  else return 'ERR';          // Moodle's switch default, verbatim (no '. ')
  return t + '. ';            // renderer number_html: $qnum . '. '
}

/** D-21 decision (verifier-leaning, user-delegated, builder adopted —
 *  §10 D-record): chips citing KEY-marked options use scheme-neutral
 *  ORDINALS, not the key's source letters — “options 2, 4” stays true under
 *  every answernumbering (Moodle re-letters everything; the key's “B”
 *  means nothing under i./III. schemes) and never invites the D-16-style
 *  author-letter vs Moodle-letter confusion. `ids` are 0-based indexes. */
function ordinalOptionRefs(ids) {
  const ord = ids.map((i) => (i + 1)).join(', ');
  return uiT('flagmsg.option-refs', ids.length, ord);   /* G: the copy lives in 00-i18n (en bytes identical) */
}

/** Gate-3 multi-answer bookkeeping (D-11): n marked-correct options → n
 *  fraction strings that sum to EXACTLY 100; the LAST part absorbs the 7-dp
 *  rounding remainder (e.g. n=3 → 33.3333333 + 33.3333333 + 33.3333334).
 *  Moodle multi-answer questions want the correct fractions to add up to
 *  ~100; wrong options keep fraction 0. */
function splitAnswerFractions(n) {
  if (n <= 0) return [];
  if (n === 1) return ['100'];
  const parts = [];
  let used = 0;
  for (let i = 0; i < n - 1; i++) {
    const v = Math.round((100 / n) * 1e7) / 1e7;
    parts.push(String(v));
    used += v;
  }
  parts.push(String(Math.round((100 - used) * 1e7) / 1e7));
  return parts;
}

/* ===== gsp (V15, 8 Dec 2026): THE FRACTION MODEL + the per-question shuffle
 *  + the ssi consult - the writer-side pieces of the grading + settings pack.
 *  LAWS: a question with NO session fraction voices resolves the LEGACY
 *  ladder exactly (splitAnswerFractions pieces in option order + literal 0s -
 *  an untouched question never moves an export byte); with voices the
 *  resolution ladder is (1) a per-answer session override verbatim on the
 *  CORRECT side - a WRONG-side override ships as its NEGATED magnitude
 *  (-Math.abs, the acceptpack sign belt: the wrong side can never resolve
 *  positive), (2) else a wrong-marked answer takes the per-question default
 *  negative (q.sessionNegPct) AS ITS NEGATED MAGNITUDE (the same belt), (3)
 *  else legacy - the un-overridden CORRECT answers auto-split the headroom
 *  (100 minus the overridden-correct sum) by the 7-dp last-absorbs law,
 *  headroom <= 0 leaves them 0. NOTHING clamps a magnitude, NOTHING
 *  rewrites a correct-side author value: the sign laws above are the
 *  writer's own honesty belt, and the UI-side warns (fractionWarnsFor,
 *  12-ui) never reach the writer. */

/** The emission format: String(Math.round(v * 1e7) / 1e7) - integers short,
 *  decimals trimmed to 7dp, negatives carried as-is, -0 normalised to 0. */
function formatAnswerFraction(v) {
  const n = Math.round(v * 1e7) / 1e7;
  return Object.is(n, -0) ? '0' : String(n);
}

/** The generalized 7-dp last-absorbs split: n parts summing to EXACTLY
 *  total; at total=100/n this reproduces splitAnswerFractions byte-for-byte
 *  (the legacy walk is this helper's special case). */
function splitBudget(total, n) {
  if (n <= 0) return [];
  const parts = [];
  let used = 0;
  for (let i = 0; i < n - 1; i++) {
    const v = Math.round((total / n) * 1e7) / 1e7;
    parts.push(formatAnswerFraction(v));
    used += v;
  }
  parts.push(formatAnswerFraction(Math.round((total - used) * 1e7) / 1e7));
  return parts;
}

/** Per-option EMISSION-READY fraction strings for one MCQ question. No
 *  session voices = the exact legacy strings (single-correct "100" + zeros;
 *  multi-correct the splitAnswerFractions walk - byte-equal today). With
 *  voices, the ladder above. */
function answerFractionsFor(q) {
  const opts = (q && q.options) || [];
  const overrideOf = (o) =>
    (typeof o.sessionFrac === 'number' && Number.isFinite(o.sessionFrac)) ? o.sessionFrac : null;
  const qNeg = (q && typeof q.sessionNegPct === 'number' && Number.isFinite(q.sessionNegPct))
    ? q.sessionNegPct : null;
  const anyVoice = qNeg !== null || opts.some((o) => overrideOf(o) !== null);
  if (!anyVoice) {
    /* the zero-override byte-law: exactly today's pieces + zeros */
    const pieces = splitAnswerFractions(opts.filter((o) => o.correct).length);
    let gave = 0;
    return opts.map((o) => (o.correct ? pieces[gave++] : '0'));
  }
  const out = opts.map((o) => overrideOf(o));
  const overriddenCorrectSum = opts.reduce((s, o) =>
    s + (o.correct && overrideOf(o) !== null ? overrideOf(o) : 0), 0);
  const headroom = 100 - overriddenCorrectSum;
  const restCorrect = opts.filter((o) => o.correct && overrideOf(o) === null).length;
  const split = headroom > 0 ? splitBudget(headroom, restCorrect) : [];
  let gave = 0;
  for (let i = 0; i < opts.length; i++) {
    const o = opts[i];
    if (overrideOf(o) !== null) {
      /* acceptpack (Round E, 9 Dec 2026) sign belt: the correct side ships
       *  verbatim, the wrong side ships its NEGATED magnitude - a wrong
       *  answer can never resolve a positive fraction. */
      out[i] = formatAnswerFraction(o.correct ? overrideOf(o) : -Math.abs(overrideOf(o)));
      continue;
    }
    if (!o.correct) {
      out[i] = qNeg !== null ? formatAnswerFraction(-Math.abs(qNeg)) : '0';
      continue;
    }
    out[i] = split[gave++] !== undefined ? split[gave - 1] : '0';
  }
  return out;
}

/** The per-question SHUFFLE tri-state (gsp): a forced question wins over the
 *  global ('on' -> true, 'off' -> false); a question with no session voice
 *  is the EXACT standing global expression - follow-global is byte-identical
 *  to today by construction. */
function resolvedShuffle(q) {
  if (q && q.sessionShuffle === 'on') return 'true';
  if (q && q.sessionShuffle === 'off') return 'false';
  return SETTINGS.shuffleAnswers ? 'true' : 'false';
}


/** Append ONE paper's category blocks + questions to the XML line buffer.
 *  state: { usedNames: Map shared across papers (combined dedupe), mediaPrefix:
 *  '' for single exports; for combined exports a per-paper string that is
 *  prepended to every @@PLUGINFILE@@/ image name in this paper's slice AND to
 *  the zip entry name — same string both sides, so combined ZIPs cannot mix
 *  up same-named images ("image1.png") from different papers. Pure — no I/O. */
function appendPaperXml(L, paper, state) {
  /* v4h (Round V10 -- word-crop): which paper's crop cache to consult --
   *  set HERE (single + combined both pass through), read only by the
   *  <file> embed; at DEFAULT the consult never fires, bytes byte-hold. */
  state.fileName = paper.fileName;
  const start = L.length;
  const meta = paper.meta || {};
  // Gate-3 category override (D-11): a non-empty category path replaces the
  // cover-derived "MODULE P2 MONTH YEAR" base; empty keeps the derivation
  // (exact Gate-2 behaviour, golden-pinned).
  const coverBase = ((meta.moduleCode ? meta.moduleCode + ' ' : '')
    + (meta.periodNumber ? 'P' + meta.periodNumber + ' ' : '')
    + (meta.periodDate || '')).trim();
  const catBase = (SETTINGS.categoryBase || '').trim() || coverBase;
  const catPath = (leaf) => '$course$/top/' + (catBase ? catBase + '/' : '') + leaf;
  // Gate-3 name prefix (D-11): 'auto' (default) = module code from the cover
  // when present; '' = no prefix; any other non-empty string = literal prefix
  // (one '-' appended unless it already ends with one).
  let prefix = '';
  if (SETTINGS.namePrefixMode === 'auto') prefix = meta.moduleCode ? meta.moduleCode + '-' : '';
  else if (SETTINGS.namePrefixMode) prefix = /-+$/.test(SETTINGS.namePrefixMode)
    ? SETTINGS.namePrefixMode : SETTINGS.namePrefixMode + '-';
  const usedNames = state.usedNames;
  const qname = (q) => {
    const base = prefix + q.name;
    const n = (usedNames.get(base) || 0) + 1;
    usedNames.set(base, n);
    return n === 1 ? base : base + '-V' + n;   // §6: duplicate names get -V2…
  };

  const kept = effectiveQuestions(paper);   // C/Round C1 + E/Round E2: removed questions leave the export, and the kept set runs in this paper's ONE effective order (custom order + grouping overlays; with neither store set this is exactly the C1 filter — byte-identical to every standing pin); every kept name and byte is untouched by construction
  const category = (leaf) => {
    L.push('  <question type="category">');
    L.push('    <category><text>' + xmlEsc(catPath(leaf)) + '</text></category>');
    L.push('    <info format="html"><text></text></info>');
    L.push('    <idnumber></idnumber>');
    L.push('  </question>');
  };
  /* H/Round H1 (29 Nov): category blocks go INLINE — home-section filing. A
   *  real Moodle import applies a category block only to the questions that
   *  FOLLOW it, so with both blocks declared up front the whole paper filed
   *  under the LAST category ("Section B - SAQ" got all 46 golden questions,
   *  "Section A - MCQ" stayed empty). Now the walk emits a section's block
   *  immediately before its first question in the CURRENT export order: cat
   *  text bytes stay identical, a mid-order section switch repeats its
   *  block (interleaved free orders, grouped exports), and a home section
   *  with zero exported questions is NEVER declared — so a single-section
   *  export is byte-unchanged (its leading block already sat before the
   *  first question). */
  let filed = '';
  /* H/Round H2 (29 Nov): position-stamped names WHILE ORDERED. The Moodle
   *  bank/picker lists questions by NAME and the quiz builder adds them in
   *  the listed order, but names keep their original numbering
   *  (identity-pinned) so no bank sort could ever rebuild a custom order.
   *  While THIS paper's export order is not the plain parse (a QUESTION_
   *  ORDER overlay row) or grouping is on, every exported <name><text>
   *  gains a prefix: zero-padded 3-digit 1-based final position + ' · '
   *  (U+00B7) + the full original name — so sorting the bank by the Name
   *  column IS the chosen order. EXPORT-ONLY: the stamp never enters the
   *  UI, folds, chips, tombstones, audit lists or the usedNames dedupe
   *  (qname() runs exactly as before; default-state names stay
   *  byte-identical to the standing pins); <idnumber> stays untouched. */
  const stampKey = paper && paper.fileName;
  const freeRow = stampKey ? QUESTION_ORDER.get(stampKey) : null;
  /* I/Round I J2 — ORDER-PREDICATED stamps: the rest state is now the
   *  seeded MCQ-first grouping, so "a grouping row exists" can no longer
   *  mean "names stamped". A manual-order row still turns the stamps ON
   *  by its mere presence (the H2 move machinery untouched — byte-parity
   *  with every free-order pin); grouping alone flags the names ONLY when
   *  it actually reorders the paper: the kept sequence of PARSE-sourced
   *  questions in this export's order vs the same ids in the document
   *  order they parsed in (additions ride the ADDED store, so appended
   *  questions never trip the stamps on their own; removals shrink both
   *  sides alike). The seeded defaults stay BARE — grouped == natural,
   *  and no bank sort ever needs retelling; an interleaved paper carries
   *  its H2 stamps AT REST now, re-minted as J2-grouping (E_PINS keeps
   *  the masked-order bytes under groupedMaskedSha256; the groupedMcqFirst
   *  pin collapses onto the default export's own bytes). */
  let stampsOn = !!(freeRow && freeRow.length);
  if (!stampsOn && stampKey && PAPER_GROUPING.get(stampKey)) {
    const isAdded = (q) => ADDED_QUESTIONS.has(stampKey + '#' + q.id);
    const listedIds = kept.filter((q) => !isAdded(q)).map((q) => q.id);
    const keptIds = new Set(listedIds);
    const naturalIds = ((paper && paper.questions) || [])
      .filter((q) => keptIds.has(q.id)).map((q) => q.id);
    stampsOn = JSON.stringify(listedIds) !== JSON.stringify(naturalIds);
  }
  /* I/Round I J3 — PER-TYPE SUBSET EXPORTS (Export MCQ only / Export SAQ
   *  only): state.typeFilter ('multichoice' | 'essay') emits only that
   *  type's rows while the walk still runs the paper's ONE combined
   *  sequence — the stamps' pos counter and the usedNames dedupe both see
   *  EVERY kept question exactly as the combined export does, and only
   *  the EMISSION of the other type is skipped. A skipped question never
   *  flips `filed`, so a home section with zero exported questions is
   *  NEVER declared (H1's own rule): MCQ-only carries Section A's block
   *  alone, SAQ-only Section B's — zero cross-type content, no empty
   *  blocks. The subset's every stamp, name and <idnumber> is therefore
   *  byte-for-byte the combined export's own row for that question (the
   *  two files can never disagree; no separate type dialect exists).
   *  With no typeFilter the walk IS the combined export, untouched —
   *  every standing pin stays byte-safe. */
  const typeFilter = state.typeFilter || null;
  let pos = 0;
  for (const q of kept) {
    const emit = !typeFilter || q.type === typeFilter;
    if (emit) {
      const home = q.type === 'multichoice' ? 'A' : 'B';
      if (home !== filed) {
        category(home === 'A' ? 'Section A - MCQ' : 'Section B - SAQ');
        filed = home;
      }
    }
    pos++;
    const qName = stampsOn
      ? String(pos).padStart(3, '0') + ' \u00B7 ' + qname(q)
      : qname(q);
    if (!emit) continue;
    if (q.type === 'multichoice') {
      /* Mints are computed exactly once over the field's raw bytes -
       *  the file declaration and the package manifest read the same
       *  remembered names, and the picture-free question text keeps its
       *  exact standing bytes (the mint fast path). */
      const stemMint = mintDataUriField(q, q.html || '');
      L.push('  <question type="multichoice">');
      L.push('    <name><text>' + xmlEsc(qName) + '</text></name>');
      L.push('    <questiontext format="html"><text>' + cdata(stemMint.html) + '</text>' +
        embeddedFileDecls(q, stemMint.html, state, stemMint.minted) + '</questiontext>');
      L.push('    <generalfeedback format="html"><text></text></generalfeedback>');
      L.push('    <defaultgrade>' + resolvedQuestionMarks(q).toFixed(7) + '</defaultgrade>');   /* v4e: the marksladder replaces the retired hardcode — at default settings this reproduces '1.0000000' byte-for-byte (the standing MCQ readback pins in v4d and the K DEFAULT pin walk this exact line) */
      L.push('    <penalty>0.3333333</penalty>');
      L.push('    <hidden>0</hidden>');
      L.push('    <idnumber></idnumber>');
      const correctIdx = [];
      (q.options || []).forEach((o, i) => { if (o.correct) correctIdx.push(i); });
      /* gsp (V15, 8 Dec 2026): per-option emission-ready fractions via the
       *  FRACTION MODEL - with NO session voices this resolves the legacy
       *  ladder exactly (the splitAnswerFractions pieces + literal 0s: an
       *  untouched question never moves an export byte); with voices the
       *  per-answer overrides + the per-question default negative + the
       *  multi-correct headroom split apply. NOTHING clamps: the UI warns,
       *  the writer obeys. */
      const fractions = answerFractionsFor(q);
      L.push('    <single>' + (correctIdx.length > 1 ? 'false' : 'true') + '</single>');
      L.push('    <shuffleanswers>' + resolvedShuffle(q) + '</shuffleanswers>');
      L.push('    <answernumbering>' + xmlEsc(SETTINGS.answerNumbering) + '</answernumbering>');
      L.push('    <showstandardinstruction>' + (SETTINGS.showStandardInstruction ? '1' : '0') + '</showstandardinstruction>');
      L.push('    <correctfeedback format="html"><text>Your answer is correct.</text></correctfeedback>');
      L.push('    <partiallycorrectfeedback format="html"><text>Your answer is partially correct.</text></partiallycorrectfeedback>');
      L.push('    <incorrectfeedback format="html"><text>Your answer is incorrect.</text></incorrectfeedback>');
      let fi = 0;
      for (const opt of q.options || []) {
        const frac = fractions[fi++];
        /* The mint reads the option's raw bytes before the answer-text
         *  transform, so the outbound text, the file declaration and the
         *  package manifest all carry one remembered reference. */
        const optMint = mintDataUriField(q, opt.html || '');
        L.push('    <answer fraction="' + frac + '" format="html">');
        L.push('      <text>' + cdata(answerTextTransform(optMint.html)) + '</text>' +
          embeddedFileDecls(q, optMint.html, state, optMint.minted));
        L.push('      <feedback format="html"><text></text></feedback>');
        L.push('    </answer>');
      }
      L.push('  </question>');
    } else {
      /* The same once-per-field minting law over the question text; the
       *  candidate answer text and the grader text each mint their own
       *  field in turn below. */
      const stemMint = mintDataUriField(q, q.html || '');
      L.push('  <question type="essay">');
      L.push('    <name><text>' + xmlEsc(qName) + '</text></name>');
      L.push('    <questiontext format="html"><text>' + cdata(stemMint.html) + '</text>' +
        embeddedFileDecls(q, stemMint.html, state, stemMint.minted) + '</questiontext>');
      L.push('    <generalfeedback format="html"><text></text></generalfeedback>');
      L.push('    <defaultgrade>' + resolvedQuestionMarks(q).toFixed(7) + '</defaultgrade>');   /* v4e: the essay rides the same ladder — manual > text-derived (the v4d q.grade) > the per-type default; at default settings byte-identical to the former (Number(q.grade)||0) expression */
      L.push('    <penalty>0.0000000</penalty>');
      L.push('    <hidden>0</hidden>');
      L.push('    <idnumber></idnumber>');
      L.push('    <responseformat>editor</responseformat>');
      L.push('    <responserequired>1</responserequired>');
      L.push('    <responsefieldlines>15</responsefieldlines>');
      L.push('    <attachments>0</attachments>');
      L.push('    <attachmentsrequired>0</attachmentsrequired>');
      L.push('    <maxbytes>0</maxbytes>');
      L.push('    <filetypeslist></filetypeslist>');
      const gradeMint = mintDataUriField(q, q.graderInfo || '');
      L.push('    <graderinfo format="html"><text>' + cdata(gradeMint.html) + '</text>' +
        embeddedFileDecls(q, gradeMint.html, state, gradeMint.minted) + '</graderinfo>');
      L.push('    <responsetemplate format="html"><text></text></responsetemplate>');
      L.push('  </question>');
    }
  }
  if (state.mediaPrefix) {
    for (let i = start; i < L.length; i++) {
      L[i] = L[i].split('@@PLUGINFILE@@/').join('@@PLUGINFILE@@/' + state.mediaPrefix);
    }
  }
}

/** Build moodle.xml for ONE paper (per-file export, D-11 default). I/J3:
 *  opts.typeFilter ('multichoice' | 'essay') builds the per-type subset
 *  export — the combined export's own rows for that type only (see the
 *  appendPaperXml walk). */
function buildMoodleXml(paper, opts) {
  opts = opts || {};
  const L = ['<?xml version="1.0" encoding="UTF-8"?>', '<quiz>'];
  appendPaperXml(L, paper, { usedNames: new Map(), mediaPrefix: '', typeFilter: opts.typeFilter || null });
  L.push('</quiz>');
  return L.join('\n');
}

/** Gate-3 combined export (D-11 outputMode='combined'): every loaded paper in
 *  one moodle.xml — per-paper category blocks, names deduped ACROSS papers,
 *  image names prefixed per paper so a combined ZIP stays unambiguous. */
function combinedMediaPrefix(papers, i) {
  const ident = String((papers[i].meta && papers[i].meta.moduleCode) || papers[i].fileName || 'paper')
    .replace(/\.docx$/i, '').replace(/[^\w.-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '') || 'paper';
  return (papers.length > 1 ? (i + 1) + '-' : '') + ident + '-';
}
function buildCombinedXml(papers) {
  const L = ['<?xml version="1.0" encoding="UTF-8"?>', '<quiz>'];
  const state = { usedNames: new Map() };
  for (let i = 0; i < papers.length; i++) {
    state.mediaPrefix = combinedMediaPrefix(papers, i);
    appendPaperXml(L, papers[i], state);
  }
  L.push('</quiz>');
  return L.join('\n');
}

/** Well-formedness gate (§6): the generated XML MUST re-parse without error
 *  before any download is offered. Returns null or an error message. */
function validateMoodleXml(xml) {
  try { parseXml(xml, 'generated moodle.xml'); return null; }
  catch (e) { return e && e.message ? e.message : String(e); }
}

/** D-11 export bundle. Returns { xml, files:[{name, base64}], filename, error }
 *  — bare moodle.xml by default (self-contained since D-20: referenced
 *  pictures are embedded as base64 <file> decls; no images ⇒ none embedded),
 *  ZIP bundle (archive extra, moodle.xml + @@PLUGINFILE@@-named images) when
 *  includePictures is on and the paper has images. `bytesIn` injects media
 *  (base64) per image name. I/J3: opts = { typeFilter, typeSuffix } — the
 *  per-type subset export: one question type's rows (manifest and
 *  missing-bytes guard restricted to the subset) and the ASCII suffix
 *  ('-MCQ' / '-SAQ') before the final extension (basename rules unchanged). */
function buildMoodleExport(paper, opts) {
  opts = opts || {};
  const xml = buildMoodleXml(paper, { typeFilter: opts.typeFilter || null });
  const err = validateMoodleXml(xml);
  if (err) return { xml, files: [], filename: null, error: 'XML validation failed: ' + err };
  const media = paperMediaFiles(paper, '', opts.typeFilter || null);
  /* D-20: the embedded decls make the single XML the import artifact — a
   * missing image part now breaks EITHER export route, so the same
   * writer-honest error (message unchanged) fires for both. I/J3: the
   * manifest carries the subset's pictures, so the guard covers exactly
   * what this file embeds — the other type's broken picture blocks only
   * its own exports. */
  if ((SETTINGS.includePictures || SETTINGS.embedImages) &&
      media.some((f) => f.base64 === null || f.base64 === undefined)) {
    return { xml, files: [], filename: null,
      error: 'An image part is missing from the .docx (missing-media flag) — fix the source file.' };
  }
  const files = SETTINGS.includePictures ? media : [];
  const base = String(paper.meta.moduleCode || paper.fileName || 'paper')
    .replace(/\.docx$/i, '').replace(/[^\w.-]+/g, '-') + '-moodle';
  const suffix = opts.typeSuffix || '';
  return { xml, files, filename: base + suffix + (files.length ? '.zip' : '.xml'), error: null };
}

/** Gate-3 combined export bundle (outputMode='combined'): one self-contained
 *  XML across all loaded papers (D-20 decls carry the per-paper prefixed
 *  names that match the @@PLUGINFILE@@ refs buildCombinedXml rewrites);
 *  ZIP with all images when includePictures is on — archive extra as above. */
function buildCombinedExport(papers) {
  const xml = buildCombinedXml(papers);
  const err = validateMoodleXml(xml);
  if (err) return { xml, files: [], filename: null, error: 'XML validation failed: ' + err };
  const media = [];
  for (let i = 0; i < papers.length; i++)
    for (const f of paperMediaFiles(papers[i], combinedMediaPrefix(papers, i))) media.push(f);
  /* D-20 (see buildMoodleExport): the guard covers the embedded route too. */
  if ((SETTINGS.includePictures || SETTINGS.embedImages) &&
      media.some((f) => f.base64 === null || f.base64 === undefined)) {
    return { xml, files: [], filename: null,
      error: 'An image part is missing from one of the loaded .docx files (missing-media flag) — fix the source file.' };
  }
  const files = SETTINGS.includePictures ? media : [];
  return { xml, files, filename: 'combined-moodle' + (files.length ? '.zip' : '.xml'), error: null };
}

/** Turn an export into a downloadable Blob (ZIP bundle via vendored JSZip).
 *  Filename per D-11: .zip when images exist (and includePictures on), else .xml. */
async function moodleExportBlob(exportData) {
  if (!exportData.files.length) {
    return { blob: new Blob([exportData.xml], { type: 'text/xml' }), filename: exportData.filename };
  }
  const zip = new JSZip();
  zip.file('moodle.xml', exportData.xml);
  for (const f of exportData.files) zip.file(f.name, f.base64, { base64: true });
  const blob = await zip.generateAsync({ type: 'blob' });
  return { blob, filename: exportData.filename };
}

/** D-20 export-note tail (per-card + combined): describes the bare download
 *  honestly — the self-contained count when embedded decls exist, the old
 *  wording when embedImages is off or the paper has no pictures. */
function embedNoteTail(xml) {
  const n = String(xml || '').split('<file name=').length - 1;
  return n ? uiT('export.note.embedded', n) : uiT('export.note.noImages');
}

/* ── Gate-3 marking-state shared logic (parser + UI override flow, D-11) ── */

/** Flag codes that put a question on the review list. Shared by the parser
 *  (finaliseQuestion · D-13 applyAnswerKey) and the Gate-3 manual-override
 *  flow so an override recomputes needsReview with exactly the same rules. */
const REVIEW_FLAG_CODES = ['no-correct-answer', 'multiple-correct-answers', 'marking-conflict',
  'too-few-options', 'duplicate-options', 'empty-stem', 'missing-model-answer', 'missing-marks',
  'empty-question', 'question-sequence'];
/** The two marking codes the Gate-3 export guard blocks on — the full set a
 *  manual override is allowed to clear (informational flags are kept). */
const GUARD_FLAG_CODES = ['no-correct-answer', 'marking-conflict'];

function recomputeNeedsReview(q) {
  q.needsReview = q.flags.some((f) => f.code.indexOf('answer-key') === 0 ||
    REVIEW_FLAG_CODES.includes(f.code));
}

/* ── K/Round K ("add the missing answer", 28 Nov 2026): shared logic for the
 *    missing-model-answer lifecycle — one predicate, one resolver, one
 *    message. The parse (finaliseQuestion), the grader blur capture, the
 *    applySessionEdits replay and the export guard all read the SAME live
 *    model state, so the question, its chips and the guard can never
 *    disagree. Recorded in agent.md §10 (D-30). */
/* G/Round G (D-36): the copy moved to 00-i18n; this name remains because the
   self-test suites pin it by name, and it can never drift — it reads the en
   dictionary value directly. Product sites compose via uiT, so fa/pl get
   their own bytes at parse time; self-test forces en, so every standing
   pin re-measures unchanged. */
const MISSING_MODEL_ANSWER_MESSAGE = I18N.en['flagmsg.missing-model-answer'];

/** K1: true when an essay/SA still has no model answer — plain-text-empty
 *  graderinfo (a lone <br> or empty tags counts as nothing) with no picture
 *  standing in for the answer either (an image-only answer IS an answer). */
function modelAnswerMissing(q) {
  if (!q || q.type === 'multichoice') return false;
  const gi = String(q.graderInfo || '');
  return !normSpace(plainFromModelHtml(gi)).length && gi.indexOf('<img') < 0;
}

/** K1: a typed model answer resolves the question — the flag clears and
 *  needsReview recomputes; a capture that empties it RE-FLAGS with the
 *  parser's own message, so the flag always describes the live model.
 *  Called by the grader blur capture and by applySessionEdits (the parse
 *  re-flags at finaliseQuestion; the replay re-resolves — re-parse
 *  survival by construction). missing-marks is untouched: typing an
 *  answer never fabricates marks the paper never carried. */
function resolveModelAnswer(q) {
  if (!q) return;
  const wasFlagged = q.flags.some((f) => f.code === 'missing-model-answer');
  const missing = modelAnswerMissing(q);
  if (!missing && wasFlagged)
    q.flags = q.flags.filter((f) => f.code !== 'missing-model-answer');
  else if (missing && !wasFlagged)
    q.flags.push({ code: 'missing-model-answer', message: uiT('flagmsg.missing-model-answer') });
  recomputeNeedsReview(q);
}

/** Gate-3 manual override (D-11): applies the human's saved correct-option
 *  sets — stored OUTSIDE the parse (keyed `file name#question id`) so they
 *  survive the live re-parse every settings change triggers. An override
 *  becomes the question's marking: markingStyle='manual', the two guard-
 *  blocking flags clear (informational ones stay, multiple-correct-answers is
 *  recalculated to describe the override), needsReview recomputed. Entries
 *  that no longer map onto the re-parsed paper are dropped, never crash. */
function applyManualOverrides(overrides, fileName, paper) {
  for (const [key, indices] of (overrides.entries ? overrides.entries() : [])) {
    const hash = key.indexOf('#');
    if (hash < 0 || key.slice(0, hash) !== fileName) continue;
    const q = paper.questions.find((x) => x.id === key.slice(hash + 1) && x.type === 'multichoice');
    const valid = (Array.isArray(indices) ? indices : [])
      .filter((i) => Number.isInteger(i) && i >= 0 && i < (q ? q.options.length : 0));
    if (!q || !valid.length || !indices.length) { overrides.delete(key); continue; }
    for (let i = 0; i < q.options.length; i++) q.options[i].correct = valid.includes(i);
    q.markingStyle = 'manual';
    q.flags = q.flags.filter((f) => !GUARD_FLAG_CODES.includes(f.code) &&
      f.code !== 'multiple-correct-answers');
    if (valid.length > 1) q.flags.push({ code: 'multiple-correct-answers',
      message: uiT('flagmsg.multiple-correct.manual', valid.length) });
    recomputeNeedsReview(q);
  }
}

/* ════════ D-28: in-preview editing — model write-back (Round B, 27 Nov 2026) ════════
 * Recorded in agent.md §10. The session edit store mirrors MANUAL_OVERRIDES'
 * lifecycle: keyed `file name#question id`, outside the parse, applied after
 * every parse, never persisted, lost on reload. Each entry carries the FULL
 * serialised bytes for edited surfaces (question text / marking notes /
 * option text), the SET of deleted ORIGINAL option indices, and ADDED options
 * (append-only) with their own html — the writer/export read the edited model
 * directly, so no parallel export layer exists by construction. Editing text
 * never touches marking: `correct`, `marks` vectors and parse flags stay with
 * the parse; deleting a marked option removes its marking with it, and the
 * export guard's live all-unmarked check then pauses the download through the
 * existing allow-anyway path. Replay rebuilds the arrangement as: original
 * options (minus deleted, original order) + added options (add order) — the
 * arrangement the user saw, so MANUAL_OVERRIDES' positional indices replay
 * consistently (edits apply BEFORE overrides at every re-parse). */

function normSpace(s) {
  return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
}

/** Plain-text mirror of model-dialect html (D-28): tags out, entities back.
 *  Display/bookkeeping only — the writer exports html, never plain. */
function plainFromModelHtml(html) {
  return String(html == null ? '' : html)
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, '\u00A0')
    .replace(/&amp;/g, '&');
}

/** Colour value from any inline-style/colour string to the writer dialect's
 *  6-hex uppercase form — the exact shape E1 paints on exported spans.
 *  Named colours cover the handful Word pastes; anything else (rgb(), theme
 *  colours) is not representable and drops to null (the text stays). */
function colourHexValue(style) {
  const m = /(?:^|[;\s])color\s*:\s*([^;]+)/i.exec(String(style || ''));
  if (!m) return null;
  const NAMED = { red: 'FF0000', blue: '0000FF', green: '008000', black: '000000',
    cyan: '00FFFF', magenta: 'FF00FF', yellow: 'FFFF00', gray: '808080', grey: '808080', white: 'FFFFFF' };
  let v = m[1].trim().toLowerCase();
  if (NAMED[v]) return NAMED[v];
  v = v.replace(/^#/, '');
  if (/^[0-9a-f]{3}$/.test(v)) return v.split('').map((c) => c + c).join('').toUpperCase();
  if (/^[0-9a-f]{6}$/.test(v)) return v.toUpperCase();
  return null;
}

/** D-28 replay: apply the session edit store to a freshly parsed paper.
 *  Stale keys (the paper no longer has that question) drop, never crash.
 *  Options carry origIdx/addIdx tags afterwards — the row bindings and the
 *  structure handlers read them; the writer ignores them (it only sees
 *  html/plain/text/marks/correct/flags). */
function applySessionEdits(store, fileName, paper) {
  for (const [key, e] of (store.entries ? store.entries() : [])) {
    const hash = key.indexOf('#');
    if (hash < 0 || key.slice(0, hash) !== fileName || !e) continue;
    const q = paper.questions.find((x) => x.id === key.slice(hash + 1));
    if (!q) { store.delete(key); continue; }
    if (typeof e.stem === 'string') {
      q.html = e.stem; q.text = plainFromModelHtml(q.html);
      deriveEssayMarks(q);   // v4d: a replayed essay stem re-derives its marks (MCQ no-ops) - a re-parse can never resurrect a stale grade
    }
    if (typeof e.grader === 'string' && q.type !== 'multichoice') {
      q.graderInfo = e.grader;
      resolveModelAnswer(q);   // K/Round K: the typed answer re-resolves after every re-parse
    }
    /* V/Round V part 5 (v4e, 5 Dec): the manual marks rung replays with the
     *  rest of the entry — the LADDER's top rung survives every re-parse
     *  exactly like a stem or grader capture. It writes ONLY the session
     *  override: never deriveEssayMarks, never resolveModelAnswer — the
     *  K-edge (a typed mark changes only the resolved grade, never flags,
     *  answers or text), and a marks-less entry leaves the question's
     *  live override unset exactly as it was. */
    if (typeof e.marks === 'number' && Number.isFinite(e.marks)) q.sessionMarks = e.marks;
    else delete q.sessionMarks;
    /* gsp (V15, 8 Dec 2026): the three new session carriers replay with the
     *  rest of the entry - the matches-else-deletes house pattern (a cleared
     *  voice never lingers through a re-parse). shuffle is the tri-state
     *  'on' | 'off' (absent = follow-global, the byte-exact standing
     *  behavior); negPct is the question's wrong-options default negative;
     *  fracs is the per-answer % map, o keyed by the ORIGINAL option index
     *  and a by the ADDED index - the same two indices the option replay
     *  itself uses. */
    if (e.shuffle === 'on' || e.shuffle === 'off') q.sessionShuffle = e.shuffle;
    else delete q.sessionShuffle;
    if (typeof e.negPct === 'number' && Number.isFinite(e.negPct)) q.sessionNegPct = e.negPct;
    else delete q.sessionNegPct;
    if (q.type === 'multichoice' && (e.optTexts || e.deleted || e.added || e.fracs)) {
      const texts = e.optTexts || {};
      const frO = (e.fracs && e.fracs.o) || {};
      const frA = (e.fracs && e.fracs.a) || {};
      const fracAt = (map, key, altKey) => {
        const v = map[key] !== undefined ? map[key] : map[altKey];
        return (typeof v === 'number' && Number.isFinite(v)) ? v : undefined;
      };
      const next = [];
      (q.options || []).forEach((o, i) => {
        if (e.deleted && e.deleted.has(i)) return;
        if (typeof texts[i] === 'string') {
          o.html = texts[i];
          o.plain = plainFromModelHtml(texts[i]);
          o.text = normSpace(o.plain);
        }
        const fv = fracAt(frO, i, String(i));
        if (fv !== undefined) o.sessionFrac = fv; else delete o.sessionFrac;
        o.origIdx = i; o.addIdx = null;
        next.push(o);
      });
      (e.added || []).forEach((a, k) => {
        const plain = plainFromModelHtml(a.html);
        const fv = fracAt(frA, k, String(k));
        const nv = { html: a.html, plain, text: normSpace(plain),
          marks: a.marks == null ? null : a.marks, correct: false, flags: [],
          origIdx: null, addIdx: k };
        if (fv !== undefined) nv.sessionFrac = fv; else delete nv.sessionFrac;
        next.push(nv);
      });
      q.options = next;
    }
  }
}

/* ════════ D-17: in-tool picture replacement (preview + export, 23 Nov 2026) ════════
 * Recorded in agent.md §10 (user decision, post-Gate-3 verification): every
 * embedded picture — and every unsupported EMF/WMF placeholder with a strong
 * call-to-action — can be swapped for a human-approved PNG/JPEG/GIF/WebP for
 * THIS conversion only. The .docx source is never touched; no automatic
 * EMF/WMF conversion ever happens (an automatic convert would risk silently
 * shipping a degraded rendering — human-approved bytes only). The swap map is
 * session-scoped exactly like MANUAL_OVERRIDES: survives the live re-parse,
 * never persisted, lost on reload — re-imports re-confirm by hand. */

/** Magic-byte sniff (D-17): trust bytes, not file extensions — the picker
 *  accepts PNG/JPEG/GIF/WebP only, the four formats Moodle renders. */
function sniffImageType(bytes) {
  const b = bytes;
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 &&
      b[4] === 0x0D && b[5] === 0x0A && b[6] === 0x1A && b[7] === 0x0A) return 'png';
  if (b.length >= 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpg';
  if (b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38 &&
      (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61) return 'gif';
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
  return null;
}

/** bytes → base64 (chunked; used by the D-17 picker and its suits). */
function bytesToBase64(bytes) {
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH)
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return btoa(bin);
}

/** D-17 replacement display name: the user’s own file name, sanitized and
 *  re-extensioned to the SNIFFED type (never trusts the picker’s label). When
 *  the result would collide with another referenced picture — or equal the
 *  original name, which would blur the audit — it de-suffixes to
 *  “<original stem>-replacement”, numbered until unique: the ZIP can never
 *  carry two different pictures under one @@PLUGINFILE@@ name, and the
 *  “from → to” chip stays unambiguous. */
function replacementMediaName(fromName, chosenName, sniffedExt, takenNames) {
  const sanitize = (s) => String(s || '').replace(/[^\w.-]+/g, '-');
  let name = (sanitize(String(chosenName || '').replace(/\.[^.]*$/, '')) || 'picture') +
    '.' + sniffedExt;
  if (name === fromName || takenNames.has(name)) {
    const stem = sanitize(String(fromName).replace(/\.[^.]*$/, '')) || 'picture';
    name = stem + '-replacement.' + sniffedExt;
    for (let i = 2; takenNames.has(name); i++)
      name = stem + '-replacement' + i + '.' + sniffedExt;
  }
  return name;
}

/** Rewrite one picture’s refs through a question (D-17): the @@PLUGINFILE@@/
 *  img sources and the [image:name] plain-text markers, across stem/body,
 *  options and grader info — every model surface the writer exports. */
function rewriteQuestionMedia(q, from, to) {
  const swap = (s, a, b) => String(s == null ? '' : s).split(a).join(b);
  q.html = swap(q.html, '@@PLUGINFILE@@/' + from, '@@PLUGINFILE@@/' + to);
  q.text = swap(q.text, '[image:' + from + ']', '[image:' + to + ']');
  q.graderInfo = swap(q.graderInfo, '@@PLUGINFILE@@/' + from, '@@PLUGINFILE@@/' + to);
  for (const o of (q.options || [])) {
    o.html = swap(o.html, '@@PLUGINFILE@@/' + from, '@@PLUGINFILE@@/' + to);
    o.plain = swap(o.plain, '[image:' + from + ']', '[image:' + to + ']');
    o.text = swap(o.text, '[image:' + from + ']', '[image:' + to + ']');
  }
}

/** Apply the human’s chosen replacement pictures (D-17) to one paper. Entries
 *  live OUTSIDE the parse (keyed `file name#image name`) and are re-applied
 *  after every re-parse, so a settings change never reverts a confirmation.
 *  Per hit: the file entry gains the new bytes (supported), refs rewrite,
 *  the unsupported-image flag clears, review state recomputes, and a
 *  question-level marker feeds the visibility chip + the export audit line.
 *  An empty map is a strict no-op — un-replaced exports stay byte-identical
 *  (the golden writer pin guards exactly that). */
function applyPictureReplacements(map, fileName, paper) {
  const hits = [];
  for (const [key, r] of (map.entries ? map.entries() : [])) {
    const h = key.indexOf('#');
    if (h < 0 || key.slice(0, h) !== fileName) continue;
    hits.push({ from: key.slice(h + 1), r });
  }
  if (!hits.length) return;
  const refs = new Set();
  for (const q of paper.questions) for (const f of (q.files || [])) refs.add(f.name);
  for (const { from, r } of hits) {
    // Resolve the live slot(s): the fresh-parse file(s) named `from` — or,
    // when the model already carries an earlier pick for the same root
    // (re-pick), the replacement(s) that root produced, in every question
    // hosting the picture. The map key stays rooted at the ORIGINAL media
    // name, so the latest choice always wins and never chains.
    const slots = [];
    for (const q of paper.questions) {
      const idx = (q.files || []).findIndex((f) => f.name === from);
      if (idx >= 0) slots.push({ q, idx, live: from });
    }
    if (!slots.length) for (const q of paper.questions) {
      const prev = (q.replacements || []).find((x) => x.from === from);
      const idx = prev ? (q.files || []).findIndex((f) => f.name === prev.to) : -1;
      if (idx >= 0) slots.push({ q, idx, live: prev.to });
    }
    if (!slots.length) continue;      // media not present in this paper — no-op
    const to = replacementMediaName(from, r.chosenName, r.ext, refs);
    for (const s of slots) {
      refs.delete(s.live); refs.add(to);
      const old = s.q.files[s.idx];
      s.q.files[s.idx] = Object.assign({}, old,
        { name: to, ext: r.ext, supported: true, base64: r.base64 });
      rewriteQuestionMedia(s.q, s.live, to);   // live ref (orig or earlier pick)
      s.q.flags = s.q.flags.filter((f) => f.code !== 'unsupported-image');
      recomputeNeedsReview(s.q);
      s.q.replacements = (s.q.replacements || []).filter((x) => x.from !== from);
      s.q.replacements.push({ from, to });
    }
  }
}

/* ════════ J/F4: editor image insert/replace (user ask 28 Nov, Round J) ════════
 * Surfaces: the question stem AND the SA/essay answer surface (graderInfo
 * → <graderinfo>, the section the writer labels "SAQ"). Scope notes recorded
 * in the round doc: MCQ options are NOT a picture surface (the F4 ask says
 * stems + SA answers), and the code has exactly ONE essay answer surface —
 * graderInfo carries the model answer AND the examiner notes in a single
 * captured region, so "insert into the SA answer" means that whole region;
 * no separate text-only notes surface exists to exclude (confirmed against
 * the model/writer: essays export exactly questiontext + graderinfo).
 * Bytes ride the docx media pipeline unchanged: picker bytes are sniffed
 * (never trusted by label), stored base64 in EDITOR_MEDIA (session-only,
 * MANUAL_OVERRIDES lifecycle: survives the live re-parse, never persisted,
 * lost on reload) and live in q.files, so the D-20 embedded <file> decls,
 * the ZIP route, the per-paper combined prefixes and the missing-bytes
 * export guard all see editor pictures exactly as they see docx pictures.
 * The DOM insertion registers a data: URL in the REGION'S OWN blob map, so
 * the D-28 capture (serialiseEditable) inverts it to the canonical
 * @@PLUGINFILE@@/<name> reference through the very same blob-inversion seam
 * the docx pictures use — one seam, no writer-side change. Student view:
 * the inserted picture renders inline in the stem exactly as docx pictures
 * do, with zero author chrome; graderInfo never appears there at all. */
const EDITOR_MEDIA = new Map();  // J/F4: '<file name>#<question id>#<media name>' → { ext, base64, insert } — editor picture bytes (session-only)

/** J/F4: display name for an editor-INSERTED picture — the pick's own name,
 *  sanitized and re-extensioned to the SNIFFED type, numbered “-2”/“-3”
 *  past any collision with the paper's other media (docx names included),
 *  so the export can never carry two different pictures under one
 *  @@PLUGINFILE@@ name. A pick with no usable name roots to
 *  “inserted-picture”. */
function insertMediaName(chosenName, sniffedExt, takenNames) {
  const sanitize = (s) => String(s || '').replace(/[^\w.-]+/g, '-');
  const stem = sanitize(String(chosenName || '').replace(/\.[^.]*$/, '')) || 'inserted-picture';
  let name = stem + '.' + sniffedExt;
  if (!takenNames.has(name)) return name;
  for (let i = 2; takenNames.has(name); i++) name = stem + '-' + i + '.' + sniffedExt;
  return name;
}

/** J/F4 — apply the editor-picture bytes to one paper after a re-parse.
 *  Runs AFTER applySessionEdits (the edit replay restores the refs an
 *  insert needs) and BEFORE rebuildPaperBlobs (so the preview renders the
 *  bytes), exactly once per re-parse — the same contract
 *  applyPictureReplacements gives D-17. A REPLACE (insert:false) swaps the
 *  bytes of the live file entry under the SAME name (refs never moved); an
 *  INSERT attaches a fresh { name, supported:true } file entry. No current
 *  ref for the name → the bytes stay dormant, never attached, never
 *  exported (the revert semantics: ↺ drops the question's entries and the
 *  fresh parse's docx bytes return untouched). An empty map is a strict
 *  no-op — untouched papers stay byte-identical (the standing golden
 *  default pin guards exactly that). */
function applyEditorMedia(map, fileName, paper) {
  if (!map || !map.size) return;
  for (const [key, m] of (map.entries ? map.entries() : [])) {
    const h1 = key.indexOf('#');
    const h2 = h1 >= 0 ? key.indexOf('#', h1 + 1) : -1;
    if (h2 < 0 || !m || key.slice(0, h1) !== fileName) continue;
    const q = paper.questions.find((x) => x.id === key.slice(h1 + 1, h2));
    if (!q) continue;
    const nm = key.slice(h2 + 1);
    const ref = '@@PLUGINFILE@@/' + nm;
    const uses = ((q.html || '').indexOf(ref) >= 0 || (q.graderInfo || '').indexOf(ref) >= 0 ||
      (q.options || []).some((o) => (o.html || '').indexOf(ref) >= 0));
    if (!uses) continue;               // the ref is gone — bytes stay dormant
    if (!q.files) q.files = [];
    const idx = q.files.findIndex((f) => f.name === nm);
    if (idx >= 0) q.files[idx] = Object.assign({}, q.files[idx], { ext: m.ext, supported: true, base64: m.base64 });
    else q.files.push({ name: nm, ext: m.ext, supported: true, base64: m.base64 });
  }
}

/** J/F4 — live-model twin of applyEditorMedia for the D-28 capture path:
 *  the blur capture has just written new html bytes into the model, so the
 *  editor pictures those bytes reference attach to the live q.files right
 *  now (the download button rebuilds its bundle from the live model at
 *  click). An editor-inserted picture the capture REMOVED detaches its
 *  now-unreferenced bytes — never a ghost entry in the image census or the
 *  export; a docx file entry is never detached (its bytes belong to the
 *  .docx whatever the html does — the standing D-28 behaviour for
 *  editor-deleted pictures). No EDITOR_MEDIA entry for the question → a
 *  strict no-op. */
function attachEditorMediaLive(paper, q) {
  const pre = paper.fileName + '#' + q.id + '#';
  let touched = false;
  for (const [key, m] of EDITOR_MEDIA.entries()) {
    if (key.indexOf(pre) !== 0) continue;
    const nm = key.slice(pre.length);
    const ref = '@@PLUGINFILE@@/' + nm;
    const uses = ((q.html || '').indexOf(ref) >= 0 || (q.graderInfo || '').indexOf(ref) >= 0 ||
      (q.options || []).some((o) => (o.html || '').indexOf(ref) >= 0));
    if (!q.files) q.files = [];
    const idx = q.files.findIndex((f) => f.name === nm);
    if (uses && idx < 0) {
      q.files.push({ name: nm, ext: m.ext, supported: true, base64: m.base64 });
      touched = true;
    } else if (!uses && idx >= 0 && m.insert && q.files[idx].base64 === m.base64) {
      q.files.splice(idx, 1);
      touched = true;
    }
  }
  return touched;
}

/** J/F4 — the question's live editor-picture marks (D-17 visibility
 *  philosophy: never silent): every EDITOR_MEDIA byte set whose media the
 *  question's CURRENT model still references. Feeds the fold chip and the
 *  export-card audit line; a reverted picture (ref gone, or ↺ dropped the
 *  question's entries) shows nothing. */
function editorMediaMarks(paper, q) {
  const pre = paper.fileName + '#' + q.id + '#';
  const out = [];
  for (const [key, m] of EDITOR_MEDIA.entries()) {
    if (key.indexOf(pre) !== 0) continue;
    const nm = key.slice(pre.length);
    const ref = '@@PLUGINFILE@@/' + nm;
    if ((q.html || '').indexOf(ref) >= 0 || (q.graderInfo || '').indexOf(ref) >= 0 ||
        (q.options || []).some((o) => (o.html || '').indexOf(ref) >= 0))
      out.push({ name: nm, insert: !!m.insert });
  }
  return out;
}

/** Gate-3 export guard (D-11): questions whose marking is still unresolved —
 *  no marked option, or styles that disagree. K/Round K (user ask 28 Nov,
 *  "add the missing answer"): an essay/SA with no model answer joins the
 *  guard — the user's ruling: "if the answer is not there, users must be
 *  able to add it — for both saq and mcqs (it's more important for saqs)"
 *  — and the typed answer is the remedy that resolves it. Checked against
 *  the LIVE model (modelAnswerMissing) exactly like the MCQ all-unmarked
 *  rule, so chip, flag and guard can never drift apart between parses.
 *  The per-paper download blocks on this list (unless the export guard is
 *  off or the card's allow-anyway box is ticked); the writer itself keeps
 *  exporting them. missing-marks stays a review flag only, never a block:
 *  a typed answer never fabricates marks. */
function exportBlockers(paper) {
  const out = [];
  for (const q of effectiveQuestions(paper)) {   // E/Round E: the blockers list in the card's effective order (the guardbox reads it); C/Round C1 + defence: removed questions are excluded at the source and the check stays
    if (isQuestionRemoved(paper, q)) continue;   // C/Round C1: removing a question never resolves another
    if (q.type !== 'multichoice') {
      if (modelAnswerMissing(q)) out.push({ id: q.id, codes: ['missing-model-answer'] });
      continue;
    }
    const codes = q.flags.filter((f) => GUARD_FLAG_CODES.includes(f.code)).map((f) => f.code);
    const unmarked = q.options.length > 0 && q.options.every((o) => !o.correct);
    if (codes.length || unmarked) out.push({ id: q.id, codes: codes.length ? codes : ['no-correct-answer'] });
  }
  return out;
}

