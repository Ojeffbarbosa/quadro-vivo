// Plano matemático, o visual padrão do 2D: linhas finas sobre fundo escuro, câmera e formas que se transformam.
// Tudo recebe coordenadas matemáticas, com y para cima, e é redesenhado a cada quadro.
import { limitar, mix, passo } from "./tempo.js";
import { polar } from "./geometria.js";
const VOLTA = 2 * Math.PI;
/** Primeira parte da linha, até a fração p do comprimento. */
export function parte(pts, p) {
  if (p >= 1 || pts.length < 2) return pts; const d = pts.map((P, i) => (i ? Math.hypot(P.x - pts[i - 1].x, P.y - pts[i - 1].y) : 0)); let falta = limitar(p) * d.reduce((a, b) => a + b, 0); const r = [pts[0]];
  for (let i = 1; i < pts.length; i++) { if (d[i] >= falta) { const u = d[i] ? falta / d[i] : 0; r.push({ x: mix(pts[i - 1].x, pts[i].x, u), y: mix(pts[i - 1].y, pts[i].y, u) }); return r; } falta -= d[i]; r.push(pts[i]); } return r;
}
/** n pontos igualmente espaçados ao longo da linha; `fecha` inclui a volta ao começo. */
export function amostrar(pts, n = 200, fecha = false) {
  const q = fecha ? [...pts, pts[0]] : pts, s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1] + Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y));
  let i = 1; return Array.from({ length: n }, (_, k) => { const a = (s.at(-1) * k) / (n - 1); while (i < q.length - 1 && s[i] < a) i++; const u = s[i] > s[i - 1] ? (a - s[i - 1]) / (s[i] - s[i - 1]) : 0; return { x: mix(q[i - 1].x, q[i].x, limitar(u)), y: mix(q[i - 1].y, q[i].y, limitar(u)) }; });
}
export const pontosDe = (f, a, b, n = 400) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return { x, y: f(x) }; });

