// Confere, renderiza e audita: npm run exportar -- <id> [--formato vertical|ambos] [--rascunho] [--sem-voz]
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { cpus, totalmem } from "node:os";
import { join, relative } from "node:path";
import { RAIZ, argumentos, formatosPedidos, hyperframes, lerVideo, parar, pastaDeEntrega, rodar, sondar } from "./_apoio.mjs";
import { andamento } from "./_andamento.mjs";
import { conferir } from "./conferir.mjs";
import { construir } from "./construir.mjs";
const { pos, op } = argumentos(["formato"]), v = lerVideo(pos[0], { semVoz: op["sem-voz"] }), falhas = [];
// O vídeo final só sai com o "ok" do professor em cada etapa; o rascunho sai sempre, para ele poder ver.
if (!op.rascunho && !v.video.exemplo) { const f = andamento(v.pasta).filter((a) => a.situacao !== "aprovada"); if (f.length) parar(`O professor ainda precisa aprovar:\n${f.map((a) => `  ${a.etapa}: ${a.nome}${a.situacao === "mudou" ? " (mudou depois de aprovada)" : ""}`).join("\n")}\nMostre a ele e registre com: npm run aprovar -- ${v.id} ${f[0].etapa}\nPara ver o movimento antes disso, use --rascunho.`); }
await conferir(v); const saidas = await construir(v, formatosPedidos(op)); const destino = op.rascunho ? join(pastaDeEntrega(v.id), "rascunhos") : pastaDeEntrega(v.id); mkdirSync(destino, { recursive: true });
const meios = v.video.marcos.map((x, i) => ((v.tempos[x.nome] + (v.tempos[v.video.marcos[i + 1]?.nome] ?? v.duracao)) / 2).toFixed(2)).join(",");
async function exportar(s) {
  const c = await hyperframes(["check", "--at", meios, "--json"], { cwd: s.pasta }); let r;
  try { r = JSON.parse(c.saida.slice(c.saida.indexOf("{"), c.saida.lastIndexOf("}") + 1)); } catch { falhas.push(`${s.formato}: o verificador não respondeu.\n${c.saida.slice(-800)}`); return; }
  const achados = []; (function ler(o) { if (Array.isArray(o)) o.forEach(ler); else if (o && typeof o === "object") { if (o.code && o.message) achados.push(o); else Object.values(o).forEach(ler); } })(r);
  const mostrar = (n, sinal) => {
    const grupos = new Map(); for (const a of achados) if (a.severity === n) grupos.set(a.code, (grupos.get(a.code) ?? new Map()).set(String(a.message).slice(0, 90), a));
    // até 2 exemplos de cada tipo: um número que muda na tela geraria dezenas de linhas iguais
    for (const [codigo, g] of grupos) { [...g.values()].slice(0, 2).forEach((a) => console.log(`${sinal} ${s.formato} ${a.time != null ? `${a.time} s ` : ""}${codigo}: ${String(a.message).slice(0, 180)}`)); if (g.size > 2) console.log(`  … e mais ${g.size - 2} do mesmo tipo`); }
  };
  mostrar("error", "✗"); mostrar("warning", "⚠");
  if (!r.ok) { falhas.push(`${s.formato}: o verificador encontrou erros; corrija a cena antes de exportar.`); return; }
  const nome = `${v.id}-${s.formato}${op["sem-voz"] ? "-sem-voz" : ""}.mp4`, arq = join(destino, nome);
  const x = await hyperframes(["render", "--quality", op.rascunho ? "draft" : "high", ...(cpus().length >= 8 ? ["--workers", "2"] : []), "--output", arq], { cwd: s.pasta });
  if (x.codigo) { falhas.push(`${s.formato}: a renderização falhou.\n${x.saida.slice(-1500)}`); return; }
  const a = await sondar(arq), querSom = v.voz || readFileSync(join(s.pasta, "index.html"), "utf8").includes("<audio");
  if (a.largura !== s.largura || a.altura !== s.altura) falhas.push(`${nome}: saiu ${a.largura}×${a.altura}.`);
  if (Math.abs(a.duracao - v.duracao) > 0.15) falhas.push(`${nome}: dura ${a.duracao} s, esperado ${v.duracao} s.`);
  if (querSom) { const w = await rodar("ffmpeg", ["-hide_banner", "-i", arq, "-af", "volumedetect", "-vn", "-f", "null", "-"]), p = +(w.saida.match(/max_volume: (-?[\d.]+)/)?.[1] ?? -99); if (!a.som || p < -40) falhas.push(`${nome}: o som não saiu.`); else if (p > -0.1) console.log(`⚠ ${nome}: o som encosta no limite (${p} dB).`); }
  console.log(`✓ ${relative(RAIZ, arq)} · ${a.largura}×${a.altura} · ${a.duracao.toFixed(1)} s · ${v.voz ? "com narração" : a.som ? "só efeitos" : "mudo"}`);
}
// dois ao mesmo tempo só em computador folgado
if (cpus().length >= 8 && totalmem() > 12e9) await Promise.all(saidas.map(exportar)); else for (const s of saidas) await exportar(s);
if (!op.rascunho) for (const f of ["aula.md", "fontes.md"]) if (existsSync(join(v.pasta, f))) copyFileSync(join(v.pasta, f), join(destino, f));
if (falhas.length) parar(falhas.join("\n✗ "));
