{
// Endereço do repositório: descoberto sozinho no GitHub Pages. Para outro domínio, escreva-o aqui.
let REPO = "";
const dono = location.hostname.match(/^(.+)\.github\.io$/), pasta = location.pathname.split("/")[1];
if (!REPO && dono && pasta) REPO = `https://github.com/${dono[1]}/${pasta}`;
if (REPO) for (const a of document.querySelectorAll("[data-repo]")) { a.href = REPO; a.hidden = false; }
if (REPO) document.getElementById("end").textContent = REPO;
document.getElementById("copiar").addEventListener("click", async (e) => {
  const b = e.currentTarget, m = document.getElementById("msg");
  try { await navigator.clipboard.writeText(m.textContent); b.textContent = "Copiado"; }
  catch { getSelection().selectAllChildren(m); b.textContent = "Selecionado"; }
  setTimeout(() => { b.textContent = "Copiar"; }, 1600);
});

// Trechos da folha: início no vídeo (s), nome e retângulo na foto de 1280 x 852 (x, y, largura, altura).
const trechos = [
  [12.08, "Retângulo de lados a e b", 72, 58, 430, 300], [15, "Área ab", 818, 104, 240, 88],
  [24.58, "Perímetro, a + b = 50", 92, 400, 392, 158], [33.33, "Pitágoras", 14, 598, 424, 196],
  [44.17, "Quadrado da soma", 572, 280, 566, 76], [62.08, "Substituição", 616, 354, 520, 58],
  [69.58, "Conta com 2500", 664, 404, 436, 58], [72.92, "Isolar 2ab", 742, 444, 456, 76],
  [82.5, "Resultado", 762, 505, 512, 157], [89.58, "Alternativa C", 670, 638, 116, 142]];
const obm = document.getElementById("obm"), folha = document.getElementById("folha");
const botoes = trechos.map(([t, nome, x, y, w, h]) => {
  const b = document.createElement("button");
  b.type = "button"; b.ariaLabel = `Ver no vídeo: ${nome}`;
  b.style.cssText = `left:${x / 12.8}%;top:${y / 8.52}%;width:${w / 12.8}%;height:${h / 8.52}%`;
  b.addEventListener("click", () => { obm.currentTime = t + 0.05; obm.play().catch(() => {}); });
  folha.append(b); return b;
});
const acender = () => { const i = trechos.findLastIndex(([t]) => obm.currentTime >= t); botoes.forEach((b, k) => b.classList.toggle("on", k === i && !obm.ended)); };
for (const e of ["timeupdate", "seeking", "ended"]) obm.addEventListener(e, acender);
document.getElementById("som").addEventListener("click", () => { obm.muted = false; obm.currentTime = 0; obm.play(); });
if (matchMedia("(prefers-reduced-motion: reduce)").matches) { obm.autoplay = false; obm.pause(); }

const videos = [
  { id: "euler", curto: "Euler", titulo: "Euler, a luz que não se apagou", dura: "3 min 11 s",
    texto: "A vida de Euler contada a partir da perda da visão. O retrato vai escurecendo enquanto as descobertas dele aparecem. As fórmulas são só citadas.",
    fontes: [["Wikipédia, Leonhard Euler (CC BY-SA)", "https://pt.wikipedia.org/wiki/Leonhard_Euler"], ["MacTutor, Leonhard Euler", "https://mathshistory.st-andrews.ac.uk/Biographies/Euler/"], ["Retrato de J. E. Handmann, 1753", "https://commons.wikimedia.org/wiki/File:Leonhard_Euler.jpg"]] },
  { id: "solidos-de-platao", curto: "Sólidos de Platão", titulo: "Os cinco sólidos de Platão", dura: "1 min 06 s",
    texto: "Junte triângulos, quadrados ou pentágonos em volta de um vértice e dobre até fechar. A prova de que só existem cinco está em Euclides e ficou fora do vídeo.",
    fontes: [["Euclides, Os Elementos, XIII, 18", "http://aleph0.clarku.edu/~djoyce/elements/bookXIII/propXIII18.html"], ["Reis, Os Poliedros de Platão", "https://ri.ufs.br/bitstream/riufs/6485/1/EDVALDO_ARAUJO_REIS.pdf"], ["Nóbrega, dissertação de 2024", "https://repositorio.ufpb.br/jspui/bitstream/123456789/32928/1/RammonRodriguesDaNobrega_Dissert.pdf"], ["MathWorld, Platonic Solid", "https://mathworld.wolfram.com/PlatonicSolid.html"]] },
  { id: "viviani", curto: "Teorema de Viviani", titulo: "Teorema de Viviani", dura: "59 s",
    texto: "Escolha qualquer ponto dentro de um triângulo equilátero. A soma das distâncias dele aos três lados é sempre a altura do triângulo, e o vídeo demonstra isso com áreas.",
    fontes: [["Abboud, On Viviani’s Theorem (2009)", "https://arxiv.org/abs/0903.0753"], ["Abboud, Loci of Points (2017)", "https://arxiv.org/abs/1701.07339"], ["Borwein, Um problema de Viviani", "https://pbc.uem.br/kit/topicos-especiais/viviani.pdf"]] },
  { id: "formula-resolutiva", curto: "Fórmula resolutiva", titulo: "A fórmula resolutiva", dura: "1 min 33 s, sem voz",
    texto: "Um retângulo é cortado ao meio, falta um canto, e completar esse canto leva à fórmula. A figura só serve para x e b/a positivos. Nos outros casos, quem garante é a álgebra.",
    fontes: [["OpenStax, Elementary Algebra, 10.3", "https://openstax.org/books/elementary-algebra/pages/10-3-solve-quadratic-equations-using-the-quadratic-formula"], ["Coutinho, dissertação de 2016", "https://www.bdtd.uerj.br:8443/bitstream/1/4823/1/Renata%20Paixao%20Coutinho_PROFMAT_Biblioteca_final.pdf"], ["Módulo sobre al-Khwarizmi", "https://profmat.ime.uerj.br/wp-content/uploads/2023/01/AL_KHWARIZMI.pdf"]] }];
const tela = document.getElementById("tela"), lista = document.getElementById("lista"), ficha = document.getElementById("ficha");
lista.innerHTML = videos.map((v) => `<button type="button" id="${v.id}" style="background-image:url(imagens/${v.id}.jpg)"><span>${v.curto}<small>${v.dura.replace(", sem voz", "")}</small></span></button>`).join("");
const mostrar = (id, tocar) => {
  const v = videos.find((x) => x.id === id); if (!v) return;
  for (const b of lista.children) b.setAttribute("aria-pressed", b.id === id);
  tela.poster = `imagens/${id}.jpg`; tela.setAttribute("aria-label", v.titulo);
  tela.innerHTML = `<source src="videos/${id}.mp4" type="video/mp4">` + (id === "formula-resolutiva" ? "" : `<track kind="captions" srclang="pt-BR" label="Português" src="videos/${id}.vtt">`);
  tela.load(); if (tocar) tela.play().catch(() => {});
  ficha.innerHTML = `<div><h3>${v.titulo}</h3><p>${v.texto}</p></div><dl><dt>Duração</dt><dd>${v.dura}</dd></dl><dl><dt>Fontes</dt><dd><ul>${v.fontes.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join("")}</ul></dd></dl>`;
};
lista.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) mostrar(b.id, true); });
mostrar(videos.some((v) => v.id === location.hash.slice(1)) ? location.hash.slice(1) : "euler");
const todos = [obm, tela, document.getElementById("impares"), document.getElementById("derivada")];
for (const v of todos) v.addEventListener("play", () => { for (const o of todos) if (o !== v) o.pause(); });
}
