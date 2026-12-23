---
name: animar
description: Explica como escrever a cena de um vídeo do Quadro Vivo — arquivos, marcos de tempo, textos, câmera, sons e os dois formatos. Use ao criar ou alterar cena.js, video.json ou sons.mjs; depois leia animar-2d ou animar-3d.
---

# Animar

## Arquivos de `videos/<id>/`

| Arquivo | Papel |
|---|---|
| `video.json` | título, marcos, textos, nomes de cores |
| `cena.js` | o desenho: `export default function montar({ palco, m, duracao, cores })` devolve `(t) => {…}` |
| `contas.mjs` | conferência (skill `conferir`) |
| `sons.mjs` | só se a pessoa pedir efeitos sonoros; normalmente não existe |
| `figura.js` | opcional: medidas usadas pela cena e pelas contas |
| `narracao.txt` | texto falado, se houver |
| `palavras.json`, `narracao.mp3` | gerados por `narrar`; não edite |

## Tudo é função de t

O vídeo é fotografado quadro a quadro, fora de ordem. A função devolvida recebe `t` em segundos e põe **tudo** no lugar certo para aquele instante, sem depender do quadro anterior. Proibidos: `Math.random`, relógio, `setTimeout`, `requestAnimationFrame`, download durante a cena. Para sortear, `sorteio(semente)`.

## Marcos

Marcos são os instantes com nome. A cena usa `m.paralela`, **nunca um segundo escrito à mão**; é isso que permite trocar a narração sem refazer a cena.

```json
{ "nome": "paralela", "t": 14.9, "dura": 1.3, "fala": "Trace uma paralela", "ajuste": -0.2 }
```

- `t`: instante sem narração. `dura`: quanto a ação leva; nada começa antes de ela acabar.
- `fala`: trecho exato do `narracao.txt`; com voz, a ação começa quando ele é dito. Os trechos são procurados em ordem.
- `ajuste`: segundos a mais ou a menos em relação à fala.
- Marco sem `fala` mantém a distância do anterior.
- Dentro de uma ação, use deslocamentos pequenos: `passo(t, m.cores + 0.5, 0.75)`.
- Com voz o intervalo entre marcos aumenta: a câmera deve ir até o marco seguinte devagar, para nada parecer congelado.

## Tempo (`motor/tempo.js`)

`passo(t, inicio, duracao)` vai de 0 a 1 · `janela(t, inicio, fim)` liga e desliga · `arco(p)` sobe e desce · `mix(a, b, p)` · `chaves([[t, v…], …], t)` interpola quadros-chave em ordem crescente.

## Textos

Ficam no `video.json` e entram palavra por palavra:

```json
{ "de": "soma", "ate": "sempre", "texto": "Área: $A = \\pi r^2$", "lugar": "conta", "estilo": "formula", "atraso": 1 }
```

- `lugar`: `topo` (padrão), `conta` ou `nota` (ressalva pequena: "medidas arredondadas", "fora de escala"). Um texto por lugar de cada vez. `estilo`: `titulo` ou `formula`.
- Fórmula sempre entre `$…$` (KaTeX); no JSON a barra é dobrada. Atalhos em `macros`, com a cor da paleta: `"\\ALFA": "\\textcolor{@cor1}{\\alpha}"`.
- Até 10 palavras. Tempo na tela: pelo menos 1,5 s mais 0,3 s por palavra.
- Número que muda durante a cena: `palco.textoVivo("conta", "vivo")`.
- `"legenda": true` mostra a narração escrita embaixo.
- `final`: segundos depois da última ação. `veu`: escurece o fundo atrás do texto. `horizontal: "lado"`: desenho à esquerda e texto à direita.

## Cores

A cena recebe `cores` e **só usa cores dela**; assim o professor troca a paleta sem refazer a animação.

`fundo` · `texto` · `destaque` (o que merece atenção) · `cor1` a `cor4` (grandezas) · `mesa` e `papel` (3D)

Dê nome às grandezas no `video.json`, com `"cores": { "alfa": "cor1" }`: a cena usa `cores.alfa` e o SVG, `var(--alfa)`. Cor intermediária: `misturar(a, b, p)`; letra sobre uma cor: `letraSobre(cor)`, as duas de `motor/estilo.js`.

## Dois formatos, uma cena

Componha primeiro o horizontal, que é o padrão. Trate o vertical quando a pessoa pedir; antes disso, a cena não precisa dele.

Use `palco.vertical` só para escolher **enquadramento e disposição**, nunca para mudar a matemática.

| | Vertical 1080×1920 | Horizontal 1920×1080 |
|---|---|---|
| Desenho | entre y = 540 e 1230, x até 880 | `topo`: abaixo de y = 200 · `lado`: x até 1060 |
| Composição | peças empilhadas | peças lado a lado |

No vertical, a parte de baixo é coberta pelos botões e pela legenda dos aplicativos; deixe-a sem informação.

## Efeitos sonoros: só a pedido

O padrão é sem efeitos. Se a pessoa pedir, crie `sons.mjs` com `export default function sons(s, m) { … }`; para tirar, apague o arquivo.

Um som por acontecimento visível, no instante do contato: `s.toque(t)`, `s.sopro(t, duracao)`, `s.rasgo(t)`, `s.risco(t, duracao)`, `s.nota(t, frequencia)`, `s.acorde(t)`. Notas que sobem (523, 659, 784 Hz) dão sensação de progresso. Com narração, o volume cai sozinho.

Não copie a cena de um exemplo para outro assunto: use as peças do motor e invente a imagem do assunto. Peça usada em dois ou três vídeos pode ir para `motor/`, com teste.
