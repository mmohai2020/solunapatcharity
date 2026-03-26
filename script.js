// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
    initNavigation();
    initHeroSlideshow();
    initDonationForm();
    initContactForm();
    initGetInvolvedForms();
    initSmoothScrolling();
    initAnimations();
    initTestimonialsCarousel();
    initFundraisingBar();
    initAccessibility();
    initLightbox();
    initBackToTop();
    initCookieConsent();
});

// ============================================================
// HERO SLIDESHOW
// ============================================================
function initHeroSlideshow() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots   = document.querySelectorAll('.hero-dot');
    const hero   = document.querySelector('.hero');
    if (!slides.length) return;

    let current = 0;
    let timer;
    const INTERVAL = 9000;

    function goTo(index) {
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        dots[current].setAttribute('aria-selected', 'false');
        current = index;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
        dots[current].setAttribute('aria-selected', 'true');
    }

    function next() {
        goTo((current + 1) % slides.length);
    }

    function startTimer() {
        timer = setInterval(next, INTERVAL);
    }

    function stopTimer() {
        clearInterval(timer);
    }

    // Dot click navigation
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            stopTimer();
            goTo(i);
            startTimer();
        });
    });

    // Pause on hover/focus
    hero.addEventListener('mouseenter', stopTimer);
    hero.addEventListener('mouseleave', startTimer);
    hero.addEventListener('focusin',    stopTimer);
    hero.addEventListener('focusout',   startTimer);

    // Respect prefers-reduced-motion — show static first slide only
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    startTimer();
}

// ============================================================
// NAVIGATION
// ============================================================
function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu   = document.querySelector('.nav-menu');
    const navbar    = document.querySelector('.navbar');
    const navLinks  = document.querySelectorAll('.nav-menu a');

    // Mobile menu toggle
    navToggle.addEventListener('click', function () {
        const isExpanded = navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
        navToggle.setAttribute('aria-expanded', isExpanded);
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', function () {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
        }
    });

    // Navbar scroll effect
    const handleScroll = debounce(function () {
        navbar.classList.toggle('scrolled', window.scrollY > 80);
    }, 50);

    window.addEventListener('scroll', handleScroll, { passive: true });
}

