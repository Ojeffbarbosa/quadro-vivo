---
name: narrar
description: Coloca narração em um vídeo e sincroniza a cena com a fala, usando voz local gratuita, gravação própria ou áudio de outro serviço. Use quando a pessoa quiser voz, trocar a voz, mandar um áudio ou reclamar que fala e imagem estão fora de tempo.
---

# Narrar

A cena já funciona sem voz. A narração só muda **quando** cada marco acontece.

## 1. Texto

O texto falado se escreve com a skill `roteiro` e precisa do "ok" da etapa `texto` **antes** de gerar qualquer voz. Aqui, só confira:

- `narracao.txt` sem símbolo nem algarismo.
- Cada marco com ação tem um trecho em `fala`, no `video.json`, igual ao texto e na mesma ordem.
- Ritmo: 2,5 a 3 palavras por segundo. Ação de 4 s pede umas 10 palavras até a próxima.

## 2. Voz

| Opção | Comando |
|---|---|
| Local e grátis | `npm run narrar -- <id> --voz feminina` (ou `masculina`, `masculina2`; `--velocidade 1.1`) |
| Gravação da pessoa | `npm run narrar -- <id> --audio caminho/gravacao.m4a` |
| Outro serviço de voz | a pessoa cola o texto (`narracao-marcada.txt`, se houver), gera na conta dela com uma voz brasileira, ouve e manda o arquivo; use `--audio` |

Se faltar a instalação: `node comandos/configurar.mjs --voz` (skill `configurar`). Não peça senha nem chave de API. Use a voz de alguém só com autorização dessa pessoa.

## 3. Ler o resultado

- **85% ou mais das palavras reconhecidas:** siga. Menos que isso, o áudio difere do texto: corrija `narracao.txt` para o que foi dito.
- **"a fala chega em X s, mas a ação anterior só acaba em Y s":** alongue o texto antes desse trecho ou encurte a ação.
- **"a fala não aparece":** copie o trecho exato para `fala`.

Nunca edite `palavras.json`: ele é refeito a cada narração. Depois, `inspecionar` de novo, porque os tempos mudaram. Você não ouve o áudio: peça à pessoa que confira pronúncia e volume.

**Trocou a voz ou mexeu no áudio?** Os tempos mudaram, então faça um rascunho novo, mostre e espere o "ok" dos `quadros` de novo antes de exportar o final.

`--sem-voz` em `quadros` e `exportar` ignora a narração; assim o mesmo vídeo sai nas duas versões.
