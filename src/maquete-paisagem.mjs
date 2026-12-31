// Céu, luz do céu e vegetação da maquete.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function ceu(cena, r) {
  const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a*n(p); p = p*2.03 + 7.1; a *= .5; } return s; }
      void main(){ vec3 v = normalize(d); float y = max(v.y, 0.);
        vec3 c = mix(vec3(.60,.75,.88), vec3(.09,.27,.60), pow(y, .5));
        vec2 p = v.xz / (y + .16); float m = smoothstep(.47, .66, fbm(p*1.3 + 3.)) * smoothstep(.015, .09, y); float veu = smoothstep(.45, .85, fbm(vec2(p.x*.5, p.y*2.2) + 9.)) * .35 * smoothstep(.05, .3, y);
        c = mix(c, vec3(.95,.96,.98), max(m*.92, veu)); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
  const domo = new T.Mesh(new T.SphereGeometry(1500, 32, 24), mat); domo.renderOrder = -1;
  const so = new T.Scene(); so.add(domo); const chao = new T.Mesh(new T.CircleGeometry(1400, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#59693c' })); chao.position.y = -30; so.add(chao);
  const pm = new T.PMREMGenerator(r); cena.environment = pm.fromScene(so, 0, 1, 3000).texture; cena.environmentIntensity = 0.62; pm.dispose();
  cena.add(domo); cena.fog = new T.Fog('#a9c3d8', 420, 1500);
}

const ondula = (g, f, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = 1 + k * Math.sin(x * f + y * 2.1) * Math.sin(y * f * 1.3 + z) * Math.sin(z * f + x * 1.7) + k * 0.6 * Math.sin((x + y + z) * f * 2.7); p.setXYZ(i, x * e, y * e, z * e); } g.computeVertexNormals(); return g; };
export function copa(detalhe) {
  const g = mergeGeometries((detalhe ? [[0, 5.4, 0, 1.9], [0.9, 4.1, 0.5, 1.7], [-0.9, 4.2, -0.5, 1.7], [0.2, 3.9, -1.1, 1.5], [-0.4, 3.7, 1.1, 1.5], [0, 2.9, 0, 1.6]] : [[0, 4.6, 0, 2.3], [1, 3.4, 0.5, 1.9]]).map(([x, y, z, r]) => ondula(new T.IcosahedronGeometry(r, detalhe), 3.1, 0.13).translate(x, y, z)));
  const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(0.5 + 0.55 * T.MathUtils.smoothstep(p.getY(i), 1.6, 6.6), 3 * i, 3 * i + 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
}
export function palma() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.lineCap = 'round';
  for (let y = 6; y < 252; y += 5) for (const s of [-1, 1]) { x.strokeStyle = ['#4d6f33', '#5d8140', '#42602c'][y % 3]; x.lineWidth = 3.4; const l = 30 * Math.sin(Math.PI * Math.min(1, (y + 26) / 268)) ** 0.6; x.beginPath(); x.moveTo(32, y); x.lineTo(32 + s * l, y - 13); x.stroke(); }
  x.strokeStyle = '#7d8a4c'; x.lineWidth = 4; x.beginPath(); x.moveTo(32, 0); x.lineTo(32, 256); x.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const f = []; for (let i = 0; i < 30; i++) { const alto = 1.15 - (i / 30) * 1.55, L = 3.3, g = new T.PlaneGeometry(1.15, L, 2, 7), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = (p.getY(k) + L / 2) / L, a = alto - u * 1.25; p.setXYZ(k, p.getX(k), Math.sin((alto + a) / 2) * u * L - Math.abs(p.getX(k)) * 0.35, Math.cos((alto + a) / 2) * u * L); } g.rotateY(i * 2.4); g.computeVertexNormals(); f.push(g); }
  return [mergeGeometries(f), new T.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.8 })];
}

