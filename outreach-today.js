// outreach-today.js — daily plan: follow-ups due + next leads to contact
// Usage: node outreach-today.js          -> follow-ups + top 5 new leads
//        node outreach-today.js --all     -> every new lead, ordered
const fs = require('fs');
const path = require('path');

const CSV = path.join(__dirname, 'outreach-tracker.csv');
if (!fs.existsSync(CSV)) {
  console.error('outreach-tracker.csv not found.');
  process.exit(1);
}

const rows = fs.readFileSync(CSV, 'utf8')
  .split(/\r?\n/)
  .filter(l => l.trim());

const data = rows.slice(1).map(line => {
  const parts = line.split(',');
  return {
    date: parts[0] || '',
    name: parts[1] || '',
    category: parts[2] || '',
    company: parts[3] || '',
    city: parts[4] || '',
    platform: parts[5] || '',
    score: parts[6] || '',
    response: parts[7] || '',
    nextStep: parts[8] || '',
    notes: parts.length > 9 ? parts.slice(9).join(',') : (parts[9] || '')
  };
});

const todayStr = new Date().toISOString().slice(0, 10);

function line(d) {
  const co = d.company ? ' · ' + d.company : '';
  const cat = d.category ? ' (' + d.category + ')' : '';
  const notes = d.notes ? '\n      ' + d.notes : '';
  return `${d.name}${cat}${co}${notes}`;
}

// 1. Follow-ups due today (or overdue)
const followUps = data.filter(d => {
  const m = (d.nextStep || '').match(/Follow\s*up\s+(\d{4}-\d{2}-\d{2})/i);
  if (!m || d.response) return false;
  return m[1] <= todayStr;
});

// 2. New leads never contacted (no platform, no response, no next step)
const fresh = data
  .filter(d => !d.platform && !d.response && !d.nextStep)
  .sort((a, b) => {
    const sa = a.score === '' ? 99 : parseInt(a.score, 10);
    const sb = b.score === '' ? 99 : parseInt(b.score, 10);
    return sa - sb;
  });

const showAll = process.argv.includes('--all');

console.log('\n=== 🎯 AGENTSITES DAILY OUTREACH PLAN ===');
console.log('Date: ' + todayStr);
console.log('Goal: 3-5 new touches/day + follow-ups. Log every send in the CSV.\n');

console.log('--- 📬 FOLLOW-UPS DUE (' + followUps.length + ') ---');
if (followUps.length === 0) {
  console.log('  none today ✔');
} else {
  followUps.forEach(d => {
    console.log('  ✉️  ' + line(d));
    console.log('      nudge: "hey, did you get a chance to check that site out? 👀"');
  });
}

console.log('\n--- 🆕 NEW LEADS TO CONTACT (' + fresh.length + ' total' + (showAll ? '' : ', next 5 shown') + ') ---');
const shown = showAll ? fresh : fresh.slice(0, 5);
shown.forEach((d, i) => console.log(`  ${i + 1}. ${line(d)}`));
if (!showAll && fresh.length > 5) {
  console.log(`\n  ...run "node outreach-today.js --all" to see all ${fresh.length}`);
}

console.log('\nSend order tip: hit the 0-score (no-website) businesses first —\nthat is where a site is the biggest, most obvious upgrade.\n');
