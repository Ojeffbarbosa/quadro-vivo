// Fotografa a cena: npm run quadros -- <id> [--em 1,2.5] [--formato vertical|ambos] [--sem-voz]
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { RAIZ, argumentos, formatosPedidos, hyperframes, lerVideo, parar, rodar } from "./_apoio.mjs";
import { construir } from "./construir.mjs";
/** Início, meio e fim de cada marco: é nas transições que os defeitos aparecem. */
export function instantes(v) {
  const t = v.video.marcos.flatMap((x, i) => { const a = v.tempos[x.nome], b = v.tempos[v.video.marcos[i + 1]?.nome] ?? v.duracao; return [a + (b - a) * 0.35, a + (b - a) * 0.85]; });
  return [0, ...t, v.duracao - 0.1].map((x) => Math.round(x * 100) / 100);
}
export async function fotografar(v, saidas, em) {
  return Promise.all(saidas.map(async (s) => {
    const d = join(s.pasta, "quadros"); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true });
    const r = await hyperframes(["snapshot", "--at", em.join(","), "--no-end", "--keep", "--output", d], { cwd: s.pasta }), fs = readdirSync(d).filter((f) => f.endsWith(".png"));
    if (r.codigo || !fs.length) parar(`Não consegui fotografar ${v.id} (${s.formato}):\n${r.saida.slice(-1500)}`);
    const nomes = em.map((t) => `at-${t}s.png`).filter((n) => fs.includes(n)), folha = join(s.pasta, "folha.jpg"), vert = s.formato === "vertical", col = Math.min(nomes.length, vert ? 6 : 4), larg = vert ? 320 : 480, alt = vert ? 569 : 270;
    const ent = nomes.flatMap((n) => ["-i", join(d, n)]), fil = nomes.map((_, i) => `[${i}:v]scale=${larg}:${alt},setsar=1[q${i}]`).join(";"), lay = nomes.map((_, i) => `${(i % col) * (larg + 8)}_${Math.floor(i / col) * (alt + 8)}`).join("|");
    const g = nomes.length > 1 ? `${fil};${nomes.map((_, i) => `[q${i}]`).join("")}xstack=inputs=${nomes.length}:layout=${lay}:fill=gray` : `[0:v]scale=${larg}:${alt}`;
    const x = await rodar("ffmpeg", ["-v", "error", "-y", ...ent, "-filter_complex", g, "-frames:v", "1", "-q:v", "3", folha]); if (x.codigo) parar(`Falha ao montar a folha:\n${x.saida}`);
    console.log(`✓ ${s.formato}: ${relative(RAIZ, folha)}  (instantes: ${em.join(", ")}; tamanho real em ${relative(RAIZ, d)}/)`); return folha;
  }));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { pos, op } = argumentos(["em", "formato"]), v = lerVideo(pos[0], { semVoz: op["sem-voz"] }), em = op.em ? op.em.split(",").map(Number) : instantes(v);
  if (em.some((t) => !(t >= 0 && t <= v.duracao))) parar(`--em aceita segundos entre 0 e ${v.duracao}.`);
  await fotografar(v, await construir(v, formatosPedidos(op)), em);
}
