import katex from "katex";
import { passo } from "./tempo.js";
/** Texto comum com trechos $...$ em KaTeX. Cada palavra vira um elemento, para entrar no seu tempo. */
export function partes(texto, macros = {}) {
  return texto.split(/(\$[^$]+\$)/).flatMap((p) => p.startsWith("$") ? [formula(p.slice(1, -1), macros)] : p.split(/\s+/).filter(Boolean).map(escapar))
    // pontuação logo depois de fórmula fica grudada nela
    .reduce((l, x) => (/^[.,;:!?)]+$/.test(x) && l.length ? [...l.slice(0, -1), l.at(-1) + x] : [...l, x]), []);
}
export const formula = (tex, macros = {}) => katex.renderToString(tex, { output: "html", throwOnError: true, strict: false, trust: (c) => c.command === "\\htmlClass", macros: { "\\k": "\\htmlClass{parte k-#1}{#2}", ...macros } });
const escapar = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

/** Se o texto quebra, estreita o bloco sem criar linha nova: evita uma palavra sozinha embaixo. */
function equilibrar(e) {
  const linhas = () => new Set([...e.children].map((w) => Math.round((w.offsetTop + w.offsetHeight / 2) / 20))).size, n = linhas(); if (n < 2) return;
  e.style.boxSizing = "border-box"; let p = 0; while (p < e.offsetWidth / 4) { e.style.paddingInline = `${p + 10}px`; if (linhas() > n) break; p += 10; } e.style.paddingInline = `${p}px`;
}
/** Monta os textos do video.json e devolve a função que os atualiza. */
export function montarTextos(raiz, textos, m, duracao, macros) {
  const itens = textos.map((x) => {
    for (const k of [x.de, x.ate]) if (k && !(k in m)) throw new Error(`Texto "${x.texto}": o marco "${k}" não existe.`);
    const e = document.createElement("p"); e.className = `texto ${x.lugar ?? "topo"} ${x.estilo ?? ""}`;
    e.innerHTML = partes(x.texto, macros).map((p) => `<span class="pal">${p}</span>`).join(""); raiz.appendChild(e); equilibrar(e);
    return { e, de: m[x.de] + (x.atraso ?? 0), ate: x.ate ? m[x.ate] : Infinity, primeiro: m[x.de] + (x.atraso ?? 0) <= 0 };
  });
  return (t) => itens.forEach(({ e, de, ate, primeiro }) => {
    const sai = ate === Infinity ? 0 : passo(t, ate - 0.3, 0.3); // sai antes de o próximo entrar
    e.style.opacity = t >= de ? 1 - sai : 0;
    [...e.children].forEach((w, j) => { const p = primeiro ? 1 : passo(t, de + j * 0.06, 0.4); w.style.opacity = p; w.style.transform = `translateY(${(1 - p) * 30}px)`; });
  });
}

/** Legenda da narração, em blocos curtos. Só aparece com "legenda": true no video.json. */
export function montarLegenda(raiz, palavras) {
  const blocos = []; let b = [];
  palavras.forEach((w, i) => { b.push(w); const n = b.map((x) => x.p).join(" ").length; if (/[.!?:;]$/.test(w.p) || n > 26 || i === palavras.length - 1) { blocos.push(b); b = []; } });
  const e = document.createElement("p"); e.className = "legenda"; e.dataset.layoutAllowCaptionZone = ""; raiz.appendChild(e);
  return (t) => { const k = blocos.findIndex((x, i) => t >= x[0].i - 0.05 && t < Math.min(blocos[i + 1]?.[0].i ?? Infinity, x.at(-1).f + 0.6)); e.textContent = k < 0 ? "" : blocos[k].map((x) => x.p).join(" "); };
}
