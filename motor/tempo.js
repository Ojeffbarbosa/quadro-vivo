// Funções de tempo. Todas são puras: o mesmo t dá sempre o mesmo valor.
export const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, p) => a + (b - a) * p;
export const suave = (x) => ((x = limitar(x)), x * x * x * (x * (6 * x - 15) + 10));
/** Vai de 0 a 1 entre `inicio` e `inicio + duracao`, com partida e chegada macias. */
export const passo = (t, inicio, duracao) => suave((t - inicio) / duracao);
/** Liga em `inicio` e desliga em `fim`. */
export const janela = (t, inicio, fim, d = 0.4) => passo(t, inicio, d) * (1 - passo(t, fim, d));
/** Sobe e desce uma vez enquanto p vai de 0 a 1 (altura de um salto, por exemplo). */
export const arco = (p) => Math.sin(Math.PI * p);
/** Interpola quadros-chave [[t, v1, v2...], ...]. Os tempos precisam ser crescentes. */
export function chaves(lista, t) {
  let i = lista.findIndex((k) => k[0] > t);
  if (i < 0) return lista.at(-1).slice(1);
  if (i === 0) return lista[0].slice(1);
  const a = lista[i - 1], b = lista[i], p = suave((t - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((v, n) => mix(v, b[n + 1], p));
}
/** Sorteio com semente: use no lugar de Math.random(), que é proibido nas cenas. */
export const sorteio = (semente) => () => (semente = (semente * 16807) % 2147483647) / 2147483647;
