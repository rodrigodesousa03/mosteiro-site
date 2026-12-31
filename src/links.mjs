// Links externos: uma linha da aba "Links" da planilha para cada um, na ordem dela.
import { leAba, simples } from './planilha.mjs';

export const leLinks = async () => (await leAba('Links', ['titulo', 'link', 'descricao', 'publicar'], 'links.json')).flatMap((l) => {
  if (!l.titulo || !l.link || simples(l.publicar) !== 'sim') return [];
  try {
    const url = new URL(/^[a-z]+:/i.test(l.link) ? l.link : 'https://' + l.link);
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) throw 0;
    return [{ titulo: l.titulo, descricao: l.descricao, url: url.href, lugar: url.hostname.replace(/^www\./, '') }];
  } catch { console.warn(`links: endereço não entendido em "${l.titulo}": ${l.link}`); return []; }
});
