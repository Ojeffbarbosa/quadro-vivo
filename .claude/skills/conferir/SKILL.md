---
name: conferir
description: Confere a matemática de um vídeo, tanto as contas, em código no arquivo contas.mjs, quanto a linguagem dos textos e da narração. Use antes de animar, antes de gerar a voz, ao mudar números ou textos e quando a pessoa perguntar se a matemática está certa.
---

# Conferir

`videos/<id>/contas.mjs` precisa passar para o vídeo ser exportado. Termine com um `console.log` que diga o que foi conferido.

- **Use as mesmas funções e os mesmos números da cena.** Ponha as medidas em `figura.js` e importe nos dois lados; geometria vem de `motor/geometria.js`. Conferir uma cópia não prova nada sobre o desenho.
- **Afirmação geral:** teste milhares de casos com `sorteio(semente)`, incluindo os extremos (obtuso, quase achatado, zero, negativo). Isso encontra erros, mas **não é demonstração**: a demonstração está no plano.
- **Encaixe:** confira posição *e* direção de cada peça no fim do movimento.
- **Número na tela:** recalcule e confira o arredondamento. Parcelas arredondadas podem não somar o total; para ângulos existe `grausInteiros`.
- **Compare com tolerância** (`1e-9`, por exemplo), nunca com `===` em decimais.
- **Faça o teste falhar uma vez**, trocando um valor de propósito, para saber que ele enxerga o erro.

```bash
npm run conferir -- <id>
```

Ponto de partida: `modelos/2d/contas.mjs`.

# Conferir a linguagem

O código não lê frases. Antes de gerar a voz e de exportar, releia **cada frase** do `video.json` e do `narracao.txt` e pergunte: *isolada, do jeito que está escrita, ela é verdadeira?* Se só vale com uma condição, a condição entra na frase ou na narração do mesmo instante. Simplificar é dizer menos, nunca dizer algo falso.

| Procure | Exemplo com erro | Certo e didático |
|---|---|---|
| Condição que faltou | "Alternos internos são iguais." | "Entre paralelas, ângulos alternos internos têm a mesma medida." |
| Objeto impreciso | "Os ângulos do triângulo somam 180°." | "Os ângulos **internos** do triângulo somam 180°." |
| Exemplo tratado como prova | "Testamos três: vale sempre." | "Deu certo nos três. Por que vale para todos?" |
| Aproximação como igualdade | "π = 3,14" | "π ≈ 3,14", ou uma `nota` "medidas arredondadas" |
| Coisa e medida trocadas | "A circunferência tem área…" | "O **círculo** tem área; a circunferência tem comprimento." |
| Recíproca trocada | "Se é retângulo, então é quadrado." | "Todo quadrado é retângulo; o contrário nem sempre." |
| Domínio esquecido | "√x² = x" | "√x² é o módulo de x", ou "para x ≥ 0" |
| Regra decorada enganosa | "Passa para o outro lado trocando o sinal." | "Subtraia 3 dos dois lados." |
| Infinito como número | "1 dividido por 0 é infinito." | "Não existe divisão por zero; quando x se aproxima de 0 pela direita, 1/x cresce sem limite." |
| Caso especial | "Toda função quadrática corta o eixo x." | "Pode cortar em dois pontos, em um ou em nenhum." |

Atenção a *sempre, nunca, todo, qualquer, único, igual, metade, dobro*: cada uma precisa de motivo.

## Sem perder a didática

- Comece pela palavra do aluno e dê o nome técnico em seguida: "meia volta, o ângulo raso".
- Um termo novo por vez, mostrado na tela enquanto é dito. Use o mesmo nome do começo ao fim.
- Frase curta e na ordem direta. Comparação pode, se ficar claro que é comparação.
- Ressalva que atrapalharia a fala vai para uma `nota` pequena na tela.
- Adapte ao ano escolar: diga menos, não diga errado. O que ficou de fora vai no resumo para o professor.

## Entregar a revisão

Com o plano ou a folha de quadros, mostre ao professor em até cinco linhas: a afirmação principal, em que condições vale, o que é prova e o que é ilustração, e o que foi simplificado. Em dúvida sobre uma definição que muda entre livros (trapézio, número natural, função crescente), diga qual foi usada e pergunte qual a turma usa.
