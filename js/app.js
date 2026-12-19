const CONFIG = {
    DEFAULT_THEME: 'light',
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

        const storedTheme = localStorage.getItem('theme');
        const currentTheme = storedTheme === 'dark' || storedTheme === 'light'
            ? storedTheme
            : CONFIG.DEFAULT_THEME;
        this.setTheme(currentTheme);

        const deepLink = typeof getDeepLinkedProjectId === 'function' && getDeepLinkedProjectId();
        if (deepLink) {
            try {
                if ('scrollRestoration' in history) {
                    history.scrollRestoration = 'manual';
                }
            } catch (e) {
                /* ignore */
            }
        }

        this.applyTranslations();
        this.setupEventListeners();
        this.setupCatalogCount();
        this.setupContactActions();

        if (typeof renderProjects === 'function') {
            renderProjects();
        }

        if (typeof openDeepLinkedProject === 'function') {
            await new Promise((r) => window.setTimeout(r, 50));
            openDeepLinkedProject();
        }
    }

    applyTranslations() {
        document.documentElement.lang = window.I18n.lang;
        document.documentElement.dir = window.I18n.getDir(window.I18n.lang);
        window.I18n.apply();
        this.syncChromeLabels();
    }

    setupEventListeners() {
        this.setupMobileNav();
        this.setupSmoothScrolling();
        this.setupActiveNavigation();
        this.setupThemeToggle();
        this.setupLanguagePicker();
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

    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', (event) => {
                const target = anchor.getAttribute('href');
                if (!target || target === '#') return;
                const element = document.querySelector(target);
                if (!element) return;
                event.preventDefault();
                this.smoothScroll(target);
            });
        });
    }

    setupActiveNavigation() {
        const sections = document.querySelectorAll('main section[id]');
        const navLinks = document.querySelectorAll('.nav-link');

        const update = () => {
            let current = '';
            sections.forEach((section) => {
                const sectionTop = section.offsetTop;
                if (window.pageYOffset >= sectionTop - 120) {
                    current = section.getAttribute('id');
                }
            });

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

        document.querySelectorAll('.stat-number[data-stat="catalog-count"]').forEach((stat) => {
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
                this.syncLanguageSelects(lang);
            });
        });
    }

    syncLanguageSelects(lang) {
        document.querySelectorAll('.language-select').forEach((select) => {
            if (select.value !== lang) {
                select.value = lang;
            }
        });
    }

    getCurrentLanguage() {
        return localStorage.getItem('language') || window.I18N_CONFIG.default;
    }

    async setLanguage(lang) {
        await window.I18n.load(lang);
        localStorage.setItem('language', lang);
        this.syncLanguageSelects(lang);
        this.applyTranslations();
        if (typeof renderProjects === 'function') {
            renderProjects();
        }
    }

    getCurrentTheme() {
        return document.documentElement.getAttribute('data-theme')
            || localStorage.getItem('theme')
            || CONFIG.DEFAULT_THEME;
    }

    setTheme(theme) {
        const next = theme === 'dark' ? 'dark' : 'light';
        localStorage.setItem('theme', next);
        document.documentElement.setAttribute('data-theme', next);
        document.documentElement.style.colorScheme = next;
        this.updateThemeToggle(next);
        this.syncMetaThemeColor(next);
    }

    updateThemeToggle(theme) {
        document.querySelectorAll('.theme-toggle i').forEach((icon) => {
            icon.className = theme === 'dark' ? 'fas fa-sun theme-icon' : 'fas fa-moon theme-icon';
        });
        this.syncChromeLabels();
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
        meta.setAttribute('content', theme === 'dark' ? '#090e17' : '#f4f7fb');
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

    smoothScroll(target) {
        const element = document.querySelector(target);
        if (!element) return;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        element.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start'
        });
    }

    setupContactActions() {
        window.copyToClipboard = (text) => {
            const copied = window.I18n.t('contact.copied') || 'Copied to clipboard';
            const failed = window.I18n.t('contact.copyFailed') || 'Copy failed — please copy manually';
            navigator.clipboard.writeText(text).then(() => {
                this.showNotification(copied, 'success');
            }).catch(() => {
                this.showNotification(failed, 'error');
            });
        };

        window.openMap = () => {
            window.open('https://maps.google.com/?q=Damascus,Syria', '_blank', 'noopener,noreferrer');
        };
    }
}

window.PortfolioApp = PortfolioApp;
