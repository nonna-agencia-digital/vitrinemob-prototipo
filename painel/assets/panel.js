// Moldura do painel: cabeçalho e menu do Arkanno CMS, com os módulos de vendas.
// Cada página chama painel({ ativo, titulo, subtitulo, acoes, modulo }) e preenche #conteudo.

const MENU = [
    { label: 'Início', icon: 'ri-home-5-line', href: 'index.html', key: 'inicio', mod: 'performance' },
    { title: 'Vendas' },
    { label: 'Central de Comércio', icon: 'ri-funds-line', href: 'comercio.html', key: 'comercio', mod: 'comercio', badge: 'novos' },
    { label: 'WhatsApp', icon: 'ri-whatsapp-line', href: 'whatsapp.html', key: 'whatsapp', mod: 'whatsapp', badge: 'whats' },
    { label: 'Agenda', icon: 'ri-calendar-check-line', href: 'agenda.html', key: 'agenda', mod: 'comercio' },
    { title: 'Inteligência' },
    { label: 'Análise de atendimento', icon: 'ri-chat-check-line', href: 'analise.html', key: 'analise', mod: 'analise' },
    { label: 'Central de Campanhas', icon: 'ri-megaphone-line', href: 'campanhas.html', key: 'campanhas', mod: 'campanhas' },
    { label: 'Rastreamento', icon: 'ri-route-line', href: 'rastreamento.html', key: 'rastreamento', mod: 'rastreamento' },
    { label: 'Mercado', icon: 'ri-line-chart-line', href: 'mercado.html', key: 'mercado', mod: 'mercado' },
    { label: 'No VitrineMob', icon: 'ri-store-2-line', href: 'portal.html', key: 'portal', mod: 'portal' },
    { title: 'Estoque' },
    { label: 'Veículos', icon: 'ri-car-line', href: 'veiculos.html', key: 'veiculos' },
    { label: 'Novo veículo', icon: 'ri-add-circle-line', href: 'veiculo.html', key: 'novo' },
    { title: 'Site' },
    { label: 'Páginas', icon: 'ri-pages-line', demo: 'Páginas: Início, Estoque, Contato e as demais, montadas no editor visual do Arkanno CMS.' },
    { label: 'Aparência', icon: 'ri-palette-line', demo: 'Aparência: cores, fontes e botões da marca, aplicados ao site inteiro.' },
    { label: 'SEO do site', icon: 'ri-search-eye-line', demo: 'SEO do site: nota por página e por veículo, redirecionamentos e sitemap.' },
    { label: 'Formulários', icon: 'ri-file-list-3-line', demo: 'Formulários: interesse no veículo, avaliação do usado e financiamento, todos ligados à Central de Comércio.' },
    { title: 'Sistema' },
    { label: 'Módulos e pacote', icon: 'ri-puzzle-2-line', href: 'modulos.html', key: 'modulos' },
    { label: 'Equipe', icon: 'ri-team-line', demo: 'Equipe: dono, gerente e vendedores, cada um com o que pode ver e fazer. A equipe Nonna entra com acesso registrado.' },
];

const modOn = (key) => !key || Store.modulos()[key] !== false;

