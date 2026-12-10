'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 9 — STRUCTURAL PARSER (the state machine; spec docs/agent.md §5)
   ══════════════════════════════════════════════════════════════════════════ */
/* ---------- V/Round V part 4 (v4d, 5 Dec): the essay marks derivation is
 * ONE shared parse law now, not finaliseQuestion-private. Every live write
 * site that lands an essay stem text (the stem blur capture, the born and
 * pasted additions, the edit-store replay) re-derives grade + missing-marks
 * through the same helper, so the model never carries a grade its text no
 * longer supports. RE_MARKS (01-constants) stays the only text law; this
 * file keeps the only summation loop. Essays only: an MCQ stem may carry
 * "(1 mark)" but the MCQ grade stays the writer's own 1.0000000 (the
 * helper guards through the modelAnswerMissing cut). Typing an ANSWER
 * never fabricates marks: this rides the TEXT lane only, and the grader
 * lane keeps K1's resolveModelAnswer. */

/** v4d: sum every parenthesised "N marks" run - per-part exec with the
 *  lastIndex reset, the parse's own bytes. Takes PLAIN STRINGS: the
 *  parse passes bodyParts' per-part plains, live sites pass [q.text].
 *  Hoisted from finaliseQuestion in v4d; behaviour unchanged. */
function sumMarks(plains) {
  let total = 0;
  for (const plain of plains) {
    let m; RE_MARKS.lastIndex = 0;
    while ((m = RE_MARKS.exec(plain))) total += parseFloat(m[1]);
  }
  return Math.round(total * 100) / 100;
}

/** v4d (K1's resolveModelAnswer shape): derive the essay's grade from its
 *  text, toggle missing-marks with the parser's own message, recompute
 *  needsReview. plains = the parse's per-part plains (the byte-frozen
 *  per-part road); every live site OMITS it - RE_MARKS is anchor-free,
 *  so the [q.text] road byte-agrees with the per-part sum (v4d's row
 *  pins the parity per staged essay, marked and unmarked alike). Flag
 *  law is the parse's own: no marks run means the flag stands, a marks
 *  run lifts it. finaliseQuestion calls this exactly where its own push
 *  stood - after missing-model-answer, before empty-question - so the
 *  model's push order repeats byte-equal. */
function deriveEssayMarks(q, plains) {
  if (!q || q.type === 'multichoice') return;
  q.grade = sumMarks(Array.isArray(plains) ? plains : [q.text == null ? '' : String(q.text)]);
  const had = q.flags.some((f) => f.code === 'missing-marks');
  if (q.grade > 0) {
    if (had) q.flags = q.flags.filter((f) => f.code !== 'missing-marks');
  } else if (!had) {
    q.flags.push({ code: 'missing-marks', message: uiT('flagmsg.missing-marks') });
  }
  recomputeNeedsReview(q);
}

/** v4e: does this text carry at least one parenthesised "N marks" run? The
 *  ladder's PRESENCE test — the same RE_MARKS law, never a second grammar.
 *  A run holding "(0 marks)" counts as present (the run exists; the sum it
 *  contributes is the value's own business). */
function hasMarksRun(text) {
  const s = text == null ? '' : String(text);
  RE_MARKS.lastIndex = 0;
  return RE_MARKS.test(s);
}

/** V/Round V part 5 (v4e, 5 Dec) — THE MARKS LADDER, the one resolver every
 *  exported <defaultgrade> walks (10-writer's two lines, the card total and
 *  the edit-bar display all read the same function, so no surface can ever
 *  disagree with the export):
 *    1. MANUAL — q.sessionMarks (a finite Number), written by the per-question
 *       edit-bar input and replayed through SESSION_EDITS' single `marks`
 *       field (applySessionEdits, 10-writer). Never touches flags, answers
 *       or text (the K-edge: a typed mark changes ONLY the resolved grade).
 *    2. TEXT-DERIVED — only while the per-type toggle is on AND the text
 *       carries at least one RE_MARKS run (presence, not the sum): essays
 *       resolve through the v4d derivation's own product q.grade (kept in
 *       lockstep with the text at every live site), MCQs — whose model grade
 *       is parse-private and never exported — through sumMarks over their
 *       stem-only plain.
 *    3. PER-TYPE DEFAULT — SETTINGS.marksMcqDefault / marksSaqDefault.
 *  Defaults reproduce today's bytes exactly: MCQ 1 (the retired writer
 *  hardcode's own '1.0000000'), essays 0 or their parsed grade. Parse
 *  behaviour outside the ladder is byte-frozen (09:841 keeps MCQ grade: 1
 *  as a model-only field; deriveEssayMarks stays essays-only). */
function resolvedQuestionMarks(q) {
  if (!q) return 0;
  const manual = q.sessionMarks;
  if (typeof manual === 'number' && Number.isFinite(manual)) return manual;
  const isMcq = q.type === 'multichoice';
  const fromText = isMcq ? SETTINGS.marksFromTextMcq : SETTINGS.marksFromTextSaq;
  if (fromText && hasMarksRun(q.text))
    return isMcq ? sumMarks([q.text]) : (Number(q.grade) || 0);
  return isMcq ? SETTINGS.marksMcqDefault : SETTINGS.marksSaqDefault;
}

/* cuepost (Round F, 10 Dec 2026): the suite gate for THE POST-STRIP CUE
 *  REMINT inside finaliseQuestion below (the CUE_REAPPLY idiom, minted at
 *  the fix's own seat): a stale served 09 bundle reads the new suite leg
 *  red through this typeof gate. The law it fences: once the cue-words
 *  switch is ON the listed words bold on every exported surface
 *  regardless of the strip switch - the author's live red, 9-10 Dec. */
const CUE_POSTSTRIP = 'cuepost/post-strip-remint: the strip eats the file\'s own <strong> before the cue resolution can paint - the same 05 composed-line factory re-mints the STRIPPED bytes, an author-bolded cue word heals with no re-parse dance, the quiet worlds byte-held - live-proven at the author seat, 10 Dec 2026.';
/* allread (Round G, 10 Dec 2026) - THE SUITE GATE.
 *  The selftest suite gate for this round's five seats: the
 *  classic-parse forward-jump admit and the continuous-mode admits in
 *  the structural parser, the glued cover-stub kill and the SAQ stem
 *  label in the constants, the data-URI mint in the XML writer and the
 *  option-region insert gate in the UI. A stale served bundle in the
 *  page reads all five seats of this round red through this same gate.
 *  The laws it fences: a forward jump admits with its gap recorded, the
 *  glued uppercase cover line is never a question, the lettered and SAQ
 *  starters ride the continuous rails, a pasted data-URI image mints as
 *  a real file in the export, and the option regions accept inserted
 *  pictures - the author's live witness, today. The seats live in these
 *  files:
 *  01 / 09 / 10 / 12 */
