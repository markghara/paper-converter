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
  const wrap = el('section');
  wrap.id = 'about';

  const toggle = el('button', 'svbtn about-toggle', uiT('about.toggle'));
  toggle.type = 'button';
  toggle.title = uiT('about.toggleTitle');

  const panel = el('div', 'about-panel');
  panel.hidden = true;
  panel.append(el('h2', '', uiT('about.h2')));
  panel.append(el('p', '', uiT('about.p1')));
  panel.append(el('p', '', uiT('about.p2')));
  panel.append(el('p', '', uiT('about.p3')));
  panel.append(el('p', '', uiT('about.p4')));
  panel.append(el('p', '', uiT('about.p5')));

  const close = el('button', 'svbtn about-close', uiT('about.close'));
  close.type = 'button';
  toggle.addEventListener('click', () => { panel.hidden = !panel.hidden; });
  close.addEventListener('click', () => { panel.hidden = true; });

  panel.append(close);
  wrap.append(toggle, panel);
  /* The decided mount pin: one-time boot mount, normal mode only, in the
     same slot the settings section occupies — immediately above #cards. */
  $('#cards').before(wrap);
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
    const oldPanel = old ? old.querySelector('.about-panel') : null;
    const wasOpen = !!(oldPanel && !oldPanel.hidden);
    if (old) old.remove();
    buildAboutPanel();
    if (wasOpen) {
      const sec = document.getElementById('about');
      const p = sec ? sec.querySelector('.about-panel') : null;
      if (p) p.hidden = false;   /* an open panel survives the re-mount */
    }
    syncAboutChrome();   /* D5 stays intact across a switch: never visible while any card is in student view */
  });
}

if (!SELFTEST_MODE) { buildAboutPanel(); registerAboutRerenderer(); }
