// Maquete 3D ilustrativa, modelada a partir das imagens do projeto (fotos/projeto-*); o claustro, também pelas fotos da obra. Medidas em metros, aproximadas.
// Eixos: x para a direita, y para cima, z para a frente da igreja; a origem fica no chão, no meio da fachada.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { obra } from './dados.mjs';
import { construirInterior, livre, pontosDentro } from './maquete-interior.mjs';

const executado = (nome) => `Construção bruta: ${obra.andamento.find(([n]) => n.startsWith(nome))[2].toLocaleString('pt-BR')}% executada (${obra.quando}).`;
const pontos = [
  { nome: 'Igreja', em: [0, 19, -26], olhar: [0, 8, -20], de: [62, 42, 34], texto: `Dedicada ao Preciosíssimo Sangue. ${executado('Igreja')}` },
  { nome: 'Torres', em: [9, 48, -4], olhar: [0, 27, -4], de: [30, 34, 62], texto: 'Duas torres iguais, com agulhas e cruzes, marcam a chegada.' },
  { nome: 'Pórtico', em: [0, 13, 5], olhar: [0, 6, 0], de: [9, 6, 34], texto: 'Três portas em arco e, acima delas, a rosácea.' },
  { nome: 'Claustro', em: [0, 8, -91], olhar: [0, -3, -91], de: [84, 52, -178], texto: `Dois andares de arcos em volta de um pátio, abaixo da igreja. ${executado('Claustro')}` },
  { nome: 'Galeria', em: [-23.5, 11, -2], olhar: [-20, 4, -2], de: [16, 17, 40], texto: 'Arcos e pináculos ao lado da igreja.' },
  { nome: 'Pátio', em: [8, 3, 30], olhar: [0, 3, 24], de: [44, 34, 82], texto: 'O espaço de acolhida, diante da igreja.' },
  { nome: 'Entrada', em: [0, 8, 90], olhar: [0, 4, 74], de: [30, 34, 142], texto: 'Os prédios da entrada repetem o tijolo e os pináculos da igreja.' },
];

function textura(lado, pinta) {
  const c = document.createElement('canvas'); c.width = c.height = 256; pinta(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1 / lado, 1 / lado); return t;
}
let semente = 7; const acaso = () => (semente = semente * 16807 % 2147483647) / 2147483647;
const fiadas = (junta, cores, w, h) => (g) => { g.fillStyle = junta; g.fillRect(0, 0, 256, 256); for (let y = 0, l = 0; y < 256; y += h, l++) for (let x = -w; x < 256; x += w) { g.fillStyle = cores[acaso() * cores.length | 0]; g.fillRect(x + (l % 2) * w / 2 + 1, y + 1, w - 2, h - 2); } };

