# 📚 School Sync — Canvas → Google Calendar

Put every assignment due date from Canvas onto your Google Calendar.

## ✅ The easy way (recommended): Calendar Feed — ~2 minutes

No tokens, no code, and it keeps working even when your school blocks
Canvas API tokens.

### Step 1 — Copy your Canvas feed URL

1. Log in to Canvas and open **Calendar** (left navigation).
2. In the right-hand sidebar, scroll to the bottom and click **Calendar Feed**.
3. Copy the URL — it looks like:
   `https://yourschool.instructure.com/feeds/calendars/user_XXXX.ics`

### Step 2 — Subscribe in Google Calendar

1. Go to <https://calendar.google.com>.
2. Left sidebar → **Other calendars** → **+** → **From URL**.
3. Paste the URL → **Add calendar**.
4. Click the new calendar's **⋮** → rename it "School" and pick a color.

Done. Every assignment due date and course event now shows on your calendar.

### What you get (and what you don't)

- ✅ All due dates and events from every course
- ✅ Auto-refreshes — Google checks the feed roughly every 8–12 hours
- ⚠️ Read-only — it's a separate calendar layer; you can't edit events there
- ⚠️ No syllabus text — the feed only carries calendar items

---

## 🧰 The script (optional): `sync.js`

`sync.js` goes further — it pulls assignments **and syllabi** and writes events
directly into your main Google Calendar (editable, merged, on-demand refresh).
The trade-off: it needs a **Canvas API token**, which many schools' IT
departments block for students.

If your school lets you generate a token
(Canvas → Account → Settings → Approved Integrations → **+ New Access Token**),
ask and I'll wire the script up for you. If that option is blocked, the
Calendar Feed above is all you need.
