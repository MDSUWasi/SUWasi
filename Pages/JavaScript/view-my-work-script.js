(function () {
    'use strict';

    /* Achievement record — mirrors the Credential Vault's honest data.
       Only real, verifiable items; placeholders are clearly marked. */
    const achievements = [
        {
            id: 1,
            title: "Space App 2026",
            category: "projects",
            icon: "\ud83d\ude80",
            date: "November 2026",
            dateSort: "2026-11-14",
            tagline: "NASA challenge \u00b7 team ELMO",
            desc: "I participated in the NASA Space App 2026 challenge with team ELMO, where we built solutions for space-related problems using open data.",
            link: "https://github.com/MDSUWasi",
            linkLabel: "Repository",
            proof: null
        },
        {
            id: 2,
            title: "Academic Excellence Award",
            category: "academic",
            icon: "\ud83c\udfc5",
            date: "August 2025",
            dateSort: "2025-08-01",
            tagline: "SSC results \u00b7 school honour",
            desc: "I received this award from Gazipur Cantonment Public School and College for my results in the SSC examination.",
            link: null,
            linkLabel: null,
            proof: "../Assets/Images/timeline-2025-ssc.jpg"
        },
        {
            id: 3,
            title: "Stardance",
            category: "projects",
            icon: "\u2728",
            date: "June 2026",
            dateSort: "2026-06-01",
            tagline: "Hack Club event",
            desc: "I participated in Stardance, a Hack Club event. I can verify my certificate through the event site.",
            link: "https://stardance.hackclub.com/certificate?code=P3F6K6",
            linkLabel: "Verify certificate",
            proof: "../Assets/PDF/stardance-certificate.pdf"
        },
        {
            id: 4,
            title: "Science Fair",
            category: "projects",
            icon: "\ud83e\uddea",
            date: "2016",
            dateSort: "2016-01-01",
            tagline: "School science fair",
            desc: "Participated in a science fair at my school \u2014 an early spark of the research habit.",
            link: null,
            linkLabel: null,
            proof: null
        },
        {
            id: 5,
            title: "Environment Olympiad",
            category: "academic",
            icon: "\ud83c\udf31",
            date: "February 2026",
            dateSort: "2026-02-27",
            tagline: "National competition \u00b7 Bangladesh",
            desc: "I participated in Group B of the Bangladesh Environment Olympiad 2026.",
            link: null,
            linkLabel: null,
            proof: "../Assets/PDF/environment-olympiad-certificate.pdf"
        },
        {
            id: 6,
            title: "Immerse Essay Competition",
            category: "academic",
            icon: "\ud83d\udcdc",
            date: "November 2026",
            dateSort: "2026-11-04",
            tagline: "Merit & scholarship award",
            desc: "I earned a Merit Award with a Scholarship Award in the Immerse Education Essay Competition.",
            link: null,
            linkLabel: null,
            proof: "../Assets/PDF/immerse-essay-certificate.pdf"
        },
        {
            id: 7,
            title: "Commonwealth Writing Competition",
            category: "academic",
            icon: "\u270d\ufe0f",
            date: "2026",
            dateSort: "2026-01-01",
            tagline: "International entry",
            desc: "I registered as a participant in the Commonwealth Writing Competition 2026.",
            link: null,
            linkLabel: null,
            proof: "../Assets/PDF/commonwealth-writing-competition-2026.pdf"
        },
        {
            id: 8,
            title: "Open Science Micro-Credentials",
            category: "academic",
            icon: "\ud83e\udd2d",
            date: "2026",
            dateSort: "2026-06-01",
            tagline: "NASA Open Science \u00b7 Credly",
            desc: "Completed NASA Open Science 101 and Open Science Core Essentials micro-credentials, verified on Credly.",
            link: null,
            linkLabel: null,
            proof: null
        }
    ];

    const CATEGORY_META = {
        all:      { label: "All Achievements", note: "My complete record" },
        academic: { label: "Academic Excellence", note: "My awards & honours" },
        personal: { label: "Personal Milestones", note: "I will add milestones here" },
        projects: { label: "Tech & Projects", note: "My projects & events" },
        impacts:  { label: "Social Impact", note: "I will share impact projects here" }
    };

    let currentFilter = 'all';
    let selectedId = null;

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('.menu-list li').forEach(function (li) {
            li.addEventListener('click', function (event) {
                filterCategory(li.getAttribute('data-cat'), event);
            });
            li.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    filterCategory(li.getAttribute('data-cat'), event);
                }
            });
        });
        renderCards(currentFilter);
    });

    function renderCards(filter) {
        const grid = document.getElementById('cards-grid');
        if (!grid) return;
        grid.innerHTML = '';

        const filteredData = filter === 'all'
            ? achievements
            : achievements.filter(function (item) {
                return item.category === filter;
            });

        if (filteredData.length === 0) {
            grid.innerHTML = '<div class="grid-empty"><div class="grid-empty-icon">\u2b50</div><p>I am still putting this section together and will add entries as my work develops.</p></div>';
            updateSectionTitle(filter);
            return;
        }

        // newest first
        const sorted = filteredData.slice().sort(function (a, b) {
            return (b.dateSort || "").localeCompare(a.dateSort || "");
        });

        const fragment = document.createDocumentFragment();
        sorted.forEach(function (item) {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'card' + (item.id === selectedId ? ' selected' : '');
            card.setAttribute('data-id', item.id);
            card.addEventListener('click', function () {
                showDetails(item.id);
            });
            card.innerHTML =
                '<div class="card-img" aria-hidden="true">' + item.icon + '</div>' +
                '<h4>' + item.title + '</h4>' +
                '<p class="card-date">' + (item.tagline || '') + '</p>' +
                '<p class="card-date card-when">' + item.date + '</p>';
            fragment.appendChild(card);
        });
        grid.appendChild(fragment);

        updateSectionTitle(filter);
    }

    function updateSectionTitle(filter) {
        const titleEl = document.getElementById('section-title');
        if (!titleEl) return;
        const meta = CATEGORY_META[filter];
        titleEl.innerText = meta ? meta.label : 'Achievements';
        const noteEl = document.getElementById('section-note');
        if (noteEl) noteEl.innerText = meta ? meta.note : '';
    }

    function filterCategory(category, event) {
        currentFilter = category;
        const items = document.querySelectorAll('.menu-list li');
        items.forEach(function (li) {
            li.classList.remove('active');
            li.setAttribute('aria-selected', 'false');
        });
        if (event && event.currentTarget) {
            event.currentTarget.classList.add('active');
            event.currentTarget.setAttribute('aria-selected', 'true');
        } else {
            const selected = document.querySelector('.menu-list li[data-cat="' + category + '"]');
            if (selected) {
                selected.classList.add('active');
                selected.setAttribute('aria-selected', 'true');
            }
        }
        renderCards(category);
        hideDetails();
    }

    function showDetails(id) {
        const item = achievements.find(function (a) { return a.id === id; });
        if (!item) return;
        selectedId = id;

        // mark the selected card
        document.querySelectorAll('.card').forEach(function (c) {
            c.classList.toggle('selected', Number(c.getAttribute('data-id')) === id);
        });

        const emptyState = document.getElementById('empty-state');
        const detailsContent = document.getElementById('details-content');
        if (emptyState) emptyState.style.display = 'none';
        if (detailsContent) detailsContent.style.display = 'block';

        const dIcon = document.getElementById('d-icon');
        const dTitle = document.getElementById('d-title');
        const dCategory = document.getElementById('d-category');
        const dDate = document.getElementById('d-date');
        const dTagline = document.getElementById('d-tagline');
        const dDesc = document.getElementById('d-desc');
        const dLink = document.getElementById('d-link');

        if (dIcon) dIcon.innerHTML = '<span class="detail-emoji">' + item.icon + '</span>';
        if (dTitle) dTitle.innerText = item.title;
        if (dCategory) dCategory.innerText = CATEGORY_META[item.category] ? CATEGORY_META[item.category].label.split(' ')[0].toUpperCase() : item.category.toUpperCase();
        if (dDate) dDate.innerText = item.date;
        if (dTagline) dTagline.innerText = item.tagline || '';
        if (dDesc) dDesc.innerText = item.desc;

        if (dLink) {
            const target = item.proof || item.link;
            if (target) {
                dLink.href = target;
                dLink.textContent = item.linkLabel || 'View Proof';
                dLink.style.display = '';
            } else {
                dLink.style.display = 'none';
            }
        }
    }

    function hideDetails() {
        selectedId = null;
        const emptyState = document.getElementById('empty-state');
        const detailsContent = document.getElementById('details-content');
        if (emptyState) emptyState.style.display = 'flex';
        if (detailsContent) detailsContent.style.display = 'none';
    }

    function setSection(section) {
        // navigation state is handled by the page itself; kept for markup compatibility
        const navBtns = document.querySelectorAll('.nav-btn');
        if (!navBtns || navBtns.length === 0) return;
        navBtns.forEach(function (btn) {
            btn.classList.remove('active');
        });
        const map = { home: 'Home', about: 'About', projects: 'Projects', timeline: 'Timeline', contact: 'Contacts' };
        const wanted = map[section];
        navBtns.forEach(function (btn) {
            if (btn.textContent.trim() === wanted) btn.classList.add('active');
        });
    }

    /* expose only what inline handlers need */
    window.filterCategory = filterCategory;
    window.setSection = setSection;
})();
