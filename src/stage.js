// One canvas per section. Every [data-l] inside it is a little stage with its own scene,
// and a stage is only redrawn while something on it moves.
import { THREE, renderer, light, still } from './kit.js';
let mx = innerWidth / 2, my = innerHeight / 2, moved = 0;
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; moved = performance.now(); }, { passive: true });
export default (sec, build) => {
    const cv = sec.querySelector('canvas.gl'), r = renderer(cv, true); r.setScissorTest(true); r.setClearColor(0, 0); let hot = 0;
    const P = [...sec.querySelectorAll('[data-l]')].map((el, i) => {
        const b = build[el.dataset.l](el), o = b.obj ? b : { obj: b }, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 80); scene.add(o.obj);
        const [w, h] = (el.dataset.fit || '2.95,5').split(',').map(Number);
        light(scene, r, { env: el.dataset.l === 'o2' ? 1.5 : .62, key: 2.4, size: Math.max(4.2, Math.max(w, h) * .75), pos: [-4, 6, 8] }).shadow.mapSize.set(1024, 1024);
        const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .28 })); back.position.z = -1.5; back.receiveShadow = true; scene.add(back);
        const p = { ...o, el, scene, cam, w, h, i, rx: 0, ry: 0, spin: 0, v: 0, turn: +(el.dataset.turn ?? 1), dirty: true };
        if (p.turn) { el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') p.v = 5; }); el.addEventListener('click', () => { p.v = 8; }); }
        if (o.point) { const ray = new THREE.Raycaster(), m = new THREE.Vector2(); const at = (e) => { const b = el.getBoundingClientRect(); m.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(m, cam); o.point(ray.intersectObject(o.obj, true)[0]?.object); p.dirty = true; }; el.addEventListener('pointermove', at); el.addEventListener('pointerdown', at); el.addEventListener('pointerleave', () => { o.point(null); p.dirty = true; }); }
        return p;
    });
    const size = () => { const w = sec.clientWidth, h = sec.clientHeight; if (w && (cv.dataset.s !== `${w},${h}`)) { cv.dataset.s = `${w},${h}`; r.setSize(w, h, false); r.setScissor(0, 0, w, h); r.clear(); } hot = performance.now() + 400; };
    new ResizeObserver(size).observe(sec); size(); const prev = THREE.DefaultLoadingManager.onLoad; THREE.DefaultLoadingManager.onLoad = () => { prev?.(); hot = performance.now() + 400; };
    let on = false, last = 0, t = 0, next = 2, who = 0;
    const loop = (ms) => {
        if (!on) return; requestAnimationFrame(loop); const dt = Math.min(.04, (ms - last) / 1000 || .016); last = ms; t += dt;
        const base = cv.getBoundingClientRect(), k = 1 - Math.exp(-dt * 5), awake = ms - moved < 1500 || ms < hot;
        // now and then one letter gives a small nod, never all of them at once
        if (!still && t > next) { next = t + 1.7; who = (who + 3) % P.length; if (P[who].turn) P[who].nod = t; }
        for (const p of P) {
            const b = p.el.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight) { p.gone = true; continue; }
            if (p.gone) { p.gone = false; p.dirty = true; }
            const live = p.tick?.(t, dt), dx = (mx - b.left - b.width / 2) / innerWidth, dy = (my - b.top - b.height / 2) / innerHeight, touch = matchMedia('(hover: none)').matches;
            const ty = (touch ? (.5 - (b.top + b.height / 2) / innerHeight) * .7 : dx * .75) * p.turn, tx = (touch ? 0 : dy * .55) * p.turn, was = [p.rx, p.ry, p.spin];
            p.ry += (ty - p.ry) * k; p.rx += (tx - p.rx) * k; p.spin += p.v * dt; p.v *= Math.exp(-dt * 2.2); if (p.v < .5) { p.v = 0; const to = Math.round(p.spin / 6.28318) * 6.28318; p.spin += (to - p.spin) * k * .8; }
            const n = t - (p.nod ?? -9), nod = n < 1.4 ? Math.sin(n / 1.4 * 6.28318 * 1.5) * (1 - n / 1.4) * .16 : 0;
            const change = Math.abs(p.rx - was[0]) + Math.abs(p.ry - was[1]) + Math.abs(p.spin - was[2]);
            if (!(p.dirty || live || nod || change > 2e-4 || ms < hot)) continue; p.dirty = false;
            p.obj.rotation.set(.09 + p.rx, p.ry + (still ? 0 : p.spin) + nod, 0);
            const x = b.left - base.left, y = base.bottom - b.bottom, asp = b.width / b.height, need = Math.max(p.h, p.w / asp);
            r.setViewport(x, y, b.width, b.height); r.setScissor(x, y, b.width, b.height); r.clear();
            p.cam.aspect = asp; p.cam.position.set(0, 0, need / 2 / Math.tan(12 * Math.PI / 180)); p.cam.updateProjectionMatrix(); p.layout?.(p.cam, b.width);
            r.render(p.scene, p.cam);
        }
    };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); P.forEach((p) => { p.dirty = true; }); requestAnimationFrame(loop); } }, { rootMargin: '100px' }).observe(sec);
};
