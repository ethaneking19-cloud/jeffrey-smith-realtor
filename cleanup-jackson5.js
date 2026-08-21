/**
 * CLEANUP PASS 5 — Fix chatbot regexes, Jeff comments, rename neighborhood pages
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'dist');

const REPLACEMENTS = [
  // ── Chatbot keyword regexes ──
  ['/contact|call|talk|speak|phone|email|jeff|agent/', '/contact|call|talk|speak|phone|email|marcus|agent/'],
  ['/community|planting|church\\b|faith|christian|god|jesus|lord|pray|spiritual|ministry/', '/community|communities|neighbor/'],

  // ── idx.js comments ──
  ['QUICK SETUP FOR JEFF:', 'QUICK SETUP:'],
  ["search.jeffreysmithrealtor.com", 'search.marcuswebb.com'],

  // ── robots.txt sitemap ──
  ['https://jeffreysmithrealtor.com/sitemap.xml', 'https://jackson-realtor-demo.pages.dev/sitemap.xml'],

  // ── Neighborhood URL renames (URLs first, then bare slugs) ──
  ['neighborhood-cherry-grove', 'neighborhood-beech-bluff'],
  ['neighborhood-durham-farms', 'neighborhood-three-way'],
  ['neighborhood-indian-lake', 'neighborhood-north-jackson'],
  ['neighborhood-millstone', 'neighborhood-medina'],
  ['neighborhood-old-hickory-lake', 'neighborhood-beech-lake'],
  ['neighborhood-saundersville', 'neighborhood-hollywood-hills'],
  ['cherry-grove', 'beech-bluff'],
  ['durham-farms', 'three-way'],
  ['indian-lake', 'north-jackson'],
  ['millstone', 'medina'],
  ['old-hickory-lake', 'beech-lake'],
  ['saundersville', 'hollywood-hills'],
];

const TEXT_EXTENSIONS = new Set(['.html', '.js', '.json', '.md', '.css', '.xml', '.txt', '.yml', '.yaml', '.toml']);

function walk(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, list);
    else list.push(full);
  }
  return list;
}

let total = 0;
let changed = 0;
const files = walk(ROOT).filter(f => TEXT_EXTENSIONS.has(path.extname(f).toLowerCase()));

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let fileChanged = 0;
  for (const [from, to] of REPLACEMENTS) {
    const count = content.split(from).length - 1;
    if (count > 0) {
      content = content.split(from).join(to);
      fileChanged += count;
    }
  }
  if (fileChanged > 0) {
    fs.writeFileSync(file, content, 'utf8');
    total += fileChanged;
    changed++;
  }
}

console.log(`✅ Pass 5 content replacements: ${total} across ${changed} files`);

// ── Rename neighborhood detail files ──
const RENAMES = [
  ['neighborhood-cherry-grove.html', 'neighborhood-beech-bluff.html'],
  ['neighborhood-durham-farms.html', 'neighborhood-three-way.html'],
  ['neighborhood-indian-lake.html', 'neighborhood-north-jackson.html'],
  ['neighborhood-millstone.html', 'neighborhood-medina.html'],
  ['neighborhood-old-hickory-lake.html', 'neighborhood-beech-lake.html'],
  ['neighborhood-saundersville.html', 'neighborhood-hollywood-hills.html'],
];

for (const [from, to] of RENAMES) {
  const oldPath = path.join(ROOT, from);
  const newPath = path.join(ROOT, to);
  if (fs.existsSync(oldPath)) {
    fs.renameSync(oldPath, newPath);
    console.log(`✅ Renamed ${from} → ${to}`);
  } else {
    console.log(`⚠️  Not found (skipped): ${from}`);
  }
}
