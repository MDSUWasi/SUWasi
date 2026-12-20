/* ==========================================================================
   Neural Lattice — timeline background layer
   Drifting particles join by proximity; connections brighten near the
   pointer. The eight timeline points become golden anchor nodes.
   Respects prefers-reduced-motion and hides on mobile (CSS handles that).
   ========================================================================== */
(function () {
    'use strict';

    var canvas = document.getElementById('timelineLattice');
    var container = document.getElementById('timelineContainer');
    if (!canvas || !container) return;

    var prefersReduced = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var W = 0, H = 0, dpr = 1;
    var particles = [];
    var anchors = [];
    var pointer = { x: -99999, y: -99999, active: false };

    function sizeCanvas() {
        var rect = container.getBoundingClientRect();
        W = rect.width;
        H = container.scrollHeight || rect.height;
        if (W <= 0 || H <= 0) return;

        dpr = Math.min(window.devicePixelRatio || 1, 1.25);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function buildAnchors() {
        anchors = [];
        var items = container.querySelectorAll('.timeline-item');
        var cRect = container.getBoundingClientRect();
        items.forEach(function (item) {
            var pt = item.querySelector('.timeline-point');
            if (!pt) return;
            var r = pt.getBoundingClientRect();
            anchors.push({
                x: r.left + r.width / 2 - cRect.left,
                y: r.top + r.height / 2 - cRect.top,
                pulse: Math.random() * 6.28
            });
        });
    }

    function buildParticles() {
        particles = [];
        if (W <= 0 || H <= 0) return;
        // density scales with area but stays modest — this is a background
        var count = Math.min(110, Math.max(34, Math.round((W * H) / 26000)));
        for (var i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * W,
                y: Math.random() * H,
                vx: (Math.random() - 0.5) * 0.32,
                vy: (Math.random() - 0.5) * 0.32,
                r: 0.8 + Math.random() * 1.3
            });
        }
    }

    /* pointer is tracked in document space so scrolling never breaks it */
    window.addEventListener('pointermove', function (e) {
        var cRect = container.getBoundingClientRect();
        pointer.x = e.clientX - cRect.left;
        pointer.y = e.clientY - cRect.top;
        pointer.active = pointer.x >= 0 && pointer.y >= 0 &&
                        pointer.x <= cRect.width && pointer.y <= cRect.height;
    }, { passive: true });

    window.addEventListener('pointerleave', function () { pointer.active = false; });
    window.addEventListener('blur', function () { pointer.active = false; });

    var rafId = null;
    function frame() {
        if (W <= 0 || H <= 0) { rafId = requestAnimationFrame(frame); return; }

        ctx.clearRect(0, 0, W, H);

        /* --- move particles --- */
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -6) p.x = W + 6;
            if (p.x > W + 6) p.x = -6;
            if (p.y < -6) p.y = H + 6;
            if (p.y > H + 6) p.y = -6;
        }

        /* --- proximity links between particles --- */
        var LINK = 110;
        for (var a = 0; a < particles.length; a++) {
            for (var b = a + 1; b < particles.length; b++) {
                var dx = particles[a].x - particles[b].x;
                var dy = particles[a].y - particles[b].y;
                if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
                var d = Math.sqrt(dx * dx + dy * dy);
                if (d < LINK) {
                    var alpha = (1 - d / LINK) * 0.30;
                    ctx.strokeStyle = 'rgba(139,124,247,' + alpha.toFixed(3) + ')';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }

        /* --- pointer links (cyan, brighter) --- */
        if (pointer.active) {
            var PR = 170;
            for (var k = 0; k < particles.length; k++) {
                var q = particles[k];
                var qdx = q.x - pointer.x;
                var qdy = q.y - pointer.y;
                if (Math.abs(qdx) > PR || Math.abs(qdy) > PR) continue;
                var qd = Math.sqrt(qdx * qdx + qdy * qdy);
                if (qd < PR) {
                    var pa = (1 - qd / PR) * 0.55;
                    ctx.strokeStyle = 'rgba(103,232,249,' + pa.toFixed(3) + ')';
                    ctx.beginPath();
                    ctx.moveTo(q.x, q.y);
                    ctx.lineTo(pointer.x, pointer.y);
                    ctx.stroke();
                }
            }
        }

        /* --- particles --- */
        for (var m = 0; m < particles.length; m++) {
            var pt = particles[m];
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.r, 0, 6.2832);
            ctx.fillStyle = 'rgba(238,240,255,0.55)';
            ctx.fill();
        }

        /* --- golden anchor nodes at timeline points --- */
        var t = performance.now() * 0.001;
        for (var n = 0; n < anchors.length; n++) {
            var an = anchors[n];
            var pulse = 0.5 + 0.5 * Math.sin(t * 1.4 + an.pulse);
            var g = ctx.createRadialGradient(an.x, an.y, 0, an.x, an.y, 30 + pulse * 12);
            g.addColorStop(0, 'rgba(255,209,102,' + (0.30 + pulse * 0.20).toFixed(3) + ')');
            g.addColorStop(1, 'rgba(255,209,102,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(an.x, an.y, 30 + pulse * 12, 0, 6.2832);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(an.x, an.y, 3.2, 0, 6.2832);
            ctx.fillStyle = 'rgba(255,209,102,0.9)';
            ctx.fill();

            /* faint spokes to nearby particles — the tree joins the lattice */
            for (var s = 0; s < particles.length; s++) {
                var pp = particles[s];
                var sdx = pp.x - an.x, sdy = pp.y - an.y;
                if (Math.abs(sdx) > 90 || Math.abs(sdy) > 90) continue;
                var sd = Math.sqrt(sdx * sdx + sdy * sdy);
                if (sd < 90) {
                    var sa = (1 - sd / 90) * 0.22 * (0.6 + pulse * 0.4);
                    ctx.strokeStyle = 'rgba(255,209,102,' + sa.toFixed(3) + ')';
                    ctx.beginPath();
                    ctx.moveTo(an.x, an.y);
                    ctx.lineTo(pp.x, pp.y);
                    ctx.stroke();
                }
            }
        }

        rafId = requestAnimationFrame(frame);
    }

    var rebuildTimer = null;
    function rebuild() {
        clearTimeout(rebuildTimer);
        rebuildTimer = setTimeout(function () {
            sizeCanvas();
            buildAnchors();
            buildParticles();
        }, 180);
    }

    /* only animate while the container is near the viewport — saves battery */
    var visible = true;
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                visible = entry.isIntersecting;
                if (visible && rafId === null) rafId = requestAnimationFrame(frame);
            });
        }, { rootMargin: '200px 0px' });
        io.observe(container);
    }

    function loopGuard() {
        if (!visible) {
            if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
        } else if (rafId === null) {
            rafId = requestAnimationFrame(frame);
        }
        setTimeout(loopGuard, 500);
    }

    /* boot */
    sizeCanvas();
    buildAnchors();
    buildParticles();
    rafId = requestAnimationFrame(frame);
    loopGuard();

    window.addEventListener('resize', rebuild);
    window.addEventListener('load', rebuild);

    /* reassign anchors once lazy images push layout around */
    var settleTimers = [400, 1200, 2400];
    settleTimers.forEach(function (ms) {
        setTimeout(function () { buildAnchors(); }, ms);
    });
})();
