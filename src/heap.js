// A heap of things with weight. Drag to throw, tap to open.
import * as CANNON from 'cannon-es';
import { THREE, renderer, light, still } from './kit.js';
export const box = (x, y, z, o) => [new CANNON.Box(new CANNON.Vec3(x, y, z)), o], sph = (q, o) => [new CANNON.Sphere(q), o];
export default (sec, LIST, { scale, tall = [11, 13.5], onTap, onHover = () => {}, top = () => 0, drop = 2.6 }) => {
    const cv = sec.querySelector('canvas.heap'), r = renderer(cv, true), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 100);
    light(scene, r, { env: .6, key: 2.4, size: 12, pos: [-5, 10, 12] });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.ShadowMaterial({ opacity: .38 })); wall.position.z = -1.9; wall.receiveShadow = true; scene.add(wall);
    const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -16, 0) }); world.allowSleep = true; world.broadphase = new CANNON.SAPBroadphase(world); world.solver.iterations = 10; world.defaultContactMaterial.friction = .16; world.defaultContactMaterial.restitution = .26;
    const side = (x, y, z, rx, ry) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() }); b.position.set(x, y, z); b.quaternion.setFromEuler(rx, ry, 0); world.addBody(b); return b; };
    side(0, .12, 0, -Math.PI / 2, 0); const L = side(0, 0, 0, 0, Math.PI / 2), R = side(0, 0, 0, 0, -Math.PI / 2); side(0, 0, -1.8, 0, 0); side(0, 0, 2.5, 0, Math.PI);
    let W = 10, H = 10, first = true, hot = true;
    const items = LIST.map(([g, k, sh, data]) => { const b = new CANNON.Body({ mass: k, angularDamping: .25, linearDamping: .05, sleepSpeedLimit: .25, sleepTimeLimit: .6 }), it = { g, b, k, sh, data }; scene.add(g); world.addBody(b); g.traverse((o) => { o.userData.item = it; }); return it; });
    const place = (S) => items.forEach((it, i) => {
        const k = it.k * S; it.g.scale.setScalar(k);
        it.sh.forEach(([s, o = [0, 0, 0]]) => it.b.addShape(s.radius ? new CANNON.Sphere(s.radius * k) : new CANNON.Box(new CANNON.Vec3(s.halfExtents.x * k, s.halfExtents.y * k, s.halfExtents.z * k)), new CANNON.Vec3(...o.map((v) => v * k))));
        const col = Math.max(3, Math.floor(W / (drop * .9))); it.b.position.set(-W / 2 + (W / col) * ((i * 5 % col) + .5), H * .55 + Math.floor(i / col) * drop * S + (i % 2) * .4, (i % 3 - 1) * .5);
        it.b.quaternion.setFromEuler((i % 4) * .35 - .4, (i % 5) * .5 - .9, (i % 7) * .4 - 1.1); it.b.angularVelocity.set(0, 0, (i % 3) - 1);
    });
    const size = () => {
        const w = sec.clientWidth, t = top(), h = sec.clientHeight - t; if (!w) return; cv.style.top = `${t}px`; cv.style.height = `${h}px`; r.setSize(w, h, false); cam.aspect = w / h;
        H = w < 760 ? tall[1] : tall[0]; W = H * cam.aspect; cam.position.set(0, H / 2, H / 2 / Math.tan(14 * Math.PI / 180) + .3); cam.lookAt(0, H / 2, 0); cam.updateProjectionMatrix(); L.position.x = -W / 2 + .1; R.position.x = W / 2 - .1;
        if (first) { first = false; place(scale(w, W)); if (still) for (let i = 0; i < 420; i++) world.step(1 / 60); } else items.forEach((i) => i.b.wakeUp()); hot = true;
    };
    const ray = new THREE.Raycaster(), m = new THREE.Vector2(), pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.6), hit = new THREE.Vector3(); let held = null, sx = 0, sy = 0, st = 0, tap = false;
    const at = (e) => { const b = cv.getBoundingClientRect(); m.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(m, cam); }, pick = () => ray.intersectObjects(items.map((i) => i.g), true)[0]?.object.userData.item;
    cv.addEventListener('touchstart', (e) => { at(e.touches[0]); if (pick()) e.preventDefault(); }, { passive: false }); // a finger on a toy grabs it, anywhere else it scrolls
    cv.addEventListener('pointerdown', (e) => { at(e); held = pick(); sx = e.clientX; sy = e.clientY; st = performance.now(); tap = true; if (held) { cv.setPointerCapture(e.pointerId); ray.ray.intersectPlane(pl, hit); cv.style.cursor = 'grabbing'; onHover(held.data, e); } });
    cv.addEventListener('pointermove', (e) => { at(e); if (Math.hypot(e.clientX - sx, e.clientY - sy) > 7) tap = false; if (held) { ray.ray.intersectPlane(pl, hit); onHover(held.data, e); } else if (e.pointerType === 'mouse') { const it = pick(); cv.style.cursor = it ? 'grab' : ''; onHover(it?.data, e); } });
    const up = (e) => { const it = held; held = null; cv.style.cursor = ''; if (it && tap && performance.now() - st < 450) onTap?.(it.data); if (e.pointerType !== 'mouse') setTimeout(() => !held && onHover(null, e), 1400); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { held = null; }); cv.addEventListener('pointerleave', (e) => !held && onHover(null, e));
    let on = false, last = 0;
    const loop = (ms) => {
        if (!on) return; requestAnimationFrame(loop); const dt = Math.min(.04, (ms - last) / 1000 || .016); last = ms;
        if (held) { const b = held.b; b.wakeUp(); b.velocity.set((hit.x - b.position.x) * 11, (hit.y - b.position.y) * 11, (.6 - b.position.z) * 8); b.angularVelocity.scale(.94, b.angularVelocity); }
        const awake = items.some(({ b }) => b.sleepState !== CANNON.Body.SLEEPING); if (!awake && !hot) return; hot = false;
        world.step(1 / 60, dt, 3); items.forEach(({ g, b }) => { if (b.position.y < -3) { b.position.set(0, H, 0); b.velocity.setZero(); } g.position.copy(b.position); g.quaternion.copy(b.quaternion); }); r.render(scene, cam);
    };
    const load = THREE.DefaultLoadingManager.onLoad; THREE.DefaultLoadingManager.onLoad = () => { load?.(); hot = true; };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting && e.intersectionRatio > .12; if (on && !was) { if (first) { size(); new ResizeObserver(size).observe(sec); } last = performance.now(); hot = true; requestAnimationFrame(loop); } }, { threshold: [0, .13, .3] }).observe(sec);
};
