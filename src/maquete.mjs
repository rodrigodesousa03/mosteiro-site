// Maquete 3D ilustrativa, modelada a partir das imagens do projeto (fotos/projeto-*); o claustro, também pelas fotos da obra. Medidas em metros, aproximadas.
// Eixos: x para a direita, y para cima, z para a frente da igreja; a origem fica no chão, no meio da fachada.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { obra } from './dados.mjs';
import { fotos } from './fotos.mjs';
import { apelido, fotosDoPonto } from './pontos-fotos.mjs';
import { arredores, ceu, copa, FRENTE, FUNDO, LADO, palma, PATAMAR } from './maquete-paisagem.mjs';
import { construirInterior, livre, pontosDentro } from './maquete-interior.mjs';

// window.obraAtual vem da planilha (site.js). Etapa que saiu do andamento não mostra porcentagem.
const executado = (nome) => { const e = (window.obraAtual || obra.andamento).find(([n]) => n.startsWith(nome)); return e ? `Construção bruta: ${e[2].toLocaleString('pt-BR')}% executada.` : ''; };
const pontos = [
  { nome: 'Igreja', em: [0, 19, -26], olhar: [0, 8, -20], de: [58, 24, 48], texto: `Dedicada ao Preciosíssimo Sangue. ${executado('Igreja')}` },
  { nome: 'Torres', em: [9, 52, -4], olhar: [0, 28, -4], de: [30, 34, 62], texto: 'Duas torres iguais, com sineira, agulha e cruz, marcam a chegada.' },
  { nome: 'Pórtico', em: [0, 13, 5], olhar: [0, 6, 0], de: [9, 6, 34], texto: 'Três portas em arco e, acima delas, a rosácea.' },
  { nome: 'Claustro', em: [0, 8, -118], olhar: [0, -3, -118], de: [88, 48, -212], texto: `Dois andares de arcos em volta de um pátio, abaixo da igreja. ${executado('Claustro')}` },
  { nome: 'Galeria', em: [-23.5, 11, -2], olhar: [-20, 4, -2], de: [16, 17, 40], texto: 'Arcos e pináculos ao lado da igreja.' },
  { nome: 'Jardim', em: [-10, 8.5, 71], olhar: [-7, 2.5, 74], de: [9, 13, 30], texto: 'São José com o Menino, entre palmeiras, diante do pátio e voltado para a igreja.' },
  { nome: 'Pátio', em: [8, 3, 34], olhar: [0, 3, 30], de: [48, 40, 92], texto: 'O espaço de acolhida, diante da igreja.' },
  { nome: 'Entrada', em: [0, 9, 122], olhar: [0, 4, 108], de: [38, 34, 196], texto: 'Os prédios da entrada têm arcadas em toda a volta e repetem os pináculos da igreja.' },
];

function textura(lado, pinta, px = 256) {
  const c = document.createElement('canvas'); c.width = c.height = px; pinta(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1 / lado, 1 / lado); return t;
}
let semente = 7; const acaso = () => (semente = semente * 16807 % 2147483647) / 2147483647;
const fiadas = (junta, cores, w, h, px = 256) => (g) => { g.fillStyle = junta; g.fillRect(0, 0, px, px); for (let y = 0, l = 0; y < px; y += h, l++) for (let x = -w; x < px; x += w) { g.fillStyle = cores[acaso() * cores.length | 0]; g.fillRect(x + (l % 2) * w / 2 + 1, y + 1, w - 2, h - 2); } };

