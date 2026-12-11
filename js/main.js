// Main JavaScript - Scroll Reveal, Themes, Blueprints, Milestone Filter, Mobile Nav
(function() {
    'use strict';

    const THEME_STORAGE_KEY = 'sb-portfolio-theme';
    const THEME_LABELS = {
        default: 'Default',
        bento: 'Bento Grid',
        terminal: 'Terminal',
        brutalist: 'Brutalist',
        spatial: 'Spatial',
        analog: 'Analog',
    };

    function initScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) entry.target.classList.add('active');
            });
        }, { threshold: 0.12 });

        document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    }

    function initLogo3d() {
        const link = document.querySelector('[data-logo-tilt]');
        const badge = link?.querySelector('.logo-mark-badge');
        if (!link || !badge) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let frame = 0;
        const tilt = (event) => {
            const rect = badge.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            link.classList.add('is-tilting');
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const rotateX = 10 + y * -22;
                const rotateY = -14 + x * 28;
                badge.style.transform = `perspective(500px) rotateX(${rotateX.toFixed(1)}deg) rotateY(${rotateY.toFixed(1)}deg)`;
            });
        };

        const resetTilt = () => {
            link.classList.remove('is-tilting');
            badge.style.transform = '';
            cancelAnimationFrame(frame);
        };

        link.addEventListener('mousemove', tilt);
        link.addEventListener('mouseleave', resetTilt);
    }

    function initMobileMenu() {
        const menuBtn = document.querySelector('[data-nav-toggle]');
        const navLinks = document.getElementById('nav-links');
        if (!menuBtn || !navLinks) return;

        const setOpen = (open) => {
            navLinks.classList.toggle('nav-mobile-open', open);
            navLinks.classList.toggle('hidden', !open);
            menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            menuBtn.innerHTML = open
                ? '<i class="fas fa-times text-lg" aria-hidden="true"></i>'
                : '<i class="fas fa-bars text-lg" aria-hidden="true"></i>';
        };

        menuBtn.addEventListener('click', () => {
            const open = !navLinks.classList.contains('nav-mobile-open');
            setOpen(open);
        });

        navLinks.querySelectorAll('a').forEach((anchor) => {
            anchor.addEventListener('click', () => {
                if (navLinks.classList.contains('nav-mobile-open')) {
                    setOpen(false);
                }
            });
        });
    }

    function initMilestoneFilter() {
        const filterBtns = Array.from(document.querySelectorAll('[data-milestone-filter]'));
        const cards = Array.from(document.querySelectorAll('.milestone-card[data-domains]'));
        const statusEl = document.getElementById('milestone-filter-status');
        if (filterBtns.length === 0 || cards.length === 0) return;

        const applyFilter = (domain) => {
            let visibleCount = 0;
            cards.forEach((card) => {
                const domains = (card.getAttribute('data-domains') || '').split(/\s+/);
                const matches = domain === 'all' || domains.includes(domain);
                card.classList.toggle('is-filtered-out', !matches);
                if (matches) visibleCount += 1;
            });

            filterBtns.forEach((btn) => {
                const active = btn.getAttribute('data-milestone-filter') === domain;
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
                btn.classList.toggle('is-active', active);
            });

            if (statusEl) {
                statusEl.textContent = domain === 'all'
                    ? `Showing all ${visibleCount} career milestones`
                    : `Showing ${visibleCount} of ${cards.length} milestones`;
            }
        };

        filterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const domain = btn.getAttribute('data-milestone-filter') || 'all';
                applyFilter(domain);
            });
        });
    }

    function initBlueprints() {
        const root = document.getElementById('blueprint-showcase');
        if (!root) return;

        const tabs = Array.from(root.querySelectorAll('[data-blueprint-tab]'));
        const panels = Array.from(root.querySelectorAll('[data-blueprint-panel]'));
        if (tabs.length === 0 || panels.length === 0) return;

        let activeIndex = 0;

        const selectNode = (panel, nodeBtn) => {
            const nodes = panel.querySelectorAll('[data-blueprint-node]');
            nodes.forEach((n) => {
                const selected = n === nodeBtn;
                n.classList.toggle('is-selected', selected);
                n.setAttribute('aria-pressed', selected ? 'true' : 'false');
            });

            const titleEl = panel.querySelector('[data-inspector-title]');
            const descEl = panel.querySelector('[data-inspector-desc]');
            const askBtn = panel.querySelector('[data-inspector-ask]');

            const title = nodeBtn.getAttribute('data-node-title') || '';
            const desc = nodeBtn.getAttribute('data-node-desc') || '';
            const prompt = nodeBtn.getAttribute('data-node-prompt') || '';

            if (titleEl) titleEl.textContent = title;
            if (descEl) descEl.textContent = desc;
            if (askBtn && prompt) {
                askBtn.setAttribute('data-chat-prompt', prompt);
            }
        };

        const showPanel = (index) => {
            activeIndex = (index + panels.length) % panels.length;
            tabs.forEach((tab, i) => {
                const active = i === activeIndex;
                tab.classList.toggle('is-active', active);
                tab.setAttribute('aria-selected', active ? 'true' : 'false');
                tab.setAttribute('tabindex', active ? '0' : '-1');
            });
            panels.forEach((panel, i) => {
                const active = i === activeIndex;
                panel.classList.toggle('hidden', !active);
                panel.setAttribute('aria-hidden', active ? 'false' : 'true');
            });
        };

        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => showPanel(index));
            tab.addEventListener('keydown', (event) => {
                if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    const next = (index + 1) % tabs.length;
                    showPanel(next);
                    tabs[next].focus();
                } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    const prev = (index - 1 + tabs.length) % tabs.length;
                    showPanel(prev);
                    tabs[prev].focus();
                }
            });
        });

        root.querySelectorAll('[data-blueprint-nav]').forEach((navBtn) => {
            navBtn.addEventListener('click', () => {
                const dir = navBtn.getAttribute('data-blueprint-nav');
                showPanel(dir === 'prev' ? activeIndex - 1 : activeIndex + 1);
            });
        });

        panels.forEach((panel) => {
            panel.querySelectorAll('[data-blueprint-node]').forEach((nodeBtn) => {
                nodeBtn.addEventListener('click', () => selectNode(panel, nodeBtn));
            });
            const firstNode = panel.querySelector('[data-blueprint-node]');
            if (firstNode) selectNode(panel, firstNode);
        });

        showPanel(0);
    }

    function initThemeSwitcher() {
        const root = document.querySelector('[data-theme-switcher]');
        const toggleBtn = root?.querySelector('[data-theme-toggle]');
        const menu = root?.querySelector('#theme-menu');
        const labelEl = root?.querySelector('[data-theme-current-label]');
        const options = Array.from(root?.querySelectorAll('[data-theme-option]') || []);
        if (!root || !toggleBtn || !menu || options.length === 0) return;

        const applyTheme = (themeName, persist = true) => {
            const safeTheme = Object.prototype.hasOwnProperty.call(THEME_LABELS, themeName)
                ? themeName
                : 'default';
            if (safeTheme === 'default') {
                document.documentElement.removeAttribute('data-theme');
            } else {
                document.documentElement.setAttribute('data-theme', safeTheme);
            }
            if (labelEl) {
                labelEl.textContent = THEME_LABELS[safeTheme];
            }
            options.forEach((opt) => {
                const active = opt.getAttribute('data-theme-option') === safeTheme;
                opt.classList.toggle('is-active', active);
                opt.setAttribute('aria-checked', active ? 'true' : 'false');
            });
            if (persist) {
                try {
                    localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
                } catch {
                    /* ignore storage restrictions */
                }
            }
        };

        const setMenuOpen = (open) => {
            menu.classList.toggle('hidden', !open);
            toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        };

        toggleBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = menu.classList.contains('hidden');
            setMenuOpen(isOpen);
            if (isOpen) {
                const activeOpt = options.find((opt) => opt.classList.contains('is-active')) || options[0];
                activeOpt?.focus();
            }
        });

        options.forEach((opt, idx) => {
            opt.addEventListener('click', () => {
                const chosen = opt.getAttribute('data-theme-option') || 'default';
                applyTheme(chosen, true);
                setMenuOpen(false);
                toggleBtn.focus();
            });
            opt.addEventListener('keydown', (event) => {
                if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    options[(idx + 1) % options.length].focus();
                } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    options[(idx - 1 + options.length) % options.length].focus();
                } else if (event.key === 'Escape') {
                    event.preventDefault();
                    setMenuOpen(false);
                    toggleBtn.focus();
                }
            });
        });

        document.addEventListener('click', (event) => {
            if (!menu.classList.contains('hidden') && !root.contains(event.target)) {
                setMenuOpen(false);
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !menu.classList.contains('hidden')) {
                setMenuOpen(false);
                toggleBtn.focus();
            }
        });

        const initial = document.documentElement.getAttribute('data-theme') || 'default';
        applyTheme(initial, false);
    }

    function init() {
        initScrollReveal();
        initLogo3d();
        initMobileMenu();
        initMilestoneFilter();
        initBlueprints();
        initThemeSwitcher();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();