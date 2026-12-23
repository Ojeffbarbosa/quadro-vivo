// Junta cena, motor e sons em saida/<id>/<formato>/, um projeto HyperFrames completo.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { RAIZ, TELAS, parar, sondar } from "./_apoio.mjs";
/** Fonte dos textos: qualquer uma do Fontsource que esteja instalada. Usa o peso mais grosso até 800. */
function fonteDoTexto(nome) {
  if (!/^[a-z0-9-]+$/.test(nome)) parar(`Fonte "${nome}": use o nome do Fontsource, como "inter" ou "open-sans".`);
  const d = join(RAIZ, "node_modules/@fontsource", nome, "files"); if (!existsSync(d)) parar(`A fonte "${nome}" não está instalada. Rode: npm install --save-exact @fontsource/${nome}`);
  const pesos = readdirSync(d).map((a) => +a.match(new RegExp(`^${nome}-latin-(\\d+)-normal\\.woff2$`))?.[1]).filter((p) => p && p <= 800);
  if (!pesos.length) parar(`A fonte "${nome}" não tem letras latinas.`); return join(d, `${nome}-latin-${Math.max(...pesos)}-normal.woff2`);
}
import { Mesa } from "../motor/som.mjs";
const { build } = await import("esbuild").catch(() => parar("O projeto ainda não foi instalado. Rode: npm run configurar"));
/** Three.js e KaTeX vão para vendor/*.min.js, nome pelo qual o verificador reconhece bibliotecas; ele vigia só o código da cena. */
const separarBibliotecas = (usadas) => ({ name: "bibliotecas", setup(b) {
  b.onResolve({ filter: /^(three|katex)$/ }, (a) => { usadas.add(a.path); return { path: a.path, namespace: "biblioteca" }; });
  b.onLoad({ filter: /.*/, namespace: "biblioteca" }, (a) => ({ contents: `module.exports = window.__biblioteca_${a.path};` }));
} });
const biblioteca = async (nome) => (await build({ stdin: { contents: `import * as b from "${nome}"; window.__biblioteca_${nome} = ${nome === "katex" ? "b.default" : "b"};`, resolveDir: RAIZ }, bundle: true, minify: true, format: "iife", write: false, target: "chrome120" })).outputFiles[0].contents;
export async function construir(v, formatos) {
  const { id, pasta, video, tempos: m, duracao, palavras, voz } = v, mod = join(RAIZ, "node_modules");
  let sons = null;
  if (existsSync(join(pasta, "sons.mjs"))) { const s = new Mesa(duracao); (await import(pathToFileURL(join(pasta, "sons.mjs")))).default(s, m); sons = s.wav(); }
  const fonte = fonteDoTexto(video.fonte), usadas = new Set(), js = await build({
    stdin: { contents: `import montar from "./cena.js"; import { iniciar } from "../../motor/palco.js"; iniciar({ ...window.__quadro, montar }).catch((e) => { console.error(e); const p = document.createElement("pre"); p.textContent = "ERRO NA CENA\\n" + e.message; p.style.cssText = "position:absolute;inset:0;margin:0;padding:80px;font:40px monospace;white-space:pre-wrap;color:#fff;background:#a00;z-index:9"; document.getElementById("root").appendChild(p); });`, resolveDir: pasta, sourcefile: "entrada.js" },
    bundle: true, minify: true, format: "iife", write: false, target: "chrome120", logLevel: "silent", plugins: [separarBibliotecas(usadas)],
  }).catch((e) => { throw new Error(`Erro no código de videos/${id}:\n${e.errors?.map((x) => `  ${x.location?.file}:${x.location?.line} ${x.text}`).join("\n") || e.message}`); });
  const libs = await Promise.all([...usadas].map(async (n) => [n, await biblioteca(n)])), fala = voz ? Math.min(duracao, (await sondar(join(pasta, "narracao.mp3"))).duracao) : 0;
  const katexCss = readFileSync(join(mod, "katex/dist/katex.min.css"), "utf8").replace(/,url\([^)]*\.(?:woff|ttf)\) format\("[a-z]+"\)/g, "").replaceAll("url(fonts/", "url(fontes/");
  return formatos.map((f) => {
    const [w, h] = TELAS[f], d = join(RAIZ, "saida", id, f); mkdirSync(join(d, "fontes"), { recursive: true });
    for (const [dir, filtro] of [["katex/dist/fonts", /\.woff2$/]]) for (const a of readdirSync(join(mod, dir))) if (filtro.test(a) && !a.includes("latin-ext")) copyFileSync(join(mod, dir, a), join(d, "fontes", a));
    copyFileSync(fonte, join(d, "fontes", "texto.woff2")); copyFileSync(join(RAIZ, "motor/estilo.css"), join(d, "estilo.css")); writeFileSync(join(d, "katex.css"), katexCss); writeFileSync(join(d, "cena.js"), js.outputFiles[0].contents);
    mkdirSync(join(d, "vendor"), { recursive: true }); for (const [n, c] of libs) writeFileSync(join(d, "vendor", `${n}.min.js`), c);
    if (sons) writeFileSync(join(d, "sons.wav"), sons); if (voz) copyFileSync(join(pasta, "narracao.mp3"), join(d, "narracao.mp3"));
    const dados = JSON.stringify({ formato: f, largura: w, altura: h, m, duracao, video, palavras }).replaceAll("<", "\\u003c");
    const audio = [voz && `<audio id="voz" src="narracao.mp3" data-start="0" data-duration="${fala.toFixed(3)}" data-track-index="10" data-volume="1"></audio>`, sons && `<audio id="sons" src="sons.wav" data-start="0" data-duration="${duracao}" data-track-index="11" data-volume="${voz ? 0.35 : 1}"></audio>`].filter(Boolean).join("\n      ");
    writeFileSync(join(d, "hyperframes.json"), JSON.stringify({ name: `${id}-${f}` }));
    writeFileSync(join(d, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${w}, height=${h}" />
    <title>${String(video.titulo).replace(/[<&]/g, "")}</title>
    <link rel="stylesheet" href="katex.css" />
    <link rel="stylesheet" href="estilo.css" />
  </head>
  <body>
    <div id="root" class="${f}${video.horizontal === "lado" ? " lado" : ""}${video.veu ? " veu" : ""}" style="width: ${w}px; height: ${h}px" data-composition-id="main" data-start="0" data-width="${w}" data-height="${h}" data-duration="${duracao}" data-no-timeline>
      <div id="fundo"></div>
      <div id="veu"></div>
      <div id="frente"></div>
      ${audio}
    </div>
    <script>window.__quadro = ${dados};</script>
    ${libs.map(([n]) => `<script src="vendor/${n}.min.js"></script>`).join("\n    ")}
    <script src="cena.js"></script>
  </body>
</html>
`);
    return { formato: f, pasta: d, largura: w, altura: h };
  });
}
