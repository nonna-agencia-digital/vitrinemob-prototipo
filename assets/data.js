// Dados do protótipo VitrineMob: a loja, o estoque, os leads, as conversas, as
// campanhas e o mercado. Tudo é fictício e fica no navegador (localStorage):
// o que acontece no site ou no portal aparece no painel. "Restaurar dados" volta ao início.

const BASE = new URL('..', document.currentScript.src).href;
const src = (f) => (f && f.startsWith('assets/') ? BASE + f : f);
const DIA = 86400000;
const HORA = 3600000;

// Números sempre iguais a cada carga: um gerador com semente fixa.
function rng(seed) {
    return () => {
        seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

const LOJA = {
    nome: 'Garagem Prime',
    dominio: 'garagemprime.com.br',
    slogan: 'Seminovos com procedência e garantia',
    cidade: 'Videira - SC',
    endereco: 'Av. Manoel Roque, 1500 - Centro, Videira - SC',
    telefone: '(49) 3533-0000',
    whatsapp: '5549999990000',
    email: 'contato@garagemprime.com.br',
    horario: 'Seg a sex, 8h às 18h · Sáb, 8h às 12h',
    instagram: 'garagemprime',
    pacote: 'Inteligência',
};

const VENDEDORES = [
    { id: 1, nome: 'Carlos Menezes', curto: 'Carlos', papel: 'Gerente', cor: 'primary' },
    { id: 2, nome: 'Bruna Alves', curto: 'Bruna', papel: 'Vendedora', cor: 'success' },
    { id: 3, nome: 'Diego Ramos', curto: 'Diego', papel: 'Vendedor', cor: 'warning' },
    { id: 4, nome: 'Lívia Fontana', curto: 'Lívia', papel: 'Vendedora', cor: 'info' },
];
const vendedor = (id) => VENDEDORES.find((v) => v.id === Number(id));

const OPCIONAIS = [
    'Ar-condicionado', 'Direção elétrica', 'Vidros elétricos', 'Travas elétricas', 'Alarme', 'Airbag duplo', 'Airbags laterais',
    'Freios ABS', 'Controle de tração', 'Controle de estabilidade', 'Câmera de ré', 'Sensor de estacionamento', 'Central multimídia',
    'Apple CarPlay e Android Auto', 'Bancos de couro', 'Teto solar', 'Rodas de liga leve', 'Piloto automático', 'Chave presencial',
    'Faróis de LED', 'Ar digital', 'Carregador por indução', 'Tração 4x4', 'Banco elétrico',
];
const MARCAS = ['Chevrolet', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Jeep', 'Nissan', 'Renault', 'Toyota', 'Volkswagen', 'BMW', 'Mercedes-Benz', 'Peugeot', 'Citroën', 'Mitsubishi', 'Caoa Chery', 'BYD'];
const CATEGORIAS = ['SUV', 'Sedã', 'Hatch', 'Picape', 'Utilitário'];
const CAMBIOS = ['Automático', 'Manual', 'CVT'];
const COMBUSTIVEIS = ['Flex', 'Gasolina', 'Diesel', 'Híbrido', 'Elétrico'];

// Estoque da Garagem Prime. dias = há quantos dias está no estoque; media = média da
// região calculada pelo portal; fipe = tabela de referência; giro = dias médios para vender o modelo na rede.
const VEICULOS_INICIAIS = [
    { marca: 'Jeep', modelo: 'Compass', versao: 'Longitude 1.3 Turbo', ano_fab: 2022, ano_mod: 2023, km: 38500, preco: 149900, cambio: 'Automático', combustivel: 'Flex', categoria: 'SUV', cor: 'Cinza', destaque: true, opc: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 19], fotos: ['compass'], dias: 12, media: 152800, fipe: 151300, giro: 24, buscas: 1840 },
    { marca: 'Toyota', modelo: 'Corolla', versao: 'XEi 2.0 Flex', ano_fab: 2021, ano_mod: 2022, km: 52300, preco: 134900, cambio: 'CVT', combustivel: 'Flex', categoria: 'Sedã', cor: 'Branco', destaque: true, opc: [0, 1, 2, 3, 5, 7, 8, 9, 10, 12, 13, 16, 17, 18], fotos: ['corolla', [3, 1, 2]], dias: 47, media: 127400, fipe: 129800, giro: 29, buscas: 1210 },
    { marca: 'Volkswagen', modelo: 'T-Cross', versao: 'Highline 250 TSI', ano_fab: 2023, ano_mod: 2023, km: 21000, preco: 139500, cambio: 'Automático', combustivel: 'Flex', categoria: 'SUV', cor: 'Azul', destaque: true, opc: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20], fotos: ['tcross'], dias: 8, media: 141200, fipe: 142900, giro: 21, buscas: 1530 },
    { marca: 'Honda', modelo: 'HR-V', versao: 'EXL 1.5 Turbo', ano_fab: 2023, ano_mod: 2024, km: 15800, preco: 168900, cambio: 'CVT', combustivel: 'Flex', categoria: 'SUV', cor: 'Preto', destaque: true, opc: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21], fotos: ['hrv'], dias: 5, media: 171500, fipe: 169900, giro: 19, buscas: 1395 },
    { marca: 'Chevrolet', modelo: 'Onix Plus', versao: 'LTZ 1.0 Turbo', ano_fab: 2022, ano_mod: 2022, km: 41000, preco: 82900, cambio: 'Automático', combustivel: 'Flex', categoria: 'Sedã', cor: 'Branco', destaque: false, opc: [0, 1, 2, 3, 4, 5, 7, 10, 12, 13, 16], fotos: ['onix'], dias: 63, media: 79800, fipe: 81200, giro: 18, buscas: 2210 },
    { marca: 'Fiat', modelo: 'Toro', versao: 'Volcano 2.0 Diesel 4x4', ano_fab: 2021, ano_mod: 2022, km: 67200, preco: 154900, cambio: 'Automático', combustivel: 'Diesel', categoria: 'Picape', cor: 'Prata', destaque: true, opc: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 22], fotos: ['toro'], dias: 21, media: 156900, fipe: 158400, giro: 26, buscas: 1680 },
    { marca: 'Hyundai', modelo: 'HB20', versao: 'Platinum 1.0 TGDI', ano_fab: 2023, ano_mod: 2023, km: 18900, preco: 92500, cambio: 'Automático', combustivel: 'Flex', categoria: 'Hatch', cor: 'Branco', destaque: false, opc: [0, 1, 2, 3, 5, 7, 8, 9, 10, 12, 13, 16, 17, 19], fotos: ['hb20'], dias: 15, media: 91900, fipe: 93400, giro: 17, buscas: 1960 },
    { marca: 'Toyota', modelo: 'Hilux', versao: 'SRX 2.8 Diesel 4x4', ano_fab: 2020, ano_mod: 2021, km: 89000, preco: 239900, cambio: 'Automático', combustivel: 'Diesel', categoria: 'Picape', cor: 'Preto', destaque: false, opc: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 22, 23], fotos: ['hilux', [3, 1, 2]], dias: 88, media: 226500, fipe: 231700, giro: 33, buscas: 870 },
    { marca: 'Volkswagen', modelo: 'Virtus', versao: 'Comfortline 200 TSI', ano_fab: 2021, ano_mod: 2021, km: 54700, preco: 94900, cambio: 'Automático', combustivel: 'Flex', categoria: 'Sedã', cor: 'Prata', destaque: false, opc: [0, 1, 2, 3, 5, 7, 8, 9, 11, 12, 13, 16, 17], fotos: ['virtus'], dias: 34, media: 93500, fipe: 95100, giro: 23, buscas: 940 },
    { marca: 'Renault', modelo: 'Kwid', versao: 'Zen 1.0', ano_fab: 2022, ano_mod: 2023, km: 29500, preco: 58900, cambio: 'Manual', combustivel: 'Flex', categoria: 'Hatch', cor: 'Laranja', destaque: false, opc: [0, 1, 2, 3, 5, 7], fotos: ['kwid'], dias: 9, media: 59900, fipe: 60300, giro: 14, buscas: 1120 },
    { marca: 'Nissan', modelo: 'Kicks', versao: 'Advance 1.6 CVT', ano_fab: 2022, ano_mod: 2023, km: 33400, preco: 109900, cambio: 'CVT', combustivel: 'Flex', categoria: 'SUV', cor: 'Cinza', destaque: false, opc: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 16, 17], fotos: ['kicks'], dias: 27, media: 107900, fipe: 110500, giro: 22, buscas: 1290 },
    { marca: 'Ford', modelo: 'Ranger', versao: 'XLT 3.2 Diesel 4x4', ano_fab: 2019, ano_mod: 2020, km: 102000, preco: 179900, cambio: 'Automático', combustivel: 'Diesel', categoria: 'Picape', cor: 'Branco', destaque: false, status: 'reservado', opc: [0, 1, 2, 3, 5, 7, 8, 9, 10, 12, 16, 17, 22], fotos: ['ranger'], dias: 40, media: 176200, fipe: 181000, giro: 31, buscas: 760 },
];

