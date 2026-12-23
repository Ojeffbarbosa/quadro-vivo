// As quatro aprovações do professor. Cada uma guarda a marca do que foi aprovado:
// se o arquivo mudar depois, a aprovação vence e precisa ser pedida de novo.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const ler = (d, f) => (existsSync(join(d, f)) ? readFileSync(join(d, f), "utf8").replaceAll("\r\n", "\n").trim() : "");
const textos = (d) => { const v = JSON.parse(ler(d, "video.json") || "{}"); return JSON.stringify([v.titulo, (v.textos ?? []).map((x) => x.texto), ler(d, "narracao.txt")]); };
export const ETAPAS = {
  aula: { nome: "aula e fontes", de: (d) => ler(d, "aula.md") + ler(d, "fontes.md"), arquivos: ["aula.md", "fontes.md"] },
  texto: { nome: "textos da tela e da fala", de: textos, arquivos: ["video.json"] },
  cenas: { nome: "cenas", de: (d) => ler(d, "cenas.md"), arquivos: ["cenas.md"] },
  quadros: { nome: "quadros da animação", de: (d) => ["cena.js", "figura.js", "video.json", "palavras.json"].map((f) => ler(d, f)).join("\0"), arquivos: ["cena.js"] },
};
const marca = (e, d) => createHash("sha256").update(ETAPAS[e].de(d)).digest("hex").slice(0, 16);
export function andamento(d) {
  const g = JSON.parse(ler(d, "andamento.json") || "{}");
  return Object.keys(ETAPAS).map((e) => ({ etapa: e, nome: ETAPAS[e].nome, ...g[e], situacao: !g[e] ? "falta" : g[e].marca === marca(e, d) ? "aprovada" : "mudou" }));
}
/** Fontes de fontes.md: cada uma é um título "## …" com uma linha "- Aberta:". */
export function fontes(d) {
  return ler(d, "fontes.md").split(/^## /m).slice(1).map((b) => ({ nome: b.split("\n")[0].trim(), aberta: /^- Aberta: *sim\b/im.test(b) }));
}
export function aprovar(d, etapa, { nota = "", dispensada = false, hoje = new Date().toLocaleDateString("sv-SE") } = {}) {
  if (!ETAPAS[etapa]) throw new Error(`Etapa "${etapa}" não existe. Use: ${Object.keys(ETAPAS).join(", ")}.`);
  for (const a of andamento(d)) { if (a.etapa === etapa) break; if (a.situacao !== "aprovada") throw new Error(`Antes de "${etapa}" vem "${a.etapa}" (${a.nome}), que ${a.situacao === "mudou" ? "mudou depois de aprovada" : "ainda não foi aprovada"}.`); }
  for (const f of ETAPAS[etapa].arquivos) { const t = ler(d, f); if (!t) throw new Error(`Falta ${f}.`); if (/PREENCHER/.test(t)) throw new Error(`${f} ainda tem partes por preencher.`); }
  if (etapa === "aula" && !fontes(d).length) throw new Error("fontes.md não tem nenhuma fonte.");
  const g = JSON.parse(ler(d, "andamento.json") || "{}"); g[etapa] = { em: hoje, ...(dispensada && { dispensada: true }), ...(nota && { nota }), marca: marca(etapa, d) };
  writeFileSync(join(d, "andamento.json"), JSON.stringify(g, null, 2) + "\n"); return andamento(d);
}
