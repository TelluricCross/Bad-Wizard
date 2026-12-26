// The game: menus, drawing pad, casting, chains of spells, and what happens to everybody.
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const cap = s => s[0].toUpperCase() + s.slice(1), LABEL = n => cap(NAMES[n]), ALL = SPELL36;
let wait = 0, strokes = [], undoList = [], cur = null, hint = 0, mode = 'draw', view = 'menu', T = 0, C = null, sound = true, L = LEVELS[0], tries = 0, lastSpell = '', idle = -1;
let step = 0, hearts = 3, kept = [], powers = [], left = 0, outline = false, back = 0, rush = null, pops = [], lastCast = null, inkOut = false;
/* ================= what is remembered ================= */
const save = { stars: {}, found: [], at: 1, wear: { hat: 'auto', robe: 'purple', ink: 'gold', pet: '', voice: 'classic' }, seen: 0, streak: 0, best: 0, rush: 0, taught: [], luck: [], alive: true, met: [], test: false, mig: 0 };
try { save.found = JSON.parse(localStorage.getItem('badwizard.found') || '[]'); const o = JSON.parse(localStorage.getItem('badwizard.v2') || '{}'); Object.assign(save, o, { wear: { ...save.wear, ...(o.wear || {}) } }); } catch (e) {}
if (!save.mig) { if (save.stars[51]) { save.stars[301] = save.stars[51]; delete save.stars[51]; } if (save.at === 51) save.at = 50; save.mig = 1; } // The Good Wizard used to be level 51
if (save.mig < 2) { const at = {}, st = {}; for (const l of LEVELS) at[l.key] = l.id; for (const k in save.stars) if (at[k]) st[at[k]] = save.stars[k]; save.stars = st; save.at = at[save.at] || 1; save.mig = 2; } // beta.9 moved the levels around: every star follows its level
save.found = save.found.filter(n => SPELLS[n]); Look.taught = save.taught;
const store = () => { try { localStorage.setItem('badwizard.v2', JSON.stringify(save)); } catch (e) {} };
const total = () => Object.values(save.stars).reduce((a, b) => a + b, 0), has = id => { const p = PRIZES.find(q => q.id === id); return !p || save.test || total() >= p.at; };
const need = () => (rush ? [rush.target] : L.steps[step] || L.steps[0]), talking = () => (rush || !['draw', 'res'].includes(view) ? 'classic' : AREA_VOICE[L.area || 0]), // the area decides how the book talks
  voice = (s, clear) => speak(talking(), s, clear);
const say = (s, then) => { $('sayT').textContent = voice(s, s === L.say || say.clear); say.clear = false; back = then ? T + clamp(s.length / 17, 2.6, 6.5) : 0; say.then = then; };
$('say').onclick = () => { if (back) { back = 0; $('sayT').textContent = say.then; } };
const areaOpen = a => save.test || total() >= AREAS[a].need || LEVELS.some(l => l.area === a && save.stars[l.id]);
const reach = a => LEVELS.reduce((m, l) => (l.area === a && save.stars[l.id] ? Math.max(m, l.i) : m), -1), levelOpen = l => !!l && areaOpen(l.area) && (save.test || !!save.stars[l.id] || l.i <= reach(l.area) + 3);
const coverOf = () => (has(save.wear.voice) && BOOKS[save.wear.voice] ? save.wear.voice : 'classic'); let shownCover = '';
const dressBook = () => { const k = coverOf(); if (k === shownCover) return; shownCover = k; const q = BOOKS[k], g = $('sayB').getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 144); g.setTransform(3, 0, 0, 3, 59, 71); drawBook(g, k); $('say').style.background = q.bg; $('say').style.borderColor = q.b; $('sayN').textContent = q.n + ':'; };
const show1 = v => { dressBook(); view = v; for (const k of ['menu', 'map', 'prizes', 'teach', 'draw', 'res']) $(k).hidden = k !== v; $('say').hidden = ['map', 'prizes'].includes(v); document.body.classList.toggle('home', v === 'menu'); $('lvName').textContent = v === 'menu' ? 'Draw it. Hope for the best.' : rush ? 'Spell Rush' : (L.id < 301 ? L.id + '. ' : '') + L.t; if (v === 'draw') sizePad(); };

/* ================= sound ================= */
let ac, noiseBuf;
const audio = () => { try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } } catch (e) { ac = null; } };
const tone = (f, at, len, vol = .12, type = 'triangle', to = f) => { if (!sound || !ac) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len + .05); };
const roar = (len, vol, f0, f1) => { if (!sound || !ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + len * .3); f.frequency.linearRampToValueAtTime(f0 * .6, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .15); v.gain.setValueAtTime(vol, t + len * .75); v.gain.linearRampToValueAtTime(0, t + len); s.connect(f).connect(v).connect(ac.destination); s.start(t); s.stop(t + len); };