// ============================================================
// DONATION FORM
// ============================================================
function initDonationForm() {
    const amountButtons   = document.querySelectorAll('.amount-btn');
    const customAmountInput = document.getElementById('customAmount');
    const donateForm      = document.getElementById('donateForm');
    const impactList      = document.getElementById('impactList');

    // Formspree endpoint — replace with your own form ID from formspree.io
    const FORMSPREE_DONATE_ID = 'mqegkqor';

    let selectedAmount = 0;

    const impactMessages = {
        25:  ['$25 provides a week of meals for a child', 'Covers basic school supplies for one student', 'Supports a spiritual counseling session'],
        50:  ['$50 supplies educational materials for a month', 'Provides mobility training for a blind child', 'Covers medical check-ups for two children'],
        100: ['$100 supports a family\'s basic needs for a month', 'Funds assistive technology for a disabled individual', 'Provides vocational training for one person'],
        250: ['$250 sponsors a child\'s education for a semester', 'Covers rehabilitation services for a month', 'Supports a family\'s food security for three months']
    };

    amountButtons.forEach(button => {
        button.addEventListener('click', function () {
            amountButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            selectedAmount = parseInt(this.dataset.amount);
            customAmountInput.value = '';
            updateImpactDisplay(selectedAmount);
        });
    });

    customAmountInput.addEventListener('input', function () {
        amountButtons.forEach(btn => btn.classList.remove('active'));
        selectedAmount = parseInt(this.value) || 0;
        if (selectedAmount > 0) updateImpactDisplay(selectedAmount);
    });

    function updateImpactDisplay(amount) {
        let items;
        if (impactMessages[amount]) {
            items = impactMessages[amount];
        } else if (amount > 0) {
            items = [];
            const meals     = Math.floor(amount / 3.5);
            const education = Math.floor(amount / 50);
            const families  = Math.floor(amount / 100);
            if (meals > 0)     items.push(`$${amount} provides ${meals} meal${meals > 1 ? 's' : ''} for children in need`);
            if (education > 0) items.push(`Supports ${education} month${education > 1 ? 's' : ''} of education`);
            if (families > 0)  items.push(`Helps ${families} famil${families > 1 ? 'ies' : 'y'} with basic needs`);
            if (items.length === 0) items.push(`$${amount} makes a meaningful difference in someone's life`);
        } else {
            return;
        }
        impactList.innerHTML = items.map(m => `<li>${m}</li>`).join('');
    }

    if (donateForm) {
        donateForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const donorName  = this.donorName.value.trim();
            const donorEmail = this.donorEmail.value.trim();

            if (!donorName || !donorEmail) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }
            if (!isValidEmail(donorEmail)) {
                showNotification('Please enter a valid email address.', 'error');
                return;
            }
            if (selectedAmount <= 0) {
                showNotification('Please select or enter a donation amount.', 'error');
                return;
            }

            const submitBtn = this.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting…';
            showNotification('Submitting your details…', 'info');

            const formData = new FormData(this);
            formData.append('donation_amount', `$${selectedAmount}`);

            try {
                const response = await fetch(`https://formspree.io/f/${FORMSPREE_DONATE_ID}`, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    showNotification(`Thank you ${donorName}! Your interest in donating $${selectedAmount} has been received. We'll be in touch shortly.`, 'success');
                    this.reset();
                    amountButtons.forEach(btn => btn.classList.remove('active'));
                    selectedAmount = 0;
                } else {
                    showNotification('There was an issue submitting your details. Please email us directly.', 'error');
                }
            } catch {
                showNotification('Unable to submit. Please email us at info@solunapatcharity.org', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Express Interest in Donating';
            }
        });
    }
}

// ============================================================
// CONTACT FORM — Formspree via fetch
// ============================================================
async function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    // Replace with your Formspree form ID from formspree.io
    const FORMSPREE_ID = 'mqegkqor';

    if (!contactForm) return;

    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const name    = this.name.value.trim();
        const email   = this.email.value.trim();
        const subject = this.subject.value;
        const message = this.message.value.trim();

        if (!name || !email || !subject || !message) {
            showNotification('Please fill in all required fields.', 'error');
            return;
        }
        if (!isValidEmail(email)) {
            showNotification('Please enter a valid email address.', 'error');
            return;
        }

        const submitBtn = this.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
        showNotification('Sending your message…', 'info');

        try {
            const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
                method: 'POST',
                body: new FormData(this),
                headers: { 'Accept': 'application/json' }
            });

            if (response.ok) {
                showNotification(`Thank you ${name}! We've received your message and will get back to you soon.`, 'success');
                this.reset();
            } else {
                showNotification('There was an issue sending your message. Please try again or email us directly.', 'error');
            }
        } catch {
            showNotification('Unable to send. Please email us at info@solunapatcharity.org', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Message';
        }
    });
}

// ============================================================
// SMOOTH SCROLLING
// ============================================================
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                window.scrollTo({
                    top: target.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ============================================================
// ANIMATIONS
// ============================================================
function initAnimations() {
    // Fade-in on scroll
    const fadeEls = document.querySelectorAll('.program-card, .stat-item, .metric, .gallery-item');
    fadeEls.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(24px)';
        el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    });

    const fadeObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    fadeEls.forEach(el => fadeObserver.observe(el));

    // Counter animation
    const counters = document.querySelectorAll('.stat-number[data-target]');
    const counterObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(el => counterObserver.observe(el));
}

function animateCounter(element) {
    const target   = parseInt(element.dataset.target, 10);
    const duration = 2000;
    const step     = target / (duration / 16);
    let current    = 0;

    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current) + '+';
    }, 16);
}

