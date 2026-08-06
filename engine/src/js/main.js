/* ============================================================
   JEFFREY SMITH | REALTOR® | Benchmark Realty, LLC
   Shared JavaScript - Navigation, Listings, Dark Mode, PWA, Carousel
   ============================================================ */

// ========== LISTINGS DATA ==========
const LISTINGS = [
    {
        id: 1,
        address: '711 Canter Lane',
        city: 'Hendersonville, TN 37075',
        price: 635000,
        beds: 4, baths: 3, sqft: 2815,
        lotSize: '0.35 acres',
        yearBuilt: 2019,
        type: 'Single Family',
        style: 'Raised Ranch',
        subdivision: 'Millstone',
        badge: 'new',
        badgeText: 'New Listing',
        description: 'Stunning 4-bedroom raised ranch in the sought-after Millstone subdivision. This beautifully maintained home features an open-concept floor plan with soaring ceilings, a gourmet kitchen with quartz countertops and stainless steel appliances, and a luxurious primary suite with spa-like ensuite. The spacious backyard is perfect for entertaining with a covered patio and professionally landscaped grounds.',
        features: ['Open Floor Plan', 'Gourmet Kitchen', 'Quartz Countertops', 'Stainless Steel Appliances', 'Primary Suite with Ensuite', 'Covered Patio', '2-Car Garage', 'Hardwood Floors'],
        image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=1200&q=80',
            'https://images.pexels.com/photos/16869705/pexels-photo-16869705.jpeg?auto=format&fit=crop&w=1200&q=80'
        ]
    },
    {
        id: 2,
        address: '112 Dayflower Drive',
        city: 'Hendersonville, TN 37075',
        price: 489900,
        beds: 3, baths: 2, sqft: 2100,
        lotSize: '0.28 acres',
        yearBuilt: 2015,
        type: 'Single Family',
        style: 'Craftsman',
        subdivision: 'Dayflower Estates',
        badge: 'hot',
        badgeText: 'Hot',
        description: 'Charming craftsman-style home in a quiet cul-de-sac. This move-in ready 3-bedroom features a welcoming front porch, vaulted ceilings in the living room, a cozy fireplace, and a modern kitchen with granite countertops. The fenced backyard offers privacy and space for pets or play. Located minutes from shops, dining, and Old Hickory Lake.',
        features: ['Vaulted Ceilings', 'Fireplace', 'Granite Countertops', 'Fenced Backyard', 'Front Porch', 'Cul-de-Sac Location', 'Walk-in Closets', 'Energy Efficient'],
        image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
            'https://images.pexels.com/photos/7214467/pexels-photo-7214467.jpeg?auto=format&fit=crop&w=1200&q=80'
        ]
    },
    {
        id: 3,
        address: 'Cherry Grove Drive',
        city: 'Hendersonville, TN 37075',
        price: 725000,
        beds: 5, baths: 3.5, sqft: 3400,
        lotSize: '0.45 acres',
        yearBuilt: 2021,
        type: 'Single Family',
        style: 'Modern Farmhouse',
        subdivision: 'Cherry Grove',
        badge: '',
        badgeText: 'For Sale',
        description: 'Spectacular modern farmhouse with 5 bedrooms and 3.5 baths. This nearly-new construction boasts a chef\'s kitchen with double islands, a butler\'s pantry, and premium finishes throughout. The main-level primary suite is a true retreat with a soaking tub and walk-in shower. Upstairs features a bonus room, media room, and three additional bedrooms.',
        features: ['Chef\'s Kitchen', 'Double Islands', 'Butler\'s Pantry', 'Main-Level Primary Suite', 'Bonus Room', 'Media Room', '3-Car Garage', 'Smart Home Technology'],
        image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1600585153490-76fb20a32601?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1600566753086-00f18f6b0050?auto=format&fit=crop&w=1200&q=80'
        ]
    },
    {
        id: 4,
        address: 'Winding Way Drive',
        city: 'Hendersonville, TN 37075',
        price: 399900,
        beds: 3, baths: 2, sqft: 1850,
        lotSize: '0.22 acres',
        yearBuilt: 2010,
        type: 'Single Family',
        style: 'Traditional',
        subdivision: 'Winding Way',
        badge: '',
        badgeText: 'For Sale',
        description: 'Well-maintained traditional home perfect for first-time buyers or downsizers. This 3-bedroom gem features an updated kitchen with subway tile backsplash, a bright and airy living room, and a serene backyard with mature trees. Recent upgrades include a new HVAC system (2024), fresh paint throughout, and updated bathrooms.',
        features: ['Updated Kitchen', 'Subway Tile Backsplash', 'New HVAC (2024)', 'Fresh Paint', 'Updated Bathrooms', 'Mature Trees', 'Attached Garage', 'Large Deck'],
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=1200&q=80'
        ]
    },
    {
        id: 5,
        address: 'Millstone Subdivision',
        city: 'Hendersonville, TN 37075',
        price: 559000,
        beds: 4, baths: 3, sqft: 2600,
        lotSize: '0.32 acres',
        yearBuilt: 2018,
        type: 'Single Family',
        style: 'Colonial',
        subdivision: 'Millstone',
        badge: 'new',
        badgeText: 'New Listing',
        description: 'Beautiful colonial home in the prestigious Millstone community. This 4-bedroom residence offers elegant formal living and dining rooms, a gourmet kitchen opening to a family room with fireplace, and a luxurious primary suite. The finished basement adds valuable living space with a home theater and exercise room.',
        features: ['Formal Living & Dining', 'Family Room Fireplace', 'Finished Basement', 'Home Theater', 'Exercise Room', 'Gourmet Kitchen', 'Crown Molding', 'Landscaped Yard'],
        image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80'
        ]
    },
    {
        id: 6,
        address: 'Saundersville Area',
        city: 'Hendersonville, TN 37075',
        price: 449000,
        beds: 3, baths: 2.5, sqft: 2200,
        lotSize: '0.25 acres',
        yearBuilt: 2013,
        type: 'Single Family',
        style: 'Contemporary',
        subdivision: 'Saundersville',
        badge: 'reduced',
        badgeText: 'Price Reduced',
        description: 'Contemporary 3-bedroom home with recent price improvement! This stylish property features an open floor plan with abundant natural light, a gourmet kitchen with island seating, and a luxurious primary suite with dual vanities. Located in a established neighborhood with community pool and playground, just minutes from Hendersonville\'s best shopping and dining.',
        features: ['Open Floor Plan', 'Abundant Natural Light', 'Island Seating', 'Dual Vanities', 'Community Pool', 'Playground', 'Recent Price Improvement', 'Great Location'],
        image: 'https://images.unsplash.com/photo-1600047509782-20d39509f26d?auto=format&fit=crop&w=1200&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1600047509782-20d39509f26d?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80'
        ]
    }
];

