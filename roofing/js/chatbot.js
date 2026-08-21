/**
 * Jackson Roofing Co. — AI Chatbot Assistant
 * Self-contained widget: injects its own HTML, CSS, and conversation engine.
 * Answers roofing questions & captures leads 24/7.
 */
(function () {
    'use strict';

    if (document.getElementById('js-chatbot-root')) return;

    // ── Inject CSS ──────────────────────────────────────────────────
    const style = document.createElement('style');
    style.textContent = /* css */ `
        :root {
            --cb-navy: #0a1628;
            --cb-red: #c0392b;
            --cb-red-light: #e74c3c;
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

        .cb-bubble {
            position: fixed; bottom: 24px; right: 24px;
            width: 60px; height: 60px; border-radius: 50%;
            background: linear-gradient(135deg, var(--cb-red), var(--cb-red-light));
            color: var(--cb-white); border: none; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            font-size: 1.5rem;
            box-shadow: 0 8px 28px rgba(192,57,43,0.4);
            z-index: 9999; transition: var(--cb-transition);
            animation: cb-pulse 2s infinite;
        }
        .cb-bubble:hover { transform: scale(1.08); box-shadow: 0 12px 36px rgba(192,57,43,0.55); animation: none; }
        .cb-bubble.hidden { transform: scale(0); opacity: 0; pointer-events: none; }
        @keyframes cb-pulse {
            0%, 100% { box-shadow: 0 8px 28px rgba(192,57,43,0.4); }
            50% { box-shadow: 0 8px 38px rgba(192,57,43,0.65); }
        }
        .cb-bubble .cb-badge {
            position: absolute; top: -2px; right: -2px;
            width: 18px; height: 18px; border-radius: 50%;
            background: #10b981; border: 2px solid white;
        }

        .cb-panel {
            position: fixed; bottom: 100px; right: 24px;
            width: 380px; max-width: calc(100vw - 40px);
            height: 560px; max-height: calc(100vh - 140px);
            background: var(--cb-white); border-radius: var(--cb-radius);
            box-shadow: var(--cb-shadow);
            display: flex; flex-direction: column; overflow: hidden;
            z-index: 9999;
            transform: translateY(20px) scale(0.95); opacity: 0; pointer-events: none;
            transition: var(--cb-transition);
        }
        .cb-panel.open { transform: translateY(0) scale(1); opacity: 1; pointer-events: auto; }

        .cb-header {
            background: linear-gradient(135deg, var(--cb-navy), #132440);
            color: var(--cb-white); padding: 16px 20px;
            display: flex; align-items: center; gap: 12px; flex-shrink: 0;
        }
        .cb-avatar {
            width: 42px; height: 42px; border-radius: 50%;
            background: linear-gradient(135deg, var(--cb-red), var(--cb-red-light));
            display: flex; align-items: center; justify-content: center;
            font-weight: 700; font-size: 1.1rem; color: var(--cb-white); flex-shrink: 0;
        }
        .cb-header-info { flex: 1; min-width: 0; }
        .cb-header-name { font-weight: 600; font-size: 0.95rem; }
        .cb-header-status { font-size: 0.72rem; opacity: 0.65; display: flex; align-items: center; gap: 5px; }
        .cb-header-status::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #10b981; display: inline-block; }
        .cb-close {
            background: none; border: none; color: rgba(255,255,255,0.5);
            font-size: 1.4rem; cursor: pointer; padding: 4px 8px; border-radius: 6px;
            transition: var(--cb-transition); line-height: 1;
        }
        .cb-close:hover { color: var(--cb-white); background: rgba(255,255,255,0.1); }

        .cb-messages {
            flex: 1; overflow-y: auto; padding: 16px;
            display: flex; flex-direction: column; gap: 10px;
            background: var(--cb-gray-100);
        }
        .cb-msg {
            max-width: 82%; padding: 10px 14px; border-radius: 16px;
            font-size: 0.88rem; line-height: 1.55;
            animation: cb-slideIn 0.3s ease; word-wrap: break-word;
        }
        @keyframes cb-slideIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .cb-msg--bot {
            align-self: flex-start; background: var(--cb-white);
            color: var(--cb-gray-700); border-bottom-left-radius: 4px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.06);
        }
        .cb-msg--user {
            align-self: flex-end; background: var(--cb-navy);
            color: var(--cb-white); border-bottom-right-radius: 4px;
        }
        .cb-msg--bot .cb-msg-sender {
            font-size: 0.7rem; font-weight: 700; color: var(--cb-red);
            text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px;
        }

        .cb-quick-replies { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 16px 12px; flex-shrink: 0; }
        .cb-quick-btn {
            padding: 8px 16px; border-radius: 50px;
            border: 1.5px solid var(--cb-gray-200); background: var(--cb-white);
            font-size: 0.8rem; font-weight: 500; color: var(--cb-gray-700);
            cursor: pointer; transition: var(--cb-transition); font-family: 'Inter', sans-serif; white-space: nowrap;
        }
        .cb-quick-btn:hover { border-color: var(--cb-red); background: rgba(192,57,43,0.06); color: var(--cb-navy); }

        .cb-input-wrap {
            display: flex; gap: 8px; padding: 12px 16px;
            border-top: 1px solid var(--cb-gray-200); flex-shrink: 0; background: var(--cb-white);
        }
        .cb-input {
            flex: 1; border: 1.5px solid var(--cb-gray-200); border-radius: 50px;
            padding: 10px 16px; font-size: 0.88rem; font-family: 'Inter', sans-serif;
            outline: none; color: var(--cb-gray-700); transition: var(--cb-transition);
        }
        .cb-input:focus { border-color: var(--cb-red); box-shadow: 0 0 0 3px rgba(192,57,43,0.1); }
        .cb-send {
            width: 42px; height: 42px; border-radius: 50%;
            background: var(--cb-red); border: none; color: var(--cb-white);
            font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center;
            transition: var(--cb-transition); flex-shrink: 0;
        }
        .cb-send:hover { background: var(--cb-red-light); transform: scale(1.05); }
        .cb-send:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

        .cb-lead-form { padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 10px; flex-shrink: 0; }
        .cb-lead-form input {
            width: 100%; padding: 10px 14px; border: 1.5px solid var(--cb-gray-200);
            border-radius: 8px; font-size: 0.85rem; font-family: 'Inter', sans-serif; outline: none;
        }
        .cb-lead-form input:focus { border-color: var(--cb-red); }
        .cb-lead-btn {
            width: 100%; padding: 12px; border-radius: 50px; border: none;
            background: var(--cb-navy); color: var(--cb-white);
            font-weight: 600; font-size: 0.9rem; cursor: pointer; font-family: 'Inter', sans-serif;
            transition: var(--cb-transition);
        }
        .cb-lead-btn:hover { background: var(--cb-red); color: var(--cb-white); }
        .cb-lead-skip {
            background: none; border: none; color: var(--cb-gray-500);
            font-size: 0.78rem; cursor: pointer; padding: 4px; text-decoration: underline;
        }

        .cb-typing { display: flex; gap: 4px; padding: 10px 14px; align-self: flex-start; }
        .cb-typing span {
            width: 7px; height: 7px; border-radius: 50%; background: var(--cb-gray-500);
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
        <button class="cb-bubble" id="cbBubble" aria-label="Chat with Jackson Roofing Co.">
            💬<span class="cb-badge"></span>
        </button>
        <div class="cb-panel" id="cbPanel" role="dialog" aria-label="Chat with Jackson Roofing Co.">
            <div class="cb-header">
                <div class="cb-avatar">JR</div>
                <div class="cb-header-info">
                    <div class="cb-header-name">Jackson Roofing Co.</div>
                    <div class="cb-header-status">Online now</div>
                </div>
                <button class="cb-close" id="cbClose" aria-label="Close chat">×</button>
            </div>
            <div class="cb-messages" id="cbMessages" role="log" aria-live="polite"></div>
            <div class="cb-quick-replies" id="cbQuickReplies"></div>
            <div class="cb-input-wrap" id="cbInputWrap">
                <input type="text" class="cb-input" id="cbInput" placeholder="Ask about repairs, pricing, storm damage..." autocomplete="off">
                <button class="cb-send" id="cbSend" aria-label="Send message">➤</button>
            </div>
            <div class="cb-lead-form" id="cbLeadForm" style="display:none;">
                <input type="text" id="cbLeadName" placeholder="Your name">
                <input type="email" id="cbLeadEmail" placeholder="Your email">
                <input type="tel" id="cbLeadPhone" placeholder="Phone (optional)">
                <button class="cb-lead-btn" id="cbLeadSubmit">📞 Have Us Contact You</button>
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

    function scrollBottom() { messages.scrollTop = messages.scrollHeight; }

    function showTyping(cb) {
        const existing = messages.querySelector('.cb-typing');
        if (existing) existing.remove();
        const el = document.createElement('div');
        el.className = 'cb-typing';
        el.innerHTML = '<span></span><span></span><span></span>';
        messages.appendChild(el);
        scrollBottom();
        el._timeout = setTimeout(() => { el.remove(); cb(); scrollBottom(); }, 700 + Math.random() * 600);
    }

    function addBotMsg(text) {
        const el = document.createElement('div');
        el.className = 'cb-msg cb-msg--bot';
        el.innerHTML = '<div class="cb-msg-sender">Jackson Roofing Co.</div>' + text;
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
        addBotMsg("Hi there! 👋 I'm Daniel's virtual assistant at <strong>Jackson Roofing Co.</strong> I can help with roof replacement, repairs, storm damage, gutters, pricing, and scheduling your free inspection. What can I help with today?");
        setQuickReplies([
            { label: '🏠 Roof Replacement', action: 'replacement' },
            { label: '🔧 Roof Repair', action: 'repair' },
            { label: '⛈️ Storm Damage', action: 'storm' },
            { label: '💰 How Much?', action: 'cost' },
            { label: '📞 Free Inspection', action: 'contact' }
        ]);
    }

    const TOPIC_RESPONSES = {
        replacement: `
            <p><strong>Roof replacement — great question!</strong> 🏠</p>
            <p>We do full tear-off and re-roofs with premium architectural shingles or standing-seam metal. Every job includes new underlayment, ice & water shield, and flashing.</p>
            <p>✅ Most roofs done in <strong>1–2 days</strong><br>
            ✅ <strong>25-year workmanship warranty</strong> in writing<br>
            ✅ Licensed, bonded & insured<br>
            ✅ Daily cleanup + magnet sweep</p>
            <p>👉 See details on the <a href="services.html" target="_blank" style="color:var(--cb-red);">Services page</a>.</p>
            <p>Want a free inspection to get an exact price?</p>
        `,
        repair: `
            <p><strong>Roof repair — we can help!</strong> 🔧</p>
            <p>Leaks, missing shingles, damaged flashing — we fix the <em>root cause</em>, not just the symptom.</p>
            <p>✅ Leak detection & water damage assessment<br>
            ✅ Shingle, flashing & valley repair<br>
            ✅ Emergency tarping after storms<br>
            ✅ Before/after photos included</p>
            <p>Repairs start at <strong>$350</strong>. Want us to come take a look?</p>
        `,
        storm: `
            <p><strong>Storm or hail damage?</strong> ⛈️ We handle the whole insurance process for you.</p>
            <p>After every storm we offer a <strong>free damage assessment</strong>. We document the damage, meet your adjuster, and guide your claim from start to finish — you only pay your deductible.</p>
            <p>✅ Free inspection after any storm<br>
            ✅ We meet your insurance adjuster<br>
            ✅ Emergency tarping available<br>
            ✅ Full claim guidance</p>
            <p>Want to schedule your free storm assessment?</p>
        `,
        gutters: `
            <p><strong>Gutters & downspouts — yes!</strong> 💧</p>
            <p>We install seamless aluminum gutters, custom-fit on-site and color-matched to your home.</p>
            <p>✅ Seamless — no leaks at the seams<br>
            ✅ Color-matched to your exterior<br>
            ✅ Gutter guards available<br>
            ✅ Starting at $8/ft</p>
            <p>Want a quote on gutters?</p>
        `,
        cost: `
            <p><strong>How much does a roof cost?</strong> 💰</p>
            <p>Most West Tennessee homes run <strong>$6,500–$14,000</strong> for a full replacement, depending on size, pitch, and material.</p>
            <p>🔧 Repairs start at <strong>$350</strong><br>
            💧 Gutters from <strong>$8/ft</strong><br>
            🔍 Inspections <strong>$149</strong> (free after storms)</p>
            <p>We give exact line-item pricing after a free inspection — never a vague ballpark. Want us to come out?</p>
        `,
        contact: `
            <p><strong>Let's get you scheduled!</strong> 📞</p>
            <p>Call or text us directly, or leave your info below and we'll reach out:</p>
            <p>📱 <strong>Call or text:</strong> <a href="tel:+17315550174" style="color:var(--cb-red);">(731) 555-0174</a><br>
            ✉️ <strong>Email:</strong> hello@jacksonroofingco.com<br>
            🕐 <strong>Hours:</strong> Mon–Sat, 7am–6pm</p>
            <p>Or fill in the form below and we'll call you back within 2 hours!</p>
        `
    };

    const FOLLOWUPS = {
        replacement: [
            { label: '📖 View Services', action: 'services-link' },
            { label: '💰 How Much?', action: 'cost' },
            { label: '📞 Free Inspection', action: 'contact' }
        ],
        repair: [
            { label: '⛈️ Storm Damage', action: 'storm' },
            { label: '💰 How Much?', action: 'cost' },
            { label: '📞 Free Inspection', action: 'contact' }
        ],
        storm: [
            { label: '💰 How Much?', action: 'cost' },
            { label: '📞 Schedule Assessment', action: 'contact' }
        ],
        gutters: [
            { label: '💰 How Much?', action: 'cost' },
            { label: '📞 Get a Quote', action: 'contact' }
        ],
        cost: [
            { label: '📞 Free Inspection', action: 'contact' },
            { label: '🏠 Roof Replacement', action: 'replacement' }
        ],
        contact: [
            { label: '📞 Call Now', action: 'call-now' },
            { label: '💰 How Much?', action: 'cost' }
        ]
    };

    const LINK_ACTIONS = {
        'services-link': { msg: 'Opening the Services page in a new tab →', url: 'services.html' },
        'call-now': { msg: 'Opening your phone dialer →', url: 'tel:+17315550174' }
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
        if (/replac|new roof|tear.off|reroof|shingle|metal roof/.test(t)) {
            handleTopic('replacement');
        } else if (/repair|leak|missing|flashing|fix|damaged/.test(t)) {
            handleTopic('repair');
        } else if (/storm|hail|wind|insurance|claim|adjuster|tornado/.test(t)) {
            handleTopic('storm');
        } else if (/gutter|downspout|drain/.test(t)) {
            handleTopic('gutters');
        } else if (/cost|price|how much|pricing|quote|estimate|cheap|afford/.test(t)) {
            handleTopic('cost');
        } else if (/contact|call|talk|speak|phone|email|schedule|inspection|appointment|book/.test(t)) {
            handleTopic('contact');
        } else if (/hi\b|hello|hey\b|howdy|good morning|good afternoon/.test(t)) {
            showTyping(() => {
                addBotMsg("Hey there! 👋 How can I help with your roof today? I can answer questions about replacement, repairs, storm damage, pricing, or schedule your free inspection.");
                setQuickReplies([
                    { label: '🏠 Roof Replacement', action: 'replacement' },
                    { label: '🔧 Roof Repair', action: 'repair' },
                    { label: '⛈️ Storm Damage', action: 'storm' },
                    { label: '💰 How Much?', action: 'cost' }
                ]);
            });
        } else if (/thanks|thank you|appreciate/.test(t)) {
            showTyping(() => {
                addBotMsg("You're welcome! 😊 If you need anything else, just ask. Have a great day!");
                setQuickReplies([{ label: '📞 Contact Us', action: 'contact' }, { label: '↩️ Ask Something Else', action: 'reset' }]);
            });
        } else {
            showTyping(() => {
                addBotMsg("Great question! I'm still learning, but Daniel would be happy to answer that personally. Here are some topics I <em>can</em> help with:");
                setQuickReplies([
                    { label: '🏠 Roof Replacement', action: 'replacement' },
                    { label: '🔧 Roof Repair', action: 'repair' },
                    { label: '⛈️ Storm Damage', action: 'storm' },
                    { label: '💰 How Much?', action: 'cost' },
                    { label: '📞 Free Inspection', action: 'contact' }
                ]);
            });
        }
    }

    function sendMessage(text) {
        if (!text.trim()) return;
        addUserMsg(text.trim());
        input.value = '';
        conversationStarted = true;
        handleFreeText(text);
    }

    // ── Lead form submit ────────────────────────────────────────────
    function submitLead() {
        const name = document.getElementById('cbLeadName').value.trim();
        const email = document.getElementById('cbLeadEmail').value.trim();
        const phone = document.getElementById('cbLeadPhone').value.trim();

        if (!name || !email) {
            addBotMsg('⚠️ Please fill in at least your name and email so we can reach you.');
            return;
        }

        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('phone', phone);
        formData.append('_subject', 'Roofing Lead — Jackson Roofing Co.');
        if (window.RoofAnalytics) window.RoofAnalytics.trackLead('chatbot');
        formData.append('_captcha', 'false');
        formData.append('_template', 'table');
        formData.append('message', 'Lead captured via website chatbot.');

        fetch('https://formsubmit.co/ajax/Ethan.e.king19@gmail.com', {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
        }).then(() => {}).catch(() => {});

        hideLeadForm();
        addBotMsg("✅ <strong>Got it!</strong> We'll reach out within 24 hours — usually much sooner. If it's urgent, call us at (731) 555-0174. Thanks! 😊");
        setQuickReplies([
            { label: '💰 How Much?', action: 'cost' },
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
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
    });

    sendBtn.addEventListener('click', () => sendMessage(input.value));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input.value);
        }
    });

    document.getElementById('cbPanel').addEventListener('click', (e) => {
        const btn = e.target.closest('.cb-quick-btn');
        if (btn) {
            const action = btn.dataset.action;
            if (action === 'reset') {
                resetChat();
            } else if (action === 'contact') {
                addUserMsg("I'd like a free inspection");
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
        if (e.target.id === 'cbLeadSubmit') submitLead();
        if (e.target.id === 'cbLeadSkip') {
            hideLeadForm();
            addBotMsg("No problem! I'm here if you have more questions. What else can I help with? 😊");
            setQuickReplies([
                { label: '🏠 Roof Replacement', action: 'replacement' },
                { label: '⛈️ Storm Damage', action: 'storm' },
                { label: '💰 How Much?', action: 'cost' }
            ]);
        }
    });

    console.log('🤖 Jackson Roofing Co. chatbot loaded and ready.');
})();
