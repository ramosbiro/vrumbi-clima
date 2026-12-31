// A paisagem: previsão real de 24 horas. x = hora, altura do morro = temperatura, céu = hora e tempo daquele trecho.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, raiz = document.documentElement;
const CIDADES = [['São Paulo', 'São Paulo', -23.55, -46.63, 'America/Sao_Paulo'], ['Brasília', 'Brasília', -15.79, -47.88, 'America/Sao_Paulo'], ['Manaus', 'Manaus', -3.12, -60.02, 'America/Manaus'], ['Porto Alegre', 'Porto Alegre', -30.03, -51.23, 'America/Sao_Paulo'], ['Salvador', 'Salvador', -12.97, -38.5, 'America/Bahia'], ['Lisboa', 'Lisbon', 38.72, -9.14, 'Europe/Lisbon'], ['Nova York', 'New York', 40.71, -74.01, 'America/New_York'], ['Tóquio', 'Tokyo', 35.68, 139.69, 'Asia/Tokyo'], ['Oslo', 'Oslo', 59.91, 10.75, 'Europe/Oslo']];
let lg = new URLSearchParams(location.search).get('lang') || localStorage.getItem('idioma') || (navigator.language.startsWith('pt') ? 'pt' : 'en');
let dizer = (t) => t, lingua = lg === 'pt' ? 'pt' : 'en'; // o texto no idioma escolhido, a partir do inglês
const LOCAL = () => ({ pt: 'pt-BR', en: 'en-US', zh: 'zh-CN', ar: 'ar-u-nu-latn' }[lingua] || lingua);
const T = (pt, en) => (lg === 'pt' ? pt : dizer(en));
const NOMES = { clearsky: ['Céu limpo', 'Clear sky'], fair: ['Poucas nuvens', 'Fair'], partlycloudy: ['Parcialmente nublado', 'Partly cloudy'], cloudy: ['Nublado', 'Cloudy'], fog: ['Névoa', 'Fog'] };
const tipo = (s) => { const b = s.split('_')[0], raio = b.includes('thunder'); return { b, raio, chuva: b.includes('rain') ? (b.includes('heavy') ? 3 : b.includes('light') ? 1 : 2) : 0, neve: /snow|sleet/.test(b), fechado: !['clearsky', 'fair', 'partlycloudy'].includes(b), nuvens: { clearsky: 0, fair: 0.35, partlycloudy: 0.65 }[b] ?? 1 }; };
const nome = (s) => { const t = tipo(s); if (t.raio) return T('Tempestade', 'Thunderstorm'); if (t.neve) return T('Neve', 'Snow'); if (t.chuva) return [T('Chuva fraca', 'Light rain'), T('Chuva', 'Rain'), T('Chuva forte', 'Heavy rain')][t.chuva - 1]; return NOMES[t.b] ? T(...NOMES[t.b]) : ''; };