/* ================= drawing pad ================= strokes are kept as fractions of the pad's short side, from its middle */
const pc = $('pad'), pg = pc.getContext('2d'); let pw = 1, ph = 1, pm = 1, pd = 1;
const mod = k => !rush && L.mods.includes(k), tilt = () => (mod('sway') && !calm ? Math.sin(T * 1.1) * .3 : 0), toPad = ([x, y]) => [pw / 2 + x * pm, ph / 2 + y * pm], lenOf = ss => ss.reduce((a, s) => a + s.reduce((b, p, i) => (i ? b + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0), 0);
const inkMax = () => Math.max(1.7, lenOf(TIDY[need()[0]][0]) * .36 * 1.9);
function inkPath(g, s, map) { const p = s.map(map); g.beginPath(); g.moveTo(...p[0]); if (p.length < 3) g.lineTo(p[p.length - 1][0] + .1, p[p.length - 1][1]); else { for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p[p.length - 1]); } g.stroke(); }
function drawPad() {
  pg.setTransform(pd, 0, 0, pd, 0, 0); pg.clearRect(0, 0, pw, ph); pg.lineCap = pg.lineJoin = 'round'; const cx = pw / 2, cy = ph / 2, R = pm * .45;
  pg.save(); pg.translate(cx, cy); pg.rotate(tilt()); pg.translate(-cx, -cy);
  pg.strokeStyle = 'rgba(150,215,250,.17)'; pg.lineWidth = 2; for (const r of [R, R * .9]) { pg.beginPath(); pg.arc(cx, cy, r, 0, 7); pg.stroke(); }
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pg.beginPath(); pg.moveTo(cx + Math.cos(a) * R * .92, cy + Math.sin(a) * R * .92); pg.lineTo(cx + Math.cos(a) * R * (i % 6 ? .96 : 1.05), cy + Math.sin(a) * R * (i % 6 ? .96 : 1.05)); pg.stroke(); }
  if (hint > 1) { pg.save(); pg.translate(cx, cy); pg.scale(R * .74, R * .74); pg.lineWidth = 3 / (R * .74); pg.setLineDash([.09, .1]); pg.strokeStyle = 'rgba(255,214,110,.75)'; for (const q of TIDY[need()[0]][0]) { pg.beginPath(); q.forEach(p => pg.lineTo(...p)); pg.stroke(); } pg.restore(); }
  if (!strokes.length && mode === 'draw') { pg.fillStyle = 'rgba(214,236,248,.8)'; pg.font = '800 16px Nunito, sans-serif'; pg.textAlign = 'center'; pg.fillText(hint > 1 ? 'Trace it, or draw your own' : 'Draw your spell here', cx, hint > 1 ? ph - 12 : cy + 6); }
  const k = has(save.wear.ink) && INKS[save.wear.ink], c = k ? k(T) : ['rgba(255,190,60,.16)', 'rgba(255,200,80,.38)', '#fff3c4'];
  [17, 10, 5].forEach((w, i) => { pg.lineWidth = w; pg.strokeStyle = c[i]; for (const s of strokes) { pg.globalAlpha = mod('fade') && !(cur && cur.s === s) ? clamp(1 - (T - (s.t || T) - .7) / 1.2, 0, 1) : 1; if (pg.globalAlpha > .01) inkPath(pg, s, toPad); } }); pg.globalAlpha = 1; pg.restore();
}
const buttons = () => { const d = mode !== 'draw'; $('undo').disabled = d || (!strokes.length && !undoList.length); $('clear').disabled = d || !strokes.length; $('cast').disabled = d || !strokes.length; $('hint').disabled = d || hint > 1 || !!rush; $('hint').hidden = !!rush; };
const at = e => { const r = pc.getBoundingClientRect(), x = clamp(e.clientX - r.left, 0, pw) - pw / 2, y = clamp(e.clientY - r.top, 0, ph) - ph / 2, a = -tilt(), c = Math.cos(a), s = Math.sin(a); return [(mod('mirror') ? -1 : 1) * (x * c - y * s) / pm, (x * s + y * c) / pm]; };
const full = () => mod('ink') && lenOf(strokes) >= inkMax();
pc.addEventListener('pointerdown', e => { if (mode !== 'draw' || view !== 'draw' || cur || e.button) return; e.preventDefault(); if (full()) { say('Out of ink! Cast it, or press Clear and start again.', L.say); return; } try { pc.setPointerCapture(e.pointerId); } catch (x) {} undoList = []; idle = -1; $('fix1').hidden = true; cur = { id: e.pointerId, s: [at(e)] }; cur.s.t = T; strokes.push(cur.s); drawPad(); buttons(); });
pc.addEventListener('pointermove', e => { if (!cur || e.pointerId !== cur.id) return; for (const q of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) { const p = at(q), l = cur.s[cur.s.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) * pm > 1.6) cur.s.push(p); } cur.s.t = T; if (full()) { cur = null; say('And that is all the ink. Hope it was enough.', L.say); } drawPad(); if (mod('ink')) strip(); });
for (const n of ['pointerup', 'pointercancel']) pc.addEventListener(n, e => { if (cur && e.pointerId === cur.id) { cur = null; keep(); } });
$('undo').onclick = () => { if (undoList.length) { strokes = undoList; undoList = []; } else strokes.pop(); drawPad(); buttons(); strip(); keep(); };
$('clear').onclick = () => { undoList = strokes; strokes = []; drawPad(); buttons(); strip(); keep(); };
$('hint').onclick = () => { idle = -1; hint++; if (hint === 1) { say.clear = true; say(pick(TALK.hint) + (L.chain || !L.hint ? HINT(need()[0], L) : L.hint), L.say); $('hint').textContent = 'Show me'; } else { hint = 2; outline = true; say(pick(TALK.outline) + (L.chain ? ' (Two stars at most now.)' : ''), L.say); } drawPad(); buttons(); };
$('snd').onclick = () => { sound = !sound; $('snd').textContent = sound ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', sound); if (ac) sound ? ac.resume() : ac.suspend(); };

/* ---------- the strip over the pad: steps, clock or ink, hearts ---------- */
const icon = (n, px = 64) => { const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'); g.translate(px / 2, px / 2); g.scale(px * .4, px * .4); SPELLS[n](g, .3); c.setAttribute('aria-label', NAMES[n]); return c; };
function strip() {
  const on = L.chain || rush; $('strip').hidden = !on; if (!on) { $('modt').textContent = ''; return; }
  const s = $('slots'), key = rush ? 'r' + rush.target : L.id + ':' + kept.length + ':' + step; if (s.dataset.k !== key) { s.dataset.k = key; s.innerHTML = ''; if (rush) s.append(icon(rush.target)); else L.steps.forEach((q, i) => { if (powers[i]) s.append(icon(powers[i].n)); else { const b = document.createElement('b'); b.textContent = i === step ? '?' : '·'; if (i === step) b.className = 'now'; s.append(b); } }); }
  $('hearts').innerHTML = rush ? `<b>${rush.score}</b>` : '♥'.repeat(hearts) + '<i>' + '♥'.repeat(3 - hearts) + '</i>'; $('hearts').setAttribute('aria-label', rush ? rush.score + ' points' : hearts + ' hearts left');
  $('modt').textContent = rush ? '' : L.mods.map(k => MODS[k][0]).join(' · '); bar();
}
function bar() { const b = $('tbar'), clock = rush || mod('clock'), ink = !rush && mod('ink') && !clock, v = rush ? rush.left / 40 : clock ? left / L.time : ink ? 1 - lenOf(strokes) / inkMax() : 1; b.parentElement.style.visibility = clock || ink ? '' : 'hidden'; b.style.width = clamp(v * 100, 0, 100) + '%'; b.className = v < .3 ? 'low' : ''; }

/* ================= casting ================= */
const LEAN = 4;
function judge(strokes) {
  const im = raster(strokes), all = Look(strokes), want = need(), lucky = rush ? [] : luckyIn(L), lean = q => q.p * (want.includes(q.name) ? LEAN : lucky.some(k => k.n === q.name) ? 1.5 : 1); // a close call leans towards a spell that would help
  const order = [...all].sort((a, b) => lean(b) - lean(a)), top = order[0], conf = clamp((top.p - .1) / .5, 0, 1), same = !rush && L.swap?.[top.name], alt = same || (want.includes(top.name) ? null : want.find(w => CLOSE[w]?.includes(top.name))), r = { im, all: order, name: alt || top.name, p: top.p, right: !!alt || want.includes(top.name), near: alt ? top.name : '', full: !!same, clever: !alt && !rush && want.includes(top.name) && top.name !== want[0], stars: 0 }; // near: not the spell, but close enough to work with
  if (r.near) { r.neat = r.full ? .72 + .28 * conf : .45 + .25 * conf; r.power = r.neat; } else if (!TIDY[r.name]) { r.neat = conf; r.power = conf; } else if (r.name === 'shield') { r.form = Form(strokes); r.power = .25 * conf + .25 * r.form.closed + .28 * r.form.shape + .22 * r.form.even; } else { r.neat = Neat(strokes, r.name); r.power = .4 * conf + .6 * r.neat; }
  r.power = Math.round(100 * r.power); if (r.right) r.stars = r.power >= 78 ? 3 : r.power >= 52 ? 2 : r.power >= (L.chain ? 12 : 24) ? 1 : 0; r.fussy = mod('picky') && r.stars === 1; return r;
}
const SOLID = { sword: 1, key: 1, ladder: 1, fish: 1, flower: 1, boat: 1, hammer: 1, umbrella: 1, sandwich: 1, pizza: 1, house: 1, tree: 1, cat: 1, car: 1, mushroom: 1, apple: 1, cup: 1, crown: 1, skull: 1, icecream: 1, bone: 1, arrow: 1, smiley: 1 }, FOOD = ['sandwich', 'pizza', 'apple', 'icecream', 'mushroom', 'cup', 'bone', 'fish'], STAYS = ['sun', 'moon', 'star', 'cloud', 'umbrella', 'bubble', 'ladder', 'boat', 'house', 'tree', 'car', 'cat', 'balloon', 'flower', 'crown', 'shield', 'arrow', 'smiley'];
$('cast').onclick = () => { if (mode !== 'draw' || !strokes.length) return; audio(); cur = null; if (!Brain) { say('One moment. I am still looking for my glasses.', L.say); clearTimeout(wait); wait = setTimeout(() => $('cast').click(), 400); return; } const r = judge(strokes); lastCast = { strokes, name: r.name, near: r.near, all: r.all.slice(0, 16).map(q => q.name), v: unit(Look.sense) }; if (rush) rushCast(r); else cast(r); };
function cast(r) {
  const lk = !rush && !r.right && luckyIn(L).find(q => q.n === r.name); if (lk) { r.luck = lk; r.old = save.luck.includes(lk.id); r.stars = r.old ? 1 : 2; r.power = Math.round(r.p * 100); }
  mode = 'cast'; tries++; say(pick(TALK.casting)); let a = [1e9, 1e9, -1e9, -1e9]; for (const s of strokes) for (const [x, y] of s) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)];
  const n = r.name, ok = r.stars > 0 && !r.fussy, final = !!r.luck || step === L.steps.length - 1, blocks = L.chain ? ['shield', 'umbrella', 'bubble'].includes(n) : n === 'shield' || L.cover, guard = !!(ok && !r.luck && L.atk && blocks), messy = r.right && !ok, fight = !!(L.atk && (guard || (!ok && !(messy && L.chain))));
  C = { t: 0, r, ok, guard, fight, messy, final, mid: L.chain && ok && !final, cover: L.chain ? n !== 'shield' || !!ATK[L.atk].sky : L.cover, win: r.luck ? (['tower', 'house', 'nest', 'lighthouse', 'flood', 'brokenBridge'].includes(L.foe) ? L.win || r.luck.win : r.luck.win) : ok && (final || !L.chain) ? (guard ? (L.chain ? L.win || 'happy' : L.win2) : L.says?.[n]?.[1] || L.win) : '', cx: (a[0] + a[2]) / 2, cy: (a[1] + a[3]) / 2, k: 1 / Math.max(a[2] - a[0], a[3] - a[1], .05), done: {}, block: guard ? [0, .72, .93, 1][r.stars] : 0, soot: 0, hold: 1, end: fight ? (L.chain && !(ok && final) ? 4.5 : 5.1) : ok ? (L.chain && !final ? 2.9 : 4.5) : L.chain ? 2.6 : 3.7 };
  for (let i = 0; i < 6; i++) tone(520 * 1.19 ** i, i * .07, .35, .07); C.sent = strokes; if (save.alive && !r.near && !NOT_ALIVE.includes(r.name) && strokes.length) C.live = bringToLife(strokes, r.name); strokes = []; drawPad(); buttons();
}
function timeout() { cur = null; strokes = []; mode = 'cast'; lastCast = null; $('fix1').hidden = true; say(pick(TALK.slow)); C = { t: 1.1, slow: true, r: { name: 'none', all: [], p: 0, stars: 0, power: 0, im: new Float32Array(1024) }, ok: false, fight: !!L.atk, win: '', cx: 0, cy: 0, k: 1, done: { pop: 1 }, block: 0, soot: 0, hold: 1, end: 4.6, sent: [] }; drawPad(); buttons(); }
// remembers how you draw: older notes were made by an older brain, so read those drawings again
const reread = () => { if (!Brain) return setTimeout(reread, 300); for (const m of save.taught) if (m.s && m.b !== NET.id) { Brain(raster(m.s)); m.v = unit(Look.feel).map(x => Math.round(x * 100)); m.b = NET.id; } store(); };
const once = (k, f) => { if (!C.done[k]) { C.done[k] = 1; f(); } };
const fill = (s, n, all, k) => { const a = AN(n), o = (all || []).find(q => q.name !== n), b = o ? AN(o.name) : a; return s.replace(/\{a\}/g, a).replace(/\{A\}/g, cap(a)).replace(/\{b\}/g, b).replace(/\{n\}/g, NAMES[n]).replace(/\{k\}/g, k); };
const mess = n => (STUFF[n].base && Math.random() < .5 ? pick(WRONG[n]) : [STUFF[n].base ? pick(WRONG[n])[0] : pick(TITLES).replace('{x}', AN(n)).replace('{X}', cap(AN(n))).replace('{N}', cap(NAMES[n])), JOKE(n, L)]); // what a wrong spell did to this level
const TITLES = ['{X}?!', '{X}. Of course.', 'Behold: {x}', 'Not {x}!', 'You summoned {x}', '{X} appeared', 'Why {x}?', 'Oh good, {x}'];
function chatter(r) { // what the spellbook says about your handwriting
  if (r.full) return spin('{X}! It works exactly like {a}. That is genius, and I am annoyed.', L, r.near).replace(/\{a\}/g, AN(r.name)); if (r.near) return spin(pick(CLOSER), L, r.near).replace(/\{a\}/g, AN(r.name)); if (r.clever) return spin(pick(CLEVER), L, r.name);
  if (r.luck) return pick(LUCK_SAY); const f = s => fill(s, r.name, r.all, tries); if (!r.right && tries >= 5 && Math.random() < .4) return f(pick(TALK.many)); if (r.name === lastSpell && !r.right && Math.random() < .7) return f(pick(TALK.again));
  return f(pick(r.p > .62 ? (!r.right && Math.random() < .6 ? TALK.silly : TALK.sure) : r.p > .3 ? TALK.maybe : TALK.wild));
}
const discover = n => { if (SPELLS[n] && !save.found.includes(n)) save.found.push(n); };
function settle() { // a spell has finished: what next?
  const r = C.r; if (!C.slow) { discover(r.name); if (r.near) discover(r.near); } if (!L.chain || (C.ok && C.final)) { if (C.ok && !r.luck) powers[step] = { n: r.name, p: r.power }; return show(); }
  if (C.ok) { powers[step] = { n: r.name, p: r.power }; if (STAYS.includes(r.name)) { kept = kept.filter(q => q.n !== r.name && q.n !== { sun: 'moon', moon: 'sun' }[r.name]); kept.push({ n: r.name, at: place(r.name), live: C.live }); } step++; hint = 0; $('hint').textContent = 'Hint'; lastSpell = ''; tone(660, 0, .2, .1); tone(880, .1, .3, .1); return again(pick(TALK.step)); }
  if (C.messy) return again(pick(TALK.messy)); hearts--; lastSpell = r.name; const line = C.slow ? pick(TALK.slow) : (Math.random() < .6 ? MEANTIME(r.name, L) : chatter(r)) + ' ' + pick(TALK.ouch); if (hearts <= 0) return show(); again(line); $('fix1').hidden = !!C?.slow || !lastCast;
}
function again(line) { C = null; mode = 'draw'; strokes = []; undoList = []; left = L.time + 2; show1('draw'); say(line, L.say); strip(); drawPad(); buttons(); }
const starsOf = n => [1, 2, 3].map(i => i <= n ? '<i>★</i>' : '★').join(''), row = (l, v) => `<div class="r"><span>${l}</span><div><i style="width:${Math.round(v * 100)}%"></i></div><span>${Math.round(v * 100)}%</span></div>`;
function picture(im) { const x = $('seen').getContext('2d'), d = x.createImageData(32, 32); for (let i = 0; i < 1024; i++) { const v = im[i]; d.data.set([13 + 242 * v, 44 + 180 * v, 66 + 70 * v, 255], i * 4); } x.putImageData(d, 0, 0); }
function show() {
  const r = C.r, n = r.name, won = C.ok, was = total(); mode = 'done'; let stars = r.stars; if (L.chain && won && !r.luck) { const q = powers.reduce((a, b) => a + b.p, 0) / powers.length - (3 - hearts) * 13; stars = q >= 74 ? 3 : q >= 50 ? 2 : 1; if (outline) stars = Math.min(2, stars); } if (!won) stars = 0;
  if (won) save.stars[L.id] = Math.max(save.stars[L.id] || 0, stars); save.streak = stars === 3 ? save.streak + 1 : 0; save.best = Math.max(save.best, save.streak); store(); const now = total(), prize = PRIZES.filter(p => p.at > was && p.at <= now).pop(), opened = AREAS.findIndex((a, i) => i && a.need > was && a.need <= now);
  if (r.luck && !r.old) { save.luck.push(r.luck.id); store(); }
  let title, tip, rows; picture(r.im);
  if (r.luck) { title = r.luck.t; tip = spin(r.luck.line, L, n) + ' ' + pick(r.old ? LUCK_OLD : LUCK_WON); } else if (won) { title = L.says?.[r.near || n]?.[2] || L.says?.[n]?.[2] || L.won[0]; tip = WONLINE(L, n, r.near) + ' ' + pick(TALK['won' + stars]); } else if (L.chain) { title = pick(TALK.dead); tip = (STUFF[n] ? (C.joke || mess(n))[1] + ' ' : '') + pick(TALK.fate); } else if (r.right) [title, tip] = pick(TALK.fizz); else { [title, tip] = C.joke || mess(n); tip += ' ' + (Math.random() < .5 ? MEANTIME(n, L) : tip.length > 110 ? '' : Math.random() < .3 ? pick(TALK.lost) : L.fate); }
  if (r.luck) rows = r.all.slice(0, 3).map(q => row(LABEL(q.name), q.p)).join(''); else if (L.chain) rows = powers.map(p => row(LABEL(p.n), p.p / 100)).join('') + (won ? '' : r.all.slice(0, 1).map(q => row(LABEL(q.name) + '?', q.p)).join('')); else if (r.right) rows = r.near ? row('Power', r.power / 100) + row(LABEL(r.near), clamp(r.p, 0, 1)) : row('Power', r.power / 100) + (r.form ? row('Edges joined', r.form.closed) + row('Good shape', r.form.shape) + row('Even sides', r.form.even) : row('Neatness', r.neat) + row('Readable', clamp(r.p, 0, 1))); else rows = r.all.slice(0, 3).map(q => row(LABEL(q.name), q.p)).join('');
  say(C.slow ? pick(TALK.slow) : won && save.streak >= 3 ? fill(pick(TALK.streak), n, r.all, save.streak) : chatter(r)); lastSpell = n; res(title, tip, rows, stars, r.luck ? (r.old ? 'Lucky accident' : 'New lucky accident!') : L.chain ? (won ? `${hearts} of 3 hearts left` : `You got ${step} of ${L.steps.length}`) : r.near ? `You drew ${AN(r.near)}. I made it work.` : r.right ? 'How well you drew it' : 'What the spellbook thought it saw');
  $('found').textContent = `I have seen ${save.found.length} of ${EVERY.length} things`; $('fix2').hidden = C.slow || !lastCast; $('newp').hidden = !prize && opened < 1; $('newp').textContent = opened > 0 ? `New area open: ${AREAS[opened].n}!` : prize ? `New prize: ${prize.n}!` : ''; $('newp').onclick = () => (opened > 0 ? openMap(opened) : openPrizes());
  luckLine(); if (r.luck && !r.old) [784, 988, 1175, 1568].forEach((f, i) => tone(f, .1 + i * .09, .3, .1)); const nx = next(); if (won && nx) { save.at = nx.id; store(); } $('again').textContent = won ? (nx ? 'Next level' : 'Level map') : 'Try again'; $('again').onclick = () => { if (!won) go(L.id); else if (nx) go(nx.id); else openMap(); }; $('side').hidden = !won && !nx; $('side').textContent = won ? 'Again' : 'Skip'; $('side').onclick = () => go(won ? L.id : nx.id); $('strip').hidden = true;
}
const luckLine = () => { const q = luckyIn(L), d = q.filter(k => save.luck.includes(k.id)).length; $('luckB').textContent = `Lucky accidents here: ${d} of ${q.length}`; $('luckB').onclick = () => say(luckClue(L)); };
function openLuck() { // everything that has ever gone right by going wrong
  const g = $('pickg'), n = save.luck.filter(i => LUCK_ALL.some(q => q.id === i)).length; $('teachT').textContent = 'Lucky accidents'; $('findq').hidden = true; g.innerHTML = '';
  $('teachP').textContent = `${n} of ${LUCK_ALL.length}. Some wrong spells win anyway. Every villain has a few. Tap a question mark for a clue.`;
  const seen = [...new Set(LEVELS.filter(l => levelOpen(l)).map(l => l.foe))], tell = s => { $('teachP').textContent = s; $('teach').scrollTop = 0; tone(700, 0, .15, .08); };
  for (const f of seen) { const l = LEVELS.find(l => l.foe === f), h = document.createElement('h3'); h.className = 'lh'; h.textContent = cap(FOE_IS[f].replace(/^the /, '')); g.append(h);
    for (const q of Object.values(LUCK[f])) if (save.luck.includes(q.id)) g.append(cell(q.n, () => tell(`${q.t}. ${spin(q.line, l, q.n)}`))); else { const b = document.createElement('button'); b.className = 'unk'; b.textContent = '?'; b.setAttribute('aria-label', 'Clue'); b.onclick = () => tell(`${cap(FOE_IS[f])} could be beaten by ${KINDS[STUFF[q.n].k]}.`); g.append(b); } }
  const rest = Object.keys(LUCK).length - seen.length; if (rest > 0) { const e = document.createElement('p'); e.className = 'tip'; e.style.gridColumn = '1/-1'; e.textContent = `${rest} more villains to meet.`; g.append(e); }
  $('teachX').onclick = home; show1('teach'); $('teach').scrollTop = 0;
}
$('mLuck').onclick = openLuck; $('mAlive').onclick = () => { save.alive = !save.alive; store(); aliveLabel(); say(save.alive ? 'Your drawings will get up and walk around. I will hide.' : 'Tidy little pictures it is. Coward.'); };
const aliveLabel = () => { $('mAlive').textContent = `Living drawings: ${save.alive ? 'on' : 'off'}`; $('mAlive').setAttribute('aria-pressed', save.alive); };
const next = () => { const n = byId(L.id + 1); return levelOpen(n) ? n : null; };
function res(title, tip, rows, stars, sub) { $('rt').textContent = title; $('tip').textContent = voice(tip); $('rs').textContent = sub; $('rows').innerHTML = rows; $('stars').innerHTML = starsOf(stars); $('stars').setAttribute('aria-label', stars + ' of 3 stars'); show1('res'); $('res').scrollTop = 0; }
function go(id) {
  const from = L; L = byId(id) || LEVELS[0]; save.at = L.id; rush = null; step = 0; hearts = 3; kept = []; powers = []; hint = 0; tries = from === L ? tries : 0; idle = 0; lastSpell = ''; outline = false; C = null; mode = 'draw'; parts.length = 0; strokes = []; undoList = []; lastCast = null; left = (L.time || 0) + 5; $('hint').textContent = 'Hint'; $('fix1').hidden = true;
  let first = ''; if (L.area && !save.met.includes('a' + L.area)) { save.met.push('a' + L.area); first = `Welcome to ${AREAS[L.area].n}! ${AREAS[L.area].line}`; } for (const k of L.mods) if (!save.met.includes(k)) { save.met.push(k); first += (first ? ' ' : '') + MODS[k][1]; left += 5; } store();
  show1('draw'); if (first) say(first, L.say); else say(L.say); strip(); buttons(); if (W > 1) { build(); render(); } keep();
}

