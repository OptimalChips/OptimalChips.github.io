// Skills explorer: every skill lists the projects it was used in and what for.
// Pick several: up to three draw a Venn diagram, four or more a grid.
{
const $ = s => document.querySelector(s), two = v => Array.isArray(v) ? `<span lang="de">${v[0]}</span><span lang="en">${v[1]}</span>` : v;
const GROUPS = [
  [['Programmiersprachen', 'Programming languages'], [
    ['Python', { cf: ['Backend, Datenpipelines, Modelle und Backtests', 'Backend, data pipelines, models and backtests'], eifer: ['Odoo-Module und Datenpipelines zu REST-APIs', 'Odoo modules and data pipelines to REST APIs'] }],
    ['C++', { cf: ['Schneller Kern für Backtests und Orderbuch', 'Fast core for backtests and the order book'], kar: ['Trajektorien mit B-Splines und Optimierung', 'Trajectories with B-splines and optimisation'] }],
    ['Java', { kit: ['Programmieren, Note 1,0, Rang 5 von 165', 'Programming course, top grade, 5th of 165'] }],
    ['SQL', { cf: ['Kurse, Depots und simulierte Orders', 'Prices, portfolios and simulated orders'], eifer: ['Abfragen optimiert, Datenintegrität gesichert', 'Optimised queries, safeguarded data integrity'], app: ['Datenbankabfragen entworfen und optimiert', 'Designed and optimised database queries'], hka: ['Schwerpunkt datenbankgestützte Systeme', 'Focus on database systems'] }],
    ['TypeScript', { cf: ['Die gesamte Oberfläche', 'The whole interface'] }],
    ['PowerShell', { eifer: ['IT-Abläufe automatisiert', 'Automated IT processes'] }],
    ['Bash', { cf: ['Setup-, Start- und Prüfskripte', 'Setup, start and check scripts'] }],
    ['XML', { eifer: ['Ansichten und Module in Odoo', 'Views and modules in Odoo'] }]]],
  [['Daten und Machine Learning', 'Data and machine learning'], [
    ['NumPy', { cf: ['Rechenkern fast aller Modelle', 'Behind almost every model'] }],
    ['pandas', { cf: ['Kurszeitreihen aus drei Ländern', 'Price series from three countries'] }],
    ['SciPy', { cf: ['Optimierung und Statistik', 'Optimisation and statistics'] }],
    ['scikit-learn', { cf: ['Prognosemodelle mit Walk-forward-Test', 'Forecast models with walk-forward testing'] }],
    [['Neuronale Netze', 'Neural networks'], { cf: ['Netz für die Volatilität und LSTM, beide auf ungesehenen Daten getestet', 'Volatility network and LSTM, both tested on unseen data'] }],
    ['PyTorch', { cf: ['LSTM-Prognose', 'LSTM forecast'] }],
    [['Lokale Sprachmodelle', 'Local language models'], { cf: ['Vega antwortet über Ollama', 'Vega answers through Ollama'] }],
    [['Datenpipelines', 'Data pipelines'], { cf: ['Aktien, ETFs und Fonds, laufend aktualisiert', 'Stocks, ETFs and funds, kept up to date'], eifer: ['Automatische Synchronisation über REST-APIs', 'Automatic sync over REST APIs'] }]]],
  [['Systeme und Werkzeuge', 'Systems and tools'], [
    ['FastAPI', { cf: ['Schnittstelle zwischen Modellen und Oberfläche', 'Connects the models to the interface'] }],
    ['SQLAlchemy', { cf: ['Datenmodell', 'Data model'] }],
    ['SQLite', { cf: ['Lokale Datenbank', 'Local database'] }],
    ['React', { cf: ['Charts, Depot und Handel', 'Charts, portfolio and trading'] }],
    ['REST-APIs', { cf: ['Eigene API und Anbindung von Datenquellen', 'Own API and connected data sources'], eifer: ['Externe Systeme angebunden', 'Connected external systems'], app: ['Schnittstellen für Studierende', 'Interfaces for students'] }],
    ['Docker', { cf: ['Image für den Server', 'Server image'], eifer: ['Entwicklungsumgebungen unter WSL', 'Development environments on WSL'] }],
    ['Git', { cf: ['Branches, Issues und Pull Requests', 'Branches, issues and pull requests'] }],
    ['GitHub Actions', { cf: ['Automatische Prüfungen für Backend, Frontend und C++', 'Automatic checks for backend, frontend and C++'] }],
    [['Automatisierte Tests', 'Automated tests'], { cf: ['pytest für Modelle und API', 'pytest for models and API'], app: ['Tests und Stabilität unter hoher Last', 'Tests and stability under high load'] }],
    ['Odoo ERP', { eifer: ['Module entwickelt und angepasst', 'Built and adapted modules'] }],
    ['Intune / Autopilot', { eifer: ['Geräte automatisch eingerichtet', 'Automated device setup'] }]]],
  [['Finanzmathematik und Risiko', 'Quantitative finance and risk'], [
    [['Value-at-Risk und Expected Shortfall', 'Value at Risk and Expected Shortfall'], { cf: ['Historisch und mit GARCH, geprüft nach Kupiec und Christoffersen', 'Historical and GARCH, tested with Kupiec and Christoffersen'] }],
    [['Portfoliooptimierung', 'Portfolio optimisation'], { cf: ['Minimum-Varianz und Risk Parity', 'Minimum variance and risk parity'] }],
    [['Faktormodelle', 'Factor models'], { cf: ['Nach Barra USE4, getestet an 184 Aktien', 'After Barra USE4, tested on 184 stocks'] }],
    [['Optionsbewertung', 'Option pricing'], { cf: ['Volatilitätsflächen (SVI) und implizite Wahrscheinlichkeiten', 'Volatility surfaces (SVI) and implied probabilities'] }],
    ['Backtesting', { cf: ['Mit Kosten und Signifikanztests', 'With costs and significance tests'] }],
    ['Monte Carlo', { cf: ['Szenarien und wahrscheinliche Spannen', 'Scenarios and likely ranges'] }],
    [['Stresstests', 'Stress tests'], { cf: ['Anhand historischer Krisen', 'Based on historical crises'] }],
    [['Stochastik', 'Probability'], { 'uni-a': ['Schwerpunkt im Studium', 'Focus of the degree'], cf: ['Kursmodelle und Signifikanz', 'Price models and significance'] }]]],
  [['Robotik und Methoden', 'Robotics and methods'], [
    ['ROS 2', { hs: ['Softwarestack für autonomes Fahren', 'Software stack for autonomous driving'] }],
    ['LiDAR', { hs: ['Sensoren zur Umfeldwahrnehmung integriert', 'Integrated sensors for perception'] }],
    [['Zustandsmaschinen', 'State machines'], { hs: ['Supervisor Node und MCU', 'Supervisor node and MCU'] }],
    ['B-Splines', { kar: ['Form der Rennlinie', 'Shape of the racing line'] }],
    [['Numerische Optimierung', 'Numerical optimisation'], { kar: ['Nichtlineare Optimierung der Trajektorie', 'Nonlinear trajectory optimisation'], cf: ['Portfolios und Modellkalibrierung', 'Portfolios and model calibration'] }],
    [['Echtzeitdaten', 'Real-time data'], { kar: ['Algorithmen integriert und beschleunigt', 'Integrated and sped up algorithms'], hs: ['Telemetrie verarbeitet', 'Processed telemetry'], cf: ['Laufende Kurse über WebSockets', 'Live prices over WebSockets'] }],
    [['Objektorientierung', 'Object-oriented programming'], { kit: ['Java-Projekte im ersten Studienjahr', 'Java in the programming course'] }],
    [['Software-Architektur', 'Software architecture'], { hka: ['Schwerpunkt im Studium', 'Focus of the degree'], cf: ['Module von Datenquelle bis Oberfläche', 'Modules from data source to interface'] }],
    ['FPGA', { kit: ['Proseminar „NVM-based FPGAs“, Note 1,0', 'Proseminar “NVM-based FPGAs”, top grade'] }]]]
];
const LOOSE = ['C#', 'Oracle', 'GitLab CI/CD', 'Matplotlib'];
const S = GROUPS.flatMap(g => g[1]), P = CV.E, COL = ['#1d49d8', '#d8402b', '#c98a00'], short = id => P.find(p => p.id === id).short;
let pick = [], all = false, only = false;

$('#skills').innerHTML = GROUPS.map(([t, list]) => `<div class="sg"><h4>${two(t)}</h4><div class="chips">${list.map(s => `<button type="button" aria-pressed="false" data-i="${S.indexOf(s)}">${two(s[0])} <small>${Object.keys(s[1]).length}</small></button>`).join('')}</div></div>`).join('') +
  `<p class="loose">${two(['Kann ich auch: ', 'I also know: '])}${LOOSE.join(', ')}</p>`;

const hits = id => pick.filter(i => S[i][1][id]);
const match = id => pick.length && (all ? hits(id).length === pick.length : hits(id).length > 0);
// Where each region of the diagram sits, in percent. The key lists which circles it belongs to.
const LAYOUT = {
  1: { c: [[50, 50, 40]], at: { 0: [50, 50] } },
  2: { c: [[33, 50, 34], [67, 50, 34]], at: { 0: [16, 50], 1: [84, 50], '01': [50, 50] } },
  3: { c: [[33, 35, 32], [67, 35, 32], [50, 65, 32]], at: { 0: [16, 27], 1: [84, 27], 2: [50, 86], '01': [50, 19], '02': [32, 55], 12: [68, 55], '012': [50, 43] } }
};
function venn() {
  const box = $('#venn'), n = pick.length, l = LAYOUT[n], reg = {};
  for (const p of P) { const k = pick.map((i, j) => S[i][1][p.id] ? j : '').join(''); if (k) (reg[k] ||= []).push(p); }
  box.innerHTML = `<canvas></canvas>` + Object.entries(l.at).map(([k, [x, y]]) => `<div class="reg ${k.length === n && n > 1 ? 'core' : ''}" style="left:${x}%;top:${y}%">${(reg[k] || []).map(p => `<a href="#cv-${p.id}">${p.short}</a>`).join('') || (k.length === n && n > 1 ? `<em>${two(['kein Projekt', 'no project'])}</em>` : '')}</div>`).join('');
  const cv = box.firstChild, r = box.getBoundingClientRect(), W = cv.width = Math.ceil(r.width / 4), H = cv.height = Math.ceil(r.height / 4), c = cv.getContext('2d'), R = Math.min(W, H * 1.25) / 100, ox = (W - R * 100) / 2;
  const at = l.c.map(([x, y, q]) => [ox + x * R, y / 100 * H, q * Math.min(R, H / 96)]);
  // region labels follow the circles, which stay round whatever the shape of the box
  box.querySelectorAll('.reg').forEach((e, i) => { const x = Object.values(l.at)[i][0]; e.style.left = (ox + x * R) / W * 100 + '%'; });
  const rgb = COL.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), im = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let col = null, edge = false, inside = 0; at.forEach(([a, b, q], j) => { const d = Math.hypot(x - a, y - b); if (d < q) { inside++; const s = rgb[j].map(v => 255 - (255 - v) * .42); col = col ? col.map((v, m) => v * s[m] / 255) : s; } if (d < q && d >= q - 1.1) edge = rgb[j]; });
    if (col) { if (inside > 1 && (x + y) % 2 && !edge) col = col.map(v => Math.min(255, v * 1.09)); im.data.set([...(edge || col), 255], (y * W + x) * 4); }
  }
  c.putImageData(im, 0, 0);
}
function grid() {
  const rows = P.filter(p => hits(p.id).length).sort((a, b) => hits(b.id).length - hits(a.id).length);
  $('#venn').innerHTML = `<div class="gridwrap"><table><thead><tr><td></td>${rows.map(p => `<th><a href="#cv-${p.id}">${p.short}</a></th>`).join('')}</tr></thead><tbody>${pick.map(i => `<tr><th>${two(S[i][0])}</th>${rows.map(p => `<td>${S[i][1][p.id] ? '<b></b>' : '<s></s>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function render() {
  const n = pick.length; $('#venn').className = n > 3 ? 'asgrid' : ''; $('#skillout').hidden = !n; $('#skreset').disabled = !n;
  for (const b of $('#skills').querySelectorAll('button')) { const j = pick.indexOf(+b.dataset.i); b.setAttribute('aria-pressed', j >= 0); b.style.background = j >= 0 ? n < 4 ? COL[j] : COL[0] : ''; }
  $('#skany').setAttribute('aria-pressed', !all); $('#skall').setAttribute('aria-pressed', all); $('#skonly').setAttribute('aria-pressed', only);
  $('#cv').classList.toggle('pick', n > 0); $('#cv').classList.toggle('only', n > 0 && only);
  const found = P.filter(p => match(p.id));
  for (const p of P) {
    const e = $('#cv-' + p.id); e.classList.toggle('hit', !!match(p.id)); e.querySelector('.used')?.remove();
    if (match(p.id)) e.insertAdjacentHTML('beforeend', `<div class="used">${hits(p.id).map(i => `<p><b style="background:${n < 4 ? COL[pick.indexOf(i)] : COL[0]}">${two(S[i][0])}</b> ${two(S[i][1][p.id])}</p>`).join('')}</div>`);
  }
  for (const g of document.querySelectorAll('.grp')) g.classList.toggle('none', !g.querySelector('.hit'));
  if (!n) return;
  n > 3 ? grid() : venn();
  const name = i => { const s = S[i][0]; return Array.isArray(s) ? s : [s, s]; }, join = (l, k) => pick.map(i => name(i)[l]).join(k);
  $('#skhead').innerHTML = two(all ? [`${join(0, ' + ')}: ${found.length} ${found.length === 1 ? 'Station' : 'Stationen'}`, `${join(1, ' + ')}: ${found.length} ${found.length === 1 ? 'place' : 'places'}`] : [`${join(0, n > 1 ? ' oder ' : '')}: ${found.length} ${found.length === 1 ? 'Station' : 'Stationen'}`, `${join(1, n > 1 ? ' or ' : '')}: ${found.length} ${found.length === 1 ? 'place' : 'places'}`]);
  $('#sklist').innerHTML = found.map(p => `<li><a href="#cv-${p.id}">${p.short}</a>${hits(p.id).map(i => `<div><b style="background:${n < 4 ? COL[pick.indexOf(i)] : COL[0]}">${two(S[i][0])}</b> ${two(S[i][1][p.id])}</div>`).join('')}</li>`).join('') || `<li>${two(['Diese Kombination kam noch in keinem Projekt vor.', 'No project has used this combination yet.'])}</li>`;
}
$('#skills').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; pick = pick.includes(i) ? pick.filter(x => x !== i) : [...pick, i]; render(); };
$('#skany').onclick = () => { all = false; render(); }; $('#skall').onclick = () => { all = true; render(); }; $('#skonly').onclick = () => { only = !only; render(); };
const clear = () => { pick = []; all = only = false; render(); };
$('#skreset').onclick = clear;
// A bar in the timeline must reach its entry even while a filter hides it.
$('#gantt').addEventListener('click', clear);
let width = 0; const ro = new ResizeObserver(() => { const w = $('#venn').clientWidth; if (w && w !== width) { width = w; if (pick.length && pick.length < 4) venn(); } }); ro.observe($('#venn'));
pick = ['Python', 'SQL', 'C++'].map(k => S.findIndex(s => s[0] === k)); render();
}
