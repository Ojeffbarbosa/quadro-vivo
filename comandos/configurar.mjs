// Instala o que falta. Só usa o próprio Node, para funcionar antes do npm install.
//   npm run configurar -- --verificar    mostra o que falta, sem instalar
//   npm run configurar                   instala o básico
//   npm run configurar -- --voz          instala também a narração
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, createReadStream, createWriteStream, existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { FERRAMENTAS, RAIZ, hyperframes, parar, pythonVoz, rodar, temComando } from "./_apoio.mjs";
const so = process.argv.includes("--verificar"), voz = process.argv.includes("--voz"), win = process.platform === "win32", faltas = [];
const REL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/";
const MODELOS = [["kokoro.onnx", REL + "kokoro-v1.0.fp16.onnx", "f3a290d384fbb27966d462905c71a46cef9e5fd00516b40df32a0b4afe77ac96"], ["vozes.bin", REL + "voices-v1.0.bin", "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d"]];
const item = (ok, nome, falta) => { console.log(`${ok ? "✓" : "✗"} ${nome}${ok ? "" : ` — ${falta}`}`); if (!ok) faltas.push(nome); return ok; };

console.log("Quadro Vivo · instalação\n");
const [ma, me] = process.versions.node.split(".").map(Number); item(ma > 22 || (ma === 22 && me >= 19), `Node ${process.versions.node}`, "precisa ser 22.19 ou mais novo: https://nodejs.org (versão LTS)");
item(temComando("ffmpeg") && temComando("ffprobe"), "ffmpeg", { win32: "instale com: winget install ffmpeg (e reabra o terminal)", darwin: "instale com: brew install ffmpeg" }[process.platform] ?? "instale com: sudo apt install ffmpeg");
if (faltas.length && !so) parar("Instale os itens acima e rode de novo. O resto eu instalo.");

const deps = join(RAIZ, "node_modules/hyperframes/package.json");
if (!existsSync(deps) && !so) { console.log("… baixando as bibliotecas do projeto"); const r = await rodar(win ? "cmd" : "npm", win ? ["/c", "npm", "ci"] : ["ci"], { mostrar: true }); if (r.codigo) parar("npm ci falhou; veja a mensagem acima."); }
const temDeps = item(existsSync(deps), "bibliotecas do projeto", "npm run configurar instala");
if (temDeps) {
  // Um Chrome comum também serve, mas é mais lento e muda de versão sozinho; por isso o projeto usa o seu próprio.
  const tem = async () => { const r = await hyperframes(["browser", "path"]); return !r.codigo && (/chrome-headless-shell[^\n]*\n?/.test(r.saida.split("\n").filter((l) => /^([A-Z]:|\/)/.test(l)).join("\n")) || !!process.env.HYPERFRAMES_BROWSER_PATH); };
  let ok = await tem();
  if (!ok && !so) { console.log("… baixando o navegador que desenha os vídeos"); await hyperframes(["browser", "ensure", "--force"], { mostrar: true }); ok = await tem(); }
  item(ok, "navegador de renderização", so ? "npm run configurar baixa" : "o download falhou; veja a mensagem acima");
}
const python = () => [["python3.12", []], ["python3.13", []], ["python3.11", []], ["python3", []], ["py", ["-3"]], ["python", []]].find(([c, a]) => spawnSync(c, [...a, "-c", "import sys,venv,ensurepip;sys.exit(not (3,11)<=sys.version_info[:2]<=(3,13))"], { stdio: "ignore" }).status === 0);
const sha = async (f) => { const h = createHash("sha256"); await pipeline(createReadStream(f), h); return h.digest("hex"); };
const pronto = () => pythonVoz() && spawnSync(pythonVoz(), ["-c", "import faster_whisper,kokoro_onnx,soundfile"], { stdio: "ignore" }).status === 0;
if (voz) {
  if (!pronto() && !so) {
    const p = python(); if (!p) parar(`Para a voz é preciso Python 3.11 a 3.13${process.platform === "linux" ? " com venv: sudo apt install python3-venv" : ": https://python.org"}.`);
    console.log("… instalando a parte de voz (algumas centenas de MB)"); mkdirSync(FERRAMENTAS, { recursive: true });
    if ((await rodar(p[0], [...p[1], "-m", "venv", "--clear", join(FERRAMENTAS, "voz")], { mostrar: true })).codigo) parar("Não consegui criar o ambiente Python.");
    if ((await rodar(pythonVoz(), ["-m", "pip", "install", "--no-cache-dir", "--disable-pip-version-check", "-q", "-r", join(RAIZ, "comandos/requisitos-voz.txt")], { mostrar: true })).codigo) parar("O pip falhou; veja a mensagem acima.");
  }
  item(pronto(), "programas de voz", "npm run configurar -- --voz instala"); mkdirSync(join(FERRAMENTAS, "modelos"), { recursive: true });
  for (const [nome, url, certo] of MODELOS) {
    const f = join(FERRAMENTAS, "modelos", nome);
    if (!existsSync(f) && !so) {
      console.log(`… baixando ${nome}`); const r = await fetch(url); if (!r.ok) parar(`Download de ${nome}: erro ${r.status}.`); await pipeline(Readable.fromWeb(r.body), createWriteStream(f + ".parcial"));
      const h = await sha(f + ".parcial"); if (h !== certo) { rmSync(f + ".parcial"); parar(`${nome} chegou diferente do esperado (${h}). Tente de novo.`); } renameSync(f + ".parcial", f);
    }
    item(existsSync(f), `modelo ${nome}`, "npm run configurar -- --voz baixa");
  }
}
if (so) { console.log(faltas.length ? `\nFalta: ${faltas.join(", ")}.` : "\nTudo pronto."); process.exit(faltas.length ? 1 : 0); }
if (faltas.length) parar(`Ainda falta: ${faltas.join(", ")}.`);
const id = "teste-instalacao", dir = join(RAIZ, "videos", id); let t; console.log("… testando com um quadro");
rmSync(dir, { recursive: true, force: true }); cpSync(join(RAIZ, "modelos/2d"), dir, { recursive: true });
try { t = await rodar(process.execPath, [join(RAIZ, "comandos/quadros.mjs"), id, "--em", "3", "--sem-voz"], { mostrar: true }); } finally { rmSync(dir, { recursive: true, force: true }); }
if (t.codigo) parar("O teste falhou; veja a mensagem acima."); console.log(`\n✓ Tudo pronto. Abra saida/${id}/horizontal/folha.jpg: deve aparecer uma figura com texto legível.`);
