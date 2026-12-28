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

    function makeText(tagName, className, text) {
        var element = document.createElement(tagName);
        element.className = className;
        element.textContent = text;
        return element;
    }

    function copyList(card, selector, className, label) {
        var source = card.querySelector(selector);
        if (!source) return null;

        var list = document.createElement('ul');
        list.className = className;
        list.setAttribute('aria-label', label);
        source.querySelectorAll('li').forEach(function (item) {
            list.appendChild(makeText('li', '', item.textContent.trim()));
        });
        return list;
    }

    /* ---------------- chapters ---------------- */
    var deck = document.createElement('div');
    deck.className = 'ch-deck';

    Array.prototype.forEach.call(cards, function (card, i) {
        var num = ('0' + (i + 1)).slice(-2);
        var tag = card.querySelector('.project-tag');
        var status = card.querySelector('.project-status');
        var titleEl = card.querySelector('h2');
        var title = titleEl ? titleEl.textContent.trim() : 'Project';
        var summary = card.querySelector('.project-summary');
        var screenshot = card.querySelector('.project-card-image');
        var src = screenshot ? (screenshot.currentSrc || screenshot.src) : '';
        var chapter = document.createElement('section');
        chapter.className = 'chapter';

        var number = makeText('span', 'ch-num', num);
        number.setAttribute('aria-hidden', 'true');
        chapter.appendChild(number);

        var layer = document.createElement('div');
        layer.className = 'ch-layer' + (i % 2 ? ' flip' : '');
        layer.setAttribute('aria-hidden', 'true');
        chapter.appendChild(layer);

        var circle = document.createElement('div');
        circle.className = 'ch-circle' + (src ? '' : ' is-empty');
        if (src) {
            var image = document.createElement('img');
            image.src = src;
            image.alt = screenshot.alt;
            image.loading = 'lazy';
            image.decoding = 'async';
            circle.appendChild(image);
        }
        chapter.appendChild(circle);
        chapter.appendChild(makeText('p', 'ch-meta', 'Chapter ' + num + (tag ? ' · ' + tag.textContent.trim() : '')));

        if (status) chapter.appendChild(makeText('p', 'ch-status', status.textContent.trim()));
        chapter.appendChild(makeText('h2', '', title));
        if (summary) chapter.appendChild(makeText('p', 'ch-desc', summary.textContent.trim()));

        var highlights = copyList(card, '.project-features', 'ch-features', 'Project highlights');
        if (highlights && highlights.children.length) {
            chapter.appendChild(makeText('h3', 'ch-section-title', 'Highlights'));
            chapter.appendChild(highlights);
        }

        var technology = copyList(card, '.project-tech', 'ch-tech', 'Technology stack');
        if (technology && technology.children.length) {
            chapter.appendChild(makeText('h3', 'ch-section-title', 'Technology'));
            chapter.appendChild(technology);
        }

        var note = card.querySelector('.project-note');
        if (note) chapter.appendChild(makeText('p', 'ch-note', note.textContent.trim()));

        var actions = document.createElement('div');
        actions.className = 'ch-actions';
        card.querySelectorAll('.project-actions a').forEach(function (sourceLink) {
            var link = document.createElement('a');
            link.className = 'ch-cta';
            link.href = sourceLink.href;
            link.target = sourceLink.target;
            link.rel = sourceLink.rel;
            link.textContent = sourceLink.textContent.trim() + ' →';
            actions.appendChild(link);
        });
        if (actions.children.length) chapter.appendChild(actions);

        deck.appendChild(chapter);
    });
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

    var themeButton = hud.querySelector('.ch-theme');
    function updateThemeLabel() {
        themeButton.setAttribute('aria-label',
            docEl.getAttribute('data-theme') === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    }
    updateThemeLabel();

    themeButton.addEventListener('click', function () {
        var next = docEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        docEl.setAttribute('data-theme', next);
        updateThemeLabel();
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
