#!/usr/bin/env node
'use strict';
// Draws Water Part XI's two table images and three diagrams, each at article
// width and at phone width (-phone.png).
//
// Usage: node make_part11_figures.js
// Needs puppeteer (from oat-tools/extensions/table-tools, or set PUPPETEER_DIR),
// the Inter font, and Noto Color Emoji for the tables' marks.
// Tables come from the CSVs beside this script. Diagram wording is the
// article's, shortened; see sources.md. Colours follow oat-standards
// standards/table-style-standard.md and standards/design-system.md.

const fs = require('fs');
const os = require('os');
const path = require('path');
const dir = process.env.PUPPETEER_DIR || path.join(os.homedir(), 'dev/oat-tools/extensions/table-tools');
const puppeteer = require(path.join(dir, 'node_modules/puppeteer'));

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// These CSVs have no quoted fields; stop if that ever changes.
function readCsv(name) {
  const text = fs.readFileSync(path.join(__dirname, name), 'utf8');
  if (text.includes('"')) throw new Error(`${name}: quoted fields are not supported`);
  return text.trim().split('\n').map(line => line.split(','));
}

// ---- Tables ----
const TABLE_CSS = `
  body{margin:0;background:#fff;font-family:Arial,sans-serif;color:#000}
  #fig{display:inline-block;padding:16px;background:#fff}
  table{border-collapse:collapse}
  th{background:#005f73;color:#fff;font-weight:bold;text-align:left}
  thead tr{border-bottom:2px solid #94d2bd}
  th,td{border-right:1px solid #94d2bd}
  th:last-child,td:last-child{border-right:none}
  .wide th{font-size:16px;padding:10px 14px;vertical-align:bottom}
  .wide table{width:min-content}
  .wide td{font-size:15px;padding:9px 14px;white-space:nowrap}
  .wide tr.even td{background:#f0f7f8}
  #fig.phone{padding:0;width:340px}
  .phone table{width:340px}
  .phone th,.phone td{text-align:center;padding:6px 3px;line-height:1.25}
  .phone th{font-size:10.5px}
  .phone td{font-size:12.5px}
  .phone td.req{background:#f0f7f8;font-weight:bold;text-align:left;font-size:13.5px;padding:7px 8px;border-top:1px solid #94d2bd}
  .phone td i{display:block;font-style:normal;font-size:11px}`;

