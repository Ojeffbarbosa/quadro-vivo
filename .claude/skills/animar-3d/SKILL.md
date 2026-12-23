---
name: animar-3d
description: Estúdio 3D do Quadro Vivo em Three.js — câmera, luz, base de corte, régua, papel que rasga, giz, letras e sólidos. Use para sólidos, cortes e experiências com objetos, depois de ler a skill animar.
---

# Animar em 3D

O plano da matemática é o chão: o ponto (x, y) fica em `(x, altura, -y)` no Three.js.

```js
import { THREE, criarEstudio, baseDeCorte, regua, giz, arcoGiz, letra, sombra } from "../../motor/tres/estudio.js";
import { recortarPapel } from "../../motor/tres/papel.js";
const e = criarEstudio(palco); baseDeCorte(e);
return (t) => { /* poses */ e.enquadrar(chaves(cam, t)); e.desenhar(); };
```

## Câmera

`e.enquadrar([x, y, largura, elevacao, giro, altura])`: ponto do plano no centro, unidades visíveis de lado a lado, graus (90 = vista de cima), radianos e altura do alvo.

- Quadros-chave ligados aos marcos: `[m.paralela, 0, 1.3, 5.2, 80, 0]`, em ordem crescente de tempo.
- De perto na ação, aberta na conclusão. Vista de cima (75 a 85°) quando a medida importa, porque a perspectiva deforma ângulos.
- No vertical a largura vista é cerca de 60% da usada no horizontal.

## Peças

| Peça | Uso |
|---|---|
| `recortarPapel(vertices, [{ cor: cores.cor1, texto }], raio, { papel: cores.papel })` | polígono convexo anti-horário; devolve `{ folha, corpo, pontas, setores }` |
| `ponta.por({ x, y, h, rot, dobra, pinta, tomba })` | x, y do vértice; altura; giro; curvatura; pintura de 0 a 1 |
| `ponta.copiar()` | outra ponta igual; acrescente `copia.obj` à cena |
| `regua(e, comprimento)` | borda graduada em z = centro − 0,275 |
| `giz(e)` | `(P, Q, p, origem)` risca de P a Q |
| `arcoGiz(e, { ini, ab, raio })` | `(centro, p)` |
| `letra(texto)` | rótulo deitado no plano |
| `criarEtiquetas(palco, e)` | devolve `nova(tex, classe, estilo)`, que cria uma fórmula presa a um ponto do 3D: `({ x, y, h }, opacidade)`, depois de `e.enquadrar`; classes `bola` e `placa` |
| `sombra(malha)` | faz a malha lançar e receber sombra |

Sólidos: geometrias do Three.js com `MeshStandardMaterial({ color: cores.cor1 })` e `sombra(…)`, acrescentadas com `e.cena.add`.

## Boas práticas

- Objeto em movimento sai do plano: some `altura * arco(p)`; a sombra mostra que ele voa.
- Superfícies no mesmo nível piscam. Separe por 0,005 ou mais.
- Ação importante não passa atrás do texto do topo.
- Letras em textura precisam das fontes do KaTeX, já carregadas antes de `montar`.
- Crie geometrias e materiais uma vez, fora da função de t.
