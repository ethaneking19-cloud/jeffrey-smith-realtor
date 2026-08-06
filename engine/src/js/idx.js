/* ============================================================
   IDX/MLS INTEGRATION — Jeffrey Smith | REALTOR® | Benchmark Realty, LLC
   RealTracs MLS listings via third-party IDX providers.
   
   QUICK SETUP FOR JEFF:
   1. Pick a provider below and sign up (see step-by-step guide below)
   2. Get your embed code / widget ID from the provider
   3. Fill in the IDX_CONFIG below with your provider's details
   4. That's it — the site auto-switches to live MLS listings
   
   When no provider is configured, the site uses static sample listings.
   ============================================================ */

// ============================================================
// CONFIGURATION — Fill this in when ready for live MLS listings
// ============================================================
const IDX_CONFIG = {
    // STEP 1: Choose your provider. Set to 'idxbroker', 'ihomefinder', 'buyingbuddy', or null (use static listings)
    provider: null, // <-- CHANGE THIS when ready: 'idxbroker'

    // STEP 2: Fill in your provider details below
    idxbroker: {
        // IDX Broker dashboard → Widgets → Featured Listings → copy the widget ID
        featuredWidgetId: '',   // e.g. 'abc123'
        // IDX Broker dashboard → Widgets → Property Search → copy the widget ID
        searchWidgetId: '',     // e.g. 'xyz789'
        // IDX Broker dashboard → Settings → Subdomain (e.g. 'search.jeffreysmithrealtor.com')
        subdomain: ''
    },

    ihomefinder: {
        // iHomefinder dashboard → Embed Codes → copy Client ID
        clientId: '',           // e.g. '12345'
        // iHomefinder dashboard → Embed Codes → Featured Listings embed script URL
        featuredEmbedUrl: '',   // e.g. 'https://www.ihomefinder.com/idx/widgets/12345.js'
        // iHomefinder dashboard → Embed Codes → Search embed script URL
        searchEmbedUrl: ''      // e.g. 'https://www.ihomefinder.com/idx/widgets/12345-search.js'
    },

    buyingbuddy: {
        // Buying Buddy dashboard → API Settings → API Key
        apiKey: '',             // e.g. 'bb_abc123xyz'
        // Buying Buddy dashboard → Widgets → Featured Listings embed code
        featuredWidgetCode: '', // e.g. '<script src="https://buyingbuddy.com/widgets/abc.js"></script>'
        // Buying Buddy dashboard → Widgets → Search embed code
        searchWidgetCode: ''    // e.g. '<script src="https://buyingbuddy.com/widgets/abc-search.js"></script>'
    }
};

// ============================================================
// PROVIDER SETUP GUIDES
// ============================================================
/*
   IDX BROKER (Most Popular — $55-80/month + MLS data fees)
   ———————————————————————————————————————————————
   1. Sign up at https://www.idxbroker.com
   2. During signup, select RealTracs as your MLS
   3. Your account rep will handle MLS approval (1-3 business days)
   4. Once approved, go to Dashboard → Widgets
   5. Create a "Featured Listings" widget → copy the widget ID
   6. Create a "Property Search" widget → copy the widget ID
   7. Paste the IDs in IDX_CONFIG.idxbroker above
   8. Set provider: 'idxbroker' and deploy
   
   iHOMEFINDER ($50-70/month)
   ———————————————————————————————
   1. Sign up at https://www.ihomefinder.com (select "IDX for Any Website")
   2. They'll handle RealTracs MLS approval
   3. Once approved, Dashboard → Embed Codes
   4. Copy the Featured Listings and Search embed script URLs
   5. Paste in IDX_CONFIG.ihomefinder above
   6. Set provider: 'ihomefinder' and deploy
   
   BUYING BUDDY ($49/month — Best for RealTracs)
   ———————————————————————————————
   1. Sign up at https://buyingbuddy.com (select RealTracs MLS)
   2. They have a direct RealTracs integration — quickest approval
   3. Dashboard → Widgets → get Featured + Search embed codes
   4. Paste in IDX_CONFIG.buyingbuddy above
   5. Set provider: 'buyingbuddy' and deploy
*/

