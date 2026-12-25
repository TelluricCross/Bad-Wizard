// Everything you see: scenery, dragon, knight, wizard and spells.
// Flat toy-box shapes lit as one layer, the same way Float Your Boat: Max Fun does it.
const TAU = Math.PI * 2, hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, mixN = (a, b, f) => a + (b - a) * f;
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const line = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };
const fillP = (g, c, d) => { g.fillStyle = c; g.fill(P2(d)); }, cache = {}, P2 = d => cache[d] || (cache[d] = new Path2D(d));
const grad = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };

/* ================= the light ================= */
const Light = (() => {
  let cv, gl, U, dead = false;
  const VS = `#version 300 es
in vec2 a; out vec2 uv; void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }`, FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float k, warm;
float body(vec4 c){ return smoothstep(.25,.95,c.a); }
float lum(vec4 c){ return dot(c.rgb, vec3(.35,.5,.15)); }
float h2(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.)),f.x),f.y); }
void main(){
  vec4 c=texture(t,uv); if(c.a<.01){ o=vec4(0.); return; }
  float solid=body(c), L=log2(max(k*1.6,1.)); vec2 g=vec2(0.), d=px*7.*k;
  g+=.8*vec2(body(textureLod(t,uv+vec2(d.x,0.),2.6+L))-body(textureLod(t,uv-vec2(d.x,0.),2.6+L)), body(textureLod(t,uv-vec2(0.,d.y),2.6+L))-body(textureLod(t,uv+vec2(0.,d.y),2.6+L)));
  d=px*2.4*k; vec4 r=textureLod(t,uv+vec2(d.x,0.),.8+L),l=textureLod(t,uv-vec2(d.x,0.),.8+L),n=textureLod(t,uv-vec2(0.,d.y),.8+L),u=textureLod(t,uv+vec2(0.,d.y),.8+L);
  g+=.5*vec2(body(r)-body(l),body(n)-body(u))+.75*vec2(lum(r)-lum(l),lum(n)-lum(u))*solid;
  float lit=dot(g,vec2(-.55,.84)); // sun: high on the right
  vec3 col=c.rgb/max(c.a,.01); vec2 w=gl_FragCoord.xy/k; float grain=noise(w/7.)*.6+noise(w/2.6)*.4-.5;
  vec3 s=col*(1.+clamp(lit,-.7,.62)*.85+grain*.13);
  s+=vec3(1.,.95,.82)*smoothstep(.38,1.1,lit)*.32;
  s+=vec3(.16,.16,.34)*smoothstep(.35,1.,-lit)*.4;
  s+=vec3(1.,.42,.1)*warm*(.12+.5*smoothstep(.1,.9,dot(g,vec2(.95,-.1)))); // firelight from the left
  o=vec4(mix(col,clamp(s,0.,1.),solid)*c.a,c.a);
}`;
  function init() {
    try {
      cv = document.createElement('canvas'); cv.addEventListener('webglcontextlost', () => { dead = true; });
      gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) throw 0;
      const p = gl.createProgram();
      for (const [ty, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); gl.attachShader(p, s); }
      gl.linkProgram(p); gl.useProgram(p); U = n => gl.getUniformLocation(p, n); U = { px: U('px'), k: U('k'), warm: U('warm') };
      const at = gl.getAttribLocation(p, 'a'); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.clearColor(0, 0, 0, 0);
    } catch (e) { console.warn('flat light', e); dead = true; }
  }
  return (layer, k, warm = 0) => { // returns the lit picture (or the flat one if the graphics chip can't)
    if (!gl && !dead) init(); if (dead) return layer;
    const w = layer.width, h = layer.height; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer); gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(U.px, 1 / w, 1 / h); gl.uniform1f(U.k, k); gl.uniform1f(U.warm, warm); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
  };
})();

/* ================= scenery ================= (world units: 440 wide, y = 0 at the bottom, up is minus) */
const Scenery = {
  sky(g, x0, x1, top) {
    g.fillStyle = grad(g, 0, top, 0, -110, '#2468ae', '#4b9fd6', '#a6d8ea', '#ffe2b0'); g.fillRect(x0, top, x1 - x0, -top);
    const sx = 262, sy = Math.max(top + 62, -300), s = g.createRadialGradient(sx, sy, 0, sx, sy, 190);
    s.addColorStop(0, 'rgba(255,252,225,1)'); s.addColorStop(.11, 'rgba(255,244,190,1)'); s.addColorStop(.135, 'rgba(255,232,165,.5)'); s.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = 'rgba(255,246,205,.13)'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .15, w = .07; poly(g, sx, sy, sx + 520 * Math.cos(a - w), sy + 520 * Math.sin(a - w), sx + 520 * Math.cos(a + w), sy + 520 * Math.sin(a + w)); }
    g.fillStyle = s; g.fillRect(x0, top, x1 - x0, -top);
  },
  cloud(g, x, y, s, n, c3 = ['#a9c9df', '#dcebf3', '#ffffff']) {
    const b = Array.from({ length: 7 }, (_, i) => [(i - 3) * 15 + hash(n + i) * 6, -Math.sin((i + .5) / 7 * Math.PI) * 15 * (.7 + hash(n * 3 + i) * .6), 11 + 9 * Math.sin((i + .5) / 7 * Math.PI)]);
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const [dy, c] of [[5, c3[0]], [1, c3[1]], [-3, c3[2]]]) { g.fillStyle = c; for (const [a, q, r] of b) circle(g, a + (dy < 0 ? 3 : 0), q + dy, r - (dy < 0 ? 4 : 0)); if (dy > 0) rr(g, -52, -2 + dy, 104, 13, 7); }
    g.restore();
  },
  peak(g, x, y, w, h, n, c) { // lit on the right, shaded on the left, snow on top
    const L = [], R = [], m = 7, tip = [x + (hash(n) - .5) * w * .12, y - h];
    for (let i = 1; i <= m; i++) { const f = i / m; L.push(tip[0] - w * .5 * f + (hash(n + i) - .5) * w * .07, y - h * (1 - f) ** 1.12); R.push(tip[0] + w * .5 * f + (hash(n + i * 7) - .5) * w * .07, y - h * (1 - f) ** 1.12); }
    const ridge = []; for (let i = m; i >= 1; i--) ridge.push(tip[0] + (i % 2 ? 1 : -1) * w * .045 * (i / m + .4), y - h * (1 - i / m));
    g.fillStyle = c[0]; poly(g, ...tip, ...L, ...ridge); g.fillStyle = c[1]; poly(g, ...tip, ...R, ...ridge);
    g.fillStyle = c[2]; for (let i = 0; i < 4; i++) { const f = .45 + i * .13; poly(g, tip[0] + w * .1 * f, y - h * (1 - f), tip[0] + w * (.3 + .1 * hash(n + i)) * f, y - h * (1 - f) + 6, tip[0] + w * .2 * f, y - h * (.8 - f)); }
    const s = .34, z = [tip[0] - w * .5 * s, y - h * (1 - s), tip[0] - w * .09, y - h * (.78 - s * .2), tip[0] - w * .04, y - h * .6, tip[0] + w * .02, y - h * .74, tip[0] + w * .08, y - h * .58, tip[0] + w * .12, y - h * .72, tip[0] + w * .5 * s, y - h * (1 - s)];
    g.save(); g.beginPath(); g.moveTo(...tip); for (const Q of [L, R]) { g.moveTo(...tip); for (let i = 0; i < Q.length; i += 2) g.lineTo(Q[i], Q[i + 1]); g.lineTo(tip[0], y); } g.clip();
    g.fillStyle = '#c4d8ea'; poly(g, ...tip, ...z); g.fillStyle = '#ffffff'; poly(g, ...tip, ...z.slice(4)); g.restore();
  },
  hills(g, x0, x1, y, amp, len, off, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x0, 0); for (let x = x0; x <= x1 + 6; x += 6) { const u = (x + off) / len; g.lineTo(x, y - amp * (.5 + .32 * Math.sin(u) + .2 * Math.sin(u * 2.3 + 1) + .12 * Math.sin(u * 5.1))); } g.lineTo(x1 + 6, 0); g.fill(); },
  pine(g, x, y, s, a, b) { g.fillStyle = '#4a3222'; g.fillRect(x - s * .05, y - s * .2, s * .1, s * .22); for (let i = 0; i < 4; i++) { const w = s * (.34 - i * .065), t = y - s * (.12 + i * .2); g.fillStyle = a; poly(g, x - w, t, x, t - s * .36, x + w, t, x + w * .4, t + s * .035, x, t - s * .01, x - w * .4, t + s * .035); g.fillStyle = b; poly(g, x + w * .1, t, x, t - s * .36, x + w, t); } },
  tree(g, x, y, s, n = 0) {
    g.fillStyle = '#5e4028'; poly(g, x - s * .07, y + 2, x - s * .035, y - s * .5, x + s * .04, y - s * .5, x + s * .09, y + 2); g.strokeStyle = '#5e4028'; g.lineWidth = s * .035; line(g, x, y - s * .32, x + s * .2, y - s * .52); line(g, x, y - s * .28, x - s * .2, y - s * .5);
    for (const [k, c, dx, dy, m] of [[.17, '#27693f', 0, .03, 13], [.13, '#3f8f45', .02, -.02, 12], [.09, '#57a84e', .05, -.06, 11], [.05, '#8fd066', .09, -.1, 9]]) { g.fillStyle = c; for (let i = 0; i < m; i++) { const a = i * 2.4 + n, r = Math.sqrt(i / m) * .3; circle(g, x + s * (dx + Math.cos(a) * r * 1.15), y - s * (.72 - dy) + s * Math.sin(a) * r * .85, s * k * (.85 + hash(i + n) * .35)); } }
  },
  castle(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const tower = (a, w, h, roof) => { g.fillStyle = '#cfc6d6'; g.fillRect(a - w / 2, -h, w, h); g.fillStyle = '#a79db5'; g.fillRect(a - w / 2, -h, w * .36, h); g.fillStyle = '#ded6e2'; g.fillRect(a - w / 2 - 1.5, -h, w + 3, 4);
      g.fillStyle = roof[0]; poly(g, a - w / 2 - 3, -h, a, -h - w * 1.7, a + w / 2 + 3, -h); g.fillStyle = roof[1]; poly(g, a, -h, a, -h - w * 1.7, a + w / 2 + 3, -h); g.fillStyle = '#ffd98a'; for (let i = 0; i < h / 20 - 1; i++) { rr(g, a - 1.2, -h + 9 + i * 13, 3, 5, 1.5); } };
    const B = ['#2a5f94', '#4a8fc8'];
    tower(-9, 9, 56, B); tower(12, 8, 48, B); g.fillStyle = '#b8aec4'; g.fillRect(-26, -30, 52, 30); g.fillStyle = '#cfc6d6'; g.fillRect(-10, -30, 36, 30); for (let i = 0; i < 8; i++) g.fillRect(-26 + i * 6.8, -34, 4, 5);
    tower(2, 13, 44, B); tower(-27, 11, 40, B); tower(28, 11, 36, B);
    g.fillStyle = '#5a4030'; g.beginPath(); g.arc(2, -8, 6, Math.PI, 0); g.lineTo(8, 0); g.lineTo(-4, 0); g.fill(); g.strokeStyle = '#8a6a4a'; g.lineWidth = .8; line(g, -1, -13, -1, 0); line(g, 2, -14, 2, 0); line(g, 5, -13, 5, 0); g.restore();
  },
  rock(g, x, y, w, h, n, c = ['#5b5f73', '#7d8296', '#a3a7b8']) {
    const p = [], m = 9; for (let i = 0; i <= m; i++) { const a = Math.PI * (1 - i / m); p.push(x + Math.cos(a) * w / 2 * (.9 + .2 * hash(n + i)), y - Math.sin(a) ** .8 * h * (.8 + .3 * hash(n + i * 3))); }
    g.fillStyle = c[1]; poly(g, ...p); g.fillStyle = c[0]; poly(g, p[0], p[1], p[2], p[3], p[4], p[5], x - w * .08, y - h * .35, x - w * .16, y); g.fillStyle = c[2]; poly(g, p[8], p[9], p[10], p[11], p[12], p[13], x + w * .12, y - h * .52);
    g.strokeStyle = 'rgba(40,40,60,.35)'; g.lineWidth = 1; line(g, x + w * .12, y - h * .5, x + w * .18, y - h * .2, x + w * .3, y - h * .08);
  },
  cottage(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#f6e3c4'; g.fillRect(-8, -11, 16, 14); g.fillStyle = '#d9bf98'; g.fillRect(-8, -11, 6, 14); g.fillStyle = '#7a5236'; g.fillRect(4, -23, 3.4, 9); g.fillStyle = '#b8442c'; poly(g, -11, -9, 0, -21, 11, -9); g.fillStyle = '#d9603c'; poly(g, 0, -21, 11, -9, 1, -9); g.fillStyle = '#6a4526'; rr(g, -5, -6, 4, 9, 1.5); g.fillStyle = '#ffd98a'; rr(g, 2, -5, 4, 4, .8); g.restore(); },
  bush(g, x, y, s, n) { for (const [k, c, d] of [[1, '#27693f', 0], [.78, '#3f8f45', -.12], [.45, '#74bf5e', -.3]]) { g.fillStyle = c; for (let i = 0; i < 5; i++) circle(g, x + (i - 2) * s * .32 + (d ? s * .06 : 0), y - s * (.28 + .22 * Math.sin((i + .5) / 5 * Math.PI)) + d * s, s * .3 * k * (.9 + .3 * hash(n + i))); } g.fillStyle = n % 2 ? '#ff5f6b' : '#ffd8ea'; for (let i = 0; i < 7; i++) circle(g, x + (hash(n + i * 3) - .5) * s * 1.5, y - s * (.15 + hash(n + i) * .6), s * .055); },
  mushroom(g, x, y, s) { g.fillStyle = '#fff3dc'; rr(g, x - s * .16, y - s * .6, s * .32, s * .62, s * .1); g.fillStyle = '#e8402f'; g.beginPath(); g.ellipse(x, y - s * .5, s * .52, s * .5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; circle(g, x - s * .2, y - s * .68, s * .09); circle(g, x + s * .12, y - s * .82, s * .1); circle(g, x + s * .32, y - s * .6, s * .07); },
  balloon(g, x, y) { g.save(); g.translate(x, y); g.strokeStyle = '#6a4526'; g.lineWidth = .9; line(g, -8, 17, -4, 30); line(g, 8, 17, 4, 30); const c = ['#ff6b4a', '#fff3dc', '#ffc83d', '#fff3dc', '#ff6b4a']; for (let i = 0; i < 5; i++) { const a = -20 + i * 8, b = a + 8, f = q => q * .4; g.fillStyle = c[i]; g.beginPath(); g.moveTo(0, -22); g.bezierCurveTo(a * 1.15, -22, a * 1.2, 4, f(a), 19); g.lineTo(f(b), 19); g.bezierCurveTo(b * 1.2, 4, b * 1.15, -22, 0, -22); g.fill(); } g.fillStyle = 'rgba(40,40,90,.16)'; g.beginPath(); g.moveTo(0, -22); g.bezierCurveTo(-23, -22, -24, 4, -8, 19); g.lineTo(-3, 19); g.bezierCurveTo(-10, 4, -12, -16, 0, -22); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, 9, -10, 3, 6, -.4); g.fillStyle = '#a06a35'; rr(g, -5.5, 29, 11, 8, 2); g.fillStyle = '#c98a4b'; rr(g, -5.5, 29, 11, 2.6, 1); g.restore(); },
  tuft(g, x, y, s, c) { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = s * .16; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(x + i * s * .12, y); g.quadraticCurveTo(x + i * s * .18, y - s * .5, x + i * s * .34, y - s * (1 - Math.abs(i) * .18)); g.stroke(); } },
  flower(g, x, y, s, c) { g.strokeStyle = '#2f7a3c'; g.lineWidth = 1; line(g, x, y, x, y - s * 1.6); g.fillStyle = c; for (let i = 0; i < 5; i++) circle(g, x + Math.cos(i * 1.257) * s * .5, y - s * 1.6 + Math.sin(i * 1.257) * s * .5, s * .38); g.fillStyle = '#ffd23f'; circle(g, x, y - s * 1.6, s * .3); },

  far(g, x0, x1) { // mountains, castle, falls, forest
    const S = Scenery, A = ['#7f9cc4', '#a9c0dc', '#c3d3e6'], B = ['#6582ae', '#8ea9cc', '#aac0da'];
    for (const [x, w, h, n] of [[-120, 190, 150, 9], [30, 170, 135, 3], [190, 190, 172, 5], [330, 180, 128, 2], [460, 200, 165, 8], [620, 200, 140, 4], [-280, 200, 130, 6]]) S.peak(g, x, -100, w, h, n, A);
    g.fillStyle = grad(g, 0, -200, 0, -100, 'rgba(255,228,190,0)', 'rgba(255,228,190,.6)'); g.globalCompositeOperation = 'source-atop'; g.fillRect(x0, -260, x1 - x0, 170); g.globalCompositeOperation = 'source-over';
    for (const [x, w, h, n] of [[-60, 150, 92, 12], [110, 160, 86, 17], [270, 150, 72, 14], [540, 180, 95, 11]]) S.peak(g, x, -92, w, h, n, B);
    S.hills(g, x0, x1, -112, 26, 70, 40, '#6fa88c'); S.hills(g, x0, x1, -104, 24, 52, 160, '#5b9a72');
    g.fillStyle = '#6fae74'; g.beginPath(); g.moveTo(268, -90); g.quadraticCurveTo(300, -146, 338, -152); g.lineTo(372, -152); g.quadraticCurveTo(410, -140, 440, -90); g.fill();
    g.strokeStyle = '#e8d3a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(356, -152); g.bezierCurveTo(330, -138, 372, -128, 340, -116); g.bezierCurveTo(320, -108, 350, -102, 330, -92); g.stroke();
    S.castle(g, 354, -150, 1.02);
    for (let i = 0; i < 9; i++) S.pine(g, 286 + i * 17 + hash(i) * 6, -112 + Math.abs(i - 4) * 3.4 + hash(i + 3) * 8, 17 + hash(i * 5) * 7, '#3d7d64', '#569a75');
    // the falls
    g.fillStyle = '#6a7f9c'; poly(g, 206, -88, 214, -152, 228, -160, 246, -158, 258, -146, 264, -88); g.fillStyle = '#8ea2bb'; poly(g, 243, -88, 243, -156, 258, -146, 264, -88);
    g.fillStyle = grad(g, 0, -158, 0, -88, '#eafaff', '#9fdcf5'); poly(g, 226, -159, 240, -159, 246, -88, 221, -88); g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) rr(g, 225 + i * 3.2, -156 + hash(i) * 14, 1.3, 40 + hash(i + 4) * 24, .6);
    // rainbow in the spray, a village below the castle
    g.lineWidth = 3.4; ['#ff6b6b', '#ffb04a', '#ffe66b', '#7ddb7a', '#5cc0f5', '#b98ae6'].forEach((c, i) => { g.globalAlpha = .5; g.strokeStyle = c; g.beginPath(); g.arc(196, -84, 74 - i * 3.3, -Math.PI * .97, -Math.PI * .06); g.stroke(); }); g.globalAlpha = 1;
    for (const [x, y, k] of [[282, -98, .9], [300, -95, 1.15], [393, -100, 1], [411, -95, 1.2]]) S.cottage(g, x, y, k);
    for (let i = Math.floor(x0 / 11); i * 11 < x1 + 12; i++) { const x = i * 11 + hash(i) * 7; if (x > 214 && x < 254 || x > 272 && x < 314 || x > 384 && x < 420) continue; S.pine(g, x, -86 + hash(i + 8) * 7, 26 + hash(i + 2) * 20, i % 2 ? '#256048' : '#2f7352', i % 2 ? '#3a8560' : '#48966a'); }
  },
  near(g, x0, x1) {
    const S = Scenery, W = x1 - x0;
    g.fillStyle = grad(g, 0, -92, 0, 0, '#8ccf63', '#5fae4c', '#3a8540'); g.beginPath(); g.moveTo(x0, 0); for (let x = x0; x <= x1 + 6; x += 6) g.lineTo(x, -86 - 3 * Math.sin(x / 37) - 2 * Math.sin(x / 13)); g.lineTo(x1 + 6, 0); g.fill();
    // pool and stream from the falls
    g.fillStyle = '#d9c48c'; g.beginPath(); g.moveTo(196, -84); g.bezierCurveTo(204, -98, 268, -98, 276, -84); g.bezierCurveTo(284, -72, 322, -74, 352, -70); g.bezierCurveTo(400, -64, x1, -70, x1 + 9, -66); g.lineTo(x1 + 9, -52); g.bezierCurveTo(400, -52, 340, -56, 300, -62); g.bezierCurveTo(250, -68, 190, -68, 196, -84); g.fill();
    g.fillStyle = grad(g, 0, -96, 0, -54, '#a6e4f7', '#3fa3d4'); g.beginPath(); g.moveTo(200, -84); g.bezierCurveTo(210, -95, 264, -95, 272, -83); g.bezierCurveTo(284, -70, 322, -71, 352, -67); g.bezierCurveTo(400, -61, x1, -67, x1 + 9, -63); g.lineTo(x1 + 9, -55); g.bezierCurveTo(400, -55, 340, -59, 300, -65); g.bezierCurveTo(250, -71, 194, -72, 200, -84); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, 234, -90, 19, 3.4); for (let i = 0; i < 12; i++) rr(g, 214 + hash(i) * 170, -83 + i * 1.5, 8 + hash(i + 1) * 12, 1.2, .6);
    // sunny and shady patches, flagstone path
    for (let i = 0; i < 30; i++) { g.fillStyle = i % 2 ? 'rgba(190,232,120,.35)' : 'rgba(35,105,60,.22)'; ell(g, x0 + hash(i + 40) * W, -58 + hash(i + 70) * 56, 16 + hash(i) * 26, 2.5 + hash(i + 9) * 4); }
    g.fillStyle = '#d8bd84'; g.beginPath(); g.moveTo(x1 + 9, -40); g.bezierCurveTo(370, -46, 260, -46, 176, -32); g.bezierCurveTo(140, -24, 170, -8, 230, -10); g.bezierCurveTo(300, -12, 380, -6, x1 + 9, -14); g.fill();
    for (let i = 0; i < 34; i++) { const x = 176 + hash(i + 5) * (x1 - 176), y = -36 + hash(i + 25) * 23; g.fillStyle = ['#c4a56b', '#ead6a2', '#b8985f'][i % 3]; ell(g, x, y, 4 + hash(i) * 7, 1.6 + hash(i + 2) * 1.8, .05); }
    // stone bridge, fence, bushes, toadstools
    g.save(); g.translate(352, -56); g.fillStyle = '#8d889c'; g.beginPath(); g.moveTo(-30, 8); g.quadraticCurveTo(0, -20, 30, 8); g.lineTo(20, 8); g.quadraticCurveTo(0, -11, -20, 8); g.fill(); g.fillStyle = '#c4bfce'; g.beginPath(); g.moveTo(-32, 4); g.quadraticCurveTo(0, -27, 32, 4); g.lineTo(30, 8); g.quadraticCurveTo(0, -19, -30, 8); g.fill(); g.strokeStyle = 'rgba(70,64,90,.5)'; g.lineWidth = 1; for (let i = -3; i < 4; i++) line(g, i * 8, -11.5 + i * i * 1.5, i * 7.3, -6 + i * i * 1.5); g.restore();
    for (const [x, y, s, n] of [[136, -80, 17, 1], [158, -78, 13, 4], [180, -82, 11, 7], [420, -48, 17, 3], [448, -44, 24, 6], [330, -83, 9, 5], [306, -80, 11, 2]]) S.bush(g, x, y, s, n);
    for (const [x, y, s] of [[232, -47, 11], [241, -44, 7], [150, -50, 9], [159, -47, 6], [412, -8, 13], [424, -5, 8]]) S.mushroom(g, x, y, s);
    for (let i = 0; i < 22; i++) S.flower(g, 132 + hash(i + 300) * 74, -72 + hash(i + 330) * 24, 2.4 + hash(i) * 1.2, ['#ffffff', '#ffd8ea', '#b98ae6', '#ff8fb8'][i % 4]);
    // burnt ground in front of the dragon
    g.fillStyle = 'rgba(48,30,28,.62)'; ell(g, 196, -27, 62, 9); g.fillStyle = 'rgba(28,18,20,.7)'; ell(g, 190, -26, 40, 5.5); g.fillStyle = 'rgba(48,30,28,.5)'; for (let i = 0; i < 9; i++) ell(g, 140 + hash(i) * 120, -34 + hash(i + 3) * 16, 5 + hash(i) * 6, 1.8);
    // trees and rocks
    S.tree(g, -118, -60, 110, 2); S.tree(g, 508, -58, 118, 5); S.tree(g, 596, -50, 130, 1); S.tree(g, -210, -52, 130, 4); S.tree(g, 436, -66, 98, 3);
    // a charred stump, still standing
    g.fillStyle = '#2b2226'; poly(g, 206, -46, 209, -76, 205, -94, 211, -84, 214, -100, 217, -82, 224, -92, 219, -72, 222, -46); g.fillStyle = '#46363a'; poly(g, 215, -46, 216, -80, 219, -72, 222, -46); g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.2; line(g, 212, -52, 214, -62, 212, -70); line(g, 217, -50, 218, -58);
    // the lair: crags behind the dragon
    const D = ['#433f58', '#655f7c', '#8b859f']; S.rock(g, -66, -30, 150, 190, 3, D); S.rock(g, -150, -26, 150, 130, 8, D); S.rock(g, 4, -34, 110, 120, 21, D); S.rock(g, -22, -30, 90, 70, 13, ['#4c4763', '#706a88', '#9791aa']);
    g.fillStyle = '#5fae4c'; for (const [x, y, w] of [[-66, -214, 30], [6, -160, 22], [-30, -100, 18]]) { ell(g, x, y, w, 5); S.tuft(g, x - 8, y - 2, 9, '#6fc055'); S.tuft(g, x + 9, y - 2, 8, '#57a84e'); }
    // treasure
    g.fillStyle = '#b0720c'; g.beginPath(); g.moveTo(-60, -22); g.quadraticCurveTo(-10, -62, 40, -56); g.quadraticCurveTo(110, -52, 158, -22); g.quadraticCurveTo(60, -12, -60, -22); g.fill();
    for (let i = 0; i < 210; i++) { const f = hash(i + .5), x = -56 + f * 210, h = Math.sin(Math.min(1, Math.max(0, f)) * Math.PI) * 34, y = -22 - hash(i * 1.7) * h + (hash(i * 2.3) - .5) * 5, c = i % 5; g.fillStyle = '#a86f0c'; ell(g, x, y + .9, 4.2, 2.3); g.fillStyle = ['#ffc83d', '#ffd968', '#f0ac22', '#ffe89a', '#ffc83d'][c]; ell(g, x, y, 4.2, 2.2, (hash(i) - .5) * .8); }
    for (const [x, y, c] of [[-20, -44, '#ff4f6b'], [128, -30, '#4fd0ff'], [60, -26, '#7dff9a'], [142, -24, '#c58bff'], [12, -28, '#4fd0ff'], [96, -24, '#ff4f6b']]) { g.fillStyle = c; poly(g, x - 4, y - 2, x - 2, y - 5, x + 2, y - 5, x + 4, y - 2, x, y + 4); g.fillStyle = 'rgba(255,255,255,.7)'; poly(g, x - 2, y - 5, x + 1, y - 5, x - 1, y - 2, x - 4, y - 2); }
    g.save(); g.translate(146, -28); g.rotate(.32); g.fillStyle = '#e0a020'; rr(g, -7, -9, 14, 9, 2); poly(g, -7, -8, -9, -16, -4, -11, 0, -18, 4, -11, 9, -16, 7, -8); g.fillStyle = '#ff4f6b'; circle(g, 0, -5, 2); g.restore();
    g.save(); g.translate(170, -20); g.rotate(-.5); g.fillStyle = '#8fa3b8'; rr(g, -9, -13, 18, 15, 7); g.fillStyle = '#1c2430'; rr(g, -7, -8, 12, 3, 1); g.fillStyle = '#5a6e84'; for (let i = 0; i < 3; i++) circle(g, -4 + i * 4, -1.5, .9); g.restore(); // the last visitor's helmet
    // rocks, grass, flowers
    for (const [x, y, w, h, n] of [[258, -44, 26, 13, 4], [284, -49, 14, 8, 6], [430, -20, 44, 24, 7], [462, -12, 40, 18, 9], [198, -8, 24, 10, 2], [-6, -6, 40, 16, 5]]) S.rock(g, x, y, w, h, n);
    for (let i = 0; i < 90; i++) { const x = x0 + hash(i + 90) * W, y = -78 + hash(i + 60) * 78; if (x < 186 && y < -18 && x > -80) continue; if (y > -42 && y < -11 && x > 160) continue; if (y < -52 && x > 196) continue; S.tuft(g, x, y, 6 + (y + 80) / 12 + hash(i) * 4, ['#57a84e', '#7cc95a', '#2f7a3c'][i % 3]); if (i % 3 === 0) S.flower(g, x + 7, y, 3 + (y + 80) / 32, ['#ff7fb5', '#ffffff', '#ff6b4a', '#b98ae6', '#ffd23f'][i % 5]); }
  },
  front(g, x0, x1, fc = ['#12402f', '#1a5238', '#0f3528']) { // out of focus, right in front of you
    for (const [x, s, m] of [[x0, 1, 1], [x1, 1, -1]]) for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + m * (i / 12 - .15) * 1.25, L = (52 + hash(i + 2) * 34) * s, bx = x + m * (i * 1.5 - 14), tx = bx + Math.cos(a) * L, ty = 8 + Math.sin(a) * L; g.fillStyle = fc[i % 3]; g.beginPath(); g.moveTo(bx - 5, 8); g.quadraticCurveTo(bx + (tx - bx) * .35 - 9, (8 + ty) / 2 - 8, tx, ty); g.quadraticCurveTo(bx + (tx - bx) * .6 + 8, (8 + ty) / 2 + 8, bx + 7, 8); g.fill(); }
  }
};
function drawFlags(g, t) { for (const [x, y] of [[356, -240], [344.8, -223.6], [326.5, -210], [366.2, -214], [382.6, -206]]) { g.strokeStyle = '#6a5a4a'; g.lineWidth = .9; line(g, x, y + 16, x, y - 1); g.fillStyle = '#ff6b4a'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - 2 + Math.sin(t * 5 + x) * 1.6, x + 12, y + 2.6 + Math.sin(t * 5 + x + 1) * 1.8); g.lineTo(x, y + 6); g.fill(); } }
function drawWaterShine(g, t) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++) { const f = (t * .8 + hash(i)) % 1; rr(g, 226 + hash(i + 3) * 13 + f * 1.5, -157 + f * 62, 1.4, 9, .7); } for (let i = 0; i < 9; i++) { const f = (t * .07 + hash(i + 11)) % 1; g.globalAlpha = Math.sin(f * Math.PI) * .8; rr(g, 270 + f * 170, -77 + f * 14 + hash(i) * 5, 12, 1.1, .5); } for (let i = 0; i < 6; i++) { const f = (t * .5 + i / 6) % 1; g.globalAlpha = (1 - f) * .4; circle(g, 234 + (i - 2.5) * 7, -92 - f * 10, 4 + f * 6); } g.globalAlpha = 1; }

/* ================= dragon ================= (same scales, belly and horns as the one on the river) */
function drawDragon(g, t, p) { // p: open 0..1, lunge 0..1, shock 0..1, sad 0..1, love
  const br = Math.sin(t * 1.7), flap = Math.sin(t * 1.7 - .6) * 5 + p.lunge * 12, bz = (a, b, c, d, u) => { const v = 1 - u; return [0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]); };
  const wing = (rx, ry, k, dark) => {
    const T = [[62, -118 - flap], [18, -152 - flap * 1.4], [-34, -118 - flap], [-66, -52 - flap * .4]].map(([x, y]) => [rx + x * k, ry + y * k]), e = [rx + 26 * k, ry - 74 * k - flap * .6];
    g.fillStyle = dark ? grad(g, rx, ry, T[1][0], T[1][1], '#4a0c0e', '#7a1c14', '#94301c') : grad(g, rx, ry, T[1][0], T[1][1], '#6a1210', '#a8281a', '#e0622e');
    g.beginPath(); g.moveTo(rx + 10 * k, ry); g.lineTo(...e); g.lineTo(...T[0]); const mid = (a, b, f) => [mixN((a[0] + b[0]) / 2, rx, f), mixN((a[1] + b[1]) / 2, ry, f)];
    g.quadraticCurveTo(...mid(T[0], T[1], .3), ...T[1]); g.quadraticCurveTo(...mid(T[1], T[2], .34), ...T[2]); g.quadraticCurveTo(...mid(T[2], T[3], .34), ...T[3]); g.quadraticCurveTo(rx - 34 * k, ry - 22 * k, rx - 14 * k, ry + 8 * k); g.fill();
    g.lineCap = 'round'; g.strokeStyle = dark ? '#360808' : '#5a0e0c'; g.lineWidth = 2.6 * k; for (const q of T.slice(1)) { g.beginPath(); g.moveTo(...e); g.quadraticCurveTo((e[0] + q[0]) / 2 - 4, (e[1] + q[1]) / 2 - 8, ...q); g.stroke(); }
    g.strokeStyle = dark ? '#7a1812' : '#c8382a'; g.lineWidth = 8 * k; line(g, rx + 2 * k, ry, ...e); g.lineWidth = 5 * k; line(g, ...e, ...T[0]); g.fillStyle = '#e8d8b0'; for (const q of T) circle(g, q[0], q[1], 2.1 * k); poly(g, e[0] - 3, e[1] + 2, e[0] + 7, e[1] - 13, e[0] + 5, e[1] + 3);
  };
  const H = [mixN(128, 146, p.lunge) - p.shock * 16, mixN(-186, -152, p.lunge) + br * 1.8 + p.sad * 26], hr = mixN(.05, .42, p.lunge) + p.sad * .3 - p.shock * .3;
  wing(84, -112, .92, true);
  // tail round the front of the treasure
  const tail = Array.from({ length: 24 }, (_, i) => { const u = i / 23; const q = bz([-20, -52], [-60, -14], [40, -12], [156, -24], u); return [q[0], q[1] + Math.sin(t * 2 - u * 5) * 2.4 * u]; });
  const drawTail = () => { g.lineCap = 'round'; for (const [o, c, k] of [[0, '#b02619', 1], [-2.5, '#d03222', .72]]) { g.strokeStyle = c; for (let i = 1; i < 24; i++) { g.lineWidth = (30 - i * 1.06) * k; line(g, tail[i - 1][0], tail[i - 1][1] + o, tail[i][0], tail[i][1] + o); } } for (let i = 3; i < 22; i += 2) { const [x, y] = tail[i], r = 15 - i * .53; g.fillStyle = '#ffb04a'; poly(g, x - 4, y - r + 2, x + 1, y - r - 6 + i * .13, x + 5, y - r + 2); } const [x, y] = tail[23]; g.fillStyle = '#7a1414'; poly(g, x - 4, y, x + 6, y - 10, x + 21, y - 3, x + 7, y + 6); };
  // body
  g.fillStyle = '#9a1e16'; ell(g, 100, -58, 13, 26, -.15); g.fillStyle = '#7a1812'; ell(g, 108, -37, 14, 6); // far leg
  g.fillStyle = '#c42a1e'; g.beginPath(); g.moveTo(-34, -46); g.bezierCurveTo(-40, -110, 6, -134, 52, -130 + br); g.bezierCurveTo(98, -134 + br, 116, -104, 112, -78); g.bezierCurveTo(108, -46, 74, -36, 30, -34); g.bezierCurveTo(-4, -32, -30, -34, -34, -46); g.fill();
  g.fillStyle = '#ffb04a'; g.beginPath(); g.moveTo(100, -124); g.bezierCurveTo(120, -104, 116, -66, 84, -44); g.bezierCurveTo(70, -38, 58, -38, 52, -40); g.bezierCurveTo(84, -62, 92, -90, 84, -118); g.fill(); g.strokeStyle = '#c8742a'; g.lineWidth = 1.4; for (let i = 0; i < 7; i++) { const u = i / 7, q = bz([112, -112], [118, -90], [110, -62], [74, -40], u); g.beginPath(); g.moveTo(...q); g.quadraticCurveTo(q[0] - 14, q[1] + 1, q[0] - 25 + u * 8, q[1] - 7); g.stroke(); }
  const scales = (cx, cy, rx, ry, n) => { g.strokeStyle = 'rgba(90,8,8,.5)'; g.lineWidth = 1.3; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + (j % 2) * .5) / n * 2 - 1, y = j / n * 2 - 1; if (x * x + y * y > .8) continue; g.beginPath(); g.arc(cx + x * rx, cy + y * ry, 4.6, .25, Math.PI - .25); g.stroke(); } };
  scales(24, -90, 58, 40, 9);
  for (let i = 0; i < 6; i++) { const u = i / 6, q = bz([-34, -70], [-30, -112], [16, -136], [58, -130], u); g.fillStyle = '#ffb04a'; poly(g, q[0] - 6, q[1] + 5, q[0] - 5 - 3 * (1 - u), q[1] - 13, q[0] + 9, q[1] - 1); }
  // haunch
  g.fillStyle = '#d03222'; ell(g, 14, -66, 35, 33, -.2); scales(14, -68, 30, 26, 6); g.fillStyle = '#c42a1e'; ell(g, 30, -38, 25, 9); g.fillStyle = '#e8d8b0'; for (let i = 0; i < 3; i++) poly(g, 44 + i * 6, -42 + i, 56 + i * 5, -33 + i, 43 + i * 5, -34 + i);
  drawTail();
  // neck
  const N0 = [82, -104], N1 = [mixN(134, 118, p.lunge), -128], N2 = [mixN(70, 84, p.lunge), mixN(-196, -182, p.lunge)], N3 = [H[0] - 12, H[1] + 2], n = 26, C = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = bz(N0, N1, N2, N3, u), b = bz(N0, N1, N2, N3, Math.min(1, u + .02)), c = bz(N0, N1, N2, N3, Math.max(0, u - .02)), d = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1; C.push([a[0], a[1], -(b[1] - c[1]) / d, (b[0] - c[0]) / d, mixN(27, 13, u ** .8) + p.throat * 6 * Math.exp(-(((u - (1 - p.throat) * 1.1) / .16) ** 2))]); }
  for (let i = 2; i < n - 1; i += 3) { const [x, y, nx, ny, w] = C[i], [x2, y2] = C[i + 2] || C[n]; g.fillStyle = '#ffb04a'; poly(g, x - nx * w * .8, y - ny * w * .8, (x + x2) / 2 - nx * (w + 11), (y + y2) / 2 - ny * (w + 11) - 2, x2 - nx * w * .8, y2 - ny * w * .8); }
  g.fillStyle = '#c42a1e'; g.beginPath(); C.forEach(([x, y, nx, ny, w], i) => g[i ? 'lineTo' : 'moveTo'](x + nx * w, y + ny * w)); [...C].reverse().forEach(([x, y, nx, ny, w]) => g.lineTo(x - nx * w, y - ny * w)); g.fill();
  for (let i = 0; i < n; i += 2) { const a = C[i], b = C[i + 2] || C[n], q = (c, f) => [c[0] + c[2] * c[4] * f, c[1] + c[3] * c[4] * f]; g.fillStyle = i % 4 ? '#ffbe62' : '#f09a3a'; poly(g, ...q(a, 1.02), ...q(b, 1.02), ...q(b, .32), ...q(a, .32)); }
  g.strokeStyle = 'rgba(90,8,8,.5)'; g.lineWidth = 1.2; for (let i = 1; i < n - 1; i += 2) for (const f of [-.55, -.1]) { const [x, y, nx, ny, w] = C[i]; g.beginPath(); g.arc(x + nx * w * (f + (i % 4 ? .15 : 0)), y + ny * w * f, 3.6, .3, Math.PI - .3); g.stroke(); }
  wing(52, -112, 1.06, false);
  // front leg
  g.fillStyle = '#d03222'; ell(g, 84, -82, 17, 27, -.25); g.beginPath(); g.moveTo(76, -72); g.quadraticCurveTo(100, -60, 88, -36); g.lineTo(112, -34); g.quadraticCurveTo(114, -66, 98, -84); g.fill(); g.fillStyle = '#c42a1e'; ell(g, 104, -34, 17, 7); g.fillStyle = '#e8d8b0'; for (let i = 0; i < 3; i++) poly(g, 108 + i * 5, -38 + i * 1.5, 122 + i * 4, -29 + i * 1.6, 107 + i * 4, -30 + i * 1.5);
  // head
  g.save(); g.translate(H[0], H[1]); g.rotate(hr); g.scale(1.12, 1.12);
  const horn = (dx, dy, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-12 + dx, -14 + dy); g.bezierCurveTo(-26 + dx, -22 + dy, -40 + dx, -24 + dy, -52 + dx, -40 + dy); g.bezierCurveTo(-46 + dx, -16 + dy, -34 + dx, -4 + dy, -16 + dx, -3 + dy); g.fill(); g.strokeStyle = 'rgba(120,90,50,.5)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) line(g, -22 - i * 7 + dx, -18 - i * 3 + dy, -20 - i * 7 + dx, -6 - i * 4 + dy); };
  horn(8, -5, '#b8a680');
  g.save(); g.translate(-6, 5); g.rotate(.06 + p.open * .5); g.fillStyle = '#8a1812'; g.beginPath(); g.moveTo(-10, -4); g.lineTo(48, -3); g.bezierCurveTo(56, 2, 48, 11, 34, 11); g.bezierCurveTo(16, 14, -4, 16, -12, 6); g.fill(); g.fillStyle = '#ffbe62'; g.beginPath(); g.moveTo(-6, 8); g.quadraticCurveTo(20, 14, 42, 9); g.quadraticCurveTo(20, 18, -6, 12); g.fill();
  if (p.open > .15) { g.fillStyle = '#ff7a8a'; g.beginPath(); g.moveTo(2, -3); g.quadraticCurveTo(24, -10 * p.open, 42, -5); g.lineTo(36, -1); g.lineTo(2, 0); g.fill(); } g.fillStyle = '#fff6e0'; for (let i = 0; i < 5; i++) poly(g, 14 + i * 7, -2, 17 + i * 7, -9 + (i % 2) * 2, 20 + i * 7, -2); g.restore();
  if (p.open > .15) { g.fillStyle = '#4a0a0a'; poly(g, -8, 2, 40, 2, 26, 6 + p.open * 14, -8, 8); if (p.throat > .3 || p.lunge > .7) { g.fillStyle = '#ffd23f'; ell(g, 6, 7, 9, 5); } }
  g.fillStyle = '#d83a26'; g.beginPath(); g.moveTo(-22, -2); g.bezierCurveTo(-24, -22, -6, -27, 8, -23); g.bezierCurveTo(18, -21, 24, -14, 34, -14); g.bezierCurveTo(45, -18, 59, -13, 60, -4); g.bezierCurveTo(60, 3, 54, 5, 48, 4); g.lineTo(-4, 8); g.bezierCurveTo(-16, 9, -21, 5, -22, -2); g.fill();
  g.fillStyle = '#fff6e0'; for (let i = 0; i < 6; i++) poly(g, 11 + i * 7, 4, 14.5 + i * 7, i === 4 ? 14 : 10, 18 + i * 7, 4);
  g.fillStyle = '#f0563a'; g.beginPath(); g.moveTo(30, -13); g.bezierCurveTo(44, -16, 55, -12, 57, -7); g.quadraticCurveTo(44, -9, 30, -8); g.fill();
  g.fillStyle = '#5a0c0c'; ell(g, 53, -9, 3.2, 2, -.3); g.fillStyle = '#b02619'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-14, -2 + i * 4); g.lineTo(-28 - i * 2, 0 + i * 7); g.lineTo(-12, 4 + i * 3); g.fill(); }
  horn(0, 0, '#f0e2bc');
  g.fillStyle = '#fff4c0'; const eo = p.sad ? 4.6 : mixN(6.4, 8.6, p.shock); ell(g, 9, -12, 7.6, eo, .1); g.fillStyle = '#ffc21a'; ell(g, 10, -12, 5.6, eo * .82, .1);
  g.fillStyle = '#1a0a08'; if (p.love) { heartPath(g, 10.5, -12, 4.6); g.fillStyle = '#ff3b6b'; g.fill(); } else ell(g, 11.5, -11.5, mixN(1.7, 1.1, p.shock), eo * .78); g.fillStyle = '#fff'; circle(g, 9, -14.6, 1.4);
  g.fillStyle = '#8a1812'; if (p.sad || p.love) poly(g, -1, -18, 6, -22, 18, -21, 17, -18); else { const b = p.shock * 6; poly(g, -2, -20 - b, 4, -23 - b, 20, -14 - b, 18, -10.5 - b); }
  g.restore();
  const m = [54 * 1.12, 6 * 1.12], c = Math.cos(hr), s = Math.sin(hr); return { x: H[0] + m[0] * c - m[1] * s, y: H[1] + m[0] * s + m[1] * c, nx: H[0] + 60 * c + 11 * s, ny: H[1] + 60 * s - 11 * c };
}
function heartPath(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.9, y - r * .2, x - r * .9, y - r * 1.5, x, y - r * .4); g.bezierCurveTo(x + r * .9, y - r * 1.5, x + r * 1.9, y - r * .2, x, y + r); }

/* ================= knight ================= faces the dragon (left) */
function drawKnight(g, t, p) { // p: fear, soot, cheer, crouch
  const sh = p.fear * Math.sin(t * 46) * 1.1, hop = p.cheer * Math.abs(Math.sin(t * 7)) * 13, q = p.crouch * 7;
  const S = p.soot, c = (a, b) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(mixN(v, B[i], S)))})`; };
  const st = c('#c3d0de', '#4a4248'), sd = c('#8fa3b8', '#322c32'), dk = c('#5a6e84', '#241f24'), bl = c('#2f7fd0', '#38303a'), bd = c('#1f5a9c', '#262028'), go = c('#ffc83d', '#6a5638');
  g.save(); g.translate(sh, -hop);
  g.fillStyle = bd; g.beginPath(); g.moveTo(-2, -54 + q); g.quadraticCurveTo(26, -52 + q, 30 + Math.sin(t * 3) * 3, -10); g.lineTo(24 + Math.sin(t * 3 + 1) * 3, -5); g.lineTo(17, -9); g.lineTo(10, -4); g.quadraticCurveTo(6, -30, -2, -54 + q); g.fill();
  for (const [x, k] of [[5, sd], [-9, st]]) { const w = p.fear * Math.sin(t * 23 + x) * 1.2; g.fillStyle = k; rr(g, x - 5 + w, -26 + q * .5, 11, 24 - q * .5, 4); g.fillStyle = dk; rr(g, x - 6 + w, -16, 12, 5, 2.5); g.fillStyle = k; g.beginPath(); g.moveTo(x + 7 + w, 0); g.lineTo(x - 11 + w, 0); g.quadraticCurveTo(x - 11 + w, -8, x - 2 + w, -9); g.lineTo(x + 7 + w, -8); g.fill(); }
  // back arm and sword
  const a = mixN(mixN(.5, -.2, p.crouch), -2.75 + Math.sin(t * 7) * .15, p.cheer); g.save(); g.translate(13, -46 + q); g.rotate(a); g.fillStyle = sd; rr(g, -5, -2, 10, 20, 5); g.translate(0, 18); g.rotate(p.cheer ? -.25 : -.9); g.fillStyle = '#7a4a22'; rr(g, -2, -4, 4, 9, 1.5); g.fillStyle = go; rr(g, -8, 4, 16, 4, 2); g.fillStyle = c('#eef4fa', '#5a5258'); poly(g, -3.6, 8, 3.6, 8, 3, 40, 0, 47, -3, 40); g.fillStyle = c('#a9bccd', '#3a343a'); poly(g, -3.6, 8, 0, 8, 0, 47, -3, 40); g.restore();
  g.fillStyle = bl; g.beginPath(); g.roundRect(-16, -54 + q, 32, 32, 9); g.fill(); g.fillStyle = bl; poly(g, -15, -26 + q, 15, -26 + q, 17, -13 + q * .5, 6, -17 + q * .5, 0, -11 + q * .5, -7, -17 + q * .5, -17, -13 + q * .5); g.fillStyle = go; rr(g, -16, -30 + q, 32, 5, 2); g.fillStyle = go; poly(g, -9, -48 + q, -4, -44 + q, 0, -50 + q, 4, -44 + q, 9, -48 + q, 7, -37 + q, -7, -37 + q);
  g.fillStyle = st; circle(g, -14, -47 + q, 7.5); circle(g, 14, -47 + q, 7.5); g.fillStyle = dk; circle(g, -14, -46 + q, 2); circle(g, 14, -46 + q, 2);
  // front arm: held up against the heat
  g.save(); g.translate(-15, -45 + q); g.rotate(mixN(1.9 + p.fear * .5 + Math.sin(t * 19) * .05 * p.fear, 2.7, p.cheer)); g.fillStyle = st; rr(g, -5, -2, 10, 18, 5); g.fillStyle = dk; rr(g, -5.5, 12, 11, 5, 2); g.fillStyle = st; circle(g, 0, 20, 5.6); g.restore();
  // helmet
  g.save(); g.translate(0, -56 + q); g.rotate(p.fear * Math.sin(t * 31) * .03 - p.cheer * .1);
  g.fillStyle = c('#ff6b4a', '#3a2c2c'); const w = Math.sin(t * 4) * 3; if (S < .5) { g.beginPath(); g.moveTo(-4, -33); g.bezierCurveTo(0, -56, 26, -54, 34 + w, -32); g.bezierCurveTo(38 + w, -20, 30 + w, -12, 26 + w, -10); g.bezierCurveTo(30, -24, 20, -34, 4, -30); g.fill(); g.fillStyle = '#ff9a6a'; g.beginPath(); g.moveTo(0, -36); g.bezierCurveTo(8, -48, 22, -46, 29 + w, -30); g.bezierCurveTo(20, -40, 10, -40, 0, -34); g.fill(); } else for (let i = 0; i < 4; i++) { g.save(); g.translate(2 + i * 4, -31); g.rotate(-.3 + i * .35); g.fillRect(-1, -12 + i, 2, 13); g.restore(); }
  g.fillStyle = st; g.beginPath(); g.moveTo(-20, 0); g.bezierCurveTo(-23, -24, -16, -35, 0, -36); g.bezierCurveTo(17, -35, 21, -22, 18, 0); g.quadraticCurveTo(0, 7, -20, 0); g.fill(); g.fillStyle = sd; g.beginPath(); g.moveTo(6, 3); g.bezierCurveTo(12, -12, 12, -28, 4, -36); g.bezierCurveTo(18, -33, 21, -20, 18, 0); g.fill();
  g.fillStyle = '#141c28'; g.beginPath(); g.moveTo(-21.5, -22); g.lineTo(5, -23); g.quadraticCurveTo(8, -16, 5, -10); g.lineTo(-21, -11); g.fill(); g.fillStyle = go; rr(g, -9.5, -35, 4, 13, 1.5); g.fillStyle = dk; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) circle(g, -16 + i * 6, -5.5 + j * 4.4, 1);
  const bk = (t % 3.1) < .12 && !S, big = p.fear * .8 + S; for (const x of [-14, -3]) { g.fillStyle = '#fff'; if (bk) g.fillRect(x - 3.5, -17, 7, 1.4); else { ell(g, x, -16.4, 3.7 + big * .5, p.cheer ? 2.6 : 4.4 + big); g.fillStyle = '#141c28'; circle(g, x - (S ? 0 : 1.3), -16, p.fear || S ? 1.4 : 2); } }
  g.restore(); g.restore();
}

