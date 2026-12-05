#!/usr/bin/env node
// v3.09 (batch 7b2, Step A3): the test runner behind `npm test` and `npm run test:slow`. Each test file runs in its own
// `node --test` process, as many at once as the machine has cores (EE_JOBS to change it), the longest files first (their last
// times are kept in tests/durations.json, so a slow file never starts last and holds up the end). Nothing about what a test
// checks changes; a file's output is printed whole when it ends, and any failure fails the run.
//   node tests/run.js            the fast suite (tests/*.test.js)
//   node tests/run.js slow       the slow suite (tests/slow/*.test.js)
//   node tests/run.js a.test.js  only these files
//   node tests/run.js balance [map]  v3.10 (batch 7c): the balance tier (tests/balance/*.test.js: spawn-balance, ai-stats) on one map
//                                (EE_MAP for each file), or on every map one after another when none is named
//                                (npm run test:balance -- riftcanyon). Runs in batches that add or change a map (that map), balance
//                                batches and before an App Store release (every map); see CLAUDE.md "Batch rules".
// SOLO files measure real time (music-ui's 2 s crossfade) and run alone once every other file is done.
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const DIR = __dirname, DUR = path.join(DIR, 'durations.json');
const args = process.argv.slice(2), slow = args[0] === 'slow', bal = args[0] === 'balance';
const BAL_MAPS = ['classic', 'twolane', 'threelane', 'riftcanyon'];
if (bal && args[1] && !BAL_MAPS.includes(args[1])) { console.error(`Unknown map ${args[1]} (one of ${BAL_MAPS.join(', ')})`); process.exit(1); }
const tier = d => fs.readdirSync(path.join(DIR, d)).filter(f => f.endsWith('.test.js')).map(f => path.join(DIR, d, f));
const files = slow ? tier('slow') : bal ? (args[1] ? [args[1]] : BAL_MAPS).flatMap(m => tier('balance').map(f => f + '@' + m))
  : args.length ? args.map(f => path.resolve(f)) : fs.readdirSync(DIR).filter(f => f.endsWith('.test.js')).map(f => path.join(DIR, f));
let known = {}; try { known = JSON.parse(fs.readFileSync(DUR, 'utf8')); } catch (e) { /* first run */ }
const key = f => path.relative(DIR, f).split(path.sep).join('/'); // (balance: file@map)
files.sort((a, b) => (known[key(b)] || 60) - (known[key(a)] || 60));
const J = Math.max(1, +process.env.EE_JOBS || os.availableParallelism?.() || os.cpus().length);
const SOLO = new Set(['music-ui.test.js']);
const solo = files.filter(f => SOLO.has(key(f))), pool = files.filter(f => !SOLO.has(key(f)));
const t0 = Date.now(), times = {}, failed = [];
let next = 0, live = 0, tests = 0, pass = 0, fail = 0;
function run(f) {
  return new Promise(res => {
    const [file, map] = f.split('@'), env = map ? Object.assign({}, process.env, { EE_MAP: map }) : process.env; // balance: file@map
    const s = Date.now(), c = spawn(process.execPath, ['--test', '--test-reporter=tap', file], { env });
    let out = ''; c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { out += d; });
    c.on('close', code => {
      times[key(f)] = Math.round((Date.now() - s) / 100) / 10;
      const n = k => { const m = out.match(new RegExp('^# ' + k + ' (\\d+)', 'm')); return m ? +m[1] : 0; };
      tests += n('tests'); pass += n('pass'); fail += n('fail');
      if (code !== 0) { failed.push(key(f)); process.stdout.write(out); }
      console.log(`${code === 0 ? 'ok  ' : 'FAIL'} ${key(f)} (${times[key(f)]} s; ${n('pass')}/${n('tests')})`);
      res();
    });
  });
}
async function worker() { while (next < pool.length) { const f = pool[next++]; live++; await run(f); live--; } }
Promise.all(Array.from({ length: Math.min(J, pool.length) }, worker)).then(async () => {
  for (const f of solo) await run(f);
  const all = Object.assign({}, known, times); fs.writeFileSync(DUR, JSON.stringify(Object.fromEntries(Object.entries(all).sort()), null, 1) + '\n');
  const wall = (Date.now() - t0) / 1000;
  console.log(`\n# files ${files.length}, ${J} at a time\n# tests ${tests}\n# pass ${pass}\n# fail ${fail}\n# wall ${Math.floor(wall / 60)}m${Math.round(wall % 60)}s`);
  if (failed.length) { console.log('# failed files: ' + failed.join(', ')); process.exit(1); }
});
