// Marcos são os instantes da cena que têm nome. Sem narração, valem os tempos do
// video.json. Com narração, cada marco espera a sua fala, e a cena é a mesma.
export const chavePalavra = (p) => p.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");

/** Acha a frase nas palavras narradas, a partir da posição `de`. */
export function acharFala(palavras, frase, de = 0) {
  const alvo = frase.split(/\s+/).map(chavePalavra).filter(Boolean);
  for (let i = de; alvo.length && i + alvo.length <= palavras.length; i++)
    if (alvo.every((a, j) => chavePalavra(palavras[i + j].p) === a)) return { i, fim: i + alvo.length - 1 };
  return null;
}

/**
 * marcos: [{ nome, t, dura, fala?, ajuste? }]   palavras: [{ p, i, f }] ou null
 * Devolve { tempos, duracao, avisos }. Nenhuma ação começa antes de a anterior acabar.
 */
export function resolverMarcos(marcos, palavras = null, final = 1.5) {
  const tempos = {}, avisos = []; let pos = 0, livre = 0, anterior = null;
  for (const m of marcos) {
    if (!(m.t >= 0) || !m.nome) throw new Error(`Marco inválido: ${JSON.stringify(m)}`);
    if (m.nome in tempos) throw new Error(`Marco repetido: "${m.nome}"`);
    if (!palavras && anterior && m.t < anterior.t + (anterior.dura ?? 0) - 1e-6)
      throw new Error(`O marco "${m.nome}" (${m.t} s) começa antes de "${anterior.nome}" terminar (${anterior.t} + ${anterior.dura} s).`);
    let t = m.t;
    if (palavras) {
      // sem fala própria, mantém a distância que tinha do marco anterior
      t = anterior ? tempos[anterior.nome] + (m.t - anterior.t) : m.t;
      if (m.fala) {
        const a = acharFala(palavras, m.fala, pos);
        if (!a) throw new Error(`Marco "${m.nome}": a fala "${m.fala}" não aparece na narração depois do marco anterior. Ajuste "fala" no video.json para um trecho exato do narracao.txt.`);
        pos = a.fim + 1; t = Math.max(0, palavras[a.i].i + (m.ajuste ?? 0));
        if (t < livre - 0.4) avisos.push(`"${m.nome}": a fala chega em ${t.toFixed(1)} s, mas a ação anterior só acaba em ${livre.toFixed(1)} s. Alongue o texto antes de "${m.fala}" ou encurte a ação "${anterior.nome}".`);
        t = Math.max(t, livre);
      }
    }
    tempos[m.nome] = Math.round(t * 1000) / 1000; livre = t + (m.dura ?? 0); anterior = m;
  }
  const fimFala = palavras?.length ? palavras.at(-1).f : 0;
  return { tempos, duracao: Math.ceil((Math.max(livre, fimFala) + final) * 10) / 10, avisos };
}
