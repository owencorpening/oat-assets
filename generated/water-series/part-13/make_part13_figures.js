#!/usr/bin/env node
'use strict';
// Draws Water Part XIII's table image, chart and two diagrams, each at article
// width and at phone width (-phone.png). Styles and sizes are Part XII's
// (../part-12/make_part12_figures.js).
//
// Usage: node make_part13_figures.js
// Needs puppeteer (from oat-tools/extensions/table-tools, or set PUPPETEER_DIR)
// and the Inter font. The table and chart come from the CSVs beside this script.
// Wording is the article's, shortened; see sources.md.

const fs = require('fs');
const os = require('os');
const path = require('path');
const dir = process.env.PUPPETEER_DIR || path.join(os.homedir(), 'dev/oat-tools/extensions/table-tools');
const puppeteer = require(path.join(dir, 'node_modules/puppeteer'));

const DIAGRAM_CSS = `
  *{box-sizing:border-box}
  body{margin:0;background:#fff;font-family:Inter,sans-serif;color:#1E2226}
  #fig{background:#fff;font-size:15px;line-height:1.35}
  #fig.wide{width:700px;padding:16px 14px 12px}
  #fig.phone{width:340px;padding:8px 2px}
  h1{font-size:23px;line-height:1.2;margin:0 0 5px}
  .sub{font-size:16px;color:#4A5056;margin:0 0 18px}
  .foot{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#4A5056;margin-top:18px}
  .phone h1{font-size:20px}.phone .sub{font-size:14.5px;margin-bottom:14px}
  .phone .foot{display:block;font-size:12px;margin-top:14px}
  b{font-weight:700}
  .step{border:1.5px solid #D9D6CF;display:flex}
  .step .n{background:#005F73;color:#fff;font-weight:700;font-size:20px;width:46px;flex:none;display:flex;align-items:center;justify-content:center}
  .step.money .n{background:#4A5056}
  .step .t{padding:10px 14px}
  .step b,.card b{display:block;font-size:16.5px;margin-bottom:2px}
  .who{color:#4A5056;font-size:13px;float:right;margin:2px 0 0 12px}
  .phone .step .n{width:32px;font-size:17px}.phone .step .t{padding:9px 10px}
  .phone .who{float:none;display:block;margin:0 0 2px}
  .down{color:#4A5056;font-size:14px;padding:5px 0 5px 14px}
  .stages{display:flex;align-items:stretch}
  .stage{flex:1;border:1.5px solid #D9D6CF;font-size:13.5px}
  .stage b{display:block;background:#005F73;color:#fff;font-size:15px;padding:8px 9px}
  .stage span{display:block;padding:8px 9px}
  .arr{color:#4A5056;font-size:19px;flex:none;width:20px;display:flex;align-items:center;justify-content:center}
  .phone .stages{display:block}.phone .stage{font-size:14px;display:flex}
  .phone .stage b{width:104px;flex:none;display:flex;align-items:center;font-size:14px;padding:8px}
  .phone .arr{width:auto;height:20px;font-size:16px}
  h2{font-size:16.5px;margin:20px 0 8px}
  .cards{display:flex;gap:12px}.phone .cards{display:block}
  .card{flex:1;border:1.5px solid #D9D6CF;border-top:5px solid #4A5056;padding:10px 12px;font-size:14px}
  .phone .card{margin-bottom:8px}
  .card em{display:block;font-style:normal;font-weight:700;color:#005F73;margin-top:7px}
  .keys{display:grid;grid-template-columns:1fr 1fr;gap:12px 22px;margin-top:16px}
  .phone .keys{display:block}.phone .key{margin-bottom:10px}
  .key{display:flex;gap:10px;font-size:14px}.key b{display:block;font-size:15.5px}
  .dot{flex:none;width:24px;height:24px;border-radius:50%;background:#1E2226;color:#fff;font-weight:700;font-size:13.5px;display:flex;align-items:center;justify-content:center}
  .panels{display:flex;gap:16px}.phone .panels{display:block}
  .panel{width:328px}.phone .panel{width:336px;margin-bottom:14px}
  .panel h2{margin:0 0 6px}
  .row{margin-bottom:16px}.row .l{font-size:15px;margin-bottom:5px}.row .l span{color:#4A5056}
  .track{height:30px;background:#F4F1EA;display:flex;align-items:center}
  .bar{height:100%}.val{font-weight:700;margin-left:9px;white-space:nowrap}
  .note{font-size:13px;color:#4A5056;border-top:1px solid #D9D6CF;padding-top:10px;margin-top:4px}
  .phone .note{font-size:12px}
  .aside{border:1.5px solid #D9D6CF;border-left:5px solid #7A5A07;padding:10px 14px;margin-top:16px}
  .aside b{display:block;font-size:15.5px}
  table{border-collapse:collapse;width:100%}
  th{background:#005F73;color:#fff;text-align:left;font-size:14.5px;padding:9px 11px}
  td{border-bottom:1px solid #D9D6CF;padding:10px 11px;vertical-align:top;font-size:14.5px}
  tr:nth-child(even) td{background:#F4F1EA}td:first-child{font-weight:700}
  .phone th{font-size:12.5px;padding:7px 6px}.phone td{font-size:12.5px;padding:8px 6px}
  .sys{display:flex;align-items:center;border:1.5px solid #D9D6CF;border-left:5px solid #4A5056;margin-bottom:8px;padding:9px 13px}
  .sys.water{border-left-color:#005F73;background:#F4F1EA}
  .sys b{width:185px;flex:none;font-size:15.5px}.sys i{font-style:normal;margin-left:auto;padding-left:12px;color:#4A5056;text-align:right;flex:none}
  .phone .sys{display:block;padding:8px 10px}.phone .sys b{display:block;width:auto}.phone .sys i{display:block;text-align:left;padding:0;font-weight:700}
  svg{display:block}svg text{font-family:Inter,sans-serif}svg text:not([fill]){fill:#1E2226}`;

