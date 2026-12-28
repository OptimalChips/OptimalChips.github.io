// The night circuit: a generated track, a pre-drawn pixel world and one car.
// Driverless mode: standing still, the car scans the cones of the whole track and works out the
// minimum-curvature line. Only then does it launch, and it drives that line from the first metre.
{
const W = 1500, H = 900, N = 1176, GAP = 7, K = N / GAP;
const cv = document.getElementById('world'), c = cv.getContext('2d'), top = document.getElementById('top'), $ = id => document.getElementById(id);
const bg = document.createElement('canvas'); bg.width = W; bg.height = H; const g = bg.getContext('2d');
const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const field = new Float32Array(W * H), idx = new Uint16Array(W * H), windows = [];
let HALF = 15, mid, nor, sol, pace, cones, seed = 0, layout = -1;

const B = [
  { id: 'cashflow', w: 44, h: 92, col: '#2c6fd6', name: ['CashFlow', 'CashFlow'], kind: 'tower' },
  { id: 'racing', w: 92, h: 38, col: '#c8402e', name: ['Rennlinie', 'Racing line'], kind: 'garage' },
  { id: 'lebenslauf', w: 84, h: 50, col: '#d9ddf5', name: ['Lebenslauf', 'CV'], kind: 'hall' },
  { id: 'sprint', w: 62, h: 44, name: ['75-Meter-Sprint', '75 m sprint'], kind: 'board' },
  { id: 'contact', w: 30, h: 74, col: '#8f9bd8', name: ['Kontakt', 'Contact'], kind: 'mast' }
];
const [tower, , , , mast] = B;
const near = (x, y) => { let b = 0, d = 1e9; for (let i = 0; i < N; i++) { const q = (mid[i][0] - x) ** 2 + (mid[i][1] - y) ** 2; if (q < d) { d = q; b = i; } } return [b, Math.sqrt(d)]; };

function placeBuildings(rnd) {
  const done = [];
  for (const b of B) {
    let best = null, score = 1e9;
    for (let t = 0; t < 1500; t++) {
      const x = 110 + rnd() * (W - 220) | 0, y = 150 + rnd() * (H - 200) | 0; let ok = true;
      for (let v = y - b.h - 4; ok && v < y + 14; v += 5) for (let u = x - b.w / 2 - 8; u < x + b.w / 2 + 12; u += 5) if (field[(v | 0) * W + (u | 0)] < HALF + 7) { ok = false; break; }
      if (!ok || done.some(o => Math.abs(o.x - x) < (o.w + b.w) / 2 + 44 && y - b.h - 36 < o.y + 12 && y + 12 > o.y - o.h - 36)) continue;
      // close to the track, and away from the other buildings
      const d = near(x, y)[1], crowd = done.reduce((s, o) => s + Math.max(0, 420 - Math.hypot(o.x - x, o.y - y)), 0), q = Math.max(0, d - 50) * 3 + crowd * .5;
      if (q < score) { score = q; best = [x, y]; }
    }
    if (!best) return false;
    [b.x, b.y] = best; b.at = near(...best)[0]; done.push(b);
  }
  return true;
}

const BOX = { x: 155, y: 145, w: 1190, h: 640 };
// i picks a stored layout, -1 a random one from seed s.
function build(i, s) {
  layout = i; seed = s; const rnd = random(s), t = TRACKS[i]; HALF = t ? Math.max(10, t.half) : 15;
  mid = t ? Track.spline(Track.frame(Track.layout(t), BOX), N) : Track.random(rnd, { ...BOX, half: HALF }, N);
  nor = Track.normals(mid); sol = Track.best(mid, HALF - 4);
  const car = { grip: 190, accel: 75, brake: 130, vmax: 170 }; pace = Track.speeds(sol.line, car);
  cones = Array.from({ length: K }, (_, k) => [-1, 1].map(s => [mid[k * GAP][0] + nor[k * GAP][0] * (HALF + 1) * s, mid[k * GAP][1] + nor[k * GAP][1] * (HALF + 1) * s]));
  field.fill(99);
for (let i = 0; i < N; i++) for (let s = 0; s < 1; s += .34) {
  const q = mid[(i + 1) % N], px = mid[i][0] + (q[0] - mid[i][0]) * s, py = mid[i][1] + (q[1] - mid[i][1]) * s;
  for (let y = Math.max(0, py - 32 | 0); y < Math.min(H, py + 32); y++) for (let x = Math.max(0, px - 32 | 0); x < Math.min(W, px + 32); x++) {
    const d = Math.hypot(x - px, y - py), k = y * W + x; if (d < field[k]) { field[k] = d; idx[k] = i; }
  }
}
  if (!placeBuildings(rnd)) return build(i, s + 1);
{
  const im = g.createImageData(W, H), hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const grass = ['#16305a', '#183663', '#1b3c6b'].map(hex), road = ['#2b3266', '#2e366d', '#333b75'].map(hex), red = hex('#ff5540'), white = hex('#f3f5ff'), edge = hex('#d5dcff'), sand = hex('#3a4a86');
  const bend = pace.v.map(v => v < 118);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, d = field[k], i = idx[k], r = rnd();
    const patch = Math.sin(x * .021) + Math.sin(y * .027 + x * .008) + ((x + y) % 2) * .35;
    let col = grass[patch > .9 ? 2 : patch > -.4 ? 1 : 0]; if (r > .994) col = hex('#2d5c8f');
    if (d < HALF) col = road[r > .93 ? 2 : r > .55 ? 1 : 0];
    if (d >= HALF - 2 && d < HALF) col = edge;
    if (d >= HALF && d < HALF + 4 && bend[i]) col = (i >> 2) % 2 ? red : white;
    else if (d >= HALF && d < HALF + 9 && bend[i] && (x + y) % 2) col = sand;
    im.data.set([...col, 255], k * 4);
  }
  g.putImageData(im, 0, 0);
}
// rubber on the racing line
for (let i = 0; i < N; i++) { const p = sol.line[i], v = nor[i]; g.fillStyle = 'rgba(12,15,40,.42)'; for (const s of [-3, 3]) g.fillRect(p[0] + v[0] * s - 1 | 0, p[1] + v[1] * s - 1 | 0, 3, 3); }
// start line
{ const S = 0, p = mid[S], v = nor[S]; for (let a = -HALF + 2; a < HALF - 2; a++) for (let b = 0; b < 6; b++) { const x = p[0] + v[0] * a + v[1] * b, y = p[1] + v[1] * a - v[0] * b; R(((a + 40 >> 1) + (b >> 1)) % 2 ? '#f3f5ff' : '#141a42', x, y, 1, 1); R(((a + 40 >> 1) + (b >> 1)) % 2 ? '#f3f5ff' : '#141a42', x + .6, y + .6, 1, 1); } }
const free = (x, y, r) => { for (let a = -r; a <= r; a += 6) for (let b = -r; b <= r; b += 6) { const X = x + a | 0, Y = y + b | 0; if (X >= 0 && Y >= 0 && X < W && Y < H && field[Y * W + X] < HALF + 8) return false; } return !B.some(o => Math.abs(o.x - x) < o.w / 2 + 22 && y > o.y - o.h - 12 && y < o.y + 26); };
const things = [];
for (let i = 0; i < 2600 && things.length < 330; i++) { const x = rnd() * W | 0, y = rnd() * H | 0; if (free(x, y, 9)) things.push({ y, x, s: 5 + rnd() * 5 | 0 }); }
const tree = ({ x, y, s }) => {
  R('#0c1a3c', x - s, y - 1, s * 2 + 4, 4); R('#4a3a5e', x - 1, y - 5, 3, 6);
  for (const [r, dy, col] of [[s, 0, '#14506b'], [s - 1, -2, '#1c6b80'], [s - 4, -4, '#3394a0']]) for (let b = -r; b <= r; b++) { const w = Math.sqrt(r * r - b * b) | 0; R(col, x - w + (dy >> 1), y - s - 4 + b + dy, w * 2, 1); }
};
windows.length = 0;
const house = b => {
  const x = b.x - b.w / 2, y = b.y - b.h, w = b.w, h = b.h;
  R('#0c1a3c', x + 5, b.y - 3, w + 6, 8);
  if (b.kind === 'board') {
    R('#39427e', x + 6, b.y - 14, 4, 14); R('#39427e', x + w - 10, b.y - 14, 4, 14); R('#5663ad', x, y, w, h - 12); R('#090d28', x + 3, y + 3, w - 6, h - 18);
    for (let i = 0; i < w; i += 4) R(i / 4 % 2 ? '#f3f5ff' : '#ff5540', x + i, b.y - 14, 4, 3);
    g.font = '20px Jersey, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd98a'; ink(g, '3.163', b.x, y + h / 2 - 5); return;
  }
  if (b.kind === 'mast') {
    R('#39427e', x, b.y - 12, w, 12); R('#5663ad', x, b.y - 14, w, 3); R('#ffd98a', b.x - 3, b.y - 8, 6, 8);
    for (let i = 0; i < h - 14; i++) { const k = (h - 14 - i) / (h - 14) * 9 | 0; R('#b7c1f5', b.x - k, b.y - 14 - i, 1, 1); R('#8f9bd8', b.x + k, b.y - 14 - i, 1, 1); if (i % 9 === 0) R('#8f9bd8', b.x - k, b.y - 14 - i, k * 2, 1); }
    R('#e8ecff', b.x - 13, y + 14, 8, 9); R('#a9b5ee', b.x - 11, y + 16, 4, 5); return;
  }
  const top = b.kind === 'garage' ? 14 : 9, shade = { tower: ['#1d4b9e', '#5fa0f5'], garage: ['#8d2a22', '#ff7a63'], hall: ['#8c96cf', '#f6f8ff'] }[b.kind];
  R(b.col, x, y, w, h); R(shade[1], x, y, w, top); R(shade[0], x, y + top, w, 2); R(shade[0], x + w - 4, y + top, 4, h - top);
  if (b.kind === 'tower') {
    for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) windows.push([x + 4 + i * 6 | 0, y + 16 + j * 7, rnd()]);
    R('#0a1030', x + 15, b.y - 10, 12, 10); R('#5fe0ff', x + 16, b.y - 9, 10, 9);
    R('#8fb9ff', b.x - 1, y - 12, 2, 12);
  } else if (b.kind === 'garage') {
    for (let i = 0; i < 3; i++) { R('#1a1130', x + 6 + i * 28, b.y - 18, 22, 18); R(i === 1 ? '#ffd98a' : '#5b2434', x + 7 + i * 28, b.y - 17, 20, i === 1 ? 17 : 13); }
    R('#ff5540', x + 40, b.y - 7, 12, 5); R('#141a42', x + 41, b.y - 3, 3, 3); R('#141a42', x + 48, b.y - 3, 3, 3);
    for (let i = 0; i < w; i += 4) R(i / 4 % 2 ? '#f3f5ff' : '#141a42', x + i, y + 2, 4, 4);
  } else {
    for (let i = 0; i < w / 2; i++) R('#f6f8ff', x + i, y - i * .28, w - 2 * i, 1);
    for (let i = 0; i < 6; i++) { R('#f6f8ff', x + 5 + i * 14, y + 13, 5, h - 17); R('#8c96cf', x + 9 + i * 14, y + 13, 2, h - 17); }
    R('#ffd98a', b.x - 5, b.y - 20, 9, 18); R('#f6f8ff', x - 3, b.y - 4, w + 6, 4);
  }
};
[...things.map(t => ({ y: t.y, d: () => tree(t) })), ...B.map(b => ({ y: b.y, d: () => house(b) }))].sort((a, b) => a.y - b.y).forEach(o => o.d());
const lamps = []; for (let i = 0; i < N; i += 28) { const s = i % 56 ? 1 : -1, x = mid[i][0] + nor[i][0] * 27 * s, y = mid[i][1] + nor[i][1] * 27 * s; if (x > 8 && y > 20 && x < W - 8 && y < H - 4 && field[(y | 0) * W + (x | 0)] > 22) { R('#8f9bd8', x, y - 13, 1, 13); R('#fff2c4', x - 1, y - 15, 3, 3); lamps.push([x, y - 4]); } }
// lamp pools, dithered so that they stay pixel art
g.fillStyle = 'rgba(255,226,150,.17)';
for (const [x, y] of lamps) for (const r of [28, 19, 10]) for (let b = -r; b <= r; b += 1) for (let a = -r; a <= r; a++) if (a * a + b * b * 2 < r * r && ((a + b) & 1)) g.fillRect(x + a | 0, y + b | 0, 1, 1);

