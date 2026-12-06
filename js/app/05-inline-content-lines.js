'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 5 — INLINE CONTENT → LINES
   A "line" is the content between hard breaks: an ordered token list covering
   text (with formatting), equations (LaTeX) and images. Trailing state per
   line: marking signals, plain text, numPr info.
   ══════════════════════════════════════════════════════════════════════════ */
/** Formatting markers of one run — D-06/D-10/Gate-3 chips: highlight, shading
 *  fills and font colours mark answers. The RAW values are captured here;
 *  colour/fill/colour allowlists (settings chips) are applied where lines
 *  are finalised in paragraphToLines; underline stays an optional toggle.
 *  The SAQ "red answer-locator" is hard-pinned to red (FF0000, B4 evidence)
 *  and is NOT affected by the MCQ text-colour chips. */
function runProps(rPr) {
  const has = (name) => {
    if (!rPr) return false;
    const e = firstEl(rPr, NS.w, name);
    return !!e && attr(e, NS.w, 'val', '1') !== '0' && attr(e, NS.w, 'val', '1') !== 'false';
  };
  const val = (name) => {
    if (!rPr) return null;
    const e = firstEl(rPr, NS.w, name);
    return e ? attr(e, NS.w, 'val', null) : null;
  };
  const shdEl = rPr ? firstEl(rPr, NS.w, 'shd') : null;
  const vert = firstEl(rPr, NS.w, 'vertAlign');
  const colorEl = firstEl(rPr, NS.w, 'color');
  return {
    bold: has('b'), italic: has('i'),
    underline: has('u') && val('u') !== 'none',
    highlight: val('highlight'),   // colour value ('yellow'…'green') or null — raw
    shading: shdEl ? attr(shdEl, NS.w, 'fill', null) : null,   // raw w:shd fill value or null
    sub:  vert ? attr(vert, NS.w, 'val', '') === 'subscript' : false,
    sup:  vert ? attr(vert, NS.w, 'val', '') === 'superscript' : false,
    colour: colorEl ? (attr(colorEl, NS.w, 'val', null) || '').toUpperCase() : null, // raw font colour
  };
}

/* Caps seam history: H (user-approved 27 Nov) split the combined ALL-CAPS
 * switch into two independent ones; D-29 (Round J, user ask 28 Nov) RETIRES
 * Switch 1 (allCapsRunsBold) — the whole-piece ALL-CAPS rule, its
 * words-not-numbers fence, its D-11 length floor and the fence/length
 * machinery below are deleted; contB's "DELTA" was the corpus's only
 * surviving whole-piece bold, so the switch outlived its use. Default
 * bytes never contained any Switch-1 bold, so their pins never move. What
 * remains is the cue-words switch (allCapsCueWords): SETTINGS.emphasisWords,
 * a USER-EDITABLE list (default exactly NOT + EXCEPT; replaced the D-24
 * fixed two-word const) — cue words bold in place, whole-word, wherever
 * they sit, mid-sentence included. CASE-INSENSITIVE since the I rider
 * (user spec, 27 Nov): "not", "Not", "NOT", "except", "Except", "EXCEPT"
 * all bold; STRICT whole-word keeps "Nothing"/"Notice" plain in every
 * casing — word-boundary semantics are exactly the pre-rider \b ones.
 * Ordinary prose bolds too ("Does not dissolve") — user-accepted.
 * Legacy: a stored pre-H allCapsBold=true maps to the cue switch on (the
 * pre-split combined ON behaviour; see applyLegacyCapsSettings). */
function emphasisWordsRe() {
  const words = [];
  for (const w of (SETTINGS.emphasisWords || [])) {
    const word = String(w).trim().toUpperCase();   // entries kept as typed in SETTINGS;
    if (word && words.indexOf(word) < 0) words.push(word);   // the 'i' flag does the case-folding
  }
  if (!words.length) return null;   // emptied list → Switch 2 idles
  const esc = (w) => w.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');
  return new RegExp('\\b(?:' + words.map(esc).join('|') + ')\\b', 'gi');
}

