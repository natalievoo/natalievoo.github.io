import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import G from './glyphs.json';
const BOOKS = window.READING.books, TITLES = Object.fromEntries(BOOKS.map((b) => [b.id, b.title])), COVERS = Object.fromEntries(BOOKS.map((b) => [b.id, b.cover]));
export { THREE, BOOKS, RoundedBoxGeometry };
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const C = { pink: '#ff4fa0', red: '#f0281e', orange: '#ff7a12', yellow: '#ffd21c', lime: '#b6f22a', green: '#0a8f4c', forest: '#0b3d2a', sky: '#58c4ff', cobalt: '#1b3bff', lilac: '#c39bff', cream: '#fff1da', ink: '#120c14', wine: '#5a0c2c', brown: '#7a3b1c' };

export function renderer(canvas, alpha) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(r);
    r.userData = { env: pm.fromScene(new RoomEnvironment(), 0.03).texture };
    return r;
}
export function light(scene, r, { env = 0.55, key = 2.6, size = 9, pos = [-4, 9, 8] } = {}) {
    scene.environment = r.userData.env; scene.environmentIntensity = env;
    const d = new THREE.DirectionalLight('#fff', key); d.position.set(...pos); d.castShadow = true;
    d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 40 }); d.shadow.bias = -0.0006; d.shadow.normalBias = 0.03; d.shadow.radius = 5;
    scene.add(d, d.target); return d;
}
// ─── Patterns, painted once ───
const cache = {};
export function pattern(kind, a, b, rx = 1, ry = rx) {
    const key = [kind, a, b, rx, ry].join(); if (cache[key]) return cache[key];
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    x.fillStyle = a; x.fillRect(0, 0, S, S); x.fillStyle = b; x.strokeStyle = b;
    if (kind === 'check') { x.fillRect(0, 0, S / 2, S / 2); x.fillRect(S / 2, S / 2, S / 2, S / 2); }
    if (kind === 'stripe') x.fillRect(0, 0, S / 2, S);
    if (kind === 'bar') x.fillRect(0, 0, S, S / 2);
    if (kind === 'dot') for (const [i, j] of [[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]]) { x.beginPath(); x.arc(i, j, S * 0.2, 0, 7); x.fill(); }
    if (kind === 'wave') { x.lineWidth = S * 0.24; for (const y0 of [-S / 2, 0, S / 2, S, S * 1.5]) { x.beginPath(); for (let i = -8; i <= S + 8; i += 4) x.lineTo(i, y0 + Math.sin(i / S * Math.PI * 2) * S * 0.14); x.stroke(); } }
    if (kind === 'eye') for (const [i, j, r] of [[S / 2, S / 2, 0.44]]) { x.beginPath(); x.arc(i, j, S * r, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(i, j, S * r * 0.62, 0, 7); x.fill(); x.fillStyle = b; x.beginPath(); x.arc(i, j, S * r * 0.3, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
    return (cache[key] = t);
}
const isTex = (v) => v && v.isTexture;
export const gloss = (c, o = {}) => new THREE.MeshPhysicalMaterial({ ...(isTex(c) ? { map: c } : { color: c }), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, ...o });
export const matte = (c, o = {}) => new THREE.MeshStandardMaterial({ ...(isTex(c) ? { map: c } : { color: c }), roughness: 0.75, ...o });
export const chrome = (c = '#ffffff', o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: 0.12, ...o });
export const mesh = (g, m, p, s, r) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) o.position.set(...p); if (s) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); if (r) o.rotation.set(...r); return o; };

