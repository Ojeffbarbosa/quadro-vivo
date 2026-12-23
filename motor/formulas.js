// Fórmulas vivas, em LaTeX: a primeira é escrita na tela e cada uma se transforma na seguinte.
// Marque com \k{nome}{...} o que permanece: a parte de mesmo nome caminha até o novo lugar, e o resto troca.
// Os sinais (=, +, −, <…) não precisam de marca: caminham junto com os termos.
import { limitar, mix, suave } from "./tempo.js";
const RELACAO = /^[=<>≤≥≈≡∼→⇒⇔]$/, SINAL = /^[=<>≤≥≈≡∼→⇒⇔+−±∓]$/;
/** Diz qual sinal da fórmula antiga vira qual da nova. Cada sinal é { txt, segue }, com `segue` = parte marcada logo depois dele. Devolve pares de índices. */
export function parear(A, B) {
  const pares = [], a = new Set(A.keys()), b = new Set(B.keys()), rel = (s) => RELACAO.test(s.txt);
  const casar = (serve) => { for (const i of [...a]) for (const j of b) if (rel(A[i]) === rel(B[j]) && serve(A[i], B[j])) { pares.push([i, j]); a.delete(i); b.delete(j); break; } };
  casar((x, y) => rel(x) && x.txt === y.txt); // relação com relação, na ordem
  casar((x, y) => !rel(x) && x.segue && x.segue === y.segue); // o sinal acompanha o seu termo, mesmo que + vire −
  casar((x, y) => x.txt === y.txt);
  if (a.size === 1 && b.size === 1) casar(() => true); // sobrou um de cada lado: um vira o outro
  return pares;
}
/** Quem troca de lado salta por cima dos outros. Recebe os caminhos [de, para], com { x, y, h }, e devolve a altura do salto de cada um. */
export const saltos = (C) => C.map(([a, b]) => C.some(([c, d]) => (c !== a || d !== b) && (a.x - c.x) * (b.x - d.x) < 0 && Math.abs(b.x - a.x) > Math.abs(d.x - c.x) && Math.min(Math.abs(a.y - c.y), Math.abs(b.y - d.y)) < 0.6 * a.h) ? 1.05 * Math.max(a.h, b.h) : 0);
/** etapas: [{ tex, em, dura }], em segundos. Devolve a função de t. x e y: centro, em pixels. */
export function sequencia(palco, etapas, { x = palco.largura / 2, y = palco.altura / 2, tamanho = 110, some = Infinity } = {}) {
  etapas.forEach((s, i) => { if (i && !(s.em >= etapas[i - 1].em + (etapas[i - 1].dura ?? 1) - 1e-6)) throw new Error(`Fórmula ${i + 1}: começa antes de a anterior terminar.`); });
  const tela = palco.raiz.getBoundingClientRect(), k = tela.width / palco.largura || 1;
  const F = etapas.map((s) => {
    const el = document.createElement("div"); el.className = "viva"; el.innerHTML = palco.formula(s.tex); Object.assign(el.style, { left: `${x}px`, top: `${y}px`, fontSize: `${tamanho}px` }); palco.frente.appendChild(el);
    const medir = (e) => { const r = e.getBoundingClientRect(), f = [...e.children].filter((c) => !c.classList.contains("mspace")).map((c) => c.getBoundingClientRect()); // o espaço do sinal vizinho não entra na medida
      const esq = f.length ? Math.min(...f.map((c) => c.left)) : r.left, dir = f.length ? Math.max(...f.map((c) => c.right)) : r.right; return { e, nome: [...e.classList].find((c) => c.startsWith("k-")), txt: e.textContent.replace(/\u200b/g, ""), x: (esq + dir) / 2 / k, y: (r.top + r.height / 2) / k, h: parseFloat(getComputedStyle(e).fontSize) }; };
    const soltos = [...el.querySelectorAll("*")].filter((e) => !e.children.length && !e.closest(".parte") && SINAL.test(e.textContent)); for (const e of soltos) e.classList.add("sinal");
    const partes = [...el.querySelectorAll(".parte")].map(medir), sinais = soltos.map(medir), ordem = [...el.querySelectorAll(".parte, .sinal")];
    for (const s of sinais) { const v = ordem[ordem.indexOf(s.e) + 1]; s.segue = v?.classList.contains("parte") ? [...v.classList].find((c) => c.startsWith("k-")) : undefined; }
    const letras = [...el.querySelectorAll("*")].filter((e) => e.matches(".frac-line, svg") || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() && n.textContent !== "\u200b")).map((e) => ({ e, x: e.getBoundingClientRect().left, livre: !e.closest(".parte") })).sort((a, b) => a.x - b.x);
    return { el, partes, sinais, letras };
  });
  const pares = F.map((f, i) => (i ? parear(F[i - 1].sinais, f.sinais) : [])), altura = new Map();
  F.slice(1).forEach((B, i) => {
    const A = F[i], C = pares[i + 1].map(([n, j]) => [A.sinais[n], B.sinais[j]]);
    for (const nome of new Set(A.partes.map((q) => q.nome))) { const a = A.partes.filter((q) => q.nome === nome), b = B.partes.filter((q) => q.nome === nome); if (b.length) for (let j = 0; j < Math.max(a.length, b.length); j++) C.push([a[Math.min(j, a.length - 1)], b[Math.min(j, b.length - 1)]]); }
    saltos(C).forEach((h, k) => { const [de, para] = C[k]; if (h) altura.set(de, (altura.get(de) ?? new Map()).set(para, h)); });
  });
  const limpar = (f, ver) => { f.el.style.visibility = ver ? "visible" : "hidden"; f.el.style.opacity = 1; for (const q of [...f.partes, ...f.sinais]) { q.e.style.transform = ""; q.e.style.opacity = 1; } for (const l of f.letras) { l.e.style.opacity = 1; l.e.style.webkitTextStroke = l.e.style.webkitTextFillColor = ""; } };
  // escrita: primeiro o contorno de cada letra, depois o preenchimento
  const escrever = (f, p) => { const n = f.letras.length, d = 0.7 / Math.max(1, n); f.letras.forEach((l, i) => { const q = limitar((p - i * d) / 0.3); l.e.style.opacity = limitar(q * 3); if (q < 1) { l.e.style.webkitTextStroke = `${(0.022 * (1 - q * q)).toFixed(4)}em currentColor`; l.e.style.webkitTextFillColor = `color-mix(in srgb, currentColor ${Math.round(100 * limitar(q * 2 - 1))}%, transparent)`; } }); };
  const levar = (q, de, para, e, op) => { const X = mix(de.x, para.x, e), Y = mix(de.y, para.y, e) - Math.sin(Math.PI * e) * (altura.get(de)?.get(para) ?? Math.min(46, Math.abs(de.x - para.x) * 0.14)); q.e.style.transform = `translate(${X - q.x}px, ${Y - q.y}px) scale(${mix(de.h, para.h, e) / q.h})`; q.e.style.opacity = op; };
  return (t) => {
    let i = etapas.findLastIndex((s) => t >= s.em); F.forEach((f, j) => limpar(f, j === i)); if (i < 0) return; const fim = limitar((t - some) / 0.4); if (fim >= 1) return F[i].el.style.visibility = "hidden"; F[i].el.style.opacity = 1 - fim;
    const p = limitar((t - etapas[i].em) / (etapas[i].dura ?? 1)); if (p >= 1) return; if (i === 0) return escrever(F[0], p);
    const A = F[i - 1], B = F[i], e = suave((p - 0.2) / 0.6), chega = limitar((p - 0.78) / 0.22), sai = 1 - limitar(p / 0.22); // sai o velho, anda o que fica, entra o novo
    A.el.style.visibility = "visible";
    for (const l of A.letras) if (l.livre) l.e.style.opacity = sai; for (const l of B.letras) if (l.livre) l.e.style.opacity = chega;
    for (const [n, j] of pares[i]) { const a = A.sinais[n], b = B.sinais[j], igual = a.txt === b.txt; levar(b, a, b, e, igual ? 1 : e); if (igual) a.e.style.opacity = 0; else levar(a, a, b, e, 1 - e); }
    for (const nome of new Set([...A.partes, ...B.partes].map((q) => q.nome))) {
      const a = A.partes.filter((q) => q.nome === nome), b = B.partes.filter((q) => q.nome === nome);
      b.forEach((q, j) => { if (!a.length) return void (q.e.style.opacity = chega); const o = a[Math.min(j, a.length - 1)]; levar(q, o, q, e, o.txt === q.txt ? 1 : e); });
      a.forEach((q, j) => { if (!b.length) return void (q.e.style.opacity = sai); const o = b[Math.min(j, b.length - 1)]; if (j < b.length && o.txt === q.txt) q.e.style.opacity = 0; else levar(q, q, o, e, 1 - e); });
    }
  };
}
