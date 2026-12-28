#!/usr/bin/env node
'use strict';
// Draws Water Part XII's chart and three diagrams, each at article width and at
// phone width (-phone.png). Styles and sizes are Part XI's
// (../part-11/make_part11_figures.js).
//
// Usage: node make_part12_figures.js
// Needs puppeteer (from oat-tools/extensions/table-tools, or set PUPPETEER_DIR)
// and the Inter font. The chart's numbers come from the CSV beside this script.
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
  svg{display:block}svg text{font-family:Inter,sans-serif}svg text:not([fill]){fill:#1E2226}`;

const figure = (phone, title, sub, body, foot = "The article's proposal, not measured data") =>
  `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>${DIAGRAM_CSS}</style><body><div id="fig" class="${phone ? 'phone' : 'wide'}">` +
  `<h1>${title}</h1><p class="sub">${sub}</p>${body}<div class="foot"><div>${foot}</div><div>owensappliedthinking.com</div></div></div>`;

const text = (x, y, s, o = '') => `<text x="${x}" y="${y}" font-size="13.5" ${o}>${s}</text>`;
const bold = 'font-weight="700"';
const arrow = (x, y1, y2, color) => {
  const d = y2 > y1 ? -9 : 9;
  return `<path d="M${x} ${y1}V${y2 + d}" stroke="${color}" stroke-width="5"/><path d="M${x - 9} ${y2 + d}H${x + 9}L${x} ${y2}Z" fill="${color}"/>`;
};
const panels = list => `<div class="panels">${list.map(([name, svg]) => `<div class="panel"><h2>${name}</h2><svg width="100%" viewBox="0 0 328 230">${svg}</svg></div>`).join('')}</div>`;
const keys = list => `<div class="keys">${list.map(([n, d], i) => `<div class="key"><div class="dot">${i + 1}</div><div><b>${n}</b>${d}</div></div>`).join('')}</div>`;
const dot = (n, x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#1E2226"/><text x="${x}" y="${y + 4.5}" font-size="12.5" ${bold} fill="#fff" text-anchor="middle">${n}</text>`;

function seaLevel(phone) {
  const rows = fs.readFileSync(path.join(__dirname, 'part12-chart-seaLevelMath.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
  const look = [['#4A5056', ' added to the sea'], ['#005F73', ' kept out, in all'], ['#7A5A07', ' every year']];
  const most = Math.max(...rows.map(r => +r[2]));
  return figure(phone, 'What 2,000 km³ does to sea level', 'Millimeters of global sea level',
    rows.map(([name, km3, mm], i) => `<div class="row"><div class="l"><b>${name}</b>${km3 ? ` <span style="white-space:nowrap">${i ? '' : 'about '}${(+km3).toLocaleString('en-US')} km³</span>` : ''}</div>` +
      `<div class="track"><div class="bar" style="width:${mm / most * (phone ? 47 : 68)}%;background:${look[i][0]}"></div><div class="val">${mm} mm${look[i][1]}</div></div></div>`).join('') +
    `<div class="note">The recharge is the article's proposal, held once, at Konikow's ratio of about 360 km³ per millimeter. Sources: Konikow (2011), groundwater lost; NASA, today's rise.</div>`,
    'Chart: OAT');
}

function crust(phone) {
  const land = (level, extra) => `<path d="M0 118L62 66L112 124H216L266 66L328 118V230H0Z" fill="#D9D6CF"/>
    <path id="b" d="M96 138H232L214 208H114Z" fill="#F4F1EA"/>
    <path d="M${96 + (level - 138) * 18 / 70} ${level}H${232 - (level - 138) * 18 / 70}L214 208H114Z" fill="#0A9396"/>
    <path d="M96 138H232L214 208H114Z" fill="none" stroke="#005F73" stroke-width="2"/>${extra}`;
  return figure(phone, 'Loading the crust', 'Pumping takes weight off the rock; recharge puts it back',
    panels([
      ['Pumped out', land(188, arrow(62, 56, 16, '#7A5A07') + arrow(266, 56, 16, '#7A5A07') + dot(1, 164, 44) + text(164, 72, 'Rock around it rises', 'text-anchor="middle"') + text(164, 166, 'Drained aquifer', 'text-anchor="middle"'))],
      ['Recharged', land(144, arrow(164, 78, 132, '#005F73') + dot(2, 164, 44) + text(164, 72, 'Weight returns', 'text-anchor="middle"') + text(164, 181, 'Refilled aquifer', `text-anchor="middle" ${bold} fill="#fff"`))],
    ]) + keys([
      ['Measured', "Rock around California's southern San Joaquin Valley has risen up to 1–3 mm a year as groundwater was pumped out (Amos et al., 2014)."],
      ['Proposed', '2,000 km³ of water weighs 2,000 gigatonnes. Injecting it too fast can trigger earthquakes, so it has to be monitored.'],
    ]), 'Schematic, not to scale. Recharge is the article\'s proposal');
}

function chain(phone) {
  const stages = [
    ['Reliable water', 'The corridor delivers it; recharge raises the water table'],
    ['Wetlands', 'Reanimated as base flow returns'],
    ['Amphibians, insects', 'They live in the reanimated wetlands'],
    ['Migratory birds', 'They feed on the amphibians and insects'],
    ['Apex predators', 'The top of the chain'],
  ];
  return figure(phone, 'The "up-up-up" chain', 'Water first; the rest follows without a "greening" mandate',
    `<div class="stages">${stages.map(([n, t]) => `<div class="stage"><b>${n}</b><span>${t}</span></div>`).join(`<div class="arr">${phone ? '↓' : '→'}</div>`)}</div>` +
    `<div class="aside"><b>What water alone doesn't fix</b>Nitrogen and phosphorus from livestock, poultry and dairy still have to be treated or captured. More water dilutes them but doesn't remove them.</div>`);
}

function wall(phone) {
  const coast = (toe, table, well, extra) => `<path d="M0 62H212L328 112V230H0Z" fill="#D9D6CF"/>
    <path d="${table}V230H0Z" fill="#94D2BD"/>
    <path d="M226 68L${toe} 230H328V112Z" fill="#4A5056"/>
    <path d="M226 68H328V112Z" fill="#005F73"/>
    <path d="M${well} 40V150" stroke="#1E2226" stroke-width="7"/><path d="M${well} 44V148" stroke="#fff" stroke-width="3"/>${extra}`;
  const salt = x => text(x, 206, 'Salt water', `${bold} fill="#fff" text-anchor="middle"`);
  const sea = text(290, 62, 'Sea', 'text-anchor="middle"');
  return figure(phone, 'The hydraulic wall', 'Fresh water under pressure holds the sea out of the ground',
    panels([
      ['Pumped down', coast(96, 'M0 104Q70 112 92 140Q116 112 224 71L226 68', 92, arrow(92, 40, 8, '#7A5A07') + dot(1, 124, 26) + text(142, 31, 'Pumping') + sea + salt(222) + text(12, 206, 'Fresh', bold))],
      ['Pressurized', coast(222, 'M0 84Q100 60 150 66Q200 66 226 68', 150, arrow(150, 6, 38, '#005F73') + dot(2, 182, 26) + text(200, 31, 'Recharge') + sea + salt(281) + text(40, 206, 'Fresh water', bold))],
    ]) + keys([
      ['Salt moves inland', 'Pumping lowers the fresh water, and the sea pushes into the space it leaves.'],
      ['Pressure pushes back', "Orange County, California, has held the sea back with injection barriers since 1965. The article's proposal is to do it at corridor scale."],
    ]), 'Schematic, not to scale');
}

const FIGURES = {
  'part12-chart-seaLevelMath': seaLevel,
  'part12-diagram-crustLoading': crust,
  'part12-diagram-trophicChain': chain,
  'part12-diagram-hydraulicWall': wall,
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