function stylePiece(text, props) {
  let html = escapeHtml(text);
  if (props.sub)       html = '<sub>' + html + '</sub>';
  else if (props.sup)  html = '<sup>' + html + '</sup>';
  if (props.bold)   html = '<strong>' + html + '</strong>';
  if (props.italic) html = '<em>' + html + '</em>';
  // Only pieces the author has not already bolded are candidates — an
  // author's own <strong> is never re-wrapped. D-29: the Switch-1
  // whole-piece ALL-CAPS rule is retired (the fence, the length floor and
  // the panel row went with it); the cue words match in place in ANY
  // capitalisation (I rider 27 Nov). J/D-29 re-partition: match-time
  // output is a MARKER strong (<strong data-cue>…</strong>) — finalisation
  // (paintAuthorColours) resolves it per region: every surface except the
  // MCQ options strips the attribute (cue bolds stand, bytes as pinned);
  // the options unwrap it to plain text unless cueWordsBoldInAnswers is on.
  // Switch off → no marker exists anywhere → every byte today's, exactly.
  if (!props.bold && SETTINGS.allCapsCueWords) {
    const cueRe = emphasisWordsRe();
    if (cueRe) html = html.replace(cueRe, '<strong data-cue>$&</strong>');
  }
  return html;
}

/* ── E1 author-colour writer (Round I, Part 1 — user-approved 27 Nov) ────────
 *  Two default-OFF toggles: colourQuestionText (stems + SAQ question bodies)
 *  and colourAnswerOptions (MCQ options). ON copies each Word run's own hex
 *  to <span style="color:#RRGGBB"> — ANY colour, black included (verifier
 *  choice), "auto" never. MARKING COLOURS ARE NEVER EXPORTED: the red locator
 *  FF0000 plus every hex configured in textColourValues is suppressed from
 *  painting unconditionally (verifier choice — no toggle × marking
 *  combination can leak an answer colour to the student surface), and
 *  graderInfo/indicative answers are always stripped. Mechanism: the parse
 *  emits invisible <span data-c="RRGGBB"> markers only when either toggle
 *  is on; finalisation converts them per region ('paint') or removes them
 *  ('strip'). BOTH OFF = zero markers ever emitted = every exported byte
 *  identical to the pre-E1 build, by construction. Math runs, images,
 *  empty and whitespace-only pieces are never wrapped. */
function authorColourMarkersOn() {
  return !!(SETTINGS.colourQuestionText || SETTINGS.colourAnswerOptions);
}

/** Hexes never painted, anywhere, under any combination. */
function authorColourSuppressedHexes() {
  const out = new Set(['FF0000']);   // the fixed-red marking/locator colour (D-10)
  for (const c of (SETTINGS.textColourValues || []))
    out.add(String(c).trim().toUpperCase());
  return out;
}

/** Finalisation pass over one html string. mode 'paint': markers become real
 *  colour spans (suppressed hexes are removed even here); mode 'strip': every
 *  colour marker is removed and the html is exactly today's bytes. Other
 *  spans (w2m-math) survive both modes via stack matching — an orphan close is
 *  preserved, a skipped marker's close is dropped.
 *  J/D-29 third parameter cueAnswers (undefined for every surface except the
 *  MCQ options): the cue-word markers (<strong data-cue>…</strong>, emitted
 *  by stylePiece when the cue switch is on) resolve here, after the colour
 *  pass, on the joined string — the DEFAULT (undefined or true) strips the
 *  attribute, so every non-option surface keeps cue bolds with exactly the
 *  pre-J bytes; false (the options, with the new answers switch off)
 *  unwraps the marker to plain text, so a cue-ON export with the answers
 *  switch off bolds everywhere EXCEPT the options. Cue switch off → no
 *  marker exists → both paths are byte-transparent no-ops. GraderInfo and
 *  essay bodies never pass the parameter — they change neither way. */
function paintAuthorColours(html, mode, cueAnswers) {
  if (!html || (html.indexOf('<span data-c=') < 0 && html.indexOf('<strong data-cue>') < 0)) return html;
  const suppress = mode === 'paint' ? authorColourSuppressedHexes() : null;
  const out = [];
  const stack = [];   // true = opened real painted span · false = skipped marker
  const re = /<span data-c="([0-9A-F]{6})">|<\/span>|<[^>]*>/g;
  let last = 0, m;
  while ((m = re.exec(html))) {
    if (m.index > last) out.push(html.slice(last, m.index));
    last = re.lastIndex;
    if (m[1]) {
      const hex = m[1];
      if (mode === 'paint' && !suppress.has(hex)) {
        out.push('<span style="color:#' + hex + '">');
        stack.push(true);
      } else stack.push(false);
    } else if (m[0] === '</span>') {
      const painted = stack.pop();
      if (painted !== false) out.push('</span>');   // painted span or non-marker close
    } else out.push(m[0]);
  }
  if (last < html.length) out.push(html.slice(last));
  const joined = out.join('');
  if (joined.indexOf('<strong data-cue>') < 0) return joined;
  // J/D-29: resolve the cue markers per region (see the doc comment above)
  return cueAnswers === false
    ? joined.replace(/<strong data-cue>([^<]*)<\/strong>/g, '$1')
    : joined.replace(/<strong data-cue>/g, '<strong>');
}

