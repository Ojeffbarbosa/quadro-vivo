// Roda o contas.mjs de um vídeo (ou de todos) e confere os marcos.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { argumentos, lerVideo, listarVideos, parar, rodar } from "./_apoio.mjs";
// O texto com marcações de emoção tem de ter as mesmas palavras do texto falado, senão a sincronia erra.
export function vozesDiferem(falado, marcado) {
  const p = (s) => s.replace(/\[[^\]]*\]/g, " ").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [], a = p(falado), b = p(marcado), i = a.findIndex((x, k) => x !== b[k]);
  return i < 0 && a.length === b.length ? null : { falado: a.slice(i < 0 ? a.length : i).slice(0, 4).join(" ") || "(fim)", marcado: b.slice(i < 0 ? a.length : i).slice(0, 4).join(" ") || "(fim)" };
}
export async function conferir(v) {
  if (!existsSync(join(v.pasta, "contas.mjs"))) parar(`Falta videos/${v.id}/contas.mjs. Toda afirmação do vídeo precisa ser conferida em código.`);
  const r = await rodar(process.execPath, [join(v.pasta, "contas.mjs")]);
  if (r.codigo) { const linha = r.saida.match(/contas\.mjs:(\d+)/)?.[1]; parar(`As contas de ${v.id} não passaram${linha ? ` (contas.mjs, linha ${linha})` : ""}:\n  ${r.saida.match(/^\w*Error.*$/m)?.[0] ?? r.saida.trim()}`); } console.log(`✓ contas: ${r.saida.trim() || "ok"}`);
  const [f, m] = ["narracao.txt", "narracao-marcada.txt"].map((n) => join(v.pasta, n));
  if (existsSync(f) && existsSync(m)) { const d = vozesDiferem(readFileSync(f, "utf8"), readFileSync(m, "utf8")); if (d) console.log(`⚠ narracao-marcada.txt tem palavras diferentes de narracao.txt: "${d.marcado}" onde deveria estar "${d.falado}"`); }
  for (const a of v.avisos) console.log(`⚠ ${a}`);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { pos, op } = argumentos();
  for (const id of pos.length ? pos : listarVideos()) { const v = lerVideo(id, { semVoz: op["sem-voz"] }); console.log(`\n${id} · ${v.duracao} s · ${v.voz ? "com narração" : "sem narração"}`); console.log("  " + Object.entries(v.tempos).map(([k, t]) => `${k} ${t}`).join(" · ")); await conferir(v); }
}
