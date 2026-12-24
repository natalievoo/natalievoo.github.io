# natalievoo.github.io

Six metal and glass objects over slow liquid colour that they reflect. Each one opens its own page.

- `index.html`, `style.css`: the page itself. Pages are plain hashes (`#books`, `#essays`, `#myths`, `#me`, `#chickens`, `#loves`)
- `src/metal.js`: the objects and their surfaces. `src/table.js`: how they move. `src/site.js`: pages and content
- `src/liquid.js`: the moving background. `src/type.js`: the big words (plain text where WebGL2 is missing)
- `src/art.js`, `src/stickers.js`: the stickers. Each visitor's stickers are kept only in their own browser
- `js/shelf.js`: the bookshelf. `js/game.js`: the chicken game
- `data/`: content. Anything marked `sample: true` never shows
- `covers/`: book covers. A book without one gets its title set on plain metal

To rebuild `js/site.js` after changing `src/`:

    npm install
    npm run build
