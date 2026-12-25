// Shared by the game and the trainer: turns pen strokes into the picture the network sees.
const N = 32;
const PEN = .65; // how thick a line the network was taught on
function raster(strokes, rad = PEN) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of strokes) for (const [x, y] of s) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = 26 / Math.max(x1 - x0, y1 - y0, 1e-6), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, im = new Float32Array(N * N);
  const seg = (ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9;
    for (let j = Math.max(0, Math.floor(Math.min(ay, by) - 2)); j <= Math.min(N - 1, Math.max(ay, by) + 2); j++)
      for (let i = Math.max(0, Math.floor(Math.min(ax, bx) - 2)); i <= Math.min(N - 1, Math.max(ax, bx) + 2); i++) {
        const t = Math.max(0, Math.min(1, ((i - ax) * dx + (j - ay) * dy) / L));
        const v = Math.max(0, Math.min(1, rad + .5 - Math.hypot(i - ax - t * dx, j - ay - t * dy)));
        if (v > im[j * N + i]) im[j * N + i] = v;
      }
  };
  for (const s of strokes) {
    const p = s.map(([x, y]) => [(x - cx) * k + 15.5, (y - cy) * k + 15.5]);
    if (p.length === 1) seg(...p[0], ...p[0]);
    for (let i = 1; i < p.length; i++) seg(...p[i - 1], ...p[i]);
  }
  return im;
}
if (typeof module !== 'undefined') module.exports = { raster, N };

/* ---------- the network: six convolutions, then two dense layers ---------- it arrives on its own (js/net.js), a moment after the menu */
let Brain = null;
function wake(NET) {
  const bytes = b => { const r = atob(b), a = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; };
  const Q = new Int8Array(bytes(NET.w).buffer), F = new Float32Array(bytes(NET.f).buffer); let q = 0, f = 0;
  const layers = NET.l.map(([ks, st, ci, co]) => { const n = ks * ks * ci * co, W = new Float32Array(n); for (let i = 0; i < n; i++) W[i] = Q[q + i] * F[f + i % co]; q += n; f += co; const B = F.slice(f, f + co); f += co; return { ks, st, ci, co, W, B }; });
  const conv = (x, S, { ks, st, ci, co, W, B }) => { // each lit input pushes its share to the outputs around it; empty paper costs nothing
    const T = S / st, o = new Float32Array(T * T * co), pad = ks >> 1; for (let i = 0; i < T * T; i++) o.set(B, i * co);
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) for (let j = 0; j < ks; j++) { const a = y - j + pad; if (a < 0 || a % st) continue; const oy = a / st; if (oy >= T) continue;
      for (let i = 0; i < ks; i++) { const b = X - i + pad; if (b < 0 || b % st) continue; const ox = b / st; if (ox >= T) continue; const O = (oy * T + ox) * co, w0 = (j * ks + i) * ci * co;
        for (let d = 0; d < ci; d++) { const v = x[(y * S + X) * ci + d]; if (v <= 0) continue; const w = w0 + d * co; for (let c = 0; c < co; c++) o[O + c] += v * W[w + c]; } } }
    return o; // negatives are skipped by whoever reads it next
  };
  const dense = (x, { W, B, co }) => { const o = Float32Array.from(B); for (let i = 0; i < x.length; i++) { const v = x[i]; if (v > 0) for (let j = 0, w = i * co; j < co; j++) o[j] += v * W[w + j]; } return o; };
  Brain = im => {
    let x = im, S = 32; for (const l of layers.slice(0, -2)) { x = conv(x, S, l); S /= l.st; }
    x = dense(x, layers[layers.length - 2]).map(v => Math.max(0, v)); Look.feel = x; x = dense(x, layers[layers.length - 1]);
    let m = -1e9; for (const v of x) m = Math.max(m, v); const e = Array.from(x, v => Math.exp(v - m)), t = e.reduce((a, b) => a + b);
    return e.map((v, i) => ({ name: NET.names[i], p: v / t }));
  };
}
if (typeof window !== 'undefined') { if (window.NET) wake(window.NET); else window.wakeBrain = () => wake(window.NET); }

