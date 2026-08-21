/**
 * Jackson Roofing Co. — Lightweight Analytics
 * Tracks pageviews, form submissions, and chatbot leads locally.
 * Swap in a real GA4 tag when the owner has one — drop it in the
 * CONFIG.gaId field below and this script will send events there too.
 */
(function () {
    'use strict';

    var CONFIG = {
        gaId: '', // e.g. 'G-XXXXXXXXXX' — paste a GA4 ID here to enable Google Analytics
        storageKey: 'jackson-roofing-analytics'
    };

    // ── Storage helpers ────────────────────────────────────────────
    function getState() {
        try {
            var raw = localStorage.getItem(CONFIG.storageKey);
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return { pageviews: {}, events: {}, leads: 0, firstVisit: new Date().toISOString() };
    }

    function saveState(state) {
        try {
            localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
        } catch (e) {}
    }

    function todayKey() {
        return new Date().toISOString().slice(0, 10);
    }

    function bump(obj, key) {
        obj[key] = (obj[key] || 0) + 1;
    }

    // ── GA4 helper (only if configured) ────────────────────────────
    function gtagSend(name, params) {
        if (!CONFIG.gaId || typeof gtag !== 'function') return;
        try {
            gtag('event', name, params || {});
        } catch (e) {}
    }

    // ── Public API ─────────────────────────────────────────────────
    var RoofAnalytics = {
        trackPageview: function () {
            var s = getState();
            bump(s.pageviews, todayKey());
            saveState(s);
            gtagSend('page_view');
        },

        trackLead: function (source) {
            var s = getState();
            s.leads = (s.leads || 0) + 1;
            bump(s.events, 'lead:' + (source || 'unknown') + ':' + todayKey());
            saveState(s);
            gtagSend('generate_lead', { source: source || 'unknown' });
        },

        trackEvent: function (name) {
            var s = getState();
            bump(s.events, name + ':' + todayKey());
            saveState(s);
            gtagSend(name);
        },

        getState: getState
    };

    window.RoofAnalytics = RoofAnalytics;

    // ── Track the pageview ─────────────────────────────────────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { RoofAnalytics.trackPageview(); });
    } else {
        RoofAnalytics.trackPageview();
    }

    console.log('📊 Roofing analytics ready' + (CONFIG.gaId ? ' (GA4 connected)' : ' (local only)'));
})();
