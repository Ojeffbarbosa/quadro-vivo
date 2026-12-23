---
name: planejar
description: Monta com o professor a aula do vídeo a partir das fontes e, depois, o plano das cenas, sempre com opções para ele escolher. Use depois da pesquisa, antes de escrever qualquer cena, ou quando a explicação não estiver convencendo.
---

# Planejar

## 1. Oferecer caminhos

Com as fontes lidas, proponha **duas ou três explicações diferentes** para a mesma pergunta, não três enfeites da mesma. Para cada uma: a ideia em uma frase, o que se vê, a fonte de onde vem, uma vantagem e um limite para esta turma. Recomende uma e diga por quê. O professor escolhe, mistura ou traz a dele.

> **A. Papel rasgado:** as pontas formam meia volta. Concreto e repetível em sala; não prova.
> **B. Paralela pelo vértice:** prova completa; exige alternos internos.
> **C. A e depois B** (recomendo): a experiência cria a dúvida, a paralela responde.

## 2. A aula 🚦

Preencha `aula.md`: turma, pergunta, ideia central, passos, rigor e uma pergunta para fazer aos alunos.

- **Cada passo usa o anterior** e tem motivo e fonte. Leia só a coluna das afirmações: se houver salto, falta um passo.
- Passo que a turma ainda não estudou: explique, troque o caminho ou combine com o professor.
- Fórmula é o fim do raciocínio, não o começo.
- **Rigor:** quando vale, o que é prova e o que é ilustração, o que ficou de fora.
- Escreva `contas.mjs` agora (`conferir`): se a conta falhar, a aula muda.

Mostre a tabela de passos com os links das fontes, avise se alguma não foi aberta e pergunte pelo ponto em que você tem mais dúvida.

## 3. Os textos 🚦

Siga a skill `roteiro`: ela dá o arco e o tom de cada nível. Guarde em `video.json` (`textos`) e `narracao.txt`.

## 4. As cenas 🚦

Preencha `cenas.md`: o que se vê e se move, o texto e a fala de cada cena. Cada cena mostra um passo da aula; cena sem passo sai. Se for difícil imaginar uma cena, faça um esboço dela e mostre a imagem.

| O argumento é… | Mostre |
|---|---|
| igualdade de áreas ou ângulos | recortar, girar e encaixar |
| variação | um parâmetro mudando e a grandeza respondendo |
| contagem ou padrão | peças se agrupando de outro jeito |
| limite | o refinamento, com o erro diminuindo na tela |
| espaço | sólido girando, corte, planificação |

**2D** é o padrão para geometria plana, funções e álgebra. **3D** quando há profundidade de verdade ou um objeto que o aluno possa repetir em sala. Demonstração visual pode enganar: o encaixe se confere em código.

Os modelos a preencher estão em `modelos/planejamento/`.
