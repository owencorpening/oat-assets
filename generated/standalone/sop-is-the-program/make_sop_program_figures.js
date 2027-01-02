#!/usr/bin/env node
'use strict';
// Draws the three figures of "The SOP Is the Program", 400 pixels wide (the
// article width; 3 pixels to one, so they stay sharp).
//
// Usage: node make_sop_program_figures.js
// Needs puppeteer (from oat-tools/extensions/table-tools, or set PUPPETEER_DIR),
// the Inter font, and Search Grid's repo (~/dev/oat-searchgrid, or set
// SEARCHGRID_DIR). Nothing goes over the network.
// Colors: oat-standards/standards/design-system.md.
//
// - Workbench: our own drawing, one tool for each of the article's five ways.
// - Search Grid: a made-up results page, without and with the extension. The
//   second one runs the extension's own content.js and grid.css, as released
//   (SEARCHGRID_REF). Every title, channel, count and picture on it is made up.
// - CreditLine to Draftsman: the record's fields and the credit's words are the
//   ones in oat-creditline's extension/capture.js (sidecar) and Draftsman's
//   src/imagelib (credit.ts). Ann Lee and the photo are their docs' sample.

const { execFileSync } = require('child_process');
const os = require('os');
const path = require('path');
const dir = process.env.PUPPETEER_DIR || path.join(os.homedir(), 'dev/oat-tools/extensions/table-tools');
const puppeteer = require(path.join(dir, 'node_modules/puppeteer'));
const SEARCHGRID = process.env.SEARCHGRID_DIR || path.join(os.homedir(), 'dev/oat-searchgrid');
const SEARCHGRID_REF = process.env.SEARCHGRID_REF || '2faffe1'; // version 1.5.0
const released = (file) => execFileSync('git', ['-C', SEARCHGRID, 'show', `${SEARCHGRID_REF}:${file}`], { encoding: 'utf8', maxBuffer: 1e8 });

const CSS = `
  *{box-sizing:border-box}
  body{margin:0;background:#fff;font-family:Inter,sans-serif;color:#1E2226}
  #fig{width:400px;padding:12px 10px 10px;background:#fff;font-size:15px;line-height:1.35}
  h1{font-size:21px;line-height:1.2;margin:0 0 4px}
  .sub{font-size:15px;color:#4A5056;margin:0 0 12px}
  .foot{display:flex;justify-content:space-between;font-size:13px;color:#4A5056;margin-top:12px}
  .cap{font-size:14.5px;font-weight:700;margin:12px 0 6px}
  .shot{display:block;width:380px;border:1px solid #9AA0A6;border-radius:6px}
  .box{border-radius:8px;padding:10px 12px}
  .box h2{font-size:17px;margin:0 0 2px}.box p{margin:0;font-size:14.5px}
  .water{background:#005F73;color:#fff}
  .files{display:flex;gap:8px;align-items:stretch}
  .file{border:1.5px solid #4A5056;border-radius:6px;overflow:hidden;background:#fff}
  .file b{display:block;background:#4A5056;color:#fff;font-size:13px;padding:4px 8px}
  .rec{margin:0;padding:7px 9px;font-size:13.5px;line-height:1.45}
  .rec span{color:#4A5056}
  .plus{align-self:center;font-size:22px;font-weight:700}
  .arrow{display:flex;align-items:center;gap:8px;margin:5px 0 5px 24px;font-size:14px;color:#4A5056}
  .article{border:1.5px solid #4A5056;border-radius:6px;padding:10px 12px}
  .line{height:7px;border-radius:4px;background:#D9D6CF;margin:0 0 7px}
  .credit{font-size:14.5px;margin:5px 0 10px}
  .credit u{color:#005F73}`;

const figure = (title, sub, body) =>
  `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>${CSS}</style><body><div id="fig">` +
  `<h1>${title}</h1><p class="sub">${sub}</p>${body}<div class="foot"><div>Figure: OAT</div><div>owensappliedthinking.com</div></div></div>`;