const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function veiculoInicial(v, i) {
    const [nome, ordem = [1, 2, 3]] = v.fotos;
    return {
        id: i + 1,
        marca: v.marca, modelo: v.modelo, versao: v.versao, ano_fab: v.ano_fab, ano_mod: v.ano_mod, km: v.km, preco: v.preco,
        cambio: v.cambio, combustivel: v.combustivel, categoria: v.categoria, cor: v.cor, portas: 4, final_placa: (i * 7) % 10,
        opcionais: v.opc.map((o) => OPCIONAIS[o]),
        descricao: `${v.marca} ${v.modelo} ${v.versao} ${v.ano_fab}/${v.ano_mod}, revisado, com laudo cautelar aprovado e garantia de 1 ano para motor e câmbio. Aceitamos seu carro na troca e financiamos em até 60 vezes.`,
        fotos: ordem.map((n) => `assets/img/${nome}-${n}.jpg`),
        destaque: v.destaque, status: v.status ?? 'disponivel', publicado: true,
        visitas: 120 + ((i * 197) % 780),
        criado: new Date(Date.now() - v.dias * DIA).toISOString(),
        mercado: { media: v.media, fipe: v.fipe, giro: v.giro, buscas: v.buscas },
    };
}

// ---- Leads ----------------------------------------------------------------

