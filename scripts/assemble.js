/** Inline components/*.html into index.html so first paint is not an empty shell.
 *  Edit components/, then run: node scripts/assemble.js
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const template = fs.readFileSync(path.join(root, 'index.template.html'), 'utf8');
const slots = [
    ['navigation', 'components/navigation.html'],
    ['hero', 'components/hero.html'],
    ['projects', 'components/projects.html'],
    ['architecture', 'components/architecture.html'],
    ['about', 'components/about.html'],
    ['experience', 'components/experience.html'],
    ['skills', 'components/skills.html'],
    ['contact', 'components/contact.html'],
    ['footer', 'components/footer.html']
];

let html = template;
for (const [id, file] of slots) {
    const marker = `<!-- @include ${id} -->`;
    if (!html.includes(marker)) {
        throw new Error(`Missing marker ${marker} in index.template.html`);
    }
    const fragment = fs.readFileSync(path.join(root, file), 'utf8').trim();
    html = html.replace(marker, fragment);
}

if (html.includes('<!-- @include ')) {
    throw new Error('Unresolved include marker remains in assembled HTML');
}

fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('Assembled index.html from components/');
