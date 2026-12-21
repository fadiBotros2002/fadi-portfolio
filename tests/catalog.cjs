// Dependency-free checks for the static portfolio. Run from the site root.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(file, 'utf8');
const env = {URLSearchParams, location: {}};
env.window = env;
vm.createContext(env);
for (const file of ['i18n/config', 'i18n/loader', 'projects-catalog', 'projects', 'app']) {
    vm.runInContext(read('js/' + file + '.js'), env);
}
const catalog = vm.runInContext('PROJECTS_CATALOG', env);
const imagesOf = vm.runInContext('imagesOf', env);
const markup = read('index.html') + fs.readdirSync('components').map(f => read('components/' + f)).join('');
const assembled = read('index.html');
assert.ok(!assembled.includes('<!-- @include '), 'index.html still has include markers; run node scripts/assemble.js');
assert.ok(!assembled.includes('id="hero"></div>'), 'index.html still uses empty component mounts');
for (const file of fs.readdirSync('components')) {
    const fragment = read('components/' + file).trim();
    assert.ok(assembled.includes(fragment), 'index.html is missing assembled ' + file + '; run node scripts/assemble.js');
}
for (const font of [
    'assets/fonts/manrope-latin-wght.woff2',
    'assets/fonts/ibm-plex-sans-arabic-400.woff2',
    'assets/fonts/ibm-plex-mono-400.woff2',
    'assets/images/fadi.webp',
    'assets/images/fadi.png',
    'assets/images/fadi-fallback.jpg',
    'assets/images/fadi-cutout.webp',
    'assets/images/fadi-cutout.png'
]) {
    assert.ok(fs.existsSync(font), font);
}
assert.equal(new Set(catalog.map(p => p.id)).size, catalog.length);
for (const lang of ['en', 'de', 'ar']) {
    env.I18n.data = JSON.parse(read('assets/i18n/' + lang + '.json'));
    for (const [,key] of markup.matchAll(/data-i18n(?:-alt|-aria-label)?="([^"]+)"/g)) {
        assert.ok(env.I18n.t(key), lang + ' ' + key);
    }
    const visible = ['odoo','software'].flatMap(g => env.visibleProjectsByGroup(g));
    assert.equal(visible.length, catalog.filter(p => !p.hidden).length);
    for (const p of catalog) {
        assert.equal(visible.includes(p), !p.hidden);
        const copy = env.I18n.data.projects.items[p.id];
        assert.ok(copy.title && copy.period && copy.description);
        if (p.featured) assert.ok(copy.challenge && copy.approach && copy.result);
        for (const row of p.links?.rows || []) assert.ok(copy.links[row.labelKey]);
        for (const image of imagesOf(p)) assert.ok(fs.existsSync(image.replace(/^\//,'')), image);
        assert.ok(env.projectCardHtml(p).includes('id="project-' + p.id + '"'));
        for (const path of ['/p/', '/?project=', '/#project-']) {
            env.location = new URL(path + p.id, 'https://example.org');
            assert.equal(env.getDeepLinkedProjectId(), p.id);
        }
    }
    console.log(lang, visible.length, 'visible projects verified');
}
