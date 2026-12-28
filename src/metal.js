// Six objects and four small ones, all cut from the same family: steel, anodised metal, mirror and glass.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), V2 = (x, y) => new THREE.Vector2(x, y);

// ─── The studio: a dark room with a few coloured softboxes. This is all the metal ever sees. ───
export function studio(r) {
    const s = new THREE.Scene(), box = (c, k, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(mix(vec3(.05,.045,.07),vec3(.22,.24,.3),smoothstep(-.3,.9,y)),1.);}' })));
    box('#ffffff', 7, 9, 4, [0, 11, 4]); box('#ffffff', 5, 1.6, 13, [-10, 2, 6]); box('#ff9ac4', 6, 3.4, 12, [-9, 1, -3]); box('#8fd6ff', 7, 2.6, 13, [10, 2, 3]); box('#ffffff', 6, .7, 13, [8, 1, 8]);
    box('#ffc27a', 5, 8, 2, [3, -8, 7]); box('#b79bff', 5, 9, 2.4, [-4, -5, 10]); box('#9dffd9', 4, 5, 5, [4, 5, -11]); box('#ffffff', 3, 10, .5, [0, 5, 12]); box('#ffffff', 5, .5, 9, [-3.4, 3, 12]);
    return new THREE.PMREMGenerator(r).fromScene(s, 0, .1, 60, { size: 512 }).texture;
}

// ─── Surfaces ───
const tex = (w, h, draw, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
const rnd = ((a) => () => ((a = Math.imul(a ^ a >>> 15, a | 1)) ^ (a += Math.imul(a ^ a >>> 7, a | 61)), ((a ^ a >>> 14) >>> 0) / 4294967296))(77);
const brushed = (rx = 1, ry = 1) => tex(512, 512, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = rnd() * 255 | 0; x.fillStyle = `rgba(${v},${v},${v},.16)`; x.fillRect(rnd() * w - 80, rnd() * h, 60 + rnd() * 420, 1); } }, rx, ry);
const hammered = (rx, ry) => tex(512, 512, (x, w, h) => { x.fillStyle = '#999'; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const X = rnd() * w, Y = rnd() * h, q = 18 + rnd() * 20; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const g = x.createRadialGradient(X + dx, Y + dy, 0, X + dx, Y + dy, q); g.addColorStop(0, 'rgba(40,40,40,.75)'); g.addColorStop(.8, 'rgba(130,130,130,.35)'); g.addColorStop(1, 'rgba(200,200,200,0)'); x.fillStyle = g; x.beginPath(); x.arc(X + dx, Y + dy, q, 0, 7); x.fill(); } } }, rx, ry);
export const metal = (c = '#dfe2e8', o = {}) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: .14, ...o });
const oil = (c, o = {}) => metal(c, { iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [260, 260], ...o });
const glass = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .03, metalness: 0, transparent: true, opacity: .16, envMapIntensity: 1.7, side: THREE.DoubleSide, depthWrite: false, iridescence: .6, iridescenceIOR: 1.5, ...o });
const G = (...k) => { const g = new THREE.Group(); g.add(...k); return g; }, M = (g, m, p = [0, 0, 0], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); return o; };
const lathe = (p, n = 96, round = 40) => new THREE.LatheGeometry(round ? new THREE.SplineCurve(p.map((a) => V2(...a))).getPoints(round) : p.map((a) => V2(...a)), n);
const tube = (p, q, closed = false, n = 80) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, closed), n, q, 20, closed);

