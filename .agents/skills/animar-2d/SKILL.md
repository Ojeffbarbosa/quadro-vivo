---
name: animar-2d
description: Desenha no visual padrão do Quadro Vivo, com plano cartesiano, câmera, curvas, geometria plana, formas que se transformam e fórmulas vivas em LaTeX. Use para funções, cálculo, álgebra e geometria plana, depois de ler a skill animar.
---

# Animar em 2D

Fundo escuro, linhas finas, poucas palavras. **Nada aparece pronto e nada some à toa:** cada coisa é riscada, se move ou vira outra. Ponto de partida: `modelos/2d/cena.js`.

## O plano

```js
import { criarPlano } from "../../motor/plano.js";
const p = criarPlano(palco);            // fora da função de t
return (t) => {
  p.camera(x, y, largura);              // sempre primeiro: centro e unidades na largura da tela
  p.grade({ p: passo(t, m.abertura, 1.4), numeros: true });
  p.curva(f, -2, 2, { cor: cores.cor2, p: passo(t, m.curva, 1.5) });
};
```

Coordenadas matemáticas, com **y para cima**. A cena é redesenhada a cada quadro; quem vem depois fica por cima.

| Peça | Uso |
|---|---|
| `p.linha(pontos, o)` | linha ou polígono (`fecha: true`, `preenche: 0.3`); devolve a ponta do traço |
| `p.curva(f, a, b, o)` | gráfico; `p.regiao(f, a, b, { cor, op, base })` pinta a área |
| `p.arco(C, r, ini, ab, o)`, `p.setor({ V, ini, ab }, r, { cor, op })` | arcos e ângulos |
| `p.seta(P, Q, { cor, p })`, `p.ponto(P, { cor, brilho: 1 })` | vetores e pontos |
| `p.transforma(A, B, u, o)` | a forma A vira a B, com `u` de 0 a 1 |
| `p.rotulo(tex, { cor, tamanho })` | crie fora de t; depois `rotulo(P, opacidade, dx, dy)` |
| `p.eixo([[valor, "tex"], …], { vertical, em, lado })` | marcas em qualquer unidade (graus, π, reais, anos); crie fora de t; depois `eixo(opacidade, converte)` |
| `p.enquadrar(x0, x1, y0, y1)` | câmera que faz a caixa ocupar a tela: `p.camera(...p.enquadrar(…))` ou dentro de `chaves` |

`o` aceita `cor` (ou lista, para degradê), `esp`, `op`, `p` (quanto já foi riscado) e `tracejado`. Para o que faltar, `p.g` é o pincel e `p.px(P)` dá o pixel.

## Fórmulas vivas

```js
import { sequencia } from "../../motor/formulas.js";
const conta = sequencia(palco, [
  { tex: "\\dfrac{2\\k{a}{x}\\k{b}{h}+\\k{b}{h}^2}{\\k{d}{h}}", em: m.abre, dura: 1.1 },
  { tex: "2\\k{a}{x}+\\k{b}{h}", em: m.divide, dura: 1.1 },
], { x: 520, y: 400, tamanho: 104, some: m.zoom });
// na função de t: conta(t);
```

- A primeira é escrita; cada uma vira a seguinte. `\k{nome}{…}` marca o que **continua**: a peça caminha até o lugar novo.
- O mesmo nome duas vezes na chegada faz a peça se dividir (distributiva); na saída, se juntar.
- Marque letras e números. **Os sinais `=`, `+`, `−` e `<` caminham sozinhos**: o `=` vai para o `=` seguinte, e o `+` ou `−` acompanha o termo marcado logo depois dele (se o termo muda de membro, os dois saltam por cima dos outros e `+` vira `−` no caminho). Não os marque.
- Só marque um sinal se ele precisar seguir outro caminho, guardando o espaço: `\mathbin{\k{s}{+}}`, `\mathrel{\k{i}{=}}`.
- Uma passagem algébrica por etapa, e cada etapa verdadeira por si.
- **Uma conta por vez na tela.** A conta do momento ocupa o lugar principal. Igualdade que será usada depois espera menor, num canto, e volta quando for usada; o que já serviu sai.

## Câmera

Use `chaves([[t, x, y, largura], …], t)`, com `...p.enquadrar(…)` em cada etapa: a figura do momento ocupa pelo menos dois terços da largura ou da altura. Se ela for larga e baixa, aproxime uma parte de cada vez ou mude a escala de um eixo, avisando quando a proporção importar. Aproxime quando o detalhe for a ideia (a curva que de perto parece reta) e recue para mostrar o todo. Nos outros momentos, movimento quase imperceptível. Deixe um lado livre para a fórmula.

## Boas práticas

- Uma cor por grandeza, a mesma na figura e na fórmula (`macros` no `video.json`: `"\\H": "\\textcolor{@cor1}{h}"`). Não dependa só da cor: ponha rótulo.
- Mova uma coisa por vez e pare um segundo depois de cada ideia.
- Mostre a grandeza variando antes de escrever a fórmula dela.
- Texto corrido na tela é exceção; quem explica é a narração.
- Ângulos saem de `setores(vertices)`, no sentido anti-horário. Atenção a assíntotas e ao domínio.
- **Número de eixo fica alinhado à marca dele**, sempre. Se atrapalhar a curva, mude de lado (acima ou abaixo) ou tire números; nunca empurre para o lado.
- Rótulos com 46 px ou mais, sem encostar em curva nem em eixo.
- **Texto nos cantos, figura no resto da tela.** Reserve o canto antes de desenhar e não encolha a figura para caber texto. Nota que não se lê do fundo da sala: aumente ou tire.
- Escolha posições em que os pontos que a explicação compara fiquem bem separados. Se dois pontos se cruzam no caminho, ponha os rótulos em lados opostos.
- Fotografe também o **meio** de cada mudança de fórmula e de cada movimento, não só o fim: é ali que letras se cruzam e que um sinal pode sumir.
