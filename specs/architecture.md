# Site architecture

Static shell: `index.html` loads HTML fragments **in parallel** (`Promise.all`) into placeholders, then JS applies i18n and renders projects.

## Live entrypoints (use these)

| Path | Role |
|------|------|
| `index.html` | Shell: skip link, `<main id="main">`, mounts `#navigation`, `#hero`, … `#footer`; early theme/lang FOUC script |
| `components/*.html` | Section markup; copy via `data-i18n` / `data-i18n-aria-label` / `data-i18n-alt` |
| `js/i18n/config.js` | Locales, cycle, `basePath` |
| `js/i18n/loader.js` | `window.I18n` — load JSON, `t()`, `apply()` (text, aria-label, alt) |
| `js/projects-catalog.js` | `PROJECTS_CATALOG` structure only (no user-facing text) |
| `js/projects.js` | Renders into `#odooProjectsGrid` + `#projectsGrid` by `group` |
| `js/app.js` | Theme, language picker, accessible nav, **catalog count**; `renderProjects()` |
| `styles/main.css` | Design tokens, layout, responsive sections and dialogs |
| `assets/styles/themes/{light,dark}.css` | Semantic theme tokens |
| `assets/i18n/{en,ar,de}.json` | All UI + project copy |
| `netlify.toml` | Deploy |

## Page sections

Hero → Selected projects → Profile → Work experience → Skills → Contact → Footer.

The shell replaces mounts with fragments to avoid duplicate IDs. Local SVG symbols live in the shell. The sticky header uses a single native language picker and theme toggle on all screens. A mobile menu button controls the same navigation links. LinkedIn remains in profile and contact, never in the header.

## Hero and projects

The hero combines a remote-work status, name, role, summary, two actions (#odoo-projects and #contact), technical focus and the original WebP portrait with PNG fallback. The clock uses Asia/Damascus. Reduced motion disables animation and smooth scrolling.

The dynamic non-hidden count appears beside the remote-work status in the hero. The all view lists Odoo first, then software. Filters hide groups without removing cards. Featured cards open localized case studies. Galleries deduplicate the cover and subsequent images and support thumbnails, swipe, keyboard arrows and full resolution links. The dialog closes with Escape, its close button or the backdrop.

Project links focus #project-{id} at startup and after hash changes, resetting a conflicting filter. Hidden entries have no card. All component, JSON, CSS and JS URLs are root absolute.

### CV deep links (use these)

Preferred path (Netlify 302 → `/?project=…`; do not use 200 rewrite without root-absolute assets):

| Project | URL |
|---------|-----|
| Food WMS | `/p/odoo-food-wms` |
| Odoo KDS | `/p/odoo-kds` |
| VisionMate | `/p/visionmate` |
| Wazefni | `/p/wazefni` |
| Tawtheeq (hidden) | `/p/tawtheeq` — rewrite exists; card not rendered until unhidden |
| Smart Expense | `/p/smart-expense` |
| Graduation | `/p/graduation-system` |
| Proxmox alerts | `/p/proxmox-alerts` |
| Civil registry | `/p/civil-registry` |
| All Odoo section | `/#odoo-projects` |

Direct (no redirect): `/?project=odoo-food-wms`  
`index.html` uses root-absolute `/js`, `/styles`, `/components`.

## Legacy / unused for the live page

Prefer not to extend unless migrating away from `js/app.js`:

- `js/main.js`, `js/translations.js`, `js/utils.js`, `js/config.js`
- `assets/scripts/**`, `assets/data/translations/**`
- Root `script.js`, `style.css` (if unused by `index.html`)

## Runtime flow

1. Early script sets `data-theme`, `color-scheme`, + `lang`/`dir` from `localStorage`.
2. Component HTML fetched **in parallel** (`Promise.all`) into placeholders.
3. `PortfolioApp` → `I18n.load(lang)` → `applyTranslations()` → `renderProjects()` + catalog count.
4. Language change: reload locale JSON, re-apply DOM + re-render projects.

## Design constraints

Visual identity: Linear/Vercel-inspired, semantic tokens, Inter (EN/DE), IBM Plex Sans Arabic (AR), JetBrains Mono for technical labels. Light remains the default unless `localStorage.theme` is set. Support light/dark, en/ar RTL/de. Do not migrate off the static HTML/CSS/vanilla JS stack.
