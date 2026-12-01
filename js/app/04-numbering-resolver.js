'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 4 — NUMBERING RESOLVER (numId → visible list numbers, per ECMA-376)
   Every question block in the observed paper starts a fresh numId, so plain
   per-(numId, ilvl) counters reproduce Word's display faithfully.
   ══════════════════════════════════════════════════════════════════════════ */
function makeNumberingResolver(numberingXml) {
  const abstracts = new Map(); // abstractNumId -> { ilvl: {numFmt, lvlText, start} }
  const numToAbstract = new Map(); // numId -> abstractNumId
  const counters = new Map();       // "numId|ilvl" -> current value

  if (numberingXml) {
    for (const abs of numberingXml.getElementsByTagNameNS(NS.w, 'abstractNum')) {
      const absId = attr(abs, NS.w, 'abstractNumId', null);
      const levels = {};
      for (const lvl of abs.getElementsByTagNameNS(NS.w, 'lvl')) {
        const ilvl = attr(lvl, NS.w, 'ilvl', '0');
        const fmtEl  = firstEl(lvl, NS.w, 'numFmt');
        const txtEl  = firstEl(lvl, NS.w, 'lvlText');
        const startEl= firstEl(lvl, NS.w, 'start');
        levels[ilvl] = {
          numFmt:  attr(fmtEl, NS.w, 'val', 'decimal'),
          lvlText: attr(txtEl, NS.w, 'val', '%1.'),
          start:   parseInt(attr(startEl, NS.w, 'val', '1'), 10) || 1,
        };
      }
      abstracts.set(absId, levels);
    }
    for (const num of numberingXml.getElementsByTagNameNS(NS.w, 'num')) {
      const numId = attr(num, NS.w, 'numId', null);
      const absIdEl = firstEl(num, NS.w, 'abstractNumId');
      numToAbstract.set(numId, attr(absIdEl, NS.w, 'val', null));
    }
  }

  function formatValue(value, numFmt) {
    switch (numFmt) {
      case 'decimal':      return String(value);
      case 'lowerLetter': return String.fromCharCode(96 + ((value - 1) % 26 + 26) % 26);
      case 'upperLetter': return String.fromCharCode(64 + ((value - 1) % 26 + 26) % 26);
      case 'lowerRoman':  return toRoman(value).toLowerCase();
      case 'upperRoman':  return toRoman(value);
      case 'bullet':      return '';
      case 'none':        return '';
      default:            return String(value);
    }
  }
  function toRoman(n) {
    const table = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],
                   [50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
    let out = '';
    for (const [v, s] of table) while (n >= v) { out += s; n -= v; }
    return out || 'I';
  }

  return {
    /** Paragraph pPr info → { numId, ilvl } or null. */
    paraInfo(p) {
      const numPr = firstEl(p, NS.w, 'numPr');
      if (!numPr) return null;
      const numIdEl = firstEl(numPr, NS.w, 'numId');
      const ilvlEl  = firstEl(numPr, NS.w, 'ilvl');
      const numId = attr(numIdEl, NS.w, 'val', null);
      if (numId === null) return null;
      return { numId, ilvl: attr(ilvlEl, NS.w, 'val', '0') };
    },
    /** Advance the counter for this (numId, ilvl) and return the display prefix. */
    nextDisplay(numId, ilvl) {
      const absId = numToAbstract.get(numId);
      const levels = abstracts.get(absId);
      if (!levels) return ''; // unknown list → no visible number
      const key = numId + '|' + ilvl;
      const start = (levels[ilvl] && levels[ilvl].start) || 1;
      const val = counters.has(key) ? counters.get(key) + 1 : start;
      counters.set(key, val);
      const lvlDef = levels[ilvl] || { numFmt:'decimal', lvlText:'%1.' };
      if (lvlDef.numFmt === 'bullet' || lvlDef.numFmt === 'none') {
        return (lvlDef.numFmt === 'bullet') ? (lvlDef.lvlText || '-').trim() + ' ' : '';
      }
      return lvlDef.lvlText.replace(/%(\d)/g, (_, d) => {
        const idx = String(parseInt(d, 10) - 1);
        const ldef = levels[idx];
        const fmt = ldef ? ldef.numFmt : 'decimal';
        const cKey = numId + '|' + idx;
        const cVal = counters.has(cKey) ? counters.get(cKey) : ((ldef && ldef.start) || 1);
        return formatValue(cVal, fmt);
      }) + ' ';
    },
  };
}