/* ================= the bad wizard ================= */
function drawWizard(g, t, p) { const [r0, r1, r2] = p.robe || ['#6a45c4', '#4f2f9c', '#7f58dc']; // p: cast 0..1, cheer, oops ; returns the tip of the wand
  const b = Math.sin(t * 2.2), hop = p.cheer * Math.abs(Math.sin(t * 8 + 1)) * 9; g.save(); g.translate(0, -hop);
  g.fillStyle = '#5a3a20'; ell(g, -11, -2, 9, 4); ell(g, 8, -2, 9, 4); g.fillStyle = '#ff7fb5'; g.fillRect(-12, -11, 7, 8); g.fillStyle = '#5fe0a0'; g.fillRect(6, -11, 7, 8); // odd socks
  g.fillStyle = r0; g.beginPath(); g.moveTo(-11, -52); g.bezierCurveTo(-18, -34, -24, -18, -25, -9); g.quadraticCurveTo(-12, -4, 0, -8); g.quadraticCurveTo(12, -4, 25, -9); g.bezierCurveTo(23, -24, 17, -40, 11, -52); g.fill(); g.fillStyle = r1; g.beginPath(); g.moveTo(5, -52); g.bezierCurveTo(8, -34, 8, -20, 6, -7); g.quadraticCurveTo(16, -5, 25, -9); g.bezierCurveTo(23, -24, 17, -40, 11, -52); g.fill();
  g.fillStyle = '#ffc83d'; for (const [x, y, r] of [[-15, -17, 3.6], [-4, -14, 2.6], [15, -20, 3.4], [10, -34, 2.4]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? r * .45 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); }
  g.fillStyle = '#ffc83d'; rr(g, -15, -34, 28, 4, 2);
  // spellbook under the far arm
  g.save(); g.translate(17, -36); g.rotate(.3); g.fillStyle = '#8a2f1c'; rr(g, -7, -9, 15, 20, 2); g.fillStyle = '#f6e3b8'; g.fillRect(-5, -7, 12, 16); g.fillStyle = '#b8442c'; rr(g, -8, -9, 13, 20, 2); g.fillStyle = '#ffc83d'; circle(g, -2, 1, 3); g.restore(); g.fillStyle = r2; g.save(); g.translate(12, -48); g.rotate(-.35); rr(g, -5, -2, 11, 20, 5); g.restore();
  // head
  g.save(); g.translate(0, -56 + b * .7); g.rotate(-p.cast * .08);
  g.fillStyle = '#ffd0a8'; ell(g, 0, -8, 14, 14); g.fillStyle = '#f0b48a'; ell(g, 13, -8, 3.4, 4.4);
  g.fillStyle = '#f3f0ff'; g.beginPath(); g.moveTo(-14, -8); g.bezierCurveTo(-20, 8, -16, 24, -5, 33 + b); g.bezierCurveTo(-2, 28, 2, 28, 4, 24); g.bezierCurveTo(12, 14, 15, 2, 13, -9); g.quadraticCurveTo(0, 6, -14, -8); g.fill(); g.strokeStyle = '#c9c0e8'; g.lineWidth = 1.2; for (const x of [-9, -4, 2]) { g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x - 2, 14, x + 1, 23); g.stroke(); }
  g.fillStyle = '#7a2a2a'; if (p.oops) ell(g, -5, 3, 4, 4.4); else ell(g, -5, 2, 4.4, 2 + p.cheer * 1.6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-5, -3); g.bezierCurveTo(-14, -5, -20, 1, -21, 6); g.bezierCurveTo(-14, 5, -8, 3, -5, 0); g.bezierCurveTo(-1, 4, 5, 5, 10, 5); g.bezierCurveTo(8, -1, 2, -5, -5, -3); g.fill();
  g.fillStyle = '#ff9f86'; ell(g, -8, -5, 5.6, 4.8);
  for (const [x, r] of [[-11, 4], [1, 4.8]]) { g.fillStyle = '#fff'; circle(g, x, -13, r); g.fillStyle = '#2a1840'; circle(g, x - 1.4, -13 + (p.oops ? 0 : .4), p.oops ? 1.3 : 2); } g.strokeStyle = '#ffc83d'; g.lineWidth = 1.3; for (const [x, r] of [[-11, 4.6], [1, 5.4]]) { g.beginPath(); g.arc(x, -13, r, 0, 7); g.stroke(); } line(g, 6, -14, 13, -12);
  g.fillStyle = '#f3f0ff'; const e = p.oops * 4; g.save(); g.translate(-11, -20 - e); g.rotate(.2); rr(g, -5, -1.6, 9, 3.4, 1.6); g.restore(); g.save(); g.translate(2, -21 - e); g.rotate(-.25); rr(g, -5, -1.8, 11, 3.6, 1.8); g.restore();
  // hat: patched, singed, not quite straight
  if (p.hat && p.hat !== 'classic') HATS[p.hat](g, t); else {
  g.fillStyle = r1; ell(g, 0, -22, 25, 6, -.08); g.fillStyle = r2; g.beginPath(); g.moveTo(-15, -23); g.bezierCurveTo(-11, -40, -6, -52, 6, -62); g.bezierCurveTo(16, -68, 26, -62, 31 + b * 1.5, -50); g.bezierCurveTo(24, -54, 18, -52, 15, -47); g.bezierCurveTo(12, -40, 15, -32, 16, -24); g.quadraticCurveTo(0, -19, -15, -23); g.fill(); g.fillStyle = r0; g.beginPath(); g.moveTo(6, -62); g.bezierCurveTo(16, -68, 26, -62, 31 + b * 1.5, -50); g.bezierCurveTo(24, -54, 18, -52, 15, -47); g.bezierCurveTo(12, -40, 15, -32, 16, -24); g.lineTo(9, -22); g.bezierCurveTo(4, -36, 6, -50, 6, -62); g.fill();
  g.fillStyle = '#ffc83d'; g.beginPath(); g.moveTo(-15.4, -24); g.lineTo(-13.6, -30); g.quadraticCurveTo(0, -26, 15, -30); g.lineTo(16, -24); g.quadraticCurveTo(0, -19, -15.4, -24); g.fill(); g.fillStyle = '#ff7fb5'; g.save(); g.translate(-3, -39); g.rotate(-.3); rr(g, -4, -4, 8, 8, 1); g.strokeStyle = '#fff'; g.lineWidth = .9; line(g, -5, 0, -2, 0); line(g, 2, 0, 5, 0); line(g, 0, -5, 0, -2); g.restore(); g.fillStyle = '#ffc83d'; circle(g, 32 + b * 1.5, -47, 3.6);
  }
  g.restore();
  // wand arm
  const a = mixN(1.05 + b * .05, 1.95, p.cast) + p.cheer * .9; g.save(); g.translate(-10, -48); g.rotate(a); g.fillStyle = r2; g.beginPath(); g.moveTo(-5, -4); g.lineTo(5, -4); g.lineTo(8, 17); g.lineTo(-8, 17); g.fill(); g.fillStyle = '#ffd0a8'; circle(g, 0, 19, 4.6); g.strokeStyle = '#6a3f1c'; g.lineCap = 'round'; g.lineWidth = 3; line(g, 0, 16, 1, 27, -1, 33, 1, 41); g.fillStyle = '#fff3b0'; circle(g, 1, 42, 3); g.restore();
  g.restore(); const s = Math.sin(a), c = Math.cos(a); return { x: -10 + c - 42 * s, y: -48 + s + 42 * c - hop };
}