// Peças de construção, juntas por material no fim (montar) para desenhar depressa.
const manchas = (fundo, cores, n, raio) => (g) => { g.fillStyle = fundo; g.fillRect(0, 0, 512, 512); for (let i = 0; i < n; i++) { const x = acaso() * 512, y = acaso() * 512, k = raio * (0.4 + acaso()); g.fillStyle = cores[i % cores.length]; for (const a of [-512, 0, 512]) for (const b of [-512, 0, 512]) if (x + a > -k && x + a < 512 + k && y + b > -k && y + b < 512 + k) { g.beginPath(); g.arc(x + a, y + b, k, 0, 7); g.fill(); } } };
function oficina(dentro) {
  const cor = (color, extra) => new T.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  const relevo = (map, bumpScale, extra) => cor('#fff', { map, bumpMap: map, bumpScale, ...extra });
  const mat = {
    tijolo: relevo(textura(3, fiadas('#a58a78', ['#7f452f', '#723c29', '#894f38', '#633324', '#834831', '#8f5a42'], 32, 12.8, 512), 512), 2.2, { vertexColors: true }),
    piso: relevo(textura(3.4, fiadas('#a59384', ['#c4ab9a', '#b99e8c', '#ccb6a6', '#b3988a', '#c9b3a0'], 64, 32, 512), 512), 1.2),
    pedra: cor('#e6dcc9', { roughness: 0.8 }), telha: relevo(textura(4, fiadas('#4b4c52', ['#75767c', '#696a71', '#7f7f84', '#62646b', '#72706f'], 32, 32, 512), 512), 2), agulha: relevo(textura(3, fiadas('#5a616b', ['#7c848f', '#717985', '#878f99', '#6a727e'], 32, 32, 512), 512), 1.6, { roughness: 0.6 }),
    vidro: cor('#141d26', { roughness: 0.08, metalness: 0.35 }), madeira: cor('#4f2a19', { roughness: 0.6 }), ferro: cor('#2b2928'), chapa: relevo(textura(4, fiadas('#454b55', ['#666d78', '#5d646f', '#70767f'], 32, 32, 512), 512), 1.5),
    grama: cor('#fff', { map: textura(26, manchas('#66803a', ['#6b863d44', '#5f783533', '#728c4333', '#5a733344'], 1400, 12), 512), roughness: 1 }), agua: cor('#3c6379', { roughness: 0.12, metalness: 0.15 }), base: cor('#6e4a2c'), sombra: cor('#1d1714'),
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
    for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)); const cai = b >= a && b >= c && a > c; uv[2 * i] = cai || (a > b && a > c) ? p.getZ(i) : p.getX(i); uv[2 * i + 1] = cai ? p.getX(i) : b >= a && b >= c ? p.getZ(i) : p.getY(i); }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3).fill(0.92 + acaso() * 0.14), 3)); lotes[m].push(g);
  };
  const caixa = (m, x, y, z, w, h, d) => por(m, new T.BoxGeometry(w, h, d), x, y + h / 2, z);
  const extruda = (m, forma, prof, x, y, z) => por(m, new T.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: false, curveSegments: 8 }), x, y, z);
  const triangulo = (w, h) => new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]);
  const ogiva = (w, h) => { const s = new T.Shape(), r = h - w * 0.85; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, r); s.quadraticCurveTo(w / 2, r + w * 0.5, 0, h); s.quadraticCurveTo(-w / 2, r + w * 0.5, -w / 2, r); return s; };
  // Peças de fachada: desenhadas com a parede em z = 0 e o lado de fora em +z.
  const volta = (w, h) => { const s = new T.Shape(), y = h - w / 2; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, y); s.absarc(0, y, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; };
  const furo = (forma, x = 0, y = 0) => new T.Path(forma.getPoints(9).map((q) => new T.Vector2(q.x + x, q.y + y)));
  const moldura = (forma, w, h, b, prof, x, y, z = 0) => { const f = forma(w + 2 * b, h + b); f.holes.push(furo(forma(w, h), 0, 0.02)); extruda('pedra', f, prof, x, y, z); };
  const haste = (m, a, b, e) => { const u = new T.Vector3(...a), v = new T.Vector3(...b), d = v.clone().sub(u), g = new T.CylinderGeometry(e, e, d.length(), 6); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); u.add(v).multiplyScalar(0.5); por(m, g, u.x, u.y, u.z, 0, true); };
  const janela = (x, y, w, h) => {
    moldura(ogiva, w, h, 0.24, 0.26, x, y); extruda('vidro', ogiva(w, h), 0.05, x, y, 0); caixa('pedra', x, y - 0.26, 0.16, w + 0.7, 0.26, 0.42); const r = h - w * 0.85;
    caixa('ferro', x, y, 0.09, 0.09, r + w * 0.2, 0.1); for (const k of [0.33, 0.66]) caixa('ferro', x, y + r * k, 0.08, w, 0.05, 0.07); for (const s of [-1, 1]) por('ferro', new T.BoxGeometry(0.08, w * 0.62, 0.09), x + s * w * 0.22, y + r + w * 0.24, 0.09, s * 0.75);
  };
  const trelica = (x, y, w, h, z = 0) => { const r = h - w * 0.85; caixa('pedra', x, y + r - 0.12, z, w, 0.22, 0.2); for (const k of [-0.24, 0, 0.24]) for (const g of [-0.62, 0.62]) por('pedra', new T.BoxGeometry(0.1, w * 0.5, 0.12), x + k * w, y + r + w * 0.24, z, g); };
  const arcada = (x, y, w, h, fundo) => { moldura(ogiva, w, h, 0.32, 0.3, x, y); extruda(fundo, ogiva(w, h), 0.05, x, y, 0); trelica(x, y, w, h, 0.14); if (fundo === 'madeira') { caixa('sombra', x, y, 0.05, 0.06, h - w * 0.85 - 0.15, 0.03); for (const s of [-1, 1]) for (const k of [0.3, 1.9]) caixa('banco' in mat ? 'banco' : 'sombra', x + s * w * 0.25, y + k, 0.05, w * 0.3, 0.05, 0.03); } };
  // Parede com vãos de verdade, para pórticos e galerias
  const vazada = (w, h, vaos, forma, larg, alt, esp) => { const f = new T.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([x, y]) => new T.Vector2(x, y))); for (const x of vaos) f.holes.push(furo(forma(larg, alt), x, 0.02)); extruda('tijolo', f, esp, 0, 0, -esp); for (const x of vaos) moldura(forma, larg, alt, 0.34, 0.14, x, 0, -0.02); };
  const empena = (w, h, z, esp = 0.45) => { const a = Math.atan2(h, w / 2), c = Math.hypot(h, w / 2) + 0.5; for (const s of [-1, 1]) por('pedra', new T.BoxGeometry(c, esp, 0.5), s * w / 4, h / 2 + 0.1, z, -s * a); };
  const duasAguas = (m, x, y, z, w, h, d) => { const a = Math.atan2(h, w / 2), c = Math.hypot(h, w / 2) + 0.35; for (const s of [-1, 1]) por(m, new T.BoxGeometry(c, 0.25, d), x + s * w / 4, y + h / 2 + 0.05, z, -s * a); };
  const quatroAguas = (m, x, y, z, w, d, h) => { const r = d / 2 - w / 2 * 0.8, a = [-w / 2, 0, d / 2], b = [w / 2, 0, d / 2], c = [w / 2, 0, -d / 2], e = [-w / 2, 0, -d / 2], f = [0, h, r], g = [0, h, -r]; const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([a, b, f, b, c, g, b, g, f, c, e, g, e, a, f, e, f, g].flat()), 3)); por(m, geo, x, y, z); };
  const pinaculo = (x, z, h, w = 1.1) => { caixa('pedra', x, 0, z, w + 0.55, 0.5, w + 0.55); caixa('tijolo', x, 0.5, z, w + 0.36, h * 0.24, w + 0.36); caixa('pedra', x, 0.5 + h * 0.24, z, w + 0.46, 0.22, w + 0.46); caixa('pedra', x, 0.5 + h * 0.12, z, w + 0.44, 0.18, w + 0.44); caixa('tijolo', x, 0.5 + h * 0.24, z, w, h * 0.76 - 0.5, w); caixa('pedra', x, h * 0.62, z, w + 0.2, 0.3, w + 0.2); caixa('pedra', x, h, z, w + 0.25, 0.3, w + 0.25); const g = new T.ConeGeometry(w * 0.72, 2.1, 4); g.rotateY(Math.PI / 4); por('pedra', g, x, h + 1.35, z); };

  const montar = (cena) => { for (const k in lotes) if (lotes[k].length) { const m = new T.Mesh(mergeGeometries(lotes[k]), mat[k]); m.castShadow = !['grama', 'piso', 'agua', 'base', 'teto', 'vitral', 'luz'].includes(k); m.receiveShadow = true; cena.add(m); } };
  return { mat, em, por, caixa, extruda, triangulo, ogiva, volta, moldura, haste, trelica, vazada, janela, arcada, empena, duasAguas, quatroAguas, pinaculo, cor, montar };
}

