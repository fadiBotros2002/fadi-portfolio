# AI onboarding context — Fadi portfolio

Onboarding doc for assistants working on this repo. Prefer this file plus `specs/` over scanning legacy JS. Do not invent facts that are not here or in first-party source.

**Scope of this repository:** a static personal portfolio site only. Laravel, Odoo, React, n8n, and .NET stacks named on project cards are **showcased work**, not source that lives in this repo.

Deeper product specs (keep in sync when the site changes): `specs/README.md`, `specs/architecture.md`, `specs/editing-projects.md`, `specs/i18n.md`, `specs/showcase/`. Agent rule: `.cursor/rules/portfolio-specs.mdc`.

---

## 1. Purpose and main features

Public CV-style site for **Fadi Sameer Botros** — backend software engineer and Odoo developer.

Visitor-facing features:

- Single-page portfolio: hero, profile, experience, skills, projects, contact, footer.
- Positioning: Laravel/Odoo backends, ERP workflows (inventory, POS, documents), APIs, automation.
- Two project grids: **Odoo ERP** then **Software & automation**.
- Light/dark theme; locales **en / ar (RTL) / de**.
- Clipboard copy for contact fields; Google Maps link for location.
- External links: LinkedIn, GitHub, LinkedIn demo posts for selected cards.
- CV deep links that scroll to a project card.
- Compact hero project count from non-hidden catalog entries.

There is **no** login, CMS, contact-form backend, database, or first-party API.

---

## 2. Framework, versions, dependencies

| Item | Reality in this repo |
|------|----------------------|
| Runtime | Static HTML/CSS/vanilla JS. No `package.json`, Composer, bundler, or test runner. |
| Hosting config | `netlify.toml` — `publish = "."` |
| Fonts | Google Fonts: Inter (EN/DE), IBM Plex Sans Arabic (AR), JetBrains Mono (technical labels) |
| Icons | Font Awesome **6.4.0** via cdnjs |
| Node / PHP / Odoo versions | **Not applicable** to the live site. Card tags mention Odoo 19, Laravel, Laravel 12, etc. as project metadata only. |

Serve from site root (`<base href="/">` and root-absolute `/js`, `/styles`, `/components`). Opening `index.html` as `file://` will not load fragments or locale JSON (**unverified** on every local server; fetch-based loading requires HTTP).

---

## 3. Architecture and directory structure

### Live runtime flow

1. Inline script in `index.html` sets `data-theme`, `color-scheme`, and `lang`/`dir` from `localStorage` (FOUC guard). Defaults: theme `light`, language `en`.
2. Placeholders in `index.html` are filled by parallel `fetch` of `components/*.html`. Skip link and `<main id="main">` live in the shell.
3. `new PortfolioApp()`: load locale JSON → apply i18n → bind UI → `renderProjects()` → optional deep-link scroll. No body opacity fade.
4. Language change reloads JSON, re-applies DOM copy, and re-renders project cards.

### Live files (edit these)

```
index.html                 Shell + component loader
components/*.html          Section markup; copy via data-i18n
js/i18n/config.js          Locales, cycle, JSON base path
js/i18n/loader.js          window.I18n — load / t / apply
js/projects-catalog.js     PROJECTS_CATALOG structure only
js/projects.js             Card render, gallery, deep links
js/app.js                  PortfolioApp: theme, i18n UI, nav, stats, contact helpers
styles/main.css            Layout and components
assets/styles/themes/{light,dark}.css   CSS variables on [data-theme]
assets/i18n/{en,ar,de}.json             All translated UI + project copy
assets/images/             Profile + project screenshots
netlify.toml               Publish root + /p/:project redirect
specs/                     Product/editing source of truth
```

### Legacy / unused by `index.html`

Do not extend unless migrating: `js/main.js`, `js/translations.js`, `js/utils.js`, `js/config.js`, `assets/scripts/**`, `assets/data/translations/**`, root `script.js`, `style.css`. Those files use ES modules and an older app class.

### Page sections (order)