/** Cut an escaped PLAIN prefix (a stripped label) from the head of html even
 *  when those characters sit inside author-colour markers — real typed
 *  labels carry coloured runs (contB's grey typed essay stem, contA's
 *  typed stems, lettered options "A. …"). Marker tags are transparent for
 *  the match; a marker still open at the cut point re-opens around the
 *  remainder, so the label loses its colour with its text and the body keeps
 *  it. PARITY (census-driven, Round I — both classes bit real bytes):
 *  (a) CONTENT: every visible segment is checked byte-for-byte against the
 *      prefix. A reconstructed continuous-paper label ("28 . " prepended to
 *      eff0 while the typed html starts with a coloured spacer run (contA census)
 *      must MISS exactly as yesterday's plain startsWith did — length-blind
 *      accounting carved four live stem bytes out of the first coloured run.
 *  (b) TAIL: the prefix may complete in the text after the LAST tag — the
 *      marker-wrapped "22" followed by unmarked text (contB
 *      A22) cuts the whole "22. " and keeps the html equal to the plain parse.
 *  Any other tag inside the prefix window (bold label, math) fails exactly
 *  as today's plain startsWith did — fallback keeps the html.
 *  Returns the cut remainder, or null when no clean cut exists. */
function cutEscapedPrefix(html, esc) {
  if (html.startsWith(esc)) return html.slice(esc.length);
  if (!esc || html.indexOf('<span data-c=') < 0) return null;
  const re = /<span data-c="([0-9A-F]{6})">|<\/span>|<[^>]*>/g;
  let last = 0, m, viewLen = 0, cutSrc = -1;
  const open = [];
  const needLeft = () => esc.length - viewLen;
  while ((m = re.exec(html))) {
    const tok = m[0];
    if (m.index > last) {
      const seg = html.slice(last, m.index);
      const need = needLeft();
      if (seg.length >= need) {
        if (seg.slice(0, need) !== esc.slice(viewLen)) return null;
        cutSrc = last + need;
        break;
      }
      if (seg !== esc.slice(viewLen, viewLen + seg.length)) return null;
      viewLen += seg.length;
    }
    if (m[1]) open.push(m[1]);
    else if (viewLen < esc.length) {
      if (tok === '</span>') { if (open.length) open.pop(); }   // marker close within the window
      else return null;                    // any other tag mid-prefix: today's fallback
    }
    last = re.lastIndex;
  }
  if (cutSrc < 0) {
    /* the prefix may complete in the text after the LAST tag — contB:
       the marker-wrapped "22" then the unmarked trailing text */
    const rest = html.slice(last);
    const need = needLeft();
    if (need > 0 && rest.length >= need && rest.slice(0, need) === esc.slice(viewLen)) {
      cutSrc = last + need;
    }
  }
  if (cutSrc < 0) return null;
  let tail = html.slice(cutSrc);
  if (open.length && tail.startsWith('</span>')) {
    // the cut consumed a marker's entire content (a whole coloured label
    // piece) — that marker dies with the label, no empty re-open left over
    open.pop();
    tail = tail.slice('</span>'.length);
  }
  if (!open.length) return tail;
  return open.map((h) => '<span data-c="' + h + '">').join('') + tail;
}

