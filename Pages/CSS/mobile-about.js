/* ==========================================================================
   MOBILE ABOUT — The Long Scroll (phone-only About page)
   Builds the essay from the existing .page-hero / .profile-card / .bio-panel /
   .interest-grid / .contact-grid elements, so the desktop markup is never
   touched. Inert above 640px.
   ========================================================================== */
(function () {
    'use strict';

    if (!window.matchMedia || !document.body) return;
    if (!window.matchMedia('(max-width: 640px)').matches) return;

    var shell = document.querySelector('.page-shell');
    if (!shell) return;

    var docEl = document.documentElement;

    /* carry the saved theme across from the home page */
    try {
        var saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') docEl.setAttribute('data-theme', saved);
    } catch (e) { /* storage unavailable */ }

    docEl.classList.add('ab-on');

    /* ---------------- read the real copy ---------------- */
    function text(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }

    var heroTitle = text(shell.querySelector('.page-hero h1'));
    var heroCopy = text(shell.querySelector('.page-hero .hero-copy'));

    var cards = shell.querySelectorAll('.profile-card');
    var workCard = cards[0] || null;
    var focusCard = cards[1] || null;
    var workItems = workCard ? workCard.querySelectorAll('li') : [];
    var focusCopy = focusCard ? text(focusCard.querySelector('p')) : '';

    var bio = shell.querySelector('.bio-panel');
    var bioParas = bio ? bio.querySelectorAll('p') : [];
    var bioHtml = '';
    Array.prototype.forEach.call(bioParas, function (p) {
        bioHtml += '<p style="margin:0 0 .8rem">' + p.innerHTML.replace(/\s+/g, ' ').trim() + '</p>';
    });

    var interestEls = shell.querySelectorAll('.interest-grid span');
    var interestHtml = '';
    Array.prototype.forEach.call(interestEls, function (s, i) {
        interestHtml += (i ? ' · ' : '') + text(s);
    });

    var contactCards = shell.querySelectorAll('.contact-card');
    var linksHtml = '';
    Array.prototype.forEach.call(contactCards, function (c) {
        var a = c.querySelector('a');
        if (!a) return;
        linksHtml += '<a href="' + a.getAttribute('href') + '"' +
            (a.getAttribute('target') ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' +
            text(c.querySelector('h3')) + '</a>';
    });

    var workHtml = '';
    Array.prototype.forEach.call(workItems, function (li, i) {
        workHtml += '<li>' + text(li) + '</li>';
    });

    /* ---------------- deck shell ---------------- */
    var deck = document.createElement('div');
    deck.className = 'ab-deck';

    deck.innerHTML =
        '<main class="ab-essay">' +
            '<div class="ab-ghost" aria-hidden="true">WASI</div>' +
            '<div class="ab-inner">' +
                '<p class="ab-kicker">About</p>' +
                '<h1 class="ab-title">' + (heroTitle || 'Md. Shafi Un Wasi') + '</h1>' +
                '<p class="ab-lead">' + heroCopy + '</p>' +

                '<section class="ab-block">' +
                    '<span class="ab-num">01</span>' +
                    '<h2>Focus</h2>' +
                    '<p>' + focusCopy + '</p>' +
                '</section>' +

                '<section class="ab-block">' +
                    '<span class="ab-num">02</span>' +
                    '<h2>Work with</h2>' +
                    '<ul class="ab-item-list">' + workHtml + '</ul>' +
                '</section>' +

                '<p class="ab-quote">&ldquo;Why this?&rdquo; &ldquo;Why not that?&rdquo; and &ldquo;What if?&rdquo;</p>' +

                '<section class="ab-block">' +
                    '<span class="ab-num">03</span>' +
                    '<h2>Story</h2>' +
                    bioHtml +
                '</section>' +

                '<section class="ab-block">' +
                    '<span class="ab-num">04</span>' +
                    '<h2>Core interests</h2>' +
                    '<p>' + interestHtml + '</p>' +
                '</section>' +

                '<p class="ab-sig">Md. Shafi Un Wasi<small>A-Level &middot; Dhaka, Bangladesh</small></p>' +
                '<div class="ab-links">' + linksHtml + '</div>' +
            '</div>' +
        '</main>';

    document.body.insertBefore(deck, document.body.firstChild);

    /* ---------------- HUD ---------------- */
    var hud = document.createElement('header');
    hud.className = 'ab-hud';
    hud.setAttribute('aria-label', 'Quick bar');
    hud.innerHTML =
        '<span class="ab-sigil" aria-hidden="true">✦</span>' +
        '<span class="ab-name">Md. Shafi Un Wasi</span>' +
        '<span class="ab-live"><i></i>LIVE</span>' +
        '<button class="ab-btn ab-theme" type="button" aria-label="Toggle dark mode">' +
            '<span class="ab-ico-sun" aria-hidden="true">☀</span>' +
            '<span class="ab-ico-moon" aria-hidden="true">☾</span>' +
        '</button>';
    document.body.insertBefore(hud, document.body.firstChild);

    hud.querySelector('.ab-theme').addEventListener('click', function () {
        var next = docEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        docEl.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    });

    /* ---------------- dock (five links, About active) ---------------- */
    var DOCK = [
        { href: '../index.html', label: 'Home', d: 'M3 11 12 4l9 7v9H3z' },
        { href: 'project-index.html', label: 'Work', d: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
        { href: 'credentials-index.html', label: 'Vault', d: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z' },
        { href: 'about-index.html', label: 'About', active: true, d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6' },
        { href: 'contact-index.html', label: 'Contact', d: 'M3 5h18v14H3zM3 7l9 6 9-6' }
    ];

    var dock = document.createElement('nav');
    dock.className = 'ab-dock';
    dock.setAttribute('aria-label', 'Mobile navigation');
    dock.innerHTML = DOCK.map(function (item) {
        return '<a class="' + (item.active ? 'on' : '') + '" href="' + item.href + '"' +
            (item.active ? ' aria-current="page"' : '') + '>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + item.d + '"/></svg>' +
            '<span>' + item.label + '</span></a>';
    }).join('');
    document.body.appendChild(dock);
})();
