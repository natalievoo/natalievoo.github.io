import table from './table.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, text = '', a = {}) => Object.assign(document.createElement(tag), { textContent: text }, a);
const BOOKS = window.READING.books, byId = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
// pale spines take dark lettering
BOOKS.forEach((b) => { const n = parseInt((b.spine || '#444444').slice(1), 16); b.light = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 135; });
const shelf = window.Shelf(); let wanted = null;
const toBook = (id) => { wanted = id; location.hash === '#books' ? route() : (location.hash = '#books'); };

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

// ─── The big word: stretched by the typeface itself until it fills its box ───
const word = $('.word');
const fit = (s) => { const W = word.clientWidth, H = word.clientHeight, n = word.dataset.lines, z = H / n / .74; s.style.fontSize = `${z}px`; [...s.children].forEach((l, i) => { l.style.transform = 'none'; l.style.fontStretch = '50%'; const a = l.offsetWidth; l.style.fontStretch = '150%'; const b = l.offsetWidth, k = Math.min(150, Math.max(50, 50 + (W - a) / (b - a) * 100)); l.style.fontStretch = `${k}%`; l.style.top = `${i * H / n}px`; l.style.transform = `scaleX(${W / l.offsetWidth})`; }); };
let shown = '';
const setWord = (t) => {
    if (t === shown) return; shown = t; const two = innerWidth < 760 && t.includes(' '), parts = two ? [t.slice(0, t.lastIndexOf(' ')), t.slice(t.lastIndexOf(' ') + 1)] : [t]; word.dataset.lines = parts.length;
    const old = [...word.children], s = el('div'); s.append(...parts.map((p) => el('span', p))); word.append(s); fit(s);
    const o = { duration: still ? 1 : 420, easing: 'cubic-bezier(.3,.8,.2,1)', fill: 'both' };
    old.forEach((k) => { k.animate([{ transform: 'none' }, { transform: 'translateY(-104%)' }], o).onfinish = () => k.remove(); }); if (old.length) s.animate([{ transform: 'translateY(104%)' }, { transform: 'none' }], o);
};
const reword = () => { shown = ''; word.replaceChildren(); setWord('Natalie Voo'); };

// ─── The objects ───
const root = document.body, objects = $$('.objects a');
const T = table($('#gl'), {
    hover(name) { const a = objects.find((x) => x.dataset.o === name); root.classList.toggle('hot', !!a); objects.forEach((x) => x.classList.toggle('on', x === a)); root.style.setProperty('--hot', a ? a.style.getPropertyValue('--l') : '#dfe3ea'); if (root.classList.contains('at-home')) setWord(a ? a.dataset.word : 'Natalie Voo'); },
    thumbs(src) { $$('[data-thumb]').forEach((a) => { $('img', a).src = src[a.dataset.thumb]; }); },
});

// ─── Pages: the object you pick lights the room and comes with you ───
const views = [$('#home'), ...$$('.page')]; let now = null;
function route() {
    const id = decodeURIComponent(location.hash.slice(1)); if (byId[id]) { wanted = id; }
    const v = views.find((x) => x.id === (byId[id] ? 'books' : id)) || views[0], home = v === views[0], first = !now;
    if (v !== now) {
        const from = now, anchor = !home && objects.find((a) => a.hash === `#${v.id}`), back = from && home && objects.find((a) => a.hash === `#${from.id}`);
        const before = T.freeze(); if (anchor && from === views[0]) centre(anchor);
        views.forEach((x) => { x.hidden = x !== v; }); now = v; scrollTo({ top: 0, behavior: 'instant' });
        root.classList.toggle('at-home', home); root.classList.remove('hot'); if (!home) root.style.setProperty('--l', v.dataset.light); if (back) centre(back); if (home) setWord('Natalie Voo');
        $$('.dock a').forEach((a) => (a.hash === `#${v.id}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
        document.title = home ? 'Natalie Voo' : `${$('h1', v).textContent}, Natalie Voo`;
        dispatchEvent(new Event('resize')); T.go(v, before, first); if (!first) (back || $('h1', v)).focus({ preventScroll: true });
    }
    if (wanted) { shelf.show(wanted); wanted = null; requestAnimationFrame(() => $('#room').scrollIntoView({ behavior: still ? 'auto' : 'smooth' })); }
}
const centre = (a) => { const r = $('.spot', a).getBoundingClientRect(); root.style.setProperty('--x', `${r.left + r.width / 2}px`); root.style.setProperty('--y', `${r.top + r.height * .6}px`); };
addEventListener('hashchange', route);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && now !== views[0] && !document.documentElement.classList.contains('detail-on')) location.hash = '#home'; });
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw || now === views[0]) { rw = innerWidth; reword(); } });
const go = () => { reword(); route(); T.start(); };
Promise.race([document.fonts.load('800 80px Anybody', 'Natalie72'), new Promise((r) => setTimeout(r, 2500))]).then(go, go);
