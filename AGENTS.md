# mosteiro-site

Site público do Mosteiro Preciosíssimo Sangue. O [README](README.md) diz como rodar, o que cada arquivo faz e o que falta confirmar antes de divulgar. Aqui fica o que não se vê lendo o código.

## Regras

- Textos em português. Não invente fatos sobre as irmãs: dado novo precisa de fonte (página `creditos.html`) ou da confirmação delas. Dado que falta fica vazio em `src/dados.mjs`.
- O repositório é público e todo envio para `main` publica o site. Só envie com o ok do usuário.
- `aprovado: false` mantém o site fora dos buscadores. Só muda quando as irmãs aprovarem.
- Visual sóbrio. Um menu com fita, medalhão e cruz foi recusado por ser "personalidade demais": hoje é uma linha, com um fio dourado na página atual. Ele recolhe até 1345 px (cabe em linha nos notebooks de 1366), para o nome não quebrar. Com dez itens está no limite: item novo pede tirar outro.
- As imagens `projeto-*` são ilustrativas (parecem retocadas por IA) e levam o crédito "Imagem ilustrativa do projeto".
- Do conjunto original de 28 imagens ficaram de fora, de propósito, a da cripta com caixão e as que mostram figuras encapuzadas.

## O lugar

- Fica em 23,40805° S, 49,68568° O (Google Maps: "Mosteiro Preciosíssimo Sangue", Carlópolis). A frente da igreja olha para lés-sudeste.
- Da ponta leste do terreno para a igreja: dois prédios quadrados lado a lado, um prédio comprido com uma praça ao lado, o jardim de São José e o pátio. O jardim foi conferido na vista aérea (imagem 24 das 28, fora do repositório) e em `obra-sao-jose`: a foto `projeto-jardim` olha da igreja para a entrada, por isso não mostra as torres.
- A estrada de terra vem do leste, pelas lavouras, e entra pelo lado direito, junto ao pátio (`acesso`, em `maquete-paisagem.mjs`); dali a via interna segue para a entrada e para o claustro.
- Do pátio para o fundo: igreja, barranco de uns 7 m, claustro (dois andares em volta de um pátio, cerca de 60 m de lado) e a represa, a uns 200 m do claustro. O centro da igreja fica a uns 98 m do centro do claustro.
- Certo pelas fotos da obra: o prédio de dois andares é o claustro. Nomes nossos, a confirmar com as irmãs: "Galeria", "Entrada", "As arcadas" e "Jardim". Não se sabe a que prédio pertence "As arcadas", por isso não tem link para o 3D.

## Maquete 3D

- Antes de pôr algo novo, compare todas as imagens entre si: o jardim já foi parar no lado errado por dedução apressada.
- Eixos fora: x para a direita (norte), z para a frente da igreja, origem no chão, no meio da fachada; o claustro fica em z = -118, y = -7. Dentro: porta em z = 0, altar em z negativo. São duas cenas separadas; o interior só é montado quando alguém entra.
- `oficina()` tem as peças (`caixa`, `extruda`, `janela`, `vazada`, `pinaculo`...). Elas juntam a geometria por material e `montar` cria uma malha para cada um: peça nova entra por ali, não como `Mesh` solto. `em(x, y, z, giro, fn)` muda o sistema de coordenadas; peças de fachada são desenhadas com a parede em z = 0 e o lado de fora em +z.
- A textura vem da posição no mundo, então o tijolo tem o mesmo tamanho em toda parte. Plantas usam `repete` (instâncias).
- Círculo em `Shape`: `absarc` até `2 * Math.PI`. Com 7, o furo sai cortado.
- O entorno em `maquete-paisagem.mjs` é desenho próprio; as coordenadas foram lidas no satélite em duas escalas (`longe`, 3,77 m/px, e `perto`, 1,19 m/px). Não use a imagem do Google como textura: tem direitos.
- A cena só é desenhada quando algo muda (`pinta()`); não há laço contínuo. As sombras são calculadas só ao redimensionar e ao trocar de cena: quem mover algo precisa pedir `shadowMap.needsUpdate`.
- A roda do mouse só vale depois de um clique, para não prender quem rola a página, e precisa valer também sobre os nomes e botões.
- `pontos`, `pontosDentro` e `pontos-fotos.mjs` se ligam pelo `apelido` do nome: mudou o nome de um lugar, mude lá.
- `LARGURAS` é posto pelo `build.mjs`, por isso a maquete é empacotada depois das fotos.
- Endereços de CSS, JS e capa ganham `?v=` no build; sem isso o navegador mostra a versão antiga. Arquivo novo que muda de conteúdo entra em `comVersao`.

