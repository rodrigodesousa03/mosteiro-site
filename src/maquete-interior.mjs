// Interior da igreja, modelado a partir das imagens do projeto (fotos/projeto-interior, -altar, -nave, -presbiterio, -vitrais).
// Eixos: a porta fica em z = 0 e o altar no fundo, em z negativo. Medidas em metros, aproximadas.
import * as T from 'three';

export const pontosDentro = [
  { nome: 'Entrada', em: [0, 1.7, -2.2], giro: 0, mira: 0.1, texto: 'A nave, com o altar ao fundo.' },
  { nome: 'Nave', em: [0, 1.7, -14], giro: 0, mira: 0.16, texto: 'Bancos de madeira, arcos de tijolo e teto de madeira.' },
  { nome: 'Vitrais', em: [-4.6, 1.8, -11], giro: -1.25, mira: 0.12, texto: 'A luz entra colorida pelas naves laterais.' },
  { nome: 'Altar', em: [0, 1.8, -25.6], giro: 0, mira: 0.2, texto: 'O altar sob o baldaquino de madeira e, atrás, o retábulo.' },
  { nome: 'Vista do altar', em: [0, 2, -29.2], giro: Math.PI, mira: 0.14, texto: 'A nave vista do altar, com o coro, as portas e a rosácea.' },
];
// Por onde se pode andar: dentro das paredes e fora do altar.
export const livre = (x, z) => z < -1 && z > -38 && Math.abs(x) < (z > -27 ? 5.6 : 10.4) && !(Math.abs(x) < 3.4 && z < -29.6);

