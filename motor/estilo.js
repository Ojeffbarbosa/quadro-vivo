// Aparência dos vídeos: tema pronto < estilo.json (todos os vídeos) < "estilo" no video.json (só aquele vídeo).
export const TEMAS = {
  elegante: { fundo: "#0c0e13", texto: "#f5f5f1", mesa: "#1f2937", papel: "#fcf7ec", destaque: "#ff6b52", cor1: "#ffd54a", cor2: "#4fb3f2", cor3: "#f778b4", cor4: "#6fdc9a" },
  noite: { fundo: "#10151c", texto: "#ffffff", mesa: "#155455", papel: "#fcf7ec", destaque: "#ff5a3c", cor1: "#ffad2e", cor2: "#4ab0f5", cor3: "#f7688f", cor4: "#7ddc8c" },
  lousa: { fundo: "#17392f", texto: "#fbf8ec", mesa: "#1d5a45", papel: "#fcf7ec", destaque: "#ff8a70", cor1: "#ffd166", cor2: "#8fd3ff", cor3: "#ffa3b8", cor4: "#b8e986" },
  azul: { fundo: "#0d2748", texto: "#ffffff", mesa: "#1c4b80", papel: "#f7fafc", destaque: "#ff7a59", cor1: "#ffc145", cor2: "#6fd0ff", cor3: "#ff8fb1", cor4: "#8ce99a" },
  papel: { fundo: "#f8f3e6", texto: "#22252e", mesa: "#cdbf9f", papel: "#fffdf7", destaque: "#c62f14", cor1: "#b45f06", cor2: "#1467b3", cor3: "#b8245a", cor4: "#2b7a3d" },
  branco: { fundo: "#ffffff", texto: "#14181f", mesa: "#b9c8d8", papel: "#fffdf7", destaque: "#d02c12", cor1: "#b85c00", cor2: "#0b64c0", cor3: "#c01d5c", cor4: "#1e7d3c" },
};
const canais = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const misturar = (a, b, p) => { const x = canais(a), y = canais(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, "0")).join(""); };
export const luz = (h) => { const [r, g, b] = canais(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Contraste da norma WCAG, de 1 (iguais) a 21 (preto no branco). */
export const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** Letra escura ou clara: a que se lê melhor em cima da cor dada. */
export const letraSobre = (cor) => (contraste(cor, "#1d1410") >= contraste(cor, "#ffffff") ? "#1d1410" : "#ffffff");

export function resolverEstilo(geral = {}, video = {}) {
  const proprio = video.estilo ?? {}, tema = proprio.tema ?? geral.tema ?? "elegante", avisos = [];
  if (!TEMAS[tema]) throw new Error(`Tema "${tema}" não existe. Temas: ${Object.keys(TEMAS).join(", ")}.`);
  // um vídeo que escolhe outro tema não herda as cores avulsas do estilo geral
  const c = { ...TEMAS[tema], ...(proprio.tema && proprio.tema !== geral.tema ? {} : geral.cores), ...proprio.cores };
  for (const k in c) {
    if (!(k in TEMAS.elegante)) throw new Error(`Cor "${k}" desconhecida no estilo. Use: ${Object.keys(TEMAS.elegante).join(", ")}.`);
    if (/^#[0-9a-f]{3}$/i.test(c[k])) c[k] = "#" + [...c[k].slice(1)].map((x) => x + x).join("");
    if (!/^#[0-9a-f]{6}$/i.test(c[k])) throw new Error(`Cor "${k}": escreva como #1a2b3c (veio "${c[k]}").`);
  }
  const claro = luz(c.texto) < luz(c.fundo), ponta = claro ? "#ffffff" : "#000000", chao = video.veu ? c.mesa : c.fundo;
  c.horizonte = misturar(c.mesa, ponta, 0.5); c.veu = misturar(chao, ponta, 0.85); const atras = video.veu ? c.veu : c.fundo;
  if (contraste(c.texto, atras) < 4.5) avisos.push(`o texto (${c.texto}) quase não aparece sobre ${atras}: afaste as duas cores.`);
  const cs = ["cor1", "cor2", "cor3", "cor4"];
  for (const k of [...cs, "destaque"]) if (contraste(c[k], atras) < 3) avisos.push(`${k} (${c[k]}) tem pouco contraste com o fundo ${atras}.`);
  cs.forEach((a, i) => cs.slice(i + 1).forEach((b) => { const x = canais(c[a]), y = canais(c[b]); if (Math.hypot(...x.map((v, j) => v - y[j])) < 60) avisos.push(`${a} e ${b} são quase iguais; os alunos podem confundir.`); }));
  // nomes próprios do vídeo: "cores": { "alfa": "cor1" }
  for (const [k, v] of Object.entries(video.cores ?? {})) c[k] = c[v] ?? v;
  // o KaTeX aceita a cor sem "#"; com ele, "#14…" seria lido como parâmetro 1 do atalho
  const macros = Object.fromEntries(Object.entries(video.macros ?? {}).map(([k, v]) => [k, v.replace(/@(\w+)/g, (_, n) => { if (!c[n]) throw new Error(`Atalho ${k}: a cor @${n} não existe.`); return c[n].replace("#", ""); })]));
  const tamanhoTexto = proprio.tamanhoTexto ?? geral.tamanhoTexto ?? 1; if (!(tamanhoTexto >= 0.8 && tamanhoTexto <= 1.25)) throw new Error("tamanhoTexto vai de 0.8 a 1.25.");
  return { cores: c, macros, avisos, fonte: proprio.fonte ?? geral.fonte ?? "inter", tamanhoTexto, assinatura: proprio.assinatura ?? geral.assinatura ?? "" };
}
