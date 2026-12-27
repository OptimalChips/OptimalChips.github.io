// ---- Racing line lab, with the GGV diagram of the car that drives it ----
{
let GS = [1, 1];
const $ = id => document.getElementById(id), cv = $('line'), c = cv.getContext('2d'), cu = $('curv'), g = cu.getContext('2d'), gg = $('ggv'), q = gg.getContext('2d'), N = 320, VW = 760, VH = 450, BOX = { x: 40, y: 38, w: 680, h: 374 };
let pts, M = .3, ex = 1, z = 2, w = 1, h = 1, sc = 1, ox = 0, oy = 0, mid, nor, sol, pc, pl, lap = [], bars = null, left = 0, slow = false, s = 0, drag = -1; // M: metres per unit
const metres = l => l.map(p => [p[0] * M, p[1] * M]), G0 = 9.81;
const car = () => ({ grip: +$('grip').value, aero: $('aero').value / 100 * .0018, power: 285, vmax: 33, ellipse: true });
const num = (v, d) => v.toFixed(d).replace('.', say(',', '.')), time = v => num(v, 2) + ' s', half = () => Math.max(.3, $('width').value / 2 - .7) / M;
function load(i, rnd = Math.random) {
  if (i < 0) { pts = Track.fit(Track.random(rnd, { ...BOX, half: 13 }, N), 34); M = 420 / Track.spline(pts, N).length2; $('width').value = 5; }
  else { const t = TRACKS[i], p = Track.frame(Track.layout(t), BOX); pts = Track.fit(p, { fs: 38, kart: 46, f1: 54 }[t.kind]); M = 1 / p.scale; $('width').value = t.w; }
  s = 0; build(true);
}
function stats() {
  pc = Track.speeds(metres(mid), car()); pl = Track.speeds(metres(sol.line), car());
  lap = pl.v.map((v, i) => [pl.ay[i] / G0, pl.ax[i] / G0, v]);
  $('tk').textContent = '−' + Math.round((1 - Track.bending(sol.line) / Track.bending(mid)) * 100) + ' %';
  $('tc').textContent = time(pc.time); $('tr').textContent = time(pl.time); $('tg').textContent = time(pc.time - pl.time);
  $('gripo').textContent = num(car().grip / G0, 1) + ' g'; $('wo').textContent = num(+$('width').value, 1) + ' m'; $('aeroo').textContent = $('aero').value + ' %'; strip();
}
function build(watch) {
  mid = Track.spline(pts, N); nor = Track.normals(mid); slow = watch && !calm; ex = Math.max(1, 13 * M / $('width').value);
  if (slow) { sol = Track.solver(mid, half()); left = 1600; } else { sol = Track.best(mid, half(), drag >= 0 ? 50 : 260); left = 0; } stats();
}
const fit = () => { const r = cv.getBoundingClientRect(); w = cv.width = Math.ceil(r.width / z); h = cv.height = Math.ceil(r.height / z); sc = Math.min(w / VW, h / VH); ox = (w - VW * sc) / 2; oy = (h - VH * sc) / 2; const b = cu.getBoundingClientRect(); cu.width = Math.ceil(b.width / 2); cu.height = Math.ceil(b.height / 2); GS = sharp(gg, 2); if (sol) strip(); };
// Curvature along the lap: solid for the centre line, a bright line for the racing line.
function strip() {
  const W = cu.width, H = cu.height, k = l => l.map((_, i) => Math.abs(Track.curvature(l, i))), a = k(mid), b = k(sol.line), top = Math.max(...a, ...b) || 1, Y = v => Math.round(v / top * (H - 6));
  bars = document.createElement('canvas'); bars.width = W; bars.height = H; const d = bars.getContext('2d'); let last = Y(b[0]);
  for (let x = 0; x < W; x++) { const i = Math.floor(x / W * N), p = Y(a[i]), r = Y(b[i]); d.fillStyle = '#6a77c9'; d.fillRect(x, H - p, 1, p); d.fillStyle = '#ffd23c'; d.fillRect(x, H - Math.max(r, last) - 2, 1, Math.abs(r - last) + 2); last = r; }
}
const T = p => [ox + p[0] * sc, oy + p[1] * sc];
const dot = (p, r, col) => { const a = T(p); c.fillStyle = col; c.fillRect(Math.round(a[0] - r / 2), Math.round(a[1] - r / 2), r, r); };
// Big circuits are thousands of metres long, so the road, and the line's offset in it, are drawn wider than to scale.
const at = f => { const i = Math.floor(f) % N, j = (i + 1) % N, t = f % 1, e = k => [mid[k][0] + nor[k][0] * sol.off[k] * ex, mid[k][1] + nor[k][1] * sol.off[k] * ex], a = e(i), b = e(j); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
function draw(dt) {
  if (left > 0) { sol.step(10); left -= 10; if (left <= 0) sol = Track.best(mid, half()); stats(); }
  c.clearRect(0, 0, w, h);
  const wide = $('width').value / M * ex * sc, road = (l, col) => { c.beginPath(); mid.forEach((p, i) => { const a = T(p); i ? c.lineTo(...a) : c.moveTo(...a); }); c.closePath(); c.lineJoin = 'round'; c.lineWidth = l; c.strokeStyle = col; c.stroke(); };
  road(wide + 5, '#f3f5ff'); c.setLineDash([6, 6]); road(wide + 5, '#ff5540'); c.setLineDash([]); road(wide, '#30386f');
  for (let i = 0; i < N; i += 4) dot(mid[i], 1, '#7d89d6');
  const lo = Math.min(...pl.v), hi = Math.max(...pl.v);
  for (let i = 0; i < N; i++) { const f = (pl.v[i] - lo) / (hi - lo || 1), col = f < .33 ? '#ff5540' : f < .66 ? '#f3f5ff' : '#5fe0ff'; for (let k = 0; k < 1; k += .25) dot(at(i + k), 2, col); }
  if (!calm) s = (s + pl.v[Math.floor(s)] * dt / pl.ds[Math.floor(s)]) % N;
  dot(at(s), 9, '#0a0d24'); dot(at(s), 7, '#ff5540');
  pts.forEach((p, i) => { dot(p, i === drag ? 9 : 5, '#fff'); dot(p, i === drag ? 5 : 3, i === drag ? '#ff5540' : '#1d49d8'); });
  g.clearRect(0, 0, cu.width, cu.height); g.drawImage(bars, 0, 0); g.fillStyle = '#ff5540'; g.fillRect(Math.round(s / N * cu.width) - 1, 0, 3, cu.height);
  ggv(dt);
}
// ---- GGV: sideways g, forwards and backwards g, and speed as the height ----
let yaw = .7, spin = 0, grab = null;
const RINGS = [4, 8, 12, 16, 20, 24, 28, 32], SHADE = ['#3b4590', '#4559ab', '#4a6fc4', '#4c86d9', '#4e9ee8', '#53b6f2', '#59cbf9', '#7be4ff'];
function ggv(dt) {
  const [W, H] = GS, C = pl.car; if (!calm && !grab) yaw += dt * .25;
  const top = Math.max(C.lim(32) / G0, 1), k = Math.min(W * .42, H * .62) / top, up = (H - 56 - k * top * .72) / 33, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const P = (x, y, v) => { const a = x * cy - y * sy, b = x * sy + y * cy; return [W / 2 + a * k, H - 26 - k * top * .36 - b * k * .36 - v * up, b]; };
  const px = (p, r, col) => { q.fillStyle = col; q.fillRect(Math.round(p[0] - r / 2), Math.round(p[1] - r / 2), r, r); };
  const ring = (v, a) => { const x = Math.cos(a), y = Math.sin(a), e = C.lim(v) / G0; return P(x * e, y * (y > 0 ? C.gas(v) / G0 : C.stop(v) / G0), v); };
  q.clearRect(0, 0, W, H); q.font = '20px Jersey, monospace'; q.textBaseline = 'middle';
  // floor cross with one mark per g
  for (let a = -top; a <= top; a += .04) { px(P(a, 0, 0), 1, '#5662ad'); px(P(0, a, 0), 1, '#5662ad'); } for (let a = 1; a < top; a++) for (const e of [[a, 0], [-a, 0], [0, a], [0, -a]]) px(P(...e, 0), 3, '#8b97ea');
  for (const back of [true, false]) RINGS.forEach((v, i) => { for (let a = 0; a < 6.283; a += .022) { const p = ring(v, a); if (p[2] > 0 === back) px(p, 1, SHADE[i]); } });
  for (let a = 0; a < 6.283; a += Math.PI / 8) for (let v = 4; v < 32; v += .5) { const p = ring(v, a); if (p[2] <= 0) px(p, 1, '#3b4a9a'); }
  for (const l of lap) px(P(...l), 2, '#ffd23c');
  const i = Math.floor(s), n = lap[i], p = P(...n), f = P(n[0], n[1], 0); for (let y = p[1]; y < f[1]; y += 3) px([p[0], y], 1, '#ff5540'); px(p, 9, '#0a0d24'); px(p, 7, '#ff5540');
  q.fillStyle = '#eef2ff'; q.textAlign = 'center'; for (const [x, y, t] of [[top * 1.25, 0, say('rechts', 'right')], [-top * 1.25, 0, say('links', 'left')], [0, top * 1.2, say('Gas', 'gas')], [0, -top * 1.25, say('Bremse', 'brake')]]) { const a = P(x, y, 0); q.fillStyle = '#eef2ff'; ink(q, t, Math.max(30, Math.min(W - 30, a[0])), Math.min(H - 10, a[1] + 6)); } q.textAlign = 'left';
  $('gy').textContent = num(Math.abs(n[0]), 1) + ' g'; $('gx').textContent = (n[1] >= 0 ? '+' : '−') + num(Math.abs(n[1]), 1) + ' g'; $('gv').textContent = Math.round(n[2] * 3.6) + ' km/h';
}
gg.onpointerdown = e => { try { gg.setPointerCapture(e.pointerId); } catch {} grab = [e.clientX, yaw]; }; gg.onpointermove = e => { if (grab) yaw = grab[1] - (e.clientX - grab[0]) * .012; }; gg.onpointerup = gg.onpointercancel = () => { grab = null; };

const pos = e => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / z - ox) / sc, ((e.clientY - r.top) / z - oy) / sc]; };
const hit = p => { let b = -1, d = (18 / z / sc) ** 2; pts.forEach((a, i) => { const e = (a[0] - p[0]) ** 2 + (a[1] - p[1]) ** 2; if (e < d) { d = e; b = i; } }); return b; };
cv.addEventListener('touchstart', e => { if (drag >= 0 || hit(pos(e.touches[0])) >= 0) e.preventDefault(); }, { passive: false });
cv.onpointerdown = e => { drag = hit(pos(e)); if (drag >= 0) { cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); } };
cv.onpointermove = e => { if (drag < 0) return; const p = pos(e); pts[drag] = [Math.max(10, Math.min(750, p[0])), Math.max(10, Math.min(440, p[1]))]; build(); };
cv.onpointerup = cv.onpointercancel = () => { if (drag < 0) return; drag = -1; build(); cv.classList.remove('drag'); };
$('grip').oninput = $('aero').oninput = stats; $('width').oninput = () => build();
$('slow').onclick = () => build(true);
const mark = trackPicker($('tracks2'), i => load(i)), START = TRACKS.findIndex(t => t.id === 'liedolsheim');
load(START); mark(START); fit(); new ResizeObserver(fit).observe(cv); addEventListener('lang', stats); document.fonts.load('20px Jersey').catch(() => {}).finally(() => { INK.clear(); loop(cv.parentNode.parentNode.parentNode, draw); });
}