// cones: blue on the left, yellow on the right, orange at the start
cones.forEach((pair, k) => pair.forEach(([x, y], s) => { const col = k === 0 ? '#ff8a3c' : s ? '#ffd23c' : '#4aa3ff'; R('#0c1a3c', x - 1, y + 1, 5, 2); R(col, x - 2, y, 5, 2); R(k ? '#fff' : col, x - 1, y - 2, 3, 2); R(col, x, y - 4, 1, 2); }));
}

// ---- car ----
const spr = document.createElement('canvas'); spr.width = 20; spr.height = 12;
{ const s = spr.getContext('2d'), r = (f, ...a) => { s.fillStyle = f; s.fillRect(...a); };
  r('#0a0d24', 3, 0, 4, 3); r('#0a0d24', 3, 9, 4, 3); r('#0a0d24', 13, 0, 4, 3); r('#0a0d24', 13, 9, 4, 3);
  r('#ff5540', 1, 3, 13, 6); r('#ff8a70', 1, 3, 13, 1); r('#ff5540', 14, 4, 5, 4); r('#f3f5ff', 0, 2, 2, 8); r('#f3f5ff', 18, 1, 2, 10);
  r('#0a0d24', 7, 4, 4, 4); r('#5fe0ff', 8, 5, 2, 2); r('#fff', 14, 5, 3, 2); }