// Peças de construção, juntas por material no fim (montar) para desenhar depressa.
function oficina(dentro) {
  const cor = (color, extra) => new T.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  const mat = {
    tijolo: cor('#fff', { map: textura(3.2, fiadas('#a08270', ['#85492f', '#7c422b', '#8d5237', '#743d29'], 32, 16)) }),
    piso: cor('#fff', { map: textura(4, fiadas('#c9c0b0', ['#ded6c8', '#d8cfbf', '#e2dbce'], 64, 32)) }),
    pedra: cor('#efe6d3'), telha: cor('#6d6a6e'), agulha: cor('#a9adb3', { flatShading: true, roughness: 0.6 }), vidro: cor('#27333d', { roughness: 0.3 }), madeira: cor('#5b2f1c'),
    ferro: cor('#33302e'), chapa: cor('#5a6370', { roughness: 0.55 }), grama: cor('#7d8f58'), agua: cor('#5d8396', { roughness: 0.25 }), base: cor('#6e4a2c'), sombra: cor('#2b211c'),
  };
  if (dentro) Object.assign(mat, {
    tijolo: cor('#fff', { map: textura(2, fiadas('#a78d72', ['#94704f', '#8a6547', '#9e7a58', '#84604a'], 32, 16)) }), chao: cor('#fff', { map: textura(4, fiadas('#7d7770', ['#a39c92', '#99928a', '#aca59a'], 128, 32)), roughness: 0.6 }), degrau: cor('#a39a8c'),
    teto: cor('#fff', { map: textura(3, (g) => { for (let x = 0; x < 256; x += 16) { g.fillStyle = ['#8c5a30', '#96633a', '#83522b'][acaso() * 3 | 0]; g.fillRect(x, 0, 16, 256); g.fillStyle = '#5e3a1f'; g.fillRect(x, 0, 1.5, 256); } }) }), madeira: cor('#5a321d', { roughness: 0.6 }), banco: cor('#7d4526', { roughness: 0.5 }),
    vitral: new T.MeshBasicMaterial({ map: textura(1.6, (g) => { g.fillStyle = '#1d1a22'; g.fillRect(0, 0, 256, 256); const c = ['#c8412f', '#e0a339', '#2f6fae', '#3f9a8a', '#d9762f', '#7b3f86', '#efd27a', '#27518c']; for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { const k = 6 + acaso() * 20; for (const q of [[[2, 2], [30, 2], [k, 30], [2, 30]], [[30, 5], [30, 30], [k + 3, 30]]]) { g.fillStyle = c[acaso() * c.length | 0]; g.beginPath(); q.forEach(([a, b]) => g.lineTo(x + a, y + b)); g.fill(); } } }) }),
    luz: new T.MeshBasicMaterial({ color: '#fff3d6' }), azul: new T.MeshBasicMaterial({ color: '#3fa7ad' }), claro: cor('#f3e8d0'), marmore: cor('#f4efe6', { roughness: 0.5 }), ouro: cor('#b88a35', { roughness: 0.4 }), verde: cor('#4d5a35'), vinho: cor('#5c1420'), tapete: cor('#4a2226'),
  });
  const lotes = Object.fromEntries(Object.keys(mat).map((k) => [k, []]));
  let M = new T.Matrix4();
  const em = (x, y, z, giro, fn) => { const antes = M; M = M.clone().multiply(new T.Matrix4().makeRotationY(giro).setPosition(x, y, z)); fn(); M = antes; };
  const por = (m, g, x = 0, y = 0, z = 0, giroZ = 0, liso = false) => {
    g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M.clone().multiply(new T.Matrix4().makeRotationZ(giroZ).setPosition(x, y, z))); if (!liso) g.computeVertexNormals();
    // Textura pela posição no mundo: os tijolos têm o mesmo tamanho em toda parte.
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)); uv[2 * i] = a > b && a > c ? p.getZ(i) : p.getX(i); uv[2 * i + 1] = b > a && b > c ? p.getZ(i) : p.getY(i); }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2)); lotes[m].push(g);
  };
  const caixa = (m, x, y, z, w, h, d) => por(m, new T.BoxGeometry(w, h, d), x, y + h / 2, z);
  const extruda = (m, forma, prof, x, y, z) => por(m, new T.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: false, curveSegments: 8 }), x, y, z);
  const triangulo = (w, h) => new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]);
  const ogiva = (w, h) => { const s = new T.Shape(), r = h - w * 0.85; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, r); s.quadraticCurveTo(w / 2, r + w * 0.5, 0, h); s.quadraticCurveTo(-w / 2, r + w * 0.5, -w / 2, r); return s; };
  // Peças de fachada: desenhadas com a parede em z = 0 e o lado de fora em +z.
  const janela = (x, y, w, h) => { extruda('pedra', ogiva(w + 0.6, h + 0.45), 0.16, x, y - 0.15, 0); extruda('vidro', ogiva(w, h), 0.24, x, y, 0); caixa('pedra', x, y, 0.2, 0.1, h * 0.86, 0.16); caixa('pedra', x, y + h * 0.42, 0.2, w, 0.1, 0.16); };
  const arcada = (x, y, w, h, fundo) => {
    extruda('pedra', ogiva(w + 0.7, h + 0.45), 0.18, x, y, 0); extruda(fundo, ogiva(w, h), 0.26, x, y, 0);
    const r = h - w * 0.85; caixa('pedra', x, y + r - 0.12, 0.3, w, 0.24, 0.14);
    for (const k of [-0.24, 0, 0.24]) for (const g of [-0.62, 0.62]) por('pedra', new T.BoxGeometry(0.11, w * 0.5, 0.12), x + k * w, y + r + w * 0.24, 0.3, g);
    if (fundo === 'madeira') caixa('sombra', x, y, 0.27, 0.07, r - 0.15, 0.06);
  };
  const empena = (w, h, z, esp = 0.45) => { const a = Math.atan2(h, w / 2), c = Math.hypot(h, w / 2) + 0.5; for (const s of [-1, 1]) por('pedra', new T.BoxGeometry(c, esp, 0.5), s * w / 4, h / 2 + 0.1, z, -s * a); };
  const duasAguas = (m, x, y, z, w, h, d) => { const a = Math.atan2(h, w / 2), c = Math.hypot(h, w / 2) + 0.35; for (const s of [-1, 1]) por(m, new T.BoxGeometry(c, 0.25, d), x + s * w / 4, y + h / 2 + 0.05, z, -s * a); };
  const quatroAguas = (m, x, y, z, w, d, h) => { const r = d / 2 - w / 2 * 0.8, a = [-w / 2, 0, d / 2], b = [w / 2, 0, d / 2], c = [w / 2, 0, -d / 2], e = [-w / 2, 0, -d / 2], f = [0, h, r], g = [0, h, -r]; const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([a, b, f, b, c, g, b, g, f, c, e, g, e, a, f, e, f, g].flat()), 3)); por(m, geo, x, y, z); };
  const pinaculo = (x, z, h, w = 1.1) => { caixa('pedra', x, 0, z, w + 0.35, 0.9, w + 0.35); caixa('tijolo', x, 0.9, z, w, h - 0.9, w); caixa('pedra', x, h * 0.62, z, w + 0.2, 0.3, w + 0.2); caixa('pedra', x, h, z, w + 0.25, 0.3, w + 0.25); const g = new T.ConeGeometry(w * 0.72, 2.1, 4); g.rotateY(Math.PI / 4); por('pedra', g, x, h + 1.35, z); };

  const montar = (cena) => { for (const k in lotes) if (lotes[k].length) { const m = new T.Mesh(mergeGeometries(lotes[k]), mat[k]); m.castShadow = !['grama', 'piso', 'agua', 'base', 'teto', 'vitral', 'luz'].includes(k); m.receiveShadow = true; cena.add(m); } };
  return { mat, em, por, caixa, extruda, triangulo, ogiva, janela, arcada, empena, duasAguas, quatroAguas, pinaculo, cor, montar };
}

