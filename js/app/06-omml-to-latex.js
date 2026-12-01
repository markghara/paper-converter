'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 6 — OMML → LATEX (v1 constructs; unknown → flag + plain-text)
   ══════════════════════════════════════════════════════════════════════════════ */
const OMML_SUPPORTED = new Set(['r', 'f', 'sSup', 'sSub', 'sSubSup', 'd', 'rad',
                                 'nary', 'acc', 'bar', 'e', 'num', 'den', 'sup', 'sub',
                                 'deg', 'fPr', 'sSupPr', 'sSubPr', 'sSubSupPr', 'dPr',
                                 'radPr', 'naryPr', 'accPr', 'barPr', 'ctrlPr', 'oMath',
                                 'oMathPara', 'oMathParaPr', 't']);

function ommlNodeToLatex(node, state) {
  const nm = node.localName;
  const kids = (sel) => Array.from(node.children).filter((c) => c.localName === sel);

  if (nm === 't') {
    let raw = node.textContent;
    let out = '';
    for (const ch of raw) {
      if (Object.prototype.hasOwnProperty.call(MATH_SYMBOL_MAP, ch)) out += MATH_SYMBOL_MAP[ch];
      else if (ch === '_') out += '\\_';
      else if (ch === '^') out += '\\^{}';
      else if (ch === '{') out += '\\{';
      else if (ch === '}') out += '\\}';
      else if (ch === '$') out += '\\$';
      else out += ch;
    }
    return { latex: out, ok: true };
  }
  if (nm === 'r') {
    let latex = '';
    for (const t of kids('t')) latex += ommlNodeToLatex(t, state).latex;
    return { latex, ok: true };
  }
  if (nm === 'f') {
    const num = kids('num')[0], den = kids('den')[0];
    return { latex: '\\frac{' + ommlChunk(num, state) + '}{' + ommlChunk(den, state) + '}', ok: true };
  }
  if (nm === 'sSup') {
    const e = kids('e')[0], sup = kids('sup')[0];
    return { latex: ommlChunk(e, state) + '^{' + ommlChunk(sup, state) + '}', ok: true };
  }
  if (nm === 'sSub') {
    const e = kids('e')[0], sub = kids('sub')[0];
    return { latex: ommlChunk(e, state) + '_{' + ommlChunk(sub, state) + '}', ok: true };
  }
  if (nm === 'sSubSup') {
    const e = kids('e')[0], sub = kids('sub')[0], sup = kids('sup')[0];
    return { latex: ommlChunk(e, state) + '_{' + ommlChunk(sub, state) + '}^{' + ommlChunk(sup, state) + '}', ok: true };
  }
  if (nm === 'd') {
    const dPr = kids('dPr')[0];
    let beg = '(', end = ')', sep = ',';
    if (dPr) {
      const b = firstEl(dPr, NS.m, 'begChr'), en = firstEl(dPr, NS.m, 'endChr'), sp = firstEl(dPr, NS.m, 'sepChr');
      if (b) beg = attr(b, NS.m, 'val', '(') || '(';
      if (en) end = attr(en, NS.m, 'val', ')') || ')';
      if (sp) sep = attr(sp, NS.m, 'val', ',') || ',';
    }
    const parts = kids('e').map((e) => ommlChunk(e, state));
    // one logical argument → wrap; more → join with separator then wrap
    return { latex: beg + parts.join(sep) + end, ok: true };
  }
  if (nm === 'rad') {
    const deg = kids('deg')[0];
    const e = kids('e')[0];
    const hasDeg = deg && (deg.textContent || '').trim().length > 0;
    return { latex: (hasDeg ? '\\sqrt[' + ommlChunk(deg, state) + ']{' : '\\sqrt{') + ommlChunk(e, state) + '}', ok: true };
  }
  if (nm === 'nary') {
    const nPr = kids('naryPr')[0];
    let chr = '\\int ';
    if (nPr) {
      const c = firstEl(nPr, NS.m, 'chr');
      const cv = c ? attr(c, NS.m, 'val', '∫') : '∫';
      chr = { '∑':'\\sum ', '∫':'\\int ', '∏':'\\prod ' }[cv.trim()] || (cv || '∫');
    }
    const sub = kids('sub')[0], sup = kids('sup')[0], e = kids('e')[0];
    let latex = chr;
    if (sub) latex += '_{' + ommlChunk(sub, state) + '}';
    if (sup) latex += '^{' + ommlChunk(sup, state) + '}';
    if (e) latex += ommlChunk(e, state);
    return { latex, ok: true };
  }
  if (nm === 'acc') {
    const aPr = kids('accPr')[0];
    let cmd = '\\hat';
    if (aPr) {
      const c = firstEl(aPr, NS.m, 'chr');
      const cv = (c ? attr(c, NS.m, 'val', '') : '') || '';
      cmd = { '̂':'\\hat', 'ˇ':'\\check', '¯':'\\bar', '→':'\\vec',
              '̇':'\\dot', '̈':'\\ddot', '˜':'\\tilde', '⏞':'\\widehat' }[cv] || '\\hat';
    }
    const e = kids('e')[0];
    return { latex: cmd + '{' + ommlChunk(e, state) + '}', ok: true };
  }
  if (nm === 'bar') {
    const e = kids('e')[0];
    return { latex: '\\bar{' + ommlChunk(e, state) + '}', ok: true };
  }
  if (nm === 'e' || nm === 'num' || nm === 'den' || nm === 'sup' || nm === 'sub' || nm === 'deg') {
    return { latex: ommlChunk(node, state), ok: true };
  }
  // unknown construct → mark unsupported, but continue rendering children so
  // callers can still produce a plain-text fallback
  return { latex: '', ok: false, unknown: nm };
}

/** Word bookkeeping nodes may legally sit INSIDE math zones (B1 evidence:
 *  “42 mN/m” carries w:proofErr grammar markers inside the equation). */
const OMML_IGNORE = new Set(['proofErr', 'bookmarkStart', 'bookmarkEnd',
  'commentRangeStart', 'commentRangeEnd', 'commentReference', 'rPr', 'ctrlPr']);

function ommlChunk(node, state) {
  if (!node) return '';
  let out = '';
  for (const child of Array.from(node.children)) {
    if (OMML_IGNORE.has(child.localName)) continue;
    const res = ommlNodeToLatex(child, state);
    if (!res.ok) state.unknownConstructs.add(res.unknown);
    out += res.ok ? res.latex : ommlPlain(child);
  }
  return out;
}

function ommlPlain(node) {
  let out = '';
  for (const t of node.getElementsByTagNameNS(NS.m, 't')) out += t.textContent;
  return out;
}

/** Convert one m:oMath element → { latex, supported, plain }. Flags via ctx.
 *  The zone element itself is a pure container — its children are the constructs. */
function ommlToLatex(oMath, ctx) {
  const state = { unknownConstructs: new Set() };
  const latex = ommlChunk(oMath, state);
  const plain = ommlPlain(oMath);
  if (state.unknownConstructs.size) {
    if (ctx) {
      ctx.flags.push({ code: 'unsupported-equation',
        message: uiT('flagmsg.equationUnsupported', plain,
          [...state.unknownConstructs].join(', ')) });
    }
    return { supported: false, latex: '', plain };
  }
  return { supported: true, latex: latex.trim(), plain };
}

