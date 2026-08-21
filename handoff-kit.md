# AgentSites — Client Handoff Kit

Everything your client needs to own, manage, and get value from their new site.

---

## ✅ Immediate Setup (First 24 Hours)

### 1. Bookmark These URLs
Send the client these links:
| Link | Purpose |
|---|---|
| `yoursite.pages.dev` | Their live site |
| `yoursite.pages.dev/admin` | CMS editor (if enabled) |
| `analytics.google.com` | Visitor stats |
| `github.com/[their-repo]` | Site code (if they want it) |

### 2. Update the Contact Email
- Open `config.json` or the CMS settings
- Change `forms.submitEmail` and `agent.email` to the client's actual email
- Re-deploy (or push to GitHub if CMS is connected)
- **Test:** Submit the contact form and confirm it arrives in their inbox

### 3. Set Up Google Analytics
- Create a [GA4 property](https://analytics.google.com) (free, 5 minutes)
- Copy the Measurement ID (starts with `G-`)
- Update `config.json` → `site.gaId` or CMS settings
- Verify: wait 24 hours, check real-time reports

### 4. Point Their Domain (if applicable)
- In Cloudflare Pages → their project → Custom Domains
- Add their custom domain (e.g., `janesmithrealestate.com`)
- Cloudflare provides DNS records — send to the client to add at their registrar
- Takes 24-48 hours to propagate

---

## 🎨 Content Management (CMS)

### How to Edit Content
1. Go to `yoursite.pages.dev/admin`
2. Log in with GitHub
3. Select a collection (Blog, Site Content, Listings, etc.)
4. Edit fields → **Publish**
5. Site auto-rebuilds in ~30 seconds

### Collections They Can Edit
| Collection | What They Can Change |
|---|---|
| Blog Posts | Write, edit, publish blog posts |
| Site Content | Hero text, about bio, service descriptions |
| Featured Listings | Add/edit property photos, prices, details |
| Testimonials | Add client reviews with photos |
| Contact Info | Phone, email, social links |

### Adding a Blog Post
1. CMS → Blog Posts → "New Blog Post"
2. Fill in: Title, Date, Category, Excerpt, Content (rich text)
3. Upload a cover image (1200×630 works best)
4. Publish → live in 30 seconds

### Updating Listings
- Add: CMS → Featured Listings → New Listing
- Edit: Click existing listing → update fields → Publish
- Remove: Click listing → Delete

---

## 📊 Tracking & Leads

### What They Should Track
| Metric | Where to Find It |
|---|---|
| Site visitors | Google Analytics → Reports → Traffic |
| Contact form submissions | Their email inbox |
| Chatbot leads | Their email inbox (same as contact form) |
| Home valuation requests | Their email inbox |
| Favorites sent | Their email inbox |

### Monthly Check-In (5 minutes)
1. Open Google Analytics
2. Check: total visitors, top pages, average session time
3. Compare to last month — is traffic growing?
4. If not: share the site on social media, add a blog post, ask for reviews

### Email Lead Format
When someone submits a form, the email looks like:
```
Subject: New Contact Form Submission
Name: Sarah Johnson
Email: sarah@email.com
Phone: (615) 555-0123
Interest: Buying
Message: Looking for a 3-bedroom in Hendersonville...
```
All form submissions use FormSubmit.co (free, no setup needed).

---

## 🚀 Growing Their Site

### Quick Wins (Do These First)
1. **Add their Zillow review link** → CMS → Contact Info → Zillow URL
2. **Write 1 blog post** → "Why I Love Selling in [Their City]" — personal, 400 words
3. **Share on Facebook** → Post their new site URL with a photo
4. **Add to email signature** → `Jane Smith | REALTOR® | yoursite.pages.dev`

### Monthly Maintenance (30 minutes)
- Add 1 new blog post (or swap in a seasonal post)
- Update featured listings (remove sold, add new)
- Check all forms still work (submit a test)
- Review Google Analytics — any pages losing traffic?

### Getting More Traffic
| Tactic | Effort | Impact |
|---|---|---|
| Post site link on Facebook/Instagram weekly | Low | Medium |
| Add site URL to Zillow profile | Low | High |
| Link in email signature | Low | Medium |
| Write blog posts targeting "[city] homes for sale" | Medium | High |
| Ask past clients to leave Google/Zillow reviews | Low | High |
| Share neighborhood guides on Nextdoor | Low | Medium |

---

## 🆘 Troubleshooting

### "My form submissions aren't arriving"
1. Check spam folder
2. Verify email in CMS → Contact Info → Email
3. Submit a test — does it show "Success"?
4. If all else fails: email me directly

### "I want to change my phone number"
CMS → Contact Info → Phone. Publish. Done.

### "I want to add a new page"
Email me. Custom pages are quick additions.

### "My site looks weird on my phone"
Hard refresh (Ctrl+Shift+R or Cmd+Shift+R). If it persists, email me.

### "I want to change the colors"
Standard color changes (navy → something else, gold accent → new color) are a quick request. Drastic redesigns may have a small fee — just ask.

---

## 📦 What They Own

- ✅ All HTML, CSS, and JavaScript — 100% theirs
- ✅ The GitHub repo (if set up)
- ✅ Cloudflare Pages project
- ✅ Free hosting forever (no bills, no surprises)
- ✅ Google Analytics property
- ✅ All content they created through the CMS

They are NOT locked in to AgentSites. They can hire any developer to take over at any time. The code is clean, well-organized, and documented.

---

## 📞 Contact & Support

- **Standard Support:** Reply to the last email thread
- **Urgent Issues:** Text or call Ethan directly
- **New Features / Upgrades:** Email with what you want — I'll quote a quick turnaround

### What's Included Post-Launch
| Tier | Included |
|---|---|
| Starter ($499) | Site delivered, you're on your own (but I'm here if you need help!) |
| Standard ($799) | 2 rounds of revisions included |
| Premium ($1,299) | 3 months of monthly updates included |

---

## 🗓️ Suggested First-Week Timeline

| Day | Action |
|---|---|
| Day 1 | Verify email, test all forms, bookmark URLs |
| Day 2 | Set up Google Analytics, update any listing details |
| Day 3 | Write first blog post, share site on social media |
| Day 4 | Add Zillow review link, update email signature |
| Day 5 | Review with Ethan — any questions? tweaks needed? |

---

Need anything? You know where to find me.
