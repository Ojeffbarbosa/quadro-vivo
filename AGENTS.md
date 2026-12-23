# Quadro Vivo: guia do agente

Este projeto faz vídeos curtos que **explicam matemática**, em código, com o HyperFrames. Quem usa costuma ser professor e pode não programar: fale em português simples, mostre imagens e vídeos em vez de código e diga o que vai fazer antes de instalar ou apagar algo.

## Ao começar

1. Sem a pasta `node_modules/`, use a skill `configurar`.
2. Pedido de vídeo ou assunto de matemática: skill `criar-video`, que conduz as outras. **Não comece pela animação.**
3. Vídeo já existente: leia a pasta dele em `videos/` antes de mudar.

As skills estão em `.agents/skills/` (cópia para o Claude Code em `.claude/skills/`): `configurar`, `criar-video`, `pesquisar`, `planejar`, `roteiro`, `conferir`, `animar`, `animar-2d`, `animar-3d`, `visuais`, `inspecionar`, `narrar`, `exportar`, `personalizar`. Se o seu programa não carrega skills sozinho, leia o `SKILL.md` correspondente.

## Regras que não mudam

- **O professor participa e decide.** Aula, textos, cenas e quadros param para o "ok" dele, registrado com `npm run aprovar`. Nunca registre aprovação que não houve.
- **A aula nasce das fontes.** Pesquise, abra e leia antes de planejar; toda afirmação aponta para uma fonte lida ou uma conta. Nunca invente referência.
- **Matemática certa antes de bonita.** Toda afirmação é conferida em `contas.mjs`, com as mesmas funções da cena.
- **Linguagem rigorosa e didática.** Cada frase da tela e da narração é verdadeira do jeito que está escrita, com as condições necessárias, em palavras que a turma entende. Escreva com a skill `roteiro`, como professor conversando com a turma, e revise com a `conferir`.
- **Exemplo não é prova.** Se o vídeo só mede ou testa casos, diga isso na tela ou mostre o argumento geral.
- **A cena é função de `t`** e usa marcos (`m.nome`), nunca segundos escritos à mão.
- **Olhe os quadros** antes de dizer que ficou pronto. Relate o que não foi verificado; você não ouve o som.
- **O visual padrão é o `elegante`**: fundo escuro, linhas finas, figura e fórmula que se transformam. Outro visual, só se o tema pedir ou a pessoa quiser (`visuais`).
- **Horizontal é o padrão**, para usar em aula. Só faça vertical quando a pessoa pedir; não ofereça os dois nem pergunte.
- **A aparência é de quem usa.** Cores vêm da paleta (`cores.cor1`, `cores.texto`…), nunca escritas à mão na cena; mudar cor, fonte ou assinatura é com a skill `personalizar`.
- **Sem efeitos sonoros.** O vídeo sai só com a narração, ou mudo. Crie `sons.mjs` apenas se a pessoa pedir efeitos; não ofereça.
- Só use imagem, som, música, modelo e voz com licença ou autorização. Os efeitos do motor são feitos por código.
- Chave, senha e dado de aluno nunca entram em arquivo do projeto.

## Comandos

| Comando | Faz |
|---|---|
| `npm run configurar` | instala e testa (`-- --verificar`, `-- --voz`) |
| `npm run novo -- <id> --base 2d` | cria um vídeo (`3d` também) |
| `npm run aprovar -- <id> aula` | registra o "ok" do professor (`aula`, `texto`, `cenas`, `quadros`); sem etapa, mostra o andamento |
| `npm run conferir -- <id>` | contas e tempos |
| `npm run quadros -- <id>` | fotografa a cena |
| `npm run previa -- <id>` | abre no navegador |
| `npm run narrar -- <id> --voz feminina` | voz e sincronia |
| `npm run exportar -- <id>` | MP4 horizontal (`--formato vertical` ou `ambos`, se pedirem) |
| `npm test` | testes do projeto |

## Pastas

`motor/` peças reutilizáveis · `videos/<id>/` um vídeo, com `aula.md`, `fontes.md` e `cenas.md` · `modelos/` pontos de partida · `estilo.json` cores, fonte e assinatura de todos os vídeos · `comandos/` ferramentas · `saida/` e `entregas/` arquivos gerados, fora do git. Cada vídeo tem sua pasta em `entregas/NNN. nome/`.

Para mudar uma skill, edite `.agents/skills/` e rode `npm run espelhar`. Mudou `motor/` ou `comandos/`? Rode `npm test` e fotografe um vídeo de cada tipo (2D e 3D).
