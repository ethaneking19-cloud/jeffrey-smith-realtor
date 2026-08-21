#!/usr/bin/env node
/**
 * Canvas → Google Calendar sync
 * ---------------------------------
 * Pulls your active Canvas courses, their assignments (with due dates),
 * and syllabi, then keeps matching events in your Google Calendar in sync:
 *   - creates events for new assignments
 *   - updates events whose due date/name changed
 *   - deletes events for assignments that disappeared
 *   - saves each course's syllabus to school-sync/syllabi/
 *
 * Usage (from this folder):
 *   node sync.js --dry     # fetch Canvas and print a plan, touch nothing
 *   node sync.js           # sync assignments into Google Calendar
 *   node sync.js --reset   # delete every event this tool made, then re-sync
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { exec } = require('child_process');
const { google } = require('googleapis');

const DIR = __dirname;
const CONFIG_PATH = path.join(DIR, 'config.json');
const CREDS_PATH = path.join(DIR, 'credentials.json');
const TOKEN_PATH = path.join(DIR, 'token.json');
const MAP_PATH = path.join(DIR, 'events-map.json');
const SYLLABI_DIR = path.join(DIR, 'syllabi');

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];
const REDIRECT_PORT = 3000;
const REDIRECT_URI = `http://localhost:${REDIRECT_PORT}`;

// ── Helpers ────────────────────────────────────────────────────────────

function fail(message) {
  // Throw (rather than process.exit) so in-flight fetch connections can
  // close cleanly — process.exit mid-request triggers a libuv assertion
  // on Windows.
  throw new Error(message);
}

function ensureConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    fail(
      'No config.json found.\n' +
      '  → Copy config.example.json to config.json\n' +
      '  → Fill in your Canvas URL and Canvas API token (see README.md).'
    );
  }
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    fail('config.json is not valid JSON.');
  }
  if (!cfg.canvasUrl || !cfg.canvasToken || cfg.canvasToken.includes('PASTE_')) {
    fail('config.json needs a real canvasUrl and canvasToken. See README.md.');
  }
  return {
    ...cfg,
    calendarId: cfg.calendarId || 'primary',
    timezone: cfg.timezone || 'America/Chicago',
    eventDurationMinutes: cfg.eventDurationMinutes || 60,
  };
}

function loadCredentials() {
  if (!fs.existsSync(CREDS_PATH)) {
    fail(
      'No credentials.json found (Google OAuth client).\n' +
      '  → Follow README.md step 2 to create one, then save it here as credentials.json.'
    );
  }
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(CREDS_PATH, 'utf8'));
  } catch {
    fail('credentials.json is not valid JSON.');
  }
  const c = raw.installed || raw.web || raw;
  if (!c.client_id || !c.client_secret) {
    fail('credentials.json is missing client_id / client_secret. Re-download it from Google Cloud Console.');
  }
  return { clientId: c.client_id, clientSecret: c.client_secret };
}

function openBrowser(url) {
  const platform = process.platform;
  const cmd =
    platform === 'win32' ? `start "" "${url}"`
    : platform === 'darwin' ? `open "${url}"`
    : `xdg-open "${url}"`;
  exec(cmd, () => { /* ignore — URL is printed anyway */ });
}

function receiveCode() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, REDIRECT_URI);
      const code = url.searchParams.get('code');
      const error = url.searchParams.get('error');
      if (code) {
        res.end('Authorization successful! You can close this tab and return to the terminal.');
        server.close();
        resolve(code);
      } else if (error) {
        res.end('Authorization failed: ' + error);
        server.close();
        reject(new Error('Google authorization error: ' + error));
      } else {
        res.end('Waiting for Google to redirect back…');
      }
    });
    server.on('error', (err) => {
      reject(new Error(`Could not listen on ${REDIRECT_URI} (${err.code}). Free port ${REDIRECT_PORT} and retry.`));
    });
    server.listen(REDIRECT_PORT);
  });
}

async function getAuthClient() {
  const creds = loadCredentials();
  const oauth = new google.auth.OAuth2(creds.clientId, creds.clientSecret, REDIRECT_URI);

  if (fs.existsSync(TOKEN_PATH)) {
    oauth.setCredentials(JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8')));
    return oauth;
  }

  const authUrl = oauth.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
  });
  console.log('\nOpen this URL in your browser and approve access:\n');
  console.log(authUrl + '\n');
  openBrowser(authUrl);

  const code = await receiveCode();
  const { tokens } = await oauth.getToken(code);
  oauth.setCredentials(tokens);
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
  console.log('✓ Google authorized. Token saved to token.json');
  return oauth;
}

