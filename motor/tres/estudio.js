// Estúdio 3D: renderizador, luz, chão e câmera. O plano da matemática é o chão:
// o ponto (x, y) fica em (x, altura, -y).
import * as THREE from "three";
import { rad, polar } from "../geometria.js";
import { sorteio } from "../tempo.js";
import { TEMAS } from "../estilo.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
export { THREE };
export function tela(w, h, pintar) { const c = document.createElement("canvas"); c.width = w; c.height = h; pintar(c.getContext("2d"), w, h); return c; }
export function textura(canvas, { cor = true, repetir = null } = {}) {
  const x = new THREE.CanvasTexture(canvas); if (cor) x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8;
  if (repetir) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(repetir, repetir); } return x;
}
export function criarEstudio(palco, { descer } = {}) {
  const cores = { horizonte: "#0b2a2b", ...TEMAS.elegante, ...palco.cores }, fundo = cores.horizonte;
  const { largura: W, altura: H } = palco, canvas = document.createElement("canvas"); canvas.className = "mundo"; canvas.width = W; canvas.height = H; palco.fundo.appendChild(canvas);
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping;
  const cena = new THREE.Scene(); cena.background = new THREE.Color(fundo); cena.fog = new THREE.Fog(fundo, 22, 46);
  // descer: pixels que a cena desce na tela, para dar lugar ao texto do topo
  const cam = new THREE.PerspectiveCamera(32, W / H, 0.1, 300); cam.setViewOffset(W, H, 0, -(descer ?? (palco.vertical ? 70 : 105)), W, H);
  cena.add(new THREE.HemisphereLight(0xfff4e0, cores.mesa, 1.25));
  const sol = new THREE.DirectionalLight(0xfff0dc, 2.9); sol.position.set(-5.5, 8.5, -4.5); sol.target.position.set(1.5, 0, 0); sol.castShadow = true; cena.add(sol, sol.target);
  Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 34 }); sol.shadow.mapSize.set(4096, 4096); sol.shadow.radius = 5; sol.shadow.normalBias = 0.012;
  return {
    THREE, cores, cena, cam, sol, renderer: r,
    /** x, y: ponto do plano no centro; larg: unidades visíveis de lado a lado; el: elevação em graus (90 = de cima); az: giro em radianos. */
    enquadrar([x, y, larg, el, az = 0, h = 0]) {
      const d = larg / 2 / (Math.tan(rad(16)) * (W / H)), e = rad(el), c = Math.cos(e), s = Math.sin(e);
      cam.position.set(x + d * c * Math.sin(az), h + d * s, -y + d * c * Math.cos(az)); cam.up.set(-s * Math.sin(az), c, -s * Math.cos(az)); cam.lookAt(x, h, -y);
      cena.fog.near = d + 6; cena.fog.far = d + 32;
    },
    desenhar() { r.render(cena, cam); },
  };
}
/** Visual realista: reflexos do ambiente, luz quente e baixa. Use com MeshPhysicalMaterial e texturas. */
export function realismo(estudio, { fundo = "#1a0f09", luz = "#ffe2bd" } = {}) {
  const { renderer: r, cena, sol } = estudio; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.92; cena.background = new THREE.Color(fundo); cena.fog.color.set(fundo);
  cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; cena.environmentIntensity = 0.6; cena.children.filter((o) => o.isHemisphereLight).forEach((l) => (l.intensity = 0.35)); sol.intensity = 3.6; sol.color.set(luz); sol.position.set(-7, 6.5, -5.5);
}
/** Borra o fundo e o primeiro plano, como em uma lente. Devolve a função da intensidade, de 0 a 1. */
export function foco(palco) {
  const d = [["to bottom, #000 0, #000 12%, transparent 40%", 10], ["to top, #000 0, transparent 26%", 7]].map(([m, b]) => { const e = document.createElement("div"); e.style.cssText = `position:absolute;inset:0;backdrop-filter:blur(${b}px);mask-image:linear-gradient(${m})`; palco.fundo.appendChild(e); return e; });
  return (o) => d.forEach((e) => { e.style.opacity = o; e.style.visibility = o > 0 ? "visible" : "hidden"; });
}
const sombra = (m) => ((m.castShadow = m.receiveShadow = true), m);

