// Gera dist/: páginas em HTML e fotos em webp. Hospeda-se em qualquer lugar que sirva arquivos.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import sharp from 'sharp';
import { fotos } from './src/fotos.mjs';
import { leLinks } from './src/links.mjs';
import { leMensagens } from './src/mensagens.mjs';
import { links, mensagens, moldura, paginaMensagem, paginas } from './src/paginas.mjs';
import { fotosDoPonto } from './src/pontos-fotos.mjs';

rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/img', { recursive: true });
cpSync('public', 'dist', { recursive: true });
for (const f of ['estilo.css', 'site.js']) cpSync('src/' + f, 'dist/' + f);
const fontes = { 'fondamento.woff2': '@fontsource/fondamento/files/fondamento-latin-400-normal.woff2', 'garamond.woff2': '@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-normal.woff2', 'garamond-italico.woff2': '@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-italic.woff2' };
for (const [d, o] of Object.entries(fontes)) cpSync('node_modules/' + o, 'dist/' + d);

const arquivos = Object.fromEntries(readdirSync('fotos').map((f) => [f.replace(/\.\w+$/, ''), 'fotos/' + f]));
for (const id of Object.keys(arquivos)) if (!fotos[id]) throw new Error('foto sem descrição em src/fotos.mjs: ' + id);
await Promise.all(Object.keys(fotos).map(async (id) => {
  const { data, info } = await sharp(arquivos[id]).rotate().toBuffer({ resolveWithObject: true });
  const larguras = [...new Set([480, 960, 1920].map((l) => Math.min(l, info.width)))];
  fotos[id].medidas = { w: info.width, h: info.height, larguras };
  await Promise.all(larguras.map((l) => sharp(data).resize(l).webp({ quality: 78 }).toFile(`dist/img/${id}-${l}.webp`)));
}));

links.push(...await leLinks());
for (const m of await leMensagens()) {
  if (m.foto) try {
    const src = 'img/' + m.arquivo.replace('.html', '.webp');
    const { width: w, height: h } = await sharp(m.foto).rotate().resize({ width: 1200, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile('dist/' + src);
    m.medidas = { src, w, h };
  } catch (e) { console.warn(`mensagens: a foto de "${m.titulo}" não abriu: ${e.message}`); }
  mensagens.push(m); paginas.push(paginaMensagem(m));
}

// Depois das fotos: a maquete precisa saber a maior largura de cada uma.
await build({ entryPoints: ['src/maquete.mjs'], outfile: 'dist/maquete.js', bundle: true, minify: true, format: 'iife', target: 'es2021', charset: 'utf8', legalComments: 'none', define: { LARGURAS: JSON.stringify(Object.fromEntries(Object.keys(fotos).map((id) => [id, fotos[id].medidas.larguras.at(-1)]))) } });
for (const p of Object.values(fotosDoPonto).flat()) if (!fotos[p]) throw new Error('foto sem cadastro em src/pontos-fotos.mjs: ' + p);

// Endereço muda junto com o conteúdo (?v=…), para o navegador não mostrar a versão antiga guardada.
const comVersao = (texto, nomes) => nomes.reduce((t, n) => t.replaceAll(new RegExp(`(["'])${n.replace('.', '\\.')}\\1`, 'g'), `$1${n}?v=${createHash('sha1').update(readFileSync('dist/' + n)).digest('hex').slice(0, 8)}$1`), texto);
writeFileSync('dist/maquete.js', comVersao(readFileSync('dist/maquete.js', 'utf8'), ['maquete-quadro.webp']));
writeFileSync('dist/site.js', comVersao(readFileSync('dist/site.js', 'utf8'), ['maquete.js', 'mapa-cidades.json']));
for (const p of paginas) writeFileSync('dist/' + p.arquivo, comVersao(moldura(p), ['estilo.css', 'site.js', 'maquete.webp', 'mapa-brasil.webp', 'mapa-mundo.webp']));
for (const p of paginas) for (const [, u] of moldura(p).matchAll(/(?:href|src)="([^":#]+)"/g)) if (!existsSync('dist/' + u)) throw new Error(`${p.arquivo}: não existe ${u}`);
console.log(`dist/: ${paginas.length} páginas, ${Object.keys(fotos).length} fotos`);
