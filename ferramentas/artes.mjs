// Desenha as artes das mensagens do Dia das Mães e do Dia dos Pais em fotos-mensagens/. Uso: node ferramentas/artes.mjs
// O site usa as cópias que estão na pasta de fotos do Google Drive: mudou aqui, envie de novo para lá.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const W = 900, H = 1230, cx = W / 2;
const g = (x, y, giro, escala, s) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${escala})">${s}</g>`;
const volta = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, (i / n) * 360)).join('');
const arco = (m, topo) => { const l = m, r = W - m, b = H - m, y = 520; return `M${l} ${b}V${y}C${l} ${y - 190} ${cx - 130} ${topo + 90} ${cx} ${topo}C${cx + 130} ${topo + 90} ${r} ${y - 190} ${r} ${y}V${b}Z`; };

const estrela = `<path d="${Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 7 : 18, a = (i * 36 - 90) * Math.PI / 180; return (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); }).join('')}Z" fill="url(#ouro)"/>`;
const folha = `<path d="M0 0C22 -14 34 -46 0 -92C-34 -46 -22 -14 0 0Z" fill="url(#verde)" stroke="#2f3d22" stroke-width="2"/><path d="M0 -4V-78" stroke="#a9b37a" stroke-width="2" fill="none"/>`;
const petala = (r, l, cor) => `<path d="M0 0C${-l} ${-r * .3} ${-l * 1.1} ${-r} 0 ${-r}C${l * 1.1} ${-r} ${l} ${-r * .3} 0 0Z" fill="${cor}" stroke="#5c0a0a" stroke-width="2"/>`;
const rosa = volta(5, (i, a) => g(0, 0, a, 1, petala(62, 44, '#a01a1a'))) + volta(5, (i, a) => g(0, 0, a + 36, 1, petala(46, 32, '#b92c2a'))) + volta(4, (i, a) => g(0, 0, a + 12, 1, petala(31, 22, '#cb4540')))
  + `<circle r="13" fill="#8a1212"/><path d="M-7 1a7 7 0 1 1 7 7" fill="none" stroke="#e08a7a" stroke-width="2.5" stroke-linecap="round"/>`;
const lirio = [-68, 68, -36, 36, 0].map((a) => g(0, 0, a, 1, `<path d="M0 0C-30 -34 -30 -84 0 -128C30 -84 30 -34 0 0Z" fill="url(#branco)" stroke="#b99a5c" stroke-width="2.5"/><path d="M0 -12V-100" stroke="#d9c79c" stroke-width="2"/>`)).join('')
  + [-24, -8, 8, 24].map((a) => g(0, 0, a, 1, `<path d="M0 -8V-64" stroke="#c9b25e" stroke-width="2.5"/><ellipse cy="-68" rx="4.5" ry="8" fill="#c07a1c"/>`)).join('') + `<path d="M-13 -8Q0 18 13 -8Q0 -20 -13 -8Z" fill="#66783f"/>`;
const botao = `<path d="M0 0C-20 -22 -17 -60 0 -84C17 -60 20 -22 0 0Z" fill="url(#branco)" stroke="#b99a5c" stroke-width="2.5"/><path d="M-9 -4Q0 12 9 -4L0 -30Z" fill="#66783f"/>`;

