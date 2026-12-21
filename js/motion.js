function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function setupHeroEntrance() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    hero.classList.add('is-ready');
    if (prefersReducedMotion()) {
        hero.classList.add('is-entered');
        return;
    }
    requestAnimationFrame(() => {
        hero.classList.add('is-entered');
    });
}

function setupPointerPortrait() {
    const portrait = document.querySelector('.hero-portrait');
    const image = portrait?.querySelector('img');
    if (!portrait || !image) return;
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;

    let frame = 0;
    const onMove = (event) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            const rect = portrait.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            image.style.transform = `translate3d(${x * 10}px, ${y * 8}px, 0) scale(1.03)`;
            frame = 0;
        });
    };
    const reset = () => { image.style.transform = ''; };
    portrait.addEventListener('pointermove', onMove);
    portrait.addEventListener('pointerleave', reset);
}

function setupTimelineProgress() {
    const cards = document.querySelectorAll('.experience-card');
    if (!cards.length) return;
    if (prefersReducedMotion()) {
        cards.forEach(card => card.classList.add('is-passed'));
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('is-passed');
        });
    }, { threshold: 0.35 });
    cards.forEach(card => observer.observe(card));
}

function setupMotion() {
    const reduced = prefersReducedMotion();
    document.documentElement.classList.toggle('motion-ok', !reduced);
    setupHeroEntrance();
    setupPointerPortrait();
    setupTimelineProgress();
    if (reduced) return;

    const reveal = document.querySelectorAll('.project, .skill-row, .experience-card, .about-editorial, .architecture-layout, .contact-methods, .footer-grid, .section-lead');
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
}

window.setupMotion = setupMotion;
window.prefersReducedMotion = prefersReducedMotion;