// Arredores: represa, matas, estradas e lavouras nos lugares em que estão, vistos de cima no mapa e desenhados aqui.
// Cada vista do mapa tem a sua escala; `mapa` leva um ponto dela (em pixels, norte para cima) para metros da maquete.
const mapa = (ox, oy, m) => ([px, py]) => { const a = px - ox, b = py - oy; return [(a * 0.306 - b * 0.952) * m, (a * 0.952 + b * 0.306) * m]; };
const longe = mapa(772, 316, 3.77), perto = mapa(675, 344, 1.19);
const represa = [[600, -60], [590, 60], [585, 130], [598, 190], [615, 250], [612, 290], [618, 330], [640, 370], [665, 410], [690, 450], [700, 490], [708, 512], [718, 490], [712, 440], [700, 400], [690, 370], [688, 330], [690, 290], [700, 262], [735, 240], [700, 225], [668, 215], [655, 180], [660, 130], [690, 90], [740, 50], [790, -60]].map(longe);
const matas = [
  ...[[[895, 295], [965, 130], [1050, 60], [1080, 100], [1110, 180], [1080, 290]], [[620, 75], [720, 95], [820, 130], [905, 140], [860, 190], [800, 170], [690, 135], [620, 105]], [[505, 335], [555, 332], [558, 395], [505, 405]], [[605, 445], [690, 445], [700, 505], [770, 535], [880, 640], [600, 610]], [[815, 235], [835, 235], [838, 290], [815, 292]]].map((q) => q.map(perto)),
  ...[[[545, 400], [600, 365], [610, 430], [590, 500], [515, 560], [500, 470]], [[1030, 400], [1090, 340], [1190, 330], [1230, 400], [1210, 520], [1140, 560], [1120, 450]], [[1085, 180], [1150, 110], [1215, 20], [1240, 40], [1170, 160], [1110, 250]], [[640, 70], [690, 95], [670, 190], [655, 170]]].map((q) => q.map(longe)),
];
// Estrada de terra que chega ao mosteiro, já em metros: vem das lavouras e entra ao lado do pátio
const acesso = [[50, 16.3], [58, 16.3], [68, 14.5], [80, 14], [92, 20], [101, 36], [108, 62], [118, 97], [133, 141], [163, 250], [204, 453], [270, 544], [445, 758], [602, 963]];
const estradas = [[(p) => p, 6, '#a08a70', acesso.slice(8)], [perto, 5, '#a08a70', [[680, 385], [677, 470], [682, 560], [800, 585], [980, 640]]], [perto, 5, '#a08a70', [[682, 560], [560, 425], [496, 412], [420, 380]]], [longe, 7, '#a39a8c', [[985, 40], [1012, 250], [1025, 440], [1045, 560], [1060, 700]]], [longe, 6, '#a08a70', [[780, 370], [860, 410], [1025, 440]]], [longe, 6, '#a08a70', [[480, 410], [560, 370], [585, 340]]]];
const dentroDe = (q, x, z) => { let d = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > z) !== (q[j][1] > z) && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) d = !d; return d; };
const margem = (x, z) => { let m = 1e9; for (let i = 0, j = represa.length - 1; i < represa.length; j = i++) { const [a, b] = represa[j], [c, d] = represa[i], u = c - a, v = d - b, t = T.MathUtils.clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1); m = Math.min(m, Math.hypot(x - a - t * u, z - b - t * v)); } return dentroDe(represa, x, z) ? -m : m; };
export const AGUA = -16, LADO = 62, FUNDO = -178, FRENTE = 152, PATAMAR = -7;

function altura(x, z) {
  const passo = T.MathUtils.clamp((-50.9 - z) / 12, 0, 1), suave = T.MathUtils.smoothstep(-z, 0, 150), k = T.MathUtils.smoothstep(Math.abs(x), LADO, 170);
  const r = Math.hypot(x, z), morro = T.MathUtils.smoothstep(r, 260, 900) * (14 * Math.sin(x / 210 + 1) * Math.cos(z / 260) + 9 + T.MathUtils.smoothstep(r, 900, 1900) * 26);
  const terra = PATAMAR * (passo * (1 - k) + suave * k) + morro, d = margem(x, z); return d < 0 ? AGUA - Math.min(5, -d * 0.12) - 0.3 : AGUA - 0.3 + (terra - AGUA + 0.3) * T.MathUtils.smoothstep(d, 0, 105);
}