const ORIGENS = [
    { key: 'portal', nome: 'Portal VitrineMob', icon: 'ri-store-2-line', peso: 28 },
    { key: 'meta', nome: 'Meta Ads', icon: 'ri-meta-line', peso: 24 },
    { key: 'google', nome: 'Google Ads', icon: 'ri-google-line', peso: 16 },
    { key: 'site', nome: 'Site (busca orgânica)', icon: 'ri-global-line', peso: 14 },
    { key: 'whatsapp', nome: 'WhatsApp direto', icon: 'ri-whatsapp-line', peso: 10 },
    { key: 'indicacao', nome: 'Indicação', icon: 'ri-user-shared-line', peso: 8 },
];
const origem = (k) => ORIGENS.find((o) => o.key === k) ?? ORIGENS[3];

const CAMPANHAS = [
    { id: 'meta-catalogo', canal: 'meta', nome: 'Estoque dinâmico · SUVs e picapes', tipo: 'Anúncios de catálogo', status: 'ativa', invest: 3180, impressoes: 148200, cliques: 4120 },
    { id: 'meta-feirao', canal: 'meta', nome: 'Feirão de dezembro · cadastro', tipo: 'Cadastro no Meta', status: 'ativa', invest: 2240, impressoes: 96500, cliques: 2380 },
    { id: 'meta-remarketing', canal: 'meta', nome: 'Remarketing · visitou um carro', tipo: 'Conversa no WhatsApp', status: 'ativa', invest: 940, impressoes: 31800, cliques: 1460 },
    { id: 'google-pesquisa', canal: 'google', nome: 'Pesquisa · seminovos em Videira', tipo: 'Rede de pesquisa', status: 'ativa', invest: 1860, impressoes: 18400, cliques: 1320 },
    { id: 'google-pmax', canal: 'google', nome: 'Performance Max · estoque', tipo: 'Performance Max', status: 'pausada', invest: 1120, impressoes: 64300, cliques: 980 },
];
const campanha = (id) => CAMPANHAS.find((c) => c.id === id);

const ETAPAS = [
    { key: 'novo', nome: 'Novo', cor: 'danger' },
    { key: 'atendimento', nome: 'Em atendimento', cor: 'primary' },
    { key: 'visita', nome: 'Visita marcada', cor: 'info' },
    { key: 'proposta', nome: 'Proposta', cor: 'warning' },
    { key: 'vendido', nome: 'Vendido', cor: 'success' },
    { key: 'perdido', nome: 'Perdido', cor: 'secondary' },
];
const etapa = (k) => ETAPAS.find((e) => e.key === k);

const NOMES = ['Mariana Costa', 'Rafael Lima', 'Juliana Martins', 'Pedro Henrique', 'Ana Paula Souza', 'Lucas Ferreira', 'Camila Rocha', 'Thiago Bortolini', 'Fernanda Zanella', 'Gustavo Pereira', 'Patrícia Dalla Costa', 'Rodrigo Tessaro', 'Aline Werner', 'Marcelo Kunz', 'Vanessa Basso', 'Eduardo Pagliosa', 'Larissa Fritzen', 'André Cecchin', 'Bianca Sartori', 'Fábio Grando', 'Renata Lazzari', 'Jonas Becker', 'Tatiane Mognon', 'Vinícius Dal Pra', 'Daniela Zortea', 'Leandro Bassani', 'Priscila Muller', 'Henrique Spagnol', 'Gabriela Andreola', 'Maurício Lunardi', 'Simone Ghisi', 'Alexandre Rech', 'Jéssica Piovesan', 'Roberto Gasparin', 'Carla Fiorentin', 'Felipe Zanatta', 'Natália Bonetti', 'Sérgio Taufer', 'Elaine Pasa', 'Otávio Berti', 'Kelly Cadore', 'Mateus Sbardelotto', 'Luana Pertile', 'Ricardo Zago', 'Débora Biasi', 'César Dallagnol', 'Isabela Tonial', 'Wagner Pozzo', 'Paula Comin', 'Diogo Marcon', 'Letícia Veronese', 'Murilo Bampi', 'Sabrina Lago', 'Jean Fachini', 'Cristiane Ferrari', 'Bruno Tomazi'];

