import { readFileSync } from 'node:fs';
import { site, doacao, obra, videos, mapasQuando } from './dados.mjs';
import { fotos } from './fotos.mjs';
import { pontoDaFoto } from './pontos-fotos.mjs';

const num = (n) => n.toLocaleString('pt-BR');
const mapas = JSON.parse(readFileSync(new URL('./mapas.json', import.meta.url))); // feito por npm run mapas
export const img = (id, { sizes = '100vw', eager = false } = {}) => {
  if (!fotos[id]) throw new Error('foto sem cadastro: ' + id);
  const { w, h, larguras } = fotos[id].medidas;
  return `<img src="img/${id}-${larguras.at(-1)}.webp" srcset="${larguras.map((l) => `img/${id}-${l}.webp ${l}w`).join(', ')}" sizes="${sizes}" width="${w}" height="${h}" alt="${fotos[id][0]}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
};
const foto = (id, classe = '', legenda = true) => `<figure class="foto ${classe}">${img(id, { sizes: classe.includes('larga') ? '(min-width: 1200px) 1100px, 92vw' : '(min-width: 900px) 460px, 92vw' })}${legenda ? `<figcaption>${fotos[id][1]}</figcaption>` : ''}</figure>`;
const no3d = (id) => foto(id).replace('</figcaption>', ` <a class="no3d" href="novo-mosteiro.html#3d=${pontoDaFoto(id)}">Ver no 3D</a></figcaption>`);
const ornamento = `<svg class="ornamento" viewBox="0 0 400 44" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path id="o" d="M192 22C176 4 150 4 150 18c0 10 14 11 15 2M170 30c-14 12-38 8-46-4-6-9-20-8-20 1 0 8 11 8 12 1M108 22H16"/><use href="#o" transform="matrix(-1 0 0 1 400 0)"/><path d="M200 6v32M191 15h18"/></g><g fill="currentColor"><circle cx="11" cy="22" r="4"/><circle cx="389" cy="22" r="4"/></g></svg>`;
const abertura = (titulo, linhas = [], id) => `<section class="abertura${id ? ' com-foto' : ''}"><h1>${titulo}</h1>${ornamento}${linhas.map((l) => `<p>${l}</p>`).join('')}</section>${id ? `<div class="panorama">${img(id, { eager: true })}</div>` : ''}`;
const titulo = (t, s) => `<h2>${t}</h2>${s ? `<p class="sub">${s}</p>` : ''}`;
const duas = (texto, lado, classe = '') => `<section class="duas ${classe}"><div class="texto">${texto}</div>${lado}</section>`;
const faixa = (t, texto, botoes) => `<section class="faixa"><h2>${t}</h2>${ornamento}<p>${texto}</p><p class="botoes">${botoes}</p></section>`;
const botao = (href, t, c = '') => `<a class="botao ${c}" href="${href}">${t}</a>`;
const cartao = (href, id, t, texto) => `<a class="cartao" href="${href}">${img(id, { sizes: '(min-width: 900px) 360px, 92vw' })}<strong>${t}</strong><span>${texto}</span></a>`;
const barra = ([nome, arrecadado, feito]) => `<div class="etapa"><h3>${nome}</h3>${[['Construído', feito, 'feito'], ['Arrecadado', arrecadado, '']].map(([r, v, c]) => `<div class="medida"><span>${r}</span><i class="${c}"><b style="width:${v}%"></b></i><span>${num(v)}%</span></div>`).join('')}</div>`;
const video = ([id, t, capa]) => `<a class="video" data-video="${id}" href="https://www.youtube.com/watch?v=${id}">${img(capa, { sizes: '(min-width: 900px) 360px, 92vw' })}<span>${t}</span></a>`;
const endereco = `<address>${site.endereco.join('<br>')}</address>`;

const escapa = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dia = (d) => d ? `<time datetime="${d}">${new Date(d + 'T12:00:00Z').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time>` : '';
const resumo = (t, n) => { const s = t.replace(/\s+/g, ' '); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)).replace(/[\s,;:.]+$/, '') + '…'; };
const fotoMensagem = (m, classe) => m.medidas ? `<img class="${classe}" src="${m.medidas.src}" width="${m.medidas.w}" height="${m.medidas.h}" alt="">` : '';

const emQuando = obra.quando && ' em ' + obra.quando;
export const mensagens = [], links = []; // o build.mjs preenche antes de gerar as páginas
export const paginaMensagem = (m) => ({
  arquivo: m.arquivo, dentroDe: 'mensagens.html', titulo: escapa(m.titulo), descricao: escapa(resumo(m.texto, 155)), imagem: m.medidas?.src,
  corpo: () => abertura(escapa(m.titulo), m.data ? [dia(m.data)] : [])
    + `<article class="mensagem">${fotoMensagem(m, 'retrato')}${m.texto.split(/\n\s*\n/).map((p) => `<p>${escapa(p.trim()).replace(/\n/g, '<br>')}</p>`).join('')}</article><p class="volta"><a href="mensagens.html">Todas as mensagens</a></p>`,
});

export const paginas = [
  {
    arquivo: 'index.html', menu: '', titulo: 'Mosteiro Preciosíssimo Sangue',
    descricao: 'Irmãs de vida contemplativa na Diocese de Jacarezinho, Paraná. Conheça a comunidade, a oração e a construção do novo mosteiro em Carlópolis.',
    corpo: () => abertura('Vida escondida com Cristo', ['Irmãs contemplativas', 'do Preciosíssimo Sangue', 'Carlópolis, Paraná'], 'projeto-igreja')
      + `<p class="legenda-panorama">Projeto da nova igreja, em construção</p>`
      + `<section class="centro">${titulo('Uma casa de oração', 'Pela Igreja e pelo mundo')}<p>No silêncio do claustro, uma família de irmãs oferece a vida inteira a Deus. Adoram o Sangue de Cristo, derramado por amor, e nele colocam as dores, os pedidos e as esperanças de todos.</p>${foto('irmas', 'larga natural')}</section>`
      + `<section class="cartoes">${cartao('comunidade.html', 'pioneiras', 'Nossa história', 'De seis irmãs, em 2014, a uma comunidade que precisou de uma casa maior.')}${cartao('vida.html', 'lamparinas', 'Vida contemplativa', 'A Missa, a adoração, o canto e o trabalho das mãos.')}${cartao('vocacoes.html', 'votos-assinatura', 'Vocações', 'Deus chama ainda hoje. Talvez chame você.')}</section>`
      + duas(titulo('O novo mosteiro', 'Uma obra de muitas mãos') + `<p>A casa de Jacarezinho ficou pequena. Em um terreno doado em Carlópolis, afastado da cidade, sobem hoje o claustro e a igreja dedicada ao Preciosíssimo Sangue.</p><div data-obra="partes" data-planilha="${obra.planilha}">${barra(obra.andamento[0])}${barra(obra.andamento[1])}</div><p class="nota" data-obra-quando>Situação da obra<span data-com>${emQuando}</span>.</p><p>${botao('novo-mosteiro.html', 'Conheça a obra')}</p>`, foto('obra-claustro'))
      + faixa('Bendito e adorado', 'Bendito e adorado seja o Preciosíssimo Sangue de Jesus. É a jaculatória que as irmãs rezam ao fim de cada oração.', botao('devocao.html', 'Conheça a devoção', 'claro') + botao('ajude.html', 'Ajude a construir')),
  },
  {
    arquivo: 'comunidade.html', menu: 'Nossa história', titulo: 'Nossa história',
    descricao: 'A história do Mosteiro Preciosíssimo Sangue: a instalação em Jacarezinho, em 2014, a Capela Nossa Senhora das Graças e o caminho até Carlópolis.',
    corpo: () => abertura('Nossa história', ['De Jacarezinho a Carlópolis'])
      + `<section class="centro">${foto('irmas', 'larga natural')}</section>`
      + duas(titulo('Seis irmãs pioneiras', '29 de março de 2014') + `<p>Em um sábado de março de 2014, Dom Antônio Braz Benevente, bispo de Jacarezinho, celebrou a Missa de instalação do mosteiro. Seis irmãs da Fraternidade O Caminho deixaram a missão nas ruas para abraçar a clausura e a oração contínua.</p><p>A primeira casa foi o antigo Lar São Vicente, no centro de Jacarezinho. Dois anos depois, em 17 de abril de 2016, Domingo do Bom Pastor, o bispo abençoou o prédio reformado.</p>`, foto('pioneiras'))
      + duas(titulo('A capela do mosteiro', 'Nossa Senhora das Graças') + `<p>Ao lado da primeira casa está a Capela Nossa Senhora das Graças, a segunda igreja mais antiga de Jacarezinho. Foi erguida em 1936 e 1937 pelo esforço do povo, no tempo de Dom Fernando Taddey, com o zelo das Filhas da Caridade.</p><p>Em 25 de março de 2017, solenidade da Anunciação, irmãs e fiéis celebraram juntos os seus 80 anos.</p>`, foto('capela-ramos'), 'inverte')
      + duas(titulo('Nossa família religiosa', 'Jesus todo, todo de Jesus') + `<p>As irmãs pertencem à família das Pobres de Jesus Cristo, nascida da Fraternidade O Caminho, em São Paulo, com o Padre Gilson Sobreiro. As iniciais PJC acompanham o nome das irmãs.</p><p>Enquanto outros irmãos e irmãs servem os pobres nas ruas, a comunidade contemplativa sustenta essa missão pela oração.</p><p>${botao('https://www.irmaspjc.org/', 'Conheça o Instituto')}</p>`, foto('irmas-capela'))
      + `<section class="centro">${titulo('Linha do tempo')}<ol class="tempo">${[
        ['1937', 'Conclusão da Capela Nossa Senhora das Graças, em Jacarezinho.'],
        ['2014', 'Instalação do mosteiro com seis irmãs, em 29 de março.'],
        ['2016', 'Bênção do prédio reformado, em 17 de abril.'],
        ['2021', 'Renovação de votos, em 8 de janeiro. No mesmo ano, é anunciado o terreno doado em Carlópolis.'],
        ['2022', 'Bênção da pedra fundamental da nova igreja, em 24 de abril, e início da terraplanagem.'],
        ['2023', 'Em 18 de setembro, as máquinas preparam os patamares para as construções.'],
        ['2024', 'Implantação das galerias pluviais e da infraestrutura.'],
        ['2026', 'Claustro e igreja sobem ao mesmo tempo.'],
      ].map(([a, t]) => `<li><strong>${a}</strong><span>${t}</span></li>`).join('')}</ol></section>`
      + faixa('Venha caminhar conosco', 'Cada página desta história foi escrita com a ajuda de benfeitores e amigos.', botao('novo-mosteiro.html', 'O novo mosteiro', 'claro') + botao('ajude.html', 'Como ajudar')),
  },
  {
    arquivo: 'vida.html', menu: 'Vida contemplativa', titulo: 'Vida contemplativa',
    descricao: 'Missa diária, adoração ao Santíssimo, canto, silêncio e trabalho: como vivem as irmãs do Mosteiro Preciosíssimo Sangue.',
    corpo: () => abertura('Vida contemplativa', ['Buscar a face de Deus'])
      + duas(titulo('No coração da Igreja', 'Silêncio e intercessão') + `<p>A clausura não é fuga do mundo. É um modo de estar mais perto dele, pelo caminho mais escondido: o da oração. Como Moisés de braços erguidos no alto do monte, as irmãs intercedem enquanto outros combatem.</p><p>O lema no selo do mosteiro resume esse chamado: a vida escondida em Cristo, da qual fala São Paulo aos Colossenses (Cl 3,3).</p>`, `<figure class="selo"><img src="selo.webp" width="739" height="900" loading="lazy" alt="Selo do mosteiro: o Coração de Jesus, com a coroa de espinhos e a cruz, derrama o Sangue em um cálice"></figure>`)
      + duas(titulo('A Santa Missa', 'O centro de cada dia') + `<p>A celebração diária do santo sacrifício é o coração da casa. Na primeira quinta-feira de cada mês, a Missa votiva é do Preciosíssimo Sangue: as irmãs comungam sob as duas espécies e cantam a ladainha.</p>`, foto('calice'), 'inverte')
      + duas(titulo('A adoração', 'Diante do Santíssimo') + `<p>De segunda a quinta-feira, o Santíssimo Sacramento é exposto. Irmãs e fiéis podem adorar o Senhor em silêncio. Ali cabem as súplicas de quem pediu oração e as de quem não sabe pedir.</p>`, foto('ostensorio'))
      + duas(titulo('O trabalho das mãos', 'Paramentos e velas') + `<p>As irmãs confeccionam paramentos litúrgicos e velas. É um trabalho que continua a oração: o que sai de suas mãos volta ao altar.</p><p>O projeto do novo mosteiro prevê oficinas e uma fábrica de velas.</p>`, foto('altar'), 'inverte')
      + `<section class="centro">${titulo('Os votos', 'Pobreza, castidade e obediência')}<p>Pelos conselhos evangélicos, cada irmã responde com a vida inteira a quem lhe deu a vida inteira.</p>${foto('votos-altar', 'larga')}</section>`
      + faixa('Sente-se chamada?', 'Toda vocação começa com uma pergunta feita em silêncio.', botao('vocacoes.html', 'Sobre as vocações')),
  },
  {
    arquivo: 'devocao.html', menu: 'A devoção', titulo: 'A devoção ao Preciosíssimo Sangue',
    descricao: 'Origem e prática da devoção ao Preciosíssimo Sangue de Jesus: São Gaspar del Bufalo, a festa de 1º de julho e os sete derramamentos.',
    corpo: () => abertura('O Preciosíssimo Sangue', ['Preço da nossa redenção'])
      + duas(titulo('Sangue que salva', 'Da Páscoa à Cruz') + `<p>No Egito, o sangue do cordeiro marcou as portas dos hebreus e os livrou da morte (Ex 12). Era figura de outro Cordeiro. Na Cruz, Jesus derrama o próprio Sangue, e nele temos a redenção e o perdão dos pecados (Ef 1,7).</p><p>Venerar o Preciosíssimo Sangue é contemplar até onde foi o amor de Deus, e deixar que esse amor nos converta.</p>`, foto('crucifixo'))
      + `<section class="centro">${titulo('Uma devoção na história')}<ol class="tempo">${[
        ['1815', 'São Gaspar del Bufalo funda os Missionários do Preciosíssimo Sangue e difunde a devoção.'],
        ['1849', 'O Papa Pio IX estende a festa do Preciosíssimo Sangue a toda a Igreja. Ela se fixou em 1º de julho.'],
        ['1960', 'São João XXIII aprova a ladainha e dedica à devoção a carta <a href="https://www.vatican.va/content/john-xxiii/pt/apost_letters/1960/documents/hf_j-xxiii_apl_19600630_indeaprimis.html">Inde a Primis</a>.'],
      ].map(([a, t]) => `<li><strong>${a}</strong><span>${t}</span></li>`).join('')}</ol></section>`
      + `<section class="centro">${titulo('Os sete derramamentos', 'Para meditar na coroa do Preciosíssimo Sangue')}<ol class="sete">${[
        ['A circuncisão', 'Lc 2,21'], ['A agonia no horto', 'Lc 22,44'], ['A flagelação', 'Jo 19,1'], ['A coroação de espinhos', 'Mt 27,29'], ['O caminho do Calvário', 'Jo 19,17'], ['A crucifixão', 'Lc 23,33'], ['O lado aberto pela lança', 'Jo 19,34'],
      ].map(([a, r]) => `<li><strong>${a}</strong><span>${r}</span></li>`).join('')}</ol></section>`
      + duas(titulo('Julho no mosteiro', 'O mês do Preciosíssimo Sangue') + `<p>Durante todo o mês de julho, as irmãs rezam todos os dias a ladainha e a coroa do Preciosíssimo Sangue. Una-se a elas de onde estiver, com esta breve oração:</p><p class="oracao">Bendito e adorado seja o Preciosíssimo Sangue de Jesus.</p>`, foto('adoracao'), 'inverte'),
  },
  {
    arquivo: 'novo-mosteiro.html', menu: 'O novo mosteiro', titulo: 'O novo mosteiro',
    descricao: 'A construção do claustro e da igreja do Preciosíssimo Sangue em Carlópolis, Paraná: projeto, etapas, fotos e vídeos.',
    corpo: () => abertura('Edificar a casa do Senhor', ['O novo mosteiro', 'e a igreja do Preciosíssimo Sangue', 'Carlópolis, Paraná'], 'projeto-aereo')
      + `<p class="legenda-panorama">Projeto do conjunto, visto do alto</p>`
      + `<section class="centro">${titulo('Passeie pela maquete', 'Dê a volta e entre na igreja')}<div class="maquete" data-maquete><img src="maquete.webp" width="1600" height="900" loading="lazy" alt="Maquete 3D: igreja de tijolos com duas torres, claustro, pátio, prédios da entrada e árvores"><button class="botao" type="button">Ver em 3D</button></div><p class="nota">Toque em um lugar da maquete para ver as fotos do projeto e da obra. Maquete ilustrativa, feita a partir das imagens do projeto. As medidas são aproximadas, e o entorno é um desenho simplificado do lugar.</p></section>`
      + `<section class="centro">${titulo('Por dentro da igreja', 'Como será')}${no3d('projeto-interior').replace('"foto ', '"foto larga')}</section><section class="trio">${no3d('projeto-altar')}${no3d('projeto-nave')}${no3d('projeto-vitrais')}</section>`
      + `<section class="centro">${titulo('O claustro e os jardins', 'Como será')}</section><section class="trio">${no3d('projeto-claustro')}${no3d('projeto-claustro-encosta')}${no3d('projeto-jardim')}</section><section class="centro"><p class="nota">Imagens ilustrativas do projeto; a construção pode ter diferenças.</p><p>${botao('galeria.html', 'Ver todas as imagens')}</p></section>`
      + duas(titulo('Por que construir', 'Uma casa para as que virão') + `<p>A casa de Jacarezinho fica no centro da cidade e tornou-se pequena para o número de irmãs. A vida contemplativa pede silêncio, e as novas vocações pedem espaço.</p><p>A resposta veio pela generosidade: um terreno doado no Sítio São João, no bairro Água da Limeira, em Carlópolis.</p>`, foto('obra-sao-jose'))
      + duas(titulo('A pedra fundamental', '24 de abril de 2022') + `<p>Dom Antônio Braz Benevente presidiu a Missa no próprio terreno. Depois, irmãs, sacerdotes e fiéis seguiram em procissão até o lugar da futura igreja, onde a primeira pedra foi abençoada.</p><p>A pedra é sinal de Cristo, sobre quem tudo se constrói.</p>`, foto('obra-terraplanagem'), 'inverte')
      + `<section class="centro"><h2 data-obra-quando>Como está a obra<span data-com>${emQuando}</span></h2><p class="sub"${obra.quando ? ' hidden' : ''}>Situação atual</p><div class="etapas" data-obra="todas" data-planilha="${obra.planilha}">${barra(obra.total)}${obra.andamento.map(barra).join('')}</div><div class="listas"><div${obra.prontas.length ? '' : ' hidden'}><h3>Já concluído</h3><ul data-obra="concluido">${obra.prontas.map((x) => `<li>${x}</li>`).join('')}</ul></div><div><h3>Ainda por fazer</h3><ul data-obra="a fazer">${obra.futuras.map((x) => `<li>${x}</li>`).join('')}</ul></div></div></section>`
      + `<section class="centro">${foto('obra-claustro-fora', 'larga')}</section><section class="trio">${no3d('obra-claustro')}${foto('obra-arcos')}${no3d('obra-igreja-pilares')}</section>`
      + `<section class="centro maos">${titulo('Milhares de mãos', 'De todo o Brasil e de outras terras')}<div class="numeros"><p><strong>${num(mapas.municipios)}</strong>municípios do Brasil</p><p><strong>${num(mapas.paises.length)}</strong>outros países</p></div>`
        + `<p>Em dourado, os lugares de onde já veio alguma ajuda para o mosteiro${mapasQuando ? `, ${mapasQuando}` : ''}.</p>`
        + `<div class="duas"><div class="busca" data-cidades hidden><label for="cidade">A sua cidade já está no mapa?</label><input id="cidade" type="search" autocomplete="off" placeholder="Escreva o nome da cidade"><ul></ul><p role="status"></p></div><div class="mapa"><img src="mapa-brasil.webp" width="1400" height="1400" loading="lazy" alt="Mapa do Brasil com os municípios que têm colaboradores em dourado, presentes em todos os estados"></div></div>`
        + `<div class="mapa"><img src="mapa-mundo.webp" width="2200" height="1100" loading="lazy" alt="Mapa do mundo com o Brasil e os outros países que têm colaboradores em dourado"></div><p>${mapas.paises.slice(0, -1).join(', ')} e ${mapas.paises.at(-1)}.</p></section>`
      + `<section class="centro">${titulo('Veja em vídeo')}<div class="videos">${videos.map(video).join('')}</div></section>`
      + faixa('Ajude a construir', 'Toda oferta, grande ou pequena, vira parede, teto e altar.', botao('ajude.html', 'Fazer uma doação')),
  },
  {
    arquivo: 'vocacoes.html', menu: 'Vocações', titulo: 'Vocações',
    descricao: 'Discernimento vocacional para a vida contemplativa no Mosteiro Preciosíssimo Sangue.',
    corpo: () => abertura('Vem e segue-me', ['Vocação à vida contemplativa'])
      + `<section class="centro">${foto('lamparinas', 'larga')}</section>`
      + duas(titulo('Deus chama', 'E espera uma resposta livre') + `<p>O chamado raramente faz barulho. Pode ser um desejo que volta, uma paz diante do Santíssimo, uma sede que nada mais sacia. Se isso acontece com você, não tenha medo de perguntar.</p><p>Ninguém precisa decidir sozinha nem depressa. Discernir é caminhar com a Igreja, passo a passo.</p>`, foto('votos-oracao'))
      + `<section class="centro">${titulo('Primeiros passos')}<ol class="sete passos">${['Reze todos os dias e peça luz ao Espírito Santo.', 'Participe da Missa e confesse-se com frequência.', 'Converse com um sacerdote ou diretor espiritual.', 'Fale com as irmãs e conheça a comunidade.'].map((x) => `<li><span>${x}</span></li>`).join('')}</ol></section>`
      + duas(titulo('O caminho de formação', 'Do primeiro contato aos votos') + `<p>Na vida religiosa, a formação é gradual. Depois do acompanhamento vocacional vêm, em geral, o aspirantado e o postulantado, o noviciado, os votos temporários e, por fim, a profissão perpétua.</p><p>Em cada etapa, a jovem e a comunidade discernem juntas.</p>`, foto('votos-assinatura'), 'inverte')
      + faixa('Fale com as irmãs', 'Escreva, conte a sua história e peça as orações da comunidade.', botao('contato.html', 'Entrar em contato')),
  },
  {
    arquivo: 'mensagens.html', menu: 'Mensagens', titulo: 'Mensagens',
    descricao: 'Mensagens das irmãs do Mosteiro Preciosíssimo Sangue aos amigos e benfeitores.',
    corpo: () => abertura('Mensagens', ['Palavras das irmãs aos amigos do mosteiro'])
      + `<section class="mensagens">${mensagens.map((m) => `<a href="${m.arquivo}">${fotoMensagem(m, 'miniatura')}<span><strong>${escapa(m.titulo)}</strong>${dia(m.data)}<span>${escapa(resumo(m.texto, 210))}</span></span></a>`).join('') || '<p>Em breve.</p>'}</section>`,
  },
  {
    arquivo: 'links.html', menu: 'Links', titulo: 'Links',
    descricao: 'Páginas da Igreja e de amigos indicadas pelo Mosteiro Preciosíssimo Sangue.',
    corpo: () => abertura('Links', ['Outras páginas para conhecer'])
      + `<section class="mensagens">${titulo('Links externos')}${links.map((l) => `<a href="${escapa(l.url)}" target="_blank" rel="noopener"><span><strong>${escapa(l.titulo)}</strong>${l.descricao ? `<span>${escapa(l.descricao)}</span>` : ''}<small>${escapa(l.lugar)} (abre em outra aba)</small></span></a>`).join('') || '<p class="centro">Em breve.</p>'}</section>`,
  },
  {
    arquivo: 'galeria.html', menu: 'Fotos', titulo: 'Fotos',
    descricao: 'Fotos da comunidade, da capela, da liturgia e da construção do novo mosteiro.',
    corpo: () => { const albuns = [...new Set(Object.values(fotos).map((f) => f[3]))]; return abertura('Fotos', ['A vida do mosteiro em imagens'])
      + albuns.map((a) => `<section class="centro album">${titulo(a)}<div class="grade">${Object.keys(fotos).filter((id) => fotos[id][3] === a).map((id) => `<a href="img/${id}-${fotos[id].medidas.larguras.at(-1)}.webp" ${pontoDaFoto(id) ? `data-ponto="${pontoDaFoto(id)}" ` : ''}data-legenda="${fotos[id][1]}" data-credito="${fotos[id][2]}">${img(id, { sizes: '(min-width: 900px) 280px, 46vw' })}</a>`).join('')}</div></section>`).join(''); },
  },
  {
    arquivo: 'ajude.html', menu: 'Como ajudar', titulo: 'Como ajudar',
    descricao: 'Doe para a construção do novo Mosteiro Preciosíssimo Sangue, em Carlópolis, Paraná.',
    corpo: () => abertura('Ajude a construir', ['Uma casa de oração por todos'])
      + duas(titulo('Faça uma doação', 'Pix ou depósito') + `<div class="pix"><span>Chave Pix (${doacao.pixTipo})</span><strong>${doacao.pix}</strong><button class="botao" type="button" data-copiar="${doacao.pix.replace(/\D/g, '')}">Copiar chave</button></div><dl>${doacao.conta.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="nota">Antes de concluir, confira o nome do titular. Estes são os dados divulgados na <a href="${doacao.fonte}">página da campanha</a>, do Padre Alex Nogueira, confessor das irmãs.</p>`, foto('obra-igreja-pilares'))
      + `<section class="centro">${titulo('Outras formas de ajudar')}<div class="tres"><div><h3>Reze</h3><p>Ofereça uma dezena do terço pelas irmãs, pelos operários e pelos benfeitores.</p></div><div><h3>Divulgue</h3><p>Conte esta história na sua paróquia, no seu grupo de oração e à sua família.</p></div><div><h3>Peça a São José</h3><p>As irmãs agradecem à sua intercessão o terreno do novo mosteiro. Peça com elas pela obra.</p></div></div></section>`
      + `<section class="centro">${foto('projeto-igreja', 'larga')}</section>`,
  },
  {
    arquivo: 'contato.html', menu: 'Contato', titulo: 'Contato',
    descricao: 'Endereço do Mosteiro Preciosíssimo Sangue em Carlópolis, Paraná.',
    corpo: () => abertura('Contato', ['Escreva e peça orações'])
      + duas(titulo('Onde estamos', 'Carlópolis, Paraná') + endereco
        + (site.telefone ? `<p>Telefone: <a href="tel:+55${site.telefone.replace(/\D/g, '')}">${site.telefone}</a></p>` : '') + (site.email ? `<p>E-mail: <a href="mailto:${site.email}">${site.email}</a></p>` : '')
        + `<p>${botao(site.mapa, 'Ver o bairro no mapa')}</p>` + titulo('Pedidos de oração') + `<p>As irmãs rezam por todos os que recorrem a elas. Envie o seu pedido por carta, para o endereço acima.</p>`, foto('obra-sao-jose'))
      + (site.horarios.length ? `<section class="centro">${titulo('Horários')}<ol class="tempo">${site.horarios.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol></section>` : ''),
  },
  {
    arquivo: 'creditos.html', titulo: 'Fontes e créditos', descricao: 'Fontes dos textos e créditos das fotos deste site.',
    corpo: () => abertura('Fontes e créditos') + `<section class="centro esquerda">${titulo('Textos')}<ul>${[
      ['https://cnbbs2.org.br/instalacao-do-mosteiro-do-preciosissimo-sangue/', 'CNBB Sul 2: instalação do mosteiro (2014)'],
      ['https://gaudiumpress.org/content/57417-diocese-de-jacarezinho-pr-instala-mosteiro-do-preciosissimo-sangue-de-jesus/', 'Gaudium Press: instalação do mosteiro (2014)'],
      ['https://diocesejacarezinho.org/2016/04/bencao-reforma-mosteiro-preciosissimo-sangue/', 'Diocese de Jacarezinho: bênção da reforma (2016)'],
      ['https://rotadorosario.org/noticias/capela-completa-80-anos-de-construcao-em-jacarezinho', 'Rota do Rosário: 80 anos da capela (2017)'],
      ['https://diocesejacarezinho.org/2021/01/renovacao-de-votos-da-irmas-do-mosteiro-preciosissimo-sangue-de-jacarezinho/', 'Diocese de Jacarezinho: renovação dos votos (2021)'],
      ['https://www.educadora.fm.br/jornal-educadora/santa-missa-e-bencao-lancamento-da-pedra-fundamental-da-igreja-preciosissimo-sangue-em-carlopolis-pr', 'Rádio Educadora: pedra fundamental (2022)'],
      ['https://revistaavemaria.com.br/a-devocao-ao-preciosissimo-sangue-de-jesus-redencao-misericordia-e-esperanca.html', 'Revista Ave Maria: a devoção e a vida no mosteiro (2024)'],
      [doacao.fonte, 'Padre Alex Nogueira: andamento da obra e doações (2026)'],
      ['https://servicodados.ibge.gov.br/api/docs/malhas', 'IBGE: contorno e nomes dos municípios nos mapas'],
      ['https://www.naturalearthdata.com/', 'Natural Earth: contorno dos países no mapa do mundo'],
      ['https://www.irmaspjc.org/institucional/nosso-carisma', 'Instituto das Pobres de Jesus Cristo: carisma'],
    ].map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul>${titulo('Fotos')}<ul>${Object.values(fotos).map((f) => `<li>${f[1]}: ${f[2]}</li>`).join('')}</ul></section>`,
  },
];

const menu = ['comunidade', 'vida', 'devocao', 'vocacoes', 'novo-mosteiro', 'mensagens', 'galeria', 'links', 'contato', 'ajude'].map((n) => paginas.find((x) => x.arquivo === n + '.html'));
const link = (p, atual) => `<a${p.arquivo === 'ajude.html' ? ' class="destaque"' : ''} href="${p.arquivo}"${p === atual ? ' aria-current="page"' : p.arquivo === atual.dentroDe ? ' aria-current="true"' : ''}>${p.menu}</a>`;
export const moldura = (p) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.arquivo === 'index.html' ? p.titulo : p.titulo + ' · ' + site.nome}</title><meta name="description" content="${p.descricao}">${site.aprovado ? '' : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${p.titulo}"><meta property="og:description" content="${p.descricao}"><meta property="og:locale" content="pt_BR"><meta property="og:url" content="${site.url}${p.arquivo}"><meta property="og:image" content="${site.url}${p.imagem || 'maquete.webp'}"><meta name="theme-color" content="#540403">
<link rel="icon" href="favicon.png"><link rel="preload" href="fondamento.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="estilo.css"></head>
<body><a class="pular" href="#conteudo">Ir para o conteúdo</a>
<header><a class="marca" href="index.html"><img src="selo.webp" width="739" height="900" alt=""><span><b>Mosteiro</b>Preciosíssimo Sangue</span></a>
<button class="abre-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
<nav id="menu" aria-label="Principal">${menu.map((x) => link(x, p)).join('')}</nav></header>
<main id="conteudo">${p.corpo()}</main>
<footer><img src="selo.webp" width="739" height="900" loading="lazy" alt=""><div><strong>${site.nome}</strong>${endereco}<p class="cnpj">CNPJ ${doacao.cnpj}</p></div><nav aria-label="Rodapé"><a href="ajude.html">Como ajudar</a><a href="contato.html">Contato</a>${site.instagram ? `<a href="${site.instagram}">Instagram</a>` : ''}<a href="creditos.html">Fontes e créditos</a></nav></footer>
<script src="site.js" defer></script></body></html>`;
