/**
 * Jeffrey Smith Realtor — AI Chatbot Assistant
 * Self-contained widget: injects its own HTML, CSS, and conversation engine.
 * Answers common real estate questions & captures leads for Jeff.
 */
(function () {
    'use strict';

    // ── Only init once ──────────────────────────────────────────────
    if (document.getElementById('js-chatbot-root')) return;

    // ── Inject CSS ──────────────────────────────────────────────────
    const style = document.createElement('style');
    style.textContent = /* css */ `
        :root {
            --cb-navy: #1a2744;
            --cb-gold: #c9a84c;
            --cb-gold-light: #d4b96a;
            --cb-white: #ffffff;
            --cb-gray-100: #f3f4f6;
            --cb-gray-200: #e5e7eb;
            --cb-gray-500: #6b7280;
            --cb-gray-700: #374151;
            --cb-radius: 12px;
            --cb-shadow: 0 20px 60px rgba(0,0,0,0.18);
            --cb-transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .cb-root { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; z-index: 9998; }

        /* Bubble button */
        .cb-bubble {
            position: fixed;
            bottom: 24px;
            right: 24px;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--cb-gold), var(--cb-gold-light));
            color: var(--cb-navy);
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            box-shadow: 0 8px 28px rgba(201,168,76,0.4);
            z-index: 9999;
            transition: var(--cb-transition);
            animation: cb-pulse 2s infinite;
        }

        .cb-bubble:hover {
            transform: scale(1.08);
            box-shadow: 0 12px 36px rgba(201,168,76,0.55);
            animation: none;
        }

        .cb-bubble.hidden { transform: scale(0); opacity: 0; pointer-events: none; }

        @keyframes cb-pulse {
            0%, 100% { box-shadow: 0 8px 28px rgba(201,168,76,0.4); }
            50% { box-shadow: 0 8px 38px rgba(201,168,76,0.65); }
        }

        .cb-bubble .cb-badge {
            position: absolute;
            top: -2px;
            right: -2px;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: #10b981;
            border: 2px solid white;
        }

        /* Chat panel */
        .cb-panel {
            position: fixed;
            bottom: 100px;
            right: 24px;
            width: 380px;
            max-width: calc(100vw - 40px);
            height: 560px;
            max-height: calc(100vh - 140px);
            background: var(--cb-white);
            border-radius: var(--cb-radius);
            box-shadow: var(--cb-shadow);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            z-index: 9999;
            transform: translateY(20px) scale(0.95);
            opacity: 0;
            pointer-events: none;
            transition: var(--cb-transition);
        }

        .cb-panel.open {
            transform: translateY(0) scale(1);
            opacity: 1;
            pointer-events: auto;
        }

        /* Panel header */
        .cb-header {
            background: linear-gradient(135deg, var(--cb-navy), #0f1b30);
            color: var(--cb-white);
            padding: 16px 20px;
            display: flex;
            align-items: center;
            gap: 12px;
            flex-shrink: 0;
        }

        .cb-avatar {
            width: 42px;
            height: 42px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--cb-gold), var(--cb-gold-light));
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 1.1rem;
            color: var(--cb-navy);
            font-family: 'Playfair Display', serif;
            flex-shrink: 0;
        }

        .cb-header-info { flex: 1; min-width: 0; }
        .cb-header-name { font-weight: 600; font-size: 0.95rem; font-family: 'Playfair Display', serif; }
        .cb-header-status { font-size: 0.72rem; opacity: 0.65; display: flex; align-items: center; gap: 5px; }
        .cb-header-status::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #10b981; display: inline-block; }

        .cb-close {
            background: none;
            border: none;
            color: rgba(255,255,255,0.5);
            font-size: 1.4rem;
            cursor: pointer;
            padding: 4px 8px;
            border-radius: 6px;
            transition: var(--cb-transition);
            line-height: 1;
        }

        .cb-close:hover { color: var(--cb-white); background: rgba(255,255,255,0.1); }

        /* Messages area */
        .cb-messages {
            flex: 1;
            overflow-y: auto;
            padding: 16px;
            display: flex;
            flex-direction: column;
            gap: 10px;
            background: var(--cb-gray-100);
        }

        .cb-msg {
            max-width: 82%;
            padding: 10px 14px;
            border-radius: 16px;
            font-size: 0.88rem;
            line-height: 1.55;
            animation: cb-slideIn 0.3s ease;
            word-wrap: break-word;
        }

        @keyframes cb-slideIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .cb-msg--bot {
            align-self: flex-start;
            background: var(--cb-white);
            color: var(--cb-gray-700);
            border-bottom-left-radius: 4px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        }

        .cb-msg--user {
            align-self: flex-end;
            background: var(--cb-navy);
            color: var(--cb-white);
            border-bottom-right-radius: 4px;
        }

        .cb-msg--bot .cb-msg-sender {
            font-size: 0.7rem;
            font-weight: 700;
            color: var(--cb-gold);
            text-transform: uppercase;
            letter-spacing: 0.06em;
            margin-bottom: 4px;
        }

        /* Quick replies */
        .cb-quick-replies {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            padding: 0 16px 12px;
            flex-shrink: 0;
        }

        .cb-quick-btn {
            padding: 8px 16px;
            border-radius: 50px;
            border: 1.5px solid var(--cb-gray-200);
            background: var(--cb-white);
            font-size: 0.8rem;
            font-weight: 500;
            color: var(--cb-gray-700);
            cursor: pointer;
            transition: var(--cb-transition);
            font-family: 'Inter', sans-serif;
            white-space: nowrap;
        }

        .cb-quick-btn:hover {
            border-color: var(--cb-gold);
            background: rgba(201,168,76,0.06);
            color: var(--cb-navy);
        }

        /* Input area */
        .cb-input-wrap {
            display: flex;
            gap: 8px;
            padding: 12px 16px;
            border-top: 1px solid var(--cb-gray-200);
            flex-shrink: 0;
            background: var(--cb-white);
        }

        .cb-input {
            flex: 1;
            border: 1.5px solid var(--cb-gray-200);
            border-radius: 50px;
            padding: 10px 16px;
            font-size: 0.88rem;
            font-family: 'Inter', sans-serif;
            outline: none;
            color: var(--cb-gray-700);
            transition: var(--cb-transition);
        }

        .cb-input:focus { border-color: var(--cb-gold); box-shadow: 0 0 0 3px rgba(201,168,76,0.1); }

        /* Dark mode */
        body.dark .cb-panel { background: #1e293b; }
        body.dark .cb-messages { background: #0f172a; }
        body.dark .cb-msg--bot { background: #1e293b; color: #e2e8f0; }
        body.dark .cb-quick-btn { background: #1e293b; border-color: #334155; color: #cbd5e1; }
        body.dark .cb-input-wrap { background: #1e293b; border-top-color: #334155; }
        body.dark .cb-input { background: #0f172a; border-color: #334155; color: #e2e8f0; }

        .cb-send {
            width: 42px;
            height: 42px;
            border-radius: 50%;
            background: var(--cb-gold);
            border: none;
            color: var(--cb-navy);
            font-size: 1.1rem;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: var(--cb-transition);
            flex-shrink: 0;
        }

        .cb-send:hover { background: var(--cb-gold-light); transform: scale(1.05); }
        .cb-send:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

        /* Lead form inside chat */
        .cb-lead-form { padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 10px; flex-shrink: 0; }
        .cb-lead-form input {
            width: 100%;
            padding: 10px 14px;
            border: 1.5px solid var(--cb-gray-200);
            border-radius: 8px;
            font-size: 0.85rem;
            font-family: 'Inter', sans-serif;
            outline: none;
        }
        .cb-lead-form input:focus { border-color: var(--cb-gold); }
        .cb-lead-btn {
            width: 100%;
            padding: 12px;
            border-radius: 50px;
            border: none;
            background: var(--cb-navy);
            color: var(--cb-white);
            font-weight: 600;
            font-size: 0.9rem;
            cursor: pointer;
            font-family: 'Inter', sans-serif;
            transition: var(--cb-transition);
        }
        .cb-lead-btn:hover { background: var(--cb-gold); color: var(--cb-navy); }
        .cb-lead-skip {
            background: none;
            border: none;
            color: var(--cb-gray-500);
            font-size: 0.78rem;
            cursor: pointer;
            padding: 4px;
            text-decoration: underline;
        }

        /* Typing indicator */
        .cb-typing { display: flex; gap: 4px; padding: 10px 14px; align-self: flex-start; }
        .cb-typing span {
            width: 7px; height: 7px;
            border-radius: 50%;
            background: var(--cb-gray-500);
            animation: cb-bounce 1.4s infinite ease-in-out both;
        }
        .cb-typing span:nth-child(1) { animation-delay: -0.32s; }
        .cb-typing span:nth-child(2) { animation-delay: -0.16s; }
        @keyframes cb-bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
        }

        @media (max-width: 480px) {
            .cb-panel { bottom: 90px; right: 8px; width: calc(100vw - 16px); height: 480px; }
            .cb-bubble { bottom: 16px; right: 16px; width: 54px; height: 54px; font-size: 1.3rem; }
        }
    `;
    document.head.appendChild(style);

    // ── Inject HTML ─────────────────────────────────────────────────
    const root = document.createElement('div');
    root.className = 'cb-root';
    root.id = 'js-chatbot-root';
    root.innerHTML = /* html */ `
        <button class="cb-bubble" id="cbBubble" aria-label="Chat with Jeff's assistant">
            💬<span class="cb-badge"></span>
        </button>
        <div class="cb-panel" id="cbPanel" role="dialog" aria-label="Chat with Jeff's assistant">
            <div class="cb-header">
                <div class="cb-avatar">JS</div>
                <div class="cb-header-info">
                    <div class="cb-header-name">Jeff's Assistant</div>
                    <div class="cb-header-status">Online now</div>
                </div>
                <button class="cb-close" id="cbClose" aria-label="Close chat">×</button>
            </div>
            <div class="cb-messages" id="cbMessages" role="log" aria-live="polite"></div>
            <div class="cb-quick-replies" id="cbQuickReplies"></div>
            <div class="cb-input-wrap" id="cbInputWrap">
                <input type="text" class="cb-input" id="cbInput" placeholder="Ask me anything about real estate..." autocomplete="off">
                <button class="cb-send" id="cbSend" aria-label="Send message">➤</button>
            </div>
            <div class="cb-lead-form" id="cbLeadForm" style="display:none;">
                <input type="text" id="cbLeadName" placeholder="Your name">
                <input type="email" id="cbLeadEmail" placeholder="Your email">
                <input type="tel" id="cbLeadPhone" placeholder="Phone (optional)">
                <button class="cb-lead-btn" id="cbLeadSubmit">📞 Have Jeff Contact Me</button>
                <button class="cb-lead-skip" id="cbLeadSkip">No thanks, I'll keep browsing</button>
            </div>
        </div>
    `;
    document.body.appendChild(root);

    // ── DOM refs ────────────────────────────────────────────────────
    const bubble = document.getElementById('cbBubble');
    const panel = document.getElementById('cbPanel');
    const closeBtn = document.getElementById('cbClose');
    const messages = document.getElementById('cbMessages');
    const quickReplies = document.getElementById('cbQuickReplies');
    const inputWrap = document.getElementById('cbInputWrap');
    const input = document.getElementById('cbInput');
    const sendBtn = document.getElementById('cbSend');
    const leadForm = document.getElementById('cbLeadForm');

    let conversationStarted = false;
    let leadCaptureMode = false;

    // ── Helpers ─────────────────────────────────────────────────────
    function scrollBottom() {
        messages.scrollTop = messages.scrollHeight;
    }

    function showTyping(cb) {
        // Remove any existing typing indicator first
        const existing = messages.querySelector('.cb-typing');
        if (existing) existing.remove();
        const el = document.createElement('div');
        el.className = 'cb-typing';
        el.innerHTML = '<span></span><span></span><span></span>';
        messages.appendChild(el);
        scrollBottom();
        el._timeout = setTimeout(() => { el.remove(); cb(); scrollBottom(); }, 800 + Math.random() * 700);
    }

    function addBotMsg(text) {
        const el = document.createElement('div');
        el.className = 'cb-msg cb-msg--bot';
        el.innerHTML = '<div class="cb-msg-sender">Jeff\'s Assistant</div>' + text;
        messages.appendChild(el);
        scrollBottom();
    }

    function addUserMsg(text) {
        const el = document.createElement('div');
        el.className = 'cb-msg cb-msg--user';
        el.textContent = text;
        messages.appendChild(el);
        scrollBottom();
    }

    function setQuickReplies(buttons) {
        quickReplies.innerHTML = buttons.map(b =>
            `<button class="cb-quick-btn" data-action="${b.action}">${b.label}</button>`
        ).join('');
    }

    function showLeadForm() {
        leadCaptureMode = true;
        inputWrap.style.display = 'none';
        quickReplies.innerHTML = '';
        leadForm.style.display = 'flex';
        document.getElementById('cbLeadName').focus();
        scrollBottom();
    }

    function hideLeadForm() {
        leadCaptureMode = false;
        inputWrap.style.display = 'flex';
        leadForm.style.display = 'none';
        input.focus();
    }

    function resetChat() {
        messages.innerHTML = '';
        quickReplies.innerHTML = '';
        hideLeadForm();
        conversationStarted = false;
        showGreeting();
    }

    // ── Conversation Engine ─────────────────────────────────────────
    function showGreeting() {
        addBotMsg("Hi there! 👋 I'm Jeff Smith's virtual assistant. Jeff is a <strong>Christian REALTOR®</strong> who believes finding a home is about more than square footage — it's about where your family and faith can flourish. I can help with questions about <strong>Hendersonville real estate</strong>, buying or selling, neighborhoods, mortgages, or getting a home valuation. What can I help with today?");
        setQuickReplies([
            { label: '🏠 Buying a Home', action: 'buying' },
            { label: '💰 Selling a Home', action: 'selling' },
            { label: '📍 Neighborhoods', action: 'neighborhoods' },
            { label: '💵 Mortgage Info', action: 'mortgage' },
            { label: '🌱 Kingdom Planting', action: 'kingdom' },
            { label: '📊 Home Valuation', action: 'valuation' },
            { label: '📞 Talk to Jeff', action: 'contact' }
        ]);
    }

    const TOPIC_RESPONSES = {
        buying: `
            <p><strong>Buying a home in Hendersonville — wonderful step!</strong> 🏡</p>
            <p>Jeff believes finding your home is about more than a transaction — it's about where your family will grow, your faith will be lived out, and your community will be built.</p>
            <p>Here's the process:</p>
            <p><strong>1.</strong> Get pre-approved — Jeff works with trusted local lenders<br>
            <strong>2.</strong> Define what matters — schools, church proximity, community feel?<br>
            <strong>3.</strong> Tour homes — Jeff schedules around your family's rhythm<br>
            <strong>4.</strong> Make an offer — negotiated with integrity and diligence<br>
            <strong>5.</strong> Close and begin your next chapter!</p>
            <p>👉 Check out Jeff's <a href="/buyers-guide" target="_blank" style="color:var(--cb-gold);">complete Buyer's Guide</a> for a step-by-step walkthrough.</p>
            <p>Want to see what's available right now?</p>
        `,
        selling: `
            <p><strong>Thinking of selling?</strong> Jeff treats every home sale as stewardship — helping your family transition faithfully to your next chapter. 📊</p>
            <p>His strategy includes:</p>
            <p>✅ Professional photography + drone aerials<br>
            ✅ Targeted Facebook & Instagram ad campaigns<br>
            ✅ MLS listing on 50+ sites<br>
            ✅ Data-driven pricing with integrity<br>
            ✅ All included in standard commission</p>
            <p>📖 Read the full <a href="/sellers-guide" target="_blank" style="color:var(--cb-gold);">Seller's Guide</a> for everything you need to know.</p>
            <p>Curious what your home is worth?</p>
        `,
        neighborhoods: `
            <p><strong>Hendersonville has incredible neighborhoods!</strong> 📍 Here are the top communities:</p>
            <p>🏡 <strong>Durham Farms</strong> — Resort pool, top schools, $375K–$1.2M<br>
            🌊 <strong>Indian Lake Peninsula</strong> — Lakefront luxury, $340K–$1.85M+<br>
            🏊 <strong>Millstone</strong> — Zero-entry pool, Station Camp zone, $350K–$1.2M<br>
            🧱 <strong>Saundersville Station</strong> — All-brick, family-friendly, $415K–$750K<br>
            🚤 <strong>Old Hickory Lake</strong> — Waterfront estates, $550K–$5M+<br>
            🌳 <strong>Cherry Grove</strong> — Mature trees, larger lots, $400K–$725K</p>
            <p>👉 Explore all of them on the <a href="/neighborhoods" target="_blank" style="color:var(--cb-gold);">Neighborhoods page</a> — each one has a clickable detail view!</p>
            <p>Which area interests you most?</p>
        `,
        valuation: `
            <p><strong>Curious about your home's value?</strong> 📊</p>
            <p>Jeff offers <strong>free, no-obligation CMAs</strong> (Comparative Market Analysis) — not an algorithm guess like Zillow, but a real analysis by a REALTOR® who knows Hendersonville block by block.</p>
            <p>His CMA includes:<br>
            ✅ Recent sold comps in your neighborhood<br>
            ✅ Active listing competition analysis<br>
            ✅ Market trend data<br>
            ✅ Personalized pricing strategy</p>
            <p>👉 Submit a request on the <a href="/home-valuation" target="_blank" style="color:var(--cb-gold);">Home Valuation page</a> — typically delivered within 48 hours!</p>
            <p>Want Jeff to prepare one for you?</p>
        `,
        kingdom: `
            <p><strong>Kingdom Planting — finding where God is calling your family.</strong> 🌱</p>
            <p>This is what sets Jeff apart. He doesn't just help you find a house — he helps you think through where your family can truly flourish:</p>
            <p>⛪ <strong>Church community</strong> — proximity to a faith family you can grow with<br>
            🏫 <strong>Schools & values</strong> — educational environments that align with your convictions<br>
            🤝 <strong>Neighborhood to serve</strong> — a community where your family can be a blessing<br>
            🌳 <strong>Room to grow</strong> — space for hospitality, gatherings, and life together<br>
            🏡 <strong>Home as ministry</strong> — a place where faith is lived out daily</p>
            <p>👉 Explore the <a href="/communities" target="_blank" style="color:var(--cb-gold);">Communities page</a> to see all the areas Jeff serves.</p>
            <p>Want to talk through what this looks like for your family?</p>
        `,
        mortgage: `
            <p><strong>Mortgage questions — smart to ask early!</strong> 💵</p>
            <p>Here's what to know about financing in Tennessee:</p>
            <p>🏦 <strong>Conventional</strong> — 3–5% down, best rates for good credit<br>
            🏠 <strong>FHA</strong> — 3.5% down, flexible credit requirements<br>
            🎖️ <strong>VA</strong> — 0% down for veterans, no PMI<br>
            🌾 <strong>USDA</strong> — 0% down in eligible areas<br>
            📊 <strong>THDA</strong> — Down payment assistance programs</p>
            <p>🧮 Try the <a href="/mortgage-calculator" target="_blank" style="color:var(--cb-gold);">free mortgage calculator</a> to estimate your monthly payments.</p>
            <p>Jeff can connect you with trusted local lenders — want an introduction?</p>
        `,
        contact: `
            <p><strong>Jeff would be honored to hear from you!</strong> 📞</p>
            <p>He personally responds to every inquiry — no pressure, just a conversation about your family's next chapter. Here's how to reach him:</p>
            <p>📱 <strong>Call or text:</strong> <a href="tel:+16159450279" style="color:var(--cb-gold);">(615) 945-0279</a><br>
            ✉️ <strong>Email:</strong> jeffsellsnash@gmail.com<br>
            🏢 <strong>Office:</strong> Benchmark Realty, LLC — Hendersonville, TN</p>
            <p>Or I can take your info right here and have Jeff reach out to you — just fill in the form below!</p>
        `
    };

    const FOLLOWUPS = {
        buying: [
            { label: '📖 Read Full Buyer\'s Guide', action: 'buyers-guide-link' },
            { label: '🏠 Browse Listings', action: 'listings-link' },
            { label: '🌱 Kingdom Planting', action: 'kingdom' },
            { label: '📞 Have Jeff Call Me', action: 'contact' }
        ],
        selling: [
            { label: '📖 Read Full Seller\'s Guide', action: 'sellers-guide-link' },
            { label: '📊 Get a Home Valuation', action: 'valuation' },
            { label: '🌱 Kingdom Planting', action: 'kingdom' },
            { label: '📞 Have Jeff Call Me', action: 'contact' }
        ],
        neighborhoods: [
            { label: '📍 See All Neighborhoods', action: 'neighborhoods-link' },
            { label: '🏠 Browse Listings', action: 'listings-link' },
            { label: '📞 Talk to Jeff', action: 'contact' }
        ],
        valuation: [
            { label: '📊 Request Valuation', action: 'valuation-link' },
            { label: '📖 Seller\'s Guide', action: 'sellers-guide-link' },
            { label: '📞 Talk to Jeff', action: 'contact' }
        ],
        mortgage: [
            { label: '🧮 Use Calculator', action: 'mortgage-link' },
            { label: '🏠 Browse Listings', action: 'listings-link' },
            { label: '📞 Talk to Jeff', action: 'contact' }
        ],
        kingdom: [
            { label: '📍 See Communities', action: 'communities-link' },
            { label: '🏠 Browse Listings', action: 'listings-link' },
            { label: '📞 Talk to Jeff', action: 'contact' }
        ],
        contact: [
            { label: '📞 Call Jeff Now', action: 'call-jeff' },
            { label: '🏠 Browse Listings', action: 'listings-link' },
            { label: '🌱 Kingdom Planting', action: 'kingdom' }
        ]
    };

    const LINK_ACTIONS = {
        'buyers-guide-link': { msg: 'Opening the Buyer\'s Guide in a new tab →', url: '/buyers-guide' },
        'sellers-guide-link': { msg: 'Opening the Seller\'s Guide in a new tab →', url: '/sellers-guide' },
        'neighborhoods-link': { msg: 'Opening the Neighborhoods page in a new tab →', url: '/neighborhoods' },
        'listings-link': { msg: 'Opening featured listings in a new tab →', url: '/listings' },
        'valuation-link': { msg: 'Opening the Home Valuation page in a new tab →', url: '/home-valuation' },
        'mortgage-link': { msg: 'Opening the Mortgage Calculator in a new tab →', url: '/mortgage-calculator' },
        'communities-link': { msg: 'Opening the Communities page in a new tab →', url: '/communities' },
        'call-jeff': { msg: 'Opening your phone dialer →', url: 'tel:+16159450279' }
    };

    function handleTopic(action) {
        if (LINK_ACTIONS[action]) {
            const { msg, url } = LINK_ACTIONS[action];
            addBotMsg(msg);
            window.open(url, url.startsWith('tel:') ? '_self' : '_blank');
            setQuickReplies([{ label: '↩️ Ask Something Else', action: 'reset' }]);
            return;
        }

        const resp = TOPIC_RESPONSES[action];
        if (resp) {
            showTyping(() => {
                addBotMsg(resp);
                const fups = FOLLOWUPS[action];
                if (fups) setQuickReplies(fups);
            });
        }
    }

    function handleFreeText(text) {
        const t = text.toLowerCase();

        // Keyword matching
        if (/buy|purchase|first.time|pre.approv|homebuyer|looking for/.test(t)) {
            handleTopic('buying');
        } else if (/sell(ing)?\b|list\b.*home|market.*home|what.*worth|home.*(value|worth)/.test(t)) {
            handleTopic('valuation');
        } else if (/neighborhood|area|community|where.*live|durham|indian lake|millstone|saundersville|cherry grove|lakefront/.test(t)) {
            handleTopic('neighborhoods');
        } else if (/mortgage|loan|finance|rate|payment|pre.approv|lender/.test(t)) {
            handleTopic('mortgage');
        } else if (/contact|call|talk|speak|phone|email|jeff|agent/.test(t)) {
            handleTopic('contact');
        } else if (/hi\b|hello|hey\b|howdy|good morning|good afternoon/.test(t)) {
            showTyping(() => {
                addBotMsg("Hey there! 👋 Jeff is a Christian REALTOR® who'd be honored to serve your family. How can I help with your real estate journey today?");
                setQuickReplies([
                    { label: '🏠 Buying', action: 'buying' },
                    { label: '💰 Selling', action: 'selling' },
                    { label: '📍 Neighborhoods', action: 'neighborhoods' },
                    { label: '💵 Mortgage', action: 'mortgage' },
                    { label: '🌱 Kingdom Planting', action: 'kingdom' }
                ]);
            });
        } else if (/kingdom|planting|church\b|faith|christian|god|jesus|lord|pray|spiritual|ministry/.test(t)) {
            handleTopic('kingdom');
        } else if (/thanks|thank you|appreciate/.test(t)) {
            showTyping(() => {
                addBotMsg("You're welcome! 😊 God bless you on this journey. If you ever want to talk to Jeff directly, just say the word. He's always happy to chat — no pressure, just faithful guidance. Have a blessed day!");
                setQuickReplies([{ label: '📞 Contact Jeff', action: 'contact' }, { label: '↩️ Ask Something Else', action: 'reset' }]);
            });
        } else {
            showTyping(() => {
                addBotMsg("Great question! I'm still learning, but Jeff would be happy to answer that personally. Here are some topics I <em>can</em> help with:");
                setQuickReplies([
                    { label: '🏠 Buying a Home', action: 'buying' },
                    { label: '💰 Selling a Home', action: 'selling' },
                    { label: '📍 Neighborhoods', action: 'neighborhoods' },
                    { label: '📊 Home Valuation', action: 'valuation' },
                    { label: '💵 Mortgage Info', action: 'mortgage' },
                    { label: '📞 Talk to Jeff', action: 'contact' }
                ]);
            });
        }
    }

    function sendMessage(text) {
        if (!text.trim()) return;
        addUserMsg(text.trim());
        input.value = '';

        if (!conversationStarted) {
            conversationStarted = true;
        }

        handleFreeText(text);
    }

    // ── Lead form submit ────────────────────────────────────────────
    function submitLead() {
        const name = document.getElementById('cbLeadName').value.trim();
        const email = document.getElementById('cbLeadEmail').value.trim();
        const phone = document.getElementById('cbLeadPhone').value.trim();

        if (!name || !email) {
            addBotMsg('⚠️ Please fill in at least your name and email so Jeff can reach you.');
            return;
        }

        // Send to FormSubmit
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('phone', phone);
        formData.append('_subject', 'Chatbot Lead — Jeffrey Smith Realtor');
        formData.append('_captcha', 'false');
        formData.append('_template', 'table');
        formData.append('message', 'Lead captured via website chatbot.');

        fetch('https://formsubmit.co/ajax/Ethan.e.king19@gmail.com', {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
        }).then(() => {}).catch(() => {});

        // Track chatbot lead in analytics
        if (window.JSAnalytics) {
            window.JSAnalytics.trackChatbotLead({ name, email, phone });
        }

        hideLeadForm();
        addBotMsg("✅ <strong>Got it!</strong> Jeff will reach out to you within 24 hours. In the meantime, feel free to browse listings or explore the neighborhood guide. Thanks for reaching out! 😊");
        setQuickReplies([
            { label: '🏠 Browse Listings', action: 'listings-link' },
            { label: '📍 Neighborhoods', action: 'neighborhoods-link' },
            { label: '↩️ Ask Something Else', action: 'reset' }
        ]);
    }

    // ── Event listeners ─────────────────────────────────────────────
    bubble.addEventListener('click', () => {
        bubble.classList.add('hidden');
        panel.classList.add('open');
        if (!conversationStarted) showGreeting();
        setTimeout(() => input.focus(), 400);
    });

    function closePanel() {
        panel.classList.remove('open');
        bubble.classList.remove('hidden');
        bubble.focus();
    }

    closeBtn.addEventListener('click', closePanel);

    // ESC key closes the panel
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('open')) {
            closePanel();
        }
    });

    sendBtn.addEventListener('click', () => sendMessage(input.value));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input.value);
        }
    });

    // Delegate quick-reply & lead-form clicks
    document.getElementById('cbPanel').addEventListener('click', (e) => {
        const btn = e.target.closest('.cb-quick-btn');
        if (btn) {
            const action = btn.dataset.action;
            if (action === 'reset') {
                resetChat();
            } else if (action === 'contact') {
                addUserMsg('I\'d like to talk to Jeff');
                showTyping(() => {
                    handleTopic('contact');
                    setTimeout(showLeadForm, 600);
                });
            } else {
                addUserMsg(btn.textContent.trim());
                handleTopic(action);
            }
            return;
        }

        if (e.target.id === 'cbLeadSubmit') {
            submitLead();
        }
        if (e.target.id === 'cbLeadSkip') {
            hideLeadForm();
            addBotMsg("No problem! I'm here if you have more questions. What else can I help with? 😊");
            setQuickReplies([
                { label: '🏠 Buying', action: 'buying' },
                { label: '💰 Selling', action: 'selling' },
                { label: '📍 Neighborhoods', action: 'neighborhoods' }
            ]);
        }
    });

    // ── Log ─────────────────────────────────────────────────────────
    console.log('🤖 Jeff\'s chatbot assistant loaded and ready.');
})();