/* ================= main menu ================= */
function home() {
  if (mode === 'cast') return; rush = null; C = null; mode = 'draw'; strokes = []; const st = total(), done = Object.keys(save.stars).length, fresh = PRIZES.filter(p => p.at <= st).length - save.seen;
  $('mPlay').innerHTML = `${done ? 'Keep going' : 'Play'}<small>${save.at < 301 ? 'Level ' + save.at + ': ' : ''}${byId(save.at).t}</small>`; $('mMapS').textContent = `${done} of ${LEVELS.length} done · ★ ${st}`; const np = PRIZES.find(p => p.at > st); $('mPrizeS').textContent = fresh > 0 ? `${fresh} new!` : np ? `Next at ★ ${np.at}` : 'You have them all'; $('mPrize').classList.toggle('new', fresh > 0);
  $('mRushS').textContent = has('rush') ? (save.rush ? `Best: ${save.rush}` : 'Beat the clock') : `Unlocks at ★ ${PRIZES[0].at}`; $('mSeenS').textContent = `${save.found.length} of ${EVERY.length}`; aliveLabel(); $('mLuckS').textContent = `${save.luck.length} of ${LUCK_ALL.length}`; $('mTeachS').textContent = save.taught.length ? `${save.taught.length} of your drawings` : 'Nothing yet';
  $('newsB').textContent = `Version ${VERSION}${PATCH_NOTES.length ? ": what's new" : ''}${save.test ? ' (test mode: all open)' : ''}`; $('newsB').classList.toggle('plain', !PATCH_NOTES.length); $('news').innerHTML = PATCH_NOTES.map(p => `<h3>${p.v}</h3><ul>${p.notes.map(q => `<li>${q}</li>`).join('')}</ul>`).join(''); show1('menu'); say(pick(HOME_LINES));
}
const HOME_LINES = ['Oh, it is you. Good. I was running low on disasters.', 'Welcome back. Nobody has forgiven you yet.', 'Pick something. I have been closed all day and my spine is stiff.', 'Ready when you are. Emotionally, I mean. I am never ready physically.', 'I dreamed you learned to draw a boat. What a dream.', 'Today is the day. I do not know which day. A day.', 'Remember: there are no bad drawings. There are some VERY bad drawings.'];
$('mPlay').onclick = () => { audio(); go(save.at); }; $('mMap').onclick = () => openMap(); $('mPrize').onclick = () => openPrizes(); $('mRush').onclick = () => { if (has('rush')) startRush(); else say(`Spell Rush opens at ${PRIZES[0].at} stars. You have ${total()}. I believe in you. Mostly.`); }; $('mTeach').onclick = () => openTaught(); $('lvBtn').onclick = home;
let taps = 0; $('newsB').onclick = () => { const n = $('news'); if (PATCH_NOTES.length) { n.hidden = !n.hidden; $('newsB').setAttribute('aria-expanded', !n.hidden); } if (++taps === 7) { taps = 0; save.test = !save.test; store(); home(); say(save.test ? 'Test mode. Every level and prize is open. I saw nothing.' : 'Test mode off. Back to earning it.'); } };

/* ================= the level map ================= */
let openArea = -1; const pictures = {};
function areaIcon(i) { if (pictures[i]) return pictures[i]; const c = document.createElement('canvas'), A = AREAS[i]; c.width = 172; c.height = 164; const g = c.getContext('2d'); g.scale(2, 2); g.fillStyle = grad(g, 0, 0, 0, 82, ...A.c); g.fillRect(0, 0, 86, 82); g.translate(40, 78); g.scale(A.icon[1], A.icon[1]); if (A.icon[0] === 'dragon') g.translate(-76, 26); FOES[A.icon[0]](g, .4, { act: 0, wind: 0, win: 0, sleep: false, happy: i === 6 }, {}); return pictures[i] = c; }
function openMap(a) {
  if (mode === 'cast') return; openArea = a ?? L.area; const st = total(); $('total').textContent = `★ ${st} of ${LEVELS.length * 3}`; const box = $('areas'); box.innerHTML = '';
  AREAS.forEach((A, i) => { const ls = LEVELS.filter(l => l.area === i), s = ls.reduce((q, l) => q + (save.stars[l.id] || 0), 0), d = ls.filter(l => save.stars[l.id]).length, ok = areaOpen(i), b = document.createElement('button'); b.className = 'area' + (ok ? '' : ' locked'); b.style.background = `linear-gradient(90deg,${A.c[0]},${A.c[1]})`; const w = document.createElement('div');
    w.innerHTML = `<h3>${A.n}</h3><p>${ok ? `${d} of ${ls.length} done · ★ ${s} of ${ls.length * 3}` : `Opens at ★ ${A.need}. You have ${st}.`}</p><u><i style="width:${ok ? s / ls.length / 3 * 100 : st / A.need * 100}%"></i></u>`; b.append(areaIcon(i), w); b.setAttribute('aria-expanded', i === openArea); b.onclick = () => { openArea = openArea === i ? -1 : i; openMap(openArea); }; box.append(b);
    if (i === openArea && ok) { const g = document.createElement('div'); g.className = 'grid'; g.innerHTML = ls.map(l => `<button data-l="${l.id}" class="${l.boss ? 'boss ' : ''}${save.stars[l.id] ? 'won ' : ''}${l === L ? 'on' : ''}" ${levelOpen(l) ? '' : 'disabled'} aria-label="${l.id}, ${l.t}, ${save.stars[l.id] || 0} of 3 stars${levelOpen(l) ? '' : ', locked'}">${l.id}<span class="s">${starsOf(save.stars[l.id] || 0)}</span></button>`).join(''); g.onclick = e => { const q = e.target.closest('button'); if (q && !q.disabled) { audio(); go(+q.dataset.l); } }; box.append(g); } });
  show1('map'); const on = box.querySelector('.on') || box.querySelectorAll('.area')[Math.max(0, openArea)]; on.scrollIntoView({ block: 'center' });
}
$('mapX').onclick = $('prizeX').onclick = home;

/* ================= star prizes ================= */
const DEFAULT = { hat: 'auto', robe: 'purple', ink: 'gold', pet: '', voice: 'classic' }, PETS = { frog: [.2, 0], duck: [.24, 6], hatchling: [.26, 0], ufo: [.2, 0] };
function prizePic(p) { const c = document.createElement('canvas'); c.width = c.height = 104; const g = c.getContext('2d'); g.scale(2, 2); if (p.k === 'ink') { const k = INKS[p.id](3.3); g.lineCap = 'round'; [13, 8, 4].forEach((w, i) => { g.lineWidth = w; g.strokeStyle = k[i]; g.beginPath(); g.moveTo(10, 38); g.bezierCurveTo(18, 2, 30, 50, 42, 14); g.stroke(); }); } else if (p.k === 'pet') { const f = p.id === 'dragon' ? 'hatchling' : p.id; g.translate(24, 47); g.scale(.23, .23); FOES[f](g, .4, { act: 0, wind: 0, win: 1, happy: true }, {}); } else if (p.k === 'mode') { g.translate(26, 26); g.scale(19, 19); SPELLS.lightning(g); } else if (p.k === 'voice') { g.translate(26, 26); drawBook(g, p.id); } else { g.translate(28, p.k === 'hat' ? 74 : 56); g.scale(p.k === 'hat' ? .76 : .56, p.k === 'hat' ? .76 : .56); if (p.k === 'robe') g.translate(0, 16); drawWizard(g, .4, { cast: 0, cheer: 0, oops: 0, hat: p.k === 'hat' ? p.id : 'classic', robe: p.k === 'robe' ? ROBES[p.id] : null }); } return c; }
function openPrizes() {
  const st = total(), box = $('plist'); $('total2').textContent = `★ ${st}`; box.innerHTML = '';
  PRIZES.forEach((p, i) => { const ok = has(p.id), on = p.k !== 'mode' && save.wear[p.k] === p.id, b = document.createElement('button'), w = document.createElement('div'), e = document.createElement('em'); b.className = 'pz' + (on ? ' on' : ''); b.disabled = !ok; w.innerHTML = `<b>${p.n}</b><span>${p.d}</span>`; e.textContent = !ok ? `★ ${p.at}` : p.k === 'mode' ? 'Play' : on ? 'On' : 'Use'; b.append(prizePic(p), w, e); b.onclick = () => { if (p.k === 'mode') return startRush(); save.wear[p.k] = on ? DEFAULT[p.k] : p.id; store(); dressBook(); const y = $('prizes').scrollTop; openPrizes(); $('prizes').scrollTop = y; tone(880, 0, .2, .1); render(); }; box.append(b); });
  save.seen = Math.max(save.seen, PRIZES.filter(p => p.at <= st).length); store(); show1('prizes');
}

/* ================= teaching it ================= */
const thumb = n => { if (!STUFF[n].base) { const u = picURL(n); if (u) { const m = document.createElement('img'); m.loading = 'lazy'; m.alt = ''; m.src = u; return m; } } return icon(n, 80); };
const cell = (n, f) => { const b = document.createElement('button'); b.append(thumb(n), NAMES[n]); b.onclick = f; return b; };
const AZ = [...EVERY].sort((a, b) => NAMES[a].replace(/^the /i, '').localeCompare(NAMES[b].replace(/^the /i, '')));
function openTeach(from) { // "that's not what I drew"
  if (!lastCast) return; const it = lastCast.near || lastCast.name; $('teachT').textContent = 'What was it?'; $('teachP').textContent = `I thought it was ${AN(it)}. Tap what you really drew and I will remember how you draw it.`; const g = $('pickg'), f = $('findq'); f.hidden = false; f.value = '';
  const done = n => { save.taught.unshift({ n, v: lastCast.v.map(x => Math.round(x * 100)), s: lastCast.strokes.map(q => q.filter((_, i) => i % 3 === 0 || i === q.length - 1).map(p => p.map(v => +v.toFixed(2)))) }); save.taught.length = Math.min(save.taught.length, 80); Look.taught = save.taught; discover(n); store(); lastCast = null; $('fix1').hidden = $('fix2').hidden = true; f.blur(); show1(from); const line = fill(pick(TALK.taught), n); if (from === 'draw') { say(line, L.say); strip(); } else say(line); };
  const list = () => { const q = f.value.trim().toLowerCase(); g.innerHTML = ''; const ns = q ? AZ.filter(n => NAMES[n].toLowerCase().includes(q) || n.toLowerCase().includes(q)).sort((a, b) => NAMES[b].toLowerCase().startsWith(q) - NAMES[a].toLowerCase().startsWith(q)) : [...new Set([...lastCast.all.filter(n => n !== it).slice(0, 12), ...AZ])]; for (const n of ns) g.append(cell(n, () => done(n))); if (!ns.length) { const p = document.createElement('p'); p.className = 'tip'; p.style.gridColumn = '1/-1'; p.textContent = 'I have never heard of that. Give me time.'; g.append(p); } };
  f.oninput = list; list(); $('teachX').onclick = () => { show1(from); if (from === 'draw') say(L.say); }; show1('teach'); $('teach').scrollTop = 0; say('My mistake, apparently. Educate me.');
}
function openSeen() { // the collection: everything it has ever thought you drew
  const g = $('pickg'), f = $('findq'), n0 = save.found.length; $('teachT').textContent = 'Things I have seen'; f.hidden = false; f.value = ''; $('teachP').textContent = `${n0} of ${EVERY.length}. ${n0 < 20 ? 'Draw anything you like. If I think I see it, it goes in here.' : n0 < 150 ? 'Tap one to hear about it.' : 'You have shown me terrible things. Tap one to hear about it.'}`;
  const list = () => { const q = f.value.trim().toLowerCase(); g.innerHTML = ''; for (const n of AZ) { const got = save.found.includes(n); if (q && !(got && NAMES[n].toLowerCase().includes(q))) continue; if (got) g.append(cell(n, () => { $('teachP').textContent = JOKE(n, L); $('teach').scrollTop = 0; tone(700, 0, .15, .08); })); else { const b = document.createElement('button'); b.className = 'unk'; b.disabled = true; b.textContent = '?'; g.append(b); } } };
  f.oninput = list; list(); $('teachX').onclick = home; show1('teach'); $('teach').scrollTop = 0;
}
$('mSeen').onclick = openSeen;
$('fix1').onclick = () => openTeach('draw'); $('fix2').onclick = () => openTeach('res');
function openTaught() {
  $('findq').hidden = true;   $('teachT').textContent = 'What it has learned'; const t = save.taught; $('teachP').textContent = t.length ? 'These are drawings you corrected. The spellbook checks every new drawing against them. Tap one to forget it.' : "Nothing yet. When the spellbook gets a drawing wrong, tap \"That's not what I drew\" and tell it what it was. It remembers how you draw, on this device.";
  const g = $('pickg'); g.innerHTML = ''; t.forEach((m, i) => { const b = document.createElement('button'), c = document.createElement('canvas'); c.width = c.height = 80; const x = c.getContext('2d'), P = m.s.flat(), a = P.map(p => p[0]), d = P.map(p => p[1]), k = 66 / Math.max(Math.max(...a) - Math.min(...a), Math.max(...d) - Math.min(...d), .05), cx = (Math.max(...a) + Math.min(...a)) / 2, cy = (Math.max(...d) + Math.min(...d)) / 2; x.strokeStyle = '#fff3c4'; x.lineWidth = 4; x.lineCap = x.lineJoin = 'round'; for (const s of m.s) { x.beginPath(); s.forEach(p => x.lineTo(40 + (p[0] - cx) * k, 40 + (p[1] - cy) * k)); x.stroke(); } b.append(c, NAMES[m.n]); b.onclick = () => { t.splice(i, 1); store(); openTaught(); }; g.append(b); });
  if (t.length) { const b = document.createElement('button'); b.style.gridColumn = '1/-1'; b.style.minHeight = '48px'; b.textContent = 'Copy my drawings, to help train the next version'; b.onclick = () => navigator.clipboard.writeText(JSON.stringify(t.map(m => ({ n: m.n, s: m.s })))).then(() => { b.textContent = 'Copied. Paste it to whoever makes the game.'; }).catch(() => { b.textContent = 'Could not copy here'; }); g.append(b); } $('teachX').onclick = home; show1('teach');
}

