const CONFIG = {
    DEFAULT_THEME: 'dark',
    COLORS: {
        success: '#047857',
        error: '#b91c1c',
        info: '#0369a1'
    },
    ANIMATIONS: {
        fast: '0.15s',
        normal: '0.22s'
    }
};

class PortfolioApp {
    constructor() {
        this.ready = this.init();
    }

    async init() {
        const currentLang = this.getCurrentLanguage();
        await window.I18n.load(currentLang);

        this.applyTheme(this.resolveTheme(), false);
        this.watchSystemTheme();
        this.applyTranslations();
        renderProjects();
        this.setupEventListeners();
        this.setupContactActions();
        setupProjects();
        if (typeof setupArchitecture === 'function') setupArchitecture();
        if (typeof setupMotion === 'function') setupMotion();
        const clock = document.querySelector('.hero-portrait time');
        const tick = () => {
            if (!clock) return;
            clock.textContent = new Intl.DateTimeFormat(I18n.lang, {
                timeZone: 'Asia/Damascus', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
            }).format(new Date());
        };
        tick();
        setInterval(tick, 1000 * 15);
        document.addEventListener('languagechange', tick);
        const navigate = () => {
            if (location.hash && !location.hash.startsWith('#project-')) {
                document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: 'instant'});
            } else openDeepLinkedProject();
        };
        window.addEventListener('hashchange', () => {
            if (location.hash.startsWith('#project-')) openDeepLinkedProject();
        });
        navigate();
        const initialHash = location.hash;
        const initialY = scrollY;
        await document.fonts.ready;
        if (initialHash === location.hash && Math.abs(scrollY - initialY) < 2) navigate();
    }

    applyTranslations() {
        document.documentElement.lang = window.I18n.lang;
        document.documentElement.dir = window.I18n.getDir(window.I18n.lang);
        window.I18n.apply();
        this.syncChromeLabels();
    }

    setupEventListeners() {
        this.setupMobileNav();
        document.addEventListener('click', event => {
            if (this.isMobileNavOpen() && !event.target.closest('.nav-toggle')) this.setMobileNavOpen(false);
            if (event.target.closest('a[href="#odoo-projects"]')) filterProjects('all');
        });
        this.setupActiveNavigation();
        this.setupThemeToggle();
        this.setupLanguagePicker();
        this.setupHeaderState();
    }

    setupHeaderState() {
        const header = document.querySelector('.site-header');
        if (!header) return;
        const update = () => {
            header.classList.toggle('is-scrolled', scrollY > 12);
            header.classList.toggle('is-compact', scrollY > 48);
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
    }

    setupMobileNav() {
        this.navToggle = document.querySelector('.nav-toggle');
        this.navPanel = document.querySelector('.nav-panel');
        if (!this.navToggle || !this.navPanel) return;

        this.navToggle.addEventListener('click', () => {
            this.setMobileNavOpen(!this.isMobileNavOpen());
        });

        this.navPanel.querySelectorAll('.nav-link').forEach((link) => {
            link.addEventListener('click', () => this.setMobileNavOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && this.isMobileNavOpen()) {
                this.setMobileNavOpen(false);
                this.navToggle.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 992) {
                this.setMobileNavOpen(false);
            }
        });
    }

    isMobileNavOpen() {
        return Boolean(this.navToggle && this.navToggle.getAttribute('aria-expanded') === 'true');
    }

    setMobileNavOpen(open) {
        if (!this.navToggle || !this.navPanel) return;
        this.navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        this.navPanel.classList.toggle('is-open', open);
        document.body.classList.toggle('nav-open', open);
        this.syncChromeLabels();
        if (open) {
            const firstLink = this.navPanel.querySelector('.nav-link');
            if (firstLink) firstLink.focus();
        }
    }

    setupActiveNavigation() {
        const sections = document.querySelectorAll('main section[id]');
        const navLinks = document.querySelectorAll('.nav-link');

        const update = () => {
            let current = '';
            sections.forEach((section) => {
                const sectionTop = section.getBoundingClientRect().top + scrollY;
                if (window.pageYOffset >= sectionTop - 120) {
                    current = section.getAttribute('id');
                }
            });

            if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = 'contact';
            navLinks.forEach((link) => {
                const href = link.getAttribute('href') || '';
                const isActive = href.slice(1) === current;
                link.classList.toggle('active', isActive);
                if (isActive) {
                    link.setAttribute('aria-current', 'page');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        };

        update();
        window.addEventListener('scroll', update, { passive: true });
    }

    setupCatalogCount() {
        const catalogCount =
            typeof PROJECTS_CATALOG !== 'undefined'
                ? PROJECTS_CATALOG.filter((p) => !p.hidden).length
                : 0;

        document.querySelectorAll('[data-stat="catalog-count"]').forEach((stat) => {
            stat.textContent = String(catalogCount);
            stat.setAttribute('data-target', String(catalogCount));
        });
    }

    setupThemeToggle() {
        document.querySelectorAll('.theme-toggle').forEach((themeToggle) => {
            themeToggle.addEventListener('click', () => {
                const currentTheme = this.getCurrentTheme();
                this.setTheme(currentTheme === 'light' ? 'dark' : 'light');
            });
        });
    }

    setupLanguagePicker() {
        this.syncLanguageSelects(this.getCurrentLanguage());

        document.querySelectorAll('.language-select').forEach((select) => {
            select.addEventListener('change', async (event) => {
                const lang = event.target.value;
                await this.setLanguage(lang);
            });
        });
    }

    syncLanguageSelects(lang) {
        document.querySelector('.locale-code').textContent = lang.toUpperCase();
        document.querySelectorAll('.language-select').forEach((select) => {
            if (select.value !== lang) {
                select.value = lang;
            }
        });
    }

    getCurrentLanguage() {
        return document.documentElement.lang;
    }

    async setLanguage(lang) {
        const picker = document.querySelector('.language-select');
        picker.disabled = true;
        try {
            await window.I18n.load(lang);
        } finally {
            picker.disabled = false;
            this.syncLanguageSelects(I18n.lang);
        }
        try { localStorage.setItem('language', lang); } catch {}
        document.dispatchEvent(new Event('languagechange'));
        this.applyTranslations();
        document.querySelector('#study')?.close();
        document.querySelector('#lightbox')?.close();
        if (typeof renderProjects === 'function') {
            renderProjects();
        }
        if (typeof renderArchitecture === 'function') {
            const active = document.querySelector('[data-arch][aria-pressed="true"]');
            renderArchitecture(active?.dataset.arch);
        }
    }

    getCurrentTheme() {
        return document.documentElement.getAttribute('data-theme') || CONFIG.DEFAULT_THEME;
    }

    resolveTheme() {
        try {
            const stored = localStorage.getItem('theme');
            if (stored === 'light' || stored === 'dark') return stored;
        } catch {}
        if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light';
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
        return CONFIG.DEFAULT_THEME;
    }

    watchSystemTheme() {
        const media = window.matchMedia('(prefers-color-scheme: light)');
        const onChange = () => {
            try {
                const stored = localStorage.getItem('theme');
                if (stored === 'light' || stored === 'dark') return;
            } catch {}
            this.applyTheme(this.resolveTheme(), false);
        };
        if (media.addEventListener) media.addEventListener('change', onChange);
        else if (media.addListener) media.addListener(onChange);
    }

    setTheme(theme) {
        this.applyTheme(theme, true);
    }

    applyTheme(theme, persist) {
        const next = theme === 'light' ? 'light' : 'dark';
        if (persist) {
            try { localStorage.setItem('theme', next); } catch {}
        }
        document.documentElement.setAttribute('data-theme', next);
        document.documentElement.style.colorScheme = next;
        this.syncChromeLabels();
        this.syncMetaThemeColor(next);
    }

    syncChromeLabels() {
        if (!window.I18n || !window.I18n.data) return;
        const theme = this.getCurrentTheme();
        const themeKey = theme === 'dark' ? 'a11y.themeToLight' : 'a11y.themeToDark';
        document.querySelectorAll('.theme-toggle').forEach((button) => {
            button.setAttribute('aria-label', window.I18n.t(themeKey));
            button.setAttribute('data-i18n-aria-label', themeKey);
        });

        if (this.navToggle) {
            const menuKey = this.isMobileNavOpen() ? 'a11y.menuClose' : 'a11y.menuOpen';
            this.navToggle.setAttribute('aria-label', window.I18n.t(menuKey));
            this.navToggle.setAttribute('data-i18n-aria-label', menuKey);
        }
    }

    syncMetaThemeColor(theme) {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) return;
        meta.setAttribute('content', theme === 'dark' ? '#08090B' : '#F8F8F5');
    }

    showNotification(message, type = 'info') {
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.setAttribute('role', 'status');
        notification.textContent = message;

        const isRtl = document.documentElement.dir === 'rtl';
        notification.style.cssText = `
            position: fixed;
            top: 5.5rem;
            inset-inline-${isRtl ? 'start' : 'end'}: 1.25rem;
            padding: 0.85rem 1rem;
            border-radius: 0.5rem;
            color: #f8fafc;
            font-weight: 600;
            z-index: 10000;
            max-width: 18rem;
            border: 1px solid rgba(255, 255, 255, 0.12);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
        `;

        switch (type) {
            case 'success':
                notification.style.background = CONFIG.COLORS.success;
                break;
            case 'error':
                notification.style.background = CONFIG.COLORS.error;
                break;
            default:
                notification.style.background = CONFIG.COLORS.info;
        }

        document.body.appendChild(notification);

        window.setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 4000);
    }

    setupContactActions() {
        window.copyToClipboard = async (text) => {
            const copied = window.I18n.t('contact.copied') || 'Copied to clipboard';
            const failed = window.I18n.t('contact.copyFailed') || 'Copy failed — please copy manually';
            try {
                await navigator.clipboard.writeText(text);
                this.showNotification(copied, 'success');
            } catch {
                this.showNotification(failed, 'error');
            }
            document.querySelectorAll('[data-copy]').forEach(button => {
                if (button.dataset.copy === text) {
                    button.classList.add('is-copied');
                    window.setTimeout(() => button.classList.remove('is-copied'), 1600);
                }
            });
        };
        window.openMap = () => {
            window.open('https://maps.google.com/?q=Damascus,Syria', '_blank', 'noopener,noreferrer');
        };
        document.querySelector('#contact')?.addEventListener('click', (event) => {
            const copyButton = event.target.closest('[data-copy]');
            if (copyButton) {
                copyToClipboard(copyButton.dataset.copy);
                return;
            }
            if (event.target.closest('[data-map]')) openMap();
        });
        document.querySelector('.back-to-top')?.addEventListener('click', (event) => {
            event.preventDefault();
            document.getElementById('home')?.scrollIntoView({
                behavior: prefersReducedMotion() ? 'instant' : 'smooth'
            });
        });
    }
}

window.PortfolioApp = PortfolioApp;
