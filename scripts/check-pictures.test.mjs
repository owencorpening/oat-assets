// node --test scripts/check-pictures.test.mjs
// Runs the check in a small repo made for each test, with the real oat-tools checker.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-pictures.mjs');
const OWN = { 'url.txt': 'Owen Corpening original — drawn by make.py', 'license.txt': 'Owen Corpening original — all rights reserved', 'photographer.txt': 'Owen Corpening' };
const PHOTO = { 'url.txt': 'https://unsplash.com/photos/abc', 'license.txt': 'Unsplash License', 'photographer.txt': 'Ann Lee' };
const inside = (dir, files) => Object.fromEntries(Object.entries(files).map(([k, v]) => [`${dir}/${k}`, v]));

// before: the repo as it was. change: files to write, or null to delete.
function check(before, change, { args = ['--base', 'base'], env = {}, commit = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-pictures-'));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'core.hooksPath=/dev/null', ...a], { cwd: dir, stdio: 'pipe' });
  const put = (files) => Object.entries(files).forEach(([f, v]) => {
    const to = path.join(dir, f);
    if (v === null) return fs.rmSync(to);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, v);
  });
  try {
    git('init', '-q', '-b', 'main');
    put({ 'ok/a.png': 'a', ...inside('ok', OWN), 'other/z.png': 'z', ...inside('other', OWN), ...before });
    git('add', '-A'); git('commit', '-qm', 'before'); git('tag', 'base');
    put(change);
    if (commit) { git('add', '-A'); git('commit', '-qm', 'change', '--allow-empty'); }
    const run = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '', ...env } });
    return { code: run.status, out: run.stdout + run.stderr };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const fails = (r, ...words) => { assert.equal(r.code, 1, r.out); words.forEach((w) => assert.match(r.out, w)); };
const passes = (r) => assert.equal(r.code, 0, r.out);

test('a picture without the files: named, with what is missing and how to add it', () => {
  const r = check({}, { 'new/boat.jpg': 'x' });
  fails(r, /boat\.jpg: new\/url\.txt is missing/, /new\/license\.txt is missing/, /new\/photographer\.txt is missing/, /Add to it: who made it/, /3 problems/);
  fails(check({}, { 'new/boat.jpg': 'x' }, { commit: false }), /url\.txt is missing/);
  passes(check({}, { 'new/boat.jpg': 'x', ...inside('new', PHOTO) }));
  passes(check({}, { 'a folder/my boat.jpg': 'x', ...inside('a folder', PHOTO) }));
});

test('files that say nothing', () => {
  for (const [file, text, why] of [
    ['url.txt', '', /is empty/], ['license.txt', ' \n', /is empty/], ['photographer.txt', 'unknown', /placeholder/], ['license.txt', 'Check manually', /placeholder/],
    ['url.txt', 'local', /placeholder/], ['url.txt', 'data:image/png;base64,iVBOR', /own data/], ['url.txt', 'Pexels', /no address/], ['license.txt', 'Unknown. Check first.', /placeholder/],
  ]) fails(check({}, { 'new/boat.jpg': 'x', ...inside('new', { ...PHOTO, [file]: text }) }), why, /1 problem to fix/);
  passes(check({}, { 'new/art.png': 'x', ...inside('new', { ...PHOTO, 'url.txt': 'N/A, generated with ChatGPT' }) }));
});

test('a folder whose files speak for some pictures only', () => {
  const files = { 'url.txt': 'a.png: https://example.com/a', 'license.txt': 'a.png: CC0', 'photographer.txt': 'a.png: Ann Lee' };
  const before = { 'mix/a.png': 'x', ...inside('mix', files) };
  fails(check(before, { 'mix/b.png': 'x' }), /b\.png: mix\/url\.txt speaks only for other pictures/, /"b\.png: \.\.\."/);
  const more = Object.fromEntries(Object.entries(files).map(([k, v]) => [k, `${v}\n${v.replaceAll('a.png', 'b.png')}`]));
  passes(check(before, { 'mix/b.png': 'x', ...inside('mix', more) }));
  passes(check(before, { 'mix/b.png': 'x', ...inside('mix', { ...files, 'url.txt': files['url.txt'] + '\nAll other images: Owen Corpening original', 'license.txt': files['license.txt'] + '\nAll other images: all rights reserved', 'photographer.txt': files['photographer.txt'] + '\nAll other images: Owen Corpening' }) }));
});

