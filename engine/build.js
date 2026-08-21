/**
 * REALTOR WEBSITE BUILDER
 * =======================
 * Zero-dependency build script. Reads config.json from project root,
 * processes all files in engine/src/, replaces {{TOKENS}} with config values,
 * and outputs a complete site to dist/.
 *
 * Usage (from project root):
 *   node engine/build.js
 *
 * For a new client, you only need to edit config.json.
 * The engine/src/ files are pre-tokenized templates — don't edit them directly
 * unless you're changing the site structure itself.
 */

const fs = require('fs');
const path = require('path');

// ── Paths (relative to this file in engine/) ─────────────────────────
const ROOT = path.join(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'config.json');
const SRC_DIR = path.join(__dirname, 'src');
const DIST_DIR = path.join(ROOT, 'dist');

// ── Load config ────────────────────────────────────────────────────
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const c = config; // shorthand

// ── Build replacement map (token → value) ──────────────────────────
const replacements = [
  ['{{AGENT_FULL_NAME}}',        c.agent.fullName],
  ['{{AGENT_FIRST_NAME}}',       c.agent.firstName],
  ['{{HEADSHOT}}',               c.agent.headshot],
  ['{{INITIALS}}',               c.agent.initials],
  ['{{EMAIL_ADDRESS}}',          c.agent.email],
  ['{{PHONE_DISPLAY}}',          c.agent.phone.display],
  ['{{PHONE_LINK}}',             c.agent.phone.link],
  ['{{PHONE_INTERNATIONAL}}',    c.agent.phone.international],
  ['{{BROKERAGE_FULL}}',         c.brokerage.fullName],
  ['{{BROKERAGE_SHORT}}',        c.brokerage.shortName],
  ['{{CITY_STATE_ZIP}}',         `${c.location.city}, ${c.location.state} ${c.location.zip}`],
  ['{{CITY}}',                   c.location.city],
  ['{{STATE}}',                  c.location.state],
  ['{{STATE_FULL}}',             c.location.stateFull],
  ['{{ZIP}}',                    c.location.zip],
  ['{{COUNTY}}',                 c.location.county],
  ['{{REGION}}',                 c.location.region],
  ['{{NEARBY_CITY}}',            c.location.nearbyCity],
  ['{{NEARBY_CITY_2}}',          c.location.nearbyCity2],
  ['{{LAKE_NAME}}',              c.location.lakeName],
  ['{{LAKE_ACRES}}',             c.location.lakeAcres],
  ['{{OFFICE_ADDRESS}}',         c.office.address],
  ['{{GOOGLE_MAPS_EMBED}}',      c.office.googleMapsEmbed],
  ['{{FORM_EMAIL}}',             c.forms.submitEmail],
  ['{{MARKETING_YEARS}}',        c.marketing.yearsExperience],
  ['{{YEARS_IN_AREA}}',          c.marketing.yearsInArea],
  ['{{MARKETING_SPECIAL_MOVE}}', c.marketing.specialMove],
  ['{{PROJECT_SLUG}}',           c.site.projectSlug],
  ['{{DOMAIN}}',                 c.site.domain],
  ['{{STORAGE_PREFIX}}',         c.site.storagePrefix],
  ['{{GA_ID}}',                  c.site.gaId],
  ['{{FB_PIXEL_ID}}',            c.site.fbPixelId],
  ['{{DEFAULT_META_DESC}}',      c.seo.defaultDescription],
  ['{{DEFAULT_OG_IMAGE}}',       c.seo.defaultOgImage],
  ['{{TAGLINE}}',                c.seo.tagline],
  ['{{LISTINGS_JSON}}',          JSON.stringify(c.listings, null, 4)],
  ['{{TESTIMONIALS_JSON}}',      JSON.stringify(c.testimonials, null, 4)],
  ['{{NEIGHBORHOODS_JSON}}',     JSON.stringify(c.neighborhoods, null, 4)],
  ['{{BLOG_POSTS_JSON}}',        JSON.stringify(c.blogPosts, null, 4)],
  ['{{AGENT_BIO}}',              c.agent.bio],
];

// ── Ensure a directory exists ──────────────────────────────────────
function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// ── Process a single file ──────────────────────────────────────────
function processFile(filePath, outPath) {
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [token, value] of replacements) {
    content = content.split(token).join(value);
  }
  ensureDir(path.dirname(outPath));
  fs.writeFileSync(outPath, content, 'utf8');
}

// ── Walk directory recursively ─────────────────────────────────────
function walkDir(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath, fileList);
    } else {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

// ── MAIN ───────────────────────────────────────────────────────────
console.log('🏗️  Building site...');
console.log(`   Agent: ${c.agent.fullName}`);
console.log(`   Location: ${c.location.city}, ${c.location.state}`);
console.log('');

// Clean dist/
if (fs.existsSync(DIST_DIR)) {
  fs.rmSync(DIST_DIR, { recursive: true });
}

// Get all source files
const srcFiles = walkDir(SRC_DIR);
let processed = 0;

for (const srcFile of srcFiles) {
  const relativePath = path.relative(SRC_DIR, srcFile);
  const outPath = path.join(DIST_DIR, relativePath);
  processFile(srcFile, outPath);
  processed++;
}

console.log(`✅ Done! Processed ${processed} files → dist/`);
console.log('');
console.log('Next steps:');
console.log(`  • Preview:  npx serve dist/`);
console.log(`  • Deploy:   npx wrangler pages deploy dist/ --project-name ${c.site.projectSlug} --branch main`);
console.log('');
