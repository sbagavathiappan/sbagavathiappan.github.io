// Main JavaScript - Scroll Reveal, Carousel, Mobile Nav
(function() {
    'use strict';

    function initScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) entry.target.classList.add('active');
            });
        }, { threshold: 0.12 });

        document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    }

    function scrollCarousel(direction) {
        const carousel = document.getElementById('info-carousel');
        if (!carousel) return;
        const scrollAmount = carousel.clientWidth > 800 ? 832 : carousel.clientWidth * 0.85 + 24;
        carousel.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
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

        menuBtn.addEventListener('click', () => {
            const open = navLinks.classList.toggle('nav-mobile-open');
            navLinks.classList.toggle('hidden', !open);
            menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            menuBtn.innerHTML = open
                ? '<i class="fas fa-times text-lg" aria-hidden="true"></i>'
                : '<i class="fas fa-bars text-lg" aria-hidden="true"></i>';
        });
    }

    function initActionDelegation() {
        document.addEventListener('click', (event) => {
            const trigger = event.target.closest('[data-action="carousel"]');
            if (!trigger) return;
            const direction = trigger.getAttribute('data-direction');
            if (direction === 'left' || direction === 'right') {
                scrollCarousel(direction);
            }
        });
    }

    function init() {
        initScrollReveal();
        initLogo3d();
        initMobileMenu();
        initActionDelegation();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();