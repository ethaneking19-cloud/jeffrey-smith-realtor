# Google Sheets Lead Pipeline — Setup Guide

This connects Jeff's website to a Google Sheet so his lead pipeline syncs across ALL his devices (laptop, phone, iPad). Set this up once and it runs forever — free.

**Time required:** 5 minutes  
**Cost:** Free  
**What you need:** A Google account (Gmail)

---

## Step 1: Create the Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com)
2. Click **Blank** to create a new spreadsheet
3. Rename it to **"Jeffrey Smith — Lead Pipeline"**
4. The sheet tab at the bottom should be named **"Leads"** (rename it if needed)

---

## Step 2: Open Apps Script Editor

1. In your Google Sheet, click **Extensions → Apps Script**
2. This opens a new tab with the Apps Script editor
3. Delete any code that's already there
4. Copy ALL the code from the file `google-apps-script/Code.gs` (in your project folder) and paste it in
5. Click the **Save** icon (💾) or press `Ctrl+S`
6. Name the project **"Lead Pipeline API"** and click OK

---

## Step 3: Deploy as a Web App

1. Click the blue **Deploy** button (top right) → **New deployment**
2. Click the gear icon ⚙️ next to "Select type" → choose **Web app**
3. Fill in:
   - **Description:** "Lead Pipeline API v1"
   - **Execute as:** "Me"
   - **Who has access:** "Anyone" (or "Anyone, even anonymous")
4. Click **Deploy**
5. **Authorize** the app when prompted (click "Review permissions" → choose your Google account → "Allow")

---

## Step 4: Copy the Web App URL

After deployment, you'll see:
```
Web app URL:
https://script.google.com/macros/s/ABC123.../exec
```

**Copy this entire URL.** You'll need it for Step 5.

---

## Step 5: Add the URL to your site

Tell Ethan the URL and he'll add it to the website code. Or, if you want to do it yourself:

1. Open `js/analytics.js` in the project
2. Find this line near the top:
   ```javascript
   const SHEETS_API_URL = '';
   ```
3. Paste your URL between the quotes:
   ```javascript
   const SHEETS_API_URL = 'https://script.google.com/macros/s/ABC123.../exec';
   ```
4. Save the file

---

## Step 6: Test it

1. Go to your live site and submit a contact form or chatbot lead
2. Check your Google Sheet — a new row should appear with the lead's info
3. Go to `/dashboard` on your site — you should see the lead in the pipeline

---

## How it works

```
Someone submits a form on Jeff's site
        │
        ▼
  analytics.js catches it
        │
        ├──► Saves to localStorage (works even offline)
        │
        └──► POSTs to Google Apps Script API
                  │
                  ▼
            Appends to Google Sheet
                  │
                  ▼
      Jeff opens /dashboard on ANY device
                  │
                  ▼
        Fetches from Google Sheet → shows pipeline
```

The sheet acts as the single source of truth. Jeff's laptop, phone, and iPad all pull from the same data.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| "Authorization required" error | Go back to Apps Script editor → Deploy → New deployment → re-authorize |
| No data appearing in sheet | Make sure the "Leads" tab name matches exactly |
| CORS error in browser console | Make sure the Web App is deployed with "Anyone" access |
| URL stopped working | Google sometimes rotates tokens after major changes. Re-deploy. |

---

## Changing the password

The dashboard password can be changed by updating the hash. Ask Ethan for the new hash or generate one at [emn178.github.io/online-tools/sha256.html](https://emn178.github.io/online-tools/sha256.html).
