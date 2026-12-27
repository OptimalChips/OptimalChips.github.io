// Portfolio explorer: a mix of stocks, bonds and gold, its real past and simulated futures.
{
const $ = id => document.getElementById(id), KEY = ['s', 'b', 'g'], N = MARKET.s.length, START = 10000, STEP = 20;
const RET = Array.from({ length: N }, (_, i) => KEY.map(k => MARKET[k][i] / 1e4));
const usd = v => new Intl.NumberFormat(say('de-DE', 'en-US'), { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);
const pct = (v, d = 0) => new Intl.NumberFormat(say('de-DE', 'en-US'), { style: 'percent', minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
const month = i => new Intl.DateTimeFormat(say('de-DE', 'en-US'), { month: 'long', year: 'numeric' }).format(new Date(2005, i, 1));
const T = (de, en) => say(de, en);

function past(w) {
  const r = RET.map(m => m[0] * w[0] + m[1] * w[1] + m[2] * w[2]), v = [START], dd = [0]; let peak = START;
  for (const x of r) { v.push(v[v.length - 1] * (1 + x)); peak = Math.max(peak, v[v.length - 1]); dd.push(v[v.length - 1] / peak - 1); }
  const mean = r.reduce((a, b) => a + b) / N, sd = Math.sqrt(r.reduce((a, b) => a + (b - mean) ** 2, 0) / (N - 1)), sort = [...r].sort((a, b) => a - b);
  return { r, v, dd, worst: Math.min(...dd), sd, year: (v[N] / START) ** (12 / N) - 1, bad: sort[Math.floor(N * .05)] };
}
// Every mix in 5 % steps, for the colours of the triangle and the presets.
const grid = []; for (let b = 0; b <= STEP; b++) for (let g = 0; g <= STEP - b; g++) { const w = [(STEP - b - g) / STEP, b / STEP, g / STEP], p = past(w); grid.push({ w, b, g, worst: p.worst, sd: p.sd }); }
const lo = Math.max(...grid.map(q => q.worst)), hi = Math.min(...grid.map(q => q.worst));
const lowest = grid.reduce((a, q) => q.sd < a.sd ? q : a).w;
// Equal risk contribution: each asset adds the same share of variance.
const equal = (() => {
  const m = [0, 1, 2].map(k => RET.reduce((a, r) => a + r[k], 0) / N), C = [0, 1, 2].map(i => [0, 1, 2].map(j => RET.reduce((a, r) => a + (r[i] - m[i]) * (r[j] - m[j]), 0) / N));
  let w = [1 / 3, 1 / 3, 1 / 3]; for (let t = 0; t < 300; t++) { const c = C.map((row, i) => w[i] * row.reduce((a, x, j) => a + x * w[j], 0)), avg = (c[0] + c[1] + c[2]) / 3; w = w.map((x, i) => x * Math.sqrt(avg / c[i])); const s = w[0] + w[1] + w[2]; w = w.map(x => x / s); } return w;
})();
let w = [.6, .4, 0], cur = past(w); const all = past([1, 0, 0]); let hover = -1;

// ---- triangle ----
const tri = $('tri'), tc = tri.getContext('2d'); let G = { x: 0, y: 0, s: 1, W: 1, H: 1 };
const RAMP = ['#4a2140', '#6d2843', '#933142', '#bd3d3f', '#e64c3c', '#ff7a5e', '#ffab93'];
const spot = q => [G.x + (q[2] + q[0] / 2) * G.s, G.y + (1 - q[0]) * G.s * .866];
function drawTri() {
  const r = tri.getBoundingClientRect(), W = tri.width = Math.ceil(r.width / 2), H = tri.height = Math.ceil(r.height / 2), s = Math.min(W - 26, (H - 46) / .866);
  G = { x: (W - s) / 2, y: 18, s, W, H }; const cell = Math.floor(s / STEP);
  tc.clearRect(0, 0, W, H);
  for (const q of grid) { const p = spot(q.w), f = (q.worst - lo) / (hi - lo); tc.fillStyle = RAMP[Math.min(6, f * 7 | 0)]; tc.fillRect(Math.round(p[0] - cell / 2), Math.round(p[1] - cell / 2), cell - 1, cell - 1); }
  tc.font = '20px Jersey, monospace'; tc.fillStyle = '#eef2ff'; tc.textBaseline = 'top';
  const a = T('Aktien ', 'Stocks ') + pct(w[0]), b = T('Anleihen ', 'Bonds ') + pct(w[1]), g = 'Gold ' + pct(w[2]);
  tc.fillText(a, (W - tc.measureText(a).width) / 2, -4); tc.fillText(b, 0, H - 20); tc.fillText(g, W - tc.measureText(g).width, H - 20);
  const p = spot(w).map(Math.round); tc.fillStyle = '#0e1438'; tc.fillRect(p[0] - 7, p[1] - 7, 14, 14); tc.fillStyle = '#fff'; tc.fillRect(p[0] - 5, p[1] - 5, 10, 10); tc.fillStyle = '#1d49d8'; tc.fillRect(p[0] - 2, p[1] - 2, 4, 4);
}
function set(n) { n = n.map(x => Math.max(0, x)); const s = n[0] + n[1] + n[2]; w = n.map(x => x / s); cur = past(w); hover = -1; render(); }
const aim = e => { const r = tri.getBoundingClientRect(), x = (e.clientX - r.left) / 2, y = (e.clientY - r.top) / 2, s = 1 - (y - G.y) / (G.s * .866), S = Math.max(0, Math.min(1, s)), g = Math.max(0, Math.min(1 - S, (x - G.x) / G.s - S / 2)), q = v => Math.round(v * 100) / 100; set([q(S), Math.max(0, 1 - q(S) - q(g)), q(g)]); };
tri.onpointerdown = e => { try { tri.setPointerCapture(e.pointerId); } catch {} tri.on = true; aim(e); }; tri.onpointermove = e => { if (tri.on) aim(e); }; tri.onpointerup = tri.onpointercancel = () => { tri.on = false; };
tri.onkeydown = e => { const d = { ArrowUp: [.05, -.025, -.025], ArrowDown: [-.05, .025, .025], ArrowLeft: [0, .05, -.05], ArrowRight: [0, -.05, .05] }[e.key]; if (d) { e.preventDefault(); set(w.map((x, i) => x + d[i])); } };
$('presets').onclick = e => { const b = e.target.closest('button'); if (b) set(b.dataset.w === 'min' ? lowest : b.dataset.w === 'rp' ? equal : b.dataset.w.split(',').map(Number)); };

// ---- history: value above, distance from the last high below ----
const hist = $('hist'), hc = hist.getContext('2d'); let X = () => 0, plot = [0, 1];
const CRISES = [[2008, 9, 'Finanzkrise', 'Financial crisis'], [2020, 1.5, 'Corona', 'Covid'], [2022, 0, 'Zinswende', 'Rate shock']];
function drawHist() {
  const r = hist.getBoundingClientRect(), W = hist.width = Math.ceil(r.width / 2), H = hist.height = Math.ceil(r.height / 2), l = 4, rt = W - 44, top = 24, mid = Math.round(H * .66), low = H - 16; plot = [l, rt];
  const max = Math.max(...cur.v, ...all.v) * 1.02, Y = v => Math.round(mid - v / max * (mid - top)), D = d => Math.round(mid + 14 + d / -.55 * (low - mid - 14)); X = i => l + i / N * (rt - l);
  hc.clearRect(0, 0, W, H); hc.font = '10px Jersey, monospace'; hc.textBaseline = 'middle';
  const step = max > 60000 ? 20000 : 10000; for (let v = 0; v < max; v += step) { hc.fillStyle = '#263064'; hc.fillRect(l, Y(v), rt - l, 1); hc.fillStyle = '#b9c3ee'; hc.fillText(T(v ? v / 1000 + '.000 $' : '0 $', '$' + (v ? v / 1000 + 'k' : 0)), rt + 5, Y(v)); }
  let lastX = -99; for (const [y, m, de, en] of CRISES) { const x = Math.round(X((y - 2005) * 12 + m)); hc.fillStyle = '#4a55a0'; for (let k = top - 6; k < low; k += 4) hc.fillRect(x, k, 1, 2); const s = T(de, en), sw = hc.measureText(s).width, row = x - lastX < 62 ? 2 : 11; hc.fillStyle = '#d5dcff'; hc.fillText(s, Math.min(x - 2, W - sw), row + 2); lastX = x; }
  for (let y = 2006; y <= 2026; y += W > 330 ? 4 : 10) { hc.fillStyle = '#b9c3ee'; hc.fillText(y, X((y - 2005) * 12), H - 6); }
  const line = (v, col, t) => { hc.fillStyle = col; let p = Y(v[0]); for (let x = l; x <= rt; x++) { const y = Y(v[Math.min(N, Math.round((x - l) / (rt - l) * N))]); hc.fillRect(x, Math.min(y, p), t, Math.abs(y - p) + t); p = y; } };
  const same = w[0] > .995; if (!same) line(all.v, '#6674c4', 1); line(cur.v, '#5fe0ff', 2);
  for (let x = l; x < rt; x++) { const y = D(cur.dd[Math.min(N, Math.round((x - l) / (rt - l) * N))]); hc.fillStyle = '#ff5540'; hc.fillRect(x, mid + 14, 1, y - mid - 14); }
  hc.fillStyle = '#b9c3ee'; hc.fillRect(l, mid + 13, rt - l, 1); hc.fillText('−50 %', rt + 5, D(-.5)); hc.fillText('0 %', rt + 5, mid + 14);
  hc.fillStyle = '#5fe0ff'; hc.fillRect(l + 2, top + 9, 8, 2); hc.fillStyle = '#eef2ff'; hc.fillText(T('Deine Mischung', 'Your mix'), l + 14, top + 10); if (!same) { hc.fillStyle = '#6674c4'; hc.fillRect(l + 2, top + 21, 8, 1); hc.fillStyle = '#b9c3ee'; hc.fillText(T('Nur Aktien', 'All stocks'), l + 14, top + 22); }
  hc.fillStyle = '#d5dcff'; hc.fillText(T('Unter dem letzten Höchststand', 'Below the last high'), l + 2, mid + 7);
  if (hover >= 0) { const x = Math.round(X(hover)); hc.fillStyle = '#fff'; hc.fillRect(x, top, 1, low - top); hc.fillRect(x - 2, Y(cur.v[hover]) - 2, 6, 6); }
  const i = hover < 0 ? cur.dd.indexOf(cur.worst) : hover;
  $('read').textContent = (hover < 0 ? T('Tiefpunkt ', 'Low point ') : '') + month(i - 1) + ': ' + usd(cur.v[i]) + (cur.dd[i] < -.0005 ? ', ' + pct(-cur.dd[i]) + T(' unter dem letzten Höchststand', ' below the last high') : T(', neuer Höchststand', ', a new high'));
}
hist.onpointermove = e => { const r = hist.getBoundingClientRect(), x = (e.clientX - r.left) / 2; hover = Math.max(1, Math.min(N, Math.round((x - plot[0]) / (plot[1] - plot[0]) * N))); drawHist(); };
hist.onpointerleave = () => { hover = -1; drawHist(); };

// ---- futures: 400 paths stitched from random six-month blocks of the mix's own history ----
const mc = $('mc'), c = mc.getContext('2d'), P = 400; let years = 5, grow = 1, dice = [];
const roll = () => { dice = Array.from({ length: P * 20 }, () => Math.random()); };
function drawMC() {
  const r = mc.getBoundingClientRect(), W = mc.width = Math.ceil(r.width / 3), H = mc.height = Math.ceil(r.height / 3), M = years * 12, right = Math.min(70, W * .2 | 0), pw = W - right; if (!W) return;
  const paths = [], end = []; for (let p = 0; p < P; p++) { const a = [START]; for (let m = 0; m < M; m++) { const s = Math.floor(dice[p * 20 + (m / 6 | 0)] * (N - 5)); a.push(a[m] * (1 + cur.r[s + m % 6])); } paths.push(a); end.push(a[M]); }
  const so = [...end].sort((a, b) => a - b), q = f => so[Math.min(P - 1, Math.floor(f * P))], v5 = q(.05), lost = end.filter(v => v < START).length / P;
  const lowV = Math.min(so[0], START * .9) * .92, hiV = Math.max(q(.985), START * 1.15) * 1.03, Y = v => Math.round(H - 4 - Math.log(v / lowV) / Math.log(hiV / lowV) * (H - 8));
  c.clearRect(0, 0, W, H); const upto = pw * grow;
  paths.forEach((a, p) => { const bad = a[M] < START; c.fillStyle = bad ? 'rgba(255,85,64,.6)' : p % 5 ? 'rgba(80,130,235,.2)' : 'rgba(95,224,255,.4)'; let py = Y(START); for (let x = 0; x < upto; x++) { const f = x / pw * M, i = f | 0, y = Y(a[i] + (a[Math.min(M, i + 1)] - a[i]) * (f - i)); c.fillRect(x, Math.min(y, py), 1, Math.abs(y - py) + 1); py = y; } });
  if (grow >= 1) { const bin = 4, n = {}; for (const v of end) { const k = Math.floor(Y(v) / bin); n[k] = (n[k] || 0) + 1; } const m = Math.max(...Object.values(n)); for (const k in n) { c.fillStyle = k * bin >= Y(START) ? '#ff5540' : '#5fe0ff'; c.fillRect(pw + 4, k * bin, Math.max(1, n[k] / m * (right - 8)), bin - 1); } }
  c.fillStyle = '#eef2ff'; for (let x = 0; x < pw; x += 6) c.fillRect(x, Y(START), 3, 1);
  const e = Math.round(lost * 100), y = years === 1 ? T('einem Jahr', 'one year') : years + T(' Jahren', ' years');
  $('mcres').innerHTML = T(`Nach ${y} hättest du in <b>${e} von 100</b> Fällen weniger als am Anfang (rot). In der Mitte landest du bei <b>${usd(q(.5))}</b>, in den schlechtesten 5 % bei höchstens <b>${usd(v5)}</b>.`, `After ${y} you would have less than you started with in <b>${e} out of 100</b> cases (red). The middle outcome is <b>${usd(q(.5))}</b>, and the worst 5% end at <b>${usd(v5)}</b> or less.`);
}
const play = () => { if (calm) { grow = 1; return drawMC(); } const t0 = performance.now(); const f = t => { grow = Math.min(1, Math.max(0, t - t0) / 700); drawMC(); if (grow < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
$('years').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'roll') roll(); else { years = +b.dataset.y; for (const o of $('years').querySelectorAll('[data-y]')) o.setAttribute('aria-pressed', o === b); } play(); };

function render() {
  drawTri(); drawHist(); grow = 1; drawMC();
  $('fEnd').textContent = usd(cur.v[N]); $('fYear').textContent = pct(cur.year, 1); $('fDD').textContent = pct(cur.worst); $('fVar').textContent = pct(cur.bad, 1);
  $('ddlo').textContent = pct(lo); $('ddhi').textContent = pct(hi);
  for (const b of $('presets').children) { const t = b.dataset.w === 'min' ? lowest : b.dataset.w === 'rp' ? equal : b.dataset.w.split(',').map(Number); b.setAttribute('aria-pressed', t.every((x, i) => Math.abs(x - w[i]) < .004)); }
}
roll(); document.fonts.load('20px Jersey').catch(() => {}).finally(render); addEventListener('lang', render);
const ro = new ResizeObserver(render); ro.observe(hist); ro.observe(mc);
const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: .4 }); io.observe(mc);
}
