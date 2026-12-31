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
- `src/pontos-fotos.mjs`: liga cada lugar da maquete às fotos dele. O link `novo-mosteiro.html#3d=claustro` (os nomes estão nesse arquivo) abre a maquete ali; os de dentro da igreja começam com `dentro-`.
- `src/maquete.mjs` (fora), `src/maquete-paisagem.mjs` (céu, árvores e arredores, com represa, matas e estradas nas posições vistas no Google Maps) e `src/maquete-interior.mjs` (dentro da igreja): maquete 3D de "O novo mosteiro" (three.js), modelada a olho pelas imagens do projeto e pelas fotos da obra. Se o arquiteto ceder o arquivo original, ele a substitui. `public/maquete.webp` é a capa: mudou a maquete, refaça a captura.
- `npm run mapas`: refaz os mapas de "Milhares de mãos" a partir dos dois XLSX de `planilhas/` (reconhecidos pelas abas; precisa de internet, para a malha do IBGE). Para atualizar: troque os XLSX, rode `npm run mapas` e depois `npm run build`. O resultado (`public/mapa-*` e `src/mapas.json`) vai para o Git, pois a publicação não refaz os mapas.
- "Como está a obra" vem de uma [planilha do Google](https://docs.google.com/spreadsheets/d/1vZDajWBjPtawOEjyHV0u4_oK3y-1oWGWldimBcXtKDI/edit), lida pelo navegador de quem visita: mudou a planilha, mudou o site, sem publicar de novo. A coluna "Mês e ano" (12/2026) sai no título da seção; com várias datas, vale a mais recente. Ela precisa estar em "Qualquer pessoa com o link: Leitor". Se não abrir, ou vier com porcentagem ou colunas erradas, a página fica com os dados de `obra`, em `src/dados.mjs`.
- "Mensagens" vem da aba "Postagens" da mesma planilha: uma linha por mensagem (data, título, texto, foto e "Publicar"). É lida quando o site é gerado, de hora em hora no GitHub, e cada mensagem ganha a sua página. Sem a planilha, valem as de `src/mensagens.json`. A foto é o link de uma imagem do Google Drive, posta na pasta "Site do Mosteiro – Fotos das postagens" (aberta por link); também serve o nome de um arquivo de `fotos-mensagens/`. As artes das mães e dos pais são desenhadas por `node ferramentas/artes.mjs`.
- "Links" vem da aba "Links" da mesma planilha (título, link, descrição e "Publicar"), lida junto com as mensagens. Reserva: `src/links.json`. Links e mensagens passam por `src/planilha.mjs`.

## Antes de divulgar

- [ ] As irmãs leram e aprovaram os textos. Eles foram escritos a partir de notícias públicas (página Fontes e créditos), pois mosteiropjc.org estava em manutenção em 30/12/2026.
- [ ] Conta, CNPJ e chave Pix confirmados diretamente com as irmãs.
- [ ] Uso das fotos autorizado pelos autores e pelas irmãs que aparecem nelas.
- [ ] Telefone, e-mail e horários preenchidos. A única agenda encontrada é de 2017, da casa de Jacarezinho, e ficou de fora.
- [ ] Planilha da obra aberta para leitura por link, com os números conferidos (os iniciais são do quadro do início de 2026).
- [ ] Mensagens: as irmãs confirmam o ano (2026, informado pelo usuário) e concordam em publicar cada uma (a de Natal fala em "laços de sangue" e pode ter sido escrita para as famílias). Autor do ícone da Natividade confirmado.
- [ ] As irmãs aprovam as artes das mães e dos pais e a lista de links.
- [ ] Endereço: o Instagram do mosteiro mostra "Rua Nicolau Miguel, 233, Carlópolis", diferente do que está em `src/dados.mjs`. Confirmar qual vale para visitas e cartas.
- [ ] Mapas dos colaboradores: as irmãs concordam em mostrar os lugares, e o período das planilhas está em `mapasQuando` (`src/dados.mjs`).
- [ ] Os XLSX de `planilhas/` trazem valores em reais por estado e por país. Como o repositório é público, ficam fora do Git (`.gitignore`), só na máquina de quem atualiza os mapas. Guarde uma cópia.
- [ ] `aprovado: true` em `src/dados.mjs` (até lá, o site pede aos buscadores para não o indexarem).

## Publicação

O site está em https://rodrigodesousa03.github.io/mosteiro-site/. A cada envio para `main`, `.github/workflows/pages.yml` gera e publica de novo.
