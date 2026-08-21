/**
 * CLEANUP PASS 2 — Remove faith language, fix West TN community cards & lake facts
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'dist');

const REPLACEMENTS = [
  // ── Remove faith/religion language (demo sites are secular) ──
  ['Christian REALTOR®', 'REALTOR®'],
  ['Christian REALTOR', 'REALTOR'],
  ['Faith-driven real estate professional serving Jackson, TN with a calling to build community', 'Local real estate professional serving Jackson, TN with a passion for building community'],
  ['faith journey, calling to real estate, and servant-hearted approach', 'journey into real estate and a client-first approach'],
  ['Called to serve families', 'Committed to serving families'],
  ['Faith-driven real estate in Jackson, TN', 'Trusted real estate in Jackson, TN'],
  ['MBA-educated with 12++ years of marketing expertise', 'Union University-educated with 12+ years of marketing expertise'],

  // ── Region fix ──
  ['Middle Tennessee', 'West Tennessee'],
  ['Middle TN', 'West TN'],

  // ── Lake facts (Beech Lake is ~1,200 acres, not 22,500 / not Army Corps) ──
  ['Beech Lake — all 22,500 acres of it', 'Beech Lake — all 1,200 acres of it'],
  ['The U.S. Army Corps of Engineers manages Beech Lake, which means dock permits, shoreline modifications, and even tree removal are subject to federal regulations. Existing docks typically transfer with the property, but building new ones requires permits.',
   'Beech Lake is a 1,200-acre reservoir offering public boat ramps, fishing piers, and picnic areas. Lakefront homes are limited — which keeps demand and values steady year after year.'],
  ['Lakefront in Beech', 'Lakefront at Beech Lake'],

  // ── School zone phrasing ──
  ['North Side, Beech, and Jackson High', 'North Side, South Side, and Jackson Central-Merry'],

  // ── Music City references (Memphis = River City) ──
  ['Music City Living', 'River City Living'],
  ['Green Hills', 'Germantown'],
  ['Near East Nash', 'Near Memphis'],

  // ── Jackson community card ──
  ['The City by the Lake', 'The Hub City'],
  ['Jackson offers the best of both worlds — stunning Beech Lake waterfront living with a 25-minute commute to downtown Memphis. Top-rated Madison County schools make it a premier choice for families.',
   'Jackson is West Tennessee\'s Hub City — home to a major medical district, three colleges, and a cost of living far below the national average. Easy I-40 access and top-rated magnet schools make it the heart of the region.'],
  ['<div class="community-stat"><div class="num">$575K</div><div class="lbl">Median Price</div></div>', '<div class="community-stat"><div class="num">$275K</div><div class="lbl">Median Price</div></div>'],

  // ── Medina card ──
  ['Historic Charm, Modern Growth', 'Top Schools, Hometown Feel'],
  ['Medina pairs a historic downtown square with rapid new development. More affordable than Jackson with excellent access to the lake and a growing restaurant scene centered around the Square.',
   'Medina is West Tennessee\'s family favorite, anchored by one of the region\'s highest-rated school systems. New parks, a community pool, and steady new construction make it a top pick for families.'],
  ['<div class="community-stat"><div class="num">$425K</div><div class="lbl">Median Price</div></div>', '<div class="community-stat"><div class="num">$395K</div><div class="lbl">Median Price</div></div>'],
  ['<div class="community-stat"><div class="num">46K</div><div class="lbl">Population</div></div>', '<div class="community-stat"><div class="num">5K</div><div class="lbl">Population</div></div>'],

  // ── Goodlettsville → Three Way ──
  ['<h3>Goodlettsville</h3>', '<h3>Three Way</h3>'],
  ['Convenient & Connected', 'Fast-Growing & Spacious'],
  ['Straddling Davidson and Sumner counties, Goodlettsville gives you small-town community feel with quick access to both Jackson and Memphis. Antique shopping and Moss-Wright Park are local favorites.',
   'Three Way is Madison County\'s fastest-growing corridor along Highway 45. New construction on larger lots, top schools, and a 10-minute drive to everything Jackson offers.'],
  ['<div class="community-stat"><div class="num">$390K</div><div class="lbl">Median Price</div></div>', '<div class="community-stat"><div class="num">$455K</div><div class="lbl">Median Price</div></div>'],
  ['<div class="community-stat"><div class="num">35K</div><div class="lbl">Population</div></div>', '<div class="community-stat"><div class="num">2K</div><div class="lbl">Population</div></div>'],
  ['<span class="community-tag">Small Town</span>\n                            <span class="community-tag">Commuter Hub</span>\n                            <span class="community-tag">Parks</span>\n                            <span class="community-tag">Antiques</span>',
   '<span class="community-tag">New Construction</span>\n                            <span class="community-tag">Large Lots</span>\n                            <span class="community-tag">Top Schools</span>\n                            <span class="community-tag">Fast Growing</span>'],
  ['View Goodlettsville Homes', 'View Three Way Homes'],

  // ── Mt. Juliet → Humboldt ──
  ['<h3>Mt. Juliet</h3>', '<h3>Humboldt</h3>'],
  ["Wilson County's Crown Jewel", 'Affordable & Friendly'],
  ["One of Tennessee's fastest-growing cities, Mt. Juliet offers top-rated Wilson County schools, Providence Marketplace shopping, and easy I-40 access to Memphis. New construction communities are booming.",
   "Humboldt is Gibson County's friendly small town with big value. A historic downtown, the famous Strawberry Festival, and homes priced far below the regional average."],
  ['<div class="community-stat"><div class="num">$510K</div><div class="lbl">Median Price</div></div>', '<div class="community-stat"><div class="num">$180K</div><div class="lbl">Median Price</div></div>'],
  ['<div class="community-stat"><div class="num">40K</div><div class="lbl">Population</div></div>', '<div class="community-stat"><div class="num">8K</div><div class="lbl">Population</div></div>'],
  ['<div class="community-stat"><div class="num">A</div><div class="lbl">Schools</div></div>', '<div class="community-stat"><div class="num">B+</div><div class="lbl">Schools</div></div>'],
  ['<span class="community-tag">Top Schools</span>\n                            <span class="community-tag">New Construction</span>\n                            <span class="community-tag">Providence Marketplace</span>\n                            <span class="community-tag">Commuter Rail</span>',
   '<span class="community-tag">Affordable</span>\n                            <span class="community-tag">Historic</span>\n                            <span class="community-tag">Small Town</span>\n                            <span class="community-tag">Festival</span>'],
  ['View Mt. Juliet Homes', 'View Humboldt Homes'],

  // ── Lebanon → Milan ──
  ['<h3>Lebanon</h3>', '<h3>Milan</h3>'],
  ['Historic & Affordable', 'Historic & Hardworking'],
  ['Lebanon combines historic charm with surprising affordability. Home to Cumberland University, a revitalized town square, and the Music City Star commuter rail. Great value for buyers priced out of Memphis.',
   'Milan is a historic West Tennessee town with a revitalizing downtown and some of the best home values in the region. Home to the West Tennessee Agricultural Museum and a proud manufacturing heritage.'],
  ['<div class="community-stat"><div class="num">$385K</div><div class="lbl">Median Price</div></div>', '<div class="community-stat"><div class="num">$165K</div><div class="lbl">Median Price</div></div>'],
  ['<div class="community-stat"><div class="num">42K</div><div class="lbl">Population</div></div>', '<div class="community-stat"><div class="num">8K</div><div class="lbl">Population</div></div>'],
  ['<span class="community-tag">Affordable</span>\n                            <span class="community-tag">Historic Square</span>\n                            <span class="community-tag">Commuter Rail</span>\n                            <span class="community-tag">College Town</span>',
   '<span class="community-tag">Best Value</span>\n                            <span class="community-tag">Historic</span>\n                            <span class="community-tag">Manufacturing</span>\n                            <span class="community-tag">Small Town</span>'],
  ['View Lebanon Homes', 'View Milan Homes'],

  // ── White House → Lexington ──
  ['<h3>White House</h3>', '<h3>Lexington</h3>'],
  ['Small Town, Big Value', 'Lake Living, Small Town Feel'],
  ['White House offers some of the best value in Madison County. New developments, larger lot sizes, and a peaceful suburban feel — all within 30 minutes of Memphis via I-65.',
   'Lexington puts Beech Lake at your doorstep — boating, fishing, and lake living at West Tennessee prices. A short 25-minute drive to Jackson, with a friendly small-town square.'],
  ['<div class="community-stat"><div class="num">$365K</div><div class="lbl">Median Price</div></div>', '<div class="community-stat"><div class="num">$210K</div><div class="lbl">Median Price</div></div>'],
  ['<div class="community-stat"><div class="num">14K</div><div class="lbl">Population</div></div>', '<div class="community-stat"><div class="num">8K</div><div class="lbl">Population</div></div>'],
  ['<span class="community-tag">Best Value</span>\n                            <span class="community-tag">New Homes</span>\n                            <span class="community-tag">Large Lots</span>\n                            <span class="community-tag">I-65 Access</span>',
   '<span class="community-tag">Lake Access</span>\n                            <span class="community-tag">Boating</span>\n                            <span class="community-tag">Fishing</span>\n                            <span class="community-tag">Affordable</span>'],
  ['View White House Homes', 'View Lexington Homes'],

  // ── Madison (Nashville nbrhd) → Brownsville ──
  ['<h3>Madison</h3>', '<h3>Brownsville</h3>'],
  ["Memphis's Next Hot Spot", 'Small Town, Big Potential'],
  ['Madison is undergoing a major revitalization — new restaurants, breweries, and infill development are transforming this once-overlooked neighborhood. Close to East Memphis at a fraction of the price.',
   'Brownsville, the seat of Haywood County, blends history with new energy — the Tina Turner museum, a revitalizing town square, and homes at prices you won\'t believe.'],
  ['<div class="community-stat"><div class="num">$350K</div><div class="lbl">Median Price</div></div>', '<div class="community-stat"><div class="num">$160K</div><div class="lbl">Median Price</div></div>'],
  ['<div class="community-stat"><div class="num">36K</div><div class="lbl">Population</div></div>', '<div class="community-stat"><div class="num">10K</div><div class="lbl">Population</div></div>'],
  ['<span class="community-tag">Up & Coming</span>\n                            <span class="community-tag">Affordable</span>\n                            <span class="community-tag">Revitalization</span>\n                            <span class="community-tag">Near East Nash</span>',
   '<span class="community-tag">Affordable</span>\n                            <span class="community-tag">Historic</span>\n                            <span class="community-tag">Up & Coming</span>\n                            <span class="community-tag">Small Town</span>'],
  ['View Madison Homes', 'View Brownsville Homes'],

  // ── Memphis card population fix ──
  ['<div class="community-stat"><div class="num">690K</div><div class="lbl">Population</div></div>', '<div class="community-stat"><div class="num">630K</div><div class="lbl">Population</div></div>'],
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

console.log(`✅ Pass 2 complete: ${total} replacements across ${changed} files`);
