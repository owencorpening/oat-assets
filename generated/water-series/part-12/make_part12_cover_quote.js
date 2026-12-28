#!/usr/bin/env node
'use strict';
// Draws Water Part XII's cover and its three pull quote cards.
//
// Usage: node make_part12_cover_quote.js
// Needs oat-tools (puppeteer and the shared pull quote card design; set
// OAT_TOOLS_PATH if it is not in ~/dev/oat-tools), oat-standards beside this
// repo (for the Source Serif 4 font) and Inter.
// The cover is the size of Part X's (1733 x 1300). Its photo is in
// water-series/part-12/watkins-kern-county-artesian-stream-1888; see sources.md.

const fs = require('fs');
const os = require('os');
const path = require('path');
const tools = path.join(process.env.OAT_TOOLS_PATH || path.join(os.homedir(), 'dev/oat-tools'), 'extensions/table-tools');
const puppeteer = require(path.join(tools, 'node_modules/puppeteer'));
const { renderPullquoteHtml, generateQuoteDescriptor } = require(path.join(tools, 'lib/pullquoteCard'));

const QUOTES = [
  'By bundling water, energy, and transport into a single corridor, sabotage becomes self-destructive.',
  'The corridor does not fight wildfires. It restores the hydrology that makes catastrophic wildfire less likely.',
  'Nations pay for the energy and transport corridors; the restoration of their ghost rivers and the stabilization of their lithosphere are "free" geophysical dividends.',
];
const SERIF = path.join(__dirname, '../../../../oat-standards/templates/oat-graphics/fonts/SourceSerif4.woff2');
const PHOTO = path.join(__dirname, '../../../water-series/part-12/watkins-kern-county-artesian-stream-1888/watkins-kern-county-artesian-stream-1888.jpg');

// The scan's gray border falls outside the frame or behind the dark top.
const cover = (photo, serif) => `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>
  @font-face{font-family:'Source Serif 4';font-weight:200 900;src:url(${serif})}
  *{box-sizing:border-box;margin:0}
  #cover{position:relative;width:1733px;height:1300px;overflow:hidden;background:#1E2226;color:#F4F1EA;text-align:center}
  img{position:absolute;width:1860px;left:-60px;top:130px;filter:sepia(.28) brightness(1.3)}
  .shade{position:absolute;inset:0;background:linear-gradient(#1E2226 13%,rgba(30,34,38,.88) 28%,rgba(30,34,38,.72) 38%,rgba(30,34,38,0) 52%,rgba(30,34,38,0) 86%,rgba(30,34,38,.75))}
  .text{position:absolute;left:0;right:0;top:175px}
  .part{font:700 44px Inter;letter-spacing:.14em;color:#D9A93A}
  h1{font:600 132px/1.1 'Source Serif 4',serif;margin:10px 0 18px}
  h2{font:500 58px/1.25 Inter,sans-serif;color:#F4F1EA}
  .mark{position:absolute;right:44px;bottom:34px;font:500 34px Inter,sans-serif}
</style><body style="margin:0"><div id="cover"><img src="${photo}"><div class="shade"></div>
<div class="text"><div class="part">Part XII</div><h1>The 1900 AD Baseline</h1><h2>Geophysical Restoration and the Biological Surge</h2></div>
<div class="mark">owensappliedthinking.com</div></div>`;

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const tab = await browser.newPage();
  const shoot = async (html, selector, file, options) => {
    await tab.setContent(html);
    await tab.evaluate(() => document.fonts.ready);
    await (await tab.$(selector)).screenshot({ path: path.join(__dirname, file), ...options });
    console.log(file);
  };
  await tab.setViewport({ width: 1733, height: 1300 });
  const data = (type, file) => `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
  await shoot(cover(data('image/jpeg', PHOTO), data('font/woff2', SERIF)), '#cover', 'part12-cover-the1900AdBaseline.jpg', { type: 'jpeg', quality: 88 });
  await tab.setViewport({ width: 900, height: 600 });
  // Balanced lines, so the last word does not sit alone.
  for (const quote of QUOTES) {
    const card = renderPullquoteHtml(quote).replace('</style>', '.quote-text{text-wrap:balance}</style>');
    await shoot(card, '.pullquote-frame', `part12-pullquote-${generateQuoteDescriptor(quote)}.png`);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
