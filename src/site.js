const menu = document.getElementById('menu'), abre = document.querySelector('.abre-menu');
abre.onclick = () => abre.setAttribute('aria-expanded', menu.classList.toggle('aberto'));

document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { abre.click(); abre.focus(); } });

document.querySelectorAll('[data-copiar]').forEach((b) => (b.onclick = async () => {
  try { await navigator.clipboard.writeText(b.dataset.copiar); b.textContent = 'Chave copiada'; } catch { b.textContent = 'Copie o número acima'; }
}));

// O vídeo só carrega do YouTube depois do clique.
document.querySelectorAll('[data-video]').forEach((a) => (a.onclick = (e) => {
  if (!location.protocol.startsWith('http')) return; // aberto como arquivo, o YouTube recusa: segue o link
  e.preventDefault();
  const f = document.createElement('iframe');
  Object.assign(f, { src: `https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1`, title: a.textContent, allow: 'autoplay; fullscreen; encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin' });
  a.replaceWith(f);
}));

// Foto ampliada: usada pela galeria e pela maquete. Cada foto é { href, alt, legenda, credito, ponto }.
let quadroFotos;
window.abreFotos = (lista, n) => {
  if (!quadroFotos) {
    const d = document.createElement('dialog'); let fotos = [], i = 0;
    d.setAttribute('aria-label', 'Foto ampliada');
    d.innerHTML = '<img alt=""><p></p><button type="button">Anterior</button><button type="button">Próxima</button><a class="no3d">Ver no 3D</a><button type="button">Fechar</button>';
    document.body.append(d);
    const [antes, depois, fecha] = d.querySelectorAll('button'), no3d = d.querySelector('a');
    const mostra = (k) => { i = (k + fotos.length) % fotos.length; const f = fotos[i], im = d.querySelector('img'); im.src = f.href; im.alt = f.alt; d.querySelector('p').textContent = `${f.legenda}. ${/^Imagem/.test(f.credito) ? '' : 'Foto: '}${f.credito}`; no3d.hidden = !f.ponto; no3d.href = `novo-mosteiro.html#3d=${f.ponto}`; };
    antes.onclick = () => mostra(i - 1); depois.onclick = () => mostra(i + 1); fecha.onclick = no3d.onclick = () => d.close();
    d.onclick = (e) => { if (e.target === d) d.close(); };
    d.onkeydown = (e) => { if (e.key === 'ArrowLeft') mostra(i - 1); if (e.key === 'ArrowRight') mostra(i + 1); };
    quadroFotos = (l, k) => { fotos = l; antes.hidden = depois.hidden = l.length < 2; mostra(k); d.showModal(); };
  }
  quadroFotos(lista, n);
};
const itens = [...document.querySelectorAll('.grade a')], daGrade = itens.map((a) => ({ href: a.href, alt: a.firstElementChild.alt, ...a.dataset }));
itens.forEach((a, n) => (a.onclick = (e) => { e.preventDefault(); window.abreFotos(daGrade, n); }));

