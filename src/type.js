// The big words are cut into the metal and filled with the same liquid. Changing a word melts one into the next.
import { LIQUID } from './liquid.js';
const FAM = 'Anybody', STRETCH = [['ultra-condensed', 50], ['extra-condensed', 62.5], ['condensed', 75], ['semi-condensed', 87.5], ['normal', 100], ['semi-expanded', 112.5], ['expanded', 125], ['extra-expanded', 150]];
const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', FS = `#version 300 es
precision highp float; out vec4 o;
uniform sampler2D A, B; uniform vec2 Z, O, V, L, M, S; uniform float X, K, G, T, H, P; uniform vec3 C, W; uniform vec4 Q[8]; uniform vec2 CC; uniform float DD, KK;
${LIQUID}
vec2 pad;
float sd(vec2 p) { vec2 u = p / Z; return mix(texture(A, u).r, texture(B, u).r, K) - G; }
void main() {
    vec2 p = vec2(gl_FragCoord.x, Z.y * X - gl_FragCoord.y) / X; float d = sd(p); if (d < -3.) { o = vec4(0.); return; }
    float e = 1.5; vec2 g = vec2(sd(p + vec2(e, 0.)) - sd(p - vec2(e, 0.)), sd(p + vec2(0., e)) - sd(p - vec2(0., e))) / (2. * e); float gl = length(g); g = gl > .001 ? g / gl : vec2(0.);
    float aa = .75 / X, cut = smoothstep(-aa, aa, d); vec2 deep = vec2(L.x * -9., -H) , view = p + deep; float w = sd(view), pool = smoothstep(-aa, aa, w);
    vec2 u = (O + p) / V.y; float md = length(u - M); u -= S * exp(-md * md * 9.) * .9; vec2 c = u - CC; float r = length(c); u += normalize(c + 1e-4) * exp(-pow((r - DD * 1.15) * 5., 2.)) * exp(-DD * .8) * KK * .12;
    vec2 q = u * 2.3 + vec2(1.3, .4); float h = liqH(q, T), ee = .012, hx = liqH(q + vec2(ee, 0.), T) - h, hy = liqH(q + vec2(0., ee), T) - h;
    vec3 n = normalize(vec3(-hx, -hy, ee * 1.6)), film = liqFilm(h, T); float key = pow(max(dot(n, normalize(vec3(-.5 + L.x * .5, -.62 + L.y * .3, .6))), 0.), 5.), low = pow(max(dot(n, normalize(vec3(.7, .5, .5))), 0.), 5.);
    float far = sd(view + vec2(-L.x * 14. - 4., -H * 1.6)), drop = smoothstep(-H * .5, H * 2.6, far); // the top edge throws a soft shadow down onto the liquid
    vec3 pale = C * (.9 + .16 * key) + (film - .5) * (.2 + .22 * low); pale = mix(pale * mix(vec3(.34, .33, .44), vec3(1.), .25), pale, drop); vec3 ink = vec3(.045, .045, .06) + film * (.03 + .16 * key + .16 * low) + key * key * .1; vec3 liquid = mix(pale, ink, P);
    vec3 wall = mix(vec3(.075, .075, .1) + film * .07, W * .5, P);
    float sh = 0.; for (int i = 0; i < 8; i++) { if (Q[i].z <= 0.) continue; vec2 k = (O + p - Q[i].xy - vec2(-L.x * 16. + 10., 20.)) / (Q[i].zw + 14.); sh = max(sh, 1. - smoothstep(.62, 1.25, length(k))); }
    vec3 col = mix(wall, liquid, pool) * (1. - .5 * sh); float rim = smoothstep(1.6, 0., abs(d - .4)) * max(g.y * .9 + L.x * g.x * .5, 0.); col += rim * mix(.35, .4, P);
    o = vec4(col * cut, cut);
}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), INF = 1e20;
// exact distance to the edge of the lettering, in pixels (Felzenszwalb and Huttenlocher)
const edt = (g, w, h) => { const n = Math.max(w, h), f = new Float64Array(n), z = new Float64Array(n + 1), v = new Uint32Array(n), line = (o, st, len) => { v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = g[o]; for (let q = 1, k = 0, s = 0; q < len; q++) { f[q] = g[o + q * st]; const q2 = q * q; do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], qr = q - r; g[o + q * st] = f[r] + qr * qr; } }; for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w); };
const sdf = (c) => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, a = new Float64Array(w * h), b = new Float64Array(w * h), o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) { const v = d[i * 4 + 3] / 255; a[i] = v === 1 ? 0 : v === 0 ? INF : Math.max(0, .5 - v) ** 2; b[i] = v === 1 ? INF : v === 0 ? 0 : Math.max(0, v - .5) ** 2; } edt(a, w, h); edt(b, w, h); for (let i = 0; i < o.length; i++) o[i] = Math.max(-60, Math.min(60, Math.sqrt(b[i]) - Math.sqrt(a[i]))); return o; };