const figure = (phone, title, sub, body, foot = "The article's proposal, not measured data") =>
  `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>${DIAGRAM_CSS}</style><body><div id="fig" class="${phone ? 'phone' : 'wide'}">` +
  `<h1>${title}</h1><p class="sub">${sub}</p>${body}<div class="foot"><div>${foot}</div><div>owensappliedthinking.com</div></div></div>`;

const csv = name => fs.readFileSync(path.join(__dirname, name), 'utf8').trim().split('\n')
  .map(l => [...l.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].slice(0, 4).map(m => m[2] ?? m[1]).filter((v, i, a) => i < a.length));

function table(phone) {
  const [top, ...rows] = csv('part13-table-deathTolls.csv').map(r => r.slice(0, 3));
  return figure(phone, 'What one corridor touches', 'Deaths a year worldwide, and the part of the corridor that reaches them',
    `<table><tr>${top.map(c => `<th>${c}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>` +
    `<div class="note" style="border:0">The rows overlap, so don't add them up. The deaths are WHO estimates, except floods. The right-hand column is the article's proposal.</div>`,
    'Table: OAT');
}

function tolls(phone) {
  const rows = csv('part13-chart-deathTolls.csv').slice(1).map(r => [r[0], +r[1], r[2]]);
  const colors = ['#0A9396', '#005F73', '#7A5A07', '#4A5056', '#1E2226'];
  const most = Math.max(...rows.map(r => r[1]));
  return figure(phone, 'The one we set out to solve, and the rest', 'Deaths a year worldwide, in millions',
    rows.map(([name, n, year], i) => `<div class="row"><div class="l"><b>${name}</b> <span style="white-space:nowrap">${year}</span></div>` +
      `<div class="track"><div class="bar" style="width:${n / most * (phone ? 72 : 82)}%;background:${colors[i]}"></div><div class="val">${n}</div></div></div>`).join('') +
    `<div class="note">Household smoke also adds to outdoor pollution, so the last bar is smaller than the two above it added together. These are the deaths the corridor's systems could reach, not a count of lives saved. Source: WHO.</div>`,
    'Chart: OAT');
}

function systems(phone) {
  const list = [
    ['Natural gas pipeline', 'Fuel for power, pumping and cooking', 'Earns'],
    ['Power transmission', 'Grid power along the route', 'Earns'],
    ['Rail freight', 'Farm goods out, equipment in', 'Earns'],
    ['Fiber and access road', 'Monitoring, internet, repairs', 'Earns'],
    ['Water main', 'The reason the corridor exists', '1–3% of revenue', 'water'],
  ];
  return figure(phone, 'One right-of-way, five systems', 'Four of them pay for the fifth',
    list.map(([n, d, r, c]) => `<div class="sys ${c || ''}"><b>${n}</b><span>${d}</span><i>${r}</i></div>`).join('') +
    `<div class="note" style="border:0">Revenue shares are Part IX's projections for a 310-mile (500 km) segment: $380 million to $1.3 billion a year in all.</div>`,
    "The series' design. No corridor like it has been built yet");
}

function feeders(phone) {
  const arr = `<div class="arr">${phone ? '↓' : '→'}</div>`;
  const line = l => `<div class="stages" style="margin-bottom:14px">${l.map(([n, t]) => `<div class="stage"><b>${n}</b><span>${t}</span></div>`).join(arr)}</div>`;
  return figure(phone, 'How a pipeline reaches the heart', 'Two feeders of heart disease and stroke, and what replaces them',
    line([['Gas to the kitchen', 'Replaces wood, dung, coal and kerosene'], ['Less smoke indoors', 'Household smoke: 2.9 million deaths a year'], ['Less strain on hearts and lungs', 'Heart disease, stroke, lung disease']]) +
    line([['Rail, gas and grid power', 'Replace diesel trucks and generators'], ['Cleaner air outside', 'Outdoor pollution: 4.5 million deaths a year'], ['Fewer heart attacks and strokes', '68% of outdoor-air deaths are heart disease and stroke']]) +
    `<div class="note">The deaths and the 68% are WHO estimates. The replacements are the article's proposal.</div>`, 'Figure: OAT');
}

const FIGURES = {
  'part13-diagram-fiveSystems': systems,
  'part13-table-deathTolls': table,
  'part13-chart-deathTolls': tolls,
  'part13-diagram-twoFeeders': feeders,
};

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const tab = await browser.newPage();
  for (const [name, draw] of Object.entries(FIGURES)) {
    for (const phone of [false, true]) {
      await tab.setViewport({ width: phone ? 400 : 1600, height: 1000, deviceScaleFactor: phone ? 3 : 2 });
      await tab.setContent(draw(phone));
      await tab.evaluate(() => document.fonts.ready);
      const el = await tab.$('#fig');
      const file = `${name}${phone ? '-phone' : ''}.png`;
      await el.screenshot({ path: path.join(__dirname, file) });
      const { width, height } = await el.boundingBox();
      console.log(`${file} ${Math.round(width)}x${Math.round(height)}`);
    }
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
