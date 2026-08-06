/**
 * REALTOR WEBSITE SETUP WIZARD
 * =============================
 * Interactive CLI that walks you through creating a config.json for a new realtor.
 * No JSON editing required — answer questions, and it builds the site.
 *
 * Usage (from project root):
 *   node engine/setup.js
 */

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');

// ── ANSI Colors ────────────────────────────────────────────────────
const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  gold: '\x1b[33m', green: '\x1b[32m', blue: '\x1b[34m',
  cyan: '\x1b[36m', red: '\x1b[31m', magenta: '\x1b[35m',
  white: '\x1b[37m', bgBlue: '\x1b[44m', bgGreen: '\x1b[42m',
};

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });

function ask(question) {
  return new Promise(resolve => { rl.question(question, answer => resolve(answer.trim())); });
}

function header(text) { console.log(''); console.log(`${C.bgBlue}${C.white}${C.bold}  ${text}  ${C.reset}`); console.log(''); }
function section(text) { console.log(`${C.bold}${C.gold}▸ ${text}${C.reset}`); }
function success(text) { console.log(`${C.green}✓ ${text}${C.reset}`); }
function warn(text) { console.log(`${C.gold}⚠ ${text}${C.reset}`); }
function info(text) { console.log(`${C.dim}  ${text}${C.reset}`); }
function error(text) { console.log(`${C.red}✗ ${text}${C.reset}`); }

function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function isValidPhone(phone) { return /^(?=.*\d)[\d\s\(\)\-\.\+]{7,}$/.test(phone); }

