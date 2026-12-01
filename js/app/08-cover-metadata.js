'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 8 — COVER METADATA
   ══════════════════════════════════════════════════════════════════════════ */
function parseCoverTable(tbl) {
  const meta = { moduleCode: null, moduleName: null, coverRows: [] };
  const trs = tbl.getElementsByTagNameNS(NS.w, 'tr');
  for (const tr of trs) {
    const tcs = Array.from(tr.getElementsByTagNameNS(NS.w, 'tc'));
    if (tcs.length < 2) continue;
    const label = cellPlainText(tcs[0]);
    const value = cellPlainText(tcs[1]);
    meta.coverRows.push([label, value]);
    const l = label.toLowerCase();
    if (l.includes('module code') && !meta.moduleCode) {
      if (value && value.trim()) meta.moduleCode = value;
      else {
        /* F (26 Nov): cover rows like SAMPLE001’s pack the code into the
           LABEL cell itself (“Module code SAMPLE001 P. 3 Exam”) and leave the
           value cell empty — mine the first token after the phrase. Only
           runs when the value cell holds nothing, so the classic label |
           value covers behave exactly as before. */
        const mc = /module\s+code\s*:?\s*(\S+)/i.exec(label);
        if (mc) meta.moduleCode = mc[1];
      }
    }
    else if (l.includes('module name') && !meta.moduleName) meta.moduleName = value;
  }
  return meta;
}
function cellPlainText(tc) {
  let out = '';
  for (const t of tc.getElementsByTagNameNS(NS.w, 't')) out += t.textContent;
  return out.replace(/\s+/g, ' ').trim();
}

