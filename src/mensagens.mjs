// Mensagens das irmãs: uma linha da aba "Postagens" da planilha do Google para cada uma, lida quando o site é gerado.
import { existsSync, readFileSync } from 'node:fs';
import { leAba, simples } from './planilha.mjs';

const dataDe = (t) => { const [, d, m, a] = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/) || []; return a ? `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}` : ''; };

export const leMensagens = async () => {
  const linhas = await leAba('Postagens', ['data', 'titulo', 'texto', 'foto', 'publicar'], 'mensagens.json');
  const usados = {}, lista = [];
  for (const l of linhas) {
    if (!l.titulo || !l.texto || simples(l.publicar || '') !== 'sim') continue;
    if (l.data && !dataDe(l.data)) console.warn(`mensagens: data não entendida em "${l.titulo}": ${l.data}`);
    const s = simples(l.titulo), n = (usados[s] = (usados[s] || 0) + 1);
    lista.push({ titulo: l.titulo, texto: l.texto.replaceAll('\r', ''), data: dataDe(l.data || ''), foto: await leFoto(l), arquivo: `mensagem-${s.replace(/^mensagem-/, '')}${n > 1 ? '-' + n : ''}.html` });
  }
  return lista.sort((a, b) => b.data.localeCompare(a.data)); // sem data, ficam no fim, na ordem da planilha
};
// Foto: nome de um arquivo de fotos-mensagens/ ou link de uma imagem do Google Drive aberta por link.
const leFoto = async ({ foto, titulo }) => {
  if (!foto) return null;
  try {
    if (/^[\w.-]+$/.test(foto) && existsSync('fotos-mensagens/' + foto)) return readFileSync('fotos-mensagens/' + foto);
    const id = foto.match(/^https:\/\/drive\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]+)/)?.[1];
    if (!id) throw new Error('não é um link do Google Drive nem um arquivo de fotos-mensagens/');
    const r = await fetch(`https://drive.google.com/uc?export=download&id=${id}`, { signal: AbortSignal.timeout(30000) });
    if (!r.ok || !/^image\//.test(r.headers.get('content-type'))) throw new Error('o link não abriu como imagem');
    return Buffer.from(await r.arrayBuffer());
  } catch (e) { console.warn(`mensagens: "${titulo}" ficou sem foto: ${e.message}`); return null; }
};
