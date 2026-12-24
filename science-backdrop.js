/* science-backdrop injector — one div per page, runs once.
   Sites the glyph + formula layer as first child of <body>. */
(function () {
    if (document.querySelector('.science-layer')) return;

    var L = document.createElement('div');
    L.className = 'science-layer';
    L.setAttribute('aria-hidden', 'true');

    /* glyph field: [char, left%, top%, class] */
    var G = [
        ['\u03B1', 4, 6, ''], ['\u03BB', 26, 2, 'acc'], ['\u0394', 48, 8, ''],
        ['\u2211', 70, 4, 'big'], ['\u03C9', 90, 10, ''], ['\u03C0', 10, 24, 'big'],
        ['\u03B2', 34, 22, ''], ['\u2207', 58, 26, 'acc'], ['\u03C4', 82, 24, ''],
        ['\u222E', 6, 42, 'acc'], ['\u221E', 28, 40, 'big'], ['\u03BA', 52, 44, ''],
        ['\u03C6', 74, 42, 'big'], ['\u03B5', 92, 46, ''], ['\u2202', 14, 60, ''],
        ['\u03B8', 40, 62, 'acc'], ['\u210F', 64, 60, 'big'], ['\u03BC', 86, 64, ''],
        ['\u03A9', 8, 78, 'big'], ['\u03BD', 32, 82, ''], ['\u03C3', 56, 80, 'acc'],
        ['\u03C1', 78, 84, '']
    ];

    /* formulae band: [text, left%, top%, class] */
    var F = [
        ['E = mc\u00B2', 5, 8, ''], ['PV = nRT', 44, 5, 'dim'],
        ['F = ma', 70, 9, 'gold'], ['\u03BB = v/f', 12, 24, 'dim'],
        ['\u0394G = \u0394H \u2212 T\u0394S', 52, 22, ''],
        ['e^(i\u03C0) + 1 = 0', 6, 40, 'gold'],
        ['C\u2086H\u2081\u2082O\u2086', 58, 38, 'dim'],
        ['x = (\u2212b \u00B1 \u221A(b\u00B2\u22124ac)) / 2a', 22, 56, ''],
        ['\u222B\u2080^\u221E e^(\u2212x\u00B2) dx = \u221A\u03C0 / 2', 4, 74, 'dim'],
        ['sin\u00B2\u03B8 + cos\u00B2\u03B8 = 1', 66, 70, 'gold'],
        ['H\u2082O \u00B7 NaCl \u00B7 CH\u2084', 38, 88, 'dim']
    ];

    function put(items, cls) {
        items.forEach(function (it) {
            var s = document.createElement('span');
            s.textContent = it[0];
            s.className = cls + (it[3] ? ' ' + it[3] : '');
            s.style.left = it[1] + '%';
            s.style.top = it[2] + '%';
            L.appendChild(s);
        });
    }

    put(G, 'g');
    put(F, 'f');
    document.body.insertBefore(L, document.body.firstChild);
})();