export const make = {
    // a steel book, its cover cut with one ring for every ten books or so
    book() {
        const cut = tex(1024, 1536, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#000'; x.lineWidth = 11; for (let i = 1; i < 20; i++) { x.beginPath(); x.arc(w * .5, h * .36, i * 46, 0, 7); x.stroke(); } x.fillStyle = '#fff'; x.fillRect(0, h * .7, w, h * .3); x.fillStyle = '#000'; x.font = '800 330px Anybody, sans-serif'; x.textAlign = 'center'; x.fillText('72', w / 2, h * .905, w * .8); x.lineWidth = 8; x.strokeRect(46, 46, w - 92, h - 92); });
        const face = metal('#a9cdf2', { bumpMap: cut, bumpScale: 9, roughness: .2, roughnessMap: null, iridescence: .7, iridescenceIOR: 1.6, iridescenceThicknessRange: [380, 380] }), plate = metal('#9fc4ea', { roughness: .24, bumpMap: brushed(1, 2), bumpScale: 1.2 }), leaf = metal('#f3f0ea', { roughness: .2 });
        const g = G(M(new RoundedBoxGeometry(1.42, 2.06, .07, 5, .03), plate, [0, 0, .24]), M(new RoundedBoxGeometry(1.42, 2.06, .07, 5, .03), plate, [0, 0, -.24]), M(new THREE.PlaneGeometry(1.36, 2), face, [0, 0, .2762]), M(new THREE.CylinderGeometry(.275, .275, 2.06, 40, 1, false, Math.PI, Math.PI), plate, [-.7, 0, 0]));
        for (let i = 0; i < 9; i++) g.add(M(new RoundedBoxGeometry(1.32, 1.94, .034, 2, .012), leaf, [-.02 + (i % 3) * .006, 0, -.176 + i * .044]));
        g.rotation.y = -.5; return { o: G(g), h: 2.06, w: 1.7 };
    },
    // a fountain pen nib with a heart where the breather hole goes
    nib() {
        const wide = (u) => (u < .62 ? .035 + .56 * Math.sin(Math.min(1, u / .62) * Math.PI / 2) ** 1.25 : THREE.MathUtils.lerp(.595, .4, THREE.MathUtils.smoothstep(u, .62, .8))), n = 90, m = 40, R = .62;
        const sheet = (r) => { const p = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, v = j / m * 2 - 1, a = v * wide(u) / R; p.push(Math.sin(a) * r, u * 2.1 - 1.3, Math.cos(a) * r - R + (1 - u) ** 2 * -.1); uv.push(.5 + v * wide(u) / 1.2, u); if (i < n && j < m) { const k = i * (m + 1) + j; ix.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
        const W = 1024, H = 1792, hole = tex(W, H, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000'; x.fillRect(W / 2 - 7, H * .52, 14, H * .48); const y = H * .5; x.beginPath(); x.moveTo(W / 2, y + 95); x.bezierCurveTo(W / 2 - 190, y - 40, W / 2 - 80, y - 150, W / 2, y - 55); x.bezierCurveTo(W / 2 + 80, y - 150, W / 2 + 190, y - 40, W / 2, y + 95); x.fill(); });
        const lines = tex(W, H, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#000'; x.lineWidth = 9; for (const k of [.8, .7]) { x.beginPath(); for (const s of [-1, 1]) for (let i = 0; i <= 60; i++) { const u = .2 + i / 60 * .72; x[i ? 'lineTo' : 'moveTo'](W / 2 + s * k * wide(u) / 1.2 * W, H * (1 - u)); } x.stroke(); } x.lineWidth = 6; for (let i = 0; i < 13; i++) { x.beginPath(); x.arc(W / 2, H * .5, 170 + i * 26, Math.PI * 1.22, Math.PI * 1.78); x.stroke(); } });
        const skin = oil('#ffc6da', { alphaMap: hole, alphaTest: .5, bumpMap: lines, bumpScale: 7, side: THREE.DoubleSide, roughness: .16, iridescenceThicknessRange: [330, 330] });
        const g = G(M(sheet(R), skin), M(sheet(R - .045), metal('#c98aa5', { alphaMap: hole, alphaTest: .5, side: THREE.DoubleSide })), M(new THREE.SphereGeometry(.052, 24, 16), metal('#fff'), [0, -1.3, -.12]), M(lathe([[.36, .7], [.4, .74], [.4, .84], [.37, .87], [.37, .9], [.45, .93], [.45, 1.0], [.41, 1.03], [.43, 1.3], [.45, 1.62], [0, 1.64]], 96, 0), metal('#e9e6ee', { roughness: .1 }), [0, -.1, -.32]));
        g.children[3].geometry.computeVertexNormals(); g.position.y = -.1; g.rotation.set(.12, -.42, .3); return { o: G(g), h: 2.9, w: 1.7, float: true };
    },
    // an amphora with a Greek key etched round its waist
    amphora() {
        const key = (x, X, Y, s) => { x.beginPath(); [[0, 5], [0, 0], [5, 0], [5, 4], [2, 4], [2, 2], [3.4, 2]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](X + a * s, Y + b * s)); x.stroke(); };
        const etch = tex(2048, 1024, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#000'; x.lineWidth = 9; const s = 12.8, n = 25, y = h * .53; for (let i = 0; i < n; i++) key(x, i * w / n + 8, y, s); for (const q of [-26, 90]) { x.beginPath(); x.moveTo(0, y + q); x.lineTo(w, y + q); x.stroke(); } x.lineWidth = 6; for (let i = 0; i < 40; i++) { x.beginPath(); const X = (i + .5) * w / 40; x.moveTo(X - 17, h * .93); x.lineTo(X, h * .66); x.lineTo(X + 17, h * .93); x.stroke(); } });
        const body = lathe([[.26, -1.08], [.27, -1.02], [.17, -.94], [.17, -.86], [.3, -.66], [.56, -.22], [.68, .16], [.62, .46], [.4, .66], [.22, .76], [.19, .92], [.2, 1.12], [.27, 1.2], [.31, 1.25], [.3, 1.3], [.24, 1.3], [.15, 1.2]], 128, 140), a = oil('#9fe3c6', { bumpMap: etch, bumpScale: 9, roughness: .17, iridescenceThicknessRange: [210, 210] }), b = metal('#d8efe5', { roughness: .12 });
        const g = G(M(body, a, [0, 0, 0], [0, -1.6, 0])); for (const s of [1, -1]) g.add(M(tube([V(s * .2, 1.12), V(s * .44, 1.17), V(s * .6, 1), V(s * .62, .72), V(s * .54, .5)], .052), b));
        g.rotation.y = .35; return { o: G(g), h: 2.4, w: 1.4, base: -1.09 };
    },
    // bubble tea in real glass, with ball bearings for pearls
    boba() {
        const wall = lathe([[.44, -1], [.5, -.96], [.72, .62], [.76, .66], [.76, .7], [.7, .7]], 96, 0), g = new THREE.Group(), rim = metal('#e8e8ee', { roughness: .08 });
        const tea = M(lathe([[0, -.95], [.455, -.95], [.655, .46], [.63, .48], [0, .48]], 96, 0), new THREE.MeshPhysicalMaterial({ color: '#e39a63', roughness: .22, transparent: true, opacity: .74, clearcoat: 1, clearcoatRoughness: .05, depthWrite: false, emissive: '#7a3a16', emissiveIntensity: .5 })); tea.renderOrder = 2;
        const cup = M(wall, glass({ opacity: .24, envMapIntensity: 2.6 })); cup.renderOrder = 3; const lid = M(new THREE.SphereGeometry(.72, 64, 24, 0, 7, 0, Math.PI / 2), glass({ opacity: .17, envMapIntensity: 2.6 }), [0, .7, 0]); lid.scale.y = .72; lid.renderOrder = 4;
        const pearls = new THREE.InstancedMesh(new THREE.SphereGeometry(.115, 28, 20), metal('#6f6873', { roughness: .08 }), 34), m = new THREE.Matrix4(); let k = 0;
        for (const [y, n, q] of [[-.83, 9, .35], [-.8, 4, .13], [-.64, 9, .39], [-.6, 4, .15], [-.45, 7, .4], [-.36, 1, .1]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + y * 9; m.setPosition(Math.cos(a) * q, y + Math.sin(i * 5.1) * .03, Math.sin(a) * q); pearls.setMatrixAt(k++, m); }
        pearls.count = k; pearls.renderOrder = 1;
        const straw = G(M(new THREE.CylinderGeometry(.095, .095, 2.7, 40, 1, true), metal('#ffcfae', { side: THREE.DoubleSide, roughness: .1 }))); straw.position.set(.1, .42, 0); straw.rotation.z = -.13;
        g.add(pearls, straw, tea, cup, lid, M(new THREE.TorusGeometry(.755, .035, 20, 96), rim, [0, .7, 0], [Math.PI / 2, 0, 0]), M(new THREE.TorusGeometry(.45, .03, 16, 96), rim, [0, -.98, 0], [Math.PI / 2, 0, 0])); return { o: G(g), h: 2.8, w: 1.55, base: -1.02 };
    },
    // the same drink, made to be drunk: every sip sends pearls up the straw and out
    cup() {
        const N = 33, q = .108, g = new THREE.Group(), rim = metal('#eceaf0', { roughness: .08 }), wide = (y) => .455 + (y + .95) / 1.41 * .2, TOP = .46, LOW = -.93;
        const brew = (y) => lathe([[0, -.95], [.455, -.95], [wide(y), y], [wide(y) - .02, y + .012], [0, y + .012]], 72, 0);
        const tea = M(brew(TOP), new THREE.MeshPhysicalMaterial({ color: '#a8541f', roughness: .16, transparent: true, opacity: .7, clearcoat: 1, clearcoatRoughness: .05, depthWrite: false, emissive: '#a8480f', emissiveIntensity: .75, envMapIntensity: .55 })); tea.renderOrder = 2;
        const wall = M(lathe([[.44, -1], [.5, -.96], [.72, .62], [.76, .66], [.76, .7], [.7, .7]], 96, 0), glass({ opacity: .26, envMapIntensity: 3 })); wall.renderOrder = 4; const lid = M(new THREE.SphereGeometry(.72, 64, 24, 0, 7, 0, Math.PI / 2), glass({ opacity: .15, envMapIntensity: 2.4 }), [0, .7, 0]); lid.scale.y = .72; lid.renderOrder = 5;
        const straw = M(new THREE.CylinderGeometry(.128, .128, 2.75, 48, 1, true), glass({ color: '#ff3f8e', opacity: .55, envMapIntensity: 2.2, roughness: .06 }), [.1, .44, 0], [0, 0, -.13]); straw.renderOrder = 3; const lip = M(new THREE.TorusGeometry(.128, .014, 12, 48), rim, [.1 + 1.375 * Math.sin(.13), .44 + 1.375 * Math.cos(.13), 0], [Math.PI / 2, .13, 0]);
        const foot = V(.1 - 1.3 * Math.sin(.13), .44 - 1.3 * Math.cos(.13)), mouth = V(.1 + 1.4 * Math.sin(.13), .44 + 1.4 * Math.cos(.13));
        const pearls = new THREE.InstancedMesh(new THREE.SphereGeometry(q, 32, 24), metal('#3a2430', { roughness: .08, envMapIntensity: 1.5 }), N), m = new THREE.Matrix4(), rest = []; pearls.frustumCulled = false; pearls.renderOrder = 1;
        for (const [y, n, a] of [[-.835, 9, .335], [-.83, 4, .15], [-.65, 9, .36], [-.64, 4, .15], [-.46, 7, .37]]) for (let i = 0; i < n; i++) { const t = i / n * 6.283 + y * 9; rest.push(V(Math.cos(t) * a, y + Math.sin(i * 5.1) * .025, Math.sin(t) * a)); } rest.reverse(); // the top of the pile goes first
        const at = rest.map((p) => ({ p: p.clone(), k: 1, t: -1, wait: 0, go: null })), put = () => { at.forEach((b, i) => { m.makeScale(b.k, b.k, b.k); m.setPosition(b.p); pearls.setMatrixAt(i, m); }); pearls.instanceMatrix.needsUpdate = true; }; put();
        let level = TOP, want = TOP, left = N; const ease = (u) => u * u * (3 - 2 * u), a = V(0, 0), b0 = V(0, 0);
        const o = G(g); g.add(pearls, straw, lip, tea, wall, lid, M(new THREE.TorusGeometry(.755, .035, 20, 96), rim, [0, .7, 0], [Math.PI / 2, 0, 0]), M(new THREE.TorusGeometry(.45, .03, 16, 96), rim, [0, -.98, 0], [Math.PI / 2, 0, 0]));
        return { o, busy: () => at.some((b) => b.t >= 0) || Math.abs(level - want) > .002, get left() { return left; },
            sip(n, of, done) { for (let i = 0; i < 3 && left; i++) { const b = at[N - left--]; b.t = 0; b.wait = i * .1; b.go = 'up'; b.done = i ? null : done; } want = TOP + (LOW - TOP) * n / of; },
            fill(quick) { left = N; want = TOP; at.forEach((b, i) => { b.p.copy(rest[i]); b.k = 1; b.done = null; b.t = quick ? -1 : 0; b.go = 'in'; b.wait = (N - i) * .018; b.v = 0; if (!quick) b.p.y += 2.6; }); if (quick) level = TOP; put(); },
            drain(n, of) { while (left > N - n * 3 && left) { const b = at[N - left--]; b.k = 0; b.t = -1; } level = want = TOP + (LOW - TOP) * n / of; tea.geometry.dispose(); tea.geometry = brew(level); tea.visible = level > LOW + .02; put(); },
            step(dt, target) { // target: where the word is, in the cup's own space
                if (Math.abs(level - want) > .002) { level += (want - level) * Math.min(1, dt * 4.5); tea.geometry.dispose(); tea.geometry = brew(level); tea.visible = level > LOW + .02; }
                at.forEach((b, i) => { if (b.t < 0) return; if (b.wait > 0) { b.wait -= dt; return; } b.t += dt;
                    if (b.go === 'in') { b.v += 16 * dt; b.p.y -= b.v * dt; if (b.p.y <= rest[i].y) { if (b.v > 1.6) { b.p.y = rest[i].y; b.v *= -.22; } else { b.p.copy(rest[i]); b.t = -1; } } return; }
                    const t = b.t; if (t < .22) b.p.lerpVectors(rest[i], foot, ease(t / .22)); else if (t < .62) { const u = (t - .22) / .4; b.p.lerpVectors(foot, mouth, u * (.55 + .45 * u)); } else { const u = Math.min(1, (t - .62) / .5); a.copy(mouth).addScaledVector(b0.subVectors(mouth, foot).normalize(), .55); const v = 1 - u; b.p.set(0, 0, 0).addScaledVector(mouth, v * v).addScaledVector(a, 2 * v * u).addScaledVector(target, u * u); b.k = 1 - .45 * u; if (u >= 1) { b.k = 0; b.t = -1; b.done?.(); b.done = null; } } });
                put();
            } };
    },
    // the one that got away left an egg
    egg() {
        const p = []; for (let i = 0; i <= 64; i++) { const t = i / 64 * Math.PI, y = -Math.cos(t); p.push([Math.max(0, Math.sin(t) * (.74 - .13 * y)), y * .98 + .22]); }
        const shell = metal('#ffd76a', { roughness: .13, bumpMap: hammered(2, 1.4), bumpScale: 2.6 }), cup = metal('#ece9e4', { roughness: .08 });
        return { o: G(M(lathe(p, 128, 0), shell), M(lathe([[.5, -1.12], [.52, -1.08], [.4, -1.02], [.17, -.92], [.15, -.82], [.3, -.72], [.56, -.5], [.68, -.28], [.71, -.27], [.71, -.31], [.6, -.52], [.3, -.77]], 128, 110), cup)), h: 2.35, w: 1.45, base: -1.12 };
    },
    // a mirror ball, every tile set by hand and slightly off
    ball() {
        const N = 22, q = .98, tiles = [], d = new THREE.Object3D(); for (let i = 0; i < N; i++) { const t = (i + .5) / N * Math.PI, n = Math.max(3, Math.round(2 * N * Math.sin(t))); for (let j = 0; j < n; j++) { const a = j / n * 6.2832; d.position.setFromSphericalCoords(q, t, a); d.lookAt(d.position.clone().multiplyScalar(2)); d.rotateX((rnd() - .5) * .2); d.rotateY((rnd() - .5) * .2); d.scale.set(6.2832 * q * Math.sin(t) / n * .93, Math.PI * q / N * .93, 1); d.updateMatrix(); tiles.push(d.matrix.clone()); } }
        const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, .03), metal('#ffffff', { roughness: .03, envMapIntensity: 2.3 }), tiles.length); tiles.forEach((m, i) => im.setMatrixAt(i, m));
        const spin = G(im, M(new THREE.SphereGeometry(.965, 48, 32), metal('#1a1622', { roughness: .5 }))), g = G(spin, M(new THREE.CylinderGeometry(.13, .17, .14, 40), metal('#eee'), [0, 1.04, 0]), M(new THREE.TorusGeometry(.085, .024, 16, 40), metal('#eee'), [0, 1.18, 0]));
        return { o: g, h: 2.3, w: 2, spin, base: -.99 };
    },
    shoe() {
        const s = new THREE.Shape(), out = [], inn = []; for (let i = 0; i <= 60; i++) { const a = -Math.PI * .28 + i / 60 * Math.PI * 1.56, k = 1 + .12 * Math.sin(a); out.push(V2(Math.cos(a) * .92, Math.sin(a) * 1.05 * k)); inn.push(V2(Math.cos(a) * (.56 - .02 * Math.sin(a)), Math.sin(a) * .7 * k)); } [...out, ...inn.reverse()].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p.x, p.y)); s.closePath();
        for (let i = 0; i < 7; i++) { const a = -.12 + i / 6 * (Math.PI + .24), k = 1 + .12 * Math.sin(a), h = new THREE.Path(); h.absellipse(Math.cos(a) * .75, Math.sin(a) * .89 * k, .05, .05, 0, 7, true); s.holes.push(h); }
        const g = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .06, bevelThickness: .1, bevelSegments: 12, curveSegments: 20 }); g.translate(0, 0, -.08);
        const P = g.attributes.position, N = g.attributes.normal, n = V(0, 0); for (let i = 0; i < P.count; i++) if (Math.abs(N.getZ(i)) > .95) { const x = P.getX(i), y = P.getY(i), r = Math.hypot(x, y / 1.14), k = (r - .75) * 3.6; n.set(x / r * k, y / r * k, Math.sign(N.getZ(i))).normalize(); N.setXYZ(i, n.x, n.y, n.z); } // the face reads as gently domed
        return { o: G(G(M(g, oil('#f1e6f7', { roughness: .1, iridescenceThicknessRange: [300, 300] })))), h: 2.2, w: 2 };
    },
    // the same egg, but with the courtyard running inside it
    pet(screen) {
        const egg = (s, dx = 0) => { const p = []; for (let i = 0; i < 180; i++) { const a = i / 180 * Math.PI * 2, y = Math.sin(a); p.push(V2(Math.cos(a) * (.93 - y * .1) * s - dx, y * 1.13 * s)); } return new THREE.Shape(p); }, slab = (sh, d, b, n = 4) => toCreasedNormals(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: n, curveSegments: 40 }), .7);
        const wrap = (g) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i += 3) { const a = [0, 1, 2].map((j) => Math.atan2(p.getY(i + j), p.getX(i + j))); if (Math.max(...a) - Math.min(...a) > 3) a.forEach((v, j) => { if (v < 0) a[j] = v + Math.PI * 2; }); a.forEach((v, j) => uv.setXY(i + j, v * 6 / (Math.PI * 2), p.getZ(i + j) - Math.hypot(p.getX(i + j), p.getY(i + j)))); } return g; }; // the hammering follows the rim round
        const rr = (C, w, h, q, x = -w / 2, y = -h / 2) => { const s = new C(); s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.quadraticCurveTo(x + w, y, x + w, y + q); s.lineTo(x + w, y + h - q); s.quadraticCurveTo(x + w, y + h, x + w - q, y + h); s.lineTo(x + q, y + h); s.quadraticCurveTo(x, y + h, x, y + h - q); s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y); return s; };
        const gold = metal('#ffd45e', { bumpMap: hammered(1, 1), bumpScale: 4, roughness: .12 }), steel = metal('#f1f1f6', { roughness: .27 }), red = metal('#f0402c', { roughness: .17 }), bright = metal('#f4f5fa', { roughness: .07 }), dark = metal('#22242c', { roughness: .22 }), SY = .24, sw = 1.1, sh = .84;
        const frame = rr(THREE.Shape, sw + .2, sh + .2, .15); frame.holes.push(rr(THREE.Path, sw - .02, sh - .02, .07));
        const map = new THREE.CanvasTexture(screen); map.colorSpace = THREE.SRGBColorSpace; map.generateMipmaps = false; map.minFilter = map.magFilter = THREE.LinearFilter; const lit = new THREE.MeshBasicMaterial({ map, toneMapped: false }); lit.userData.raw = true;
        const cover = M(new THREE.PlaneGeometry(sw, sh), glass({ opacity: .1, envMapIntensity: 1.1, side: THREE.FrontSide }), [0, SY, .425]); cover.renderOrder = 3; const pane = M(new THREE.PlaneGeometry(sw, sh), lit, [0, SY, .36]);
        const start = metal('#ff5a48', { roughness: .16, emissive: '#ff2a1a', emissiveIntensity: .5 }), dome = (q, mat, x, y, h = .05) => G(M(new THREE.TorusGeometry(q + .025, .022, 16, 48), bright, [x, y, .37]), (() => { const o = M(new THREE.SphereGeometry(q, 40, 20, 0, 7, 0, Math.PI / 2), mat, [x, y, .36], [Math.PI / 2, 0, 0]); o.scale.y = h / q * 1.6; return o; })());
        const cross = new THREE.Shape(); const a = .062, b = .185; [[-a, b], [a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a]].forEach(([x, y], i) => cross[i ? 'lineTo' : 'moveTo'](x, y));
        const mark = tex(256, 256, (x, w) => { x.clearRect(0, 0, w, w); x.fillStyle = '#24262e'; x.font = '900 190px "Noto Serif SC", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('鄔', w / 2, w / 2 + 8); }); const name = new THREE.MeshBasicMaterial({ map: mark, transparent: true, depthWrite: false }); name.userData.raw = true;
        const g = G(M(wrap(slab(egg(1), .34, .2, 16)), gold, [0, 0, -.22]), M(slab(egg(.79), .03, .02), steel, [0, 0, .29]), M(slab(frame, .05, .022, 5), red, [0, SY, .36]), pane, cover, M(slab(cross, .05, .018), red, [-.36, -.52, .35]), dome(.135, start, .4, -.47), dome(.062, bright, .17, -.65), M(new THREE.PlaneGeometry(.17, .17), name, [0, -.79, .345]), M(new THREE.TorusGeometry(.12, .032, 20, 48), bright, [0, 1.200, .02]), M(new THREE.CylinderGeometry(.09, .13, .09, 32), bright, [0, 1.110, .02]));
        for (let i = 0; i < 3; i++) g.add(M(new THREE.CapsuleGeometry(.012, .1, 4, 12), dark, [.02 + i * .05 - .07, -.42, .345], [0, 0, -.35])); return { o: G(g), pane, cover: cover.material, start, map, sw, sh };
    },
    pisces() {
        const m = oil('#bfe6ff', { roughness: .07, iridescenceThicknessRange: [420, 420] }), arc = (s) => [...Array(13)].map((_, i) => { const a = (i / 12 - .5) * 2.1; return V(s * (.98 - Math.cos(a) * .74), Math.sin(a) * 1.1); }), caps = [];
        for (const s of [1, -1]) for (const e of [0, 12]) { const p = arc(s)[e]; caps.push(M(new THREE.SphereGeometry(.1, 24, 16), m, [p.x, p.y, 0])); } for (const x of [-.72, .72]) caps.push(M(new THREE.SphereGeometry(.1, 24, 16), m, [x, 0, 0]));
        return { o: G(M(tube(arc(1), .1), m), M(tube(arc(-1), .1), m), M(new THREE.CylinderGeometry(.1, .1, 1.44, 24), m, [0, 0, .0], [0, 0, Math.PI / 2]), ...caps), h: 2.1, w: 1.5 };
    },
};