/* ---------- look at the drawing a few different ways before deciding ---------- */
const unit = v => { const n = Math.hypot(...v) || 1; return Array.from(v, x => x / n); };
const Look = strokes => {
  const views = [[0, 1, PEN], [.12, 1, PEN], [-.12, 1, PEN + .15]], sum = {}; let feel = null;
  for (const [a, sx, r] of views) { const c = Math.cos(a), d = Math.sin(a); for (const q of Brain(raster(strokes.map(s => s.map(([x, y]) => [(x * c - y * d) * sx, x * d + y * c])), r))) sum[q.name] = (sum[q.name] || 0) + q.p / views.length; feel = feel || Look.feel; }
  // what this player has taught it: if a drawing feels like one they corrected before, lean hard towards that answer
  const me = Look.sense = unit(feel); let best = null, near = 0; for (const m of Look.taught) { let d = 0; if (m.v.length !== me.length) continue; for (let i = 0; i < me.length; i++) d += me[i] * m.v[i]; d /= 100; if (d > near) { near = d; best = m.n; } }
  const w = best ? Math.max(0, Math.min(1, (near - .84) / .1)) * .88 : 0; if (w) { for (const k in sum) sum[k] *= 1 - w; sum[best] = (sum[best] || 0) + w; }
  return Object.entries(sum).map(([name, p]) => ({ name, p })).sort((a, b) => b.p - a.p);
};

Look.taught = []; // [{ n: name, v: 100 x unit feature vector }]

/* ---------- how well is the shield drawn? closed outline, good shape, even sides ---------- */
const Form = (() => {
  const G = 56, IN = 46, bez = (a, b, c, d) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  const half = s => s.concat(s.map(([x, y]) => [-x, y]).reverse());
  const SHAPES = [
    half([[0, -1], [1, -1]].concat(bez([1, -1], [1, 0], [.85, .55], [0, 1]))),
    half([[0, -1], [1, -1]].concat(bez([1, .1], [1, .6], [.6, .85], [0, 1]))),
    half(bez([0, -1], [.5, -1], [.8, -.9], [1, -.75]).concat(bez([1, -.6], [1, .2], [.7, .6], [0, 1]))),
    half([[0, -.8], [1, -1]].concat(bez([1, -.8], [1, .2], [.8, .6], [0, 1]))),
    Array.from({ length: 40 }, (_, i) => [Math.cos(i * Math.PI / 20), Math.sin(i * Math.PI / 20)]),
    [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  ];
  const box = s => { let a = [1e9, 1e9, -1e9, -1e9]; for (const q of s) for (const [x, y] of q) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; return a; };
  function ink(strokes, sx, sy, cx, cy, r) {
    const m = new Uint8Array(G * G);
    for (const s of strokes) for (let i = 0; i < Math.max(1, s.length - 1); i++) {
      const a = s[i], b = s[i + 1] || a, n = Math.ceil(Math.hypot((b[0] - a[0]) * sx, (b[1] - a[1]) * sy) * 1.5) + 1;
      for (let k = 0; k <= n; k++) { const x = (a[0] + (b[0] - a[0]) * k / n - cx) * sx + G / 2, y = (a[1] + (b[1] - a[1]) * k / n - cy) * sy + G / 2;
        for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i2 = Math.ceil(x - r); i2 <= x + r; i2++) if (i2 >= 0 && j >= 0 && i2 < G && j < G && (i2 - x) ** 2 + (j - y) ** 2 <= r * r) m[j * G + i2] = 1; }
    }
    return m;
  }
  function solid(m) { // everything the outside air can't reach
    const o = new Uint8Array(G * G).fill(1), st = [0]; o[0] = 0;
    while (st.length) { const p = st.pop(), x = p % G, y = p / G | 0; for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const q = b * G + a; if (a >= 0 && b >= 0 && a < G && b < G && o[q] && !m[q]) { o[q] = 0; st.push(q); } } }
    return o;
  }
  const count = m => m.reduce((a, b) => a + b, 0), iou = (a, b) => { let i = 0, u = 0; for (let k = 0; k < a.length; k++) { i += a[k] & b[k]; u += a[k] | b[k]; } return i / (u || 1); };
  const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  return strokes => {
    const [x0, y0, x1, y1] = box(strokes), w = x1 - x0 || 1, h = y1 - y0 || 1, k = IN / Math.max(w, h), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    let m, closed = 0, r = 1.2;
    for (const [rr, c] of [[1.2, 1], [2.4, .85], [4, .6], [6, .35]]) { r = rr; closed = c; m = solid(ink(strokes, k, k, cx, cy, rr)); if (count(m) > .5 * w * h * k * k) break; closed = 0; }
    if (!closed) { r = 1.2; m = solid(ink(strokes, k, k, cx, cy, r)); }
    let shape = 0; for (const s of SHAPES) shape = Math.max(shape, iou(m, solid(ink([s.concat([s[0]])], w * k / 2, h * k / 2, 0, 0, r))));
    const mir = new Uint8Array(G * G); for (let y = 0; y < G; y++) for (let x = 1; x < G; x++) mir[y * G + x] = m[y * G + G - x];
    return { closed, shape: ramp(shape, .66, .93), even: ramp(iou(m, mir), .62, .94) * (closed || .4) };
  };
})();


