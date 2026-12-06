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

    function initCarousel() {
        window.scrollCarousel = function(direction) {
            const carousel = document.getElementById('info-carousel');
            if (!carousel) return;
            const scrollAmount = carousel.clientWidth > 800 ? 832 : carousel.clientWidth * 0.85 + 24;
            carousel.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
        };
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

    function init() {
        initScrollReveal();
        initCarousel();
        initMobileMenu();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();