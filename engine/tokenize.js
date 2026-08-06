/**
 * TOKENIZER — Converts hardcoded agent data into {{TOKENS}}.
 * Run once per project to create reusable templates from a live site.
 *
 * Usage (from project root):
 *   node engine/tokenize.js [target-directory]
 *
 * Default target: engine/src/
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'config.json');
const DEFAULT_TARGET = path.join(__dirname, 'src');

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const c = config;

const tokenMap = [
  [`${c.location.city}, ${c.location.state} ${c.location.zip}`, '{{CITY_STATE_ZIP}}'],
  [c.office.address, '{{OFFICE_ADDRESS}}'],
  [c.office.googleMapsEmbed, '{{GOOGLE_MAPS_EMBED}}'],
  [c.brokerage.fullName, '{{BROKERAGE_FULL}}'],
  [c.brokerage.shortName, '{{BROKERAGE_SHORT}}'],
  [c.marketing.specialMove, '{{MARKETING_SPECIAL_MOVE}}'],
  [c.agent.phone.international, '{{PHONE_INTERNATIONAL}}'],
  [c.agent.phone.link, '{{PHONE_LINK}}'],
  [c.agent.phone.display, '{{PHONE_DISPLAY}}'],
  [c.forms.submitEmail, '{{FORM_EMAIL}}'],
  [c.agent.email, '{{EMAIL_ADDRESS}}'],
  [c.site.domain, '{{DOMAIN}}'],
  [c.site.projectSlug, '{{PROJECT_SLUG}}'],
  [c.site.storagePrefix, '{{STORAGE_PREFIX}}'],
  [c.site.gaId, '{{GA_ID}}'],
  [c.site.fbPixelId, '{{FB_PIXEL_ID}}'],
  [c.marketing.yearsExperience, '{{MARKETING_YEARS}}'],
  [c.marketing.yearsInArea, '{{YEARS_IN_AREA}}'],
  [c.location.county, '{{COUNTY}}'],
  [c.location.region, '{{REGION}}'],
  [c.location.lakeAcres, '{{LAKE_ACRES}}'],
  [c.location.lakeName, '{{LAKE_NAME}}'],
  [c.location.nearbyCity2, '{{NEARBY_CITY_2}}'],
  [c.location.nearbyCity, '{{NEARBY_CITY}}'],
  [c.location.stateFull, '{{STATE_FULL}}'],
  [c.location.city, '{{CITY}}'],
  [c.location.zip, '{{ZIP}}'],
  [c.location.state, '{{STATE}}'],
  [c.seo.defaultDescription, '{{DEFAULT_META_DESC}}'],
  [c.seo.defaultOgImage, '{{DEFAULT_OG_IMAGE}}'],
  [c.seo.tagline, '{{TAGLINE}}'],
  [c.agent.fullName, '{{AGENT_FULL_NAME}}'],
  [c.agent.firstName, '{{AGENT_FIRST_NAME}}'],
  [`<div class="nav-logo-icon">${c.agent.initials}</div>`, '<div class="nav-logo-icon">{{INITIALS}}</div>'],
];

function walkDir(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) { walkDir(fullPath, fileList); }
    else { fileList.push(fullPath); }
  }
  return fileList;
}

const TARGET_DIR = process.argv[2] || DEFAULT_TARGET;

console.log('🔧 Tokenizing source files...');
console.log(`   Replacing ${c.agent.fullName}'s data with {{TOKENS}}`);
console.log(`   Target: ${TARGET_DIR}`);
console.log('');

const files = walkDir(TARGET_DIR);
let totalReplacements = 0;

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  if (!['.html', '.js', '.xml', '.txt', '.json'].includes(ext)) continue;
  let content = fs.readFileSync(file, 'utf8');
  let fileChanges = 0;
  for (const [from, to] of tokenMap) {
    const before = content;
    content = content.split(from).join(to);
    if (content !== before) fileChanges++;
  }
  if (fileChanges > 0) {
    fs.writeFileSync(file, content, 'utf8');
    totalReplacements += fileChanges;
    console.log(`   ✓ ${path.relative('.', file)} (${fileChanges} tokens)`);
  }
}

console.log('');
console.log(`✅ Done! Applied ${totalReplacements} token replacements across ${files.length} files.`);
console.log('');
console.log('Next: run `node engine/build.js` to verify the build.');
console.log('');