export function construirInterior(cena, { mat, por, caixa, extruda, em, triangulo, ogiva, montar }) {
  const FIM = -42, CRUZ = -27, N = 6.5, L = 11.5, BEIRAL = 9, CUME = 14;
  const cilindro = (m, x, y, z, r1, r2, h, seg = 18) => por(m, new T.CylinderGeometry(r1, r2, h, seg), x, y + h / 2, z, 0, true);
  const bola = (m, x, y, z, r) => por(m, new T.SphereGeometry(r, 12, 8), x, y, z, 0, true);

  caixa('chao', 0, -0.2, FIM / 2, 2 * L, 0.2, -FIM); caixa('degrau', 0, 0, (CRUZ - 1 + FIM) / 2, 15, 0.3, CRUZ - 1 - FIM);

  // Vitral na parede em z = 0, com o lado de dentro em +z
  const vitral = (x, y, w, h) => { extruda('pedra', ogiva(w + 0.44, h + 0.34), 0.14, x, y - 0.12, 0); extruda('vitral', ogiva(w, h), 0.2, x, y, 0); for (const k of [-w / 6, w / 6]) caixa('ferro', x + k, y, 0.21, 0.05, h * 0.74, 0.05); for (const k of [0.25, 0.5]) caixa('ferro', x, y + h * k, 0.21, w, 0.05, 0.05); };

  // Arcadas entre a nave e as naves laterais
  const vaos = 6, p = 26 / vaos, muro = new T.Shape([[0, 0], [26, 0], [26, BEIRAL], [0, BEIRAL]].map(([x, y]) => new T.Vector2(x, y)));
  const buraco = (cx, w, h) => new T.Path(ogiva(w, h).getPoints(10).map((q) => new T.Vector2(q.x + cx, q.y + 0.01)));
  for (let i = 0; i < vaos; i++) muro.holes.push(buraco(p * (i + 0.5), 2.9, 4.8));
  for (const s of [-1, 1]) {
    em(s * N, 0, -1, Math.PI / 2, () => extruda('tijolo', muro, 0.7, 0, 0, -0.35));
    em(s * (N - 0.36), 0, 0, -s * Math.PI / 2, () => { // face voltada para a nave
      for (let i = 0; i < vaos; i++) { const x = s * (-1 - p * (i + 0.5)); vitral(x, 6.1, 1.1, 2.2); }
      for (let i = 0; i <= vaos; i++) { const x = s * (-1 - p * i); caixa('pedra', x, 0, 0.1, 0.75, 0.5, 0.3); caixa('tijolo', x, 0.5, 0.08, 0.5, 7.2, 0.24); extruda('pedra', triangulo(0.7, 0.7), 0.3, x, 7.7, 0); }
    });
    // Nave lateral e braço do cruzeiro
    caixa('tijolo', s * (L + 0.2), 0, FIM / 2, 0.4, BEIRAL, -FIM); caixa('teto', s * (N + L) / 2, 5.7, CRUZ / 2, L - N, 0.2, -CRUZ); caixa('teto', s * (N + L) / 2, BEIRAL, (CRUZ + FIM) / 2, L - N, 0.2, CRUZ - FIM);
    em(s * L, 0, 0, -s * Math.PI / 2, () => { for (let i = 0; i < vaos; i++) vitral(s * (-1 - p * (i + 0.5)), 1.3, 1.9, 3.6); for (const z of [-31, -37]) vitral(s * z, 1.6, 2, 4); });
    caixa('tijolo', s * (N + L) / 2, 5.8, CRUZ, L - N, BEIRAL - 5.8, 0.5); caixa('tijolo', s * (N + L) / 2, 0, -0.8, L - N, 5.8, 0.4);
    // Balcões
    caixa('pedra', s * 8.6, 5.2, CRUZ - 1.3, 5, 0.7, 2.6); caixa('madeira', s * 8.6, 6.75, CRUZ - 2.5, 5, 0.12, 0.16); caixa('madeira', s * 6.2, 6.75, CRUZ - 1.3, 0.16, 0.12, 2.5);
    for (let i = 0; i < 12; i++) caixa('madeira', s * (6.3 + i * 0.42), 5.9, CRUZ - 2.5, 0.09, 0.85, 0.09); for (let i = 0; i < 6; i++) caixa('madeira', s * 6.2, 5.9, CRUZ - 0.2 - i * 0.42, 0.09, 0.85, 0.09);
  }

  // Parede do altar e parede da entrada
  const testeira = (z) => { caixa('tijolo', 0, 0, z, 2 * L + 0.8, BEIRAL, 0.4); em(0, BEIRAL, z, 0, () => extruda('tijolo', triangulo(2 * N + 0.8, CUME - BEIRAL + 0.3), 0.4, 0, 0, -0.2)); };
  testeira(FIM - 0.2); testeira(-0.6);
  em(0, 0, FIM, 0, () => { for (const s of [-1, 1]) { vitral(s * 5.4, 3.4, 0.8, 2.8); extruda('pedra', ogiva(1.6, 2.9), 0.1, s * 7.9, 0.3, 0); extruda('madeira', ogiva(1.3, 2.6), 0.16, s * 7.9, 0.3, 0); for (const x of [4, 6.7]) { caixa('tijolo', s * x, 0, 0.15, 0.5, 7.4, 0.3); extruda('pedra', triangulo(0.7, 0.7), 0.35, s * x, 7.4, 0); } } });
  em(0, 0, -0.8, Math.PI, () => {
    for (const x of [-4.1, 0, 4.1]) { extruda('pedra', ogiva(2.7, 4.7), 0.12, x, 0, 0); extruda('luz', ogiva(2.2, 4.3), 0.17, x, 0, 0); for (const k of [-1, 0, 1]) caixa('madeira', x + k * 0.98, 0, 0.18, k ? 0.24 : 0.14, 2.7, 0.1); for (const y of [0, 1.3, 2.6]) caixa('madeira', x, y, 0.18, 2.1, y ? 0.12 : 0.7, 0.1); for (const g of [-0.6, 0.6]) por('madeira', new T.BoxGeometry(0.09, 1.7, 0.08), x, 3.3, 0.2, g); }
    for (const [r, h, m] of [[1.15, 0.2, 'pedra'], [0.92, 0.3, 'azul']]) { const g = new T.CylinderGeometry(r, r, h, 28); g.rotateX(Math.PI / 2); por(m, g, 0, 11.4, 0.05); }
    for (let i = 0; i < 3; i++) por('ferro', new T.BoxGeometry(1.84, 0.07, 0.06), 0, 11.4, 0.23, i * Math.PI / 3);
  });
  // Coro sobre a entrada
  caixa('pedra', 0, 5.3, -2.2, 2 * N - 0.7, 0.5, 2.8); caixa('madeira', 0, 6.65, -3.5, 2 * N - 0.7, 0.12, 0.18); for (let i = 0; i < 30; i++) caixa('madeira', -6 + i * 0.414, 5.8, -3.5, 0.09, 0.85, 0.09);

  // Teto de madeira, com tesouras
  const a = Math.atan2(CUME - BEIRAL, N), c = Math.hypot(CUME - BEIRAL, N) + 0.5;
  for (const s of [-1, 1]) { por('teto', new T.BoxGeometry(c, 0.2, -FIM + 0.4), s * N / 2, (BEIRAL + CUME) / 2 + 0.1, FIM / 2, -s * a); for (let z = -1; z > FIM; z -= p) por('madeira', new T.BoxGeometry(c, 0.3, 0.26), s * N / 2, (BEIRAL + CUME) / 2 - 0.12, z, -s * a); }

  // Bancos
  for (let z = -6; z > -24.5; z -= 1.25) for (const s of [-1, 1]) {
    const x = s * 3.55; caixa('banco', x, 0.42, z, 4.3, 0.07, 0.42); por('banco', new T.BoxGeometry(4.3, 0.55, 0.06).rotateX(-0.16), x, 0.8, z + 0.25); caixa('banco', x, 0.14, z - 0.42, 4.2, 0.07, 0.2);
    for (const k of [-2.18, 2.18]) { caixa('banco', x + k, 0, z + 0.06, 0.08, 0.95, 0.56); const g = new T.CylinderGeometry(0.15, 0.15, 0.09, 12); g.rotateZ(Math.PI / 2); por('banco', g, x + k, 0.98, z + 0.24, 0, true); }
  }
  caixa('tapete', 0, 0, -26, 2.2, 0.02, 1.3);

  // Mesa de comunhão
  const grade = (x1, z1, x2, z2) => { const n = Math.round(Math.hypot(x2 - x1, z2 - z1) / 0.36); for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, z = z1 + (z2 - z1) * i / n; cilindro('madeira', x, 0.4, z, 0.05, 0.08, 0.62, 8); } for (const [y, h] of [[0.3, 0.12], [1, 0.1]]) caixa('madeira', (x1 + x2) / 2, y, (z1 + z2) / 2, Math.abs(x2 - x1) + 0.24, h, Math.abs(z2 - z1) + 0.24); };
  for (const s of [-1, 1]) { grade(s * 1.1, -28.3, s * 7.2, -28.3); grade(s * 7.2, -28.3, s * 7.2, -36); for (const x of [1.1, 7.2]) { caixa('madeira', s * x, 0, -28.3, 0.34, 1.25, 0.34); caixa('madeira', s * x, 1.25, -28.3, 0.44, 0.1, 0.44); } }

  // Baldaquino
  const Z = -33.5, V = 2.5;
  for (const x of [-V, V]) for (const z of [-V, V]) { cilindro('madeira', x, 0.3, Z + z, 0.36, 0.44, 0.5); cilindro('banco', x, 0.8, Z + z, 0.24, 0.28, 4.4); cilindro('madeira', x, 2.4, Z + z, 0.31, 0.31, 0.16); cilindro('madeira', x, 5.2, Z + z, 0.46, 0.25, 0.7); caixa('madeira', x, 5.9, Z + z, 0.85, 0.2, 0.85); }
  for (let k = 0; k < 4; k++) em(0, 6.1, Z, k * Math.PI / 2, () => {
    const g = new T.Shape([new T.Vector2(-V - 0.4, 0), new T.Vector2(V + 0.4, 0), new T.Vector2(0, 5.9)]); g.holes.push(new T.Path(ogiva(4.2, 3.9).getPoints(12).map((q) => new T.Vector2(q.x, q.y + 0.02))));
    extruda('banco', g, 0.3, 0, 0, V - 0.15); const h = 5.9, w = V + 0.4, t = Math.atan2(h, w), l = Math.hypot(h, w); for (const s of [-1, 1]) por('madeira', new T.BoxGeometry(l, 0.2, 0.5), s * w / 2, h / 2 + 0.1, V, -s * t);
  });
  // Anjos sobre as colunas da frente
  for (const s of [-1, 1]) em(s * (V + 0.15), 6.1, Z + V + 0.15, 0, () => { cilindro('marmore', 0, 0, 0, 0.13, 0.3, 1.15, 12); bola('marmore', 0, 1.35, 0, 0.15); for (const k of [-1, 1]) { por('marmore', new T.SphereGeometry(0.5, 10, 8).scale(0.34, 1, 0.12), k * 0.27, 1.05, -0.16, -k * 0.35, true); por('marmore', new T.BoxGeometry(0.09, 0.5, 0.09), k * 0.14, 0.95, 0.16, k * 0.5); } });

  // Altar, com toalha e velas
  caixa('madeira', 0, 0.3, Z, 2.9, 0.95, 1.1); caixa('banco', 0, 1.25, Z, 3.2, 0.12, 1.3); caixa('verde', 0, 1.37, Z, 2.7, 0.02, 1.05); em(0, 0, Z + 0.56, 0, () => { for (const x of [-0.95, 0, 0.95]) extruda('banco', ogiva(0.6, 0.75), 0.05, x, 0.4, 0); });
  // Retábulo
  em(0, 0.3, FIM + 0.1, 0, () => {
    caixa('claro', 0, 0, 0, 5.4, 8.2, 0.12); caixa('madeira', 0, 0, 0.75, 4.6, 1.1, 1.3); caixa('banco', 0, 1.1, 0.7, 4.8, 0.12, 1.5); caixa('madeira', 0, 1.2, 0.35, 4.6, 1.7, 0.6);
    for (let i = -3; i <= 3; i++) if (i) extruda('banco', ogiva(0.42, 1.2), 0.06, i * 0.62, 1.35, 0.65);
    extruda('madeira', triangulo(1.1, 1.5), 0.5, 0, 2.9, 0.2); extruda('ouro', ogiva(0.5, 0.9), 0.08, 0, 1.4, 0.65);
    for (const s of [-1, 1]) { caixa('madeira', s * 1.75, 2.9, 0.3, 0.42, 3.6, 0.4); caixa('banco', s * 1.75, 6.4, 0.3, 0.6, 0.2, 0.5); }
    caixa('madeira', 0, 6.6, 0.3, 4.3, 0.3, 0.5); const g = new T.CylinderGeometry(1.95, 1.95, 0.4, 28, 1, false, -Math.PI / 2, Math.PI); g.rotateX(-Math.PI / 2); por('madeira', g, 0, 6.9, 0.3); caixa('ouro', 0, 3.35, 0.14, 2.7, 3.15, 0.1);
    for (const s of [-1, 1]) for (const k of [0.8, 1.25, 1.7]) { cilindro('ouro', s * k, 1.22, 1.1, 0.03, 0.1, 0.35, 10); cilindro('claro', s * k, 1.57, 1.1, 0.035, 0.035, 0.55, 8); bola('luz', s * k, 2.2, 1.1, 0.045); }
  });
  // Cadeiras do presbitério
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) em(s * 5.9, 0.3, -31 - i * 1.05, -s * Math.PI / 2, () => { caixa('madeira', 0, 0, 0, 0.62, 0.42, 0.55); caixa('vinho', 0, 0.42, 0.02, 0.54, 0.08, 0.5); caixa('madeira', 0, 0.42, -0.27, 0.62, 1.05, 0.08); caixa('vinho', 0, 0.6, -0.22, 0.42, 0.7, 0.05); extruda('madeira', triangulo(0.62, 0.3), 0.08, 0, 1.47, -0.31); });
  montar(cena);

  const quadro = new T.Mesh(new T.PlaneGeometry(2.4, 2.9), new T.MeshBasicMaterial({ color: '#5b3a48' })); quadro.position.set(0, 5.25, FIM + 0.31); cena.add(quadro);

  cena.add(new T.HemisphereLight('#fff8ee', '#a08e7c', 2));
  const luz = (x, y, z, cor, forca, alcance, sombra) => { const l = new T.PointLight(cor, forca, alcance, 1.6); l.position.set(x, y, z); if (sombra) { l.castShadow = true; l.shadow.mapSize.setScalar(1024); l.shadow.bias = -0.002; l.shadow.normalBias = 0.05; l.shadow.radius = 5; } cena.add(l); };
  luz(0, 8.2, -13, '#fff0da', 80, 40, true); luz(0, 5, -30, '#ffeed4', 52, 26, true); luz(0, 4.2, FIM + 3.2, '#fff0d0', 26, 12); for (const s of [-1, 1]) luz(s * 9, 4.6, -14, '#ffeedb', 22, 22);
  return quadro;
}
