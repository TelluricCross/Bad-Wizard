// Spellbook covers. They change how the book looks, in its speech box and under the wizard's arm. How it talks is up to the area (AREA_VOICE).
// each: cover, spine, page color, speech box background and border, name, and what is on the front (drawn around 0,0 in a -10..10 square)
const BOOKS = {
  classic: { c: '#b5304a', s: '#7f1d33', p: '#fff3d0', bg: '#241a4a', b: '#b34fd0', n: 'Spellbook', art(g) { g.fillStyle = '#ffc83d'; circle(g, 0, 0, 8); g.fillStyle = '#5a2e00'; g.font = '13px "Lilita One"'; g.textAlign = 'center'; g.fillText('?!', 0, 4.5); } },
  pirate: { c: '#23262f', s: '#101218', p: '#e8d3a0', bg: '#1d2028', b: '#c9a24a', n: "Cap'n Book", art(g) {
    g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = '#f4eee0'; line(g, -8, 3, 8, 10); line(g, 8, 3, -8, 10); g.fillStyle = '#f4eee0'; for (const [x, y] of [[-9, 2], [9, 2], [-9, 11], [9, 11]]) circle(g, x, y, 2.1);
    ell(g, 0, -1, 7.4, 6.8); rr(g, -4, 2, 8, 6, 2); g.fillStyle = '#b3202e'; g.beginPath(); g.moveTo(-8.4, -3); g.quadraticCurveTo(0, -14, 8.4, -3); g.quadraticCurveTo(0, -6.4, -8.4, -3); g.fill(); circle(g, 8.6, -2.4, 1.8);
    g.fillStyle = '#16181e'; ell(g, 3, -.4, 2, 2.2); ell(g, -3, -.4, 2.9, 2.6); g.strokeStyle = '#16181e'; g.lineWidth = 1; line(g, -7, -3, 7, -1.6); g.fillRect(-2, 4.6, .9, 3); g.fillRect(.9, 4.6, .9, 3); } },
  granny: { c: '#e48aa8', s: '#b4577a', p: '#fff8ea', bg: '#44233a', b: '#f3a9c4', n: 'Granny Book', art(g) {
    for (const [x, y] of [[-8, -10], [8, -10], [-8, 11], [8, 11]]) { g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) circle(g, x + 2.1 * Math.cos(i * 1.257), y + 2.1 * Math.sin(i * 1.257), 1.5); g.fillStyle = '#ffd34d'; circle(g, x, y, 1.3); }
    g.fillStyle = 'rgba(255,255,255,.75)'; circle(g, -4.6, 0, 4); circle(g, 4.6, 0, 4); g.strokeStyle = '#6b3a55'; g.lineWidth = 1.5; for (const x of [-4.6, 4.6]) { g.beginPath(); g.arc(x, 0, 4, 0, 7); g.stroke(); } line(g, -.8, -.6, .8, -.6); } },
  cowboy: { c: '#9a5a2c', s: '#653615', p: '#f3dfb4', bg: '#3a2415', b: '#e0a24a', n: 'Saddle Book', art(g) {
    g.strokeStyle = '#f0cf94'; g.lineWidth = 1.1; g.setLineDash([2.4, 2]); g.strokeRect(-12.5, -15.5, 25, 31); g.setLineDash([]); g.fillStyle = '#ffd05a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 8.6, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.fill(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * .4; circle(g, 8.8 * Math.cos(a), 8.8 * Math.sin(a), 1.7); } g.fillStyle = '#a8701c'; circle(g, 0, 0, 2.2); } },
  bard: { c: '#1f5a4c', s: '#0f3a30', p: '#f7ecc8', bg: '#14342e', b: '#e2c25e', n: 'Ye Olde Book', art(g) {
    g.strokeStyle = '#e2c25e'; g.lineWidth = 1.4; g.strokeRect(-12, -15, 24, 30); g.fillStyle = '#f8f4e6'; g.beginPath(); g.moveTo(-6, 9); g.quadraticCurveTo(-7, -4, 7, -11); g.quadraticCurveTo(8, 1, -4, 6); g.fill(); g.strokeStyle = '#8c7a4a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-7.5, 12); g.quadraticCurveTo(-3, 1, 6, -9); g.stroke(); } },
  robot: { c: '#9fb0c2', s: '#647487', p: '#cfeaff', bg: '#17293a', b: '#5fe0e6', n: 'Book-O-Tron', art(g) {
    g.fillStyle = '#5d6d80'; for (const [x, y] of [[-12, -15], [12, -15], [-12, 15], [12, 15]]) circle(g, x, y, 1.4); g.fillStyle = '#15242f'; rr(g, -10, -8, 20, 14, 3); g.fillStyle = '#5ff0f0'; circle(g, -4.4, -2.6, 2.3); circle(g, 4.4, -2.6, 2.3); g.fillRect(-4, 2, 8, 1.4); g.strokeStyle = '#5d6d80'; g.lineWidth = 1.4; line(g, 0, -8, 0, -13); g.fillStyle = '#ff5d6c'; circle(g, 0, -13.5, 1.9); } }
};
function drawBook(g, k) { // about 34 wide and 42 high, centered on 0,0
  const q = BOOKS[k]; g.save(); g.fillStyle = q.s; rr(g, -18, -21, 36, 42, 4); g.fillStyle = q.p; rr(g, -13, -19, 32, 39, 2); g.fillStyle = q.c; rr(g, -18, -21, 34, 40, 4); g.fillStyle = q.s; g.fillRect(-15, -21, 3, 40); g.translate(1.5, -1); g.scale(.92, .92); q.art(g); g.restore();
}
