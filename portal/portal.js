// Partes comuns do portal: barra do protótipo, cabeçalho, rodapé, card de anúncio,
// selo de preço contra a região e o assistente que entende a busca em texto livre.

// Os destaques da Garagem Prime são ligados no painel da loja (No VitrineMob).
const DESTAQUES = new Set(JSON.parse(localStorage.getItem('vm-destaques') ?? '[1,3]'));
const ANUNCIOS = anunciosPortal().map((a) => (a.loja === 'garagem-prime' ? { ...a, destaque: DESTAQUES.has(a.id) } : a)).map((a) => {
    const loja = lojaRede(a.loja);
    // A média da região vem do estoque público de todas as lojas; aqui ela é simulada.
    const h = [...a.uid].reduce((s, c) => s + c.charCodeAt(0), 0);
    const media = a.loja === 'garagem-prime' ? a.mercado.media : Math.round((a.preco * (0.96 + (h % 9) / 100)) / 100) * 100;
    return { ...a, lojaNome: loja.nome, cidade: loja.cidade, uf: loja.uf, media };
});
const anuncio = (uid) => ANUNCIOS.find((a) => a.uid === uid);
const CIDADES = [...new Set(LOJAS_REDE.map((l) => l.cidade))];

function seloPreco(a) {
    const d = a.preco / a.media - 1;
    if (d <= -0.02) return `<span class="selo bom"><i class="ri-arrow-down-line"></i> Bom preço</span>`;
    if (d <= 0.02) return `<span class="selo justo"><i class="ri-scales-3-line"></i> Preço justo</span>`;
    return `<span class="selo acima"><i class="ri-arrow-up-line"></i> Acima da média</span>`;
}

function protoBar() {
    return `<div class="proto-bar"><div class="wrap">
        <span><b>Protótipo VitrineMob</b> · portal que junta o estoque dos sites das lojas</span>
        <nav><a href="../index.html">Início</a><a href="../loja/index.html">Site da loja</a><a href="../painel/index.html">Painel</a><a href="../app/index.html">App</a><button type="button" id="proto-reset">Restaurar dados</button></nav>
    </div></div>`;
}

function header() {
    return `<header class="header"><div class="wrap">
        <a href="index.html" class="logo"><span class="logo-mark"><i class="ri-car-fill"></i></span><span>vitrine<b>mob</b><em class="vertical">Veículos</em></span></a>
        <form class="busca-mini" action="busca.html"><i class="ri-sparkling-2-line"></i><input name="q" placeholder="Descreva o carro que você procura" value="${esc(params().q ?? '')}"></form>
        <nav><a href="busca.html">Comprar</a><a href="index.html#lojas">Lojas</a><a href="index.html#anunciar">Para lojistas</a></nav>
    </div></header>`;
}

function footer() {
    return `<footer class="footer"><div class="wrap">
        <div class="cols">
            <div><a href="index.html" class="logo"><span class="logo-mark"><i class="ri-car-fill"></i></span><span>vitrine<b>mob</b><em class="vertical">Veículos</em></span></a>
                <p>Os carros das melhores lojas da região, num lugar só. Cada anúncio vem direto do site da loja, sempre atualizado.</p></div>
            <div><h4>Comprar</h4><ul>${CATEGORIAS.slice(0, 4).map((c) => `<li><a href="busca.html?categoria=${encodeURIComponent(c)}">${c}</a></li>`).join('')}</ul></div>
            <div><h4>Cidades</h4><ul>${CIDADES.map((c) => `<li><a href="busca.html?cidade=${encodeURIComponent(c)}">${c}</a></li>`).join('')}</ul></div>
            <div><h4>Para lojistas</h4><ul><li><a href="index.html#anunciar">Como anunciar</a></li><li><a href="../painel/login.html">Entrar no painel</a></li><li>Site, leads e anúncios num só lugar</li></ul></div>
        </div>
        <div class="bottom"><span>© ${new Date().getFullYear()} VitrineMob · protótipo com dados fictícios</span><span>O portal não guarda leads: cada contato vai para o painel da loja.</span></div>
    </div></footer>`;
}

