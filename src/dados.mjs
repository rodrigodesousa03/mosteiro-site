// Dados que mudam com o tempo. Campo vazio não aparece no site.
export const site = {
  nome: 'Mosteiro Preciosíssimo Sangue',
  aprovado: false, // false: o site pede aos buscadores para não o indexarem. Mude para true ao publicar.
  endereco: ['Rodovia PR-218, km 8,6 · Estrada Rural, km 3', 'Sítio São João · Bairro Água da Limeira', '86420-000 · Carlópolis, Paraná'],
  mapa: 'https://www.google.com/maps/search/?api=1&query=Bairro+%C3%81gua+da+Limeira%2C+Carl%C3%B3polis+PR',
  telefone: '',
  email: '',
  instagram: '',
  horarios: [], // ex.: ['Domingo', 'Santa Missa às 8h']
};

// Fonte: padrealexnogueira.com/doacao, consultada em 30/12/2026.
export const doacao = {
  fonte: 'https://www.padrealexnogueira.com/doacao',
  conta: [
    ['Titular', 'Mosteiro Preciosíssimo Sangue'],
    ['CNPJ', '51.413.592/0001-04'],
    ['Banco', 'Sicredi'],
    ['Agência', '0720'],
    ['Conta corrente', '69839-2'],
  ],
  pix: '43 99148-5767',
  pixTipo: 'celular',
};

// [etapa, % arrecadado, % executado]. Mesma fonte, quadro "início do ano de 2026".
export const obra = {
  quando: 'início de 2026',
  total: ['Conjunto da obra', 66.53, 51.03],
  andamento: [
    ['Claustro, construção bruta', 100, 86.56],
    ['Igreja, construção bruta', 100, 44.67],
  ],
  prontas: ['Projetos', 'Terraplanagem', 'Rede elétrica até o terreno', 'Poço artesiano', 'Gramado de contenção', 'Infraestrutura'],
  futuras: ['Hospedaria geral', 'Hospedaria dos padres', 'Atendimento de apoio', 'Praça de alimentação', 'Oficinas', 'Fábrica de velas', 'Acabamentos e mobília'],
};

export const videos = [
  ['QQaG13eoDug', 'Igreja e Mosteiro Preciosíssimo Sangue', 'projeto-igreja'],
  ['iQ8n-aLr6VI', 'Saiba mais sobre a construção do mosteiro', 'obra-claustro-fora'],
  ['-eXkzMNEUrs', 'O início das obras de terraplanagem', 'obra-terraplanagem'],
];
