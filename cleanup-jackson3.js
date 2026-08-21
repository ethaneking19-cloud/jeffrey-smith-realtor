/**
 * CLEANUP PASS 3 — Jeff→Marcus, remove all faith language, fix schools & lake facts
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'dist');

const REPLACEMENTS = [
  // ── Jeff → Marcus (order matters) ──
  ['Jeffrey Smith', 'Marcus Webb'],
  ['Jeff Smith', 'Marcus Webb'],
  ['Jeffrey', 'Marcus'],
  ['Jeff', 'Marcus'],

  // ── Faith language → secular (longest/most specific first) ──
  ['Faith & Real Estate — A Calling, Not Just a Career', 'Real Estate — A Calling, Not Just a Career'],
  ['Guided by Faith, Grounded in Integrity', 'Grounded in Integrity, Driven by Service'],
  ['Faith-Driven Real Estate', 'Trusted West Tennessee Real Estate'],
  ['Faith-Led Service', 'Client-First Service'],
  ['Faith-Led', 'Client-First'],
  ['Faith-Driven', 'Service-Driven'],
  ['Faith & Home', 'Community & Home'],
  ['Kingdom Planting', 'Community Focus'],
  ['Kingdom', 'Community'],
  ['kingdom', 'community'],
  ['faith, family, and future can flourish', 'family and future can flourish'],
  ['your family and faith can flourish', 'your family can flourish'],
  ['where your family and faith can flourish', 'where your family can flourish'],
  ['your faith will be lived out', 'your life will be lived out'],
  ['faith is lived out daily', 'life is lived out daily'],
  ['faith is lived out', 'life is lived out'],
  ['church proximity', 'school proximity'],
  ['Church community', 'Community connections'],
  ['faith family', 'community'],
  ['ministry of helping families', 'mission of helping families'],
  ['God is calling them to plant roots', 'they can put down roots'],
  ['as unto the Lord', 'with care and excellence'],
  ['grow in faith, serve your neighbors', 'grow, serve your neighbors'],
  ["for God's glory", 'for the common good'],
  ['a step of faith', 'a big decision'],
  ["servant's heart", 'client-first approach'],
  ['Called to Serve', 'Found His Calling'],
  ['as a ministry', 'as a vocation'],
  ['active in their local church community', 'active in the Jackson community'],
  ['God bless you on this journey', 'Best of luck on this journey'],
  ['faithful guidance', 'honest guidance'],
  ['Have a blessed day', 'Have a great day'],
  ['faith, integrity, and excellence', 'integrity and excellence'],
  ['faith, and community', 'and community'],
  ['Home as ministry', 'Home as a gathering place'],
  ['Neighborhood to serve', 'Neighborhood to call home'],
  ['Schools & values', 'Schools & programs'],
  ['Unless the Lord builds the house, those who build it labor in vain. — Psalm 127:1', "There's no place like home."],
  ['a ministry of helping families', 'a mission of helping families'],
  ['Felt drawn to real estate as a ministry', 'Felt drawn to real estate as a vocation'],
  ['helping families find home and plant roots', 'helping families find home and put down roots'],
  ['where God is calling them', 'where they can put down roots'],
  ['stewardship', 'stewardship'], // no-op anchor (keeps things simple)

  // ── Schools ──
  ['Dr. William Burrus Elementary', 'North Jackson Elementary'],
  ['Knox Doss Middle at Drakes Creek', 'North Side Middle'],
  ['Moss-Wright Park', 'Cypress Grove Nature Park'],
  ["Campbell's Kitchen", 'The Columns'],
  ['Drakes Creek parks', 'Cypress Grove parks'],
  ['Drakes Creek', 'Cypress Grove'],

  // ── Blog slug ──
  ['moving-to-hendersonville', 'moving-to-jackson'],

  // ── Lake facts (Beech Lake ≈ 1,200 acres) ──
  ['22,500 acres with 440 miles of shoreline, this U.S. Army Corps of Engineers reservoir', '1,200 acres with 10 miles of shoreline, this reservoir'],
  ['Dock permits are regulated by the U.S. Army Corps of Engineers', 'Dock permits are managed by the Tennessee Wildlife Resources Agency'],
  ['<div class="num">22,500</div><div class="lbl">Acres of Lake</div>', '<div class="num">1,200</div><div class="lbl">Acres of Lake</div>'],
  ['<div class="num">440mi</div><div class="lbl">Shoreline</div>', '<div class="num">10mi</div><div class="lbl">Shoreline</div>'],

  // ── Communities meta ──
  ['Jackson, Medina, Goodlettsville, Memphis', 'Jackson, Medina, Three Way, Memphis'],

  // ── Chatbot keyword regex: Hendersonville nbrhds → Jackson ──
  ['/neighborhood|area|community|where.*live|durham|indian lake|millstone|saundersville|cherry grove|lakefront/',
   '/neighborhood|area|community|where.*live|three way|medina|hollywood hills|north jackson|beech bluff|lakefront/'],

  // ── Chatbot faith keyword regex → neutral ──
  ['} else if (/kingdom|planting|church\\b|faith|christian|god|jesus|lord|pray|spiritual|ministry/.test(t)) {',
   '} else if (/community|communities|neighbor/.test(t)) {'],

  // ── Rename "kingdom" quick-reply action label (action key now 'community' via global) ──
  ["{ label: '🌱 Community Focus', action: 'community' }", "{ label: '🏙️ Communities', action: 'community' }"],

  // ── "18+ Years in TN" → align with 12+ experience ──
  ['<div class="num">18+</div><div class="lbl">Years in TN</div>', '<div class="num">12+</div><div class="lbl">Years in TN</div>'],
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

console.log(`✅ Pass 3 complete: ${total} replacements across ${changed} files`);
