// npm run mapas: lê as planilhas de planilhas/ e grava os mapas de "Milhares de mãos".
// Só saem daqui nomes de lugares e contagens. Os valores em reais das planilhas nunca vão para o site.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { geoMercator, geoPath, geoProjection } from 'd3-geo';
import { feature, merge, mesh } from 'topojson-client';
import lePlanilha from 'read-excel-file/node';
import sharp from 'sharp';

const COM = '#b58d2f', SEM = '#e6d5b5', FUNDO = '#faf1e6';
const chave = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const baixa = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} em ${u}`); return r.json(); };

// As planilhas são reconhecidas pelas abas, não pelo nome do arquivo.
const abas = {};
for (const f of readdirSync('planilhas').filter((n) => /^[^~.].*\.xlsx$/i.test(n)))
  for (const { sheet, data } of await lePlanilha('planilhas/' + f)) abas[chave(sheet)] = data;
for (const a of ['ABRANGIDOS', 'NAO ABRANGIDOS', 'PAISES', 'PARTICIPACAO']) if (!abas[a]) throw new Error(`falta a aba "${a}" nas planilhas`);
const TOTAIS = ['ABRANGIDOS', 'NAO ABRANGIDOS', 'TOTAL', 'TOTAIS'];

/* ---------- Brasil ---------- */
const lista = (await baixa('https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado'))
  .map((m) => ({ id: String(m['municipio-id']), nome: m['municipio-nome'], uf: m['UF-sigla'] }));
const ufs = new Set(lista.map((m) => m.uf)), porNome = new Map(lista.map((m) => [m.uf + chave(m.nome), m]));
// Nome na planilha -> nome no IBGE, quando diferem.
const OUTROS_NOMES = Object.fromEntries([['MA', 'Governador Edison Lobão', 'Ribeirãozinho do Maranhão'], ['RN', 'Arês', 'Arez'], ['RR', 'São Luiz', 'São Luiz do Anauá'], ['SE', 'Gracho Cardoso', 'Graccho Cardoso'], ['BA', 'Santa Teresinha', 'Santa Terezinha']].map(([uf, a, b]) => [uf + chave(a), uf + chave(b)]));
const naPlanilha = (aba) => {
  const [cab, ...linhas] = abas[aba], achados = new Set(), perdidos = [];
  for (const l of linhas) {
    if (!l[0] || TOTAIS.includes(chave(String(l[0])))) continue;
    cab.forEach((uf, i) => {
      if (!ufs.has(uf) || !(Number(l[i]) > 0)) return;
      const k = uf + chave(String(l[0])), m = porNome.get(OUTROS_NOMES[k] || k);
      if (m) achados.add(m.id); else perdidos.push(`${l[0]} (${uf})`);
    });
  }
  if (perdidos.length) throw new Error(`municípios da aba "${aba}" que o IBGE não conhece (ponha em OUTROS_NOMES): ${perdidos.join(', ')}`);
  return achados;
};
const comMao = naPlanilha('ABRANGIDOS'), semMao = naPlanilha('NAO ABRANGIDOS');
const conflito = lista.filter((m) => comMao.has(m.id) === semMao.has(m.id));
if (conflito.length) console.warn('em nenhuma aba, ou nas duas:', conflito.map((m) => `${m.nome} (${m.uf})`).join(', '));

const br = await baixa('https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/json&qualidade=minima&intrarregiao=municipio');
const malha = Object.values(br.objects)[0], id = (g) => g.properties.codarea;
const L = 1000, A = 1000;
const caminhoBr = geoPath(geoMercator().fitExtent([[6, 6], [L - 6, A - 6]], merge(br, malha.geometries))).digits(1);
// WebP pesa menos da metade do SVG, que teria milhares de contornos.
const grava = (nome, l, a, largura, corpo) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${a}" width="${largura}" height="${largura * a / l}">${corpo}</svg>`)).webp({ quality: 82 }).toFile(`public/${nome}.webp`);
const forma = (d, cor) => `<path d="${d}" fill="${cor}" stroke="${cor}" stroke-width=".6"/>`;
const linha = (d, grossura) => `<path d="${d}" fill="none" stroke="${FUNDO}" stroke-width="${grossura}" stroke-linejoin="round"/>`;
await grava('mapa-brasil', L, A, 1400,
  forma(caminhoBr(merge(br, malha.geometries.filter((g) => !comMao.has(id(g))))), SEM)
  + forma(caminhoBr(merge(br, malha.geometries.filter((g) => comMao.has(id(g))))), COM)
  + linha(caminhoBr(mesh(br, malha, (a, b) => id(a).slice(0, 2) !== id(b).slice(0, 2))), 1.6));
