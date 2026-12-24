// Chasing chickens: a courtyard in the village, a girl, and chickens that will not be caught.
// The world takes the shape of the window, so it always fills it. Everything is drawn in flat colour with one clean line round it.
window.ChickenGame = { mount({ canvas, still, on }) {
    const ctx = canvas.getContext('2d'), INK = '#2a2140', LINE = .55, ROUND = 45, TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a);
    let W = 200, H = 125, k = 4, vw = 0, vh = 0, mode = 'off'; // off, demo (on the console's screen), ready, play, over
    let yard, stones, girl, flock, feathers = [], puffs = [], words = [], caught = 0, left = ROUND, keys = {}, target = null, last = 0, clock = 0, ground = document.createElement('canvas');

    // ─── Drawing tools ───
    let c = ctx; const pen = (w = LINE, s = INK) => { c.lineWidth = w; c.strokeStyle = s; c.lineJoin = c.lineCap = 'round'; };
    const shape = (fill, f, w = LINE, s = INK) => { c.beginPath(); f(c); if (fill) { c.fillStyle = fill; c.fill(); } if (w) { pen(w, s); c.stroke(); } };
    const box = (fill, x, y, w, h, r = 0, lw, s) => shape(fill, (q) => q.roundRect(x, y, w, h, r), lw, s), oval = (fill, x, y, a, b, lw, s) => shape(fill, (q) => q.ellipse(x, y, a, b, 0, 0, TAU), lw, s), path = (d) => new Path2D(d);
    const solid = (fill, p, lw = LINE) => { c.fillStyle = fill; c.fill(p); if (lw) { pen(lw); c.stroke(p); } };
    const shade = (x, y, w) => oval('rgba(222, 160, 48, .5)', x, y + .3, w, w * .34, 0);

    // ─── The house and the ground, drawn once for each window size ───
    function layout() {
        const a = vw / vh; W = Math.max(104, Math.min(250, Math.sqrt(25000 * a))); H = W / a;
        yard = { x0: 5, x1: W - 5, y0: 52, y1: H - 5 }; const d = H - 52, tall = W < 150;
        stones = [{ kind: 'well', x: Math.max(24, W * .17), y: 52 + d * (tall ? .5 : .5), r: 12 }, { kind: 'hay', x: W - Math.max(24, W * .16), y: 52 + d * (tall ? .72 : .36), r: 13 }];
    }
    function paint() {
        ground.width = canvas.width; ground.height = canvas.height; c = ground.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); const m = W / 2, small = W < 150;
        c.fillStyle = '#ffeaa6'; c.fillRect(0, 0, W, H);
        for (let y = 52, i = 0; y < H; y += 13, i++) { shape(null, (q) => { q.moveTo(0, y); q.lineTo(W, y); for (let x = (i % 2 ? 0 : 13) + m % 26 - 26; x < W; x += 26) { q.moveTo(x, y); q.lineTo(x, y + 13); } }, .5, '#f5cf72'); }
        box('#fffaf0', -2, 10, W + 4, 38); c.fillStyle = '#f6e4d0'; c.fillRect(-2, 16, W + 4, 3); box('#f2c9a5', -2, 46, W + 4, 6);
        const ww = small ? 19 : 26; for (const x of [W * .19, W * .81]) { const X = x - ww / 2 - (small ? (x < m ? 3 : -3) : 0); box('#ff6a55', X, 23, ww, 17, 1); box('#fff3c9', X + 2, 25, ww - 4, 13, .5, .4); shape(null, (q) => { for (let i = 1; i < 5; i++) { q.moveTo(X + 2 + (ww - 4) * i / 5, 25); q.lineTo(X + 2 + (ww - 4) * i / 5, 38); } for (const y of [29.300, 33.700]) { q.moveTo(X + 2, y); q.lineTo(X + ww - 2, y); } }, .4); }
        box('#ffd35c', m - 17, 17, 34, 4.5, .6); for (const s of [-1, 1]) { box('#ff6a55', m + s * 15 - 2, 22, 4, 23.500, .4); for (let i = 0; i < 4; i++) oval('#ffd35c', m + s * 15, 25.5 + i * 5.500, .9, .9, 0); }
        box('#e8432f', m - 11, 21.5, 11, 25); box('#e8432f', m, 21.5, 11, 25); for (const s of [-1, 1]) { box(null, m + s * 5.5 - 3.700, 38, 7.4, 6.500, .4, .35); oval('#ffd35c', m + s * 1.6, 36, .8, .8, .35); }
        c.save(); c.translate(m, 29.5); c.rotate(Math.PI / 4); box('#ffd35c', -4.2, -4.2, 8.4, 8.4, .3); c.rotate(-Math.PI / 4 + Math.PI); c.fillStyle = '#e8432f'; c.font = '900 6.4px "Noto Serif SC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('福', 0, .2); c.restore(); // luck, hung upside down
        c.fillStyle = '#2fae94'; c.fillRect(-2, -2, W + 4, 12); for (let x = m % 8 - 8; x < W + 8; x += 8) { shape('#46c7ab', (q) => { q.moveTo(x, -2); q.lineTo(x, 11); q.arc(x + 4, 11, 4, Math.PI, 0, true); q.lineTo(x + 8, -2); }); } box('#2fae94', -2, -3, W + 4, 6);
        for (const s of [-1, 1]) { const x = m + s * (small ? 24 : 29); shape(null, (q) => { q.moveTo(x, 14); q.lineTo(x, 19); q.moveTo(x, 29); q.lineTo(x, 34); }); oval('#ff5442', x, 24, 4.4, 4.8); shape(null, (q) => { q.ellipse(x, 24, 1.7, 4.8, 0, 0, TAU); }, .35); box('#ffd35c', x - 2, 18.300, 4, 1.6, .4); box('#ffd35c', x - 2, 28.100, 4, 1.6, .4); }
        const bx = W - 27, by = H - 19; if (W > 130) { box('#c98a5e', bx, by, 22, 14, 1.5); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = bx + 3.7 + i * 4.9, y = by + 5.500 + j * 5.500; shape('#5cc46a', (q) => { q.moveTo(x, y + 1.200); q.quadraticCurveTo(x - 3, y - .5, x - 1.700, y - 2.700); q.quadraticCurveTo(x, y - 1.500, x, y + 1.200); q.quadraticCurveTo(x, y - 1.500, x + 1.700, y - 2.700); q.quadraticCurveTo(x + 3, y - .5, x, y + 1.200); }, .35); } }
        for (const [u, v] of [[.08, .95], [.36, .1], [.6, .9], [.47, .6], [.93, .62], [.3, .82]]) { const x = u * W, y = 54 + v * (H - 58); shape(null, (q) => { q.moveTo(x, y); q.quadraticCurveTo(x - .4, y - 2, x - 1.800, y - 2.600); q.moveTo(x, y); q.lineTo(x + .1, y - 3.400); q.moveTo(x, y); q.quadraticCurveTo(x + .5, y - 2, x + 2, y - 2.400); }, .6, '#4fb45e'); }
        c = ctx;
    }
    const things = {
        well(s) { const { x, y } = s; shade(x, y + 6, 14); shape('#c98a5e', (q) => { q.rect(x - 11, y - 16, 2.200, 21); q.rect(x + 8.800, y - 16, 2.200, 21); }); box('#dfe3ee', x - 10, y - 2, 20, 9, 4); oval('#f3f5fa', x, y - 2, 10, 4.6); oval('#4bb4ea', x, y - 1.700, 7, 2.900); shape(null, (q) => { q.moveTo(x - 3, y + 3.2); q.lineTo(x - 3, y + 6.500); q.moveTo(x + 4, y + 3); q.lineTo(x + 4, y + 6.300); }, .4); shape(null, (q) => { q.moveTo(x, y - 15); q.lineTo(x, y - 9); }, .5); box('#e8a26b', x - 2.200, y - 9, 4.400, 4.400, .8); shape('#ff6a55', (q) => { q.moveTo(x - 14, y - 15); q.lineTo(x, y - 22); q.lineTo(x + 14, y - 15); q.closePath(); }); },
        hay(s) { const { x, y } = s; shade(x, y + 7, 16); shape('#ffc22e', (q) => { q.moveTo(x - 14, y + 7); q.bezierCurveTo(x - 15, y - 4, x - 8, y - 14, x, y - 15); q.bezierCurveTo(x + 8, y - 14, x + 15, y - 4, x + 14, y + 7); q.quadraticCurveTo(x, y + 10, x - 14, y + 7); }); shape(null, (q) => { for (const [a, b, e, f] of [[-6, -4, -8, 3], [0, -9, 0, -2], [6, -3, 8, 4], [-1, 2, -2, 7], [4, -10, 5, -7], [-5, -10, -6, -8]]) { q.moveTo(x + a, y + b); q.lineTo(x + e, y + f); } }, .45, '#c9820e'); },
    };

    // ─── Who lives here ───
    const HEN = path('M-5.4-8.6C-3.6-7.2-1.6-7 .4-7.4 1.2-8.2 1.2-9.6 1.600-10.400 2.200-12 4.600-12 5-10.300 5.300-8.600 4.800-7.400 4.600-6 4.200-3.400 2-2.200-.6-2.200-3.600-2.200-5.600-4.400-5.400-8.600Z'), WING = path('M-3.400-6C-3.200-3.600 .2-2.800 1.800-5.200 .4-6.400-1.600-6.600-3.400-6Z'), COMB = path('M1.900-10.900C1.200-12.400 2.300-13 2.900-12.200 3-13.500 4.300-13.500 4.300-12.200 5.200-12.600 5.600-11.400 4.600-10.600Z'), BEAK = path('M4.900-10.300 7-9.500 4.900-8.900Z');
    const LOOK = { hen: ['#ffffff', '#e6ebfa'], brown: ['#f09a5b', '#d47c3e'] };
    function bird(b) {
        const flee = b.state === 'flee' && Math.hypot(b.vx, b.vy) > 15, go = Math.hypot(b.vx, b.vy) > 2, up = b.hop > 0 ? Math.sin((1 - b.hop / .35) * Math.PI) * 5 : 0, f = b.face === 'r' ? 1 : -1, st = go ? Math.sin(b.t * (flee ? 34 : 15)) * 1.4 : 0, chick = b.kind === 'chick'; shade(b.x, b.y, chick ? 2.800 : 4.800);
        c.save(); c.translate(b.x, b.y - up); c.scale(f, 1); if (chick) {
            shape(null, (q) => { q.moveTo(-.7, -1.5); q.lineTo(-.7 + st * .5, 0); q.moveTo(.7, -1.5); q.lineTo(.7 - st * .5, 0); }, .5, '#e07b12'); c.rotate(b.state === 'peck' && b.t * 4 % 2 < 1 ? .5 : 0); shape('#ffd93b', (q) => { q.moveTo(-3, -4.200); q.quadraticCurveTo(-1.200, -3.900, -.5, -5); q.arc(1.300, -4.900, 1.900, Math.PI, .5); q.bezierCurveTo(2.600, -1.300, -2.400, -.2, -3, -4.200); }, .45); solid('#ff9226', path('M3.100-5.400 4.500-4.800 3.100-4.300Z'), .35); oval(INK, 1.900, -5.400, .35, .4, 0);
        } else {
            shape(null, (q) => { for (const [x, s] of [[-.9, st], [1.200, -st]]) { q.moveTo(x, -2.500); q.lineTo(x + s, 0); q.lineTo(x + s + 1.100, 0); } }, .55, '#e07b12'); c.translate(0, -3); c.rotate(b.state === 'peck' && b.t * 4 % 2 < 1 ? .62 : flee ? -.12 : 0); c.translate(0, 3); const [body, wing] = LOOK[b.kind];
            solid('#ff4b3e', COMB); solid('#ffa02e', BEAK); solid(body, HEN); oval('#ff4b3e', 5, -8.100, .65, 1, .35); oval(INK, 3.800, -10.200, .42, .5, 0); c.save(); if (flee) { c.translate(-.6, -5.800); c.rotate(-.5 - Math.abs(Math.sin(b.t * 24)) * .9); c.translate(.6, 5.800); } solid(wing, WING, .45); c.restore();
        } c.restore();
    }
    function kid() {
        const v = Math.hypot(girl.vx, girl.vy) > 6, s = v ? Math.sin(girl.t * 17) : 0, f = girl.face === 'r' ? 1 : -1; shade(girl.x, girl.y, 5.200); c.save(); c.translate(girl.x, girl.y - Math.abs(s) * .9); c.scale(f, 1);
        const limb = (col, w, a, b, x, y) => { shape(null, (q) => { q.moveTo(a, b); q.lineTo(x, y); }, w + LINE * 2, INK); shape(null, (q) => { q.moveTo(a, b); q.lineTo(x, y); }, w, col); };
        limb('#ffd0a8', 1.500, -2.400, -8.500, -3.800 - s * 1.600, -5.700); for (const [x, q] of [[-1.500, s], [1.500, -s]]) { limb('#3f6fe0', 2, x, -4.200, x + q * 2, -1.100 - Math.max(0, q) * .8); oval('#ffffff', x + q * 2 + .5, -.6 - Math.max(0, q) * .9, 1.500, .85, .45); }
        shape('#ff4b3e', (q) => { q.moveTo(-2.500, -9.800); q.quadraticCurveTo(0, -10.600, 2.500, -9.800); q.lineTo(3.300, -4.100); q.quadraticCurveTo(0, -3.200, -3.300, -4.100); q.closePath(); }); limb('#ff4b3e', 1.600, 2, -8.700, 3.600 + s * 1.800, -6.200); oval('#ffd0a8', 3.900 + s * 1.900, -5.700, .8, .8, .4);
        shape(INK, (q) => { q.moveTo(-4.600, -10.300); q.bezierCurveTo(-6, -18.500, 5.300, -19.300, 4.700, -11); q.lineTo(3, -10); q.lineTo(-3, -9.900); q.closePath(); }); shape('#ffd9b8', (q) => { q.moveTo(-1.900, -13.700); q.quadraticCurveTo(1.500, -13.400, 3.800, -14.300); q.bezierCurveTo(4.600, -10.300, 2.500, -9.500, .9, -9.500); q.bezierCurveTo(-.9, -9.500, -2.300, -10.900, -1.900, -13.700); }, .4); oval(INK, .5, -12.200, .4, .6, 0); oval(INK, 2.900, -12.300, .4, .6, 0); oval('#ff9d94', -.5, -11, .7, .45, 0); shape(null, (q) => q.arc(1.900, -11.300, .7, .3, 2.500), .35); c.restore();
    }
    const hatch = (kind, x, y) => ({ kind, x: x ?? rand(yard.x0 + 10, yard.x1 - 10), y: y ?? rand(yard.y0 + 6, floor() - 4), vx: 0, vy: 0, face: Math.random() < .5 ? 'l' : 'r', state: 'wander', timer: rand(.5, 2), goal: null, stamina: 1, t: rand(0, 1), hop: 0, speed: kind === 'chick' ? 30 : 46 }); // fleeing top speed; the girl runs at 40
    const floor = () => (mode === 'demo' ? Math.min(yard.y1, 108) : yard.y1); // on the console only the top of a tall yard shows
    const best = () => { try { return +localStorage.getItem('chicken-best') || 0; } catch { return 0; } };
    function reset() { girl = { x: W / 2, y: Math.min(H * .8, 100), vx: 0, vy: 0, face: 'r', t: 0 }; flock = ['hen', 'hen', 'brown', 'hen', 'brown', 'chick', 'chick'].map((q) => hatch(q)); feathers = []; puffs = []; words = []; caught = 0; left = ROUND; on.score(0); on.time(ROUND); }

    // ─── Input: arrow keys or WASD, or hold a finger or the mouse where you want to run ───
    const inside = () => mode === 'ready' || mode === 'play';
    addEventListener('keydown', (e) => { if (!inside()) return; if (/^(Arrow|\s)/.test(e.key)) e.preventDefault(); keys[e.key.toLowerCase()] = true; }); addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { keys = {}; target = null; });
    const spot = (e) => ({ x: e.clientX / vw * W, y: e.clientY / vh * H }); canvas.addEventListener('pointerdown', (e) => { if (!inside()) return; canvas.setPointerCapture(e.pointerId); target = spot(e); }); canvas.addEventListener('pointermove', (e) => { if (target) target = spot(e); }); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { target = null; });

    // ─── One step ───
    function keepIn(o) { o.x = Math.max(yard.x0 + 3, Math.min(yard.x1 - 3, o.x)); o.y = Math.max(yard.y0 + 2, Math.min(o === girl ? yard.y1 : floor(), o.y)); for (const s of stones) { const dx = o.x - s.x, dy = (o.y - s.y - 2) * 1.4, d = Math.hypot(dx, dy); if (d < s.r) { o.x = s.x + dx / (d || 1) * s.r; o.y = s.y + 2 + dy / (d || 1) * s.r / 1.4; } } }
    const say = (x, y, text, life, big) => words.push({ x, y, text, life, t: 0, big });
    function step(dt) {
        const demo = mode === 'demo'; let ix = 0, iy = 0, sp = 40; if (keys.arrowleft || keys.a) ix--; if (keys.arrowright || keys.d) ix++; if (keys.arrowup || keys.w) iy--; if (keys.arrowdown || keys.s) iy++;
        if (target) { const dx = target.x - girl.x, dy = target.y - girl.y, d = Math.hypot(dx, dy); if (d > 2) { ix = dx / d; iy = dy / d; } }
        if (demo) { const q = flock.reduce((a, b) => (Math.hypot(a.x - girl.x, a.y - girl.y) < Math.hypot(b.x - girl.x, b.y - girl.y) ? a : b)); ix = q.x - girl.x; iy = q.y - girl.y; sp = 27; }
        const il = Math.hypot(ix, iy); if (mode === 'ready' && il) { mode = 'play'; on.start(); } if (mode === 'play') { left -= dt; on.time(Math.max(0, Math.ceil(left))); if (left <= 0) return end(); } if (mode === 'over') ix = iy = 0;
        girl.vx += ((il ? ix / il * sp : 0) - girl.vx) * Math.min(1, dt * 12); girl.vy += ((il ? iy / il * sp : 0) - girl.vy) * Math.min(1, dt * 12); girl.x += girl.vx * dt; girl.y += girl.vy * dt; keepIn(girl); if (Math.abs(girl.vx) > 2) girl.face = girl.vx > 0 ? 'r' : 'l'; const run = Math.hypot(girl.vx, girl.vy) > 8; if (run) { girl.t += dt; if (Math.random() < dt * 9) puffs.push({ x: girl.x + rand(-3, 3), y: girl.y, life: .45, t: 0 }); }
        for (const b of flock) {
            b.t += dt; const dx = b.x - girl.x, dy = b.y - girl.y, d = Math.hypot(dx, dy);
            if (d < (b.kind === 'chick' ? 30 : 38) && mode !== 'ready' && mode !== 'over') { // away from her, with a wobble, tiring the longer the chase goes on
                if (b.state !== 'flee' && Math.random() < .6) say(b.x, b.y - 13, Math.random() < .5 ? '咯!' : '咯咯咯!', .9); b.state = 'flee'; b.timer = rand(.6, 1.2); const a = Math.atan2(dy, dx) + Math.sin(b.t * 7) * .6, v = b.speed * (.45 + .55 * b.stamina); b.vx += (Math.cos(a) * v - b.vx) * Math.min(1, dt * 8); b.vy += (Math.sin(a) * v - b.vy) * Math.min(1, dt * 8); if (!demo) b.stamina = Math.max(0, b.stamina - dt * .28); if (b.hop <= 0 && Math.random() < dt * 2.5) b.hop = .35;
            } else {
                b.stamina = Math.min(1, b.stamina + dt * .12); b.timer -= dt; if (b.timer <= 0) { if (b.state !== 'wander') { b.state = 'wander'; b.goal = { x: rand(yard.x0 + 8, yard.x1 - 8), y: rand(yard.y0 + 4, floor() - 4) }; b.timer = rand(1.5, 3.5); } else { b.state = 'peck'; b.timer = rand(.6, 1.8); } }
                let tx = 0, ty = 0; if (b.state === 'wander' && b.goal) { const gx = b.goal.x - b.x, gy = b.goal.y - b.y, gd = Math.hypot(gx, gy); if (gd > 2) { tx = gx / gd * 12; ty = gy / gd * 12; } } b.vx += (tx - b.vx) * Math.min(1, dt * 4); b.vy += (ty - b.vy) * Math.min(1, dt * 4);
            }
            b.x += b.vx * dt; b.y += b.vy * dt; keepIn(b); b.hop = Math.max(0, b.hop - dt); if (Math.abs(b.vx) > 1) b.face = b.vx > 0 ? 'r' : 'l';
            if (mode === 'play' && d < 7 && b.hop < .1) { // caught: it wriggles free and comes back in from the side
                on.score(++caught); for (let i = 0; i < 14; i++) feathers.push({ x: b.x, y: b.y - 4, vx: rand(-34, 34), vy: rand(-50, -12), r: rand(0, 6), life: rand(.7, 1.3), t: 0, col: b.kind === 'brown' ? '#f09a5b' : b.kind === 'chick' ? '#ffd93b' : '#fff' }); say(b.x, b.y - 15, b.kind === 'chick' ? '叽叽!' : '咯咯哒!', 1.1, true); Object.assign(b, hatch(b.kind, Math.random() < .5 ? yard.x0 + 4 : yard.x1 - 4, rand(yard.y0 + 6, yard.y1 - 6)), { state: 'flee' });
            }
        }
        for (const l of [feathers, puffs, words]) for (let i = l.length - 1; i >= 0; i--) { const p = l[i]; p.t += dt; if (p.vx !== undefined) { p.vy += 60 * dt; p.vx *= .97; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 5; } if (p.t > p.life) l.splice(i, 1); }
    }
    function draw() {
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground, 0, 0); c.setTransform(k, 0, 0, k, 0, 0); for (const p of puffs) oval(`rgba(255, 255, 255, ${.9 * (1 - p.t / p.life)})`, p.x, p.y - p.t * 6, 1 + p.t * 3, 1 + p.t * 3, 0);
        [{ y: girl.y, f: kid }, ...flock.map((b) => ({ y: b.y, f: () => bird(b) })), ...stones.map((s) => ({ y: s.y + 4, f: () => things[s.kind](s) }))].sort((a, b) => a.y - b.y).forEach((a) => a.f());
        for (const f of feathers) { c.save(); c.translate(f.x, f.y); c.rotate(f.r); c.globalAlpha = Math.min(1, (f.life - f.t) * 4); shape(f.col, (q) => { q.moveTo(-1.6, 0); q.quadraticCurveTo(0, -1.300, 1.600, 0); q.quadraticCurveTo(0, 1.300, -1.600, 0); }, .35); c.restore(); }
        c.textAlign = 'center'; c.textBaseline = 'alphabetic'; for (const w of words) { c.globalAlpha = Math.min(1, (w.life - w.t) / .3); c.font = `700 ${w.big ? 6.500 : 4.800}px "Familjen Grotesk", system-ui, sans-serif`; pen(1.300, '#fff'); c.strokeText(w.text, w.x, w.y - w.t * 8); c.fillStyle = INK; c.fillText(w.text, w.x, w.y - w.t * 8); } c.globalAlpha = 1;
        if (mode === 'demo' && clock > 1.3) { const s = still ? 1 : (1 + Math.sin(clock * 5) * .045) * Math.min(1, (clock - 1.3) * 6), y = 76; c.save(); c.translate(W / 2, y); c.scale(s, s); box(INK, -24, -7.500, 48, 17, 8.500, 0); box('#ff4b3e', -24, -9, 48, 17, 8.500); shape('#fff', (q) => { q.moveTo(-16, -4.500); q.lineTo(-16, 3.500); q.lineTo(-9.500, -.5); q.closePath(); }, 0); c.fillStyle = '#fff'; c.font = '800 11px Anybody, sans-serif'; c.textBaseline = 'middle'; c.fillText('PLAY', 5.500, .2); c.restore(); }
    }
    function end() { mode = 'over'; target = null; keys = {}; const was = best(); if (caught > was) { try { localStorage.setItem('chicken-best', caught); } catch { /* fine */ } } on.over(caught, Math.max(was, caught)); }

    // The picture is small while it plays on the console and sharp once you are inside it
    const res = () => { const full = mode !== 'demo' && mode !== 'off', want = (full ? Math.min(2, devicePixelRatio || 1) * vw : Math.min(vw, vh > vw ? 460 : 720)) / W, nk = Math.min(want, Math.sqrt(2.6e6 / (W * H))), w = Math.round(W * nk), h = Math.round(H * nk); if (canvas.width === w && canvas.height === h && k === nk) return; k = nk; canvas.width = w; canvas.height = h; paint(); if (girl) draw(); };
    const loop = (now) => { if (mode === 'off') return; requestAnimationFrame(loop); if (document.hidden) { last = now; return; } if (mode === 'demo' && now - last < 30) return; const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt; if (still && mode === 'demo') return; step(dt); draw(); };
    const api = {
        get size() { return [W, H]; }, get mode() { return mode; },
        fit() { if (innerWidth === vw && innerHeight === vh) return; const a = W, b = H; vw = innerWidth; vh = innerHeight; layout(); k = 0; res(); if (girl) { for (const o of [girl, ...flock]) { o.x *= W / a; o.y = 52 + (o.y - 52) * (H - 52) / (b - 52); keepIn(o); } draw(); } },
        demo() { const idle = mode === 'off'; mode = 'demo'; keys = {}; target = null; clock = still ? 9 : 0; api.fit(); reset(); res(); draw(); if (idle) { last = performance.now(); requestAnimationFrame(loop); } },
        enter() { if (mode === 'off') api.demo(); mode = 'ready'; caught = 0; left = ROUND; words = []; on.score(0); on.time(ROUND); girl.vx = girl.vy = 0; for (const b of flock) b.stamina = 1; res(); draw(); },
        again() { mode = 'ready'; reset(); draw(); }, off() { mode = 'off'; keys = {}; target = null; },
    };
    return api;
} };
