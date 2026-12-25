// Shared by the game and the trainer: turns pen strokes into the picture the network sees.
const N = 32;
function raster(strokes, rad = 1.05) {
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

/* ---------- the network: three small convolutions, then two dense layers ---------- */
const Brain = typeof NET === 'undefined' ? null : (() => {
  const w = {};
  for (const [n, [s, b]] of Object.entries(NET.w)) { const r = atob(b), a = new Float32Array(r.length); for (let i = 0; i < r.length; i++) a[i] = (r.charCodeAt(i) << 24 >> 24) * s; w[n] = a; }
  const conv = (x, S, ci, W, B, ks, co, pad) => { // stride 2, relu
    const T = S >> 1, o = new Float32Array(T * T * co);
    for (let y = 0; y < T; y++) for (let q = 0; q < T; q++) for (let c = 0; c < co; c++) {
      let v = B[c];
      for (let j = 0; j < ks; j++) { const yy = y * 2 + j - pad; if (yy < 0 || yy >= S) continue;
        for (let i = 0; i < ks; i++) { const xx = q * 2 + i - pad; if (xx < 0 || xx >= S) continue;
          for (let d = 0; d < ci; d++) v += x[(yy * S + xx) * ci + d] * W[((j * ks + i) * ci + d) * co + c]; } }
      o[(y * T + q) * co + c] = v > 0 ? v : 0;
    }
    return o;
  };
  const dense = (x, W, B) => { const n = B.length, o = Float32Array.from(B); for (let i = 0; i < x.length; i++) if (x[i]) for (let j = 0; j < n; j++) o[j] += x[i] * W[i * n + j]; return o; };
  return im => {
    let x = conv(im, 32, 1, w.a, w.ab, 5, 12, 2); x = conv(x, 16, 12, w.b, w.bb, 3, 24, 1); x = conv(x, 8, 24, w.c, w.cb, 3, 32, 1);
    x = dense(x, w.d, w.db).map(v => Math.max(0, v)); x = dense(x, w.e, w.eb);
    const m = Math.max(...x), e = Array.from(x, v => Math.exp(v - m)), t = e.reduce((a, b) => a + b);
    return e.map((v, i) => ({ name: NET.names[i], p: v / t })).sort((a, b) => b.p - a.p);
  };
})();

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
if (typeof module !== 'undefined') Object.assign(module.exports, { Brain, Form });
