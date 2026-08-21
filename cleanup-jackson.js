/**
 * CLEANUP — Replace hardcoded Hendersonville content with Jackson, TN content
 * Runs on the built dist/ directory after `node engine/build.js`.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'dist');

// Ordered replacements — most specific first
const REPLACEMENTS = [
  // Neighborhood names (specific phrases before generic)
  ['The Streets of Indian Lake', 'Vann Drive shopping district'],
  ['Indian Lake Peninsula', 'North Jackson'],
  ['Indian Lake Elementary', 'North Jackson Elementary'],
  ['Indian Lake', 'North Jackson'],
  ['Durham Farms', 'Three Way'],
  ['Millstone', 'Medina'],
  ['Saundersville Station', 'Hollywood Hills'],
  ['Saundersville', 'Hollywood Hills'],
  ['Cherry Grove & Winding Way', 'Beech Bluff'],
  ['Cherry Grove', 'Beech Bluff'],
  ['Cherokee Woods', 'Spring Creek'],
  ['Windstar Bay', 'Beech Lake Shores'],

  // Lake
  ['Old Hickory Lake Communities', 'West Tennessee Lake Communities'],
  ['Old Hickory Lake', 'Beech Lake'],
  ['Old Hickory', 'Beech'],

  // Cities / counties
  ['Hendersonville', 'Jackson'],
  ['Sumner County', 'Madison County'],
  ['Gallatin', 'Humboldt'],

  // Brokerage
  ['Benchmark Realty', 'Hub City Realty Group'],

  // Schools
  ['Station Camp High', 'North Side High'],
  ['Station Camp Elementary', 'Three Way School'],
  ['Station Camp Middle', 'North Side Middle'],
  ['Station Camp', 'North Side'],
  ['Beech High', 'South Side High'],
  ['Beech Elementary', 'South Elementary'],

  // Parks / landmarks
  ['Drakes Creek Park', 'Cypress Grove Nature Park'],

  // Nearby big city — Memphis is Jackson's regional hub (not Nashville)
  ['Nashville', 'Memphis'],
];

const TEXT_EXTENSIONS = new Set([
  '.html', '.js', '.json', '.md', '.css', '.xml', '.txt', '.yml', '.yaml', '.toml',
]);

function walk(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, list);
    else list.push(full);
  }
  return list;
}

let totalFiles = 0;
let totalReplacements = 0;
const perFile = {};

const files = walk(ROOT).filter(f => TEXT_EXTENSIONS.has(path.extname(f).toLowerCase()));

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = 0;
  for (const [from, to] of REPLACEMENTS) {
    const before = content.split(from).length - 1;
    if (before > 0) {
      content = content.split(from).join(to);
      changed += before;
    }
  }
  if (changed > 0) {
    fs.writeFileSync(file, content, 'utf8');
    totalFiles++;
    totalReplacements += changed;
    perFile[path.relative(ROOT, file)] = changed;
  }
}

console.log(`✅ Cleanup complete: ${totalReplacements} replacements across ${totalFiles} files`);
console.log('');
console.log('Files changed:');
for (const [f, n] of Object.entries(perFile).sort((a, b) => b[1] - a[1])) {
  console.log(`  ${n.toString().padStart(3)}  ${f}`);
}