// Andamento da obra: vem da planilha do Google. Se ela não abrir ou vier estranha, fica o que já está na página.
const simples = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const obraPronta = (async () => {
  const alvos = [...document.querySelectorAll('[data-obra]')], id = document.querySelector('[data-planilha]')?.dataset.planilha;
  if (!id) return;
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=Obra`, { signal: AbortSignal.timeout(6000), credentials: 'omit' });
  if (!r.ok) throw new Error('planilha: ' + r.status);
  const [cab, ...linhas] = [...(await r.text()).matchAll(/(?:^|\n)((?:"(?:[^"]|"")*",?)+)/g)].map((l) => [...l[1].matchAll(/"((?:[^"]|"")*)"/g)].map((c) => c[1].replaceAll('""', '"').trim()));
  if (!cab || simples(cab.slice(0, 4).join(' ')) !== 'etapa situacao arrecadado construido') throw new Error('planilha: colunas mudaram');
  const pct = (t) => { const n = parseFloat((t || '0').replace(',', '.')); if (!(n >= 0 && n <= 100)) throw new Error('planilha: porcentagem ' + t); return n; };
  const da = (s) => linhas.filter((l) => l[0] && simples(l[1] || '') === s);
  const andamento = da('em andamento').map(([n, , a, c]) => [n, pct(a), pct(c)]);
  if (!andamento.length && !da('concluido').length) throw new Error('planilha: vazia');
  const el = (tag, props, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
  const barra = ([nome, arrecadado, feito]) => el('div', { className: 'etapa' }, el('h3', {}, nome), ...[['Construído', feito, 'feito'], ['Arrecadado', arrecadado, '']].map(([r, v, c]) => { const b = el('b'); b.style.width = v + '%'; return el('div', { className: 'medida' }, el('span', {}, r), el('i', { className: c }, b), el('span', {}, v.toLocaleString('pt-BR') + '%')); }));
  for (const a of alvos) {
    const tipo = a.dataset.obra;
    if (tipo === 'todas') a.replaceChildren(...andamento.map(barra));
    else if (tipo === 'partes') a.replaceChildren(...andamento.filter(([n]) => !/^conjunto/i.test(n)).slice(0, 2).map(barra));
    else { const itens = da(tipo); a.replaceChildren(...itens.map(([n]) => el('li', {}, n))); a.parentElement.hidden = !itens.length; }
  }
  // Mês e ano: vale o mais recente da coluna, escrito como 12/2026, 01/12/2026, dez/2026 ou dezembro de 2026.
  const coluna = cab.findIndex((c) => /^mes\b/.test(simples(c)));
  const meses = coluna < 0 ? [] : linhas.map((l) => l[coluna]).filter(Boolean).map((t) => {
    const [, m, ano] = simples(t).match(/^(?:\d{1,2} )?(\d{1,2}|[a-z]{3,}) (?:de )?(\d{4})$/) || [];
    const n = /^\d/.test(m) ? +m : m ? 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ').indexOf(m.slice(0, 3)) + 1 : 0;
    if (!(n >= 1 && n <= 12)) { console.warn('planilha: mês não entendido: ' + t); return 0; }
    return ano * 12 + n - 1;
  });
  const ultimo = Math.max(0, ...meses);
  const quando = ultimo ? new Date(Date.UTC(Math.floor(ultimo / 12), ultimo % 12, 15)).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
  for (const e of document.querySelectorAll('[data-obra-quando]')) { e.querySelector('[data-com]').textContent = quando && ' em ' + quando; if (e.nextElementSibling?.matches('.sub')) e.nextElementSibling.hidden = !!quando; }
  window.obraAtual = andamento;
})().catch((e) => console.warn(e.message));

// A maquete 3D (cerca de meio megabyte) só carrega quando pedida: pelo botão ou por um link "Ver no 3D" (#3d=lugar).
const maquete = document.querySelector('[data-maquete]');
if (maquete) {
  const b = maquete.querySelector('button'), falhou = () => { b.textContent = 'O 3D não abriu neste aparelho'; b.disabled = true; };
  maquete.addEventListener('maquete-falhou', falhou);
  const abreMaquete = () => { if (b.disabled) return; b.disabled = true; b.textContent = 'Carregando…'; obraPronta.then(() => document.body.append(Object.assign(document.createElement('script'), { src: 'maquete.js', onerror: falhou }))); };
  b.onclick = abreMaquete;
  const peloLink = () => {
    const [, ponto] = location.hash.match(/^#3d=([a-z-]+)$/) || []; if (!ponto) return;
    history.replaceState(null, '', location.pathname); // para o mesmo link valer de novo
    maquete.dataset.maquete = ponto; maquete.scrollIntoView({ block: 'center' }); abreMaquete(); maquete.dispatchEvent(new CustomEvent('maquete-ir'));
  };
  addEventListener('hashchange', peloLink); peloLink();
}

// "A sua cidade já está no mapa?": a lista das cidades só é buscada quando alguém vai escrever.
const busca = document.querySelector('[data-cidades]');
if (busca) {
  const campo = busca.querySelector('input'), lista = busca.querySelector('ul'), resposta = busca.querySelector('p'), mapa = document.querySelector('.mapa');
  let cidades, ponto;
  const carrega = () => (cidades ||= fetch('mapa-cidades.json').then((r) => { if (!r.ok) throw r; return r.json(); }).then((l) => l.map((c) => [simples(c[0]), ...c])).catch(() => { cidades = null; throw 0; }));
  const escolhe = ([, nome, uf, tem, x, y]) => {
    lista.replaceChildren(); campo.value = `${nome} (${uf})`; ponto?.remove();
    if (x) { ponto = document.createElement('i'); ponto.style.cssText = `left:${x / 10}%;top:${y / 10}%`; mapa.append(ponto); }
    resposta.textContent = tem ? `Sim! De ${nome} já veio ajuda para o mosteiro. Deus lhes pague. ` : `Ainda não. A primeira ajuda de ${nome} pode ser a sua. `;
    resposta.append(Object.assign(document.createElement('a'), { href: 'ajude.html', textContent: 'Veja como ajudar' }));
    campo.focus();
  };
  const procura = async () => {
    const q = simples(campo.value); resposta.textContent = ''; ponto?.remove();
    if (q.length < 2) return lista.replaceChildren();
    let todas; try { todas = await carrega(); } catch { resposta.textContent = 'A lista das cidades não abriu. Tente de novo daqui a pouco.'; return; }
    if (q !== simples(campo.value)) return; // a pessoa continuou escrevendo
    // Primeiro o nome exato, depois os que começam assim, depois os que têm uma palavra que começa assim.
    const nota = (n) => (n === q ? 0 : n.startsWith(q) ? 1 : n.includes(' ' + q) ? 2 : 3);
    const achadas = todas.filter((c) => nota(c[0]) < 3).sort((a, b) => nota(a[0]) - nota(b[0]) || a[1].localeCompare(b[1], 'pt-BR')).slice(0, 6);
    lista.replaceChildren(...achadas.map((c) => { const li = document.createElement('li'), b = Object.assign(document.createElement('button'), { type: 'button', textContent: `${c[1]} (${c[2]})` }); b.onclick = () => escolhe(c); li.append(b); return li; }));
    if (!achadas.length) resposta.textContent = 'Não achamos essa cidade. Confira o nome.';
  };
  campo.onfocus = () => carrega().catch(() => {}); campo.oninput = procura;
  campo.onkeydown = (e) => { if (e.key === 'Enter') lista.querySelector('button')?.click(); };
  busca.hidden = false;
}
