/* ==========================================================================
   MOBILE CONTACT — Holo Card (phone-only Contact page)
   Builds the holographic card and channel chips from the existing
   .halo-link elements so the desktop markup is never touched.
   Inert above 640px.
   ========================================================================== */
(function () {
    'use strict';

    if (!window.matchMedia || !document.body) return;
    if (!window.matchMedia('(max-width: 640px)').matches) return;

    var links = document.querySelectorAll('.halo-link');
    if (!links.length) return;

    var docEl = document.documentElement;

    /* carry the saved theme across from the home page */
    try {
        var saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') docEl.setAttribute('data-theme', saved);
    } catch (e) { /* storage unavailable */ }

    docEl.classList.add('hc-on');

    var COLORS = ['#8b7cf7', '#a89dff', '#67e8f9', '#7ef29a', '#ffd166', '#8b7cf7'];

    /* ---------------- read the real channels ---------------- */
    var channels = [];
    var pending = [];

    Array.prototype.forEach.call(links, function (el) {
        var nameEl = el.querySelector('.halo-name');
        var name = nameEl ? nameEl.firstChild.textContent.trim() : 'Channel';
        var smallEl = el.querySelector('.halo-name small');
        var desc = smallEl ? smallEl.textContent.trim() : '';
        var emEl = el.querySelector('em');
        var cta = emEl ? emEl.textContent.trim() : '';

        var isPending = el.classList.contains('pending');
        var href = el.getAttribute('href') || '';

        if (isPending) {
            pending.push({ name: name, desc: desc });
            return;
        }

        /* the copy value: for mailto use the address, otherwise the url */
        var copyVal = href;
        if (href.indexOf('mailto:') === 0) copyVal = href.slice(7);
        else if (href) copyVal = href.replace(/^https?:\/\//, '').replace(/\/$/, '');

        channels.push({
            name: name,
            desc: desc,
            cta: cta,
            href: href,
            copy: copyVal,
            color: COLORS[channels.length % COLORS.length]
        });
    });

    if (!channels.length) return;

    /* ---------------- deck shell ---------------- */
    var deck = document.createElement('div');
    deck.className = 'hc-deck';

    var chipsHtml = '';
    channels.forEach(function (c, i) {
        chipsHtml += '<button class="hc-chip" type="button" data-i="' + i + '" ' +
            'style="--c:' + c.color + '" aria-label="' + c.name + '">' + c.name + '</button>';
    });

    var soonHtml = '';
    pending.forEach(function (p) {
        soonHtml += '<span>' + p.name + ' <i>preparing</i></span>';
    });

    deck.innerHTML =
        '<main class="hc-stage">' +
            '<div class="hc-float" id="hcFloat">' +
                '<div class="hc-card" id="hcCard">' +
                    '<div class="hc-top"><i></i>Verified &middot; MMXXVI</div>' +
                    '<div class="hc-avatar">' +
                        '<img src="../Assets/Images/my profile.jpg" alt="" loading="lazy" decoding="async">' +
                    '</div>' +
                    '<div class="hc-card-name">Md. Shafi Un Wasi</div>' +
                    '<div class="hc-card-role">A-Level Science Student &amp; Developer</div>' +
                    '<div class="hc-card-rule"></div>' +
                    '<p class="hc-card-note">Always open to thoughtful collaborations &mdash; research, code, or a question.</p>' +
                    '<div class="hc-chips">' + chipsHtml + '</div>' +
                '</div>' +
            '</div>' +
            '<p class="hc-tilt-hint">tilt your finger on the card</p>' +

            '<section class="hc-panel" aria-live="polite">' +
                '<div class="hc-panel-top">' +
                    '<span class="hc-kicker" id="hcK">Channel</span>' +
                    '<span class="hc-kicker" id="hcN">01</span>' +
                '</div>' +
                '<h2 id="hcT">&mdash;</h2>' +
                '<p id="hcD">&mdash;</p>' +
                '<div class="hc-acts">' +
                    '<a id="hcA" href="#" target="_blank" rel="noopener noreferrer">Open &rarr;</a>' +
                    '<button type="button" id="hcCopy">Copy</button>' +
                '</div>' +
            '</section>' +

            (soonHtml
                ? '<details class="hc-soon"><summary>Coming soon &middot; ' + pending.length + '</summary>' +
                    '<div class="hc-soon-items">' + soonHtml + '</div></details>'
                : '') +
        '</main>';

    document.body.insertBefore(deck, document.body.firstChild);

    /* ---------------- HUD ---------------- */
    var hud = document.createElement('header');
    hud.className = 'hc-hud';
    hud.setAttribute('aria-label', 'Quick bar');
    hud.innerHTML =
        '<span class="hc-sigil" aria-hidden="true">✦</span>' +
        '<span class="hc-name">Md. Shafi Un Wasi</span>' +
        '<span class="hc-live"><i></i>LIVE</span>' +
        '<button class="hc-btn hc-theme" type="button" aria-label="Toggle dark mode">' +
            '<span class="hc-ico-sun" aria-hidden="true">☀</span>' +
            '<span class="hc-ico-moon" aria-hidden="true">☾</span>' +
        '</button>';
    document.body.insertBefore(hud, document.body.firstChild);

    hud.querySelector('.hc-theme').addEventListener('click', function () {
        var next = docEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        docEl.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    });

    /* ---------------- dock ---------------- */
    var DOCK = [
        { href: '../index.html', label: 'Home', d: 'M3 11 12 4l9 7v9H3z' },
        { href: 'project-index.html', label: 'Work', d: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
        { href: 'credentials-index.html', label: 'Vault', d: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z' },
        { href: 'about-index.html', label: 'About', d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6' },
        { href: 'contact-index.html', label: 'Contact', active: true, d: 'M3 5h18v14H3zM3 7l9 6 9-6' }
    ];
    var dock = document.createElement('nav');
    dock.className = 'hc-dock';
    dock.setAttribute('aria-label', 'Mobile navigation');
    dock.innerHTML = DOCK.map(function (item) {
        return '<a class="' + (item.active ? 'on' : '') + '" href="' + item.href + '"' +
            (item.active ? ' aria-current="page"' : '') + '>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + item.d + '"/></svg>' +
            '<span>' + item.label + '</span></a>';
    }).join('');
    document.body.appendChild(dock);

    /* ---------------- copy toast ---------------- */
    var toast = document.createElement('div');
    toast.className = 'hc-copied';
    toast.textContent = 'Copied';
    document.body.appendChild(toast);

    /* ---------------- active channel ---------------- */
    var chipEls = deck.querySelectorAll('.hc-chip');
    var cur = 0;

    function pick(i) {
        cur = i;
        var c = channels[i];
        chipEls.forEach(function (el, k) { el.classList.toggle('on', k === i); });
        deck.querySelector('#hcK').textContent = c.name;
        deck.querySelector('#hcN').textContent = ('0' + (i + 1)).slice(-2);
        deck.querySelector('#hcT').textContent = c.name;
        deck.querySelector('#hcD').textContent = c.desc + ' · ' + c.copy;
        deck.querySelector('#hcA').href = c.href;
    }

    deck.querySelector('.hc-chips').addEventListener('click', function (e) {
        var b = e.target.closest('.hc-chip');
        if (b) pick(+b.getAttribute('data-i'));
    });

    deck.querySelector('#hcCopy').addEventListener('click', function () {
        var v = channels[cur].copy;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(v).catch(function () { /* denied */ });
        }
        toast.classList.add('on');
        clearTimeout(toast._t);
        toast._t = setTimeout(function () { toast.classList.remove('on'); }, 1400);
    });

    /* ---------------- 3D tilt ---------------- */
    var stage = deck.querySelector('.hc-stage');
    var float = deck.querySelector('#hcFloat');
    var card = deck.querySelector('#hcCard');

    function tilt(e) {
        var r = stage.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        px = Math.max(0, Math.min(1, px));
        py = Math.max(0, Math.min(1, py));

        var rx = (0.5 - py) * 22;
        var ry = (px - 0.5) * 26;

        float.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) +
            'deg) translateZ(10px)';
        card.style.setProperty('--hc-sh', (px * 100).toFixed(0));
    }

    stage.addEventListener('pointermove', tilt);
    stage.addEventListener('pointerdown', tilt);
    stage.addEventListener('pointerleave', function () {
        float.style.transform = '';
        card.style.setProperty('--hc-sh', 50);
    });
    stage.addEventListener('pointercancel', function () {
        float.style.transform = '';
        card.style.setProperty('--hc-sh', 50);
    });

    pick(0);
})();