const quadro = (dentro) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
<linearGradient id="ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e2a4"/><stop offset=".5" stop-color="#c99b3c"/><stop offset="1" stop-color="#93690f"/></linearGradient>
<radialGradient id="fundo" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#fdf6e3"/><stop offset=".55" stop-color="#f1dba6"/><stop offset="1" stop-color="#d3ab5b"/></radialGradient>
<linearGradient id="verde" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4d6135"/><stop offset="1" stop-color="#738449"/></linearGradient>
<linearGradient id="branco" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#eadfbe"/><stop offset=".6" stop-color="#fffdf6"/></linearGradient>
<linearGradient id="madeira" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b431f"/><stop offset=".5" stop-color="#a87543"/><stop offset="1" stop-color="#5a3617"/></linearGradient>
<clipPath id="nicho"><path d="${arco(92, 96)}"/></clipPath></defs>
<rect width="${W}" height="${H}" fill="#540403"/><rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="none" stroke="url(#ouro)" stroke-width="5"/><rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="#c99b3c" stroke-width="1.5"/>
${[1, -1].map((e) => `<g transform="translate(${cx} 0) scale(${e} 1)"><circle cx="318" cy="136" r="54" fill="none" stroke="url(#ouro)" stroke-width="4"/>${volta(4, (i, a) => g(318, 136, a, 1, '<path d="M0 -6C-24 -20 -18 -44 0 -46C18 -44 24 -20 0 -6Z" fill="#a30f0f" stroke="#c99b3c" stroke-width="2.5"/>'))}<circle cx="318" cy="136" r="7" fill="url(#ouro)"/></g>`).join('')}
<path d="${arco(76, 72)}" fill="#380807" stroke="url(#ouro)" stroke-width="7"/><path d="${arco(92, 96)}" fill="url(#fundo)" stroke="#c99b3c" stroke-width="2"/>
<g clip-path="url(#nicho)">${dentro}</g></svg>`;
const raios = (y) => volta(36, (i, a) => g(cx, y, a, 1, `<path d="M-5 -${i % 2 ? 250 : 235}L0 -${i % 2 ? 330 : 410}L5 -${i % 2 ? 250 : 235}Z" fill="#c99b3c" opacity=".42"/>`));

// Mães: o M de Maria com a cruz e as doze estrelas, como no verso da medalha de Nossa Senhora das Graças, e rosas.
const Y = 545;
const M = `M${cx - 128} ${Y + 130}V${Y - 85}L${cx} ${Y + 118}L${cx + 128} ${Y - 85}V${Y + 130}`;
const barra = `M${cx - 178} ${Y + 12}H${cx + 178}`, cruz = `M${cx} ${Y + 12}V${Y - 185}M${cx - 52} ${Y - 125}H${cx + 52}`;
const pes = `M${cx - 156} ${Y + 130}H${cx - 100}M${cx - 156} ${Y - 85}H${cx - 122}M${cx + 122} ${Y - 85}H${cx + 156}M${cx + 100} ${Y + 130}H${cx + 156}`;
const maes = raios(Y) + `<circle cx="${cx}" cy="${Y}" r="228" fill="#fdf6e3" stroke="url(#ouro)" stroke-width="6"/>`
  + volta(12, (i, a) => { const t = (a - 90) * Math.PI / 180; return g(cx + 272 * Math.cos(t), Y + 272 * Math.sin(t), 0, 1.15, estrela); })
  + `<path d="${M}${barra}${cruz}${pes}" fill="none" stroke="#540403" stroke-width="27" stroke-linejoin="round" stroke-linecap="round"/><path d="${M}${barra}${cruz}${pes}" fill="none" stroke="#a30f0f" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/>`
  + [[150, 1075, -60], [165, 1050, -22], [245, 990, -38], [300, 975, -4], [385, 960, -28], [515, 960, 28], [600, 975, 4], [655, 990, 38], [735, 1050, 22], [750, 1075, 60], [330, 1090, -160], [570, 1090, 160], [450, 1120, 180]].map(([x, y, a]) => g(x, y, a, 1.05, folha)).join('')
  + [[185, 1090, 1, 10], [715, 1090, 1, -10], [300, 1020, 1.15, 30], [600, 1020, 1.15, -30], [450, 1010, 1.5, 0], [375, 1110, .8, 50], [525, 1110, .8, 20]].map(([x, y, e, a]) => g(x, y, a, e, rosa)).join('');

// Pais: o bastão florido de São José, com lírios, e o esquadro de carpinteiro.
const pais = raios(430)
  + `<path d="M215 730H275V1025H690V1085H215Z" fill="#a87543" stroke="#4a2b11" stroke-width="5" stroke-linejoin="round"/><path d="${Array.from({ length: 20 }, (_, i) => `M${290 + i * 20} 1027v${i % 4 ? 12 : 22}`).join('')}${Array.from({ length: 14 }, (_, i) => `M273 ${1010 - i * 20}h-${i % 4 ? 12 : 22}`).join('')}" stroke="#4a2b11" stroke-width="3"/>`
  + `<path d="M438 1150C452 960 436 800 446 640C450 560 446 500 450 430L466 430C468 520 470 570 468 640C462 800 480 960 470 1150Z" fill="url(#madeira)" stroke="#3f240d" stroke-width="3"/>`
  + `<path d="M456 660C400 640 350 600 318 545M460 600C520 580 570 540 598 480M458 760C520 740 566 715 600 668M456 520C420 490 400 460 392 420" fill="none" stroke="#5b6e39" stroke-width="10" stroke-linecap="round"/>`
  + [[440, 700, -75], [476, 690, 62], [372, 622, -110], [545, 562, 125], [452, 820, -65], [474, 860, 70], [540, 733, 130], [405, 478, -100]].map(([x, y, a]) => g(x, y, a, 1, folha)).join('')
  + g(600, 670, 48, .9, botao) + g(392, 425, -20, .9, botao) + g(318, 548, -38, 1.1, lirio) + g(598, 484, 34, 1.1, lirio) + g(458, 436, 2, 1.4, lirio);

mkdirSync('fotos-mensagens', { recursive: true });
for (const [nome, arte] of [['arte-dia-das-maes', maes], ['arte-dia-dos-pais', pais]]) await sharp(Buffer.from(quadro(arte))).webp({ quality: 88 }).toFile(`fotos-mensagens/${nome}.webp`);