const car = { x: 0, y: 0, a: 0, v: 0, s: 0 }, cam = { x: 0, y: 0, l: 0, t: 0 }, key = {}; let skid = [];
let manual = false, goal = null, iris = null, lap = 0, clean = false, gate = 0, best = null, dv = null, seenAt = null, hover = null, vw = 1, vh = 1, last = '';
// The standing scan: seconds since it began. Cones appear nearest first, then the line bends into shape.
const SCAN = 2.6, PLAN = 1.5, HOLD = .5, READY = SCAN + PLAN + HOLD, scan = { t: 0, dist: [], far: 1 };
const rescan = () => { put(near(car.x, car.y)[0]); scan.t = calm ? READY : 0; scan.dist = cones.map(p => p.map(q => Math.hypot(q[0] - car.x, q[1] - car.y))); scan.far = Math.max(...scan.dist.flat()); };
const sec = v => v.toFixed(1).replace('.', say(',', '.')) + ' s';
const show = () => { $('best').textContent = best ? sec(best) : '–'; $('auto').textContent = dv ? sec(dv) : '≈ ' + sec(pace.time); };
const put = i => { const line = manual ? mid : sol.line; const p = line[i], q = line[(i + 1) % N]; car.x = p[0]; car.y = p[1]; car.a = Math.atan2(q[1] - p[1], q[0] - p[0]); car.v = 0; car.s = i; lap = 0; clean = false; gate = Math.floor(i / N * 4); };
const reset = () => { goal = null; put(near(car.x, car.y)[0]); };
function newTrack(i, s = 11) {
  build(i, s); skid = []; best = dv = null; try { best = layout < 0 ? null : +localStorage[store()] || null; } catch {}
  put((tower.at + N - 40) % N); cam.x = car.x; cam.y = car.y; rescan(); show();
  $('facts').textContent = corners();
}
const store = () => 'best-' + (layout < 0 ? 'x' : TRACKS[layout].id);
const corners = () => Track.corners(mid, .008) + ' ' + say('Kurven', 'corners');
const size = () => { const r = cv.getBoundingClientRect(), z = Math.max(2, Math.round(Math.max(r.width / 480, r.height / 340))); vw = Math.ceil(r.width / z); vh = Math.ceil(r.height / z); cv.width = vw; cv.height = vh;
  const a = top.querySelector('.intro').getBoundingClientRect().bottom - r.top, b = top.querySelector('.hud').getBoundingClientRect().top - r.top; free = [Math.round(a / z) + 6, Math.round((b - a) / z) - 12]; };