async function main() {
  console.clear();
  console.log('');
  console.log(`${C.bold}${C.gold}  ╔══════════════════════════════════════════════╗${C.reset}`);
  console.log(`${C.bold}${C.gold}  ║${C.reset}  ${C.bold}🏡 REALTOR WEBSITE SETUP WIZARD${C.reset}              ${C.bold}${C.gold}║${C.reset}`);
  console.log(`${C.bold}${C.gold}  ║${C.reset}  ${C.dim}Answer a few questions → site builds automatically${C.reset}  ${C.bold}${C.gold}║${C.reset}`);
  console.log(`${C.bold}${C.gold}  ╚══════════════════════════════════════════════╝${C.reset}`);
  console.log('');

  const config = { agent: {}, brokerage: {}, location: {}, office: {}, forms: {}, marketing: {}, site: {}, seo: {}, listings: [], testimonials: [], neighborhoods: [], blogPosts: [] };

  // STEP 1: AGENT IDENTITY
  header('STEP 1 of 6 — Agent Identity');
  config.agent.fullName = await ask(`  ${C.bold}Full name${C.reset} (e.g. "Jane Doe"): `);
  while (!config.agent.fullName) { error('Name is required.'); config.agent.fullName = await ask(`  ${C.bold}Full name${C.reset}: `); }
  const nameParts = config.agent.fullName.split(' ');
  const defaultFirst = nameParts[0];
  config.agent.firstName = await ask(`  ${C.bold}First name / nickname${C.reset} [${defaultFirst}]: `);
  if (!config.agent.firstName) config.agent.firstName = defaultFirst;
  const defaultInitials = nameParts.map(p => p[0]).join('').toUpperCase();
  config.agent.initials = await ask(`  ${C.bold}Initials${C.reset} (for logo) [${defaultInitials}]: `);
  if (!config.agent.initials) config.agent.initials = defaultInitials;
  config.agent.designation = await ask(`  ${C.bold}Designation${C.reset} [REALTOR®]: `);
  if (!config.agent.designation) config.agent.designation = 'REALTOR®';
  config.agent.email = await ask(`  ${C.bold}Email address${C.reset}: `);
  while (!isValidEmail(config.agent.email)) { error('Please enter a valid email.'); config.agent.email = await ask(`  ${C.bold}Email address${C.reset}: `); }
  let phone = await ask(`  ${C.bold}Phone number${C.reset} (e.g. "(615) 555-0123"): `);
  while (!isValidPhone(phone)) { error('Please enter a valid phone number (at least 7 digits).'); phone = await ask(`  ${C.bold}Phone number${C.reset}: `); }
  const digits = phone.replace(/\D/g, '');
  config.agent.phone = {
    display: phone,
    link: digits.length === 10 ? `+1${digits}` : `+${digits}`,
    international: digits.length === 10 ? `+1-${digits.slice(0,3)}-${digits.slice(3,6)}-${digits.slice(6)}` : phone,
  };
  config.agent.headshot = await ask(`  ${C.bold}Headshot photo URL${C.reset} (optional): `);
  if (!config.agent.headshot) config.agent.headshot = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80';
  console.log('');
  section('Short bio (2-3 sentences about the agent):');
  config.agent.bio = await ask(`  ${C.bold}Bio${C.reset}: `);

  // STEP 2: BROKERAGE
  header('STEP 2 of 6 — Brokerage');
  config.brokerage.fullName = await ask(`  ${C.bold}Brokerage full name${C.reset} (e.g. "Keller Williams Realty"): `);
  while (!config.brokerage.fullName) { error('Brokerage name is required.'); config.brokerage.fullName = await ask(`  ${C.bold}Brokerage name${C.reset}: `); }
  const defaultShort = config.brokerage.fullName.replace(/,?\s*(LLC|Inc\.?|Ltd\.?)$/i, '').trim();
  config.brokerage.shortName = await ask(`  ${C.bold}Brokerage short name${C.reset} [${defaultShort}]: `);
  if (!config.brokerage.shortName) config.brokerage.shortName = defaultShort;

  // STEP 3: LOCATION
  header('STEP 3 of 6 — Service Area');
  config.location.city = await ask(`  ${C.bold}Primary city${C.reset} (e.g. "Franklin"): `);
  while (!config.location.city) { error('City is required.'); config.location.city = await ask(`  ${C.bold}Primary city${C.reset}: `); }
  config.location.state = await ask(`  ${C.bold}State abbreviation${C.reset} (e.g. "TN"): `);
  while (!config.location.state || config.location.state.length !== 2) { error('Please enter a 2-letter state code.'); config.location.state = await ask(`  ${C.bold}State abbreviation${C.reset}: `); }
  config.location.zip = await ask(`  ${C.bold}ZIP code${C.reset}: `);
  while (!config.location.zip || !/^\d{5}/.test(config.location.zip)) { error('Please enter a valid 5-digit ZIP.'); config.location.zip = await ask(`  ${C.bold}ZIP code${C.reset}: `); }
  config.office.cityStateZip = `${config.location.city}, ${config.location.state} ${config.location.zip}`;
  const stateFullMap = { TN:'Tennessee', TX:'Texas', FL:'Florida', CA:'California', GA:'Georgia', NC:'North Carolina', SC:'South Carolina', AL:'Alabama', KY:'Kentucky', OH:'Ohio', IN:'Indiana', IL:'Illinois', MI:'Michigan', PA:'Pennsylvania', NY:'New York', VA:'Virginia', CO:'Colorado', AZ:'Arizona', WA:'Washington', OR:'Oregon' };
  const defaultStateFull = stateFullMap[config.location.state.toUpperCase()] || config.location.state;
  config.location.stateFull = await ask(`  ${C.bold}State full name${C.reset} [${defaultStateFull}]: `);
  if (!config.location.stateFull) config.location.stateFull = defaultStateFull;
  config.location.county = await ask(`  ${C.bold}County name${C.reset} (e.g. "Williamson County"): `);
  if (!config.location.county) config.location.county = `${config.location.city} County`;
  config.location.region = await ask(`  ${C.bold}Region / metro area name${C.reset} (e.g. "Middle Tennessee"): `);
  if (!config.location.region) config.location.region = `Greater ${config.location.city}`;
  config.location.nearbyCity = await ask(`  ${C.bold}Nearby major city${C.reset} (e.g. "Nashville"): `);
  if (!config.location.nearbyCity) config.location.nearbyCity = '';
  config.location.nearbyCity2 = await ask(`  ${C.bold}Another nearby city${C.reset} (optional): `);
  if (!config.location.nearbyCity2) config.location.nearbyCity2 = '';
  config.location.lakeName = await ask(`  ${C.bold}Notable lake/water feature${C.reset} (optional): `);
  if (!config.location.lakeName) config.location.lakeName = '';
  config.location.lakeAcres = '';
  if (config.location.lakeName) { config.location.lakeAcres = await ask(`  ${C.bold}Lake size description${C.reset} (e.g. "22,500-acre"): `); }
  config.office.address = await ask(`  ${C.bold}Office street address${C.reset}: `);
  if (!config.office.address) config.office.address = '';
  if (config.office.address) {
    const mapsQuery = encodeURIComponent(`${config.office.address}, ${config.office.cityStateZip}`);
    config.office.googleMapsEmbed = `https://www.google.com/maps?q=${mapsQuery}&output=embed`;
  } else { config.office.googleMapsEmbed = ''; }

  // STEP 4: MARKETING & SITE SETTINGS
  header('STEP 4 of 6 — Marketing & Site Settings');
  config.forms.submitEmail = await ask(`  ${C.bold}Where should form leads go?${C.reset} (email): `);
  while (!isValidEmail(config.forms.submitEmail)) { error('Valid email required for lead delivery.'); config.forms.submitEmail = await ask(`  ${C.bold}Lead email${C.reset}: `); }
  config.marketing.yearsExperience = await ask(`  ${C.bold}Years of real estate experience${C.reset} [5+]: `);
  if (!config.marketing.yearsExperience) config.marketing.yearsExperience = '5+';
  config.marketing.yearsInArea = await ask(`  ${C.bold}Years living in the area${C.reset} [10]: `);
  if (!config.marketing.yearsInArea) config.marketing.yearsInArea = '10';
  config.marketing.education = await ask(`  ${C.bold}Education / credentials highlight${C.reset} (e.g. "MBA-educated"): `);
  if (!config.marketing.education) config.marketing.education = '';
  const moveDefault = `${config.marketing.yearsExperience} years of experience serving ${config.location.city}`;
  config.marketing.specialMove = await ask(`  ${C.bold}Marketing advantage tagline${C.reset} [${moveDefault}]: `);
  if (!config.marketing.specialMove) config.marketing.specialMove = moveDefault;
  const slugDefault = config.agent.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-realtor';
  config.site.projectSlug = await ask(`  ${C.bold}Cloudflare project slug${C.reset} [${slugDefault}]: `);
  if (!config.site.projectSlug) config.site.projectSlug = slugDefault;
  config.site.domain = `${config.site.projectSlug}.pages.dev`;
  config.site.storagePrefix = config.agent.firstName.toLowerCase().replace(/[^a-z]/g, '');
  let ga = await ask(`  ${C.bold}Google Analytics ID${C.reset} (starts with G-, or leave blank): `);
  config.site.gaId = ga || 'G-XXXXXXXXXX';
  config.site.fbPixelId = 'YOUR_PIXEL_ID';
  config.seo.defaultDescription = `${config.agent.designation} at ${config.brokerage.fullName}. Expert real estate agent serving ${config.location.city}, ${config.location.state} and ${config.location.region}.`;
  config.seo.defaultOgImage = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80';
  config.seo.tagline = `Expert real estate services in ${config.location.city}, ${config.location.state}. 5-star rated agent.`;

  // STEP 5: LISTINGS
  header('STEP 5 of 6 — Listings');
  console.log(`  ${C.dim}Add up to 6 featured listings.${C.reset}`);
  for (let i = 0; i < 6; i++) {
    const num = i + 1;
    console.log(`  ${i === 0 ? C.bold + C.cyan : C.bold + C.cyan}Listing #${num}${C.reset} ${i > 0 ? C.dim + '(Enter with no address to skip)' + C.reset : C.dim + '(required)' + C.reset}`);
    const address = await ask(`    ${C.bold}Address${C.reset}: `);
    if (!address) { if (i === 0) { warn('At least one listing required.'); i--; continue; } break; }
    const priceStr = await ask(`    ${C.bold}Price${C.reset} (e.g. 549000): `);
    const price = parseInt(priceStr.replace(/[^0-9]/g, '')) || 500000;
    const beds = parseInt(await ask(`    ${C.bold}Beds${C.reset} [3]: `)) || 3;
    const baths = parseFloat(await ask(`    ${C.bold}Baths${C.reset} [2]: `)) || 2;
    const sqft = parseInt(await ask(`    ${C.bold}Sq Ft${C.reset} [2000]: `)) || 2000;
    const subdivision = await ask(`    ${C.bold}Subdivision${C.reset} (optional): `) || '';
    const badge = await ask(`    ${C.bold}Badge${C.reset} ("new", "hot", "reduced", or blank): `) || '';
    const badgeTextMap = { new: 'New Listing', hot: 'Hot', reduced: 'Price Reduced' };
    config.listings.push({
      id: i + 1, address, city: config.office.cityStateZip, price, beds, baths, sqft,
      lotSize: '0.25 acres', yearBuilt: 2020, type: 'Single Family', style: 'Traditional',
      subdivision, badge: badge || '', badgeText: badgeTextMap[badge] || 'For Sale',
      description: `Beautiful ${beds}-bedroom home in ${subdivision || config.location.city}. Well-maintained with modern finishes, open floor plan, and spacious backyard.`,
      features: ['Open Floor Plan', 'Updated Kitchen', 'Hardwood Floors', 'Spacious Backyard'],
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      gallery: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
    });
    success(`Added: ${address} — $${price.toLocaleString()}`);
  }

  // STEP 6: CONTENT
  header('STEP 6 of 6 — Content');
  console.log(`  ${C.dim}Quick neighborhoods — add 2-3 key neighborhoods in ${config.location.city}.${C.reset}`);
  for (let i = 0; i < 6; i++) {
    const name = await ask(`  ${C.bold}Neighborhood #${i + 1} name${C.reset} (Enter to skip): `);
    if (!name) break;
    const priceRange = await ask(`    ${C.bold}Price range${C.reset} (e.g. "$400K – $800K"): `) || '$400K – $800K';
    const desc = await ask(`    ${C.bold}One-line description${C.reset}: `) || `A desirable neighborhood in ${config.location.city}.`;
    config.neighborhoods.push({
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, priceRange,
      lotSizes: '0.2 – 0.5 acres', commute: `25 min to ${config.location.nearbyCity || 'downtown'}`,
      schools: 'Top-rated district schools', era: '2010–present',
      description: `<p>${desc}</p>`, whoLivesHere: 'Families, professionals, and community-minded residents.',
      whatToKnow: 'A great neighborhood with strong community engagement.',
      schoolsDetail: [{ name: 'Local Elementary', rating: '8/10' }, { name: 'Local High', rating: '8/10' }],
      jeffsTake: `I love this neighborhood — great homes, great people, and excellent value in ${config.location.city}.`,
      heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      stats: [{ label: 'Median Price', value: '$550K' }, { label: 'Avg DOM', value: '14 days' }],
    });
    success(`Added: ${name}`);
  }
  config.blogPosts = [
    { id: `moving-to-${config.location.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, title: `Moving to ${config.location.city}, ${config.location.state}: The Complete Guide`, date: new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' }), category: 'Relocation', readTime: '8 min read', excerpt: `Everything you need to know about relocating to ${config.location.city}.`, image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', content: `<p>${config.location.city} is one of ${config.location.region}'s most desirable places to live.</p>` },
    { id: 'home-buying-guide', title: `First-Time Homebuyer's Guide to ${config.location.city}`, date: new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' }), category: 'Buying', readTime: '6 min read', excerpt: `Your step-by-step guide to buying your first home in ${config.location.city}.`, image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80', content: `<p>Buying your first home is exciting — and this guide walks you through every step in ${config.location.city}'s market.</p>` },
    { id: 'selling-guide', title: `Selling Your Home in ${config.location.city}: Market Guide`, date: new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' }), category: 'Selling', readTime: '5 min read', excerpt: `How to position your ${config.location.city} home to sell fast and for top dollar.`, image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80', content: `<p>The ${config.location.city} real estate market offers opportunities for prepared sellers.</p>` },
  ];
  config.testimonials = [
    { quote: `${config.agent.firstName} made the entire process seamless. We found our dream home in ${config.location.city} and couldn't be happier.`, author: 'Recent Client', role: `Bought home in ${config.location.city}`, year: new Date().getFullYear().toString(), stars: 5 },
    { quote: `Extremely knowledgeable about the ${config.location.city} market. ${config.agent.firstName} negotiated a great deal and kept us informed every step of the way.`, author: 'Satisfied Seller', role: `Sold home in ${config.location.city}`, year: new Date().getFullYear().toString(), stars: 5 },
    { quote: `As first-time buyers, we had so many questions. ${config.agent.firstName} was patient, thorough, and truly cared about finding us the right home.`, author: 'First-Time Buyer', role: 'First-time homebuyers', year: new Date().getFullYear().toString(), stars: 5 },
  ];

  // SUMMARY & SAVE
  console.clear();
  header('CONFIGURATION SUMMARY');
  console.log(`  ${C.bold}Agent:${C.reset}    ${config.agent.fullName} | ${config.agent.email} | ${config.agent.phone.display}`);
  console.log(`  ${C.bold}Brokerage:${C.reset} ${config.brokerage.fullName}`);
  console.log(`  ${C.bold}Location:${C.reset}  ${config.location.city}, ${config.location.state} ${config.location.zip}`);
  console.log(`  ${C.bold}Listings:${C.reset}  ${config.listings.length} | Neighborhoods: ${config.neighborhoods.length} | Blog: ${config.blogPosts.length}`);
  console.log(`  ${C.bold}Site slug:${C.reset}  ${config.site.projectSlug}`);
  console.log('');

  const save = await ask(`  ${C.bold}Save config.json and build site?${C.reset} ${C.green}[Y/n]${C.reset}: `);
  if (save.toLowerCase() === 'n') { console.log(''); warn('Aborted.'); rl.close(); return; }

  const configPath = path.join(ROOT, 'config.json');
  if (fs.existsSync(configPath)) {
    const backup = configPath + '.backup-' + Date.now();
    fs.copyFileSync(configPath, backup);
    info(`Existing config.json backed up`);
  }
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
  success('config.json saved!');

  console.log('');
  section('Building site...');
  try {
    execSync('node engine/build.js', { stdio: 'inherit', cwd: ROOT });
    console.log('');
    success('Site built! Output is in dist/');
    console.log('');
    console.log(`  ${C.bold}Deploy:${C.reset}  ${C.dim}npx wrangler pages deploy dist/ --project-name ${config.site.projectSlug} --branch main${C.reset}`);
    console.log(`  ${C.gold}🌐 Live at:${C.reset} ${C.bold}https://${config.site.domain}${C.reset}`);
    console.log('');
  } catch (e) {
    console.log('');
    error('Build failed. Check errors above, then run: node engine/build.js');
  }
  rl.close();
}

main().catch(err => { console.error(err); rl.close(); process.exit(1); });