function construir(cena) {
  const { em, por, caixa, extruda, triangulo, ogiva, volta, moldura, haste, trelica, vazada, janela, arcada, empena, duasAguas, quatroAguas, pinaculo, cor, montar } = oficina();

  // Terreno: campo em volta, barranco e, embaixo, o patamar do claustro à beira do lago
  const B = PATAMAR;
  caixa('grama', 0, -0.6, (FRENTE - 50.9) / 2, 2 * LADO, 0.6, FRENTE + 50.9); caixa('grama', 0, B - 0.6, (FUNDO - 62.9) / 2, 2 * LADO, 0.6, -FUNDO - 62.9);
  em(0, 0, -53.9, Math.PI / 2, () => extruda('grama', new T.Shape([new T.Vector2(-3, -0.02), new T.Vector2(-3, B), new T.Vector2(9, B)]), 2 * LADO, 0, 0, -LADO));
  caixa('piso', 53, 0, 40, 6, 0.08, 178); caixa('piso', 53, B, -120, 6, 0.08, 112); em(53, 0, -56.9, 0, () => por('piso', new T.BoxGeometry(6, 0.1, 13.9).rotateX(-Math.atan2(7, 12)), 0, -3.45, 0)); caixa('piso', 39.5, 0, 16.3, 23, 0.07, 12); caixa('piso', 45, 0, 104, 14, 0.07, 4);
  em(0, B, 0, 0, () => { caixa('piso', 0, 0, -118, 70, 0.08, 62); caixa('grama', 0, 0, -118, 34, 0.16, 26); caixa('piso', 0, 0, -118, 34, 0.2, 2.4); caixa('piso', 0, 0, -118, 2.4, 0.2, 26); });
  caixa('piso', 3, 0, 33.2, 50, 0.08, 55.5); for (const z of [32, 37.2, 55]) for (let x = -20; x <= 26; x += 2.9) caixa('pedra', x, 0.08, z, 0.13, 0.02, 4.8); caixa('piso', 28.5, 0, -16, 11, 0.07, 50); caixa('piso', 26, 0, 86, 13, 0.07, 18); caixa('piso', 0, 0, 124, 4, 0.09, 54); caixa('piso', 0, 0, 104, 78, 0.08, 4); caixa('piso', 35, 0, 90, 34, 0.06, 4);
  for (const [x, z, w, d] of [[17, 5.5, 12, 8], [18, -14, 9, 15], [-15, 3, 5, 9]]) { caixa('pedra', x, 0, z, w + 0.5, 0.2, d + 0.5); caixa('grama', x, 0, z, w, 0.26, d); }

  // Torres
  for (const x of [-9, 9]) em(x, 0, -4.2, 0, () => {
    caixa('pedra', 0, 0, 0, 7, 0.5, 7); caixa('pedra', 0, 0.5, 0, 6.75, 0.9, 6.75); caixa('tijolo', 0, 1.4, 0, 6.4, 23.8, 6.4);
    for (let i = 0; i < 4; i++) em(0, 0, 0, i * Math.PI / 2, () => em(0, 0, 3.2, 0, () => {
      for (const y of [2.8, 9.6, 15.6]) janela(0, y, 1.7, 4.3);
      // Sineira: cinco vãos estreitos entre colunetas
      for (let k = -2; k <= 2; k++) { const h = 3.5 - Math.abs(k) * 0.5; moldura(ogiva, 0.46, h, 0.13, 0.2, k * 0.74, 21.3); extruda('sombra', ogiva(0.46, h), 0.04, k * 0.74, 21.3, 0); } caixa('pedra', 0, 21.05, 0.1, 4, 0.25, 0.34);
      for (const s of [-1, 1]) { caixa('pedra', s * 2.6, 1.4, 0.03, 0.22, 23.6, 0.18); caixa('tijolo', s * 2.95, 1.4, 0.05, 0.5, 23.6, 0.14); }
      // Cornija em bico e, acima dela, o frontão agudo
      for (const [w, h, e, prof, z] of [[7.1, 2.5, 0.42, 0.75, 0.1], [6.7, 2.1, 0.24, 0.4, 0.05]]) { const a = Math.atan2(h, w / 2), c = Math.hypot(h, w / 2) + 0.2; for (const s of [-1, 1]) por('pedra', new T.BoxGeometry(c, e, prof), s * w / 4, 25 + h / 2 + (e > 0.3 ? 0.35 : 0), z, -s * a); }
      em(0, 25.1, -0.12, 0, () => { extruda('tijolo', triangulo(6.5, 8), 0.12, 0, 0, -0.06); empena(6.7, 8, 0.04, 0.3); });
    }));
    for (const g of [0, Math.PI / 2]) em(0, 25.1, 0, g, () => extruda('agulha', triangulo(6.3, 7.8), 6.1, 0, 0, -3.05));
    const c = new T.ConeGeometry(2.75, 21, 8); c.rotateY(Math.PI / 8); por('agulha', c, 0, 38.3, 0);
    for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4 + Math.PI / 8; haste('pedra', [2.75 * Math.sin(t), 27.8, 2.75 * Math.cos(t)], [0, 48.8, 0], 0.06); }
    por('pedra', new T.SphereGeometry(0.28, 12, 8), 0, 48.8, 0, 0, true); caixa('ferro', 0, 48.8, 0, 0.14, 2.7, 0.14); caixa('ferro', 0, 50.4, 0, 1.4, 0.14, 0.14);
  });

  // Fachada entre as torres, com a rosácea
  caixa('tijolo', 0, 0, -5, 11.6, 12, 10); em(0, 12, 0, 0, () => { extruda('tijolo', triangulo(11.6, 6), 10, 0, 0, -10); empena(11.8, 6, 0.1, 0.55); }); duasAguas('telha', 0, 12, -10.4, 11.9, 6, 20);
  for (const s of [-1, 1]) { caixa('tijolo', s * 6.1, 0, 0.1, 0.9, 13, 0.9); caixa('pedra', s * 4.9, 7.6, 0.06, 0.18, 4.6, 0.16); }
  em(0, 13.9, 0, 0, () => { const anel = new T.Shape().absarc(0, 0, 1.75, 0, 2 * Math.PI, false); anel.holes.push(new T.Path().absarc(0, 0, 1.36, 0, 2 * Math.PI, false)); extruda('pedra', anel, 0.34, 0, 0, 0); extruda('vidro', new T.Shape().absarc(0, 0, 1.38, 0, 2 * Math.PI, false), 0.08, 0, 0, 0); for (let i = 0; i < 6; i++) por('pedra', new T.BoxGeometry(2.7, 0.09, 0.1), 0, 0, 0.18, i * Math.PI / 6); const meio = new T.CylinderGeometry(0.34, 0.34, 0.16, 16).rotateX(Math.PI / 2); por('pedra', meio, 0, 0, 0.2); });
  caixa('ferro', 0, 18, 0, 0.14, 1.9, 0.14); caixa('ferro', 0, 19.1, 0, 1, 0.14, 0.14);

  // Pórtico vazado, com as portas no fundo
  caixa('pedra', 0, 0, 2.9, 13.4, 0.16, 6); caixa('sombra', 0, 6.4, 2.7, 12.4, 0.2, 5); caixa('pedra', 0, 6.75, 2.7, 13.4, 0.5, 5.9);
  em(0, 0, 5.4, 0, () => { vazada(13, 7, [-4.1, 0, 4.1], ogiva, 2.9, 5.7, 0.9); for (const x of [-4.1, 0, 4.1]) trelica(x, 0, 2.9, 5.7, -0.3); });
  em(0, 7.2, 5.4, 0, () => { extruda('tijolo', triangulo(13, 4.6), 5.4, 0, 0, -5.4); empena(13.3, 4.6, 0.1, 0.5); const m = new T.Shape().absarc(0, 0, 0.85, 0, 2 * Math.PI, false); m.holes.push(new T.Path().absarc(0, 0, 0.6, 0, 2 * Math.PI, false)); extruda('pedra', m, 0.16, 0, 1.55, 0); caixa('pedra', 0, 1.05, 0.05, 0.14, 1, 0.12); caixa('pedra', 0, 1.6, 0.05, 0.7, 0.14, 0.12); }); duasAguas('agulha', 0, 7.2, 2.5, 13.5, 4.6, 5.4);
  em(0, 0.16, 0.05, 0, () => { for (const x of [-4.1, 0, 4.1]) arcada(x, 0, 2.3, 4.8, 'madeira'); });
  for (const s of [-1, 1]) { em(s * 6.5, 0, 2.6, s * Math.PI / 2, () => vazada(5.4, 7, [0], volta, 3.3, 5.2, 0.7)); pinaculo(s * 6.7, 5.6, 10.6); pinaculo(s * 6.7, 0.4, 13.2); pinaculo(s * 2.05, 5.75, 6.3, 0.75); }

  // Nave: o térreo avança um pouco sob o andar de cima
  const cornija = (x, y, z, w, d) => { caixa('pedra', x, y, z, w + 0.35, 0.3, d + 0.35); caixa('pedra', x, y + 0.3, z, w + 0.8, 0.32, d + 0.8); };
  caixa('pedra', 0, 0, -15.5, 23.6, 1.1, 17); caixa('tijolo', 0, 1.1, -15.5, 23, 4.4, 17); caixa('pedra', 0, 5.5, -15.5, 23.5, 0.28, 17); caixa('tijolo', 0, 5.5, -15.5, 21, 5.4, 17); cornija(0, 10.8, -15.5, 21, 17); duasAguas('telha', 0, 11.4, -17, 21.8, 6.2, 20);
  for (const s of [-1, 1]) { em(s * 11.5, 0, -15.5, s * Math.PI / 2, () => { for (let i = 0; i < 4; i++) janela(-5.7 + i * 3.8, 1.7, 1.45, 3); }); em(s * 10.5, 0, -15.5, s * Math.PI / 2, () => { for (let i = 0; i < 4; i++) janela(-5.7 + i * 3.8, 6.4, 1.45, 3.2); }); }
  // Transepto: o bloco largo, com telhado de quatro águas
  caixa('pedra', 0, 0, -32.5, 38.6, 1.1, 18.6); caixa('tijolo', 0, 1.1, -32.5, 38, 10.1, 18); caixa('pedra', 0, 5.5, -32.5, 38.25, 0.28, 18.25); cornija(0, 11.1, -32.5, 38, 18); em(0, 11.7, -32.5, Math.PI / 2, () => quatroAguas('telha', 0, 0, 0, 18.8, 38.8, 6.4));
  for (const s of [-1, 1]) {
    for (const [y, h] of [[1.7, 3], [6.5, 3.4]]) { em(s * 19, 0, -32.5, s * Math.PI / 2, () => { for (const x of [-6, -2, 2, 6]) janela(x, y, 1.6, h); }); for (const [z, g] of [[-23.5, 0], [-41.5, Math.PI]]) em(0, 0, z, g, () => { for (const x of [13.6, 16.8]) janela(s * x, y, 1.5, h); }); }
    for (const z of [-23.4, -32.5, -41.6]) pinaculo(s * 19.1, z, 13.4, 1); pinaculo(s * 11.6, -23, 13.4, 1); pinaculo(s * 11.6, -41.8, 11, 0.9); pinaculo(s * 9.2, -49.6, 9.8, 0.9);
  }
  // Fundos, mais baixos
  caixa('pedra', 0, 0, -45.5, 19, 1.1, 8.6); caixa('tijolo', 0, 1.1, -45.5, 18.4, 7, 8); cornija(0, 8, -45.5, 18.4, 8); em(0, 8.6, -45.5, Math.PI / 2, () => quatroAguas('telha', 0, 0, 0, 8.8, 19.2, 2.8));
  em(0, 0, -49.5, Math.PI, () => { for (const x of [-6, -2, 2, 6]) janela(x, 2, 1.6, 4.6); });

  // Galeria à esquerda: arcos redondos, abertos
  em(-24, 0, -3, 0, () => {
    caixa('pedra', 0, 0, 0, 7.6, 0.16, 32.4); caixa('tijolo', -3.2, 0, 0, 0.6, 6, 32); caixa('tijolo', 0, 0, -15.7, 7, 6, 0.6); caixa('sombra', 0, 5.6, 0, 6.6, 0.3, 31.6); cornija(0, 6, 0, 7, 32); em(0, 6.6, 0, 0, () => extruda('telha', triangulo(6.4, 1.7), 31, 0, 0, -15.5));
    em(3.5, 0, 0, Math.PI / 2, () => vazada(32, 6, [-13.25, -7.95, -2.65, 2.65, 7.95, 13.25], volta, 3.9, 4.8, 0.8)); em(0, 0, 16, 0, () => vazada(7, 6, [0], volta, 4, 4.8, 0.6));
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) pinaculo(s * 3.6, 15.9 - i * 5.3, 7.6, 0.8);
  });

  // Claustro: quatro alas de dois andares em volta do pátio
  const parede = (w, n, aberto) => { const p = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + p * (i + 0.5); for (const y of [0.3, 5.5]) {
    moldura(volta, p * 0.74, 4.1, 0.32, 0.3, x, y); if (aberto && y < 1) extruda('sombra', volta(p * 0.74, 4.1), 0.05, x, y, 0);
    if (!aberto || y > 1) { const L = p * (y > 1 ? 0.7 : 0.5), A = y > 1 ? 2.1 : 1, b = y + (y > 1 ? 0.25 : 1.1); caixa('madeira', x, b - 0.1, 0.06, L + 0.2, A + 0.2, 0.1); for (let k = 0; k < 4; k++) caixa('vidro', x - L / 2 + L / 4 * (k + 0.5), b, 0.09, L / 4 - 0.1, A, 0.08); caixa('pedra', x, b - 0.3, 0.12, L + 0.4, 0.2, 0.3); }
    if (i) extruda('pedra', triangulo(0.8, 0.7), 0.14, x - p / 2, y + 3.7, 0.36);
  } } };
  em(0, B, -118, 0, () => {
    const W = 60, D = 50, e = 10, H = 10.4;
    for (const s of [-1, 1]) { caixa('tijolo', 0, 0, s * (D - e) / 2, W, H, e); caixa('tijolo', s * (W - e) / 2, 0, 0, e, H, D - 2 * e); for (const [y, h] of [[4.95, 0.4], [H, 0.6]]) { caixa('pedra', 0, y, s * (D - e) / 2, W + 0.4, h, e + 0.4); caixa('pedra', s * (W - e) / 2, y, 0, e + 0.4, h, D - 2 * e); }
      em(0, H + 0.6, s * (D - e) / 2, Math.PI / 2, () => extruda('telha', triangulo(e - 1, 1.9), W - 1, 0, 0, -W / 2 + 0.5)); em(s * (W - e) / 2, H + 0.6, 0, 0, () => extruda('telha', triangulo(e - 1, 1.9), D - e, 0, 0, -(D - e) / 2)); }
    for (let k = 0; k < 4; k++) { const lado = k % 2 ? D : W, outro = k % 2 ? W : D, n = k % 2 ? 9 : 11; em(0, 0, 0, k * Math.PI / 2, () => { em(0, 0, outro / 2, 0, () => parede(lado, n, false)); em(0, 0, -outro / 2 + e, 0, () => parede(lado - 2 * e, k % 2 ? 5 : 7, true)); for (let i = 0; i < n; i++) pinaculo(-lado / 2 + lado / n * i, outro / 2, H + 1.8, 0.8); }); }
  });

  // Prédios térreos: arcada aberta em toda a volta, corpo central mais alto e pináculos
  const arcos = (w, h) => Array.from({ length: Math.round(w / 5) }, (_, k, n = Math.round(w / 5)) => -w / 2 + w / n * (k + 0.5));
  const predio = (x1, x2, z1, z2, alto = 7.6) => {
    const W = x2 - x1, D = z2 - z1, c = 3.4;
    em((x1 + x2) / 2, 0, (z1 + z2) / 2, 0, () => {
      caixa('pedra', 0, 0, 0, W + 0.6, 0.18, D + 0.6); caixa('sombra', 0, 5.2, 0, W - 1, 0.25, D - 1); cornija(0, 5.6, 0, W, D); caixa('chapa', 0, 6.2, 0, W - 0.4, 0.14, D - 0.4);
      caixa('tijolo', 0, 0, 0, W - 2 * c, alto, D - 2 * c); cornija(0, alto, 0, W - 2 * c, D - 2 * c); em(0, alto + 0.6, 0, Math.PI / 2, () => quatroAguas('telha', 0, 0, 0, D - 2 * c, W - 2 * c, 1.5));
      for (let k = 0; k < 4; k++) { const w = k % 2 ? D : W, d = k % 2 ? W : D, v = arcos(w), p = w / v.length; em(0, 0, 0, k * Math.PI / 2, () => {
        em(0, 0, d / 2, 0, () => { vazada(w, 5.7, v, volta, p * 0.7, 4.5, 0.8); for (const x of v.slice(1)) extruda('pedra', triangulo(0.7, 0.6), 0.12, x - p / 2, 6.5, 0.4); });
        for (const x of v) pinaculo(x - p / 2, d / 2 + 0.05, 7.3, 0.85);
        em(0, 0, d / 2 - c, 0, () => { for (const x of v) if (Math.abs(x) < w / 2 - c - 1) { moldura(ogiva, 1.5, 3.6, 0.2, 0.16, x, 0.18); extruda('vidro', ogiva(1.5, 3.6), 0.05, x, 0.18, 0); caixa('madeira', x, 0.18, 0.08, 0.1, 3, 0.08); } });
        for (const x of [-1, 1]) if (k % 2 === 0) pinaculo(x * (W / 2 - c), d / 2 - c, alto + 1.6, 0.75);
      }); }
    });
  };
  predio(-31, 17, 78, 94, 8); predio(-38, -6, 109, 135); predio(6, 38, 109, 135);

  // Praça ao lado, com canteiro redondo
  por('pedra', new T.CylinderGeometry(2.6, 2.6, 0.5, 28), 26, 0.25, 86); por('grama', new T.CylinderGeometry(2.3, 2.3, 0.56, 28), 26, 0.28, 86);
  // Jardim de São José, entre o pátio e os prédios da entrada (fotos projeto-jardim, obra-sao-jose e a vista aérea)
  caixa('piso', -1, 0, 66, 62, 0.07, 1.6); caixa('piso', -10, 0, 70.6, 11, 0.1, 7.6);
  for (const [a, b] of [[-31, 15], [18, 31]]) { const L = b - a, n = Math.round(L / 0.55); caixa('pedra', (a + b) / 2, 0, 75.6, L, 0.22, 0.5); caixa('pedra', (a + b) / 2, 1, 75.6, L, 0.18, 0.5); for (let i = 0; i <= n; i++) por('pedra', new T.CylinderGeometry(0.09, 0.14, 0.8, 6), a + L / n * i, 0.62, 75.6, 0, true); for (const x of [a, b]) caixa('pedra', x, 0, 75.6, 0.6, 1.4, 0.6); }
  em(-10, 0.1, 71, Math.PI, () => { // de frente para a igreja: o Menino no braço, o lírio e a mão erguida
    caixa('pedra', 0, 0, 0, 3.2, 0.3, 3.2); caixa('pedra', 0, 0.3, 0, 2.3, 0.3, 2.3); caixa('pedra', 0, 0.6, 0, 1.5, 1.5, 1.5); caixa('pedra', 0, 2.1, 0, 2, 0.2, 2);
    const bola = (x, y, z, r, a = 1) => por('pedra', new T.SphereGeometry(r, 14, 10).scale(1, a, 1), x, y, z, 0, true);
    por('pedra', new T.CylinderGeometry(0.38, 0.72, 2.1, 16), 0, 3.35, 0, 0, true); bola(0, 4.35, 0, 0.46, 0.8); bola(0, 5.02, 0.04, 0.26, 1.15);
    haste('pedra', [-0.4, 4.45, 0], [-0.78, 4.6, 0.15], 0.13); haste('pedra', [-0.78, 4.6, 0.15], [-0.86, 5.35, 0.2], 0.1); bola(-0.87, 5.45, 0.2, 0.12, 1.3);
    haste('pedra', [0.4, 4.4, 0], [0.62, 4.1, 0.42], 0.13); por('pedra', new T.CylinderGeometry(0.15, 0.26, 0.8, 12), 0.55, 4.5, 0.32, 0, true); bola(0.55, 5.03, 0.32, 0.18); haste('pedra', [0.62, 4.1, 0.4], [0.98, 5.7, 0.3], 0.035); for (const [x, y] of [[0.98, 5.8], [0.86, 5.68], [1.1, 5.66]]) bola(x, y, 0.3, 0.11);
    for (const s of [-1, 1]) { caixa('pedra', s * 4, 0.42, 0, 2.2, 0.16, 0.8); for (const k of [-0.75, 0.75]) caixa('pedra', s * 4 + k, 0, 0, 0.3, 0.42, 0.7); }
  });

  // Muro com pináculos do lado direito
  for (const [a, b] of [[-45, 8.6], [24, 47]]) { caixa('tijolo', 35.2, 0, (a + b) / 2, 0.5, 2.3, b - a); caixa('pedra', 35.2, 2.3, (a + b) / 2, 0.8, 0.22, b - a); } for (let z = -45; z <= 47; z += 7.66) if (z < 10 || z > 22) pinaculo(35.2, z, 3.4, 0.85); // aberto onde a estrada chega

  montar(cena);

  // Vegetação
  const folha = cor('#fff', { vertexColors: true }), tronco = cor('#6b5236');
  const repete = (g, m, lugares, tinta) => { const o = new T.InstancedMesh(g, m, lugares.length), t = new T.Object3D(); lugares.forEach(([x, z, e, y = 0], i) => { t.position.set(x, y * e, z); t.rotation.y = i * 2.4; t.scale.setScalar(e); t.updateMatrix(); o.setMatrixAt(i, t.matrix); if (tinta) o.setColorAt(i, new T.Color(tinta[i % tinta.length])); }); o.castShadow = o.receiveShadow = true; cena.add(o); };
  const arv = [], poe = (x, z, y = 0) => { const e = 0.85 + acaso() * 0.45; arv.push([x + (acaso() - 0.5) * 2, z + (acaso() - 0.5) * 2, e, y / e]); };
  for (let z = -172; z < -70; z += 5) { poe(-47, z, B); if (z < -100 || z > -84) poe(46, z, B); }
  for (const x of [-9, 9]) for (const z of [-124, -112]) poe(x, z, B);
  const passagens = [[7, 26], [84, 96], [99, 109]];
  for (let z = -48; z < 138; z += 4.6) { poe(-42.5, z); poe(-47, z + 2.3); for (const [x, w] of [[42, z], [46, z + 2.3]]) if (!passagens.some(([a, b]) => w > a && w < b)) poe(x, w); }
  for (let x = -30; x < 32; x += 5.6) poe(x, 99.5);
  repete(copa(2), folha, arv, ['#4f6e33', '#5b7a3b', '#46642d', '#648243']); repete(new T.CylinderGeometry(0.16, 0.28, 3.2, 7).translate(0, 1.6, 0), tronco, arv);
  arredores(cena, repete, cor, acaso);
  const palmas = [[13.4, 7.4, 1.05], [19.6, 5.2, 1.15], [17.6, -10.5, 1.1], [18.4, -17.5, 1.1], [-15, 4, 1.05], [9, 70.5, 1.2], [-23, 70.5, 1.2]], [fronde, matFronde] = palma();
  repete(fronde, matFronde, palmas.map(([x, z, e]) => [x, z, e, 5.6 * e])); repete(new T.CylinderGeometry(0.3, 0.4, 5.7, 9).translate(0, 2.85, 0), cor('#7a6248'), palmas); repete(new T.SphereGeometry(0.55, 10, 8).translate(0, 5.4, 0), cor('#6d5a34'), palmas);
}