// ─── Letters: any glyph as a fat extrusion, 1 unit tall, centred ───
export function shapes(d) { return new SVGLoader().parse(`<svg><path d="${d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p)); }
export function letter(font, ch, { depth = 0.35, bevel = 0.05, seg = 6, norm = true, curve = 14 } = {}) {
    const g = G[font][ch], h = norm ? g.y1 - g.y0 : 70;
    const geo = new THREE.ExtrudeGeometry(shapes(g.d), { depth: depth * h, bevelEnabled: true, bevelThickness: bevel * h, bevelSize: bevel * h * 0.8, bevelOffset: -bevel * h * 0.35, bevelSegments: seg, curveSegments: curve });
    geo.translate(-(g.x0 + g.x1) / 2, -(g.y0 + g.y1) / 2, -depth * h / 2); geo.scale(1 / h, 1 / h, 1 / h);
    geo.userData = { w: (g.x1 - g.x0) / h, adv: g.adv / h }; return geo;
}
const blob = (pts, depth, bevel, closed = true) => {
    const cv = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), closed, 'centripetal').getPoints(120);
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(cv.map((p) => new THREE.Vector2(p.x, p.y))), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 12 });
    g.translate(0, 0, -depth / 2); return g;
};
const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
const grp = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };
const ball = (r, n = 32) => new THREE.SphereGeometry(r, n, n / 2);

// ─── The things ───
// a book with no cover image gets its title set on the cloth
const clothCover = (title = '', cloth) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), t = new THREE.CanvasTexture(c); c.width = 400; c.height = 600; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const draw = () => {
        x.fillStyle = cloth; x.fillRect(0, 0, 400, 600); x.fillStyle = '#120c14'; x.fillRect(0, 470, 400, 26); x.fillRect(0, 512, 400, 10);
        const words = title.split(' '); let z = 96; do { x.font = `${z -= 4}px Shrikhand, serif`; } while (z > 30 && words.some((w) => x.measureText(w).width > 330));
        const lines = []; words.forEach((w) => { const l = lines.at(-1); l && x.measureText(`${l} ${w}`).width < 335 ? lines[lines.length - 1] = `${l} ${w}` : lines.push(w); }); lines.forEach((l, i) => x.fillText(l, 34, 60 + z * (i + .8))); t.needsUpdate = true;
    };
    draw(); document.fonts.load('60px Shrikhand').then(() => { draw(); window.dispatchEvent(new Event('resize')); }); return gloss('#fff', { map: t });
};
export const things = {
    // a chess-knight of a horse
    horse(body = C.cobalt, mane = C.orange) {
        const head = blob([[-.62, -.95], [-.55, -.35], [-.42, .1], [-.3, .5], [-.12, .82], [.02, 1.12], [.14, .86], [.38, .66], [.62, .34], [.84, .06], [.8, -.16], [.6, -.24], [.4, -.1], [.18, -.06], [.2, -.3], [.42, -.62], [.55, -.95]], .32, .16);
        const mn = blob([[-.1, .98], [-.36, .88], [-.44, .66], [-.62, .56], [-.6, .32], [-.8, .18], [-.72, -.08], [-.9, -.26], [-.78, -.5], [-.52, -.5], [-.4, 0], [-.22, .5]], .3, .13);
        return grp(mesh(head, gloss(body)), mesh(mn, gloss(mane)), mesh(ball(.085), gloss('#fff'), [.26, .42, .3]), mesh(ball(.05), gloss(C.ink), [.28, .42, .37]), mesh(ball(.085), gloss('#fff'), [.26, .42, -.3]), mesh(ball(.05), gloss(C.ink), [.28, .42, -.37]),
            mesh(ball(.04), gloss(C.ink), [.8, .02, .24]), mesh(new THREE.CylinderGeometry(.82, .92, .24, 40), [gloss(mane), gloss(mane), gloss(pattern('eye', mane, C.cream))], [-.03, -1.12, 0]), mesh(new THREE.TorusGeometry(.8, .09, 16, 48), gloss(body), [-.03, -.98, 0], 1, [Math.PI / 2, 0, 0]));
    },
    hen(body = C.cream, wing = C.yellow) {
        const red = gloss(C.red), w = gloss(body), wn = gloss(wing), parts = [mesh(ball(.72), w, [-.08, -.12, 0], [1.08, .92, .9]), mesh(ball(.4), w, [.52, .52, 0]), mesh(new THREE.CapsuleGeometry(.33, .5, 8, 24), w, [.34, .22, 0], 1, [0, 0, -.6]), mesh(new THREE.ConeGeometry(.13, .34, 20), gloss(C.orange), [.98, .5, 0], 1, [0, 0, -Math.PI / 2]), mesh(ball(.12), red, [.86, .26, 0], [.8, 1.3, .8])];
        [[.36, .92, .15], [.54, .99, .17], [.71, .9, .13]].forEach(([x, y, r]) => parts.push(mesh(ball(r), red, [x, y, 0], [1, 1.15, .7])));
        [[-.78, .3, .3, .7], [-.9, .06, .27, 1.05], [-.62, .52, .27, .35]].forEach(([x, y, r, a]) => parts.push(mesh(ball(r), wn, [x, y, 0], [.62, 1.35, .5], [0, 0, a])));
        for (const s of [1, -1]) parts.push(mesh(ball(.07), gloss(C.ink), [.68, .6, s * .33]), mesh(ball(.42), wn, [-.18, -.08, s * .58], [1.1, .72, .32], [0, 0, -.25]), mesh(new THREE.CylinderGeometry(.05, .05, .36, 12), gloss(C.orange), [-.05, -.92, s * .24]), mesh(ball(.15), gloss(C.orange), [.04, -1.09, s * .24], [1.3, .35, .9]));
        return grp(...parts);
    },
    fish(a = C.sky, b = C.pink) {
        const st = pattern('stripe', a, b, 5, 1), body = mesh(ball(.7, 48), gloss(st), [0, 0, 0], [1.25, .82, .52]);
        const tail = blob([[-.75, 0], [-1.05, .28], [-1.42, .58], [-1.3, .12], [-1.24, 0], [-1.3, -.12], [-1.42, -.58], [-1.05, -.28]], .1, .09), fin = blob([[-.35, .42], [-.2, .82], [.12, .9], [.42, .5]], .08, .08);
        const p = [body, mesh(tail, gloss(b)), mesh(fin, gloss(b)), mesh(new THREE.TorusGeometry(.13, .06, 14, 28), gloss(C.red), [.86, -.04, 0], 1, [0, Math.PI / 2, 0])];
        for (const s of [1, -1]) p.push(mesh(ball(.16), gloss('#fff'), [.48, .16, s * .26]), mesh(ball(.09), gloss(C.ink), [.53, .17, s * .37]), mesh(ball(.2), gloss(b), [-.05, -.12, s * .36], [1.2, .6, .3], [0, 0, .5]));
        return grp(...p);
    },
    boba(tea = '#e7a86e', straw = [C.pink, '#ffffff']) {
        const p = [mesh(lathe([[0, -1], [.48, -1], [.54, -.95], [.7, .52], [.7, .56], [0, .56]]), new THREE.MeshPhysicalMaterial({ color: tea, roughness: .15, clearcoat: 1, transparent: true, opacity: .84 })),
            mesh(lathe([[0, .5], [.63, .5], [.66, .55], [0, .56]]), gloss('#fff6e6')), mesh(new THREE.SphereGeometry(.69, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .05, clearcoat: 1, transparent: true, opacity: .28 }), [0, .58, 0], [1, .75, 1]),
            mesh(new THREE.TorusGeometry(.71, .055, 14, 56), gloss('#fff'), [0, .57, 0], 1, [Math.PI / 2, 0, 0]), mesh(new THREE.CylinderGeometry(.115, .115, 1.7, 24), gloss(pattern('bar', ...straw, 1, 5)), [.16, .95, 0], 1, [0, 0, -.18])];
        const pearl = gloss('#1c0d0a'); let n = 0;
        for (let l = 0; l < 3; l++) for (let i = 0; i < 9 - l; i++) { const a = i / (9 - l) * 6.283 + l * .5 + (n++ % 3) * .1, r = .44 + l * .03; p.push(mesh(ball(.115, 16), pearl, [Math.cos(a) * r, -.84 + l * .19, Math.sin(a) * r])); }
        return grp(...p);
    },
    dumbbell(a = C.lime, b = C.wine) {
        const hex = new THREE.ExtrudeGeometry(new THREE.Shape([...Array(6)].map((_, i) => new THREE.Vector2(Math.cos(i * 1.0472) * .52, Math.sin(i * 1.0472) * .52))), { depth: .34, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 5 }); hex.translate(0, 0, -.17); hex.rotateY(Math.PI / 2);
        return grp(mesh(hex, gloss(a), [-.78, 0, 0]), mesh(hex, gloss(a), [.78, 0, 0]), mesh(new THREE.CylinderGeometry(.15, .15, 1.3, 24), chrome(b), [0, 0, 0], 1, [0, 0, Math.PI / 2]));
    },
    column(a = C.cream, b = C.lilac, h = 1.7) {
        const sh = new THREE.Shape(); for (let i = 0; i <= 160; i++) { const t = i / 160 * 6.2832, r = .46 - .06 * Math.abs(Math.sin(t * 7)); i ? sh.lineTo(Math.cos(t) * r, Math.sin(t) * r) : sh.moveTo(r, 0); }
        const fl = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); fl.translate(0, 0, -h / 2); fl.rotateX(Math.PI / 2);
        const m = matte(a, { roughness: .5 }), n = gloss(b), y = h / 2, p = [mesh(fl, m)];
        for (const s of [1, -1]) p.push(mesh(new THREE.TorusGeometry(.47, .1, 16, 48), n, [0, s * y, 0], 1, [Math.PI / 2, 0, 0]), mesh(new RoundedBoxGeometry(1.28, .2, 1.28, 4, .05), m, [0, s * (y + .18), 0]));
        for (const s of [1, -1]) p.push(mesh(new THREE.TorusGeometry(.17, .085, 14, 32), n, [s * .56, y - .06, .5]), mesh(new THREE.TorusGeometry(.17, .085, 14, 32), n, [s * .56, y - .06, -.5]));
        return grp(...p);
    },
    book(id, cloth = C.red, t = .3) {
        const src = /^(covers|data:)/.test(COVERS[id] || '') && COVERS[id], tx = src && new THREE.TextureLoader().load(src); if (tx) { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; }
        const c = gloss(cloth), cov = tx ? matte(tx, { roughness: .4 }) : clothCover(TITLES[id], cloth), w = 1.24, h = 1.86;
        const pages = mesh(new THREE.BoxGeometry(w - .08, h - .1, t - .06), matte(pattern('stripe', '#fff7e4', '#e9dcc0', 14, 1)), [.02, 0, 0]);
        const front = mesh(new RoundedBoxGeometry(w, h, .05, 3, .02), c, [0, 0, t / 2]), back = mesh(new RoundedBoxGeometry(w, h, .05, 3, .02), c, [0, 0, -t / 2]);
        return grp(pages, front, back, mesh(new RoundedBoxGeometry(.06, h, t + .05, 3, .025), c, [-w / 2, 0, 0]), mesh(new THREE.PlaneGeometry(w - .01, h - .01), cov, [0, 0, t / 2 + .027]), mesh(new THREE.PlaneGeometry(w - .01, h - .01), cov, [0, 0, -t / 2 - .027], 1, [0, Math.PI, 0]));
    },
    heart(m = gloss(C.pink)) {
        const s = new THREE.Shape(); s.moveTo(0, -.8); s.bezierCurveTo(-1.5, .15, -.85, 1.15, 0, .45); s.bezierCurveTo(.85, 1.15, 1.5, .15, 0, -.8);
        const g = new THREE.ExtrudeGeometry(s, { depth: .22, bevelEnabled: true, bevelSize: .2, bevelThickness: .26, bevelSegments: 12, curveSegments: 32 }); g.translate(0, 0, -.11); return grp(mesh(g, m));
    },
    star(m = gloss(C.yellow)) {
        const pts = [...Array(10)].map((_, i) => { const a = i / 10 * 6.2832 + Math.PI / 2, r = i % 2 ? .42 : .86; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); });
        const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: .16, bevelEnabled: true, bevelSize: .12, bevelThickness: .2, bevelSegments: 8 }); g.translate(0, 0, -.08); return grp(mesh(g, m));
    },
    disco(r = .85) {
        const g = new THREE.SphereGeometry(r, 26, 16).toNonIndexed(), p = g.attributes.position, cols = [], pal = ['#ffffff', '#ff8fc6', '#8fd4ff', '#ffe27a', '#d9b8ff'].map((c) => new THREE.Color(c)); let k = 0;
        for (let i = 0; i < p.count; i += 6) { const c = pal[(k++ * 7) % 5]; for (let j = 0; j < 6; j++) cols.push(c.r, c.g, c.b); }
        g.setAttribute('color', new THREE.Float32BufferAttribute(cols.slice(0, p.count * 3), 3)); g.computeVertexNormals();
        return grp(mesh(g, chrome('#fff', { vertexColors: true, flatShading: true, roughness: .08, envMapIntensity: 2.2 })), mesh(new THREE.CylinderGeometry(.13, .16, .2, 20), chrome('#ffd21c'), [0, r + .05, 0]));
    },
};
