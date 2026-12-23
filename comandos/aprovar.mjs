// Registra o "ok" do professor: npm run aprovar -- <id> aula|texto|cenas|quadros [--nota "…"] [--dispensada]
// Sem a etapa, só mostra o andamento.
import { argumentos, lerVideo } from "./_apoio.mjs";
import { andamento, aprovar, fontes } from "./_andamento.mjs";
const { pos: [id, etapa], op } = argumentos(["nota"]), { pasta, video } = lerVideo(id, { semVoz: true });
if (video.exemplo) console.log("Este é um exemplo do projeto e não passa por aprovação.");
else {
  const l = etapa ? aprovar(pasta, etapa, { nota: op.nota, dispensada: !!op.dispensada }) : andamento(pasta);
  for (const a of l) console.log(`${{ aprovada: "✓", mudou: "↻", falta: "·" }[a.situacao]} ${a.etapa}: ${a.nome}${a.situacao === "mudou" ? " (mudou depois de aprovada; mostre de novo)" : a.em ? ` (${a.dispensada ? "dispensada" : "aprovada"} em ${a.em}${a.nota ? `, "${a.nota}"` : ""})` : ""}`);
}
const nao = fontes(pasta).filter((f) => !f.aberta); if (nao.length) console.log(`⚠ fontes que ninguém abriu ainda: ${nao.map((f) => f.nome).join("; ")}. Avise o professor.`);
