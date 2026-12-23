// Geometria pura, sem tela. A cena e o contas.mjs usam estas mesmas funções:
// é isso que faz a conta conferida ser a conta desenhada.
// Coordenadas matemáticas: y cresce para cima; ângulos em radianos, anti-horários.
const VOLTA = 2 * Math.PI;
export const graus = (r) => (r * 180) / Math.PI;
export const rad = (g) => (g * Math.PI) / 180;
export const distancia = (P, Q) => Math.hypot(Q.x - P.x, Q.y - P.y);
export const direcao = (P, Q) => Math.atan2(Q.y - P.y, Q.x - P.x);
export const meio = (P, Q) => ({ x: (P.x + Q.x) / 2, y: (P.y + Q.y) / 2 });
export const polar = (P, ang, r) => ({ x: P.x + r * Math.cos(ang), y: P.y + r * Math.sin(ang) });
/** Leva um ângulo para o intervalo [-π, π): a menor rotação equivalente. */
export const menorGiro = (a) => ((((a + Math.PI) % VOLTA) + VOLTA) % VOLTA) - Math.PI;
export const abertura = (ini, fim) => (((fim - ini) % VOLTA) + VOLTA) % VOLTA;
export function girar(P, O, a) {
  const x = P.x - O.x, y = P.y - O.y, c = Math.cos(a), s = Math.sin(a);
  return { x: O.x + x * c - y * s, y: O.y + x * s + y * c };
}
/** Área com sinal: positiva quando os vértices estão no sentido anti-horário. */
export const area = (V) => V.reduce((s, P, i) => { const Q = V[(i + 1) % V.length]; return s + (P.x * Q.y - Q.x * P.y) / 2; }, 0);
/** Ângulos internos de um polígono convexo anti-horário: vértice V, direção inicial e abertura. */
export function setores(vertices) {
  if (area(vertices) <= 0) throw new Error("setores(): liste os vértices no sentido anti-horário.");
  const n = vertices.length;
  return vertices.map((V, i) => {
    const ini = direcao(V, vertices[(i + 1) % n]);
    return { V, ini, ab: abertura(ini, direcao(V, vertices[(i + n - 1) % n])) };
  });
}
export const girarSetor = (s, O, a) => ({ V: girar(s.V, O, a), ini: s.ini + a, ab: s.ab });
/** Arredonda ângulos para graus inteiros sem estragar a soma (maiores restos). */
export function grausInteiros(lista) {
  const g = lista.map(graus), p = g.map(Math.floor);
  const falta = Math.round(g.reduce((s, x) => s + x, 0)) - p.reduce((s, x) => s + x, 0);
  g.map((x, i) => [x - p[i], i]).sort((u, v) => v[0] - u[0]).slice(0, falta).forEach(([, i]) => p[i]++);
  return p;
}
