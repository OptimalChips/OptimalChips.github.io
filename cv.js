// Lebenslauf: one list feeds the timeline, the skill filter and the text below.
const CV = {};
{
const G = [['Ausbildung', 'Education', '#1d49d8'], ['Beruf', 'Work', '#141a42'], ['Projekte und Teams', 'Projects and teams', '#c23420']];
const E = [
  { id: 'uni-a', g: 0, a: 2026.75, b: 2029.75, short: 'Universität Augsburg', w: '10/2026 – 09/2029', t: ['B.Sc. Wirtschaftsmathematik', 'B.Sc. Business Mathematics'], o: 'Universität Augsburg',
    x: [['Zweitstudium parallel zur Informatik. Schwerpunkte: Finanzmathematik, Stochastik und quantitatives Risikocontrolling.', 'Second degree alongside computer science, focused on financial mathematics, probability and quantitative risk control.']] },
  { id: 'hka', g: 0, a: 2026.17, b: 2028.67, short: 'HKA', w: '03/2026 – 08/2028', t: ['B.Sc. Informatik', 'B.Sc. Computer Science'], o: 'Hochschule Karlsruhe (HKA)',
    x: [['Schwerpunkte: Software-Architektur, Backend-Entwicklung und datenbankgestützte Systeme.', 'Focused on software architecture, backend development and database systems.']] },
  { id: 'kit', g: 0, a: 2024.75, b: 2026.25, short: 'KIT', w: '10/2024 – 03/2026', t: ['B.Sc. Informatik', 'B.Sc. Computer Science'], o: 'Karlsruher Institut für Technologie (KIT)',
    x: [['Note 1,0 in Programmierung (Java), Rang 5 von 165.', 'Top grade (1.0) in programming (Java), ranked 5th of 165.'], ['Note 1,0 im Proseminar „NVM-based FPGAs“.', 'Top grade (1.0) in the proseminar “NVM-based FPGAs”.']] },
  { id: 'ovgu', g: 0, a: 2023.67, b: 2024.58, short: 'Uni Magdeburg', w: '09/2023 – 07/2024', t: ['Abitur am Studienkolleg', 'Abitur at the Studienkolleg (university entrance)'], o: 'Otto-von-Guericke-Universität Magdeburg (OVGU)',
    x: [['Note 1,0 in Informatik, als Einziger im ganzen Jahr.', 'Top grade (1.0) in computer science, the only one awarded all year.']] },
  { id: 'eifer', g: 1, a: 2024.92, b: 2026, short: 'EIFER', w: '12/2024 – 12/2025', t: ['Studentischer Mitarbeiter, Softwareentwicklung und IT', 'Student assistant, software development and IT'], o: 'EIFER, European Institute for Energy Research (EDF und KIT)',
    x: [['Module für das ERP-System Odoo mit Python und XML entwickelt und angepasst', 'Built and adapted modules for the Odoo ERP system in Python and XML'], ['SQL-Abfragen optimiert und die Datenintegrität abgesichert', 'Optimised SQL queries and safeguarded data integrity'], ['Automatisierte Datenpipelines zu REST-APIs in Python gebaut', 'Built automated data pipelines to REST APIs in Python'], ['Entwicklungsumgebungen mit Docker unter WSL containerisiert', 'Containerised development environments with Docker on WSL'], ['IT-Abläufe mit PowerShell und Microsoft Intune/Autopilot automatisiert', 'Automated IT processes with PowerShell and Microsoft Intune/Autopilot']] },
  { id: 'cf', g: 2, a: 2026.92, b: 2027.02, short: 'CashFlow', w: ['12/2026 – heute', '12/2026 – today'], t: ['CashFlow, Plattform für Portfolio- und Risikoanalyse', 'CashFlow, portfolio and risk analysis platform'], o: ['Eigenes Projekt', 'Own project'],
    x: [['Datenpipelines für Aktien, ETFs und Fonds aus den USA, Deutschland und Indien', 'Data pipelines for stocks, ETFs and funds from the US, Germany and India'], ['Value-at-Risk, Expected Shortfall und Stresstests anhand historischer Krisen', 'Value at Risk, Expected Shortfall and stress tests based on historical crises'], ['Faktormodell in Anlehnung an Barra USE4, getestet an 184 Aktien aus S&amp;P 100, Nifty 50 und DAX 40 ab 2010', 'Factor model after Barra USE4, tested on 184 stocks from the S&amp;P 100, Nifty 50 and DAX 40 since 2010'], ['Backtests mit Transaktionskosten und Signifikanztests, z. B. statistische Arbitrage', 'Backtests with trading costs and significance tests, such as statistical arbitrage'], ['Optionspreise: Volatilitätsflächen (SVI), implizite Wahrscheinlichkeiten und Strategien', 'Option prices: volatility surfaces (SVI), implied probabilities and strategies'], ['Portfoliooptimierung (Minimum-Varianz, Risk Parity) und Monte-Carlo-Simulationen', 'Portfolio optimisation (minimum variance, risk parity) and Monte Carlo simulations']] },
  { id: 'app', g: 2, a: 2026.75, b: 2027.02, short: 'HKA App', w: ['10/2026 – heute', '10/2026 – today'], t: ['Software Backend Engineer, HKA App', 'Software backend engineer, HKA App'], o: 'Hochschule Karlsruhe (HKA)',
    x: [['Backend-Dienste und Schnittstellen für Studierende entwickelt und gewartet', 'Develop and maintain backend services and interfaces for students'], ['Relationale Datenbankabfragen entworfen und optimiert, APIs angebunden', 'Design and optimise relational database queries, connect APIs'], ['Automatisierte Tests und Stabilität unter hoher Last', 'Automated tests and stability under high load']] },
  { id: 'kar', g: 2, a: 2026.67, b: 2027.67, short: 'KA-RaceIng', w: '09/2026 – 08/2027', t: ['Autonomous Systems Engineer, Rennlinie und Trajektorien', 'Autonomous systems engineer, racing line and trajectories'], o: 'KA-RaceIng e.V. (KIT)',
    x: [['Mathematisches Modell der optimalen Rennlinie für das autonome Rennfahrzeug', 'Mathematical model of the optimal racing line for the autonomous race car'], ['B-Splines und nichtlineare Optimierung in C++', 'B-splines and nonlinear optimisation in C++'], ['Integration und Beschleunigung von Algorithmen für Echtzeitdaten', 'Integration and tuning of algorithms for real-time data']] },
  { id: 'hs', g: 2, a: 2026.17, b: 2026.67, short: 'Highspeed Karlsruhe', w: '03/2026 – 08/2026', t: ['Autonomous Systems Engineer', 'Autonomous systems engineer'], o: 'Highspeed Karlsruhe (Formula Student)',
    x: [['Softwarestack für autonomes Fahren auf Basis von ROS 2 (Formula Student Driverless)', 'Software stack for autonomous driving based on ROS 2 (Formula Student Driverless)'], ['Zustandsmaschine zur Koordination des Systems (Supervisor Node und MCU)', 'State machine that coordinates the system (supervisor node and MCU)'], ['LiDAR-Sensoren zur Umfeldwahrnehmung integriert', 'Integrated LiDAR sensors for perception']] }
];
CV.E = E;
const two = v => Array.isArray(v) ? `<span lang="de">${v[0]}</span><span lang="en">${v[1]}</span>` : v;
const $ = s => document.querySelector(s), X = y => (y - 2023.6) / 6.15 * 100;

$('#gantt').innerHTML = `<div class="yrs">${[2024, 2025, 2026, 2027, 2028, 2029].map(y => `<span style="left:${X(y)}%">${y}</span>`).join('')}</div>` +
  [...E].sort((p, q) => p.g - q.g || p.a - q.a).map(e => { const w = X(e.b) - X(e.a); return `<div class="bar"><a class="${w < 14 ? 'outr' : w < 17 ? 'tight' : ''}" href="#cv-${e.id}" style="--c:${G[e.g][2]};left:${X(e.a)}%;width:${w}%"><span>${e.short}</span></a></div>`; }).join('') +
  `<div class="now" style="left:${X(2026.99)}%"><i>12/2026</i></div>`;

$('#cv').innerHTML = G.map((g, i) => `<div class="grp"><h3>${two(g)}</h3><div>${E.filter(e => e.g === i).map(e =>
  `<article class="ent" id="cv-${e.id}"><h4>${two(e.t)}</h4><div class="when">${two(e.w)}, ${two(e.o)}</div><ul>${e.x.map(x => `<li>${two(x)}</li>`).join('')}</ul></article>`).join('')}</div></div>`).join('');

// Languages: a click throws a handful of pixel things out of the button.
const T = [
  ['Deutsch', 'German', 'C1', 'Servus!', 'hop', ['.bbb.bbb.', 'b...b...b', 'b..bbb..b', '.bb.w.bb.', '.b.bbb.b.', '..bw.wb..', '...bbb...'], { b: '#b5651d', w: '#fff3d6' }],
  ['Englisch', 'English', 'C2', 'Fancy a cuppa?', 'steam', ['..s..s...', '.s..s....', 'wwwwwww..', 'wtttttwww', 'wwwwwww.w', 'wwwwwwww.', '.wwwww...'], { w: '#1d49d8', t: '#8a4b1f', s: '#8fa3dc' }],
  ['Gujarati', 'Gujarati', 'C2', 'કેમ છો?', 'kite', ['....r....', '...rry...', '..rrryy..', '.rrrryyy.', '..yyyrr..', '...yyr...', '....y....', '....k....', '...k.k...'], { r: '#e23b2a', y: '#ffb400', k: '#141a42' }],
  ['Hindi', 'Hindi', 'C2', 'नमस्ते!', 'roll', ['....kg...', '...kggg..', '..mmmm...', '.mmmmmm..', 'mmmmmmmr.', 'mmmmmmrr.', '.mmmmrr..', '..mmmr...'], { m: '#ffa62b', r: '#f0642f', g: '#2f9e5b', k: '#5a3a1e' }]
];
$('#tongues').innerHTML = T.map(([de, en, lv]) => `<li><button type="button"><b>${two([de, en])}</b><span>${lv}${lv === 'C2' ? two([', Muttersprache', ', native']) : two([', fließend', ', fluent'])}</span></button></li>`).join('');
const fx = $('#fx'), F = fx.getContext('2d'); let bits = [], run = false;
const frame = now => {
  const w = fx.width = Math.ceil(innerWidth / 3), h = fx.height = Math.ceil(innerHeight / 3), dt = Math.min(.04, (now - frame.t) / 1000 || .016); frame.t = now;
  for (const p of bits) {
    p.t += dt; const u = p.t;
    if (p.m === 'kite') { p.y -= p.v * dt; p.x += Math.sin(u * 3 + p.r) * 26 * dt; F.fillStyle = '#141a42'; for (let i = 0; i < 26; i++) F.fillRect(p.x + 4 + Math.sin(i * .35 + u * 6 + p.r) * i * .16 | 0, p.y + 9 + i | 0, 1, 1); }
    else if (p.m === 'steam') { p.x += p.vx * .5 * dt; p.y += (p.t < .5 ? -110 : 34) * dt; p.x += Math.sin(u * 5 + p.r) * 14 * dt; }
    else { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > h - 9 && p.vy > 0) { p.y = h - 9; p.vy *= p.m === 'hop' ? -.72 : -.25; } }
    const spin = p.m === 'roll' ? Math.round(p.x / 9) & 3 : 0;
    p.s.forEach((row, j) => [...row].forEach((q, i) => { if (q === '.') return; const n = row.length - 1, m = p.s.length - 1, [a, b] = [[i, j], [m - j, i], [n - i, m - j], [j, n - i]][spin]; F.fillStyle = p.c[q]; F.fillRect((p.x | 0) + a, (p.y | 0) + b, 1, 1); }));
  }
  bits = bits.filter(p => p.t < 3.4 && p.y > -50);
  if (bits.length) requestAnimationFrame(frame); else { run = false; F.clearRect(0, 0, w, h); }
};
$('#tongues').onclick = ev => {
  const b = ev.target.closest('button'); if (!b) return;
  const t = T[[...$('#tongues').children].indexOf(b.parentNode)], r = b.getBoundingClientRect();
  b.querySelector('i')?.remove(); const i = document.createElement('i'); i.textContent = t[3]; b.append(i); clearTimeout(b.t); b.t = setTimeout(() => i.remove(), 2600);
  if (calm) return;
  for (let k = 0; k < 22; k++) bits.push({ x: (r.left + Math.random() * Math.min(260, r.width)) / 3, y: (r.top + 8) / 3, vx: (Math.random() - .5) * 230, vy: -90 - Math.random() * 150, v: 50 + Math.random() * 70, r: Math.random() * 6, t: -Math.random() * .15, m: t[4], s: t[5], c: t[6] });
  if (!run) { run = true; frame.t = performance.now(); requestAnimationFrame(frame); }
};
$('#print').onclick = () => print();

const set = l => { document.documentElement.lang = document.documentElement.dataset.l = l; try { localStorage.lang = l; } catch {} dispatchEvent(new Event('lang')); };
let l; try { l = localStorage.lang; } catch {}
set(l || (navigator.language.startsWith('de') ? 'de' : 'en'));
$('#lang').onclick = () => set(L() === 'de' ? 'en' : 'de');

const links = [...document.querySelectorAll('nav a')];
const menu = document.getElementById('menu'), openMenu = on => { document.body.classList.toggle('menu', on); menu.setAttribute('aria-expanded', on); };
menu.onclick = () => openMenu(!document.body.classList.contains('menu')); links.forEach(l => l.addEventListener('click', () => openMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
const spy = new IntersectionObserver(es => es.forEach(e => { const a = links.find(a => a.hash === '#' + e.target.id); if (a) a.classList.toggle('cur', e.isIntersecting); }), { rootMargin: '-45% 0px -50%' });
document.querySelectorAll('main>section').forEach(s => spy.observe(s));
}
