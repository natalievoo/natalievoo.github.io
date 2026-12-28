import { view } from './view.js';
// Oil on dark metal. The same few lines of maths paint the background and what the objects reflect of it.
export const LIQUID = `
float liqH(vec2 p, float t) {
    vec2 q = p;
    for (int i = 1; i < 5; i++) { float k = float(i); q += .62 / k * sin(k * 1.55 * q.yx + t * vec2(.23, .19) / sqrt(k) + k * vec2(1.7, 4.2)); }
    return .5 + .25 * (sin(q.x * 1.3 + q.y) + cos(q.y * 1.7 - q.x * .6));
}
vec3 liqFilm(float h, float t) { return .5 + .5 * cos(6.2832 * (h * 1.35 + t * .018 + vec3(.02, .3, .58))); }
`;
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', FS = `precision highp float;
uniform vec2 R, M, C, S; uniform float T, D, K, P, A, B; uniform vec3 H, L, L0;
${LIQUID}
void main() {
    vec2 px = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y), u = px / R.y; float asp = R.x / R.y;
    vec2 m = u - M; float md = length(m); u -= S * exp(-md * md * 9.) * .9;                       // the pointer drags the film with it
    vec2 c = u - C; float r = length(c), w = D * 1.15, ring = exp(-pow((r - w) * 5., 2.)) * exp(-D * .8) * K; u += normalize(c + 1e-4) * ring * .12;   // a pulse out of whatever you point at
    float beat = .5 + .5 * sin(T * .9), t = T; vec2 p = u * 1.75 * (1. - .035 * beat) + vec2(1.3, .4);
    float h = liqH(p, t), e = .012, hx = liqH(p + vec2(e, 0.), t) - h, hy = liqH(p + vec2(0., e), t) - h; vec3 n = normalize(vec3(-hx, -hy, e * 1.1));
    vec3 film = liqFilm(h + ring * .1, t);
    float key = pow(max(dot(n, normalize(vec3(-.55, -.62, .56))), 0.), 5.), rim = pow(max(dot(n, normalize(vec3(.75, .35, .5))), 0.), 7.), slope = 1. - n.z;
    vec3 dark = vec3(.035, .036, .05) + film * (.05 + .34 * slope * slope + .5 * key + .36 * rim) * (.8 + .32 * beat) + key * key * .16 + ring * film * .35;
    float lum = dot(dark, vec3(.3, .5, .2)); dark = mix(dark, H * lum * 1.9 + .012, A * .72); dark *= mix(1., .5, smoothstep(.72, .9, px.y / R.y));
    vec3 pale = L * (.9 + .16 * key - .1 * rim * (1. - key)) + key * key * .34 + (film - .5) * (.05 + .1 * slope);
    vec3 pale0 = L0 * (.9 + .16 * key - .1 * rim * (1. - key)) + key * key * .34 + (film - .5) * (.05 + .1 * slope); pale = mix(pale0, pale, B);
    vec2 f = px / R.y - C; float edge = length(f) + (h - .5) * .5 * smoothstep(0., .25, P) , reach = P * (asp + 1.6); float in1 = smoothstep(reach + .006, reach - .006, edge + .02 * (1. - P)); if (P <= .001) in1 = 0.; if (P >= .999) in1 = 1.;
    vec3 col = mix(dark, pale, in1); col += film * exp(-pow((edge - reach) * 26., 2.)) * step(.001, P) * step(P, .999) * .7;
    gl_FragColor = vec4(col, 1.);
}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), lerp = (a, b, k) => a + (b - a) * k;
export default (cv, still) => {
    const g = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    const st = { t: 40, hot: 0, hotC: rgb('#ffffff'), page: 0, light: rgb('#8fc6ff'), light0: rgb('#8fc6ff'), mixK: 1, cx: .5, cy: .5, mx: -9, my: -9, sx: 0, sy: 0, d: 9, k: 0 }; let want = 0, wantHot = 0, scale = .62, W = 0, H = 0, pageK = 0, ready = false;
    if (g) {
        const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; }, pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr); ready = g.getProgramParameter(pr, g.LINK_STATUS);
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
        const U = {}; for (const k of 'RMCSTDKPABHL'.split('').concat('L0')) U[k] = g.getUniformLocation(pr, k); st.U = U;
    }
    const api = {
        state: st, scale(k) { scale = k; api.size(); },
        size() { view.w || view.measure(); W = view.w; H = view.h; cv.width = Math.round(W * scale); cv.height = Math.round(H * scale); g?.viewport(0, 0, cv.width, cv.height); },
        hot(c, x, y) { wantHot = c ? 1 : 0; if (c) { st.hotC = rgb(c); st.cx = x / H; st.cy = y / H; st.d = 0; st.k = 1; } },
        page(c, x, y, now) { if (c) { st.light0 = want ? st.light : rgb(c); st.light = rgb(c); st.mixK = want ? 0 : 1; } want = c ? 1 : 0; if (x != null) { st.cx = x / H; st.cy = y / H; } if (now) { st.page = pageK = want; st.mixK = 1; } },
        move(x, y) { const a = x / H, b = y / H; if (st.mx > -5) { st.sx += (a - st.mx) * .5; st.sy += (b - st.my) * .5; const l = Math.hypot(st.sx, st.sy); if (l > .22) { st.sx *= .22 / l; st.sy *= .22 / l; } } st.mx = a; st.my = b; },
        pulse(x, y) { st.cx = x / H; st.cy = y / H; st.d = 0; st.k = 1; },
        moving: () => Math.abs(pageK - want) > .001 || st.mixK < 1,
        frame(dt) {
            if (!still) st.t += dt; st.d += dt; const f = Math.exp(-dt * 2.6); st.sx *= f; st.sy *= f; st.hot = still ? wantHot : lerp(st.hot, wantHot, Math.min(1, dt * 4)); st.mixK = still ? 1 : Math.min(1, st.mixK + dt * 1.6);
            pageK = still ? want : want ? Math.min(1, pageK + dt / 1.05) : Math.max(0, pageK - dt / .75); st.page = pageK * pageK * (3 - 2 * pageK); if (!ready) return; const U = st.U;
            g.uniform2f(U.R, cv.width, cv.height); g.uniform2f(U.M, st.mx, st.my); g.uniform2f(U.C, st.cx, st.cy); g.uniform2f(U.S, still ? 0 : st.sx, still ? 0 : st.sy); g.uniform1f(U.T, st.t); g.uniform1f(U.D, st.d); g.uniform1f(U.K, still ? 0 : st.k); g.uniform1f(U.P, st.page); g.uniform1f(U.A, st.hot); g.uniform1f(U.B, st.mixK); g.uniform3fv(U.H, st.hotC); g.uniform3fv(U.L, st.light); g.uniform3fv(U.L0, st.light0); g.drawArrays(g.TRIANGLES, 0, 3);
        },
    };
    api.size(); return api;
};
