(function () {
    'use strict';

    var docEl = document.documentElement;

    /* Mark JS availability immediately so .reveal never hides content without JS */
    docEl.classList.add('js');

    /* ------------------------------------------------------------------
       Analytics popup: show once per visitor, remember dismissal
       ------------------------------------------------------------------ */
    var analyticsPopup = document.getElementById('analytics-popup');
    var analyticsPopupClose = document.getElementById('analytics-popup-close');

    if (analyticsPopup) {
        var isDismissed = false;
        try {
            isDismissed = localStorage.getItem('analytics-dismissed') === 'true';
        } catch (err) { /* storage unavailable: show the notice for this view */ }
        analyticsPopup.hidden = isDismissed;

        if (analyticsPopupClose) {
            analyticsPopupClose.addEventListener('click', function () {
                analyticsPopup.hidden = true;
                try {
                    localStorage.setItem('analytics-dismissed', 'true');
                } catch (err) { /* storage unavailable: dismiss for this view only */ }
            });
        }
    }

    /* ------------------------------------------------------------------
       Mobile menu
       ------------------------------------------------------------------ */
    var hamburger = document.querySelector('.hamburger');
    var navLinks = document.querySelector('.nav-links');
    var navItems = document.querySelectorAll('.nav-links a');
    var navBackdrop = document.querySelector('.nav-backdrop');

    function toggleMenu() {
        if (!navLinks || !hamburger) return;
        var isOpen = navLinks.classList.contains('active');
        var shouldOpen = !isOpen;
        navLinks.classList.toggle('active', shouldOpen);
        hamburger.classList.toggle('active', shouldOpen);
        hamburger.setAttribute('aria-expanded', String(shouldOpen));
        hamburger.setAttribute('aria-label', shouldOpen ? 'Close menu' : 'Open menu');
        if (navBackdrop) navBackdrop.hidden = !shouldOpen;
        document.body.classList.toggle('menu-open', shouldOpen);
    }

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function (event) {
            event.stopPropagation();
            toggleMenu();
        });
    }

    if (navBackdrop) {
        navBackdrop.addEventListener('click', toggleMenu);
    }

    if (navItems.length > 0) {
        navItems.forEach(function (item) {
            item.addEventListener('click', function () {
                if (navLinks && navLinks.classList.contains('active')) {
                    toggleMenu();
                }
            });
        });
    }

    document.addEventListener('click', function (event) {
        if (navLinks && !navLinks.contains(event.target) &&
            (!hamburger || !hamburger.contains(event.target)) &&
            navLinks.classList.contains('active')) {
            toggleMenu();
        }
    });

    window.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && navLinks && navLinks.classList.contains('active')) {
            toggleMenu();
            if (hamburger) hamburger.focus();
        }
    });

    /* ------------------------------------------------------------------
       Theme toggle (saved theme is applied pre-paint by the inline
       head script; this only handles user interaction from now on)
       ------------------------------------------------------------------ */
    var themeToggle = document.getElementById('themeToggle');

    if (themeToggle) {
        function updateThemeLabel() {
            var isDark = docEl.getAttribute('data-theme') === 'dark';
            themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        }

        updateThemeLabel();
        themeToggle.addEventListener('click', function () {
            var currentTheme = docEl.getAttribute('data-theme');
            var newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            docEl.setAttribute('data-theme', newTheme);
            updateThemeLabel();
            try {
                localStorage.setItem('theme', newTheme);
            } catch (err) { /* theme persists for this visit only */ }
        });
    }

    /* ------------------------------------------------------------------
       External statistics fallback
       ------------------------------------------------------------------ */
    var statImages = document.querySelectorAll('.stats-img');
    statImages.forEach(function (image) {
        function showFallback() {
            if (image.dataset.fallbackApplied === 'true') return;
            image.dataset.fallbackApplied = 'true';
            var fallback = document.createElement('span');
            fallback.className = 'stats-fallback';
            fallback.textContent = image.alt || 'Live statistics unavailable';
            image.replaceWith(fallback);
        }

        image.addEventListener('error', showFallback);
        if (image.complete && image.naturalWidth === 0) showFallback();
    });

    /* ------------------------------------------------------------------
       Reveal on scroll — plays only when the element enters the viewport
       ------------------------------------------------------------------ */
    var revealElements = document.querySelectorAll('.reveal');

    if (revealElements.length > 0 && 'IntersectionObserver' in window) {
        var revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -6% 0px'
        });

        revealElements.forEach(function (element) {
            revealObserver.observe(element);
        });
    } else {
        /* No observer support: show everything, hide nothing */
        revealElements.forEach(function (element) {
            element.classList.add('visible');
        });
    }

    /* ------------------------------------------------------------------
       Orb parallax — the depth behind the glass shifts with the pointer.
       Subtle by design: capped, eased, and disabled for reduced motion.
       ------------------------------------------------------------------ */
    var supportsParallax = window.matchMedia &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        window.matchMedia('(pointer: fine)').matches;

    if (supportsParallax) {
        var parX = 0, parY = 0, tgtX = 0, tgtY = 0, rafPending = false;

        function applyParallax() {
            parX += (tgtX - parX) * 0.06;
            parY += (tgtY - parY) * 0.06;
            docEl.style.setProperty('--orb-par-x', parX.toFixed(3));
            docEl.style.setProperty('--orb-par-y', parY.toFixed(3));
            if (Math.abs(tgtX - parX) > 0.001 || Math.abs(tgtY - parY) > 0.001) {
                requestAnimationFrame(applyParallax);
            } else {
                rafPending = false;
            }
        }

        window.addEventListener('pointermove', function (event) {
            tgtX = (event.clientX / window.innerWidth) * 2 - 1;
            tgtY = (event.clientY / window.innerHeight) * 2 - 1;
            if (!rafPending) {
                rafPending = true;
                requestAnimationFrame(applyParallax);
            }
        }, { passive: true });
    }
})();