// ========== DARK MODE ==========
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;

    // Load saved preference — light mode is the default
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
        document.body.classList.add('dark');
        themeToggle.textContent = '☀️';
    }

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        themeToggle.textContent = isDark ? '☀️' : '🌙';
    });
}

// ========== PAGE TRANSITIONS ==========
function initPageLoader() {
    const loader = document.getElementById('pageLoader');
    if (!loader) return;

    function hideLoader() {
        if (!loader.classList.contains('hidden')) {
            loader.classList.add('hidden');
            setTimeout(() => { if (loader.parentNode) loader.remove(); }, 500);
        }
    }

    // Hide as soon as DOM is ready — don't wait for slow images
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            // Small delay so the page has a moment to paint before the loader fades
            setTimeout(hideLoader, 200);
        });
    } else {
        setTimeout(hideLoader, 200);
    }

    // Safety net: force-hide after 2.5 seconds max regardless of what happens
    setTimeout(hideLoader, 2500);

    // Show loader on navigation (internal links only)
    document.querySelectorAll('a[href]:not([target="_blank"]):not([href^="#"]):not([href^="mailto:"]):not([href^="tel:"])').forEach(link => {
        const href = link.getAttribute('href');
        if (href && !link.closest('.blog-card') && !link.closest('.listing-card')) {
            link.addEventListener('click', function(e) {
                if (e.metaKey || e.ctrlKey) return;
                const loader2 = document.getElementById('pageLoader');
                if (loader2) loader2.classList.remove('hidden');
            });
        }
    });
}

