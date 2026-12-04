'use strict';
/* ══════════════════════════════════════════════════════════════════════════
   SECTION 13 — ABOUT & LICENSE (page chrome, F2b 29 Nov 2026)
   The license pack's page surface. Page-level chrome ONLY, never a card
   member: syncAboutChrome (hooked into renderAllCards) hides the whole
   section while ANY card is in student view — the D5 pattern — so the
   student surface never sees it. Zero effect on export bytes: nothing
   here touches PAPERS, the writer, or the stores.
   Load order: this script runs AFTER 12-ui.js (the boot's wireUi() call
   executes inside it), so it SELF-MOUNTS at its own tail rather than being
   called from wireUi — a one-time boot mount, normal mode only. The
   self-test surface never mounts it, and syncAboutChrome stays a no-op
   there (no #about exists).
   G/Round G (D-36): every displayed string now renders from the 00-i18n
   dictionary via uiT (en values = the Round-F ratified set byte-for-byte);
   title = the spec's. ═══════════════════════════════════════════════════════════════ */
function buildAboutPanel() {
  const wrap = el('dialog');   /* V4: a native dialog owns the open state \u2014 the in-flow section and its toggle button retire with the app bar's trigger */
  wrap.id = 'about';

  const panel = el('div', 'about-panel');   /* no hidden carry \u2014 the dialog above owns the open state now */
  panel.append(el('h2', '', uiT('about.h2')));
  panel.append(el('p', '', uiT('about.p1')));
  panel.append(el('p', '', uiT('about.p2')));
  panel.append(el('p', '', uiT('about.p3')));
  panel.append(el('p', '', uiT('about.p4')));
  panel.append(el('p', '', uiT('about.p5')));

  const close = el('button', 'svbtn about-close', uiT('about.close'));
  close.type = 'button';
  close.addEventListener('click', () => { barDialogShut(wrap); });   /* V4: the shared dialog chrome's shut route \u2014 close + the opener restore */

  panel.append(close);
  wrap.append(panel);
  /* The decided mount pin (V4): body-level chrome \u2014 the bar's overlay
     route (openBarOverlay, 12-ui) lazily opens it in BOTH shells, it
     still self-mounts on the normal-mode tail below, and the self-test
     surface builds it only when a row drives it there. Esc + the
     backdrop click + the opener restore ride wireDialogChrome. */
  document.body.append(wrap);
  wireDialogChrome(wrap);
  return wrap;
}

/* F2b (29 Nov): the D5 sweep for page chrome — renderAllCards calls this
 * on every render, so the About surface vanishes the moment any card
 * enters student view and returns when the last one leaves. Renders with
 * no #about (self-test) are no-ops. */
function syncAboutChrome() {
  const sec = document.getElementById('about');
  if (sec) sec.hidden = STUDENT_VIEW.size > 0;
}

/* G/Round G: the About surface owns its language-switch hook — a locale
 * switch re-mounts the panel so its strings re-read the dictionary at the
 * new culture (self-mounting chrome, registered once at boot). */
function registerAboutRerenderer() {
  registerUiRerenderer(function () {
    const old = document.getElementById('about');
    const wasOpen = !!(old && old.open);
    if (old) old.remove();
    buildAboutPanel();
    if (wasOpen) {
      const sec = document.getElementById('about');
      if (sec) sec.showModal();   /* V4: an open overlay survives the re-mount, the modal layer and all */
    }
    syncAboutChrome();   /* D5 stays intact across a switch: never visible while any card is in student view */
  });
}

if (!SELFTEST_MODE) { buildAboutPanel(); registerAboutRerenderer(); }