function cardAnuncio(a) {
    return `<a class="card-v" href="veiculo.html?uid=${encodeURIComponent(a.uid)}">
        <div class="photo"><img src="${esc(src(a.fotos[0]) ?? FOTO_VAZIA)}" alt="${esc(fmt.titulo(a))}" loading="lazy">
            ${a.destaque ? '<span class="tag">Destaque</span>' : ''}
            ${a.status === 'reservado' ? '<span class="tag ink right">Reservado</span>' : ''}</div>
        <div class="body">
            <h3>${esc(fmt.titulo(a))}</h3>
            <div class="versao">${esc(a.versao)}</div>
            <div class="specs"><span>${fmt.anos(a)}</span><span>${fmt.km(a.km)}</span><span>${esc(a.cambio)}</span></div>
            <div class="preco">${fmt.preco(a.preco)}</div>
            <div>${seloPreco(a)}</div>
            <div class="loja"><span><b>${esc(a.lojaNome)}</b> · ${esc(a.cidade)}</span><span class="estrelas"><i class="ri-star-fill"></i> ${lojaRede(a.loja).nota.toLocaleString('pt-BR')}</span></div>
        </div></a>`;
}

// O assistente lê o pedido em português e transforma em filtros.
function interpretar(texto) {
    const t = (texto ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const f = {};
    const chips = [];
    if (/\bsuv\b/.test(t)) f.categoria = 'SUV';
    else if (/seda|sedan/.test(t)) f.categoria = 'Sedã';
    else if (/hatch/.test(t)) f.categoria = 'Hatch';
    else if (/picape|pickup|caminhonete|4x4/.test(t)) f.categoria = 'Picape';
    else if (/familia|filhos|cadeirinha|porta-malas/.test(t)) { f.categoria = 'SUV'; chips.push('espaço para a família'); }
    else if (/primeiro carro|economico|cidade|gastar pouco/.test(t)) { f.categoria = 'Hatch'; chips.push('econômico'); }
    const marca = MARCAS.find((m) => t.includes(m.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')));
    if (marca) f.marca = marca;
    const modelo = [...new Set(ANUNCIOS.map((a) => a.modelo))].find((m) => t.includes(m.toLowerCase()));
    if (modelo) f.modelo = modelo;
    const p = t.match(/(?:ate|max(?:imo)?|por)\s*(?:r\$\s*)?(\d+(?:[.,]\d+)?)\s*(mil|k)?/);
    if (p) { let v = parseFloat(p[1].replace('.', '').replace(',', '.')); if (p[2] || v < 1000) v *= 1000; f.max = Math.round(v); }
    if (/automatic|cvt/.test(t)) f.cambio = 'Automático';
    if (/manual/.test(t)) f.cambio = 'Manual';
    if (/diesel/.test(t)) f.combustivel = 'Diesel';
    if (/pouco km|baixa km|baixa quilometragem|seminovo novo/.test(t)) { f.kmMax = 40000; chips.push('até 40 mil km'); }
    const cidade = CIDADES.find((c) => t.includes(c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')));
    if (cidade) f.cidade = cidade;
    return { f, chips };
}

function filtrar(f) {
    return ANUNCIOS.filter((a) => (!f.categoria || a.categoria === f.categoria)
        && (!f.marca || a.marca === f.marca)
        && (!f.modelo || a.modelo === f.modelo)
        && (!f.max || a.preco <= f.max)
        && (!f.cambio || (f.cambio === 'Automático' ? a.cambio !== 'Manual' : a.cambio === f.cambio))
        && (!f.combustivel || a.combustivel === f.combustivel)
        && (!f.kmMax || a.km <= f.kmMax)
        && (!f.cidade || a.cidade === f.cidade)
        && (!f.loja || a.loja === f.loja));
}

function descreverFiltros(f, chips = []) {
    const out = [];
    if (f.categoria) out.push(f.categoria);
    if (f.marca) out.push(f.marca);
    if (f.modelo) out.push(f.modelo);
    if (f.cambio) out.push(f.cambio === 'Automático' ? 'automático' : 'manual');
    if (f.combustivel) out.push(f.combustivel.toLowerCase());
    if (f.max) out.push(`até ${fmt.mil(f.max)}`);
    if (f.cidade) out.push(`em ${f.cidade}`);
    return [...out, ...chips];
}

function toast(text, html = false, ms = 3500) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t); }
    t[html ? 'innerHTML' : 'textContent'] = text;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), ms);
}

function maskTel(v) {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
document.addEventListener('input', (e) => { if (e.target.dataset.mask === 'tel') e.target.value = maskTel(e.target.value); });

document.body.insertAdjacentHTML('afterbegin', protoBar() + header());
document.body.insertAdjacentHTML('beforeend', footer());
document.getElementById('proto-reset').addEventListener('click', () => {
    if (confirm('Voltar o estoque e os leads ao início do protótipo?')) { Store.reset(); localStorage.removeItem('vm-destaques'); location.reload(); }
});
