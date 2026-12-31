// Gera dist/: páginas em HTML e fotos em webp. Hospeda-se em qualquer lugar que sirva arquivos.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import sharp from 'sharp';
import { fotos } from './src/fotos.mjs';
import { moldura, paginas } from './src/paginas.mjs';

rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/img', { recursive: true });
cpSync('public', 'dist', { recursive: true });
for (const f of ['estilo.css', 'site.js']) cpSync('src/' + f, 'dist/' + f);
await build({ entryPoints: ['src/maquete.mjs'], outfile: 'dist/maquete.js', bundle: true, minify: true, format: 'iife', target: 'es2021', charset: 'utf8', legalComments: 'none' });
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

for (const p of paginas) writeFileSync('dist/' + p.arquivo, moldura(p));
for (const p of paginas) for (const [, u] of moldura(p).matchAll(/(?:href|src)="([^":#]+)"/g)) if (!existsSync('dist/' + u)) throw new Error(`${p.arquivo}: não existe ${u}`);
console.log(`dist/: ${paginas.length} páginas, ${Object.keys(fotos).length} fotos`);
