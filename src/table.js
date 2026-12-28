// Every object lives in one canvas and stands wherever its [data-o] spot is on the page, so it can travel between pages.
import { THREE, make, studio, still } from './metal.js'; import { LIQUID } from './liquid.js'; import { view as win, touch } from './view.js';
// the metal also sees the liquid in the background: the same maths, looked up along the reflection
const liq = { uT: { value: 0 }, uTint: { value: new THREE.Color('#000') }, uGlow: { value: new THREE.Vector2(1, 0) } };
const wet = (m) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, liq); s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', `uniform float uT; uniform vec3 uTint; uniform vec2 uGlow; ${LIQUID}\n${THREE.ShaderChunk.envmap_physical_pars_fragment.replace('return envMapColor.rgb * envMapIntensity;', 'float lh = liqH(reflectVec.xy * 1.9 + vec2(1.3 + reflectVec.z * .6, .4), uT); vec3 lf = liqFilm(lh, uT); float lb = pow(smoothstep(.25, .9, lh), 2.); return envMapColor.rgb * envMapIntensity + lf * lb * uGlow.x * (1. - .5 * roughness) + uTint * uGlow.y * (.35 + .65 * lh);')}`); }; };
const ORDER = ['book', 'nib', 'amphora', 'boba', 'egg', 'ball', 'shoe', 'pisces', 'pet', 'cup'], TWIN = { pet: 'egg', egg: 'pet', cup: 'boba', boba: 'cup' }; // the egg turns into the console and back
export default (cv, on, bg, ink, big, screen) => {
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    const env = studio(r), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 10, 9000), light = { x: 0, y: 0, tx: 0, ty: 0 };
    let ratio = Math.min(2, devicePixelRatio || 1), slow = 0, frames = 0, lazy = 33, idle = 0, rest = 0, W = 0, H = 0, items = {}, view = null, hot = null, held = null, last = 0, t = 0, moving = false, sy = -1, dirty = 3, mx = -1e4, my = -1e4;
    const build = () => ORDER.forEach((k, i) => {
        const m = make[k](screen), inner = new THREE.Group(), g = new THREE.Group(); inner.add(m.o); g.add(inner); const b = new THREE.Box3().setFromObject(m.o), mats = new Set(); m.o.position.x -= (b.min.x + b.max.x) / 2; m.o.position.y -= (b.min.y + b.max.y) / 2; m.o.position.z -= (b.min.z + b.max.z) / 2;
        const spinner = m.spin; m.o.traverse((o) => { if (o.material && !o.material.userData.raw) { mats.add(o.material); o.material.envMap = env; wet(o.material); o.material.userData.k ??= o.material.envMapIntensity; } });
        scene.add(g); g.visible = false; items[k] = { k, i, g, inner, spinner, mats, w: b.max.x - b.min.x, h: b.max.y - b.min.y, x: 0, y: 0, vx: 0, vy: 0, s: 0, S: 0, tilt: 0, vt: 0, yaw: 0, vyaw: 0, h0: 0, dim: 0, mode: 'gone', wait: 0, spot: null, px: 0, py: 0, made: m };
    });
    const zoom = { at: 0, to: 0, done: null, box: null, ox: 1 }; let near = false, nudge = 2.5, word = null; const aim = new THREE.Vector3();
    const thumbs = () => { const out = {}; r.setPixelRatio(1); r.setSize(144, 144, false); const c = new THREE.PerspectiveCamera(22, 1, .1, 50); c.position.z = 6.6; ORDER.slice(0, 6).forEach((k) => { const o = items[k]; o.g.visible = true; o.g.scale.setScalar(2.42 / Math.max(o.h, o.w)); r.render(scene, c); out[k] = cv.toDataURL(); o.g.visible = false; }); on.thumbs(out); };
    const size = () => { win.measure(); W = win.w; H = win.h; r.setPixelRatio(ratio); ink.size(ratio); big?.size(ratio); bg.size(); r.setSize(W, H, false); cv.style.width = `${W}px`; cv.style.height = `${H}px`; cam.aspect = W / H; const z = H / 2 / Math.tan(11 * Math.PI / 180); cam.position.set(0, 0, z); cam.near = z * .3; cam.far = z * 2; cam.updateProjectionMatrix(); dirty = 3; };
    // where a spot is, in viewport pixels: the object stands on its bottom edge
    const at = (o) => { const b = o.spot.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.bottom, s: Math.min(b.height / o.h, b.width / o.w) }; };
    const list = () => Object.values(items);

    const api = {
        freeze: () => Object.fromEntries(list().filter((o) => o.g.visible).map((o) => [o.k, { x: o.px, y: o.py, s: o.s }])),
        go(v, was, first) {
            view = v; zoom.at = zoom.to = 0; zoom.done = null; near = false; nudge = 2.2; hot = held = null; on.hover(null); const spots = [...v.querySelectorAll('[data-o]')]; let n = 0;
            for (const o of list()) {
                const e = spots.find((s) => s.dataset.o === o.k); o.link = e?.matches('a') ? e : null;
                if (!e && TWIN[o.k] && spots.some((s) => s.dataset.o === TWIN[o.k])) { o.mode = 'gone'; o.g.visible = false; o.spot = null; continue; }
                if (!e) { o.mode = o.g.visible && !still ? 'fall' : 'gone'; o.vy = -160 - o.i * 30; o.vt = (o.i % 2 ? 1 : -1) * 1.6; o.spot = null; continue; }
                o.spot = e.matches('a') ? e.querySelector('.spot') : e; const a = at(o), p = was[o.k] || was[TWIN[o.k]]; o.vx = o.vy = o.vt = 0; o.S = a.s; o.g.visible = true; o.wait = 0;
                if (still) { o.x = o.y = o.tilt = 0; o.s = a.s; o.mode = 'rest'; continue; }
                if (p && p.y < H * 1.3) { o.x = p.x - a.x; o.y = p.y - a.y; o.s = p.s; o.mode = 'rest'; o.vyaw = 7; }
                else if (first && o.link) { o.x = 0; o.y = -a.y - 60 - (o.i * 7 % 5) * H * .09; o.s = a.s; o.mode = 'drop'; o.wait = .1 + n++ * .09; o.tilt = (o.i % 2 ? 1 : -1) * (.25 + o.i % 3 * .12); o.vt = 0; }
                else { o.x = 0; o.y = H - a.y + a.s * o.h + 60; o.s = a.s; o.mode = 'rest'; o.tilt = 0; o.wait = n++ * .045; }
            }
            sy = -1; dirty = 3;
        },
        zoom(to, done) { zoom.to = to; zoom.done = done; if (still) zoom.at = to; dirty = 3; },
        cup: { sip(n, of, el, done) { word = el; items.cup.made.sip(n, of, done); items.cup.vt -= .5; items.cup.vy += 130; items.cup.vyaw += 1.1; dirty = 3; }, fill(quick) { items.cup.made.fill(quick); dirty = 3; }, drain(n, of) { items.cup.made.drain(n, of); dirty = 3; } },
        start() { size(); requestAnimationFrame((n) => { last = n; loop(n); }); },
    };

    // ─── Hands ───
    const home = () => view?.id === 'home';
    const over = (e) => { const a = e.target.closest?.('.objects a'); return a ? items[a.dataset.o] : null; };
    const setHot = (o) => { if (o === hot) return; hot = o; on.hover(o ? o.k : null); if (home()) bg.hot(o && o.link ? o.link.style.getPropertyValue('--l').trim() : null, o ? o.px : 0, o ? o.py - o.h * o.s / 2 : 0); if (o) o.vyaw += 2.4; dirty = 3; };
    addEventListener('pointermove', (e) => { if (!W) return; if (e.pointerType === 'mouse' || held) bg.move(e.clientX, e.clientY); // W is 0 while the page loads
        mx = e.clientX; my = e.clientY; if (e.pointerType === 'mouse') { light.tx = (mx / W - .5) * 2; light.ty = (my / H - .5) * 2; }
        if (held) { const o = held.o; if (Math.hypot(mx - held.x, my - held.y) > 8) held.moved = true; if (held.hero) { o.vyaw += (e.movementX || mx - held.lx) * .055; held.lx = mx; } else if (held.moved) { held.tx = mx - held.x + held.ox; held.ty = my - held.y + held.oy; } }
        else if (home() && e.pointerType === 'mouse') setHot(over(e)); if (e.pointerType === 'mouse') near = !!e.target.closest?.('button.spot'); dirty = 3;
    });
    addEventListener('pointerdown', (e) => {
        if (e.button) return; const o = over(e), s = e.target.closest?.('.page .spot'); if (o && home()) { held = { o, x: e.clientX, y: e.clientY, ox: o.x, oy: o.y, tx: o.x, ty: o.y }; setHot(o); } else if (s && items[s.dataset.o]) held = { o: items[s.dataset.o], hero: true, x: e.clientX, y: e.clientY, lx: e.clientX };
        if (held) document.body.classList.add('holding');
    });
    let tossed = false; const drop = (e) => { if (!held) return; tossed = !!held.moved; const o = held.o; held = null; document.body.classList.remove('holding'); o.vx = Math.max(-2600, Math.min(2600, o.vx)); o.vy = Math.max(-2600, Math.min(2600, o.vy)); if (e.pointerType !== 'mouse') setHot(null); setTimeout(() => { tossed = false; }, 30); };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    addEventListener('click', (e) => { if (tossed && (over(e) || e.target.closest?.('button.spot'))) { e.preventDefault(); tossed = false; } }, true);
    addEventListener('dragstart', (e) => over(e) && e.preventDefault());
    document.querySelector('.objects').addEventListener('focusin', (e) => e.target.matches(':focus-visible') && setHot(items[e.target.closest('a').dataset.o])); document.querySelector('.objects').addEventListener('focusout', () => !held && setHot(null));
    document.documentElement.addEventListener('pointerleave', () => !held && setHot(null));
    addEventListener('resize', () => { if (!W) return; if (!touch || win.measure()) size(); else dirty = 3; });

    // ─── One step ───
    function step(dt) {
        let busy = false; const live = list().filter((o) => o.spot && home());
        for (const o of list()) {
            if (o.mode === 'gone') continue;
            if (o.mode === 'fall') { o.vy += 5200 * dt; o.py += o.vy * dt; o.tilt += o.vt * dt; busy = true; if (o.py - o.s * o.h > H * 1.1) { o.mode = 'gone'; o.g.visible = false; } continue; }
            const isHot = hot === o || ((o.k === 'pet' || o.k === 'cup') && near && !zoom.to), grabbed = held?.o === o && !held.hero && held.moved; o.h0 += ((isHot ? 1 : 0) - o.h0) * Math.min(1, dt * 11); o.dim += ((hot && !isHot && home() ? 1 : 0) - o.dim) * Math.min(1, dt * 8);
            if (o.wait > 0) { o.wait -= dt; busy = true; continue; }
            if (grabbed) { const vx = (held.tx - o.x) * 16, vy = (held.ty - o.y) * 16; o.vx = vx; o.vy = vy; o.x += vx * dt; o.y += vy * dt; o.vt += -vx * .00022 * dt * 60; }
            else if (o.mode === 'drop') { o.vy += 4600 * dt; o.y += o.vy * dt; if (o.y > 0) { o.y = 0; if (o.vy > 240) { o.vy *= -.3; o.vt += (o.tilt > 0 ? -1 : 1) * o.vy * -.004; } else { o.vy = 0; o.mode = 'rest'; } } }
            else { const k = 150, c = 17; o.vx += (-k * o.x - c * o.vx) * dt; o.vy += (-k * o.y - c * o.vy) * dt; o.x += o.vx * dt; o.y += o.vy * dt; }
            o.s += (o.S - o.s) * Math.min(1, dt * 9);
            if (o.mode !== 'drop' || o.y > -4) { o.vt += (-90 * o.tilt - 9 * o.vt) * dt; } o.tilt += o.vt * dt;
            o.vyaw += (-(held?.hero && held.o === o ? 0 : 26) * Math.sin(o.yaw) - 3.4 * o.vyaw) * dt; o.yaw += o.vyaw * dt;
            if (Math.abs(o.vx) + Math.abs(o.vy) > 3 || Math.abs(o.x) + Math.abs(o.y) > .4 || Math.abs(o.vyaw) + Math.abs(o.vt) > .01 || Math.abs(o.S - o.s) > .02 || Math.abs((isHot ? 1 : 0) - o.h0) > .004) busy = true;
        }
        // thrown things knock into the others
        for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j]; if (a.mode !== 'rest' || b.mode !== 'rest' || (held?.o !== a && held?.o !== b && Math.abs(a.x) + Math.abs(b.x) + Math.abs(a.y) + Math.abs(b.y) < 30)) continue; const dx = b.px - a.px, dy = (b.py - b.s * b.h / 2) - (a.py - a.s * a.h / 2), d = Math.hypot(dx, dy) || 1, q = (Math.min(a.w, a.h) * a.s + Math.min(b.w, b.h) * b.s) * .46; if (d < q) { const f = (q - d) * 90 * dt * 6; if (held?.o !== a) { a.vx -= dx / d * f; a.vy -= dy / d * f; a.vt += .02 * f / 10; } if (held?.o !== b) { b.vx += dx / d * f; b.vy += dy / d * f; b.vt -= .02 * f / 10; } busy = true; } }
        return busy;
    }
    // Into the screen: the console grows until its picture is exactly the size of the window
    const D = () => cam.position.z, v3 = new THREE.Vector3();
    function dive(o, dt) {
        if (zoom.at !== zoom.to) { zoom.at = zoom.to > zoom.at ? Math.min(1, zoom.at + dt / 1.5) : Math.max(0, zoom.at - dt / 1.15); dirty = 3; if (zoom.at === zoom.to) { const f = zoom.done; zoom.done = null; f && requestAnimationFrame(f); } }
        const { pane, cover, start, map, sw, sh } = o.made, u = zoom.at, e = u * u * u * (u * (u * 6 - 15) + 10), [gw, gh] = on.world(), d = D(); o.g.updateMatrixWorld(true); const a = pane.getWorldPosition(v3).clone(), f0 = d / (d - a.z), cx = a.x * f0, cy = a.y * f0, s0 = o.g.scale.x, Hv = innerHeight, up = (H - Hv) / 2, need = Math.max(W, Hv * sw / sh) * 1.03;
        if (e > 0) {
            const zs = a.clone().sub(o.g.position).z / s0, s1 = need * d / (sw * d + need * .4), s = s0 * (s1 / s0) ** e, q = 1 - e; o.g.rotation.z *= q; o.inner.rotation.x *= q; o.inner.rotation.y *= q; o.g.scale.setScalar(s); o.g.updateMatrixWorld(true); const b = pane.getWorldPosition(v3).clone(), f = d / (d - b.z); o.g.position.x += cx * q / f - b.x; o.g.position.y += (cy * q + up * e) / f - b.y;
            for (let i = 0; u === 1 && i < 3; i++) { o.g.scale.multiplyScalar(need * (d - pane.getWorldPosition(v3).z) / (sw * o.g.scale.x * d)); o.g.updateMatrixWorld(true); const h = pane.getWorldPosition(v3); o.g.position.x -= h.x; o.g.position.y += up * (d - h.z) / d - h.y; o.g.updateMatrixWorld(true); } // land exactly on the window
            on.dive(e, (s / s0) ** .55);
        } else if (zoom.ox !== 0) on.dive(0, 1); zoom.ox = e;
        o.g.updateMatrixWorld(true); const pw = sw * o.g.scale.x * d / (d - pane.getWorldPosition(v3).z), ph = pw * sh / sw, k = Math.min(Math.max(pw / gw, ph / gh), Math.max(W / gw, Hv / gh)), rx = pw / k / gw, ry = ph / k / gh, lift = .5 + .34 * (1 - e) * (gh > gw ? 1 : 0); map.repeat.set(rx, ry); map.offset.set((1 - rx) / 2, (1 - ry) * lift);
        if (map.userData.w !== screen.width || map.userData.h !== screen.height) { map.dispose(); map.userData.w = screen.width; map.userData.h = screen.height; } map.needsUpdate = true; cover.opacity = .1 * (1 - e); cover.envMapIntensity *= 1 - e; start.emissiveIntensity = still ? .6 : .35 + (near ? .8 : .55) * (.5 + .5 * Math.sin(t * 5));
        if (!still && !near && !zoom.to && u === 0 && o.mode === 'rest' && (nudge -= dt) < 0) { nudge = 4.2; o.vt += 1.9; o.vy -= 210; o.vyaw += 1.3; } // it rocks now and then, like something about to hatch
    }
    function loop(n) {
        requestAnimationFrame(loop); if (!view || document.hidden || (zoom.at === 1 && zoom.to === 1 && !zoom.done && !dirty)) { last = n; return; } const calm = dirty < 2 && !held && !hot && scrollY === sy && !bg.moving() && !ink.busy() && !big?.moving() && !moving; if (!calm) rest = n; if (calm && n - last < (touch && n - rest > 5000 ? 44 : 28)) return; // half speed when nothing but the liquid moves, and slower still on a phone left alone
        const raw = n - last, dt = Math.min(.033, raw / 1000); last = n; t += dt;
        if (calm && raw < 200) { lazy = lazy * .95 + raw * .05; if (++idle > 60 && lazy > 58 && ratio > 1) { ratio = Math.max(1, ratio - .35); bg.scale(.42); size(); idle = 0; lazy = 33; } }
        if (!calm && raw < 200) { slow = slow * .95 + raw * .05; if (++frames > 70 && slow > 25 && ratio > 1) { ratio = Math.max(1, ratio - .35); bg.scale(.42); size(); frames = 0; slow = 16; } } // a slower machine gets a softer picture, not a jerky one
        const drift = still ? 0 : Math.sin(t * .35) * .22, lx = light.tx + drift, e = still ? 1 : Math.min(1, dt * 5), dl = Math.abs(lx - light.x) + Math.abs(light.ty - light.y); light.x += (lx - light.x) * e; light.y += (light.ty - light.y) * e;
        const y = scrollY, moved = y !== sy; sy = y; const busy = step(dt / 2) | step(dt / 2); moving = busy; bg.frame(dt); ink.frame(light.x, light.y, moved); liq.uT.value = bg.state.t; const st = bg.state, pg = st.page; liq.uGlow.value.set(1.5 - pg * .8, home() ? st.hot * .5 : pg * .42); liq.uTint.value.setRGB(...(home() ? st.hotC : st.light)); if (items.pet.g.visible || zoom.to) dirty = Math.max(dirty, 1); const spinning = items.ball.g.visible && !still; if (spinning) items.ball.spinner.rotation.y = t * .16;
        if (!busy && !moved && !dirty && dl < .002 && !big?.moving() && (still || scrollY > H * 1.2 && !list().some((o) => o.g.visible))) return; if (dirty) dirty--;
        cv.style.transform = `translateY(${y}px)`; document.body.style.setProperty('--turn', `${(light.x * 26).toFixed(1)}deg`);
        for (const o of list()) {
            if (o.mode === 'gone') { o.g.visible = false; continue; }
            if (o.spot) { const a = at(o); o.S = a.s; if (o.mode === 'drop') o.s = a.s; o.px = a.x + o.x; o.py = a.y + o.y; }
            const s = o.s * (1 + o.h0 * .07), cy = o.py - o.h * o.s / 2 - o.h0 * 16; o.g.visible = o.wait <= 0 && cy > -o.s * 2.4 && cy < H + o.s * 2.4; if (!o.g.visible) continue;
            o.g.position.set(o.px - W / 2, H / 2 - cy, 0); o.g.scale.setScalar(s); o.g.rotation.z = o.tilt;
            const near = o.h0 * Math.max(-1, Math.min(1, (mx - o.px) / (o.w * o.s))); o.inner.rotation.set(.1 + light.y * .1 - o.h0 * .06, o.yaw + light.x * .2 + near * .55, 0);
            for (const m of o.mats) { m.envMapRotation.set(light.y * .35, light.x * 1.1 + o.h0 * .9 + o.i * .35, 0); m.envMapIntensity = m.userData.k * (1 + o.h0 * .35 - o.dim * .5); }
        }
        const cup = items.cup; if (cup.g.visible) {
            if (cup.made.busy()) { if (word) { const b = word.getBoundingClientRect(); cup.g.updateMatrixWorld(true); aim.set(b.left + Math.min(b.width, 420) * .5 - W / 2, H / 2 - b.top - b.height / 2, 0); cup.made.o.worldToLocal(aim); } cup.made.step(dt, aim); dirty = 3; }
            else if (!still && !near && cup.mode === 'rest' && (nudge -= dt) < 0) { nudge = 5; cup.vt += 1.1; cup.vyaw += 1.2; }
        }
        if (items.pet.g.visible) dive(items.pet, raw < 400 ? raw / 1000 : .033);
        big?.frame(dt, st, light, list().filter((o) => o.spot && o.g.visible && home()).map((o) => [o.px, o.py - o.h * o.s / 2, o.w * o.s * .46, o.h * o.s * .48]));
        r.render(scene, cam);
    }
    build(); thumbs(); return api;
};