let free = [0, 0]; // the strip between the introduction and the read-out on a phone
new ResizeObserver(size).observe(cv); size(); addEventListener('lang', size); document.fonts.ready.then(size);

const setManual = on => { manual = on; goal = null; lift(); stick.classList.remove('tried'); top.classList.toggle('manual', on); $('drive').setAttribute('aria-pressed', on); $('dv').setAttribute('aria-pressed', !on); reset(); if (on) cv.focus({ preventScroll: true }); };
$('drive').onclick = () => setManual(true); $('dv').onclick = () => { setManual(false); rescan(); };
$('reset').onclick = () => { reset(); if (manual) cv.focus({ preventScroll: true }); };
const mark = trackPicker($('tracks'), i => { newTrack(i, 1 + Math.random() * 1e9 | 0); top.classList.remove('pick'); $('more').setAttribute('aria-expanded', false); if (manual) cv.focus({ preventScroll: true }); });
const names = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
// Keys drive only from the canvas, or once driving, so arrow keys still scroll the page elsewhere.
addEventListener('keydown', e => {
  const k = names[e.code], el = document.activeElement, onCanvas = el === cv;
  if (e.ctrlKey || e.metaKey || e.altKey || scrollY > innerHeight * .5 || !(onCanvas || el === document.body || el.closest('#top'))) return;
  if (k && (manual || onCanvas || e.code.startsWith('Key') || k === 'left' || k === 'right')) { if (!manual) setManual(true); key[k] = true; e.preventDefault(); }
  if (e.code === 'KeyR') reset();
  if (e.code === 'Enter' && onCanvas && seenAt) enter(seenAt);
  if (e.code === 'Escape' && manual) setManual(false);
});
addEventListener('keyup', e => { if (names[e.code]) key[names[e.code]] = false; });
addEventListener('blur', () => { for (const k in key) key[k] = false; });
// On a touch screen one finger is a joystick: the car heads where the finger is dragged, and brakes when it lifts.
const stick = $('stick'), pull = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
addEventListener('touchstart', () => document.documentElement.classList.add('touch'), { passive: true, capture: true });
const knob = () => { const l = Math.hypot(pull.dx, pull.dy), f = Math.min(1, 52 / (l || 1)); stick.querySelector('b').style.transform = `translate(${pull.dx * f}px,${pull.dy * f}px)`; };
const lift = () => { pull.id = null; stick.classList.remove('on'); };
stick.addEventListener('touchstart', e => { e.preventDefault(); if (pull.id !== null) return; const t = e.changedTouches[0], r = stick.getBoundingClientRect(); Object.assign(pull, { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0 }); const i = stick.querySelector('i'); i.style.left = t.clientX - r.left + 'px'; i.style.top = t.clientY - r.top + 'px'; stick.classList.add('on', 'tried'); knob(); }, { passive: false });
stick.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === pull.id) { pull.dx = t.clientX - pull.x; pull.dy = t.clientY - pull.y; knob(); } }, { passive: false });
for (const n of ['touchend', 'touchcancel']) stick.addEventListener(n, e => { for (const t of e.changedTouches) if (t.identifier === pull.id) lift(); });
$('more').onclick = () => $('more').setAttribute('aria-expanded', top.classList.toggle('pick'));
// Going into a building: the picture closes around the car, then the page jumps to that section.
function enter(b) { if (iris) return; for (const k in key) key[k] = false; goal = null; if (calm) { reset(); return $(b.id).scrollIntoView(); } iris = { b, t: 0 }; }
const at = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * vw + cam.l, y = (e.clientY - r.top) / r.height * vh + cam.t; return B.find(b => Math.abs(x - b.x) < Math.max(b.w / 2, 40) + 4 && y > b.y - b.h - 28 && y < b.y + 8); };
cv.onpointermove = e => { hover = at(e); cv.style.cursor = hover ? 'pointer' : 'default'; };
cv.onclick = e => { const b = at(e); if (!b) return; if (calm || seenAt === b) return enter(b); setManual(false); goal = b; goal.v = Math.max(190, (b.at - car.s + N) % N * pace.ds[0] / 3); };

