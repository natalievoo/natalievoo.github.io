// The shelf: every book on one endless plank, the one in front turned to show its cover.
// Carried over from the old books.html; it now lives inside the page and lights the room with the book's colour.
window.Shelf = () => {
    const R = window.READING || { books: [] };
    const NOTES = Object.fromEntries((window.READING_NOTES || []).map((n) => [n.id, n]));
    const BOOKS = R.books.slice().sort((a, b) => a.year - b.year || (a.month || 0) - (b.month || 0) || (a.top || 9) - (b.top || 9));
    const N = BOOKS.length;
    if (!N) return;
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    const stars = (n) => (n ? `${n} out of 5` : '');
    const surname = (a) => String(a).split(/\s+/).pop();
    const smooth = (x) => x * x * (3 - 2 * x);
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (id) => document.getElementById(id);

    const years = [...new Set(BOOKS.map((b) => b.year))];
    $('dGo').href = R.goodreads || 'https://www.goodreads.com';

    // ─── Geometry, from the real --H ───
    let H, ws, d, gap, W, VH;
    const room = $('room'), stage = $('stage'), shelf = $('shelf');
    const measure = () => {
        const p = document.createElement('div');
        p.style.cssText = 'position:absolute;visibility:hidden;height:var(--H)';
        shelf.appendChild(p); H = p.getBoundingClientRect().height; p.remove();
        ws = H * 0.15; d = H * 0.66; gap = H * 0.03; W = shelf.clientWidth; VH = innerHeight;
        stage.style.setProperty('--ws', `${ws}px`); stage.style.setProperty('--d', `${d}px`);
        tapes.forEach(layoutTape);
    };

    // ─── The books: copies so the wrap always happens off-screen ───
    const COPIES = Math.max(1, Math.ceil(40 / N));
    const L = N * COPIES;
    const tapes = [];
    for (let v = 0; v < L; v++) {
        const i = v % N, b = BOOKS[i];
        const el = document.createElement('div');
        el.className = 'tape';
        const tag = b.top ? `<span class="n gold">№${b.top}</span>` : `<span class="n">${MONTHS[(b.month || 1) - 1].slice(0, 3)}</span>`;
        el.innerHTML = `<div class="face sp k${hash(b.title) % 3}${b.light ? ' lt' : ''}" style="--c:${esc(b.spine || '#4a4a4a')}">${b.cover ? '<span class="pic"></span>' : ''}<span class="t">${esc(b.title)}</span><span class="a">${esc(surname(b.author))}</span>${tag}</div>`
            + `<div class="face cv${b.light ? ' lt' : ''}" style="--c:${esc(b.spine || '#4a4a4a')}">${b.cover ? '' : `<b>${esc(b.title)}</b>`}</div>`;
        const t = { v, i, el, sp: el.firstChild, cv: el.lastChild, h: 0.86 + (hash(b.title) % 15) / 100, lift: 0, liftT: 0 };
        stage.appendChild(el); tapes.push(t);
    }
    function layoutTape(t) {
        const h = H * t.h;
        t.sp.style.cssText += `;height:${h}px;top:${-h / 2}px;left:${-ws / 2}px;transform:translateZ(${d / 2}px)`;
        t.cv.style.cssText += `;height:${h}px;top:${-h / 2}px;left:${-d / 2}px;transform:rotateY(90deg) translateZ(${ws / 2}px)`;
    }
    // Covers are only fetched as their books come near.
    // Each book takes its height from its own cover, so no cover is ever cropped. A cover that won't load shows its title.
    const RATIO = {}, NATW = {};
    const asked = new Set();
    const fetchCover = (i) => {
        const b = BOOKS[i]; if (asked.has(i) || !b.cover) return; asked.add(i);
        const img = new Image();
        img.onload = () => {
            RATIO[b.id] = img.naturalHeight / img.naturalWidth; NATW[b.id] = img.naturalWidth;
            const h = Math.min(1.05, Math.max(0.78, 0.66 * RATIO[b.id]));
            tapes.filter((t) => t.i === i).forEach((t) => { t.h = h; layoutTape(t); t.cv.style.backgroundImage = t.sp.querySelector('.pic').style.backgroundImage = `url("${b.cover}")`; });
        };
        img.onerror = () => {
            tapes.filter((t) => t.i === i).forEach((t) => {
                t.cv.style.backgroundImage = 'none'; t.cv.innerHTML = `<b>${esc(b.title)}</b>`;
                t.sp.querySelector('.pic')?.remove();
            });
            b.cover = '';
        };
        img.src = b.cover;
    };

    // ─── Year tabs ───
    const tabs = $('tabs'), ind = $('ind');
    const tabBtns = [...years.map((y) => [String(y), y])].map(([label, y]) => {
        const bt = document.createElement('button'); bt.textContent = label; bt.dataset.y = y;
        bt.addEventListener('click', () => { const i = y < 0 ? 0 : BOOKS.findIndex((b) => b.year === y); goTo(i); });
        tabs.appendChild(bt); return bt;
    });
    const setTab = (y) => tabBtns.forEach((bt) => { const on = +bt.dataset.y === y; bt.classList.toggle('on', on); if (on) { ind.style.width = `${bt.offsetWidth}px`; ind.style.transform = `translateX(${bt.offsetLeft}px)`; } });

    // ─── State ───
    const start = Math.max(0, BOOKS.findIndex((b) => b.id === 'babel'));  // the book of 2025, with neighbours both sides
    let s = start + N * Math.floor(COPIES / 2), T = s, hover = -1, active = -1;
    let mx = innerWidth / 2, my = innerHeight / 2, tiltX = 0, tiltY = 0, inView = false, onCover = false, isOpen = false, dragging = false;
    const mod = (a, n) => ((a % n) + n) % n;
    const rel = (v) => mod(v - s + L / 2, L) - L / 2;
    const B = (r) => (Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5);
    const F = (r) => r * (ws + gap) + (d - ws + 1.6 * gap) * B(r);
    const goTo = (i) => { const cur = mod(Math.round(T), N); let diff = mod(i - cur, N); if (diff > N / 2) diff -= N; T = Math.round(T) + diff; };

    // Which book is under the pointer, from the same positions the loop draws (3D hit-testing is unreliable)
    const shelfMid = () => shelf.getBoundingClientRect().top + shelf.offsetHeight / 2;
    function tapeAt(x, y) {
        if (Math.abs(y - shelfMid()) > 0.55 * H) return null;
        let best = null, bd = Infinity;
        for (const t of tapes) {
            if (!t.vis) continue;
            const r = rel(t.v), o = smooth(Math.max(0, 1 - Math.abs(r)));
            const half = (ws + (d - ws) * o) / 2 + gap / 2, dist = Math.abs(F(r) - (x - W / 2));
            if (dist <= half && dist < bd) { bd = dist; best = t; }
        }
        return best;
    }
    shelf.addEventListener('click', (e) => {
        if (suppress) { suppress = false; return; }
        if (isOpen) return;
        const t = tapeAt(e.clientX, e.clientY); if (!t) return;
        const r = rel(t.v);
        if (Math.abs(r) < 0.5) openDetail(); else T = Math.round(T + r);
    });

    // ─── Caption: each line slides through its mask ───
    function swap(mask, html, dir) {
        if (RM) { mask.innerHTML = `<span>${html}</span>`; return; }
        const nu = document.createElement('span'); nu.innerHTML = html;
        mask.querySelectorAll('span:not(.out)').forEach((old) => {
            old.classList.add('out');
            const from = getComputedStyle(old).transform;
            old.animate([{ transform: from === 'none' ? 'translateY(0)' : from }, { transform: `translateY(${-dir * 105}%)` }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }).onfinish = () => old.remove();
        });
        mask.appendChild(nu);
        nu.animate([{ transform: `translateY(${dir * 105}%)` }, { transform: 'translateY(0)' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
    }
    const when = (b) => [`${MONTHS[(b.month || 1) - 1]} ${b.year}`, stars(b.stars), b.top ? `number ${b.top} of ${b.year}` : b.pick ? 'book of the month' : ''].filter(Boolean).join(', ');
    function setActive(i, dir) {
        active = i; const b = BOOKS[i];
        swap($('cTitle'), esc(b.title), dir); swap($('cWho'), esc(b.author), dir); swap($('cWhen'), esc(when(b)), dir);
        setTab(b.year);
        room.style.setProperty('--room', b.spine || '#2a4a5c');
    }

    // ─── Inputs ───
    $('prev').onclick = () => { if (!isOpen) T = Math.round(T) - 1; };
    $('next').onclick = () => { if (!isOpen) T = Math.round(T) + 1; };
    $('play').onclick = () => openDetail();
    $('close').onclick = () => closeDetail();
    addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) closeDetail();
        if (isOpen || !inView || e.target.closest?.('input, textarea, canvas, .seg')) return;
        if (e.key === 'ArrowLeft') T = Math.round(T) - 1;
        if (e.key === 'ArrowRight') T = Math.round(T) + 1;
    });
    let wheelT;
    // Sideways scrolling moves the shelf; up and down still scrolls the page
    shelf.addEventListener('wheel', (e) => {
        if (isOpen || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault();
        T += e.deltaX / (ws + gap) * 0.5;
        clearTimeout(wheelT); wheelT = setTimeout(() => { T = Math.round(T); }, 160);
    }, { passive: false });
    let downX = 0, T0 = 0, lx = 0, lt = 0, speed = 0, down = false, suppress = false;
    shelf.addEventListener('pointerdown', (e) => { if (isOpen) return; down = true; dragging = false; downX = lx = e.clientX; lt = e.timeStamp; speed = 0; T0 = T; });
    addEventListener('pointermove', (e) => {
        mx = e.clientX; my = e.clientY;
        if (!down) return;
        const dx = e.clientX - downX;
        if (!dragging && Math.abs(dx) > 5) dragging = true;
        if (dragging) { T = T0 - dx / (ws + gap); if (e.timeStamp > lt) speed = speed * .6 + (e.clientX - lx) / (e.timeStamp - lt) * .4; lx = e.clientX; lt = e.timeStamp; }
    });
    const letGo = (e) => { if (dragging) { const flick = e.timeStamp - lt < 90 ? speed * 170 / (ws + gap) : 0; T = Math.round(T - Math.max(-9, Math.min(9, flick))); suppress = true; setTimeout(() => { suppress = false; }, 0); } down = false; dragging = false; if (e.pointerType !== 'mouse') { mx = innerWidth / 2; my = -1e4; } };
    addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);

    // ─── One loop drives everything ───
    const play = $('play');
    let last = performance.now();
    function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const k = RM ? 1e3 : dragging ? 18 : 5.2;
        s += (T - s) * (1 - Math.exp(-k * dt));
        if (Math.abs(T - s) < 1e-4) s = T;
        if (Math.abs(s) > L * 4) { const sh = Math.round(s / L) * L; s -= sh; T -= sh; }
        const a = mod(Math.round(s), N);
        if (a !== active) setActive(a, Math.sign(T - s) || 1);

        const shelfCy = shelfMid();
        const ht = isOpen ? null : tapeAt(mx, my); hover = ht ? ht.v : -1;
        onCover = !isOpen && Math.abs(mx - W / 2) < 0.55 * d && Math.abs(my - shelfCy) < 0.55 * H && Math.abs(T - s) < 0.3;
        const tyT = onCover ? (mx - W / 2) / (0.55 * d) * 9 : (mx - W / 2) / W * 5;
        const txT = onCover ? -(my - shelfCy) / (H / 2) * 6 : 0;
        const e7 = 1 - Math.exp(-7 * dt);
        tiltY += (tyT - tiltY) * e7; tiltX += (txT - tiltX) * e7;

        const e12 = RM ? 1 : 1 - Math.exp(-12 * dt);
        for (const t of tapes) {
            const r = rel(t.v), x = F(r);
            if (Math.abs(x) < W / 2 + 3 * d) fetchCover(t.i);
            if (Math.abs(x) > W / 2 + 1.5 * d) { if (t.vis !== false) { t.el.style.visibility = 'hidden'; t.vis = false; } continue; }
            if (t.vis !== true) { t.el.style.visibility = ''; t.vis = true; }
            t.liftT = hover === t.v && Math.abs(r) > 0.5 && !isOpen ? 1 : 0;
            t.lift += (t.liftT - t.lift) * e12;
            const o = smooth(Math.max(0, 1 - Math.abs(r)));
            const base = (H - H * t.h) / 2;  // every book stands on the plank
            const y = base * (1 - o) - o * 0.025 * H - t.lift * 0.045 * H;
            t.el.style.transform = `translate3d(${x}px,${y}px,${o * 0.2 * H}px) rotateZ(${-3.5 * o}deg) rotateX(${tiltX * o}deg) rotateY(${-90 * o + tiltY * o}deg)`;
            t.el.style.zIndex = Math.round(100 - Math.abs(r) * 4);
            t.sp.style.setProperty('--shade', (o * 0.55).toFixed(3));
            t.cv.style.setProperty('--shade', ((1 - o) * 0.5).toFixed(3));
        }

        const ps = isOpen ? 0 : smooth(Math.max(0, 1 - Math.abs(T - s) * 3));
        play.style.left = `${W / 2 - 0.5 * d - 6}px`; play.style.top = `${shelf.offsetTop + shelf.offsetHeight / 2 + 0.36 * H}px`;
        play.style.transform = `scale(${ps})`;

        shelf.style.cursor = hover >= 0 ? 'pointer' : 'grab';
        if (inView) requestAnimationFrame(frame);
    }

    // ─── Opening a book: a sheet of paper grows out of the cover, the cover bleeds in as ink ───
    const detail = $('detail');
    const setGround = (b) => detail.style.setProperty('--room', b.spine || '#2a4a5c');
    const BLOTS = [[150, 330, 0], [340, 600, 120], [250, 120, 220], [90, 760, 300], [400, 250, 360], [260, 860, 420], [230, 470, 180]].map(([x, y, dl]) => [x * 400 / 474, y * 600 / 900, dl]);
    const blots = $('blots');
    blots.innerHTML = BLOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0" fill="#fff"/>`).join('');
    const circles = [...blots.children];
    const coverEl = () => tapes.filter((t) => t.vis).sort((a, b) => Math.abs(rel(a.v)) - Math.abs(rel(b.v)))[0].cv;
    const insetOf = (r) => `inset(${r.top}px ${W - r.right}px ${VH - r.bottom}px ${r.left}px round 3px)`;
    let inkRaf;
    function openDetail() {
        if (isOpen) return;
        T = Math.round(T); s = T;
        const b = BOOKS[mod(Math.round(s), N)], note = NOTES[b.id];
        $('dWho').textContent = b.author;
        $('dTitle').textContent = b.title;
        $('dMeta').textContent = when(b);
        const text = b.longReview || (note && !note.sample ? note.text : '') || b.review || '';  // placeholders never show
        $('dNote').innerHTML = text ? String(text).split(/\n\s*\n/).filter(Boolean).map((p, i, all) => `<p>${esc(p)}</p>`).join('') : '';
        $('pBg').setAttribute('fill', b.spine || '#4a4a4a');
        const ph = Math.round(400 * (RATIO[b.id] || 1.5));
        $('pSvg').setAttribute('viewBox', `0 0 400 ${ph}`);
        ['pBg', 'pImg', 'pClipRect'].forEach((id) => $(id).setAttribute('height', ph));
        const poster = document.querySelector('.poster');
        poster.style.aspectRatio = `400 / ${ph}`;
        // A small cover is shown no bigger than it stays sharp (Goodreads only has ~260px for some books)
        poster.style.maxHeight = NATW[b.id] ? `${Math.round(NATW[b.id] * 1.5 * (RATIO[b.id] || 1.5))}px` : '';
        detail.classList.toggle('bare', !b.cover); detail.classList.toggle('lt', !!b.light);
        b.cover ? $('pImg').setAttribute('href', b.cover) : $('pImg').removeAttribute('href');
        circles.forEach((c) => c.setAttribute('r', 0));
        const rect = coverEl().getBoundingClientRect(); W = document.documentElement.clientWidth; VH = innerHeight;
        isOpen = true; document.documentElement.classList.add('detail-on'); setGround(b);
        detail.getAnimations().forEach((an) => an.cancel());
        detail.style.visibility = 'visible';
        detail.style.transformOrigin = `${(rect.left + rect.right) / 2}px ${(rect.top + rect.bottom) / 2}px`;
        const dur = RM ? 1 : 1050;
        detail.animate([{ clipPath: insetOf(rect), transform: 'rotate(-3.5deg)' }, { clipPath: 'inset(0 0 0 0 round 0)', transform: 'rotate(0)' }], { duration: dur, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both' });
        detail.querySelectorAll('.copy .mask > *').forEach((el, i) => el.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: RM ? 1 : 900, delay: RM ? 0 : 620 + i * 75, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }));
        const t0 = performance.now() + (RM ? -5000 : 520);
        cancelAnimationFrame(inkRaf);
        const ink = (now) => {
            circles.forEach((c, i) => { const p = Math.min(1, Math.max(0, (now - t0 - BLOTS[i][2]) / 1250)); c.setAttribute('r', 720 * (1 - (1 - p) ** 3)); });
            if (now - t0 < 2400) inkRaf = requestAnimationFrame(ink);
        };
        inkRaf = requestAnimationFrame(ink);
        $('close').focus({ preventScroll: true });
    }
    function closeDetail() {
        if (!isOpen) return;
        const rect = coverEl().getBoundingClientRect();
        const an = detail.animate([{ clipPath: 'inset(0 0 0 0 round 0)', transform: 'rotate(0)' }, { clipPath: insetOf(rect), transform: 'rotate(-3.5deg)' }], { duration: RM ? 1 : 850, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both' });
        an.onfinish = () => { detail.style.visibility = 'hidden'; detail.getAnimations().forEach((x) => x.cancel()); detail.querySelectorAll('.copy .mask > *').forEach((el) => el.getAnimations().forEach((x) => x.cancel())); isOpen = false; document.documentElement.classList.remove('detail-on'); $('play').focus({ preventScroll: true }); };
    }

    addEventListener('resize', () => { measure(); setTab(BOOKS[mod(Math.round(s), N)].year); });
    measure();
    new IntersectionObserver(([e]) => { const was = inView; inView = e.isIntersecting; if (inView && !was) { last = performance.now(); requestAnimationFrame(frame); } }).observe(shelf);
    document.fonts?.ready.then(() => setTab(BOOKS[mod(Math.round(s), N)].year));
    return { show: (id) => { const i = BOOKS.findIndex((b) => b.id === id); if (i >= 0) goTo(i); return i >= 0; } };
};
