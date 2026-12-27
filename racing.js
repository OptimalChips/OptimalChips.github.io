// ---- Racing line lab ----
{
const cu = document.getElementById('curv'), g = cu.getContext('2d'), cv = document.getElementById('line'), c = cv.getContext('2d'), $ = id => document.getElementById(id), N = 320, M = .32; // metres per unit
const GEN = { cols: 5, rows: 3, cells: 9, gap: 72, x: 56, y: 45, jitter: .2 }, VW = 760, VH = 450;
const fresh = rnd => { let p; for (let t = 0; t < 40; t++) { const q = Track.generate(rnd, GEN); if (!p || Track.corners(Track.spline(q, N), .018) > Track.corners(Track.spline(p, N), .018)) p = q; if (t > 6) break; } return p; };
let pts = fresh(random(29)), z = 1, w = 1, h = 1, sc = 1, ox = 0, oy = 0, mid, sol, pc, pl, left = 0, slow = false, s = 0, drag = -1;
const car = () => ({ grip: +$('grip').value, accel: 7, brake: 13, vmax: 30 });
const metres = l => l.map(p => [p[0] * M, p[1] * M]);
const time = v => v.toFixed(2).replace('.', say(',', '.')) + ' s';
function stats() {
  pc = Track.speeds(metres(mid), car()); pl = Track.speeds(metres(sol.line), car());
  $('tk').textContent = '−' + Math.round((1 - Track.bending(sol.line) / Track.bending(mid)) * 100) + ' %'; strip();
  $('tc').textContent = time(pc.time); $('tr').textContent = time(pl.time); $('tg').textContent = time(pc.time - pl.time);
  $('gripo').textContent = (car().grip / 9.81).toFixed(1).replace('.', say(',', '.')) + ' g'; $('wo').textContent = $('width').value + ' m';
}
function build(watch) { mid = Track.spline(pts, N); const half = Math.max(1, +$('width').value / 2 - .9) / M; slow = watch && !calm; if (slow) { sol = Track.solver(mid, half); left = 1600; } else { sol = Track.best(mid, half, drag >= 0 ? 50 : 260); left = 0; } stats(); }
const fit = () => { const r = cv.getBoundingClientRect(); z = 2; w = cv.width = Math.ceil(r.width / z); h = cv.height = Math.ceil(r.height / z); sc = Math.min(w / VW, h / VH); ox = (w - VW * sc) / 2; oy = (h - VH * sc) / 2; const q = cu.getBoundingClientRect(); cu.width = Math.ceil(q.width / 2); cu.height = Math.ceil(q.height / 2); if (sol) strip(); };
// Curvature along the lap: centre line behind, racing line in front.
function strip() {
  const W = cu.width, H = cu.height, k = l => l.map((_, i) => Math.abs(Track.curvature(l, i))), a = k(mid), b = k(sol.line), top = Math.max(...a) || 1; g.clearRect(0, 0, W, H);
  for (let x = 0; x < W; x++) { const i = Math.floor(x / W * N), p = Math.round(a[i] / top * (H - 14)), q = Math.round(b[i] / top * (H - 14)); g.fillStyle = '#5662ad'; g.fillRect(x, H - p, 1, p); g.fillStyle = '#5fe0ff'; g.fillRect(x, H - q - 2, 1, 2); }
  g.font = '10px Jersey, monospace'; g.textBaseline = 'top'; g.fillStyle = '#b9c3ee'; g.fillRect(4, 3, 6, 6); g.fillStyle = '#5662ad'; g.fillRect(4, 3, 6, 6); g.fillStyle = '#d5dcff'; const s = say('Krümmung der Mittellinie', 'Centre line curvature'); g.fillText(s, 13, 1); const x = 13 + g.measureText(s).width + 10; g.fillStyle = '#5fe0ff'; g.fillRect(x, 5, 6, 2); g.fillStyle = '#d5dcff'; g.fillText(say('der Rennlinie', 'Racing line'), x + 9, 1);
}
const T = p => [ox + p[0] * sc, oy + p[1] * sc];
const dot = (p, r, col) => { const q = T(p); c.fillStyle = col; c.fillRect(Math.round(q[0] - r / 2), Math.round(q[1] - r / 2), r, r); };
function draw(dt) {
  if (left > 0) { sol.step(10); left -= 10; if (left <= 0) sol = Track.best(mid, Math.max(1, +$('width').value / 2 - .9) / M); stats(); }
  c.clearRect(0, 0, w, h);
  const wide = $('width').value / M * sc, road = (l, col) => { c.beginPath(); mid.forEach((p, i) => { const q = T(p); i ? c.lineTo(...q) : c.moveTo(...q); }); c.closePath(); c.lineJoin = 'round'; c.lineWidth = l; c.strokeStyle = col; c.stroke(); };
  road(wide + 5, '#f3f5ff'); c.setLineDash([6, 6]); road(wide + 5, '#ff5540'); c.setLineDash([]); road(wide, '#30386f');
  for (let i = 0; i < N; i += 4) dot(mid[i], 1, '#7d89d6');
  for (let i = 0; i < N; i++) { const a = sol.line[i], b = sol.line[(i + 1) % N], f = Math.max(0, Math.min(1, (pl.v[i] - 9) / 19)), col = f < .33 ? '#ff5540' : f < .66 ? '#f3f5ff' : '#5fe0ff'; for (let k = 0; k < 1; k += .25) dot([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], 2, col); }
  if (!calm) s = (s + pl.v[Math.floor(s)] * dt / pl.ds[Math.floor(s)]) % N;
  const i = Math.floor(s), a = sol.line[i], b = sol.line[(i + 1) % N], f = s % 1; dot([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], 9, '#0a0d24'); dot([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], 7, '#ff5540');
  pts.forEach((p, i) => { dot(p, i === drag ? 9 : 5, '#fff'); dot(p, i === drag ? 5 : 3, i === drag ? '#ff5540' : '#1d49d8'); });
}
const pos = e => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / z - ox) / sc, ((e.clientY - r.top) / z - oy) / sc]; };
const hit = p => { let b = -1, d = (22 / z / sc) ** 2; pts.forEach((q, i) => { const e = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (e < d) { d = e; b = i; } }); return b; };
cv.addEventListener('touchstart', e => { if (drag >= 0 || hit(pos(e.touches[0])) >= 0) e.preventDefault(); }, { passive: false });
cv.onpointerdown = e => { drag = hit(pos(e)); if (drag >= 0) { cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); } };
cv.onpointermove = e => { if (drag < 0) return; const p = pos(e); pts[drag] = [Math.max(10, Math.min(750, p[0])), Math.max(10, Math.min(440, p[1]))]; build(); };
cv.onpointerup = cv.onpointercancel = () => { if (drag < 0) return; drag = -1; build(); cv.classList.remove('drag'); };
$('grip').oninput = stats; $('width').oninput = () => build();
$('slow').onclick = () => build(true);
$('rnd').onclick = () => { pts = fresh(Math.random); s = 0; build(true); };
build(); fit(); new ResizeObserver(fit).observe(cv); addEventListener('lang', stats); loop(cv, draw);
}

