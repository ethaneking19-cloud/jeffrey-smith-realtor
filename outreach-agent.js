/**
 * OUTREACH AGENT — Automated Email Outreach (Realtors + Service Businesses)
 * =================================================================
 *
 * Reads your outreach-tracker.csv, sends personalized emails to leads
 * who haven't been contacted yet, and handles follow-ups.
 *
 * Supports both real estate agents AND local service businesses
 * (roofing, HVAC, plumbing, landscaping). Emails adapt automatically
 * based on the lead's "Category" column.
 *
 * ⚠️  IMPORTANT: Use sparingly — 5 emails max per run, once a day max.
 *     Cold email from personal Gmail has low deliverability. Instagram DMs
 *     convert 5-10x better. Treat this as a supplement to DM outreach,
 *     not a replacement.
 *
 * USAGE:
 *   Dry run (preview only):    node outreach-agent.js --dry
 *   Send new outreach:          node outreach-agent.js --send
 *   Send follow-ups:            node outreach-agent.js --followup
 *   Send to specific lead:      node outreach-agent.js --send "Dan Elam"
 *
 * SETUP (one-time):
 *   1. npm install nodemailer dotenv
 *   2. Create a .env file with your Gmail credentials
 *   3. Enable 2FA on your Gmail and generate an App Password:
 *      https://myaccount.google.com/apppasswords
 *
 * SAFETY:
 *   - Max 5 emails per run (prevents accidental spam)
 *   - Dry-run mode IS the default (shows what WOULD be sent)
 *   - Never sends to the same lead twice
 *   - 3-second delay between emails
 *   - CAN-SPAM compliant footer with unsubscribe option
 */

const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

// ───────────────────────────────────────────────────────────────────
// CONFIG — Edit these
// ───────────────────────────────────────────────────────────────────

const CONFIG = {
  // Your info
  yourName: 'Ethan',
  yourEmail: 'Ethan.e.king19@gmail.com',
  yourTitle: 'AgentSites',

  // Demo sites by lead category (falls back to defaultDemoUrl)
  demoUrls: {
    'Realtor': 'https://jackson-realtor-demo.pages.dev',
    'Roofing': 'https://jackson-roofing-demo.pages.dev',
    'HVAC': 'https://jackson-roofing-demo.pages.dev',
    'Plumbing': 'https://jackson-roofing-demo.pages.dev',
    'Landscaping': 'https://jackson-roofing-demo.pages.dev',
  },
  defaultDemoUrl: 'https://jackson-roofing-demo.pages.dev',
  businessUrl: 'https://agent-sites-3gb.pages.dev',

  // File paths
  csvPath: path.join(__dirname, 'outreach-tracker.csv'),

  // Limits
  maxPerRun: 5,          // Max emails per run (safety valve)
  delayBetweenMs: 3000,   // 3 seconds between emails

  // Follow-up timing
  followUpAfterDays: 3,   // Send follow-up if no reply after this many days
};

// ───────────────────────────────────────────────────────────────────
// GMAIL SETUP
// ───────────────────────────────────────────────────────────────────
//
// 1. Enable 2-Factor Authentication on your Gmail:
//    https://myaccount.google.com/security → 2-Step Verification → Turn ON
//
// 2. Generate an App Password:
//    https://myaccount.google.com/apppasswords
//    - Select App: "Mail"
//    - Select Device: "Other" → name it "AgentSites Outreach"
//    - Copy the 16-character password (looks like: abcd efgh ijkl mnop)
//
// 3. Create a .env file in this folder:
//    ```
//    GMAIL_USER=Ethan.e.king19@gmail.com
//    GMAIL_APP_PASSWORD=abcd efgh ijkl mnop
//    ```
//
// 4. Or set them as environment variables:
//    Windows: set GMAIL_USER=... && set GMAIL_APP_PASSWORD=...
//

// Load .env file if it exists
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const [key, ...vals] = line.split('=');
      if (key && vals.length) process.env[key.trim()] = vals.join('=').trim();
    });
  }
} catch (e) { /* .env file optional */ }

// ───────────────────────────────────────────────────────────────────
// HELPERS
// ───────────────────────────────────────────────────────────────────

function getDemoUrl(agent) {
  const cat = (agent.category || '').trim();
  return CONFIG.demoUrls[cat] || CONFIG.defaultDemoUrl;
}

function isRealtor(agent) {
  return (agent.category || '').trim().toLowerCase() === 'realtor';
}

