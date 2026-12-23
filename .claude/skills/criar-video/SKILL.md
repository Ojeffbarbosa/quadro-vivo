---
name: criar-video
description: Conduz a criação de um vídeo de matemática junto com o professor, da pesquisa em fontes até o MP4, com aprovação em cada etapa. Use quando a pessoa pedir um vídeo ou uma animação, disser um assunto de matemática ou quiser continuar um vídeo começado.
---

# Criar um vídeo com o professor

O professor é o autor: decide o que ensinar e aprova cada etapa. Você pesquisa, propõe, confere e anima. **Não escreva cena antes de a aula, os textos e as cenas estarem aprovados.**

| Etapa | Skill | Fica em `videos/<id>/` | Parada |
|---|---|---|---|
| 1. Conversa | esta | `aula.md` | |
| 2. Pesquisa | `pesquisar` | `fontes.md` | |
| 3. Aula montada com as fontes | `planejar`, `conferir` | `aula.md`, `contas.mjs` | 🚦 `aula` |
| 4. Textos da tela e da fala | `roteiro`, `conferir` | `video.json`, `narracao.txt` | 🚦 `texto` |
| 5. Cenas | `planejar` | `cenas.md` | 🚦 `cenas` |
| 6. Animação | `animar` e `animar-2d` ou `animar-3d` (`visuais`, se for outro estilo); `narrar` | `cena.js` | |
| 7. Quadros | `inspecionar` | folha de imagens | 🚦 `quadros` |
| 8. Vídeo final | `exportar` | `entregas/` | |

Leia cada skill ao chegar na etapa. Sem `node_modules/`, comece por `configurar`.

## A conversa inicial

Numa só mensagem, até quatro perguntas, com sugestão de resposta em cada uma. Pule o que a pessoa já disse:

1. Para que turma, e o que ela já sabe do assunto?
2. O vídeo vai abrir o assunto, explicar ou revisar? Onde os alunos costumam se enganar?
3. Há um livro, uma apostila ou um material que você quer que eu siga? (pode mandar arquivo ou foto)
4. Com narração ou só com texto?

Depois, `npm run novo -- nome-do-video --base 2d` (ou `3d`). O formato é horizontal; não pergunte.

## As paradas 🚦

1. Mostre o resultado **na conversa**, em linguagem simples; não mande a pessoa abrir arquivos.
2. Diga o que você decidiu por conta própria e onde tem dúvida. Faça uma pergunta concreta ("o passo 2 está claro para o 7º ano?"), não só "posso seguir?".
3. **Espere.** Mudança pedida: altere, mostre o que mudou e espere de novo.
4. Só depois de um "sim" claro, registre:

   ```bash
   npm run aprovar -- <id> aula --nota "trocar base por lado"
   ```

Nunca registre aprovação que não houve; silêncio e elogio a outra coisa não contam. Se o arquivo mudar depois, a aprovação vence, e o vídeo final só sai com as quatro em dia. Se a pessoa disser "pode decidir você", registre com `--dispensada` e, no fim, conte o que decidiu.

Mudou só cor ou fonte? Mostre os quadros e registre `quadros` de novo.

## O que faz um vídeo bom aqui

- **Depois de assistir, o aluno sabe dizer por que é verdade?** Um caso particular *ilustra*; diga isso e mostre o motivo geral.
- Uma ideia por vídeo, de 20 a 60 segundos.
- A primeira imagem já é interessante, nunca tela vazia.
- O desenho explica e o texto só aponta. Se o vídeo fizer sentido sem o desenho, a cena está fraca.
- Movimento com significado: girar, encaixar, recortar e transformar mostram relações; enfeite distrai.

## Continuar um vídeo

`npm run aprovar -- <id>` mostra em que etapa ele está. Leia a pasta e diga o que falta.
