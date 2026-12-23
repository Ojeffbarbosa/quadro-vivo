import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolverEstilo } from "../motor/estilo.js";
import { resolverMarcos } from "../motor/marcos.js";
export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
export const TELAS = { vertical: [1080, 1920], horizontal: [1920, 1080] };
export const FERRAMENTAS = join(RAIZ, ".ferramentas");
export const parar = (msg) => { console.error(`\n✗ ${msg}`); process.exit(1); };
process.on("uncaughtException", (e) => parar(e.message)); process.on("unhandledRejection", (e) => parar(e?.message ?? e));

/** Separa posições e opções: --chave valor, --chave=valor ou --chave. */
export function argumentos(comValor = []) {
  const pos = [], op = {}, a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith("--")) { pos.push(a[i]); continue; }
    const [k, v] = a[i].slice(2).split(/=(.*)/s); op[k] = v ?? (comValor.includes(k) ? a[++i] : true);
    if (comValor.includes(k) && op[k] === undefined) parar(`Falta o valor de --${k}.`);
  }
  return { pos, op };
}
export const listarVideos = () => readdirSync(join(RAIZ, "videos"), { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(RAIZ, "videos", d.name, "video.json"))).map((d) => d.name);
export function lerVideo(id, { semVoz = false } = {}) {
  if (!id) parar(`Diga qual vídeo. Existem: ${listarVideos().join(", ")}`);
  if (!/^[a-z0-9-]+$/.test(id)) parar("O nome do vídeo usa só letras minúsculas sem acento, números e hífen.");
  const pasta = join(RAIZ, "videos", id), json = (f) => { try { return JSON.parse(readFileSync(join(pasta, f), "utf8")); } catch (e) { throw new Error(`videos/${id}/${f}: ${e.message}`); } };
  if (!existsSync(join(pasta, "video.json"))) parar(`Não existe videos/${id}/video.json. Existem: ${listarVideos().join(", ")}`);
  const video = json("video.json"), voz = !semVoz && existsSync(join(pasta, "palavras.json")) && existsSync(join(pasta, "narracao.mp3")), palavras = voz ? json("palavras.json") : null;
  let geral = {}; if (existsSync(join(RAIZ, "estilo.json"))) try { geral = JSON.parse(readFileSync(join(RAIZ, "estilo.json"), "utf8")); } catch (e) { throw new Error(`estilo.json: ${e.message}`); }
  const { avisos, ...estilo } = resolverEstilo(geral, video), r = resolverMarcos(video.marcos, palavras, video.final);
  return { id, pasta, video: { ...video, ...estilo }, voz, palavras, ...r, avisos: [...r.avisos, ...avisos] };
}
/** Sem --formato sai só o horizontal, para usar em aula. */
export function formatosPedidos(op) {
  if (op.formato === "ambos") return ["horizontal", "vertical"];
  const f = op.formato ?? "horizontal"; if (!TELAS[f]) parar('--formato aceita "horizontal", "vertical" ou "ambos".'); return [f];
}
/** Pasta numerada de cada vídeo: "pitagoras-papel" vira entregas/003. pitagoras papel. Reaproveita a que já houver. */
export function pastaDeEntrega(id, base = join(RAIZ, "entregas")) {
  mkdirSync(base, { recursive: true }); const nome = id.replaceAll("-", " "), pastas = readdirSync(base).map((p) => p.match(/^(\d+)\. (.+)$/)).filter(Boolean);
  const pasta = join(base, pastas.find((p) => p[2] === nome)?.[0] ?? `${String(Math.max(0, ...pastas.map((p) => +p[1])) + 1).padStart(3, "0")}. ${nome}`);
  mkdirSync(pasta, { recursive: true }); return pasta;
}
/** Ambiente do HyperFrames: sem telemetria e com o navegador numa pasta só do usuário. */
export function ambiente() {
  const c = process.env.HYPERFRAMES_CACHE_DIR || join(homedir(), ".quadro-vivo", "navegador"); mkdirSync(c, { recursive: true, mode: 0o700 });
  return { ...process.env, HYPERFRAMES_CACHE_DIR: c, DO_NOT_TRACK: "1", HYPERFRAMES_NO_TELEMETRY: "1", HYPERFRAMES_SKIP_SKILLS: "1", HF_HOME: join(FERRAMENTAS, "modelos", "hf"), HF_HUB_DISABLE_TELEMETRY: "1", PYTHONUTF8: "1" };
}
export function rodar(cmd, args, { cwd = RAIZ, mostrar = false } = {}) {
  return new Promise((ok, erro) => {
    const p = spawn(cmd, args, { cwd, env: ambiente(), stdio: mostrar ? "inherit" : ["ignore", "pipe", "pipe"] }); let s = "";
    p.stdout?.on("data", (d) => (s += d)); p.stderr?.on("data", (d) => (s += d));
    p.on("error", (e) => erro(new Error(`Não consegui abrir "${cmd}": ${e.message}. Rode: npm run configurar`)));
    p.on("close", (codigo) => ok({ codigo, saida: s }));
  });
}
export const hyperframes = (args, o) => {
  const bin = join(RAIZ, "node_modules", "hyperframes", "bin", "hyperframes.mjs");
  if (!existsSync(bin)) parar("O projeto ainda não foi instalado. Rode: npm run configurar");
  return rodar(process.execPath, [bin, ...args], o);
};
export const temComando = (c, a = ["-version"]) => spawnSync(c, a, { stdio: "ignore" }).status === 0;
export const pythonVoz = () => [join(FERRAMENTAS, "voz", "bin", "python"), join(FERRAMENTAS, "voz", "Scripts", "python.exe")].find(existsSync);
export async function sondar(arquivo) {
  const r = await rodar("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", arquivo]);
  if (r.codigo) throw new Error(`ffprobe não leu ${arquivo}: ${r.saida}`); const j = JSON.parse(r.saida), v = j.streams.find((x) => x.codec_type === "video");
  return { duracao: +j.format.duration, largura: v?.width, altura: v?.height, som: j.streams.some((x) => x.codec_type === "audio") };
}
