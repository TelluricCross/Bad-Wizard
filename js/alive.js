// Living drawings: the player's own scribble gets up and does the job, wobbly lines and all.
const NOT_ALIVE = ['shield', 'bubble', 'lightning']; // these need their real shape for the magic to read
const FACELESS = n => (STUFF[n] && 'ap'.includes(STUFF[n].k)) || ['smiley', 'skull', 'cat', 'fish', 'eye', 'eyeglasses', 'nose', 'mouth', 'lips', 'dot', 'fly'].includes(n); // already has a face, or should not get one
const tones = {}, still = matchMedia('(prefers-reduced-motion:reduce)').matches, within = (v, a, b) => Math.max(a, Math.min(b, v));
function toneOf(n) { // what color is this thing? look at its little picture
  if (tones[n]) return tones[n]; const pic = !STUFF[n].base && picURL(n) ? picOf(n) : null; if (pic && !(pic.complete && pic.naturalWidth)) return ['#ffd166', '#fff0c2'];
  const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d', { willReadFrequently: true }); g.translate(24, 24); g.scale(20, 20); let out = ['#ffd166', '#fff0c2'];
  try {
    SPELLS[n](g, .3); const d = g.getImageData(0, 0, 48, 48).data, bins = {};
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const [r, G, b] = [d[i], d[i + 1], d[i + 2]], hi = Math.max(r, G, b), lo = Math.min(r, G, b), k = [r, G, b].map(v => v >> 6).join(), w = (.25 + (hi - lo) / 160) * (hi < 60 ? .15 : 1), q = bins[k] = bins[k] || [0, 0, 0, 0]; q[0] += r * w; q[1] += G * w; q[2] += b * w; q[3] += w; }
    const top = Object.values(bins).sort((a, b) => b[3] - a[3]), rgb = q => [0, 1, 2].map(i => q[i] / q[3]); if (top.length) { let a = rgb(top[0]); const m = Math.max(...a); if (m < 120) a = a.map(v => v + (120 - m)); const far = top.slice(1).map(rgb).find(q => Math.hypot(...q.map((v, i) => v - a[i])) > 90) || a.map(v => v + (255 - v) * .55); out = [a, far].map(q => `rgb(${q.map(Math.round)})`); }
  } catch (e) {}
  return tones[n] = out;
}
function bringToLife(strokes, n) {
  const pts = strokes.flat(); let a = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of pts) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)];
  const cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2, k = 1.86 / Math.max(a[2] - a[0], a[3] - a[1], .06), S = strokes.map(s => { const q = []; for (const [x, y] of s) { const p = [(x - cx) * k, (y - cy) * k], l = q[q.length - 1]; if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) > .045) q.push(p); } if (q.length === 1) q.push([q[0][0] + .02, q[0][1]]); return q; });
  const size = q => { let b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of q) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; return Math.hypot(b[2] - b[0], b[3] - b[1]); };
  const shut = S.map(q => q.length > 5 && Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < size(q) * .34), big = Math.max(...S.map(size));
  // three slightly different tracings, swapped a few times a second, so the lines never sit still
  const frames = [0, 1, 2].map(f => { const ink = new Path2D(), body = new Path2D(), bits = new Path2D(); S.forEach((q, i) => { const w = q.map(([x, y], j) => [x + (hash(i * 31 + j * 7 + f * 101) - .5) * .045, y + (hash(i * 17 + j * 13 + f * 57) - .5) * .045]); for (const P of shut[i] ? [ink, size(q) > big * .55 ? body : bits] : [ink]) { P.moveTo(...w[0]); for (let j = 1; j < w.length - 1; j++) P.quadraticCurveTo(...w[j], (w[j][0] + w[j + 1][0]) / 2, (w[j][1] + w[j + 1][1]) / 2); P.lineTo(...w[w.length - 1]); } if (shut[i]) (size(q) > big * .55 ? body : bits).closePath(); }); return { ink, body, bits }; });
  const w = (a[2] - a[0]) * k / 2, h = (a[3] - a[1]) * k / 2; return { n, frames, w, h, face: (!FACELESS(n) || (S.length < 4 && STUFF[n] && !'smiley skull eye eyeglasses nose mouth lips dot'.split(' ').includes(n))) && w > .22 && h > .1, seed: pts.length };
}
function drawAlive(g, o, t, legs) {
  const f = o.frames[still ? 0 : Math.floor(t * 7) % 3], [c1, c2] = toneOf(o.n), walk = Math.sin(t * 13); g.save(); g.scale(1.3, 1.3); if (legs && o.face) g.translate(0, -.22); g.lineCap = g.lineJoin = 'round';
  const limb = (x0, y0, x1, y1, x2, y2) => { for (const [w, c] of [[.15, '#fff6dc'], [.07, '#2a1c3c']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); } };
  if (legs && o.face) { for (const s of [-1, 1]) { const q = walk * s; limb(s * o.w * .34, o.h * .8, s * o.w * .4, o.h + .14, s * o.w * .4 + q * .16, o.h + .32 - Math.max(0, q) * .1); limb(s * o.w * .34 + q * .16 + s * o.w * .06, o.h + .32 - Math.max(0, q) * .1, s * o.w * .4 + q * .16 + .06, o.h + .34 - Math.max(0, q) * .1, s * o.w * .4 + q * .16 + s * .13, o.h + .33 - Math.max(0, q) * .1); limb(s * o.w * .92, o.h * .1, s * (o.w + .2), .1 + q * .1, s * (o.w + .3), -.12 - q * .22); } }
  // a cut-out paper edge, then the color, then the player's own line
  g.strokeStyle = g.fillStyle = '#fff6dc'; g.lineWidth = .24; g.stroke(f.ink); g.fill(f.body); g.fill(f.bits); g.fillStyle = c1; g.fill(f.body); g.strokeStyle = c1; g.lineWidth = .16; g.stroke(f.ink); g.fillStyle = c2; g.fill(f.bits); g.strokeStyle = '#2a1c3c'; g.lineWidth = .075; g.stroke(f.ink);
  if (o.face) { const e = within(Math.min(o.w * .42, o.h * .6), .15, .27), y = -Math.min(o.h * .28, .3), blink = (t * .7 + o.seed) % 2.3 < .12 ? .12 : 1; for (const s of [-1, 1]) { const x = s * e * .98; g.fillStyle = '#2a1c3c'; g.beginPath(); g.ellipse(x, y, e * 1.14, e * 1.14 * blink, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, e, e * blink, 0, 0, 7); g.fill(); if (blink === 1) { g.fillStyle = '#1b1024'; g.beginPath(); g.arc(x + Math.cos(t * 5 + s) * e * .36, y + Math.sin(t * 6.3 + s * 2) * e * .36, e * .5, 0, 7); g.fill(); } } }
  g.restore();
}