/* ================= spell rush ================= */
const rushPick = () => { const p = [...ALL.filter(n => rush.score > 4 || !SILLY.includes(n)), ...(rush.score > 7 ? CLEAR : [])].filter(n => n !== rush.target); return pick(p); };
function startRush() { audio(); rush = { left: 40, score: 0, target: '', wrong: 0 }; rush.target = rushPick(); C = null; kept = []; pops = []; parts.length = 0; strokes = []; undoList = []; hint = 0; mode = 'draw'; lastCast = null; $('fix1').hidden = true; show1('draw'); say(`Go! Draw ${AN(rush.target)}!`); strip(); buttons(); }
function rushCast(r) { discover(r.near || r.name); pops.push({ n: r.near || r.name, t: 0, ok: r.right }); strokes = []; undoList = []; if (r.right) { rush.score++; rush.left = Math.min(40, rush.left + Math.max(1.6, 4.6 - rush.score * .11)); rush.target = rushPick(); tone(700 + rush.score * 18, 0, .16, .12, 'triangle', 1400); burst(210, -120, 24, ['255,240,170', '255,255,255', '180,230,255'], 150); say(`${pick(['Yes!', 'Ha!', 'Next!', 'Lovely!', 'Quick!', 'Go go go!'])} Now ${AN(rush.target)}!`); } else { rush.wrong++; rush.left -= 2.5; tone(200, 0, .25, .14, 'square', 90); say(`That's ${AN(r.name)}. I said ${AN(rush.target)}!`); } strip(); drawPad(); buttons(); }
function rushEnd() { const s = rush.score, best = s > save.rush; save.rush = Math.max(save.rush, s); store(); mode = 'done'; strokes = []; picture(new Float32Array(1024)); say(s > 20 ? 'I need to sit down. I am always sitting down. I need to sit down MORE.' : s > 9 ? 'My pages are smoking. Again?' : 'We will call that a warm-up.'); res(best ? 'New best!' : 'Time!', `${s} spell${s === 1 ? '' : 's'} right, ${rush.wrong} wrong. ${s > 20 ? 'Are you even a bad wizard?' : s > 9 ? 'That is faster than my last three wizards put together.' : 'The spellbook has seen snails with better wrists.'}`, '', s > 20 ? 3 : s > 11 ? 2 : s > 4 ? 1 : 0, `Best ever: ${save.rush}`); $('found').textContent = `I have seen ${save.found.length} of ${EVERY.length} things`; $('fix2').hidden = $('newp').hidden = true; $('strip').hidden = true; $('again').textContent = 'Rush again'; $('again').onclick = startRush; $('side').hidden = false; $('side').textContent = 'Menu'; $('side').onclick = home; }