const MOTIVOS_PERDA = ['Comprou em outra loja', 'Financiamento recusado', 'Desistiu da compra', 'Preço acima do orçamento', 'Não respondeu mais'];
const TROCAS = ['Gol 2017', 'Onix 2019', 'Uno 2015', 'Sandero 2018', 'Palio 2014', 'HB20 2018', 'Ka 2019', 'Fox 2016', 'Prisma 2017', 'Strada 2016'];

function leadsIniciais(veiculos) {
    const r = rng(42);
    const pesoTotal = ORIGENS.reduce((s, o) => s + o.peso, 0);
    const sortearOrigem = () => {
        let x = r() * pesoTotal;
        for (const o of ORIGENS) { x -= o.peso; if (x <= 0) return o.key; }
        return 'site';
    };
    return NOMES.map((nome, i) => {
        const horas = Math.round(i < 6 ? [0.3, 1.2, 2.5, 4, 7, 20][i] : 20 + (i - 5) * 12.4 + (r() - 0.5) * 34);
        const o = sortearOrigem();
        const camp = o === 'meta' ? pick(r, ['meta-catalogo', 'meta-feirao', 'meta-remarketing']) : o === 'google' ? pick(r, ['google-pesquisa', 'google-pmax']) : null;
        const v = veiculos[Math.floor(r() * veiculos.length)];
        const idadeDias = horas / 24;
        let e;
        if (i < 3) e = 'novo';
        else if (idadeDias < 2) e = pick(r, ['atendimento', 'atendimento', 'visita']);
        else if (idadeDias < 8) e = pick(r, ['atendimento', 'visita', 'proposta', 'proposta', 'perdido']);
        else e = pick(r, ['vendido', 'vendido', 'vendido', 'perdido', 'perdido', 'visita', 'proposta', 'atendimento', 'perdido']);
        const vend = e === 'vendido' ? pick(r, [2, 2, 1, 4, 2, 4, 3]) : e === 'perdido' ? pick(r, [3, 3, 4, 1, 3, 2]) : VENDEDORES[i % 4].id;
        const resp = e === 'novo' ? null : Math.round([3, 4, 19, 7][vend - 1] * (0.4 + r() * 1.4));
        const temp = e === 'vendido' || e === 'proposta' || e === 'visita' ? 'quente' : pick(r, ['quente', 'morno', 'morno', 'frio']);
        const fone = `(49) 9${9 - (i % 3)}${String(100 + ((i * 37) % 900))}-${String(1000 + ((i * 7919) % 9000))}`;
        return {
            id: i + 1, nome, telefone: fone,
            email: i % 3 === 0 ? `${slug(nome).replace(/-/g, '.')}@email.com` : '',
            origem: o, campanha: camp, veiculo: v.id, etapa: e, vendedor: vend,
            temperatura: temp,
            troca: r() < 0.45 ? pick(r, TROCAS) : null,
            financia: r() < 0.55,
            resposta_min: resp,
            perda: e === 'perdido' ? pick(r, MOTIVOS_PERDA) : null,
            valor: e === 'vendido' ? v.preco - Math.round(r() * 4) * 1000 : null,
            criado: new Date(Date.now() - horas * HORA).toISOString(),
        };
    });
}

// ---- Conversas de WhatsApp --------------------------------------------------

function conversaInicial(l, v) {
    const carro = `${v.marca} ${v.modelo}`;
    const primeiro = l.nome.split(' ')[0];
    const t0 = new Date(l.criado).getTime();
    const m = (de, texto, min) => ({ de, texto, quando: new Date(t0 + min * 60000).toISOString() });
    const via = l.origem === 'portal' ? 'no VitrineMob' : l.origem === 'meta' ? 'no Instagram' : 'no site';
    const r1 = l.resposta_min ?? 4;
    const roteiros = [
        [m('cliente', `Oi! Vi o ${carro} ${via}. Ainda está disponível?`, 0),
            m('loja', `Olá, ${primeiro}! Está sim 😊 Quer que eu te mande mais fotos e o laudo cautelar?`, r1),
            m('cliente', `Quero sim. E vocês pegam meu carro na troca? Tenho um ${l.troca ?? 'Gol 2017'}.`, r1 + 6)],
        [m('cliente', `Boa tarde. Qual a entrada mínima pra financiar o ${carro}?`, 0),
            m('loja', `Boa tarde, ${primeiro}! Financiamos com entrada a partir de 20%. Você prefere parcelas em 48 ou 60 vezes?`, r1),
            m('cliente', 'Em 48. Consigo umas parcelas de até 2 mil?', r1 + 8)],
        [m('cliente', `Faz quanto à vista no ${carro}?`, 0),
            m('loja', `Oi, ${primeiro}! O preço anunciado é ${fmt.preco(v.preco)}. Você está pensando em fechar logo?`, r1),
            m('cliente', 'Se fizer um precinho melhor eu vou aí amanhã.', r1 + 14)],
        [m('cliente', `Oi, tudo bem? Dá pra fazer um test drive no ${carro} no sábado?`, 0),
            m('loja', `Tudo ótimo, ${primeiro}! Dá sim. Sábado às 9h ou às 10h30, qual fica melhor?`, r1),
            m('cliente', 'Às 9h está ótimo.', r1 + 4),
            m('loja', 'Combinado! Te mando a localização e um lembrete na sexta. Até sábado 🚗', r1 + 5)],
        [m('cliente', `O ${carro} tem algum detalhe de lataria?`, 0),
            m('loja', `Oi, ${primeiro}! Nenhum. Tem laudo cautelar aprovado e só um risco leve no para-choque traseiro, que aparece na foto 3.`, r1)],
        [m('cliente', `Bom dia! O ${carro} ainda tem garantia?`, 0),
            m('loja', `Bom dia, ${primeiro}! Tem sim: 1 ano de garantia de motor e câmbio, e a revisão dos 10 mil km por nossa conta.`, r1),
            m('cliente', 'Show. Vocês abrem sábado à tarde?', r1 + 11)],
        [m('cliente', `Quanto fica o ${carro} financiado em 60x sem entrada?`, 0),
            m('loja', `Oi, ${primeiro}! Sem entrada depende da análise do banco. Posso fazer uma simulação com seu CPF, sem compromisso?`, r1),
            m('cliente', 'Pode sim, mas eu queria dar uma entrada pequena, uns 15 mil.', r1 + 9)],
    ];
    const roteiro = roteiros[l.id % roteiros.length];
    // Lead que ainda não foi respondido só tem a mensagem do cliente.
    return l.etapa === 'novo' ? roteiro.slice(0, 1) : roteiro;
}

