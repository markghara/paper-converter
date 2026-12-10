'use strict';
/* sw.js - Round W (7 Dec 2026): the offline-first service worker serving the
 * app's own local assets. The reading (disclosed at the W-P0 design freeze +
 * the 02:44 PLAN): NETWORK-FIRST-ONLINE, cache fallback offline - the shared
 * :9100 origin must never serve stale bytes to a drive or the morning
 * verifier, so the online path is always live; the OFFLINE capability is the
 * install census: the cache "pconvert-w" stores the FULL 25-asset shell at
 * install (every ASSET url below, zero more - the fetch handler NEVER adds
 * runtime entries, so the census stays exactly 25), and the fetch handler
 * falls back to that cache when the network is gone, with the shell page as
 * the navigation fallback. ZERO third-party, ZERO message channels, ZERO
 * post, ZERO analytics: this worker only ever serves the app's own files. */

const CACHE = 'pconvert-w';
/* pub-p1 (Round V14, 7 Dec 2026): the stamp mirror. ASSET_STAMP carries
 * the SAME literal as the shell's ASSET_STAMP comment line (single-sourced
 * there); the 19 stamped ASSETS below take it as their tail, so a new
 * generation installs under fresh keys while the activate sweep
 * deletes every key that is not one of THIS generation's resolved
 * ASSETS urls - the census stays exactly ASSETS.length, zero orphans.
 * The 6 plain entries stay plain by recorded decision (the root, the
 * shell page, the css-owned font, the manifest, both icons): an
 * sw-only stamp would orphan their requests offline. */
const ASSET_STAMP = '2026-12-10.1';

/* The measured wire (the W-P0 recon): the served root, the shell, the three
 * stylesheets, the two vendored libraries, the fourteen app scripts, the one
 * vendored font, the manifest, both minted icons - 25 urls, all local. */
const ASSETS = [
  './',
  './word-to-moodle.html',
  './css/app.css?v=2026-12-10.1',
  './css/about.css?v=2026-12-10.1',
  './css/vendor/katex.min.css?v=2026-12-10.1',
  './js/vendor/jszip-3.10.2.min.js?v=2026-12-10.1',
  './js/vendor/katex-0.16.22.min.js?v=2026-12-10.1',
  './js/app/00-i18n.js?v=2026-12-10.1',
  './js/app/01-constants-namespaces.js?v=2026-12-10.1',
  './js/app/02-utilities.js?v=2026-12-10.1',
  './js/app/03-docx-package-reader.js?v=2026-12-10.1',
  './js/app/04-numbering-resolver.js?v=2026-12-10.1',
  './js/app/05-inline-content-lines.js?v=2026-12-10.1',
  './js/app/06-omml-to-latex.js?v=2026-12-10.1',
  './js/app/07-tables.js?v=2026-12-10.1',
  './js/app/08-cover-metadata.js?v=2026-12-10.1',
  './js/app/09-structural-parser.js?v=2026-12-10.1',
  './js/app/10-moodle-xml-writer.js?v=2026-12-10.1',
  './js/app/11-selftest-suites.js?v=2026-12-10.1',
  './js/app/12-ui.js?v=2026-12-10.1',
  './js/app/13-about-panel.js?v=2026-12-10.1',
  './fonts/vendor/vazirmatn-33.003-Regular.woff2',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  /* pub-p1: skipWaiting so the generation handover settles INSIDE this
   * installing load - a profile armed with an older generation would
   * otherwise hold both generations mid-handover and read a transient
   * census, never the settled 25. */
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
  /* pub-p1: every cache but this round's own still goes, then the
   * SAME-NAME purge: any key inside CACHE whose resolved url is not
   * one of THIS generation ASSETS urls dies too, so a stamp bump
   * leaves zero orphans and the census settles at exactly
   * ASSETS.length; then claim, so the install census is observable
   * in the very page that registered. */
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() =>
        caches.open(CACHE).then((cache) =>
          cache.keys().then((stored) =>
            Promise.all(stored.map((req) => {
              const url = new URL(req.url);
              const current = ASSETS.some((a) => new URL(a, self.registration.scope).href === url.href);
              return current ? Promise.resolve(false) : cache.delete(req);
            }))
          )
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;   /* never any third-party */
  /* network-first: live bytes while online; the shell cache only when the
   * network is gone; navigations fall back to the shell page. */
  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request).then((hit) => {
        if (hit) return hit;
        if (event.request.mode === 'navigate') return caches.match('./word-to-moodle.html');
        return Response.error();
      })
    )
  );
});
