# AI onboarding context — Fadi portfolio

Onboarding doc for assistants working on this repo. Prefer this file plus `specs/` over scanning legacy JS. Do not invent facts that are not here or in first-party source.

**Scope of this repository:** a static personal portfolio site only. Laravel, Odoo, React, n8n, and .NET stacks named on project cards are **showcased work**, not source that lives in this repo.

Deeper product specs (keep in sync when the site changes): `specs/README.md`, `specs/architecture.md`, `specs/editing-projects.md`, `specs/i18n.md`, `specs/showcase/`. Agent rule: `.cursor/rules/portfolio-specs.mdc`.

---

## 1. Purpose and main features

Public CV-style site for **Fadi Sameer Botros** — backend software engineer and Odoo developer.

Visitor-facing features:

- Single-page portfolio: hero, projects, architecture, profile, experience, skills, contact, footer.
- Positioning: Laravel/Odoo backends, ERP workflows (inventory, POS, documents), APIs, automation.
- Two project grids: **Odoo ERP** then **Software & automation**.
- Light/dark theme; locales **en / ar (RTL) / de**.
- Clipboard copy for contact fields; Google Maps link for location.
- External links: LinkedIn, GitHub, LinkedIn demo posts for selected cards.
- CV deep links that scroll to a project card.
- Compact project count from non-hidden catalog entries.

There is **no** login, CMS, contact-form backend, database, or first-party API.

---

## 2. Framework, versions, dependencies

| Item | Reality in this repo |
|------|----------------------|
| Runtime | Static HTML/CSS/vanilla JS. No `package.json`, Composer, bundler, or required test framework. |
| Hosting config | `netlify.toml` — `publish = "."` |
| Fonts | Self-hosted Manrope (EN/DE), IBM Plex Sans Arabic (AR), IBM Plex Mono (technical labels) |
| Icons | Local SVG symbols in index.html |
| Node / PHP / Odoo versions | **Not applicable** to the live site. Card tags mention Odoo 19, Laravel, Laravel 12, etc. as project metadata only. |

Serve from site root (root-absolute `/js`, `/styles`, `/assets`). Opening `index.html` as `file://` will not load locale JSON. After editing `components/`, run `node scripts/assemble.js`.

---

## 3. Architecture and directory structure

### Live runtime flow

1. Inline script in assembled `index.html` sets `data-theme`, `color-scheme`, and `lang`/`dir` (FOUC guard). Theme priority: saved preference, then OS, then dark. Language default: `en`.
2. Section markup is already inlined from `components/*.html` by `scripts/assemble.js`. Skip link and `<main id="main">` live in the shell.
3. `new PortfolioApp()`: load locale JSON → apply i18n → bind UI → `renderProjects()` → optional deep-link scroll. No body opacity fade.
4. Language change reloads JSON, re-applies DOM copy, and re-renders project cards.

### Live files (edit these)

```
index.template.html        Shell + @include markers
index.html                 Assembled page; do not edit by hand
components/*.html          Section markup; copy via data-i18n
scripts/assemble.js        Inlines components into index.html
js/i18n/config.js          Locales, cycle, JSON base path
js/i18n/loader.js          window.I18n — load / t / apply
js/projects-catalog.js     PROJECTS_CATALOG structure only
js/projects.js             Card render, gallery, deep links
js/app.js                  PortfolioApp: theme, i18n UI, nav, stats, contact helpers
styles/main.css            Design tokens, layout and components
assets/styles/themes/{light,dark}.css   CSS variables on [data-theme]
assets/fonts/              Self-hosted WOFF2 files
assets/i18n/{en,ar,de}.json             All translated UI + project copy
assets/images/             Profile + project screenshots
netlify.toml               Publish root + /p/:project redirect
specs/                     Product/editing source of truth
```

### Legacy / unused by `index.html`

Do not extend unless migrating: `js/main.js`, `js/translations.js`, `js/utils.js`, `js/config.js`, `assets/scripts/**`, `assets/data/translations/**`, root `script.js`, `style.css`. Those files use ES modules and an older app class.

### Page sections (order)

Hero → Projects (`#odoo-projects` then software grid) → About → Experience → Skills → Contact → Footer.

Nav (`components/navigation.html`): FB wordmark, Home, Projects, Profile, Experience, Skills, Contact, plus one theme toggle and one language select. **No LinkedIn item in the top bar.** LinkedIn stays on the about card and contact. Hero CTAs: Explore my work (`#odoo-projects`) and Get in touch (`#contact`).

---

## 4. Modules, “models”, and data relationships