Hero → About → Experience → Skills → Projects (`#odoo-projects` then software grid) → Contact → Footer.

Nav (`components/navigation.html`): FB wordmark, Home, Profile, Experience, Skills, Projects, Contact, plus one theme toggle and one language select. **No LinkedIn item in the top bar.** LinkedIn stays on the about card and contact. Hero CTAs: Explore my work (`#odoo-projects`) and Get in touch (`#contact`).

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
| `odoo-food-wms` | odoo | Featured; screenshots `assets/images/projects/odoo/food-wms/` |
| `odoo-kds` | odoo | Featured; screenshots `assets/images/projects/odoo/kds/` |
| `visionmate` | software | Featured; LinkedIn video + TEXPO rows; no card image in catalog |
| `wazefni` | software | Featured; LinkedIn video row; no card image in catalog |
| `tawtheeq` | software | **`hidden: true`**. Keep catalog, i18n, images. CV name in specs: ASAS EDMS |
| `smart-expense` | software | Icon fallback; `github: null` |
| `graduation-system` | software | Gallery `assets/images/projects/gs/` |
| `proxmox-alerts` | software | SAMWare automation sample |
| `civil-registry` | software | Site-only; specs say keep even though not on CV |

**Removed, do not re-add:** `maestro`. Unused image `assets/images/projects/maestro.png` may still exist.

Visible hero count = `PROJECTS_CATALOG.filter(p => !p.hidden).length` (currently **8** if tawtheeq stays hidden).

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

## 5. Business rules and workflows

Hard rules from specs + `.cursor/rules/portfolio-specs.mdc`:

1. Structure in catalog; user-facing prose in `assets/i18n/{en,ar,de}.json`. Keep all three locales in sync.
2. Prefer `hidden: true` over deleting private project data.
3. Do not re-add Maestro.
4. Do not add LinkedIn to the top nav.
5. Hero project count is computed (`data-stat="catalog-count"`), not hardcoded.
6. Odoo screenshots: `cover.png` + numbered files, no spaces in filenames.
7. CV deep links: prefer `/p/{catalog-id}`; also `/?project=` and legacy `#project-{id}`.
8. Specs are part of the product: structure/projects/i18n/nav/hero/section changes must update matching files under `specs/` in the same change.
9. Projects on the site but missing from a CV may stay; do not delete solely for CV mismatch.
10. Client screenshots: blur/crop org names and personal data (`assets/images/projects/README.md`, tawtheeq spec).

### Add / hide a project

See `specs/editing-projects.md`. Short path: catalog entry + three locale blocks + images if any + `specs/showcase/{id}.md` + showcase README + live table. Hide with `hidden: true`. Text-only edits: locale JSON only.

### Deep links (`js/projects.js` + `netlify.toml`)

- Netlify **302**: `/p/:project` → `/?project=:project` (root URL so CSS/JS resolve). Specs warn against a 200 rewrite without root-absolute assets.
- Resolver order: pathname `/p/{id}` (local/no-redirect), query `project`, hash `#project-{id}`.
- After render, `openDeepLinkedProject()` retries focusing `#project-{id}` and re-scrolls after fade-in.
- **Verified gap vs `specs/architecture.md`:** live `js/*.js` has no `hashchange` or `window.load` deep-link listener, and no `scrollToProjectHash`. Hash-only navigation after first paint is **not confirmed** to re-scroll.

### Other UI workflows

- Theme toggle writes `localStorage.theme` and `data-theme`.
- One language `<select>` in the header calls `setLanguage`. Mobile menu contains links only.
- `copyToClipboard` / `openMap` are assigned on `window` from `PortfolioApp`.
- Card image `onerror` hides the image and shows the icon fallback.
- Gallery thumbs swap the main card image.
- External links use `rel="noopener noreferrer"`.

---

## 6. Authentication, authorization, integrations