function construir(cena) {
  const { em, por, caixa, extruda, triangulo, ogiva, janela, arcada, empena, duasAguas, quatroAguas, pinaculo, cor, montar } = oficina();

  // Terreno
  caixa('base', 0, -9.2, 24, 116, 8.6, 156); caixa('grama', 0, -0.6, 25, 114, 0.6, 152);
  const B = -7; // o claustro fica num patamar mais baixo, depois do barranco
  caixa('base', 0, -9.2, -101, 116, 1.6, 94); caixa('grama', 0, B - 0.6, -92, 114, 0.6, 74); caixa('agua', 0, B - 0.7, -138, 114, 0.5, 18);
  em(0, 0, -53.9, Math.PI / 2, () => extruda('grama', new T.Shape([new T.Vector2(-3, -0.02), new T.Vector2(-3, B), new T.Vector2(9, B)]), 114, 0, 0, -57));
  em(0, B, 0, 0, () => { caixa('piso', 0, 0, -91, 70, 0.08, 62); caixa('grama', 0, 0, -91, 34, 0.16, 26); caixa('piso', 0, 0, -91, 34, 0.2, 2.4); caixa('piso', 0, 0, -91, 2.4, 0.2, 26); });
  caixa('piso', 3, 0, 28, 50, 0.08, 45); caixa('piso', 24, 0, -14, 14, 0.07, 44); caixa('piso', 26, 0, 66, 13, 0.07, 32); caixa('piso', 0, 0, 86, 11, 0.09, 30); caixa('piso', 0, 0, 74, 62, 0.08, 7);
  caixa('grama', 16.5, 0, 7, 13, 0.16, 5);

  // Torres
  for (const x of [-9, 9]) em(x, 0, -4.2, 0, () => {
    caixa('pedra', 0, 0, 0, 7, 1.3, 7); caixa('tijolo', 0, 1.3, 0, 6.4, 24.7, 6.4);
    for (let i = 0; i < 4; i++) em(0, 0, 0, i * Math.PI / 2, () => em(0, 0, 3.2, 0, () => {
      for (const y of [2.6, 9.4, 15.8]) janela(0, y, 1.6, 4.4);
      for (let k = -2; k <= 2; k++) extruda('sombra', ogiva(0.5, 3.6 - Math.abs(k) * 0.45), 0.1, k * 0.72, 21.6, 0);
      for (const s of [-2.75, 2.75]) caixa('pedra', s, 1.3, 0.02, 0.24, 24.4, 0.2);
      em(0, 26, 0, 0, () => { extruda('tijolo', triangulo(6.5, 6), 0.1, 0, 0, -0.05); empena(6.6, 6, 0.05); });
    }));
    for (const g of [0, Math.PI / 2]) em(0, 26, 0, g, () => extruda('agulha', triangulo(6.3, 5.8), 6.3, 0, 0, -3.15));
    const c = new T.ConeGeometry(3.05, 18.5, 8); c.rotateY(Math.PI / 8); por('agulha', c, 0, 35.6, 0);
    caixa('ferro', 0, 44.4, 0, 0.2, 2.8, 0.2); caixa('ferro', 0, 45.9, 0, 1.6, 0.2, 0.2);
  });

  // Fachada entre as torres, com a rosácea
  caixa('tijolo', 0, 0, -5, 11.6, 12, 10); em(0, 12, 0, 0, () => { extruda('tijolo', triangulo(11.6, 6), 10, 0, 0, -10); empena(11.8, 6, 0.05, 0.6); }); duasAguas('telha', 0, 12, -9.5, 11.8, 6, 18);
  for (const [r, p, m] of [[1.75, 0.3, 'pedra'], [1.35, 0.42, 'vidro']]) { const g = new T.CylinderGeometry(r, r, p, 28); g.rotateX(Math.PI / 2); por(m, g, 0, 13.8, 0.05); }
  for (let i = 0; i < 4; i++) por('pedra', new T.BoxGeometry(2.7, 0.12, 0.1), 0, 13.8, 0.3, i * Math.PI / 4);
  caixa('ferro', 0, 18, 0, 0.16, 1.8, 0.16); caixa('ferro', 0, 19, 0, 1, 0.16, 0.16);

  // Pórtico
  caixa('tijolo', 0, 0, 2.7, 13, 7, 5.4); caixa('pedra', 0, 6.7, 2.7, 13.3, 0.55, 5.7);
  em(0, 7.2, 5.4, 0, () => { extruda('tijolo', triangulo(13, 4.4), 5.4, 0, 0, -5.4); empena(13.2, 4.4, 0.05, 0.55); }); duasAguas('telha', 0, 7.2, 2.6, 13.3, 4.4, 5.2);
  em(0, 0, 5.4, 0, () => { for (const x of [-4.1, 0, 4.1]) arcada(x, 0, 2.7, 5.6, 'madeira'); });
  for (const s of [-1, 1]) { em(s * 6.5, 0, 2.6, s * Math.PI / 2, () => arcada(0, 0, 2.6, 5.4, 'madeira')); pinaculo(s * 6.7, 5.7, 10.4); pinaculo(s * 6.6, 0.4, 12.6); pinaculo(s * 2.05, 5.9, 6.4, 0.8); }

  // Nave
  caixa('pedra', 0, 0, -25.5, 31.5, 1.2, 36.5); caixa('tijolo', 0, 1.2, -25.5, 31, 10, 36); caixa('pedra', 0, 11, -25.5, 31.6, 0.75, 36.6); caixa('pedra', 0, 8.9, -25.5, 31.3, 0.35, 36.3); quatroAguas('telha', 0, 11.75, -25.5, 30.4, 35.4, 5.6);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) pinaculo(s * 15.8, -8 - i * 7, 13);
    em(s * 15.5, 0, -25.5, s * Math.PI / 2, () => { for (let i = 0; i < 5; i++) { janela(-14 + i * 7, 1.9, 1.7, 3.4); janela(-14 + i * 7, 6, 1.5, 2.5); }; });
    em(s * 13.9, 0, -7.5, 0, () => { janela(0, 2.2, 1.3, 3.2); janela(0, 6.4, 1, 2); });
  }
  em(0, 0, -43.5, Math.PI, () => { for (const x of [-10, -5, 0, 5, 10]) { janela(x, 1.9, 1.7, 3.4); janela(x, 6, 1.5, 2.5); }; });

  // Galeria à esquerda
  caixa('tijolo', -24, 0, -3, 7, 6, 32); caixa('pedra', -24, 6, -3, 7.4, 0.6, 32.4); caixa('tijolo', -24, 6.6, 9, 6.8, 2.2, 7.8); caixa('pedra', -24, 8.8, 9, 7.2, 0.5, 8.2);
  em(-20.5, 0, -3, Math.PI / 2, () => { for (let i = 0; i < 6; i++) arcada(-13.25 + i * 5.3, 0, 3.6, 4.9, 'sombra'); });
  for (let i = 0; i < 7; i++) { pinaculo(-20.3, 13 - i * 5.3, 7.4, 0.8); pinaculo(-27.7, 13 - i * 5.3, 7.4, 0.8); }

  // Claustro: quatro alas de dois andares em volta do pátio
  const volta = (w, h) => { const s = new T.Shape(), y = h - w / 2; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, y); s.absarc(0, y, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; };
  const parede = (w, n, aberto) => { const p = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + p * (i + 0.5); for (const y of [0.3, 5.5]) {
    extruda('pedra', volta(p * 0.86, 4.5), 0.18, x, y, 0); extruda(aberto && y < 1 ? 'sombra' : 'tijolo', volta(p * 0.7, 4.1), 0.24, x, y, 0);
    if (!aberto || y > 1) { caixa('vidro', x, y + 0.7, 0.2, p * 0.56, 1.5, 0.12); caixa('pedra', x, y + 0.5, 0.22, p * 0.62, 0.18, 0.2); caixa('madeira', x, y + 0.7, 0.24, 0.12, 1.5, 0.1); }
  } } };
  em(0, B, -91, 0, () => {
    const W = 60, D = 50, e = 10, H = 10.4;
    for (const s of [-1, 1]) { caixa('tijolo', 0, 0, s * (D - e) / 2, W, H, e); caixa('tijolo', s * (W - e) / 2, 0, 0, e, H, D - 2 * e); for (const [y, h] of [[4.95, 0.4], [H, 0.6]]) { caixa('pedra', 0, y, s * (D - e) / 2, W + 0.4, h, e + 0.4); caixa('pedra', s * (W - e) / 2, y, 0, e + 0.4, h, D - 2 * e); }
      em(0, H + 0.6, s * (D - e) / 2, Math.PI / 2, () => extruda('telha', triangulo(e - 1, 1.9), W - 1, 0, 0, -W / 2 + 0.5)); em(s * (W - e) / 2, H + 0.6, 0, 0, () => extruda('telha', triangulo(e - 1, 1.9), D - e, 0, 0, -(D - e) / 2)); }
    for (let k = 0; k < 4; k++) { const lado = k % 2 ? D : W, outro = k % 2 ? W : D, n = k % 2 ? 9 : 11; em(0, 0, 0, k * Math.PI / 2, () => { em(0, 0, outro / 2, 0, () => parede(lado, n, false)); em(0, 0, -outro / 2 + e, 0, () => parede(lado - 2 * e, k % 2 ? 5 : 7, true)); for (let i = 0; i < n; i++) pinaculo(-lado / 2 + lado / n * i, outro / 2, H + 1.8, 0.8); }); }
  });

  // Prédio diante do pátio: sala alta, aberta em cima, e telhado baixo de chapa
  const predio = (x1, x2, z1, z2, vao) => {
    const x = (x1 + x2) / 2, z = (z1 + z2) / 2, w = x2 - x1, d = z2 - z1, n = Math.round(w / vao), p = w / n;
    caixa('tijolo', x, 0, z, w, 5, d); caixa('pedra', x, 5, z, w + 0.4, 0.45, d + 0.4);
    em(x, 5.45, z, Math.PI / 2, () => { extruda('chapa', triangulo(d - 0.6, 1.7), w - 0.6, 0, 0, -w / 2 + 0.3); });
    for (const [zz, g] of [[z2, 0], [z1, Math.PI]]) em(x, 0, zz, g, () => { for (let i = 0; i < n; i++) arcada(-w / 2 + p * (i + 0.5), 0, p * 0.6, 4.3, 'sombra'); });
    for (let i = 0; i <= n; i++) for (const zz of [z1, z2]) pinaculo(x1 + p * i, zz, 6.8, 0.85);
  };
  predio(-15, 17, 52, 67, 5.4);
  for (const [x, z, w, d] of [[-23, 52, 16, 0.6], [-23, 67, 16, 0.6], [-31, 59.5, 0.6, 15], [-15, 59.5, 0.6, 15]]) { caixa('tijolo', x, 0, z, w, 8.6, d); caixa('pedra', x, 8.6, z, w + 0.3, 0.5, d + 0.3); }
  caixa('madeira', -23, 0, 59.5, 15.4, 5.2, 14.4); for (const x of [-31, -15]) for (const z of [52, 67]) pinaculo(x, z, 10, 1);
  em(-23, 0, 67.3, 0, () => { for (const x of [-4.8, 0, 4.8]) arcada(x, 0, 3.2, 4.8, 'sombra'); });
  predio(-46, -9, 84, 96, 6); predio(9, 46, 84, 96, 6);

  montar(cena);

  // Vegetação
  const folha = cor('#fff', { flatShading: true }), tronco = cor('#6b5236');
  const repete = (g, m, lugares, tinta) => { const o = new T.InstancedMesh(g, m, lugares.length), t = new T.Object3D(); lugares.forEach(([x, z, e, y = 0], i) => { t.position.set(x, y * e, z); t.rotation.y = i * 2.4; t.scale.setScalar(e); t.updateMatrix(); o.setMatrixAt(i, t.matrix); if (tinta) o.setColorAt(i, new T.Color(tinta[i % tinta.length])); }); o.castShadow = o.receiveShadow = true; cena.add(o); };
  const copa = mergeGeometries([[0, 4.6, 0, 2.3], [1, 3.5, 0.5, 1.7], [-0.9, 3.6, -0.6, 1.8]].map(([x, y, z, r]) => new T.IcosahedronGeometry(r, 1).translate(x, y, z)));
  const arv = [], poe = (x, z, y = 0) => { const e = 0.85 + acaso() * 0.45; arv.push([x + (acaso() - 0.5) * 2, z + (acaso() - 0.5) * 2, e, y / e]); };
  for (let z = -124; z < -68; z += 5) { poe(-50, z, B); poe(50, z, B); }
  for (const x of [-9, 9]) for (const z of [-97, -85]) poe(x, z, B);
  for (let z = -48; z < 80; z += 4.6) { poe(-39, z); poe(-44, z + 2.3); poe(39, z); poe(44, z + 2.3); }
  for (let x = -30; x < 19; x += 5.2) poe(x, 79.5);
  for (const x of [30, 34]) for (const z of [36, 41, 46]) poe(x, z);
  repete(copa, folha, arv, ['#56703f', '#627c47', '#4d683b', '#6b844c']); repete(new T.CylinderGeometry(0.2, 0.3, 3, 6).translate(0, 1.5, 0), tronco, arv);
  const folhas = []; for (let i = 0; i < 11; i++) for (const [a, l, x, y] of [[0.35, 1.9, 0.85, 0.3], [-0.5, 1.9, 2.45, 0.2]]) folhas.push(new T.BoxGeometry(l, 0.07, 0.62).rotateZ(a).translate(x, y, 0).rotateY(i * Math.PI * 2 / 11));
  const palmas = [[13.5, 7.5, 1.1, 6], [18, 6, 1.25, 6], [21.5, 7.8, 1.1, 6], [20, 1, 1.2, 6]];
  repete(mergeGeometries(folhas), cor('#4b6b3a'), palmas); repete(new T.CylinderGeometry(0.22, 0.34, 6, 7).translate(0, 3, 0), tronco, palmas.map((p) => p.slice(0, 3)));
}