/** R1 route-fix rider (FIX-2) — cut the SAME escaped label window as
 *  cutEscapedPrefix, but through inline MARKUP: bold labels (“<strong>1.
 *  </strong> Which…”), bold-SPLIT label runs (“<strong>2</strong><strong>
 *  1.</strong> Which…” — the tenth real-paper witness carries all of these), cue
 *  bolds, underlines, subscript/superscript and colour spans interleaved
 *  with them. The strict cut above is marker-transparent for colour spans
 *  only and declines any other tag mid-window; this tolerant twin accepts
 *  a whitelist of INLINE tags inside the window and nothing else (a block
 *  wrapper, an image or a void tag mid-label fails exactly as today).
 *  Two phases, safest first. (1) BYTE-EXACT: every visible byte equals the
 *  remaining esc — the html then loses exactly what the plain lost. (2)
 *  WHITESPACE-TOLERANT, only when the byte window cannot align and only
 *  for the measured divergence family (the line builder keeps
 *  run-boundary spaces in the plain that the model html never carries —
 *  the tenth real-paper witness opens 12 stems with plain-held label spaces the
 *  html dropped): the window's NON-whitespace bytes must still match
 *  exactly and in order, and the html may lose at most the window's own
 *  whitespace count — surplus spaces stay in the tail. Either way the html
 *  can never lose a byte the plain did not lose first (the esc's
 *  provenance is the resolver's own consumed prefix); tags opened inside
 *  the window and closed inside it die with the label, tags still open at
 *  the cut re-open verbatim so the tail stays balanced; a crossed or stray
 *  close fails the whole cut (fallback keeps the html, exactly
 *  yesterday's behavior). PURE, so the unit suite pins every letter form
 *  like its strict sibling. */
const LABEL_WINDOW_INLINE_TAGS = /^(?:strong|b|em|i|u|sub|sup|span)$/;
/* R1 route-fix rider (FIX-2) walker, shared by both phases: walks html as
 *  tags/text segments; only whitelisted INLINE tags are tolerated inside the
 *  window (a block wrapper, an image or a void tag declines exactly as
 *  today), closes must pair with the window's own opens (a stray or crossed
 *  close declines the whole cut), and open tags at the cut re-open verbatim
 *  so the tail — which still carries their own closes — stays balanced.
 *  core === null: BYTE-EXACT phase, every segment equals the remaining esc
 *  (the plain's own checksum). core !== null: WHITESPACE-TOLERANT phase for
 *  the measured divergence family — the line builder keeps run-boundary
 *  spaces in the plain that the html never carries, so a byte-exact window
 *  can never align; the non-whitespace bytes must then match the esc's
 *  non-whitespace byte sequence exactly and in order, and the html may lose
 *  at most the window's own whitespace (budget = esc's whitespace count —
 *  surplus spaces beyond the budget stay in the tail: the html never loses
 *  a non-whitespace byte, nor a whitespace byte, that the plain kept). */
function cutThroughMarkupWindow(html, esc, core, budget) {
  const re = /<[^>]*>|([^<]+)/g;
  const open = [];
  let m, taken = 0, k = 0, wsLeft = budget, cutSrc = -1, done = false;
  while (!done && (m = re.exec(html))) {
    if (m[1] === undefined) {                                  // a tag
      const tag = m[0];
      if (/\/>$/.test(tag)) return null;                      // void/self-closing mid-window
      const nm = /^<\/?([a-z0-9]+)/i.exec(tag);
      const isClose = tag.charCodeAt(1) === 47;                // '/'
      const name = nm ? nm[1].toLowerCase() : '';
      if (!LABEL_WINDOW_INLINE_TAGS.test(name)) return null;   // non-inline mid-window: keep the html
      if (isClose) {
        if (!open.length || open[open.length - 1].name !== name) return null;
        open.pop();
      } else open.push({ name: name, raw: tag });
      continue;
    }
    const seg = m[1];
    let i = 0;
    while (i < seg.length) {
      if (/^\s/.test(seg[i])) {
        if (core === null) {                                  // byte-exact: needs esc's own byte
          if (taken < esc.length && esc[taken] === seg[i]) {
            taken++; i++;
            if (taken >= esc.length) { cutSrc = m.index + i; done = true; break; }
            continue;
          }
          return null;
        }
        if (wsLeft > 0) { wsLeft--; i++; continue; }           // tolerant: bounded whitespace
        if (k >= core.length) { cutSrc = m.index + i; done = true; }  // body ws beyond the budget stays
        else return null;                                     // unbudgeted gap inside the label: decline
        break;
      }
      if (core !== null && k >= core.length) { cutSrc = m.index + i; done = true; break; }  // body begins
      const want = core === null ? esc[taken] : core[k];
      if (want === undefined || seg[i] !== want) return null;
      taken++; k++; i++;
      if (core === null && taken >= esc.length) { cutSrc = m.index + i; done = true; break; }
    }
  }
  if (!done) {
    if ((core === null && taken >= esc.length) ||
        (core !== null && k >= core.length)) cutSrc = html.length;
    else return null;
  }
  /* boundary: closes that pair with in-window opens die with the label;
     the first text or any other tag ends the boundary there */
  re.lastIndex = cutSrc;
  while ((m = re.exec(html))) {
    if (m[1] !== undefined) break;
    if (m[0].charCodeAt(1) !== 47 || !open.length) break;
    const nm = /^<\/?([a-z0-9]+)/i.exec(m[0]);
    if (!nm || nm[1].toLowerCase() !== open[open.length - 1].name) break;
    open.pop();
    cutSrc = re.lastIndex;
  }
  const tail = html.slice(cutSrc);
  if (!open.length) return tail;
  return open.map((o) => o.raw).join('') + tail;   // reopen verbatim — their own closes remain in the tail
}