let cidade = 0, prev = null, antes = null, muda = 1, pos = 0, alvo = 0, guardadas = {};
const horaDe = (s, z) => { const p = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: z }).format(s * 1000).split(':'); return +p[0] % 24 + p[1] / 60; };
async function buscar(i) {
    cidade = i;
    $$('.cidades button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const [, , lat, lon, z] = CIDADES[i];
    try {
        const d = guardadas[i] ||= await fetch(`https://wakedrim.vrumbi.com/v1/previsao?lat=${lat}&lon=${lon}`).then((r) => { if (!r.ok) throw r.status; return r.json(); });
        if (cidade !== i) return;
        const agora = Date.now() / 1000, k = Math.max(0, d.horas.findIndex((h) => h[0] + h[4] * 3600 > agora)), L = d.horas.slice(k, k + 25);
        antes = prev; muda = prev ? 0 : 1;
        prev = { z, em: d.em, todas: d.horas, h: L.map((h) => ({ t: h[0], g: h[1], s: h[2], mm: h[3], l: horaDe(h[0], z), ...tipo(h[2]) })) };
        const g = prev.h.map((x) => x.g), mi = Math.min(...g), ma = Math.max(...g), f = Math.max(6, ma - mi);
        prev.alt = prev.h.map((x) => (x.g - mi) / f);
        faixas(); ler();
    } catch (e) { if (cidade === i) { $('#como').textContent = T('Sem previsão agora. Tente outra cidade.', 'No forecast right now. Try another city.'); } }
}

const idioma = $('.idioma'), tela = $('#paisagem'), cx = tela.getContext('2d'); let W, H, dpr;
const mola = (a, b, x) => a + (b - a) * x, prende = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// cor do céu por hora local: alto e baixo
const CEU = [[0, '07112a', '1c2f57'], [4.6, '0b1836', '2b3d68'], [5.8, '35507f', 'f0a474'], [7, '4d8fc9', 'f6d9ae'], [9, '2f86cf', 'b5dcf2'], [15.5, '2a7fca', 'c3e3f3'], [17.4, '4a7fb8', 'f7c98a'], [18.6, '4a4a86', 'ee8058'], [19.8, '14224a', '46507c'], [24, '07112a', '1c2f57']].map(([h, a, b]) => [h, ...[a, b].map((c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)))]);
const CINZA = [[0x2b, 0x38, 0x48], [0x8c, 0x9d, 0xab]];
function ceu(l, fechado) {
    let i = 1; while (CEU[i][0] < l) i++;
    const [a, A, B] = CEU[i - 1], [b, C, D] = CEU[i], x = (l - a) / (b - a), dia = prende(1 - Math.abs(l - 12.5) / 7.5 + 0.2, 0.22, 1);
    return [A.map((v, k) => mola(mola(v, C[k], x), CINZA[0][k] * (0.5 + dia * 0.9), fechado * 0.72)), B.map((v, k) => mola(mola(v, D[k], x), CINZA[1][k] * (0.28 + dia * 0.85), fechado * 0.72))].map((c) => `rgb(${c.map((v) => Math.round(prende(v, 0, 255))).join(' ')})`);
}
const entre = (L, p, f) => { const i = prende(Math.floor(p), 0, L.length - 2), x = p - i, s = x * x * (3 - 2 * x); return mola(f(L[i]), f(L[i + 1]), s); };
function altura(p) { const n = prev ? entre(prev.alt, p, (v) => v) : 0.4, a = antes && muda < 1 ? entre(antes.alt, p, (v) => v) : n; return mola(a, n, muda); }
let semente = 5; const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const gotas = Array.from({ length: 520 }, () => ({ x: acaso(), y: acaso(), v: 0.75 + acaso() * 0.75, z: acaso() ** 1.7, r: acaso() })), estrelas = Array.from({ length: 150 }, () => ({ x: acaso(), y: acaso() * 0.6, r: 0.5 + acaso() ** 4 * 1.5, f: acaso() * 6 })), nuvens = Array.from({ length: 26 }, (_, i) => ({ x: (i + acaso()) / 26, y: 0.12 + acaso() * 0.26, t: 0.7 + acaso() * 0.8, f: acaso() * 6 }));
const P = (x) => (x / W) * 23;
function pintar(t) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = prev ? prev.h.length : 0, base = H * 0.84, alto = H * (W > 820 ? 0.30 : 0.19);
    // céu em colunas, cada uma com a hora dela
    const C = Math.min(180, Math.ceil(W / 6)), larg = W / C;
    for (let i = 0; i < C; i++) {
        const p = ((i + 0.5) / C) * 23; let l = 12, f = 0;
        if (prev) { const k = prende(Math.floor(p), 0, n - 2), x = p - k, a = prev.h[k].l; let b = prev.h[k + 1].l; if (b < a - 12) b += 24; l = mola(a, b, x) % 24; f = entre(prev.h, p, (h) => (h.fechado ? 1 : h.nuvens * 0.25)); }
        const [a, b] = ceu(l, f), g = cx.createLinearGradient(0, 0, 0, base); g.addColorStop(0, a); g.addColorStop(1, b); cx.fillStyle = g; cx.fillRect(Math.floor(i * larg), 0, Math.ceil(larg) + 1, H);
    }
    if (!prev) return;
    cx.fillStyle = '#fff';
    for (const e of estrelas) { const p = e.x * 23, l = entre(prev.h, p, (h) => (h.l < 5.2 || h.l > 19.4 ? 1 : 0)), f = entre(prev.h, p, (h) => (h.fechado ? 1 : h.nuvens * 0.6)), a = l * (1 - f); if (a < 0.05) continue; cx.globalAlpha = a * (calmo ? 0.7 : 0.55 + 0.35 * Math.sin(t * 1.3 + e.f)); cx.beginPath(); cx.arc(e.x * W, e.y * H, e.r, 0, 7); cx.fill(); }
    // sol e lua acompanham a hora escolhida
    { const h = prev.h[Math.min(n - 1, Math.round(pos))], dia = h.l > 5.6 && h.l < 18.8, f = entre(prev.h, pos, (q) => (q.fechado ? 1 : 0)), x = (pos / 23) * W, y = base - altura(pos) * alto - H * 0.24, r = Math.min(W, H) * 0.045;
      cx.globalAlpha = 1 - f * 0.82; const g = cx.createRadialGradient(x, y, r * 0.5, x, y, r * (dia ? 5 : 3)); g.addColorStop(0, dia ? 'rgb(255 236 170/.9)' : 'rgb(220 230 255/.5)'); g.addColorStop(1, 'rgb(255 236 170/0)'); cx.fillStyle = g; cx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12); cx.fillStyle = dia ? '#ffe08a' : '#f2ecd6'; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    for (const c of nuvens) { const x = ((c.x + (calmo ? 0 : t * 0.0016 * c.t)) % 1.1 - 0.05) * W, p = prende(P(x), 0, 23), q = entre(prev.h, p, (h) => h.nuvens), l = entre(prev.h, p, (h) => (h.l < 6 || h.l > 19 ? 1 : 0)), s = entre(prev.h, p, (h) => (h.chuva || h.neve ? 1 : 0)), w = Math.max(90, W * 0.085) * c.t; if (q < 0.1) continue; const v = Math.round(mola(mola(255, 118, s), 66, l * 0.85)); cx.globalAlpha = q * 0.5; cx.fillStyle = `rgb(${v} ${v + 6} ${v + 14})`; const y = H * c.y; cx.beginPath(); cx.roundRect(x - w, y, w * 2, w * 0.34, w * 0.17); cx.arc(x - w * 0.35, y + w * 0.06, w * 0.36, 0, 7); cx.moveTo(x + w * 0.8, y); cx.arc(x + w * 0.3, y, w * 0.48, 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
    // chuva e neve só nas horas delas
    cx.lineCap = 'round';
    for (const g of gotas) { const x = g.x * W, p = P(x), h = prev.h[prende(Math.round(p), 0, n - 1)]; if (!h.chuva && !h.neve) continue; if (g.r > (h.neve ? 0.6 : [0, 0.34, 0.62, 1][h.chuva])) continue; const chao = base - altura(p) * alto, v = h.neve ? 0.09 : 0.9, y = H * 0.2 + ((g.y + (calmo ? 0 : t * g.v * v)) % 1) * (chao - H * 0.2); cx.globalAlpha = 0.25 + g.z * 0.5;
        if (h.neve) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x + Math.sin(t + g.r * 9) * 6, y, 1 + g.z * 2.2, 0, 7); cx.fill(); } else { cx.strokeStyle = '#e4f1fb'; cx.lineWidth = 0.8 + g.z * 1.2; const c = 8 + g.z * 16; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + c * 0.14, y - c); cx.stroke(); } }
    cx.globalAlpha = 1;
    // os morros: o de trás é um eco suave; o da frente é a temperatura de verdade
    for (const [d, k, c1, c2] of [[H * 0.045, 0.82, '#7fa9bd', '#5d8aa0'], [0, 1, '#2f6f74', '#143c48']]) { cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) cx.lineTo(x, base - d - altura(prende(P(x) + (d ? 0.9 : 0), 0, 23)) * alto * k); cx.lineTo(W, H); const g = cx.createLinearGradient(0, base - alto, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); cx.fillStyle = g; cx.globalAlpha = d ? 0.55 : 1; cx.fill(); }
    cx.globalAlpha = 1;
    // horas escritas no pé do morro e o marco da hora escolhida
    cx.font = `600 ${W > 820 ? 15 : 13}px Schibsted, sans-serif`; cx.textAlign = 'center'; const passo = W > 820 ? 3 : 6;
    for (let i = passo; i < 23; i += passo) { const x = (i / 23) * W, y = base - altura(i) * alto; cx.fillStyle = 'rgb(255 255 255/.95)'; cx.fillText(`${Math.round(prev.h[i].g)}°`, x, y + 28); cx.fillStyle = 'rgb(255 255 255/.72)'; cx.fillText(T(`${String(Math.floor(prev.h[i].l)).padStart(2, '0')}h`, new Date(2020, 0, 1, Math.floor(prev.h[i].l)).toLocaleTimeString(LOCAL(), { hour: 'numeric' })), x, y + 48); }
    const x = (pos / 23) * W, y = base - altura(pos) * alto; cx.strokeStyle = 'rgb(255 255 255/.7)'; cx.lineWidth = 2; cx.setLineDash([2, 7]); cx.beginPath(); cx.moveTo(x, y - 14); cx.lineTo(x, y - H * 0.18); cx.stroke(); cx.setLineDash([]); cx.fillStyle = '#ffc93c'; cx.beginPath(); cx.arc(x, y, 9, 0, 7); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.stroke();
}
function ler() {
    if (!prev) return;
    const h = prev.h[prende(Math.round(pos), 0, prev.h.length - 1)], q = new Date(h.t * 1000);
    $('#graus').textContent = `${Math.round(h.g)}°`; $('#como').textContent = nome(h.s);
    $('#quando').textContent = Math.round(pos) === 0 ? T('Agora', 'Now') : new Intl.DateTimeFormat(LOCAL(), { hour: 'numeric', minute: '2-digit', timeZone: prev.z }).format(q);
    $('#hora').setAttribute('aria-valuetext', `${$('#quando').textContent}, ${$('#graus').textContent}, ${$('#como').textContent}`);
}
const ICONE = (s) => { const t = tipo(s), so = t.b === 'clearsky'; return `<svg viewBox="0 0 40 40" aria-hidden="true">${t.fechado ? '' : `<circle cx="${so ? 20 : 26}" cy="${so ? 20 : 14}" r="${so ? 9 : 7}" fill="#f0b429"/>`}${so ? '' : `<path d="M11 ${t.chuva || t.neve ? 25 : 30}h18a6 6 0 0 0 0-12 9 9 0 0 0-17-1 6.500 6.500 0 0 0-1 13z" fill="${t.fechado ? '#7d94a8' : '#a9bccb'}"/>`}${t.neve ? '<g fill="#3d8fd4"><circle cx="14" cy="32" r="2"/><circle cx="21" cy="35" r="2"/><circle cx="28" cy="32" r="2"/></g>' : t.chuva ? `<g stroke="#2f7fd1" stroke-width="2.600" stroke-linecap="round">${[13, 20, 27].slice(0, t.chuva).map((x) => `<path d="M${x} 30l-2 6"/>`).join('')}</g>` : ''}${t.raio ? '<path d="M24 26l-5 7h4l-2 6 7-8h-4l2-5z" fill="#f0b429"/>' : ''}</svg>`; };
function faixas() {
    const dias = new Map(), f = new Intl.DateTimeFormat('en-CA', { timeZone: prev.z });
    for (const h of prev.todas) { const d = f.format(h[0] * 1000); if (!dias.has(d)) dias.set(d, []); dias.get(d).push(h); }
    const L = [...dias.values()].filter((d) => d.reduce((a, h) => a + h[4], 0) >= 12).slice(0, 8).map((d) => { const g = d.map((h) => h[1]), claro = d.filter((h) => { const l = horaDe(h[0], prev.z); return l >= 7 && l <= 19; }), peso = {}; for (const h of claro.length ? claro : d) { const b = h[2].split('_')[0]; peso[b] = (peso[b] || 0) + h[4] * (tipo(b).chuva || tipo(b).neve ? 1.6 : 1); } return { t: d[0][0], mi: Math.min(...g), ma: Math.max(...g), s: Object.entries(peso).sort((a, b) => b[1] - a[1])[0][0] }; });
    const mi = Math.min(...L.map((d) => d.mi)), ma = Math.max(...L.map((d) => d.ma)), hoje = f.format(Date.now());
    $('.faixas').innerHTML = L.map((d) => `<li><b>${f.format(d.t * 1000) === hoje ? T('Hoje', 'Today') : new Intl.DateTimeFormat(LOCAL(), { weekday: innerWidth > 820 ? 'long' : 'short', timeZone: prev.z }).format(d.t * 1000).replace('-feira', '')}</b>${ICONE(d.s)}<span>${Math.round(d.mi)}°</span><i style="--e:${((d.mi - mi) / (ma - mi)) * 100}%;--d:${((ma - d.ma) / (ma - mi)) * 100}%"></i><span>${Math.round(d.ma)}°</span></li>`).join('');
    $('#nomeCidade').textContent = T(...CIDADES[cidade]);
    $('#atualizada').textContent = T('Atualizada ', 'Updated ') + new Date(prev.em * 1000).toLocaleString(LOCAL(), { dateStyle: 'short', timeStyle: 'short' }) + '.';
}
// passeio automático pelas horas até a pessoa assumir
let mao = false; const barra = $('#hora');
barra.addEventListener('input', () => { mao = true; alvo = +barra.value; });
['pointerdown', 'keydown'].forEach((e) => barra.addEventListener(e, () => { mao = true; }));
barra.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mao = true; alvo = prende((e.clientX / innerWidth) * 23, 0, 23); barra.value = alvo; } });
let ult = 0, visivel = true, marcado = -1;
new IntersectionObserver((l) => { visivel = l[0].isIntersecting; }).observe($('#inicio'));
function laco(ms) {
    requestAnimationFrame(laco);
    if (!visivel || document.hidden || ms - ult < 24) return;
    const dt = Math.min(0.1, (ms - ult) / 1000); ult = ms;
    if (muda < 1) muda = calmo ? 1 : Math.min(1, muda + dt * 1.6);
    if (!mao && prev && !calmo) alvo = (alvo + dt * 0.75) % 23;
    pos = Math.abs(alvo - pos) > 12 ? alvo : pos + (alvo - pos) * Math.min(1, dt * 9);
    if (Math.round(pos) !== marcado) { marcado = Math.round(pos); ler(); }
    pintar(ms / 1000);
}
function medir() { W = tela.clientWidth; H = tela.clientHeight; dpr = Math.min(devicePixelRatio || 1, 1.75); tela.width = W * dpr; tela.height = H * dpr; }
function traduzir() {
    raiz.lang = lg === 'pt' ? 'pt-BR' : 'en';
    $$('[data-en]').forEach((e) => { e.dataset.pt ??= e.textContent; e.textContent = lg === 'pt' ? e.dataset.pt : e.dataset.en; });
    document.title = T('Vrumbi Clima: a previsão que você enxerga', 'Vrumbi Clima: the forecast you can see');
    idioma.textContent = lg === 'pt' ? 'EN' : 'PT'; idioma.setAttribute('aria-label', lg === 'pt' ? 'English' : 'Português');
    $('.cidades').innerHTML = CIDADES.map((c, i) => `<button type="button" aria-pressed="${i === cidade}">${T(...c)}</button>`).join(''); $$('.cidades button').forEach((b, i) => b.addEventListener('click', () => buscar(i)));
    if (prev) { ler(); faixas(); }
}
idioma.addEventListener('click', () => { lg = lg === 'pt' ? 'en' : 'pt'; localStorage.setItem('idioma', lg); traduzir(); });
addEventListener('resize', () => { medir(); if (prev) faixas(); });
medir(); traduzir(); buscar(0); requestAnimationFrame(laco);
// os outros idiomas, com as bandeiras, e o movimento; sem eles o botão acima continua valendo
import('/idiomas/vida.js?v=2').then((m) => m.page(idioma, new URL('textos.js?v=2', document.baseURI).href, (k, diz) => { lingua = k; lg = k === 'pt' ? 'pt' : 'en'; dizer = diz; traduzir(); }, { cards: '.duas > div:first-child, .telas figure, .itens > div, .gift', texts: 'h2, dt, dd, p:not(:has(a, button)), figcaption' })).catch(() => {});
