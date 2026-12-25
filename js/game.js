// The game: drawing pad, casting, dragon fire and what happens to the knight.
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const LABEL = { shield: 'Shield', sword: 'Sword', flame: 'Flame', water: 'Water', lightning: 'Lightning', heart: 'Heart', star: 'Star', bubble: 'Bubble', cloud: 'Rain cloud', umbrella: 'Umbrella', scribble: 'No idea' };
const FAIL = {
  sword: ['A very brave sword', 'It melted. Swords are good at many things, and stopping fire is not one of them.'],
  flame: ['You cast more fire', 'At the fire. Next to the knight. The dragon says thanks.'],
  water: ['So close to clever', 'One drop against a whole dragon makes steam. The knight is now poached.'],
  lightning: ['Zap!', 'You hit the dragon. It was only a bit grumpy before. Now it means it.'],
  heart: ['The dragon is touched', 'Nobody ever drew it a heart before. It still breathed fire, but tenderly.'],
  star: ['Ooh, sparkly', 'Lovely lighting for a roasting. The knight needs something to stand behind.'],
  bubble: ['Pop', 'Bubbles and fire do not mix. For a round shield, add a cross or a dot in the middle.'],
  cloud: ['One tiny rain cloud', 'It dried up on the way down. The knight needs something tougher.'],
  umbrella: ['Right idea, wrong weather', 'Great against rain. Flammable against dragons. What would a knight carry instead?'],
  scribble: ['The wand sneezed', 'The spellbook could not read that one. Try one big, simple shape.']
};
const VERSION = "1.0";
let strokes = [], undoList = [], cur = null, hint = 0, mode = 'draw', T = 0, C = null, result = null, found = new Set(), sound = true;
try { found = new Set(JSON.parse(localStorage.getItem('badwizard.found') || '[]')); } catch (e) {}

/* ================= sound ================= */
let ac, noiseBuf;
const audio = () => { try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } } catch (e) { ac = null; } };
const tone = (f, at, len, vol = .12, type = 'triangle', to = f) => { if (!sound || !ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len + .05); };
const roar = (len, vol, f0, f1) => { if (!sound || !ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + len * .3); f.frequency.linearRampToValueAtTime(f0 * .6, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .15); v.gain.setValueAtTime(vol, t + len * .75); v.gain.linearRampToValueAtTime(0, t + len); s.connect(f).connect(v).connect(ac.destination); s.start(t); s.stop(t + len); };