// Resposta sugerida pela IA para a última mensagem do cliente, com dados do estoque.
function sugestaoIA(l, v, msgs) {
    const carro = `${v.marca} ${v.modelo}`;
    const primeiro = l.nome.split(' ')[0];
    const ultima = (msgs.filter((x) => x.de === 'cliente').at(-1)?.texto ?? '').toLowerCase();
    const media = v.mercado?.media ?? v.preco;
    const abaixo = media > v.preco ? Math.round((1 - v.preco / media) * 100) : 0;
    if (ultima.includes('troca')) return { motivo: 'O cliente quer dar o carro na troca: peça os dados para avaliar e já proponha a visita.', texto: `Pegamos sim, ${primeiro}! Para avaliar seu ${l.troca ?? 'carro'}, me manda a quilometragem e 3 fotos (frente, lateral e painel). Já te envio o laudo do ${carro}, e você pode trazer o seu para avaliarmos no mesmo dia. Sábado de manhã fica bom?` };
    if (ultima.includes('entrada') || ultima.includes('parcela') || ultima.includes('financ')) {
        const entrada = Math.round(v.preco * 0.3 / 1000) * 1000;
        const parcela = Math.round(((v.preco - entrada) * 1.42) / 48 / 10) * 10;
        return { motivo: 'Pergunta sobre financiamento: a IA simulou com 30% de entrada para caber na parcela pedida.', texto: `Consegue sim! Com ${fmt.preco(entrada)} de entrada, fica em 48x de aproximadamente ${fmt.preco(parcela)} (sujeito a aprovação). Posso fazer a pré-análise agora com seu CPF, sem compromisso?` };
    }
    if (ultima.includes('vista') || ultima.includes('precinho') || ultima.includes('desconto')) return { motivo: `Pedido de desconto. O preço já está ${abaixo > 0 ? `${abaixo}% abaixo` : 'na'} da média da região: valorize antes de baixar.`, texto: `${primeiro}, esse ${carro} já está ${abaixo > 0 ? `${abaixo}% abaixo da média da região` : 'no preço médio da região'}, com laudo aprovado e 1 ano de garantia. Vindo amanhã, consigo incluir o tanque cheio e a transferência por nossa conta. Que horas você consegue passar?` };
    if (ultima.includes('sábado') || ultima.includes('abrem')) return { motivo: 'Pergunta de horário: confirme e já proponha o horário da visita.', texto: `Abrimos sábado das 8h às 12h, ${primeiro}. Quer que eu deixe o ${carro} separado e lavado para você ver às 9h ou às 10h30?` };
    if (ultima.includes('lataria') || ultima.includes('detalhe')) return { motivo: 'Conversa parada depois da resposta da loja: retome com um convite.', texto: `${primeiro}, conseguiu ver as fotos? Separei o vídeo do ${carro} rodando e o laudo completo. Quer que eu reserve um horário para você ver de perto?` };
    return { motivo: 'Cliente interessado no carro: ofereça a visita com horário.', texto: `${primeiro}, posso reservar o ${carro} para você ver amanhã? Tenho horário às 10h ou às 16h.` };
}

// ---- Estado salvo -------------------------------------------------------------

