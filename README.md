# Site do Mosteiro Preciosíssimo Sangue

Site estático em português, sem servidor nem banco. `npm run build` gera `dist/`, que pode ir para qualquer hospedagem.

```bash
npm install --maxsockets=3
npm run build
python3 -m http.server 8123 --bind 127.0.0.1 --directory dist
```

- `src/dados.mjs`: endereço, telefone, horários, doações, andamento da obra e vídeos. Campo vazio não aparece.
- `src/paginas.mjs`: textos. `src/estilo.css`: visual (inspirado em benedictinesofmary.org/ava, com as cores do mosteiro).
- `fotos/` e `src/fotos.mjs`: cada foto precisa de descrição, legenda, crédito e álbum; o build recusa foto sem cadastro.

## Antes de publicar

- [ ] As irmãs leram e aprovaram os textos. Eles foram escritos a partir de notícias públicas (página Fontes e créditos), pois mosteiropjc.org estava em manutenção em 30/12/2026.
- [ ] Conta, CNPJ e chave Pix confirmados diretamente com as irmãs.
- [ ] Uso das fotos autorizado pelos autores e pelas irmãs que aparecem nelas.
- [ ] Telefone, e-mail e horários preenchidos. A única agenda encontrada é de 2017, da casa de Jacarezinho, e ficou de fora.
- [ ] `aprovado: true` em `src/dados.mjs` (até lá, o site pede aos buscadores para não o indexarem).

## Publicar no GitHub Pages

Em conta gratuita, o repositório precisa ser público. Em Settings > Pages > Source, escolha **GitHub Actions**. A cada envio para `main`, `.github/workflows/pages.yml` gera e publica o site.