function painel({ ativo, titulo, subtitulo = '', acoes = '', modulo = null }) {
    const leads = Store.leads();
    const novos = leads.filter((l) => l.etapa === 'novo').length;
    const conversas = Store.conversas();
    const whats = Object.values(conversas).filter((c) => c.at(-1)?.de === 'cliente').length;
    const badges = { novos, whats };
    const brand = '<img src="assets/img/arkanno-simbolo.svg" alt="" class="arkanno-symbol"><h3 class="arkanno-name mb-0" aria-label="Arkanno CMS"><img src="assets/img/arkanno-nome-fundo-claro.svg" alt="" class="on-light"><img src="assets/img/arkanno-nome-fundo-escuro.svg" alt="" class="on-dark"><span>CMS</span></h3>';
    const itens = MENU.map((m) => {
        if (m.title) return `<li class="pe-menu-title">${m.title}</li>`;
        const on = modOn(m.mod);
        const n = m.badge ? badges[m.badge] : 0;
        const badge = !on ? '<i class="ri-lock-2-line ms-auto text-muted"></i>' : n ? `<span class="badge bg-danger rounded-pill ms-auto">${n}</span>` : '';
        return `<li class="pe-slide"><a href="${m.href ?? '#'}" class="pe-nav-link ${m.key === ativo ? 'active' : ''}" ${m.demo ? `data-demo="${esc(m.demo)}"` : ''}><i class="${m.icon} pe-nav-icon"></i><span class="pe-nav-content d-flex w-100 align-items-center">${m.label}${badge}</span></a></li>`;
    }).join('');

    const ultimos = leads.filter((l) => l.etapa === 'novo').slice(0, 5);
    document.body.insertAdjacentHTML('afterbegin', `
    <div class="proto-strip"><b>Protótipo VitrineMob</b><a href="../index.html">Início</a><a href="../loja/index.html" target="_blank">Site da loja</a><a href="../portal/index.html" target="_blank">Portal</a><a href="../app/index.html" target="_blank">App</a><button type="button" id="proto-reset">Restaurar dados</button></div>
    <div id="layout-wrapper">
        <header class="app-header" id="appHeader"><div class="container-fluid w-100 px-0 px-md-2"><div class="d-flex justify-content-between align-items-center">
            <div class="d-inline-flex align-items-center gap-2">
                <a href="index.html" class="align-items-center logo-main d-none me-5 gap-2">${brand}</a>
                <button type="button" class="vertical-toggle btn text-muted rounded-circle icon-btn" id="toggleSidebar" aria-label="Abrir ou fechar o menu"><i class="ri-menu-2-line fs-4"></i></button>
                <div class="d-none d-lg-flex align-items-center gap-2 ms-2"><span class="fw-semibold">${esc(LOJA.nome)}</span><span class="text-muted fs-13">${esc(LOJA.dominio)}</span><span class="badge bg-primary-subtle text-primary ms-1">Pacote ${esc(LOJA.pacote)}</span></div>
            </div>
            <div class="flex-shrink-0 d-flex align-items-center gap-1 gap-md-3">
                <a href="../loja/index.html" target="_blank" class="btn btn-sm btn-light d-none d-md-inline-flex align-items-center gap-1"><i class="ri-external-link-line"></i> Ver o site</a>
                <div class="position-relative">
                    <button type="button" class="btn btn-light btn-sm rounded-circle position-relative bell" id="bell" aria-label="Avisos"><i class="ri-notification-3-line fs-5"></i>${novos ? `<span class="bell-dot">${novos}</span>` : ''}</button>
                    <div class="bell-menu card shadow" id="bell-menu"><div class="card-header py-2 fw-semibold fs-14">Leads esperando resposta</div>
                        ${ultimos.length ? ultimos.map((l) => `<a class="bell-item" href="lead.html?id=${l.id}"><span class="avatar-xs bg-danger-subtle text-danger">${iniciais(l.nome)}</span><span><b>${esc(l.nome)}</b><br><span class="text-muted fs-12">${esc(origem(l.origem).nome)} · ${fmt.ha(l.criado)}</span></span></a>`).join('') : '<div class="p-3 text-muted fs-13">Nenhum lead novo.</div>'}
                    </div>
                </div>
                <span class="d-flex align-items-center gap-2"><span class="text-end mt-2 d-none d-md-block"><span class="user-name d-block lh-1 fs-14">Carlos</span><span class="text-muted fw-normal fs-13">Gerente</span></span>
                <span class="avatar-initials h-40px w-40px rounded-circle d-flex justify-content-center align-items-center bg-primary-subtle text-primary fw-semibold">CM</span></span>
            </div>
        </div></div></header>
        <div class="header-wrapper"></div>
        <aside class="pe-app-sidebar" id="sidebar">
            <div class="pe-app-sidebar-logo px-5 d-flex align-items-center position-relative"><a href="index.html" class="d-flex gap-2 align-items-center logo-main">${brand}</a></div>
            <nav class="pe-app-sidebar-menu nav nav-pills" id="sidebar-simplebar"><div class="d-flex align-items-start flex-column w-100"><ul class="pe-main-menu list-unstyled">
                ${itens}
                <li class="pe-menu-title"></li>
                <li class="pe-slide"><a href="login.html" class="pe-nav-link"><i class="ri-logout-box-r-line pe-nav-icon"></i><span class="pe-nav-content">Sair</span></a></li>
            </ul></div></nav>
        </aside>
        <main class="app-wrapper"><div class="container-fluid">
            <div class="main-breadcrumb d-flex flex-wrap align-items-center my-4 position-relative gap-3">
                <div class="flex-grow-1"><h2 class="breadcrumb-title mb-1 fs-18">${titulo}</h2>${subtitulo ? `<p class="text-muted mb-0 fs-13">${subtitulo}</p>` : ''}</div>
                <div class="flex-shrink-0 d-flex gap-2 flex-wrap">${modOn(modulo) ? acoes : ''}</div>
            </div>
            <div id="conteudo"></div>
        </div>
        <footer class="footer"><div class="container-fluid"><div class="d-flex justify-content-between align-items-center gap-2 fs-13"><span>Arkanno CMS · módulos VitrineMob</span><span class="text-muted d-none d-sm-block">Todos os dados desta loja ficam neste site.</span></div></div></footer>
        </main>
    </div>
    <div class="toast-proto" id="toast"></div>`);

    document.getElementById('proto-reset').onclick = () => {
        if (confirm('Voltar todos os dados do protótipo ao início?')) { Store.reset(); location.reload(); }
    };
    document.getElementById('toggleSidebar').onclick = () => document.body.classList.toggle('proto-menu-open');
    document.getElementById('bell').onclick = (e) => { e.stopPropagation(); document.getElementById('bell-menu').classList.toggle('show'); };
    document.addEventListener('click', () => document.getElementById('bell-menu').classList.remove('show'));
    document.addEventListener('click', (e) => {
        const a = e.target.closest('[data-demo]');
        if (!a) return;
        e.preventDefault();
        avisar(a.dataset.demo, 5000);
    });

    const el = document.getElementById('conteudo');
    if (!modOn(modulo)) {
        const m = MODULOS.find((x) => x.key === modulo);
        el.innerHTML = `<div class="card"><div class="card-body text-center py-5">
            <span class="stat-icon bg-primary-subtle text-primary mx-auto mb-3"><i class="${m.icon}"></i></span>
            <h4>${esc(m.nome)} não está no seu pacote</h4>
            <p class="text-muted mx-auto" style="max-width:520px">${esc(m.desc)} Disponível no pacote ${m.pacotes.join(' ou ')}.</p>
            <a href="modulos.html" class="btn btn-primary">Ver módulos e pacotes</a></div></div>`;
        return null;
    }
    return el;
}

