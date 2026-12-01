# Third-party notices

The project ships these open-source libraries under their own licences;
everything else is governed by the LICENSE file at the repository root.
The in-file vendor banners are byte-intact exactly as they ship.

## JSZip 3.10.2

(c) 2009-2016 Stuart Knightley — MIT OR GPLv3 (MIT branch taken).
https://stuk.github.io/jszip/
Vendored at js/vendor/jszip-3.10.2.min.js, dist bytes unchanged.
pako is bundled inside that dist ((c) Andrey Tupitsin, Vitaly Puzrin — MIT).

## KaTeX 0.16.22

(c) 2013-2020 Khan Academy — https://katex.org
Vendored at js/vendor/katex-0.16.22.min.js and css/vendor/katex.min.css,
dist files unmodified. The KaTeX fonts ship embedded inside that CSS as
data URIs (SIL Open Font License 1.1, embedded data-URI pattern,
unmodified, never standalone).

## Vazirmatn 33.003 (Regular)

Copyright 2015 The Vazirmatn Project Authors
(https://github.com/rastikerdar/vazirmatn)
Vendored at fonts/vendor/vazirmatn-33.003-Regular.woff2, dist bytes
unchanged from the official 33.003 release; it serves the fa-IR interface
webfont only (css/app.css scopes it to [lang="fa-IR"] — the en and pl
pages never load it). SIL Open Font License 1.1 — the full licence text
ships alongside at fonts/vendor/vazirmatn-33.003-OFL.txt, byte-intact.