export function criarPlano(palco) {
  const { largura: W, altura: H, cores } = palco, c = document.createElement("canvas"); c.className = "mundo"; c.width = W; c.height = H; palco.fundo.appendChild(c);
  const g = c.getContext("2d"); let O = { x: 0, y: 0 }, S = 100;
  const px = (P) => ({ x: W / 2 + (P.x - O.x) * S, y: H / 2 - (P.y - O.y) * S });
  const tinta = (cor, pts) => { if (!Array.isArray(cor)) return cor; const xs = pts.map((P) => px(P).x), l = g.createLinearGradient(Math.min(...xs), 0, Math.max(...xs) + 0.01, 0); cor.forEach((k, i) => l.addColorStop(i / (cor.length - 1), k)); return l; };
  const trilha = (pts, fecha) => { g.beginPath(); let solto = true; for (const P of pts) { const q = px(P); if (!Number.isFinite(q.y) || Math.abs(q.y) > 60 * H) { solto = true; continue; } solto ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y); solto = false; } if (fecha) g.closePath(); };
  const no = (op, fn) => { if (op <= 0) return; g.save(); g.globalAlpha = op; fn(); g.restore(); };
  const plano = {
    g, px, get escala() { return S; },
    /** Comece cada quadro por aqui: centro da tela e quantas unidades cabem na largura. */
    camera(x, y, larg) { O = { x, y }; S = W / larg; g.clearRect(0, 0, W, H); },
    /** Malha com eixos; `p` a faz crescer do centro. O espaçamento acompanha o zoom. */
    grade({ p = 1, op = 1, eixos = true, numeros = false } = {}) {
      if (p <= 0 || op <= 0) return; const bruto = 120 / S, e = 10 ** Math.floor(Math.log10(bruto)), k = [1, 2, 5, 10].find((v) => v * e >= bruto) * e, x0 = O.x - W / 2 / S, x1 = O.x + W / 2 / S, y0 = O.y - H / 2 / S, y1 = O.y + H / 2 / S;
      const meia = (a, b) => [mix((a + b) / 2, a, p), mix((a + b) / 2, b, p)], [xa, xb] = meia(x0, x1), [ya, yb] = meia(y0, y1);
      const risca = (P, Q, cor, w, o) => no(o * op, () => { trilha([P, Q]); g.strokeStyle = cor; g.lineWidth = w; g.stroke(); });
      for (const [q, o, w] of [[k / 2, 0.09, 1.5], [k, 0.24, 2]]) { for (let i = Math.ceil(xa / q); i * q <= xb; i++) risca({ x: i * q, y: ya }, { x: i * q, y: yb }, cores.cor2, w, o); for (let i = Math.ceil(ya / q); i * q <= yb; i++) risca({ x: xa, y: i * q }, { x: xb, y: i * q }, cores.cor2, w, o); }
      if (eixos) { risca({ x: xa, y: 0 }, { x: xb, y: 0 }, cores.texto, 3, 0.75); risca({ x: 0, y: ya }, { x: 0, y: yb }, cores.texto, 3, 0.75); }
      if (numeros) no(op * passo(p, 0.7, 0.3) * 0.8, () => { g.font = "30px KaTeX_Main"; g.fillStyle = cores.texto; const casas = Math.max(0, -Math.floor(Math.log10(k) + 1e-9)), txt = (v) => v.toFixed(casas).replace("-", "−").replace(".", ","); g.textAlign = "center"; g.textBaseline = "top"; for (let i = Math.ceil(x0 / k); i * k <= x1; i++) if (i) { const q = px({ x: i * k, y: 0 }); g.fillText(txt(i * k), q.x, q.y + 12); } g.textAlign = "right"; g.textBaseline = "middle"; for (let i = Math.ceil(y0 / k); i * k <= y1; i++) if (i) { const q = px({ x: 0, y: i * k }); g.fillText(txt(i * k), q.x - 14, q.y); } });
    },
    /** Câmera [x, y, largura] que faz a caixa ocupar a tela, com margem. Use em camera(...) ou nas chaves(). */
    enquadrar(x0, x1, y0, y1, margem = 0.1) { return [(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, ((y1 - y0) * W) / H) / (1 - 2 * margem)]; },
    /** Eixo com números em qualquer unidade: marcas = [[valor, "tex"], …]. O número fica sempre alinhado à própria marca;
     *  lado: 1 põe acima (ou à direita), -1 abaixo (ou à esquerda). Crie fora da função de t e chame depois de camera(). */
    eixo(marcas, { vertical = false, em = 0, lado = -1, cor = cores.texto, tamanho = 46 } = {}) {
      const rs = marcas.map(([v, tex, l = lado]) => ({ v, l, r: plano.rotulo(tex, { cor, tamanho }) }));
      return (op = 1, naTela = (v) => v) => { for (const { v, l, r } of rs) { const P = vertical ? { x: em, y: naTela(v) } : { x: naTela(v), y: em }, q = px(P), d = 10; no(op * 0.8, () => { g.strokeStyle = cor; g.lineWidth = 3; g.beginPath(); vertical ? (g.moveTo(q.x - d, q.y), g.lineTo(q.x + d, q.y)) : (g.moveTo(q.x, q.y - d), g.lineTo(q.x, q.y + d)); g.stroke(); }); const f = tamanho * (vertical ? 1.05 : 0.95) * l; r(P, op, vertical ? f : 0, vertical ? 0 : f); } };
    },
    /** Linha por pontos. p: quanto já foi riscado. Devolve a ponta do traço. `cor` pode ser uma lista, para degradê. */
    linha(pts, { cor = cores.texto, esp = 6, op = 1, p = 1, fecha = false, preenche = 0, tracejado } = {}) {
      const q = parte(fecha ? [...pts, pts[0]] : pts, p); if (p > 0) no(op, () => { trilha(q, fecha && p >= 1); g.strokeStyle = g.fillStyle = tinta(cor, pts); if (preenche > 0) no(op * preenche, () => g.fill()); g.lineWidth = esp; g.lineCap = tracejado ? "butt" : "round"; g.lineJoin = "round"; if (tracejado) g.setLineDash(tracejado); if (esp > 0) g.stroke(); }); return q.at(-1);
    },
    curva(f, a, b, o = {}) { return plano.linha(pontosDe(f, a, b), o); },
    /** Região entre a curva e y = base. */
    regiao(f, a, b, { cor = cores.cor2, op = 0.35, base = 0 } = {}) { if (b <= a) return; no(op, () => { trilha([{ x: a, y: base }, ...pontosDe(f, a, b), { x: b, y: base }], true); g.fillStyle = cor; g.fill(); }); },
    arco(C, r, ini, ab, o = {}) { return plano.linha(Array.from({ length: 97 }, (_, i) => polar(C, ini + (ab * i) / 96, r)), o); },
    /** Setor de um ângulo { V, ini, ab }. */
    setor(s, r, { cor = cores.cor1, op = 1 } = {}) { plano.linha([s.V, ...Array.from({ length: 49 }, (_, i) => polar(s.V, s.ini + (s.ab * i) / 48, r))], { cor, op, esp: 4, fecha: true, preenche: 0.35 }); },
    seta(P, Q, { cor = cores.texto, esp = 6, op = 1, p = 1 } = {}) { if (p <= 0) return; const F = { x: mix(P.x, Q.x, p), y: mix(P.y, Q.y, p) }, a = px(P), b = px(F), d = Math.atan2(b.y - a.y, b.x - a.x), l = Math.hypot(b.x - a.x, b.y - a.y), k = Math.min(esp * 4.5, l * 0.6); no(op, () => { g.strokeStyle = g.fillStyle = cor; g.lineWidth = esp; g.lineCap = "round"; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x - k * 0.8 * Math.cos(d), b.y - k * 0.8 * Math.sin(d)); g.stroke(); g.beginPath(); g.moveTo(b.x, b.y); for (const s of [-1, 1]) g.lineTo(b.x - k * Math.cos(d + s * 0.42), b.y - k * Math.sin(d + s * 0.42)); g.fill(); }); },
    ponto(P, { cor = cores.texto, raio = 11, op = 1, brilho = 0 } = {}) { const q = px(P); no(op, () => { if (brilho) { const l = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, raio * 5); l.addColorStop(0, cor); l.addColorStop(1, "transparent"); no(op * brilho * 0.5, () => { g.fillStyle = l; g.fillRect(q.x - raio * 5, q.y - raio * 5, raio * 10, raio * 10); }); } g.fillStyle = cor; g.beginPath(); g.arc(q.x, q.y, raio, 0, VOLTA); g.fill(); }); },
    /** A forma A vira a forma B. Para polígonos, use fecha: true e comece as duas no vértice correspondente. */
    transforma(A, B, u, o = {}) { const n = 240, a = amostrar(A, n, o.fecha), b = amostrar(B, n, o.fecha); return plano.linha(a.map((P, i) => ({ x: mix(P.x, b[i].x, u), y: mix(P.y, b[i].y, u) })), { ...o, fecha: false, ...(o.fecha ? { fecha: true } : {}) }); },
    /** Rótulo em LaTeX preso a um ponto. Crie fora da função de t; chame depois de camera(). dx e dy em pixels, dy para cima. */
    rotulo(tex, { cor = cores.texto, tamanho = 58 } = {}) { const el = document.createElement("div"); el.className = "etiqueta contorno"; el.innerHTML = palco.formula(tex); el.style.color = cor; el.style.fontSize = `${tamanho}px`; palco.frente.appendChild(el); return (P, op = 1, dx = 0, dy = 0) => { const q = px(P); el.style.opacity = op; el.style.left = `${q.x + dx}px`; el.style.top = `${q.y - dy}px`; }; },
  };
  return plano;
}
