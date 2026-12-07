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

/* The measured wire (the W-P0 recon): the served root, the shell, the three
 * stylesheets, the two vendored libraries, the fourteen app scripts, the one
 * vendored font, the manifest, both minted icons - 25 urls, all local. */
const ASSETS = [
  './',
  './word-to-moodle.html',
  './css/app.css',
  './css/about.css',
  './css/vendor/katex.min.css',
  './js/vendor/jszip-3.10.2.min.js',
  './js/vendor/katex-0.16.22.min.js',
  './js/app/00-i18n.js',
  './js/app/01-constants-namespaces.js',
  './js/app/02-utilities.js',
  './js/app/03-docx-package-reader.js',
  './js/app/04-numbering-resolver.js',
  './js/app/05-inline-content-lines.js',
  './js/app/06-omml-to-latex.js',
  './js/app/07-tables.js',
  './js/app/08-cover-metadata.js',
  './js/app/09-structural-parser.js',
  './js/app/10-moodle-xml-writer.js',
  './js/app/11-selftest-suites.js',
  './js/app/12-ui.js',
  './js/app/13-about-panel.js',
  './fonts/vendor/vazirmatn-33.003-Regular.woff2',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
  /* every cache but this round's own goes; then claim, so the install
   * census is observable in the very page that registered. */
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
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