// ---- 75 metres against the record ----
{
const cv = document.getElementById('drag'), c = cv.getContext('2d'), gas = document.getElementById('gas'), out = document.getElementById('dres'), REC = 3.163, D = 75;
let u = 0, hold = false, run = null, w = 1, h = 1, best = null; const smoke = [];
const sec = v => v.toFixed(3).replace('.', say(',', '.')) + ' s';
const fit = () => { const r = cv.getBoundingClientRect(); w = cv.width = Math.ceil(r.width / 3); h = cv.height = Math.ceil(r.height / 3); };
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
  c.fillStyle = '#d5dcff'; for (const m of w < 200 ? [0, 75] : [0, 25, 50, 75]) { const s = m + ' m'; c.fillText(s, Math.min(w - 20, X(m) + 28), 0); }
  const rx = run ? run.rx : 0, px = run ? run.x : 0; carAt(X(rx), y1 - 8, '#1d9e8a', '#6fe3cf'); carAt(X(px), y2 - 8, '#ff5540', '#ff8a70');
  c.fillStyle = '#d5dcff'; if (!run) { c.fillText(w < 200 ? 'KA-RaceIng' : 'KA-RaceIng, driverless, ' + sec(REC), X(0) + 38, y1 - 5); c.fillText(say('Du', 'You'), X(0) + 38, y2 - 5); }
  for (const s of smoke) { s.t += dt; c.fillStyle = `rgba(225,231,255,${Math.max(0, .6 - s.t)})`; const q = 2 + s.t * 10 | 0; c.fillRect(X(s.x) + 3 - s.t * 22 | 0, y2 + 1 - s.t * 12 | 0, q, q); } while (smoke.length && smoke[0].t > .6) smoke.shift();
  // throttle bar with the grip window
  const bw = w - 16, id = ideal(run ? run.v : 0), by = h - 22; c.fillStyle = '#d5dcff'; c.fillText(say('Gas', 'Throttle'), 8, by - 12); if (run) { const s = run.done && run.time ? sec(run.time) : sec(run.t).replace(/\d\d s/, ' s'); c.fillText(s, w - 8 - c.measureText(s).width, by - 12); }
  c.fillStyle = '#16234f'; c.fillRect(8, by, bw, 12); c.fillStyle = '#2f9e8a'; c.fillRect(8 + (id - .08) * bw, by, .18 * bw, 12); c.fillStyle = '#ff5540'; c.fillRect(8 + (id + .1) * bw, by, (1 - id - .1) * bw, 12); c.fillStyle = '#fff'; c.fillRect(6 + u * bw, by - 3, 4, 18);
  c.fillStyle = '#04231d'; c.fillText('Grip', 10 + (id - .08) * bw, by + 1);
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
