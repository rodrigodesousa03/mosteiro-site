# mosteiro-site

Site público do Mosteiro Preciosíssimo Sangue. O [README](README.md) diz como rodar, o que cada arquivo faz e o que falta confirmar antes de divulgar. Aqui fica o que não se vê lendo o código.

## Regras

- Textos em português. Não invente fatos sobre as irmãs: dado novo precisa de fonte (página `creditos.html`) ou da confirmação delas. Dado que falta fica vazio em `src/dados.mjs`.
- O repositório é público e todo envio para `main` publica o site. Só envie com o ok do usuário.
- `aprovado: false` mantém o site fora dos buscadores. Só muda quando as irmãs aprovarem.
- Visual sóbrio. Um menu com fita, medalhão e cruz foi recusado por ser "personalidade demais": hoje é uma linha, com um fio dourado na página atual. Ele recolhe até 1290 px, para o nome não quebrar.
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
