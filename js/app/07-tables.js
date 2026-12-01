'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 7 — TABLES (cover metadata · MCQ option tables · content tables)
   ══════════════════════════════════════════════════════════════════════════ */
async function renderTable(tbl, ctx, pkg, numbering) {
  // → { html, plain, rows:[{cells:[…]}] } — only THIS table’s direct rows/cells;
  // nested tables render via their own recursion from inside their cell.
  const rowsOut = [];
  const directTrs = Array.from(tbl.children).filter((c) => c.localName === 'tr');
  for (const tr of directTrs) {
    const cellsOut = [];
    const directTcs = Array.from(tr.children).filter((c) => c.localName === 'tc');
    for (const tc of directTcs) {
      const perPara = [];
      const paras = Array.from(tc.children).filter((c) => c.localName === 'p');
      for (const p of paras) {
        const built = await buildLines(p, ctx, pkg, numbering);
        for (const line of built.lines) {
          perPara.push({
            html: (built.isListItem ? built.listPrefix : '') + line.html,
            plain: (built.isListItem ? built.listPrefix : '') + line.plain,
            hasHighlight: line.hasHighlight,
            hasParaMark: line.paragraphMarkHighlighted,
            hasRed: line.hasRed,              // fixed-red SAQ locator (D-10)
            hasTextColour: line.hasTextColour, // chip-selected MCQ marking colour
            hasUnderline: line.hasUnderline,
            hasShading: line.hasShading,              // run-level w:shd fill (D-10)
            hasParaMarkShading: !!(line.paragraphMarkShadingFills && line.paragraphMarkShadingFills.length),
          });
        }
      }
      // nested table inside this cell?
      for (const nested of Array.from(tc.children)) {
        if (nested.localName === 'tbl') {
          const nestedRender = await renderTable(nested, ctx, pkg, numbering);
          perPara.push({ html: nestedRender.html, plain: nestedRender.plain,
                         hasHighlight: false, hasParaMark: false, hasRed: false,
                         hasTextColour: false, hasUnderline: false, hasShading: false,
                         hasParaMarkShading: false });
        }
      }
      const html = perPara.map((x) => x.html).join('<br>');
      const plain = perPara.map((x) => x.plain).join('\n');
      const hasHighlight = perPara.some((x) => x.hasHighlight);
      const hasParaMark = perPara.some((x) => x.hasParaMark);
      const hasRed = perPara.some((x) => x.hasRed);
      const hasTextColour = perPara.some((x) => x.hasTextColour);
      const hasUnderline = perPara.some((x) => x.hasUnderline);
      const hasShading = perPara.some((x) => x.hasShading);
      const hasParaMarkShading = perPara.some((x) => x.hasParaMarkShading);
      cellsOut.push({ html, plain, hasHighlight, hasParaMark, hasRed, hasTextColour,
                      hasUnderline, hasShading, hasParaMarkShading,
                      paraCount: paras.length });
    }
    rowsOut.push({ cells: cellsOut });
  }
  let html = '<table class="w2m-table"><tbody>';
  let plain = '';
  for (const row of rowsOut) {
    html += '<tr>';
    for (const cell of row.cells) { html += '<td>' + (cell.html || '') + '</td>'; }
    html += '</tr>';
    plain += row.cells.map((c) => c.plain).join('\t') + '\n';
  }
  html += '</tbody></table>';
  return { html, plain, rows: rowsOut };
}

