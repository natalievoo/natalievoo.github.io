import stage from './stage.js'; import { year, myth } from './models.js'; import { C } from './kit.js';
export { C };
export const $ = (s) => document.querySelector(s), BOOKS = window.READING.books, byId = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
const el = (tag, text, a = {}) => Object.assign(document.createElement(tag), { textContent: text }, a);
const list = (a) => `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── Louder cloth for the shelf: each spine colour in the data has a bright twin ───
const LOUD = { '#3d8b7d': C.green, '#2a4a5c': C.cobalt, '#4a6b3a': C.lime, '#a44a5a': C.pink, '#1f2a30': '#2a1230', '#c79a5b': C.yellow, '#7fb3a3': C.sky, '#2f5d8c': C.cobalt, '#8c5a8c': C.lilac, '#5b5b7a': '#7b3bff', '#d98e5c': C.orange, '#b3362b': C.red };
BOOKS.forEach((b) => { b.spine = LOUD[b.spine] || b.spine; b.light = [C.lime, C.yellow, C.sky, C.lilac, C.orange].includes(b.spine); });
const shelf = window.Shelf();
export const toBook = (id) => { if (shelf.show(id)) $('#books').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };

// ─── N ───
export const stars = BOOKS.filter((b) => b.stars === 5).length, read = $('#numRead'), base = `Yellow means I gave it five stars. That’s ${stars} of ${BOOKS.length}.`;
$('#count').textContent = BOOKS.length;
export const say = (b) => read.replaceChildren(...(b ? [el('b', b.title), ` by ${b.author}${b.stars ? `, ${b.stars} out of 5` : ', not rated yet'}`] : [base])); say();
document.querySelectorAll('.months').forEach((m) => m.append(...'JFMAMJJASOND'.split('').map((c) => el('span', c))));
document.querySelectorAll('[data-l=year]').forEach((e) => e.addEventListener('click', () => e.dataset.book && matchMedia('(hover: hover)').matches && toBook(e.dataset.book)));

// ─── The two As ───
const posts = window.WRITING.posts.filter((p) => !p.sample), MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
document.querySelectorAll('[data-post]').forEach((s) => { const p = posts.find((x) => x.url.includes(s.dataset.post)), [y, m, d] = p.date.split('-').map(Number); s.querySelector('h2:not(.word)').textContent = p.title; s.querySelector('.blurb').textContent = p.blurb; s.querySelector('time').textContent = `${d} ${MON[m - 1]} ${y}`; s.querySelector('a').href = p.url; });

// ─── T ───
const MYTHS = ['stone-blind', 'atalanta', 'ithaca', 'house-of-odysseus', 'the-last-song-of-penelope', 'the-song-of-achilles', 'galatea', 'heracles-bow', 'mestra'].filter((id) => byId[id]);
$('#mythCount').textContent = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][MYTHS.length];
$('#mythRow').append(...MYTHS.map((id) => { const b = el('button', '', { type: 'button' }), s = el('span', ''); s.dataset.l = 'myth'; s.dataset.book = id; s.dataset.fit = '1.9,5.1'; b.append(s, el('b', byId[id].title), el('i', byId[id].author)); b.addEventListener('click', () => toBook(id)); return b; }));

// ─── I ───
const likes = window.ABOUT.likes.filter((l) => !['horses', 'water', 'being a Pisces', 'dancing', 'Greek myths', 'writing'].includes(l));
$('#likes').textContent = `You’ll also find me into ${list(likes)}.`;

// ─── Stages ───
export const start = (models) => { const build = { ...models, year: year(BOOKS, say), myth }; document.querySelectorAll('.has-gl').forEach((s) => stage(s, build)); };
window.ChickenGame.mount($('#cabinet'));

// ─── The name, kept as the way around ───
const tiles = [...document.querySelectorAll('.tiles a')], label = $('#here') || {};
const secs = tiles.map((a) => $(a.hash));
const where = () => { document.body.classList.toggle('past', scrollY > innerHeight * .7); let k = -1; secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= innerHeight * .4 && r.bottom > 0 && (k < 0 || r.top > secs[k].getBoundingClientRect().top)) k = i; }); tiles.forEach((a, i) => (i === k ? a.getAttribute('aria-current') || (a.setAttribute('aria-current', 'true'), a.parentElement.parentElement.scrollTo({ left: a.offsetLeft - 120, behavior: 'smooth' })) : a.removeAttribute('aria-current'))); label.textContent = k < 0 ? '' : tiles[k].title; };
addEventListener('scroll', where, { passive: true }); where();
const linked = () => { const id = decodeURIComponent(location.hash.slice(1)); if (byId[id]) toBook(id); }; linked(); addEventListener('hashchange', linked);