## Mapas dos colaboradores

- O site mostra só lugares e contagens, nunca valores, rankings ou "piores". A cor de quem falta é neutra, de propósito: vermelho soaria como cobrança.
- `ferramentas/mapas.mjs` para com erro se um nome da planilha não existir no IBGE ou em `ferramentas/paises.json`: acrescente a grafia (`OUTROS_NOMES`), não ignore o erro.
- O IBGE já chama Governador Edison Lobão (MA) de Ribeirãozinho do Maranhão. Boa Esperança do Norte (MT) está na lista do IBGE, mas não na malha: a busca responde sem o ponto.
- Os números de colaboradores de 2022 e 2023 (outra fonte) saíram a pedido do usuário: o bloco usa só os totais das planilhas.

## Andamento da obra

- `src/site.js` lê a aba "Obra" e refaz as barras e listas (`data-obra`) da página inicial, de `novo-mosteiro.html` e os textos da maquete (`window.obraAtual`; a maquete espera `obraPronta`). O desenho da barra existe em `paginas.mjs` e em `site.js`: mude nos dois.
- O nome "Claustro…" ou "Igreja…" no começo da etapa liga a linha à maquete.
- O texto da planilha entra como texto, nunca como HTML.

## Mensagens e links

- Transcreva os cartões como estão. Erro claro de português só se corrige com o ok do usuário; dúvida de conteúdo (citação, documento) vai para as irmãs.
- Na geração agendada, planilha que não abre faz o build parar, para o site no ar não voltar à reserva. Num envio normal, usa a reserva e avisa.
- Aba que não existe faz o Google devolver a primeira aba: por isso as colunas são sempre conferidas.
- O GitHub desliga tarefas agendadas depois de 60 dias sem atividade no repositório: se as mensagens pararem de sair, religue em Actions.

## Conferir

- Não há testes no repositório. Use `playwright-core` numa pasta à parte, com `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, em 1366, 390 e 320 px, e olhe as capturas. Com `reducedMotion: 'reduce'` a câmera salta em vez de voar.
- Na maquete: girar, andar, entrar, sair, abrir foto, "Ver no 3D" vindo da galeria, roda do mouse com e sem clique, e um navegador sem WebGL (`--disable-3d-apis`), que deve mostrar o aviso.
- Mudou a maquete, refaça a capa `public/maquete.webp` (1600 × 900): vista geral, com `.ponto`, `.porta` e `.controles` escondidos.
- Sem placa de vídeo os testes são lentos: rode poucos ao mesmo tempo, senão a rolagem suave ainda está andando quando se mede.
- Ainda não verificado: fluidez em celular de verdade e a cópia da chave Pix (o navegador de teste bloqueia a área de transferência).

## Pendências e referências

- O domínio mosteiropjc.org vence em 24/01/2027. O site antigo estava em manutenção em 30/12/2026.
- O Google Maps mostra o telefone (43) 3525-8740 para o mosteiro. Não está no site: falta as irmãs confirmarem.
- Se o arquiteto ceder o modelo 3D original (SketchUp, Revit, FBX ou GLB), ele substitui a maquete.
