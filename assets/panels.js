// The desk: one panel on screen at a time, picked from the dock. The address bar follows
// (#travel, #reading/book-one). Nothing stacks; a panel fades in over the last one.
(() => {
    const { esc, reduce } = SITE;
    const I = '#1e1a15';
    const ln = `fill="none" stroke="${I}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
    // Dock items: a small drawing on a pastel tile, and a lowercase label
    // Dock icons are 8×8 pixel drawings, 4px a pixel on a 32px tile
    const PAL = { R: '#b3362b', D: '#8f1f1a', W: '#fff', C: '#f4efe4', K: '#1e1a15', G: '#f2c14e', B: '#2f5d8c', E: '#3d8b7d', P: '#e8a33a', T: '#e9d6b0', N: '#c79a5b', Y: '#f6d55c', F: '#fbefdc', L: '#9ec2a0', O: '#6b6b6b' };
    const px = (rows) => `<g shape-rendering="crispEdges">${rows.map((r, y) => [...r].map((c, x) => (PAL[c] ? `<rect x="${x * 4}" y="${y * 4}" width="4.1" height="4.1" fill="${PAL[c]}"/>` : '')).join('')).join('')}</g>`;
    const APPS = [
        { id: 'about', label: 'about', tile: '#ffd9d3', icon: px(['RRRRRRRR', 'RRRRRRRR', 'RRCRRCRR', 'RRCRRCRR', 'RRRRRRRR', 'RCRRRRCR', 'RRCCCCRR', 'RRRRRRRR']) },
        { id: 'travel', label: 'travel', tile: '#c8d9f0', icon: px(['.DDDDDD.', '.DDDDDD.', '.DDGGDD.', '.DGDDGD.', '.DGDDGD.', '.DDGGDD.', '.DDDDDD.', '.DGGGGD.']) },
        { id: 'reading', label: 'reading', tile: '#f1e9d6', icon: px(['...RR...', 'BB.RR.EE', 'BB.RR.EE', 'BB.RR.EE', 'BB.RR.EE', 'BB.RR.EE', 'BB.RR.EE', 'NNNNNNNN']) },
        { id: 'writing', label: 'writing', tile: '#d9ebdd', icon: px(['WWWWWW..', 'WOOOWW.R', 'WWWWW.RR', 'WOOO.RRK', 'WWW.RRKW', 'WOO.KKWW', 'WWWWWWWW', 'WWWWWWWW']) },
        { id: 'projects', label: 'projects', tile: '#e2e2e0', icon: px(['KKKKKKKK', 'KRKGKKKK', 'WWWWWWWW', 'WWWWWWEW', 'WWWWWEEW', 'WWWEEWWW', 'WEEWWWWW', 'WWWWWWWW']) },
        { id: 'play', label: 'play', tile: '#f6e7b8', icon: px(['....RR..', '...WWWR.', '...WKWP.', '...WWW..', '.W.WWWW.', '.WWWWWW.', '..WWWW..', '...P.P..']) },
        { id: 'feed', label: 'feed', tile: '#eef3e6', icon: px(['.KKKKKK.', '.TTTTTT.', '.TTTTTT.', '.TRRRTT.', '.TRRRRT.', '.TTRTTT.', '.TTTTTTN', '.TTTTTT.']) },
        { id: 'stickers', label: 'stickers', tile: '#fff', icon: px(['YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYFF.', 'YYYYYF..', 'YYYYY...']) },
    ];
    const dock = document.querySelector('.dock-inner');
    dock.innerHTML = APPS.map((a) => `
        <button class="dock-item${a.id === 'stickers' ? ' tin-btn' : ''}" type="button" data-app="${a.id}" aria-label="${a.id === 'feed' ? 'Feed the koi: then click on the water' : a.label}" aria-current="false"${a.id === 'feed' ? ' aria-pressed="false"' : ''}>
            <span class="dock-icon" style="--tile:${a.tile}"><svg viewBox="0 0 32 32" aria-hidden="true">${a.icon}</svg></span>
            <span class="dock-label">${a.label}</span>
        </button>`).join('');
    dock.addEventListener('click', (e) => {
        const b = e.target.closest('[data-app]');
        if (!b || b.dataset.app === 'stickers') return; // the tin is handled in site.js
        if (b.dataset.app === 'feed') {
            const on = b.getAttribute('aria-pressed') !== 'true';
            b.setAttribute('aria-pressed', String(on));
            window.POND?.setFeeding(on);
            if (on && current !== 'welcome') show('welcome');
            return;
        }
        show(current === b.dataset.app ? 'welcome' : b.dataset.app);
    });

    // ─── Panels ───
    let current = 'welcome';
    const rendered = new Map(); // app -> last param rendered
    function show(id, param, push = true) {
        // Reading is its own page now: the bookshelf
        if (id === 'reading') { location.href = `books.html${param ? '#' + encodeURIComponent(param) : ''}`; return; }
        const panel = document.getElementById(`panel-${id}`);
        if (!panel) return;
        if (current !== id) {
            if (current !== 'welcome') APPS_RENDER[current]?.unmount?.();
            document.querySelectorAll('.panel.active').forEach((p) => p.classList.remove('active'));
            panel.classList.add('active');
            current = id;
        }
        if (id !== 'welcome' && APPS_RENDER[id] && (!rendered.has(id) || param !== undefined || rendered.get(id) !== undefined)) {
            APPS_RENDER[id].render(panel, param);
            rendered.set(id, param);
        }
        panel.scrollTop = 0;
        dock.querySelectorAll('[data-app]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.app === id)));
        if (push) {
            const h = id === 'welcome' ? '' : `#${id}${param ? '/' + encodeURIComponent(param) : ''}`;
            if (location.hash !== h) history.replaceState(null, '', h || location.pathname);
        }
    }
    function fromHash() {
        let [id, param] = location.hash.slice(1).split('/');
        if (id === 'life') id = 'about'; // life now lives on the about sheet
        show(id && document.getElementById(`panel-${id}`) ? id : 'welcome', param ? decodeURIComponent(param) : undefined, false);
    }
    addEventListener('hashchange', fromHash);
    document.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-go]');
        if (!a) return;
        e.preventDefault();
        show(a.dataset.go, a.dataset.param || undefined);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current !== 'welcome') show('welcome'); });

    // ─── Small truths in the corners ───
    const info = window.SITE_INFO;
    if (info) document.querySelector('[data-colophon]').innerHTML = `built with Claude &amp; fuelled by ${esc(info.fuel)}<br>last updated ${new Date(info.updated + 'T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }).toLowerCase()} ୨୧`;
    const sub = window.WRITING?.substack; if (sub) document.querySelector('[data-substack]').href = sub;
    // "hello" in each language, slowly, in the corner of the hero
    const hellos = (window.ABOUT?.languages || []).map((l) => l.hello).filter(Boolean);
    const hello = document.querySelector('[data-hello]');
    if (hello && hellos.length > 1 && !reduce) {
        let i = 0;
        setInterval(() => { hello.classList.add('out'); setTimeout(() => { i = (i + 1) % hellos.length; hello.textContent = `${hellos[i]},`; hello.classList.remove('out'); }, 300); }, 3600);
    }
    // The dock arrives once the name is written; the first time, one item bounces to say "press me"
    const ready = () => {
        fromHash();
        try { if (!sessionStorage.getItem('bounced')) { sessionStorage.setItem('bounced', '1'); setTimeout(() => { const b = dock.querySelector('[data-app="about"]'); b.classList.add('bouncing'); b.addEventListener('animationend', () => b.classList.remove('bouncing'), { once: true }); }, 3000); } } catch { /* fine */ }
    };
    if (document.body.classList.contains('named')) ready();
    else new MutationObserver((_, mo) => { if (document.body.classList.contains('named')) { mo.disconnect(); ready(); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    window.DESK = { show };
})();
