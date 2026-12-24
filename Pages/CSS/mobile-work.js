/* ==========================================================================
   MOBILE WORK — Cinema Chapters (phone-only Projects page)
   Builds the chapter deck from the existing .project-card elements so the
   desktop markup is never touched. Inert above 640px.
   ========================================================================== */
(function () {
    'use strict';

    if (!window.matchMedia || !document.body) return;
    if (!window.matchMedia('(max-width: 640px)').matches) return;

    var cards = document.querySelectorAll('.project-card');
    if (!cards.length) return;

    var docEl = document.documentElement;

    /* carry the saved theme across from the home page */
    try {
        var saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') docEl.setAttribute('data-theme', saved);
    } catch (e) { /* storage unavailable */ }

    docEl.classList.add('ch-on');

    /* project screenshot lookup — filename in Assets/Images matches the
       project name, lowercase, spaces to hyphens, png. */
    var SHOTS = {
        'universe data booklet': '../Assets/Images/universe-data-booklet.png',
        'was-cli': '../Assets/Images/was-cli.png',
        'study operating tools': '../Assets/Images/was-os.png'
    };

    function shotFor(title) {
        var key = (title || '').toLowerCase().replace(/\s+/g, ' ').trim();
        return SHOTS[key] || '';
    }

    /* ---------------- chapters ---------------- */
    var deck = document.createElement('div');
    deck.className = 'ch-deck';

    var chapterHtml = '';

    Array.prototype.forEach.call(cards, function (card, i) {
        var num = ('0' + (i + 1)).slice(-2);
        var tag = card.querySelector('.project-tag');
        var titleEl = card.querySelector('h2');
        var descEl = card.querySelector('p');
        var link = card.querySelector('a');

        var title = titleEl ? titleEl.textContent.trim() : 'Project';
        var desc = descEl ? descEl.textContent.trim() : '';
        var tagText = tag ? tag.textContent.trim() : '';
        var href = link ? link.getAttribute('href') : '#';
        var cta = link ? link.textContent.trim() : 'View';

        var src = shotFor(title);

        chapterHtml +=
            '<section class="chapter">' +
                '<span class="ch-num" aria-hidden="true">' + num + '</span>' +
                '<div class="ch-layer' + (i % 2 ? ' flip' : '') + '"></div>' +
                '<div class="ch-circle' + (src ? '' : ' is-empty') + '">' +
                    (src ? '<img src="' + src + '" alt="' + title + ' screenshot" loading="lazy">' : '') +
                '</div>' +
                '<p class="ch-meta">Chapter ' + num + (tagText ? ' · ' + tagText : '') + '</p>' +
                '<h2>' + title + '</h2>' +
                '<p class="ch-desc">' + desc + '</p>' +
                (link ? '<a class="ch-cta" href="' + href + '" target="_blank" rel="noopener noreferrer">' + cta + ' →</a>' : '') +
            '</section>';
    });

    deck.innerHTML = chapterHtml;
    document.body.insertBefore(deck, document.body.firstChild);

    /* ---------------- HUD ---------------- */
    var hud = document.createElement('header');
    hud.className = 'ch-hud';
    hud.setAttribute('aria-label', 'Quick bar');
    hud.innerHTML =
        '<span class="ch-sigil" aria-hidden="true">✦</span>' +
        '<span class="ch-name">Md. Shafi Un Wasi</span>' +
        '<span class="ch-live"><i></i>LIVE</span>' +
        '<button class="ch-btn ch-theme" type="button" aria-label="Toggle dark mode">' +
            '<span class="ch-ico-sun" aria-hidden="true">☀</span>' +
            '<span class="ch-ico-moon" aria-hidden="true">☾</span>' +
        '</button>';
    document.body.insertBefore(hud, document.body.firstChild);

    hud.querySelector('.ch-theme').addEventListener('click', function () {
        var next = docEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        docEl.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    });

    /* ---------------- progress rail ---------------- */
    var rail = document.createElement('div');
    rail.className = 'ch-rail';
    rail.setAttribute('aria-hidden', 'true');
    rail.innerHTML = new Array(cards.length + 1).join('<i></i>');
    document.body.appendChild(rail);

    var railDots = rail.querySelectorAll('i');
    var chapters = deck.querySelectorAll('.chapter');

    function updateRail() {
        var mid = window.innerHeight / 2;
        var best = 0, bestDist = Infinity;
        Array.prototype.forEach.call(chapters, function (c, i) {
            var r = c.getBoundingClientRect();
            var d = Math.abs((r.top + r.height / 2) - mid);
            if (d < bestDist) { bestDist = d; best = i; }
        });
        Array.prototype.forEach.call(railDots, function (d, i) {
            d.classList.toggle('on', i === best);
        });
    }

    window.addEventListener('scroll', updateRail, { passive: true });
    updateRail();

    /* ---------------- dock ---------------- */
    var DOCK = [
        { href: '../index.html', label: 'Home', d: 'M3 11 12 4l9 7v9H3z' },
        { href: 'project-index.html', label: 'Work', active: true, d: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
        { href: 'credentials-index.html', label: 'Vault', d: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
        { href: 'about-index.html', label: 'About', d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6' },
        { href: 'contact-index.html', label: 'Contact', d: 'M3 5h18v14H3zM3 7l9 6 9-6' }
    ];

    var dock = document.createElement('nav');
    dock.className = 'ch-dock';
    dock.setAttribute('aria-label', 'Mobile navigation');
    dock.innerHTML = DOCK.map(function (item) {
        return '<a class="' + (item.active ? 'on' : '') + '" href="' + item.href + '"' +
            (item.active ? ' aria-current="page"' : '') + '>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + item.d + '"/></svg>' +
            '<span>' + item.label + '</span></a>';
    }).join('');
    document.body.appendChild(dock);

    /* ---------------- return link ---------------- */
    var back = document.createElement('a');
    back.className = 'ch-back';
    back.href = '../index.html';
    back.textContent = '← Return to my home page';
    document.body.appendChild(back);
})();