function drive(dt) {
  const [i, d] = near(car.x, car.y), off = d > HALF + 4;
  const far = pull.id === null ? 0 : Math.hypot(pull.dx, pull.dy), led = far > 10, vm = off ? 60 : led ? 35 + 75 * Math.min(1, far / 60) : 160, gas = key.up || led && car.v < vm;
  car.v += (gas ? 95 : stick.classList.contains('tried') && !led ? -130 : -45) * dt; if (key.down) car.v -= 170 * dt;
  if (car.v > vm) car.v -= (off ? 260 : 60) * dt;
  car.v = Math.max(key.down ? -28 : 0, Math.min(170, car.v));
  const turn = (key.right ? 1 : 0) - (key.left ? 1 : 0);
  car.a += turn * dt * 3.2 * Math.min(1, Math.abs(car.v) / 45) * Math.sign(car.v || 1) * (1 - car.v / 420);
  if (led) { const d = Math.atan2(pull.dy, pull.dx) - car.a, e = Math.atan2(Math.sin(d), Math.cos(d)); car.a += Math.max(-1, Math.min(1, e * 3)) * dt * 3.6 * Math.max(.5, Math.min(1, car.v / 45)); }
  if (turn && car.v > 115 && !off) { skid.push([car.x - Math.cos(car.a) * 6, car.y - Math.sin(car.a) * 6]); if (skid.length > 260) skid.shift(); }
  const nx = car.x + Math.cos(car.a) * car.v * dt, ny = car.y + Math.sin(car.a) * car.v * dt;
  const wall = B.find(b => Math.abs(nx - b.x) < b.w / 2 + 6 && ny > b.y - 18 && ny < b.y + 7);
  if (wall) return enter(wall);
  if (nx < 8 || ny < 8 || nx > W - 8 || ny > H - 8) car.v *= -.3; else { car.x = nx; car.y = ny; }
  // A lap counts only when the four quarters were passed in order.
  lap += dt; const q = Math.floor(i / N * 4);
  if (q === (gate + 1) % 4 && !off) { gate = q; if (q === 0) { if (clean && (!best || lap < best)) { best = lap; try { if (layout >= 0) localStorage[store()] = best; } catch {} show(); } clean = true; lap = 0; } }
}

