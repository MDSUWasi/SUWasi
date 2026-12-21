/* ==========================================================================
   PARTICLE TITLES — shared engine for the whole site
   Every element marked [data-particle] is drawn as a cloud of particles that
   assembles into the words, then repels from the pointer and re-forms.
   The original text stays in the DOM for screen readers and search engines;
   a canvas is layered on top. Falls back to plain text if JS is off or the
   visitor prefers reduced motion.
   ========================================================================== */
(function () {
    'use strict';

    if (!window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse), (max-width: 900px)').matches) return;
    if (!document.createElement('canvas').getContext) return;

    var PALETTE = {
        warm:   ['rgba(255,209,102,', 'rgba(255,236,190,'],
        cold:   ['rgba(103,232,249,', 'rgba(210,248,255,'],
        violet: ['rgba(163,148,255,', 'rgba(220,214,255,']
    };

    var hosts = [];

    function makeHost(el) {
        var cs = window.getComputedStyle(el);
        if (cs.display === 'inline') el.style.display = 'inline-block';

        el.classList.add('pt-host');

        var canvas = document.createElement('canvas');
        canvas.className = 'pt-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        el.appendChild(canvas);

        var kind = el.getAttribute('data-particle-color') || 'violet';
        return {
            el: el,
            canvas: canvas,
            ctx: canvas.getContext('2d'),
            palette: PALETTE[kind] || PALETTE.violet,
            particles: [],
            targets: [],
            w: 0, h: 0, dpr: 1,
            visible: true,
            pointer: { x: -99999, y: -99999, active: false }
        };
    }

    function layout(host) {
        var el = host.el;
        var rect = el.getBoundingClientRect();
        var w = Math.round(rect.width);
        var h = Math.round(rect.height);
        if (w <= 0 || h <= 0) return;

        host.w = w; host.h = h;
        host.dpr = Math.min(window.devicePixelRatio || 1, 2);

        host.canvas.width = Math.round(w * host.dpr);
        host.canvas.height = Math.round(h * host.dpr);
        host.canvas.style.width = w + 'px';
        host.canvas.style.height = h + 'px';
        host.ctx.setTransform(host.dpr, 0, 0, host.dpr, 0, 0);

        sampleText(host);
        if (host.particles.length) host.el.classList.add('pt-ready');
    }

    function sampleText(host) {
        var el = host.el;
        var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text) return;

        var cs = window.getComputedStyle(el);
        var w = host.w, h = host.h;

        var off = document.createElement('canvas');
        off.width = w; off.height = h;
        var o = off.getContext('2d');

        /* find the largest font size that fits the box */
        var size = parseFloat(cs.fontSize) || 32;
        var weight = cs.fontWeight || 700;
        var family = cs.fontFamily || 'sans-serif';
        var tracking = parseFloat(cs.letterSpacing);
        if (isNaN(tracking)) tracking = 0;

        var centered = (cs.textAlign === 'center');
        o.textBaseline = 'middle';

        function applyFont() {
            o.font = weight + ' ' + size + 'px ' + family;
            /* approximate letter-spacing support where available */
            if ('letterSpacing' in o) o.letterSpacing = tracking + 'px';
        }
        function measure() {
            applyFont();
            return o.measureText(text).width;
        }

        var guard = 0;
        var measured = measure();
        while (measured > w * 0.96 && size > 8 && guard < 60) {
            size *= 0.92;
            measured = measure();
            guard++;
        }

        o.fillStyle = '#fff';
        applyFont();
        if (centered) {
            o.textAlign = 'center';
            o.fillText(text, w / 2, h / 2);
        } else {
            o.textAlign = 'left';
            o.fillText(text, 0, h / 2);
        }

        var data;
        try { data = o.getImageData(0, 0, w, h).data; } catch (e) { return; }

        var step = Math.max(2, Math.round(Math.sqrt((w * h) / 9000)));
        var pts = [];
        for (var y = 0; y < h; y += step) {
            for (var x = 0; x < w; x += step) {
                if (data[(y * w + x) * 4 + 3] > 128) pts.push({ x: x, y: y });
            }
        }

        /* cap particle budget on very large headings */
        var MAX = 1600;
        if (pts.length > MAX) {
            var stride = pts.length / MAX;
            var kept = [];
            for (var k = 0; k < pts.length; k += stride) kept.push(pts[Math.floor(k)]);
            pts = kept;
        }

        host.targets = pts;

        /* build / retarget particles */
        if (host.particles.length === 0) {
            host.particles = pts.map(function (t) {
                return {
                    x: t.x + (Math.random() - 0.5) * 90,
                    y: t.y + (Math.random() - 0.5) * 90,
                    tx: t.x, ty: t.y,
                    vx: 0, vy: 0,
                    r: 0.85 + Math.random() * 0.8,
                    seed: Math.random() * 6.28
                };
            });
        } else if (host.particles.length < pts.length) {
            while (host.particles.length < pts.length) {
                var t2 = pts[host.particles.length];
                host.particles.push({
                    x: t2.x + (Math.random() - 0.5) * 60,
                    y: t2.y + (Math.random() - 0.5) * 60,
                    tx: t2.x, ty: t2.y, vx: 0, vy: 0,
                    r: 0.85 + Math.random() * 0.8,
                    seed: Math.random() * 6.28
                });
            }
        } else if (host.particles.length > pts.length) {
            host.particles.length = pts.length;
            for (var i = 0; i < pts.length; i++) {
                host.particles[i].tx = pts[i].x;
                host.particles[i].ty = pts[i].y;
            }
        } else {
            for (var j = 0; j < pts.length; j++) {
                host.particles[j].tx = pts[j].x;
                host.particles[j].ty = pts[j].y;
            }
        }
    }

    /* pointer is tracked globally; each host converts to local coordinates */
    window.addEventListener('pointermove', function (e) {
        for (var i = 0; i < hosts.length; i++) {
            var host = hosts[i];
            if (!host.visible) continue;
            var r = host.el.getBoundingClientRect();
            var x = e.clientX - r.left;
            var y = e.clientY - r.top;
            host.pointer.active = x >= -40 && y >= -40 && x <= r.width + 40 && y <= r.height + 40;
            host.pointer.x = x;
            host.pointer.y = y;
        }
    }, { passive: true });

    window.addEventListener('pointerleave', function () {
        hosts.forEach(function (h) { h.pointer.active = false; });
    });

    var last = performance.now();
    var frameId = null;

    function scheduleFrame() {
        if (frameId === null) frameId = requestAnimationFrame(frame);
    }

    function frame(now) {
        frameId = null;
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        var t = now * 0.001;

        for (var i = 0; i < hosts.length; i++) {
            var host = hosts[i];
            if (!host.visible) continue;

            /* self-heal: if another script rewrote the element's text and
               dropped our canvas, re-attach it and re-sample */
            if (!host.canvas.isConnected) {
                host.el.appendChild(host.canvas);
                try { layout(host); } catch (e) {}
            }

            if (!host.particles.length) continue;

            host.ctx.clearRect(0, 0, host.w, host.h);

            var ps = host.particles;
            var ptr = host.pointer;
            var colA = host.palette[0];
            var colB = host.palette[1];

            for (var p = 0; p < ps.length; p++) {
                var q = ps[p];

                /* spring toward target */
                q.vx += (q.tx - q.x) * 0.014;
                q.vy += (q.ty - q.y) * 0.014;

                /* pointer repulsion */
                if (ptr.active) {
                    var dx = q.x - ptr.x;
                    var dy = q.y - ptr.y;
                    var d2 = dx * dx + dy * dy;
                    if (d2 < 4900 && d2 > 0.01) {
                        var d = Math.sqrt(d2);
                        var f = (70 - d) / 70;
                        q.vx += (dx / d) * f * 1.9;
                        q.vy += (dy / d) * f * 1.9;
                    }
                }

                /* damping + gentle life */
                q.vx *= 0.86;
                q.vy *= 0.86;
                q.x += q.vx;
                q.y += q.vy;

                var shimmer = 0.55 + 0.45 * Math.sin(t * 1.6 + q.seed);
                var isBase = (p % 7 === 0);
                host.ctx.beginPath();
                host.ctx.arc(q.x, q.y, q.r, 0, 6.2832);
                host.ctx.fillStyle = (isBase ? colB : colA) + (0.30 + shimmer * 0.55).toFixed(2) + ')';
                host.ctx.fill();
            }
        }
        if (hosts.some(function (host) { return host.visible; })) scheduleFrame();
    }

    /* only animate hosts that are on screen */
    function watchVisibility() {
        if (!('IntersectionObserver' in window)) return;
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var host = hosts.find(function (h) { return h.el === entry.target; });
                if (host) {
                    host.visible = entry.isIntersecting;
                    if (host.visible) scheduleFrame();
                }
            });
        }, { rootMargin: '120px 0px' });
        hosts.forEach(function (h) { io.observe(h.el); });
    }

    function boot() {
        var els = document.querySelectorAll('[data-particle]');
        if (!els.length) return;

        for (var i = 0; i < els.length; i++) hosts.push(makeHost(els[i]));

        hosts.forEach(function (h) {
            try { layout(h); } catch (e) { /* fail quiet — text stays visible */ }
        });
        watchVisibility();
        scheduleFrame();

        /* re-sample when the element's text is changed by other scripts */
        if ('MutationObserver' in window) {
            hosts.forEach(function (h) {
                var busy = false;
                var mo = new MutationObserver(function () {
                    if (busy) return;
                    busy = true;
                    setTimeout(function () {
                        busy = false;
                        try { layout(h); } catch (e) {}
                    }, 120);
                });
                mo.observe(h.el, { childList: true, characterData: true, subtree: true });
            });
        }

        var t = null;
        window.addEventListener('resize', function () {
            clearTimeout(t);
            t = setTimeout(function () {
                hosts.forEach(function (h) { try { layout(h); } catch (e) {} });
            }, 160);
        });

        window.addEventListener('load', function () {
            hosts.forEach(function (h) { try { layout(h); } catch (e) {} });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
