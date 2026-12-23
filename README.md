# Quadro Vivo

Animações de matemática feitas em conversa com um agente de IA. Você explica o que quer ensinar; o Claude Code, o Codex ou outro agente planeja, confere as contas, desenha a cena e entrega o MP4, com ou sem narração. O padrão é o vídeo horizontal, para projetar em aula; o vertical, para celular e redes, sai quando você pedir.

Feito para professores. Não é preciso saber programar.

Veja os vídeos no [site](https://ojeffbarbosa.github.io/quadro-vivo/).

## Começar

1. Instale um agente: [Claude Code](https://code.claude.com/docs) ou [Codex](https://developers.openai.com/codex).
2. Baixe este repositório (botão **Code → Download ZIP**), descompacte e abra a pasta no agente.
3. Escreva:

   > Instale tudo o que falta para este projeto funcionar, incluindo o Node.js e o FFmpeg, e me mostre um exemplo.

O agente verifica o que já existe, instala o restante e testa. Pode pedir que você confirme algum comando ou digite a senha do computador. Na primeira vez são baixadas algumas centenas de MB.

### Instalar manualmente

Se preferir, instale você mesmo o [Node.js](https://nodejs.org) 22.19 ou mais novo e o [FFmpeg](https://ffmpeg.org/download.html), abra um terminal na pasta do projeto e rode:

```bash
npm run configurar
```

Depois, é só pedir:

> Quero um vídeo de 40 segundos para o 9º ano mostrando por que o teorema de Pitágoras funciona. Com narração.

> Mostre o que acontece com o gráfico de y = ax² quando a muda de sinal. Sem narração.

> Use a minha voz: a gravação está em `gravacao.m4a`.

> Agora faça também a versão vertical, para os alunos verem no celular.

## Você participa de tudo

O agente não sai animando. Ele conversa, pesquisa e propõe; você decide.

1. **Conversa.** Que turma, o que ela já sabe, onde costuma se enganar. Se você tem um livro ou apostila, mande: a notação do vídeo segue a sua.
2. **Pesquisa.** Ele procura fontes confiáveis, lê e anota de onde veio cada afirmação.
3. **A aula** 🚦 Duas ou três maneiras de explicar, com as fontes. Você escolhe e ajusta os passos.
4. **Os textos** 🚦 O que aparece na tela e o que é falado, para você corrigir do seu jeito.
5. **As cenas** 🚦 O que se vê em cada momento.
6. **Os quadros** 🚦 Imagens da animação pronta.
7. **O vídeo**, com a aula e as fontes na mesma pasta.

Em cada 🚦 ele para e espera o seu "ok". O vídeo final só é gerado com os quatro, e se algo mudar depois do seu "ok", ele tem de mostrar de novo. Com pressa? Diga "pode decidir você".

O programa também refaz as contas, e o agente relê cada frase, para que seja simples sem dizer nada falso. Isso pega muitos erros, mas não substitui você.

## As suas cores

Peça com as suas palavras:

> Use fundo branco nos meus vídeos e coloque o meu nome no canto.

> Neste vídeo, troque o laranja por roxo e aumente a letra.

> As cores da minha escola são azul-marinho e amarelo.

O agente muda a paleta, confere se tudo continua legível e mostra o resultado. Há seis temas prontos (`elegante`, que é o padrão, `noite`, `lousa`, `azul`, `papel` e `branco`), e dá para trocar cores, fonte, tamanho do texto e assinatura. A escolha fica em `estilo.json` e vale para todos os vídeos; um vídeo pode ter a sua própria.

## Narração

É opcional e pode entrar depois. Há três caminhos:

- voz sintética que roda no seu computador, grátis;
- a sua gravação;
- um áudio gerado por você em outro serviço de voz.

A cena se ajusta à fala. Cada ação importante está ligada a um trecho do texto; o programa descobre em que instante o trecho é dito e começa a ação ali. Trocou a voz, a cena se ajusta de novo.

## Usar sem agente

```bash
npm run configurar                      # instala e testa; acrescente -- --voz para narração
npm run novo -- meu-video --base 2d     # ou 3d
npm run quadros -- meu-video            # fotografa a cena
npm run narrar -- meu-video --voz feminina
npm run exportar -- meu-video           # MP4 em entregas/
```

Cada vídeo fica na sua pasta numerada:

```
entregas/
  001. meu video/
    meu-video-horizontal.mp4
```

Para a versão vertical, acrescente `--formato vertical` (ou `ambos`) a `quadros` e `exportar`.

## Computador

Windows, macOS ou Linux, com 8 GB de memória. A placa de vídeo ajuda nas cenas 3D; sem ela a renderização é mais lenta. A narração local pede Python 3.11 a 3.13 e cerca de 1,1 GB de espaço. O desenvolvimento e os testes completos foram feitos em Linux.

A renderização e a voz local rodam no seu computador, e a telemetria do HyperFrames fica desligada. O que você escreve ao agente vai para a empresa que o oferece: não inclua dados de estudantes.

## Licença

Código sob licença [MIT](LICENSE). Os vídeos que você fizer são seus. Os programas instalados têm licenças próprias, listadas em [AVISOS.md](AVISOS.md).
