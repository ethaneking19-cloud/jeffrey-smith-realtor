/**
 * Jeffrey Smith Realtor — Favorites System
 * Persists saved listings to localStorage, manages heart buttons,
 * updates nav badge counts, and renders the favorites page.
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'jsmith_favorites';

    // ── Favorites Manager ───────────────────────────────────────────
    window.Favorites = {
        _ids: null,

        load() {
            if (this._ids === null) {
                try {
                    const raw = localStorage.getItem(STORAGE_KEY);
                    this._ids = raw ? JSON.parse(raw) : [];
                } catch (e) {
                    this._ids = [];
                }
            }
            return this._ids.slice(); // return a copy to prevent accidental mutation
        },

        save(ids) {
            this._ids = ids.slice(); // store a copy
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
            } catch (e) {}
            this._updateUI();
        },

        toggle(id) {
            const ids = this.load();
            const idx = ids.indexOf(id);
            let isNowFavorited;
            if (idx === -1) {
                ids.push(id);
                isNowFavorited = true;
            } else {
                ids.splice(idx, 1);
                isNowFavorited = false;
            }
            this.save(ids);
            return isNowFavorited;
        },

        isFavorited(id) {
            return this.load().indexOf(id) !== -1;
        },

        count() {
            return this.load().length;
        },

        getAll() {
            return this.load();
        },

        clear() {
            this.save([]);
        },

        _updateUI() {
            const count = this.count();

            document.querySelectorAll('.listing-favorite').forEach(btn => {
                const id = parseInt(btn.dataset.listingId);
                if (!isNaN(id)) {
                    btn.textContent = this.isFavorited(id) ? '❤️' : '♡';
                    btn.setAttribute('aria-label', this.isFavorited(id) ? 'Remove from favorites' : 'Save to favorites');
                }
            });

            document.querySelectorAll('.fav-count').forEach(el => {
                el.textContent = count;
                el.style.display = count > 0 ? '' : 'none';
            });

            const favCountEl = document.getElementById('favCount');
            if (favCountEl) favCountEl.textContent = count;

            // Show/hide send-to-Jeff section on favorites page
            const sendSection = document.getElementById('favSendSection');
            if (sendSection) {
                sendSection.style.display = count > 0 ? '' : 'none';
            }
        }
    };

    // ── Heart Button Click Handler ──────────────────────────────────
    function attachHeartHandlers() {
        document.querySelectorAll('.listing-favorite').forEach(btn => {
            if (btn.dataset.favBound === '1') return;
            btn.dataset.favBound = '1';
            btn.removeAttribute('onclick');

            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                e.preventDefault();
                const id = parseInt(this.dataset.listingId);
                if (isNaN(id)) return;
                const isFav = Favorites.toggle(id);
                this.textContent = isFav ? '❤️' : '♡';
                this.setAttribute('aria-label', isFav ? 'Remove from favorites' : 'Save to favorites');
                this.style.transform = 'scale(1.3)';
                setTimeout(() => { this.style.transform = ''; }, 200);
            });
        });
    }

    // ── Favorites Page Rendering ────────────────────────────────────
    function renderFavoritesPage() {
        const grid = document.getElementById('favoritesGrid');
        const emptyState = document.getElementById('favoritesEmpty');
        const content = document.getElementById('favoritesContent');
        const statsSection = document.getElementById('favoritesStats');
        const clearBtn = document.getElementById('favClearAll');

        if (!grid) return;
        if (typeof LISTINGS === 'undefined') return;

        const favIds = Favorites.getAll();

        // Empty state
        if (favIds.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            if (content) content.style.display = 'none';
            if (statsSection) statsSection.style.display = 'none';
            if (clearBtn) clearBtn.style.display = 'none';
            return;
        }

        // Find matching listings
        const favListings = [];
        favIds.forEach(id => {
            const listing = LISTINGS.find(l => l.id === id);
            if (listing) favListings.push(listing);
        });

        if (favListings.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        // Show content
        if (emptyState) emptyState.style.display = 'none';
        if (content) content.style.display = '';
        if (statsSection) statsSection.style.display = '';
        if (clearBtn) clearBtn.style.display = '';

        // Render cards using shared renderer
        const renderFn = window.renderListingCard || renderFavCardFallback;
        grid.innerHTML = favListings.map(l => {
            // Use the shared renderer but wrap with remove button
            const cardHTML = renderFn(l);
            return `<div class="listing-card-wrapper" style="position:relative;">
                ${cardHTML.replace('<a href=', '<a class="listing-card" href=')}
                <button class="listing-favorite fav-remove-btn" data-listing-id="${l.id}" aria-label="Remove from favorites" style="position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.95);border:1px solid #e5e7eb;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1.1rem;transition:var(--transition);z-index:2;">❤️</button>
            </div>`;
        }).join('');

        // Render stats
        const prices = favListings.map(l => l.price);
        const total = prices.reduce((a, b) => a + b, 0);
        const avg = Math.round(total / prices.length);
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        const totalSqft = favListings.reduce((a, b) => a + b.sqft, 0);

        statsSection.innerHTML = `
            <div class="fav-stats-grid">
                <div class="fav-stat-card">
                    <div class="fav-stat-num">${favListings.length}</div>
                    <div class="fav-stat-lbl">Saved Homes</div>
                </div>
                <div class="fav-stat-card">
                    <div class="fav-stat-num">$${avg.toLocaleString()}</div>
                    <div class="fav-stat-lbl">Average Price</div>
                </div>
                <div class="fav-stat-card">
                    <div class="fav-stat-num">$${min.toLocaleString()} – $${max.toLocaleString()}</div>
                    <div class="fav-stat-lbl">Price Range</div>
                </div>
                <div class="fav-stat-card">
                    <div class="fav-stat-num">${Math.round(totalSqft / favListings.length).toLocaleString()}</div>
                    <div class="fav-stat-lbl">Avg Sq Ft</div>
                </div>
            </div>
        `;

        // Pre-fill send-to-Jeff message
        const msgField = document.getElementById('favMessage');
        if (msgField && favListings.length > 0) {
            const lines = favListings.map((l, i) =>
                `${i + 1}. ${l.address}, ${l.city || 'Hendersonville, TN'} — $${l.price.toLocaleString()} (${l.beds}bd/${l.baths}ba, ${l.sqft.toLocaleString()} sqft)`
            );
            msgField.value = "Hi Jeff, I'm interested in these saved homes:\n\n" + lines.join('\n') + '\n\nPlease reach out to discuss!';
        }

        // Clear all
        if (clearBtn) {
            clearBtn.onclick = () => {
                if (confirm('Remove all saved homes? This cannot be undone.')) {
                    Favorites.clear();
                    location.reload();
                }
            };
        }

        // Re-attach heart handlers for the newly rendered cards
        attachHeartHandlers();
        Favorites._updateUI();
    }

    // Fallback card renderer if main.js hasn't loaded yet
    function renderFavCardFallback(listing) {
        const formattedPrice = '$' + listing.price.toLocaleString();
        return `
        <a href="/listing-detail?id=${listing.id}" class="listing-card">
            <div class="listing-image" style="background-image:url('${listing.image}')">
                ${listing.badge ? '<span class="listing-badge ' + listing.badge + '">' + listing.badgeText + '</span>' : '<span class="listing-badge">' + listing.badgeText + '</span>'}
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

    // ── Debounced MutationObserver ──────────────────────────────────
    let observerTimeout = null;

    function init() {
        Favorites.load();
        Favorites._updateUI();
        attachHeartHandlers();
        renderFavoritesPage();

        // Debounced re-check on DOM changes
        const observer = new MutationObserver(() => {
            if (observerTimeout) clearTimeout(observerTimeout);
            observerTimeout = setTimeout(() => {
                attachHeartHandlers();
                Favorites._updateUI();
            }, 200);
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    console.log('❤️ Favorites system loaded.');
})();