function table(csv, phone) {
  const [head, ...rows] = readCsv(csv);
  let html;
  if (phone) {
    // Each requirement is a full-width band over its row of answers.
    const cell = c => esc(c).replace(/ (\(.*\))$/, ' <i>$1</i>');
    html = `<thead><tr>${head.slice(1).map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>` +
      rows.map(r => `<tr><td class="req" colspan="${r.length - 1}">${esc(r[0])}</td></tr>` +
        `<tr>${r.slice(1).map(c => `<td>${cell(c)}</td>`).join('')}</tr>`).join('') + '</tbody>';
  } else {
    // Headers wrap between words (never at a hyphen) so a wide table stays
    // readable at the site's 560 px column.
    const words = h => h.split(' ').map(x => `<span style="white-space:nowrap">${esc(x)}</span>`).join(' ');
    html = `<thead><tr>${head.map(h => `<th>${words(h)}</th>`).join('')}</tr></thead><tbody>` +
      rows.map((r, i) => `<tr class="${i % 2 ? 'odd' : 'even'}">${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') + '</tbody>';
  }
  return page(TABLE_CSS, phone, `<table>${html}</table>`);
}

// ---- Diagrams ----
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
  svg{display:block}svg text{font-family:Inter,sans-serif}svg text:not([fill]){fill:#1E2226}`;

const page = (css, phone, body) => `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>${css}</style><body><div id="fig" class="${phone ? 'phone' : 'wide'}">${body}</div>`;
const diagram = (phone, title, sub, body) => page(DIAGRAM_CSS, phone, `<h1>${title}</h1><p class="sub">${sub}</p>${body}` +
  `<div class="foot"><div>The article's proposal, not measured data</div><div>owensappliedthinking.com</div></div>`);

function ladder(phone) {
  const steps = [
    ['Public audit finding', 'SIDC acts', 'The finding is public and sets a deadline to fix.', 'Deadline missed'],
    ['Downgrade', 'SIDC acts', "SIDC downgrades the segment's certification.", "Triggers covenants already in the corridor's bonds and insurance"],
    ['Covenant trigger', 'The money reacts', 'Insurance premiums rise. Expansion financing for that country pauses.', 'Persistent non-compliance'],
    ['Decertification', 'SIDC acts', "The segment drops out of the expansion template. The host's next corridor is priced as an uncertified project."],
  ];
  const indent = phone ? 0 : 34;
  return diagram(phone, "SIDC's enforcement ladder", 'SIDC tells the truth in public and lets the money react',
    steps.map(([name, who, text, next], i) =>
      `<div class="step${who === 'SIDC acts' ? '' : ' money'}" style="margin-left:${i * indent}px;margin-right:${(3 - i) * indent}px"><div class="n">${i + 1}</div><div class="t" style="flex:1"><span class="who">${who}</span><b>${name}</b>${text}</div></div>` +
      (next ? `<div class="down" style="margin-left:${(i + 1) * indent}px">↓&ensp;${next}</div>` : '')).join(''));
}

function lifecycle(phone) {
  const stages = [
    ['Mobilize', 'Move people, equipment and factory-built components to the site'],
    ['Build', "100–200 km sections on SIDC's standard"],
    ['Train', 'Local engineers and operators work beside GER crews from the first month'],
    ['Hand off', 'Local operators run the systems themselves; GER leaves after 2–3 years of support'],
    ['Demobilize', 'Leave no permanent garrison, office or dependency'],
  ];
  const groups = [
    ['Permanent core', 'Senior engineers, project managers, commissioning specialists and trainers', 'Moves: carries the standard from build to build'],
    ['Surge workforce', 'Contractors and subcontractors under GER supervision; most should be local', 'Flexes: hired per build'],
    ['Trainee pipeline', 'Host-country engineers and technicians who join each build and certify', "Stays: the national utility's operators when GER leaves"],
  ];
  return diagram(phone, 'The GER lifecycle', 'Arrive, build, teach, leave',
    `<div class="stages">${stages.map(([n, t]) => `<div class="stage"><b>${n}</b><span>${t}</span></div>`).join(`<div class="arr">${phone ? '↓' : '→'}</div>`)}</div>` +
    `<h2>Three workforce groups on every build</h2>` +
    `<div class="cards">${groups.map(([n, t, e]) => `<div class="card"><b>${n}</b>${t}<em>${e}</em></div>`).join('')}</div>`);
}

function corridor(phone) {
  const w = phone ? 336 : 672, h = phone ? 262 : 268;
  const x = f => Math.round(w * f);
  const [a, b] = [118, 164];              // the two parallel lines
  const [l, r] = phone ? [x(0.14), x(0.86)] : [x(0.2), x(0.8)]; // shared segment
  const [t, bot] = [74, h - 12];
  const px = x(phone ? 0.33 : 0.38), vx = x(phone ? 0.68 : 0.64), fs = phone ? 12 : 14.5;
  const dot = (n, cx, cy) => `<circle cx="${cx}" cy="${cy}" r="12" fill="#1E2226"/><text x="${cx}" y="${cy + 4.7}" font-size="13.5" font-weight="700" fill="#fff" text-anchor="middle">${n}</text>`;
  const valve = y => `<path d="M${vx - 11} ${y - 10}L${vx + 11} ${y + 10}V${y - 10}L${vx - 11} ${y + 10}Z" fill="#fff" stroke="#1E2226" stroke-width="2"/>`;
  const power = cx => `<path d="M${cx} ${h - 50}V${b + 14}" stroke="#7A5A07" stroke-width="2.5" stroke-dasharray="5 3"/><rect x="${cx - 14}" y="${h - 52}" width="28" height="28" fill="#fff" stroke="#7A5A07" stroke-width="2"/><path d="M${cx + 3} ${h - 48}l-9 12h6l-3 9 9-12h-6z" fill="#7A5A07"/>`;
  const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w / 2}" height="${h}" fill="#E6F0F2"/><rect x="${w / 2}" width="${w / 2}" height="${h}" fill="#F4F1EA"/>
    <text x="10" y="22" font-size="${fs}" font-weight="700">One authority</text>
    <text x="${w - 10}" y="22" font-size="${fs}" font-weight="700" text-anchor="end">Another authority</text>
    <path d="M${w / 2} 48V${h}" stroke="#4A5056" stroke-width="2" stroke-dasharray="7 5"/>
    <text x="${w / 2}" y="42" font-size="${fs}" fill="#4A5056" text-anchor="middle">Front line</text>
    <rect x="${l}" y="${t}" width="${r - l}" height="${bot - t}" fill="#fff" fill-opacity=".6" stroke="#005F73" stroke-width="2.5"/>
    <g stroke="#005F73" stroke-width="7" fill="none"><path d="M0 ${a}H${w}M0 ${b}H${w}"/></g>
    ${power(px - 28)}${power(px + 28)}
    <rect x="${px - 42}" y="${a - 15}" width="84" height="${b - a + 30}" fill="#005F73"/>
    <text x="${px}" y="${(a + b) / 2 - 4}" font-size="13.5" font-weight="700" fill="#fff" text-anchor="middle">Pumping</text>
    <text x="${px}" y="${(a + b) / 2 + 13}" font-size="13.5" font-weight="700" fill="#fff" text-anchor="middle">station</text>
    ${valve(a)}${valve(b)}
    ${dot(1, l, t)}${dot(2, px + 42, a - 15)}${dot(3, px, h - 38)}${dot(4, vx, (a + b) / 2)}
  </svg>`;
  const keys = [
    ['Shared segments', 'The same line serves both sides, so damage is shared too.'],
    ['Neutral operator', 'A neutral party runs the shared segments.'],
    ['Redundant power', 'The pumps do not depend on a single supply.'],
    ['No single chokepoint', 'No single valve that one faction can close on another.'],
  ];
  return diagram(phone, 'A corridor through divided territory', 'Designed so that neither side can cut off the other',
    svg + `<div class="keys">${keys.map(([n, d], i) => `<div class="key"><div class="dot">${i + 1}</div><div><b>${n}</b>${d}</div></div>`).join('')}</div>`);
}

const FIGURES = {
  'part11-table-sidcRequirements': p => table('part11-table-sidcRequirements.csv', p),
  'part11-table-gerRequirements': p => table('part11-table-gerRequirements.csv', p),
  'part11-diagram-enforcementLadder': ladder,
  'part11-diagram-gerLifecycle': lifecycle,
  'part11-diagram-dividedTerritory': corridor,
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