// ---------- 1. The workbench

function workbench() {
  const steel = '#9AA0A6', dark = '#4A5056', water = '#005F73', brass = '#B8860B', light = '#D9A93A';
  // Each tool stands on the bench, which is at y = 190.
  const tools = `
    <path d="M24 190V150q0-8 8-8h12" fill="none" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/>
    <g transform="translate(93 0)"><path d="M-3 190V144h6v46l-3 3z" fill="${steel}"/><rect x="-5" y="137" width="10" height="8" fill="${dark}"/>
      <rect x="-10" y="92" width="20" height="46" rx="8" fill="${water}"/><path d="M-4 98v34M4 98v34" stroke="#94D2BD" stroke-width="2"/></g>
    <g transform="translate(163 0)"><rect x="-5" y="74" width="10" height="92" rx="4" fill="${brass}"/>
      <path d="M-27 166h10l4-4h26v28h-26l-4-4h-10z" fill="${dark}"/><path d="M13 163q16 2 17 13-9-5-17-2z" fill="${dark}"/></g>
    <g transform="translate(205 0)"><rect x="0" y="76" width="56" height="36" rx="9" fill="${water}"/><rect x="56" y="83" width="10" height="22" fill="${dark}"/>
      <path d="M66 90h7l12 4-12 4h-7z" fill="${steel}"/><path d="M12 110h24l-5 56H7z" fill="${water}"/><path d="M36 116q9 2 6 14h-8z" fill="${light}"/>
      <rect x="0" y="164" width="44" height="26" rx="4" fill="${dark}"/></g>
    <g transform="translate(298 0)"><path d="M28 84V62q0-8 8-8h20q8 0 8 8v22" fill="none" stroke="${dark}" stroke-width="7"/>
      <path d="M0 108l12-26h68l12 26z" fill="${light}"/><rect x="0" y="106" width="92" height="84" rx="4" fill="${brass}"/>
      <rect x="0" y="128" width="92" height="4" fill="#7A5A07"/><rect x="37" y="120" width="18" height="20" rx="3" fill="${dark}"/></g>`;
  const label = (x, n, a, b) => `<text x="${x}" y="226" text-anchor="middle" font-size="14" font-weight="700" fill="#1E2226">` +
    `<tspan x="${x}">${a}</tspan>${b ? `<tspan x="${x}" dy="17">${b}</tspan>` : ''}</text>`;
  return figure('Five ways, five tools', 'Ways to hand a computer your work, from the smallest to the largest',
    `<svg viewBox="0 36 400 214" width="400" height="214" style="display:block;margin:0 -10px" font-family="Inter,sans-serif">` +
    `<rect x="0" y="36" width="400" height="154" fill="#F4F1EA"/>${tools}` +
    `<rect x="0" y="190" width="400" height="14" fill="#7A5A07"/><rect x="0" y="190" width="400" height="3" fill="${light}"/>` +
    label(32, 1, 'Scripts') + label(95, 2, 'Reusable', 'prompts') + label(163, 3, 'Skills') + label(243, 4, 'Chrome', 'extensions') + label(344, 5, 'AI', 'plugins') + `</svg>`);
}

// ---------- 2. Search Grid, before and after

// Title, age, views. In the order the made-up site lists them.
const RESULTS = [
  ['Birdhouse from one board', '9 years ago', '2.1M'],
  ['Simple cedar birdhouse', '3 weeks ago', '48K'],
  ['Birdhouse plans, old way', '12 years ago', '860K'],
  ['Birdhouse in an hour', '5 months ago', '120K'],
  ['Which wood to use', '7 years ago', '1.3M'],
  ['Hole sizes explained', '2 days ago', '9K'],
  ['Paint or leave it bare?', '8 months ago', '75K'],
  ['Where to hang it', '6 days ago', '14K'],
  ['Easy to clean design', '2 months ago', '33K'],
  ['Birdhouse for wrens', '4 years ago', '410K'],
  ['Kids build a birdhouse', '10 months ago', '92K'],
  ['Birdhouse with a roof', '3 months ago', '27K'],
  ['Mistakes to avoid', '1 month ago', '51K'],
];
const SHADES = ['#005F73', '#B8860B', '#4A5056', '#0A9396', '#7A5A07'];
const house = (i) => `<svg viewBox="0 0 116 65" style="display:block;width:100%"><rect width="116" height="65" rx="6" fill="${SHADES[i % 5]}"/>` +
  `<path d="M36 30l22-16 22 16z" fill="#F4F1EA"/><path d="M40 30h36v24h-36z" fill="#D9D6CF"/><circle cx="58" cy="40" r="5" fill="#1E2226"/></svg>`;
