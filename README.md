# Fadi Botros • Portfolio

Run from the directory containing index.html with Python 3.

```sh
python -m http.server 8000
```

Open http://localhost:8000/ in a browser. Components and translations require HTTP. No package install or build step is needed. Publish this directory at the site root on Netlify to use the included redirect for /p/{id}. A basic Python server supports /?project=visionmate and /#project-visionmate directly.

## Maintenance

- The live sections are in components/. See specs/architecture.md for runtime entry points and unused legacy files.
- Keep catalog IDs stable for CV links. Use assets/i18n/{en,ar,de}.json for copy, including the featured case studies.
- Run `node tests/catalog.cjs` from the root with Node 18 or newer to check links, copy and assets. Node is optional for serving the site.
- The language and theme settings persist in local storage when available. External fonts are optional. The Damascus clock uses the browser time zone database.
- Hidden entries stay in the static files and can be retrieved by URL. Remove confidential files from a public deployment before publishing.
