# 🏡 Realtor Website Builder

**One config file → fully functional real estate site in 30 seconds.**

Built for Ethan King's realtor website business. Every feature a top agent needs: listings, neighborhoods, blog, mortgage calculator, AI chatbot, lead capture, analytics, dark mode, PWA — all generated from a single `config.json`.

---

## 📁 Project Structure

```
Realtor App/
├── config.json              ← ACTIVE client (copy from configs/)
├── configs/                 ← All client configs
│   ├── jeffrey-smith.json
│   └── sarah-mitchell-demo.json
├── engine/                  ← Build system (never edit per client)
│   ├── src/                 ← Tokenized HTML/CSS/JS templates
│   ├── build.js             ← Reads config.json + src/ → outputs dist/
│   ├── setup.js             ← Interactive CLI wizard for new clients
│   └── tokenize.js          ← Converts live site back into templates
├── my-pages/                ← Your business pages
│   ├── business.html
│   └── dashboard.html
├── dist/                    ← Build output (gitignored)
├── *.html, css/, js/        ← Jeff's live site files (deployed to Cloudflare)
└── README.md
```

---

## 🚀 Quick Start — Build for a Client

### Option A: Use the wizard (easiest)
```bash
node engine/setup.js
```
Answer questions → config.json is written → site builds automatically.

### Option B: Copy an existing config
```bash
cp configs/sarah-mitchell-demo.json config.json
# Edit config.json with the client's info
node engine/build.js
```

### Option C: Switch between clients
```bash
cp configs/jeffrey-smith.json config.json    # Switch to Jeff
node engine/build.js                          # Build Jeff's site
cp configs/sarah-mitchell-demo.json config.json  # Switch to demo
node engine/build.js                          # Build demo site
```

---

## ☁️ Deploy

```bash
# New client (first time):
npx wrangler pages project create [slug]
npx wrangler pages deploy dist/ --project-name [slug] --branch main

# Jeff's site (already deployed):
rm -rf deploy-staging && mkdir -p deploy-staging
cp *.html deploy-staging/
cp jeff-smith.png og-image.jpg deploy-staging/ 2>/dev/null
cp -r css js manifest.json service-worker.js robots.txt sitemap.xml deploy-staging/
npx wrangler pages deploy deploy-staging/ --project-name jeffrey-smith-realtor --branch main
```

---

## 🔧 Tokenizing (creating new templates)

If you build a custom site from scratch and want to turn it into reusable templates:

```bash
# 1. Build the site once with real data in config.json
# 2. Run tokenizer on engine/src/
node engine/tokenize.js engine/src/
```

This replaces all agent-specific strings with `{{TOKENS}}` so `build.js` can fill them in for any client.

---

## 📋 Custom Domain Setup

1. Buy domain (e.g., `jeffreysmithrealtor.com`)
2. In Cloudflare Pages dashboard → Custom domains → Add
3. Update `config.json` → `site.domain`
4. Rebuild: `node engine/build.js`

---

## 🧰 Features Included

- 20+ SEO-optimized pages (home, about, listings, neighborhoods, blog, mortgage calc, etc.)
- AI chatbot (Freebuff-powered lead qualification)
- Favorites system with localStorage
- Dark mode toggle
- Google Analytics (GA4)
- FormSubmit lead capture
- PWA (installable on phones, offline caching)
- Analytics dashboard at `/dashboard`
- Neighborhood detail pages
- Social share card (og-image generation)
