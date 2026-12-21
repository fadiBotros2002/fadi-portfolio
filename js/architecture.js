/** Conceptual architecture map. Nodes describe verified project work, not a single deployed platform. */
const ARCHITECTURE_NODES = [
    {
        id: 'clients',
        projects: ['odoo-kds', 'visionmate', 'wazefni']
    },
    {
        id: 'pos',
        projects: ['odoo-kds']
    },
    {
        id: 'apis',
        projects: ['odoo-kds', 'visionmate', 'smart-expense']
    },
    {
        id: 'auth',
        projects: ['visionmate', 'civil-registry']
    },
    {
        id: 'logic',
        projects: ['odoo-kds', 'odoo-food-wms', 'graduation-system']
    },
    {
        id: 'laravel',
        projects: ['visionmate', 'wazefni', 'smart-expense', 'graduation-system']
    },
    {
        id: 'odoo',
        projects: ['odoo-kds', 'odoo-food-wms']
    },
    {
        id: 'owl',
        projects: ['odoo-kds']
    },
    {
        id: 'bus',
        projects: ['odoo-kds']
    },
    {
        id: 'databases',
        projects: ['odoo-food-wms', 'visionmate', 'civil-registry']
    },
    {
        id: 'queues',
        projects: ['smart-expense']
    },
    {
        id: 'automation',
        projects: ['proxmox-alerts']
    },
    {
        id: 'integrations',
        projects: ['visionmate', 'proxmox-alerts', 'odoo-kds']
    }
];

function architectureCopy(id, field) {
    return I18n.t('architecture.nodes.' + id + '.' + field);
}

function renderArchitecture(selectedId) {
    const flow = document.getElementById('architecture-flow');
    const panel = document.getElementById('architecture-panel');
    if (!flow || !panel) return;

    const selected = ARCHITECTURE_NODES.some(node => node.id === selectedId)
        ? selectedId
        : ARCHITECTURE_NODES[0].id;

    flow.innerHTML = ARCHITECTURE_NODES.map((node, index) => {
        const title = escapeHtml(architectureCopy(node.id, 'title'));
        const current = node.id === selected;
        return `<li>
            <button type="button" class="arch-node${current ? ' is-active' : ''}" data-arch="${node.id}"
                aria-pressed="${current}" aria-controls="architecture-panel">
                <span class="arch-node__index">${String(index + 1).padStart(2, '0')}</span>
                <span class="arch-node__title">${title}</span>
            </button>
        </li>`;
    }).join('');

    const node = ARCHITECTURE_NODES.find(item => item.id === selected);
    const links = node.projects.map(id => {
        const title = escapeHtml(I18n.data.projects?.items?.[id]?.title || id);
        return `<a href="#project-${escapeHtml(id)}">${title}</a>`;
    }).join(' · ');

    panel.innerHTML = `
        <p class="architecture-note">${escapeHtml(I18n.t('architecture.conceptual'))}</p>
        <h3>${escapeHtml(architectureCopy(node.id, 'title'))}</h3>
        <p>${escapeHtml(architectureCopy(node.id, 'body'))}</p>
        <p class="architecture-related"><span>${escapeHtml(I18n.t('architecture.related'))}</span> ${links}</p>
    `;
}

function setupArchitecture() {
    const section = document.getElementById('architecture');
    if (!section) return;
    renderArchitecture('clients');
    section.addEventListener('click', event => {
        const button = event.target.closest('[data-arch]');
        if (!button) return;
        renderArchitecture(button.dataset.arch);
        button.focus();
    });
    section.addEventListener('keydown', event => {
        const buttons = [...section.querySelectorAll('[data-arch]')];
        const index = buttons.indexOf(event.target);
        if (index < 0) return;
        const rtl = document.dir === 'rtl';
        let next = index;
        if (event.key === 'ArrowDown' || event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = (index + 1) % buttons.length;
        if (event.key === 'ArrowUp' || event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = (index - 1 + buttons.length) % buttons.length;
        if (next === index) return;
        event.preventDefault();
        renderArchitecture(buttons[next].dataset.arch);
        section.querySelector(`[data-arch="${buttons[next].dataset.arch}"]`)?.focus();
    });
}

window.renderArchitecture = renderArchitecture;
window.setupArchitecture = setupArchitecture;