function driverless(dt) {
  if (scan.t < READY) { scan.t += dt; return; }
  const line = sol.line;
  let s = Math.floor(car.s), bd = 1e9, bi = s; for (let j = -4; j < 26; j++) { const i = (s + j + N) % N, p = line[i], d = (p[0] - car.x) ** 2 + (p[1] - car.y) ** 2; if (d < bd) { bd = d; bi = i; } }
  if (bi < N * .1 && car.s > N * .9) { if (clean) { dv = dv ? Math.min(dv, lap) : lap; show(); } clean = true; lap = 0; }
  car.s = bi; lap += dt; if (bd > 3600) return reset();
  // Act: pure pursuit steering, and speed from the friction limit.
  const look = 10 + car.v * .08, p = line[(bi + Math.round(look / pace.ds[0])) % N], al = Math.atan2(p[1] - car.y, p[0] - car.x) - car.a;
  car.a += car.v * 2 * Math.sin(al) / look * dt;
  const want = pace.v[(bi + 2) % N]; car.v += Math.max(-150 * dt, Math.min(75 * dt, want - car.v));
  car.x += Math.cos(car.a) * car.v * dt; car.y += Math.sin(car.a) * car.v * dt;
}
// A clicked building: quick ride along the line, then in.
function ride(dt) {
  const i = Math.floor(car.s) % N, p = sol.line[i], q = sol.line[(i + 1) % N], e = Math.min(1, dt * 16);
  car.v += (goal.v - car.v) * Math.min(1, dt * 5); car.s = (car.s + car.v * dt / pace.ds[i]) % N;
  car.x += (p[0] - car.x) * e; car.y += (p[1] - car.y) * e;
  const da = Math.atan2(q[1] - p[1], q[0] - p[0]) - car.a; car.a += Math.atan2(Math.sin(da), Math.cos(da)) * e;
  const gap = (goal.at - car.s + N) % N; if (gap < 6 || gap > N - 8) enter(goal);
}
function sign(b, t) {
  const hot = b === seenAt || b === hover || b === goal, s = b.name[L() === 'de' ? 0 : 1]; c.font = '20px Jersey, monospace';
  const w = Math.ceil(c.measureText(s).width) + 12, x = Math.round(b.x - cam.l - w / 2), y = Math.round(b.y - b.h - cam.t - 26 - (b.kind === 'tower' ? 8 : 0) + (hot ? Math.round(Math.sin(t * 7)) : 0));
  c.fillStyle = hot ? '#fff' : '#090d28'; c.fillRect(x, y + 1, w, 16); c.fillRect(x + 1, y, w - 2, 18); c.fillRect(b.x - cam.l - 2 | 0, y + 18, 4, 2);
  c.fillStyle = hot ? '#090d28' : '#fff'; c.textBaseline = 'middle'; ink(c, s, x + 6, y + 9);
}
// The car's own map, large while it scans.
function scanMap(wide, reach) {
  const w = Math.round(wide ? Math.min(vw * .48, 250) : vw - 16), h = Math.round(wide ? w * .56 : Math.min(w * .7, free[1])), x = wide ? vw - w - 10 : 8, y = wide ? 26 : free[0]; if (h < 40) return;
  const px = mid.map(p => p[0]), py = mid.map(p => p[1]), l = Math.min(...px), r = Math.max(...px), o = Math.min(...py), u = Math.max(...py), k = Math.min((w - 24) / (r - l), (h - 24) / (u - o)), ox = x + (w - (r - l) * k) / 2 - l * k, oy = y + (h - (u - o) * k) / 2 - o * k;
  c.fillStyle = '#5fe0ff'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = '#090d28'; c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (scan.t < SCAN) { c.fillStyle = '#2b3f86'; for (let u = 0; u < 6.283; u += .02) c.fillRect(ox + (car.x + Math.cos(u) * reach) * k | 0, oy + (car.y + Math.sin(u) * reach) * k | 0, 1, 1); }
  const e = Math.max(0, Math.min(1, (scan.t - SCAN) / PLAN)), f = 1 - (1 - e) ** 3;
  if (e > 0) { c.fillStyle = '#5fe0ff'; for (let i = 0; i < N * Math.min(1, e * 2.5); i++) { const q = (i + car.s) % N | 0, a = mid[q], b = sol.line[q]; c.fillRect(ox + (a[0] + (b[0] - a[0]) * f) * k | 0, oy + (a[1] + (b[1] - a[1]) * f) * k | 0, 1, 1); } }
  cones.forEach((p, i) => p.forEach((q, s) => { const d = scan.dist[i][s]; if (d > reach) return; const hot = reach - d < 45 && scan.t < SCAN; c.fillStyle = hot ? '#fff' : i === 0 ? '#ff8a3c' : s ? '#ffd23c' : '#4aa3ff'; const z = hot ? 3 : 2; c.fillRect(ox + q[0] * k - 1 | 0, oy + q[1] * k - 1 | 0, z, z); }));
  c.fillStyle = '#ff5540'; c.fillRect(ox + car.x * k - 2 | 0, oy + car.y * k - 2 | 0, 5, 5); c.restore();
}
function paint(t, dt) {
  const wide = vw > 300, ox = wide ? vw * .14 : 0, oy = vh * (wide ? .17 : .1), dvOn = !manual && !goal, scanning = dvOn && scan.t < READY, reach = Math.min(1, scan.t / SCAN) ** 1.6 * scan.far;
  const lead = wide ? 22 : 14 + Math.abs(car.v) * .3; cam.x += (car.x + Math.cos(car.a) * lead - cam.x) * .09; cam.y += (car.y + Math.sin(car.a) * lead - cam.y) * .09;
  const fit = (v, m, s) => m <= s ? (m - s) / 2 : Math.max(0, Math.min(m - s, v));
  cam.l = Math.round(fit(cam.x - vw / 2 - ox, W, vw)); cam.t = Math.round(fit(cam.y - vh / 2 - oy, H, vh));
  c.imageSmoothingEnabled = false; c.fillStyle = '#16305a'; c.fillRect(0, 0, vw, vh); c.drawImage(bg, -cam.l, -cam.t);
  const X = car.x - cam.l, Y = car.y - cam.t, ca = Math.cos(car.a), sa = Math.sin(car.a);
  c.fillStyle = 'rgba(10,13,36,.55)'; for (const [x, y] of skid) c.fillRect(x - cam.l | 0, y - cam.t | 0, 2, 2);
  for (const [x, y, r] of windows) { c.fillStyle = Math.sin(t * .4 + r * 40) > r * 1.6 - 1 ? '#ffe3a0' : '#173a80'; c.fillRect(x - cam.l, y - cam.t, 3, 4); }
  // the tower's rooftop chart
  for (let i = 0; i < 14; i++) { const h = 3 + 4 * Math.sin(i * .9 + Math.floor(t * 3)) * Math.sin(i * 2.3 + Math.floor(t * 3) * .7) | 0; c.fillStyle = i % 3 ? '#0d2a66' : '#fff'; c.fillRect(tower.x - 20 + i * 3 - cam.l, tower.y - 85 - h - cam.t, 2, h + 1); }
  if (Math.floor(t * 1.5) % 2) { c.fillStyle = '#ff5540'; c.fillRect(mast.x - 2 - cam.l, mast.y - 77 - cam.t, 4, 4); }
  for (let k = 0; k < 2; k++) { const r = (t * 16 + k * 16) % 32; c.fillStyle = `rgba(95,224,255,${.9 - r / 36})`; for (let a = 0; a < 40; a++) { const u = a / 40 * 6.283; if (Math.abs(Math.cos(u)) > .6) c.fillRect(mast.x + Math.cos(u) * r - cam.l | 0, mast.y - 73 + Math.sin(u) * r - cam.t | 0, 1, 1); } }
  if (dvOn) {
    if (scanning) {
      // light pulses from the roof, and a box on every cone they have reached
      for (let k = 0; k < 3; k++) { const r = (t * 150 + k * 70) % 210; if (scan.t < SCAN) { c.fillStyle = `rgba(95,224,255,${.85 - r / 260})`; for (let u = 0; u < 6.283; u += 1.6 / (r + 12)) c.fillRect(X + Math.cos(u) * r | 0, Y + Math.sin(u) * r | 0, 1, 1); } }
      c.fillStyle = '#fff'; cones.forEach((p, k) => p.forEach(([x, y], s) => { if (scan.dist[k][s] > reach) return; const a = x - cam.l - 5 | 0, b = y - cam.t - 7 | 0; if (a < -12 || b < -12 || a > vw || b > vh) return; for (const [u, v, w, h] of [[0, 0, 3, 1], [0, 0, 1, 3], [8, 0, 3, 1], [10, 0, 1, 3], [0, 10, 3, 1], [0, 8, 1, 3], [8, 10, 3, 1], [10, 8, 1, 3]]) c.fillRect(a + u, b + v, w, h); }));
    }
    if (scan.t > SCAN) { c.fillStyle = '#5fe0ff'; const n = Math.min(60, (scan.t - SCAN) / PLAN * 60); for (let j = 5; j < n; j += 2) { const p = sol.line[(car.s + j | 0) % N]; c.fillRect(p[0] - cam.l - 1 | 0, p[1] - cam.t - 1 | 0, 2, 2); } }
  }
  // headlights, dithered
  c.fillStyle = 'rgba(255,240,190,.4)';
  for (let u = 11; u < 58; u += 1) for (let v = -u * .36; v < u * .36; v += 1) { const x = X + ca * u - sa * v | 0, y = Y + sa * u + ca * v | 0; if ((x + cam.l + y + cam.t) % (u > 40 ? 4 : 2) === 0) c.fillRect(x, y, 1, 1); }
  c.save(); c.translate(Math.round(X), Math.round(Y)); c.rotate(Math.round(car.a / (Math.PI / 16)) * Math.PI / 16); c.fillStyle = 'rgba(6,9,30,.5)'; c.fillRect(-9, -4, 20, 11); c.drawImage(spr, -10, -6); c.restore();
  if (!manual) { c.fillStyle = Math.floor(t * 3) % 2 ? '#4aa3ff' : '#ffd23c'; c.fillRect(X - ca * 5 - 1 | 0, Y - sa * 5 - 2 | 0, 3, 3); }
  if (key.down) { c.fillStyle = '#ff2a1a'; c.fillRect(X - ca * 11 - 1 | 0, Y - sa * 11 - 1 | 0, 3, 3); }
  seenAt = manual && B.find(b => Math.hypot(b.x - car.x, b.y - car.y) < 80) || null;
  for (const b of B) sign(b, t);
  if (scanning) scanMap(wide, reach);
  else if (wide) {
    const k = 68 / W, mx = vw - 78, my = 26; c.fillStyle = '#090d28'; c.fillRect(mx - 4, my - 4, 76, 49);
    c.fillStyle = '#8b97ea'; for (let i = 0; i < N; i += 2) c.fillRect(mx + mid[i][0] * k | 0, my + mid[i][1] * k | 0, 1, 1);
    for (const b of B) { c.fillStyle = '#ffd98a'; c.fillRect(mx + b.x * k - 1 | 0, my + b.y * k - 1 | 0, 2, 2); }
    c.fillStyle = '#ff5540'; c.fillRect(mx + car.x * k - 1 | 0, my + car.y * k - 1 | 0, 3, 3);
  }
  if (iris) {
    iris.t += dt; const r = Math.max(0, 1 - iris.t / .45) ** 2 * vw; c.fillStyle = '#090d28';
    for (let y = 0; y < vh; y += 4) { const d = r * r - (y - Y) ** 2, w = d > 0 ? Math.sqrt(d) >> 2 << 2 : 0; if (!w) c.fillRect(0, y, vw, 4); else { c.fillRect(0, y, X - w, 4); c.fillRect(X + w, y, vw, 4); } }
    if (iris.t > .5) { $(iris.b.id).scrollIntoView({ behavior: 'instant' }); iris = null; reset(); }
  }
  const s = sec(lap), m = manual ? say('Du fährst', 'You are driving') : goal ? goal.name[L() === 'de' ? 0 : 1] : !scanning ? say('Fährt die Rennlinie', 'Driving the racing line') : scan.t < SCAN ? say('Steht und scannt, ', 'Standing still, scanning, ') + Math.floor(scan.dist.flat().filter(d => d <= reach).length / K * 50) + ' %' : scan.t < SCAN + PLAN ? say('Berechnet die Rennlinie', 'Working out the racing line') : say('Los', 'Go');
  if (s + m !== last) { last = s + m; $('lap').textContent = s; $('state').textContent = m; }
}
document.fonts.load('20px Jersey').catch(() => {}).finally(() => {
  newTrack(0); mark(0); addEventListener('lang', () => { show(); $('facts').textContent = corners(); });
  loop(cv, (dt, t) => { if (!iris) { if (manual) drive(dt); else if (goal) ride(dt); else if (!calm) driverless(dt); } paint(calm ? 0 : t, dt); });
});
}
