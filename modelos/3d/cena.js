import { chaves, passo } from "../../motor/tempo.js";
import { THREE, baseDeCorte, criarEstudio, sombra } from "../../motor/tres/estudio.js";
export default function montar({ palco, m, duracao, cores }) {
  const e = criarEstudio(palco); baseDeCorte(e);
  const cubo = sombra(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), new THREE.MeshStandardMaterial({ color: cores.cor1, roughness: 0.6 }))); e.cena.add(cubo);
  // [instante, alvo x, alvo y, largura vista, elevação em graus, giro em radianos]
  const L = palco.vertical ? 6 : 10, cam = [[0, 0, 0, L, 25, 0.8], [m.ideia, 0, 0, L * 0.8, 40, 0.4], [duracao, 0, 0, L * 0.85, 55, 0.1]];
  return (t) => { cubo.position.y = 0.8 + 0.9 * (1 - passo(t, m.abertura, 1)); cubo.rotation.y = 0.6 * passo(t, m.ideia, 1.5); e.enquadrar(chaves(cam, t)); e.desenhar(); };
}