There are no ORM models, migrations, or database. The closest structures:

### Catalog (`js/projects-catalog.js`)

Global `PROJECTS_CATALOG` array. Each entry:

- `id` — kebab-case; must match `projects.items.{id}` in **all three** locale files.
- `group`: `'odoo'` | `'software'` — `#odooProjectsGrid` vs `#projectsGrid`. Missing group is treated as `'software'`.
- `icon`, optional `image` / `gallery`, `technologies[]` (not translated).
- `links.rows[]` (`href`, `labelKey` → `projects.items.{id}.links.{labelKey}`), `links.github`.
- Flags: `featured`, `wip`, `minor`, `hidden`.
- Array order = display order **within** each group.

Copy (title, period, description, link labels) lives **only** in i18n JSON, never in the catalog.

### Live catalog ids

| id | group | Notes |
|----|-------|--------|
| `odoo-kds` | odoo | Featured; shown first; screenshots `assets/images/projects/odoo/kds/` |
| `odoo-food-wms` | odoo | Featured; screenshots `assets/images/projects/odoo/food-wms/` |
| `visionmate` | software | Featured; LinkedIn video + TEXPO rows; no card image in catalog |
| `wazefni` | software | Featured; LinkedIn video row; no card image in catalog |
| `tawtheeq` | software | **`hidden: true`**. Keep catalog, i18n, images. CV name in specs: ASAS EDMS |
| `smart-expense` | software | Icon fallback; `github: null` |
| `graduation-system` | software | Gallery `assets/images/projects/gs/` |
| `proxmox-alerts` | software | SAMWare automation sample |
| `civil-registry` | software | Site-only; specs say keep even though not on CV |

**Removed, do not re-add:** `maestro`. Unused image `assets/images/projects/maestro.png` may still exist.

Visible project count = `PROJECTS_CATALOG.filter(p => !p.hidden).length` (currently **8** if tawtheeq stays hidden).

### i18n

- Config: `default: 'en'`, `cycle: en → ar → de`, JSON at `/assets/i18n/{lang}.json`.
- HTML: `data-i18n="dot.path"`; `data-i18n-html` when the string contains markup (e.g. education languages, some section leads). Accessibility attributes: `data-i18n-aria-label`, `data-i18n-alt`.
- JS: `I18n.t(path)` or `I18n.data.projects.items[id]`.
- Empty `t()` leaves existing DOM text (fallback copy in HTML is mixed English/Arabic).
- Persistence: `localStorage.language`, `localStorage.theme`. Early `index.html` init must stay aligned with supported values.

Key groups: `nav.*`, `hero.*`, `about.*`, `experience.{asas,freelance,samware,education}.*`, `skills.*`, `projects.*` including `projects.items.{id}.*`, `contact.*`, `footer.*`.

### Showcase stories (this repo has copy/screenshots, not the apps)

Summaries from i18n + `specs/showcase/`:

- **Food WMS** — Odoo 19 Community for food distribution: inventory/purchase/sales, locations, lots.
- **Odoo KDS** — ASAS custom Odoo 19: OWL kitchen display + bus, POS receipts, multi-company loyalty REST with retry.
- **VisionMate** — capstone; Laravel/React/Filament/Stripe/AI; RBAC roles mentioned in EN copy.
- **Wazefni** — university employment platform; Laravel, AI, SMTP, JMeter.
- **Tawtheeq** — hidden EDMS/QR verification showcase (ASAS).
- **Smart Expense / Graduation** — freelance Laravel samples.
- **Proxmox alerts** — n8n bridge Proxmox API → Telegram.
- **Civil registry** — ASP.NET Web Forms + SQL Server CRUD sample.

---

## 5. Runtime notes

See specs/architecture.md for the current layout. Use the original three locales and static stack. Keep Maestro removed, Tawtheeq hidden, LinkedIn off the top bar and CV links stable. Never remove a site project just because it is absent from the CV. The count excludes hidden entries. A hidden flag is not an access control mechanism.

Project filters, dialogs and gallery interactions use delegation in js/projects.js. Keep copy escaped and use the English, Arabic and German fields documented in specs/i18n.md. The dynamic card helpers addProject, removeProject and updateProject change the in-memory catalog only.

Theme priority is saved preference, then the operating system color scheme, then dark. Locale preference persists when browser storage is available. Fonts are self-hosted. Contact actions use mail, telephone, the Clipboard API and Google Maps. No credentials, account system or server-side form are required.

Read README.md for preview and regression checks. Update matching specs whenever changing the site.
