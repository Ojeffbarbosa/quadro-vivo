---
name: inspecionar
description: Confere a cena olhando os quadros, à procura de erro matemático, texto cortado, sobreposição, peça sumida e trecho parado. Use depois de escrever ou mudar uma cena, depois de narrar e antes de exportar.
---

# Inspecionar

```bash
npm run quadros -- <id>                          # horizontal, dois instantes por marco
npm run quadros -- <id> --em 16.8,17.2 --formato vertical
```

**Abra as imagens.** `saida/<id>/<formato>/folha.jpg` dá a visão geral; `quadros/` tem o tamanho real. Código que roda não prova que o desenho está certo.

- [ ] **Linguagem:** cada frase, lida sozinha, é verdadeira? Falta alguma condição?
- [ ] **Matemática:** a figura mostra o que o texto diz? Paralelas parecem paralelas? As peças encaixam sem fresta?
- [ ] **Primeiro quadro:** já há algo interessante?
- [ ] **Transições:** alguma peça some, pisca ou atravessa outra?
- [ ] **Fórmulas:** no meio da mudança, os sinais (`=`, `+`, `−`) continuam visíveis e andam com os termos? Há só uma conta em destaque?
- [ ] **Texto:** legível, sem encostar no desenho, uma ideia de cada vez, com tempo de leitura?
- [ ] **Vertical, se pedido:** nada importante abaixo de y = 1250 nem à direita de x = 880?
- [ ] **Tamanho:** a figura ocupa a tela, ou sobrou faixa vazia?
- [ ] **Eixos:** cada número está alinhado à própria marca?
- [ ] **Movimento:** algum passo ficou só em texto ou em desenho parado, quando a figura, a câmera ou a fórmula poderia mostrar a mudança?
- [ ] **Horizontal:** a composição aproveita a largura, e o texto dá para ler do fundo da sala?
- [ ] **Ritmo:** mais de 3 s sem nada mudar só quando a pausa ajuda a pensar.
- [ ] **Ensina:** sem os textos, dá para acompanhar a ideia?

Viu algo estranho? Fotografe instantes vizinhos antes de concluir. Corrija a causa e refaça só os quadros afetados. No fim, mostre a folha ao professor 🚦, com um `--rascunho` se o movimento importar, e diga o que ainda não ficou bom. Com o "sim" dele: `npm run aprovar -- <id> quadros`.