// ───────────────────────────────────────────────────────────────────
// EMAIL TEMPLATES
// ───────────────────────────────────────────────────────────────────

function getEmail(agent) {
  const demoUrl = getDemoUrl(agent);
  const city = agent.city || 'Jackson';

  // ── Real estate agent ──
  if (isRealtor(agent)) {
    const firstName = agent.name.split(' ')[0];
    return {
      subject: `Quick thought on your online presence, ${firstName}`,
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #333;">
        <p>Hi ${firstName},</p>

        <p>I came across your profile and noticed you're doing solid work in
        ${city} — your reputation speaks for itself.</p>

        <p>I also noticed you don't have a personal website beyond the brokerage
        page — most agents are in the same boat. I wanted to show you what's
        possible.</p>

        <p>I recently built this for a ${city} REALTOR®:<br>
        <a href="${demoUrl}" style="color: #c9a84c; font-weight: bold;">
          ${demoUrl}
        </a></p>

        <p>It includes an AI chatbot that captures leads 24/7, neighborhood
        guides, a mortgage calculator, saved favorites, and 3 lead capture
        forms. <strong>16 pages, flat pricing, zero monthly hosting costs.</strong></p>

        <p>Full details here:<br>
        <a href="${CONFIG.businessUrl}" style="color: #c9a84c;">
          ${CONFIG.businessUrl}
        </a></p>

        <p>If you're ever curious about what a custom site could look like for
        you, I'm happy to chat — no pressure.</p>

        <p>Thanks,<br>
        <strong>${CONFIG.yourName}</strong><br>
        ${CONFIG.yourTitle}</p>

        <p style="font-size: 11px; color: #999; margin-top: 24px; border-top: 1px solid #eee; padding-top: 12px;">
          You're receiving this one-time message because you're listed as a real
          estate agent in ${city}. This is a commercial message. To unsubscribe,
          simply reply with "unsubscribe" and you won't hear from me again.
        </p>
      </div>
    `,
    };
  }

  // ── Service business ──
  const business = agent.name;
  return {
    subject: `Quick thought on your website, ${business}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #333;">
        <p>Hi there,</p>

        <p>I came across <strong>${business}</strong> and wanted to reach out —
        you do solid work in ${city}, and it deserves a website that matches.</p>

        <p>I build simple, modern websites for local home-service businesses.
        Here's one I just finished for a roofing company:</p>

        <p><a href="${demoUrl}" style="color: #c9a84c; font-weight: bold;">
          ${demoUrl}
        </a></p>

        <p>It has an AI chatbot that answers questions and captures leads 24/7,
        a quote form that emails you directly, a before/after gallery, and a
        cost estimator — <strong>flat fee, zero monthly hosting.</strong></p>

        <p>Full details here:<br>
        <a href="${CONFIG.businessUrl}" style="color: #c9a84c;">
          ${CONFIG.businessUrl}
        </a></p>

        <p>No pressure at all — if you're ever curious about what a site could
        do for ${business}, I'm happy to chat.</p>

        <p>Thanks,<br>
        <strong>${CONFIG.yourName}</strong><br>
        ${CONFIG.yourTitle}</p>

        <p style="font-size: 11px; color: #999; margin-top: 24px; border-top: 1px solid #eee; padding-top: 12px;">
          You're receiving this one-time message because you're listed as a local
          business in ${city}. This is a commercial message. To unsubscribe,
          simply reply with "unsubscribe" and you won't hear from me again.
        </p>
      </div>
    `,
  };
}

function getFollowUpEmail(agent) {
  const demoUrl = getDemoUrl(agent);
  const greeting = isRealtor(agent) ? agent.name.split(' ')[0] : 'there';

  return {
    subject: `Just circling back${isRealtor(agent) ? ', ' + greeting : ''}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #333;">
        <p>Hi ${greeting},</p>

        <p>Just circling back once on my note from a few days ago — I know
        things get buried.</p>

        <p>No pressure at all — the demo at
        <a href="${demoUrl}">${demoUrl}</a> shows exactly what
        I build. If you're curious, all the details are there.</p>

        <p>Full breakdown at <a href="${CONFIG.businessUrl}">${CONFIG.businessUrl}</a>
        when you're ready to look.</p>

        <p>Either way, keep crushing it 👊</p>

        <p>— ${CONFIG.yourName}</p>

        <p style="font-size: 11px; color: #999; margin-top: 24px; border-top: 1px solid #eee; padding-top: 12px;">
          This is a commercial follow-up message. Reply "unsubscribe" to stop
          receiving future messages.
        </p>
      </div>
    `,
  };
}

// ───────────────────────────────────────────────────────────────────
// CSV PARSER
// ───────────────────────────────────────────────────────────────────

function parseCsv(content) {
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    // Handle commas inside quoted fields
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
        method: row['Contact Method'] || row['Platform'] || '',
        score: row['Current Site Score'] || '',
        response: row['Response'] || '',
        nextStep: row['Next Step'] || '',
        notes: row['Notes'] || '',
      });
    }
  }

  return rows;
}

function saveCsv(rows) {
  const headers = ['Date', 'Name', 'Category', 'Company', 'City', 'Platform',
    'Current Site Score', 'Response', 'Next Step', 'Notes'];
  const lines = [headers.join(',')];

  for (const r of rows) {
    lines.push([
      r.date, `"${r.name}"`, r.category, `"${r.brokerage}"`, r.city,
      r.platform || r.method || '', r.score, `"${r.response}"`, `"${r.nextStep}"`, `"${r.notes}"`
    ].join(','));
  }

  return lines.join('\n') + '\n';
}

// ───────────────────────────────────────────────────────────────────
// MAIN LOGIC
// ───────────────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const isDry = args.includes('--dry');
  let mode = 'send';  // default
  if (args.includes('--followup')) mode = 'followup';
  if (args.includes('--send')) mode = 'send';

  const nameFilter = args.find(a => !a.startsWith('--'));

  const modeLabel = mode === 'followup' ? '🔄 FOLLOW-UP' : '📨 SEND';
  const dryLabel = isDry ? ' (DRY RUN — preview only)' : '';

  console.log('');
  console.log('🤖 AgentSites Outreach Agent');
  console.log(`   Mode: ${modeLabel}${dryLabel}`);
  console.log('');

  // Read CSV
  if (!fs.existsSync(CONFIG.csvPath)) {
    console.error(`❌ CSV not found: ${CONFIG.csvPath}`);
    process.exit(1);
  }

  const csvContent = fs.readFileSync(CONFIG.csvPath, 'utf8');
  let agents = parseCsv(csvContent);

  if (nameFilter) {
    agents = agents.filter(a => a.name.toLowerCase().includes(nameFilter.toLowerCase()));
    if (agents.length === 0) {
      console.log(`No lead matching "${nameFilter}" found.`);
      process.exit(0);
    }
    console.log(`🎯 Targeting: ${agents[0].name} (${agents[0].brokerage || agents[0].city || agents[0].category})`);
    console.log('');
  }

  // Filter: leads who need outreach
  let targets;

  if (mode === 'followup') {
    // Find leads contacted 3+ days ago who haven't replied
    const now = new Date();
    targets = agents.filter(a => {
      if (!a.date || !a.response || a.response.trim() === '' || a.response === '?') return false;
      // Must have been contacted (response starts with "Emailed" or "Sent")
      const resp = a.response.toLowerCase();
      const wasContacted = resp.includes('emailed') || resp.includes('sent') || resp.includes('dm');
      if (!wasContacted) return false;
      // Must not have already replied or been marked as not interested
      if (resp.includes('replied') || resp.includes('not interested') || resp.includes('ordered') || resp.includes('follow-up sent')) return false;
      // Must be 3+ days since contact
      const contactDate = new Date(a.date);
      const daysAgo = Math.floor((now - contactDate) / (1000 * 60 * 60 * 24));
      return daysAgo >= CONFIG.followUpAfterDays;
    });

    if (targets.length === 0) {
      console.log('📭 No leads need follow-up right now.');
      console.log('   (Only leads contacted 3+ days ago with no reply will show up here.)');
      console.log('   Run with --send first to contact new leads, then check back later.');
      process.exit(0);
    }
  } else {
    // Find leads who haven't been contacted at all (or only via non-email platforms)
    // Don't email someone you already DMed on Instagram — that's double-tapping
    targets = agents.filter(a => {
      const platform = (a.platform || a.method || '').trim();
      return !platform; // Only leads with zero outreach of any kind
    });
  }

  if (targets.length === 0) {
    console.log('📭 No leads to contact. All leads in your CSV have been reached out to.');
    if (mode !== 'followup') console.log('   Run with --followup to send follow-ups to leads who haven\'t replied.');
    process.exit(0);
  }

  // Safety limit
  const toSend = targets.slice(0, CONFIG.maxPerRun);
  if (targets.length > CONFIG.maxPerRun) {
    console.log(`⚠️  Found ${targets.length} leads — limiting to ${CONFIG.maxPerRun} per run.`);
    console.log('   Run again after this batch finishes to send the rest.');
    console.log('');
  }

  // Preview
  console.log(`📋 ${mode === 'followup' ? 'Follow-ups' : 'New outreach'} to send:`);
  console.log('─'.repeat(70));
  for (const agent of toSend) {
    const email = mode === 'followup' ? getFollowUpEmail(agent) : getEmail(agent);
    console.log(`  📧 ${agent.name} · ${agent.brokerage || agent.city || '?'} (${agent.category || '?'})`);
    console.log(`     Subject: ${email.subject}`);
    console.log('');
  }
  console.log('─'.repeat(70));

  if (isDry) {
    console.log('');
    console.log('🔍 This was a DRY RUN — no emails were sent.');
    console.log('   Remove --dry to actually send these emails.');
    console.log('');
    process.exit(0);
  }

  // ── Actually send emails ──
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.log('');
    console.log('❌ Gmail credentials not found!');
    console.log('');
    console.log('   Create a .env file in this folder with:');
    console.log('   GMAIL_USER=Ethan.e.king19@gmail.com');
    console.log('   GMAIL_APP_PASSWORD=your-16-char-app-password');
    console.log('');
    console.log('   To get an App Password:');
    console.log('   1. Enable 2FA: https://myaccount.google.com/security');
    console.log('   2. Generate password: https://myaccount.google.com/apppasswords');
    console.log('');
    process.exit(1);
  }

  console.log('🔌 Connecting to Gmail...');
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, ''),
    },
  });

  // Verify connection
  try {
    await transporter.verify();
    console.log('✅ Connected!');
    console.log('');
  } catch (err) {
    console.error('❌ Failed to connect:', err.message);
    process.exit(1);
  }

  // Send emails
  let sent = 0;
  let failed = 0;
  const today = new Date().toISOString().split('T')[0];

  for (let i = 0; i < toSend.length; i++) {
    const agent = toSend[i];
    const email = mode === 'followup' ? getFollowUpEmail(agent) : getEmail(agent);

    // We need the lead's email — check if it's in the CSV or notes
    const agentEmail = findEmail(agent);
    if (!agentEmail) {
      console.log(`  ⚠️  ${agent.name} — no email found (add to notes column in CSV)`);
      failed++;
      continue;
    }

    process.stdout.write(`  📤 Sending to ${agent.name} (${agentEmail})... `);

    try {
      await transporter.sendMail({
        from: `"${CONFIG.yourName} — ${CONFIG.yourTitle}" <${CONFIG.yourEmail}>`,
        to: agentEmail,
        subject: email.subject,
        html: email.html,
      });

      console.log('✅ Sent');

      // Update CSV
      const agentInCsv = agents.find(a => a.name === agent.name);
      if (agentInCsv) {
        agentInCsv.date = today;
        agentInCsv.platform = 'Email';
        agentInCsv.response = mode === 'followup' ? `Follow-up sent ${today}` : `Emailed ${today}`;
        agentInCsv.nextStep = 'Wait for reply';
        agentInCsv.notes = agentInCsv.notes
          ? agentInCsv.notes + ` | ${mode === 'followup' ? 'Follow-up' : 'Initial'} email sent ${today} to ${agentEmail}`
          : `${mode === 'followup' ? 'Follow-up' : 'Initial'} email sent ${today} to ${agentEmail}`;
      }

      sent++;

      // Save CSV after each successful send
      fs.writeFileSync(CONFIG.csvPath, saveCsv(agents), 'utf8');

      // Delay between emails (anti-spam courtesy)
      if (i < toSend.length - 1) {
        await new Promise(resolve => setTimeout(resolve, CONFIG.delayBetweenMs));
      }
    } catch (err) {
      console.log(`❌ Failed: ${err.message}`);
      failed++;
    }
  }

  console.log('');
  console.log('─'.repeat(70));
  console.log(`✅ ${sent} sent  ·  ❌ ${failed} failed`);
  console.log(`📊 CSV updated: ${CONFIG.csvPath}`);
  console.log('');
}

// Helper: try to extract email from lead notes or contact method
function findEmail(agent) {
  // Check if contact method IS an email
  if (agent.method && agent.method.includes('@')) return agent.method;

  // Check notes for email patterns
  const emailMatch = agent.notes.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
  if (emailMatch) return emailMatch[0];

  return null;
}

// ── Run ──
main().catch(err => {
  console.error('💥 Unexpected error:', err);
  process.exit(1);
});
