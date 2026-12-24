// What stands on each stage.
import { THREE, C, things, gloss, matte, pattern, mesh, letter, RoundedBoxGeometry, still } from './kit.js';
const G = (...k) => { const g = new THREE.Group(); if (k.length) g.add(...k); return g; }, at = (o, p, s = 1, q = [0, 0, 0]) => { o.position.set(...p); o.scale.setScalar(s); o.rotation.set(...q); return o; };
export const letters = {
    n: () => G(mesh(letter('dela', 'N', { depth: .4, bevel: .06 }), [gloss(pattern('check', C.pink, C.wine, .035)), gloss(C.yellow)], [0, 0, 0], [2.45, 4, 2.2])),
    a1: () => G(mesh(letter('bagel', 'A', { depth: .3, bevel: .16, seg: 12 }), gloss(C.red, { roughness: .12 }), [0, -.1, 0], [2.6, 3.9, 2.6]), at(things.star(gloss(C.lime)), [.95, 1.75, .6], .5, [0, 0, .3])),
    t: () => G(at(things.column(C.cream, C.pink, 3.2), [0, -.3, 0], .92), mesh(new RoundedBoxGeometry(2.5, .56, 1.1, 5, .1), matte(C.cream, { roughness: .5 }), [0, 1.72, 0]), ...[-.9, -.3, .3, .9].map((x) => mesh(new RoundedBoxGeometry(.34, .3, .1, 3, .04), gloss(C.pink), [x, 1.72, .56]))),
    a2: () => G(mesh(letter('climate', 'A', { depth: .42, bevel: .03 }), [gloss(pattern('wave', C.cobalt, C.lime, .03)), gloss(C.lime)], [0, 0, 0], [2, 3.9, 2.2])),
    l: () => { const g = G(), cl = [C.orange, C.cobalt, C.lilac, C.red, C.lime, C.cream, C.wine, C.sky]; let y = -1.5;
        g.add(at(things.book('the-seventh-veil-of-salome', C.green, .42), [.28, -1.78, 0], 1.14, [-Math.PI / 2, 0, Math.PI / 2]));
        for (let i = 0; i < 9; i++) { const h = .32 + (i * 37 % 5) * .045, x = -.32 + ((i * 53) % 5 - 2) * .035, q = [0, ((i * 31) % 7 - 3) * .05, 0]; g.add(mesh(new RoundedBoxGeometry(1.12, h, 1.36, 4, .04), gloss(cl[i % 8]), [x, y + h / 2, 0], 1, q), mesh(new RoundedBoxGeometry(.9, h * .22, .02, 2, .01), matte(cl[(i + 3) % 8]), [x, y + h / 2, .7], 1, q)); y += h; }
        return g; },
    i: () => G(at(things.boba('#e9a469', [C.red, '#ffffff']), [0, -.45, 0], 1.62)),
    e: () => { const g = G(), rows = ['11111', '11000', '11000', '11110', '11000', '11000', '11111'], geo = new RoundedBoxGeometry(.47, .47, .8, 4, .06), ms = [C.yellow, C.orange, C.cream].map((c) => gloss(c)); rows.forEach((q, j) => [...q].forEach((v, i) => { if (v === '1') g.add(mesh(geo, ms[(i * 2 + j) % 3], [(i - 2) * .5, (2.45 - j) * .5, ((i * 7 + j * 3) % 3) * .1])); })); g.add(at(things.hen(), [.62, 1.77, .1], .5, [0, -.5, 0])); return g; },
    v: () => G(mesh(letter('rubik', 'V', { depth: .4, bevel: .07 }), [gloss(pattern('stripe', C.cream, C.red, .05)), gloss(C.red)], [0, -.35, 0], 2.5), at(things.horse(C.cobalt, C.yellow), [.05, 1, .1], .82, [0, -.25, 0])),
    o1: () => G(mesh(new THREE.TorusGeometry(1, .42, 32, 72), gloss(pattern('stripe', C.red, '#ffffff', 8, 1)), [0, 0, 0], 1.02), at(things.fish(C.yellow, C.pink), [.1, .05, .3], 1.05, [0, -.35, .5])),
    o2: () => { const d = things.disco(1.38), o = G(d); return { obj: o, tick: (t) => { if (still) return false; d.rotation.y = t * .22; return true; } }; },
};
// A year of reading: one block per book, stacked by the month it was finished
export const year = (BOOKS, say) => (el) => {
    const y = +el.dataset.year, g = G(), geo = new RoundedBoxGeometry(.46, .4, .8, 3, .06), H = .44, n = Array(12).fill(0), all = [];
    const five = gloss(C.yellow), rest = gloss(C.pink), none = gloss(C.cream);
    BOOKS.filter((b) => b.year === y).sort((a, b) => b.stars - a.stars).forEach((b) => { const m = b.month - 1, k = n[m]++, o = mesh(geo, b.stars === 5 ? five : b.stars ? rest : none, [(m - 5.5) * .54, 0, 0], 1, [0, ((k * 5 + m * 3) % 5 - 2) * .05, 0]); o.userData = { b, y: -1.25 + (k + .5) * H, d: m * .05 + k * .09, z: 0 }; g.add(o); all.push(o); });
    g.add(mesh(new RoundedBoxGeometry(6.7, .16, 1.3, 3, .05), gloss(C.ink), [0, -1.34, 0]));
    const row = el.parentElement.querySelector('.months'); let t0 = null, hov = null;
    return { obj: g, point: (o) => { hov = all.includes(o) ? o : null; say(hov?.userData.b); el.style.cursor = hov ? 'pointer' : ''; el.dataset.book = hov?.userData.b.id || ''; },
        tick: (t, dt) => { t0 ??= t; let busy = false; for (const o of all) { const p = still ? 1 : Math.min(1, Math.max(0, (t - t0 - o.userData.d) / .5)), e = p < 1 ? p * p : 1, z = o === hov ? .55 : 0; o.position.y = o.userData.y + (1 - e) * 5; if (p < 1) busy = true; o.userData.z += (z - o.userData.z) * (1 - Math.exp(-dt * 14)); if (Math.abs(z - o.userData.z) > .004) busy = true; o.position.z = o.userData.z; } return busy; },
        layout: (cam, w) => { [...row.children].forEach((s, m) => { const v = new THREE.Vector3((m - 5.5) * .54, -1.34, .6).project(Object.assign(cam, cam.updateMatrixWorld())); s.style.left = `${(v.x + 1) / 2 * w}px`; }); } };
};
// A myth on its pedestal
const HUES = [[C.cream, C.pink], [C.yellow, C.red], [C.pink, C.cream], [C.lilac, C.yellow], [C.sky, C.orange], [C.orange, C.cobalt], [C.cream, C.cobalt], [C.lime, C.pink], [C.red, C.yellow]];
export const myth = (el) => { const i = [...el.parentElement.parentElement.children].indexOf(el.parentElement), [a, b] = HUES[i % 9], h = 1.0 + (i * 4 % 5) * .13; return G(at(things.column(a, b, h), [0, -1.15 - (1.5 - h) / 2, 0], .95), at(things.book(el.dataset.book, b, .3), [0, -1.15 - (1.5 - h) / 2 + h * .475 + .27 + 1.12, 0], 1.2, [0, .12, 0])); };
