---
name: personalizar
description: Muda a aparência dos vídeos, como cores, tema, fundo, fonte, tamanho do texto e assinatura do professor ou da escola. Use quando a pessoa pedir outra cor, fundo claro, as cores da escola, outra letra, o nome dela no vídeo ou disser que não gostou do visual.
---

# Personalizar

Não mexa em `cena.js` para mudar cor: a cena lê a paleta.

## Onde mudar

- **Todos os vídeos** ("meus vídeos", "sempre", "a minha escola"): `estilo.json`.
- **Só um vídeo** ("neste vídeo"): o mesmo conteúdo dentro de `"estilo": { … }` no `video.json` dele.
- Se não ficar claro e houver um vídeo em andamento, mude só esse e diga que pode virar padrão.

```json
{
  "tema": "branco",
  "cores": { "cor1": "#5b2a86", "destaque": "#d02c12" },
  "fonte": "inter",
  "tamanhoTexto": 1.1,
  "assinatura": "Nome do professor · Nome da escola"
}
```

O vídeo vence o `estilo.json`, que vence o tema. Escreva só o que muda.

| Tema | Fica |
|---|---|
| `elegante` | fundo quase preto, linhas claras e cores vivas (padrão) |
| `noite` | escuro azulado, mesa verde-azulada no 3D |
| `lousa` | verde de quadro, tons de giz |
| `azul` | azul de planta técnica |
| `papel` | creme, letra escura |
| `branco` | branco; o melhor em sala clara ou projetor fraco |

| Cor | Onde aparece |
|---|---|
| `fundo`, `texto` | fundo do 2D; textos, linhas e giz |
| `mesa`, `papel` | chão e folhas do 3D |
| `destaque` | arcos e o que pede atenção |
| `cor1` a `cor4` | grandezas: a 1ª, a 2ª… (veja `cores` no `video.json`) |

## Passos

1. Traduza o pedido. "Troque o laranja" pede saber quem é laranja: olhe a paleta em uso. Cores da escola: peça o código ou uma imagem do logotipo; sem isso, proponha tons próximos.
2. Para fundo claro, parta de `branco` ou `papel`, que já têm cores escuras o bastante. Não troque só o `fundo` de um tema escuro.
3. Rode `npm run conferir -- <id>`. Aviso de contraste ou de cores parecidas: ajuste o tom, mantendo a cor pedida reconhecível, e conte o que mudou.
4. Rode `npm run quadros -- <id>`, **olhe** e mostre a folha. Confira o texto sobre o fundo e, com `tamanhoTexto` maior que 1, se nada foi cortado.
5. Aprovado, exporte. Vídeos prontos só mudam se forem exportados de novo: pergunte se a pessoa quer refazer os antigos.

## Fonte

Qualquer uma do Fontsource, pelo nome em minúsculas com hífen:

```bash
npm install --save-exact @fontsource/open-sans
```

Depois, `"fonte": "open-sans"`. Boas para aula: `open-sans`, `nunito`, `montserrat`, `lexend`. As fórmulas continuam na fonte de matemática.

`tamanhoTexto` vai de 0.8 a 1.25.