const SEARCH = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
  html,body{margin:0;background:#fff;color:#0f0f0f;font-family:Roboto,Inter,Arial,sans-serif}
  .bar{margin:10px;border:1px solid #9AA0A6;border-radius:16px;padding:5px 14px;font-size:14px}
  ytd-search{display:block;margin:0 10px}
  ytd-section-list-renderer,ytd-item-section-renderer,yt-lockup-view-model{display:block}
  yt-lockup-view-model{margin-bottom:12px}
  .ytLockupViewModelHorizontal{display:flex}
  .ytLockupViewModelContentImage{margin-right:10px;flex:none;display:block;width:164px}
  h3{font-size:13.5px;line-height:17px;font-weight:600;margin:0 0 2px}
  h3 a{color:inherit;text-decoration:none}
  .ytContentMetadataViewModelMetadataRow{font-size:12.5px;line-height:16px;color:#4A5056}
  .ytContentMetadataViewModelMetadataText{white-space:nowrap}
</style></head><body><div class="bar">birdhouse</div><ytd-search><ytd-section-list-renderer><div id="contents" class="ytd-section-list-renderer">
<ytd-item-section-renderer><div id="contents" class="ytd-item-section-renderer">${RESULTS.map(([title, age, views], i) => {
    const to = `/watch?v=SAMPLE${String(i).padStart(5, '0')}`;
    const text = (t) => `<span class="ytContentMetadataViewModelMetadataText">${t}</span>`;
    return `<yt-lockup-view-model><div class="ytLockupViewModelHorizontal"><a href="${to}" class="ytLockupViewModelContentImage">${house(i)}</a>` +
      `<div class="ytLockupViewModelMetadata"><h3><a href="${to}">${title}</a></h3><div class="ytContentMetadataViewModelMetadataRow">${text(views + ' views')}</div>` +
      `<div class="ytContentMetadataViewModelMetadataRow">${text(age)}</div></div></div></yt-lockup-view-model>`;
  }).join('')}</div></ytd-item-section-renderer></div></ytd-section-list-renderer></ytd-search></body></html>`;

// The same page in the same window, 380 by 462, with or without the extension.
async function results(browser, on) {
  const tab = await browser.newPage();
  await tab.setViewport({ width: 380, height: 462, deviceScaleFactor: 3 });
  await tab.setRequestInterception(true);
  tab.on('request', (r) => r.isNavigationRequest() ? r.respond({ contentType: 'text/html', body: SEARCH }) : r.abort());
  await tab.goto('https://www.youtube.com/results?search_query=birdhouse');
  if (on) { // cards 170 wide (the popup allows 150 to 800), nothing older than a year
    await tab.addStyleTag({ content: released('grid.css') });
    await tab.evaluate(() => {
      const area = (data) => ({ get: (d, cb) => cb({ ...d, ...data }), set: (o, cb) => { Object.assign(data, o); if (cb) cb(); } });
      window.chrome = { runtime: {}, storage: { sync: area({ cardWidth: 170, maxAgeDays: 365 }), local: area({}), onChanged: { addListener() {} } } };
    });
    await tab.addScriptTag({ content: released('content.js') });
    await new Promise((r) => setTimeout(r, 800));
  }
  const seen = await tab.evaluate(() => [...document.querySelectorAll('yt-lockup-view-model')]
    .filter((c) => c.getBoundingClientRect().height && c.getBoundingClientRect().bottom <= innerHeight).map((c) => c.innerText.replace(/\s+/g, ' ')));
  console.log(on ? 'With:' : 'Without:', `${seen.length} whole results in the window\n  ` + seen.join('\n  '));
  const png = await tab.screenshot({ encoding: 'base64' });
  await tab.close();
  return { src: `data:image/png;base64,${png}`, count: seen.length };
}

async function searchGrid(browser) {
  const before = await results(browser, false), after = await results(browser, true);
  const shot = (s) => `<img class="shot" src="${s.src}">`;
  return figure('The same search, without and with Search Grid', 'Sample results in the same small window',
    `<p class="cap">Without: a list, old videos included</p>${shot(before)}<p class="cap">With: a grid, set to the past year</p>${shot(after)}`);
}

// ---------- 3. CreditLine to Draftsman

const PHOTO = (w, h) => `<svg viewBox="0 0 120 80" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" style="display:block"><rect width="120" height="80" fill="#D9A93A"/>` +
  `<circle cx="34" cy="44" r="11" fill="#F4F1EA"/><rect y="54" width="120" height="26" fill="#005F73"/><path d="M82 54l4-34h8l4 34z" fill="#F4F1EA"/><rect x="84" y="11" width="12" height="9" fill="#1E2226"/><path d="M70 60h40" stroke="#94D2BD" stroke-width="2"/></svg>`;
function handoff() {
  const arrow = (text) => `<div class="arrow"><svg width="18" height="26" viewBox="0 0 18 26"><path d="M9 0v20M2 15l7 9 7-9" fill="none" stroke="#B8860B" stroke-width="3.5"/></svg>${text}</div>`;
  const field = (name, value) => `<span>${name}:</span> ${value}<br>`;
  return figure('How an image keeps its credit', 'CreditLine saves it, Draftsman places it',
    `<div class="box water"><h2>CreditLine</h2><p>You save an image from a web page</p></div>${arrow('Two files, same name')}` +
    `<div class="files"><div class="file" style="width:128px"><b>The image</b>${PHOTO(128, 121)}</div><div class="plus">+</div>` +
    `<div class="file" style="flex:1"><b>Its record</b><p class="rec">${field('title', 'Harbor light at dusk')}${field('creator', 'Ann Lee')}${field('license', 'unsplash')}` +
    `${field('creatorUrl', 'the creator’s page')}${field('sourceUrl', 'the photo’s page')}</p></div></div>${arrow('From your image folder')}` +
    `<div class="box water"><h2>Draftsman</h2><p>Reads the record and checks the license. If it’s unknown, you’re asked first.</p></div>${arrow('Image and credit, placed')}` +
    `<div class="article"><div class="line"></div><div class="line" style="width:70%"></div>${PHOTO(210, 140)}<div class="credit">Photo by <u>Ann Lee</u> on <u>Unsplash</u></div>` +
    `<div class="line"></div><div class="line" style="width:45%;margin:0"></div></div><p class="sub" style="font-size:13.5px;margin:8px 0 0">A sample record. Your article, with the credit in it.</p>`);
}

const FIGURES = {
  'sop-is-the-program-diagram-workbench': workbench,
  'sop-is-the-program-diagram-searchGridBeforeAfter': searchGrid,
  'sop-is-the-program-diagram-creditLineToDraftsman': handoff,
};

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const tab = await browser.newPage();
  await tab.setViewport({ width: 400, height: 1000, deviceScaleFactor: 3 });
  for (const [name, draw] of Object.entries(FIGURES)) {
    await tab.setContent(await draw(browser));
    await tab.evaluate(() => document.fonts.ready);
    const el = await tab.$('#fig');
    await el.screenshot({ path: path.join(__dirname, `${name}.png`) });
    const { width, height } = await el.boundingBox();
    console.log(`${name}.png ${Math.round(width)}x${Math.round(height)}`);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