// ============================================================
// INTEGRATION LOGIC — Don't edit below this line
// ============================================================
function initIDX() {
    // No provider configured — use static listings (normal behavior)
    if (!IDX_CONFIG.provider) {
        console.log('ℹ️ IDX: No provider configured. Using static sample listings.');
        return false;
    }

    console.log(`🏡 IDX: Initializing ${IDX_CONFIG.provider} live MLS listings...`);

    switch (IDX_CONFIG.provider) {
        case 'idxbroker':
            initIDXBroker();
            break;
        case 'ihomefinder':
            initIHomefinder();
            break;
        case 'buyingbuddy':
            initBuyingBuddy();
            break;
        default:
            console.warn('⚠️ IDX: Unknown provider. Using static listings.');
            return false;
    }

    // Hide static listing grids since live IDX is active
    document.querySelectorAll('.static-listings-wrapper').forEach(el => {
        el.style.display = 'none';
    });

    // Hide setup notice on search page if present
    const notice = document.getElementById('idx-setup-notice');
    if (notice) notice.style.display = 'none';

    return true;
}

function initIDXBroker() {
    const cfg = IDX_CONFIG.idxbroker;

    // Featured listings widget (index.html)
    const featuredContainer = document.getElementById('idx-featured-listings');
    if (featuredContainer && cfg.featuredWidgetId) {
        const script = document.createElement('script');
        script.src = `https://www.idxhome.com/site/scripts/featured-listings.js?widgetid=${cfg.featuredWidgetId}`;
        featuredContainer.appendChild(script);
    }

    // Search widget (listings.html & idx-search.html)
    const searchContainer = document.getElementById('idx-search-widget');
    if (searchContainer && cfg.searchWidgetId) {
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.idxhome.com/site/scripts/search?widgetid=${cfg.searchWidgetId}`;
        iframe.style.cssText = 'width:100%;height:900px;border:none;border-radius:var(--radius-lg);';
        iframe.setAttribute('loading', 'lazy');
        iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
        searchContainer.innerHTML = '';
        searchContainer.appendChild(iframe);
    }

    // Search page iframe (idx-search.html)
    const searchPageContainer = document.getElementById('idx-search-full');
    if (searchPageContainer && cfg.subdomain) {
        searchPageContainer.innerHTML = `
            <iframe src="https://${cfg.subdomain}/idx/search/advanced" 
                    style="width:100%;height:900px;border:none;border-radius:var(--radius-lg);"
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
    }
}

function initIHomefinder() {
    const cfg = IDX_CONFIG.ihomefinder;

    // Featured listings widget (index.html)
    const featuredContainer = document.getElementById('idx-featured-listings');
    if (featuredContainer && cfg.featuredEmbedUrl) {
        const script = document.createElement('script');
        script.src = cfg.featuredEmbedUrl;
        featuredContainer.appendChild(script);
    }

    // Search widget (listings.html & idx-search.html)
    const searchContainer = document.getElementById('idx-search-widget');
    if (searchContainer && cfg.searchEmbedUrl) {
        const script = document.createElement('script');
        script.src = cfg.searchEmbedUrl;
        searchContainer.innerHTML = '<div id="ihf-main-container" style="min-height:600px;"></div>';
        searchContainer.appendChild(script);
    }

    // Search page (idx-search.html) — same as search widget
    const searchPageContainer = document.getElementById('idx-search-full');
    if (searchPageContainer && cfg.searchEmbedUrl) {
        const script = document.createElement('script');
        script.src = cfg.searchEmbedUrl;
        searchPageContainer.innerHTML = '<div id="ihf-main-container" style="min-height:800px;"></div>';
        searchPageContainer.appendChild(script);
    }
}

function initBuyingBuddy() {
    const cfg = IDX_CONFIG.buyingbuddy;

    // Featured listings widget (index.html)
    const featuredContainer = document.getElementById('idx-featured-listings');
    if (featuredContainer && cfg.featuredWidgetCode) {
        featuredContainer.innerHTML = cfg.featuredWidgetCode;
    }

    // Search widget (listings.html & idx-search.html)
    const searchContainer = document.getElementById('idx-search-widget');
    if (searchContainer && cfg.searchWidgetCode) {
        searchContainer.innerHTML = cfg.searchWidgetCode;
    }

    // Search page
    const searchPageContainer = document.getElementById('idx-search-full');
    if (searchPageContainer && cfg.searchWidgetCode) {
        searchPageContainer.innerHTML = cfg.searchWidgetCode;
    }
}
