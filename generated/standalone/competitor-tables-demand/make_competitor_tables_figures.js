#!/usr/bin/env node
'use strict';
// Draws the three figures of "What Competitor Tables Taught Me About Demand",
// 400 pixels wide (the article width; 3 pixels to one, so they stay sharp).
//
// Usage: node make_competitor_tables_figures.js [path to the article]
// Needs puppeteer (from oat-tools/extensions/table-tools, or set PUPPETEER_DIR)
// and the Inter font. Colors: oat-standards/standards/design-system.md.
//
// The jobs are the article's own words, from its "Twelve Jobs" table. Given the
// article, the script stops if its table and the map here don't agree.

const fs = require('fs');
const os = require('os');
const path = require('path');
const dir = process.env.PUPPETEER_DIR || path.join(os.homedir(), 'dev/oat-tools/extensions/table-tools');
const puppeteer = require(path.join(dir, 'node_modules/puppeteer'));

const JOBS = {
  Paid: [
    'Practice my part of a song',
    'Save a court case with a usable citation',
  ],
  Workaround: [
    'Reuse an image from any website and keep its creator and license with it',
    'Take a finished draft to a post ready to publish',
    'Rehearse with the words on a big screen and one phone running the playback',
    'Split a concert recording into songs',
    "Add a public skill to claude.ai when its own directory doesn't have it",
  ],
  Crowded: [
    'Find recent videos in YouTube™ search',
    'Keep my own notes and commands beside my code',
    'Check a speech or article for bad logic',
    'Find, check and install skills for an AI assistant',
    'Find a free picture for an article',
  ],
};
const INSTALLS = 192000, USERS = 494, AXIS = 200000;

const CSS = `
  *{box-sizing:border-box}
  body{margin:0;background:#fff;font-family:Inter,sans-serif;color:#1E2226}
  #fig{width:400px;padding:12px 10px 10px;background:#fff;font-size:15px;line-height:1.35}
  h1{font-size:21px;line-height:1.2;margin:0 0 4px}
  .sub{font-size:15px;color:#4A5056;margin:0 0 14px}
  .foot{display:flex;justify-content:space-between;font-size:13px;color:#4A5056;margin-top:12px}
  table{border-collapse:collapse;width:100%}
  th{text-align:left;font-size:14.5px;padding:7px 9px}
  td{font-size:14.5px;padding:8px 9px;vertical-align:top;border-bottom:1px solid #D9D6CF}
  .old th{background:#4A5056;color:#fff;font-size:14px}.old td{background:#F4F1EA;font-size:14px;padding:6px 9px}
  .new th{background:#005F73;color:#fff}.new td:first-child{font-weight:700;width:45%}
  .cap{font-size:14.5px;font-weight:700;margin:0 0 6px}
  .turn{display:flex;align-items:center;gap:10px;margin:12px 0 10px;font-size:14.5px;color:#4A5056}
  .land{border-radius:26px;overflow:hidden}
  .region{position:relative;padding:12px 14px 14px}
  .region h2{font-size:17px;margin:0;display:flex;justify-content:space-between;align-items:baseline}
  .region h2 span{font-size:14.5px;font-weight:700}
  .region p{margin:0 0 10px;font-size:14px}
  .jobs{columns:2;column-gap:14px;margin:0 0 -9px;padding:0;list-style:none}
  .jobs li{break-inside:avoid;padding-bottom:9px;display:flex;gap:7px;font-size:14px;line-height:1.3}
  .jobs li::before{content:"";flex:none;width:10px;height:10px;border-radius:50%;margin-top:4px;background:currentColor}
  .Paid{background:#005F73;color:#fff}
  .Workaround{background:#F4F1EA;color:#1E2226}
  .Crowded{background:#94D2BD;color:#1E2226}
  .coast{display:block;width:100%;height:16px}
  .bar{margin-bottom:16px}.bar b{display:block;font-size:15.5px}.bar .n{font-size:22px;font-weight:700;margin-top:3px}
  .plot{box-shadow:-1px 0 #9AA0A6;height:34px;display:flex}
  .axis{position:relative;height:20px;border-top:1px solid #4A5056;font-size:13px;color:#4A5056;margin-top:-4px}
  .axis span{position:absolute;top:3px;transform:translateX(-50%)}.axis span:first-child{transform:none}.axis span:last-child{transform:translateX(-100%)}
  .note{font-size:13.5px;color:#4A5056;margin:12px 0 0}`;

const figure = (title, sub, body, credit) =>
  `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>${CSS}</style><body><div id="fig">` +
  `<h1>${title}</h1><p class="sub">${sub}</p>${body}<div class="foot"><div>${credit}</div><div>owensappliedthinking.com</div></div></div>`;

