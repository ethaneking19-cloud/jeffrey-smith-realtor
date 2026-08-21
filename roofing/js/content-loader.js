/**
 * Content Loader — Bridges CMS-editable content files into the roofing site.
 *
 * The owner edits content/*.json (via the /admin panel once it's connected
 * to GitHub), and this script applies it to the live pages on load.
 *
 * To disable: add ?nocms=1 to any URL.
 */
(function () {
    'use strict';

    if (window.CMS_DISABLED || window.location.search.includes('nocms=1')) return;

    const BASE = '/content/site/';

    async function fetchJSON(path) {
        try {
            const res = await fetch(path, { cache: 'no-cache' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } catch (e) {
            console.warn('Content Loader: could not load', path, e.message);
            return null;
        }
    }

    function setText(el, value) {
        if (el && value != null) el.textContent = value;
    }

    // ── Hero ────────────────────────────────────────────────────────
    async function applyHero() {
        const data = await fetchJSON(BASE + 'hero.json');
        if (!data) return;

        const badge = document.querySelector('.hero-badge');
        if (badge && data.badge) badge.textContent = data.badge;

        const h1 = document.querySelector('.hero h1');
        if (h1 && data.headline) {
            h1.innerHTML = data.headline.replace(/<span>/g, '<span style="color:var(--red);">').replace(/<\/span>/g, '</span>');
        }

        const subtitle = document.querySelector('.hero-content > p');
        if (subtitle && data.subtitle) subtitle.textContent = data.subtitle;
    }

    // ── Services (6 flip cards) ─────────────────────────────────────
    async function applyServices() {
        const data = await fetchJSON(BASE + 'services.json');
        if (!data || !data.services) return;

        const cards = document.querySelectorAll('.services-grid .service-card');
        data.services.forEach(function (svc, i) {
            const card = cards[i];
            if (!card) return;

            const icon = card.querySelector('.service-icon');
            if (icon && svc.icon) icon.textContent = svc.icon;

            const frontH3 = card.querySelector('.service-card-front h3');
            if (frontH3 && svc.title) frontH3.textContent = svc.title;

            const backH3 = card.querySelector('.service-card-back h3');
            if (backH3 && svc.title) backH3.textContent = (svc.icon ? svc.icon + ' ' : '') + svc.title;

            const backP = card.querySelector('.service-card-back p');
            if (backP && svc.back) backP.textContent = svc.back;

            const price = card.querySelector('.service-card-back .service-price');
            if (price && svc.price) price.innerHTML = svc.price;
        });
    }

    // ── Contact info (phone, email, address) ────────────────────────
    async function applyContact() {
        const data = await fetchJSON(BASE + 'contact.json');
        if (!data) return;

        // Update all tel: links
        if (data.phone_link) {
            document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
                a.setAttribute('href', 'tel:' + data.phone_link);
            });
        }

        // Update phone text everywhere it appears as plain text
        if (data.phone) {
            document.querySelectorAll('.nav-phone').forEach(function (a) {
                a.textContent = '📞 ' + data.phone;
            });
        }
    }

    // ── Footer about text ───────────────────────────────────────────
    async function applyFooter() {
        const data = await fetchJSON(BASE + 'footer.json');
        if (!data) return;

        const p = document.querySelector('.footer-brand p');
        if (p && data.about_text) p.textContent = data.about_text;
    }

    // ── Init ────────────────────────────────────────────────────────
    async function init() {
        await Promise.all([applyHero(), applyServices(), applyContact(), applyFooter()]);
        console.log('📝 Content Loader: CMS content applied');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
