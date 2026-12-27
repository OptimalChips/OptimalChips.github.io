// A neural network learns to drive: 60 cars, no training data, only selection and mutation.
const Learn = (() => {
  const W = 760, H = 450, BOX = { x: 44, y: 44, w: 672, h: 362 }, N = 320, POP = 60, DT = 1 / 30;
  const IN = 8, HID = 8, OUT = 2, SIZE = (IN + 1) * HID + (HID + 1) * OUT, ANGLES = [-1.4, -.8, -.35, 0, .35, .8, 1.4], SEE = 170, VMAX = 250, LIMIT = 30;
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const fresh = r => Float64Array.from({ length: SIZE }, () => gauss(r) * .8);

  // Outputs steering and throttle, both from -1 to 1. `off` holds the hidden neurons that are switched off.
  function think(g, x, hid, out, off) {
    let k = 0;
    for (let j = 0; j < HID; j++) { let a = g[k++]; for (let i = 0; i < IN; i++) a += g[k++] * x[i]; hid[j] = off && off.has(j) ? 0 : Math.tanh(a); }
    for (let j = 0; j < OUT; j++) { let a = g[k++]; for (let i = 0; i < HID; i++) a += g[k++] * hid[i]; out[j] = Math.tanh(a); }
  }
  // The road, plus a map of which pixels belong to it so that the distance sensors are cheap.
  function road(shape) {
    const p = Track.frame(shape, BOX).map(q => [q[0], q[1]]), mid = Track.resample(p, N), gap = Track.gap(mid, 150), half = Math.max(7, Math.min(17, gap / 2 - 3)), on = new Uint8Array(W * H);
    for (const q of Track.resample(p, N * 4)) for (let y = Math.max(0, Math.ceil(q[1] - half)); y <= Math.min(H - 1, q[1] + half); y++) { const d = Math.sqrt(Math.max(0, half * half - (y - q[1]) ** 2)); for (let x = Math.max(0, Math.ceil(q[0] - d)); x <= Math.min(W - 1, q[0] + d); x++) on[y * W + x] = 1; }
    return { mid, half, on };
  }
  const open = (R, x, y) => x >= 0 && y >= 0 && x < W && y < H && R.on[(y | 0) * W + (x | 0)] === 1;
  function start(R, g, i = 0) {
    const a = R.mid[i], b = R.mid[(i + 1) % N];
    return { g, x: a[0], y: a[1], th: Math.atan2(b[1] - a[1], b[0] - a[0]), v: 0, i, dist: 0, far: 0, idle: 0, t: 0, lap: 0, alive: true, in: new Float64Array(IN), hid: new Float64Array(HID), out: new Float64Array(OUT), ray: new Float64Array(ANGLES.length) };
  }
  function drive(R, c, off) {
    if (!c.alive) return;
    ANGLES.forEach((a, k) => { const dx = Math.cos(c.th + a), dy = Math.sin(c.th + a); let d = 3; while (d < SEE && open(R, c.x + dx * d, c.y + dy * d)) d += 3; c.ray[k] = d; c.in[k] = d / SEE * 2 - .6; });
    c.in[7] = c.v / VMAX * 2 - 1; think(c.g, c.in, c.hid, c.out, off);
    // Tyres limit how sharply the car can turn at speed, so arriving too fast means running wide.
    c.v = Math.max(8, Math.min(VMAX, c.v + (c.out[1] > 0 ? c.out[1] * 90 : c.out[1] * 190) * DT));
    c.th += c.out[0] * Math.min(c.v / 13, 300 / c.v) * DT; c.x += Math.cos(c.th) * c.v * DT; c.y += Math.sin(c.th) * c.v * DT; c.t += DT;
    let best = 1e9, at = 0; for (let j = -6; j <= 12; j++) { const m = R.mid[(c.i + j + N) % N], d = (m[0] - c.x) ** 2 + (m[1] - c.y) ** 2; if (d < best) { best = d; at = j; } }
    c.i = (c.i + at + N) % N; c.dist += at; if (c.dist > c.far) { c.far = c.dist; c.idle = 0; } else c.idle += DT;
    if (c.far >= N) { c.lap = c.t; c.alive = false; } else if (!open(R, c.x, c.y) || c.idle > 1.5 || c.far < (c.t - 4) * N / LIMIT) c.alive = false;
  }
  // Distance first. Once a car gets round, only the lap time counts.
  const score = c => c.lap ? 2 + 10 / c.lap : c.far / N;
  // The best six survive unchanged, the rest are their mixed and mutated children.
  function breed(cars, r) {
    const top = [...cars].sort((a, b) => score(b) - score(a)).slice(0, 6).map(c => c.g), out = top.map(g => g.slice());
    while (out.length < POP) {
      const a = top[r() * r() * 6 | 0], b = top[r() * 6 | 0], mix = r() < .4, size = .04 + .5 * r() ** 3, rate = .08 + .5 * r();
      out.push(a.map((v, i) => (mix && r() < .5 ? b[i] : v) + (r() < rate ? gauss(r) * size : 0)));
    }
    return out;
  }
  return { W, H, N, POP, DT, IN, HID, OUT, ANGLES, fresh, think, road, start, drive, score, breed };
})();