// ========== TESTIMONIAL CAROUSEL ==========
function initTestimonialCarousel() {
    const grid = document.querySelector('.testimonials-grid');
    if (!grid) return;

    const cards = grid.querySelectorAll('.testimonial-card');
    if (cards.length < 2) return;

    // Wrap in carousel container
    const wrapper = document.createElement('div');
    wrapper.className = 'carousel-wrapper';
    wrapper.style.cssText = 'position:relative;overflow:hidden;';
    grid.parentNode.insertBefore(wrapper, grid);
    wrapper.appendChild(grid);

    // Create dots container
    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'carousel-dots';
    dotsContainer.style.cssText = 'display:flex;justify-content:center;gap:10px;margin-top:28px;';
    wrapper.after(dotsContainer);

    let currentIndex = 0;
    let autoplay = null;

    function getVisibleCards() {
        if (window.innerWidth < 768) return 1;
        if (window.innerWidth < 1024) return 2;
        return 3;
    }

    function updateCarousel() {
        const visibleCards = getVisibleCards();
        const cardWidth = cards[0].offsetWidth + 28;

        // Set explicit card widths for flex layout
        const wrapperWidth = wrapper.offsetWidth;
        const calcWidth = `calc((100% - ${(visibleCards - 1) * 28}px) / ${visibleCards})`;
        cards.forEach(card => {
            card.style.flex = `0 0 ${calcWidth}`;
        });

        grid.style.cssText = `display:flex;gap:28px;transition:transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);margin-top:52px;`;

        // Rebuild dots
        const totalSlides = Math.ceil(cards.length / visibleCards);
        dotsContainer.innerHTML = '';
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot';
            dot.style.cssText = `width:12px;height:12px;border-radius:50%;border:none;cursor:pointer;transition:var(--transition);background:${i === 0 ? 'var(--gold)' : 'var(--border-color)'};`;
            dot.setAttribute('aria-label', `Testimonial slide ${i + 1}`);
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        }

        // Reset position
        goToSlide(Math.min(currentIndex, totalSlides - 1));
    }

    function goToSlide(index) {
        const visibleCards = getVisibleCards();
        const totalSlides = Math.ceil(cards.length / visibleCards);
        currentIndex = Math.max(0, Math.min(index, totalSlides - 1));
        const cardWidth = cards[0].offsetWidth + 28;
        grid.style.transform = `translateX(-${currentIndex * cardWidth * visibleCards}px)`;
        dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
            d.style.background = i === currentIndex ? 'var(--gold)' : 'var(--border-color)';
        });
    }

    updateCarousel();

    // Auto-advance
    function startAutoplay() {
        stopAutoplay();
        autoplay = setInterval(() => {
            const visibleCards = getVisibleCards();
            const totalSlides = Math.ceil(cards.length / visibleCards);
            currentIndex = (currentIndex + 1) % totalSlides;
            goToSlide(currentIndex);
        }, 5000);
    }

    function stopAutoplay() {
        if (autoplay) { clearInterval(autoplay); autoplay = null; }
    }

    startAutoplay();

    // Pause on hover
    wrapper.addEventListener('mouseenter', stopAutoplay);
    wrapper.addEventListener('mouseleave', startAutoplay);

    // Touch swipe support
    let touchStartX = 0;
    wrapper.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    wrapper.addEventListener('touchend', e => {
        const visibleCards = getVisibleCards();
        const totalSlides = Math.ceil(cards.length / visibleCards);
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 60) {
            if (diff > 0 && currentIndex < totalSlides - 1) goToSlide(currentIndex + 1);
            else if (diff < 0 && currentIndex > 0) goToSlide(currentIndex - 1);
        }
    }, { passive: true });

    // Resize handler
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(updateCarousel, 250);
    });

    // Cleanup on unload
    window.addEventListener('beforeunload', stopAutoplay);
}

// ========== PWA REGISTRATION ==========
function initPWA() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./service-worker.js').catch(() => {});
        });
    }
}

// ========== ANALYTICS CONFIG ==========
// !! PASTE YOUR REAL IDs HERE — everything else is automatic.
// !! Google Analytics: create a property at https://analytics.google.com → copy the
// !!   Measurement ID (starts with G-) → paste it in GA_MEASUREMENT_ID below.
// !! Facebook Pixel: only needed if Jeff runs paid ads. Create at
// !!   https://business.facebook.com/events_manager → paste the Pixel ID (starts with
// !!   a number) in FB_PIXEL_ID below. Leave as-is to skip.
// !! Google Analytics is live. Facebook Pixel stays disabled until a real ID is added.
const GA_PLACEHOLDER = 'G-GNTQ2H7W78';    // used to detect "not configured yet"
const FB_PLACEHOLDER = 'YOUR_PIXEL_ID';   // used to detect "not configured yet"