// ---- 75 metres against the record ----
{
const cv = document.getElementById('drag'), c = cv.getContext('2d'), gas = document.getElementById('gas'), out = document.getElementById('dres'), REC = 3.163, D = 75;
let u = 0, hold = false, run = null, w = 1, h = 1, best = null; const smoke = [];
const sec = v => v.toFixed(3).replace('.', say(',', '.')) + ' s';
const fit = () => { [w, h] = sharp(cv, 3); };
// Tyres give the most just below the limit; the limit moves as the car gains speed.
const ideal = v => .72 + .12 * Math.sin(v * .16), force = (u, v) => { const e = u - ideal(v); return e > .1 ? Math.max(.35, 1 - (e - .1) * 2.6) : e < -.08 ? Math.max(0, (u + .08) / ideal(v)) : 1; };
const press = e => { e.preventDefault(); if (hold || run?.done && performance.now() - run.end < 900) return; hold = true; if (!run || run.done) { run = { t: 0, x: 0, v: 0, rx: 0 }; u = .45; out.textContent = ''; } }, lift = () => { hold = false; };
gas.addEventListener('pointerdown', e => { try { gas.setPointerCapture(e.pointerId); } catch {} press(e); }); for (const n of ['pointerup', 'pointercancel', 'blur']) gas.addEventListener(n, lift);
gas.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') press(e); }); gas.addEventListener('keyup', lift); gas.addEventListener('contextmenu', e => e.preventDefault());
function step(dt) {
  if (!run || run.done) { u = Math.max(0, u - dt * 2); return; }
  u = Math.max(0, Math.min(1, u + (hold ? 1.25 : -1.7) * dt));
  run.v += 16.6 * force(u, run.v) * dt; const x0 = run.x, t0 = run.t; run.x += run.v * dt; run.t += dt; run.rx = Math.min(D, D * (run.t / REC) ** 2);
  if (u > ideal(run.v) + .1) smoke.push({ x: run.x, t: 0 });
  if (run.x >= D || run.t > 12) { const t = t0 + dt * (D - x0) / (run.x - x0); run.done = true; run.end = performance.now(); run.time = t; run.x = D; run.rx = Math.max(run.rx, D * Math.min(1, (t / REC) ** 2)); if (run.t > 12) return out.textContent = say('Gas geben! Halt die Taste.', 'Give it some throttle: hold the button.'); best = best ? Math.min(best, t) : t; const g = t - REC;
    out.textContent = sec(t) + (g <= 0 ? say('. Schneller als der Rekord! KA-RaceIng sucht immer Leute.', '. Faster than the record! KA-RaceIng is always looking for people.') : say(', ', ', ') + sec(g) + say(' hinter dem Rekord. Deine beste: ', ' behind the record. Your best: ') + sec(best) + '.'); }
}
const carAt = (x, y, col, light) => { const r = (f, a, b, m, n) => { c.fillStyle = f; c.fillRect(Math.round(x) + a, y + b, m, n); }; r('rgba(5,8,28,.5)', 0, 9, 30, 2); r('#f3f5ff', 0, -3, 2, 8); r('#f3f5ff', 0, -3, 6, 2); r(col, 2, 3, 20, 5); r(light, 2, 3, 20, 1); r(col, 21, 5, 8, 3); r('#f3f5ff', 27, 7, 4, 1); r('#0a0d24', 11, 0, 4, 3); r('#5fe0ff', 13, 0, 2, 2); for (const q of [4, 21]) { r('#0a0d24', q, 5, 6, 6); r('#8b97ea', q + 2, 7, 2, 2); } };
loop(cv, dt => {
  for (let i = 0; i < 3; i++) step(dt / 3); c.clearRect(0, 0, w, h); c.font = '10px Jersey, monospace'; c.textBaseline = 'top';
  const L0 = 8, len = w - L0 - 44, X = m => L0 + m / D * len, y1 = 34, y2 = 66, road = h - 40;
  c.fillStyle = '#30386f'; c.fillRect(0, 18, w, road - 18); c.fillStyle = '#f3f5ff'; c.fillRect(0, 17, w, 1); c.fillRect(0, road, w, 1); for (let x = 0; x < w; x += 12) c.fillRect(x, 51, 6, 1);
  for (let m = 0; m <= D; m += w < 200 ? 15 : 5) for (const y of [14, road + 1]) { const x = X(m) + 31 | 0; c.fillStyle = m === 0 || m === D ? '#ff8a3c' : y < 20 ? '#4aa3ff' : '#ffd23c'; c.fillRect(x, y, 5, 2); c.fillRect(x + 2, y - 3, 1, 3); c.fillRect(x + 1, y - 1, 3, 1); }
  for (let y = 18; y < road; y += 3) for (let k = 0; k < 2; k++) { c.fillStyle = (y / 3 + k) % 2 ? '#f3f5ff' : '#0a0d24'; c.fillRect(X(D) + 31 + k * 3 | 0, y, 3, 3); }
  c.fillStyle = '#d5dcff'; for (const m of w < 200 ? [0, 75] : [0, 25, 50, 75]) { const s = m + ' m'; ink(c, s, Math.min(w - 20, X(m) + 28), 0); }
  const rx = run ? run.rx : 0, px = run ? run.x : 0; carAt(X(rx), y1 - 8, '#1d9e8a', '#6fe3cf'); carAt(X(px), y2 - 8, '#ff5540', '#ff8a70');
  c.fillStyle = '#d5dcff'; if (!run) { ink(c, w < 200 ? 'KA-RaceIng' : 'KA-RaceIng, driverless, ' + sec(REC), X(0) + 38, y1 - 5); ink(c, say('Du', 'You'), X(0) + 38, y2 - 5); }
  for (const s of smoke) { s.t += dt; c.fillStyle = `rgba(225,231,255,${Math.max(0, .6 - s.t)})`; const q = 2 + s.t * 10 | 0; c.fillRect(X(s.x) + 3 - s.t * 22 | 0, y2 + 1 - s.t * 12 | 0, q, q); } while (smoke.length && smoke[0].t > .6) smoke.shift();
  // throttle bar with the grip window
  const bw = w - 16, id = ideal(run ? run.v : 0), by = h - 22; c.fillStyle = '#d5dcff'; ink(c, say('Gas', 'Throttle'), 8, by - 12); if (run) { const s = run.done && run.time ? sec(run.time) : sec(run.t).replace(/\d\d s/, ' s'); ink(c, s, w - 8 - c.measureText(s).width, by - 12); }
  c.fillStyle = '#16234f'; c.fillRect(8, by, bw, 12); c.fillStyle = '#2f9e8a'; c.fillRect(8 + (id - .08) * bw, by, .18 * bw, 12); c.fillStyle = '#ff5540'; c.fillRect(8 + (id + .1) * bw, by, (1 - id - .1) * bw, 12); c.fillStyle = '#fff'; c.fillRect(6 + u * bw, by - 3, 4, 18);
  c.fillStyle = '#04231d'; ink(c, 'Grip', 10 + (id - .08) * bw, by + 1);
});
fit(); new ResizeObserver(fit).observe(cv);
}

