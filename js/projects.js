/** Deep links for CV / sharing
 *  Preferred: /p/{catalog-id}  (Netlify 302 → query)
 *  Also:     ?project={catalog-id}
 *  Legacy:   #project-{catalog-id}
 */

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getDeepLinkedProjectId() {
    if (location.hash.startsWith("#project-")) return location.hash.slice(9);
    const pathMatch = window.location.pathname.match(/\/p\/([^/]+)\/?$/);
    if (pathMatch) {
        try {
            return decodeURIComponent(pathMatch[1]);
        } catch (e) {
            return pathMatch[1];
        }
    }

    const fromQuery = new URLSearchParams(window.location.search).get('project');
    if (fromQuery) return fromQuery.trim();

    return null;
}

const icon = name => `<svg class="icon ${name}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const label = key => escapeHtml(I18n.t('projects.ui.' + key));
const imagesOf = project => [...new Set([project.image, ...(project.gallery || [])].filter(Boolean))];

function visibleIndex(project) {
    return PROJECTS_CATALOG.filter(p => !p.hidden).findIndex(p => p.id === project.id) + 1;
}

function filterProjects(group) {
    document.querySelectorAll('[data-filter]').forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.filter === group);
    });
    document.querySelector('#odooProjectsGrid').hidden = group === 'software';
    document.querySelector('#projectsGrid').hidden = group === 'odoo';
}

function focusProjectCard(id) {
    const card = document.getElementById('project-' + id);
    if (!card) return false;
    if (card.closest('.project-stack')?.hidden) filterProjects('all');
    card.focus({preventScroll: true});
    card.scrollIntoView({behavior: 'instant', block: 'start'});
    document.querySelector('.project.highlight')?.classList.remove('highlight');
    card.classList.add('highlight');
    setTimeout(() => card.classList.remove('highlight'), 2600);
    return true;
}

function openDeepLinkedProject() {
    const id = getDeepLinkedProjectId();
    if (id) focusProjectCard(id);
}

function linksFor(project) {
    const links = (project.links?.rows || []).filter(r => r.href).map(r => [
        r.href, escapeHtml(I18n.t('projects.items.' + project.id + '.links.' + r.labelKey))
    ]);
    if (project.links?.github) links.push([project.links.github, label('github')]);
    return links.map(([url, text]) =>
        `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${text} ${icon('external')}</a>`).join('');
}

function composition(project, title) {
    const art = {visionmate:'eye', wazefni:'toolbox', 'civil-registry':'database', 'smart-expense':'php', 'graduation-system':'graduation-cap', 'proxmox-alerts':'flow'};
    return `<span class="art art--${escapeHtml(project.id)}">${icon(art[project.id] || 'cubes')}<span>${title}</span></span>`;
}

function gallery(project, title, index = 0, expanded = false) {
    const images = imagesOf(project);
    const fallback = composition(project, title);
    if (!images.length) return `<button class="stage stage--compose" data-open>${fallback}</button>`;
    const src = escapeHtml(images[index]);
    const preview = `<img class="screen" src="${src}" alt="${title} · ${index+1}" loading="lazy" decoding="async">${fallback}`;
    return `<div class="gallery" data-index="${index}" role="group" aria-label="${title}">
        ${expanded ? `<button class="stage" data-lightbox aria-label="${label('original')}">${preview}${icon('expand')}</button>`
          : `<button class="stage" data-open aria-label="${label('zoom')} · ${title}">${preview}${icon('expand')}</button>`}
        ${images.length < 2 ? '' : `<div class="strip">
          <button data-step="-1" aria-label="${label('prev')}">${icon('arrow')}</button>
          <div class="thumbs">${images.map((url,i) => `<button data-slide="${i}" aria-pressed="${i === index}" aria-label="${title} · ${i+1}"><img loading="lazy" decoding="async" src="${escapeHtml(url)}" alt=""></button>`).join('')}</div>
          <span dir="ltr" aria-live="polite">${index+1} / ${images.length}</span>
          <button data-step="1" aria-label="${label('next')}">${icon('arrow')}</button>
        </div>`}
    </div>`;
}

function projectCardHtml(project) {
    const id = escapeHtml(project.id);
    const copy = I18n.data.projects.items[project.id] || {};
    const title = escapeHtml(copy.title || project.id);
    const number = String(visibleIndex(project)).padStart(2, '0');
    const badges = ['featured','wip','minor'].filter(key => project[key])
        .map(key => `<b>${label(key === 'minor' ? 'minorStudent' : key)}</b>`).join('');
    const layout = project.featured ? 'project--feature' : 'project--index';
    return `<article id="project-${id}" data-project="${id}" tabindex="-1" class="project ${layout} ${project.featured ? 'featured' : ''}">
        <div class="project-visual">${gallery(project, title)}</div>
        <div class="body">
            <div class="period"><span class="project-number">${number}</span>${badges}<span>${escapeHtml(copy.period)}</span></div>
            <h3>${title}</h3>
            <p>${escapeHtml(copy.description)}</p>
            <div class="tag-cloud">${project.technologies.map(t => `<span dir="auto">${escapeHtml(t)}</span>`).join('')}</div>
            <div class="links">
                <button data-open>${label('study')} ${icon('arrow')}</button>
                ${linksFor(project)}
            </div>
        </div>
    </article>`;
}

function showStudy(project, index) {
    const dialog = document.querySelector('#study');
    const copy = I18n.data.projects.items[project.id] || {};
    const title = escapeHtml(copy.title || project.id);
    dialog.dataset.project = project.id;
    dialog.innerHTML = `<header><h2 id="study-title">${title}</h2>
      <button autofocus aria-label="${label('close')}" data-close>${icon('close')}</button></header>
      ${gallery(project, title, index, true)}
      <div class="body">
        <h3>${label('overview')}</h3>
        <p>${escapeHtml(copy.description)}</p>
        ${['challenge','approach','result'].map(key => {
            const text = copy[key] || '';
            return text ? `<h3>${label(key)}</h3><p>${escapeHtml(text)}</p>` : '';
        }).join('')}
        <h3>${label('technologies')}</h3>
        <div class="tag-cloud">${project.technologies.map(t => `<span dir="auto">${escapeHtml(t)}</span>`).join('')}</div>
        <div class="links">${linksFor(project)}</div>
      </div>`;
    dialog.showModal();
    dialog.scrollTop = 0;
}

function openLightbox(project, index) {
    const images = imagesOf(project);
    if (!images.length) return;
    const dialog = document.querySelector('#lightbox');
    const copy = I18n.data.projects.items[project.id] || {};
    const title = copy.title || project.id;
    dialog.dataset.project = project.id;
    dialog.dataset.index = String(index);
    const img = dialog.querySelector('img');
    img.src = images[index];
    img.alt = title + ' · ' + (index + 1);
    dialog.querySelector('#lightbox-title').textContent = title;
    if (!dialog.open) dialog.showModal();
}

function moveLightbox(step) {
    const dialog = document.querySelector('#lightbox');
    const project = PROJECTS_CATALOG.find(p => p.id === dialog.dataset.project);
    if (!project) return;
    const images = imagesOf(project);
    const index = (Number(dialog.dataset.index) + step + images.length) % images.length;
    openLightbox(project, index);
}

function moveSlide(root, step, absolute) {
    const project = PROJECTS_CATALOG.find(p => p.id === root.dataset.project);
    const images = imagesOf(project);
    const gallery = root.querySelector('.gallery');
    if (!gallery || !images.length) return;
    const index = absolute ?? (Number(gallery.dataset.index) + step + images.length) % images.length;
    gallery.dataset.index = index;
    const screen = gallery.querySelector('.screen');
    screen.hidden = false;
    screen.src = images[index];
    screen.alt = gallery.getAttribute('aria-label') + ' · ' + (index + 1);
    gallery.querySelectorAll('[data-slide]').forEach((btn,i) => btn.setAttribute('aria-pressed', i === index));
    gallery.querySelector('[aria-live]').textContent = (index + 1) + ' / ' + images.length;
    const lightbox = document.querySelector('#lightbox');
    if (lightbox?.open && lightbox.dataset.project === project.id) openLightbox(project, index);
}

function setupProjects() {
    const section = document.querySelector('#projects');
    const dialog = section.querySelector('#study');
    const lightbox = section.querySelector('#lightbox');
    section.addEventListener('error', event => {
        if (event.target.matches('.screen')) event.target.hidden = true;
    }, true);
    section.addEventListener('click', event => {
        if (event.target === dialog) {
            const r = dialog.getBoundingClientRect();
            if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
        }
        if (event.target === lightbox) lightbox.close();
        const button = event.target.closest('button');
        if (!button) return;
        const root = button.closest('[data-project]');
        const data = button.dataset;
        if ('filter' in data) filterProjects(data.filter);
        if ('close' in data) dialog.close();
        if ('lightboxClose' in data) lightbox.close();
        if ('step' in data) moveSlide(root, Number(data.step));
        if ('slide' in data) moveSlide(root, 0, Number(data.slide));
        if ('open' in data) showStudy(PROJECTS_CATALOG.find(p => p.id === root.dataset.project),
            Number(root.querySelector('.gallery')?.dataset.index || 0));
        if ('lightbox' in data) {
            const project = PROJECTS_CATALOG.find(p => p.id === root.dataset.project);
            openLightbox(project, Number(root.querySelector('.gallery')?.dataset.index || 0));
        }
    });
    const direction = () => document.dir === 'rtl' ? -1 : 1;
    section.addEventListener('keydown', event => {
        if (lightbox.open && ['ArrowLeft','ArrowRight'].includes(event.key)) {
            event.preventDefault();
            moveLightbox(direction() * (event.key === 'ArrowRight' ? 1 : -1));
            return;
        }
        const root = event.target.closest('[data-project]');
        if (!root?.querySelector('.strip') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        moveSlide(root, direction() * (event.key === 'ArrowRight' ? 1 : -1));
    });
    let start;
    section.addEventListener('touchstart', event => {
        start = event.touches.length === 1 && event.target.closest('.stage, #lightbox img') ? event.touches[0] : null;
    }, {passive:true});
    section.addEventListener('touchend', event => {
        if (!start) return;
        const dx = start.clientX - event.changedTouches[0].clientX;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(start.clientY - event.changedTouches[0].clientY)) {
            if (lightbox.open) moveLightbox(direction() * Math.sign(dx));
            else {
                const root = event.target.closest('[data-project]');
                if (root?.querySelector('.strip')) moveSlide(root, direction() * Math.sign(dx));
            }
        }
        start = null;
    }, {passive:true});
}

function visibleProjectsByGroup(group) {
    return PROJECTS_CATALOG.filter(p => !p.hidden && (p.group || 'software') === group);
}

function renderProjects() {
    for (const [id, group] of [['odooProjectsGrid','odoo'],['projectsGrid','software']]) {
        document.getElementById(id).innerHTML = visibleProjectsByGroup(group).map(projectCardHtml).join('');
    }
    window.portfolioAppInstance?.setupCatalogCount();
}
window.addProject = function (newProject) {
    PROJECTS_CATALOG.push(newProject);
    renderProjects();
};

window.removeProject = function (projectId) {
    const index = PROJECTS_CATALOG.findIndex((p) => p.id === projectId);
    if (index > -1) {
        PROJECTS_CATALOG.splice(index, 1);
        renderProjects();
    }
};

window.updateProject = function (projectId, updates) {
    const project = PROJECTS_CATALOG.find((p) => p.id === projectId);
    if (project) {
        Object.assign(project, updates);
        renderProjects();
    }
};

window.openDeepLinkedProject = openDeepLinkedProject;
window.focusProjectCard = focusProjectCard;
window.getDeepLinkedProjectId = getDeepLinkedProjectId;
