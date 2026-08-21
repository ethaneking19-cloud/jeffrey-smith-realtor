/* ================================================================
   Jackson Roofing Co. — Main JavaScript
   Before/After Sliders · Smooth Scroll · FAQ · Quote Form · Gallery
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ── NAVIGATION ──────────────────────────────────────────
    const nav = document.getElementById('nav');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    // Scroll effect on nav
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Mobile menu toggle
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('open');
            navLinks.classList.toggle('open');
        });
    }

    // Close mobile nav on link click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('open');
            navLinks.classList.remove('open');
        });
    });

    // ── BEFORE/AFTER SLIDERS ───────────────────────────────
    const baContainers = document.querySelectorAll('[data-ba]');
    
    baContainers.forEach(container => {
        const afterImg = container.querySelector('.ba-after');
        const handle = container.querySelector('.ba-handle');
        let isDragging = false;

        const updateSlider = (clientX) => {
            const rect = container.getBoundingClientRect();
            let percent = ((clientX - rect.left) / rect.width) * 100;
            percent = Math.max(5, Math.min(95, percent));
            
            afterImg.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
            handle.style.left = `${percent}%`;
        };

        // Mouse events
        container.addEventListener('mousedown', (e) => {
            isDragging = true;
            container.style.cursor = 'col-resize';
            e.preventDefault();
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            updateSlider(e.clientX);
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
            container.style.cursor = 'col-resize';
        });

        // Touch events
        container.addEventListener('touchstart', (e) => {
            isDragging = true;
            e.preventDefault();
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            updateSlider(e.touches[0].clientX);
        }, { passive: false });

        window.addEventListener('touchend', () => {
            isDragging = false;
        });

        // Initialize at 50%
        afterImg.style.clipPath = 'inset(0 50% 0 0)';
        handle.style.left = '50%';
    });

    // ── FAQ ACCORDION ───────────────────────────────────────
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            // Close others
            faqItems.forEach(other => {
                if (other !== item && other.classList.contains('open')) {
                    other.classList.remove('open');
                }
            });
            item.classList.toggle('open');
        });
    });

    // ── QUOTE FORM ──────────────────────────────────────────
    const quoteForm = document.getElementById('quoteForm');
    if (quoteForm) {
        quoteForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = quoteForm.querySelector('input[placeholder*="Name"]')?.value || '';
            const phone = quoteForm.querySelector('input[placeholder*="Phone"]')?.value || '';
            const email = quoteForm.querySelector('input[placeholder*="Email"]')?.value || '';
            const service = quoteForm.querySelector('select')?.value || '';
            const address = quoteForm.querySelector('input[placeholder*="Address"]')?.value || '';
            const message = quoteForm.querySelector('textarea')?.value || '';

            // Deliver the lead via FormSubmit
            const fd = new FormData();
            fd.append('name', name);
            fd.append('phone', phone);
            fd.append('email', email);
            fd.append('service', service);
            fd.append('address', address);
            fd.append('message', message);
            fd.append('_subject', 'Quote Request — Jackson Roofing Co.');
            if (window.RoofAnalytics) window.RoofAnalytics.trackLead('quote-form');
            fd.append('_captcha', 'false');
            fd.append('_template', 'table');

            fetch('https://formsubmit.co/ajax/Ethan.e.king19@gmail.com', {
                method: 'POST',
                body: fd,
                headers: { 'Accept': 'application/json' }
            }).then(() => {}).catch(() => {});

            // Show success state
            quoteForm.innerHTML = `
                <div style="grid-column:1/-1; text-align:center; padding: 40px 20px;">
                    <div style="font-size:3rem; margin-bottom:16px;">✅</div>
                    <h3 style="color:white; font-size:1.5rem; margin-bottom:8px;">Quote Request Sent!</h3>
                    <p style="color:rgba(255,255,255,0.85); font-size:1.05rem;">Thanks${name ? ', ' + name : ''}! We'll get back to you within 2 hours — often much sooner. If you need us faster, call <strong>(731) 555-0174</strong>.</p>
                </div>
            `;
        });
    }

    // ── SMOOTH SCROLL ───────────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ── BACK TO TOP ─────────────────────────────────────────
    const backToTop = document.getElementById('backToTop');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 600) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ── SCROLL REVEAL ANIMATIONS ────────────────────────────
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ── LIGHTBOX (Gallery Page) ─────────────────────────────
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const galleryItems = document.querySelectorAll('.gallery-item[data-src]');
    let currentLightboxIndex = 0;
    let lightboxImages = [];

    if (galleryItems.length > 0) {
        lightboxImages = Array.from(galleryItems).map(item => item.dataset.src);
        
        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                openLightbox(index);
            });
        });
    }

    function openLightbox(index) {
        currentLightboxIndex = index;
        lightboxImg.src = lightboxImages[index];
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
    }

    window.closeLightbox = closeLightbox;
    window.nextLightbox = () => {
        currentLightboxIndex = (currentLightboxIndex + 1) % lightboxImages.length;
        lightboxImg.src = lightboxImages[currentLightboxIndex];
    };
    window.prevLightbox = () => {
        currentLightboxIndex = (currentLightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
        lightboxImg.src = lightboxImages[currentLightboxIndex];
    };

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
        
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') window.nextLightbox();
            if (e.key === 'ArrowLeft') window.prevLightbox();
        });
    }

    // ── GALLERY FILTER ──────────────────────────────────────
    const filterBtns = document.querySelectorAll('.gallery-filter button');
    const galleryGrid = document.querySelector('.gallery-grid');
    
    if (filterBtns.length > 0 && galleryGrid) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filter = btn.dataset.filter;
                const items = galleryGrid.querySelectorAll('.gallery-item');
                
                items.forEach(item => {
                    if (filter === 'all' || item.dataset.category === filter) {
                        item.style.display = '';
                        item.style.animation = 'fadeIn 0.4s ease';
                    } else {
                        item.style.display = 'none';
                    }
                });
            });
        });
    }

    // ── ROOF COST ESTIMATOR ────────────────────────────────
    const estimateForm = document.getElementById('estimateForm');
    if (estimateForm) {
        estimateForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const sqft = parseInt(estimateForm.querySelector('#sqft')?.value || 2000);
            const type = estimateForm.querySelector('#estimateType')?.value || 'asphalt';

            // Rough per-sq-ft replacement costs (West TN, 2026)
            const rate = type === 'metal' ? 7.5 : 3.25;
            const base = sqft * rate;
            const low = Math.round((base * 0.9) / 100) * 100;
            const high = Math.round((base * 1.15) / 100) * 100;
            const typeLabel = type === 'metal' ? 'standing-seam metal' : 'architectural shingle';

            const result = document.getElementById('estimateResult');
            if (result) {
                result.innerHTML = `<div style="background:var(--gray-50); padding:24px; border-radius:var(--radius); text-align:center; margin-top:16px;">
                        <p style="color:var(--gray-500); margin-bottom:4px;">Ballpark Estimate — ${typeLabel}</p>
                        <p style="font-size:2rem; font-weight:900; color:var(--orange);">$${low.toLocaleString()} – $${high.toLocaleString()}</p>
                        <p style="color:var(--gray-500); font-size:0.8rem; margin-bottom:4px;">Based on ~${sqft.toLocaleString()} sq ft. Rough range only —</p>
                        <p style="color:var(--orange); font-size:0.8rem; font-weight:600;">Final pricing after a free inspection.</p>
                        <a href="index.html#quote" class="btn btn-primary" style="margin-top:12px;">Get Exact Quote →</a>
                    </div>
                `;
            }
        });
    }

    // ── CONTACT FORM ────────────────────────────────────────
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name')?.value || '';
            const email = document.getElementById('email')?.value || '';
            const phone = document.getElementById('phone')?.value || '';
            const service = document.getElementById('service')?.value || '';
            const address = document.getElementById('address')?.value || '';
            const message = document.getElementById('message')?.value || '';

            // Deliver the lead via FormSubmit
            const fd = new FormData();
            fd.append('name', name);
            fd.append('email', email);
            fd.append('phone', phone);
            fd.append('service', service);
            fd.append('address', address);
            fd.append('message', message);
            fd.append('_subject', 'Contact Form — Jackson Roofing Co.');
            if (window.RoofAnalytics) window.RoofAnalytics.trackLead('contact-form');
            fd.append('_captcha', 'false');
            fd.append('_template', 'table');

            fetch('https://formsubmit.co/ajax/Ethan.e.king19@gmail.com', {
                method: 'POST',
                body: fd,
                headers: { 'Accept': 'application/json' }
            }).then(() => {}).catch(() => {});

            contactForm.innerHTML = `
                <div style="text-align:center; padding: 40px 20px;">
                    <div style="font-size:3rem; margin-bottom:16px;">📬</div>
                    <h3 style="color:var(--navy); font-size:1.5rem; margin-bottom:8px;">Message Sent!</h3>
                    <p style="color:var(--gray-500);">Thanks for reaching out. We'll get back to you today — usually within 2 hours.</p>
                </div>
            `;
        });
    }

    // ── SERVICE CARD CLICK NAVIGATION ──────────────────────
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('click', function(e) {
            const text = this.querySelector('h3')?.textContent?.toLowerCase();
            if (text && !e.target.closest('a')) {
                // Scroll to quote form
                const quoteSection = document.getElementById('quote');
                if (quoteSection) {
                    quoteSection.scrollIntoView({ behavior: 'smooth' });
                    // Pre-select the service in the dropdown
                    const select = document.querySelector('#quoteForm select');
                    if (select) {
                        const options = select.options;
                        for (let i = 0; i < options.length; i++) {
                            if (options[i].text.toLowerCase().includes(text)) {
                                select.selectedIndex = i;
                                break;
                            }
                        }
                    }
                }
            }
        });
    });


    // ── COUNT-UP ANIMATION ──────────────────────────────────
    const countUpElements = document.querySelectorAll('.count-up');
    
    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count);
                const duration = 1500;
                const startTime = performance.now();
                
                const animate = (currentTime) => {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    // Ease-out cubic
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.round(target * eased);
                    el.textContent = current;
                    
                    if (progress < 1) {
                        requestAnimationFrame(animate);
                    } else {
                        el.textContent = target;
                        el.classList.add('animated');
                    }
                };
                
                requestAnimationFrame(animate);
                countObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    
    countUpElements.forEach(el => countObserver.observe(el));

    // ── FLIP CARD TAP SUPPORT ───────────────────────────────
    document.querySelectorAll('.service-card').forEach(card => {
        // Tap toggle on touch devices
        card.addEventListener('click', function(e) {
            if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
                const wasTapped = this.classList.contains('tapped');
                // Close all other open cards
                document.querySelectorAll('.service-card.tapped').forEach(c => {
                    if (c !== this) c.classList.remove('tapped');
                });
                if (!wasTapped) {
                    e.preventDefault();
                    this.classList.add('tapped');
                } else {
                    this.classList.remove('tapped');
                }
            }
        });
        
        // Click on back-face link navigates
        card.querySelector('.btn-link')?.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
            const select = document.querySelector('#quoteForm select');
            if (select) {
                const serviceText = card.querySelector('.service-card-back h3')?.textContent;
                if (serviceText) {
                    for (let i = 0; i < select.options.length; i++) {
                        if (select.options[i].text.toLowerCase().includes(serviceText.toLowerCase().split(' ')[0])) {
                            select.selectedIndex = i;
                            break;
                        }
                    }
                }
            }
        });
    });

    // ── DISCOUNT FLOAT ──────────────────────────────────────
    const discountFloat = document.getElementById('discountFloat');
    if (discountFloat) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 800 && window.scrollY < 5500) {
                discountFloat.style.opacity = '1';
                discountFloat.style.pointerEvents = 'all';
            } else {
                discountFloat.style.opacity = '0';
                discountFloat.style.pointerEvents = 'none';
            }
        });
    }

}); // End DOMContentLoaded