const Store = {
    KEY: 'vitrinemob-prototipo-v1',
    _cache: null,
    inicial() {
        const veiculos = VEICULOS_INICIAIS.map(veiculoInicial);
        const leads = leadsIniciais(veiculos);
        const conversas = {};
        leads.filter((l) => l.etapa !== 'vendido' && l.etapa !== 'perdido').slice(0, 14).forEach((l) => {
            conversas[l.id] = conversaInicial(l, veiculos.find((v) => v.id === l.veiculo));
        });
        const agenda = leads.filter((l) => l.etapa === 'visita').map((l, i) => ({
            id: i + 1, lead: l.id, tipo: i % 2 ? 'Test drive' : 'Visita', vendedor: l.vendedor,
            quando: new Date(new Date().setHours(9 + (i * 2) % 9, i % 2 ? 30 : 0, 0, 0) + (i % 4) * DIA).toISOString(),
        }));
        return { veiculos, leads, conversas, agenda, modulos: null, distribuicao: 'rodizio' };
    },
    load() {
        if (this._cache) return this._cache;
        try {
            const data = JSON.parse(localStorage.getItem(this.KEY));
            if (data?.veiculos && data?.leads) return (this._cache = data);
        } catch { /* dados corrompidos: volta ao início */ }
        return (this._cache = this.inicial());
    },
    save(data) {
        this._cache = data;
        try { localStorage.setItem(this.KEY, JSON.stringify(data)); return true; } catch {
            alert('O navegador não tem mais espaço para guardar fotos neste protótipo. Use fotos menores ou restaure os dados.');
            return false;
        }
    },
    reset() { localStorage.removeItem(this.KEY); this._cache = null; },

    veiculos() { return this.load().veiculos; },
    publicados() { return this.veiculos().filter((v) => v.publicado && v.status !== 'vendido'); },
    veiculo(id) { return this.veiculos().find((v) => v.id === Number(id)); },
    salvarVeiculo(v) {
        const data = this.load();
        if (!v.id) {
            v.id = Math.max(0, ...data.veiculos.map((x) => x.id)) + 1;
            v.criado = new Date().toISOString();
            v.visitas = 0;
            v.mercado = v.mercado ?? { media: Math.round(v.preco * 1.02 / 100) * 100, fipe: Math.round(v.preco * 1.03 / 100) * 100, giro: 24, buscas: 600 };
            data.veiculos.unshift(v);
        } else {
            data.veiculos = data.veiculos.map((x) => (x.id === v.id ? { ...x, ...v } : x));
        }
        return this.save(data) ? v : null;
    },
    excluirVeiculo(id) {
        const data = this.load();
        data.veiculos = data.veiculos.filter((v) => v.id !== Number(id));
        this.save(data);
    },

    leads() { return this.load().leads; },
    lead(id) { return this.leads().find((l) => l.id === Number(id)); },
    // Lead novo vindo do site, do portal ou do WhatsApp: entra no rodízio de vendedores.
    novoLead(c) {
        const data = this.load();
        const id = Math.max(0, ...data.leads.map((x) => x.id)) + 1;
        const ativos = [2, 3, 4, 1];
        const vend = ativos[id % ativos.length];
        const lead = { id, email: '', troca: null, financia: false, campanha: null, temperatura: 'morno', resposta_min: null, perda: null, valor: null, veiculo: null, origem: 'site', ...c, etapa: 'novo', vendedor: vend, criado: new Date().toISOString() };
        data.leads.unshift(lead);
        if (c.mensagem) data.conversas[id] = [{ de: 'cliente', texto: c.mensagem, quando: lead.criado }];
        this.save(data);
        return lead;
    },
    atualizarLead(id, campos) {
        const data = this.load();
        data.leads = data.leads.map((l) => (l.id === Number(id) ? { ...l, ...campos } : l));
        this.save(data);
    },

    conversa(id) { return this.load().conversas[id] ?? []; },
    conversas() { return this.load().conversas; },
    enviar(id, de, texto) {
        const data = this.load();
        (data.conversas[id] ??= []).push({ de, texto, quando: new Date().toISOString() });
        const l = data.leads.find((x) => x.id === Number(id));
        if (de === 'loja' && l && l.etapa === 'novo') { l.etapa = 'atendimento'; l.resposta_min = Math.max(1, Math.round((Date.now() - new Date(l.criado)) / 60000)); }
        this.save(data);
    },

    agenda() { return this.load().agenda; },
    agendar(item) {
        const data = this.load();
        item.id = Math.max(0, ...data.agenda.map((x) => x.id)) + 1;
        data.agenda.push(item);
        const l = data.leads.find((x) => x.id === Number(item.lead));
        if (l && ['novo', 'atendimento'].includes(l.etapa)) l.etapa = 'visita';
        this.save(data);
    },

    modulos() { return this.load().modulos ?? Object.fromEntries(MODULOS.map((m) => [m.key, m.pacotes.includes(LOJA.pacote)])); },
    ligarModulo(key, on) {
        const data = this.load();
        data.modulos = { ...this.modulos(), [key]: on };
        this.save(data);
    },
};

