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

// A maquete 3D (cerca de meio megabyte) só carrega quando pedida: pelo botão ou por um link "Ver no 3D" (#3d=lugar).
const maquete = document.querySelector('[data-maquete]');
if (maquete) {
  const b = maquete.querySelector('button'), falhou = () => { b.textContent = 'O 3D não abriu neste aparelho'; b.disabled = true; };
  maquete.addEventListener('maquete-falhou', falhou);
  const abreMaquete = () => { if (b.disabled) return; b.disabled = true; b.textContent = 'Carregando…'; document.body.append(Object.assign(document.createElement('script'), { src: 'maquete.js', onerror: falhou })); };
  b.onclick = abreMaquete;
  const peloLink = () => {
    const [, ponto] = location.hash.match(/^#3d=([a-z-]+)$/) || []; if (!ponto) return;
    history.replaceState(null, '', location.pathname); // para o mesmo link valer de novo
    maquete.dataset.maquete = ponto; maquete.scrollIntoView({ block: 'center' }); abreMaquete(); maquete.dispatchEvent(new CustomEvent('maquete-ir'));
  };
  addEventListener('hashchange', peloLink); peloLink();
}