test('a new picture that an older line covers passes, and says so', () => {
  const r = check({}, { 'ok/b.png': 'x' });
  passes(r);
  assert.match(r.out, /b\.png: new in ok, and covered by what its files already said \("Owen Corpening"\)/);
});

test('older gaps: left alone, unless the change adds to them', () => {
  const before = { 'old/a.jpg': 'x', 'old/notes.csv': '1', 'old/license.txt': '' };
  passes(check(before, { 'old/notes.csv': '2' }));
  passes(check(before, { 'old/a.jpg': 'y' }));
  passes(check(before, { 'old/url.txt': 'https://example.com/a' }));
  passes(check(before, { 'ok/a.png': 'b' }));
  fails(check(before, { 'old/b.jpg': 'x' }), /b\.jpg: old\/url\.txt is missing/);
  fails(check(before, { 'old/photographer.txt': 'unknown' }), /placeholder/);
  fails(check({}, { 'ok/license.txt': null }), /a\.png: ok\/license\.txt is missing/);
  fails(check({}, { 'ok/license.txt': '' }), /ok\/license\.txt is empty/);
});

test('renamed or removed while a page still points to it', () => {
  const page = (text) => ({ 'docs/page.md': text });
  for (const text of ['![A](../ok/a.png)', '<img src="https://raw.githubusercontent.com/owencorpening/oat-assets/main/ok/a.png">', 'See https://github.com/owencorpening/images/blob/main/ok/a.png', 'The file `ok/a.png` here']) {
    fails(check(page(text), { 'ok/a.png': null, 'ok/b.png': 'a' }), /docs\/page\.md:1 still points to ok\/a\.png/);
  }
  passes(check(page('![A](../ok/a.png)'), { 'ok/a.png': null, 'ok/b.png': 'a', ...page('![A](../ok/b.png)') }));
  passes(check(page('![A](https://example.com/ok/a.png)'), { 'ok/a.png': null }));
  const r = check({}, { 'ok/a.png': null });
  passes(r);
  assert.match(r.out, /search oat-content/);
});

test('too large', () => {
  const mb = (n) => Buffer.alloc(n * 1024 * 1024 + 1);
  fails(check({}, { 'ok/b.png': mb(5) }), /ok\/b\.png is 5\.0 MB; the limit is 5 MB/);
  passes(check({}, { 'ok/clip.mp4': mb(6) }));
  fails(check({}, { 'ok/clip.mp4': mb(10) }), /limit is 10 MB/);
  passes(check({ 'ok/b.png': mb(6) }, { 'ok/c.txt': 'x' }));
});

test('--all lists everything and never fails', () => {
  const r = check({ 'old/a.jpg': 'x', 'docs/page.md': '![A](../ok/none.png)' }, {}, { args: ['--all'] });
  passes(r);
  assert.match(r.out, /a\.jpg: old\/url\.txt is missing/);
  assert.match(r.out, /docs\/page\.md:1 points to ok\/none\.png/);
});

test('on GitHub, problems are marked on the picture', () => {
  assert.match(check({}, { 'new/boat.jpg': 'x' }, { env: { GITHUB_ACTIONS: 'true' } }).out, /^::error file=new\/boat\.jpg::boat\.jpg: new\/url\.txt is missing\.%0A/m);
});

test('without the oat-tools checker, or a base, it stops with an error instead of passing', () => {
  const r = check({}, {}, { env: { OAT_TOOLS_PATH: '/nonexistent' } });
  assert.equal(r.code, 2);
  assert.match(r.out, /checker isn't at/);
  assert.equal(check({}, {}, { args: ['--base', 'nowhere'] }).code, 2);
});
