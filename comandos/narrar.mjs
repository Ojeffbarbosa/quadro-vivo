// Coloca voz no vídeo e sincroniza a cena com ela.
//   npm run narrar -- <id> --voz feminina|masculina|masculina2     voz local, grátis
//   npm run narrar -- <id> --audio gravacao.mp3                    sua gravação ou áudio de outro serviço
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { FERRAMENTAS, RAIZ, argumentos, lerVideo, parar, pythonVoz, rodar } from "./_apoio.mjs";
const VOZES = { feminina: "pf_dora", masculina: "pm_alex", masculina2: "pm_santa" };
const { pos: [id], op } = argumentos(["voz", "audio", "velocidade", "modelo"]), { pasta } = lerVideo(id, { semVoz: true }), texto = join(pasta, "narracao.txt");
if (!existsSync(texto)) parar(`Escreva antes o texto falado em videos/${id}/narracao.txt.`);
const cru = readFileSync(texto, "utf8"); if (/[$\\=°+^\d]/.test(cru)) parar('narracao.txt tem símbolo ou algarismo. Escreva como se fala: "cento e oitenta graus", "xis ao quadrado".');
if (!op.voz === !op.audio) parar("Escolha uma opção: --voz feminina (ou masculina, masculina2) ou --audio arquivo.");
const py = pythonVoz(); if (!py) parar("A parte de voz ainda não foi instalada. Rode: npm run configurar -- --voz");
const tmp = join(RAIZ, "saida", id); mkdirSync(tmp, { recursive: true }); let bruto;
if (op.audio) { bruto = resolve(op.audio); if (!existsSync(bruto)) parar(`Não achei o áudio ${bruto}.`); }
else {
  if (!VOZES[op.voz]) parar(`--voz aceita: ${Object.keys(VOZES).join(", ")}.`); bruto = join(tmp, "voz.wav"); const md = join(FERRAMENTAS, "modelos");
  const r = await rodar(py, [join(RAIZ, "comandos/voz.py"), "falar", texto, bruto, "--voz", VOZES[op.voz], "--modelo", join(md, "kokoro.onnx"), "--vozes", join(md, "vozes.bin"), ...(op.velocidade ? ["--velocidade", op.velocidade] : [])]);
  if (r.codigo) parar(`A voz falhou:\n${r.saida.slice(-1500)}`); console.log(`✓ voz ${op.voz} gerada`);
}
// tira o silêncio do começo, deixa 0,25 s de respiro e iguala o volume
const mp3 = join(tmp, "narracao.mp3"), json = join(tmp, "palavras.json"), f = await rodar("ffmpeg", ["-v", "error", "-y", "-i", bruto, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,adelay=250:all=1,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "128k", mp3]);
if (f.codigo) parar(`Não consegui tratar o áudio:\n${f.saida}`);
const r = await rodar(py, [join(RAIZ, "comandos/voz.py"), "alinhar", texto, mp3, json, "--modelo", op.modelo ?? "small"]); if (r.codigo) parar(`A sincronia falhou:\n${r.saida.slice(-1500)}`);
// só troca a voz do vídeo quando áudio e tempos estão prontos
copyFileSync(mp3, join(pasta, "narracao.mp3")); copyFileSync(json, join(pasta, "palavras.json"));
const { casou, puladas, ouvido } = JSON.parse(r.saida.trim().split("\n").at(-1)); console.log(`${casou >= 0.85 ? "✓" : "⚠"} ${Math.round(casou * 100)}% das palavras reconhecidas`);
if (casou < 0.85) console.log(`  O áudio parece diferente do narracao.txt. Foi ouvido: ${ouvido}`);
for (const p of puladas) console.log(`⚠ não ouvi este trecho, e o tempo dele é só estimado: "${p}". Confira a sincronia aí ou gere a voz de novo.`);
const v = lerVideo(id); console.log(`✓ cena sincronizada: ${v.duracao} s\n  ` + Object.entries(v.tempos).map(([k, t]) => `${k} ${t}`).join(" · ")); for (const a of v.avisos) console.log(`⚠ ${a}`);