// ---- Sunrise over the skyline behind the contact links ----
{
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], cv = document.getElementById('dawn'), c = cv.getContext('2d');
const draw = () => {
  const r = cv.getBoundingClientRect(), z = 4, w = cv.width = Math.ceil(r.width / z), h = cv.height = Math.ceil(r.height / z), sky = ['#dde7ff', '#ecdff6', '#ffd3cf', '#ffbd9e', '#ffa777'];
  for (let y = 0; y < h; y++) { const f = y / h * (sky.length - 1), i = f | 0; c.fillStyle = sky[i]; c.fillRect(0, y, w, 1); c.fillStyle = sky[Math.min(sky.length - 1, i + 1)]; const d = f - i; for (let x = 0; x < w; x++) if (BAYER[(y & 3) * 4 + (x & 3)] / 16 < d) c.fillRect(x, y, 1, 1); }
  const sx = w * .72 | 0, sy = h * .78 | 0; c.fillStyle = '#fff3d6'; for (let b = -34; b <= 34; b++) { const k = Math.sqrt(1156 - b * b) | 0; c.fillRect(sx - k, sy + b, k * 2, 1); }
  let s = 11; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const [col, lo, hi, win] of [['#c784a0', .16, .4], ['#6d4f92', .1, .3], ['#252c58', .05, .2, 1]]) for (let x = 0; x < w;) { const bw = 7 + R() * 16 | 0, bh = h * (lo + R() * (hi - lo)) | 0; c.fillStyle = col; c.fillRect(x, h - bh, bw, bh); if (win) { for (let a = x + 2; a < x + bw - 2; a += 3) for (let b = h - bh + 3; b < h - 2; b += 4) if (R() > .6) { c.fillStyle = '#ffd98a'; c.fillRect(a, b, 1, 2); } } x += bw; }
};
new ResizeObserver(draw).observe(cv);
}