{
const $ = id => document.getElementById(id), cv = $('school'), c = cv.getContext('2d'), nv = $('brain'), b = nv.getContext('2d'), hv = $('gens'), h = hv.getContext('2d'), Q = Learn;
const rnd = Math.random, SPEED = [0, 1, 5, Infinity], off = new Set(), num = (v, d) => v.toFixed(d).replace('.', say(',', '.'));
let roads = null, R, pic = null, genes, cars, gen, best, log, speed = calm ? 0 : 2, due = 0, S = [1, 1], B = [1, 1], sc = 1, ox = 0, oy = 0, nodes = [], mark, cur = 0;

const reset = () => { genes = Array.from({ length: Q.POP }, () => Q.fresh(rnd)); gen = 1; best = null; log = []; ticks(null); line(); };
// Each generation starts from another point of the lap, so that the network learns to drive and not to repeat one corner.
const line = () => { const at = (rnd() * 8 | 0) * Q.N / 8; cars = genes.map(g => Q.start(R, g, at)); stats(); };
const ahead = () => cars.reduce((a, x) => (x.alive === a.alive ? Q.score(x) > Q.score(a) : x.alive) ? x : a);
// Can this network get round each of the other circuits, which it may never have seen?
function ticks(g) {
  let n = 0;
  [...$('tracks3').children].forEach((el, i) => { if (!i) return; let ok = false; if (g) { const x = Q.start(roads[i - 1], g); while (x.alive) Q.drive(roads[i - 1], x, off); ok = x.lap > 0; } el.classList.toggle('ok', ok); n += ok; });
  $('gall').textContent = n + ' / ' + TRACKS.length;
}
function next() {
  const top = cars.reduce((a, x) => Q.score(x) > Q.score(a) ? x : a);
  log.push([Math.min(1, top.far / Q.N), cars.reduce((a, x) => a + Math.min(1, x.far / Q.N), 0) / Q.POP]); if (top.lap && (!best || top.lap < best)) best = top.lap;
  ticks(top.g); genes = Q.breed(cars, rnd); gen++; line(); chart();
}
function stats() { $('ggen').textContent = gen; $('gbest').textContent = best ? num(best, 1) + ' s' : '–'; }
function pick(i) {
  let p; if (i < 0) p = Track.random(rnd, { x: 44, y: 44, w: 672, h: 362, half: 15 }, Q.N); cur = i;
  R = i < 0 ? Q.road(p) : roads[i]; best = null; pic = null; if (genes) line();
}

function paint() {
  const [w, hh] = S; if (!pic) {
    pic = document.createElement('canvas'); pic.width = w; pic.height = hh; const d = pic.getContext('2d');
    const road = (l, col) => { d.beginPath(); R.mid.forEach((p, i) => d[i ? 'lineTo' : 'moveTo'](ox + p[0] * sc, oy + p[1] * sc)); d.closePath(); d.lineJoin = 'round'; d.lineWidth = l; d.strokeStyle = col; d.stroke(); };
    road(R.half * 2 * sc + 5, '#f3f5ff'); d.setLineDash([6, 6]); road(R.half * 2 * sc + 5, '#ff5540'); d.setLineDash([]); road(R.half * 2 * sc, '#30386f');
  }
  c.clearRect(0, 0, w, hh); c.imageSmoothingEnabled = false; c.drawImage(pic, 0, 0);
  const px = (x, y, r, col) => { c.fillStyle = col; c.fillRect(Math.round(ox + x * sc - r / 2), Math.round(oy + y * sc - r / 2), r, r); }, lead = ahead();
  for (const x of cars) if (!x.alive && !x.lap) px(x.x, x.y, 2, '#8b97ea');
  for (const x of cars) if (x.alive && x !== lead) { px(x.x, x.y, 5, '#0a0d24'); px(x.x, x.y, 3, '#ffd23c'); }
  if (lead.alive) Q.ANGLES.forEach((a, k) => { for (let d = 12; d < lead.ray[k]; d += 8) px(lead.x + Math.cos(lead.th + a) * d, lead.y + Math.sin(lead.th + a) * d, 1, '#5fe0ff'); px(lead.x + Math.cos(lead.th + a) * lead.ray[k], lead.y + Math.sin(lead.th + a) * lead.ray[k], 3, '#5fe0ff'); });
  px(lead.x, lead.y, 9, '#0a0d24'); px(lead.x, lead.y, 7, '#ff5540'); net(lead);
}
// The network of the car in front: line colour is the sign of a weight, brightness its size, squares show the signal.
function net(x) {
  const [w, hh] = B, col = [w * .26, w * .52, w * .75], at = (l, i, n) => [Math.round(col[l]), Math.round(14 + (i + .5) * (hh - 28) / n)], g = x.g; b.clearRect(0, 0, w, hh);
  const wire = (p, q, v, live) => { const m = Math.min(1, Math.abs(v) / 2) * live; if (m < .06) return; b.globalAlpha = Math.min(1, m); b.strokeStyle = v > 0 ? '#5fe0ff' : '#ff5540'; b.lineWidth = 1; b.beginPath(); b.moveTo(...p); b.lineTo(...q); b.stroke(); };
  let k = 0; for (let j = 0; j < Q.HID; j++) { k++; for (let i = 0; i < Q.IN; i++) wire(at(0, i, Q.IN), at(1, j, Q.HID), g[k++], off.has(j) ? 0 : .25 + .75 * Math.abs(x.in[i])); }
  for (let j = 0; j < Q.OUT; j++) { k++; for (let i = 0; i < Q.HID; i++) wire(at(1, i, Q.HID), at(2, j, Q.OUT), g[k++], off.has(i) ? 0 : .25 + .75 * Math.abs(x.hid[i])); }
  b.globalAlpha = 1; b.font = '600 7px Instrument, sans-serif'; b.textBaseline = 'middle';
  const node = (p, v, r) => { b.fillStyle = '#eef2ff'; b.fillRect(p[0] - r / 2, p[1] - r / 2, r, r); b.fillStyle = '#090d28'; b.fillRect(p[0] - r / 2 + 1, p[1] - r / 2 + 1, r - 2, r - 2); const s = Math.round(Math.min(1, Math.abs(v)) * (r - 4) / 2) * 2; b.fillStyle = v > 0 ? '#5fe0ff' : '#ff5540'; b.fillRect(p[0] - s / 2, p[1] - s / 2, s, s); };
  const names = [...say(['links', '', '', 'vorne', '', '', 'rechts', 'Tempo'], ['left', '', '', 'ahead', '', '', 'right', 'speed'])];
  b.textAlign = 'right'; for (let i = 0; i < Q.IN; i++) { const p = at(0, i, Q.IN); node(p, x.in[i], 10); b.fillStyle = '#eef2ff'; ink(b, names[i], p[0] - 9, p[1]); }
  nodes = []; for (let i = 0; i < Q.HID; i++) { const p = at(1, i, Q.HID); nodes.push(p); node(p, off.has(i) ? 0 : x.hid[i], 14); if (off.has(i)) { b.fillStyle = '#ff5540'; for (let d = -4; d < 5; d++) { b.fillRect(p[0] + d, p[1] + d, 1, 1); b.fillRect(p[0] + d, p[1] - d, 1, 1); } } }
  b.textAlign = 'left'; say(['Lenken', 'Gas'], ['steer', 'gas']).forEach((t, i) => { const p = at(2, i, Q.OUT); node(p, x.out[i], 14); b.fillStyle = '#eef2ff'; ink(b, t, p[0] + 11, p[1]); });
}
// One bar per generation: how far the best car got, and in yellow the average of all sixty.
function chart() {
  const r = hv.getBoundingClientRect(), w = hv.width = Math.ceil(r.width / 2), hh = hv.height = Math.ceil(r.height / 2), bw = 6, show = log.slice(-Math.floor(w / bw));
  show.forEach(([a, m], i) => { const y = Math.round(a * (hh - 4)), z = Math.round(m * (hh - 4)); h.fillStyle = a >= 1 ? '#5fe0ff' : '#6a77c9'; h.fillRect(i * bw, hh - y, bw - 1, y); h.fillStyle = '#ffd23c'; h.fillRect(i * bw, hh - z, bw - 1, Math.min(z, 2)); });
}
const fit = () => { S = sharp(cv, 2); B = sharp(nv, 2); sc = Math.min(S[0] / Q.W, S[1] / Q.H); ox = (S[0] - Q.W * sc) / 2; oy = (S[1] - Q.H * sc) / 2; pic = null; chart(); if (R) paint(); };

const tick = () => { let alive = false; for (const x of cars) { Q.drive(R, x, off); alive = alive || x.alive; } if (!alive) next(); };
loop($('learn'), dt => {
  const s = SPEED[speed]; if (s === Infinity) { const t = performance.now(); while (performance.now() - t < 9) tick(); } else { due = Math.min(12, due + dt * s / Q.DT); while (due >= 1) { tick(); due--; } }
  paint();
});
const setSpeed = i => { speed = i; for (const e of $('pace').children) e.setAttribute('aria-pressed', +e.dataset.s === i); };
$('pace').onclick = e => { const t = e.target.closest('button'); if (t) setSpeed(+t.dataset.s); };
$('forget').onclick = () => { off.clear(); reset(); chart(); paint(); };
nv.onclick = e => { const r = nv.getBoundingClientRect(), x = (e.clientX - r.left) / 2, y = (e.clientY - r.top) / 2, i = nodes.findIndex(p => Math.abs(p[0] - x) < 16 && Math.abs(p[1] - y) < (B[1] - 28) / Q.HID / 2); if (i < 0) return; off.has(i) ? off.delete(i) : off.add(i); paint(); };
nv.onpointermove = e => { const x = (e.clientX - nv.getBoundingClientRect().left) / 2; nv.style.cursor = Math.abs(x - B[0] * .52) < 16 ? 'pointer' : ''; };
$('hits').innerHTML = '<i></i>'.repeat(41);

// Nothing here is needed until the section comes near, so the page loads without it.
const near = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; near.disconnect(); roads = TRACKS.map(t => Q.road(Track.layout(t))); mark = trackPicker($('tracks3'), pick); pick(0); mark(0); reset(); setSpeed(speed); fit(); new ResizeObserver(fit).observe(cv); addEventListener('lang', () => { stats(); paint(); }); }, { rootMargin: '600px' });
near.observe(cv);
}