// ---- Módulos e pacotes --------------------------------------------------------

const PACOTES = ['Vitrine', 'Vendas', 'Inteligência'];
const MODULOS = [
    { key: 'site', nome: 'Site e estoque', icon: 'ri-car-line', desc: 'Site com domínio próprio, estoque com filtros, comparador, SEO e blog.', pacotes: ['Vitrine', 'Vendas', 'Inteligência'] },
    { key: 'portal', nome: 'Publicação no VitrineMob', icon: 'ri-store-2-line', desc: 'O estoque entra sozinho no portal, e os leads de lá chegam aqui.', pacotes: ['Vitrine', 'Vendas', 'Inteligência'] },
    { key: 'comercio', nome: 'Central de Comércio', icon: 'ri-funds-line', desc: 'Todos os leads num funil, com origem, carro de interesse e distribuição para a equipe.', pacotes: ['Vendas', 'Inteligência'] },
    { key: 'whatsapp', nome: 'WhatsApp e atendimento assistido', icon: 'ri-whatsapp-line', desc: 'Caixa de WhatsApp da loja com respostas sugeridas pela IA, que conhece o estoque.', pacotes: ['Vendas', 'Inteligência'] },
    { key: 'app', nome: 'App do vendedor', icon: 'ri-smartphone-line', desc: 'Aviso de lead novo no celular, atendimento e venda na palma da mão.', pacotes: ['Vendas', 'Inteligência'] },
    { key: 'analise', nome: 'Análise de atendimento', icon: 'ri-chat-check-line', desc: 'A IA avalia as conversas, mede o tempo de resposta e mostra as vendas que escaparam.', pacotes: ['Inteligência'] },
    { key: 'rastreamento', nome: 'Rastreamento', icon: 'ri-route-line', desc: 'Links e botões rastreados por campanha, e venda enviada de volta ao Meta e ao Google.', pacotes: ['Inteligência'] },
    { key: 'campanhas', nome: 'Central de Campanhas', icon: 'ri-megaphone-line', desc: 'Contas do Meta e do Google, custo por lead e por venda, catálogo do estoque.', pacotes: ['Inteligência'] },
    { key: 'mercado', nome: 'Inteligência de mercado', icon: 'ri-line-chart-line', desc: 'Preço contra a média da região, carros parados e o que os compradores procuram.', pacotes: ['Inteligência'] },
    { key: 'performance', nome: 'Central de Performance', icon: 'ri-dashboard-3-line', desc: 'Painel do dono: vendas, faturamento, funil, retorno por canal e ranking da equipe.', pacotes: ['Inteligência'] },
];

// ---- Mercado e desempenho ------------------------------------------------------

// O que os compradores buscaram no VitrineMob na região nos últimos 30 dias e a loja não tem.
const DEMANDA = [
    { modelo: 'Toyota Corolla Cross', buscas: 412, ofertas: 2, preco: 'R$ 150 a 175 mil' },
    { modelo: 'Jeep Renegade', buscas: 365, ofertas: 5, preco: 'R$ 95 a 120 mil' },
    { modelo: 'Fiat Strada', buscas: 351, ofertas: 3, preco: 'R$ 85 a 105 mil' },
    { modelo: 'Hyundai Creta', buscas: 298, ofertas: 4, preco: 'R$ 105 a 130 mil' },
    { modelo: 'Volkswagen Nivus', buscas: 240, ofertas: 2, preco: 'R$ 110 a 128 mil' },
    { modelo: 'Chevrolet Tracker', buscas: 221, ofertas: 6, preco: 'R$ 100 a 125 mil' },
];

// Vendas e faturamento dos últimos 6 meses (o mês atual vem dos leads).
const HISTORICO = [
    { mes: 'jul', vendas: 7, faturamento: 812000 },
    { mes: 'ago', vendas: 9, faturamento: 1046000 },
    { mes: 'set', vendas: 8, faturamento: 905000 },
    { mes: 'out', vendas: 10, faturamento: 1187000 },
    { mes: 'nov', vendas: 12, faturamento: 1398000 },
];

// Médias anônimas da rede (lojas que aceitaram participar), para comparação.
const REDE = { resposta_min: 14, conversao: 0.09, nota: 7.1, dias_venda: 27 };

// Análise de atendimento feita pela IA, por vendedor.
const ANALISE = {
    1: { nota: 8.6, pontos: ['Sempre propõe a visita com horário', 'Usa o laudo para quebrar objeção'], melhorar: ['Demora para responder fora do horário'] },
    2: { nota: 9.1, pontos: ['Responde em poucos minutos', 'Faz a simulação de financiamento na conversa'], melhorar: ['Poderia pedir o carro de troca mais cedo'] },
    3: { nota: 6.2, pontos: ['Bom conhecimento técnico dos carros'], melhorar: ['Tempo de resposta alto à tarde', 'Não faz o retorno quando o cliente some', 'Passa o preço sem valorizar o carro'] },
    4: { nota: 7.8, pontos: ['Tom cordial, clientes elogiam', 'Envia vídeo do carro'], melhorar: ['Esquece de registrar a proposta no funil'] },
};
const OBJECOES = [
    { texto: 'Preço acima do esperado', qtd: 31 },
    { texto: 'Avaliação baixa do carro de troca', qtd: 24 },
    { texto: 'Parcela não cabe no orçamento', qtd: 19 },
    { texto: 'Quer ver o carro antes de decidir', qtd: 15 },
    { texto: 'Distância até a loja', qtd: 8 },
];

