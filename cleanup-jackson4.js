/**
 * CLEANUP PASS 4 — Replace Jeff's real domain/email/phone/socials with demo placeholders
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'dist');

const REPLACEMENTS = [
  // ── Domain / canonical URLs ──
  ['jeffrey-smith-realtor.pages.dev', 'jackson-realtor-demo.pages.dev'],
  ['EthanKing19/jeffrey-smith-realtor', 'EthanKing19/jackson-realtor-demo'],

  // ── Jeff's REAL personal info → Marcus placeholders ──
  ['jeffsellsnash@gmail.com', 'marcus.webb@hubcityrealty.com'],
  ['realtorjeffreysmith', 'marcuswebb.realtor'],
  ['jeffrey-w-smith', 'marcus-webb'],
  ['benchmarkrealtytn.com/realestate/agent/jeffrey-smith/', 'zillow.com/profile/marcuswebb-tn'],
  ['benchmarkrealtytn.com', 'hubcityrealty.com'],
  ['jeffrey-smith-analytics-', 'jackson-realtor-analytics-'],
  ['tel:+16159450279', 'tel:+17315550189'],
  ['(615) 945-0279', '(731) 555-0189'],
  ['6159450279', '7315550189'],
  ['615-945-0279', '731-555-0189'],

  // ── CSS header comment ──
  ['JEFFREY SMITH | REALTOR®', 'MARCUS WEBB | REALTOR®'],

  // ── Chatbot leftover faith + action keys ──
  ['transition faithfully', 'transition smoothly'],
  ["action: 'call-jeff'", "action: 'call-agent'"],
  ["'call-jeff':", "'call-agent':"],
  ['Active in local church', 'Active in the local community'],

  // ── HTML comments for communities cards ──
  ['<!-- Goodlettsville -->', '<!-- Three Way -->'],
  ['<!-- Mt. Juliet -->', '<!-- Humboldt -->'],
  ['<!-- Lebanon -->', '<!-- Milan -->'],
  ['<!-- White House -->', '<!-- Lexington -->'],
  ['<!-- Madison -->', '<!-- Brownsville -->'],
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

console.log(`✅ Pass 4 complete: ${total} replacements across ${changed} files`);

// ── Rename blog content file ──
const oldBlog = path.join(ROOT, 'content/blog/2026-07-15-moving-to-hendersonville.md');
const newBlog = path.join(ROOT, 'content/blog/2026-07-15-moving-to-jackson.md');
if (fs.existsSync(oldBlog)) {
  fs.renameSync(oldBlog, newBlog);
  console.log('✅ Renamed blog post file → 2026-07-15-moving-to-jackson.md');
}
