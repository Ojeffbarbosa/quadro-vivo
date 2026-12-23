// Pintura livre em tela, para os visuais ilustrado e documentário.
import { limitar, mix, sorteio, suave } from "./tempo.js";
const VOLTA = 2 * Math.PI;
export function criarPintura(palco) { const c = document.createElement("canvas"); c.className = "mundo"; c.width = palco.largura; c.height = palco.altura; palco.fundo.appendChild(c); return c.getContext("2d"); }
/** Imagem preparada uma vez, fora da função de t: cenário, textura, mapa. */
export function telaExtra(w, h, pintar) { const c = document.createElement("canvas"); c.width = w; c.height = h; pintar(c.getContext("2d"), w, h); return c; }
/** Desenha com o pincel deslocado, girado e ampliado, e depois o devolve como estava. */
export function em(g, x, y, { giro = 0, sx = 1, sy = sx, op = 1 } = {}, pintar) { if (op <= 0) return; g.save(); g.translate(x, y); g.rotate(giro); g.scale(sx, sy); g.globalAlpha *= op; pintar(g); g.restore(); }
export const elipse = (g, x, y, a, b, cor, giro = 0) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, a, b, giro, 0, VOLTA); g.fill(); };
/** Traço de ponta redonda; com 3 pontos, faz uma curva. */
export const risco = (g, pts, esp, cor) => { g.strokeStyle = cor; g.lineWidth = esp; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); pts.length === 3 ? g.quadraticCurveTo(...pts[1], ...pts[2]) : pts.slice(1).forEach((p) => g.lineTo(...p)); g.stroke(); };
/** Texto grosso que sobe de trás de uma linha invisível. p de 0 a 1. */
export function revelar(g, texto, x, y, tamanho, p, { cor = "#fff", lado = "left" } = {}) { if (p <= 0) return; const e = 1 - (1 - limitar(p)) ** 4; g.save(); g.beginPath(); g.rect(0, y - tamanho * 0.98, g.canvas.width, tamanho * 1.28); g.clip(); g.font = `800 ${tamanho}px Quadro`; g.letterSpacing = `${-0.04 * tamanho}px`; g.textAlign = lado; g.fillStyle = cor; g.fillText(texto, x, y + tamanho * 1.25 * (1 - e)); g.restore(); }
/** Número que sobe até o valor, com ponto nos milhares. */
export const contar = (valor, p) => String(Math.round(valor * (1 - (1 - limitar(p)) ** 3))).replace(/\B(?=(\d{3})+$)/g, ".");
export function vinheta(g, forca = 0.6) { const { width: w, height: h } = g.canvas, v = g.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.6); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${forca})`); g.fillStyle = v; g.fillRect(0, 0, w, h); }
/** Clarão rápido em um corte seco. */
export function clarao(g, t, corte, d = 0.16) { const f = 1 - (t - corte) / d; if (t >= corte && f > 0) { g.fillStyle = `rgba(255,250,235,${0.5 * f})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); } }
/** Grão de filme. Crie uma vez e chame com t. */
export function criarGrao(g, forca = 26) { const c = telaExtra(480, 270, (q) => { const im = q.createImageData(480, 270), r = sorteio(5); for (let i = 0; i < 480 * 270; i++) { const v = r() * 255; im.data.set([v, v, v, forca], i * 4); } q.putImageData(im, 0, 0); }); return (t) => { const n = Math.floor(t * 24); g.save(); g.globalCompositeOperation = "overlay"; g.imageSmoothingEnabled = false; g.drawImage(c, -((n * 37) % 200), -((n * 53) % 200), g.canvas.width + 280, g.canvas.height + 220); g.restore(); }; }
/** Ruído suave de 0 a 1, em n×n valores que se repetem sem emenda: terra, madeira, massa, nuvem. */
export function ruido(n, semente = 1, base = 4, oitavas = 5) {
  const out = new Float32Array(n * n); let amp = 1, tot = 0;
  for (let o = 0, q = base; o < oitavas; o++, q *= 2, amp *= 0.5) {
    const r = sorteio(semente * 97 + o * 31 + 1), v = Float32Array.from({ length: q * q }, () => r()); tot += amp;
    for (let y = 0; y < n; y++) { const fy = (y / n) * q, y0 = fy | 0, ty = suave(fy - y0), y1 = (y0 + 1) % q; for (let x = 0; x < n; x++) { const fx = (x / n) * q, x0 = fx | 0, tx = suave(fx - x0), x1 = (x0 + 1) % q; out[y * n + x] += amp * mix(mix(v[y0 * q + x0], v[y0 * q + x1], tx), mix(v[y1 * q + x0], v[y1 * q + x1], tx), ty); } }
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
