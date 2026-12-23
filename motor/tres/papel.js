// Papel de verdade: recorta um polígono convexo em um corpo e em pontas rasgadas que se encaixam.
import { THREE, tela, textura, letra, sombra } from "./estudio.js";
import { limitar, sorteio } from "../tempo.js";
import { setores } from "../geometria.js";
import { letraSobre } from "../estilo.js";
const T = 0.04, N = 72; let grao = null;
const graoPapel = () => (grao ??= textura(tela(512, 512, (g) => { const d = g.createImageData(512, 512), r = sorteio(9); for (let i = 0; i < d.data.length; i += 4) { const v = 118 + r() * 34; d.data.set([v, v, v, 255], i); } g.putImageData(d, 0, 0); }), { cor: false, repetir: 1 }));
const material = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, bumpMap: graoPapel(), bumpScale: 0.6, ...o });

// O mesmo raio irregular serve à ponta e ao corpo.
function rasgo(s, R, semente) {
  const r = sorteio(semente), f = [r(), r(), r()].map((x) => x * 7);
  return Array.from({ length: N + 1 }, (_, j) => { const a = (s.ab * j) / N; return { a, w: 0.03 + r() * 0.05, r: R + 0.05 * Math.sin(a * 5 + f[0]) + 0.03 * Math.sin(a * 13 + f[1]) + 0.016 * Math.sin(a * 37 + f[2]) + (r() - 0.5) * 0.022 }; });
}

export class Ponta {
  constructor(setor, borda, { cor, texto, papel }) {
    this.setor = setor; this.borda = borda; this.op = { cor, texto, papel }; this.cor = new THREE.Color(cor); const M = 10, C = N + 1, aneis = [], idx = [];
    for (let i = 0; i <= M; i++) aneis.push({ f: i / M, w: 0, y: T, fibra: 0 });
    aneis.push({ f: 1, w: 0, y: T * 0.4, fibra: 1 }, { f: 1, w: 1, y: T * 0.15, fibra: 1 }); // fibra branca do rasgo
    this.v = aneis.flatMap((g) => borda.map((p, j) => { const r = p.r * g.f + p.w * g.w, a = setor.ini + p.a; return { x: r * Math.cos(a), y: r * Math.sin(a), r, h: g.y, fibra: g.fibra, u: j / N }; }));
    for (let i = 0; i < aneis.length - 1; i++) if (i !== M) for (let j = 0; j < N; j++) { const p = i * C + j; idx.push(p, p + C, p + 1, p + 1, p + C, p + C + 1); }
    for (const j of [0, N]) { // espessura nos dois lados retos
      const k = this.v.length; for (let i = 0; i <= M; i++) { const q = this.v[i * C + j]; this.v.push({ ...q }, { ...q, h: 0 }); }
      for (let i = 0; i < M; i++) { const p = k + 2 * i; j ? idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3) : idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
    }
    const g = (this.geo = new THREE.BufferGeometry()), n = this.v.length;
    for (const k of ["position", "color"]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(this.v.flatMap((q) => [q.x, q.y])), 2)); g.setIndex(idx);
    this.obj = new THREE.Group(); const m = sombra(new THREE.Mesh(g, material({ vertexColors: true, side: THREE.DoubleSide }))); m.frustumCulled = false; this.obj.add(m);
    this.raio = borda[N >> 1].r; this.bis = setor.ini + setor.ab / 2; this.rl = this.raio * (setor.ab < 0.95 ? 0.69 : 0.63); this.letra = letra(texto, { cor: letraSobre(`#${this.cor.getHexString()}`), tamanho: this.raio * 0.61 }); this.obj.add(this.letra);
  }
  copiar() { return new Ponta(this.setor, this.borda, this.op); }
  /** x, y: vértice no plano; h: altura; rot: giro; dobra: curvatura; pinta: 0 a 1, quanto já foi colorido. */
  por({ x = this.setor.V.x, y = this.setor.V.y, h = 0, rot = 0, dobra = 0, pinta = 1, tomba = 0 }) {
    const P = this.geo.attributes.position, Q = this.geo.attributes.color, base = new THREE.Color(this.op.papel), o = new THREE.Color();
    this.v.forEach((v, i) => { P.setXYZ(i, v.x, v.h + dobra * v.r * v.r, -v.y); v.fibra ? o.set(0xffffff) : o.copy(base).lerp(this.cor, limitar((pinta * 1.12 - v.u) / 0.1)); Q.setXYZ(i, o.r, o.g, o.b); });
    P.needsUpdate = Q.needsUpdate = true; this.geo.computeVertexNormals();
    this.obj.position.set(x, h, -y); this.obj.rotation.set(tomba, rot, 0);
    this.letra.position.set(this.rl * Math.cos(this.bis), T + 0.015 + dobra * 1.05 * this.raio ** 2, -this.rl * Math.sin(this.bis)); this.letra.rotation.y = -rot; this.letra.material.opacity = limitar(pinta * 3 - 2);
  }
}
/**
 * vertices: polígono convexo anti-horário; pontas: [{ cor, texto }] na mesma ordem.
 * papel: cor da folha.
 * raio: tamanho das pontas; precisa ser menor que metade do menor lado.
 */
export function recortarPapel(vertices, pontas, raio = 1.02, { papel = "#fcf7ec" } = {}) {
  const S = setores(vertices), n = vertices.length;
  vertices.forEach((P, i) => { const Q = vertices[(i + 1) % n]; if (Math.hypot(P.x - Q.x, P.y - Q.y) < 2 * raio + 0.2) throw new Error("recortarPapel(): raio grande demais, as pontas se cruzariam."); });
  const bordas = S.map((s, i) => rasgo(s, raio, 11 + i * 13)), forma = new THREE.Shape(); let primeiro = true;
  S.forEach((s, i) => [...bordas[i]].reverse().forEach((p) => { const x = s.V.x + p.r * Math.cos(s.ini + p.a), y = s.V.y + p.r * Math.sin(s.ini + p.a); primeiro ? forma.moveTo(x, y) : forma.lineTo(x, y); primeiro = false; }));
  const g = new THREE.ExtrudeGeometry(forma, { depth: T, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  const folha = new THREE.Group(), corpo = sombra(new THREE.Mesh(g, material({ color: papel }))), ps = S.map((s, i) => new Ponta(s, bordas[i], { papel, ...pontas[i] })); folha.add(corpo, ...ps.map((p) => p.obj));
  return { folha, corpo, pontas: ps, setores: S };
}
