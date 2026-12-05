/* ============================================================
   PORTFOLIO — SCRIPT.JS
   Features:
   - SplashCursor WebGL fluid effect (loaded via SplashCursor.js)
   - Typewriter effect
   - Scroll-triggered reveal animations
   - Active nav link on scroll
   - Navbar scroll behaviour
   - Animated stat counters
   - Contact form validation
   - Hamburger menu
   - Back-to-top button
   ============================================================ */

'use strict';

/*
   NOTE: The canvas particle system has been replaced by the
   SplashCursor WebGL fluid simulation (SplashCursor.js).
   That file creates and manages its own fixed canvas overlay.
*/


/* =====================================================
   1. TYPEWRITER EFFECT
   ===================================================== */
(function initTypewriter() {
    const el = document.getElementById('typewriter-text');
    if (!el) return;

    const roles = [
        'Full-Stack Developer',
        'AI Enthusiast',
        'Open-Source Contributor',
        'React & Node.js Dev',
        'Problem Solver',
    ];

    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;
    const SPEED_TYPE = 80;
    const SPEED_DELETE = 45;
    const PAUSE_END = 1800;
    const PAUSE_START = 350;

    function type() {
        const current = roles[roleIndex];

        if (deleting) {
            charIndex--;
            el.textContent = current.slice(0, charIndex);
        } else {
            charIndex++;
            el.textContent = current.slice(0, charIndex);
        }

        let delay = deleting ? SPEED_DELETE : SPEED_TYPE;

        if (!deleting && charIndex === current.length) {
            delay = PAUSE_END;
            deleting = true;
        } else if (deleting && charIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            delay = PAUSE_START;
        }

        setTimeout(type, delay);
    }

    setTimeout(type, 800);
}());


/* =====================================================
   3. NAVBAR SCROLL BEHAVIOUR + ACTIVE LINK
   ===================================================== */
(function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    /* PillNav replaced the old #navbar — exit gracefully */
    if (!navbar) return;

    function onScroll() {
        // Sticky styling
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active section highlighting
        const scrollMid = window.scrollY + window.innerHeight / 2.5;
        let current = '';
        sections.forEach(section => {
            if (section.offsetTop <= scrollMid) {
                current = section.id;
            }
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.section === current);
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once on load
}());


/* =====================================================
   4. HAMBURGER MENU
   ===================================================== */
(function initHamburger() {
    const btn = document.getElementById('hamburger');
    const links = document.getElementById('nav-links');
    if (!btn || !links) return;

    function close() {
        btn.classList.remove('open');
        links.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    btn.addEventListener('click', () => {
        const isOpen = links.classList.toggle('open');
        btn.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on nav link click
    links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', close);
    });

    // Close on outside click
    document.addEventListener('click', e => {
        if (!btn.contains(e.target) && !links.contains(e.target)) {
            close();
        }
    });
}());


/* =====================================================
   5. SCROLL REVEAL ANIMATIONS
   ===================================================== */
(function initReveal() {
    const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );

    revealEls.forEach(el => observer.observe(el));

    // Hero items — trigger immediately since they're in viewport
    document.querySelectorAll('.hero .reveal-up, .hero .reveal-right').forEach(el => {
        setTimeout(() => el.classList.add('visible'), 100);
    });
}());


/* =====================================================
   6. ANIMATED STAT COUNTERS
   ===================================================== */
(function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');

    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.dataset.target, 10);
                const dur = 1600; // ms
                const step = Math.ceil(target / (dur / 16));
                let cur = 0;

                const tick = () => {
                    cur = Math.min(cur + step, target);
                    el.textContent = cur.toLocaleString();
                    if (cur < target) requestAnimationFrame(tick);
                };

                tick();
                observer.unobserve(el);
            });
        },
        { threshold: 0.5 }
    );

    counters.forEach(el => observer.observe(el));
}());


/* =====================================================
   7. CONTACT FORM VALIDATION
   ===================================================== */
(function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('form-name');
    const emailInput = document.getElementById('form-email');
    const subjectInput = document.getElementById('form-subject');
    const msgInput = document.getElementById('form-message');
    const submitBtn = document.getElementById('submit-btn');
    const successEl = document.getElementById('form-success');

    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const msgError = document.getElementById('message-error');

    const WHATSAPP_NUMBER = '918240650286';

    function validate() {
        let valid = true;

        // Name
        if (!nameInput.value.trim()) {
            nameError.textContent = 'Name is required.';
            nameInput.classList.add('error');
            valid = false;
        } else {
            nameError.textContent = '';
            nameInput.classList.remove('error');
        }

        // Email
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailInput.value.trim()) {
            emailError.textContent = 'Email is required.';
            emailInput.classList.add('error');
            valid = false;
        } else if (!emailRe.test(emailInput.value.trim())) {
            emailError.textContent = 'Enter a valid email address.';
            emailInput.classList.add('error');
            valid = false;
        } else {
            emailError.textContent = '';
            emailInput.classList.remove('error');
        }

        // Message
        if (!msgInput.value.trim()) {
            msgError.textContent = 'Message cannot be empty.';
            msgInput.classList.add('error');
            valid = false;
        } else {
            msgError.textContent = '';
            msgInput.classList.remove('error');
        }

        return valid;
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        if (!validate()) return;

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const subject = subjectInput ? subjectInput.value.trim() : '';
        const message = msgInput.value.trim();

        const lines = [
            'Hello Durdanta!',
            '',
            `Name: ${name}`,
            `Email: ${email}`,
            ...(subject ? [`Subject: ${subject}`] : []),
            `Message: ${message}`
        ];

        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
        const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        if (!popup) {
            window.location.href = whatsappUrl;
        }

        if (successEl) {
            successEl.hidden = false;
            setTimeout(() => { successEl.hidden = true; }, 5000);
        }
        form.reset();
    });

    // Real-time clear errors on input
    [nameInput, emailInput, msgInput].forEach(el => {
        el.addEventListener('input', () => el.classList.remove('error'));
    });
}());


/* =====================================================
   8. BACK TO TOP BUTTON
   ===================================================== */
(function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}());


/* =====================================================
   9. FOOTER YEAR
   ===================================================== */
(function setYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
}());


/* =====================================================
   10. SMOOTH SCROLL FOR ALL ANCHOR LINKS
   ===================================================== */
(function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const navEl = document.getElementById('navbar') || document.getElementById('card-nav-root') || document.getElementById('pill-nav-container');
            const navH = navEl ? navEl.offsetHeight + 24 : 80;
            const top = target.getBoundingClientRect().top + window.scrollY - navH;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });
}());


/* =====================================================
   11. SKILL PILL HOVER RIPPLE
   ===================================================== */
(function initSkillRipple() {
    document.querySelectorAll('.skill-pill').forEach(pill => {
        pill.addEventListener('mouseenter', function () {
            this.style.setProperty('--hue', Math.floor(Math.random() * 60 + 240) + 'deg');
        });
    });
}());


/* =====================================================
   12. PROJECT CARD TILT EFFECT (subtle 3D)
   ===================================================== */
(function initTilt() {
    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
            const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
            card.style.transform = `translateY(-6px) perspective(600px) rotateX(${y}deg) rotateY(${x}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}());
