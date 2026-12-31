// Dados que mudam com o tempo. Campo vazio não aparece no site.
export const site = {
  nome: 'Mosteiro Preciosíssimo Sangue',
  url: 'https://rodrigodesousa03.github.io/mosteiro-site/',
  aprovado: false, // false: o site pede aos buscadores para não o indexarem. Mude para true ao publicar.
  endereco: ['Rodovia PR-218, km 8,6 · Estrada Rural, km 3', 'Sítio São João · Bairro Água da Limeira', '86420-000 · Carlópolis, Paraná'],
  mapa: 'https://www.google.com/maps/search/?api=1&query=Bairro+%C3%81gua+da+Limeira%2C+Carl%C3%B3polis+PR',
  telefone: '',
  email: '',
  instagram: 'https://www.instagram.com/mosteiropreciosissimosangue/',
  horarios: [], // ex.: ['Domingo', 'Santa Missa às 8h']
};

// Fonte: padrealexnogueira.com/doacao, consultada em 30/12/2026.
const cnpj = '51.413.592/0001-04'; // aparece nas doações e no rodapé
export const doacao = {
  cnpj,
  fonte: 'https://www.padrealexnogueira.com/doacao',
  conta: [
    ['Titular', 'Mosteiro Preciosíssimo Sangue'],
    ['CNPJ', cnpj],
    ['Banco', 'Sicredi'],
    ['Agência', '0720'],
    ['Conta corrente', '69839-2'],
  ],
  pix: '43 99148-5767',
  pixTipo: 'celular',
};

// Período das planilhas de planilhas/, como deve sair na legenda dos mapas (ex.: 'até dezembro de 2026').
// Falta confirmar; vazio não aparece.
export const mapasQuando = '';

// [etapa, % arrecadado, % executado]. Copiado da planilha em 31/12/2026.
// Quem manda é a planilha do Google (ver README): o navegador do visitante a lê e troca estes dados.
// Eles ficam como reserva, para quando a planilha não abre: atualize-os de vez em quando.
export const obra = {
  planilha: '1vZDajWBjPtawOEjyHV0u4_oK3y-1oWGWldimBcXtKDI',
  quando: '', // mês e ano destes números, por extenso (ex.: 'dezembro de 2026'); vazio, o título não mostra data
  total: ['Conjunto da obra', 69.45, 52.45],
  andamento: [
    ['Claustro, construção bruta', 100, 88.69],
    ['Igreja, construção bruta', 100, 49.67],
    ['Projetos', 100, 100],
    ['Terraplanagem', 100, 100],
    ['Rede elétrica até o terreno', 100, 100],
    ['Poço artesiano', 100, 100],
    ['Gramado de contenção', 100, 100],
    ['Infraestrutura', 100, 100],
    ['Acabamentos e mobília', 42.94, 0],
  ],
  prontas: [],
  futuras: ['Hospedaria geral', 'Hospedaria dos padres', 'Atendimento de apoio', 'Praça de alimentação', 'Oficinas', 'Fábrica de velas'],
};

export const videos = [
  ['QQaG13eoDug', 'Igreja e Mosteiro Preciosíssimo Sangue', 'projeto-igreja'],
  ['iQ8n-aLr6VI', 'Saiba mais sobre a construção do mosteiro', 'obra-claustro-fora'],
  ['-eXkzMNEUrs', 'O início das obras de terraplanagem', 'obra-terraplanagem'],
];
