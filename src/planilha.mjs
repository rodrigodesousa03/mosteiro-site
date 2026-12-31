// Lê uma aba da planilha do Google quando o site é gerado. As colunas são conferidas: aba que não existe devolve a primeira.
import { readFileSync } from 'node:fs';
import { obra } from './dados.mjs';

export const simples = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const leAba = async (aba, colunas, reserva) => {
  try {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${obra.planilha}/gviz/tq?tqx=out:csv&headers=1&sheet=${aba}`, { signal: AbortSignal.timeout(20000) });
    const [cab, ...linhas] = [...(await r.text()).matchAll(/(?:^|\n)((?:"(?:[^"]|"")*",?)+)/g)].map((l) => [...l[1].matchAll(/"((?:[^"]|"")*)"/g)].map((c) => c[1].replaceAll('""', '"').trim()));
    if (!r.ok || !cab || colunas.some((c, i) => simples(cab[i] || '') !== c)) throw new Error(`a aba ${aba} não abriu ou mudou de colunas`);
    return linhas.map((l) => Object.fromEntries(colunas.map((c, i) => [c, l[i] || ''])));
  } catch (e) {
    // De hora em hora, é melhor parar e deixar no ar o site que já está do que voltar à reserva.
    if (process.env.GITHUB_EVENT_NAME === 'schedule') throw e;
    console.warn(`planilha: ${e.message}; usando a reserva, src/${reserva}`);
    return JSON.parse(readFileSync(new URL('./' + reserva, import.meta.url)));
  }
};