/* ================= spells ================= drawn about 2 units tall round 0,0 */
const SHIELD_D = 'M0,-1.08 C.3,-.9 .6,-.86 .9,-.9 C.98,-.2 .84,.62 0,1.12 C-.84,.62 -.98,-.2 -.9,-.9 C-.6,-.86 -.3,-.9 0,-1.08Z';
const SPELLS = {
  shield(g) { fillP(g, '#b8760c', SHIELD_D); g.save(); g.scale(.93, .93); fillP(g, '#ffc83d', SHIELD_D); g.restore(); g.save(); g.scale(.78, .78); g.clip(P2(SHIELD_D)); fillP(g, '#2f7fd0', SHIELD_D); g.fillStyle = '#4fa3ea'; g.fillRect(0, -1.2, 1.2, 1.12); g.fillRect(-1.2, -.08, 1.2, 1.3); g.fillStyle = '#ffd75e'; g.fillRect(-.09, -1.2, .18, 2.5); g.fillRect(-1.1, -.17, 2.2, .18); g.restore(); g.fillStyle = '#b8760c'; circle(g, 0, -.08, .3); g.fillStyle = '#ffe27a'; circle(g, 0, -.1, .25); g.fillStyle = '#ff6b4a'; circle(g, 0, -.1, .13); g.fillStyle = '#fff0b8'; for (const [x, y] of [[-.76, -.74], [.76, -.74], [-.78, -.1], [.78, -.1], [-.52, .55], [.52, .55], [0, -.94], [0, .96]]) circle(g, x, y, .055); },
  sword(g) { g.fillStyle = '#eef4fa'; poly(g, -.15, .4, -.13, -.85, 0, -1.1, .13, -.85, .15, .4); g.fillStyle = '#a9bccd'; poly(g, -.15, .4, -.13, -.85, 0, -1.1, 0, .4); g.fillStyle = '#ffc83d'; rr(g, -.45, .36, .9, .15, .07); g.fillStyle = '#7a4a22'; rr(g, -.08, .5, .16, .42, .05); g.fillStyle = '#ff6b4a'; circle(g, 0, .98, .12); },
  flame(g) { fillP(g, '#ff4a1a', 'M0,1 C-.9,1 -.95,.2 -.5,-.2 C-.45,.1 -.25,.1 -.25,-.15 C-.3,-.6 0,-.8 .1,-1.1 C.2,-.6 .8,-.3 .75,.35 C.72,.8 .4,1 0,1Z'); fillP(g, '#ff9a2a', 'M0,.95 C-.6,.95 -.6,.4 -.3,.15 C-.2,.3 -.1,.2 -.05,0 C0,-.3 .1,-.4 .12,-.55 C.2,-.2 .55,.1 .5,.5 C.45,.85 .3,.95 0,.95Z'); fillP(g, '#ffe27a', 'M0,.9 C-.35,.9 -.3,.5 0,.15 C.3,.5 .35,.9 0,.9Z'); },
  water(g) { fillP(g, '#2f8fd8', 'M0,-1.1 C.15,-.6 .72,-.1 .72,.38 C.72,.8 .4,1.05 0,1.05 C-.4,1.05 -.72,.8 -.72,.38 C-.72,-.1 -.15,-.6 0,-1.1Z'); fillP(g, '#6fc8f5', 'M0,-.8 C.12,-.45 .55,-.05 .55,.38 C.55,.7 .3,.9 0,.9 C.25,.5 .2,-.2 0,-.8Z'); g.fillStyle = '#fff'; ell(g, -.34, .42, .1, .22, .3); },
  lightning(g) { fillP(g, '#f5a623', 'M.34,-1.1 L-.56,.16 L-.08,.14 L-.34,1.12 L.6,-.28 L.12,-.24 L.66,-1.1Z'); fillP(g, '#fff07a', 'M.36,-.98 L-.38,.06 L.06,.04 L-.14,.72 L.42,-.17 L-.02,-.13 L.48,-.98Z'); },
  heart(g) { g.fillStyle = '#d8204f'; heartPath(g, 0, .1, .92); g.fill(); g.fillStyle = '#ff4f7f'; heartPath(g, 0, .08, .78); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; ell(g, -.42, -.4, .2, .13, -.7); },
  star(g) { for (const [r, c] of [[1.1, '#e08a12'], [.94, '#ffd23f']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .46 : r; g.lineTo(q * Math.cos(a), q * Math.sin(a)); } g.closePath(); g.fill(); } g.fillStyle = '#fff6c0'; circle(g, -.12, -.2, .2); },
  bubble(g) { const q = g.createRadialGradient(-.3, -.35, .1, 0, 0, 1); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.6, 'rgba(150,220,255,.3)'); q.addColorStop(.92, 'rgba(200,160,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,.95)'); g.fillStyle = q; circle(g, 0, 0, 1); g.fillStyle = '#fff'; ell(g, -.45, -.5, .24, .12, -.75); circle(g, .5, .5, .07); },
  cloud(g) { for (const [d, c] of [[.12, '#5a6f8a'], [0, '#8fa6bf'], [-.1, '#c9d8e6']]) { g.fillStyle = c; for (const [x, y, r] of [[-.6, 0, .36], [-.2, -.25, .46], [.3, -.18, .42], [.68, .04, .32]]) circle(g, x, y + d, r - (d < 0 ? .1 : 0)); if (d >= 0) rr(g, -.9, d, 1.86, .34, .17); } g.strokeStyle = '#5cc0f5'; g.lineCap = 'round'; g.lineWidth = .09; for (let i = 0; i < 4; i++) line(g, -.55 + i * .38, .56, -.63 + i * .38, .84); },
  umbrella(g) { g.strokeStyle = '#8a5a2b'; g.lineWidth = .1; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -.95); g.lineTo(0, .8); g.arc(.16, .8, .16, Math.PI, 0, true); g.stroke(); const n = 6; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#ff6b4a' : '#fff3dc'; const a = -1.05 + i * 2.1 / n, b = a + 2.1 / n; g.beginPath(); g.moveTo(0, -.95); g.quadraticCurveTo(a * .95, -.8, a, .05); g.quadraticCurveTo((a + b) / 2, -.12, b, .05); g.quadraticCurveTo(b * .95, -.8, 0, -.95); g.fill(); } g.fillStyle = '#ffc83d'; circle(g, 0, -1, .08); },
