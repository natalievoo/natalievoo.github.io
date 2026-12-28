import table from './table.js'; import liquid from './liquid.js'; import stickers from './stickers.js'; import type from './type.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, text = '', a = {}) => Object.assign(document.createElement(tag), { textContent: text }, a);
const BOOKS = window.READING.books, byId = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
// pale spines take dark lettering
BOOKS.forEach((b) => { const n = parseInt((b.spine || '#444444').slice(1), 16); b.light = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 135; });
const shelf = window.Shelf(); let wanted = null, reroute = () => {};
const toBook = (id) => { wanted = id; location.hash === '#books' ? reroute() : (location.hash = '#books'); };

// ─── Books, month by month ───
$('#fives').textContent = BOOKS.filter((b) => b.stars === 5).length;
const say = (b) => $('#read').replaceChildren(...(b ? [el('b', b.title), ` by ${b.author}${b.stars ? `, ${b.stars} out of 5` : ', not rated yet'}`] : ['One bar for each book. The bright ones got five stars.'])); say();
$('#years').append(...[...new Set(BOOKS.map((b) => b.year))].sort().map((y) => { const d = el('div', '', { className: 'year' }); d.append(el('h3', y), ...'JFMAMJJASOND'.split('').map((c, i) => { const m = el('div', '', { className: 'month' }); m.append(...BOOKS.filter((b) => b.year === y && b.month === i + 1).map((b) => { const k = el('button', '', { type: 'button', className: b.stars === 5 ? 'five' : '' }); k.setAttribute('aria-label', `${b.title} by ${b.author}`); k.onpointerenter = k.onfocus = () => say(b); k.onpointerleave = k.onblur = () => say(); k.onclick = () => toBook(b.id); return k; }), el('span', c)); return m; })); return d; }));

// ─── Essays ───
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
$('#posts').append(...window.WRITING.posts.filter((p) => !p.sample).map((p) => { const a = el('a', '', { href: p.url, rel: 'noopener', className: 'post' }), [y, m, d] = p.date.split('-'), t = el('div'); t.append(el('p', p.blurb), el('span', 'Read it on Substack', { className: 'btn' }), el('time', `${+d} ${MON[m - 1]} ${y}`)); a.append(el('h2', p.title), t); return a; }));

