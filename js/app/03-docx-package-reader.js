'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 3 — DOCX PACKAGE READER (JSZip → XML documents + relationships)
   ══════════════════════════════════════════════════════════════════════════ */
const xmlParser = new DOMParser();

function parseXml(text, what) {
  const doc = xmlParser.parseFromString(text, 'application/xml');
  if (doc.getElementsByTagNameNS(
        'http://www.w3.org/2000/xmlns/', 'parsererror').length ||
      doc.getElementsByTagName('parsererror').length) {
    throw new Error(uiT('err.malformedXml', what));
  }
  return doc;
}

/** Read one .docx File. Returns package: {zip, document, rels, mediaOf(relId)…}. */
async function loadDocxPackage(file) {
  if (typeof JSZip === 'undefined') throw new Error(uiT('err.jszipMissing'));
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const docEntry = zip.file('word/document.xml');
  if (!docEntry) throw new Error(uiT('err.notDocx'));
  const document = parseXml(await docEntry.async('string'), 'word/document.xml');

  const pkg = { zip, document, rels: new Map(), media: new Map() };

  const relsEntry = zip.file('word/_rels/document.xml.rels');
  if (relsEntry) {
    const relsDoc = parseXml(await relsEntry.async('string'), 'document.xml.rels');
    for (const rel of relsDoc.getElementsByTagName('*')) {
      if (rel.localName !== 'Relationship') continue;
      const id = rel.getAttribute('Id');
      const target = rel.getAttribute('Target');
      if (!id || !target) continue;
      let kind = 'other';
      const type = rel.getAttribute('Type') || '';
      if (type.endsWith('/image')) kind = 'image';
      else if (type.endsWith('/numbering')) kind = 'numbering';
      // rel targets are relative to word/ :
      const part = target.startsWith('/') ? target.slice(1)
                 : ('word/' + target.replace(/^(\.\.\/)+/, ''));
      pkg.rels.set(id, { id, target, type, kind, part });
    }
  }

  // numbering.xml (optional but expected in these papers)
  pkg.numberingXml = null;
  const numRel = [...pkg.rels.values()].find((r) => r.kind === 'numbering');
  const numEntry = zip.file(numRel ? numRel.part : 'word/numbering.xml');
  if (numEntry) pkg.numberingXml = parseXml(await numEntry.async('string'), 'numbering.xml');

  pkg.imageData = async function (relId, ctx) {
    const rel = pkg.rels.get(relId);
    if (!rel || rel.kind !== 'image') {
      ctx.flags.push({ code:'unsupported-drawing', message: uiT('flagmsg.drawing.unresolvedRel', relId) });
      return null;
    }
    const name = rel.part.split('/').pop();
    const ext = (name.split('.').pop() || '').toLowerCase();
    const supported = Object.prototype.hasOwnProperty.call(SUPPORTED_MEDIA, ext);
    const out = { relId, name, ext, mime: SUPPORTED_MEDIA[ext] || 'application/octet-stream',
                  supported, base64:null, width:null, height:null };
    const entry = zip.file(rel.part);
    if (!entry) {
      ctx.flags.push({ code:'missing-media', message: uiT('flagmsg.mediaMissing', rel.part) });
      return out;
    }
    out.base64 = await entry.async('base64');
    return out;
  };
  return pkg;
}

