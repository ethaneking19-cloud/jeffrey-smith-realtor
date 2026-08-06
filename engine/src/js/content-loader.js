/**
 * Content Loader — Bridges the CMS-editable content files into the live site.
 *
 * HOW IT WORKS:
 * 1. Jeff (or any agent) edits content through /admin
 * 2. The CMS commits changes to content/*.json files in the GitHub repo
 * 3. Cloudflare Pages auto-deploys the updated site
 * 4. This script loads those JSON files and populates the page
 *
 * To disable: add ?nocms=1 to any URL or set window.CMS_DISABLED = true
 */

(function () {
  'use strict';

  // Skip if disabled
  if (window.CMS_DISABLED || window.location.search.includes('nocms=1')) return;

  const CONTENT_BASE = '/content/site/';

  // ── Helper: fetch JSON safely ─────────────────────────────────────
  async function fetchJSON(path) {
    try {
      const res = await fetch(path, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      console.warn('Content Loader: Could not load', path, e.message);
      return null;
    }
  }

  // ── Helper: set text content safely ────────────────────────────────
  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = value;
    }
  }

  function setHTML(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) {
      el.innerHTML = value;
    }
  }

  // ── Apply Hero Content ────────────────────────────────────────────
  async function applyHero() {
    const data = await fetchJSON(CONTENT_BASE + 'hero.json');
    if (!data) return;

    // Badge
    const badge = document.querySelector('.hero-badge');
    if (badge && data.badge) badge.textContent = data.badge;

    // Headline (supports <gold> tags)
    const h1 = document.querySelector('.hero h1');
    if (h1 && data.headline) {
      h1.innerHTML = data.headline.replace(/<gold>/g, '<span class="gold">').replace(/<\/gold>/g, '</span>');
    }

    // Subtitle
    const subtitle = document.querySelector('.hero-subtitle');
    if (subtitle && data.subtitle) subtitle.textContent = data.subtitle;

    // Location
    const location = document.querySelector('.hero-location');
    if (location && data.location) {
      location.innerHTML = '<span>📍</span> ' + data.location;
    }

    // Stats
    setText('heroStat1Value', data.stat1_value);
    setText('heroStat1Label', data.stat1_label);
    setText('heroStat2Value', data.stat2_value);
    setText('heroStat2Label', data.stat2_label);
    setText('heroStat3Value', data.stat3_value);
    setText('heroStat3Label', data.stat3_label);
  }

  // ── Apply About Section Content ───────────────────────────────────
  async function applyAboutHome() {
    const data = await fetchJSON(CONTENT_BASE + 'about-home.json');
    if (!data) return;

    // Section heading
    const label = document.querySelector('.about-preview .section-label');
    if (label && data.section_label) label.textContent = data.section_label;

    const title = document.querySelector('.about-preview .section-title');
    if (title && data.section_title) title.textContent = data.section_title;

    const subtitle = document.querySelector('.about-preview .section-subtitle');
    if (subtitle && data.section_subtitle) subtitle.textContent = data.section_subtitle;

    // About text column
    const heading = document.querySelector('.about-preview-text h3');
    if (heading && data.about_heading) heading.textContent = data.about_heading;

    // Bio paragraphs — find all <p> elements in about-preview-text (skip stats cards)
    const textCol = document.querySelector('.about-preview-text');
    if (textCol && data.about_bio) {
      const paragraphs = textCol.querySelectorAll(':scope > p');
      if (paragraphs.length > 0) {
        paragraphs[0].innerHTML = data.about_bio.replace(/\n/g, '<br>');
      }
    }

    // Stats cards
    const statCards = document.querySelectorAll('.about-stat-card');
    const stats = [
      { icon: data.stat1_icon, label: data.stat1_label },
      { icon: data.stat2_icon, label: data.stat2_label },
      { icon: data.stat3_icon, label: data.stat3_label },
      { icon: data.stat4_icon, label: data.stat4_label },
    ];
    statCards.forEach((card, i) => {
      if (stats[i]) {
        const numEl = card.querySelector('.num');
        const lblEl = card.querySelector('.lbl');
        if (numEl && stats[i].icon) numEl.textContent = stats[i].icon;
        if (lblEl && stats[i].label) lblEl.textContent = stats[i].label;
      }
    });
  }

  // ── Apply Services Content ────────────────────────────────────────
  async function applyServices() {
    const data = await fetchJSON(CONTENT_BASE + 'services.json');
    if (!data) return;

    // Section heading
    const label = document.querySelector('.services-preview .section-label, [style*="--bg-secondary"] .section-label');
    if (label && data.section_label) label.textContent = data.section_label;

    const allH2s = document.querySelectorAll('.section-title');
    // Find the services section title (it's the one inside a section with background)
    allH2s.forEach(function (h2) {
      const section = h2.closest('section');
      if (section && (section.classList.contains('services-preview') || section.style.background)) {
        if (data.section_title) h2.textContent = data.section_title;
      }
    });

    const allSubs = document.querySelectorAll('.section-subtitle');
    allSubs.forEach(function (sub) {
      const section = sub.closest('section');
      if (section && (section.classList.contains('services-preview') || section.style.background)) {
        if (data.section_subtitle) sub.textContent = data.section_subtitle;
      }
    });

    // Service cards
    const cards = document.querySelectorAll('.service-card');
    const svcData = [data.service1, data.service2, data.service3, data.service4];

    cards.forEach(function (card, i) {
      const svc = svcData[i];
      if (!svc) return;

      // Front face
      const icon = card.querySelector('.service-icon');
      if (icon && svc.icon) icon.textContent = svc.icon;

      const frontH3 = card.querySelector('.service-card-front h3');
      if (frontH3 && svc.title) frontH3.textContent = svc.title;

      const frontDesc = card.querySelector('.service-front-desc');
      if (frontDesc && svc.front_desc) frontDesc.textContent = svc.front_desc;

      // Back face
      const backH3 = card.querySelector('.service-card-back h3');
      if (backH3 && svc.title) backH3.textContent = svc.icon + ' ' + svc.title;

      const backDesc = card.querySelector('.service-card-back p');
      if (backDesc && svc.back_desc) backDesc.textContent = svc.back_desc;

      const backCta = card.querySelector('.back-cta');
      if (backCta && svc.back_cta) backCta.textContent = svc.back_cta;

      // Update link
      if (svc.link) card.setAttribute('href', svc.link);
    });
  }

  // ── Apply CTA Banner ──────────────────────────────────────────────
  async function applyCTA() {
    const data = await fetchJSON(CONTENT_BASE + 'cta.json');
    if (!data) return;

    const banner = document.querySelector('.cta-banner');
    if (!banner) return;

    const h2 = banner.querySelector('h2');
    if (h2 && data.title) h2.textContent = data.title;

    const p = banner.querySelector('p');
    if (p && data.subtitle) p.textContent = data.subtitle;

    const btn = banner.querySelector('.btn');
    if (btn) {
      if (data.button_text) btn.textContent = data.button_text;
      if (data.button_link) btn.setAttribute('href', data.button_link);
    }
  }

  // ── Apply Footer ──────────────────────────────────────────────────
  async function applyFooter() {
    const data = await fetchJSON(CONTENT_BASE + 'footer.json');
    if (!data) return;

    // Footer about text — find the <p> in footer-brand
    const brandP = document.querySelector('.footer-brand p');
    if (brandP && data.about_text) {
      const verse = data.verse
        ? '<br><br><em style="opacity:0.7;">"' + data.verse + '"</em>'
        : '';
      brandP.innerHTML = data.about_text.replace(/\n/g, '<br>') + verse;
    }
  }

  // ── Apply Contact Info (across all pages) ─────────────────────────
  async function applyContact() {
    const data = await fetchJSON(CONTENT_BASE + 'contact.json');
    if (!data) return;

    // Update all phone links
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
      if (data.phone) a.setAttribute('href', 'tel:' + data.phone.replace(/[^\d+]/g, ''));
    });

    // Update all mailto links
    document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
      if (data.email) a.setAttribute('href', 'mailto:' + data.email);
    });
  }

  // ── Apply Testimonials (on homepage about-showcase) ────────────────
  async function applyTestimonials() {
    try {
      const res = await fetch('/content/testimonials/', { cache: 'no-cache' });
      // This won't work on static hosting — testimonials are loaded from the site JSON
      // For now, testimonials remain hardcoded in HTML; they're editable via the CMS
      // which updates the individual JSON files in content/testimonials/
      // To fully wire them up would require a build step or a manifest file.
    } catch (e) {
      // Testimonials stay as hardcoded fallback
    }
  }

  // ── Initialize ────────────────────────────────────────────────────
  async function init() {
    // Load all content in parallel
    await Promise.all([
      applyHero(),
      applyAboutHome(),
      applyServices(),
      applyCTA(),
      applyFooter(),
      applyContact(),
    ]);

    console.log('📝 Content Loader: CMS content applied');
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