// ============================================================
// LIGHTBOX
// ============================================================
function initLightbox() {
    const galleryItems  = document.querySelectorAll('.gallery-item');
    const lightbox      = document.getElementById('lightbox');
    const lightboxImg   = document.getElementById('lightboxImg');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const closeBtn      = lightbox.querySelector('.lightbox-close');
    const prevBtn       = lightbox.querySelector('.lightbox-prev');
    const nextBtn       = lightbox.querySelector('.lightbox-next');

    if (!galleryItems.length) return;

    let currentIndex = 0;
    const images = Array.from(galleryItems).map(item => {
        const img = item.querySelector('.gallery-img');
        return { src: img.src, alt: img.alt };
    });

    function openLightbox(index) {
        currentIndex = index;
        lightboxImg.src = images[currentIndex].src;
        lightboxImg.alt = images[currentIndex].alt;
        updateCounter();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        lightbox.focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        // Delay clearing src so closing transition isn't janky
        setTimeout(() => { lightboxImg.src = ''; }, 300);
    }

    function navigate(direction) {
        currentIndex = (currentIndex + direction + images.length) % images.length;
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = images[currentIndex].src;
            lightboxImg.alt = images[currentIndex].alt;
            lightboxImg.style.opacity = '1';
            updateCounter();
        }, 150);
    }

    function updateCounter() {
        lightboxCounter.textContent = `${currentIndex + 1} / ${images.length}`;
    }

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => openLightbox(index));
        item.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });
    });

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', () => navigate(-1));
    nextBtn.addEventListener('click', () => navigate(1));

    // Close on backdrop click
    lightbox.addEventListener('click', e => {
        if (e.target === lightbox) closeLightbox();
    });

    // Keyboard controls
    document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape')      closeLightbox();
        if (e.key === 'ArrowLeft')   navigate(-1);
        if (e.key === 'ArrowRight')  navigate(1);
    });

    // Smooth image fade transition
    lightboxImg.style.transition = 'opacity 0.15s ease';
}

// ============================================================
// BACK TO TOP
// ============================================================
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;

    window.addEventListener('scroll', debounce(function () {
        btn.classList.toggle('visible', window.scrollY > 450);
    }, 100), { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ============================================================
// ACCESSIBILITY
// ============================================================
function initAccessibility() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu   = document.querySelector('.nav-menu');

    // Keyboard: Escape closes mobile menu
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
            navToggle.focus();
        }

        // Focus trap in open mobile menu
        if (e.key === 'Tab' && navMenu.classList.contains('active')) {
            const focusable = navMenu.querySelectorAll('a');
            const first = focusable[0];
            const last  = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });
}

