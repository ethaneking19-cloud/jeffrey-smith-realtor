// AgentSites outreach dashboard server.
// Serves static files (like python -m http.server) AND exposes a small API
// so the dashboard can save status/notes/follow-up edits back to the CSV.
//
// Run:  node outreach-server.js
// Open: http://localhost:8080/outreach-dashboard.html

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const CSV = path.join(ROOT, 'outreach-tracker.csv');
const PORT = Number(process.env.PORT) || 8080;

const HEADER = [
  'Date', 'Name', 'Category', 'Company', 'City', 'Platform',
  'Current Site Score', 'Response', 'Next Step', 'Notes', 'Status',
];
const IDX = {};
HEADER.forEach((h, i) => { IDX[h] = i; });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function parseCSV(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function csvField(v) {
  const s = String(v == null ? '' : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function readRows() {
  const text = fs.readFileSync(CSV, 'utf8');
  const rows = parseCSV(text);
  // Skip the header row, drop empty rows.
  return rows.slice(1).filter(r => r[1] && r[1].trim());
}

function writeRows(rows) {
  const lines = [HEADER.join(',')];
  for (const r of rows) {
    lines.push(HEADER.map(h => csvField(r[IDX[h]] != null ? r[IDX[h]] : '')).join(','));
  }
  fs.writeFileSync(CSV, lines.join('\n') + '\n', 'utf8');
}

function rowToObj(r) {
  return {
    date: (r[IDX.Date] || '').trim(),
    name: (r[IDX.Name] || '').trim(),
    category: (r[IDX.Category] || '').trim(),
    company: (r[IDX.Company] || '').trim(),
    city: (r[IDX.City] || '').trim(),
    platform: (r[IDX.Platform] || '').trim(),
    score: (r[IDX['Current Site Score']] || '').trim(),
    response: (r[IDX.Response] || '').trim(),
    nextStep: (r[IDX['Next Step']] || '').trim(),
    notes: (r[IDX.Notes] || '').trim(),
    status: (r[IDX.Status] || '').trim(),
  };
}

// Whitelist of fields the dashboard may edit. (Name is the row key.)
const EDITABLE = ['date', 'platform', 'response', 'nextStep', 'notes', 'status'];

function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8' });
  res.end(body);
}

function serveStatic(req, res) {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) { send(res, 403, 'Forbidden', 'text/plain'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { send(res, 404, 'Not found', 'text/plain'); return; }
    const ext = path.extname(file).toLowerCase();
    send(res, 200, data, MIME[ext] || 'application/octet-stream');
  });
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];

  if (req.method === 'GET' && url === '/api/leads') {
    try {
      const objs = readRows().map(rowToObj);
      send(res, 200, JSON.stringify(objs));
    } catch (e) {
      send(res, 500, JSON.stringify({ error: String(e) }));
    }
    return;
  }

  if (req.method === 'POST' && url === '/api/leads') {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      try {
        const patch = JSON.parse(body);
        if (!patch.name) throw new Error('missing name');
        const rows = readRows();
        let found = false;
        for (const r of rows) {
          if ((r[IDX.Name] || '').trim() === patch.name.trim()) {
            for (const field of EDITABLE) {
              if (patch[field] !== undefined) r[IDX[HEADER_NAME[field]]] = patch[field];
            }
            found = true;
            break;
          }
        }
        if (!found) throw new Error('lead not found');
        writeRows(rows);
        send(res, 200, JSON.stringify({ ok: true }));
      } catch (e) {
        send(res, 400, JSON.stringify({ error: String(e) }));
      }
    });
    return;
  }

  serveStatic(req, res);
});

// Map friendly field names -> CSV header names.
const HEADER_NAME = {
  date: 'Date',
  platform: 'Platform',
  response: 'Response',
  nextStep: 'Next Step',
  notes: 'Notes',
  status: 'Status',
};

server.listen(PORT, () => {
  console.log(`✅ Outreach dashboard running at http://localhost:${PORT}/outreach-dashboard.html`);
  console.log(`   Edit leads in the browser — changes save straight to outreach-tracker.csv`);
});
