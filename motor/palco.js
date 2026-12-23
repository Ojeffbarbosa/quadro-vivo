// Liga a cena ao HyperFrames: recebe o instante e manda desenhar.
import { montarTextos, montarLegenda, formula } from "./textos.js";
export async function iniciar({ formato, largura, altura, m, duracao, video, palavras, montar }) {
  const raiz = document.getElementById("root"), fundo = document.getElementById("fundo"), frente = document.getElementById("frente");
  await Promise.all(["italic 40px KaTeX_Math", "40px KaTeX_Main", "800 40px Quadro"].map((f) => document.fonts.load(f, "αβγ 123 ãç")));
  for (const k in video.cores ?? {}) raiz.style.setProperty(`--${k}`, video.cores[k]);
  raiz.style.setProperty("--tam", video.tamanhoTexto ?? 1);
  if (video.assinatura) { const a = document.createElement("p"); a.className = "assinatura"; a.textContent = video.assinatura; frente.appendChild(a); }
  const palco = {
    cores: video.cores,
    formato, largura, altura, vertical: formato === "vertical", raiz, fundo, frente, formula: (s) => formula(s, video.macros),
    /** Texto que muda durante a cena (uma medida, por exemplo). Devolve o elemento. */
    textoVivo(lugar = "conta", classe = "") { const e = document.createElement("p"); e.className = `texto ${lugar} ${classe}`; frente.appendChild(e); return e; },
  };
  const cena = await montar({ palco, m, duracao, cores: video.cores });
  const textos = montarTextos(frente, video.textos ?? [], m, duracao, video.macros), legenda = video.legenda && palavras ? montarLegenda(frente, palavras) : () => {};
  const desenhar = (t) => { cena(t); textos(t); legenda(t); };
  // Aquecimento: em 3D, a primeira mudança de pose depois de abrir a página podia sair com peças faltando.
  for (const u of [0, 0.02, 0.3, 0.6, 1]) desenhar(u * duracao);
  window.addEventListener("hf-seek", (e) => desenhar(e.detail.time)); desenhar(window.__hfThreeTime || 0);
}
