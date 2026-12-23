---
name: roteiro
description: Escreve o roteiro e o texto falado do vídeo com voz de professor conversando com a turma, no nível combinado, e prepara o texto para a voz escolhida, com marcações de emoção se o serviço aceitar. Use depois da aula aprovada, antes de animar ou gerar a voz, e quando o texto soar como apostila, robô ou resumo.
---

# Roteiro

A aula diz **o que é verdade**. O roteiro decide **como contar**. O texto certo parece alguém explicando ao lado do desenho, não alguém lendo um slide.

## 1. Combinar o nível

Mostre o **mesmo assunto da pessoa** em uma frase de cada nível e deixe que ela escolha. Anote em `aula.md`, na linha da turma.

| | Dia a dia | Meio-termo | Rigoroso |
|---|---|---|---|
| Para | quem tem medo da matéria | ensino médio, vestibular | graduação, professores |
| Responde | o que é e por que importa | como funciona | o que é exatamente e por que vale |
| Palavras | comuns; termo técnico só se inevitável | termo técnico explicado na primeira vez | termo preciso, hipóteses ditas |
| Argumento | imagem e comparação | raciocínio passo a passo | definição, enunciado, demonstração |
| Tom da voz | próximo, animado | claro, de conversa | calmo, com pausa antes de cada passo |

Mudam as palavras e a profundidade. **A verdade não muda:** deixar um detalhe de fora pode, dizer algo falso não.

## 2. O arco

1. **Abertura:** um fato que surpreende, uma afirmação forte ou o próprio teorema, dito direto. Pergunta só se o aluno a faria. Nada de "neste vídeo vamos aprender".
2. **O desenho entra:** a fala aponta para o que está na tela ("repara neste lado", "agora ele cresce").
3. **Passos:** cada um usa o anterior. Ligue com "então", "só que", "por isso". Se a ligação certa for "além disso", talvez o passo sobre.
4. **Virada:** o momento em que a dúvida se resolve, ou em que a resposta óbvia falha. Dê uma pausa antes.
5. **Limite:** quando deixa de valer, em uma frase, se a ausência puder enganar.
6. **Fecho:** volta à abertura com o que agora se sabe. Sem moral da história e sem pedir curtida.

Escreva primeiro a tabela em `cenas.md`, com o que se vê ao lado do que se ouve. Frase que não tem nada para mostrar, ou desenho que ninguém comenta, precisa de motivo.

## 3. Escrever para o ouvido

- Frase na ordem em que se fala, uma ideia por frase. Alterne curtas e longas; tudo do mesmo tamanho soa automático.
- "Você", "a gente", "olha", "repara" cabem no dia a dia e no meio-termo. No rigoroso, mantenha a norma, mas ainda fale com alguém.
- Fórmula é o fim do raciocínio: diga o que ela significa antes de lê-la.
- Símbolo e número viram palavras: "xis ao quadrado", "cento e oitenta graus", "o ponto agá".
- A voz explica e a tela mostra. Não leia em voz alta o que está escrito.

| Soa como apostila | Soa como professor |
|---|---|
| "Conclui-se que as áreas são iguais." | "O quadrado é o mesmo, as peças são as mesmas. Então o que sobra tem que ter a mesma área." |
| "A probabilidade do evento é de um sexto." | "São seis faces, todas com a mesma chance, e só uma serve. Uma em seis." |
| "Efetua-se a subtração em ambos os membros." | "Tira três dos dois lados, e a balança continua equilibrada." |

Os exemplos desta skill mostram o **jeito**, não frases para repetir. Escreva a partir do assunto, da turma e do modo de falar de quem pediu; dois vídeos não devem começar nem terminar igual.

**Corte:** frase de efeito vazia ("e isso muda tudo"), "não é só X, é Y", trio de adjetivos, "resumindo", "é importante notar", pergunta atrás de pergunta, elogio à matemática.

**Na tela:** poucas palavras, as que o aluno precisa ver. Cartela de uma frase fica sem ponto final. Evite rótulo com dois-pontos: "A soma é 180°" em vez de "Soma: 180°".

## 4. Revisar

1. Leia só os começos de frase. Se três seguidas começam igual, reescreva.
2. Leia em voz alta, imaginando a turma. Onde você não falaria assim, mude.
3. Passe cada frase pela revisão de linguagem da skill `conferir`. Informal não é impreciso.
4. Duração: conte as palavras e divida por 2,5 a 3 por segundo. Se passar do combinado, **corte um passo inteiro ou divida em dois vídeos**; não esprema a explicação.

## 5. Os arquivos da fala

- **`narracao.txt`**, sempre que houver voz: só o que é falado, sem símbolo nem algarismo. Serve à voz local, à gravação da própria pessoa e à sincronia.
- **`narracao-marcada.txt`**, só se a pessoa for usar um serviço de voz que aceite marcações de emoção: as mesmas palavras, com as marcações entre colchetes.

Pergunte como será a voz antes de criar o segundo. As marcações mudam de um serviço para outro: confira as aceitas na documentação dele. No modelo Eleven v3, do ElevenLabs, por exemplo, são em inglês, como `[curious]` e `[short pause]`. Use no máximo uma a cada duas frases, só onde o sentido muda: antes da virada, depois de uma pergunta à turma. `npm run conferir -- <id>` avisa se os dois textos deixarem de ter as mesmas palavras.

Se o vídeo não terá voz, não crie nenhum dos dois: o texto da tela conta a história sozinho, uma ideia por vez, com uns 3 s de leitura por linha.

## 6. Entregar 🚦

Mostre a tabela **o que se vê → o que se ouve → o que aparece escrito**, a duração estimada e a frase em que você tem mais dúvida. É a voz do professor na sala: peça que ele troque o que não diria. Depois do "ok", registre com `npm run aprovar -- <id> texto` e, se a voz vier de fora, entregue o texto em um bloco pronto para copiar. **A voz só é gerada depois desse "ok".**
