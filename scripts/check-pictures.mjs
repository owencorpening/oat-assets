#!/usr/bin/env node
// Checks the pictures a change adds or touches. Fails when:
//   - a picture has no source, license or photographer (url.txt, license.txt, photographer.txt in its folder),
//     or that file is empty, a placeholder, or only speaks for other pictures
//   - a picture is renamed or removed while a page in this repo still points to it
//   - a file is too large
// Gaps that were there before the change don't fail it.
//
//   node scripts/check-pictures.mjs                 what you changed since origin/main, committed or not
//   node scripts/check-pictures.mjs --base <commit> since another commit
//   node scripts/check-pictures.mjs --all           the whole repo; lists everything, for docs/provenance-gaps.md
//
// Which files are missing comes from oat-tools' checker, tools/assets/validate-provenance.js, looked for in
// $OAT_TOOLS_PATH or ~/dev/oat-tools. It only sees whether the three files exist, so what they say is read here.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PICTURE = /\.(apng|avif|gif|jpe?g|png|svg|webp)$/i; // the checker's list
const FILES = ['url.txt', 'license.txt', 'photographer.txt'];
const MB = 1024 * 1024;
// On 2026-12-25 one picture of 1,200 was over 5 MB (NASA's Nile Delta, 6.4 MB) and the largest video was 6.4 MB.
const LIMIT = (file) => (PICTURE.test(file) ? 5 : 10) * MB;
const HOW = {
  'url.txt': 'the address of the page it came from, or "Owen Corpening original — " and how it was made',
  'license.txt': 'the license the source page states, or "Owen Corpening original — all rights reserved"',
  'photographer.txt': 'who made it, as the source page names them, or "Owen Corpening"',
};

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * MB, stdio: ['ignore', 'pipe', 'pipe'] });
const list = (...args) => git(...args).split('\0').filter(Boolean);
const dirOf = (file) => path.posix.dirname(file);
const nameOf = (file) => path.posix.basename(file);

// Why this text doesn't say it for this picture, or ''. A line that starts with another picture's name speaks only
// for that one; any other line speaks for the whole folder.
export function whyNot(file, text, picture, pictures) {
  if (!text.trim()) return 'is empty';
  const own = [], shared = [];
  for (const line of text.split(/\r?\n/).filter((l) => l.trim())) {
    const label = line.split(/: |\sshows\s/)[0];
    const named = pictures.filter((p) => label.includes(p));
    if (named.includes(picture)) own.push(line);
    else if (!named.length) shared.push(line);
  }
  const says = (own.length ? own.map((l) => l.replace(/^.*?(: )/, '')) : shared).join('\n').trim();
  if (!says) return "speaks only for other pictures in the folder, and doesn't name this one";
  if (/^data:/i.test(says)) return "holds the picture's own data instead of an address";
  if (/^(unknown\b|\?)/i.test(says) || /^(n\/?a|none|local|tbd|todo|-+)\W*$/i.test(says) || /check manually|\bverify\b/i.test(says)) return `is a placeholder ("${says.split('\n')[0].slice(0, 60)}")`;
  if (file === 'url.txt' && !/https?:\/\/\S+\.\S+|original|generated|made|drawn|rendered/i.test(says)) return `has no address and doesn't say how it was made ("${says.split('\n')[0].slice(0, 60)}")`;
  return '';
}

// { folder: { pictures: [names], texts: { 'url.txt': text } } }. A folder's texts are read only when asked for.
function folders(files, read) {
  const out = new Map();
  for (const f of files) {
    const dir = dirOf(f);
    if (!out.has(dir)) out.set(dir, { pictures: [], texts: {} });
    if (PICTURE.test(f)) out.get(dir).pictures.push(nameOf(f));
    if (FILES.includes(nameOf(f))) Object.defineProperty(out.get(dir).texts, nameOf(f), { enumerable: true, get: () => read(f) });
  }
  return out;
}

// [{ dir, picture, file, why }]. missing(dir, folder) says which of the three files aren't there.
function gaps(tree, dirs, missing) {
  const out = [];
  for (const dir of dirs) {
    const folder = tree.get(dir);
    if (!folder || !folder.pictures.length) continue;
    const absent = missing(dir, folder);
    for (const file of FILES) {
      const text = absent.includes(file) ? null : folder.texts[file] ?? null;
      for (const picture of folder.pictures) {
        const why = text === null ? 'is missing' : whyNot(file, text, picture, folder.pictures);
        if (why) out.push({ dir, picture, file, why });
      }
    }
  }
  return out;
}