export default (cv, still) => {
    const g = cv.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) return null;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; }, pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null; g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const U = {}; for (const k of 'ABZOVLMSXKGTHPCWQ'.split('').concat('CC', 'DD', 'KK')) U[k] = g.getUniformLocation(pr, k); g.uniform1i(U.A, 0); g.uniform1i(U.B, 1);
    const ctx = document.createElement('canvas').getContext('2d'); let W = 0, H = 0, ratio = 1, cache = new Map(), from = null, to = null, k = 1, grow = 0, page = 0, tint = [1, 1, 1], depth = 10, base = [.87, .89, .92], cols = base;
    const font = (z, w, s) => `${w} ${s} ${z}px ${FAM}`;
    const upload = (paint) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); paint(x); const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R16F, W, H, 0, g.RED, g.FLOAT, sdf(c)); for (const [n, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, n, v); return t; };
    const box = (host, l, t, w, h) => { if (cv.parentElement !== host) host.append(cv); W = Math.max(2, Math.ceil(w)); H = Math.max(2, Math.ceil(h)); cv.style.cssText = `left:${l}px;top:${t}px;width:${W}px;height:${H}px`; cv.width = Math.round(W * ratio); cv.height = Math.round(H * ratio); g.viewport(0, 0, cv.width, cv.height); cache.forEach((t) => g.deleteTexture(t)); cache = new Map(); };
    const PAD = 14;
    const word = (t) => cache.get(t) || (cache.set(t, upload((x) => { // each line picks the width of the typeface that fits, then stretches the last bit
        const two = innerWidth < 760 && t.includes(' '), L = (two ? [t.slice(0, t.lastIndexOf(' ')), t.slice(t.lastIndexOf(' ') + 1)] : [t]).map((s) => s.toUpperCase()), w = W - PAD * 2, h = (H - PAD * 2 - (two ? 10 : 0)) / L.length; x.fillStyle = '#fff';
        L.forEach((s, i) => { let best; for (const [n] of STRETCH) { x.font = font(200, 900, n); const m = x.measureText('H').actualBoundingBoxAscent, z = 200 * h / m, sx = w / (x.measureText(s).width * h / m); if (!best || Math.abs(Math.log(sx)) < Math.abs(Math.log(best.sx))) best = { n, z, sx }; } x.font = font(best.z, 900, best.n); const m = x.measureText(s), ink = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, asc = m.actualBoundingBoxAscent, tall = asc + m.actualBoundingBoxDescent; x.save(); x.translate(PAD, PAD + i * (h + 10)); x.scale(w / ink, h / tall); x.fillText(s, m.actualBoundingBoxLeft, asc); x.restore(); });
    })), cache.get(t));
    const api = {
        size(r) { ratio = r; if (W) { cv.width = Math.round(W * ratio); cv.height = Math.round(H * ratio); g.viewport(0, 0, cv.width, cv.height); } },
        home(host, t) { api.mode = 'home'; page = 0; const r = host.getBoundingClientRect(); depth = Math.max(5, Math.min(12, r.height * .03)); box(host, -PAD, -PAD, r.width + PAD * 2, r.height + PAD * 2); from = to = word(t); k = 1; grow = 0; },
        to(t) { const n = word(t); if (n === to) return; if (still) { from = to = n; k = 1; return; } if (k < .5) { [from, to, k] = n === from ? [to, from, 1 - k] : [from, n, k]; } else { from = to; to = n; k = 0; } },
        warm(list) { const next = () => { const t = list.shift(); if (t && api.mode === 'home') { word(t); setTimeout(next, 60); } }; setTimeout(next, 400); },
        title(host, els, light, fresh) {
            api.mode = 'page'; page = 1; tint = rgb(light); const b = host.getBoundingClientRect(), rs = els.map((e) => e.getBoundingClientRect()), l = Math.min(...rs.map((r) => r.left)) - PAD, t = Math.min(...rs.map((r) => r.top)) - PAD, R = Math.max(...rs.map((r) => r.right)) + PAD, B = Math.max(...rs.map((r) => r.bottom)) + PAD; depth = Math.max(3, Math.min(8, parseFloat(getComputedStyle(els[0]).fontSize) * .05));
            box(host, l - b.left, t - b.top, R - l, B - t);
            from = to = upload((x) => { x.fillStyle = '#fff'; for (const e of els) { const cs = getComputedStyle(e), z = parseFloat(cs.fontSize), st = parseFloat(cs.fontStretch) || 100, near = STRETCH.reduce((p, c) => (Math.abs(c[1] - st) < Math.abs(p[1] - st) ? c : p))[0], node = e.firstChild, s = node.data, lines = [], q = document.createRange(); for (let i = 0; i < s.length; i++) { q.setStart(node, i); q.setEnd(node, i + 1); const r = q.getBoundingClientRect(), last = lines.at(-1); if (!r.width) continue; if (!last || Math.abs(r.top - last.top) > 4) lines.push({ top: r.top, left: r.left, right: r.right, h: r.height, s: s[i] }); else { last.s += s[i]; last.right = r.right; } } for (const n of lines) { const tx = n.s.trimEnd(); x.font = font(z, 800, near); const m = x.measureText(tx), full = x.measureText(n.s).width, sx = (n.right - n.left) / full, a = m.fontBoundingBoxAscent, dn = m.fontBoundingBoxDescent; x.save(); x.translate(n.left - l, n.top - t + (n.h - a - dn) / 2 + a); x.scale(sx, 1); x.fillText(tx, 0, 0); x.restore(); } } });
            cache.set('title', to); k = 1; grow = fresh && !still ? 16 : 0; els.forEach((e) => e.classList.add('poured'));
        },
        moving: () => k < 1 || grow > .02,
        frame(dt, st, light, shades) {
            if (!to) return; const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; k = Math.min(1, k + dt / .5); grow = Math.max(0, grow - dt * (6 + grow * 5)); cols = st.hotC.map((c, i) => base[i] + (c - base[i]) * st.hot);
            const e = k * k * (3 - 2 * k), q = new Float32Array(32); if (!page) shades.slice(0, 8).forEach((s, i) => q.set(s, i * 4)); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, from); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, to); g.activeTexture(g.TEXTURE0);
            g.uniform2f(U.Z, W, H); g.uniform2f(U.O, r.left, r.top); g.uniform2f(U.V, innerWidth, innerHeight); g.uniform2f(U.L, light.x, light.y); g.uniform2f(U.M, st.mx, st.my); g.uniform2f(U.S, still ? 0 : st.sx, still ? 0 : st.sy); g.uniform1f(U.X, cv.width / W); g.uniform1f(U.K, e); g.uniform1f(U.G, grow + Math.sin(e * Math.PI) * 1.5); g.uniform1f(U.T, st.t); g.uniform1f(U.H, depth); g.uniform1f(U.P, page); g.uniform3fv(U.C, cols); g.uniform3fv(U.W, tint); g.uniform4fv(U.Q, q); g.uniform2f(U.CC, st.cx, st.cy); g.uniform1f(U.DD, st.d); g.uniform1f(U.KK, still ? 0 : st.k); g.drawArrays(g.TRIANGLES, 0, 3);
        },
    };
    return api;
};
