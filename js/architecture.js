/** Conceptual architecture map. Nodes describe verified project work, not a single deployed platform. */
const ARCHITECTURE_NODES = [
    { id: 'clients', icon: 'code', x: 26, y: 9, projects: ['odoo-kds', 'visionmate', 'wazefni'] },
    { id: 'pos', icon: 'toolbox', x: 74, y: 9, projects: ['odoo-kds'] },
    { id: 'apis', icon: 'php', x: 50, y: 23, projects: ['odoo-kds', 'visionmate', 'smart-expense'] },
    { id: 'auth', icon: 'check', x: 24, y: 37, projects: ['visionmate', 'civil-registry'] },
    { id: 'logic', icon: 'cubes', x: 76, y: 37, projects: ['odoo-kds', 'odoo-food-wms', 'graduation-system'] },
    { id: 'laravel', icon: 'laravel', x: 24, y: 51, projects: ['visionmate', 'wazefni', 'smart-expense', 'graduation-system'] },
    { id: 'odoo', icon: 'odoo', x: 76, y: 51, projects: ['odoo-kds', 'odoo-food-wms'] },
    { id: 'databases', icon: 'database', x: 16, y: 67, projects: ['odoo-food-wms', 'visionmate', 'civil-registry'] },
    { id: 'queues', icon: 'server', x: 36, y: 67, projects: ['smart-expense'] },
    { id: 'bus', icon: 'flow', x: 64, y: 67, projects: ['odoo-kds'] },
    { id: 'owl', icon: 'eye', x: 84, y: 67, projects: ['odoo-kds'] },
    { id: 'automation', icon: 'flow', x: 34, y: 86, projects: ['proxmox-alerts'] },
    { id: 'integrations', icon: 'external', x: 68, y: 86, projects: ['visionmate', 'proxmox-alerts', 'odoo-kds'] }
];

/** Only relationships supported by the showcased project copy. */
const ARCHITECTURE_LINKS = [
    ['clients', 'apis'],
    ['pos', 'odoo'],
    ['apis', 'laravel'],
    ['apis', 'odoo'],
    ['laravel', 'auth'],
    ['laravel', 'logic'],
    ['odoo', 'logic'],
    ['odoo', 'bus'],
    ['bus', 'owl'],
    ['laravel', 'databases'],
    ['odoo', 'databases'],
    ['laravel', 'queues'],
    ['automation', 'integrations']
];

const ARCHITECTURE_FLOWS = {
    all: {
        nodes: ARCHITECTURE_NODES.map(node => node.id),
        links: ARCHITECTURE_LINKS
    },
    'odoo-kds': {
        nodes: ['clients', 'pos', 'apis', 'odoo', 'bus', 'owl'],
        links: [['clients', 'apis'], ['apis', 'odoo'], ['pos', 'odoo'], ['odoo', 'bus'], ['bus', 'owl']]
    },
    visionmate: {
        nodes: ['clients', 'apis', 'laravel', 'auth', 'databases'],
        links: [['clients', 'apis'], ['apis', 'laravel'], ['laravel', 'auth'], ['laravel', 'databases']]
    },
    'proxmox-alerts': {
        nodes: ['automation', 'integrations'],
        links: [['automation', 'integrations']]
    }
};

const architectureState = {
    selected: 'clients',
    flow: 'all',
    drawn: false
};

function architectureCopy(id, field) {
    return I18n.t('architecture.nodes.' + id + '.' + field);
}

function architectureNode(id) {
    return ARCHITECTURE_NODES.find(node => node.id === id);
}

function architecturePoint(node) {
    const rtl = document.documentElement.dir === 'rtl';
    const x = rtl ? 100 - node.x : node.x;
    return { x: x * 10, y: node.y * 6.4 };
}

function architecturePath(fromId, toId) {
    const from = architecturePoint(architectureNode(fromId));
    const to = architecturePoint(architectureNode(toId));
    const midY = (from.y + to.y) / 2;
    return `M${from.x} ${from.y} C${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`;
}

function relatedLinks(ids) {
    return ids.map(id => {
        const title = escapeHtml(I18n.data.projects?.items?.[id]?.title || id);
        return `<a href="#project-${escapeHtml(id)}">${title}</a>`;
    }).join(' · ');
}

function activeFlow() {
    return ARCHITECTURE_FLOWS[architectureState.flow] || ARCHITECTURE_FLOWS.all;
}

function nodeInFlow(id) {
    return activeFlow().nodes.includes(id);
}

