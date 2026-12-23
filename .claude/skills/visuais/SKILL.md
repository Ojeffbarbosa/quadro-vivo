---
name: visuais
description: Escolhe e constrói o visual do vídeo entre elegante (padrão), ilustrado, realista e documentário, inclusive misturando dois. Use quando a pessoa pedir personagens, cenário, objeto real ou ritmo de documentário, ou disser que o visual está pobre ou repetitivo.
---

# Visuais

O padrão é o **elegante**. Não pergunte qual usar: siga com ele, ou sugira outro em uma frase quando o tema ganhar com isso.

| Visual | Quando | Como |
|---|---|---|
| **Elegante** | funções, álgebra, cálculo, geometria, demonstrações | `animar-2d` |
| **Ilustrado** | história, problema do cotidiano, turmas menores | `motor/pintura.js` |
| **Realista** | sólidos, objeto que a turma conhece | `animar-3d`, com `realismo` e `foco` |
| **Documentário** | ordem de grandeza, dados do mundo, abertura de aula | `motor/pintura.js` |

**Misturar funciona bem:** comece no mundo (ilustrado, realista ou documentário) e termine no elegante, onde a demonstração acontece. Na passagem, um objeto da cena vira a figura matemática, na mesma posição e no mesmo tamanho.

Antes de animar tudo em um visual que não seja o padrão, mostre um quadro dele ao professor.

## Ilustrado

- Pinte em camadas: céu em degradê, fundo, meio, personagem e primeiro plano. Cada camada anda em velocidade diferente.
- Personagem com `elipse`, `risco` e curvas, em função própria, com os pés em (0,0). Dê vida: ciclo de passos, piscar, respirar, reagir ao que acontece.
- Ordene por profundidade: quem está mais embaixo na tela é desenhado depois.
- O personagem tem um motivo dentro do problema; se ele só enfeita, tire.

## Realista

- `realismo(estudio)` liga reflexos e luz quente; `foco(palco)` borra fundo e frente nas cenas de perto.
- O que convence é a textura: `ruido()` no relevo, na cor e no brilho; nada totalmente liso nem de uma cor só.
- Comece perto e baixo, depois suba para a vista em que a matemática se lê.
- É animação 3D, não filmagem. Para realismo total, use foto ou vídeo com licença e desenhe por cima.

## Documentário

- Cortes secos a cada 2 ou 3 segundos, com `clarao`; `vinheta` e `criarGrao` por cima.
- Um número enorme por cena: `revelar(g, "400 m", …)` e `contar(valor, p)`.
- Alterne muito perto e muito longe para dar noção de escala.
- Número do mundo real precisa de fonte lida; se for arredondado, escreva "≈" ou "cerca de".
- Não invente dado, lugar ou imagem que pareça registro real.
