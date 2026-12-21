# Fadi Botros • Portfolio

Run from the directory containing index.html with Python 3.

```sh
python -m http.server 8000
```

Open http://localhost:8000/ in a browser. Translations require HTTP. No package install is needed to preview the assembled site. After editing files in `components/`, run `node scripts/assemble.js` so `index.html` stays in sync. Publish this directory at the site root on Netlify to use the included redirect for /p/{id}. A basic Python server supports /?project=visionmate and /#project-visionmate directly.

## Maintenance

- Edit section markup in `components/`, then run `node scripts/assemble.js`. Do not hand-edit assembled `index.html`. See specs/architecture.md for runtime entry points and unused legacy files.
- Keep catalog IDs stable for CV links. Use assets/i18n/{en,ar,de}.json for copy, including the featured case studies.
- Run `node tests/catalog.cjs` from the root with Node 18 or newer to check links, copy, assembled markup and assets.
- Theme priority is saved preference, then the operating system color scheme, then dark. Language and explicit theme choices persist in local storage when available. Fonts are self-hosted. The Damascus clock uses the browser time zone database.
- Hidden entries stay in the static files and can be retrieved by URL. Remove confidential files from a public deployment before publishing.