| Concern | Status |
|---------|--------|
| AuthN / AuthZ | None. Fully public static site. |
| Sessions / cookies | None for app logic. Theme/lang in `localStorage` only. |
| Secrets | None required to run the site. Do not commit credentials. |
| Third parties | Google Fonts, Font Awesome CDN, Google Maps search URL, LinkedIn, GitHub. |
| Forms / email API | No contact form. Public contact details are hardcoded in `components/about.html` and `components/contact.html` (not repeated here). |
| Analytics | **Unverified / not found** in live entrypoints. |

RBAC, Stripe, Firebase, Odoo bus, etc. appear only in portfolio copy about **other** systems.

---

## 7. Coding conventions and important paths

- Vanilla JS, globals (`window.I18n`, `PROJECTS_CATALOG`, `PortfolioApp`), no modules on the live path.
- Escape catalog/i18n strings in card HTML via `escapeHtml()` in `js/projects.js`.
- Root-absolute asset URLs in catalog and most markup. Hero portrait uses `assets/images/fadi.webp` with `fadi.png` fallback; keep the original PNG.
- Skill **tags** in `components/skills.html`, hero identity chips (except Automation), and experience **dates/company badges** are hardcoded in HTML, not i18n.
- Design: Phase 1 semantic tokens, Inter / IBM Plex Sans Arabic / JetBrains Mono, light default. Remaining sections keep current structure until later V2 phases.
- `styles/main.css` is large and still contains older `.skill-card` / `.skill-progress` / `.category-tab` rules unused by current `skills.html`.
- After `setLanguage()`, `renderProjects()` rebuilds cards; hover listeners bound in `setupHoverEffects()` at init are **not** reattached. **Likely bug; not visually re-verified this pass.**
- Runtime helpers `window.addProject` / `removeProject` / `updateProject` mutate the in-memory catalog only.
- `I18n.nextLang` / `cycle` exist; the live picker is a `<select>`, not a cycle button.
- Lingering unused i18n keys: `nav.linkedin`, `hero.linkedin`, `hero.emailCta`.

When changing the live site, read the matching spec first and update it in the same turn.

---

## 8. Limitations and technical debt

- No build, lint, CI, or automated tests in-repo.
- Dual codebases: live `js/app.js` path vs legacy module app. Easy to edit the wrong files.
- Live JS still has no `hashchange` deep-link listener after first paint.
- Remaining About / Experience / Skills / Projects / Contact / Footer layouts are not yet restyled for the V2 section plan.
- `assets/images/projects/README.md` lists tawtheeq `*.jpg` names; catalog uses `tawtheeq-*.png`.
- `js/projects.js` comment says `/p/{id}` is a Netlify rewrite to `index.html`; `netlify.toml` actually **302**s to `/?project=`.
- Several cards have no screenshots (icon only). Missing files fall back to icons.
- Contact/about fallback HTML is not consistently English before i18n runs.
- Skill tags and some chrome (chips, dates) stay English in AR/DE.
- Publish directory is the repo root, so `specs/` and leftover legacy files are deployable unless the host is configured otherwise. **Whether production currently uses Netlify is unverified** beyond `netlify.toml`.
- CDN fonts/icons: offline or blocked CDNs degrade typography/icons.
- This document does not replace `specs/`; if they disagree, inspect the live files listed in section 3.

---

## 9. Laravel / Odoo checklist (not this repo)

If a task is “fix the Laravel app” or “change an Odoo module”, that code is **not** in this workspace. This site only presents those projects. For portfolio edits, there are no routes, controllers, Eloquent models, Odoo addons, views, or security XML to change.

---

## 10. Fast orientation for future work

| Task | Start here |
|------|------------|
| Copy / translation | `assets/i18n/{en,ar,de}.json` + `specs/i18n.md` |
| Project card structure | `js/projects-catalog.js` + `specs/editing-projects.md` |
| Card markup/behavior | `js/projects.js`, `components/projects.html` |
| Section layout/copy keys | `components/{section}.html` |
| Theme/nav/stats/contact JS | `js/app.js` |
| Deploy/deep links | `netlify.toml`, `index.html` `<base href="/">` |
| What not to touch | Legacy JS listed in section 3; Maestro; nav LinkedIn |