// Para a busca: [nome, UF, tem colaborador, x, y], com x e y em milésimos do mapa.
const centro = new Map(malha.geometries.map((g) => [id(g), caminhoBr.centroid(feature(br, g)).map(Math.round)]));
// Município que mudou de nome: a busca acha pelos dois.
const ANTES = { 2104552: 'Governador Edison Lobão' };
const cidades = lista.map((m) => [ANTES[m.id] ? `${m.nome} (antes ${ANTES[m.id]})` : m.nome, m.uf, comMao.has(m.id) ? 1 : 0, ...(centro.get(m.id) || [])]);
const semLugar = lista.filter((m) => !centro.has(m.id));
if (semLugar.length) console.warn('sem lugar no mapa do IBGE (a busca responde, mas sem o ponto):', semLugar.map((m) => `${m.nome} (${m.uf})`).join(', '));
writeFileSync('public/mapa-cidades.json', JSON.stringify(cidades));

/* ---------- Mundo ---------- */
// Nome do país em português -> código da malha, pelos nomes do próprio Node; os que diferem vão à mão.
const mundo = JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json')), paisesMalha = mundo.objects.countries;
paisesMalha.geometries = paisesMalha.geometries.filter((g) => g.properties.name !== 'Antarctica');
const oficiais = new Map();
for (const [nome, outro] of abas.PAISES.slice(1)) if (nome) { oficiais.set(chave(nome), nome.trim()); if (outro) oficiais.set(chave(outro), nome.trim()); }
const NA_MALHA = JSON.parse(readFileSync('ferramentas/paises.json'));
const paises = [];
for (const [nome, qtde] of abas.PARTICIPACAO.slice(1)) {
  if (nome && TOTAIS.includes(chave(String(nome)))) break; // depois do TOTAL só há observações
  if (!nome || !(Number(qtde) > 0) || chave(nome) === 'BRASIL') continue;
  const oficial = oficiais.get(chave(nome)), codigo = NA_MALHA[oficial];
  if (!codigo) throw new Error(`país não reconhecido: ${nome}`);
  paises.push([oficial, codigo]);
}
const codigoDe = (g) => g.id || { Kosovo: 'XKX' }[g.properties.name];
const comPais = new Set(['076', ...paises.map((p) => p[1])]);
// Projeção de Miller, a dos mapas escolares. A Equal Earth foi recusada: parecia distorcida.
const miller = geoProjection((x, y) => [x, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * y))]);
const LM = 1400, AM = 700;
const projecao = miller.fitExtent([[6, 6], [LM - 6, AM - 6]], merge(mundo, paisesMalha.geometries));
const caminho = geoPath(projecao).digits(1);
// Ilhotas de menos de 1 px² só pesam no arquivo; país pequeno com colaborador ganha um ponto.
const grandes = (m) => ({ type: 'MultiPolygon', coordinates: m.coordinates.filter((c) => caminho.area({ type: 'Polygon', coordinates: c }) > 1) });
const pontos = paisesMalha.geometries.filter((g) => comPais.has(codigoDe(g)) && caminho.area(feature(mundo, g)) < 12).map((g) => caminho.centroid(feature(mundo, g)));
await grava('mapa-mundo', LM, AM, 2200,
  forma(caminho(grandes(merge(mundo, paisesMalha.geometries.filter((g) => !comPais.has(codigoDe(g)))))), SEM)
  + forma(caminho(grandes(merge(mundo, paisesMalha.geometries.filter((g) => comPais.has(codigoDe(g)))))), COM)
  + linha(caminho(mesh(mundo, paisesMalha, (a, b) => a !== b)), .8)
  + pontos.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${COM}"/>`).join(''));

writeFileSync('src/mapas.json', JSON.stringify({ municipios: comMao.size, paises: paises.map((p) => p[0]).sort((a, b) => a.localeCompare(b, 'pt-BR')) }, null, 2) + '\n');
console.log(`${comMao.size} municípios de ${lista.length} e ${paises.length} países, além do Brasil`);
