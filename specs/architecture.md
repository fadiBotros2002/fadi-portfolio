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
| `js/app.js` | Theme, language picker, accessible nav, **hero catalog count**; `renderProjects()` |
| `styles/main.css` | Design tokens, layout, Phase 1 nav/hero, remaining-section token remap |
| `assets/styles/themes/{light,dark}.css` | Semantic theme tokens |
| `assets/i18n/{en,ar,de}.json` | All UI + project copy |
| `netlify.toml` | Deploy |

## Page sections (current order — Phase 1)

Full V2 restructuring (Featured Projects, Career Timeline, More Projects) is **not** implemented yet.

1. **Hero** — greeting, name, role, headline, description, integrated portrait, technical identity line, compact catalog count; **two CTAs** (Explore my work → `#odoo-projects`, Get in touch → `#contact`)
2. **About** — summary + glance card (LinkedIn / GitHub)
3. **Experience** — ASAS → Freelance → SAMWare → education strip
4. **Skills** — Backend/APIs, ERP & automation (Odoo), Frontend, DBs, DevOps, Testing, Tools
5. **Projects** — two groups: Odoo ERP (`#odoo-projects`) then Software & automation
6. **Contact** / **Footer**

Navigation sits outside `<main>`.

## Navigation

`components/navigation.html`: wordmark **FB** + Fadi Botros; Home, Profile, Experience, Skills, Projects, Contact.  
One theme toggle and one language `<select>` live in the header on all breakpoints. The select uses the native control so English, Arabic, and German labels stay readable. The mobile panel contains links only.  
Hamburger is a `<button>` with `aria-expanded` / `aria-controls`.  
**No LinkedIn item in the top bar** — LinkedIn stays on the about card and contact only (not in the hero CTA row).

## Hero

- Copy keys: `hero.kicker`, `hero.name`, `hero.title`, `hero.subtitle`, `hero.description`, `hero.viewProjects`, `hero.contactMe`
- Portrait: `assets/images/fadi.webp` with `fadi.png` fallback. Keep the original PNG. Desktop caption repeats name + role.
- Identity line (hardcoded except Automation): Laravel, Odoo, REST APIs, `hero.identityAutomation`
- Component and locale fetches use `cache: 'no-store'`. CSS/JS URLs include a version query so updated assets are not served from a stale browser cache.
- Mobile hero CTAs keep a 48px min-height and stack full-width; heading sizes use `clamp()`. Header language, theme, and menu controls keep 44px touch targets.
- No typewriter, floating icons, count-up, or scroll parallax

## Hero stats

| Stat | Source |
|------|--------|
| Project count | **Dynamic** — compact `data-stat="catalog-count"`; `setupCatalogCount()` in `js/app.js` writes the non-hidden catalog length immediately |

Do not add weak static stats (years, graduation year) to the hero.

## Projects UI

- Markup: `components/projects.html` — `#odooProjectsGrid` + `#projectsGrid`
- Primary CTA in hero: `#odoo-projects`
- Images: if `img` fails → hidden + icon fallback (`project-icon--visible`)
- Each card: `id="project-{catalog-id}"` (e.g. `#project-odoo-food-wms`)
- Deep link: `#project-{id}` — `openDeepLinkedProject()` retries until the card exists (`history.scrollRestoration = 'manual'`). Live JS still has no dedicated `hashchange` listener after first paint.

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
`index.html` uses `<base href="/">` + root-absolute `/js`, `/styles`, `/components`.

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

Phase 1 visual identity: Linear/Vercel-inspired, semantic tokens, Inter (EN/DE), IBM Plex Sans Arabic (AR), JetBrains Mono for technical labels. Light remains the default unless `localStorage.theme` is set. Support light/dark, en/ar RTL/de. Do not migrate off the static HTML/CSS/vanilla JS stack. Remaining sections keep their current structure until later phases; they consume the semantic token remap so dark mode stays readable.