/* R1 route-fix rider (FIX-2) entry: byte-exact phase first, then (and only
 *  then) the whitespace-tolerant core with the window's own whitespace
 *  budget. The esc stays the resolver's consumed prefix verbatim — the
 *  twin never invents a window. */
function cutEscapedPrefixThroughMarkup(html, esc) {
  html = String(html || '');
  esc = String(esc || '');
  if (!esc) return null;
  if (html.startsWith(esc)) return html.slice(esc.length);
  const exact = cutThroughMarkupWindow(html, esc, null, 0);
  if (exact !== null) return exact;
  const core = esc.replace(/\s/g, '');
  if (!core) return null;                        // a whitespace-only window is label-less by definition
  return cutThroughMarkupWindow(html, esc, core, esc.length - core.length);
}

/**
 * Renders one paragraph into “lines” — chunks delimited by hard breaks (w:br/w:cr).
 * Walks the paragraph in DOCUMENT order, descending into hyperlinks/smart tags,
 * so images inside runs and break-split option strings (A2/A9/A10) are handled
 * exactly as Word lays them out.
 * Each line: { html, plain, hasHighlight, highlightColors, hasShading, shadingFills,
 *              hasRed (fixed-red SAQ locator), hasTextColour (chip-set MCQ marking),
 *              textColourValues, hasUnderline, paragraphMarkHighlighted,
 *              paragraphMarkShadingFills, isChunkStart }
 */