const GA_MEASUREMENT_ID = 'G-GNTQ2H7W78'; // ← PASTE YOUR GA4 MEASUREMENT ID HERE
const FB_PIXEL_ID = 'YOUR_PIXEL_ID';      // ← PASTE YOUR FACEBOOK PIXEL ID HERE (optional)

function initAnalytics() {
    const GA_ID = GA_MEASUREMENT_ID;
    const FB_ID = FB_PIXEL_ID;

    // Google Analytics — only fires when a real Measurement ID is set
    if (GA_ID && GA_ID !== GA_PLACEHOLDER) {
        const gaScript = document.createElement('script');
        gaScript.async = true;
        gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
        gaScript.onerror = () => {};
        document.head.appendChild(gaScript);

        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', GA_ID);
    }

    // Facebook Pixel — only fires when a real Pixel ID is set
    if (FB_ID && FB_ID !== FB_PLACEHOLDER) {
        const fbScript = document.createElement('script');
        fbScript.textContent = `
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${FB_ID}');
            fbq('track', 'PageView');
        `;
        document.head.appendChild(fbScript);
    }
}

// ========== NAVIGATION ==========
function initNav() {
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    const mobileOverlay = document.getElementById('mobileOverlay');
    const backToTop = document.getElementById('backToTop');

    // Scroll effects
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 50);
        }
        if (backToTop) {
            backToTop.classList.toggle('visible', scrollY > 400);
        }
        lastScroll = scrollY;
    }, { passive: true });

    // Mobile menu
    function closeMenu() {
        mobileNav.classList.remove('open');
        mobileOverlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    function openMenu() {
        mobileNav.classList.add('open');
        mobileOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            if (mobileNav.classList.contains('open')) closeMenu();
            else openMenu();
        });
    }

    if (mobileOverlay) {
        mobileOverlay.addEventListener('click', closeMenu);
    }

    mobileNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Back to top
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Active nav state
    const currentPage = window.location.pathname.split('/').pop() || '';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = (link.getAttribute('href') || '').replace(/^\//, '');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });
}

// ========== SCROLL REVEAL ==========
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Stop observing once revealed
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.05, rootMargin: '0px 0px 0px 0px' });

    reveals.forEach(el => observer.observe(el));

    // Fallback: force-reveal any still-hidden elements after 3 seconds
    // (catches elements the observer missed or that were above fold on load)
    setTimeout(() => {
        document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
            el.classList.add('visible');
        });
    }, 3000);
}

// ========== LISTING CARD RENDERING ==========
function renderListingCard(listing) {
    const formattedPrice = '$' + listing.price.toLocaleString();
    return `
    <a href="/listing-detail?id=${listing.id}" class="listing-card reveal">
        <div class="listing-image" style="background-image:url('${listing.image}')">
            ${listing.badge ? `<span class="listing-badge ${listing.badge}">${listing.badgeText}</span>` : `<span class="listing-badge">${listing.badgeText}</span>`}
            <button class="listing-favorite" data-listing-id="${listing.id}" aria-label="Save to favorites">♡</button>
        </div>
        <div class="listing-body">
            <div class="listing-price">${formattedPrice}</div>
            <div class="listing-address">${listing.address}</div>
            <div class="listing-specs">
                <span class="listing-spec">🛏️ ${listing.beds} bd</span>
                <span class="listing-spec">🛁 ${listing.baths} ba</span>
                <span class="listing-spec">📐 ${listing.sqft.toLocaleString()} sqft</span>
            </div>
        </div>
    </a>`;
}

// Export for favorites.js to reuse
window.renderListingCard = renderListingCard;

function loadFeaturedListings() {
    const grid = document.getElementById('featured-listings-grid');
    if (!grid) return;
    grid.innerHTML = LISTINGS.slice(0, 6).map(renderListingCard).join('');
    initScrollReveal();
}

function loadListingsPage() {
    const grid = document.getElementById('all-listings-grid');
    if (!grid) return;
    grid.innerHTML = LISTINGS.map(renderListingCard).join('');
    initScrollReveal();
}

