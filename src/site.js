const menu = document.getElementById('menu'), abre = document.querySelector('.abre-menu');
abre.onclick = () => abre.setAttribute('aria-expanded', menu.classList.toggle('aberto'));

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

const itens = [...document.querySelectorAll('.grade a')];
if (itens.length) {
  const d = document.createElement('dialog'); let i = 0;
  d.setAttribute('aria-label', 'Foto ampliada');
  d.innerHTML = '<img alt=""><p></p><button type="button">Anterior</button><button type="button">Próxima</button><button type="button">Fechar</button>';
  document.body.append(d);
  const [antes, depois, fecha] = d.querySelectorAll('button');
  const mostra = (n) => { i = (n + itens.length) % itens.length; const a = itens[i], im = d.querySelector('img'); im.src = a.href; im.alt = a.firstElementChild.alt; d.querySelector('p').textContent = `${a.dataset.legenda}. Foto: ${a.dataset.credito}`; };
  itens.forEach((a, n) => (a.onclick = (e) => { e.preventDefault(); mostra(n); d.showModal(); }));
  antes.onclick = () => mostra(i - 1); depois.onclick = () => mostra(i + 1); fecha.onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
  d.onkeydown = (e) => { if (e.key === 'ArrowLeft') mostra(i - 1); if (e.key === 'ArrowRight') mostra(i + 1); };
}