// ─── Myths: covers that tip towards the pointer ───
$('#myth').append(...['stone-blind', 'atalanta', 'ithaca', 'house-of-odysseus', 'the-last-song-of-penelope', 'the-song-of-achilles', 'galatea', 'heracles-bow', 'mestra'].filter((id) => byId[id]).map((id) => {
    const b = byId[id], k = el('button', '', { type: 'button' }), c = el('span', '', { className: 'cover' }); c.style.setProperty('--c', b.spine);
    if (/^(covers|data:)/.test(b.cover || '')) c.style.backgroundImage = `url("${b.cover}")`; else c.append(el('em', b.title));
    k.append(c, el('b', b.title), el('i', b.author)); k.onclick = () => toBook(id);
    k.onpointermove = (e) => { if (e.pointerType !== 'mouse' || still) return; const r = k.getBoundingClientRect(); c.style.setProperty('--rx', `${(.4 - (e.clientY - r.top) / r.height) * 16}deg`); c.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 26}deg`); c.style.setProperty('--gx', `${(e.clientX - r.left) / r.width * 100}%`); };
    k.onpointerleave = () => ['--rx', '--ry'].forEach((v) => c.style.removeProperty(v)); return k;
}));
const world = $('#world'), game = window.ChickenGame.mount({ canvas: $('#game'), still, on: {
    score(n) { $('#score').textContent = n; }, time(n) { $('#time').textContent = n; }, start() { $('#hint').classList.add('gone'); },
    over(n, best) { $('#final').textContent = n; $('#best').textContent = best; $('#verdict').textContent = n === 0 ? 'Exactly as good as I was.' : n < 4 ? `${n} more than six-year-old me. She would be impressed.` : n < 9 ? 'The chickens are talking about you.' : 'The village has never seen anything like it.'; $('#over').hidden = false; $('#again').focus(); },
} });

// ─── Everything drawn waits for the typefaces ───
const boot = () => {
const root = document.body, objects = $$('.objects a'), word = $('.word'), HOME = 'Natalie Voo';
const bg = liquid($('#liquid'), still), ink = stickers({ canvas: $('#ink'), hits: $('.hits'), sheet: $('.liner'), still }), big = type($('#type'), still);
root.classList.toggle('flat', !big); // no WebGL 2: the words stay as plain text
const setWord = (t) => { word.dataset.t = t; big?.to(t); }, reword = () => { word.dataset.t = HOME; if (!big) return; big.home(word, HOME); big.warm(objects.map((a) => a.dataset.word)); };
const story = $('#chickens .story');
const T = table($('#gl'), {
    hover(name) { const a = objects.find((x) => x.dataset.o === name); root.classList.toggle('hot', !!a); objects.forEach((x) => x.classList.toggle('on', x === a)); if (root.classList.contains('at-home')) setWord(a ? a.dataset.word : HOME); },
    thumbs(src) { $$('[data-thumb]').forEach((a) => { $('img', a).src = src[a.dataset.thumb]; }); },
    world: () => game.size, dive(e, k) { story.style.cssText = e ? `transform:scale(${k.toFixed(4)});opacity:${Math.max(0, 1 - e * 2.6).toFixed(3)}` : ''; },
}, bg, ink, big, $('#game'));

// ─── Pages: the object you pick lights the room and comes with you ───
const views = [$('#home'), ...$$('.page')]; let now = null;
const titled = (fresh) => { if (!big || now === views[0]) return; const many = $('.loves', now), tale = $('.story', now), punch = tale && $('.punch', tale); big.title(many || tale || $('.hero > div', now), many ? $$('h2', many) : tale ? (punch.children.length ? [...punch.children] : [punch]) : [$('h1', now)], now.dataset.light, fresh); };
const centre = (a) => { const r = $('.spot', a).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .6]; };
// Stepping into the courtyard, and back out. It has its own address, so the browser's back button works too.
let inside = false, came = false; const page = document.documentElement;
const playing = (on) => {
    if (on === inside) return; inside = on; if (on) page.classList.add('playing'); $('#over').hidden = true; $('#hint').classList.remove('gone');
    if (on) { game.enter(); T.zoom(1, () => { if (!inside) return; world.hidden = false; $('#game').focus({ preventScroll: true }); }); }
    else { world.hidden = true; if (now.contains(story)) { game.demo(); T.zoom(0, () => { if (inside) return; page.classList.remove('playing'); $('#play-it').focus({ preventScroll: true }); }); } else page.classList.remove('playing'); }
};
const leave = () => { if (came) { came = false; history.back(); } else location.replace('#chickens'); };
$('#play-it').addEventListener('click', () => { came = true; location.hash = '#yard'; }); $('#out').addEventListener('click', leave); $('#leave').addEventListener('click', leave);
$('#again').addEventListener('click', () => { $('#over').hidden = true; $('#hint').classList.remove('gone'); game.again(); $('#game').focus({ preventScroll: true }); });
// ─── Me: every sip of the tea sends a few pearls up the straw, and they land as the next thing I run on ───
const FUEL = [['bubble tea'], ['languages', 'Dutch is the next one. Een beetje, so far.'], ['Greek myths', `Nine of the ${BOOKS.length} books I’ve finished since January 2025.`], ['horses'], ['water', 'I’m a Pisces.'], ['writing', 'The essays are on Substack.'], ['dancing'], ['making things', 'Small ones, on the side.'], ['good books', `${BOOKS.length} since January 2025. ${BOOKS.filter((b) => b.stars === 5).length} of them got five stars.`], ['the gym'], ['travelling'], ['people']];
const fuel = $('#fuel'), aside = $('#aside'), LAST = FUEL.length - 1; let sips = 0, shown = 0;
const pour = (n) => { if (shown === n) return; shown = n; fuel.textContent = `${FUEL[n][0]}.`; aside.textContent = FUEL[n][1] || ''; if (now.id !== 'me') return; big?.swap([...$('.punch', now).children]); const b = fuel.getBoundingClientRect(); if (!still) bg.pulse(b.left + b.width / 2, b.top + b.height / 2); };
$('#sip').addEventListener('click', () => {
    if (sips === LAST) { sips = 0; T.cup.fill(still); pour(0); } else { const n = ++sips; if (still) { T.cup.drain(n, LAST); pour(n); } else T.cup.sip(n, LAST, fuel, () => pour(n)); }
    $('#sips').textContent = sips === LAST ? 'All gone. Another?' : sips ? 'And another' : 'Take a sip';
});
function route() {
    const id = decodeURIComponent(location.hash.slice(1)); if (byId[id]) wanted = id;
    const yard = id === 'yard', v = views.find((x) => x.id === (byId[id] ? 'books' : yard ? 'chickens' : id)) || views[0], home = v === views[0], first = !now;
    if (v !== now) {
        const from = now, anchor = !home && objects.find((a) => a.hash === `#${v.id}`), back = from && home && objects.find((a) => a.hash === `#${from.id}`), before = T.freeze(), left = anchor && from === views[0] ? centre(anchor) : null;
        if (!yard) { inside = false; page.classList.remove('playing'); world.hidden = true; }
        bg.hot(null); $('meta[name=theme-color]').content = home ? '#141519' : v.dataset.light; views.forEach((x) => { x.hidden = x !== v; }); now = v; scrollTo({ top: 0, behavior: 'instant' });
        root.classList.toggle('at-home', home); page.classList.toggle('one', home || v.matches('.one')); page.classList.remove('tucked'); v.contains(story) ? game.demo() : game.off(); root.classList.remove('hot'); if (!home) root.style.setProperty('--l', v.dataset.light);
        const at = back ? centre(back) : left; bg.page(home ? null : v.dataset.light, at?.[0], at?.[1], first); ink.go(v.id);
        $$('.dock a').forEach((a) => (a.hash === `#${v.id}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
        document.title = home ? HOME : `${$('h1', v).textContent}, ${HOME}`;
        dispatchEvent(new Event('resize')); if (home) reword(); else titled(true); T.go(v, before, first); if (!first) (back || $('h1', v)).focus({ preventScroll: true });
    }
    playing(yard);
    if (wanted) { shelf.show(wanted); wanted = null; requestAnimationFrame(() => $('#room').scrollIntoView({ behavior: still ? 'auto' : 'smooth' })); }
}
addEventListener('hashchange', route); reroute = route;
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (ink.isOpen()) ink.close(); else if (inside) leave(); else if (now !== views[0] && !document.documentElement.classList.contains('detail-on')) location.hash = '#home'; });
addEventListener('resize', () => game.mode !== 'off' && game.fit());
// The menu steps aside as you read down and comes back when you scroll up
let sy = 0; addEventListener('scroll', () => { const y = scrollY, d = y - sy; if (Math.abs(d) < 6 && y > 8) return; sy = y; page.classList.toggle('tucked', d > 0 && y > 90); page.classList.toggle('over', y > 40); }, { passive: true });
let rw = innerWidth, rh = innerHeight; addEventListener('resize', () => { if (innerWidth === rw && (Math.abs(innerHeight - rh) < 2 || !page.classList.contains('one'))) return; rw = innerWidth; rh = innerHeight; now === views[0] ? reword() : titled(false); });
route(); T.start();
};
const fonts = [['900 80px Anybody', 'Natalie72'], ['800 80px Anybody', 'Natalie72'], ['900 80px "Noto Serif SC"', '福中鄔']].map((f) => document.fonts.load(...f));
Promise.race([Promise.allSettled(fonts), new Promise((r) => setTimeout(r, 3000))]).then(boot);
