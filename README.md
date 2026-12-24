# natalievoo.github.io

Two versions of the site, sharing the same content:

- `index.html`: Letters, ten 3D letters with one section each
- `toybox.html`: Toybox, a pile of toys that open the sections

Content lives in `data/`. Anything marked `sample: true` never shows on the page.
Book covers are in `covers/`. A book without a cover gets its title set on plain cloth.

The 3D code is in `src/` (three.js, cannon-es) and is bundled into `js/`:

    npm install
    npm run build
