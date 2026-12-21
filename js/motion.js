function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function setupMotion() {
    const reduced = prefersReducedMotion();
    document.documentElement.classList.toggle('motion-ok', !reduced);
    if (reduced) return;

    const reveal = document.querySelectorAll('.project, .skill-row, .experience-card, .about-editorial, .architecture-layout, .contact-methods');
    reveal.forEach((el, index) => {
        el.classList.add('reveal');
        el.style.setProperty('--reveal-delay', `${Math.min(index, 8) * 60}ms`);
        const rect = el.getBoundingClientRect();
        if (rect.top < innerHeight * 0.92) el.classList.add('is-in');
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveal.forEach((el) => {
        if (!el.classList.contains('is-in')) observer.observe(el);
    });
    window.setTimeout(() => reveal.forEach((el) => el.classList.add('is-in')), 1600);

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    document.querySelectorAll('.magnetic').forEach((button) => {
        const onMove = (event) => {
            const rect = button.getBoundingClientRect();
            const x = event.clientX - rect.left - rect.width / 2;
            const y = event.clientY - rect.top - rect.height / 2;
            button.style.transform = `translate(${x * 0.12}px, ${y * 0.16}px)`;
        };
        const reset = () => { button.style.transform = ''; };
        button.addEventListener('pointermove', onMove);
        button.addEventListener('pointerleave', reset);
        button.addEventListener('blur', reset);
    });

    const portrait = document.querySelector('.hero-portrait img');
    if (portrait) {
        window.addEventListener('scroll', () => {
            const offset = Math.min(window.scrollY, 280) * 0.08;
            portrait.style.transform = `translate3d(0, ${offset}px, 0) scale(1.04)`;
        }, { passive: true });
    }
}

window.setupMotion = setupMotion;
window.prefersReducedMotion = prefersReducedMotion;