function avisar(texto, ms = 3200) {
    const t = document.getElementById('toast');
    t.textContent = texto;
    t.classList.add('show');
    clearTimeout(avisar.timer);
    avisar.timer = setTimeout(() => t.classList.remove('show'), ms);
}

// Peças comuns das telas.
const badgeStatus = (s) => ({ disponivel: 'bg-success-subtle text-success', reservado: 'bg-warning-subtle text-warning', vendido: 'bg-secondary-subtle text-secondary' })[s];
const badgeEtapa = (k) => { const e = etapa(k); return `<span class="badge bg-${e.cor}-subtle text-${e.cor}">${e.nome}</span>`; };
const badgeTemp = (t) => ({ quente: '<span class="badge bg-danger-subtle text-danger"><i class="ri-fire-line"></i> Quente</span>', morno: '<span class="badge bg-warning-subtle text-warning"><i class="ri-temp-cold-line"></i> Morno</span>', frio: '<span class="badge bg-info-subtle text-info"><i class="ri-snowy-line"></i> Frio</span>' })[t] ?? '';
const badgeOrigem = (k) => { const o = origem(k); return `<span class="badge bg-light text-body"><i class="${o.icon}"></i> ${esc(o.nome)}</span>`; };
const avatar = (nome, cor = 'primary', tam = '') => `<span class="avatar-xs ${tam} bg-${cor}-subtle text-${cor}">${iniciais(nome)}</span>`;

function stat(icon, cor, rotulo, numero, extra = '', delta = null) {
    const d = delta == null ? '' : `<span class="fs-12 ms-1 ${delta.bom ? 'text-success' : 'text-danger'}"><i class="${delta.up ? 'ri-arrow-up-line' : 'ri-arrow-down-line'}"></i>${delta.texto}</span>`;
    return `<div class="card h-100"><div class="card-body d-flex gap-3 align-items-center">
        <span class="stat-icon bg-${cor}-subtle text-${cor}"><i class="${icon}"></i></span>
        <div class="min-w-0"><div class="text-muted fs-13">${rotulo}</div><div class="fs-22 fw-semibold lh-sm">${numero}${d}</div><div class="fs-12 text-muted">${extra}</div></div></div></div>`;
}

function iaCard(titulo, corpo, acoes = '') {
    return `<div class="ia-card"><div class="ia-head"><i class="ri-sparkling-2-fill"></i> ${titulo}</div><div class="ia-body">${corpo}</div>${acoes ? `<div class="ia-actions">${acoes}</div>` : ''}</div>`;
}

const thumb = (v, cls = 'thumb-v') => `<img class="${cls}" src="${esc(src(v.fotos[0]) ?? FOTO_VAZIA)}" alt="">`;

// Números do mês, usados no início e na performance.
function numerosMes() {
    const leads = Store.leads();
    const d30 = leads.filter((l) => Date.now() - new Date(l.criado) < 30 * DIA);
    const vendidos = d30.filter((l) => l.etapa === 'vendido');
    const respondidos = d30.filter((l) => l.resposta_min != null);
    const invest = CAMPANHAS.reduce((s, c) => s + c.invest, 0);
    return {
        leads: d30, vendidos,
        vendas: vendidos.length,
        faturamento: vendidos.reduce((s, l) => s + l.valor, 0),
        resposta: Math.round(respondidos.reduce((s, l) => s + l.resposta_min, 0) / (respondidos.length || 1)),
        invest,
    };
}
