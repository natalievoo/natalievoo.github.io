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
const likes = window.ABOUT.likes.filter((l) => !['horses', 'water', 'being a Pisces', 'dancing', 'Greek myths', 'writing'].includes(l));
$('#likes').textContent = `You’ll also find me into ${likes.slice(0, -1).join(', ')} and ${likes.at(-1)}.`;
window.ChickenGame.mount($('#cabinet'));

// ─── Everything drawn waits for the typefaces ───
const boot = () => {
const root = document.body, objects = $$('.objects a'), word = $('.word'), HOME = 'Natalie Voo';
const bg = liquid($('#liquid'), still), ink = stickers({ canvas: $('#ink'), hits: $('.hits'), sheet: $('.liner'), still }), big = type($('#type'), still);
root.classList.toggle('flat', !big); // no WebGL 2: the words stay as plain text
const setWord = (t) => { word.dataset.t = t; big?.to(t); }, reword = () => { word.dataset.t = HOME; if (!big) return; big.home(word, HOME); big.warm(objects.map((a) => a.dataset.word)); };
const T = table($('#gl'), {
    hover(name) { const a = objects.find((x) => x.dataset.o === name); root.classList.toggle('hot', !!a); objects.forEach((x) => x.classList.toggle('on', x === a)); if (root.classList.contains('at-home')) setWord(a ? a.dataset.word : HOME); },
    thumbs(src) { $$('[data-thumb]').forEach((a) => { $('img', a).src = src[a.dataset.thumb]; }); },
}, bg, ink, big);

// ─── Pages: the object you pick lights the room and comes with you ───
const views = [$('#home'), ...$$('.page')]; let now = null;
const titled = (fresh) => { if (!big || now === views[0]) return; const many = $('.loves', now); big.title(many || $('.hero > div', now), many ? $$('h2', many) : [$('h1', now)], now.dataset.light, fresh); };
const centre = (a) => { const r = $('.spot', a).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .6]; };
function route() {
    const id = decodeURIComponent(location.hash.slice(1)); if (byId[id]) wanted = id;
    const v = views.find((x) => x.id === (byId[id] ? 'books' : id)) || views[0], home = v === views[0], first = !now;
    if (v !== now) {
        const from = now, anchor = !home && objects.find((a) => a.hash === `#${v.id}`), back = from && home && objects.find((a) => a.hash === `#${from.id}`), before = T.freeze(), left = anchor && from === views[0] ? centre(anchor) : null;
        bg.hot(null); views.forEach((x) => { x.hidden = x !== v; }); now = v; scrollTo({ top: 0, behavior: 'instant' });
        root.classList.toggle('at-home', home); root.classList.remove('hot'); if (!home) root.style.setProperty('--l', v.dataset.light);
        const at = back ? centre(back) : left; bg.page(home ? null : v.dataset.light, at?.[0], at?.[1], first); ink.go(v.id);
        $$('.dock a').forEach((a) => (a.hash === `#${v.id}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
        document.title = home ? HOME : `${$('h1', v).textContent}, ${HOME}`;
        dispatchEvent(new Event('resize')); if (home) reword(); else titled(true); T.go(v, before, first); if (!first) (back || $('h1', v)).focus({ preventScroll: true });
    }
    if (wanted) { shelf.show(wanted); wanted = null; requestAnimationFrame(() => $('#room').scrollIntoView({ behavior: still ? 'auto' : 'smooth' })); }
}
addEventListener('hashchange', route); reroute = route;
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (ink.isOpen()) ink.close(); else if (now !== views[0] && !document.documentElement.classList.contains('detail-on')) location.hash = '#home'; });
let rw = innerWidth, rh = innerHeight; addEventListener('resize', () => { if (innerWidth === rw && (innerHeight === rh || now !== views[0])) return; rw = innerWidth; rh = innerHeight; now === views[0] ? reword() : titled(false); });
route(); T.start();
};
const fonts = [['900 80px Anybody', 'Natalie72'], ['800 80px Anybody', 'Natalie72'], ['900 80px "Noto Serif SC"', '福中鄔']].map((f) => document.fonts.load(...f));
Promise.race([Promise.allSettled(fonts), new Promise((r) => setTimeout(r, 3000))]).then(boot);
