// The hand-run helpers in this folder. A stand-in for the browser writes down the
// address it is given, and one for kdialog gives the answer, so no window opens.
//   node --test scripts/old-scripts.test.mjs
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITES = ' site:unsplash.com OR site:pexels.com OR site:pixabay.com';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'old-scripts-'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const bin = path.join(tmp, 'bin');
const opened = path.join(tmp, 'opened');
fs.mkdirSync(bin);
const standIn = (name, body) => fs.writeFileSync(path.join(bin, name), '#!/bin/bash\n' + body + '\n', { mode: 0o755 });
// Written whole, then renamed, so a half-written address is never read.
standIn('xdg-open', 'printf "%s\\n" "$@" > "$OPENED.part" && mv "$OPENED.part" "$OPENED"');
standIn('kdialog', 'printf "%s\\n" "$ANSWER"');

// Runs a script; gives its result and the address the browser got, or null.
async function run(script, args = [], answer = '') {
  fs.rmSync(opened, { force: true });
  const r = spawnSync('bash', [path.join(HERE, script), ...args],
    { cwd: tmp, encoding: 'utf8', env: { ...process.env, PATH: bin + path.delimiter + process.env.PATH, OPENED: opened, ANSWER: answer } });
  // The browser is started in the background, so give it a moment.
  for (let i = 0; i < (r.status === 0 && (args.length || answer) ? 100 : 5) && !fs.existsSync(opened); i++) await new Promise((done) => setTimeout(done, 50));
  return { ...r, address: fs.existsSync(opened) ? fs.readFileSync(opened, 'utf8').trimEnd() : null };
}

function searchedFor(address) {
  const url = new URL(address);
  assert.equal(url.origin + url.pathname, 'https://www.google.com/search');
  assert.deepEqual([...url.searchParams.keys()], ['q', 'tbm']);
  assert.equal(url.searchParams.get('tbm'), 'isch');
  assert.equal(url.hash, '');
  return url.searchParams.get('q');
}

const WORDS = ['frogs', 'red boat', 'O\'Hara "blue" boat', 'sea/river\\lake', 'salt & vinegar #1 100%? a+b=c', '-n $HOME `date` $(date) *', 'café 水'];

test('freeimg.sh searches for the words it is given', async () => {
  for (const words of WORDS) {
    const r = await run('freeimg.sh', [words]);
    assert.deepEqual([r.status, r.stderr], [0, ''], words);
    assert.equal(searchedFor(r.address), words + SITES);
  }
  assert.equal(searchedFor((await run('freeimg.sh', ['red', 'boat', 'at sea'])).address), 'red boat at sea' + SITES);
});

test('freeimg.sh with no words says how to use it and opens nothing', async () => {
  const r = await run('freeimg.sh');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^Usage: freeimg/);
  assert.equal(r.address, null);
});

test('freeimg-gui searches for what was typed, and Cancel opens nothing', async () => {
  for (const words of WORDS.filter((w) => !w.startsWith('-'))) {
    const r = await run('freeimg-gui', [], words);
    assert.deepEqual([r.status, r.stderr], [0, ''], words);
    assert.equal(searchedFor(r.address), words + SITES);
  }
  const cancelled = await run('freeimg-gui');
  assert.deepEqual([cancelled.status, cancelled.address], [0, null]);
});

// Needs numpy, scipy and Pillow, which GitHub's computer doesn't have. ffmpeg isn't needed: stills only.
const ready = spawnSync('python3', ['-c', 'import numpy, scipy, PIL']).status === 0;
test('the cornerstone scripts still make the stills in brand/', { skip: ready ? false : 'needs numpy, scipy and Pillow' }, () => {
  const brand = path.join(HERE, '..', 'brand', 'oat-cornerstone');
  const out = path.join(tmp, 'stills with spaces');
  const python = (...args) => {
    const r = spawnSync('python3', args, { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  python(path.join(HERE, 'cornerstone-night.py'), 'spotlight', out, '--frames', '0');
  python(path.join(HERE, 'cornerstone-night.py'), 'storm', out, '--frames', '0');
  python(path.join(HERE, 'cornerstone-snow.py'), path.join(brand, 'oatCornerstoneBuilding.png'), out, '--frames', '0');
  // Another version of numpy may round a color differently, so a step or two is fine.
  const compare = 'import sys, numpy as np; from PIL import Image; a, b = (np.asarray(Image.open(f).convert("RGB")).astype(int) for f in sys.argv[1:]); print(a.shape == b.shape and abs(a - b).max() <= 2)';
  for (const f of ['night/cornerstone-night-spotlight.png', 'night/cornerstone-night-storm.png', 'winter/cornerstone-snow.png']) {
    assert.equal(python('-c', compare, path.join(out, path.basename(f)), path.join(brand, f)), 'True', f);
  }
});