// Lojas da rede VitrineMob (fictícias) e o estoque delas no portal.
const LOJAS_REDE = [
    { id: 'garagem-prime', nome: 'Garagem Prime', cidade: 'Videira', uf: 'SC', nota: 4.9, avaliacoes: 312, verificada: true, desde: 2026 },
    { id: 'auto-vale', nome: 'Auto Vale Seminovos', cidade: 'Caçador', uf: 'SC', nota: 4.7, avaliacoes: 198, verificada: true, desde: 2026 },
    { id: 'serra-motors', nome: 'Serra Motors', cidade: 'Joaçaba', uf: 'SC', nota: 4.8, avaliacoes: 254, verificada: true, desde: 2026 },
    { id: 'rota-sul', nome: 'Rota Sul Veículos', cidade: 'Fraiburgo', uf: 'SC', nota: 4.6, avaliacoes: 121, verificada: false, desde: 2026 },
    { id: 'pinhal-multimarcas', nome: 'Pinhal Multimarcas', cidade: 'Concórdia', uf: 'SC', nota: 4.8, avaliacoes: 176, verificada: true, desde: 2026 },
];
const lojaRede = (id) => LOJAS_REDE.find((l) => l.id === id);

// Anúncios do portal: o estoque da Garagem Prime (vindo do site) e o das outras lojas.
function anunciosPortal() {
    const r = rng(7);
    const prime = Store.publicados().map((v) => ({ ...v, loja: 'garagem-prime', uid: `gp-${v.id}` }));
    const outros = [];
    const bases = VEICULOS_INICIAIS;
    LOJAS_REDE.slice(1).forEach((loja, li) => {
        for (let k = 0; k < 6; k++) {
            const b = bases[(li * 5 + k * 3) % bases.length];
            const anos = Math.floor(r() * 3);
            const v = veiculoInicial({ ...b, ano_fab: b.ano_fab - anos, ano_mod: b.ano_mod - anos, km: b.km + anos * 17000 + Math.round(r() * 9000), preco: Math.round((b.preco * (1 - anos * 0.08) * (0.95 + r() * 0.1)) / 100) * 100, destaque: k === 0 }, 100 + li * 10 + k);
            outros.push({ ...v, loja: loja.id, uid: `${loja.id}-${k}` });
        }
    });
    return [...prime, ...outros];
}

// ---- Formatação -------------------------------------------------------------------

const fmt = {
    preco: (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }),
    mil: (n) => (n >= 1e6 ? `R$ ${(n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} mi` : `R$ ${Math.round(n / 1000).toLocaleString('pt-BR')} mil`),
    num: (n) => Number(n).toLocaleString('pt-BR'),
    pct: (n, d = 0) => `${(n * 100).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d })}%`,
    km: (n) => `${Number(n).toLocaleString('pt-BR')} km`,
    data: (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    dia: (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    hora: (iso) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    titulo: (v) => `${v.marca} ${v.modelo}`,
    anos: (v) => `${v.ano_fab}/${v.ano_mod}`,
    min: (m) => (m == null ? '—' : m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`),
    ha: (iso) => {
        const m = Math.round((Date.now() - new Date(iso)) / 60000);
        if (m < 1) return 'agora';
        if (m < 60) return `há ${m} min`;
        if (m < 1440) return `há ${Math.floor(m / 60)} h`;
        const d = Math.floor(m / 1440);
        return d === 1 ? 'ontem' : `há ${d} dias`;
    },
};

const STATUS = { disponivel: 'Disponível', reservado: 'Reservado', vendido: 'Vendido' };

// Imagem que não carrega vira um desenho neutro, para o layout não quebrar.
const FOTO_VAZIA = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640"><rect width="960" height="640" fill="#e8ebf0"/><path d="M250 400h460l-40-90c-8-18-26-30-46-30H336c-20 0-38 12-46 30z" fill="#c5ccd6"/><rect x="230" y="390" width="500" height="70" rx="20" fill="#c5ccd6"/><circle cx="330" cy="470" r="38" fill="#9aa4b2"/><circle cx="630" cy="470" r="38" fill="#9aa4b2"/></svg>');
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG' && !e.target.dataset.fallback) {
        e.target.dataset.fallback = '1';
        e.target.src = FOTO_VAZIA;
    }
}, true);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const params = () => Object.fromEntries(new URLSearchParams(location.search));
const iniciais = (nome) => nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
