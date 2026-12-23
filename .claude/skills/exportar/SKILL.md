---
name: exportar
description: Gera o MP4 final, horizontal por padrão ou vertical a pedido, depois de conferir contas e layout, e audita tamanho, duração e som. Use quando a pessoa aprovar os quadros ou pedir o arquivo do vídeo.
---

# Exportar

```bash
npm run exportar -- <id>                                  # horizontal, o padrão
npm run exportar -- <id> --formato vertical               # só quando a pessoa pedir (ou ambos)
npm run exportar -- <id> --rascunho                       # rápido, para ver o movimento
npm run exportar -- <id> --sem-voz                        # versão sem narração
```

O vídeo final só sai com as quatro aprovações em dia; o rascunho sai sempre. O comando roda as contas, verifica o layout, renderiza e audita. Cada vídeo tem uma pasta numerada: `entregas/003. nome do video/`. A aula e as fontes vão junto, para o professor consultar. Os rascunhos ficam na subpasta `rascunhos/`.

- **✗ bloqueia.** Corrija a causa; não contorne o verificador.
- **⚠ é para olhar.** Avisos de área segura no vertical importam se a informação for essencial. "Conteúdo na borda" é normal em cena 3D cheia.
- Cena 3D sem placa de vídeo pode demorar. Avise a pessoa e exporte um formato por vez.

Entregue os caminhos completos dos arquivos, a duração e o que ficou pendente. Peça que ela assista com som antes de publicar: movimento e áudio não aparecem nos quadros.