const ALLREAD = 'allread/three-symptoms: the forward jump admits with gap honesty, the cover stub dies before it becomes a poisoned question, the lettered + SAQ stems ride the continuous rails, the pasted data-URI picture mints a real file into the export, and the option regions take an inserted picture - live-proven at the author seat, 10 Dec 2026.';
async function parseDocx(file) {
  const pkg = await loadDocxPackage(file);
  const numbering = makeNumberingResolver(pkg.numberingXml);
  const body = pkg.document.documentElement.getElementsByTagNameNS(NS.w, 'body')[0];
  if (!body) throw new Error(uiT('err.noBody'));

  const paper = {
    fileName: file.name,
    meta: { moduleCode:null, moduleName:null, examPeriodRaw:null, periodNumber:null, periodDate:null, coverRows:[] },
    questions: [],
    droppedLines: [],
    stoppedAt: null,     // Gate-3 stop-converting phrase that ended conversion
    parseWarnings: [],
    flags: [],              // paper-level review flags (D-13 answer key)
    continuous: false,   // F (26 Nov): no A/B section headings — content-keyed parsing
    /* I/Round I J4 — the structured gap ledger the recovery UI reads:
     *  every question number the two stem gates saw SKIPPED, in detection
     *  order: { section: 'A'|'B' (the MODEL letters, always), number }.
     *  Recorded at the same two sites that today warn quietly (the
     *  continuous forward-if and the classic out-of-sequence reject), so
     *  parseWarnings (the audit trail) and this ledger (the user-facing
     *  banner) can never disagree. Numbers whose question later exists in
     *  the model never appear here, by construction. */
    gaps: [],
    /* Round U (U1, 2 Dec) - the parse auto-admit audit ledger: every
     *  question admitted AT PARSE TIME by the blank-lead pattern class,
     *  { section: 'A'|'B' (model letters, as the gap ledger), number,
     *  cause }, in admission order. The parseWarnings review note and
     *  this ledger record the same fact at the same site - never two
     *  truths; the twin's suite asserts both surfaces agree. */
    autoAdmits: [],
  };
  // per-question shared collectors. Each paragraph's content is built into a
  // scratch ctx first; when the paragraph turns out to START a question, the
  // scratch becomes that question's ctx (so images/equations in the stem
  // paragraph itself — A3's image2.png — are credited to the right question).
  const blankCtx = () => ({ flags: [], images: [], mathCount: 0 });
  const mergeCtx = (dst, src) => {
    for (const f of src.flags) dst.flags.push(f);
    for (const im of src.images) dst.images.push(im);
    dst.mathCount += src.mathCount;
  };
  let preambleCtx = blankCtx();

  /* C/E are the continuous-paper policies (F, 26 Nov): policy letters key
     processLine's branches and the expected-number table, never the model —
     continuous MCQs still finalise as 'A' questions and essays as 'B', so
     every downstream stage (marking, names, writer, student view, flags) is
     shared with the A/B papers. C = MCQ policy, E = essay policy. */
  const sectionState = { current: null, expectedNumber: { A: 0, B: 0, C: 0, E: 0 } };

  let questions = paper.questions;

  /* ---------- state for the current question ---------- */
  let cur = null; // { kind:'mcq'|'essay', letter, number, stemParts:[], optionParts:[], bodyParts:[], graderParts:[], answerMode:false, optionsPending… }

  function newMcq(letter, number, glued) {
    return { kind:'mcq', letter, number,
             stemParts: [],      // {html, plain}
             options: [],        // {html, plain, correct, flags:[]}
             fields: [],         // files etc via ctx
             flags: glued ? [{code:'glued-stem', message: uiT('flagmsg.glued-stem.mcq')}] : [],
             ctx: blankCtx() };
  }
  function newEssay(letter, number, glued) {
    return { kind:'essay', letter, number,
             bodyParts: [], graderParts: [],
             flags: glued ? [{code:'glued-stem', message: uiT('flagmsg.glued-stem.essay')}] : [],
             ctx: blankCtx() };
  }

  /* Pre-first-question B preamble (e.g. the shared Clinical Scenario). */
  let preamble = [];

  function flushCurrent() {
    if (!cur) return;
    const q = finaliseQuestion(cur);
    questions.push(q);
    cur = null;
  }

  /* ---------- helpers ---------- */
  const stripStem = (plainText) => {
    const m = RE_STEM.exec(plainText);
    if (!m) return { letter:null, number:null, glued:false, rest: plainText };
    const [full, letter, numberStr, sep] = m;
    const after = plainText.slice(full.length);   // separator already consumed (agent.md §5.2)
    // glued = matched the ZERO-WIDTH branch: a capital directly follows the
    // number with no separator at all (“A31Aspirin”). Any consumed separator
    // (sep) means it was NOT glued — even when the stem happens to continue
    // with a capital letter (“A1. Which…”).
    const glued = !sep && /^[A-Z]/.test(after);
    return { letter, number: parseInt(numberStr, 10), glued: after.length !== 0 && glued, rest: after };
  };

  /* allread (Round G, 10 Dec 2026) - SEAT 2b STRIP.
   *  The essay-question stem stripper; the second witness starts its
   *  essay stems from the first to the sixth as:
   *  SAQ1. ... SAQ 6.
   *  The section letter is never written into the starter. It mirrors the
   *  main stripper letter-for-letter and maps the prefix to the essay
   *  section letter, so the continuous admit reads one grammar; the
   *  same glue-flag rails in the question builders consume the sticky
   *  flag - a glued typo still flags honestly. Essay policy only;
   *  resolved at the continuous-admit seat. */
  const stripSaqStem = (plainText) => {
    const m = RE_STEM_SAQ.exec(plainText);
    if (!m) return { letter: null, number: null, glued: false, rest: plainText };
    const [full, numberStr, sep] = m;
    const after = plainText.slice(full.length);
    const glued = !sep && /^[A-Za-z]/.test(after);
    return { letter: 'B', number: parseInt(numberStr, 10), glued: after.length !== 0 && glued, rest: after };
  };

  const addMarkingPrefix = (built, line) =>
    (built.isListItem ? built.listIndent + built.listPrefix : '') + line.html;
  const addMarkingPrefixPlain = (built, line) =>
    (built.isListItem ? built.listIndent + built.listPrefix : '') + line.plain;

  function lineMarkedAsAnswer(line, isSaq) {
    if (line.hasHighlight) return true;
    if (line.paragraphMarkHighlighted) return true;
    if (isSaq && SETTINGS.answerRedAlwaysForSaq && line.hasRed) return true;
    return false;
  }

  // Gate-3 answer-block headings (incl. the custom label list) live at module
  // level (isAnswerBlockHeading) so the self-test can exercise them directly.
  const looksLikeAnswerHeading = isAnswerBlockHeading;

  const isBlankish = (line) =>
    !line.plain.trim() && !line.html.includes('<img') && !line.plain.includes('$$');

  /* ---------- D-13 answer-key section (collected, applied post-parse) ---------- */
  const keyMode = { active: false, entries: [], unparsed: [] };

  /** A heading only starts key collection when entry-SHAPED content follows —
   *  a full-match entry line, or a tight 2–3 column table whose first row is
   *  Q#|letters. Prose “Answers:”/“Answer:” blocks inside B questions must keep
   *  flowing to their answer content (cur can still be open when a paper-end
   *  key starts, so the guard is the FOLLOWING content, not the question). */
  function answerKeyFollows(children, from) {
    for (let k = from + 1; k < children.length; k++) {
      const nd = children[k];
      if (nd.nodeType !== 1 || nd.namespaceURI !== NS.w) continue;
      const nmk = nd.localName;
      if (nmk === 'sectPr') continue;
      if (nmk === 'tbl') {
        const trs = Array.from(nd.children).filter((c) => c.localName === 'tr');
        if (!trs.length) return false;
        const okShape = trs.every((tr) => {
          const tcs = Array.from(tr.children).filter((c) => c.localName === 'tc');
          return tcs.length >= 2 && tcs.length <= 3;
        });
        if (!okShape) return false;
        const r1 = Array.from(trs[0].children).filter((c) => c.localName === 'tc');
        return RE_KEY_QREF.test(r1[0] ? r1[0].textContent : '') &&
               RE_KEY_LETTERS.test(r1[1] ? r1[1].textContent : '');
      }
      if (nmk !== 'p') continue;
      const t = (nd.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t) continue;                 // blank paragraphs before the entries
      return isKeyEntryText(t);          // Gate 3: custom entry patterns count too
    }
    return false;
  }

  /* ---------- main loop over body children ---------- */
  const children = Array.from(body.childNodes);

  /* ---------- F (26 Nov) prescan: is this a continuous paper? ----------
     Papers whose only section furniture is "Part 1: MCQs"-style content
     (no "A section"/"B section" line anywhere) previously fell through the
     cover swallow and produced zero questions silently. Text-only scan —
     the numbering resolver is NOT consulted, so its per-(numId, ilvl)
     counters stay untouched for the main loop. A classic paper (any
     RE_SECTION match) is never continuous; a paper with no MCQ evidence
     (no part heading, fewer than 3 typed bare-number stems) is not
     continuous either — it keeps today's behaviour, now with zero-question
     loudness at the end. */
  {
    let hasSectionHeading = false, partHeading = false;
    let bareStems = 0, letteredOpts = 0, listItems = 0;
    for (const node of children) {
      if (node.nodeType !== 1 || node.namespaceURI !== NS.w) continue;
      if (node.localName === 'tbl') {
        const t = Array.from(node.getElementsByTagNameNS(NS.w, 't'))
          .map((x) => x.textContent).join(' ');
        if (/multiple\s*choice|\bmcq\b/i.test(t)) partHeading = true;
        continue;
      }
      if (node.localName !== 'p') continue;
      const t = Array.from(node.getElementsByTagNameNS(NS.w, 't'))
        .map((x) => x.textContent).join('').replace(/\s+/g, ' ').trim();
      if (!t) continue;
      if (RE_SECTION.test(t)) { hasSectionHeading = true; break; }
      if (RE_CONT_PART.test(t)) partHeading = true;
      if (firstEl(firstEl(node, NS.w, 'pPr'), NS.w, 'numPr')) listItems++;
      const d = continuousStemDecision(t, 1);
      if (d.number !== null) bareStems++;
      if (/^\(?[A-Ea-e][.)\]]/.test(t)) letteredOpts++;
    }
    paper.continuous = !hasSectionHeading &&
      (partHeading || bareStems >= 3) &&
      (letteredOpts >= 5 || listItems >= 5);
  }

  let conversionStopped = null;   // Gate-3 stop-phrase state (phrase string once hit)
  const wordFirstAnnounced = []; // R1 route-fix rider (FIX-1): model letters
                                 // announced by consumed word-first section
                                 // headers — read once at the end, never-silent
  for (let ni = 0; ni < children.length; ni++) {
    const node = children[ni];
    if (node.nodeType !== 1) continue;
    const nm = node.localName;
    const ns = node.namespaceURI;
    if (ns !== NS.w) { if (nm === 'sectPr') continue; continue; }

    /* — tables — */
    if (nm === 'tbl') {
      if (conversionStopped) {
        paper.droppedLines.push(uiT('parse.drop.afterStopTable',
          Array.from(node.getElementsByTagNameNS(NS.w, 't')).map((t) => t.textContent).join('')
            .replace(/\s+/g, ' ').trim().slice(0, 60)));
        continue;
      }
      if (sectionState.current === null) {
        // before section A: treat the first table as the cover
        if (!paper.meta.moduleCode) {
          const meta = parseCoverTable(node);
          paper.meta.moduleCode = meta.moduleCode;
          paper.meta.moduleName = meta.moduleName;
          paper.meta.coverRows = meta.coverRows;
        }
        continue;
      }
      if (keyMode.active) {
        // D-13: two-column Q#|Answer table rows (a row's extra cells fold
        // into the letters column; unparsable rows drop visibly + flag).
        const tblScratch = blankCtx();
        const rendered = await renderTable(node, tblScratch, pkg, numbering);
        for (const row of rendered.rows) {
          const qCol = (row.cells[0] ? row.cells[0].plain : '').replace(/\s+/g, ' ').trim();
          const rest = row.cells.slice(1)
            .map((c) => (c.plain || '').replace(/\s+/g, ' ').trim())
            .join(' ').replace(/\s+/g, ' ').trim();
          const entry = parseKeyTableRow(qCol, rest);
          if (entry) {
            entry.source = 'table';
            keyMode.entries.push(entry);
          } else {
            keyMode.unparsed.push('table row');
            paper.droppedLines.push(uiT('parse.drop.keyRow', qCol));
          }
        }
        continue;
      }
      const tblScratch = blankCtx();
      const rendered = await renderTable(node, tblScratch, pkg, numbering);
      if (sectionState.current === 'A' || sectionState.current === 'C') {
        // question table? row1: [c1]≈"A21" [c2]≈stem; row2: [c1]≈"a)" [c2]≈option
        const r1 = rendered.rows[0];
        const c1 = r1 ? r1.cells[0] : null;
        const stemInfo = c1 ? stripStem(c1.plain) : null;
        const nextRowLabel = rendered.rows[1] && rendered.rows[1].cells[0]
          ? rendered.rows[1].cells[0].plain.trim() : '?';
        const looksLikeQuestion = r1 && r1.cells.length >= 2 &&
          stemInfo && stemInfo.number !== null && stemInfo.letter === 'A' &&
          stemInfo.number === sectionState.expectedNumber.A + 1 &&
          /^[a-e][.)\]]?$/.test(nextRowLabel);
        if (looksLikeQuestion) {
          flushCurrent();
          cur = newMcq('A', stemInfo.number, stemInfo.glued);
          cur.ctx = tblScratch;
          sectionState.expectedNumber.A++;
          const stemCell = rendered.rows[0].cells[1];
          cur.stemParts.push({ html: stemCell.html, plain: stemCell.plain });
          for (let i = 1; i < rendered.rows.length; i++) {
            const row = rendered.rows[i];
            if (!row.cells[1]) continue;
            cur.options.push({
              html: row.cells[1].html, plain: row.cells[1].plain,
              marks: mergeMarkVectorMap(row.cells[1]),   // D-10 style vector
              flags: [] });
          }
        } else if (cur) {
          // plain content table inside a question stem
          mergeCtx(cur.ctx, tblScratch);
          cur.stemParts.push({ html: rendered.html, plain: rendered.plain });
        }
      } else {
        // B-section: content table → body (or graderinfo if inside answers)
        if (!cur) { paper.parseWarnings.push(uiT('parse.warn.tableOutsideQuestion')); continue; }
        mergeCtx(cur.ctx, tblScratch);
        const target = cur.answerMode ? cur.graderParts : cur.bodyParts;
        target.push({ html: rendered.html, plain: rendered.plain });
      }
      continue;
    }
    if (nm !== 'p') continue;

    /* — paragraphs — */
    const scratch = blankCtx();
    const built = await buildLines(node, scratch, pkg, numbering);

    // paragraph-level mottoes:
    const text0 = built.lines.length ? built.lines[0].plain : '';

    // (0) Gate-3 stop-converting phrases: once stopped, all later content is
    // skipped but kept visible in the dropped-lines review list (never silent).
    if (conversionStopped) {
      for (const line of built.lines) {
        const t = line.plain.replace(/\s+/g, ' ').trim();
        if (t) paper.droppedLines.push(uiT('parse.drop.afterStopLine', t));
      }
      continue;
    }
    for (const line of built.lines) {
      const phrase = matchesStopPhrase(line.plain);
      if (phrase) {
        flushCurrent();
        conversionStopped = phrase;
        paper.stoppedAt = phrase;
        paper.parseWarnings.push(uiT('parse.warn.stoppedAt', phrase));
        for (const ln of built.lines) {
          const t = ln.plain.replace(/\s+/g, ' ').trim();
          if (t) paper.droppedLines.push(uiT('parse.drop.afterStopLine', t));
        }
        break;
      }
    }
    if (conversionStopped) continue;

    // (1) section marker?
    const secMatch = RE_SECTION.exec(text0);
    if (secMatch) {
      flushCurrent();
      sectionState.current = secMatch[1].toUpperCase();
      continue;
    }

    // (1a) D-13: a heading phrase starts the answer-key section — and the key
    // is applied AFTER parsing, so entry paragraphs must stop being question
    // text here. Activation only when entry-shaped content follows (above).
    if (SETTINGS.detectAnswerKey && !keyMode.active && sectionState.current !== null &&
        isAnswerKeyHeading(text0) && answerKeyFollows(children, ni)) {
      flushCurrent();          // a paper-end key may start amid glued options/essay
      keyMode.active = true;
      continue;
    }
    // (1b) D-13: consume key-section paragraphs; section markers / “END OF …” end it
    if (keyMode.active) {
      if (RE_SECTION.test(text0) || RE_END.test(text0)) {
        keyMode.active = false;              // fall through: handled normally below
      } else {
        for (const line of built.lines) {
          const t = line.plain.replace(/\s+/g, ' ').trim();
          if (!t) continue;
          const entry = parseKeyEntry(t);
          if (entry) {
            entry.source = 'paragraph';
            keyMode.entries.push(entry);
          } else {
            keyMode.unparsed.push(t);
            paper.droppedLines.push(uiT('parse.drop.keyLine', t));
          }
        }
        continue;
      }
    }

    /* (1x) F — continuous papers: part headings select the parse policy.
       “Part 1: MCQs” starts/selects MCQ policy ('C'), “Part 2: Essay
       Questions”/SAQ headings switch to essay policy ('E'); either can
       switch mid-paper. The heading itself is review-visible, not exported.
       R1 route-fix rider (FIX-1): word-first “Section A/B …” headers join
       the SAME branch — same policy switch, same review-visible note (the
       A-header cover swallow goes silent no more); the LETTER selects the
       policy (wordFirstSectionPolicy: A→'C', B→'E'), never the keyword tail,
       so downstream model letters stay A (MCQ) / B (essay) exactly as the
       classic grammar yields. The prescan's hasSectionHeading is
       deliberately UNTOUCHED: it tests RE_SECTION (letter-first), so a
       word-first paper keeps its continuous classification. */
    if (paper.continuous) {
      const wordFirst = RE_SECTION_WORDFIRST.exec(text0);
      const contPart = wordFirst ? null : RE_CONT_PART.exec(text0);
      if ((wordFirst || contPart) && !built.isListItem) {
        const policy = wordFirst ? wordFirstSectionPolicy(wordFirst[1])
                                : continuousPartPolicy(contPart[1]);
        if (wordFirst) wordFirstAnnounced.push(String(wordFirst[1]).toUpperCase());
        flushCurrent();
        sectionState.current = policy;
        sectionState.expectedNumber[policy] = 0;
        paper.droppedLines.push(uiT('parse.drop.partHeading',
          text0.replace(/\s+/g, ' ').trim()));
        continue;
      }
    }

    /* (1y) F — continuous-paper stem gate: bare numbered stems, typed or
       reconstructed (the numbering label is PREPENDED to the typed text, so
       numPr stems like “59.” or “56.” participate). Runs before the cover
       swallow so the very first stem can START the question flow. Sequence is
       enforced forward-only with gaps warned-and-continued; numbers that go
       backward (wrapped decimal continuations, mid-question digits) are
       content, never new questions. Essays only start under essay policy. */
    if (paper.continuous && (sectionState.current === null ||
        sectionState.current === 'C' || sectionState.current === 'E') &&
        built.lines.length && !isBlankish(built.lines[0])) {
      const eff0 = (built.isListItem ? built.listPrefix : '') + text0;
      const seqKey = sectionState.current || 'C';
      /* allread (Round G, 10 Dec 2026) - SEAT 2b.
       *  The lettered and essay starters ride the continuous rails: the
       *  glued cover-stub kill (in the constants) frees the second
       *  witness's flow, but its starters are lettered - forty
       *  multiple-choice questions and six essay questions, shapes the
       *  numeric-only decision below never sees - so those forty-six died
       *  as strays while the poisoned cover question lived alone. The
       *  admit mirrors the continuous admit block letter-for-letter: the
       *  same gap warning and the same ledger with the model's own
       *  letters, the same letter-to-policy mapping, the same splitting
       *  rails, the same inner-line loop. The starter's own letter picks
       *  the policy (so a lettered back-reference or a foreign-letter
       *  starter stays content), the essay grammar lives only under the
       *  essay policy, and the answer-looking rows are backward references
       *  - the expected-number rule keeps them content everywhere (their
       *  question already exists), the same discipline the numeric path
       *  kept. */
      const letStem = stripStem(eff0);
      let pick = null, pickPolicy = null;
      if (letStem && letStem.letter && letStem.number !== null) {
        pickPolicy = letStem.letter === 'A' ? 'C' : 'E';
        if ((sectionState.current === null || sectionState.current === pickPolicy) &&
            letStem.number >= sectionState.expectedNumber[pickPolicy] + 1)
          pick = letStem;
      } else if (sectionState.current === 'E') {
        const saqStem = stripSaqStem(eff0);
        if (saqStem.number !== null &&
            saqStem.number >= sectionState.expectedNumber.E + 1) {
          pick = saqStem;
          pickPolicy = 'E';
        }
      }
      if (pick) {
        if (sectionState.current === null) sectionState.current = pickPolicy;
        if (pick.number > sectionState.expectedNumber[sectionState.current] + 1) {
          paper.parseWarnings.push(uiT('parse.warn.continuousGap',
            text0.slice(0, 40), pick.number,
            sectionState.expectedNumber[sectionState.current] + 1));
          const gapLetter = sectionState.current === 'E' ? 'B' : 'A';
          for (let gn = sectionState.expectedNumber[sectionState.current] + 1;
               gn < pick.number; gn++)
            paper.gaps.push({ section: gapLetter, number: gn });
        }
        flushCurrent();
        cur = (sectionState.current === 'E')
          ? newEssay('B', pick.number, pick.glued)
          : newMcq('A', pick.number, pick.glued);
        sectionState.expectedNumber[sectionState.current] = pick.number;
        cur.ctx = scratch;
        if (sectionState.current === 'E' && preamble.length) {
          for (const part of preamble) cur.bodyParts.push(part);
          mergeCtx(cur.ctx, preambleCtx);
          preambleCtx = blankCtx();
          preamble = [];
        }
        const restPlain = pick.rest;
        const restHtml = stripStemHtmlPrefix(built.lines[0].html, eff0, restPlain);
        if (restPlain.trim() || restHtml.trim()) {
          const target = (cur.kind === 'mcq') ? cur.stemParts : cur.bodyParts;
          target.push(stripLeadingQuestionLabel({ html: restHtml, plain: restPlain }));
        }
        for (let li = 1; li < built.lines.length; li++) {
          await processLine(built, built.lines[li], li);
        }
        continue;
      }
      const dec = continuousStemDecision(eff0, sectionState.expectedNumber[seqKey] + 1);
      if (dec.accept) {
        if (sectionState.current === null) sectionState.current = seqKey;
        if (dec.gap) {
          paper.parseWarnings.push(uiT('parse.warn.continuousGap',
            text0.slice(0, 40), dec.number, sectionState.expectedNumber[seqKey] + 1));
          /* I/Round I J4 — quiet site 1 of 2: a forward skip means every
           *  number between the expected one and the seen one was never in
           *  the document. Record them in the paper's gap ledger in the
           *  MODEL letters ('B' under essay policy, else 'A') — the banner
           *  and this warning read the same fact, never two truths. */
          const gapLetter = sectionState.current === 'E' ? 'B' : 'A';
          for (let gn = sectionState.expectedNumber[seqKey] + 1; gn < dec.number; gn++)
            paper.gaps.push({ section: gapLetter, number: gn });
        }
        flushCurrent();
        /* Model letters stay 'A' (MCQ) / 'B' (essay): downstream sees the
           same shapes as the classic papers (names, marking, writer, view). */
        cur = (sectionState.current === 'E')
          ? newEssay('B', dec.number, dec.glued)
          : newMcq('A', dec.number, dec.glued);
        sectionState.expectedNumber[seqKey] = dec.number;
        cur.ctx = scratch;
        if (sectionState.current === 'E' && preamble.length) {
          for (const part of preamble) cur.bodyParts.push(part);
          mergeCtx(cur.ctx, preambleCtx);
          preambleCtx = blankCtx();
          preamble = [];
        }
        const restPlain = dec.rest;
        /* typed stems: eff0 === line text, so the prefix strips off the html
           too; reconstructed stems: the label exists only in eff0, the strip
           probe misses and the html passes through whole (its content never
           contained the label) — same content either way. */
        const restHtml = stripStemHtmlPrefix(built.lines[0].html, eff0, dec.rest);
        if (restPlain.trim() || restHtml.trim()) {
          const target = (cur.kind === 'mcq') ? cur.stemParts : cur.bodyParts;
          /* I/Round I (D-38 J1): strip a surviving leading whole-number label —
             a typed copy under the numbering label, e.g. listPrefix “59.” +
             typed “59. Which…” leaves the copy in dec.rest only when the
             resolver did not already reject it. */
          target.push(stripLeadingQuestionLabel({ html: restHtml, plain: restPlain }));
        }
        for (let li = 1; li < built.lines.length; li++) {
          await processLine(built, built.lines[li], li);
        }
        continue;
      }
    }

    /* Round U (U1, 2 Dec) - parse auto-admit for the KNOWN gap pattern
     *  class, measured on the tenth real-paper witness (the historical
     *  {A,19} gap): a stem paragraph that OPENS with a blank first
     *  line-chunk (a leading <w:br/>), its label + stem text arriving on
     *  a later chunk. The blank lead made the (1y) precondition false,
     *  so the stem never reached the decision: the question's lines
     *  strayed onto the review list and the NEXT stem's forward jump
     *  recorded it into the J4 gap ledger. U1 admits the paragraph AT
     *  PARSE TIME when - and only when - its first non-blank chunk
     *  carries EXACTLY the sequence's own next number (dec.accept &&
     *  !dec.gap: never a backward, decimal, unlabelled or forward-jumping
     *  lead). Any other blank-led paragraph keeps today's path instead:
     *  it stays content/stray and the J4 gap banner + paste recovery
     *  unchanged (the u1/autoadmit twin asserts both sides). The
     *  admission records its audit fact on BOTH surfaces at once - the
     *  paper.autoAdmits ledger and the parseWarnings review note - one
     *  fact, never two truths. */
    if (paper.continuous && (sectionState.current === null ||
        sectionState.current === 'C' || sectionState.current === 'E') &&
        built.lines.length > 1 && isBlankish(built.lines[0])) {
      let lead = 0;
      while (lead < built.lines.length && isBlankish(built.lines[lead])) lead++;
      if (lead > 0 && lead < built.lines.length) {
        const effA = (built.isListItem ? built.listPrefix : '') + built.lines[lead].plain;
        const seqKeyA = sectionState.current || 'C';
        const decA = continuousStemDecision(effA, sectionState.expectedNumber[seqKeyA] + 1);
        if (decA.accept && !decA.gap) {
          if (sectionState.current === null) sectionState.current = seqKeyA;
          paper.autoAdmits.push({ section: sectionState.current === 'E' ? 'B' : 'A',
            number: decA.number, cause: 'blankLead' });
          paper.parseWarnings.push(uiT('parse.note.autoAdmit', decA.number,
            sectionState.current === 'E' ? 'B' : 'A'));
          flushCurrent();
          /* Model letters stay 'A' (MCQ) / 'B' (essay), exactly as the (1y)
             accept site maps them - downstream sees the standing shapes. */
          cur = (sectionState.current === 'E')
            ? newEssay('B', decA.number, decA.glued)
            : newMcq('A', decA.number, decA.glued);
          sectionState.expectedNumber[seqKeyA] = decA.number;
          cur.ctx = scratch;
          if (sectionState.current === 'E' && preamble.length) {
            for (const part of preamble) cur.bodyParts.push(part);
            mergeCtx(cur.ctx, preambleCtx);
            preambleCtx = blankCtx();
            preamble = [];
          }
          const restPlainA = decA.rest;
          /* typed leads: effA === the lead line's text, so the prefix
             strips off the html too; reconstructed leads: the label exists
             only in effA, the strip probe misses and the html passes
             through whole - the same contract the (1y) site holds. */
          const restHtmlA = stripStemHtmlPrefix(built.lines[lead].html, effA, decA.rest);
          if (restPlainA.trim() || restHtmlA.trim()) {
            const target = (cur.kind === 'mcq') ? cur.stemParts : cur.bodyParts;
            target.push(stripLeadingQuestionLabel({ html: restHtmlA, plain: restPlainA }));
          }
          for (let li = lead + 1; li < built.lines.length; li++) {
            await processLine(built, built.lines[li], li);
          }
          continue;
        }
      }
    }

    // (2) exam period (cover page)
    if (sectionState.current === null) {
      if (!paper.meta.examPeriodRaw && /examination\s+period/i.test(text0)) {
        paper.meta.examPeriodRaw = text0.trim();
        const m = /examination\s+period\s*(\d+)\s*:\s*(.+)/i.exec(text0);
        if (m) { paper.meta.periodNumber = parseInt(m[1], 10); paper.meta.periodDate = m[2].trim(); }
      }
      continue; // rest of the cover is noise for conversion
    }

    /* (3) stem detection — first chunk of the paragraph.
       Rule (evidence-based): a paragraph whose first chunk reads “<section-letter><expected
       number>…” starts a new question; anything else that merely matches the pattern is kept as
       question text and logged — body text like “Aqueous…” or out-of-sequence stems must not
       split questions. */
    const firstLine = built.lines[0];
    const stemInfo = firstLine ? stripStem(text0) : null;
    const expected = sectionState.current
      ? sectionState.expectedNumber[sectionState.current] + 1 : 0;
    if (stemInfo && stemInfo.letter === sectionState.current && stemInfo.number !== null) {
      if (stemInfo.number === expected) {
        flushCurrent();
        cur = sectionState.current === 'A'
          ? newMcq(stemInfo.letter, stemInfo.number, stemInfo.glued)
          : newEssay(stemInfo.letter, stemInfo.number, stemInfo.glued);
        sectionState.expectedNumber[sectionState.current]++;
        cur.ctx = scratch;
        if (sectionState.current === 'B' && preamble.length) {
          for (const part of preamble) cur.bodyParts.push(part);
          mergeCtx(cur.ctx, preambleCtx);
          preambleCtx = blankCtx();
          preamble = [];
        }
        const restPlain = stemInfo.rest;
        const restHtml = stripStemHtmlPrefix(firstLine.html, text0, restPlain);
        if (restPlain.trim() || restHtml.trim()) {
          const target = (cur.kind === 'mcq') ? cur.stemParts : cur.bodyParts;
          /* I/Round I (D-38 J1): the classic lettered label (“A15.”) is already
             consumed above; a typed whole-number copy after it (“15. …”) is stem
             TEXT, and the strip removes it when the toggle is on. */
          target.push(stripLeadingQuestionLabel({ html: restHtml, plain: restPlain }));
        }
        for (let li = 1; li < built.lines.length; li++) {
          await processLine(built, built.lines[li], li);
        }
        continue;
      } else if (stemInfo.number > expected && !looksLikeAnswerHeading(text0)) {
        /* allread (Round G, 10 Dec 2026) - SEAT 1.
         *  The forward jump admits: the third witness (the A29+ cascade)
         *  proved a classic document's numbering can honestly jump - its
         *  first jump swallowed every later starter into the running
         *  question's body and the document spent the rest as stray
         *  content (33 admitted, 61 dropped, 78 in the ledger). The admit
         *  is exactly the running case's own body - the same flush, the
         *  same type mapping, the same starter-split rails - only the
         *  expected-numbers table jumps to the seen number and one
         *  review-note line says so. The gap record moves into the admit
         *  (the outer ledger below stays for the guarded jump - numbering
         *  evidence stays numbering evidence) and the answer-heading guard
         *  holds the door: a heading inside an answer that happens to
         *  reference a future number is content, never a question. */
        paper.parseWarnings.push(uiT('parse.note.forwardAdmit', text0.slice(0, 40),
          stemInfo.number, sectionState.current, expected));
        for (let gn = expected; gn < stemInfo.number; gn++)
          paper.gaps.push({ section: sectionState.current, number: gn });
        flushCurrent();
        cur = sectionState.current === 'A'
          ? newMcq(stemInfo.letter, stemInfo.number, stemInfo.glued)
          : newEssay(stemInfo.letter, stemInfo.number, stemInfo.glued);
        sectionState.expectedNumber[sectionState.current] = stemInfo.number;
        cur.ctx = scratch;
        if (sectionState.current === 'B' && preamble.length) {
          for (const part of preamble) cur.bodyParts.push(part);
          mergeCtx(cur.ctx, preambleCtx);
          preambleCtx = blankCtx();
          preamble = [];
        }
        const fwdPlain = stemInfo.rest;
        const fwdHtml = stripStemHtmlPrefix(firstLine.html, text0, fwdPlain);
        if (fwdPlain.trim() || fwdHtml.trim()) {
          const target = (cur.kind === 'mcq') ? cur.stemParts : cur.bodyParts;
          /* The neighbouring-seat law:
           *  D-38 J1
           *  splitting a full numeric label off the front of a leftover
           *  sentence - the typed twin under the lettered one - is exactly
           *  the expected case's own split. */
          target.push(stripLeadingQuestionLabel({ html: fwdHtml, plain: fwdPlain }));
        }
        for (let li = 1; li < built.lines.length; li++) {
          await processLine(built, built.lines[li], li);
        }
        continue;
      } else if (!looksLikeAnswerHeading(text0)) {
        // Typical benign case: in-answer headings like “B1. Indicative answer”
        // carry the question prefix; anything else unusual is logged for review.
        paper.parseWarnings.push(uiT('parse.warn.outOfSequence', text0.slice(0, 40),
          sectionState.current, stemInfo.number, expected));
      }
      /* I/Round I J4 — quiet site 2 of 2: a stem whose number JUMPS FORWARD
       *  (not backward — wrapped continuations re-cite their own number)
       *  proves the numbers between the expected one and its own were
       *  never seen: the paragraph is folded into the current question's
       *  text above, but the skipped numbers belong in the paper's gap
       *  ledger all the same. The recording stands OUTSIDE the
       *  answer-heading guard: numbering evidence is numbering evidence —
       *  an in-answer heading that happens to cite a future number does
       *  not consume the document's missing questions. */
      if (stemInfo.number > expected)
        for (let gn = expected; gn < stemInfo.number; gn++)
          paper.gaps.push({ section: sectionState.current, number: gn });
    }

    // Not a stem start: hand the paragraph's collected images/equations/flags
    // over to whoever owns the content (single merge per paragraph).
    if (cur) mergeCtx(cur.ctx, scratch);
    else if (sectionState.current === 'B' || sectionState.current === 'E') mergeCtx(preambleCtx, scratch);
    for (let li = 0; li < built.lines.length; li++) {
      await processLine(built, built.lines[li], li);
    }
  }
  flushCurrent();

  /* ---------- per-line processing once a question context is known ---------- */
  async function processLine(built, line, chunkIndex) {
    const sec = sectionState.current;
    const isBlank = isBlankish(line);
    // Only a paragraph consisting of ONE blank chunk ends an MCQ (A section).
    // Empty br-chunks inside a longer paragraph (A9/A10 trailing) are skipped.
    const isBlankParagraph = isBlank && built.lines.length === 1;

    if (sec === 'A' || sec === 'C') {
      if (!cur) {
        // Stray A-section line between questions — kept visible for review.
        if (!isBlank) paper.droppedLines.push(line.plain.replace(/\s+/g, ' ').trim());
        return;
      }
      if (isBlankParagraph) {
        // A27 evidence: a blank INSIDE a stem (before any option) is a paragraph
        // break, not the end of the question. Once options exist, the blank
        // paragraph ends the MCQ. Stems with no options get closed by the next
        // stem’s flush instead.
        if (cur.options.length > 0) flushCurrent();
        else cur.stemParts.push({ html: '', plain: '' });
        return;
      }
      if (isBlank) return; // empty br-chunk inside a longer paragraph (A9/A10)
      if (cur.kind !== 'mcq') return; // defensive: A section is MCQ-only
      /* F — continuous papers carry their own trailing furniture (the classic
         papers never reach this line). Kept visible, never exported. */
      if (RE_END.test(line.plain)) {
        paper.droppedLines.push(line.plain.replace(/\s+/g, ' ').trim());
        return;
      }

      // (1) lettered options: “A. …”, “a) 300% w/v”, “b)NoSpace” — own paragraph or
      //     br-chunk of the stem paragraph (A2/A9/A10 evidence). Prefix is stripped;
      //     Moodle re-letters a)…d) itself. The option text may START with
      //     whitespace — inside the label run (“<w:t xml:space="preserve"> A. …”)
      //     or as a space-only run before the label run (MCQ-09/MCQ-10, verifier
      //     23 Nov) — so the match AND the trim must agree on a left-trimmed
      //     string, or the author label “A.” survives beside Moodle’s letters.
      const plainTrim = line.plain.replace(/^\s+/, '');
      const optMatch = RE_OPTION.exec(plainTrim);
      if (optMatch) {
        const lead = line.plain.slice(0, line.plain.length - plainTrim.length);
        const escLead = escapeHtml(lead);
        const htmlTrim = lead && line.html.startsWith(escLead)
          ? line.html.slice(escLead.length) : line.html;
        const trimmed = trimOptionPrefix(htmlTrim, plainTrim);
        cur.options.push({ html: trimmed.html, plain: trimmed.plain,
                           marks: lineMarkVector(line),   // D-10 style vector
                           flags: [] });
        return;
      }
      // (2) unlettered ListParagraph options (A1, A5–A8, A11+ …): numPr present.
      //     The Word list number is a label — discarded, exactly like “a)”.
      if (built.isListItem && (line.plain.trim() || line.html)) {
        cur.options.push({ html: line.html, plain: line.plain,
                           marks: lineMarkVector(line),   // D-10 style vector
                           flags: [] });
        return;
      }
      // (3) otherwise continuation — of the last option once options have started
      //     (rare wrapped-option case), else of the stem.
      if (isOptionMode(cur)) {
        const last = cur.options[cur.options.length - 1];
        last.html += ' ' + line.html;
        last.plain += ' ' + line.plain;
        mergeMarkVectors(last.marks, lineMarkVector(line));
      } else {
        cur.stemParts.push({ html: line.html, plain: line.plain });
      }
      return;
    }

    /* — B section — */
    if (!cur) {
      if (isBlank) return;
      const t = line.plain;
      if (RE_BOILERPLATE.test(t) || RE_END.test(t)) {
        paper.droppedLines.push(t.replace(/\s+/g, ' ').trim());
        return;
      }
      // Shared preamble (Clinical Scenario …) — attached to B1's body.
      preamble.push({ html: line.html, plain: line.plain });
      return;
    }
    if (isBlank) {
      // Inside essays blanks are paragraph separation (not question breaks).
      const target = cur.answerMode ? cur.graderParts : cur.bodyParts;
      if (target.length) target.push({ html: '', plain: '' });
      return;
    }
    if (RE_END.test(line.plain)) {
      paper.droppedLines.push(line.plain.replace(/\s+/g, ' ').trim());
      return;
    }

    const isHeading = looksLikeAnswerHeading(line.plain);
    const marked = lineMarkedAsAnswer(line, true) || isHeading;

    if (!cur.answerMode) {
      if (marked) {
        cur.answerMode = true;
        // Heading lines ("Indicative answer(s):", "Answer:") are structural — dropped.
        if (!isHeading) cur.graderParts.push({ html: line.html, plain: line.plain });
      } else {
        cur.bodyParts.push({ html: line.html, plain: line.plain });
      }
      return;
    }

    // Answer mode: decide whether this is a new BODY sub-part that resumes the
    // question (B5 evidence: interleaved answers; B6 evidence: literal “1) …” parts).
    if (isHeading && marked) return; // *another* answer heading — structural, dropped

    // B-body sub-parts: numPr list items (B1/B4/B5), literal “N)”/“N.” parts (B6/B2).
    const decStem = /^\s*\d{1,2}\s*[.)]\s+\S/.test(line.plain);
    const resume = !marked && (built.isListItem || decStem);
    if (resume) {
      cur.answerMode = false;
      cur.bodyParts.push({ html: line.html, plain: line.plain });
    } else {
      cur.graderParts.push({ html: line.html, plain: line.plain });
    }
  }

  function isOptionMode(open) { return open.options.length > 0; }

  /* strips the stem's visual marker AND its trailing separator (agent.md §5.2 —
     the separator is part of the consumed prefix since the 23 Nov fix) from
     the FIRST text of an html line. E1: author-colour markers on typed label
     runs are made transparent (cutEscapedPrefix) so a colour can never keep
     a stripped label alive — contB's grey typed essay stem cuts the
     "2." and keeps the grey on the body, exactly as the census predicted. */
  function stripStemHtmlPrefix(html, plain, restPlain) {
    const consumed = plain.length - restPlain.length;
    if (consumed <= 0) return html;
    // only attempt a textual prefix strip when one noise-free text prefix matches
    const prefix = plain.slice(0, consumed);
    // we re-render: since our texts are escaped, do a best-effort strip of the
    // escaped prefix from the start of html.
    const esc = escapeHtml(prefix);
    const cut = cutEscapedPrefix(html, esc);
    if (cut !== null) return cut;
    /* R1 route-fix rider (FIX-2) — the STRICT cut above is unchanged; this
       fallback alone widens, and only when BOTH toggles allow it. Measured
       defect (the tenth real-paper witness): the typed label lives inside bold/bold-split
       runs and the line builder keeps run-boundary spaces the model html
       never carries, so the strict cut declines and the html surfaces kept
       the label while the plain had already lost it. The window is still
       the resolver's own consumed prefix — the pure twin verifies it
       byte-exact, or (whitespace-divergent windows only) its
       non-whitespace bytes exactly with at most the window's own whitespace
       budget — so identity (settled upstream from the same eff0) can never
       move and the html loses only bytes the plain lost first. Either
       toggle OFF keeps today's whole-html fallback, byte-exact.
       Route + digit fences (full-matrix measure, 1 Dec): the twin rides
       ONLY the word-first route FIX-1 itself announces (wordFirstAnnounced
       non-empty — the wounded corpus IS that route) and only digit-led
       label windows. The standing pins caught the ungated twin cutting two
       families it was never commissioned for: the golden's
       '<strong>B1.</strong> ' letter-scheme echo (a 21-byte drift inside
       the sectioned golden's first essay) and contB's '<strong>1. ' digit
       echo on the classic Part-header route (3 bytes, first essay) — both
       measured as pure twin cuts before this fence, both back to
       yesterday's whole-html bytes under it, so every standing pin holds
       WITHOUT a re-mint. Off-route and letter-led echoes keep the
       standing fallback. */
    if (wordFirstAnnounced.length > 0 && /^[0-9]/.test(prefix) &&
        SETTINGS.stripQuestionNumbers && SETTINGS.stripQuestionNumbersThroughMarkup) {
      const through = cutEscapedPrefixThroughMarkup(html, esc);
      if (through !== null) return through;
    }
    return html;   // fallback (formatting outside the whitelist) — content preserved
  }

  function trimOptionPrefix(html, plain) {
    const m = RE_OPTION.exec(plain);
    if (!m) return { html, plain };
    const consumed = m[0].length;
    let prefixPlain = plain.slice(0, consumed);
    // also swallow trailing whitespace immediately after the marker
    const ws = /^\s+/.exec(plain.slice(consumed));
    const total = consumed + (ws ? ws[0].length : 0);
    const esc = escapeHtml(plain.slice(0, total));
    let h = cutEscapedPrefix(html, esc);
    if (h === null) h = cutEscapedPrefix(html, escapeHtml(prefixPlain));
    if (h === null) h = html;
    return { html: h, plain: plain.slice(total) };
  }

  /* ---------- finalise each question into the model ---------- */
  /* v4d: sumMarks now lives at file top level, taking plain strings -
   *  the essay branch passes the per-part plains below; every other
   *  caller passes [q.text]. Behaviour byte-frozen. */
  function finaliseQuestion(cur) {
    const name = SETTINGS.leadingZeros
      ? cur.letter + pad2(cur.number) : cur.letter + String(cur.number);
    // E1 modes: markers → real spans where the toggles allow; every other
    // surface (graders, always) gets them stripped back to today's bytes.
    const qtextMode = SETTINGS.colourQuestionText ? 'paint' : 'strip';
    const optMode = SETTINGS.colourAnswerOptions ? 'paint' : 'strip';
    if (cur.kind === 'mcq') {
      const q = {
        id: cur.letter + String(cur.number), name, type: 'multichoice',
        section: 'A', number: cur.number,
        html: paintAuthorColours(joinParts(cur.stemParts), qtextMode),
        text: joinPlains(cur.stemParts),
        options: [], grade: 1, graderInfo: '',
        files: cur.ctx.images, mathCount: cur.ctx.mathCount,
        flags: cur.ctx.flags.concat(cur.flags),
      };
      for (const opt of cur.options) {
        q.options.push({
          html: opt.html || '', plain: opt.plain || '',
          text: (opt.plain || '').replace(/\s+/g, ' ').trim(),
          marks: opt.marks || null,   // D-10 capture-time style vector
          correct: false, flags: opt.flags || [] });
      }
      // D-10: wording markers are phrase-level — detect on the FINAL option text
      // and STRIP them from everything the writer exports. When detection is
      // off, the marker stays visible in the exported text.
      for (const o of q.options) {
        if (!o.marks) o.marks = {};   // defensive: all option sites set marks; guard regardless
        o.marks.wording = SETTINGS.detectWordingMarker && hasWordingMarker(o.text);
        if (o.marks.wording) {
          o.plain = stripWordingMarkers(o.plain);
          o.html  = stripWordingMarkersFromHtml(o.html);
          o.text  = stripWordingMarkers(o.text);
        }
      }
      // E1: paint options only AFTER the wording-marker strip — colour
      // markers inside the "(correct answer)" phrase would defeat the
      // phrase-level html strip. Both toggles off ⇒ no markers exist ⇒
      // fast path returns the html untouched (bytes equal pre-E1 exactly).
      // equs (Round A, 8 Dec 2026) CUE/STRIP DECOUPLING: paintAuthorColours
      // is the COLOUR pass alone (two args — the J/D-29 cueAnswers third
      // arg is gone from every surface); the cue markers WAIT until the
      // finalise-END resolution below, so the strip can no longer eat them.
      for (const o of q.options) o.html = paintAuthorColours(o.html, optMode);
      const res = resolveMarking(q.options);
      q.markingStyle = res.style;   // null | 'wording' | 'highlight' | 'shading' | 'red' | 'underline'
      for (let i = 0; i < q.options.length; i++) q.options[i].correct = res.indices.includes(i);
      // D-06 disambiguation (A29 “Hard-sphere” evidence), generalised by D-10:
      // run-level marking beats paragraph-mark-only WITHIN the winning style.
      // A27 evidence: paragraph-mark-only marking is INTENTIONAL when it is the
      // only marking of that style in the question (pure-OMML options; A5/A6
      // paragraph-mark shading).
      if (res.runLevel && res.demotedPara.length) {
        paper.parseWarnings.push(uiT('parse.warn.paraOnlyIgnored', q.id, res.style, res.demotedPara.length));
      }
      if (!res.runLevel && res.indices.length > 1) {
        paper.parseWarnings.push(uiT('parse.warn.paraOnlyMultiple', q.id, res.indices.length, res.style));
      }
      // flag pass
      const correctCount = q.options.filter((o) => o.correct).length;
      if (res.conflict) q.flags.push({ code:'marking-conflict',
        message: uiT('flagmsg.marking-conflict.styles', res.style) });
      if (correctCount === 0) q.flags.push({ code:'no-correct-answer',
        message: uiT('flagmsg.no-correct-answer.parse') });
      if (correctCount > 1) q.flags.push({ code:'multiple-correct-answers',
        message: uiT('flagmsg.multiple-correct.parse', correctCount) });
      if (q.options.length < SETTINGS.minOptions) q.flags.push({ code:'too-few-options',
        message: uiT('flagmsg.too-few-options', q.options.length, SETTINGS.minOptions) });
      /* F (verifier 26 Nov): continuous-paper MCQs carrying MORE options than
         the standard five — contB has a stray duplicate “e)” line pasted
         from Q19 — keep every option (nothing silently dropped) and ask for
         a review. Classic papers never reach this (no capture beyond “e”
         exists; unlettered goldens stay byte-pinned). */
      if (paper.continuous && q.options.length > 5) q.flags.push({ code:'unexpected-extra-option',
        message: uiT('flagmsg.unexpected-extra-option', q.options.length) });
      const seen = new Set();
      for (const opt of q.options) {
        const k = opt.text.toLowerCase();
        if (k && seen.has(k)) { opt.flags.push({ code:'duplicate-option', message: uiT('flagmsg.duplicate-option') });
          q.flags.push({ code:'duplicate-options', message: uiT('flagmsg.duplicate-options') }); break; }
        if (k) seen.add(k);
      }
      for (const opt of q.options) {
        if (!opt.plain.trim() && !opt.html.includes('<img')) {
          opt.flags.push({ code:'empty-option', message: uiT('flagmsg.empty-option') });
          q.flags.push({ code:'empty-options', message: uiT('flagmsg.empty-options') });
        }
      }
      if (!q.text.trim() && !q.html.includes('<img') && q.mathCount === 0)
        q.flags.push({ code:'empty-stem', message: uiT('flagmsg.empty-stem') });
      collectNumericTrackFlags(q);
      /* gsp (V15, 8 Dec 2026): the STRIP MASTER gate - parse-time, LAST-BUT-ONE
       *  in this finalisation: the strip never runs on author-made changes
       *  (session edits replay AFTER the parse, in their own load pipeline).
       *  Removes the file's own strong/em/u/colour formatting from every
       *  exported surface of this question (the cue-marker form SPARED —
       *  the equs decoupling; see stripPaperFormatting). OFF = byte-faithful
       *  legacy; stored-absent reads ON (the loader copies only
       *  DEFAULT-known keys). */
      if (SETTINGS.stripFormatting) {
        q.html = stripPaperFormatting(q.html);
        for (const o of q.options) o.html = stripPaperFormatting(o.html);
        /* cuepost (Round F, 10 Dec 2026): THE POST-STRIP CUE REMINT - the
         *  author's live red healed at the root: a listed word the FILE
         *  already bolded minted no marker at parse (the author-bold skip,
         *  the anti-double-wrap law), the strip above then ATE that author
         *  strong and the resolve below found no marker - the word sat
         *  PLAIN and only a settings re-tick (a manual remint) revived it.
         *  The demanded law: cue ON bolds the listed words regardless of
         *  the strip state. FIX: the 05 composed-line factory re-mints ON
         *  THE STRIPPED BYTES - the author strong is gone, the now-plain
         *  word matches whole-word and the resolve below paints it bold; a
         *  word split at the bold boundary (No<strong>t</strong>) heals the
         *  same way (the boundary tags died with the strip). BYTES: strip
         *  OFF never enters this block (that world byte-held whole); cue
         *  OFF or an emptied list idles the factory (its own head gates)
         *  so the strip-ON + cue-OFF world byte-holds by construction;
         *  existing markers skip (the marker-skip law) and the options
         *  resolve below stays under the answers sub-switch -
         *  CUE_POSTSTRIP is the suite's stale-bundle red. */
        q.html = markCueWordsOnLine(q.html);
        for (const o of q.options) o.html = markCueWordsOnLine(o.html);
      }
      /* equs (Round A, 8 Dec 2026) CUE/STRIP DECOUPLING: the cue resolution
       *  is the FINAL stage, AFTER the strip gate. ORDER: paint (colour
       *  only) -> wording strip -> resolveMarking -> flags -> STRIP ->
       *  RESOLVE. Strip OFF: the gate skips and the same replacements run
       *  on the same bytes (nothing between the old paint site and here
       *  mutates the cue markers) = the byte-faithful legacy, every
       *  standing cue-ON pin held. Strip ON + cue ON: the strip SPARED the
       *  markers, so the cue bolds land ON TOP of the stripped model —
       *  the NEW LAW, every surface (the options only with the answers
       *  switch on). Strip ON + cue OFF: no marker exists, a no-op,
       *  exactly today's bytes. */
      q.html = resolveCueMarkers(q.html);
      for (const o of q.options) o.html = resolveCueMarkers(o.html, !!SETTINGS.cueWordsBoldInAnswers);
      return q;
    }
    // essay
    const marksPlains = cur.bodyParts.map((p) => p.plain || '');   // v4d: the per-part road
    const grade = sumMarks(marksPlains);
    const q = {
      id: cur.letter + String(cur.number), name, type: 'essay',
      section: 'B', number: cur.number,
      html: paintAuthorColours(joinParts(cur.bodyParts), qtextMode),
      text: joinPlains(cur.bodyParts),
      grade,
      graderInfo: paintAuthorColours(joinParts(cur.graderParts), 'strip'),
      files: cur.ctx.images, mathCount: cur.ctx.mathCount,
      flags: cur.ctx.flags.concat(cur.flags),
    };
    if (!q.graderInfo) q.flags.push({ code:'missing-model-answer',
      message: uiT('flagmsg.missing-model-answer') });   // K/Round K: one copy with resolveModelAnswer; G: it lives in 00-i18n
    deriveEssayMarks(q, marksPlains);   // v4d: the derivation's one home - grade + missing-marks from the very plains the literal's grade summed (byte-equal; the live sites call this same helper)
    if (!q.text.trim()) q.flags.push({ code:'empty-question', message: uiT('flagmsg.empty-question') });
    collectNumericTrackFlags(q);
    /* gsp (V15, 8 Dec 2026): the STRIP MASTER gate - the essay twin of the
     *  MCQ gate: the question body + the model-answer surface. Same laws:
     *  parse-time, LAST-BUT-ONE (the equs cue resolution follows), the
     *  strip never runs on author-made changes; the cue-marker sparing
     *  (the equs decoupling) rides the helper; OFF = byte-faithful legacy;
     *  stored-absent reads ON. */
    if (SETTINGS.stripFormatting) {
      q.html = stripPaperFormatting(q.html);
      q.graderInfo = stripPaperFormatting(q.graderInfo);
      /* cuepost (Round F, 10 Dec 2026): the essay twin of the post-strip
       *  cue remint - the body + the model answer, the same laws as the
       *  MCQ hunk above (strip OFF never enters, cue OFF idles the
       *  factory, existing markers skip; the resolve below is the default
       *  branch - both surfaces paint their cue bolds). */
      q.html = markCueWordsOnLine(q.html);
      q.graderInfo = markCueWordsOnLine(q.graderInfo);
    }
    /* equs (Round A, 8 Dec 2026): the essay twin of the final-stage cue
     *  resolution — body + grader resolve their markers to standing cue
     *  bolds (no essay surface ever passed cueAnswers, so both read the
     *  default branch; bytes as pinned wherever strip OFF carried them). */
    q.html = resolveCueMarkers(q.html);
    q.graderInfo = resolveCueMarkers(q.graderInfo);
    return q;
  }

  /** D-13: apply the collected key AFTER all questions are finalised (visual
   *  marking already resolved per D-10). The key is the highest-precedence
   *  marking style — it wins over wording and every visual style; disagreement
   *  raises marking-conflict; questions the key omits get answer-key-missing
   *  while keeping their visual marking. Stale marking flags are reconciled
   *  so the model never ends up both “corrected” and “no correct answer”. */
  function applyAnswerKey(paper, keyMode) {
    if (!keyMode.entries.length) return;
    if (keyMode.unparsed.length) paper.flags.push({ code: 'answer-key-unparsed',
      message: uiT('flagmsg.answer-key-unparsed', keyMode.unparsed.length) });
    const covered = new Set();
    for (const entry of keyMode.entries) {
      const matches = paper.questions.filter((q) => q.type === 'multichoice' &&
        q.number === entry.number &&
        (!entry.section || !q.section || entry.section === q.section));
      if (!matches.length) {
        paper.flags.push({ code: 'answer-key-extra',
          message: uiT('flagmsg.answer-key-extra.not-in-paper',
            entry.section ? entry.section : '', entry.number) });
        continue;
      }
      const q = matches[0];
      if (matches.length > 1 || covered.has(q)) {
        paper.flags.push({ code: 'answer-key-extra',
          message: uiT('flagmsg.answer-key-extra.more-than-once',
            entry.section ? entry.section : '', entry.number) });
        continue;
      }
      covered.add(q);
      const indices = entry.letters.map((L) => L.charCodeAt(0) - 65);
      if (indices.some((i) => i >= q.options.length)) {
        q.flags.push({ code: 'answer-key-invalid',
          message: uiT('flagmsg.answer-key-invalid', ordinalOptionRefs(indices), /* D-21: scheme-neutral
            ordinal — the key's source letters mean nothing under Moodle re-lettering */
            q.options.length) });
        continue;
      }
      const visual = q.options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0);
      const keySet = new Set(indices);
      // An empty visual marking is not a disagreement — the key supplies it.
      // Only an EXISTING visual answer that differs from the key conflicts.
      const agrees = visual.length === 0 ||
        (visual.length === indices.length && visual.every((i) => keySet.has(i)));
      for (let i = 0; i < q.options.length; i++) q.options[i].correct = keySet.has(i);
      q.flags = q.flags.filter((f) => f.code !== 'no-correct-answer' && f.code !== 'multiple-correct-answers');
      if (indices.length > 1) q.flags.push({ code: 'multiple-correct-answers',
        message: uiT('flagmsg.multiple-correct.key', indices.length) });
      const wasStyle = q.markingStyle;
      q.markingStyle = 'answer-key';
      if (!agrees) q.flags.push({ code: 'marking-conflict',
        message: uiT('flagmsg.marking-conflict.key', ordinalOptionRefs(indices), /* D-21: ordinal, not the key's
            source letters — true under every answernumbering scheme */
          wasStyle || uiT('flagmsg.unmarked')) });
    }
    for (const q of paper.questions) {
      if (q.type !== 'multichoice' || covered.has(q)) continue;
      q.flags.push({ code: 'answer-key-missing',
        message: uiT('flagmsg.answer-key-missing') });
    }
    // finaliseQuestion computed needsReview before the key existed — recompute
    // over the final flag state so unflagged key-corrected questions are clean.
    for (const q of paper.questions) recomputeNeedsReview(q);
  }

  function collectNumericTrackFlags(q) {
    recomputeNeedsReview(q);
  }
  function joinParts(parts) {
    let html = '';
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      html += '<p>' + (p.html || '') + '</p>';
    }
    return html;
  }
  function joinPlains(parts) {
    return parts.map((p) => p.plain || '').join('\n');
  }

  /* F (verifier 26 Nov): continuous papers whose CONTENT carries no module
     code fall back to the leading file-name token (guarded shape). Classic
     papers are excluded by construction — the prescan never marks a paper
     with an A/B section heading continuous — so table-sourced codes and the
     golden pins stay untouched. */
  if (paper.continuous && !paper.meta.moduleCode)
    paper.meta.moduleCode = moduleCodeFromFileName(file.name);

  applyAnswerKey(paper, keyMode);
  /* R1 route-fix rider (FIX-1) — never-silent empty-SECTION loudness: a
     consumed word-first “Section A/B …” header announced a section; if no
     question carries that model letter, the announcement yielded nothing
     and the review list says so in plain words — independent of (and in
     addition to) the paper-level zero-question flag, so a recognized but
     empty section can never again disappear the way the A-header cover
     swallow did (measured: not even in the dropped lines). Deduped per
     letter, insertion order, cause-keyed like the other parse warnings. */
  for (const letter of new Set(wordFirstAnnounced))
    if (!paper.questions.some((q) => q.section === letter))
      paper.parseWarnings.push(uiT('parse.warn.sectionNoQuestions', letter));
  /* F (26 Nov) — zero-question loudness: a paper that parses without error
     but yields no questions is a recognition failure, never a success. The
     paper-level flag drives the red card state and disables the download
     and the student view for exactly this file. */
  if (!paper.questions.length)
    paper.flags.push({ code: 'no-questions-found',
      message: uiT('flagmsg.no-questions-found') });
  return paper;
}