export function arredores(cena, repete, cor, acaso) {
  // Chão: um mapa pintado, com talhões de lavoura em volta e, por cima, o que se vê no lugar
  const R = 1400, P = 2048, c = document.createElement('canvas'); c.width = c.height = P; const g = c.getContext('2d'), px = ([x, z]) => [(x + R) / (2 * R) * P, (z + R) / (2 * R) * P];
  const area = (q, fundo, linha, ang, passo = 5) => { g.save(); g.beginPath(); q.map(px).forEach((p) => g.lineTo(...p)); g.closePath(); g.fillStyle = fundo; g.fill(); if (linha) { g.clip(); g.strokeStyle = linha; g.lineWidth = passo * 0.42; const [a, b] = px(q[0]); g.translate(a, b); g.rotate(ang); g.beginPath(); for (let i = -700; i < 700; i += passo) { g.moveTo(-900, i); g.lineTo(900, i); } g.stroke(); } g.restore(); };
  g.fillStyle = '#718446'; g.fillRect(0, 0, P, P);
  const tons = [['#3f5f32', '#2f4c27'], ['#4a6a38', '#38552b'], ['#7d8d4d', '#6c7c42'], ['#8b6a4a', '#7a5a3e'], ['#a08a62', '#8f7a55'], ['#58763f', '#466334'], ['#96694a', '#84593f']];
  const N = 15, no = Array.from({ length: (N + 1) ** 2 }, (_, i) => [-R + (i % (N + 1) + (acaso() - 0.5) * 0.55) * 2 * R / N, -R + ((i / (N + 1) | 0) + (acaso() - 0.5) * 0.55) * 2 * R / N]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, t = tons[acaso() * tons.length | 0]; area([no[a], no[a + 1], no[a + N + 2], no[a + N + 1]], t[0], t[1], acaso() * 3, 4 + acaso() * 2); }
  // Pasto em volta do terreno e da água
  g.strokeStyle = g.fillStyle = '#69823c'; g.lineJoin = 'round'; g.lineWidth = 95; g.beginPath(); represa.map(px).forEach((p) => g.lineTo(...p)); g.closePath(); g.stroke(); area([[-150, -330], [170, -330], [175, 175], [-130, 160]], '#69823c');
  for (const [q, f, l, an] of [[[[795, 400], [860, 365], [1030, 340], [1030, 420], [960, 640], [790, 560]], '#8a7550', '#74603f', 1.2], [[[1030, 310], [1095, 300], [1112, 440], [1080, 650], [960, 650], [1032, 420]], '#6d8246', '#61763d', 1.5], [[[1095, 300], [1396, 190], [1396, 372], [1112, 384]], '#41603a', '#304b2a', 0.5], [[[1112, 386], [1396, 375], [1396, 430], [1112, 440]], '#38592f', '#2a4524', 0.2], [[[1112, 440], [1396, 430], [1396, 525], [1130, 520]], '#917a55', '#7e6947', 0.3], [[[800, 90], [830, 5], [965, 20], [900, 135]], '#7f7a48', '#6b683c', 0.9], [[[1070, 30], [1200, -40], [1272, 205], [1150, 190]], '#42623a', '#324f2b', 1.1], [[[690, 160], [812, 170], [812, 280], [690, 262]], '#8d7049', '#79603f', 0.1], [[[725, 400], [780, 415], [775, 480], [735, 470]], '#556f3c', '#43592f', 1.4]]) area(q.map(perto), f, l, an);
  for (const q of matas) area(q, '#33482a');
  for (const [m, w, k, q] of estradas) { g.strokeStyle = k; g.lineWidth = w * P / (2 * R); g.lineCap = 'round'; g.beginPath(); q.map(m).map(px).forEach((p) => g.lineTo(...p)); g.stroke(); }
  g.strokeStyle = '#8b7a5b'; g.lineWidth = 7; g.beginPath(); represa.map(px).forEach((p) => g.lineTo(...p)); g.closePath(); g.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.anisotropy = 8; t.flipY = false;

  // Relevo: malha fina perto do mosteiro e larga ao longe
  const eixo = (extras) => [...new Set([...Array.from({ length: 121 }, (_, i) => Math.round(2300 * Math.sinh(2.9 * (i - 60) / 60) / Math.sinh(2.9) * 10) / 10), ...extras])].sort((a, b) => a - b);
  const X = eixo([-LADO, LADO]), Z = eixo([-50.9, -62.9, FUNDO, FRENTE]), pos = [], uv = [], ind = [];
  for (const z of Z) for (const x of X) { const sob = Math.abs(x) <= LADO && z >= FUNDO && z <= FRENTE; pos.push(x, altura(x, z) - (sob ? 0.35 : 0.02), z); uv.push((x + R) / (2 * R), (z + R) / (2 * R)); }
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) { const a = j * X.length + i, b = a + X.length; ind.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ind); geo.computeVertexNormals();
  const chao = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, roughness: 1 })); chao.receiveShadow = true; cena.add(chao);
  const agua = new T.Mesh(new T.PlaneGeometry(4600, 4600).rotateX(-Math.PI / 2), cor('#3f6f88', { roughness: 0.14, metalness: 0.2 })); agua.position.y = AGUA; cena.add(agua);

  // Estrada de acesso: uma faixa que acompanha o relevo, com as marcas das rodas
  const no2 = (E, v) => { let i = 0; while (i < E.length - 2 && E[i + 1] < v) i++; return [i, (v - E[i]) / (E[i + 1] - E[i])]; };
  const piso = (x, z) => { if (Math.abs(x) <= LADO && z >= FUNDO && z <= FRENTE) return 0.07; const [i, u] = no2(X, x), [j, v] = no2(Z, z), h = (a, b) => pos[(b * X.length + a) * 3 + 1]; return Math.max(altura(x, z), (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v) + 0.12; };
  const via = new T.CatmullRomCurve3(acesso.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(420), faixa = [[-4, '#69823c'], [-3, '#94805a'], [-1.9, '#b3966f'], [-1, '#c2a57e'], [0, '#9c8660'], [1, '#c2a57e'], [1.9, '#b3966f'], [3, '#94805a'], [4, '#69823c']], ve = [], co = [], ie = [], n = faixa.length;
  via.forEach((p, i) => { const a = via[Math.max(0, i - 1)], b = via[Math.min(via.length - 1, i + 1)], c = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.z - a.z) / c, dz = (a.x - b.x) / c; faixa.forEach(([l, k], j) => { const x = p.x + dx * l, z = p.z + dz * l; ve.push(x, piso(x, z), z); co.push(...new T.Color(k).toArray()); if (i && j) { const q = i * n + j; ie.push(q, q - 1, q - n, q - 1, q - n - 1, q - n); } }); });
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(ve, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(co, 3)); ge.setIndex(ie); ge.computeVertexNormals();
  const estrada = new T.Mesh(ge, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); estrada.receiveShadow = true; cena.add(estrada);

  // Árvores das matas e algumas soltas no pasto
  const pes = [], planta = (x, z, e) => { if (margem(x, z) > 6 && !(Math.abs(x) < LADO && z > FUNDO && z < FRENTE) && !via.some((p) => Math.hypot(p.x - x, p.z - z) < 9)) pes.push([x, z, e, (altura(x, z) - 0.6) / e]); };
  for (const q of matas) { const xs = q.map((p) => p[0]), zs = q.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), d = Math.min(...zs), f = Math.max(...zs), n = Math.min(330, (b - a) * (f - d) / 60); for (let i = 0; i < n; i++) { const x = a + acaso() * (b - a), z = d + acaso() * (f - d); if (dentroDe(q, x, z)) planta(x, z, 1.5 + acaso() * 1.2 + (Math.hypot(x, z) > 700 ? 1.6 : 0)); } }
  for (let i = 0; i < 110; i++) { const a = acaso() * 7, r = 130 + acaso() * 620; planta(r * Math.cos(a), r * Math.sin(a), 1.1 + acaso()); }
  repete(copa(1), cor('#fff', { vertexColors: true }), pes, ['#3f5a2e', '#486434', '#385228', '#52703a']);

  // Casas vizinhas, ao norte
  const casas = [[[505, 185], 0.3], [[540, 170], 0.5], [[560, 205], 0.2], [[525, 215], 0.9], [[860, 235], 0.1], [[1190, 205], 0.4]].map(([p, a]) => [...perto(p), a]);
  for (const [x, z, a] of casas) { const h = altura(x, z), casa = new T.Mesh(new T.BoxGeometry(11, 4.4, 7), cor('#e9e2d4')), teto = new T.Mesh(new T.ConeGeometry(8.2, 2.6, 4).rotateY(Math.PI / 4).scale(1.05, 1, 0.72), cor('#8f4f36')); casa.position.set(x, h + 1.8, z); teto.position.set(x, h + 5.2, z); casa.rotation.y = teto.rotation.y = a; cena.add(casa, teto); }
}
