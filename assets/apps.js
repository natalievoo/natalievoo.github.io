// What each panel holds. Every app has render(panel, param); a few have unmount().
// Content comes from data/*.js. Entries marked sample: true show a small tag until replaced.
// Each section is a different object lifted off the shelf: a bookshelf, a passport, manuscript
// paper, a drafting board, a handscroll, a letter. The sheet() helper gives them the same frame.
window.APPS_RENDER = (() => {
    const { esc, stars, sample, date, tally, MONTHS, reduce } = SITE;
    const ZI = { about: '我', travel: '旅', reading: '读', writing: '写', projects: '作', life: '生', play: '玩' };
    const go = (app, param, label, cls = '', attrs = '') => `<a href="#${app}${param ? '/' + encodeURIComponent(param) : ''}" data-go="${app}" data-param="${esc(param || '')}" class="${cls}" ${attrs}>${label}</a>`;
    const tile = (name, body, cls = '', tag = 'div', attrs = '') => `<${tag} class="tile ${cls}" ${attrs}><div class="tile-bar"><span class="tile-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="tile-name">${esc(name)}</span><span></span></div><div class="tile-body">${body}</div></${tag}>`;
    // The sheet every section sits on: a seal mark, a title, one line of small facts, and a way out
    const sheet = (app, title, sub, body, cls = '') => `<div class="col sheet ${cls}">
        <header class="sheet-head"><span class="mark" aria-hidden="true">${ZI[app]}</span><div><h2>${title}</h2>${sub ? `<p class="sheet-sub">${sub}</p>` : ''}</div>${go('welcome', '', '×', 'sheet-x', 'aria-label="Back to the pond"')}</header>
        ${body}</div>`;
    const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    const shortDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toLowerCase();

    const RECORD = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#26201f"/><g fill="none" stroke="#f4efe4" stroke-width=".6" opacity=".22"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="33"/><circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="23"/></g><path d="M18 36 A35 35 0 0 1 36 18" stroke="#f4efe4" stroke-width="1.6" opacity=".3" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="15" fill="#b3362b"/><text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-family="Ma Shan Zheng, KaiTi, serif" font-size="13" fill="#f4efe4">乐</text><circle cx="50" cy="50" r="1.6" fill="#f4efe4"/></svg>`;
    // Life, so far: the second half of the About sheet
    const lifeBody = () => {
            const L = window.LIFE || {}, M = L.music || {};
            const tl = (L.timeline || []).slice().sort((a, b) => a.year - b.year);
            // Progress is a brush stroke: as long as the share of the goal done
            const brush = (s) => { if (!s.goal) return ''; const p = Math.max(0, Math.min(100, (s.value / s.goal) * 100)); return `<svg class="brush" viewBox="0 0 200 16" preserveAspectRatio="none" role="img" aria-label="${Math.round(p)}% of ${s.goal}"><path class="bt" d="M4 8 H196"/>${p > 0 ? `<path class="bi" d="M4 8 H196" pathLength="100" style="stroke-dasharray:${p.toFixed(1)} 100"/>` : ''}</svg>`; };
            return `<div class="life-part"><h3>Life, so far</h3>
                <div class="handscroll" tabindex="0" aria-label="Timeline, scrolls sideways"><div class="track">${tl.map((m, i) => `<div class="ev ${i % 2 ? 'below' : 'above'}"><div class="ev-mid"><i></i><span>${esc(m.year)}</span></div><div class="ev-body"><b>${esc(m.title)}</b>${m.place ? `<span class="pl">${esc(m.place)}</span>` : ''}${sample(m)}<p>${esc(m.text)}${/chicken/i.test(m.text) ? ` ${go('play', undefined, 'play it →')}` : ''}</p></div></div>`).join('')}</div></div>
                <h3>2026 in numbers <span class="dated">${L.statsUpdated ? date(L.statsUpdated) : ''}</span></h3>
                <div class="numbers">${(L.stats2026 || []).map((s) => `<div class="num"><span class="lbl">${esc(s.label)}${s.goal ? ` · of ${s.goal}` : ''}${sample(s)}</span><b>${Number(s.value).toLocaleString('en-GB')}${s.unit ? `<small>${esc(s.unit)}</small>` : ''}</b>${brush(s)}</div>`).join('')}</div>
                <div class="life-two">
                    <section><h3>to do</h3><ul class="todo">${(L.goals || []).map((g) => `<li class="${g.done ? 'done' : ''}"><span>${esc(g.text)}</span>${sample(g)}</li>`).join('')}</ul></section>
                    <section><h3>music</h3><div class="music"><div class="record">${RECORD}</div><div class="music-notes"><p><span class="k">I play</span>${(M.instruments || []).map(esc).join(', ')}${sample(M)}</p><p><span class="k">I dance</span>${(M.dance || []).map(esc).join(', ')}</p><p><a href="${esc(M.spotify || '#')}" rel="noopener">my spotify ↗</a></p></div></div></section>
                </div></div>`;
    };

    // ─── about: a letter, with notes in the margin ───
    const about = {
        render(root) {
            const A = window.ABOUT || {};
            const edit = A.edit ? `<span class="edit"><s>${esc(A.edit.before)}</s><ins>${esc(A.edit.after)}</ins></span>` : '';
            const stampDate = (i) => { const d = new Date(SITE_INFO?.updated || Date.now()); d.setMonth(d.getMonth() - i * 3); return `${String(d.getDate()).padStart(2, '0')} ${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getFullYear()).slice(2)}`; };
            const prints = (A.prints || []).slice(0, 3).map((p, i) => `<figure class="dprint" style="--tilt:${[3, -2.5, 2][i % 3]}deg"><div class="img">${p.image ? `<img src="${esc(p.image)}" alt="">` : 'photo'}<span class="stamp-date" aria-hidden="true">${stampDate(i)}</span></div><figcaption class="cap">${esc(p.caption)}${sample(p)}</figcaption></figure>`).join('');
            root.innerHTML = sheet('about', 'About me', `natalie voo · 邬欣汝 · ${esc(window.SITE_INFO?.place || '')}`, `<div class="letter">
                <div class="letter-main">
                    <div class="bio">${(A.bio || []).map((p) => `<p>${esc(p.text).replace('{edit}', edit)}${sample(p)}</p>`).join('')}</div>
                    <p class="likes"><span class="k">likes</span>${(A.likes || []).map(esc).join(' · ')}</p>
                    <div class="secret" id="secret" tabindex="0" role="button" aria-label="A secret. Hold to read it.">
                        <span class="k">a secret <small>hold to read</small></span>
                        <p class="ink"><span class="cipher" aria-hidden="true"></span><span class="plain">${esc(A.secret || '')}${A.secretSample ? ' <span class="sample">sample</span>' : ''}</span></p>
                    </div>
                    ${lifeBody()}
                </div>
                <aside class="margin">
                    <div class="prints-row">${prints}</div>
                    <section><h4 class="k">languages</h4><ul class="langs">${(A.languages || []).map((l) => `<li><span class="hello">${esc(l.hello)}</span><b>${esc(l.name)}</b><span class="strokes" role="img" aria-label="${l.level} out of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= l.level ? '' : 'off'}"></i>`).join('')}</span>${l.note || l.sample ? `<span class="note">${esc(l.note || '')}${sample(l)}</span>` : ''}</li>`).join('')}</ul></section>
                    <section><h4 class="k">now</h4><ul class="now-list">${(A.now || []).map((n) => `<li><b>${esc(n.label)}</b> ${esc(n.text)}${sample(n)}</li>`).join('')}</ul><p class="dated">${window.SITE_INFO ? date(SITE_INFO.updated) : ''}</p></section>
                </aside></div>`);
            // The secret is written in ink that only shows while you hold the paper down
            const box = root.querySelector('#secret'), cipher = box.querySelector('.cipher');
            const secret = A.secret || '', POOL = 'αβγδεζηθικλμνξοπρστυφχψω马水鱼山风月花书雨光';
            const scramble = () => { cipher.textContent = [...secret].map((ch) => (/\s/.test(ch) ? ch : POOL[(Math.random() * POOL.length) | 0])).join(''); };
            scramble();
            if (!reduce) { const t = setInterval(() => { if (!document.contains(box)) return clearInterval(t); if (!box.classList.contains('wet')) scramble(); }, 170); }
            let dry;
            const hold = () => { clearTimeout(dry); box.classList.add('wet'); };
            const release = () => { clearTimeout(dry); dry = setTimeout(() => box.classList.remove('wet'), 1800); };
            box.addEventListener('pointerdown', (e) => { e.preventDefault(); hold(); });
            for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) box.addEventListener(ev, release);
            box.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(); } });
            box.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
        },
    };

    // ─── travel: an open passport ───
    const SHAPES = ['10px', '50%', '4px', '30px 6px'];
    const loadScript = (u) => new Promise((res, rej) => { if (document.querySelector(`script[src="${u}"]`)) return res(); const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.append(s); });
    const stampInner = (c) => `<span class="native">${esc(c.native)}</span><span class="name">${esc(c.name)}</span><span class="meta">first ${esc(c.firstVisit)} · ${c.visits}×</span>${tally(c.visits)}${sample(c)}`;
    const travel = {
        render(root, param) {
            const all = (window.TRAVEL || []).slice().sort((a, b) => a.name.localeCompare(b.name));
            if (param) return this.country(root, all, param);
            const visits = all.reduce((n, c) => n + (c.visits || 0), 0);
            const regions = new Set(all.map((c) => c.region)).size;
            const stamps = all.slice().sort((a, b) => b.visits - a.visits).map((c, i) => go('travel', c.id, stampInner(c), 'stamp', `style="--shape:${SHAPES[i % SHAPES.length]};--tilt:${((hash(c.id) % 9) - 4)}deg"`)).join('');
            root.innerHTML = sheet('travel', 'Stamps', `${all.length} countries · ${visits} visits · ${regions} continents · counted the way my family counts, 正, one stroke a visit`, `<div class="passport">
                <div class="page page-l"><p class="page-head"><span>where I've been</span><span>去过的地方</span></p><div class="map"><p class="quiet">sketching the map…</p></div></div>
                <div class="page page-r"><p class="page-head"><span>visas</span><span>签证</span></p><div class="stamps">${stamps}</div></div>
            </div>`, 'col-wide');
            this.map(root.querySelector('.map'), all);
        },
        async map(box, places) {
            try {
                await loadScript('https://cdn.jsdelivr.net/npm/d3-array@3.2.4/dist/d3-array.min.js');
                await loadScript('https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/dist/d3-geo.min.js');
                await loadScript('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js');
                const world = await (await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json')).json();
                if (!document.contains(box)) return;
                const key = (c) => (c.mapName || c.name).replace(/^The /, '');
                const visited = new Map(places.map((c) => [key(c), c]));
                const W = 960, H = 470;
                const countries = topojson.feature(world, world.objects.countries).features.filter((f) => f.properties.name !== 'Antarctica');
                const projection = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: 'FeatureCollection', features: countries });
                const path = d3.geoPath(projection);
                const order = places.filter((c) => countries.some((f) => f.properties.name === key(c))).sort((a, b) => a.firstVisit - b.firstVisit);
                const centre = (c) => projection(d3.geoCentroid(countries.find((f) => f.properties.name === key(c))));
                box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="World map, ${visited.size} countries marked">
                    <defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="5" height="5" fill="#b3362b1a"/><line x1="0" y1="0" x2="0" y2="5" stroke="#b3362b" stroke-width="1.4" opacity=".7"/></pattern></defs>
                    <path class="graticule" d="${path(d3.geoGraticule10())}"/>
                    <g>${countries.map((f) => { const c = visited.get(f.properties.name); return c ? `<a href="#travel/${encodeURIComponent(c.id)}" data-go="travel" data-param="${esc(c.id)}" aria-label="${esc(c.name)}"><path class="land visited" data-name="${esc(c.name)} · ${c.visits}×" d="${path(f)}"/></a>` : `<path class="land" d="${path(f)}"/>`; }).join('')}</g>
                    <g>${order.slice(1).map((c, i) => { const [x1, y1] = centre(order[i]), [x2, y2] = centre(c); return `<path class="trail" d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.25} ${x2} ${y2}"/>`; }).join('')}${order.map((c) => { const [x, y] = centre(c); return `<circle class="pin" cx="${x}" cy="${y}" r="3"/>`; }).join('')}</g>
                </svg><span class="map-tip" hidden></span>`;
                const tip = box.querySelector('.map-tip');
                box.addEventListener('pointermove', (e) => { const el = e.target.closest('.visited'); if (!el) { tip.hidden = true; return; } const r = box.getBoundingClientRect(); tip.textContent = el.dataset.name; tip.style.left = `${e.clientX - r.left}px`; tip.style.top = `${e.clientY - r.top}px`; tip.hidden = false; });
                box.addEventListener('pointerleave', () => { tip.hidden = true; });
            } catch { box.innerHTML = '<p class="quiet">the map needs an internet connection to draw the world.</p>'; }
        },
        country(root, all, id) {
            const i = all.findIndex((c) => c.id === id);
            if (i < 0) { root.innerHTML = sheet('travel', 'Not stamped yet.', '', go('travel', '', '← all countries', 'back')); return; }
            const c = all[i], prev = all[(i - 1 + all.length) % all.length], next = all[(i + 1) % all.length];
            root.innerHTML = sheet('travel', `${esc(c.name)}${sample(c)}`, esc(c.line), `<div class="passport">
                <div class="page page-l">
                    ${go('travel', '', '← all countries', 'back')}
                    <div class="stamp big" style="--shape:${SHAPES[i % SHAPES.length]};--tilt:-2deg">${stampInner(c)}</div>
                    <p class="page-head"><span>highlights</span><span>${esc(c.native)}</span></p>
                    <div class="prints">${(c.highlights || []).map((h, k) => `<article class="print" style="--tilt:${k % 2 ? 1.2 : -1.2}deg"><div class="photo">${h.image ? `<img src="${esc(h.image)}" alt="">` : 'photo goes here'}</div><h4>${esc(h.title)}</h4><p>${esc(h.text)}</p></article>`).join('') || '<p class="quiet">No highlights yet.</p>'}</div>
                </div>
                <div class="page page-r">
                    <p class="page-head"><span>where to eat</span><span>吃什么</span></p>
                    <ul class="index">${(c.restaurants || []).map((r) => `<li class="dish"><span><span class="t">${esc(r.name)}</span> <span class="m">${esc(r.city)}</span><br><span class="d">${esc(r.note)}</span></span>${stars(r.stars || 0)}<span class="where">order: ${esc(r.dish)}</span></li>`).join('') || '<li class="quiet">No restaurants yet.</li>'}</ul>
                    <nav class="row-links">${go('travel', prev.id, `← ${esc(prev.name)}`, 'back')}${go('travel', next.id, `${esc(next.name)} →`, 'back')}</nav>
                </div>
            </div>`, 'col-wide');
        },
    };

    // ─── reading: the reading room. One lit scene: pine walls, a window up high, a ledge of covers, floating shelves, a stove, a chair, a notebook ───
    // The stove: a black wood-burner on a slate plate, flames behind the glass, a flue to the ceiling, logs beside it
    const FIRE = `<svg class="fire" viewBox="0 0 420 340" aria-hidden="true">
        <defs><radialGradient id="glow" cx=".5" cy=".85" r=".65"><stop offset="0" stop-color="#ffb347" stop-opacity=".9"/><stop offset=".5" stop-color="#ff7a1a" stop-opacity=".3"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2725"/><stop offset=".5" stop-color="#1a1816"/><stop offset="1" stop-color="#2e2b28"/></linearGradient></defs>
        <rect x="236" y="0" width="34" height="96" fill="url(#steel)"/><rect x="230" y="92" width="46" height="8" rx="2" fill="#2a2725"/>
        <rect x="100" y="300" width="300" height="12" rx="2" fill="#4a4846"/><rect x="100" y="310" width="300" height="4" fill="#2f2d2b"/>
        <path d="M146 284 v18 M274 284 v18" stroke="#1c1a18" stroke-width="10" stroke-linecap="round"/>
        <rect x="124" y="98" width="172" height="190" rx="10" fill="url(#steel)"/><rect x="124" y="98" width="172" height="190" rx="10" fill="none" stroke="#3a3734" stroke-width="1.5"/>
        <rect x="146" y="122" width="128" height="124" rx="6" fill="#0a0807"/>
        <ellipse class="fire-glow" cx="210" cy="240" rx="80" ry="60" fill="url(#glow)"/>
        <g class="logs" stroke="#2a1a10" stroke-width="1"><rect x="158" y="222" width="104" height="14" rx="7" fill="#5a3a22" transform="rotate(-5 210 229)"/><rect x="164" y="230" width="94" height="14" rx="7" fill="#6b4529" transform="rotate(5 211 237)"/></g>
        <g class="flames">
            <path class="f1" d="M210 238 C 178 206 186 172 204 142 C 206 168 226 176 220 196 C 238 182 248 212 230 238 Z" fill="#ff8a2a"/>
            <path class="f2" d="M212 238 C 192 214 198 190 208 174 C 212 190 226 194 222 206 C 232 198 236 222 224 238 Z" fill="#ffc45c"/>
            <path class="f3" d="M184 238 C 172 222 176 208 186 198 C 188 212 198 212 196 222 C 202 216 206 230 198 238 Z" fill="#ff9d3a"/>
            <path class="f4" d="M240 238 C 232 226 236 214 244 206 C 244 218 254 218 251 227 C 256 222 258 232 252 238 Z" fill="#ffd27a"/>
        </g>
        <rect x="146" y="122" width="128" height="124" rx="6" fill="none" stroke="#3a3734" stroke-width="2"/><rect x="150" y="126" width="120" height="116" rx="4" fill="#ffffff0a"/>
        <rect x="278" y="176" width="6" height="30" rx="3" fill="#8a8580"/>
        <g fill="#c9a06a" stroke="#5a3a22" stroke-width="1.2"><circle cx="338" cy="286" r="12"/><circle cx="364" cy="286" r="12"/><circle cx="351" cy="264" r="12"/><circle cx="338" cy="286" r="5" fill="#8a5e33"/><circle cx="364" cy="286" r="5" fill="#8a5e33"/><circle cx="351" cy="264" r="5" fill="#8a5e33"/></g>
    </svg>`;
    // The window onto a Lapland night: aurora, snow, a moon, a hill
    const WINDOW = `<div class="window" aria-hidden="true"><div class="sky"><span class="aurora"></span><span class="aurora two"></span><span class="moon"></span>${Array.from({ length: 26 }, (_, i) => `<i class="flake" style="left:${(i * 37) % 100}%;animation-delay:-${(i * 1.7) % 9}s;animation-duration:${7 + (i % 4) * 1.5}s;transform:scale(${.6 + (i % 3) * .3})"></i>`).join('')}<span class="hill"></span></div><span class="bar v"></span></div><div class="sill"></div>`;
    // A round wool armchair on oak legs, a plaid thrown over one side
    const CHAIR = `<svg class="chair" viewBox="0 0 260 230" aria-hidden="true">
        <defs><linearGradient id="wool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ddd6ca"/><stop offset="1" stop-color="#bfb5a4"/></linearGradient><linearGradient id="wool2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfc6b7"/><stop offset="1" stop-color="#a99d8a"/></linearGradient></defs>
        <path d="M34 126 V96 a96 70 0 0 1 192 0 v30 Z" fill="url(#wool)"/>
        <path d="M34 126 h192 v44 a14 14 0 0 1 -14 14 H48 a14 14 0 0 1 -14 -14 Z" fill="url(#wool2)"/>
        <path d="M52 128 h156 v26 a8 8 0 0 1 -8 8 H60 a8 8 0 0 1 -8 -8 Z" fill="#e6dfd3"/>
        <path d="M60 184 l-10 40 M200 184 l10 40 M86 184 l-4 40 M174 184 l4 40" stroke="#a97a4b" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M176 74 c24 6 40 26 44 52 l-6 52 c-14 -8 -30 -8 -46 -2 c10 -30 10 -70 8 -102 Z" fill="#b3362b"/>
        <path d="M181 84 l34 10 M179 100 l38 10 M177 116 l40 10 M175 132 l40 12 M173 150 l38 12" stroke="#f4efe4" stroke-width="1.4" opacity=".55"/>
        <path d="M186 78 l-4 98 M198 82 l-2 96 M210 90 l-2 88" stroke="#f4efe4" stroke-width="1.4" opacity=".4"/>
    </svg>`;
    // A Dala horse, the one Swedish thing every cottage has, in her red
    const DALA = `<svg class="dala" viewBox="0 0 120 110" aria-hidden="true"><path d="M20 104 l6 -44 c-8 -2 -12 -10 -10 -20 c2 -10 10 -14 18 -14 l34 2 c8 0 14 -4 18 -10 l8 -12 c6 2 8 8 10 16 c4 2 6 6 4 12 l-4 10 l-2 16 l6 44 h-12 l-8 -40 h-28 l-6 40 h-12 l0 -38 h-6 l-6 38 Z" fill="#b3362b"/><path d="M38 60 c10 -4 24 -6 34 -4" fill="none" stroke="#f4efe4" stroke-width="2.2" stroke-linecap="round"/><path d="M44 48 c6 -6 14 -8 22 -6 M70 44 c4 -2 8 -2 12 0" fill="none" stroke="#3f6b4a" stroke-width="2" stroke-linecap="round"/><path d="M56 70 c6 6 8 12 6 18 M72 68 c4 6 6 12 4 18" fill="none" stroke="#f4efe4" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><circle cx="92" cy="22" r="2" fill="#1e1a15"/><path d="M98 10 l6 -8 M90 8 l2 -8" stroke="#b3362b" stroke-width="5" stroke-linecap="round"/></svg>`;
    // A row of cross-stitched hearts for the sampler on the wall
    const HEARTS = (() => { const rows = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']; const heart = (c) => `<svg viewBox="0 0 7 6" shape-rendering="crispEdges">${rows.map((r, y) => [...r].map((ch, x) => (ch === 'X' ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>` : '')).join('')).join('')}</svg>`; return Array.from({ length: 9 }, (_, i) => heart(i % 2 ? '#3f6b4a' : '#b3362b')).join(''); })();
    const paras = (t) => String(t || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
    const reading = {
        render(root, param) {
            const R = window.READING || { books: [] };
            const NOTES = Object.fromEntries((window.READING_NOTES || []).map((n) => [n.id, n]));
            if (param) return this.spread(root, R, NOTES, param);
            const books = R.books.slice();
            const byId = Object.fromEntries(books.map((b) => [b.id, b]));
            const favs = books.filter((b) => b.favourite);
            const years = [...new Set(books.map((b) => b.year))].sort((a, b) => b - a);
            const now = new Date();
            const avg = (arr) => (arr.length ? (arr.reduce((n, b) => n + (b.stars || 0), 0) / arr.length).toFixed(1) : '–');
            const opens = (b) => !!(b.longReview || NOTES[b.id]);
            // Spines are sized so a whole year shares one shelf; heights vary with the rating and the title
            const spine = (b, w) => {
                const h = Math.round(104 + (b.stars || 3) * 7 + (hash(b.title) % 18));
                const wi = Math.max(20, w - 2 + (hash(b.title) % 5));
                const lean = w >= 34 && hash(b.author + b.title) % 6 === 0 ? -3 : 0;
                const tag = b.top ? `<span class="sp-tag top">№${b.top}</span>` : `<span class="sp-tag${b.pick ? ' pick' : ''}">${MONTHS[(b.month || 1) - 1].slice(0, 3).toLowerCase()}</span>`;
                const inner = `<span class="sp-title">${esc(b.title)}</span><span class="sp-author">${esc(b.author)}</span>${tag}`;
                const attrs = `style="--h:${h}px;--w:${wi}px;--c:${esc(b.spine || '#4a4a4a')};--lean:${lean}deg" data-book="${esc(b.id)}"`;
                const cls = `spine${w < 30 ? ' slim' : ''}`;
                return opens(b) ? go('reading', b.id, inner, cls, attrs) : `<div class="${cls}" ${attrs} tabindex="0">${inner}</div>`;
            };
            // One shelf a year when the spines can still be read; on a narrow screen a year wraps onto more shelves
            const pad = (lo, share, hi) => Math.max(lo, Math.min(hi, innerWidth * share));
            const avail = Math.min(1120, innerWidth - 2 * pad(16, .05, 48)) - 2 * pad(18, .03, 40) - 2 * 18 - 40;
            const layout = (list) => {
                const n = list.length, gap = 3;
                let w = Math.floor((avail - gap * (n - 1)) / n);
                if (w >= 22) return { w: Math.min(40, w), rows: [list] };
                w = 26; const per = Math.max(1, Math.floor((avail + gap) / (w + gap))); const rows = [];
                for (let i = 0; i < n; i += per) rows.push(list.slice(i, i + per));
                return { w, rows };
            };
            const shelf = (list, label, note) => { if (!list.length) return ''; const { w, rows } = layout(list); return rows.map((row, i, all) => `<div class="shelf${i < all.length - 1 ? ' cont' : ''}"><div class="books">${row.map((b) => spine(b, w)).join('')}</div><div class="plates">${i === 0 ? `<span class="plate brass">${label}</span>` : '<span></span>'}${i === all.length - 1 ? `<span class="plate r">${note}</span>` : ''}</div></div>`).join(''); };
            const yearNote = (inY) => { const bits = [`${inY.length} ${inY.length === 1 ? 'book' : 'books'}`, `★ ${avg(inY)}`]; if (inY.some((b) => b.top)) bits.push('top five in gold'); else if (inY.some((b) => b.pick)) bits.push('a red tag a month'); return bits.join(' · '); };
            // A small cover, used on the ledge, the floating shelf and in the notebook
            const cov = (b) => `<span class="cov" style="--c:${esc(b.spine || '#4a4a4a')}">${b.cover ? `<img src="${esc(b.cover)}" alt="" loading="lazy">` : `<b>${esc(b.title)}</b>`}</span>`;
            const slot = (b, label, cls = '', style = '') => (opens(b) ? go('reading', b.id, `${cov(b)}<span class="slot-m">${label}</span>`, `slot ${cls}`, `data-book="${esc(b.id)}" ${style}`)
                : `<div class="slot ${cls}" data-book="${esc(b.id)}" tabindex="0" ${style}>${cov(b)}<span class="slot-m">${label}</span></div>`);
            // The five: number one large with the note beside it, two to five in a row beneath
            const noteOf = (b) => (NOTES[b.id] ? paras(NOTES[b.id].text.split(/\n\s*\n/)[0]) : '');
            const fives = years.filter((y) => books.some((b) => b.year === y && b.top)).map((y) => { const five = books.filter((b) => b.year === y && b.top).sort((a, b) => a.top - b.top); const [one, ...rest] = five; return `<section class="five-sec">
                <h3>The five of ${y}<span class="dated">the ones I'd press into your hands</span></h3>
                <div class="one">${slot(one, `№1`, 'big')}<div class="one-meta"><b>${esc(one.title)}</b><span class="m">${esc(one.author)}${one.stars ? ` · ${stars(one.stars)}` : ''}</span>${noteOf(one) || '<p class="quiet">a few words to come</p>'}</div></div>
                <div class="rest">${rest.map((b) => `<div class="rest-item">${slot(b, `№${b.top}`)}<b>${esc(b.title)}</b><span class="m">${esc(b.author)}</span>${noteOf(b)}</div>`).join('')}</div>
            </section>`; }).join('');
            // A book a month: a calendar of covers, the months to come left faint
            const calendars = years.filter((y) => books.some((b) => b.year === y && b.pick)).map((y) => `<section class="cal-sec"><h3>${y}, a book a month<span class="dated">the one I'd keep from each month</span></h3>
                <div class="calendar">${MONTHS.map((m, i) => { const b = books.find((x) => x.year === y && x.month === i + 1 && x.pick); const future = y > now.getFullYear() || (y === now.getFullYear() && i > now.getMonth()); return b ? slot(b, m.toLowerCase(), 'cal') : `<div class="slot cal empty${future ? ' future' : ''}"><span class="cov"></span><span class="slot-m">${m.toLowerCase()}</span></div>`; }).join('')}</div></section>`).join('');
            // The notebook on the table: what I thought
            const notes = (window.READING_NOTES || []).map((n) => ({ n, b: byId[n.id] })).filter((x) => x.b);
            const notebook = `<div class="notebook"><p class="nb-head">what I thought</p>${notes.length ? notes.map(({ n, b }) => `<article class="thought">${slot(b, `${MONTHS[(b.month || 1) - 1].slice(0, 3).toLowerCase()} ${b.year}`)}<div><b>${esc(b.title)}</b><span class="m">${esc(b.author)}${b.stars ? ` · ${stars(b.stars)}` : ''}</span>${paras(n.text)}${sample(n)}</div></article>`).join('') : '<p class="quiet">Nothing written down yet.</p>'}</div>`;
            root.innerHTML = `<div class="col col-wide room">
                <div class="light vignette" aria-hidden="true"></div><div class="light cool" aria-hidden="true"></div><div class="light warm" aria-hidden="true"></div>
                <header class="lodge-head">
                    <div class="sampler-hang"><svg class="nail" viewBox="0 0 380 56" aria-hidden="true"><circle cx="190" cy="6" r="3.5" fill="#3a2412"/><path d="M190 6 L28 56 M190 6 L352 56" stroke="#6b4a2a" stroke-width="1.4"/></svg>
                        <div class="sampler"><span class="stitch-row" aria-hidden="true">${HEARTS}</span><span class="sampler-zi" aria-hidden="true">读</span><h2>the reading room</h2><p class="stitched">${books.length} books · ${years[years.length - 1]} to ${years[0]}</p><span class="stitch-row" aria-hidden="true">${HEARTS}</span><span class="initials" aria-hidden="true">n.v.</span></div>
                        <a class="wood-tag" href="${esc(R.goodreads || '#')}" rel="noopener">goodreads ↗</a>
                    </div>
                    <div class="window-wrap">${WINDOW}</div>
                    ${go('welcome', '', '×', 'sheet-x', 'aria-label="Back to the pond"')}
                </header>
                ${fives}${calendars}
                <h3 class="shelf-head">On the shelf<span class="dated">everything, a year a shelf</span></h3>
                <div class="shelves">${shelf(favs, 'the ones I keep', `${favs.length} favourites`)}${years.map((y) => { const inY = books.filter((b) => b.year === y).sort((a, b) => a.month - b.month || (b.top || 9) - (a.top || 9)); return shelf(inY, String(y), yearNote(inY)); }).join('')}</div>
                <div class="profile-grid">
                    <div class="stove-corner">${FIRE}</div>
                    <div class="notes-col">${notebook}<span class="filename">thoughts.txt</span></div>
                </div>
                <div class="bookcard" hidden></div></div>`;
            // Re-lay the shelves when the window changes width
            if (!reading.resizing) { reading.resizing = true; let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (root.classList.contains('active') && root.querySelector('.shelves')) reading.render(root); }, 200); }); }
            const col = root.querySelector('.col'), card = col.querySelector('.bookcard');
            // A library card follows the pointer over a spine or a cover
            const place = (x, y) => { const w = 250, h = card.offsetHeight; card.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, x + 16))}px`; card.style.top = `${y + 18 + h > innerHeight ? y - h - 12 : y + 18}px`; };
            const badge = (b) => (b.top ? `<span class="m">№${b.top} of ${b.year}</span>` : b.pick ? `<span class="m">book of the month</span>` : '');
            const fill = (id, x, y) => { const b = byId[id]; if (!b) return; card.dataset.for = id; card.innerHTML = `${b.cover ? `<img class="thumb" src="${esc(b.cover)}" alt="" loading="lazy">` : ''}<div><b>${esc(b.title)}</b><span class="m">${esc(b.author)} · ${MONTHS[(b.month || 1) - 1].toLowerCase()} ${b.year}</span>${b.stars ? stars(b.stars) : '<span class="m">not rated</span>'}${badge(b)}${b.review ? `<p>${esc(b.review)}</p>` : ''}${opens(b) ? '<span class="m">click to open it</span>' : ''}${sample(b)}</div>`; card.hidden = false; place(x, y); };
            col.addEventListener('pointermove', (e) => { const s = e.target.closest('[data-book]'); if (!s || s.closest('.notebook')) { card.hidden = true; return; } if (card.hidden || card.dataset.for !== s.dataset.book) fill(s.dataset.book, e.clientX, e.clientY); else place(e.clientX, e.clientY); });
            col.addEventListener('pointerleave', () => { card.hidden = true; });
            col.querySelectorAll('.spine, .calendar [data-book], .five-sec [data-book]').forEach((s) => { s.addEventListener('focus', () => { const r = s.getBoundingClientRect(); fill(s.dataset.book, r.left, r.bottom); }); s.addEventListener('blur', () => { card.hidden = true; }); });
        },
        spread(root, R, NOTES, id) {
            const b = R.books.find((x) => x.id === id);
            if (!b) { root.innerHTML = sheet('reading', 'Not on the shelf.', '', go('reading', '', '← the reading room', 'back'), 'room'); return; }
            const note = NOTES[b.id];
            const text = b.longReview || note?.text || b.review || '';
            root.innerHTML = sheet('reading', `${esc(b.title)}${sample(b)}`, `${esc(b.author)} · finished ${MONTHS[(b.month || 1) - 1].toLowerCase()} ${b.year}${b.top ? ` · №${b.top} of ${b.year}` : b.pick ? ' · book of the month' : ''}`, `${go('reading', '', '← the reading room', 'back')}
                <div class="spread">
                    <div class="pg pg-l"><div class="cover-big" style="--c:${esc(b.spine || '#4a4a4a')}">${b.cover ? `<img src="${esc(b.cover)}" alt="">` : `<b>${esc(b.title)}</b><small>${esc(b.author)}</small>`}</div><p class="meta">${b.stars ? stars(b.stars) : ''}</p></div>
                    <div class="pg pg-r"><div class="body">${paras(text) || '<p class="quiet">No thoughts written down yet.</p>'}${note ? sample(note) : ''}</div></div>
                </div>`, 'room');
        },
    };

    // ─── writing: manuscript paper, 稿纸 ───
    const writing = {
        render(root) {
            const W = window.WRITING || { posts: [] };
            const posts = W.posts.slice().sort((a, b) => b.date.localeCompare(a.date));
            root.innerHTML = sheet('writing', 'Things I wrote down', `${posts.length} ${posts.length === 1 ? 'piece' : 'pieces'} · essays and notes · they live on <a href="${esc(W.substack || '#')}" rel="noopener">substack ↗</a>`, `<div class="gaozhi">
                <ol class="posts">${posts.map((p) => `<li><span class="pdate">${esc(shortDate(p.date))}</span><div><a class="ptitle" href="${esc(p.url)}" rel="noopener">${esc(p.title)}<span class="arrow">↗</span></a>${sample(p)}<p class="pblurb">${esc(p.blurb)}</p></div></li>`).join('') || '<li class="quiet">nothing yet.</li>'}</ol>
                <p class="gz-foot"><span>20 × 20 = 400</span><span>邬欣汝 · 稿纸</span></p>
            </div>`);
        },
    };

    // ─── projects: a drafting board, the first sketch on tracing paper over what it became ───
    const STATUS = { live: ['成', 'shipped'], building: ['工', 'building'], idea: ['念', 'an idea'] };
    const seal = (p) => { const [zi, word] = STATUS[p.status] || ['作', p.status]; return `<span class="st st-${esc(p.status)}" title="${esc(word)}" aria-label="${esc(word)}">${zi}</span>`; };
    const faceFinal = (p) => (p.final ? `<img src="${esc(p.final)}" alt="${esc(p.title)}">` : `<span class="inkmark" aria-hidden="true">${esc(p.zi || '作')}</span>`);
    const faceSketch = (p) => (p.sketch ? `<img src="${esc(p.sketch)}" alt="First sketch of ${esc(p.title)}">` : `<span class="pencil" aria-hidden="true">${esc(p.zi || '作')}</span>`);
    const projLink = (p) => (p.link ? (/^https?:/.test(p.link) ? `<a href="${esc(p.link)}" rel="noopener">${esc(p.linkLabel || 'open it')} ↗</a>` : go(p.link.split('/')[0], undefined, `${esc(p.linkLabel || 'open it')} →`)) : '');
    const projects = {
        render(root, param) {
            const P = window.PROJECTS || [];
            const sel = P.find((p) => p.id === param) || P[0];
            const board = (p) => (!p ? '' : `<div class="board-face" tabindex="0" aria-label="${esc(p.title)}: the first sketch on tracing paper over what it became. Hover or press to lift the paper.">
                    <div class="final">${faceFinal(p)}</div>
                    <div class="trace">${faceSketch(p)}<span class="trace-note">first sketch</span></div>
                    <i class="tape tl"></i><i class="tape tr"></i>
                    <span class="lift-hint">lift the tracing paper</span></div>
                <div class="board-meta"><p class="k">${seal(p)} ${esc((STATUS[p.status] || [])[1] || p.status)} · ${esc(p.year)}</p><h3>${esc(p.title)}${sample(p)}</h3><p class="line">${esc(p.line)}</p>${projLink(p) ? `<p>${projLink(p)}</p>` : ''}
                    <div class="write-up">${(p.sections || []).map((s) => `<section><h4>${esc(s.heading)}</h4><p>${esc(s.text)}</p></section>`).join('')}</div></div>`);
            root.innerHTML = sheet('projects', 'Things I\'ve made', `${P.length} things · data tools, small experiments and a game`, `<div class="bench">
                <ol class="plist">${P.map((p, i) => `<li>${go('projects', p.id, `<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${esc(p.title)}</span>${seal(p)}<span class="y">${esc(p.year)}</span>`, p === sel ? 'on' : '', `data-id="${esc(p.id)}"`)}</li>`).join('')}</ol>
                <div class="board" id="board">${board(sel)}</div>
            </div>`, 'col-wide');
            // Passing over a row shows it on the board; clicking keeps it there
            const col = root.querySelector('.col'), list = col.querySelector('.plist'), bd = col.querySelector('#board');
            let t;
            const show = (id) => { const p = P.find((x) => x.id === id); if (p && bd.dataset.showing !== id) { bd.dataset.showing = id; bd.innerHTML = board(p); } };
            list.addEventListener('pointerover', (e) => { const a = e.target.closest('a[data-id]'); if (!a || matchMedia('(hover: none)').matches) return; clearTimeout(t); t = setTimeout(() => show(a.dataset.id), 70); });
            list.addEventListener('pointerleave', () => { clearTimeout(t); if (sel) show(sel.id); });
            bd.addEventListener('click', (e) => { const f = e.target.closest('.board-face'); if (f) f.classList.toggle('lifted'); });
            bd.addEventListener('keydown', (e) => { const f = e.target.closest('.board-face'); if (f && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); f.classList.toggle('lifted'); } });
        },
    };

    // ─── life: a handscroll, the year in brush strokes, a to-do list, a record ───
    // ─── play ───
    const play = {
        render(root) {
            root.innerHTML = sheet('play', 'Chasing chickens', 'a courtyard in the village · 45 seconds · arrow keys or <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> to run, or hold your finger where you want to go', `<div class="play-wrap">
                <p class="story">When I was little, in my village in China, I spent whole afternoons chasing the chickens round the courtyard. I never caught a single one. Your turn.</p>
                ${tile('courtyard.game', `<div class="hud" aria-live="polite"><span>caught <b id="score">0</b></span><span>time <b id="time">45</b></span></div>
                    <div id="stage"><canvas id="game" width="200" height="125" tabindex="0" aria-label="The courtyard. Use the arrow keys, or hold where you want to run."></canvas><div id="bubbles" aria-hidden="true"></div></div>
                    <div class="overlay" id="intro"><span class="zh" aria-hidden="true">抓鸡</span><h3>catch the chickens</h3><p>45 seconds. They run faster than you, but they tire. Corner them by the well or the haystack.</p><button class="press" id="start" type="button">start</button></div>
                    <div class="overlay" id="over" hidden><h3>time's up</h3><span class="big" id="final">0</span><p>chickens caught. <span id="verdict"></span></p><p>your best: <b id="best">0</b> · six-year-old me: <b>0</b></p><button class="press" id="again" type="button">again</button></div>`, 'game-tile')}
            </div>`, 'play-col');
            window.ChickenGame?.mount(root.querySelector('.game-tile .tile-body'));
        },
        unmount() { window.ChickenGame?.unmount(); },
    };

    return { about, travel, reading, writing, projects, play };
})();