/* ================= the scene ================= */
const sc = $('scene'), sg = sc.getContext('2d'), layer = document.createElement('canvas'), lg = layer.getContext('2d');
let W = 1, H = 1, S = 1, X0 = 0, X1 = 440, TOP = -300, D = 1, bgSky, bgFront, tm = null;
const parts = [], KX = 306, WX = 396, GY = -22, SX = 254, SY = -70, glow = {};
const world = g => g.setTransform(S * D, 0, 0, S * D, (W / 2 - 220 * S) * D, H * D);
function glowOf(c) { if (glow[c]) return glow[c]; const q = document.createElement('canvas'); q.width = q.height = 64; const g = q.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.4, `rgba(${c},.55)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return glow[c] = q; }
const clouds = [[40, -252, 1.15, 3], [190, -290, .8, 11], [330, -262, 1, 19], [480, -300, 1.2, 27], [-90, -300, .9, 35]];
const FX = 92, FY = -26;
// ---------- time of day ---------- a level that needs the sun starts at night and one that needs the moon starts by day; casting either one changes the sky
const DARKNESS = l => { // does it start at night?
  if (l.tod) return l.tod === 'night'; for (const q of l.steps) { if (q[0] === 'sun') return true; if (q[0] === 'moon') return false; if (q.includes('light bulb') && q[0] !== 'cloud') return true; } return l.shade === 'night';
};
const wants = n => L.steps.some(q => (n === 'cloud' ? q[0] === n : q.includes(n))), nightNow = () => { let d = DARKNESS(L); for (let i = 0; i < step; i++) { const n = powers[i]?.n; if (n === 'sun') d = false; if (n === 'moon') d = true; } if (C && C.ok && C.t > 1.3) { if (C.r.name === 'sun') d = false; if (C.r.name === 'moon') d = true; } return rush ? false : d; };
let bg = {}, nite = 0;
function backdrop(night) {
  const Wd = WORLDS[L.bio], classic = Wd.classic, shade = night ? 'night' : L.shade === 'dusk' ? 'dusk' : '', o = Wd.orb && Wd.orb[0] !== 'none' ? Wd.orb : null;
  // no second sun or moon in the sky when one of them is the answer, and no sun at night
  const orb = !o ? ['none'] : o[0] === 'moon' ? (wants('moon') ? ['none'] : o) : night ? (wants('moon') ? ['none'] : ['moon', o[1], o[2]]) : wants('sun') ? ['none'] : o;
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(W * D); c.height = Math.round(H * D); const g = c.getContext('2d'); world(g); return [c, g]; };
  let g, sky, land; [sky, g] = mk(); const deep = shade === 'night' && !Wd.dark; classic ? Scenery.sky(g, X0, X1, TOP) : worldSky(g, { ...Wd, orb: deep ? ['none'] : orb }, X0, X1, TOP);
  const [f, fg] = mk(), [n, ng] = mk(); if (classic) { Scenery.far(fg, X0, X1); Scenery.near(ng, X0, X1); } else { worldFar(fg, Wd, X0, X1); worldNear(ng, Wd, X0, X1); }
  const dim = { dusk: 'rgba(255,110,70,.17)', night: deep ? 'rgba(12,14,70,.52)' : 'rgba(16,18,86,.4)' }[shade];
  if (dim) { g.fillStyle = dim; if (deep) { const q = g.createLinearGradient(0, TOP, 0, -70); q.addColorStop(0, 'rgba(8,10,48,.9)'); q.addColorStop(.6, 'rgba(18,22,86,.78)'); q.addColorStop(1, 'rgba(40,44,120,.6)'); g.fillStyle = q; } g.fillRect(X0, TOP, X1 - X0, -TOP); if (deep) { for (let i = 0; i < 46; i++) { g.fillStyle = 'rgba(255,255,240,.75)'; circle(g, X0 + hash(i + 7) * (X1 - X0), TOP + hash(i + 70) * (-TOP - 130), .7 + hash(i) * 1.2); } worldSky(g, { sky: ['rgba(0,0,0,0)', 'rgba(0,0,0,0)'], orb }, X0, X1, TOP); } }
  [land, g] = mk(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(Light(f, S * D * .6), 0, 0); g.drawImage(Light(n, S * D * .85), 0, 0); if (dim) { world(g); g.globalCompositeOperation = 'source-atop'; g.fillStyle = dim; g.fillRect(X0, TOP, X1 - X0, -TOP); }
  return [sky, land];
}
const paint = (g, i) => { for (const k of [0, 1]) { const b = bg[k]; if (!b) continue; const a = !bg[1 - k] ? 1 : k ? nite : 1; if (a <= 0) continue; g.globalAlpha = a; g.drawImage(b[i], 0, 0); } g.globalAlpha = 1; };
function build() {
  const Wd = WORLDS[L.bio], d = +DARKNESS(L), turns = !Wd.dark && !rush && L.steps.flat().some(n => n === 'sun' || n === 'moon'); bg = { [rush ? 0 : d]: backdrop(!rush && !!d) }; if (turns) bg[1 - d] = backdrop(!d); nite = +nightNow(); bgSky = 1;
  // the front leaves are painted small and stretched, which puts them out of focus
  const q = document.createElement('canvas'); q.width = Math.ceil(W / 3); q.height = Math.ceil(H / 3); const h = q.getContext('2d'); h.setTransform(S / 3, 0, 0, S / 3, (W / 2 - 220 * S) / 3, H / 3); Scenery.front(h, X0, X1, Wd.front); bgFront = q;
}
const puff = (x, y, vx, vy, life, r0, r1, c, o = {}) => { if (parts.length < 560) parts.push({ x, y, vx, vy, life, age: 0, r0, r1, c, ...o }); };
const HOT = ['255,236,170', '255,190,70', '255,120,30', '235,60,20'];
const burst = (x, y, n, c, sp, add = true, r = 6) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.4, 1), r, 1, c[i % c.length], { add, g: 60 }); } };
let mouth = { x: 190, y: -150, nx: 190, ny: -160 }, wand = { x: 350, y: -70 }, acc = 0, amb = 0;
// what gets thrown: glow = [heart, middle, edge] colours; thing = a drawing; sky = falls from above
const ATK = {
  fire: { glow: ['255,232,130', '255,146,30', '232,66,18'], old: ['240,96,24', '206,48,18', '120,26,22'], hurt: '#2a2226', lit: '255,130,40' }, embers: { glow: ['255,232,130', '255,146,30', '232,66,18'], old: ['240,96,24', '150,60,30', '70,50,50'], hurt: '#3a2c2c', lit: '255,130,40', rate: .5 }, heat: { glow: ['255,250,190', '255,214,90', '255,160,50'], old: ['255,190,80', '255,130,60', '240,90,50'], hurt: '#e0452e', lit: '255,200,90' },
  ice: { glow: ['255,255,255', '176,232,255', '96,176,240'], old: ['220,244,255', '130,196,244', '90,140,210'], hurt: '#9fdcff', lit: '150,210,255' }, water: { glow: ['220,248,255', '96,190,236', '40,130,200'], old: ['190,236,255', '70,160,220', '40,110,180'], hurt: '#4f9ad0', lit: '120,190,255' }, shadow: { glow: ['190,120,255', '96,50,160', '34,18,66'], old: ['110,60,180', '50,28,90', '20,12,40'], hurt: '#2a1a40', lit: '130,70,220' },
  slime: { glow: ['224,255,150', '140,214,70', '80,160,50'], old: ['160,220,90', '100,180,60', '60,130,50'], hurt: '#6fc03a', lit: '150,230,90' }, sand: { glow: ['255,236,180', '232,190,110', '190,140,74'], old: ['230,196,130', '190,150,90', '150,110,64'], hurt: '#d8b070', lit: '255,210,130' }, web: { glow: ['255,255,255', '232,238,250', '200,210,232'], old: ['240,244,252', '214,222,240', '190,198,220'], hurt: '#eef2fa', lit: '220,230,255' },
  gaze: { glow: ['255,255,210', '190,255,140', '90,200,120'], old: ['200,255,170', '120,210,130', '70,150,110'], hurt: '#8d8e96', lit: '180,255,140', tight: 1 }, sparkle: { glow: ['255,255,255', '255,170,230', '170,140,255'], old: ['255,220,120', '255,130,200', '120,170,255'], hurt: '#ff9fdc', lit: '255,160,230' }, milk: { glow: ['255,255,255', '252,250,240', '226,230,240'], old: ['255,255,255', '244,244,240', '214,220,234'], hurt: '#f4f1e8', lit: '255,255,240' }, spores: { glow: ['255,220,255', '214,140,230', '140,80,180'], old: ['220,170,240', '170,110,200', '110,70,150'], hurt: '#b890d8', lit: '220,140,240' }, curse: { glow: ['220,255,220', '110,255,170', '40,150,110'], old: ['140,240,180', '60,170,120', '30,80,80'], hurt: '#5fd08a', lit: '110,255,170' }, fur: { glow: ['255,226,170', '244,160,70', '200,110,40'], old: ['250,190,110', '220,130,50', '170,90,40'], hurt: '#f0a850', lit: '255,190,100', rate: .5 },
  rocks: { thing: 'rock', hurt: '#8a8290', rate: .12 }, arrows: { thing: 'arrow', aim: 1, hurt: '#a87a48', rate: .16 }, frogs: { thing: 'frog', sky: 1, hurt: '#58b04a', rate: .11 }, bones: { thing: 'bone', hurt: '#e8e0c8', rate: .12 }, thorns: { thing: 'thorn', aim: 1, hurt: '#7a9a4a', rate: .22 }, stings: { thing: 'thorn', aim: 1, hurt: '#ffc83d', rate: .22 }, cannon: { thing: 'cannon', hurt: '#3a3a44', rate: .07 }, meteors: { thing: 'rock', sky: 1, hot: 1, hurt: '#3a2a2c', rate: .14 }, bats: { thing: 'bat', hurt: '#5a4a78', rate: .16 }, leaves: { thing: 'leaf', hurt: '#c8803a', rate: .3 },
  pearls: { thing: 'pearl', hurt: '#e8dcf0', rate: .15 }, coins: { thing: 'coin', hurt: '#ffc83d', rate: .2 }, feathers: { thing: 'feather', aim: 1, hurt: '#5a5262', rate: .24 }, toast: { thing: 'toast', hurt: '#c98a4b', rate: .12 }, bubbles: { thing: 'bubbly', hurt: '#bfeaff', rate: .18 },
  zap: { glow: ['255,255,235', '255,242,120', '120,200,255'], old: ['255,250,170', '170,220,255', '100,140,240'], hurt: '#4a4a58', lit: '255,250,160', tight: 1 }, laser: { glow: ['255,240,240', '255,90,110', '230,30,80'], old: ['255,140,150', '230,50,80', '150,20,70'], hurt: '#5a2030', lit: '255,80,110', tight: 1 }, steam: { glow: ['255,255,255', '236,240,246', '206,214,226'], old: ['240,244,250', '214,220,232', '186,194,208'], hurt: '#e8a8a0', lit: '255,255,255' },
  howl: { ring: '230,225,255', hurt: '#b8b0d8', rate: .07 }, hoot: { ring: '255,240,180', hurt: '#e8d8a0', rate: .07 }
};
THINGS.bat = (g, t) => { const f = Math.sin(t * 22) * 9; pg_(g, '#3a2a50', 0, -3, 12, -13 - f, 24, -3 - f, 16, 2, 8, 6, 0, 9, -8, 6, -16, 2, -24, -3 - f, -12, -13 - f); bl(g, '#4f3a6a', 0, 0, 8); bl(g, '#ff5a5a', -3, -1, 1.6); bl(g, '#ff5a5a', 3, -1, 1.6); };
THINGS.leaf = g => { g.fillStyle = '#d8803a'; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(0, -11, 13, 0); g.quadraticCurveTo(0, 11, -12, 0); g.fill(); sk(g, '#8a4a1c', 1.6, -12, 0, 10, 0); };
const AMB = { pollen: [.16, () => puff(rnd(X0, X1), rnd(-90, -20), rnd(-4, 4), rnd(-9, -3), rnd(3, 5), 1.7, 1.2, '255,244,180', { add: 1, soft: 1 })], firefly: [.2, () => puff(rnd(X0, X1), rnd(-130, -20), rnd(-9, 9), rnd(-8, 5), rnd(2, 4), 3.4, 2, '220,255,120', { add: 1, soft: 1 })], wisp: [.3, () => puff(rnd(X0, X1), rnd(-100, -24), rnd(-7, 7), rnd(-10, -3), rnd(3, 5), 5, 9, '150,220,255', { add: 1, soft: .35 })], ember: [.1, () => puff(rnd(X0, X1), rnd(-90, 0), rnd(-6, 8), rnd(-34, -14), rnd(2, 4), 2, .8, '255,140,50', { add: 1, soft: 1 })], spark: [.16, () => puff(rnd(X0, X1), rnd(-240, -20), rnd(-3, 3), rnd(-6, 4), rnd(1.4, 3), 2.2, 1, '255,240,200', { add: 1, soft: 1 })], dust: [.2, () => puff(rnd(X0, X1), rnd(-200, -20), rnd(-5, 5), rnd(-3, 4), rnd(3, 6), 1.8, 1.8, '255,226,170', { add: 1, soft: .7 })],
  snow: [.05, () => puff(rnd(X0, X1 + 40), Math.max(TOP, -330), rnd(-16, -4), rnd(34, 56), 7, rnd(1.6, 3), 2.4, '255,255,255', { soft: 0, flat: .9 })], ash: [.1, () => puff(rnd(X0, X1 + 40), Math.max(TOP, -330), rnd(-12, 4), rnd(20, 36), 9, 2, 1.4, '110,96,98', { flat: .7 })], rain: [.022, () => puff(rnd(X0, X1 + 60), Math.max(TOP, -330), -50, 430, .72, 1, 1, 'rain')], sand: [.05, () => puff(X0, rnd(-120, -6), rnd(120, 220), rnd(-6, 8), rnd(2, 4), 2, 1.4, '255,226,160', { flat: .5 })], bubbles: [.14, () => puff(rnd(X0, X1), rnd(-40, 0), rnd(-4, 4), rnd(-46, -24), rnd(4, 7), rnd(2, 5), 5, 'bub')], spore: [.12, () => puff(rnd(X0, X1), rnd(-110, -10), rnd(-6, 6), rnd(-14, -5), rnd(3, 5), 2, 3, '230,170,255', { add: 1, soft: .8 })], petals: [.22, () => puff(rnd(X0, X1 + 40), Math.max(TOP, -330), rnd(-20, -6), rnd(24, 38), 9, 3, 3, 'pet', { col: pick(['#ff9fcc', '#ffd2e8', '#ffffff']), spin: rnd(-2, 2) })], leaves: [.26, () => puff(rnd(X0, X1 + 40), Math.max(TOP, -330), rnd(-24, -6), rnd(26, 42), 9, 4, 4, 'pet', { col: pick(['#e08a3a', '#c8582c', '#ffc060', '#9ab04a']), spin: rnd(-3, 3) })], bats: [1.1, () => puff(X0, rnd(-250, -170), rnd(40, 70), rnd(-8, 8), 9, 1, 1, 'batty')] };
// timings: fly to 0.9, spell appears 0.9, trouble strikes 1.75 to 4.0
const F0 = 1.75, F1 = 4, W0 = 1.75;
function place(n, right = C.ok) { // where the spell goes to work
  if (L.chain && right) { const q = { sun: [232, -246, 42, 0], moon: [326, -238, 36, 0], star: [268, -196, 32, 0], cloud: [98, -226, 58, 0], ladder: [156, -84, 68, .12], boat: [KX, -32, 46, 0], bubble: [KX, -64, 66, 0], umbrella: [KX + 2, -146, 54, 0], house: [204, -66, 36, 0], tree: [226, -72, 44, 0], car: [214, -44, 30, 0], cat: [246, -46, 22, 0], balloon: [352, -150, 34, 0], crown: [98, -218, 26, 0], flower: [190, -60, 32, 0], arrow: [214, -140, 30, Math.PI / 2], smiley: [186, -186, 30, 0], skull: [186, -150, 32, 0] }[n]; if (q) return q; }
  if (n === 'shield') return C.cover ? [KX - 30, -126, 34, -.7] : [SX, SY, 40, 0];
  if (n === 'umbrella') return right ? [KX + 2, -146, 56, 0] : [KX - 20, -112, 40, -.5]; if (n === 'bubble') return right && C.cover ? [KX, -64, 66, 0] : right ? [140, -90, 50, 0] : [SX, SY - 10, 38, 0];
  if (n === 'sun' || n === 'moon') return [252, Math.max(TOP + 66, -222), 46, 0]; if (n === 'star' && right) return L.key === 27 ? [66, -192, 22, 0] : [252, -196, 40, 0]; if (n === 'cloud') return L.key === 9 ? [102, -146, 74, 0] : L.key === 23 ? [214, -230, 62, 0] : right ? [110, -206, 60, 0] : [SX, -150, 40, 0];
  if (!right) return [SX, SY, 38, 0]; if (n === 'ladder') return L.where === 'climbwho' ? [KX - 34, -66, 56, .2] : L.key === 47 ? [96, -30, 74, Math.PI / 2] : [L.key === 26 ? 158 : 152, L.key === 26 ? -96 : -84, L.key === 26 ? 76 : 70, .12]; if (n === 'boat') return L.where === 'ride' ? [KX, -34, 46, 0] : [L.key === 47 ? 98 : 150, -44, 44, 0];
  return [L.foe === 'hatchling' || L.foe === 'jail' ? 130 : 116, L.key === 47 ? -40 : -104, 40, 0];
}
const wk = () => (C && C.ok && !C.mid ? clamp((C.t - (C.guard ? F1 + .1 : W0)) / 1.1, 0, 1) : 0);
function tick(dt) {
  T += dt; nite = clamp(nite + (nightNow() ? 1 : -1) * dt / 1.1, 0, 1); const A = AMB[WORLDS[L.bio].amb]; if (A && !calm) { amb += dt; while (amb > A[0]) { amb -= A[0]; A[1](); } }
  for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1); if (back && T > back) { back = 0; $('sayT').textContent = say.then; }
  if (mode === 'draw' && view === 'draw' && !document.hidden) { if (rush) { rush.left -= dt; bar(); if (rush.left <= 0) rushEnd(); } else if (mod('clock')) { left -= dt; bar(); if (left <= 0) timeout(); } if (!rush && (mod('sway') || (mod('fade') && strokes.length)) || (save.wear.ink !== 'gold' && strokes.length)) drawPad(); }
  if (!C && L.foe === 'dragon' && !calm && Math.random() < dt * 5) puff(mouth.nx, mouth.ny, rnd(2, 9), rnd(-14, -8), rnd(1, 1.8), 2.5, 8, '120,120,130', { soft: .5 }); if (L.id === 1 && !calm && Math.random() < dt * 2.4) puff(214 + rnd(-3, 3), -94, rnd(-3, 3), rnd(-16, -9), 1.6, 1.4, .5, '255,140,50', { add: 1 });
  if (idle >= 0 && mode === 'draw' && view === 'draw' && !rush && !document.hidden) { idle += dt; if (idle > 24) { idle = -1; say(pick(TALK.idle), L.say); } }
  if (C) {
    C.t += dt; const t = C.t, r = C.r, n = r.name, [px, py] = place(n), a = ATK[L.atk], win = C.win;
    if (t > .85) once('pop', () => { burst(px, py, 26, ['255,236,170', '190,160,255', '255,200,70'], 120); tone(180, 0, .5, .2, 'sine', 60); tone(1200, 0, .4, .05); });
    if (!C.slow && t > 1.15) once('joke', () => { if (r.near || r.luck || (r.clever && C.ok)) say(chatter(r)); else if (!C.ok && !C.messy) { C.joke = mess(n); say(C.joke[1]); } });
    antics(n, t, dt);
    if (n === 'lightning' && t > 1.2) once('zap', () => { burst(118, -130, 26, ['255,250,180', '160,210,255'], 170); tone(1600, 0, .3, .12, 'sawtooth', 90); });
    if (n === 'heart' && t > 1.2 && t < 4.4 && Math.random() < dt * 7) puff(rnd(80, 170), rnd(-200, -150), rnd(-8, 8), -26, 1.6, 5, 6, 'heart');
    if (n === 'note' && t > 1 && t < 4.4 && Math.random() < dt * 5) puff(px + rnd(-20, 40), py - 20, rnd(-16, 26), rnd(-44, -20), 1.8, 7, 8, 'music', { col: pick(['#8a5af0', '#ff7fb5', '#ffc83d', '#6fc3f5']) });
    // --- it worked: something happens to the trouble
    if (C.mid && t > W0 && t < W0 + .8 && (['heart', 'flower', 'note', ...FOOD].includes(n) || KIND(n) === 'f') && Math.random() < dt * 12) puff(92 + rnd(-50, 60), rnd(-190, -120), rnd(-8, 8), -28, 1.4, 5, 6, 'heart');
    if (C.ok && !C.guard && t > W0) once('hit', () => { if (!['sun', 'moon', 'cloud', 'umbrella', 'bubble', 'ladder', 'boat'].includes(n)) burst(120, -100, 30, n === 'flame' ? HOT : n === 'water' || n === 'snowflake' ? ['190,236,255', '255,255,255'] : ['255,240,170', '255,255,255', '255,180,220'], 150); tone(700, 0, .25, .12, 'triangle', 1400); tone(1050, .1, .3, .1); if (n === 'hammer' || win === 'smash') { tone(120, 0, .3, .3, 'square', 50); roar(.5, .3, 900, 200); } });
    const k = wk();
    if (k > 0 && k < 1) { if (win === 'smash' && Math.random() < dt * 60) puff(92 + rnd(-60, 60), rnd(-150, -40), rnd(-90, 110), rnd(-120, 0), rnd(.6, 1.1), rnd(3, 8), 3, 'shard', { g: 320, col: pick(L.foe === 'thorns' ? ['#3f6a34', '#d82848', '#2f5230'] : L.foe === 'golem' ? ['#8c91a2', '#b0b4c2', '#6a6f80'] : ['#33364a', '#d8203c', '#8a90a8']), spin: rnd(-9, 9) }); if ((win === 'melt' || L.foe === 'house' || L.foe === 'volcano') && Math.random() < dt * 40) puff(92 + rnd(-60, 60), rnd(-120, -20), rnd(-10, 20), rnd(-60, -30), 1.5, 7, 22, '240,246,250', { soft: .7 }); if (win === 'gone' && Math.random() < dt * 50) puff(92 + rnd(-50, 60), rnd(-170, -30), rnd(-20, 20), rnd(-60, -20), 1, 4, 1, '255,240,190', { add: 1 }); }
    if (k > .4 && win === 'happy' && Math.random() < dt * 5) puff(92 + rnd(-50, 60), rnd(-190, -120), rnd(-8, 8), -28, 1.6, 5, 6, 'heart'); if (k > .5 && win === 'sleep' && Math.random() < dt * 2.4) puff(130 + rnd(-10, 10), -180, rnd(10, 20), -24, 2.2, 8, 15, 'zed');
    if (C.ok && n === 'cloud' && t > 1 && L.key !== 23 && L.key !== 9 && Math.random() < dt * 60) puff(px + rnd(-40, 40), py + 24, -10, 330, .5, 1, 1, 'rain');
    // --- the trouble strikes
    if (C.fight && t > F0 && t < F1) {
      once('roar', () => { if (a.thing) for (let i = 0; i < 6; i++) tone(260 - i * 10, i * .32, .14, .12, 'square', 120); else if (a.ring) { tone(520, 0, 1.9, .14, 'sawtooth', 880); tone(530, 0, 1.9, .1, 'sine', 900); } else roar(F1 - F0 + .3, .36, 300, 1500); });
      acc += dt * 95 * (a.rate || 1) * (n === 'flame' && !C.ok && L.atk === 'fire' ? 1.4 : 1);
      while (acc > 1) { acc--; const sky = a.sky, mx = sky ? rnd(KX - 190, KX - 40) : mouth.x + rnd(-3, 3), my = sky ? -330 : mouth.y + rnd(-3, 3), dx = KX - 6 + (sky ? rnd(-26, 26) : 0) - mx, dy = -58 - my, d = Math.hypot(dx, dy) || 1, w = a.tight ? rnd(-.05, .05) : rnd(-.13, .13), v = (a.thing ? 250 : a.ring ? 190 : rnd(250, 330)) * (sky ? 1.3 : 1), ux = dx / d, uy = dy / d, vx = (ux * Math.cos(w) - uy * Math.sin(w)) * v, vy = (uy * Math.cos(w) + ux * Math.sin(w)) * v, o = { fire: 1, pass: Math.random() > C.block };
        if (a.thing) puff(mx, my, vx, vy, d / v + .5, 1, 1, 'thing', { ...o, th: a.thing, aim: a.aim, hot: a.hot, spin: a.aim ? 0 : rnd(-7, 7) }); else if (a.ring) puff(mx, my, vx, vy, d / v + .25, 8, 40, 'ring', { ...o, col: a.ring }); else puff(mx, my, vx, vy, clamp(d / v + rnd(.1, .4), .6, 1.4), rnd(6, 9), rnd(17, 25), '0,0,0', { ...o, gl: 1 }); }
      if (C.guard) { if (Math.random() < dt * 14) puff(px - 14, py + rnd(-40, 40), rnd(-90, -30), rnd(-120, 40), .5, 2.5, 1, '255,240,190', { add: 1, g: 120 }); if (r.stars === 1) C.soot = Math.min(.32, C.soot + dt * .2); }
      else { C.hold = n === 'shield' ? 1 - clamp((t - F0 - .7) / .25, 0, 1) : 1; if (n === 'shield' && t > F0 + .75) once('crack', () => { for (let i = 0; i < 16; i++) puff(SX + rnd(-14, 14), SY + rnd(-34, 34), rnd(20, 130), rnd(-120, 30), rnd(.6, 1.1), rnd(3, 6), 2, 'shard', { g: 300, col: ['#ffc83d', '#2f7fd0', '#b8760c'][i % 3], spin: rnd(-9, 9) }); tone(300, 0, .25, .2, 'square', 80); }); if (t > F0 + .5) C.soot = Math.min(1, C.soot + dt * 1.1); }
      if (n === 'bubble' && !C.ok && t > F0 + .3) once('bpop', () => { burst(SX, SY, 18, ['210,235,255'], 110); tone(900, 0, .08, .2, 'sine', 1500); });
      if ((L.atk === 'fire' || L.atk === 'embers') && Math.random() < dt * 8) puff(rnd(SX, KX + 20), rnd(-90, -40), rnd(0, 30), rnd(-40, -20), 1.4, 7, 22, '70,60,64', { soft: .5 });
    }
    if (t > F1 && C.soot > .25 && t < 7 && a && a.hurt < '#5' && Math.random() < dt * 16 * C.soot) puff(KX + rnd(-10, 14), rnd(-90, -60), rnd(-6, 6), rnd(-34, -18), 1.8, 4, 14, '60,54,60', { soft: .6 });
    if (t > C.end - .75) once('end', () => { if (C.ok) { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .4, .12)); burst(KX - 20, -90, 30, ['255,220,90', '130,220,255', '255,140,180'], 150, true, 4); } else { [392, 370, 349, 311].forEach((f, i) => tone(f, i * .2, i > 2 ? .7 : .22, .1, 'sawtooth')); } });
    if (t > C.end) once('show', settle);
  }
  const dome = C && C.guard && C.cover;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.age += dt; if (p.age > p.life) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; if (p.c === 'rain' && p.y > -8) p.life = 0;
    if (p.fire && !p.hit) {
      const fx = SX - 13 + ((p.y - SY) / 46) ** 2 * 12, bounce = p.c === 'thing' || p.c === 'ring';
      if (dome && !p.pass && (p.x - KX) ** 2 + (p.y + 74) ** 2 < 82 ** 2) { p.hit = 1; const d = Math.hypot(p.x - KX, p.y + 74) || 1; p.vx = (p.x - KX) / d * 170 + rnd(-40, 40); p.vy = (p.y + 74) / d * 170 - 60; if (bounce) p.g = 400; p.life = p.age + rnd(.3, .6); }
      else if (C && C.guard && !dome && !p.pass && p.x > fx && p.y > SY - 56 && p.y < SY + 58) { p.hit = 1; const up = p.y < SY + 14 + rnd(-24, 24); p.vx = rnd(-120, 30); p.vy = up ? rnd(-230, -110) : rnd(20, 90); if (bounce) { p.vx -= 90; p.g = 420; } p.life = p.age + rnd(.25, .5) * (bounce ? 1.8 : 1); }
      else if (p.x > KX - 8) { p.hit = 1; p.vx *= .25; p.vy = rnd(-120, -20); if (bounce) p.g = 420; p.life = p.age + rnd(.2, .45) * (bounce ? 1.8 : 1); }
      else if (p.y > -20) { p.y = -20; p.vy = -20; }
    }
  }
}
function drawKept(g, back) { for (const q of kept) { if (C && C.ok && C.t > .8 && (C.r.name === q.n || q.n === { sun: 'moon', moon: 'sun' }[C.r.name])) continue; if (!!back !== ['sun', 'moon', 'star', 'cloud', 'ladder', 'house', 'tree', 'balloon', 'crown', 'arrow', 'smiley'].includes(q.n)) continue; const [x, y, s, r] = q.at; g.save(); g.translate(x + (q.n === 'boat' ? rideX() : 0), y + Math.sin(T * 2 + x) * (['tree', 'house', 'ladder', 'car', 'flower'].includes(q.n) ? 0 : 2.4)); g.rotate(r); g.scale(s * (q.n === 'shield' ? .8 : 1), s); if (q.n === 'bubble') g.globalAlpha = .8; q.live ? drawAlive(g, q.live, T, false) : SPELLS[q.n](g, T); g.restore(); } }
function drawSpell(g, back) {
  if (C && C.t >= .85 && KIND(C.r.name)) { if (back) return; const t = C.t, [x, y, s, r, a, q] = antic(C.r.name, t), p = Math.min(1, (t - .85) / .2), e = p < 1 ? 1.3 * Math.sin(p * Math.PI * .63) : 1; if (a <= 0) return; g.save(); g.translate(x, y + q * s * .8); g.rotate(r); g.scale(s * e * (1 + q), s * e * (1 - q)); g.globalAlpha = a; C.live ? drawAlive(g, C.live, t, true) : SPELLS[C.r.name](g, t); g.restore(); g.globalAlpha = 1; return; }
  if (!C || C.t < .8 || !SPELLS[C.r.name]) return; const t = C.t, n = C.r.name; if (!!back !== ((L.chain && C.ok && ['house', 'tree', 'ladder', 'star', 'cloud'].includes(n)) || n === 'sun' || n === 'moon' || (n === 'cloud' && L.key === 23) || (n === 'ladder' && L.where === 'climb'))) return;
  const a = clamp((t - .8) / .28, 0, 1), pop = a < 1 ? 1.35 * Math.sin(a * Math.PI * .62) : 1 + Math.sin(t * 5) * .015, k = C.mid ? clamp((t - W0) / .8, 0, 1) : wk(), P = place(n); let [x, y, s, rot] = P, al = 1, sx = 1, sy = 1; s *= pop; const burn = clamp((t - (L.atk ? F0 : 2) - .35) / .8, 0, 1), end = clamp((t - C.end + .9) / .6, 0, 1);
  if (n === 'shield') { if (!C.ok) { if (C.hold <= 0) return; if (L.atk) rot = Math.sin(t * 40) * .06 * burn; else al = 1 - end; } else { s = (P[2] - 4 + C.r.power * .12) * pop; if (t > F0 && t < F1) x += Math.sin(t * 60) * (3.6 - C.r.stars); } sx = .8; }
  else if (C.ok) {
    if (['key', 'sword', 'hammer', 'flame', 'water', 'snowflake', ...FOOD].includes(n)) { const q = clamp((t - 1.2) / .5, 0, 1); x = mixN(SX, x, q * q); y = mixN(SY - 20, y, q * q) - Math.sin(q * Math.PI) * 30; rot = n === 'hammer' ? Math.sin(q * Math.PI) * -1 + q * 1.1 : n === 'sword' ? -q * 2 : 0; if (L.key === 47 && n === 'hammer') { rot = Math.sin(t * 16) * .5; al = 1 - clamp((t - 3) / .4, 0, 1); } else { s *= 1 - k * .7; al = 1 - clamp(k * 2, 0, 1); } }
    else if (n === 'lightning') { const q = clamp((t - 1.05) / .3, 0, 1); x = mixN(SX, 120, q); y = mixN(SY, -140, q); al = 1 - clamp((t - 1.6) / .3, 0, 1); }
    else if (['heart', 'note'].includes(n) || (n === 'flower' && !L.chain)) { const q = clamp((t - 1.1) / .7, 0, 1); x = mixN(SX, 192, q); y = mixN(SY, -188, q) + Math.sin(t * 4) * 3; s *= 1 - q * .35; }
    else if (n === 'boat' && L.where === 'ride') { x += rideX(); y += Math.sin(t * 5) * 3; rot = Math.sin(t * 4) * .06; }
    else if (n === 'star') { rot = Math.sin(t * 2) * .2; s *= 1 + k * .15; }
  }
  else if (n === 'lightning') { const q = clamp((t - 1.05) / .18, 0, 1); x = mixN(SX, 128, q); y = mixN(SY, -150, q); if (t > 1.3) return; }
  else if (n === 'heart') { const q = clamp((t - 1.15) / .6, 0, 1); x = mixN(SX, 196, q); y = mixN(SY, -190, q) + Math.sin(t * 4) * 3; s *= 1 - q * .4; al = 1 - end; }
  else if (n === 'bubble') { if (L.atk && t > F0 + .3) return; y -= clamp(t - 1, 0, 4) * 26; al = 1 - end; }
  else if (n === 'cloud') { al = 1 - (L.atk ? burn : end); s *= 1 - burn * .3; }
  else if (n === 'sun' || n === 'moon' || n === 'star' || n === 'note') { al = 1 - end; y += end * 20; }
  else if (n === 'umbrella' && L.atk === 'fire') { al = 1 - clamp((burn - .3) / .6, 0, 1); }
  else if (SOLID[n]) { const q = clamp(burn * 1.2, 0, 1); rot += q * 1.45; y = mixN(y, -34, q * q); x += q * 22; al = 1 - end; if (n === 'fish') rot += Math.sin(t * 24) * .3 * q; }
  else { al = 1 - (L.atk ? burn : end); s *= 1 - burn * .4; }
  if (al <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * sx, s * sy); g.globalAlpha = al; C.live ? drawAlive(g, C.live, t, !C.ok) : SPELLS[n](g, t);
  if (n === 'shield') { g.strokeStyle = '#5a3a08'; g.lineCap = 'round'; g.lineWidth = .05; const cr = C.ok ? (C.r.stars < 3 && t > F0 ? clamp((t - F0) / 1.5, 0, 1) * (3 - C.r.stars) : 0) : L.atk ? 2 * burn : 0; if (cr > .2) { line(g, -.1, -.95, .1, -.5, -.12, -.3, .1, .05); if (cr > 1) { line(g, .1, .05, .5, .25, .4, .5); line(g, -.12, -.3, -.55, -.15, -.7, .1); } } }
  g.restore(); g.globalAlpha = 1;
}
// ---------- wrong things have a life of their own ----------
const KIND = n => (STUFF[n] && !STUFF[n].base ? (C && C.ok && !C.r.luck && (['fish', 'fly'].includes((L.steps[step] || [])[0]) || ['coin', 'money bag', 'wallet'].includes(n)) ? 'f' : STUFF[n].k) : ''); // a hungry villain eats whatever it asked for
const ground = (P, s) => -30 - s * .92;
function antic(n, t) { // where a mistake is at this moment: [x, y, size, turn, alpha, squash]
  if (C.r.luck) { // it lands on them, or goes straight for them
    const k = STUFF[n].k, z = clamp((t - C.end + .5) / .5, 0, 1), hx = mouth.nx, hy = mouth.ny; if ('hbmtynvps'.includes(k)) { const big = k === 'b' ? 74 : 'hmv'.includes(k) ? 58 : 46, d = clamp((t - 1.1) / .62, 0, 1), b = clamp((t - 1.72) / .5, 0, 1), y0 = mixN(TOP - 40, hy - big * .5, d * d) - Math.sin(b * Math.PI) * 34, sit = clamp((t - 2.2) / .5, 0, 1); return [hx - 16 + sit * 92, mixN(y0, ground(0, big), sit * sit), big, (1 - d) * 1.6 + sit * 6.28 * (k === 'b' ? 0 : 1), 1 - z, b > 0 && b < .35 ? .24 : 0]; }
    if (k === 'a') { const g = clamp((t - 1.15) / .75, 0, 1), hop = Math.abs(Math.sin(t * 9)); return [mixN(SX, hx + 46, g), ground(0, 48) - hop * 20, 48, Math.sin(t * 9) * .14, 1 - z, hop < .2 ? .12 : 0]; }
  }
  const k = KIND(n), q = clamp((t - 1.15) / .55, 0, 1), z = clamp((t - C.end + .9) / .6, 0, 1), late = clamp((t - (L.atk ? F0 + .5 : 2.3)) / 1, 0, 1), s = k === 'b' ? 52 : k === 'h' || k === 'v' ? 40 : 36, gy = ground(0, s), hx = mouth.nx, hy = mouth.ny; let x = SX, y = SY, r = 0, a = 1 - z, sq = 0;
  if (k === 'f') { x = mixN(SX, hx, q * q); y = mixN(SY, hy, q * q) - Math.sin(q * Math.PI) * 46; r = q * 5; const g = clamp((t - 1.7) / .22, 0, 1); return [x, y, s * (1 - g * .8), r, 1 - g, 0]; }
  if (k === 'a' || k === 'p') { const hop = Math.abs(Math.sin(t * 7)); x = SX - 14 + Math.sin(t * 1.7) * 16; y = gy - hop * 16 * (1 - late * .3) + 4; r = Math.sin(t * 7) * .12; if (late > 0) { x += late * late * 270; y -= hop * 10; } return [x, y, s, r, a, hop < .2 ? .12 : 0]; }
  if (k === 'v') { const g = clamp((t - 1.35) / 1.5, 0, 1); x = SX - g * g * 430; y = mixN(SY, gy, q) - Math.abs(Math.sin(t * 22)) * 3; r = -.12 * g; return [x, y, s, r, a, 0]; }
  if (k === 'w') { x = mixN(SX, hx - 12, q); y = mixN(SY, hy - 36, q * q) - Math.sin(q * Math.PI) * 50; r = (1 - q) * 4 + Math.sin(t * 5) * .08; return [x, y, s * (1 - .15 * q), r, a, 0]; }
  if (k === 't') { const d = clamp((t - 1.75) / .5, 0, 1); x = mixN(SX, hx + 14, q) + d * 44; y = mixN(SY, hy + 6, q) - Math.sin(q * Math.PI) * 30; y = mixN(y, gy + 8, d * d); r = q * -7 + d * 3; return [x, y, s, r, a, 0]; }
  if (k === 'b' || k === 'h') { const d = clamp((t - .95) / .4, 0, 1); y = mixN(SY - 150, gy + 4, d * d); r = Math.sin(t * 34) * .1 * clamp(1.9 - t, 0, 1) + (L.atk && !C.ok ? late * (k === 'h' ? 1.3 : .12) : 0); x += late * 8; return [x, y, s, r, a, t > 1.35 && t < 1.5 ? .22 : 0]; }
  if (k === 'n') { const g = 1 + .16 * Math.sin(clamp((t - 1) / .5, 0, 1) * Math.PI); return [x, gy + 4 - (g - 1) * s, s * g, Math.sin(t * 2.4) * .06, a, 0]; }
  if (k === 'm') return [x, gy - 6 - Math.abs(Math.sin(t * 9)) * 9, s, Math.sin(t * 9) * .16, a, 0];
  if (k === 'y') { const b = Math.abs(Math.sin((t - 1) * 4.6)); return [SX + Math.sin(t * 2.2) * 40, gy - b * 62, s * .92, t * 3.2, a, b < .15 ? .2 : 0]; }
  return [SX + Math.sin(t * 2) * 6, SY - 26 + Math.sin(t * 3) * 7, s, Math.sin(t * 2.6) * .16, a, 0];
}
function antics(n, t, dt) { // sound and sparkle to go with it
  const k = KIND(n); if (!k || t < .9) return; const [x, y] = antic(n, t); if (C.r.luck && t > 1.72) once('crash', () => { tone(90, 0, .35, .32, 'sine', 40); tone(400, 0, .14, .16, 'square', 90); burst(x, y, 26, ['255,240,170', '255,255,255', '255,170,90'], 170); });
  if (k === 'f' && t > 1.7) once('gulp', () => { tone(300, 0, .1, .16, 'square', 160); tone(240, .12, .12, .14, 'square', 110); burst(x, y, 12, ['255,214,150', '255,240,210'], 90); }); if (k === 'f' && t > 1.7 && t < 2.3 && Math.random() < dt * 10) puff(x + rnd(-24, 24), y - 24, rnd(-8, 8), -26, 1.2, 4, 5, 'heart');
  if ((k === 'b' || k === 'h') && t > 1.35) once('thud', () => { tone(110, 0, .3, .3, 'sine', 45); for (let i = 0; i < 12; i++) puff(x + rnd(-34, 34), -30, rnd(-70, 70), rnd(-26, -4), .8, 5, 15, '214,200,180', { soft: .6 }); });
  if (k === 't' && t > 1.75) once('bonk', () => { tone(520, 0, .12, .2, 'square', 140); burst(x, y, 12, ['255,240,170', '255,255,255'], 110); });
  if (k === 'w' && t > 1.7) once('fwip', () => tone(500, 0, .16, .1, 'triangle', 900));
  if (k === 'v' && t > 1.35) once('vroom', () => { tone(90, 0, .9, .16, 'sawtooth', 260); }); if (k === 'v' && t > 1.4 && t < 2.8 && Math.random() < dt * 22) puff(x + 34, y + 20, rnd(20, 50), rnd(-14, 0), .8, 4, 14, '200,200,206', { soft: .5 });
  if ((k === 'a' || k === 'y') && Math.sin(t * (k === 'a' ? 7 : 4.6)) > .98) once('hop' + Math.floor(t * 2), () => tone(k === 'a' ? 420 : 300, 0, .09, .08, 'triangle', 620));
  if (k === 'm' && Math.random() < dt * 6) { puff(x + rnd(-10, 20), y - 24, rnd(-20, 26), rnd(-46, -22), 1.8, 7, 8, 'music', { col: pick(['#8a5af0', '#ff7fb5', '#ffc83d', '#6fc3f5']) }); if (Math.random() < .5) tone(pick([392, 440, 523, 587, 659]), 0, .22, .07); }
  if (k === 's') once('ding', () => tone(740, 0, .3, .08, 'sine', 700)); if (k === 'n') once('grow', () => tone(200, 0, .4, .1, 'triangle', 520));
}
const rideX = () => (C && C.ok && C.final && !C.r.luck && L.where === 'ride' ? clamp((C.t - 2.3) / 1.6, 0, 1) ** 2 * 230 : 0);
const vc = document.createElement('canvas'), vg = vc.getContext('2d');
function people(g, t) { // trouble on the left, the one in need, and you
  const k = wk(), win = C ? C.win : '', inh = C && C.fight ? clamp((t - 1) / .5, 0, 1) * clamp((F1 + .5 - t) * 2, 0, 1) : 0, blow = C && C.fight ? clamp((t - F0 + .12) * 8, 0, 1) * inh : 0, after = C && t > C.end - .8, dragon = L.foe === 'dragon';
  const p = { act: blow, wind: inh, win: k, sleep: win === 'sleep' && k > .5, happy: (win === 'happy' && k > .35) || (dragon && win === 'happy'), sad: dragon ? (after && C.ok ? clamp(t - C.end - .3, 0, .8) : 0) : 0, shock: dragon ? (C && C.r.name === 'lightning' && t > 1.2 && t < 1.7 ? 1 : after && C.ok ? .8 : 0) : 0, love: C && C.r.name === 'heart' && t > 1.3 };
  const poke = C && C.mid ? clamp((t - W0) / .9, 0, 1) : 0, big = L.chain && L.boss && !dragon ? 1.12 : 1; if (poke > 0 && poke < 1 && ['heart', 'flower', 'note', 'smiley', ...FOOD].includes(C.r.name)) p.happy = !dragon;
  g.save(); const ox = dragon ? 0 : FX, oy = dragon ? 0 : FY; g.translate(ox, oy); if (big > 1) g.scale(big, big); if (poke > 0 && poke < 1 && !p.happy) g.translate(Math.sin(t * 55) * 4 * (1 - poke), 0); let al = 1, time = T;
  if (C && !C.stop && (win === 'stone' || win === 'freeze') && k > .3) C.stop = T; if (C && C.stop) time = C.stop;
  if (win === 'flee') g.translate(-k * k * 330, -Math.abs(Math.sin(t * 12)) * 9 * k); if (win === 'melt') { g.scale(1 + k * .3, 1 - k * .86); al = 1 - clamp((k - .7) / .3, 0, 1); } if (win === 'gone') { g.translate(0, -k * 34); al = 1 - k; } if (win === 'smash') { g.translate(Math.sin(t * 60) * 4 * (1 - k), 0); g.scale(1 + k * .1, 1 - k * .8); al = 1 - clamp((k - .6) / .4, 0, 1); } if (win === 'sleep') { g.translate(0, k * 4); g.rotate(k * .04); } if (win === 'happy') g.translate(0, -Math.abs(Math.sin(t * 6)) * 8 * k);
  if (C && C.ok && C.r.name === 'lightning' && t > 1.2 && t < 1.8) g.translate(Math.sin(t * 90) * 3, 0);
  let m = [0, 0]; if (al > .01) { g.globalAlpha = al; if (al < 1 && vg) { vg.setTransform(1, 0, 0, 1, 0, 0); vg.clearRect(0, 0, vc.width, vc.height); vg.setTransform(g.getTransform()); vg.globalAlpha = 1; m = FOES[L.foe](vg, time, p, L); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(vc, 0, 0); } else m = FOES[L.foe](g, time, p, L); g.globalAlpha = 1; } g.restore();
  mouth = { x: m[0] * big + ox, y: m[1] * big + oy, nx: m[0] * big + ox, ny: m[1] * big + oy - 8 };
  const tint = win === 'stone' ? ['#8f8f98', .88 * k] : win === 'freeze' ? ['#bfeaff', .72 * k] : L.tint; if (tint && tint[1] > .01) { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = tint[1]; g.fillStyle = tint[0]; g.fillRect(X0, TOP, X1 - X0, -TOP); g.restore(); }
  if (win === 'smash' && k > .8) for (const [x, s, n] of [[40, 34, 3], [92, 44, 5], [138, 30, 7]]) Scenery.rock(g, x, FY + 2, s, s * .5 * clamp((k - .8) * 5, 0, 1), n, L.foe === 'golem' ? undefined : ['#3a3c4e', '#52566c', '#747a92']);
  drawKept(g, true); drawSpell(g, true);
  g.save(); g.translate(WX, GY + 6); g.scale(.98, .98); const cheer = after && C.ok ? 1 : 0, w = drawWizard(g, T, { book: coverOf(), cast: C ? clamp(t * 4, 0, 1) * clamp((2 - t) * 2, 0, 1) : 0, cheer, oops: C && !C.ok && t > F0 ? 1 : 0, hat: has(save.wear.hat) && save.wear.hat !== 'auto' ? save.wear.hat : AREAS[rush ? 0 : L.area].garb, robe: has(save.wear.robe) ? ROBES[save.wear.robe] : null }); wand = { x: WX + w.x * .98, y: GY + 6 + w.y * .98 }; g.restore();
  if (save.wear.pet && has(save.wear.pet)) { const f = save.wear.pet === 'dragon' ? 'hatchling' : save.wear.pet, [z, dy] = PETS[f]; g.save(); g.translate(354, GY + 13 - (cheer ? Math.abs(Math.sin(T * 8)) * 8 : 0)); g.scale(z, z); if (f === 'duck') g.beginPath(), g.rect(-120, -200, 260, 186), g.clip(); FOES[f](g, T, { act: 0, wind: 0, win: 1, sleep: false, happy: f !== 'ufo' }, {}); g.restore(); }
  // the one in need
  const calmFolk = !L.atk, soot = C ? C.soot : 0, st = { fear: cheer ? 0 : C && C.ok && t > 1 ? .35 : C && !C.ok && t > F1 ? 0 : C ? 1 : calmFolk ? .15 : .6, hurt: soot, burnt: L.atk === 'fire' ? soot : 0, cheer, crouch: C && C.fight && !cheer ? clamp((t - 1.3) * 3, 0, 1) * clamp((F1 + .4 - t) * 3, 0, 1) : 0 };
  let x = KX + rideX(), y = GY; if (kept.some(q => q.n === 'boat')) y -= 28; else if (L.where === 'ride' && C && C.ok && C.final && !C.r.luck) y -= clamp((t - 1.5) * 3, 0, 1) * 30; if (L.key === 26) { x = mixN(KX, 58, k); y = mixN(GY, -168, k) - Math.sin(k * Math.PI) * 20; } if (L.key === 32) { y += 44 * (1 - k); x -= 6; }
  const put = q => { q.save(); if (L.key === 32) { q.beginPath(); q.rect(X0, TOP, X1 - X0, -TOP + GY + 2); q.clip(); } q.translate(x, y); if (L.key === 26 && k > .1) q.scale(1 - k * .32, 1 - k * .32); WHO[L.who](q, T, st); q.restore(); };
  if (soot > .02) { vg.setTransform(1, 0, 0, 1, 0, 0); vg.clearRect(0, 0, vc.width, vc.height); world(vg); vg.globalCompositeOperation = 'source-over'; put(vg); vg.globalCompositeOperation = 'source-atop'; vg.globalAlpha = L.who === 'knight' && L.atk === 'fire' ? 0 : soot * .74; vg.fillStyle = ATK[L.atk].hurt; vg.fillRect(X0, TOP, X1 - X0, -TOP); vg.globalAlpha = 1; vg.globalCompositeOperation = 'source-over'; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(vc, 0, 0); g.restore(); } else put(g);
  drawKept(g); if (L.key === 32) { g.fillStyle = '#c08a4a'; ell(g, KX - 4, GY + 3, 34, 6); }
  drawSpell(g);
}
function render() {
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; paint(sg, 0);
  const Wd = WORLDS[L.bio], t = C ? C.t : 0, fire = C && C.fight ? clamp((t - F0 + .1) * 4, 0, 1) * clamp((F1 + .25 - t) * 3, 0, 1) : 0, a = ATK[L.atk] || {};
  if (fire && !calm) sg.setTransform(1, 0, 0, 1, Math.sin(T * 70) * 1.6 * fire * D, Math.sin(T * 57) * 1.3 * fire * D);
  const base = sg.getTransform(), W2 = () => { world(sg); sg.setTransform(base.multiply(sg.getTransform())); };
  W2(); const span = X1 - X0 + 200, classic = Wd.classic;
  if ((classic || Wd.clouds) && !wants('cloud') && nite < 1) for (const [x, y, s, n] of clouds) { const q = ((x + T * 3 * s - X0 + 100) % span + span) % span + X0 - 100; sg.globalAlpha = .94 * (1 - nite); Scenery.cloud(sg, q, Math.max(y, TOP + 34 + (n % 5) * 9), s, n, Wd.cc); } sg.globalAlpha = 1;
  if (classic) { sg.strokeStyle = 'rgba(40,60,90,.7)'; sg.lineWidth = 1.3; sg.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = ((T * 9 + i * 13 + 120) % span) + X0 - 100, y = -224 - (i % 3) * 7 - i * 2, f = Math.sin(T * 7 + i) * 2.4; sg.beginPath(); sg.moveTo(x - 5, y - f); sg.quadraticCurveTo(x - 2, y - 2, x, y); sg.quadraticCurveTo(x + 2, y - 2, x + 5, y - f); sg.stroke(); } Scenery.balloon(sg, 404 + Math.sin(T * .16) * 9, Math.max(TOP + 92, -292) + Math.sin(T * .7) * 3); }
  sg.setTransform(base); paint(sg, 1); W2(); if (classic) { drawFlags(sg, T); drawWaterShine(sg, T); }
  const k = wk(), sky = C && t > .9 ? clamp((t - .9) * 2, 0, 1) * (C.ok ? 1 : clamp((C.end - t) * 2, 0, 1)) : 0, n = C ? C.r.name : '', gloom = (Wd.gloom || 0) * (1 - k) * (n === 'sun' || n === 'star' || n === 'flame' ? 1 - sky * .4 : 1);
  if (gloom > .01) { const q = sg.createRadialGradient(wand.x, wand.y, 20, wand.x, wand.y, 210); q.addColorStop(0, `rgba(6,4,20,${gloom * .1})`); q.addColorStop(1, `rgba(6,4,20,${gloom})`); sg.fillStyle = q; sg.fillRect(X0, TOP, X1 - X0, -TOP); }
  if (n === 'moon' && sky) { sg.fillStyle = `rgba(10,16,60,${.42 * sky})`; sg.fillRect(X0, TOP, X1 - X0, -TOP); }
  sg.fillStyle = 'rgba(16,24,40,.3)'; ell(sg, KX + 2, GY + 1, 27, 5.5); ell(sg, WX, GY + 6, 29, 5.5); if (k && ['melt', 'gone', 'flee', 'smash'].includes(C.win)) sg.fillStyle = `rgba(16,24,40,${.3 * (1 - k)})`; if (L.foe === 'dragon') ell(sg, 60, -24, 118, 11); else if (!['frogCloud', 'meteors', 'angrySun', 'kraken', 'flood', 'brokenBridge', 'lighthouse', 'ghostShip', 'darkEyes'].includes(L.foe)) ell(sg, FX, FY + 1, 84, 9);
  world(lg); lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, layer.width, layer.height); lg.restore(); people(lg, t);
  for (const q of pops) { const a = clamp(q.t * 5, 0, 1); lg.save(); lg.globalAlpha = 1 - clamp((q.t - .65) / .3, 0, 1); lg.translate(212, -122 - q.t * 14); if (!q.ok) lg.rotate(Math.sin(q.t * 30) * .2); lg.scale(56 * a, 56 * a); SPELLS[q.n](lg, T); lg.restore(); }
  sg.setTransform(base); sg.drawImage(Light(layer, S * D, L.atk === 'fire' ? fire * .5 : 0), 0, 0); W2();
  if ((n === 'sun' || (n === 'star' && C.ok)) && sky) { sg.globalCompositeOperation = 'lighter'; const [x, y] = place(n), q = sg.createRadialGradient(x, y, 6, x, y, 330); q.addColorStop(0, `rgba(255,236,150,${.62 * sky})`); q.addColorStop(.2, `rgba(255,214,120,${.3 * sky})`); q.addColorStop(1, 'rgba(255,200,90,0)'); sg.fillStyle = q; sg.fillRect(X0, TOP, X1 - X0, -TOP); sg.globalCompositeOperation = 'source-over'; }
  if (fire && a.lit) { sg.globalCompositeOperation = 'lighter'; const q = sg.createRadialGradient(240, -90, 10, 240, -90, 230); q.addColorStop(0, `rgba(${a.lit},${.18 * fire})`); q.addColorStop(1, `rgba(${a.lit},0)`); sg.fillStyle = q; sg.fillRect(X0, TOP, X1 - X0, -TOP); sg.globalCompositeOperation = 'source-over'; }
  if (a.glow) for (const j of [2, 1, 0]) for (const p of parts) if (p.gl) { const f = p.age / p.life, r = mixN(p.r0, p.r1, f) * [.62, 1, 1.3][j]; sg.globalAlpha = [.8, .75, .5][j] * (1 - f ** 3); sg.drawImage(glowOf((f > .62 ? a.old : a.glow)[j]), p.x - r, p.y - r, r * 2, r * 2); }
  for (const add of [0, 1]) { sg.globalCompositeOperation = add ? 'lighter' : 'source-over'; for (const p of parts) { if (p.gl || !!p.add !== !!add) continue; const f = p.age / p.life, r = mixN(p.r0, p.r1, f); sg.globalAlpha = p.soft ? Math.sin(f * Math.PI) * p.soft : p.flat ? p.flat * Math.min(1, (1 - f) * 5) : 1 - f * f;
    const c = p.c; if (c === 'heart') { sg.fillStyle = '#ff5f8f'; heartPath(sg, p.x, p.y, r); sg.fill(); } else if (c === 'rain') { sg.globalAlpha = .55; sg.strokeStyle = '#d8ecff'; sg.lineWidth = 1.2; line(sg, p.x, p.y, p.x - p.vx * .025, p.y - p.vy * .025); } else if (c === 'bub') { sg.globalAlpha *= .8; sg.strokeStyle = '#e8fbff'; sg.lineWidth = 1.1; sg.beginPath(); sg.arc(p.x + Math.sin(p.age * 3) * 3, p.y, r, 0, 7); sg.stroke(); } else if (c === 'zed') { sg.fillStyle = '#fff'; sg.font = `${r * 2}px "Lilita One"`; sg.fillText('Z', p.x, p.y); } else if (c === 'music') { sg.save(); sg.translate(p.x, p.y); sg.scale(r, r); sg.rotate(Math.sin(p.age * 5) * .3); SPELLS.note(sg); sg.restore(); }
    else if (c === 'ring') { sg.strokeStyle = `rgba(${p.col},.9)`; sg.lineWidth = 4.5; const q = Math.atan2(p.vy, p.vx); sg.beginPath(); sg.arc(p.x, p.y, r, q - .8, q + .8); sg.stroke(); } else if (c === 'thing' || c === 'batty') { sg.save(); sg.translate(p.x, p.y); if (p.hot && !p.hit) sg.drawImage(glowOf('255,140,40'), -30, -30, 60, 60); sg.rotate(p.aim && !p.hit ? Math.atan2(p.vy, p.vx) : (p.spin || (p.hit ? 6 : 0)) * p.age); if (c === 'batty') sg.scale(.5, .5); THINGS[c === 'batty' ? 'bat' : p.th](sg, T); sg.restore(); }
    else if (c === 'shard' || c === 'pet') { sg.save(); sg.translate(p.x + (c === 'pet' ? Math.sin(p.age * 2 + p.spin) * 9 : 0), p.y); sg.rotate(p.spin * p.age); sg.fillStyle = p.col; if (c === 'pet') ell(sg, 0, 0, r, r * .55); else poly(sg, -r, -r * .6, r, -r * .2, 0, r); sg.restore(); } else sg.drawImage(glowOf(c), p.x - r, p.y - r, r * 2, r * 2); } }
  // your drawing flies from the pad into the scene
  sg.globalAlpha = 1; sg.globalCompositeOperation = 'lighter';
  if (C && t < 1.05) { const [px, py] = place(n), u = clamp(t / .85, 0, 1), e = u * u * (3 - 2 * u), wide = sc.clientWidth >= innerWidth - 4, sx = wide ? 220 : X1 + 40, sy = wide ? 60 : -H / S / 2, x = mixN(sx, px, e), y = mixN(sy, py, e) - Math.sin(e * Math.PI) * 34, k2 = C.k * mixN(130, 78, e); sg.lineCap = sg.lineJoin = 'round'; for (const [q, c] of [[11, 'rgba(255,180,50,.25)'], [5, 'rgba(255,210,110,.6)'], [2.2, 'rgba(255,250,225,1)']]) { sg.lineWidth = q; sg.strokeStyle = c; sg.globalAlpha = 1 - clamp((t - .85) / .2, 0, 1); for (const s of C.sent) inkPath(sg, s, ([a2, b2]) => [x + (a2 - C.cx) * k2, y + (b2 - C.cy) * k2]); } if (u < 1 && !calm) puff(x + rnd(-24, 24), y + rnd(-24, 24), rnd(-14, 14), rnd(-5, 30), .7, 3.4, .5, '255,220,120', { add: 1 }); }
  const gl = .5 + .2 * Math.sin(T * 5) + (C && t < 1.4 ? .6 : 0); sg.globalAlpha = Math.min(1, gl); sg.drawImage(glowOf('255,226,130'), wand.x - 11 * gl - 4, wand.y - 11 * gl - 4, 22 * gl + 8, 22 * gl + 8);
  sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; sg.setTransform(1, 0, 0, 1, 0, 0); sg.imageSmoothingQuality = 'high'; sg.drawImage(bgFront, 0, 0, sc.width, sc.height);
}

/* ================= sizes, saving, going ================= */
function sizePad() { const r = pc.parentElement.getBoundingClientRect(); if (r.width < 2) return; pw = r.width; ph = r.height; pm = Math.min(pw, ph); pd = Math.min(devicePixelRatio || 1, 2.5); pc.width = pw * pd; pc.height = ph * pd; drawPad(); }
function sizeScene() { const r = sc.parentElement.getBoundingClientRect(); if (r.width < 2) return; W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2, 1500 / Math.max(W, H)); S = Math.min(W / 440, H / 262); X0 = 220 - W / 2 / S - 4; X1 = 220 + W / 2 / S + 4; TOP = -H / S - 4; for (const c of [sc, layer, vc]) { c.width = Math.round(W * D); c.height = Math.round(H * D); } build(); render(); }
const roPad = new ResizeObserver(sizePad), roScene = new ResizeObserver(() => { clearTimeout(tm); if (!bgSky) sizeScene(); else tm = setTimeout(sizeScene, 80); });
const keep = () => window.claude?.hot?.snapshot?.(() => ({ at: L.id, step, hearts, powers, kept, view: view === 'draw' && !rush ? 'draw' : 'menu', strokes }));
let last = 0, manual = false; function loop(n) { if (manual) return; const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; if (bgSky) { tick(dt); render(); } requestAnimationFrame(loop); }
function start(d) {
  L = byId(d?.at || save.at) || LEVELS[0]; if (!levelOpen(L)) L = LEVELS[0]; roPad.observe(pc.parentElement); roScene.observe(sc.parentElement); sizeScene();
  if (d?.view === 'draw') { go(L.id); if (L.chain && d.step < L.steps.length) { step = d.step | 0; hearts = d.hearts || 3; powers = d.powers || []; kept = d.kept || []; } if (Array.isArray(d.strokes)) strokes = d.strokes; strip(); drawPad(); buttons(); } else home();
  document.fonts?.ready.then(() => { drawPad(); for (const k in pictures) delete pictures[k]; }); requestAnimationFrame(loop);
}
window.BadWizard = { judge, openLuck, openSeen, openTeach, go, home, openMap, openPrizes, startRush, save, state: () => ({ id: L.id, step, hearts, mode, view, left, kept: kept.map(k => k.n), rush }), draw(s) { strokes = s; }, cast(n, own) { if (!TIDY[n] || own) { mode = 'draw'; strokes = own || [[[0, 0], [.1, .1]]]; const r = judge(strokes); const yes = need().includes(n); Object.assign(r, { name: n, right: yes, near: '', clever: yes && n !== need()[0], stars: yes ? 3 : 0, power: 90, p: .7 }); lastCast = { strokes, name: n, all: [], v: unit(Look.sense) }; return cast(r); } strokes = TIDY[n][0].map(s => s.map(([x, y]) => [x * .35, y * .35])); $('cast').disabled = false; $('cast').click(); }, sim(s) { manual = true; for (let i = 0; i < s * 30; i++) tick(1 / 30); }, step(s) { manual = true; for (let i = 0; i < s * 60; i++) { tick(1 / 60); if (i % 5 === 0) render(); } render(); } }; // for testing
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);

reread();
/* ================= new versions ================= the same way Float Your Boat does it */
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === '127.0.0.1') {
  const had = !!navigator.serviceWorker?.controller; let ready = false;
  navigator.serviceWorker?.register('sw.js', { updateViaCache: 'none' }).then(reg => { const check = () => reg.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); setInterval(check, 20 * 60 * 1000); }).catch(() => {});
  navigator.serviceWorker?.addEventListener('controllerchange', () => { if (had) { ready = true; offer(); } });
  function offer() { // never in the middle of a spell or a drawing
    if (!ready || $('updbar')) return; if (mode === 'cast' || strokes.length || (view === 'draw' && (rush || step))) { setTimeout(offer, 2000); return; }
    const b = document.createElement('button'); b.id = 'updbar'; b.className = 'updbar'; b.innerHTML = '✨ New version ready: <b>tap to update</b>'; b.onclick = () => { b.disabled = true; b.textContent = 'Updating…'; location.reload(); }; document.body.appendChild(b);
  }
}
}
