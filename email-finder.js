/**
 * EMAIL FINDER — Guesses lead email addresses from name + company
 * ================================================================
 *
 * Works for both real estate agents AND local service businesses.
 * Generates the most likely email patterns so you can test them quickly,
 * and points you to the right place to verify (Zillow for agents,
 * Google Maps / company site for service businesses).
 *
 * USAGE:
 *   node email-finder.js "Dan Elam" "Elam Real Estate"
 *   node email-finder.js "Titan Roofing" "Titan Roofing"
 *   node email-finder.js --batch   (processes all leads in CSV)
 *   node email-finder.js --open "Dan Elam"   (opens verification page)
 *
 * WHAT IT DOES:
 *   1. Extracts the company domain from the company name
 *   2. Generates common email patterns (first@, first.last@, etc.)
 *   3. Opens the right verification page (Zillow for realtors,
 *      Google Maps for service businesses)
 *   4. Opens a Google search for "[name] [company] email"
 *
 * TIP: Most agent emails are visible on zillow.com or the brokerage's
 *      "Our Agents" page. Business emails are usually on the company
 *      website's contact page or Google Business Profile.
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// ───────────────────────────────────────────────────────────────────
// CONFIG
// ───────────────────────────────────────────────────────────────────

const CSV_PATH = path.join(__dirname, 'outreach-tracker.csv');

// Known brokerage email domains (saves you lookup time)
const KNOWN_DOMAINS = {
  'keller williams': 'kw.com',
  'coldwell banker': 'coldwellbanker.com',
  'remax': 'remax.com',
  're/max': 'remax.com',
  'exit realty': 'exitrealty.com',
  'berkshire hathaway': 'bhhs.com',
  'century 21': 'century21.com',
  'crye-leike': 'crye-leike.com',
  'weichert': 'weichert.com',
  'realty executives': 'realtyexecutives.com',
};

// Words to strip when guessing a company's domain
const DOMAIN_STOPWORDS = [
  'the', 'and', 'for', 'real', 'estate', 'group', 'team', 'associates',
  'realty', 'properties', 'property', 'homes', 'home', 'company', 'service',
  'services', 'construction', 'heating', 'air', 'cooling', 'lawn', 'care',
];

// ───────────────────────────────────────────────────────────────────
// EMAIL PATTERN GENERATOR
// ───────────────────────────────────────────────────────────────────

function generatePatterns(firstName, lastName, domain) {
  const f = firstName.toLowerCase().replace(/[^a-z]/g, '');
  const l = lastName.toLowerCase().replace(/[^a-z]/g, '');
  const fi = f[0] || '';
  const li = l[0] || '';

  const patterns = [
    `${f}@${domain}`,                    // dan@elamrealestate.com
    `${f}.${l}@${domain}`,               // dan.elam@elamrealestate.com
    `${fi}${l}@${domain}`,               // delam@elamrealestate.com
    `${f}${l}@${domain}`,                // danelam@elamrealestate.com
    `${fi}.${l}@${domain}`,              // d.elam@elamrealestate.com
    `${l}@${domain}`,                    // elam@elamrealestate.com
    `${f}${li}@${domain}`,               // dane@elamrealestate.com
    `info@${domain}`,                    // info@elamrealestate.com
    `contact@${domain}`,                 // contact@elamrealestate.com
    `${f}_${l}@${domain}`,              // dan_elam@elamrealestate.com
  ];

  // Deduplicate
  return [...new Set(patterns)];
}

// ───────────────────────────────────────────────────────────────────
// DOMAIN GUESSER
// ───────────────────────────────────────────────────────────────────

function guessDomain(company) {
  if (!company) return null;

  const b = company.toLowerCase().trim();

  // Check known domains first
  for (const [key, domain] of Object.entries(KNOWN_DOMAINS)) {
    if (b.includes(key)) return domain;
  }

  // Try to extract a domain-like pattern from the company name
  // "Titan Roofing" → titanroofing.com
  const words = b.replace(/[^a-z0-9 ]/g, '').split(/\s+/);
  const significant = words.filter(w => w.length > 2 && !DOMAIN_STOPWORDS.includes(w));

  if (significant.length >= 2) {
    return `${significant.join('')}.com`;
  } else if (significant.length === 1) {
    return `${significant[0]}.com`;
  }

  return null;
}

// ───────────────────────────────────────────────────────────────────
// CSV PARSER (reused from outreach-agent.js)
// ───────────────────────────────────────────────────────────────────

function parseCsv(content) {
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const row = {};
    let current = '';
    let inQuotes = false;
    let colIdx = 0;

    for (let j = 0; j < lines[i].length; j++) {
      const char = lines[i][j];
      if (char === '"' && !inQuotes) {
        inQuotes = true;
      } else if (char === '"' && inQuotes) {
        inQuotes = false;
      } else if (char === ',' && !inQuotes) {
        row[headers[colIdx] || `col${colIdx}`] = current.trim();
        current = '';
        colIdx++;
      } else {
        current += char;
      }
    }
    row[headers[colIdx] || `col${colIdx}`] = current.trim();

    if (row.Date && row['Name']) {
      rows.push({
        date: row.Date,
        name: row['Name'],
        brokerage: row['Company'] || '',
        category: row['Category'] || '',
        city: row['City'] || '',
        platform: row['Platform'] || '',
        score: row['Current Site Score'] || '',
        response: row['Response'] || '',
        nextStep: row['Next Step'] || '',
        notes: row['Notes'] || '',
      });
    }
  }

  return rows;
}

// ───────────────────────────────────────────────────────────────────
// DISPLAY
// ───────────────────────────────────────────────────────────────────

function displayAgent(agent) {
  const isRealtor = (agent.category || '').toLowerCase() === 'realtor';
  const parts = agent.name.split(' ');
  const firstName = parts[0];
  const lastName = parts.slice(1).join(' ');
  const domain = guessDomain(agent.brokerage || agent.name);
  const city = agent.city || '';

  console.log('');
  console.log('═'.repeat(65));
  console.log(`  🎯 ${agent.name}`);
  console.log(`     ${isRealtor ? 'REALTOR' : 'Business'}${agent.brokerage ? ` · ${agent.brokerage}` : ''}${city ? ` · ${city}` : ''}`);
  console.log('─'.repeat(65));

  if (!domain) {
    console.log('');
    console.log('  ⚠️  Could not guess domain from the company name.');
    console.log('     Manually look up the company website and add the domain.');
    console.log('');
    console.log('  🔗 Google search:');
    console.log(`     https://www.google.com/search?q=${encodeURIComponent((agent.brokerage || agent.name) + ' website')}`);
  } else {
    console.log(`  📧 Guessed domain: ${domain}`);
    console.log('');
    console.log('  Most likely email addresses:');
    console.log('');

    const patterns = generatePatterns(firstName, lastName, domain);
    patterns.forEach((email, i) => {
      const stars = i === 0 ? ' ★★' : i === 1 ? ' ★' : '';
      console.log(`     ${email}${stars}`);
    });

    console.log('');
    console.log('  💡 Start with the starred ones. Copy-paste into Gmail and see');
    console.log('     which one autocompletes (that means it exists).');
  }

  console.log('');
  if (isRealtor) {
    console.log('  🔗 Zillow profile (often shows email):');
    const zillowQuery = encodeURIComponent(`${agent.name} ${agent.brokerage || city} real estate agent`);
    console.log(`     https://www.google.com/search?q=${zillowQuery}+site:zillow.com`);

    console.log('');
    console.log('  🔗 Brokerage agent directory (almost always lists email):');
    const dirQuery = encodeURIComponent(`${agent.name} ${agent.brokerage} agent`);
    console.log(`     https://www.google.com/search?q=${dirQuery}`);
  } else {
    console.log('  🔗 Google Business Profile (often shows email/phone):');
    const mapsQuery = encodeURIComponent(`${agent.name} ${city}`);
    console.log(`     https://www.google.com/maps/search/${mapsQuery}`);

    console.log('');
    console.log('  🔗 Company website contact page:');
    const dirQuery = encodeURIComponent(`${agent.name} contact`);
    console.log(`     https://www.google.com/search?q=${dirQuery}`);
  }

  // Any existing notes about email
  if (agent.notes) {
    console.log('');
    console.log(`  📝 Existing notes: ${agent.notes}`);
  }
}

// ───────────────────────────────────────────────────────────────────
// OPEN IN BROWSER
// ───────────────────────────────────────────────────────────────────

function openBrowser(url) {
  const cmd = process.platform === 'win32'
    ? `start "" "${url}"`
    : process.platform === 'darwin'
      ? `open "${url}"`
      : `xdg-open "${url}"`;

  exec(cmd, (err) => {
    if (err) console.log(`  ⚠️  Could not open browser: ${err.message}`);
  });
}

// ───────────────────────────────────────────────────────────────────
// MAIN
// ───────────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  const isBatch = args.includes('--batch');
  const shouldOpen = args.includes('--open');
  const nameFilter = args.filter(a => !a.startsWith('--'));

  // ── Single lead lookup ──
  if (!isBatch && nameFilter.length >= 1) {
    const leadName = nameFilter[0];
    const company = nameFilter[1] || '';

    // Guess category from company name
    const isRealtor = /realty|realtor|real estate|re\/max|keller|century|exit|remax|bhgre|coldwell|weichert/i.test(company);

    const agent = {
      name: leadName,
      brokerage: company,
      category: isRealtor ? 'Realtor' : 'Service',
      city: nameFilter[2] || '',
    };

    displayAgent(agent);

    if (shouldOpen) {
      const query = encodeURIComponent(`${agent.name} ${agent.brokerage} ${isRealtor ? 'real estate agent' : 'contact'}`);
      openBrowser(`https://www.google.com/search?q=${query}`);
    }

    console.log('');
    return;
  }

  // ── Batch mode: process all leads in CSV ──
  if (isBatch) {
    if (!fs.existsSync(CSV_PATH)) {
      console.error(`❌ CSV not found: ${CSV_PATH}`);
      process.exit(1);
    }

    const csvContent = fs.readFileSync(CSV_PATH, 'utf8');
    const agents = parseCsv(csvContent);

    // Only show leads who haven't been contacted yet
    const fresh = agents.filter(a => !a.platform || a.platform.trim() === '');

    if (fresh.length === 0) {
      console.log('📭 All leads in CSV have already been contacted.');
      console.log('   Add new leads to the CSV and try again.');
      process.exit(0);
    }

    console.log('');
    console.log(`📋 ${fresh.length} uncontacted leads in CSV:`);
    console.log('');

    for (const agent of fresh) {
      displayAgent(agent);
    }

    console.log('');
    console.log('═'.repeat(65));
    console.log('');
    console.log('Next steps for each lead:');
    console.log('  1. Open the search links above');
    console.log('  2. Find their email (Zillow / brokerage site for realtors,');
    console.log('     Google Business Profile / company site for businesses)');
    console.log('  3. Paste the email into the Notes column in outreach-tracker.csv');
    console.log('  4. Run: node outreach-agent.js --dry "Name"');
    console.log('  5. Verify the email looks right, then: node outreach-agent.js --send "Name"');
    console.log('');
    return;
  }

  // ── No args: show help ──
  console.log('');
  console.log('🔍 EMAIL FINDER — Guess lead email addresses');
  console.log('');
  console.log('USAGE:');
  console.log('  node email-finder.js "Dan Elam" "Elam Real Estate"');
  console.log('  node email-finder.js "Titan Roofing" "Titan Roofing"');
  console.log('  node email-finder.js --batch');
  console.log('  node email-finder.js --open "Dan Elam"');
  console.log('');
  console.log('FLAGS:');
  console.log('  --batch    Process all uncontacted leads in outreach-tracker.csv');
  console.log('  --open     Open verification page in browser');
  console.log('');
}

main();