async function paragraphToLines(p, ctx, pkg) {
  const colourMarkers = authorColourMarkersOn();   // E1: markers emitted only when a colour toggle is on
  const pPr = firstEl(p, NS.w, 'pPr');
  const pmRPr = pPr ? firstEl(pPr, NS.w, 'rPr') : null;
  // A27 evidence: the correct option may be marked ONLY via the paragraph mark
  // (highlight). D-10 adds paragraph-mark shading the same way (A5/A6 evidence).
  const pmHlEl = pmRPr ? firstEl(pmRPr, NS.w, 'highlight') : null;
  const pmHl = pmHlEl ? attr(pmHlEl, NS.w, 'val', null) : null;
  // D-10 evidence (raw-XML probe, Gate 2): the real fixtures carry answer
  // shading as DIRECT paragraph properties (w:pPr/w:shd, golden A5 opt-b /
  // A6 opt-c). The paragraph MARK (pPr/rPr/shd, synthetic + pilcrow) also
  // counts — both are paragraph-scoped marking; runs carry w:shd separately.
  // Gate 3: ALL fills are captured raw (grey F5F5F5 advice boxes included)
  // and the EFFECTIVE chip-set intersection below decides what counts —
  // custom fills become possible without ever silently counting the grey
  // advice boxes (F5F5F5 is not in the default list).
  const pmShdFills = new Set();
  for (const shdEl of (pPr ? allEl(pPr, NS.w, 'shd') : [])) {
    const fill = attr(shdEl, NS.w, 'fill', null);
    if (fill && fill.toLowerCase() !== 'auto') pmShdFills.add(fill.toUpperCase());
  }
  const hlEff = effectiveHighlightColours();
  const shdEff = effectiveShadingFills();
  const clrEff = effectiveTextColours();
  const paragraphMarkHighlighted = !!pmHl && hlEff.has(pmHl);
  const paragraphMarkShadingFills = Array.from(pmShdFills).filter((f) => shdEff.has(f));

  const blankMark = () => ({ hlColors: new Set(), shdFills: new Set(), colours: new Set(), underline: false });
  const lines = [];
  let cur = { html: '', plain: '', mark: blankMark() };

  const flushLine = () => {
    // Gate-3 chips: the effective allowlists intersect the RAW captured
    // values; only the intersection counts as marking (identical to Gate 2
    // under defaults: any highlight · yellow fill · red text).
    const hlList = Array.from(cur.mark.hlColors).filter((c) => hlEff.has(c));
    const shdList = Array.from(cur.mark.shdFills).filter((c) => shdEff.has(c));
    const clrList = Array.from(cur.mark.colours).filter((c) => clrEff.has(c));
    lines.push({
      html: cur.html,
      plain: cur.plain,
      hasHighlight: hlList.length > 0,
      highlightColors: hlList,
      hasShading: shdList.length > 0,
      shadingFills: shdList,
      hasRed: cur.mark.colours.has('FF0000'),      // SAQ red locator — pinned to red (D-10)
      hasTextColour: clrList.length > 0,           // MCQ text-colour marking — chip-driven
      textColourValues: clrList,
      hasUnderline: cur.mark.underline,
      paragraphMarkHighlighted,
      paragraphMarkShadingFills,
      isChunkStart: lines.length === 0,
    });
    cur = { html: '', plain: '', mark: blankMark() };
  };

  const accum = (text, props) => {
    if (!text) return;
    let piece = stylePiece(text, props);
    if (colourMarkers && props.colour && props.colour !== 'AUTO' && /\S/.test(text)) {
      // E1: invisible per-run marker around the ATOMIC piece (strong/em/sub
      // /sup from stylePiece nest inside it). Bits outside the student story
      //never see it: finalisation paints permitted regions, strips the rest.
      piece = '<span data-c="' + props.colour + '">' + piece + '</span>';
    }
    cur.html += piece;
    cur.plain += text;
    if (props.highlight) cur.mark.hlColors.add(props.highlight);
    if (props.shading && props.shading.toLowerCase() !== 'auto') cur.mark.shdFills.add(props.shading.toUpperCase());
    if (props.colour) cur.mark.colours.add(props.colour);
    if (props.underline) cur.mark.underline = true;
  };

  const emitMath = (oMath) => {
    // Gate-3 "Convert equations" toggle (D-11): off = plain text only — no
    // LaTeX, and no unsupported-equation flags (nothing is being converted).
    if (!SETTINGS.convertEquations) {
      ctx.mathCount++;
      const plainText = ommlPlain(oMath);
      cur.html += escapeHtml(plainText);
      cur.plain += plainText;
      return;
    }
    const conv = ommlToLatex(oMath, ctx);
    ctx.mathCount++;
    if (conv.supported) {
      cur.html += '<span class="w2m-math">' + escapeHtml('$$' + conv.latex + '$$') + '</span>';
      cur.plain += '$$' + conv.latex + '$$';
    } else {
      cur.html += escapeHtml(conv.plain);
      cur.plain += conv.plain;
    }
  };

  const emitImage = async (drawing) => {
    const blip = firstEl(drawing, NS.a, 'blip');
    const relId = blip ? attr(blip, NS.r, 'embed', null) : null;
    if (!relId) {
      ctx.flags.push({ code: 'unsupported-drawing',
        message: uiT('flagmsg.drawing.noBlip') });
      return;
    }
    const info = await pkg.imageData(relId, ctx);
    if (!info) return;
    const docPr = firstEl(drawing, NS.wp, 'docPr');
    const alt = docPr ? (attr(docPr, NS.wp, 'descr', '') || attr(docPr, NS.wp, 'name', '')) : '';
    /* v4h (Round V10 -- word-crop; axis fix 6 Dec, verifier amendment
     *  (iv)): a:srcRect is the SIBLING of a:blip inside pic:blipFill --
     *  the DrawingML content model never puts srcRect UNDER the blip,
     *  and Word's uncropped picture writes the EMPTY self-closing
     *  <a:srcRect /> sibling -- so the search scope is the blipFill
     *  (blip.parentNode); a descendant search INSIDE the blip read
     *  nothing on any real file (the first cut was silently dead on
     *  real files - disclosed, never retried as evidence). l/t/r/b are
     *  UNQUALIFIED attributes (no namespace -- plain getAttribute,
     *  never getAttributeNS), raw integers in 100000ths of the source
     *  bitmap; a missing or EMPTY <a:srcRect /> carries no facts
     *  (null). The facts ride the recorded entry that already flows to
     *  the model; nothing consumes them until the applyWordCrops
     *  consult (02), so DEFAULT bytes never move. */
    const srRect = blip ? firstEl(blip.parentNode, NS.a, 'srcRect') : null;
    const srFacts = {};
    if (srRect) {
      for (const side of ['l', 't', 'r', 'b']) {
        const v = parseInt(srRect.getAttribute(side), 10);
        if (Number.isFinite(v) && v >= 0) srFacts[side] = v;
      }
    }
    const srcRect = srRect && Object.keys(srFacts).length ? srFacts : null;
    ctx.images.push(Object.assign({}, info, { alt, srcRect }));
    cur.html += '<img src="' + escapeHtml('@@PLUGINFILE@@/' + info.name) +
                '" alt="' + escapeHtml(alt) + '">';
    cur.plain += '[image:' + info.name + ']';
    if (!info.supported) {
      ctx.flags.push({ code: 'unsupported-image',
        message: uiT('flagmsg.imageUnsupported', info.name, info.ext) });
    }
  };

  // Containers that hold runs: the paragraph itself, w:hyperlink, w:smartTag, w:ins.
  const walkContainer = async (container) => {
    for (const child of Array.from(container.childNodes)) {
      if (child.nodeType !== 1) continue;
      const ns = child.namespaceURI, nm = child.localName;
      if (ns === NS.w && nm === 'r') { await walkRun(child); }
      else if (ns === NS.w && (nm === 'hyperlink' || nm === 'smartTag' || nm === 'ins')) {
        await walkContainer(child);
      }
      else if (ns === NS.m && nm === 'oMath') emitMath(child);
      else if (ns === NS.m && nm === 'oMathPara') {
        for (const om of child.getElementsByTagNameNS(NS.m, 'oMath')) emitMath(om);
      }
      // w:pPr, bookmarks, proofErr, comment anchors: bookkeeping — ignored.
    }
  };

  const walkRun = async (r) => {
    const props = runProps(firstEl(r, NS.w, 'rPr'));
    let buf = '';
    const flushBuf = () => { accum(buf, props); buf = ''; };
    for (const child of Array.from(r.childNodes)) {
      if (child.nodeType !== 1) continue;
      const ns = child.namespaceURI, nm = child.localName;
      if (ns === NS.w && nm === 't')                  buf += child.textContent;
      else if (ns === NS.w && nm === 'tab')           buf += ' ';
      else if (ns === NS.w && (nm === 'br' || nm === 'cr')) { flushBuf(); flushLine(); }
      else if (ns === NS.w && nm === 'drawing')       { flushBuf(); await emitImage(child); }
      else if (ns === NS.w && (nm === 'object' || nm === 'pict')) {
        flushBuf();
        ctx.flags.push({ code: 'unsupported-drawing',
          message: uiT('flagmsg.drawing.legacy', nm) });
      }
      // w:rPr and anything else: ignored.
    }
    flushBuf();
  };

  await walkContainer(p);
  flushLine();
  return lines;
}

/** Paragraph-level numbering info + display prefix helper (uses resolver). */
async function buildLines(p, ctx, pkg, numbering) {
  const lines = await paragraphToLines(p, ctx, pkg);
  const numInfo = numbering.paraInfo(p);
  const style = firstEl(firstEl(p, NS.w, 'pPr'), NS.w, 'pStyle');
  const styleName = style ? attr(style, NS.w, 'val', '') : '';
  const listPrefix = numInfo ? numbering.nextDisplay(numInfo.numId, numInfo.ilvl) : '';
  const indent = numInfo ? ' '.repeat(2 * parseInt(numInfo.ilvl, 10)) : '';
  return {
    lines,
    numId: numInfo ? numInfo.numId : null,
    ilvl: numInfo ? numInfo.ilvl : '0',
    isListItem: !!numInfo,
    styleName,
    listPrefix,
    listIndent: indent,
  };
}

