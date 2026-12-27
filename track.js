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
  // A random closed circuit that never crosses itself: grow a random tree on a coarse grid and walk
  // around its outline. Every branch becomes a pair of straights joined by a hairpin.
  generate(rnd, { cols, rows, cells, gap, x, y, jitter = .16 }) {
    const id = (i, j) => j * cols + i, open = new Set(), link = new Set(), dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let tip = [rnd() * cols | 0, rnd() * rows | 0]; open.add(id(...tip)); const grown = [tip];
    while (open.size < cells) {
      const from = rnd() < .6 ? grown[grown.length - 1] : grown[rnd() * grown.length | 0], d = rnd() * 4 | 0, to = [from[0] + dirs[d][0], from[1] + dirs[d][1]];
      if (to[0] < 0 || to[1] < 0 || to[0] >= cols || to[1] >= rows || open.has(id(...to))) { if (rnd() < .3) grown.unshift(grown.pop()); continue; }
      open.add(id(...to)); grown.push(to); link.add(id(...from) + ':' + d); link.add(id(...to) + ':' + (d + 2) % 4);
    }
    // Walk clockwise with a wall on the inside. Corner k of a cell: 0 top left, 1 top right, 2 bottom right, 3 bottom left.
    const corner = [[0, 0], [1, 0], [1, 1], [0, 1]], pts = [];
    let [i, j] = grown[0], k = 0; const start = [i, j, k].join();
    do {
      pts.push([2 * i + corner[k][0], 2 * j + corner[k][1]]);
      if (link.has(id(i, j) + ':' + k)) { i += dirs[k][0]; j += dirs[k][1]; k = (k + 3) % 4; } else k = (k + 1) % 4;
    } while ([i, j, k].join() !== start);
    const a = rnd() * 6, b = rnd() * 6, out = pts.map(p => { const u = p[0] + (rnd() - .5) * 2 * jitter, v = p[1] + (rnd() - .5) * 2 * jitter; return [x + gap * (u + .22 * Math.sin(v * 1.1 + a)), y + gap * (v + .22 * Math.sin(u * .9 + b))]; });
    return rnd() < .5 ? out.reverse() : out;
  },
  // The twistiest of eight random circuits whose tightest corner still has radius rmin.
  pick(rnd, opt, n, rmin) {
    let best = null, top = -1;
    for (let t = 0; t < 8 || !best; t++) { const p = Track.spline(Track.generate(rnd, opt), n); let k = 0; for (let i = 0; i < n; i++) k = Math.max(k, Math.abs(Track.curvature(p, i))); const q = Track.corners(p, 1.3 / opt.gap); if ((k < 1 / rmin || t > 60) && q > top) { top = q; best = p; } }
    return best;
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
  corners(p, limit) { let n = 0, was = 0; for (let i = 0; i < p.length; i++) { const k = Track.curvature(p, i), s = k > limit ? 1 : k < -limit ? -1 : 0; if (s && s !== was) n++; was = s; } return n; },
  // Speed at each point of a point mass limited by lateral grip, engine and brakes; returns lap time.
  speeds(p, { grip, accel, brake, vmax }) {
    const n = p.length, ds = [], v = [];
    for (let i = 0; i < n; i++) {
      const b = p[i], k = Math.abs(Track.curvature(p, i));
      v.push(Math.min(vmax, Math.sqrt(grip / Math.max(k, 1e-6))));
      const d = p[(i + 1) % n]; ds.push(Math.hypot(d[0] - b[0], d[1] - b[1]));
    }
    for (let i = 0; i < 2 * n; i++) { const a = i % n, b = (i + 1) % n; v[b] = Math.min(v[b], Math.sqrt(v[a] ** 2 + 2 * accel * ds[a])); }
    for (let i = 2 * n; i > 0; i--) { const a = (i - 1) % n, b = i % n; v[a] = Math.min(v[a], Math.sqrt(v[b] ** 2 + 2 * brake * ds[a])); }
    let time = 0; for (let i = 0; i < n; i++) time += 2 * ds[i] / (v[i] + v[(i + 1) % n]);
    return { v, ds, time };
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