/** Base de corte quadriculada: cada quadradinho vale 0,4 unidade. */
export function baseDeCorte(estudio, cor = estudio.cores.mesa) {
  const c = tela(1024, 1024, (g) => {
    g.fillStyle = cor; g.fillRect(0, 0, 1024, 1024); const r = sorteio(5);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${r() * 0.05})`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
    for (let i = 0; i < 10; i++) { const p = i * 102.4 + 1, e = i % 5 ? 2 : 3; g.fillStyle = estudio.cores.texto; g.globalAlpha = i % 5 ? 0.1 : 0.28; g.fillRect(p, 0, e, 1024); g.fillRect(0, p, 1024, e); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: textura(c, { repetir: 20 }), roughness: 0.92 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; estudio.cena.add(m); return m;
}
/** Régua de madeira; a borda graduada fica em z = -0,275 em relação ao centro. */
export function regua(estudio, comprimento = 4) {
  const c = tela(2048, 256, (g) => {
    g.fillStyle = "#d9a462"; g.fillRect(0, 0, 2048, 256); const r = sorteio(3);
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(110,62,20,${0.04 + r() * 0.1})`; g.lineWidth = 1 + r() * 3; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(600, y + r() * 24 - 12, 1400, y + r() * 24 - 12, 2048, y); g.stroke(); }
    g.fillStyle = "#3a2210"; const n = Math.round(comprimento * 10); for (let i = 1; i < n; i++) g.fillRect((i * 2048) / n - 2, 0, 4, i % 10 === 0 ? 92 : i % 5 === 0 ? 70 : 42);
  });
  const l = new THREE.MeshStandardMaterial({ color: 0xb67f42, roughness: 0.6 }), m = sombra(new THREE.Mesh(new THREE.BoxGeometry(comprimento, 0.1, 0.55), [l, l, new THREE.MeshStandardMaterial({ map: textura(c), roughness: 0.55 }), l, l, l]));
  estudio.cena.add(m); return m;
}
/** Risco de giz de P a Q, desenhado de `origem` (0 a 1) para os dois lados. */
export function giz(estudio, cor = estudio.cores.texto, espessura = 0.045) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, espessura), new THREE.MeshBasicMaterial({ color: cor })); estudio.cena.add(m);
  return (P, Q, p = 1, origem = 0.5, h = 0.008) => {
    const a = origem * (1 - p), b = origem + (1 - origem) * p, em = (u) => ({ x: P.x + (Q.x - P.x) * u, y: P.y + (Q.y - P.y) * u }), A = em(a), B = em(b);
    m.visible = p > 0; m.scale.x = Math.max(1e-3, Math.hypot(B.x - A.x, B.y - A.y)); m.position.set((A.x + B.x) / 2, h, -(A.y + B.y) / 2); m.rotation.y = Math.atan2(Q.y - P.y, Q.x - P.x);
  };
}
/** Arco de circunferência que se desenha: ini e ab em radianos; `inverso` risca do fim para o começo. */
export function arcoGiz(estudio, { ini = 0, ab = Math.PI, raio = 1.24, cor = estudio.cores.destaque, espessura = 0.075, inverso = false } = {}) {
  const N = 160, m = new THREE.Mesh(new THREE.RingGeometry(raio - espessura / 2, raio + espessura / 2, N, 1, ini, ab), new THREE.MeshBasicMaterial({ color: cor })); m.rotation.x = -Math.PI / 2; estudio.cena.add(m);
  return (O, p, h = 0.14) => { m.visible = p > 0; m.position.set(O.x, h, -O.y); const n = Math.floor(N * p); m.geometry.setDrawRange(inverso ? (N - n) * 6 : 0, n * 6); };
}
/** Letra ou número deitado no plano; continua legível porque não gira com a peça. */
export function letra(texto, { cor = "#1d1410", tamanho = 0.62, mat = true } = {}) {
  const c = tela(256, 256, (g) => { g.font = mat ? "italic 190px KaTeX_Math" : "150px KaTeX_Main"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = cor; g.fillText(texto, 128, 124); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tamanho, tamanho), new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, depthWrite: false })); m.rotation.order = "YXZ"; m.rotation.x = -Math.PI / 2; return m;
}
/** Fórmulas nítidas presas a pontos do 3D: nova(tex, classe, estilo) devolve ({x, y, h}, opacidade). Chame depois de enquadrar(). */
export function criarEtiquetas(palco, estudio) {
  const v = new THREE.Vector3();
  return (tex, classe = "", estilo = {}) => {
    const el = document.createElement("div"); el.className = `etiqueta ${classe}`; el.innerHTML = palco.formula(tex); Object.assign(el.style, estilo); palco.frente.appendChild(el);
    return ({ x, y, h = 0 }, op = 1) => { el.style.opacity = op; if (op <= 0) return; estudio.cam.updateMatrixWorld(); v.set(x, h, -y).project(estudio.cam); el.style.left = `${((v.x + 1) / 2) * palco.largura}px`; el.style.top = `${((1 - v.y) / 2) * palco.altura}px`; };
  };
}
export { polar, sombra };
