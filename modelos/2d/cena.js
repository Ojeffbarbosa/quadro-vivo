import { chaves, passo } from "../../motor/tempo.js";
import { criarPlano } from "../../motor/plano.js";
import { sequencia } from "../../motor/formulas.js";
export default function montar({ palco, m, duracao, cores }) {
  const p = criarPlano(palco), f = (x) => x * x, nome = p.rotulo("y=x^2", { cor: cores.cor2 });
  const cam = [[0, 0, 1.6, 11], [m.ideia, 0, 1.6, 11], [m.ideia + 2, -2.6, 1.8, 11.5], [duracao, -2.6, 1.8, 11.2]]; // [instante, x, y, unidades na largura]
  const conta = sequencia(palco, [{ tex: "(\\k{a}{x}+1)^2", em: m.ideia + 0.5 }, { tex: "\\k{a}{x}^2+2\\k{a}{x}+1", em: m.conta }], { x: palco.vertical ? 490 : 420, y: palco.vertical ? 1100 : 420 });
  return (t) => {
    p.camera(...chaves(cam, t)); p.grade({ p: passo(t, m.abertura, 1.4), numeros: true });
    const s = passo(t, m.conta, 1.2), g = (x) => f(x + s); // a curva anda uma unidade para a esquerda
    p.curva(f, -2.3, 2.3, { cor: cores.cor2, p: passo(t, m.abertura + 0.7, 1.4), op: 1 - 0.55 * s }); if (s > 0) p.curva(g, -2.3 - s, 2.3 - s, { cor: cores.cor1 });
    nome({ x: 1.5, y: 2.25 }, passo(t, m.abertura + 1.8, 0.5), 110, 0); conta(t);
  };
}