// ── Canvas API (uses global fetch) ─────────────────────────────────────

async function canvasFetch(base, urlPath, token) {
  const res = await fetch(base + urlPath, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401 || res.status === 403) {
    fail(
      `Canvas rejected your token (HTTP ${res.status}).\n` +
      '  → Canvas → Account (avatar) → Settings → "+ New Access Token" to generate a fresh one,\n' +
      '    then paste it into config.json.'
    );
  }
  if (res.status === 503 || res.status === 502) {
    throw new Error(
      `Canvas returned HTTP ${res.status} (temporarily unavailable).\n` +
      '  → Try again in a minute. If it keeps happening, check that canvasUrl in\n' +
      '    config.json is your school\'s Canvas address (e.g. https://school.instructure.com).'
    );
  }
  if (!res.ok) {
    throw new Error(`Canvas HTTP ${res.status} ${res.statusText} for ${urlPath}`);
  }
  return res;
}

async function canvasGetAll(base, urlPath, token) {
  const items = [];
  let next = urlPath;
  while (next) {
    const res = await canvasFetch(base, next, token);
    const page = await res.json();
    if (Array.isArray(page)) items.push(...page);
    next = null;
    const link = res.headers.get('link') || '';
    const m = link.match(/<([^>]+)>;\s*rel="next"/);
    if (m) next = m[1].replace(base, '');
  }
  return items;
}

async function fetchCourses(cfg, base) {
  const path = `/api/v1/courses?enrollment_state=active&state[]=available&per_page=100`;
  return canvasGetAll(base, path, cfg.canvasToken);
}

async function fetchAssignments(cfg, base, courseId) {
  const path = `/api/v1/courses/${courseId}/assignments?per_page=100&order_by=due_at`;
  return canvasGetAll(base, path, cfg.canvasToken);
}

async function fetchSyllabus(cfg, base, courseId) {
  const path = `/api/v1/courses/${courseId}?include[]=syllabus_body`;
  const res = await canvasFetch(base, path, cfg.canvasToken);
  const course = await res.json();
  return course.syllabus_body || '';
}

// ── Small utils ────────────────────────────────────────────────────────

function safeName(name) {
  const s = String(name || 'course')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return s || 'course';
}

function wrapSyllabus(body) {
  return (
    '<!doctype html><html><head><meta charset="utf-8"><title>Syllabus</title>' +
    '<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:2rem auto;padding:0 1.25rem;line-height:1.6;color:#1a1a1a}</style>' +
    '</head><body>' + body + '</body></html>'
  );
}

function loadMap() {
  if (fs.existsSync(MAP_PATH)) {
    try {
      const m = JSON.parse(fs.readFileSync(MAP_PATH, 'utf8'));
      if (m && m.events) return m;
    } catch {
      /* corrupted map — start fresh */
    }
  }
  return { events: {} };
}

// ── Google Calendar sync ───────────────────────────────────────────────

async function syncToCalendar(calendar, cfg, map, entries) {
  const calendarId = cfg.calendarId;
  const durMs = cfg.eventDurationMinutes * 60000;
  let created = 0, updated = 0, unchanged = 0;
  const seen = new Set();

  for (const e of entries) {
    const key = `${e.courseId}:${e.assignmentId}`;
    seen.add(key);

    const due = new Date(e.dueAt);
    const endIso = due.toISOString();
    const startIso = new Date(due.getTime() - durMs).toISOString();
    const title = `📚 ${e.courseName}: ${e.assignmentName}`;

    const body = {
      summary: title,
      description: [
        `Course: ${e.courseName}`,
        `Due: ${due.toLocaleString('en-US', { timeZone: cfg.timezone, dateStyle: 'full', timeStyle: 'short' })}`,
        `Syllabus: ${e.courseUrl}`,
        `Assignment: ${e.assignmentUrl}`,
      ].join('\n'),
      start: { dateTime: startIso, timeZone: cfg.timezone },
      end: { dateTime: endIso, timeZone: cfg.timezone },
      extendedProperties: {
        private: {
          canvasCourseId: String(e.courseId),
          canvasAssignmentId: String(e.assignmentId),
        },
      },
    };

    const prev = map.events[key];
    if (prev) {
      if (prev.dueAt === e.dueAt && prev.title === title) {
        unchanged++;
        continue;
      }
      await calendar.events.update({ calendarId, eventId: prev.eventId, requestBody: body });
      map.events[key] = { ...prev, dueAt: e.dueAt, title, courseName: e.courseName, assignmentName: e.assignmentName };
      updated++;
    } else {
      const res = await calendar.events.insert({ calendarId, requestBody: body });
      map.events[key] = { eventId: res.data.id, dueAt: e.dueAt, title, courseName: e.courseName, assignmentName: e.assignmentName };
      created++;
    }
  }

  let deleted = 0;
  for (const key of Object.keys(map.events)) {
    if (!seen.has(key)) {
      const rec = map.events[key];
      try {
        await calendar.events.delete({ calendarId, eventId: rec.eventId });
        deleted++;
      } catch {
        /* event already gone */
      }
      delete map.events[key];
    }
  }

  return { created, updated, unchanged, deleted };
}

