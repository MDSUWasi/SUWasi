/* ==========================================================================
   MOBILE VAULT — One-Tap Gate (phone-only Credentials page)
   Builds the archive from the existing .anchor-card / .holo-card / .star-card
   elements so the desktop markup is never touched. Inert above 640px.

   The gate is decoration: one tap anywhere opens it. No timer, no auto-open,
   no wrong answer. Once open, the eleven records cascade in and any record
   opens a preview sheet with its certificate.
   ========================================================================== */
(function () {
    'use strict';

    if (!window.matchMedia || !document.body) return;
    if (!window.matchMedia('(max-width: 640px)').matches) return;

    var cards = document.querySelectorAll('.anchor-card, .holo-card, .star-card');
    if (!cards.length) return;

    var docEl = document.documentElement;

    /* carry the saved theme across from the home page */
    try {
        var saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') docEl.setAttribute('data-theme', saved);
    } catch (e) { /* storage unavailable */ }

    docEl.classList.add('mv-on');

    var TIERS = [
        { key: 'elite', label: 'Elite' },
        { key: 'high', label: 'High' },
        { key: 'verified', label: 'Verified' },
        { key: 'core', label: 'Core' }
    ];

    function tierOf(card) {
        for (var i = 0; i < TIERS.length; i++) {
            if (card.classList.contains('tier-' + TIERS[i].key)) return TIERS[i];
        }
        return TIERS[TIERS.length - 1];
    }

    /* ---------------- read the real records ---------------- */
    var records = [];

    Array.prototype.forEach.call(cards, function (card, i) {
        var head = card.querySelector('.vault-head h3, .anchor-title, h3, h2');
        var rankEl = card.querySelector('.vault-rank, .rank-chip');
        var descEl = card.querySelector('p');
        var imgEl = card.querySelector('img');
        var badgeEl = card.querySelector('.badge-slot, iframe[name="acclaim-badge"]');
        var badgeId = badgeEl ? badgeEl.getAttribute('data-share-badge-id') : '';
        if (!badgeId && badgeEl) {
            var renderedBadge = (badgeEl.getAttribute('id') || '').match(/^embedded-badge-(.+)$/);
            badgeId = renderedBadge ? renderedBadge[1] : '';
        }
        var links = card.querySelectorAll('a');

        var tier = tierOf(card);
        var num = ('0' + (i + 1)).slice(-2);

        var linkList = [];
        Array.prototype.forEach.call(links, function (a) {
            linkList.push({ href: a.getAttribute('href') || '#', label: (a.textContent || '').trim() });
        });

        records.push({
            num: num,
            tier: tier,
            title: head ? head.textContent.trim() : 'Record',
            desc: descEl ? descEl.textContent.trim() : '',
            img: imgEl ? imgEl.getAttribute('src') : '',
            badge: badgeId,
            links: linkList
        });
    });

    /* ---------------- deck shell ---------------- */
    var deck = document.createElement('div');
    deck.className = 'mv-deck locked';

    /* --- the gate (one tap) --- */
    var seal = document.createElement('section');
    seal.className = 'mv-seal';
    seal.setAttribute('role', 'button');
    seal.setAttribute('tabindex', '0');
    seal.setAttribute('aria-label', 'Open the vault');
    seal.innerHTML =
        '<span class="mv-skip" aria-hidden="true">skip →</span>' +
        '<p class="mv-kicker">Credential Vault</p>' +
        '<h1>The Vault</h1>' +
        '<div class="mv-tap"><span>✦</span><small>tap anywhere</small></div>' +
        '<p>Eleven records, sealed. Tap to open.</p>';

    /* --- the archive (revealed after the tap) --- */
    var archive = document.createElement('div');
    archive.className = 'mv-archive';

    var chipsHtml = '<div class="mv-chips" role="tablist" aria-label="Filter by tier">' +
        '<button class="mv-chip on" type="button" data-tier="all">All <b>11</b></button>';
    TIERS.forEach(function (t) {
        var count = records.filter(function (r) { return r.tier.key === t.key; }).length;
        chipsHtml += '<button class="mv-chip" type="button" data-tier="' + t.key + '">' +
            t.label + ' <b>' + count + '</b></button>';
    });
    chipsHtml += '</div>';

    var listHtml = '<div class="mv-list">';
    records.forEach(function (r) {
        listHtml +=
            '<button class="mv-row" type="button" data-i="' + records.indexOf(r) + '" ' +
                'style="--tier: var(--tier-' + r.tier.key + '); animation-delay:' + (records.indexOf(r) * 45) + 'ms" ' +
                'data-tier="' + r.tier.key + '">' +
                '<span class="mv-thumb' + (r.img ? '' : ' is-badge') + '">' +
                    (r.img ? '<img src="' + r.img + '" alt="" loading="lazy" decoding="async">' : '✦') +
                '</span>' +
                '<span class="mv-row-main">' +
                    '<span class="mv-row-title">' + r.title + '</span>' +
                    '<span class="mv-row-sub">' + r.tier.label + ' tier</span>' +
                '</span>' +
                '<span class="mv-rank">' + r.num + '</span>' +
            '</button>';
    });
    listHtml += '</div>';

    archive.innerHTML =
        chipsHtml + listHtml +
        '<p class="mv-sealed">Vault Sealed · MMXXVI · Eleven Records · Zero Unverified</p>';

    deck.appendChild(seal);
    deck.appendChild(archive);
    document.body.insertBefore(deck, document.body.firstChild);

    /* ---------------- HUD ---------------- */
    var hud = document.createElement('header');
    hud.className = 'mv-hud';
    hud.setAttribute('aria-label', 'Quick bar');
    hud.innerHTML =
        '<span class="mv-sigil" aria-hidden="true">✦</span>' +
        '<span class="mv-name">Md. Shafi Un Wasi</span>' +
        '<span class="mv-live"><i></i>LIVE</span>' +
        '<button class="mv-btn mv-theme" type="button" aria-label="Toggle dark mode">' +
            '<span class="mv-ico-sun" aria-hidden="true">☀</span>' +
            '<span class="mv-ico-moon" aria-hidden="true">☾</span>' +
        '</button>';
    document.body.insertBefore(hud, document.body.firstChild);

    hud.querySelector('.mv-theme').addEventListener('click', function () {
        var next = docEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        docEl.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    });

    /* ---------------- dock ---------------- */
    var DOCK = [
        { href: '../index.html', label: 'Home', d: 'M3 11 12 4l9 7v9H3z' },
        { href: 'project-index.html', label: 'Work', d: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
        { href: 'credentials-index.html', label: 'Vault', active: true, d: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 16 16z' },
        { href: 'about-index.html', label: 'About', d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6' },
        { href: 'contact-index.html', label: 'Contact', d: 'M3 5h18v14H3zM3 7l9 6 9-6' }
    ];
    var dock = document.createElement('nav');
    dock.className = 'mv-dock';
    dock.setAttribute('aria-label', 'Mobile navigation');
    dock.innerHTML = DOCK.map(function (item) {
        return '<a class="' + (item.active ? 'on' : '') + '" href="' + item.href + '"' +
            (item.active ? ' aria-current="page"' : '') + '>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + item.d + '"/></svg>' +
            '<span>' + item.label + '</span></a>';
    }).join('');
    document.body.appendChild(dock);

    /* ---------------- dim + sheet ---------------- */
    var dim = document.createElement('div');
    dim.className = 'mv-dim';
    document.body.appendChild(dim);

    var sheet = document.createElement('div');
    sheet.className = 'mv-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    document.body.appendChild(sheet);

    function closeSheet() {
        sheet.classList.remove('open');
        dim.classList.remove('on');
    }
    dim.addEventListener('click', closeSheet);
    sheet.addEventListener('click', function (e) {
        if (e.target.closest('.mv-sheet-close')) closeSheet();
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeSheet();
    });

    function openSheet(i) {
        var r = records[i];
        if (!r) return;

        var body = '';
        if (r.badge) {
            body += '<div class="mv-sheet-badge">' +
                '<iframe src="https://www.credly.com/embedded_badge/' + encodeURIComponent(r.badge) + '" ' +
                    'title="' + r.title + ' Credly badge preview" loading="eager" ' +
                    'referrerpolicy="strict-origin-when-cross-origin"></iframe>' +
                '</div>';
        } else if (r.img) {
            body += '<img src="' + r.img + '" alt="' + r.title + ' certificate" loading="lazy" decoding="async">';
        }

        var linksHtml = '';
        r.links.forEach(function (l, n) {
            linksHtml += '<a class="' + (n === 0 ? 'primary' : '') + '" href="' + l.href + '" ' +
                'target="_blank" rel="noopener noreferrer">' + l.label + '</a>';
        });
        if (r.badge) {
            linksHtml += '<a class="' + (r.links.length ? '' : 'primary') + '" ' +
                'href="https://www.credly.com/badges/' + encodeURIComponent(r.badge) + '/public_url" ' +
                'target="_blank" rel="noopener noreferrer">Verify on Credly</a>';
        }

        sheet.style.setProperty('--tier', 'var(--tier-' + r.tier.key + ')');
        sheet.innerHTML =
            '<button class="mv-sheet-close" type="button" aria-label="Close credential details">&times;</button>' +
            '<div class="mv-sheet-grip" aria-hidden="true"></div>' +
            '<p class="mv-sheet-kicker">' + r.tier.label + ' tier · ' + r.num + '</p>' +
            '<h2 class="mv-sheet-title">' + r.title + '</h2>' +
            body +
            '<p>' + r.desc + '</p>' +
            (linksHtml ? '<div class="mv-sheet-links">' + linksHtml + '</div>' : '');

        sheet.classList.add('open');
        dim.classList.add('on');
    }

    /* ---------------- filter chips ---------------- */
    archive.querySelector('.mv-chips').addEventListener('click', function (e) {
        var chip = e.target.closest('.mv-chip');
        if (!chip) return;

        var tier = chip.getAttribute('data-tier');
        Array.prototype.forEach.call(archive.querySelectorAll('.mv-chip'), function (c) {
            c.classList.toggle('on', c === chip);
        });
        Array.prototype.forEach.call(archive.querySelectorAll('.mv-row'), function (row) {
            row.hidden = !(tier === 'all' || row.getAttribute('data-tier') === tier);
        });
    });

    /* ---------------- record rows → preview ---------------- */
    archive.querySelector('.mv-list').addEventListener('click', function (e) {
        var row = e.target.closest('.mv-row');
        if (!row) return;
        openSheet(+row.getAttribute('data-i'));
    });

    /* ---------------- the gate: one tap, nothing else ---------------- */
    var opened = false;

    function openVault() {
        if (opened) return;
        opened = true;
        seal.classList.add('gone');
        deck.classList.remove('locked');
        setTimeout(function () { seal.setAttribute('hidden', ''); }, 480);
    }

    seal.addEventListener('click', openVault);
    seal.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVault(); }
    });
})();