function iniciar(caixaDom) {
  const tela = document.createElement('canvas'); tela.tabIndex = 0; tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', 'Maquete 3D da igreja e do entorno. Use as setas para girar e as teclas mais e menos para aproximar.');
  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 3200), ctl = new OrbitControls(cam, tela);
  construir(cena); ceu(cena, r);
  cena.add(new T.HemisphereLight('#e8f0ff', '#8d8a5c', 0.45));
  const sol = new T.DirectionalLight('#ffeccb', 3.6); sol.position.set(105, 110, 58); sol.target.position.set(0, 0, -4); sol.castShadow = true; sol.shadow.mapSize.setScalar(innerWidth < 800 ? 2048 : 4096); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.12;
  Object.assign(sol.shadow.camera, { left: -180, right: 180, top: 140, bottom: -140, near: 5, far: 460 }); cena.add(sol, sol.target);
  Object.assign(ctl, { enablePan: false, enableZoom: false, enableDamping: true, dampingFactor: 0.08, minDistance: 24, maxDistance: 430, maxPolarAngle: 1.47, rotateSpeed: 0.7 });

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
  const geral = { olhar: [-3, 4, 22], de: [136, 74, 232] }, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const emPe = { olhar: [0, 4, 12], de: [74, 104, 214] }; // tela em pé: de mais alto, a maquete ocupa a altura
  let dentro = null, giro = 0, mira = 0, voo = null, pedido = 0; const v = new T.Vector3();
  const pinta = () => { if (!pedido) pedido = requestAnimationFrame(quadro); };
  // Em tela estreita, a câmera recua para caber a mesma largura.
  const destino = (p) => { if (p === geral && cam.aspect < 1) p = emPe; const alvo = new T.Vector3(...p.olhar); return { alvo, pos: new T.Vector3(...p.de).sub(alvo).multiplyScalar(Math.max(1, (p === emPe ? 1 : p === geral ? 1.5 : 1.15) / cam.aspect)).add(alvo) }; };
  function conta(p) {
    ficha.hidden = !p.texto; if (!p.texto) return;
    // Miniaturas do mesmo lugar, no projeto e na obra. LARGURAS vem do build.mjs.
    const lista = (fotosDoPonto[apelido(p.nome, pontosDentro.includes(p))] || []).map((id) => ({ id, href: `img/${id}-${LARGURAS[id]}.webp`, alt: fotos[id][0], legenda: fotos[id][1], credito: fotos[id][2] }));
    const tiras = Object.assign(document.createElement('span'), { className: 'tiras' });
    lista.forEach((f, i) => { const b = Object.assign(document.createElement('button'), { type: 'button', onclick: () => window.abreFotos(lista, i) }); b.setAttribute('aria-label', 'Ampliar: ' + f.legenda); b.append(Object.assign(new Image(), { src: `img/${f.id}-480.webp`, alt: '' }), f.id.startsWith('obra') ? 'Obra' : 'Projeto'); tiras.append(b); });
    ficha.replaceChildren(Object.assign(document.createElement('strong'), { textContent: p.nome }), ' ' + p.texto, ...(lista.length ? [tiras] : []));
  }
  // Na fila do celular, traz o lugar escolhido para a vista sem mexer na página.
  const mostraNaFila = (b) => { if (b) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: calmo ? 'auto' : 'smooth' }); };
  function vaiPeloLink() {
    const nome = caixaDom.dataset.maquete, q = pontosDentro.find((p) => apelido(p.nome, true) === nome), f = pontos.find((p) => apelido(p.nome) === nome); caixaDom.dataset.maquete = '';
    if (q) { if (dentro) vaiDentro(q); else entrar(q, true); } else if (f) { if (dentro) sair(f); else irPara(f); }
  }
  caixaDom.addEventListener('maquete-ir', vaiPeloLink);
  // Dentro da igreja: a câmera é a pessoa, com 1,70 m, que olha em volta e anda.
  function entrar(p = pontosDentro[0], direto = calmo) {
    const abre = () => {
      if (!interior) { interior = new T.Scene(); const quadroAltar = construirInterior(interior, oficina(true)); new T.TextureLoader().load('maquete-quadro.webp', (t) => { t.colorSpace = T.SRGBColorSpace; quadroAltar.material.map = t; quadroAltar.material.color.set('#fff'); quadroAltar.material.needsUpdate = true; pinta(); }); }
      dentro = interior; modo(); vaiDentro(p, true);
    };
    if (direto) return abre();
    conta({}); marcas.forEach((b) => b.setAttribute('aria-pressed', false)); voo = { t0: performance.now(), p0: cam.position.clone(), a0: ctl.target.clone(), alvo: new T.Vector3(0, 2.6, 0), pos: new T.Vector3(0, 2.4, 11), fim: abre }; pinta();
  }
  function sair(p = pontos[0]) { dentro = null; voo = null; modo(); const d = destino(p); cam.position.copy(d.pos); ctl.target.copy(d.alvo); irPara(p); }
  function modo() {
    caixaDom.classList.toggle('dentro', !!dentro); ctl.enabled = !dentro; fila.hidden = !!dentro; filaDentro.hidden = !dentro; vista.hidden = !!dentro; porta.textContent = dentro ? 'Sair da igreja' : 'Entrar na igreja';
    for (const [b, t, r1] of dentro ? [[mais, '↑', 'Andar para a frente'], [menos, '↓', 'Andar para trás']] : [[mais, '+', 'Aproximar'], [menos, '−', 'Afastar']]) { b.textContent = t; b.setAttribute('aria-label', r1); }
    tela.setAttribute('aria-label', dentro ? 'Interior da igreja em 3D. Use as setas para andar e para olhar para os lados.' : rotuloFora); lente(); r.shadowMap.needsUpdate = true;
  }
  function lente() { cam.fov = dentro ? (cam.aspect < 1 ? 74 : 58) : 32; cam.near = dentro ? 0.1 : 1; cam.updateProjectionMatrix(); }
  function vaiDentro(p, ja) {
    conta(p); marcasDentro.forEach((b, i) => b.setAttribute('aria-pressed', pontosDentro[i] === p)); mostraNaFila(marcasDentro[pontosDentro.indexOf(p)]); const pos = new T.Vector3(...p.em);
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
    marcas.forEach((b, i) => b.setAttribute('aria-pressed', pontos[i] === p)); if (caixaDom.classList.contains('estreita')) mostraNaFila(marcas[pontos.indexOf(p)]);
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
    if (voo) { const k = Math.min(1, Math.max(0, (agora - voo.t0) / 1300)), e = k * k * (3 - 2 * k); // A câmera contorna o alvo (ângulos e distância), sem cruzar por cima dele
      const s0 = new T.Spherical().setFromVector3(v.subVectors(voo.p0, voo.a0)), s1 = new T.Spherical().setFromVector3(v.subVectors(voo.pos, voo.alvo)), volta = Math.atan2(Math.sin(s1.theta - s0.theta), Math.cos(s1.theta - s0.theta)), arco = Math.sin(e * Math.PI) * Math.min(0.25, Math.abs(volta) * 0.12);
      ctl.target.lerpVectors(voo.a0, voo.alvo, e); cam.position.setFromSphericalCoords(s0.radius * (s1.radius / s0.radius) ** e, Math.max(0.2, s0.phi + (s1.phi - s0.phi) * e - arco), s0.theta + volta * e).add(ctl.target); if (k === 1) { const fim = voo.fim; voo = null; if (fim) return fim(); } else pinta(); }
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
  new ResizeObserver(() => { const w = caixaDom.clientWidth, h = caixaDom.clientHeight; if (!w || !h) return; r.setSize(w, h, false); caixaDom.classList.toggle('estreita', w < 640); if (w < 640) marcas.forEach((b) => b.removeAttribute('style')); cam.aspect = w / h; lente(); if (primeira) { primeira = false; const d = destino(geral); cam.position.copy(d.pos); ctl.target.copy(d.alvo); vaiPeloLink(); } r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; cancelAnimationFrame(pedido); pedido = 0; quadro(performance.now()); }).observe(caixaDom);
  caixaDom.scrollIntoView({ block: 'center' }); tela.focus({ preventScroll: true });
}

const alvo = document.querySelector('[data-maquete]');
try { iniciar(alvo); } catch (e) { console.error(e); alvo.dispatchEvent(new CustomEvent('maquete-falhou')); }
