// Vinyl stickers that really bend: the sheet rolls round a cylinder as you pull its corner, comes away, and smooths back down where you press it.
// Each visitor's stickers stay in their own browser.
import * as THREE from 'three';
import { ART, paint } from './art.js'; import { view as win } from './view.js';
const KEY = 'natalie:stickers', TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CURL = `
uniform vec2 dir; uniform float fold, rad, bow, press; uniform vec2 bowDir; varying vec2 vUv; varying vec3 vN; varying float vZ, vBack;
vec3 curl(vec2 p, out vec3 n) {
    float s = dot(p, dir) - fold; vec3 q = vec3(p, 0.); n = vec3(0., 0., 1.);
    if (s > 0.) { float a = s / rad; if (a < 3.14159) { q.xy = p - dir * s + dir * rad * sin(a); q.z = rad * (1. - cos(a)); n = vec3(-dir * sin(a), cos(a)); } else { q.xy = p - dir * s - dir * (s - 3.14159 * rad); q.z = 2. * rad; n = vec3(0., 0., -1.); } }
    float b = dot(p, bowDir); q.z += bow * b * b; n = normalize(n + vec3(-bowDir * 2. * bow * b, 0.)); q.z += press * (1. - smoothstep(0., .5, length(p))); return q;
}`;
const VS = `${CURL} uniform float size; void main() { vUv = uv; vec3 n; vec3 q = curl(position.xy, n); vZ = q.z; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`;
const FS = `uniform sampler2D map, foil; uniform vec2 light; uniform float ghost; varying vec2 vUv; varying vec3 vN; varying float vZ;
void main() {
    vec4 c = texture2D(map, vUv); if (c.a < .5) discard; vec3 n = normalize(vN); bool back = !gl_FrontFacing;
    vec3 L = normalize(vec3(-.45 + light.x * .5, .6 - light.y * .4, .75)); float d = dot(back ? -n : n, L), sp = pow(max(dot(normalize(L + vec3(0., 0., 1.)), back ? -n : n), 0.), 60.);
    if (back) { float g = .9 + .04 * step(.5, fract((vUv.x + vUv.y) * 26.)); gl_FragColor = vec4(vec3(g * .97, g * .98, g) * (.5 + .5 * max(d, 0.)) + sp * .12, 1.); }
    else {
        float f = texture2D(foil, vUv).r, k = dot(vUv - .5, vec2(.8, 1.)) * 1.5 + n.x * 1.6 + n.y * 1.2 + light.x * .55 + light.y * .35; vec2 g = abs(fract(vUv * 17.) - .5);
        k += .22 * step(g.x + g.y, .5); vec3 rb = .5 + .5 * cos(TAU * (k + vec3(0., .33, .67))); float band = pow(.5 + .5 * sin(k * 5. + 1.), 6.);
        vec3 fc = c.rgb * (.52 + .5 * rb) + rb * .24 + band * .5; vec3 col = mix(c.rgb, fc, f); float edge = texture2D(map, vUv + vec2(-.007, .007)).a; gl_FragColor = vec4(col * (.62 + .46 * max(d, 0.)) + sp * (.16 + .4 * f) + (1. - edge) * .25, 1.);
    }
    #include <colorspace_fragment>
}`.replace('TAU', '6.28318');
const SV = `${CURL} uniform vec2 shade; void main() { vUv = uv; vec3 n; vec3 q = curl(position.xy, n); vZ = q.z; vec4 w = modelMatrix * vec4(q.xy, 0., 1.); w.xy += shade * q.z * length(modelMatrix[0].xyz); w.z = -4.; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SF = `uniform sampler2D map; uniform float soft, dark; varying vec2 vUv; varying float vZ; void main() { float a = texture2D(map, vUv, soft + vZ * 9.).a; gl_FragColor = vec4(0., 0., .02, a * dark * (1. - min(.55, vZ * 1.6))); }`;

export default ({ canvas, hits, sheet, still }) => {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000), geo = new THREE.PlaneGeometry(1, 1, 44, 44), light = new THREE.Vector2(), art = {}, all = new Set();
    let W = 0, H = 0, view = null, dirty = 2, active = null, blank = true; const base = () => (Math.min(innerWidth, innerHeight * 1.4) < 760 ? 112 : 158);
    const texture = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const mk = (id) => {
        const a = art[id], u = { map: { value: a.map }, foil: { value: a.foil }, light: { value: light }, dir: { value: new THREE.Vector2(1, 0) }, fold: { value: 9 }, rad: { value: .12 }, bow: { value: 0 }, bowDir: { value: new THREE.Vector2(1, 0) }, press: { value: 0 }, shade: { value: new THREE.Vector2(.55, -.75) }, soft: { value: 2 }, dark: { value: .4 }, size: { value: 1 }, ghost: { value: 0 } };
        const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, transparent: true })), sh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: SV, fragmentShader: SF, side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: false })); m.frustumCulled = sh.frustumCulled = false; return { u, m, sh };
    };
    // ─── Making and keeping ───
    let z = 1; const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }, save = () => { try { localStorage.setItem(KEY, JSON.stringify([...all].filter((s) => s.stuck).map((s) => ({ i: s.id, v: s.view, x: +s.x.toFixed(4), y: +s.y.toFixed(4), r: +s.rot.toFixed(3) })))); } catch { /* storage blocked: they last until the page closes */ } count(); };
    const count = () => { sheet.querySelector('.clear').hidden = ![...all].some((s) => s.view === view && s.stuck); };
    const put = (id, v, x, y, rot) => { const s = { id, view: v, x, y, rot, k: 1, lift: 0, lean: 0, order: z++, stuck: false, ...mk(id) }; scene.add(s.sh, s.m); s.hit = document.createElement('div'); s.hit.className = 'hit'; s.hit.setAttribute('role', 'img'); s.hit.setAttribute('aria-label', `Sticker: ${art[id].name}`); s.hit.title = 'Pull an edge to peel it. Two clicks throw it away.'; hits.append(s.hit); s.hit.addEventListener('pointerdown', (e) => grab(e, s)); s.hit.addEventListener('dblclick', () => toss(s)); all.add(s); dirty = 3; return s; };
    const drop = (s) => { scene.remove(s.m, s.sh); s.m.material.dispose(); s.sh.material.dispose(); s.hit.remove(); all.delete(s); if (active === s) active = null; dirty = 3; };
    // x is a share of the page's width; y is a share of the screen on the first page and a distance down the page elsewhere
    const pos = (s) => [s.x * W, s.view === 'home' ? s.y * H : s.y * 1000 - scrollY], unpos = (s, X, Y) => { s.x = X / W; s.y = s.view === 'home' ? Y / H : (Y + scrollY) / 1000; };
    const local = (s, X, Y) => { const [cx, cy] = pos(s), k = base() * s.k, a = s.rot, dx = (X - cx) / k, dy = -(Y - cy) / k; return [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)]; };
    const tween = (ms, f) => new Promise((ok) => { if (still) { f(1); dirty = 3; ok(); return; } const t0 = performance.now(), go = (n) => { const u = clamp((n - t0) / ms, 0, 1); f(u); dirty = 3; u < 1 ? requestAnimationFrame(go) : ok(); }; requestAnimationFrame(go); });
    const out = (u) => 1 - (1 - u) ** 3, spring = (u) => 1 - Math.exp(-6 * u) * Math.cos(u * 15);
    const flat = (s) => { s.u.fold.value = 9; };
    // how far the drawing reaches in a direction, so the curl starts at its real edge
    const reach = (s, a) => art[s.id].reach[Math.round(((a % TAU) + TAU) % TAU / TAU * 48) % 48];

    // ─── Peeling: the edge you grab follows your hand, rolling the vinyl back over itself ───
    function pull(s, g, p) { const dx = g.c[0] - p[0], dy = g.c[1] - p[1], d = Math.hypot(dx, dy); if (d < .02) { flat(s); return 0; } const n = [dx / d, dy / d], c = g.c[0] * n[0] + g.c[1] * n[1], t = p[0] * n[0] + p[1] * n[1], rad = clamp(d * .2, .02, .13); s.u.dir.value.set(...n); s.u.rad.value = rad; s.u.fold.value = Math.min(c - .001, (t + c - Math.PI * rad * Math.min(1, d * 2.4)) / 2); return d; }
    async function lay(s, a) { // press down from one side to the other, then a little give
        s.u.dir.value.set(Math.cos(a), Math.sin(a)); const R = reach(s, a), z0 = s.lift; s.lifted = false; await tween(520, (u) => { const e = out(u); s.u.fold.value = -R * .75 + (R * 1.85) * e; s.u.rad.value = .2 - .1 * e; s.lift = z0 * (1 - out(Math.min(1, u * 1.8))); s.lean *= 1 - u; s.u.bow.value *= 1 - u; }); flat(s); s.lift = s.lean = s.u.bow.value = 0; s.stuck = true; save(); await tween(480, (u) => { s.k = 1 - .055 * Math.exp(-5 * u) * Math.cos(u * 14); s.u.press.value = .02 * Math.sin(u * Math.PI) * (1 - u); }); s.k = 1; s.u.press.value = 0;
    }
    async function toss(s) { if (s.gone) return; s.gone = true; s.stuck = false; save(); s.hit.remove(); const a = .8, R = reach(s, a), y0 = s.y; s.u.dir.value.set(Math.cos(a), Math.sin(a)); await tween(360, (u) => { s.u.rad.value = .1; s.u.fold.value = R - R * 2.1 * u * u; }); await tween(420, (u) => { s.y = y0 + (s.view === 'home' ? .5 : .42) * u * u; s.lift = u * .5; s.rot += .05; s.k = 1 - u * .9; }); drop(s); }
    function grab(e, s, from) {
        if (e.button || s.gone) return; e.preventDefault(); e.stopPropagation(); active = s; s.order = z++; const p = local(s, e.clientX, e.clientY), a = Math.hypot(...p) < .05 ? .8 : Math.atan2(p[1], p[0]), R = reach(s, a), g = { c: [Math.cos(a) * R, Math.sin(a) * R], a }; let free = false, lx = e.clientX, ly = e.clientY, off = [0, 0], moved = 0; const x0 = lx, y0 = ly; hits.classList.add('busy');
        const lift = [g.c[0] - p[0], g.c[1] - p[1]]; tween(160, (u) => { if (!free && moved < 3 && !s.done) pull(s, g, [g.c[0] * (1 - .16 * out(u)), g.c[1] * (1 - .16 * out(u))]); }); // it lifts a little as soon as you touch it
        const move = (ev) => {
            const X = ev.clientX, Y = ev.clientY; moved = Math.max(moved, Math.hypot(X - x0, Y - y0)); dirty = 3;
            if (!free) { if (moved < 3) return; const q = local(s, X, Y), d0 = Math.hypot(q[0] - p[0], q[1] - p[1]); let t = [q[0] + lift[0], q[1] + lift[1]]; if ((q[0] - p[0]) * g.c[0] + (q[1] - p[1]) * g.c[1] > 0) t = [g.c[0] - (q[0] - p[0]), g.c[1] - (q[1] - p[1])]; pull(s, g, [t[0] - g.c[0] * .16, t[1] - g.c[1] * .16]); if (d0 > R * 1.05) { free = true; s.lifted = true; s.stuck = false; from?.(); const [cx, cy] = pos(s), f0 = s.u.fold.value, k0 = s.k; off = [cx - X, cy - Y]; const o0 = off; tween(260, (u) => { const v = out(u); s.u.fold.value = f0 + (1.1 - f0) * v; s.lift = .34 * v; s.k = k0 + (1.12 - k0) * v; off = [o0[0] * (1 - v * .75), o0[1] * (1 - v * .75)]; if (u === 1) flat(s); }); } }
            if (free) { const vx = X - lx, vy = Y - ly, v = Math.hypot(vx, vy); s.vx = (s.vx || 0) * .7 + vx * .3; s.vy = (s.vy || 0) * .7 + vy * .3; if (v > .5) { const b = Math.atan2(-s.vy, s.vx) - s.rot; s.u.bowDir.value.set(Math.cos(b), Math.sin(b)); } unpos(s, X + off[0], Y + off[1]); } lx = X; ly = Y;
        };
        const up = (ev) => {
            removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); hits.classList.remove('busy'); active = null; s.done = true;
            if (!free) { if (from) { drop(s); if (moved < 6) from('tap'); else from('back'); return; } const f0 = s.u.fold.value; if (f0 < 5) tween(300, (u) => { s.u.fold.value = f0 + (R + .05 - f0) * spring(u); if (u === 1) flat(s); }); s.done = false; if (moved < 6) { const n = ev.timeStamp; if (n - (s.tap || -1e4) < 480) toss(s); s.tap = n; } return; }
            s.done = false; const b = sheet.getBoundingClientRect(); if (sheet.classList.contains('open') && !sheet.classList.contains('away') && ev.clientX > b.left && ev.clientX < b.right && ev.clientY > b.top && ev.clientY < b.bottom) { drop(s); save(); } else lay(s, Math.atan2(-(s.vy || 1), s.vx || 1) + Math.PI - s.rot); from?.('done');
        };
        addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    }

    // ─── The backing sheet ───
    const build = () => {
        const grid = sheet.querySelector('.grid'); r.setPixelRatio(1); r.setSize(220, 220, false); cam.left = -.5; cam.right = .5; cam.top = .5; cam.bottom = -.5; cam.updateProjectionMatrix();
        for (const [id, name, draw] of ART) {
            const { ink, mask } = paint(draw), d = ink.getContext('2d').getImageData(0, 0, 512, 512).data, reach = [...Array(48)].map((_, i) => { const a = i / 48 * TAU; for (let q = 250; q > 0; q -= 3) if (d[((256 - Math.round(Math.sin(a) * q)) * 512 + 256 + Math.round(Math.cos(a) * q)) * 4 + 3] > 128) return q / 512; return .3; });
            art[id] = { name, map: texture(ink, true), foil: texture(mask), reach }; const t = mk(id); scene.add(t.m); r.render(scene, cam); const src = canvas.toDataURL(); scene.remove(t.m);
            const b = document.createElement('button'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', `Stick: ${name}`); const im = new Image(); im.src = src; im.alt = ''; im.draggable = false; b.append(im); grid.append(b);
            const away = () => sheet.classList.toggle('away', innerWidth < 820); let tapped = 0;
            b.addEventListener('pointerdown', (e) => { if (e.button) return; const q = im.getBoundingClientRect(), s = put(id, view, 0, 0, 0); s.k = q.width / base(); unpos(s, q.left + q.width / 2, q.top + q.height / 2); b.classList.add('taken'); grab(e, s, (w) => { if (!w) { away(); s.rot = 0; const to = (Math.random() - .5) * .4; tween(300, (u) => { s.rot = to * u; }); return; } setTimeout(() => b.classList.remove('taken'), 500); if (w === 'done') sheet.classList.contains('away') && close(); tapped = performance.now(); if (w === 'tap') auto(); }); });
            const auto = () => { const s = put(id, view, .5, .5, (Math.random() - .5) * .5), small = innerWidth < 820; s.k = 1.1; s.lift = .4; unpos(s, W * (small ? .15 + Math.random() * .7 : .08 + Math.random() * .56), H * (small ? .1 + Math.random() * .25 : .15 + Math.random() * .6)); lay(s, Math.random() * TAU); };
            b.addEventListener('click', () => { if (performance.now() - tapped > 400) auto(); });
        }
        for (const s of load()) if (art[s.i]) put(s.i, s.v, s.x, s.y, s.r).stuck = true;
    };
    const buttons = [...document.querySelectorAll('.tin')], open = () => { sheet.classList.add('open'); sheet.classList.remove('away'); sheet.inert = false; buttons.forEach((b) => b.setAttribute('aria-expanded', 'true')); }, close = () => { sheet.classList.remove('open', 'away'); sheet.inert = true; buttons.forEach((b) => b.setAttribute('aria-expanded', 'false')); }; sheet.inert = true;
    buttons.forEach((b) => b.addEventListener('click', () => (sheet.classList.contains('open') ? close() : open()))); sheet.querySelector('.shut').addEventListener('click', close); sheet.querySelector('.clear').addEventListener('click', () => [...all].filter((s) => s.view === view).forEach((s, i) => setTimeout(() => toss(s), i * 70)));

    const api = {
        isOpen: () => sheet.classList.contains('open'), close, busy: () => !!active,
        size(ratio) { W = win.w; H = win.h; r.setPixelRatio(ratio); r.setSize(W, H, false); canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; cam.left = 0; cam.right = W; cam.top = 0; cam.bottom = -H; cam.updateProjectionMatrix(); dirty = 3; },
        go(v) { view = v; count(); dirty = 3; },
        frame(lx, ly, moved) {
            const shine = Math.abs(lx - light.x) + Math.abs(ly - light.y) > .003, mine = [...all].filter((s) => s.view === view); if (!mine.length && blank) return; if (!dirty && !moved && !shine && !active) return; if (dirty) dirty--; light.set(lx, ly); canvas.style.transform = `translateY(${scrollY}px)`;
            for (const s of all) {
                const on = s.view === view; s.m.visible = s.sh.visible = on; s.hit.hidden = !on; if (!on) continue; const [x, y] = pos(s), k = base() * s.k, q = art[s.id].reach; if (s.lifted) { const v = Math.hypot(s.vx || 0, s.vy || 0); s.u.bow.value += (-.12 - clamp(v * .035, 0, .75) - s.u.bow.value) * .25; s.lean += (clamp((s.vx || 0) * .018, -.35, .35) - s.lean) * .2; s.vx *= .9; s.vy *= .9; dirty = 2; }
                const zed = s.order % 900; s.m.position.set(x, -y - 0, zed); s.m.rotation.z = s.rot - s.lean; s.m.scale.set(k, k, Math.min(k, 80) * .01); s.sh.position.set(x + s.lift * k * .3 + 1, -y - s.lift * k * .5 - 2, 0); s.sh.rotation.z = s.m.rotation.z; s.sh.scale.set(k * (1 + s.lift * .06), k * (1 + s.lift * .06), 1); s.m.renderOrder = s.order * 2 + 1; s.sh.renderOrder = s.order * 2; s.u.soft.value = 1.6 + s.lift * 9; s.u.dark.value = .42 - s.lift * .32;
                const box = Math.max(...q) * 2 * k * .86; s.hit.style.cssText = `width:${box}px;height:${box}px;transform:translate(${x - box / 2}px,${y + scrollY - box / 2}px);z-index:${s.order}`;
            }
            r.render(scene, cam); blank = !mine.length;
        },
    };
    build(); return api;
};
