#!/usr/bin/env node
'use strict';
// Draws Water Part XI's cover and its section 7 pull quote card.
//
// Usage: node make_part11_cover_quote.js
// Needs oat-tools (puppeteer and the shared pull quote card design; set
// OAT_TOOLS_PATH if it is not in ~/dev/oat-tools), oat-standards beside this
// repo (for the Source Serif 4 font) and Inter.
// The cover is the size of Part X's (1733 x 1300). Its photo is in
// water-series/part-11/weston-aqueduct-tunnel-1903; see sources.md.

const fs = require('fs');
const os = require('os');
const path = require('path');
const tools = path.join(process.env.OAT_TOOLS_PATH || path.join(os.homedir(), 'dev/oat-tools'), 'extensions/table-tools');
const puppeteer = require(path.join(tools, 'node_modules/puppeteer'));
const { renderPullquoteHtml, generateQuoteDescriptor } = require(path.join(tools, 'lib/pullquoteCard'));

const QUOTE = 'Water security is counterinsurgency by another name';
const SERIF = path.join(__dirname, '../../../../oat-standards/templates/oat-graphics/fonts/SourceSerif4.woff2');
const PHOTO = path.join(__dirname, '../../../water-series/part-11/weston-aqueduct-tunnel-1903/weston-aqueduct-tunnel-1903.jpg');

// The scan's black border and burned-in caption fall outside the frame.
const cover = (photo, serif) => `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>
  @font-face{font-family:'Source Serif 4';font-weight:200 900;src:url(${serif})}
  *{box-sizing:border-box;margin:0}
  #cover{position:relative;width:1733px;height:1300px;overflow:hidden;background:#1E2226;color:#F4F1EA;text-align:center}
  img{position:absolute;width:1860px;left:-60px;top:-34px;filter:sepia(.28) brightness(.92)}
  .shade{position:absolute;inset:0;background:linear-gradient(rgba(30,34,38,.86),rgba(30,34,38,.8) 38%,rgba(30,34,38,0) 56%,rgba(30,34,38,0) 86%,rgba(30,34,38,.75))}
  .text{position:absolute;left:0;right:0;top:205px}
  .part{font:700 44px Inter;letter-spacing:.14em;color:#D9A93A}
  h1{font:600 132px/1.1 'Source Serif 4',serif;margin:10px 0 18px}
  h2{font:500 58px/1.25 Inter,sans-serif;color:#F4F1EA}
  .mark{position:absolute;right:44px;bottom:34px;font:500 34px Inter,sans-serif}
</style><body style="margin:0"><div id="cover"><img src="${photo}"><div class="shade"></div>
<div class="text"><div class="part">Part XI</div><h1>Who Builds the Builders</h1><h2>The Institutional Problem No One Has Solved</h2></div>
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
  await shoot(cover(data('image/jpeg', PHOTO), data('font/woff2', SERIF)), '#cover', 'part11-cover-whoBuildsTheBuilders.jpg', { type: 'jpeg', quality: 88 });
  await tab.setViewport({ width: 900, height: 600 });
  // Balanced lines, so the last word does not sit alone.
  const card = renderPullquoteHtml(QUOTE).replace('</style>', '.quote-text{text-wrap:balance}</style>');
  await shoot(card, '.pullquote-frame', `part11-pullquote-${generateQuoteDescriptor(QUOTE)}.png`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
