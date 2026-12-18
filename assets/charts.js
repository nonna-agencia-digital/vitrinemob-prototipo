// Gráficos do painel em SVG puro: linha, colunas, barras e funil, com dica ao passar o mouse.
// Paleta validada (azul, laranja, verde-água) e cores de situação reservadas.

const COR = {
    s1: '#257de0', s2: '#f47230', s3: '#00b894',
    bom: '#0aac23', atencao: '#fbb315', serio: '#f18a59', critico: '#dc3c3d',
    grade: '#e7e7e7', eixo: '#c2c2c2', texto: '#191919', texto2: '#666666',
};

const Chart = {
    _tip: null,
    tip() {
        if (!this._tip) {
            this._tip = document.createElement('div');
            this._tip.className = 'viz-tip';
            document.body.appendChild(this._tip);
        }
        return this._tip;
    },
    show(e, html) {
        const t = this.tip();
        t.innerHTML = html;
        t.style.opacity = 1;
        const x = Math.min(e.clientX + 14, window.innerWidth - t.offsetWidth - 8);
        t.style.left = `${x}px`;
        t.style.top = `${e.clientY - t.offsetHeight - 12}px`;
    },
    hide() { if (this._tip) this._tip.style.opacity = 0; },

    // Mantém o gráfico do tamanho do cartão.
    mount(el, draw) {
        const render = () => { el.innerHTML = draw(Math.max(280, el.clientWidth)); };
        render();
        new ResizeObserver(() => render()).observe(el);
    },

    ticks(max) {
        const raw = max / 4;
        const p = 10 ** Math.floor(Math.log10(raw || 1));
        const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? p * 10;
        const top = Math.ceil(max / step) * step || step;
        const out = [];
        for (let v = 0; v <= top + 1e-9; v += step) out.push(v);
        return out;
    },

    // series: [{ nome, cor, valores }]; rotulos: textos do eixo x.
    line(el, { series, rotulos, formato = fmt.num, altura = 240 }) {
        const tick = rotulos.length > 12 ? Math.ceil(rotulos.length / 6) : 1;
        this.mount(el, (W) => {
            const pad = { l: 44, r: 16, t: 14, b: 28 };
            const H = altura, w = W - pad.l - pad.r, h = H - pad.t - pad.b;
            const max = Math.max(...series.flatMap((s) => s.valores));
            const ys = this.ticks(max);
            const top = ys.at(-1);
            const X = (i) => pad.l + (rotulos.length === 1 ? w / 2 : (i / (rotulos.length - 1)) * w);
            const Y = (v) => pad.t + h - (v / top) * h;
            const grid = ys.map((v) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? COR.eixo : COR.grade}"/><text x="${pad.l - 8}" y="${Y(v) + 4}" text-anchor="end" class="viz-tick">${formato(v)}</text>`).join('');
            const xl = rotulos.map((r, i) => (i % tick === 0 || i === rotulos.length - 1 ? `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" class="viz-tick">${esc(r)}</text>` : '')).join('');
            const paths = series.map((s) => {
                const d = s.valores.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
                const area = series.length === 1 ? `<path d="${d}L${X(s.valores.length - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="${s.cor}" opacity=".1"/>` : '';
                const last = s.valores.length - 1;
                return `${area}<path d="${d}" fill="none" stroke="${s.cor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(last)}" cy="${Y(s.valores[last])}" r="4" fill="${s.cor}" stroke="#fff" stroke-width="2"/>`;
            }).join('');
            const id = `l${Math.random().toString(36).slice(2, 8)}`;
            setTimeout(() => this.bindLine(el, id, { series, rotulos, formato, X, Y, pad, W, H }));
            return `${series.length > 1 ? this.legend(series) : ''}<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" class="viz" id="${id}">${grid}${xl}${paths}<line class="viz-cross" x1="0" x2="0" y1="${pad.t}" y2="${H - pad.b}" stroke="${COR.eixo}" opacity="0"/><g class="viz-dots"></g><rect x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${H - pad.t - pad.b}" fill="transparent"/></svg>`;
        });
    },
    bindLine(el, id, { series, rotulos, formato, X, Y, pad, W }) {
        const svg = el.querySelector(`#${id}`);
        if (!svg) return;
        const cross = svg.querySelector('.viz-cross');
        const dots = svg.querySelector('.viz-dots');
        svg.addEventListener('mousemove', (e) => {
            const box = svg.getBoundingClientRect();
            const x = ((e.clientX - box.left) / box.width) * W;
            const n = rotulos.length;
            const i = Math.max(0, Math.min(n - 1, Math.round(((x - pad.l) / (W - pad.l - pad.r)) * (n - 1))));
            cross.setAttribute('x1', X(i)); cross.setAttribute('x2', X(i)); cross.setAttribute('opacity', 1);
            dots.innerHTML = series.map((s) => `<circle cx="${X(i)}" cy="${Y(s.valores[i])}" r="4.5" fill="${s.cor}" stroke="#fff" stroke-width="2"/>`).join('');
            this.show(e, `<b>${esc(rotulos[i])}</b>${series.map((s) => `<div><span class="viz-key" style="background:${s.cor}"></span>${esc(s.nome)}: <b>${formato(s.valores[i])}</b></div>`).join('')}`);
        });
        svg.addEventListener('mouseleave', () => { cross.setAttribute('opacity', 0); dots.innerHTML = ''; this.hide(); });
    },

    legend(series) {
        return `<div class="viz-legend">${series.map((s) => `<span><span class="viz-key" style="background:${s.cor}"></span>${esc(s.nome)}</span>`).join('')}</div>`;
    },

    // Colunas: rows = [{ rotulo, valor, cor?, destaque? }]
    columns(el, { rows, formato = fmt.num, altura = 220, cor = COR.s1 }) {
        this.mount(el, (W) => {
            const pad = { l: 12, r: 12, t: 22, b: 26 };
            const H = altura, w = W - pad.l - pad.r, h = H - pad.t - pad.b;
            const max = Math.max(...rows.map((r) => r.valor)) || 1;
            const slot = w / rows.length;
            const bw = Math.min(24, slot * 0.5);
            const bars = rows.map((r, i) => {
                const x = pad.l + slot * i + slot / 2;
                const bh = (r.valor / max) * h;
                const y = pad.t + h - bh;
                const c = r.cor ?? cor;
                return `<g class="viz-hit" data-tip="${esc(`<b>${r.rotulo}</b><div>${formato(r.valor)}${r.extra ? ` · ${r.extra}` : ''}</div>`)}">
                    <rect x="${x - slot / 2}" y="${pad.t}" width="${slot}" height="${h}" fill="transparent"/>
                    <path d="M${x - bw / 2} ${pad.t + h}V${y + 4}q0 -4 4 -4h${bw - 8}q4 0 4 4V${pad.t + h}Z" fill="${c}" ${r.parcial ? 'opacity=".45"' : ''}/>
                    <text x="${x}" y="${y - 6}" text-anchor="middle" class="viz-val">${formato(r.valor)}</text>
                    <text x="${x}" y="${H - 8}" text-anchor="middle" class="viz-tick">${esc(r.rotulo)}</text></g>`;
            }).join('');
            return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" class="viz"><line x1="${pad.l}" x2="${W - pad.r}" y1="${pad.t + h}" y2="${pad.t + h}" stroke="${COR.eixo}"/>${bars}</svg>`;
        });
        this.bindHits(el);
    },

    // Barras deitadas: rows = [{ rotulo, valor, cor?, extra? }]
    bars(el, { rows, formato = fmt.num, cor = COR.s1, rotuloW = 150 }) {
        this.mount(el, (W) => {
            const rowH = 34, H = rows.length * rowH + 4;
            const max = Math.max(...rows.map((r) => r.valor)) || 1;
            const lw = Math.min(rotuloW, W * 0.42);
            const w = W - lw - 70;
            const out = rows.map((r, i) => {
                const y = i * rowH + 6;
                const bw = Math.max(5, (r.valor / max) * w);
                return `<g class="viz-hit" data-tip="${esc(`<b>${r.rotulo}</b><div>${formato(r.valor)}${r.extra ? ` · ${r.extra}` : ''}</div>`)}">
                    <rect x="0" y="${y - 4}" width="${W}" height="${rowH}" fill="transparent"/>
                    <text x="0" y="${y + 13}" class="viz-lbl">${esc(r.rotulo.length > 26 ? r.rotulo.slice(0, 25) + '…' : r.rotulo)}</text>
                    <path d="M${lw} ${y}h${bw - 4}q4 0 4 4v12q0 4 -4 4h-${bw - 4}Z" fill="${r.cor ?? cor}"/>
                    <text x="${lw + bw + 8}" y="${y + 14}" class="viz-val" text-anchor="start">${formato(r.valor)}</text></g>`;
            }).join('');
            return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" class="viz">${out}</svg>`;
        });
        this.bindHits(el);
    },

    // Funil: etapas com a passagem de uma para a outra.
    funnel(el, { rows }) {
        this.mount(el, (W) => {
            const rowH = 46, H = rows.length * rowH;
            const max = rows[0].valor || 1;
            const lw = 128;
            const w = W - lw - 96;
            const out = rows.map((r, i) => {
                const y = i * rowH + 4;
                const bw = Math.max(4, (r.valor / max) * w);
                const passa = i ? `${Math.round((r.valor / (rows[i - 1].valor || 1)) * 100)}% da etapa anterior` : 'todos os leads';
                return `<g class="viz-hit" data-tip="${esc(`<b>${r.rotulo}</b><div>${fmt.num(r.valor)} · ${passa}</div>`)}">
                    <rect x="0" y="${y - 2}" width="${W}" height="${rowH}" fill="transparent"/>
                    <text x="0" y="${y + 18}" class="viz-lbl">${esc(r.rotulo)}</text>
                    <rect x="${lw}" y="${y + 2}" width="${bw}" height="24" rx="4" fill="${COR.s1}" opacity="${1 - i * 0.14}"/>
                    <text x="${lw + bw + 8}" y="${y + 19}" class="viz-val">${fmt.num(r.valor)}</text>
                    ${i ? `<text x="${lw}" y="${y + 40}" class="viz-tick">${Math.round((r.valor / (rows[i - 1].valor || 1)) * 100)}% seguem</text>` : ''}</g>`;
            }).join('');
            return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" class="viz">${out}</svg>`;
        });
        this.bindHits(el);
    },

    bindHits(el) {
        if (el.dataset.hits) return;
        el.dataset.hits = '1';
        el.addEventListener('mousemove', (e) => {
            const g = e.target.closest('.viz-hit');
            if (g) this.show(e, g.dataset.tip); else this.hide();
        });
        el.addEventListener('mouseleave', () => this.hide());
    },
};

// Série diária dos últimos n dias a partir de uma lista de datas ISO.
function porDia(datas, n = 30) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const out = Array(n).fill(0);
    datas.forEach((iso) => {
        const d = new Date(iso); d.setHours(0, 0, 0, 0);
        const i = n - 1 - Math.round((hoje - d) / DIA);
        if (i >= 0 && i < n) out[i]++;
    });
    return out;
}
function rotulosDias(n = 30) {
    return Array.from({ length: n }, (_, i) => fmt.dia(new Date(Date.now() - (n - 1 - i) * DIA).toISOString()));
}