function iniciar(caixaDom) {
  const tela = document.createElement('canvas'); tela.tabIndex = 0; tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', 'Maquete 3D da igreja e do entorno. Use as setas para girar e as teclas mais e menos para aproximar.');
  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 900), ctl = new OrbitControls(cam, tela);
  construir(cena);
  cena.add(new T.HemisphereLight('#fff6e6', '#a58f6c', 1.7));
  const sol = new T.DirectionalLight('#fff0d6', 3.1); sol.position.set(95, 130, 85); sol.target.position.set(0, 0, -22); sol.castShadow = true; sol.shadow.mapSize.setScalar(innerWidth < 800 ? 2048 : 4096); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.12;
  Object.assign(sol.shadow.camera, { left: -130, right: 130, top: 120, bottom: -120, near: 10, far: 400 }); cena.add(sol, sol.target);
  Object.assign(ctl, { enablePan: false, enableZoom: false, enableDamping: true, dampingFactor: 0.08, minDistance: 24, maxDistance: 560, maxPolarAngle: 1.5, rotateSpeed: 0.7 });

  caixaDom.replaceChildren(tela); caixaDom.classList.add('ativa');
  const fila = Object.assign(document.createElement('div'), { className: 'pontos' });
  const marcas = pontos.map((p) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ponto'; b.textContent = p.nome; b.onclick = () => irPara(p); fila.append(b); return b; }); caixaDom.append(fila);
  const ficha = Object.assign(document.createElement('p'), { className: 'ficha', hidden: true }); ficha.setAttribute('aria-live', 'polite');
  const barra = Object.assign(document.createElement('div'), { className: 'controles' });
  const botao = (t, rotulo, fn) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t, onclick: fn }); if (rotulo) b.setAttribute('aria-label', rotulo); barra.append(b); return b; };
  const mais = botao('+', 'Aproximar', () => (dentro ? anda(2.2) : zoom(0.78))), menos = botao('−', 'Afastar', () => (dentro ? anda(-2.2) : zoom(1.28))), vista = botao('Vista geral', '', () => irPara(geral));
  const porta = Object.assign(document.createElement('button'), { type: 'button', className: 'porta', textContent: 'Entrar na igreja', onclick: () => (dentro ? sair() : entrar()) }); caixaDom.append(porta);
  const filaDentro = Object.assign(document.createElement('div'), { className: 'pontos', hidden: true }); caixaDom.append(filaDentro);
  const marcasDentro = pontosDentro.map((p) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'ponto', textContent: p.nome, onclick: () => vaiDentro(p) }); filaDentro.append(b); return b; });
  if (caixaDom.requestFullscreen) { const b = botao('Tela cheia', '', () => (document.fullscreenElement ? document.exitFullscreen() : caixaDom.requestFullscreen())); document.addEventListener('fullscreenchange', () => (b.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia')); }
  caixaDom.append(ficha, barra);

  const rotuloFora = tela.getAttribute('aria-label'); let interior = null;
  const geral = { olhar: [-4, 0, 9], de: [196, 144, 221] }, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const emPe = { olhar: [0, -4, -12], de: [95, 300, 265] }; // tela em pé: de mais alto, a maquete ocupa a altura
  let dentro = null, giro = 0, mira = 0, voo = null, pedido = 0; const v = new T.Vector3();
  const pinta = () => { if (!pedido) pedido = requestAnimationFrame(quadro); };
  // Em tela estreita, a câmera recua para caber a mesma largura.
  const destino = (p) => { if (p === geral && cam.aspect < 1) p = emPe; const alvo = new T.Vector3(...p.olhar); return { alvo, pos: new T.Vector3(...p.de).sub(alvo).multiplyScalar(Math.max(1, (p === emPe ? 1 : p === geral ? 1.5 : 1.15) / cam.aspect)).add(alvo) }; };
  function conta(p) { ficha.hidden = !p.texto; if (p.texto) ficha.replaceChildren(Object.assign(document.createElement('strong'), { textContent: p.nome }), ' ' + p.texto); }
  // Dentro da igreja: a câmera é a pessoa, com 1,70 m, que olha em volta e anda.
  function entrar() {
    const abre = () => {
      if (!interior) { interior = new T.Scene(); const quadroAltar = construirInterior(interior, oficina(true)); new T.TextureLoader().load('maquete-quadro.webp', (t) => { t.colorSpace = T.SRGBColorSpace; quadroAltar.material.map = t; quadroAltar.material.color.set('#fff'); quadroAltar.material.needsUpdate = true; pinta(); }); }
      dentro = interior; modo(); vaiDentro(pontosDentro[0], true);
    };
    if (calmo) return abre();
    conta({}); marcas.forEach((b) => b.setAttribute('aria-pressed', false)); voo = { t0: performance.now(), p0: cam.position.clone(), a0: ctl.target.clone(), alvo: new T.Vector3(0, 2.6, 0), pos: new T.Vector3(0, 2.4, 11), fim: abre }; pinta();
  }
  function sair() { dentro = null; voo = null; modo(); const d = destino(pontos[0]); cam.position.copy(d.pos); ctl.target.copy(d.alvo); irPara(pontos[0]); }
  function modo() {
    caixaDom.classList.toggle('dentro', !!dentro); ctl.enabled = !dentro; fila.hidden = !!dentro; filaDentro.hidden = !dentro; vista.hidden = !!dentro; porta.textContent = dentro ? 'Sair da igreja' : 'Entrar na igreja';
    for (const [b, t, r1] of dentro ? [[mais, '↑', 'Andar para a frente'], [menos, '↓', 'Andar para trás']] : [[mais, '+', 'Aproximar'], [menos, '−', 'Afastar']]) { b.textContent = t; b.setAttribute('aria-label', r1); }
    tela.setAttribute('aria-label', dentro ? 'Interior da igreja em 3D. Use as setas para andar e para olhar para os lados.' : rotuloFora); lente(); r.shadowMap.needsUpdate = true;
  }
  function lente() { cam.fov = dentro ? (cam.aspect < 1 ? 74 : 58) : 32; cam.near = dentro ? 0.1 : 1; cam.updateProjectionMatrix(); }
  function vaiDentro(p, ja) {
    conta(p); marcasDentro.forEach((b, i) => b.setAttribute('aria-pressed', pontosDentro[i] === p)); const pos = new T.Vector3(...p.em);
    if (ja || calmo) { voo = null; cam.position.copy(pos); giro = p.giro; mira = p.mira; } else voo = { t0: performance.now(), p0: cam.position.clone(), pos, g0: giro, g1: giro + Math.atan2(Math.sin(p.giro - giro), Math.cos(p.giro - giro)), m0: mira, m1: p.mira };
    pinta();
  }
  function anda(d) {
    voo = null; const n = Math.ceil(Math.abs(d) / 0.2), x0 = cam.position.clone(), alvoAnda = x0.clone(), dx = -Math.sin(giro) * d / n, dz = -Math.cos(giro) * d / n;
    for (let i = 0; i < n; i++) { if (livre(alvoAnda.x + dx, alvoAnda.z)) alvoAnda.x += dx; if (livre(alvoAnda.x, alvoAnda.z + dz)) alvoAnda.z += dz; }
    if (calmo || Math.abs(d) < 1) cam.position.copy(alvoAnda); else voo = { t0: performance.now(), dura: 450, p0: x0, pos: alvoAnda, g0: giro, g1: giro, m0: mira, m1: mira }; pinta();
  }
  let dedo = null;
  tela.addEventListener('pointerdown', (e) => { if (dentro && !dedo) { dedo = { id: e.pointerId, x: e.clientX, y: e.clientY }; tela.setPointerCapture(e.pointerId); voo = null; } });
  tela.addEventListener('pointermove', (e) => { if (!dentro || dedo?.id !== e.pointerId) return; const k = cam.fov * Math.PI / 180 / tela.clientHeight; giro += (e.clientX - dedo.x) * k; mira = T.MathUtils.clamp(mira + (e.clientY - dedo.y) * k, -0.9, 1.2); dedo.x = e.clientX; dedo.y = e.clientY; pinta(); });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, (e) => { if (dedo?.id === e.pointerId) dedo = null; });
  function irPara(p) {
    const d = destino(p); conta(p);
    marcas.forEach((b, i) => b.setAttribute('aria-pressed', pontos[i] === p));
    if (calmo) { cam.position.copy(d.pos); ctl.target.copy(d.alvo); } else voo = { t0: performance.now(), p0: cam.position.clone(), a0: ctl.target.clone(), ...d };
    pinta();
  }
  function zoom(f) { voo = null; const d = cam.position.clone().sub(ctl.target); d.setLength(T.MathUtils.clamp(d.length() * f, ctl.minDistance, ctl.maxDistance)); cam.position.copy(ctl.target).add(d); pinta(); }
  function gira(a, b) { voo = null; const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)); s.theta += a; s.phi = T.MathUtils.clamp(s.phi + b, 0.15, ctl.maxPolarAngle); cam.position.setFromSpherical(s).add(ctl.target); pinta(); }
  function quadro(agora) {
    pedido = 0;
    if (dentro) {
      if (voo) { const k = Math.min(1, Math.max(0, (agora - voo.t0) / (voo.dura || 1500))), e = k * k * (3 - 2 * k); cam.position.lerpVectors(voo.p0, voo.pos, e); giro = voo.g0 + (voo.g1 - voo.g0) * e; mira = voo.m0 + (voo.m1 - voo.m0) * e; if (k === 1) voo = null; else pinta(); }
      cam.rotation.set(mira, giro, 0, 'YXZ'); r.render(dentro, cam); return;
    }
    if (voo) { const k = Math.min(1, Math.max(0, (agora - voo.t0) / 1300)), e = k * k * (3 - 2 * k); cam.position.lerpVectors(voo.p0, voo.pos, e); cam.position.y += Math.sin(e * Math.PI) * voo.p0.distanceTo(voo.pos) * 0.12; ctl.target.lerpVectors(voo.a0, voo.alvo, e); if (k === 1) { const fim = voo.fim; voo = null; if (fim) return fim(); } else pinta(); }
    ctl.update(); r.render(cena, cam); // enquanto há inércia, update() dispara "change" e pede outro quadro
    const W = tela.clientWidth, H = tela.clientHeight;
    if (!caixaDom.classList.contains('estreita')) marcas.forEach((b, i) => { v.set(...pontos[i].em).project(cam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, m = b.offsetWidth / 2; b.style.transform = `translate(${x - m}px, ${y - 34}px)`; b.style.visibility = v.z < 1 && x > m && x < W - m && y > 34 && y < H - 60 ? '' : 'hidden'; });
  }
  ctl.addEventListener('change', pinta); ctl.addEventListener('start', () => { voo = null; });
  // A roda do mouse só aproxima depois de um clique na maquete, para não prender quem rola a página.
  tela.addEventListener('pointerdown', () => { ctl.enableZoom = true; }); caixaDom.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') ctl.enableZoom = false; });
  tela.addEventListener('wheel', (e) => { if (!ctl.enableZoom) return; voo = null; if (dentro) { e.preventDefault(); anda(-Math.sign(e.deltaY) * 0.6); } }, { passive: false });
  // Sobre os nomes e botões a roda também vale para a maquete.
  caixaDom.addEventListener('wheel', (e) => { if (e.target === tela || !ctl.enableZoom) return; e.preventDefault(); if (dentro) anda(-Math.sign(e.deltaY) * 0.6); else zoom(e.deltaY < 0 ? 0.9 : 1.1); }, { passive: false });
  tela.onkeydown = (e) => { const f = (dentro ? { ArrowLeft: () => { giro += 0.12; pinta(); }, ArrowRight: () => { giro -= 0.12; pinta(); }, ArrowUp: () => anda(0.7), ArrowDown: () => anda(-0.7) } : { ArrowLeft: () => gira(-0.15, 0), ArrowRight: () => gira(0.15, 0), ArrowUp: () => gira(0, -0.1), ArrowDown: () => gira(0, 0.1), '+': () => zoom(0.85), '=': () => zoom(0.85), '-': () => zoom(1.18) })[e.key]; if (f) { e.preventDefault(); f(); } };
  let primeira = true;
  new ResizeObserver(() => { const w = caixaDom.clientWidth, h = caixaDom.clientHeight; if (!w || !h) return; r.setSize(w, h, false); caixaDom.classList.toggle('estreita', w < 640); if (w < 640) marcas.forEach((b) => b.removeAttribute('style')); cam.aspect = w / h; lente(); if (primeira) { primeira = false; const d = destino(geral); cam.position.copy(d.pos); ctl.target.copy(d.alvo); } r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; cancelAnimationFrame(pedido); pedido = 0; quadro(performance.now()); }).observe(caixaDom);
  caixaDom.scrollIntoView({ block: 'center' }); tela.focus({ preventScroll: true });
}

const alvo = document.querySelector('[data-maquete]');
try { iniciar(alvo); } catch (e) { console.error(e); alvo.dispatchEvent(new CustomEvent('maquete-falhou')); }
