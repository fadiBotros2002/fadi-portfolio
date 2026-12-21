# Site architecture

Static site: `index.html` already contains the assembled section markup. `components/*.html` remain the editable source. After editing a fragment, run `node scripts/assemble.js`. Locale JSON is still fetched at runtime.

## Live entrypoints (use these)

| Path | Role |
|------|------|
| `index.template.html` | Shell: skip link, SVG sprite, early theme/lang script, `@include` markers |
| `index.html` | Assembled page served to visitors. Do not edit by hand |
| `components/*.html` | Section markup; copy via `data-i18n` / `data-i18n-aria-label` / `data-i18n-alt` |
| `scripts/assemble.js` | Inlines components into `index.html` |
| `js/i18n/config.js` | Locales, cycle, `basePath` |
| `js/i18n/loader.js` | `window.I18n` — load JSON, `t()`, `apply()` (text, aria-label, alt) |
| `js/projects-catalog.js` | `PROJECTS_CATALOG` structure only (no user-facing text) |
| `js/projects.js` | Editorial project render, galleries, case studies, lightbox |
| `js/architecture.js` | Conceptual architecture map |
| `js/motion.js` | Reveals and magnetic buttons; skipped when reduced motion is on |
| `js/app.js` | Theme, language picker, accessible nav, **catalog count**; `renderProjects()` |
| `styles/main.css` | Design tokens, type, motion, layout, responsive sections and dialogs |
| `assets/styles/themes/{light,dark}.css` | Semantic theme tokens |
| `assets/fonts/` | Self-hosted Manrope, IBM Plex Sans Arabic, IBM Plex Mono |
| `assets/i18n/{en,ar,de}.json` | All UI + project copy |
| `netlify.toml` | Deploy |

## Page sections

Hero → Selected projects → Architecture → Profile → Work experience → Skills → Contact → Footer.

The header includes Architecture. LinkedIn stays out of the header. The brand mark is the geometric FB monogram in the header, favicon, and footer.

Local SVG symbols live in the shell. The sticky header uses a single native language picker and theme toggle on all screens. A mobile menu button controls the same navigation links. LinkedIn remains in profile and contact, never in the header.

## Hero and projects

The hero is an asymmetric editorial composition: oversized name, two-line statement, role, remote-work status, catalog count, Damascus clock, and the original professional photograph. The live hero uses a studio-cutout derivative (`fadi-cutout.webp` with PNG fallback) so the portrait sits in the background without a rectangular frame. Original `fadi.png`, `fadi.webp`, and `fadi-fallback.jpg` stay in the repo. There is no CV download. Reduced motion disables animation and smooth scrolling. Decorative hero lines stay on the outer edges and do not cross the type or portrait.

The dynamic non-hidden count appears beside the remote-work status in the hero. English fallback copy is present in the HTML so the first paint is readable before locale JSON arrives. The all view lists Odoo first, then software. Within Odoo, KDS is shown before Food WMS. Featured projects use a large editorial layout with browser-style frames; the rest use a numbered index layout. Filters hide groups without removing cards. Every visible card can open a localized case study. Galleries deduplicate the cover and subsequent images and support thumbnails, swipe, keyboard arrows, and a fullscreen lightbox. Gallery images prefer WebP derivatives and keep the original PNG files. Gallery images use `loading="lazy"`. Dialogs close with Escape, the close button, or the backdrop, and restore focus to the opener.

The architecture section is a conceptual expertise map drawn as an interactive SVG network on desktop and a vertical flow on smaller screens. Node copy lives in `architecture.*` and links only to real catalog projects. Verified project flows cover Odoo KDS, VisionMate, and Proxmox monitoring. A list fallback remains available. It is not a diagram of one deployed platform.

Project links focus #project-{id} at startup and after hash changes, resetting a conflicting filter. Hidden entries have no card. All CSS, JS, font and JSON URLs are root absolute.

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
`index.html` uses root-absolute asset paths.

## Legacy / unused for the live page

Prefer not to extend unless migrating away from `js/app.js`:

- `js/main.js`, `js/translations.js`, `js/utils.js`, `js/config.js`
- `assets/scripts/**`, `assets/data/translations/**`
- Root `script.js`, `style.css` (if unused by `index.html`)

## Runtime flow

1. Early script sets `data-theme`, `color-scheme`, + `lang`/`dir`. Theme priority: `localStorage.theme`, then `prefers-color-scheme`, then dark.
2. Assembled HTML paints immediately. No component `fetch`.
3. `PortfolioApp` → `I18n.load(lang)` → `applyTranslations()` → `renderProjects()` + catalog count.
4. Language change: reload locale JSON, re-apply DOM + re-render projects.

## Design constraints

Identity: semantic tokens, Manrope (EN/DE), IBM Plex Sans Arabic (AR), IBM Plex Mono for technical labels. Dark champagne `#C8B28A` and light bronze `#80643D` are restrained accents. Theme fallback is dark unless a saved preference or OS light preference exists. Support light/dark, en/ar RTL/de. Do not migrate off the static HTML/CSS/vanilla JS stack. No GSAP. Motion uses CSS, IntersectionObserver, and pointer listeners in `js/motion.js`.