function linkInFlow(from, to) {
    return activeFlow().links.some(link => link[0] === from && link[1] === to);
}

function neighborsOf(id) {
    const related = new Set([id]);
    activeFlow().links.forEach(([from, to]) => {
        if (from === id) related.add(to);
        if (to === id) related.add(from);
    });
    return related;
}

function renderArchitectureFlows() {
    const root = document.getElementById('architecture-flows');
    if (!root) return;
    const flows = [
        ['all', I18n.t('architecture.flowAll')],
        ['odoo-kds', I18n.t('architecture.flowKds')],
        ['visionmate', I18n.t('architecture.flowVision')],
        ['proxmox-alerts', I18n.t('architecture.flowProxmox')]
    ];
    root.innerHTML = flows.map(([id, label]) => `
        <button type="button" role="tab" class="architecture-flow-btn${architectureState.flow === id ? ' is-active' : ''}"
            data-flow="${id}" aria-selected="${architectureState.flow === id}">
            ${escapeHtml(label)}
        </button>
    `).join('');
}

function renderArchitectureSvg() {
    const svg = document.getElementById('architecture-svg');
    if (!svg) return;
    const reduced = typeof prefersReducedMotion === 'function' && prefersReducedMotion();
    const links = ARCHITECTURE_LINKS.map(([from, to], index) => {
        const d = architecturePath(from, to);
        return `<path class="arch-link" data-from="${from}" data-to="${to}" d="${d}" pathLength="1"
            style="--draw-delay:${index * 70}ms"></path>
            ${reduced ? '' : `<circle class="arch-pulse" r="3.2" data-from="${from}" data-to="${to}">
                <animateMotion dur="${4.8 + (index % 3)}s" repeatCount="indefinite" path="${d}"/>
            </circle>`}`;
    }).join('');
    svg.innerHTML = `
        <title id="architecture-svg-title">${escapeHtml(I18n.t('architecture.title'))}</title>
        <desc id="architecture-svg-desc">${escapeHtml(I18n.t('architecture.lead'))}</desc>
        ${links}
    `;
    if (architectureState.drawn) {
        svg.querySelectorAll('.arch-link').forEach(path => {
            path.style.strokeDashoffset = '0';
        });
    }
}

function nodeButton(node, index, extraClass) {
    const title = escapeHtml(architectureCopy(node.id, 'title'));
    const current = node.id === architectureState.selected;
    return `<button type="button" class="arch-node ${extraClass || ''}${current ? ' is-active' : ''}"
        data-arch="${node.id}" aria-pressed="${current}" aria-controls="architecture-panel">
        <span class="arch-node__icon" aria-hidden="true"><svg class="icon"><use href="#i-${node.icon}"/></svg></span>
        <span class="arch-node__index">${String(index + 1).padStart(2, '0')}</span>
        <span class="arch-node__title">${title}</span>
    </button>`;
}

function renderArchitectureNodes() {
    const desktop = document.getElementById('architecture-nodes');
    const mobile = document.getElementById('architecture-mobile');
    const list = document.getElementById('architecture-flow');
    if (!desktop || !mobile || !list) return;

    desktop.innerHTML = ARCHITECTURE_NODES.map((node, index) => {
        const point = architecturePoint(node);
        return `<div class="arch-node-wrap" style="--x:${point.x / 10}%; --y:${point.y / 6.4}%">${nodeButton(node, index, 'arch-node--map')}</div>`;
    }).join('');

    mobile.innerHTML = ARCHITECTURE_NODES.map((node, index) =>
        `<li>${nodeButton(node, index, 'arch-node--stack')}</li>`
    ).join('');

    list.innerHTML = ARCHITECTURE_NODES.map((node, index) =>
        `<li>${nodeButton(node, index)}</li>`
    ).join('');
}

function renderArchitecturePanel() {
    const panel = document.getElementById('architecture-panel');
    if (!panel) return;
    const node = architectureNode(architectureState.selected) || ARCHITECTURE_NODES[0];
    const flowCopy = architectureState.flow === 'all'
        ? ''
        : `<p class="architecture-flow-copy">${escapeHtml(I18n.t('architecture.flowCopy.' + architectureState.flow))}</p>`;
    panel.innerHTML = `
        <p class="architecture-note">${escapeHtml(I18n.t('architecture.conceptual'))}</p>
        ${flowCopy}
        <h3>${escapeHtml(architectureCopy(node.id, 'title'))}</h3>
        <p>${escapeHtml(architectureCopy(node.id, 'body'))}</p>
        <p class="architecture-related"><span>${escapeHtml(I18n.t('architecture.related'))}</span> ${relatedLinks(node.projects)}</p>
        <p class="architecture-hint">${escapeHtml(I18n.t('architecture.keyboard'))}</p>
    `;
}

