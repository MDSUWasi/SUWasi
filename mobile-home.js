/* ==========================================================================
   MOBILE HOME — Shadow Console × Deep Ice × Dossier OS
   Phone-only behaviour for index.html. Inert at wider widths; every piece
   is built by this file so the desktop DOM is never modified.
   ========================================================================== */
(function () {
    'use strict';

    if (!window.matchMedia || !document.body) return;
    if (!window.matchMedia('(max-width: 640px)').matches) return;

    var docEl = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------------
       Deep Ice — drifting orbs and glass shards behind the page
       ------------------------------------------------------------------ */
    var bg = document.createElement('div');
    bg.className = 'mh-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML =
        '<div class="mh-orb mh-orb-1"></div>' +
        '<div class="mh-orb mh-orb-2"></div>' +
        '<div class="mh-orb mh-orb-3"></div>' +
        '<div class="mh-shard mh-shard-1"></div>' +
        '<div class="mh-shard mh-shard-2"></div>' +
        '<div class="mh-shard mh-shard-3"></div>';
    document.body.appendChild(bg);

    /* ------------------------------------------------------------------
       HUD bar — name sigil, LIVE dot, theme switch, lock
       ------------------------------------------------------------------ */
    var hud = document.createElement('header');
    hud.className = 'mh-hud';
    hud.setAttribute('aria-label', 'Quick bar');
    hud.innerHTML =
        '<span class="mh-sigil" aria-hidden="true">✦</span>' +
        '<span class="mh-name">Md. Shafi Un Wasi</span>' +
        '<span class="mh-live"><i></i>LIVE</span>' +
        '<button class="mh-btn mh-theme" type="button" aria-label="Toggle dark mode">' +
            '<span class="mh-ico-sun" aria-hidden="true">☀</span>' +
            '<span class="mh-ico-moon" aria-hidden="true">☾</span>' +
        '</button>';
    document.body.insertBefore(hud, document.body.firstChild);

    /* theme switch — mirrors my-script.js behaviour */
    var mobileTheme = hud.querySelector('.mh-theme');
    function updateMobileThemeLabel() {
        var isDark = docEl.getAttribute('data-theme') === 'dark';
        mobileTheme.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    updateMobileThemeLabel();
    mobileTheme.addEventListener('click', function () {
        var next = docEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        docEl.setAttribute('data-theme', next);
        updateMobileThemeLabel();
        try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    });

    /* ------------------------------------------------------------------
       DOCK — phone-only bottom navigation
       ------------------------------------------------------------------ */
    var DOCK = [
        { href: 'index.html', label: 'Home', active: true, d: 'M3 11 12 4l9 7v9H3z' },
        { href: 'Pages/project-index.html', label: 'Work', d: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
        { href: 'Pages/credentials-index.html', label: 'Vault', d: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
        { href: 'Pages/about-index.html', label: 'About', d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6' },
        { href: 'Pages/contact-index.html', label: 'Contact', d: 'M3 5h18v14H3zM3 7l9 6 9-6' }
    ];

    var dock = document.createElement('nav');
    dock.className = 'mh-dock';
    dock.setAttribute('aria-label', 'Mobile navigation');
    dock.innerHTML = DOCK.map(function (item) {
        return '<a class="mh-dock-link' + (item.active ? ' is-active' : '') + '" href="' + item.href + '"' +
            (item.active ? ' aria-current="page"' : '') + '>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + item.d + '"/></svg>' +
            '<span>' + item.label + '</span></a>';
    }).join('');
    document.body.appendChild(dock);

    /* ------------------------------------------------------------------
       STATS — turn the five live images into a snap carousel
       ------------------------------------------------------------------ */
    var ledgerStats = document.querySelector('#stats .ledger-stats');
    if (ledgerStats) {
        var statsItems = ledgerStats.querySelectorAll('img.stats-img, .stats-fallback');
        if (statsItems.length) {
            var carousel = document.createElement('div');
            carousel.className = 'mh-carousel';
            carousel.setAttribute('role', 'region');
            carousel.setAttribute('aria-label', 'Live statistics');

            var labels = ['GitHub Stats', 'Streak', 'Top Languages', 'Hackatime', 'Heatmap'];

            statsItems.forEach(function (item, i) {
                var existingFallback = item.classList.contains('stats-fallback');
                var label = existingFallback
                    ? item.textContent.trim()
                    : (item.getAttribute('alt') || labels[i] || 'Statistics');
                var href = item.closest('a') ? item.closest('a').href : 'https://github.com/MDSUWasi';
                var card = document.createElement('a');
                card.className = 'mh-stat';
                card.href = href;
                card.target = '_blank';
                card.rel = 'noopener noreferrer';
                card.setAttribute('aria-label', label + '. Open details');
                card.innerHTML = '<span class="mh-stat-top"><span>' + label +
                    '</span><span class="mh-stat-tag">live</span></span>';
                if (existingFallback) {
                    card.appendChild(item.cloneNode(true));
                } else {
                    var mobileImage = document.createElement('img');
                    mobileImage.alt = item.getAttribute('alt') || '';
                    mobileImage.loading = 'lazy';
                    mobileImage.addEventListener('error', function () {
                        var fallback = document.createElement('span');
                        fallback.className = 'stats-fallback';
                        fallback.textContent = 'Live statistic unavailable. Tap to open the linked profile.';
                        mobileImage.replaceWith(fallback);
                    }, { once: true });
                    mobileImage.src = item.getAttribute('src');
                    card.appendChild(mobileImage);
                }
                carousel.appendChild(card);
            });

            ledgerStats.parentNode.insertBefore(carousel, ledgerStats);

            var dots = document.createElement('div');
            dots.className = 'mh-dots';
            dots.setAttribute('aria-hidden', 'true');
            dots.innerHTML = statsItems.length === 1
                ? '<i class="on"></i>'
                : new Array(statsItems.length + 1).join('<i></i>');
            carousel.parentNode.insertBefore(dots, carousel.nextSibling);
            docEl.classList.add('mh-stats-enhanced');

            var dotEls = dots.querySelectorAll('i');
            dotEls[0].classList.add('on');

            carousel.addEventListener('scroll', function () {
                var first = carousel.querySelector('.mh-stat');
                if (!first) return;
                var step = first.offsetWidth + 8;
                var idx = Math.round(carousel.scrollLeft / step);
                if (idx < 0) idx = 0;
                if (idx > dotEls.length - 1) idx = dotEls.length - 1;
                for (var i = 0; i < dotEls.length; i++) dotEls[i].classList.toggle('on', i === idx);
            }, { passive: true });
        }
    }

    /* ------------------------------------------------------------------
       DIM + BOTTOM SHEET — tap a stat card to open its live image large
       ------------------------------------------------------------------ */
    var dim = document.createElement('div');
    dim.className = 'mh-dim';
    var sheet = document.createElement('div');
    sheet.className = 'mh-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'mh-sheet-title');
    sheet.setAttribute('aria-hidden', 'true');
    sheet.hidden = true;
    sheet.inert = true;
    sheet.innerHTML =
        '<div class="mh-sheet-grip" aria-hidden="true"></div>' +
        '<div class="mh-sheet-header">' +
            '<div><p class="mh-sheet-kicker">006 // Stats</p>' +
            '<h3 class="mh-sheet-title" id="mh-sheet-title"></h3></div>' +
            '<button class="mh-sheet-close" type="button" aria-label="Close statistics">&times;</button>' +
        '</div>' +
        '<div class="mh-sheet-body"></div>' +
        '<a class="mh-sheet-link" target="_blank" rel="noopener noreferrer">Open linked profile ↗</a>';
    document.body.appendChild(dim);
    document.body.appendChild(sheet);

    var sheetTrigger = null;

    function closeSheet() {
        if (!sheet.classList.contains('open')) return;
        sheet.classList.remove('open');
        dim.classList.remove('on');
        document.body.classList.remove('menu-open');
        if (sheetTrigger) sheetTrigger.focus();
        sheet.inert = true;
        sheet.setAttribute('aria-hidden', 'true');
        sheet.hidden = true;
    }

    document.addEventListener('click', function (e) {
        var card = e.target.closest ? e.target.closest('.mh-stat') : null;
        if (!card) return;
        var img = card.querySelector('img');
        if (!img) return;
        e.preventDefault();
        sheetTrigger = card;
        sheet.querySelector('.mh-sheet-link').href = card.href;
        var title = card.querySelector('.mh-stat-top span');
        sheet.querySelector('.mh-sheet-title').textContent = title ? title.textContent : 'Statistics';
        var body = sheet.querySelector('.mh-sheet-body');
        body.innerHTML = '';
        if (img) body.appendChild(img.cloneNode(true));
        sheet.hidden = false;
        sheet.inert = false;
        sheet.removeAttribute('aria-hidden');
        sheet.classList.add('open');
        dim.classList.add('on');
        document.body.classList.add('menu-open');
        sheet.querySelector('.mh-sheet-close').focus();
    });

    sheet.querySelector('.mh-sheet-close').addEventListener('click', closeSheet);
    dim.addEventListener('click', closeSheet);
    window.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeSheet();
        if (e.key !== 'Tab' || !sheet.classList.contains('open')) return;
        var focusable = sheet.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    });

    /* ------------------------------------------------------------------
       Parallax — orbs and shards drift with scroll
       ------------------------------------------------------------------ */
    if (!reduceMotion) {
        var orbs = bg.querySelectorAll('.mh-orb');
        var shards = bg.querySelectorAll('.mh-shard');
        var ticking = false;

        function frame() {
            var y = window.scrollY || window.pageYOffset || 0;
            for (var i = 0; i < orbs.length; i++) {
                orbs[i].style.transform = 'translate3d(0,' + (y * (0.10 + i * 0.05)).toFixed(1) + 'px,0)';
            }
            for (var j = 0; j < shards.length; j++) {
                shards[j].style.transform = 'translate3d(0,' + (y * (0.05 + j * 0.03)).toFixed(1) + 'px,0) rotate(' + (j * 8 + y * 0.015).toFixed(2) + 'deg)';
            }
            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(frame);
            }
        }, { passive: true });
    }
})();