// ========== LISTING DETAIL PAGE ==========
function loadListingDetail() {
    const priceEl = document.getElementById('detail-price');
    if (!priceEl) return;

    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id')) || 1;
    const listing = LISTINGS.find(l => l.id === id) || LISTINGS[0];

    const formattedPrice = '$' + listing.price.toLocaleString();

    // Update all elements
    document.getElementById('detail-price').textContent = formattedPrice;
    document.getElementById('detail-address').textContent = listing.address;
    document.getElementById('detail-city').textContent = listing.city;
    document.getElementById('detail-breadcrumb-address').textContent = listing.address;
    document.getElementById('detail-beds').textContent = listing.beds;
    document.getElementById('detail-baths').textContent = listing.baths;
    document.getElementById('detail-sqft').textContent = listing.sqft.toLocaleString();
    document.getElementById('detail-lot').textContent = listing.lotSize;
    document.getElementById('detail-year').textContent = listing.yearBuilt;
    document.getElementById('detail-description').textContent = listing.description;
    document.getElementById('detail-type').textContent = listing.type;
    document.getElementById('detail-style').textContent = listing.style;
    document.getElementById('detail-subdivision').textContent = listing.subdivision;
    document.getElementById('detail-year-sidebar').textContent = listing.yearBuilt;
    document.getElementById('detail-lot-sidebar').textContent = listing.lotSize;

    // Badge
    const badgeEl = document.getElementById('detail-badge');
    if (listing.badge && listing.badge !== '') {
        badgeEl.textContent = listing.badgeText;
        badgeEl.className = 'listing-badge detail-badge ' + listing.badge;
    } else {
        badgeEl.textContent = listing.badgeText;
        badgeEl.className = 'listing-badge detail-badge';
    }

    // Main image
    const mainImage = document.getElementById('detail-main-image');
    mainImage.style.backgroundImage = `url('${listing.image}')`;

    // Gallery
    const gallery = document.getElementById('detail-gallery-grid');
    gallery.innerHTML = listing.gallery.map((img, i) =>
        `<div class="gallery-thumb ${i === 0 ? 'active' : ''}" style="background-image:url('${img}')" onclick="document.getElementById('detail-main-image').style.backgroundImage='url(\\'${img}\\')';this.parentNode.querySelectorAll('.gallery-thumb').forEach(t=>t.classList.remove('active'));this.classList.add('active')"></div>`
    ).join('');

    // Features
    const featuresList = document.getElementById('detail-features');
    featuresList.innerHTML = listing.features.map(f => `<li>${f}</li>`).join('');

    // Inquire button
    const inquireBtn = document.getElementById('detail-inquire');
    inquireBtn.href = `/contact?property=${encodeURIComponent(listing.address + ', ' + listing.city)}`;

    // Related listings
    renderRelatedListings(listing.id);

    // Badge text in hero
    document.getElementById('detail-badge-text').textContent = listing.badgeText;

    document.title = `${listing.address} | ${formattedPrice} | Jeffrey Smith | REALTOR®`;
}

function renderRelatedListings(currentId) {
    const grid = document.getElementById('related-listings-grid');
    if (!grid) return;

    const related = LISTINGS.filter(l => l.id !== currentId).slice(0, 3);
    grid.innerHTML = related.map(renderListingCard).join('');
    initScrollReveal();
}

// ========== CONTACT FORM PREFILL ==========
function initContactPrefill() {
    const params = new URLSearchParams(window.location.search);
    const property = params.get('property');
    if (property) {
        const msgField = document.getElementById('message');
        const interestField = document.getElementById('interest');
        if (msgField) msgField.value = `I'm interested in learning more about: ${property}`;
        if (interestField) interestField.value = 'Buying a Home';
    }
}

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNav();
    initScrollReveal();
    initPageLoader();
    initPWA();
    initAnalytics();

    // Page-specific
    // Try live IDX listings first; falls back to static if no provider configured
    if (typeof initIDX === 'function') {
        const idxActive = initIDX();
        if (!idxActive) {
            loadFeaturedListings();
            loadListingsPage();
        }
    } else {
        loadFeaturedListings();
        loadListingsPage();
    }
    loadListingDetail();
    initContactPrefill();
    initTestimonialCarousel();

    // Handle listing-detail back button breadcrumb link fix
    const breadcrumbListingLink = document.querySelector('.breadcrumb a[href="/listings"]');
    if (breadcrumbListingLink && window.location.pathname.includes('listing-detail')) {
        breadcrumbListingLink.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = '/listings';
        });
    }

    console.log('🏡 Jeffrey Smith | REALTOR® | Benchmark Realty, LLC');
});
