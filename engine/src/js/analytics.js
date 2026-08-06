/**
 * Jeffrey Smith Realtor — Analytics & Pipeline Tracking
 * Tracks: page views, form submissions, chatbot leads, pipeline stages
 * Dual storage: localStorage (always works) + Google Sheets API (cross-device sync)
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'js_realtor_analytics';
    const SESSION_KEY = 'js_realtor_session';

    // ── Google Sheets Sync ─────────────────────────────────────────
    // !! PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL BELOW (see google-sheets-setup.md)
    // !! Leave empty if not yet configured — everything still works with localStorage only
    const SHEETS_API_URL = 'https://script.google.com/macros/s/AKfycbxaDolH1kfOmLRgRDI47MS1ugQZu3oeItWO_7WN3CsXNO4VDwrE-X2BPevTknw5tsI/exec';

    // Sync queue — retries failed syncs
    let syncQueue = [];
    let syncInProgress = false;

    function enqueueSync(data) {
        syncQueue.push(data);
        if (!syncInProgress) processSyncQueue();
    }

    function processSyncQueue() {
        if (syncQueue.length === 0 || !SHEETS_API_URL) { syncInProgress = false; return; }
        syncInProgress = true;
        const item = syncQueue.shift();

        fetch(SHEETS_API_URL + '?action=' + item.action, {
            method: 'POST',
            body: JSON.stringify(item.payload),
            headers: { 'Content-Type': 'application/json' }
        }).then(response => {
            if (!response.ok) {
                // Re-queue on server error
                syncQueue.unshift(item);
                syncInProgress = false;
                setTimeout(processSyncQueue, 5000);
            } else {
                processSyncQueue();
            }
        }).catch(() => {
            syncQueue.unshift(item);
            syncInProgress = false;
            setTimeout(processSyncQueue, 5000);
        });
    }

    function syncToSheet(action, payload) {
        if (!SHEETS_API_URL) return;
        enqueueSync({ action: action, payload: payload, timestamp: Date.now() });
    }

    // ── Initialize data store ───────────────────────────────────────
    function getData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : createFreshData();
        } catch (e) {
            return createFreshData();
        }
    }

    function saveData(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.warn('Analytics: localStorage full, purging old events');
            data.events = data.events.slice(-500);
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e2) {}
        }
    }

    function createFreshData() {
        return {
            startDate: new Date().toISOString(),
            totalVisits: 0,
            uniqueVisitors: 0,
            pageViews: {},
            formSubmissions: 0,
            contactForms: 0,
            homeValuationForms: 0,
            chatbotLeads: 0,
            pipeline: [],
            events: [],
            avgTimeOnSite: 0,
            totalTimeOnSite: 0,
            sessions: 0
        };
    }

    // ── Session tracking ────────────────────────────────────────────
    function getSession() {
        try { const raw = sessionStorage.getItem(SESSION_KEY); return raw ? JSON.parse(raw) : null; }
        catch (e) { return null; }
    }

    function startSession() {
        const session = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            startTime: Date.now(),
            pageViews: 1,
            pages: [window.location.pathname],
            lastActivity: Date.now()
        };
        try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) {}
        return session;
    }

    function updateSession(session) {
        session.lastActivity = Date.now();
        try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) {}
    }

    function finalizeSession(session) {
        const duration = Math.round((Date.now() - session.startTime) / 1000);
        const data = getData();
        data.totalTimeOnSite += duration;
        data.sessions += 1;
        data.avgTimeOnSite = data.sessions > 0 ? Math.round(data.totalTimeOnSite / data.sessions) : 0;
        saveData(data);
        return duration;
    }

    // ── Helper: create lead object ──────────────────────────────────
    function createLead(name, email, phone, source, interest, extraNotes) {
        return {
            id: 'lead_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
            name: name || 'Unknown',
            email: email || '',
            phone: phone || '',
            source: source || 'Website',
            interest: interest || '',
            stage: 'captured',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            notes: extraNotes || ''
        };
    }

    function addLeadToData(data, lead, eventSource) {
        data.formSubmissions += 1;
        data.pipeline.push(lead);
        data.events.push({
            type: 'lead_capture',
            source: eventSource,
            name: lead.name,
            timestamp: lead.createdAt
        });
        if (data.events.length > 500) data.events = data.events.slice(-500);
        saveData(data);
    }

    // ── Public API ──────────────────────────────────────────────────
    const Analytics = {
        trackPageView() {
            const data = getData();
            const path = window.location.pathname || '/';
            data.pageViews[path] = (data.pageViews[path] || 0) + 1;
            data.totalVisits += 1;

            let session = getSession();
            if (!session) {
                session = startSession();
                data.uniqueVisitors += 1;
            } else {
                if (Date.now() - session.lastActivity > 30 * 60 * 1000) {
                    finalizeSession(session);
                    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
                    session = startSession();
                    data.uniqueVisitors += 1;
                } else {
                    session.pageViews += 1;
                    if (!session.pages.includes(path)) session.pages.push(path);
                    updateSession(session);
                }
            }

            data.events.push({ type: 'pageview', page: path, timestamp: new Date().toISOString() });
            if (data.events.length > 500) data.events = data.events.slice(-500);
            saveData(data);

            if (!window._analyticsUnloadBound) {
                window._analyticsUnloadBound = true;
                window.addEventListener('pagehide', () => {
                    const s = getSession();
                    if (s) finalizeSession(s);
                });
            }
        },

        trackContactForm(fields) {
            const data = getData();
            data.contactForms += 1;
            const lead = createLead(fields.name, fields.email, fields.phone, 'Contact Form', fields.interest || '');
            addLeadToData(data, lead, 'contact_form');
            syncToSheet('add', { name: lead.name, email: lead.email, phone: lead.phone, source: 'Contact Form', interest: lead.interest, notes: '' });
            return lead;
        },

        trackHomeValuation(fields) {
            const data = getData();
            data.homeValuationForms += 1;
            const lead = createLead(fields.name, fields.email, fields.phone, 'Home Valuation', 'Home Valuation', fields.address || '');
            addLeadToData(data, lead, 'home_valuation');
            syncToSheet('add', { name: lead.name, email: lead.email, phone: lead.phone, source: 'Home Valuation', interest: 'Home Valuation', notes: lead.notes });
            return lead;
        },

        trackChatbotLead(fields) {
            const data = getData();
            data.chatbotLeads += 1;
            const lead = createLead(fields.name, fields.email, fields.phone, 'AI Chatbot', 'Chatbot Lead');
            addLeadToData(data, lead, 'chatbot');
            syncToSheet('add', { name: lead.name, email: lead.email, phone: lead.phone, source: 'AI Chatbot', interest: 'Chatbot Lead', notes: '' });
            return lead;
        },

        advancePipeline(leadId, newStage, note) {
            const data = getData();
            const lead = data.pipeline.find(l => l.id === leadId);
            if (!lead) return false;
            lead.stage = newStage;
            lead.updatedAt = new Date().toISOString();
            if (note) lead.notes = (lead.notes ? lead.notes + ' | ' : '') + note;

            data.events.push({ type: 'pipeline_advance', leadId: leadId, name: lead.name, stage: newStage, timestamp: lead.updatedAt });
            if (data.events.length > 500) data.events = data.events.slice(-500);
            saveData(data);

            syncToSheet('advance', { id: leadId, stage: newStage, note: note || '' });
            return true;
        },

        addManualLead(name, email, phone, source, notes) {
            const data = getData();
            const lead = createLead(name, email, phone, source || 'Manual Entry', '', notes || '');
            data.formSubmissions += 1;
            data.pipeline.push(lead);
            saveData(data);
            syncToSheet('add', { name: lead.name, email: lead.email, phone: lead.phone, source: lead.source, interest: '', notes: lead.notes });
            return lead;
        },

        getSummary() {
            const data = getData();
            const pipeline = data.pipeline || [];
            return {
                startDate: data.startDate,
                totalVisits: data.totalVisits,
                uniqueVisitors: data.uniqueVisitors,
                pageViews: data.pageViews,
                formSubmissions: data.formSubmissions,
                contactForms: data.contactForms,
                homeValuationForms: data.homeValuationForms,
                chatbotLeads: data.chatbotLeads,
                avgTimeOnSite: data.avgTimeOnSite,
                sessions: data.sessions,
                pipeline: {
                    total: pipeline.length,
                    captured: pipeline.filter(l => l.stage === 'captured').length,
                    contacted: pipeline.filter(l => l.stage === 'contacted').length,
                    appointment: pipeline.filter(l => l.stage === 'appointment').length,
                    agreement: pipeline.filter(l => l.stage === 'agreement').length,
                    closed: pipeline.filter(l => l.stage === 'closed').length
                },
                conversionRate: pipeline.length > 0
                    ? Math.round((pipeline.filter(l => l.stage === 'closed').length / pipeline.length) * 100)
                    : 0,
                leads: pipeline,
                recentEvents: (data.events || []).slice(-20).reverse()
            };
        },

        exportData() {
            const summary = Analytics.getSummary();
            const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'jeffrey-smith-analytics-' + new Date().toISOString().slice(0, 10) + '.json';
            a.click();
            URL.revokeObjectURL(url);
        },

        resetData() {
            localStorage.removeItem(STORAGE_KEY);
            sessionStorage.removeItem(SESSION_KEY);
        }
    };

    Analytics.trackPageView();
    window.JSAnalytics = Analytics;
    console.log('📊 Analytics engine loaded — tracking page views, leads & pipeline.');
})();