function syncArchitectureState() {
    const section = document.getElementById('architecture');
    if (!section) return;
    const related = neighborsOf(architectureState.selected);
    section.querySelectorAll('[data-arch]').forEach(button => {
        const id = button.dataset.arch;
        const current = id === architectureState.selected;
        button.classList.toggle('is-active', current);
        button.classList.toggle('is-related', related.has(id) && !current);
        button.classList.toggle('is-muted', !nodeInFlow(id));
        button.classList.toggle('is-dim', nodeInFlow(id) && !related.has(id));
        button.setAttribute('aria-pressed', current ? 'true' : 'false');
        button.closest('.arch-node-wrap, li')?.classList.toggle('is-muted', !nodeInFlow(id));
    });
    section.querySelectorAll('.arch-link, .arch-pulse').forEach(el => {
        const from = el.dataset.from;
        const to = el.dataset.to;
        const inFlow = linkInFlow(from, to);
        const hot = inFlow && (from === architectureState.selected || to === architectureState.selected);
        el.classList.toggle('is-hot', hot);
        el.classList.toggle('is-muted', !inFlow || (!hot && architectureState.selected));
    });
}

function renderArchitecture(selectedId) {
    if (selectedId && architectureNode(selectedId)) architectureState.selected = selectedId;
    if (!nodeInFlow(architectureState.selected)) {
        architectureState.selected = activeFlow().nodes[0];
    }
    renderArchitectureFlows();
    renderArchitectureSvg();
    renderArchitectureNodes();
    renderArchitecturePanel();
    syncArchitectureState();
    if (architectureState.drawn) {
        document.getElementById('architecture')?.classList.add('is-drawn');
    }
}

function setupArchitectureMotion() {
    const section = document.getElementById('architecture');
    if (!section) return;
    const reduced = typeof prefersReducedMotion === 'function' && prefersReducedMotion();
    if (reduced) {
        section.classList.add('is-drawn', 'is-static');
        architectureState.drawn = true;
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            section.classList.toggle('is-live', entry.isIntersecting);
            if (entry.isIntersecting && !architectureState.drawn) {
                architectureState.drawn = true;
                section.classList.add('is-drawn');
            }
        });
    }, { threshold: 0.18 });
    observer.observe(section);
}

function setupArchitecture() {
    const section = document.getElementById('architecture');
    if (!section) return;
    renderArchitecture('clients');
    setupArchitectureMotion();

    section.addEventListener('click', event => {
        const flow = event.target.closest('[data-flow]');
        if (flow) {
            architectureState.flow = flow.dataset.flow;
            renderArchitecture(activeFlow().nodes[0]);
            flow.focus();
            return;
        }
        const button = event.target.closest('[data-arch]');
        if (!button) return;
        renderArchitecture(button.dataset.arch);
        section.querySelector(`.architecture-nodes [data-arch="${button.dataset.arch}"], .architecture-mobile [data-arch="${button.dataset.arch}"]`)?.focus();
    });

    section.addEventListener('pointerover', event => {
        const button = event.target.closest('[data-arch]');
        if (!button || window.matchMedia('(pointer: coarse)').matches) return;
        architectureState.selected = button.dataset.arch;
        renderArchitecturePanel();
        syncArchitectureState();
    });

    section.addEventListener('keydown', event => {
        const buttons = [...section.querySelectorAll('.architecture-nodes [data-arch], .architecture-mobile [data-arch]')]
            .filter(button => button.offsetParent !== null);
        const index = buttons.indexOf(event.target);
        if (index < 0) return;
        const rtl = document.dir === 'rtl';
        let next = index;
        if (event.key === 'ArrowDown' || event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = (index + 1) % buttons.length;
        if (event.key === 'ArrowUp' || event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = (index - 1 + buttons.length) % buttons.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = buttons.length - 1;
        if (next === index) return;
        event.preventDefault();
        renderArchitecture(buttons[next].dataset.arch);
        const visible = [...section.querySelectorAll('.architecture-nodes [data-arch], .architecture-mobile [data-arch]')]
            .filter(button => button.offsetParent !== null);
        visible[next]?.focus();
    });

    document.addEventListener('languagechange', () => renderArchitecture(architectureState.selected));
}

window.renderArchitecture = renderArchitecture;
window.setupArchitecture = setupArchitecture;
