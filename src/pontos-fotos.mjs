// Liga cada ponto da maquete 3D às fotos do mesmo lugar. A foto leva de volta ao primeiro ponto em que aparece.
export const fotosDoPonto = {
  igreja: ['projeto-lateral', 'obra-igreja-pilares', 'obra-igreja-base'],
  torres: ['projeto-igreja'],
  portico: ['projeto-igreja'],
  claustro: ['projeto-claustro', 'obra-claustro', 'projeto-claustro-encosta', 'obra-claustro-fora', 'projeto-claustro-varanda'],
  jardim: ['projeto-jardim', 'obra-sao-jose'],
  patio: ['projeto-patio'],
  galeria: ['projeto-patio'],
  entrada: ['projeto-aereo'],
  'dentro-entrada': ['projeto-interior'],
  'dentro-nave': ['projeto-interior'],
  'dentro-vitrais': ['projeto-vitrais'],
  'dentro-altar': ['projeto-altar', 'projeto-presbiterio'],
  'dentro-vista-do-altar': ['projeto-nave'],
};
export const pontoDaFoto = (id) => Object.keys(fotosDoPonto).find((p) => fotosDoPonto[p].includes(id));
export const apelido = (nome, dentro) => (dentro ? 'dentro-' : '') + nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replaceAll(' ', '-');