key(g) { for (const [o, c] of [[.06, '#b8760c'], [0, '#ffc83d']]) { g.strokeStyle = c; g.lineWidth = .2; g.beginPath(); g.arc(0, -.62 + o, .34, 0, 7); g.stroke(); g.fillStyle = c; rr(g, -.1, -.3 + o, .2, 1.3, .06); rr(g, 0, .72 + o, .42, .18, .05); rr(g, 0, .4 + o, .32, .17, .05); } g.fillStyle = '#ff6b4a'; circle(g, 0, -.62, .12); },
  ladder(g) { g.fillStyle = '#8a5a2b'; for (let i = 0; i < 6; i++) rr(g, -.42, -.88 + i * .34, .84, .12, .04); g.fillStyle = '#c98a4b'; rr(g, -.5, -1.1, .15, 2.2, .06); rr(g, .35, -1.1, .15, 2.2, .06); },
  moon(g) { fillP(g, '#e8b83a', 'M.3,-1 C-.5,-1.05 -1,-.5 -1,0 C-1,.55 -.5,1.05 .3,1 C-.2,.7 -.42,.4 -.42,0 C-.42,-.4 -.2,-.7 .3,-1Z'); fillP(g, '#fff0a8', 'M.16,-.92 C-.5,-.92 -.9,-.45 -.9,0 C-.9,.45 -.55,.85 0,.9 C-.4,.6 -.52,.3 -.52,0 C-.52,-.4 -.3,-.7 .16,-.92Z'); g.strokeStyle = '#a87a1c'; g.lineWidth = .05; g.beginPath(); g.arc(-.68, -.08, .1, .3, Math.PI - .3); g.stroke(); },
  sun(g, t) { g.save(); g.rotate((t || 0) * .4); g.fillStyle = '#ff9a2a'; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); poly(g, -.17, -.6, 0, -1.12 - (i % 2) * .1, .17, -.6); } g.restore(); g.fillStyle = '#ffc22e'; circle(g, 0, 0, .66); g.fillStyle = '#ffe27a'; circle(g, .08, -.08, .5); g.fillStyle = '#a8540c'; circle(g, -.18, -.06, .07); circle(g, .22, -.06, .07); g.strokeStyle = '#a8540c'; g.lineWidth = .06; g.lineCap = 'round'; g.beginPath(); g.arc(.02, .06, .24, .3, Math.PI - .3); g.stroke(); },
  snowflake(g) { g.lineCap = 'round'; for (const [c, w] of [['#6fb8ec', .2], ['#eefaff', .1]]) { g.strokeStyle = c; g.lineWidth = w; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); line(g, 0, 0, 0, -1); line(g, -.24, -.86, 0, -.62, .24, -.86); line(g, -.17, -.5, 0, -.34, .17, -.5); g.restore(); } } },
  fish(g) { fillP(g, '#2f8fc4', 'M.5,0 C.7,-.2 .95,-.5 1.08,-.55 C.98,-.2 .98,.2 1.08,.55 C.95,.5 .7,.2 .5,0Z'); fillP(g, '#3fa8dc', 'M.62,0 C.2,-.62 -.6,-.68 -1.05,0 C-.6,.68 .2,.62 .62,0Z'); fillP(g, '#c8f0ff', 'M.4,.18 C0,.55 -.6,.5 -.92,.12 C-.5,.3 0,.32 .4,.18Z'); fillP(g, '#2f8fc4', 'M-.3,-.46 C-.1,-.86 .2,-.8 .36,-.6 L.2,-.36Z'); g.fillStyle = '#fff'; circle(g, -.62, -.12, .15); g.fillStyle = '#12304a'; circle(g, -.65, -.11, .08); g.strokeStyle = 'rgba(20,70,110,.5)'; g.lineWidth = .05; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-.2 + i * .24, 0, .2, -.9, .9); g.stroke(); } },
  flower(g) { g.strokeStyle = '#3f9a4a'; g.lineCap = 'round'; g.lineWidth = .13; g.beginPath(); g.moveTo(0, -.2); g.quadraticCurveTo(.1, .5, 0, 1.1); g.stroke(); fillP(g, '#57b05a', 'M.03,.75 C.2,.3 .55,.3 .7,.36 C.6,.66 .3,.8 .03,.75Z'); fillP(g, '#3f9a4a', 'M.02,.9 C-.15,.5 -.5,.5 -.64,.55 C-.55,.82 -.3,.98 .02,.9Z'); for (const [k, c] of [[1, '#e0457a'], [.8, '#ff8fb4']]) { g.fillStyle = c; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ell(g, Math.cos(a) * .36, -.42 + Math.sin(a) * .36, .29 * k, .2 * k, a); } } g.fillStyle = '#ffc83d'; circle(g, 0, -.42, .21); g.fillStyle = '#ffe69a'; circle(g, .04, -.46, .11); },
  note(g) { for (const [o, c] of [[.05, '#4a2a90'], [0, '#8a5af0']]) { g.fillStyle = c; ell(g, -.46, .72 + o, .3, .22, -.3); ell(g, .5, .56 + o, .3, .22, -.3); g.fillRect(-.27, -.72 + o, .12, 1.42); g.fillRect(.69, -.9 + o, .12, 1.44); poly(g, -.27, -.72 + o, .81, -.94 + o, .81, -.62 + o, -.27, -.4 + o); } g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, -.52, .66, .1, .06, -.3); ell(g, .44, .5, .1, .06, -.3); },
  boat(g) { g.fillStyle = '#6a4226'; rr(g, -.05, -1.05, .1, 1.5, .03); fillP(g, '#fff6ea', 'M.09,-.95 C.5,-.6 .74,-.1 .8,.24 L.09,.24Z'); fillP(g, '#ff6b4a', 'M.09,-.4 C.4,-.36 .6,-.2 .73,0 L.77,.16 L.09,.16Z'); fillP(g, '#f0dcb4', 'M-.09,-.8 C-.4,-.5 -.6,-.1 -.66,.24 L-.09,.24Z'); fillP(g, '#8a5230', 'M-1.02,.38 L1.02,.38 C.9,.8 .7,1 .5,1.02 L-.5,1.02 C-.7,1 -.9,.8 -1.02,.38Z'); fillP(g, '#c07a44', 'M-1.02,.38 L1.02,.38 L.97,.56 L-.97,.56Z'); fillP(g, '#ffc83d', 'M0,-1.05 L.36,-1.14 L0,-1.26Z'); },
  hammer(g) { g.fillStyle = '#8a5230'; rr(g, -.1, -.6, .2, 1.7, .07); g.fillStyle = '#c07a44'; rr(g, 0, -.6, .1, 1.7, .05); g.fillStyle = '#6a7890'; rr(g, -.72, -1.05, 1.44, .56, .1); g.fillStyle = '#a8b6ca'; rr(g, -.72, -1.05, 1.44, .3, .1); g.fillStyle = '#ffc83d'; rr(g, -.17, -1.09, .34, .64, .05); }
};