/* ================= drawing pad ================= strokes are kept as fractions of the pad's short side, from its middle */
const pc = $('pad'), pg = pc.getContext('2d'); let pw = 1, ph = 1, pm = 1, pd = 1;
const toPad = ([x, y]) => [pw / 2 + x * pm, ph / 2 + y * pm];
function inkPath(g, s, map) { const p = s.map(map); g.beginPath(); g.moveTo(...p[0]); if (p.length < 3) g.lineTo(p[p.length - 1][0] + .1, p[p.length - 1][1]); else { for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p[p.length - 1]); } g.stroke(); }
function drawPad() {
  pg.setTransform(pd, 0, 0, pd, 0, 0); pg.clearRect(0, 0, pw, ph); pg.lineCap = pg.lineJoin = 'round';
  const cx = pw / 2, cy = ph / 2, R = pm * .45; pg.strokeStyle = 'rgba(150,215,250,.17)'; pg.lineWidth = 2; for (const r of [R, R * .9]) { pg.beginPath(); pg.arc(cx, cy, r, 0, 7); pg.stroke(); }
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pg.beginPath(); pg.moveTo(cx + Math.cos(a) * R * .92, cy + Math.sin(a) * R * .92); pg.lineTo(cx + Math.cos(a) * R * (i % 6 ? .96 : 1.05), cy + Math.sin(a) * R * (i % 6 ? .96 : 1.05)); pg.stroke(); }
  if (hint) { pg.save(); pg.translate(cx, cy); pg.scale(R * .74, R * .74); pg.lineWidth = 3 / (R * .74); pg.setLineDash([.09, .1]); pg.strokeStyle = 'rgba(255,214,110,.75)'; pg.stroke(P2(SHIELD_D)); pg.restore(); }
  if (!strokes.length && mode === 'draw') { pg.fillStyle = 'rgba(214,236,248,.8)'; pg.font = '800 16px Nunito, sans-serif'; pg.textAlign = 'center'; pg.fillText(hint ? 'Trace it, or draw your own' : 'Draw your spell here', cx, cy + (hint ? 4 : 6)); }
  for (const [w, c] of [[17, 'rgba(255,190,60,.16)'], [10, 'rgba(255,200,80,.38)'], [5, '#fff3c4']]) { pg.lineWidth = w; pg.strokeStyle = c; for (const s of strokes) inkPath(pg, s, toPad); }
}
const buttons = () => { $('undo').disabled = !strokes.length && !undoList.length; $('clear').disabled = !strokes.length; $('cast').disabled = !strokes.length; };
const at = e => { const r = pc.getBoundingClientRect(); return [(clamp(e.clientX - r.left, 0, pw) - pw / 2) / pm, (clamp(e.clientY - r.top, 0, ph) - ph / 2) / pm]; };
pc.addEventListener('pointerdown', e => { if (mode !== 'draw' || cur || e.button) return; e.preventDefault(); try { pc.setPointerCapture(e.pointerId); } catch (x) {} undoList = []; cur = { id: e.pointerId, s: [at(e)] }; strokes.push(cur.s); drawPad(); buttons(); });
pc.addEventListener('pointermove', e => { if (!cur || e.pointerId !== cur.id) return; for (const q of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) { const p = at(q), l = cur.s[cur.s.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) * pm > 1.6) cur.s.push(p); } drawPad(); });
for (const n of ['pointerup', 'pointercancel']) pc.addEventListener(n, e => { if (cur && e.pointerId === cur.id) { cur = null; keep(); } });
$('undo').onclick = () => { if (undoList.length) { strokes = undoList; undoList = []; } else strokes.pop(); drawPad(); buttons(); keep(); };
$('clear').onclick = () => { undoList = strokes; strokes = []; drawPad(); buttons(); keep(); };
$('hint').onclick = () => { hint = 1; $('sayT').textContent = 'What does every knight wish he had on his arm right now? Flat top, curved sides, pointy bottom.'; drawPad(); };
$('snd').onclick = () => { sound = !sound; $('snd').textContent = sound ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', sound); if (ac) sound ? ac.resume() : ac.suspend(); };

/* ================= casting ================= */
function judge(strokes) {
  const im = raster(strokes), all = Brain(im); let top = all[0];
  const len = strokes.reduce((a, s) => a + s.reduce((b, p, i) => i ? b + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0, 0), 0);
  if (top.p < .45 || len < .12) top = { name: 'scribble', p: top.p };
  const r = { im, all, name: top.name, p: top.p, power: 0 };
  if (r.name === 'shield') { r.form = Form(strokes); r.power = Math.round(100 * (.25 * clamp((r.p - .4) / .5, 0, 1) + .25 * r.form.closed + .28 * r.form.shape + .22 * r.form.even)); r.stars = r.power >= 82 ? 3 : r.power >= 64 ? 2 : r.power >= 42 ? 1 : 0; }
  return r;
}
$('cast').onclick = () => {
  if (mode !== 'draw' || !strokes.length) return; audio(); cur = null; result = judge(strokes); mode = 'cast'; $('sayT').textContent = 'Casting... stand back.'; for (const b of ['undo', 'clear', 'hint', 'cast']) $(b).disabled = true;
  let a = [1e9, 1e9, -1e9, -1e9]; for (const s of strokes) for (const [x, y] of s) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)];
  const r = result, ok = r.name === 'shield' && r.stars > 0; C = { t: 0, r, ok, cx: (a[0] + a[2]) / 2, cy: (a[1] + a[3]) / 2, k: 1 / Math.max(a[2] - a[0], a[3] - a[1], .05), done: {}, block: ok ? [0, .72, .93, 1][r.stars] : 0, soot: 0, hold: r.name === 'shield' ? 1 : 0 };
  for (let i = 0; i < 6; i++) tone(520 * 1.19 ** i, i * .07, .35, .07); pg.setTransform(pd, 0, 0, pd, 0, 0);
  C.sent = strokes; strokes = []; drawPadCast();
};
const drawPadCast = () => { drawPad(); };
const once = (k, f) => { if (!C.done[k]) { C.done[k] = 1; f(); } };
const POWERNAME = [[90, 'Perfect'], [82, 'Excellent'], [64, 'Solid'], [42, 'Wobbly'], [0, 'Feeble']];
function show() {
  const r = C.r, n = r.name; mode = 'done'; found.add(n); try { localStorage.setItem('badwizard.found', JSON.stringify([...found])); } catch (e) {}
  const x = $('seen').getContext('2d'), d = x.createImageData(32, 32); for (let i = 0; i < 1024; i++) { const v = r.im[i]; d.data.set([13 + 242 * v, 44 + 180 * v, 66 + 70 * v, 255], i * 4); } x.putImageData(d, 0, 0);
  const row = (l, v) => `<div class="r"><span>${l}</span><div><i style="width:${Math.round(v * 100)}%"></i></div><span>${Math.round(v * 100)}%</span></div>`;
  let title, tip, rows;
  if (n === 'shield') {
    const f = r.form, weak = [['closed', f.closed, 'Join up the edges so there are no gaps.'], ['shape', f.shape, 'Go for a flat top and sides that curve down to a point.'], ['even', f.even, 'Make the left and right sides match.']].sort((a, b) => a[1] - b[1])[0];
    title = r.stars === 3 ? 'The knight is saved!' : r.stars === 2 ? 'Saved, just about!' : r.stars === 1 ? 'Saved, slightly toasted' : 'The shield fell apart';
    tip = r.stars === 3 ? 'Not a scratch on him. The dragon would like a word with whoever taught you that.' : (r.stars ? 'Want a stronger shield? ' : 'Right spell, too wobbly to hold. ') + weak[2];
    rows = row('Power', r.power / 100) + row('Edges joined', f.closed) + row('Good shape', f.shape) + row('Even sides', f.even);
  } else { [title, tip] = FAIL[n]; const a = r.all.slice(0, 3); rows = a.map(q => row(LABEL[q.name], q.p)).join(''); }
  $('rt').textContent = title; $('tip').textContent = tip; $('rows').innerHTML = rows; $('stars').innerHTML = [1, 2, 3].map(i => i <= (r.stars || 0) ? '<i>★</i>' : '★').join(''); $('stars').setAttribute('aria-label', (r.stars || 0) + ' of 3 stars');
  $('found').textContent = `Spells discovered: ${[...found].filter(q => LABEL[q] && q !== 'scribble').length} of 10  ·  Version ${VERSION}`;
  $('sayT').textContent = n === 'scribble' ? 'I have seen a lot of spells. That was not one of them.' : n === 'shield' ? `That's a shield. ${POWERNAME.find(q => r.power >= q[0])[1]} work.` : `I read that as "${LABEL[n].toLowerCase()}", so that's what I cast.`;
  $('again').textContent = C.ok ? 'Play again' : 'Try again'; $('draw').hidden = true; $('res').hidden = false; $('res').scrollTop = 0;
}
$('again').onclick = () => { C = null; mode = 'draw'; parts.length = 0; $('res').hidden = true; $('draw').hidden = false; $('hint').disabled = false; $('sayT').textContent = 'That dragon is about to roast the knight. Draw something that will save him.'; sizePad(); buttons(); };