function checker(root) {
  const tool = path.join(process.env.OAT_TOOLS_PATH || path.join(os.homedir(), 'dev/oat-tools'), 'tools/assets/validate-provenance.js');
  if (!fs.existsSync(tool)) throw new Error(`oat-tools' checker isn't at ${tool}. Clone https://github.com/owencorpening/oat-tools and set OAT_TOOLS_PATH to it.`);
  const run = spawnSync(process.execPath, [tool, root, '--json'], { encoding: 'utf8', maxBuffer: 64 * MB });
  let report;
  try { report = JSON.parse(run.stdout); } catch { throw new Error(`oat-tools' checker gave no report: ${run.stderr || run.stdout || run.error}`); }
  if (!(report.checkedAssetFolders > 0) || !Array.isArray(report.failures)) throw new Error("oat-tools' checker found no picture folders, so its report can't be right.");
  return new Map(report.failures.map((f) => [f.relPath.split(path.sep).join('/'), f.missing]));
}

// Where a page points: [{ page, line, target, link }], target as a path in this repo.
const PAGES = /\.(md|html?|svg|css)$/i;
const RECORDS = /^docs\/provenance-/; // these name pictures that are gone, on purpose
const OURS = /^https?:\/\/(?:raw\.githubusercontent\.com\/owencorpening\/(?:oat-assets|images)\/(?:refs\/heads\/)?main|github\.com\/owencorpening\/(?:oat-assets|images)\/(?:blob|raw)\/(?:refs\/heads\/)?main)\//i;
function pointers(files) {
  const out = [];
  for (const page of files.filter((f) => PAGES.test(f) && !RECORDS.test(f) && fs.existsSync(f) && fs.statSync(f).size < 2 * MB)) {
    fs.readFileSync(page, 'utf8').split('\n').forEach((full, i) => {
      const text = full.replace(/data:[a-z]+\/[^"')\s]+/gi, 'data:'); // pictures inside the page itself
      for (const m of text.matchAll(/(?:https?:\/\/)?[^\s"'()<>[\]`|,=*]{1,300}\.(?:apng|avif|gif|jpe?g|png|svg|webp)(?![\w-])/gi)) {
        let ref = m[0];
        try { ref = decodeURIComponent(ref); } catch { /* as written */ }
        const link = /[("'=<]$/.test(text.slice(0, m.index)) && !/`$/.test(text.slice(0, m.index));
        if (OURS.test(ref)) out.push({ page, line: i + 1, targets: [ref.replace(OURS, '')], link: true });
        else if (!/^(https?:|data:|\/\/)/i.test(ref)) out.push({ page, line: i + 1, targets: [path.posix.normalize(path.posix.join(dirOf(page), ref)), path.posix.normalize(ref)], link });
      }
    });
  }
  return out;
}

const megabytes = (n) => (n / MB).toFixed(1) + ' MB';
const names = (all) => all.slice(0, 5).join(', ') + (all.length > 5 ? ` and ${all.length - 5} more` : '');
const at = (dir, name) => (dir === '.' ? name : `${dir}/${name}`);

function grouped(found) {
  const groups = new Map();
  for (const g of found) {
    const key = [g.dir, g.file, g.why].join('\n');
    if (!groups.has(key)) groups.set(key, { ...g, pictures: [] });
    groups.get(key).pictures.push(g.picture);
  }
  return [...groups.values()];
}

function main(argv) {
  const all = argv[0] === '--all';
  if (argv.length && !(all && argv.length === 1) && !(argv[0] === '--base' && argv.length === 2)) throw new Error('Usage: check-pictures.mjs [--base <commit> | --all]');
  const root = git('rev-parse', '--show-toplevel').trim();
  process.chdir(root);

  const now = [...new Set(list('ls-files', '-z', '-co', '--exclude-standard'))].filter((f) => fs.existsSync(f) && !f.startsWith('.oat-tools/'));
  const tree = folders(now, (f) => fs.readFileSync(f, 'utf8'));
  const absent = checker(root);
  const missing = (dir) => absent.get(dir) || [];
  const problems = [], notes = [];
  const say = (file, text) => problems.push({ file, text });
  const describe = (g) => `${names(g.pictures)}: ${at(g.dir, g.file)} ${g.why}.`;

  if (all) {
    for (const g of grouped(gaps(tree, [...tree.keys()].sort(), missing))) say(at(g.dir, g.pictures[0]), describe(g));
    for (const f of now.filter((f) => fs.statSync(f).size > LIMIT(f))) say(f, `${f} is ${megabytes(fs.statSync(f).size)}; the limit is ${LIMIT(f) / MB} MB.`);
    const here = new Set(now);
    for (const p of pointers(now)) if (p.link && !p.targets.some((t) => here.has(t))) say(p.page, `${p.page}:${p.line} points to ${p.targets[0]}, which isn't here.`);
    problems.forEach((p) => console.log(p.text));
    console.log(`\n${tree.size ? [...tree.values()].filter((f) => f.pictures.length).length : 0} picture folders, ${problems.length} things to look at.`);
    return 0;
  }

  let base = argv[1] || 'origin/main';
  // A shallow copy, as on GitHub, may not hold the common ancestor.
  try { base = git('merge-base', base, 'HEAD').trim(); } catch { base = git('rev-parse', '--verify', `${base}^{commit}`).trim(); }
  const before = new Map(git('ls-tree', '-r', '-l', '-z', base).split('\0').filter(Boolean).map((l) => {
    const [, size, file] = l.match(/^\S+ \S+ \S+ +(\S+)\t([\s\S]*)$/);
    return [file, Number(size) || 0];
  }));
  const untracked = new Set(list('ls-files', '-z', '-o', '--exclude-standard').filter((f) => !f.startsWith('.oat-tools/')));
  const touched = new Set([...list('diff', '--name-only', '--no-renames', '-z', base), ...untracked]);
  const here = new Set(now);

  // Provenance: what is wrong now and wasn't before, in the folders this change touches.
  const dirs = [...new Set([...touched].map(dirOf))].filter((d) => tree.has(d)).sort();
  const old = folders([...before.keys()].filter((f) => dirs.includes(dirOf(f))), (f) => git('show', `${base}:${f}`));
  const key = (g) => [g.dir, g.picture, g.file, g.why.replace(/\(.*/, '')].join('\n');
  const known = new Set(gaps(old, dirs, (dir, folder) => FILES.filter((f) => !(f in folder.texts))).map(key));
  const found = gaps(tree, dirs, missing);
  for (const g of grouped(found.filter((g) => !known.has(key(g))))) say(at(g.dir, g.pictures[0]), `${describe(g)}\n    Add to it: ${HOW[g.file]}.${tree.get(g.dir).pictures.length > 1 ? `\n    If the folder's pictures differ, one line each: "${g.pictures[0]}: ...".` : ''}`);
  const leftover = grouped(found.filter((g) => known.has(key(g)))).length;
  if (leftover) notes.push(`${leftover} older gap${leftover > 1 ? 's' : ''} in these folders, not counted against this change: node scripts/check-pictures.mjs --all`);

  // A new picture that only an older, folder-wide line speaks for: right for a chart, wrong for someone's photo.
  for (const dir of dirs) {
    const fresh = tree.get(dir).pictures.filter((p) => !before.has(at(dir, p)));
    if (!fresh.length || !before.has(at(dir, 'license.txt')) || found.some((g) => g.dir === dir && fresh.includes(g.picture))) continue;
    if (FILES.some((f) => touched.has(at(dir, f)))) continue;
    notes.push(`${names(fresh)}: new in ${dir}, and covered by what its files already said ("${tree.get(dir).texts['photographer.txt'].trim().split('\n').pop().slice(0, 80)}"). If that isn't true of the new picture, name it in all three files.`);
  }

  const gone = new Set([...touched].filter((f) => PICTURE.test(f) && before.has(f) && !here.has(f)));
  if (gone.size) {
    for (const p of pointers(now)) {
      const target = p.targets.find((t) => here.has(t)) ? null : p.targets.find((t) => gone.has(t));
      if (target) say(p.page, `${p.page}:${p.line} still points to ${target}, which this change renames or removes.\n    Put the picture back under that name, or change the page.`);
    }
    notes.push(`Renamed or removed: ${names([...gone])}. Published articles live outside this repo and can't be checked here, so search oat-content for ${gone.size > 1 ? 'those names' : 'that name'} first.`);
  }

  for (const f of touched) {
    if (!here.has(f)) continue;
    const size = fs.statSync(f).size;
    if (size > LIMIT(f) && !(before.get(f) > LIMIT(f))) say(f, `${f} is ${megabytes(size)}; the limit is ${LIMIT(f) / MB} MB.\n    Save a smaller copy before you add it.`);
  }

  const github = process.env.GITHUB_ACTIONS === 'true';
  const escape = (s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  const property = (s) => escape(s).replace(/:/g, '%3A').replace(/,/g, '%2C');
  for (const p of problems) console.log(github ? `::error file=${property(p.file)}::${escape(p.text)}` : `✗ ${p.text}\n`);
  for (const n of notes) console.log(github ? `::notice::${escape(n)}` : `· ${n}\n`);
  const count = [...touched].filter((f) => PICTURE.test(f) && here.has(f)).length;
  console.log(problems.length ? `${problems.length} problem${problems.length > 1 ? 's' : ''} to fix.` : `Fine: ${count} picture${count === 1 ? '' : 's'} added or changed.`);
  return problems.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(new URL(import.meta.url).pathname)) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 2; }
}
