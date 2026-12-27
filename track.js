// Geometry shared by the circuit in the header and the racing line lab.
const Track = {
  // Closed uniform cubic B-spline through the influence of `pts`, resampled to n evenly spaced points.
  spline(pts, n) {
    const raw = [], m = pts.length;
    for (let i = 0; i < m; i++) for (let k = 0; k < 24; k++) {
      const t = k / 24, a = pts[i], b = pts[(i + 1) % m], c = pts[(i + 2) % m], d = pts[(i + 3) % m];
      const w = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6];
      raw.push([0, 1].map(j => w[0] * a[j] + w[1] * b[j] + w[2] * c[j] + w[3] * d[j]));
    }
    return Track.resample(raw, n);
  },
  resample(raw, n) {
    const len = [0];
    for (let i = 0; i < raw.length; i++) { const a = raw[i], b = raw[(i + 1) % raw.length]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const total = len[raw.length], out = [];
    for (let i = 0, j = 0; i < n; i++) {
      const s = total * i / n;
      while (len[j + 1] < s) j++;
      const f = (s - len[j]) / (len[j + 1] - len[j] || 1), a = raw[j], b = raw[(j + 1) % raw.length];
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    out.length2 = total;
    return out;
  },
  normals(p) {
    const n = p.length;
    return p.map((_, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  },
  // A flowing random circuit: the outline of a few random points, with every side pulled inwards by a random
  // amount. Of many tries, keep the twistiest whose corners are wide enough and whose legs never touch.
  random(rnd, { x, y, w, h, half }, n) {
    let best = null, top = -1;
    for (let t = 0; t < 400 && (t < 60 || !best); t++) {
      const raw = Array.from({ length: 9 + rnd() * 5 | 0 }, () => [x + rnd() * w, y + rnd() * h]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), chain = l => { const c = []; for (const p of l) { while (c.length > 1 && turn(c[c.length - 2], c[c.length - 1], p) <= 0) c.pop(); c.push(p); } c.pop(); return c; };
      const hull = [...chain(raw), ...chain([...raw].reverse())], pts = [];
      hull.forEach((a, i) => { const b = hull[(i + 1) % hull.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = l * (.08 + rnd() * .42), f = .35 + rnd() * .3; pts.push(a); if (l > half * 7) pts.push([a[0] + (b[0] - a[0]) * f - (b[1] - a[1]) / l * d, a[1] + (b[1] - a[1]) * f + (b[0] - a[0]) / l * d]); });
      if (pts.length < 7) continue;
      const fine = Track.spline(pts, pts.length * 3).map(p => [p[0], p[1]]), p = Track.frame(Track.spline(fine, n), { x, y, w, h });
      let k = 0; for (let i = 0; i < n; i++) k = Math.max(k, Math.abs(Track.curvature(p, i)));
      if (k > 1 / (half * 1.7) || Track.gap(p, half * 8) < half * 2 + 14) continue;
      const q = Track.corners(p, 1 / (half * 7)); if (q > top) { top = q; best = p; }
    }
    return best;
  },
  // Scale and centre points into a box.
  frame(p, { x, y, w, h }) {
    const X = p.map(q => q[0]), Y = p.map(q => q[1]), l = Math.min(...X), t = Math.min(...Y), W = Math.max(...X) - l, H = Math.max(...Y) - t, k = Math.min(w / W, h / H), out = p.map(q => [x + (w - W * k) / 2 + (q[0] - l) * k, y + (h - H * k) / 2 + (q[1] - t) * k]);
    out.scale = k; return out;
  },
  // Smallest distance between two parts of the lap that are more than `arc` apart along it.
  gap(p, arc) {
    const n = p.length, st = Math.max(1, n / 160 | 0), len = p.reduce((a, b, i) => a + Math.hypot(b[0] - p[(i + 1) % n][0], b[1] - p[(i + 1) % n][1]), 0); let m = 1e9;
    for (let i = 0; i < n; i += st) for (let j = i + st; j < n; j += st) if (Math.min(j - i, n - j + i) / n * len > arc) m = Math.min(m, Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]));
    return m;
  },
  // A stored layout as [x, y] points in metres.
  layout: t => Array.from({ length: t.p.length / 2 }, (_, i) => [t.p[2 * i] / 10, t.p[2 * i + 1] / 10]),
  // Control points whose B-spline passes through m evenly spaced points of p.
  fit(p, m) {
    const q = Track.resample(p, m).map(a => [a[0], a[1]]), c = q.map(a => [...a]);
    for (let t = 0; t < 12; t++) { const e = c.map((_, i) => [0, 1].map(k => (c[(i + m - 1) % m][k] + 4 * c[i][k] + c[(i + 1) % m][k]) / 6)); c.forEach((a, i) => { a[0] += q[i][0] - e[i][0]; a[1] += q[i][1] - e[i][1]; }); }
    return c;
  },
  // Minimum curvature: each point may slide along its normal, up to `half`, and we minimise the integral of
  // curvature squared. With m the line's normal and h its point spacing, curvature is about m·(second difference) / h²,
  // so the cost is a weighted least squares problem. m and h are refreshed on every sweep.
  solver(centre, half, init) {
    const n = centre.length, nor = Track.normals(centre), off = new Float64Array(n), line = centre.map(p => [p[0], p[1]]);
    if (init) for (let i = 0; i < n; i++) { off[i] = init[i]; line[i][0] += nor[i][0] * off[i]; line[i][1] += nor[i][1] * off[i]; }
    const w = new Float64Array(n);
    const step = (times) => {
      for (let t = 0; t < times; t++) {
        const m = Track.normals(line);
        for (let i = 0; i < n; i++) { const a = line[(i + n - 1) % n], b = line[(i + 1) % n]; w[i] = 1 / (Math.hypot(b[0] - a[0], b[1] - a[1]) / 2) ** 3; }
        const bend = i => { const a = line[(i + n - 1) % n], b = line[i], c = line[(i + 1) % n]; return m[i][0] * (a[0] - 2 * b[0] + c[0]) + m[i][1] * (a[1] - 2 * b[1] + c[1]); };
        for (let i = 0; i < n; i++) {
          const v = nor[i]; let num = 0, den = 1e-12;
          for (const [k, f] of [[(i + n - 1) % n, 1], [i, -2], [(i + 1) % n, 1]]) { const d = f * (m[k][0] * v[0] + m[k][1] * v[1]); num += w[k] * d * bend(k); den += w[k] * d * d; }
          off[i] = Math.max(-half, Math.min(half, off[i] - 1.5 * num / den));
          line[i][0] = centre[i][0] + v[0] * off[i]; line[i][1] = centre[i][1] + v[1] * off[i];
        }
      }
    };
    return { line, step, off };
  },
  // The same problem solved coarse to fine, which converges in a fraction of the steps. n must divide by 8.
  best(centre, half, sweeps = 260) {
    let s, off = null;
    for (const stride of [8, 4, 2, 1]) {
      const c = centre.filter((_, i) => i % stride === 0);
      if (off) { const o = off, m = o.length; off = Float64Array.from(c, (_, i) => i % 2 ? (o[i >> 1] + o[((i >> 1) + 1) % m]) / 2 : o[i >> 1]); }
      s = Track.solver(c, half, off); s.step(sweeps); off = s.off;
    }
    return s;
  },
  curvature(p, i) {
    const n = p.length, a = p[(i + n - 2) % n], b = p[i], c = p[(i + 2) % n];
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ca = Math.hypot(a[0] - c[0], a[1] - c[1]);
    return 2 * ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / (ab * bc * ca || 1);
  },
  // Integral of curvature squared along the lap.
  bending(p) { return p.reduce((a, b, i) => { const c = p[(i + 1) % p.length]; return a + Track.curvature(p, i) ** 2 * Math.hypot(c[0] - b[0], c[1] - b[1]); }, 0); },
  // A corner is a stretch bending one way, at least as tight as `limit`, that turns the car by 20 degrees or more.
  corners(p, limit) {
    let n = 0, was = 0, turned = 0;
    for (let i = 0; i <= p.length; i++) { const a = p[i % p.length], b = p[(i + 1) % p.length], k = Track.curvature(p, i % p.length), s = k > limit ? 1 : k < -limit ? -1 : 0; if (s !== was) { if (turned > .35) n++; turned = 0; was = s; } if (s) turned += Math.abs(k) * Math.hypot(b[0] - a[0], b[1] - a[1]); }
    return n + (turned > .35);
  },
  // What the car can do at speed v. Downforce adds grip, power runs out, and brakes use all four tyres.
  car({ grip, aero = 0, power = Infinity, accel, brake, vmax, ellipse = false }) {
    const lim = v => grip * (1 + aero * v * v);
    return { grip, aero, vmax, ellipse, lim, gas: v => Math.min(accel ?? .8 * lim(v), power / Math.max(v, 1)), stop: v => brake ?? lim(v) };
  },
  // Fastest speed at each point, and the lap time. Cornering uses up grip that braking and accelerating then lack.
  speeds(p, opt) {
    const n = p.length, C = Track.car(opt), ds = [], v = [], k = [];
    for (let i = 0; i < n; i++) {
      const c = Track.curvature(p, i), b = p[i], d = p[(i + 1) % n], den = Math.max(Math.abs(c), 1e-6) - C.grip * C.aero;
      k.push(c); v.push(den > 0 ? Math.min(C.vmax, Math.sqrt(C.grip / den)) : C.vmax); ds.push(Math.hypot(d[0] - b[0], d[1] - b[1]));
    }
    const left = i => C.ellipse ? Math.sqrt(Math.max(0, 1 - (v[i] * v[i] * k[i] / C.lim(v[i])) ** 2)) : 1;
    for (let i = 0; i < 2 * n; i++) { const a = i % n, b = (i + 1) % n; v[b] = Math.min(v[b], Math.sqrt(v[a] ** 2 + 2 * C.gas(v[a]) * left(a) * ds[a])); }
    for (let i = 2 * n; i > 0; i--) { const a = (i - 1) % n, b = i % n; v[a] = Math.min(v[a], Math.sqrt(v[b] ** 2 + 2 * C.stop(v[b]) * left(b) * ds[a])); }
    let time = 0; const ax = [], ay = [];
    for (let i = 0; i < n; i++) { const w = v[(i + 1) % n]; time += 2 * ds[i] / (v[i] + w); ax.push((w * w - v[i] * v[i]) / (2 * ds[i])); ay.push(v[i] * v[i] * k[i]); }
    return { v, ds, time, ax, ay, car: C };
  }
};
const random = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const L = () => document.documentElement.dataset.l;
const say = (de, en) => L() === 'de' ? de : en;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Runs `frame(dt)` only while the canvas is on screen.
function loop(el, frame) {
  let on = false, last = 0;
  const tick = t => { if (!on) return; const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t; frame(dt, t / 1000); requestAnimationFrame(tick); };
  const io = new IntersectionObserver(e => { const was = on; on = e[e.length - 1].isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } });
  io.observe(el);
}

// Text on the low-resolution canvases, with every pixel fully on or off so that it stays sharp when scaled up.
const INK = new Map();
function ink(c, s, x, y) {
  if (c.canvas.crisp) { const b = c.textBaseline; c.textBaseline = 'middle'; c.fillText(s, x, y + (b === 'top' ? parseInt(c.font) * .5 : 0)); c.textBaseline = b; return; }
  const key = c.font + c.fillStyle + s; let t = INK.get(key);
  if (!t) {
    if (INK.size > 900) INK.clear();
    const px = parseInt(c.font), w = Math.ceil(c.measureText(s).width) + 4, h = Math.ceil(px * 1.4); t = document.createElement('canvas'); t.width = w; t.height = h;
    const g = t.getContext('2d', { willReadFrequently: true }); g.font = c.font; g.fillStyle = c.fillStyle; g.textBaseline = 'middle'; g.fillText(s, 1, h / 2);
    const im = g.getImageData(0, 0, w, h); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 105 ? 255 : 0; g.putImageData(im, 0, 0); INK.set(key, t);
  }
  const dy = c.textBaseline === 'top' ? parseInt(c.font) * .5 : 0; c.drawImage(t, Math.round(x - 1 - (c.textAlign === 'center' ? t.width / 2 - 2 : 0)), Math.round(y + dy - t.height / 2));
}
// A row of outlines to choose a circuit from. The first button, a die, makes a new one.
// Big pixels, but drawn at the screen's own resolution so that text on the canvas stays sharp.
function sharp(cv, z) {
  const r = cv.getBoundingClientRect(), k = z * Math.max(1, devicePixelRatio || 1); cv.width = Math.round(r.width * k / z); cv.height = Math.round(r.height * k / z); cv.crisp = true; cv.getContext('2d').setTransform(k, 0, 0, k, 0, 0);
  return [Math.ceil(r.width / z), Math.ceil(r.height / z)];
}
function trackPicker(el, choose) {
  const kinds = { fs: 'Formula Student', kart: 'Kart', f1: 'Grand Prix' };
  el.innerHTML = `<button type="button" class="die" data-i="-1" aria-label="Zufällige Strecke / random track"><svg viewBox="0 0 11 11" shape-rendering="crispEdges"><path d="M1 0h9v1h1v9h-1v1H1v-1H0V1h1z"/><path class="pip" d="M2 2h2v2H2zM7 2h2v2H7zM4.5 4.5h2v2h-2zM2 7h2v2H2zM7 7h2v2H7z"/></svg></button>` +
    TRACKS.map((t, i) => { const p = Track.frame(Track.layout(t), { x: 3, y: 3, w: 58, h: 34 }); return `<button type="button" data-i="${i}" aria-label="${kinds[t.kind]} ${TRACKS.filter((u, j) => u.kind === t.kind && j <= i).length}"><svg viewBox="0 0 64 40"><path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}Z"/></svg></button>`; }).join('');
  const mark = i => { for (const b of el.children) b.setAttribute('aria-pressed', +b.dataset.i === i); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; mark(i); choose(i); });
  return mark;
}