/* ================= the scene ================= */
const sc = $('scene'), sg = sc.getContext('2d'), layer = document.createElement('canvas'), lg = layer.getContext('2d');
let W = 1, H = 1, S = 1, X0 = 0, X1 = 440, TOP = -300, D = 1, bgSky, bgLand, bgFront, tm = null;
const parts = [], KX = 306, WX = 396, GY = -22, SX = 254, SY = -70, glow = {};
const world = g => g.setTransform(S * D, 0, 0, S * D, (W / 2 - 220 * S) * D, H * D);
function glowOf(c) { if (glow[c]) return glow[c]; const q = document.createElement('canvas'); q.width = q.height = 64; const g = q.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.4, `rgba(${c},.55)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return glow[c] = q; }
const clouds = [[40, -252, 1.15, 3], [190, -290, .8, 11], [330, -262, 1, 19], [480, -300, 1.2, 27], [-90, -300, .9, 35]];
function build() {
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(W * D); c.height = Math.round(H * D); const g = c.getContext('2d'); world(g); return [c, g]; };
  let g; [bgSky, g] = mk(); Scenery.sky(g, X0, X1, TOP);
  const [f, fg] = mk(), [n, ng] = mk(); Scenery.far(fg, X0, X1); Scenery.near(ng, X0, X1);
  [bgLand, g] = mk(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(Light(f, S * D * .6), 0, 0); g.drawImage(Light(n, S * D * .85), 0, 0);
  // the front leaves are painted small and stretched, which puts them out of focus
  const q = document.createElement('canvas'); q.width = Math.ceil(W / 3); q.height = Math.ceil(H / 3); const h = q.getContext('2d'); h.setTransform(S / 3, 0, 0, S / 3, (W / 2 - 220 * S) / 3, H / 3); Scenery.front(h, X0, X1); bgFront = q;
}
const puff = (x, y, vx, vy, life, r0, r1, c, o = {}) => { if (parts.length < 420) parts.push({ x, y, vx, vy, life, age: 0, r0, r1, c, ...o }); };
const HOT = ['255,236,170', '255,190,70', '255,120,30', '235,60,20'];
const burst = (x, y, n, c, sp, add = true, r = 6) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.4, 1), r, 1, c[i % c.length], { add, g: 60 }); } };
let mouth = { x: 190, y: -150, nx: 190, ny: -160 }, wand = { x: 350, y: -70 }, acc = 0, amb = 0;
// timings: fly to 0.9, spell appears 0.9, dragon breathes 1.7 to 4.0, results at 5.2
const F0 = 1.75, F1 = 4, END = 5.1;
function tick(dt) {
  T += dt; amb += dt;
  if (amb > .16 && !calm) { amb = 0; puff(rnd(X0, X1), rnd(-90, -20), rnd(-4, 4), rnd(-9, -3), rnd(3, 5), 1.7, 1.2, '255,244,180', { add: 1, soft: 1 }); if (!C) puff(mouth.nx, mouth.ny, rnd(2, 9), rnd(-14, -8), rnd(1, 1.8), 2.5, 8, '120,120,130', { soft: .5 }); if (Math.random() < .4) puff(214 + rnd(-3, 3), -94, rnd(-3, 3), rnd(-16, -9), 1.6, 1.4, .5, '255,140,50', { add: 1 }); }
  if (C) {
    C.t += dt; const t = C.t, r = C.r, n = r.name;
    if (t > .85) once('pop', () => { burst(SX, SY, 26, ['255,236,170', '190,160,255', '255,200,70'], 120); tone(180, 0, .5, .2, 'sine', 60); tone(1200, 0, .4, .05); if (n === 'scribble') burst(wand.x, wand.y, 20, ['200,160,240'], 60, false, 9); });
    if (n === 'lightning' && t > 1.2) once('zap', () => { burst(150, -160, 26, ['255,250,180', '160,210,255'], 170); tone(1600, 0, .3, .12, 'sawtooth', 90); });
    if (n === 'heart' && t > 1.2 && t < 4.6 && Math.random() < dt * 7) puff(rnd(120, 180), rnd(-200, -170), rnd(-8, 8), -26, 1.6, 5, 6, 'heart');
    const big = n === 'flame' ? 1.45 : n === 'lightning' ? 1.2 : 1;
    if (t > F0 && t < F1) {
      once('roar', () => { roar(F1 - F0 + .3, n === 'heart' ? .22 : .4, 300, 1500 * big); });
      acc += dt * 95 * big; while (acc > 1) { acc--; const dx = KX - 6 - mouth.x, dy = -58 - mouth.y, d = Math.hypot(dx, dy) || 1, a = rnd(-.13, .13) * big, v = rnd(250, 330), ux = dx / d, uy = dy / d; puff(mouth.x + rnd(-3, 3), mouth.y + rnd(-3, 3), (ux * Math.cos(a) - uy * Math.sin(a)) * v, (uy * Math.cos(a) + ux * Math.sin(a)) * v, rnd(.6, .95), rnd(6, 9), rnd(17, 25) * big, HOT[Math.random() * 4 | 0], { add: 1, fire: 1, pass: Math.random() > C.block }); }
      if (C.ok) { if (Math.random() < dt * 14) { puff(SX - 14, SY + rnd(-40, 40), rnd(-90, -30), rnd(-120, 40), .5, 2.5, 1, '255,240,190', { add: 1, g: 120 }); } if (r.stars === 1) C.soot = Math.min(.32, C.soot + dt * .2); }
      else { const k = clamp((t - F0 - .35) / .8, 0, 1); C.hold = n === 'shield' ? 1 - clamp((t - F0 - .7) / .25, 0, 1) : 1 - k; if (n === 'shield' && t > F0 + .75) once('crack', () => { for (let i = 0; i < 16; i++) puff(SX + rnd(-14, 14), SY + rnd(-34, 34), rnd(20, 130), rnd(-120, 30), rnd(.6, 1.1), rnd(3, 6), 2, 'shard', { g: 300, col: ['#ffc83d', '#2f7fd0', '#b8760c'][i % 3], spin: rnd(-9, 9) }); tone(300, 0, .25, .2, 'square', 80); }); if (t > F0 + .5) C.soot = Math.min(1, C.soot + dt * 1.1); }
      if (n === 'bubble' && t > F0 + .3) once('bpop', () => { burst(SX, SY, 18, ['210,235,255'], 110); tone(900, 0, .08, .2, 'sine', 1500); });
      if ((n === 'water' || n === 'cloud') && t > F0 + .3 && Math.random() < dt * 30) puff(SX + rnd(-10, 24), SY + rnd(-24, 24), rnd(-10, 26), rnd(-60, -30), 1.6, 7, 24, '240,246,250', { soft: .7 });
      if (Math.random() < dt * 8) puff(rnd(SX, KX + 20), rnd(-90, -40), rnd(0, 30), rnd(-40, -20), 1.4, 7, 22, '70,60,64', { soft: .5 });
    }
    if (t > F1 && C.soot > .25 && t < 7 && Math.random() < dt * 16 * C.soot) puff(KX + rnd(-10, 14), rnd(-90, -60), rnd(-6, 6), rnd(-34, -18), 1.8, 4, 14, '60,54,60', { soft: .6 });
    if (t > F1 + .35) once('end', () => { if (C.ok) { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .4, .12)); burst(KX - 20, -90, 30, ['255,220,90', '130,220,255', '255,140,180'], 150, true, 4); } else { [392, 370, 349, 311].forEach((f, i) => tone(f, i * .2, i > 2 ? .7 : .22, .1, 'sawtooth')); } });
    if (t > END) once('show', show);
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.age += dt; if (p.age > p.life) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt;
    if (p.fire && !p.hit) {
      const fx = SX - 13 + ((p.y - SY) / 46) ** 2 * 12;
      if (C && C.ok && !p.pass && p.x > fx && p.y > SY - 56 && p.y < SY + 58) { p.hit = 1; const up = p.y < SY + 14 + rnd(-24, 24); p.vx = rnd(-120, 30); p.vy = up ? rnd(-230, -110) : rnd(20, 90); p.life = p.age + rnd(.25, .5); }
      else if (p.x > KX - 8) { p.hit = 1; p.vx *= .25; p.vy = rnd(-120, -20); p.life = p.age + rnd(.2, .45); }
      else if (p.y > -20) { p.y = -20; p.vy = -20; }
    }
  }
}
function drawSpell(g) {
  if (!C || C.t < .8) return; const t = C.t, n = C.r.name, a = clamp((t - .8) / .28, 0, 1), pop = a < 1 ? 1.35 * Math.sin(a * Math.PI * .62) : 1 + Math.sin(t * 5) * .015; let s = 40 * pop, x = SX, y = SY, al = 1, sx = 1, sy = 1, rot = 0;
  const burn = clamp((t - F0 - .35) / .8, 0, 1);
  if (n === 'shield') { if (!C.ok) { if (C.hold <= 0) return; rot = Math.sin(t * 40) * .06 * burn; } else { s = (36 + C.r.power * .12) * pop; if (t > F0 && t < F1) x += Math.sin(t * 60) * (3.6 - C.r.stars); } sx = .8; }
  else if (n === 'sword') { sy = 1 - burn * .8; sx = 1 + burn * .9; y += burn * 38; if (t > F0 + 2) al = clamp(1 - (t - F0 - 2), 0, 1); }
  else if (n === 'flame') { s *= 1 + burn * .5; al = 1 - clamp((t - F1) / .5, 0, 1); }
  else if (n === 'bubble') { if (t > F0 + .3) return; }
  else if (n === 'lightning') { const k = clamp((t - 1.05) / .18, 0, 1); x = mixN(SX, 158, k); y = mixN(SY, -170, k); if (t > 1.3) return; }
  else if (n === 'heart') { const k = clamp((t - 1.15) / .6, 0, 1); x = mixN(SX, 214, k); y = mixN(SY, -196, k) + Math.sin(t * 4) * 3; s *= 1 - k * .5; al = 1 - clamp((t - F1) / .6, 0, 1); }
  else if (n === 'cloud') { y = -128; al = 1 - burn; s *= 1 - burn * .5; }
  else if (n === 'umbrella') { rot = -.75; x += 8; al = 1 - clamp((burn - .3) / .6, 0, 1); }
  else if (n === 'scribble') { al = 1 - clamp((t - 1.3) / .6, 0, 1); rot = t * 3; }
  else { al = 1 - burn; s *= 1 - burn * .5; }
  if (al <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * sx, s * sy); g.globalAlpha = al; SPELLS[n](g, t);
  if (n === 'shield') { g.strokeStyle = '#5a3a08'; g.lineCap = 'round'; g.lineWidth = .05; const cr = C.ok ? (C.r.stars < 3 && t > F0 ? clamp((t - F0) / 1.5, 0, 1) * (3 - C.r.stars) : 0) : 2 + burn; if (cr > .2) { line(g, -.1, -.95, .1, -.5, -.12, -.3, .1, .05); if (cr > 1) { line(g, .1, .05, .5, .25, .4, .5); line(g, -.12, -.3, -.55, -.15, -.7, .1); } } }
  g.restore(); g.globalAlpha = 1;
}
function render() {
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; sg.drawImage(bgSky, 0, 0);
  const t = C ? C.t : 0, fire = C ? clamp((t - F0 + .1) * 4, 0, 1) * clamp((F1 + .25 - t) * 3, 0, 1) : 0;
  if (fire && !calm) { sg.setTransform(1, 0, 0, 1, Math.sin(T * 70) * 1.6 * fire * D, Math.sin(T * 57) * 1.3 * fire * D); }
  const base = sg.getTransform(), W2 = () => { world(sg); sg.setTransform(base.multiply(sg.getTransform())); };
  W2(); const span = X1 - X0 + 200; for (const [x, y, s, n] of clouds) { const q = ((x + T * 3 * s - X0 + 100) % span + span) % span + X0 - 100; sg.globalAlpha = .94; Scenery.cloud(sg, q, Math.max(y, TOP + 34 + (n % 5) * 9), s, n); } sg.globalAlpha = 1;
  sg.strokeStyle = 'rgba(40,60,90,.7)'; sg.lineWidth = 1.3; sg.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = ((T * 9 + i * 13 + 120) % span) + X0 - 100, y = -224 - (i % 3) * 7 - i * 2, f = Math.sin(T * 7 + i) * 2.4; sg.beginPath(); sg.moveTo(x - 5, y - f); sg.quadraticCurveTo(x - 2, y - 2, x, y); sg.quadraticCurveTo(x + 2, y - 2, x + 5, y - f); sg.stroke(); }
  Scenery.balloon(sg, 404 + Math.sin(T * .16) * 9, Math.max(TOP + 92, -292) + Math.sin(T * .7) * 3);
  sg.setTransform(base); sg.drawImage(bgLand, 0, 0); W2(); drawFlags(sg, T); drawWaterShine(sg, T);
  // people and the dragon: soft ground shadows first, then one lit layer
  sg.fillStyle = 'rgba(16,40,40,.3)'; ell(sg, KX + 2, GY + 1, 27, 5.5); ell(sg, WX, GY + 6, 29, 5.5); sg.fillStyle = 'rgba(40,16,16,.34)'; ell(sg, 60, -24, 118, 11);
  world(lg); lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, layer.width, layer.height); lg.restore();
  const n = C ? C.r.name : '', lost = C && !C.ok, inh = C ? clamp((t - 1) / .5, 0, 1) * clamp((F1 + .5 - t) * 2, 0, 1) : 0, blow = clamp((t - F0 + .12) * 8, 0, 1) * inh;
  const after = C && t > F1 + .3, zap = n === 'lightning' && t > 1.2 && t < 1.7;
  mouth = drawDragon(lg, T, { open: zap ? .9 : blow ? .9 + Math.sin(T * 30) * .06 : inh * .35, lunge: inh * (n === 'lightning' && t < 1.6 ? 0 : 1), throat: inh * (1 - blow * .5), shock: zap ? 1 : after && C.ok ? .8 : 0, sad: after && C.ok ? clamp((t - F1 - 1.2), 0, .8) : 0, love: n === 'heart' && t > 1.3 });
  lg.save(); lg.translate(WX, GY + 6); lg.scale(.98, .98); const w = drawWizard(lg, T, { cast: C ? clamp(t * 4, 0, 1) * clamp((2 - t) * 2, 0, 1) : 0, cheer: after && C.ok ? 1 : 0, oops: lost && t > F0 ? 1 : 0 }); wand = { x: WX + w.x * .98, y: GY + 6 + w.y * .98 }; lg.restore();
  const cheer = after && C.ok ? 1 : 0; lg.save(); lg.translate(KX, GY); drawKnight(lg, T, { fear: cheer ? 0 : C && C.ok && t > 1 ? .35 : lost && t > F1 ? 0 : C ? 1 : .6, soot: C ? C.soot : 0, cheer, crouch: C && !cheer ? clamp((t - 1.3) * 3, 0, 1) * clamp((F1 + .4 - t) * 3, 0, 1) : 0 }); lg.restore();
  drawSpell(lg); sg.setTransform(base); sg.drawImage(Light(layer, S * D, fire * .5), 0, 0); W2();
  if (fire) { sg.globalCompositeOperation = 'lighter'; const q = sg.createRadialGradient(240, -90, 10, 240, -90, 230); q.addColorStop(0, `rgba(255,130,40,${  .2 * fire})`); q.addColorStop(1, 'rgba(255,80,20,0)'); sg.fillStyle = q; sg.fillRect(X0, TOP, X1 - X0, -TOP); sg.globalCompositeOperation = 'source-over'; }
  for (const k of [2, 1, 0]) for (const p of parts) if (p.fire) { const f = p.age / p.life, r = mixN(p.r0, p.r1, f) * [.62, 1, 1.3][k]; sg.globalAlpha = [.8, .75, .5][k] * (1 - f ** 3); sg.drawImage(glowOf(f > .62 ? ['240,96,24', '206,48,18', '120,26,22'][k] : ['255,232,130', '255,146,30', '232,66,18'][k]), p.x - r, p.y - r, r * 2, r * 2); } // rolling flame: red outside, yellow heart
  for (const add of [0, 1]) { sg.globalCompositeOperation = add ? 'lighter' : 'source-over'; for (const p of parts) { if (!!p.add !== !!add) continue; const f = p.age / p.life, r = mixN(p.r0, p.r1, f); if (p.fire) { sg.globalAlpha = .34 * (1 - f); sg.drawImage(glowOf('255,190,80'), p.x - r * .4, p.y - r * .4, r * .8, r * .8); continue; } sg.globalAlpha = (p.soft ? Math.sin(f * Math.PI) * p.soft : p.fire ? .62 * (1 - f ** 3) : 1 - f * f); if (p.c === 'heart') { sg.fillStyle = '#ff5f8f'; heartPath(sg, p.x, p.y, r); sg.fill(); } else if (p.c === 'shard') { sg.save(); sg.translate(p.x, p.y); sg.rotate(p.spin * p.age); sg.fillStyle = p.col; poly(sg, -r, -r * .6, r, -r * .2, 0, r); sg.restore(); } else sg.drawImage(glowOf(p.c), p.x - r, p.y - r, r * 2, r * 2); } }
  // your drawing flies from the pad to the knight
  sg.globalAlpha = 1; sg.globalCompositeOperation = 'lighter';
  if (C && t < 1.05) { const u = clamp(t / .85, 0, 1), e = u * u * (3 - 2 * u), wide = sc.clientWidth >= innerWidth - 4, sx = wide ? 220 : X1 + 40, sy = wide ? 60 : -H / S / 2, x = mixN(sx, SX, e), y = mixN(sy, SY, e) - Math.sin(e * Math.PI) * 34, k = C.k * mixN(130, 78, e); sg.lineCap = sg.lineJoin = 'round'; for (const [q, c] of [[11, 'rgba(255,180,50,.25)'], [5, 'rgba(255,210,110,.6)'], [2.2, 'rgba(255,250,225,1)']]) { sg.lineWidth = q; sg.strokeStyle = c; sg.globalAlpha = 1 - clamp((t - .85) / .2, 0, 1); for (const s of C.sent) inkPath(sg, s, ([a, b]) => [x + (a - C.cx) * k, y + (b - C.cy) * k]); } if (u < 1 && !calm) puff(x + rnd(-24, 24), y + rnd(-24, 24), rnd(-14, 14), rnd(-5, 30), .7, 3.4, .5, '255,220,120', { add: 1 }); }
  const gl = .5 + .2 * Math.sin(T * 5) + (C && t < 1.4 ? .6 : 0); sg.globalAlpha = Math.min(1, gl); sg.drawImage(glowOf('255,226,130'), wand.x - 11 * gl - 4, wand.y - 11 * gl - 4, 22 * gl + 8, 22 * gl + 8);
  sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; sg.setTransform(1, 0, 0, 1, 0, 0); sg.imageSmoothingQuality = 'high'; sg.drawImage(bgFront, 0, 0, sc.width, sc.height);
}

/* ================= sizes, saving, going ================= */
function sizePad() { const r = pc.parentElement.getBoundingClientRect(); if (r.width < 2) return; pw = r.width; ph = r.height; pm = Math.min(pw, ph); pd = Math.min(devicePixelRatio || 1, 2.5); pc.width = pw * pd; pc.height = ph * pd; drawPad(); }
function sizeScene() { const r = sc.parentElement.getBoundingClientRect(); if (r.width < 2) return; W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2, 1500 / Math.max(W, H)); S = Math.min(W / 440, H / 262); X0 = 220 - W / 2 / S - 4; X1 = 220 + W / 2 / S + 4; TOP = -H / S - 4; for (const c of [sc, layer]) { c.width = Math.round(W * D); c.height = Math.round(H * D); } build(); render(); }
const roPad = new ResizeObserver(sizePad), roScene = new ResizeObserver(() => { clearTimeout(tm); if (!bgSky) sizeScene(); else tm = setTimeout(sizeScene, 80); });
const keep = () => window.claude?.hot?.snapshot?.(() => ({ strokes, hint }));
let last = 0, manual = false; function loop(n) { if (manual) return; const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; if (bgSky) { tick(dt); render(); } requestAnimationFrame(loop); }
function start(d) { if (Array.isArray(d?.strokes)) strokes = d.strokes; hint = d?.hint ? 1 : 0; roPad.observe(pc.parentElement); roScene.observe(sc.parentElement); sizePad(); sizeScene(); buttons(); keep(); document.fonts?.ready.then(drawPad); requestAnimationFrame(loop); }
window.BadWizard = { judge, step(s) { manual = true; for (let i = 0; i < s * 60; i++) { tick(1 / 60); if (i % 5 === 0) render(); } render(); } }; // for testing
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