/* ---------- tidy examples of every spell: the hint outline, and what neatness is measured against ---------- */
const TIDY = (() => {
  const P = Math.PI, A = (x, y, rx, ry, a, b, m = 28) => Array.from({ length: m + 1 }, (_, i) => { const t = a + (b - a) * i / m; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; }), O = (x, y, r, q = r) => A(x, y, r, q, 0, 2 * P);
  const B = (a, b, c, d) => Array.from({ length: 15 }, (_, i) => { const t = i / 14, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); }), mir = s => s.map(([x, y]) => [-x, y]);
  const drop = B([0, -1], [.1, -.6], [.65, -.1], [.65, .35]).concat(B([.65, .35], [.65, .8], [.35, 1], [0, 1])), hrt = B([0, -.5], [.15, -1.1], [1, -1.15], [.98, -.3]).concat(B([.98, -.3], [.95, .2], [.4, .6], [0, .98])), sh = [[0, -.95], [.8, -.95]].concat(B([.8, -.95], [.82, 0], [.7, .6], [0, 1]));
  const star = (m, r) => Array.from({ length: 2 * m + 1 }, (_, i) => { const t = -P / 2 + i * P / m, q = i % 2 ? r : 1; return [q * Math.cos(t), q * Math.sin(t)]; }), rays = (m, a, b) => Array.from({ length: m }, (_, i) => { const t = i * 2 * P / m; return [[a * Math.cos(t), a * Math.sin(t)], [b * Math.cos(t), b * Math.sin(t)]]; });
  const cl = (() => { const c = Array.from({ length: 6 }, (_, i) => [Math.cos(P + P * i / 5), Math.sin(P + P * i / 5) * .55 + .2]), o = []; for (let i = 0; i < 5; i++) { const a = c[i], b = c[i + 1], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, r = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, q = Math.atan2(a[1] - y, a[0] - x); o.push(...A(x, y, r, r, q, q + P, 10)); } return o; })();
  const flake = (m, b) => { const s = []; for (let i = 0; i < 2 * m; i++) { const a = P / 2 + i * P / m, c = Math.cos(a), d = Math.sin(a); s.push([[0, 0], [c, d]]); if (b) for (const w of [-.75, .75]) s.push([[.6 * c, .6 * d], [.6 * c + .28 * Math.cos(a + w), .6 * d + .28 * Math.sin(a + w)]]); } return s; };
  const petals = (m, cy, st) => [O(0, cy, .18), ...Array.from({ length: m }, (_, i) => { const a = i * 2 * P / m - P / 2; return O(0, 0, .19, .15).map(([x, y]) => { x += .36; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) + cy]; }); }), ...(st ? [[[0, .02], [0, 1]], B([0, .75], [.2, .35], [.5, .35], [.55, .38]).concat(B([.55, .38], [.45, .68], [.2, .8], [0, .75]))] : [])];
  return {
    shield: [[sh, mir(sh)]], sword: [[[[-.12, .45], [-.12, -.78], [0, -1], [.12, -.78], [.12, .45]], [[-.4, .45], [.4, .45]], [[0, .45], [0, 1]]], [[[0, -1], [0, 1]], [[-.35, .45], [.35, .45]]]],
    flame: [[B([0, 1], [-1, 1], [-.85, .1], [-.42, -.3]).concat(B([-.42, -.3], [-.4, 0], [-.15, .05], [-.18, -.15]), B([-.18, -.15], [-.25, -.6], [.05, -.7], [.1, -1]), B([.1, -1], [.2, -.5], [.72, -.25], [.72, .3]), B([.72, .3], [.75, .8], [.4, 1], [0, 1]))], [[[-.7, .7], [-.8, 0], [-.5, -.5], [-.3, 0], [0, -1], [.3, 0], [.5, -.5], [.8, 0], [.7, .7]], B([.7, .7], [.4, 1.05], [-.4, 1.05], [-.7, .7])]],
    water: [[drop, mir(drop)], [-.45, 0, .45].map(o => Array.from({ length: 30 }, (_, i) => [-1 + i / 14.5, o + .16 * Math.sin(i / 29 * P * 4)]))], lightning: [[[[.25, -1], [-.45, .12], [-.02, .1], [-.3, 1], [.5, -.2], [.08, -.18], [.55, -1], [.25, -1]]], [[[.2, -1], [-.4, 0], [.35, -.1], [-.3, 1]]]],
    heart: [[hrt, mir(hrt)]], star: [[star(5, .42)], [[0, 2, 4, 1, 3, 0].map(i => [Math.cos(-P / 2 + i * .4 * P), Math.sin(-P / 2 + i * .4 * P)])], [star(4, .4)], [star(6, .55)]], bubble: [[O(0, 0, .95), A(0, 0, .66, .66, P * 1.08, P * 1.38, 8)], [O(0, 0, .95)]], cloud: [[cl, [[-1, .2], [1, .2]]], [A(0, 0, 1, .55, 0, 2 * P, 60).map(([x, y], i) => { const k = 1 + .13 * Math.abs(Math.sin(i / 60 * P * 7)); return [x * k, y * k]; })]],
    umbrella: [[A(0, 0, 1, .85, P, 2 * P), A(-.67, 0, .33, .13, P, 2 * P, 8), A(0, 0, .33, .13, P, 2 * P, 8), A(.67, 0, .33, .13, P, 2 * P, 8), [[0, -.1], [0, .82]], A(.15, .82, .15, .15, P, 0, 8)], [A(0, 0, 1, .85, P, 2 * P), [[-1, 0], [1, 0]], [[0, 0], [0, 1]]]],
    key: [[O(0, -.66, .33), [[0, -.33], [0, 1]], [[0, 1], [.32, 1]], [[0, .7], [.26, .7]]]], ladder: [[[[-.42, -1], [-.42, 1]], [[.42, -1], [.42, 1]], ...[-.7, -.35, 0, .35, .7].map(y => [[-.42, y], [.42, y]])], [[[-.42, -1], [-.42, 1]], [[.42, -1], [.42, 1]], ...[-.5, 0, .5].map(y => [[-.42, y], [.42, y]])]],
    moon: [[A(0, 0, 1, 1, 1.1, 2 * P - 1.1, 34), B([.45, -.89], [-.5, -.5], [-.5, .5], [.45, .89])]], sun: [[O(0, 0, .5), ...rays(8, .64, 1)], [O(0, 0, .5), ...rays(12, .6, 1)], [O(0, 0, .5), ...rays(6, .6, 1)]], snowflake: [flake(3, 1), flake(3, 0), flake(4, 0), flake(4, 1)],
    fish: [[B([.55, 0], [.1, -.75], [-.7, -.7], [-1, 0]).concat(B([-1, 0], [-.7, .7], [.1, .75], [.55, 0])), [[.55, 0], [1, -.42], [1, .42], [.55, 0]], O(-.6, -.1, .07)]], flower: [petals(6, -.45, 1), petals(5, -.45, 1), petals(8, -.45, 1), petals(6, 0, 0).map(s => s.map(([x, y]) => [x * 1.8, y * 1.8]))],
    note: [[O(-.2, .78, .27, .18), [[.05, .75], [.05, -1]], B([.05, -1], [.15, -.6], [.6, -.5], [.4, 0])], [O(-.55, .78, .25, .17), O(.55, .65, .25, .17), [[-.32, .76], [-.32, -.7]], [[.78, .62], [.78, -.85]], [[-.32, -.7], [.78, -.85]]]], boat: [[[[-.95, .4], [.95, .4], [.55, .95], [-.55, .95], [-.95, .4]], [[0, .4], [0, -1]], [[.04, -.95], [.7, .25], [.04, .25]], [[-.04, -.75], [-.55, .25], [-.04, .25]]], [[[-.95, .4], [.95, .4], [.55, .95], [-.55, .95], [-.95, .4]], [[0, .4], [0, -1]], [[.04, -.95], [.7, .25], [.04, .25]]]],
    hammer: [[[[-.65, -1], [.65, -1], [.65, -.5], [-.65, -.5], [-.65, -1]], [[-.09, -.5], [-.09, 1], [.09, 1], [.09, -.5]]], [[[-.65, -1], [.65, -1], [.65, -.5], [-.65, -.5], [-.65, -1]], [[0, -.5], [0, 1]]]]
  };
})();
const Neat = (() => { // average distance between the drawing and the closest tidy example, any way round
  const pts = (s, n = 130) => { const L = s.map(q => q.reduce((a, p, i) => i ? a + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0, 0)), T = L.reduce((a, b) => a + b, 0) || 1, st = T / n, o = []; for (const q of s) { let left = 0; o.push(q[0]); for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); while (left + st <= d) { left += st; const t = left / d; o.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t]); } left -= d; } } return o; };
  const fit = (p, asp) => { let a = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of p) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; const w = a[2] - a[0] || .01, h = a[3] - a[1] || .01, k = 2 / Math.max(w, h), q = asp ? Math.max(.74, Math.min(1.35, asp / (w / h))) : 1, sx = k * (q > 1 ? 1 : q), sy = k / (q > 1 ? q : 1); return [p.map(([x, y]) => [(x - (a[0] + a[2]) / 2) * sx, (y - (a[1] + a[3]) / 2) * sy]), w / h]; };
  const near = (p, q) => { let s = 0; for (const [x, y] of p) { let m = 9; for (const [a, b] of q) { const d = (a - x) ** 2 + (b - y) ** 2; if (d < m) m = d; } s += Math.min(.5, Math.sqrt(m)); } return s / p.length; };
  const TURN = { sword: 16, key: 16, hammer: 16, snowflake: 8, sun: 4, ladder: 3, moon: 5, fish: 3, lightning: 3 };
  return (strokes, name) => { const [d, asp] = fit(pts(strokes)); let best = 9; for (const T of TIDY[name]) { const n = TURN[name] || 1, full = n > 7; for (let i = 0; i < n; i++) { const a = full ? i * 2 * Math.PI / n : (i - (n - 1) / 2) * .22, c = Math.cos(a), s = Math.sin(a); for (const f of [1, -1]) { const [q] = fit(pts(T.map(k => k.map(([x, y]) => [f * x * c - y * s, f * x * s + y * c]))), asp); best = Math.min(best, near(d, q) + near(q, d)); } } } return Math.max(0, Math.min(1, (.34 - best) / .22)); };
})();
if (typeof module !== 'undefined') Object.assign(module.exports, { wake, brain: () => Brain, Form, Look, Neat, TIDY });