// ============================================================
// TESTIMONIALS CAROUSEL
// ============================================================
function initTestimonialsCarousel() {
    const testimonials = document.querySelectorAll('.testimonial');
    const dots         = document.querySelectorAll('.testimonial-dot');
    const prevBtn      = document.querySelector('.testimonial-prev');
    const nextBtn      = document.querySelector('.testimonial-next');
    if (!testimonials.length) return;

    let current = 0;
    let timer;

    function goTo(index) {
        testimonials[current].classList.remove('active');
        dots[current].classList.remove('active');
        current = (index + testimonials.length) % testimonials.length;
        testimonials[current].classList.add('active');
        dots[current].classList.add('active');
    }

    prevBtn?.addEventListener('click', () => { clearInterval(timer); goTo(current - 1); startTimer(); });
    nextBtn?.addEventListener('click', () => { clearInterval(timer); goTo(current + 1); startTimer(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { clearInterval(timer); goTo(i); startTimer(); }));

    function startTimer() {
        timer = setInterval(() => goTo(current + 1), 7000);
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        startTimer();
    }
}

// ============================================================
// FUNDRAISING BAR ANIMATION
// ============================================================
function initFundraisingBar() {
    const bar = document.querySelector('.goal-progress');
    if (!bar) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                bar.style.width = bar.dataset.progress;
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    observer.observe(bar);
}

// ============================================================
// GET INVOLVED FORMS (Newsletter + Volunteer)
// ============================================================
function initGetInvolvedForms() {
    const FORMSPREE_ID = 'mqegkqor';

    // Newsletter form
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const email = this.email.value.trim();
            const name  = this.name.value.trim();
            if (!name || !email) { showNotification('Please enter your name and email.', 'error'); return; }
            if (!isValidEmail(email)) { showNotification('Please enter a valid email address.', 'error'); return; }

            const btn = this.querySelector('button[type="submit"]');
            btn.disabled = true; btn.textContent = 'Subscribing…';

            try {
                const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
                    method: 'POST', body: new FormData(this), headers: { 'Accept': 'application/json' }
                });
                if (res.ok) { showNotification('Thank you! You\'ve been subscribed to our newsletter.', 'success'); this.reset(); }
                else { showNotification('Subscription failed. Please try again.', 'error'); }
            } catch { showNotification('Unable to subscribe. Please try again later.', 'error'); }
            finally { btn.disabled = false; btn.textContent = 'Subscribe'; }
        });
    }

    // Volunteer form
    const volunteerForm = document.getElementById('volunteerForm');
    if (volunteerForm) {
        volunteerForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const name  = this.name.value.trim();
            const email = this.email.value.trim();
            if (!name || !email) { showNotification('Please fill in your name and email.', 'error'); return; }
            if (!isValidEmail(email)) { showNotification('Please enter a valid email address.', 'error'); return; }

            const btn = this.querySelector('button[type="submit"]');
            btn.disabled = true; btn.textContent = 'Submitting…';

            try {
                const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
                    method: 'POST', body: new FormData(this), headers: { 'Accept': 'application/json' }
                });
                if (res.ok) { showNotification('Thank you for volunteering! We\'ll be in touch soon.', 'success'); this.reset(); }
                else { showNotification('Submission failed. Please try again.', 'error'); }
            } catch { showNotification('Unable to submit. Please email us directly.', 'error'); }
            finally { btn.disabled = false; btn.textContent = 'Submit Application'; }
        });
    }
}

// ============================================================
// COOKIE CONSENT
// ============================================================
function initCookieConsent() {
    const banner = document.getElementById('cookieBanner');
    if (!banner) return;

    if (localStorage.getItem('cookiesAccepted')) {
        banner.remove();
        return;
    }

    // Show after short delay
    setTimeout(() => banner.classList.add('show'), 1800);

    document.getElementById('cookieAccept').addEventListener('click', () => {
        localStorage.setItem('cookiesAccepted', 'true');
        banner.classList.remove('show');
        setTimeout(() => banner.remove(), 400);
    });

    document.getElementById('cookieDecline').addEventListener('click', () => {
        banner.classList.remove('show');
        setTimeout(() => banner.remove(), 400);
    });
}

// ============================================================
// UTILITIES
// ============================================================
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

function showNotification(message, type = 'info') {
    // Remove any existing notification
    document.querySelector('.notification')?.remove();

    const note = document.createElement('div');
    note.className = `notification notification-${type}`;
    note.setAttribute('role', 'alert');
    note.setAttribute('aria-live', 'polite');
    note.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" aria-label="Close notification">&times;</button>
        </div>`;

    document.body.appendChild(note);

    // Trigger animation
    requestAnimationFrame(() => {
        requestAnimationFrame(() => note.classList.add('show'));
    });

    note.querySelector('.notification-close').addEventListener('click', () => closeNotification(note));
    setTimeout(() => { if (document.body.contains(note)) closeNotification(note); }, 6000);
}

function closeNotification(note) {
    note.classList.remove('show');
    setTimeout(() => note.remove(), 400);
}
