#!/usr/bin/env node
/* White-menu guard (idea 7): run before publishing Ruckus.
   Fails if the white sheet style can leak or lose its edge padding:
   1. index.html and public/index.html must be identical.
   2. openSheet must reset classes fully and take white===true only
      (a stray class-name string in the white slot used to leak white
      into dark/glass sheets like «وش يصير الآن»).
   3. No openSheet call may pass a class-name string as 3rd argument,
      or more than 3 arguments.
   4. rkp-sub may only be added inside openSheet.
   5. The unified --rkp-pad rule must exist and no rkp rule may set a
      smaller inline padding (content sticking to edges / clipping). */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const files = ['index.html', 'public/index.html', 'store-chunk.js', 'rcm-chunk.js', 'dev-chunk.js', 'games-chunk.js']
  .filter(f => fs.existsSync(path.join(root, f)));
const src = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(root, f), 'utf8')]));
let fail = 0;
const bad = m => { console.error('FAIL', m); fail++; };

if (src['index.html'] !== src['public/index.html']) bad('index.html != public/index.html');
const html = src['index.html'];
if (!html.includes("if(white===true)sh.classList.add('rkp-sub')")) bad('openSheet white is not strict ===true');
if ((html.match(/sh\.className='sheet'/g) || []).length < 2) bad('openSheet/closeSheet do not fully reset classes');
if (!html.includes('.sheet.rkp-sheet,.sheet.rkp-sub{--rkp-pad:20px;padding-inline:var(--rkp-pad)!important'))
  bad('unified --rkp-pad rule missing');
for (const m of html.matchAll(/\.sheet\.rkp-(?:sheet|sub)[^{]*\{[^}]*padding-inline:(\d+)px/g))
  if (+m[1] < 16) bad('rkp inline padding too small: ' + m[0].slice(0, 80));

/* Scan openSheet(...) calls, tracking strings/templates/brackets so
   top-level commas split the real arguments. */
function* calls(s) {
  const re = /openSheet\(/g; let m;
  while ((m = re.exec(s))) {
    if (s.slice(Math.max(0, m.index - 9), m.index).includes('function')) continue;
    let i = re.lastIndex, depth = 1, args = [''], mode = null, tpl = [];
    while (i < s.length && depth > 0) {
      const c = s[i], n = s[i + 1];
      if (mode === "'" || mode === '"') {
        args[args.length - 1] += c;
        if (c === '\\') { args[args.length - 1] += n || ''; i += 2; continue; }
        if (c === mode) mode = null;
      } else if (mode === '`') {
        args[args.length - 1] += c;
        if (c === '\\') { args[args.length - 1] += n || ''; i += 2; continue; }
        if (c === '$' && n === '{') { tpl.push(depth); depth++; args[args.length - 1] += n; i += 2; mode = null; continue; }
        if (c === '`') mode = null;
      } else if (c === "'" || c === '"' || c === '`') { mode = c; args[args.length - 1] += c; }
      else if (c === '(' || c === '[' || c === '{') { depth++; args[args.length - 1] += c; }
      else if (c === ')' || c === ']' || c === '}') {
        depth--;
        if (depth === 0) break;
        if (tpl.length && depth === tpl[tpl.length - 1]) { tpl.pop(); mode = '`'; }
        args[args.length - 1] += c;
      } else if (c === ',' && depth === 1) args.push('');
      else args[args.length - 1] += c;
      i++;
    }
    yield { at: m.index, args: args.map(a => a.trim()) };
  }
}
let total = 0, white = 0;
for (const [f, s] of Object.entries(src)) {
  if (f === 'public/index.html') continue; // identical copy, checked above
  for (const { at, args } of calls(s)) {
    total++;
    const line = s.slice(0, at).split('\n').length;
    if (args.length > 3) bad(`${f}:${line} openSheet has ${args.length} args`);
    const third = args[2] || '';
    if (third === 'true') white++;
    else if (third && third !== 'false' && third !== 'undefined' && !/^!{0,2}[A-Za-z_$][\w$.]*$/.test(third) && !third.includes('?'))
      bad(`${f}:${line} openSheet 3rd arg is not true/false: ${third.slice(0, 60)}`);
    if ((args[1] || '').includes('online-now-sheet') && third === 'true')
      bad(`${f}:${line} online-now must stay dark glass, never white`);
  }
  for (const m of s.matchAll(/classList\.add\('([a-z0-9-]*-sheet)'\)/g))
    bad(`${f} sheet class added after open: ${m[1]} (pass it in cls instead)`);
  for (const m of s.matchAll(/classList\.add\('rkp-sub'\)/g)) {
    const before = s.slice(Math.max(0, m.index - 40), m.index);
    if (!before.includes('white===true')) bad(`${f} rkp-sub added outside openSheet strict-white`);
  }
}
console.log(`openSheet calls: ${total}, white: ${white}`);
if (fail) { console.error(fail + ' failure(s)'); process.exit(1); }
console.log('white menus OK');
