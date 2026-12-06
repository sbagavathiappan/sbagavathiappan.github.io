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

    function initLogo3d() {
        const link = document.querySelector('[data-logo-cube]');
        const cube = link?.querySelector('.logo-cube');
        if (!link || !cube) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let frame = 0;
        const tilt = (event) => {
            const rect = link.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            link.classList.add('is-tilting');
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                cube.style.transform = `rotateX(${(-12 + y * -32).toFixed(2)}deg) rotateY(${(x * 48).toFixed(2)}deg)`;
            });
        };

        const resetTilt = () => {
            link.classList.remove('is-tilting');
            cube.style.transform = '';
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

    function init() {
        initScrollReveal();
        initCarousel();
        initLogo3d();
        initMobileMenu();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();