// ── Main ───────────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry');
  const reset = args.includes('--reset');

  const cfg = ensureConfig();
  const base = cfg.canvasUrl.replace(/\/+$/, '');

  console.log('\n📚 Canvas → Google Calendar sync');
  console.log('────────────────────────────────');

  console.log('Fetching courses from Canvas…');
  const courses = await fetchCourses(cfg, base);
  console.log(`Found ${courses.length} active courses.`);

  const perCourse = [];
  for (const course of courses) {
    const [assignments, syllabus] = await Promise.all([
      fetchAssignments(cfg, base, course.id),
      fetchSyllabus(cfg, base, course.id),
    ]);
    const name = course.name || course.course_code || `Course ${course.id}`;
    perCourse.push({ id: course.id, name, assignments, syllabus });
  }

  // Save syllabi
  fs.mkdirSync(SYLLABI_DIR, { recursive: true });
  for (const c of perCourse) {
    if (c.syllabus && c.syllabus.trim()) {
      fs.writeFileSync(path.join(SYLLABI_DIR, safeName(c.name) + '.html'), wrapSyllabus(c.syllabus));
    }
  }

  // Per-course overview
  console.log('\nYour courses:');
  for (const c of perCourse) {
    const dated = c.assignments.filter((a) => a.due_at).length;
    const hasSyl = !!(c.syllabus && c.syllabus.trim());
    const material = c.assignments.length > 0 || hasSyl ? '✅ has material' : '⏳ nothing yet';
    const sylFlag = hasSyl ? '📖 syllabus' : '· no syllabus';
    console.log(`  · ${c.name} — ${c.assignments.length} assignments (${dated} dated), ${sylFlag}, ${material}`);
  }

  // Build the dated-assignment entries
  const entries = [];
  for (const c of perCourse) {
    for (const a of c.assignments) {
      if (a.due_at) {
        entries.push({
          courseId: c.id,
          courseName: c.name,
          assignmentId: a.id,
          assignmentName: a.name,
          dueAt: a.due_at,
          courseUrl: `${base}/courses/${c.id}`,
          assignmentUrl: `${base}/courses/${c.id}/assignments/${a.id}`,
        });
      }
    }
  }

  console.log(`\n${entries.length} assignments have due dates.`);

  if (dry) {
    console.log('\nDRY RUN — nothing was written to Google Calendar.\n');
    for (const e of entries) {
      const d = new Date(e.dueAt).toLocaleString('en-US', { timeZone: cfg.timezone, dateStyle: 'medium', timeStyle: 'short' });
      console.log(`  · ${e.courseName} — ${e.assignmentName}  (due ${d})`);
    }
    console.log('\nSyllabi saved to school-sync/syllabi/.');
    return;
  }

  console.log('Connecting to Google Calendar…');
  const oauth = await getAuthClient();
  const calendar = google.calendar({ version: 'v3', auth: oauth });

  const map = loadMap();
  if (reset) {
    console.log('Resetting — deleting all events this tool created…');
    for (const rec of Object.values(map.events)) {
      try {
        await calendar.events.delete({ calendarId: cfg.calendarId, eventId: rec.eventId });
      } catch {
        /* already gone */
      }
    }
    map.events = {};
  }

  const result = await syncToCalendar(calendar, cfg, map, entries);

  fs.writeFileSync(MAP_PATH, JSON.stringify(map, null, 2));
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(oauth.credentials, null, 2));

  console.log('\nDone.');
  console.log(`  Created:   ${result.created}`);
  console.log(`  Updated:   ${result.updated}`);
  console.log(`  Unchanged: ${result.unchanged}`);
  console.log(`  Deleted:   ${result.deleted}`);
  console.log('\nSyllabi saved to school-sync/syllabi/.\n');
}

main().catch((err) => {
  console.error('\n✖ ' + (err && err.message ? err.message : err) + '\n');
  process.exitCode = 1;
});