function turned() {
  const rows = [
    ['Find recent videos', 'Use the built-in filters, or an extension'],
    ['Practice my part of a song', 'Split it into parts, or slow it down and loop it'],
    ['Keep an image’s credit with it', 'Copy the credit by hand'],
  ];
  return figure('Turn the table on its side', 'Start from the job, not the product',
    `<p class="cap">The usual table: which product?</p>` +
    `<table class="old"><tr><th></th><th>Product A</th><th>Product B</th><th>Product C</th></tr>` +
    ['Feature 1', 'Feature 2'].map((f, i) => `<tr><td><b>${f}</b></td><td>Yes</td><td>${i ? 'Yes' : 'No'}</td><td>${i ? 'No' : 'Yes'}</td></tr>`).join('') + `</table>` +
    `<div class="turn"><svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="#B8860B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a13 13 0 1 1-1 14"/><path d="M5 2v8h8"/></svg>Turned: each row is a job</div>` +
    `<table class="new"><tr><th>The job</th><th>What people do today</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`,
    'Figure: OAT');
}

function map() {
  const meaning = {
    Paid: 'Real products with real prices',
    Workaround: 'No product does the whole thing',
    Crowded: 'More free tools than anyone could try',
  };
  const fill = { Paid: '#005F73', Workaround: '#F4F1EA', Crowded: '#94D2BD' };
  const names = Object.keys(JOBS);
  const coast = (above, below) => `<svg class="coast" viewBox="0 0 380 16" preserveAspectRatio="none" style="background:${fill[below]}">` +
    `<path fill="${fill[above]}" d="M0 0H380V7C350 18 325 1 290 6S235 17 200 9S140 0 105 8S40 17 0 6Z"/></svg>`;
  const total = Object.values(JOBS).flat().length;
  return figure(`${total} jobs, three regions`, 'What people do about each job today',
    `<div class="land">` + names.map((g, i) => (i ? coast(names[i - 1], g) : '') +
      `<div class="region ${g}"><h2>${g}<span>${JOBS[g].length} jobs</span></h2><p>${meaning[g]}</p>` +
      `<ul class="jobs">${JOBS[g].map(j => `<li><span>${j}</span></li>`).join('')}</ul></div>`).join('') + `</div>`,
    'Figure: OAT');
}

function crowds() {
  const wide = 380; // the plot's width in pixels, for AXIS
  const bar = (name, n, label, color) => `<div class="bar"><b>${name}</b><div class="n" style="color:${color}">${label}</div>` +
    `<div class="plot"><div style="width:${n / AXIS * wide}px;background:${color}"></div></div></div>`;
  return figure('A crowd of users, and a crowd of builders', 'Two free tools, drawn to the same scale',
    bar('One extension for notes beside your code', INSTALLS, 'About 192,000 installs', '#005F73') +
    bar('The most-used logic checker extension I checked', USERS, `${USERS} users`, '#7A5A07') +
    `<div class="axis">${[0, 50, 100, 150, 200].map(k => `<span style="left:${k / 200 * 100}%">${k ? k + ',000' : 0}</span>`).join('')}</div>` +
    `<p class="note">One store counts installs and the other counts users, so read the gap, not the exact ratio.</p>`,
    'Chart: OAT');
}

const FIGURES = {
  'competitor-tables-diagram-turnedTable': turned,
  'competitor-tables-diagram-jobsMap': map,
  'competitor-tables-chart-installsVsUsers': crowds,
};

function check(article) {
  const found = {};
  for (const [, group, job] of fs.readFileSync(article, 'utf8').matchAll(/^\| \*\*(\w+)\*\* \| ([^|]+) \|/gm)) (found[group] ||= []).push(job.trim());
  if (JSON.stringify(found) !== JSON.stringify(JOBS)) throw new Error(`The article's table and the map don't agree:\n${JSON.stringify(found, null, 1)}`);
  console.log('The map has the same jobs as the article: ' + Object.entries(found).map(([g, j]) => `${j.length} ${g.toLowerCase()}`).join(', '));
}

(async () => {
  if (process.argv[2]) check(process.argv[2]);
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const tab = await browser.newPage();
  await tab.setViewport({ width: 400, height: 1000, deviceScaleFactor: 3 });
  for (const [name, draw] of Object.entries(FIGURES)) {
    await tab.setContent(draw());
    await tab.evaluate(() => document.fonts.ready);
    const el = await tab.$('#fig');
    await el.screenshot({ path: path.join(__dirname, `${name}.png`) });
    const { width, height } = await el.boundingBox();
    console.log(`${name}.png ${Math.round(width)}x${Math.round(height)}`);
  }
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
