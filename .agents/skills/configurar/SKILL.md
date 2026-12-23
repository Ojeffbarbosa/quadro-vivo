---
name: configurar
description: Instala e testa o que o Quadro Vivo precisa. Use na primeira vez que o projeto for aberto, quando não existir a pasta node_modules, quando um comando disser que falta algo ou quando a pessoa quiser narração pela primeira vez.
---

# Configurar

1. Rode `node --version`. Se o Node não existir ou for anterior ao 22.19, os comandos abaixo não funcionam: resolva o Node primeiro, como no passo 3. Depois veja o que falta, sem instalar nada:

   ```bash
   node comandos/configurar.mjs --verificar
   ```

2. Conte em linguagem simples o que será baixado e **peça permissão**: bibliotecas (cerca de 150 MB) e um navegador de renderização.
3. Se faltar Node ou ffmpeg, ofereça instalar você mesmo. São programas do sistema: diga o nome de cada um e o comando, e instale depois do "sim". Se a pessoa já pediu que você instalasse esses programas, o pedido vale como autorização.
   - Windows: `winget install OpenJS.NodeJS.LTS` e `winget install ffmpeg`.
   - macOS com Homebrew: `brew install node ffmpeg`.
   - Linux: `ffmpeg` pelo gerenciador de pacotes; o Node do sistema costuma ser antigo, então confira a versão e, se preciso, use o nvm ou o pacote de https://nodejs.org.
   - Se o comando pedir senha, a pessoa digita no terminal dela; nunca peça a senha na conversa.
   - Programa recém-instalado que não é encontrado: reabra o terminal ou o agente. Não use `sudo npm`.
4. Instale. O comando pula o que já existe e pode ser repetido:

   ```bash
   node comandos/configurar.mjs
   ```

5. Abra `saida/teste-instalacao/horizontal/folha.jpg` e confirme que aparece uma figura com texto legível. Sem ver a imagem, não diga que funcionou.

## Narração (só quando a pessoa quiser)

```bash
node comandos/configurar.mjs --voz
```

Precisa de Python 3.11 a 3.13 e de cerca de 1,1 GB: programas de voz, modelo de voz e, no primeiro uso, o modelo que reconhece as palavras. Fica tudo em `.ferramentas/`, dentro do projeto; apagar essa pasta desinstala.

## Se der errado

| Sintoma | O que fazer |
|---|---|
| Navegador recusado por permissão de pasta | Defina `HYPERFRAMES_CACHE_DIR` para uma pasta que só o usuário possa alterar |
| Cena 3D preta ou muito lenta | Computador sem placa de vídeo: use `--rascunho`, um formato por vez, ou a base 2D |
| `venv` ou `ensurepip` ausente no Linux | `sudo apt install python3-venv` |
| No Codex, download bloqueado | A área protegida não tem rede: peça aprovação para esse comando |

Pronto o ambiente, pergunte que assunto a pessoa quer explicar e use a skill `criar-video`.
