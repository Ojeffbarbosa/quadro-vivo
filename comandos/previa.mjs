// Abre o vídeo no navegador, com linha do tempo: npm run previa -- <id> [--formato vertical]
import { argumentos, hyperframes, lerVideo } from "./_apoio.mjs";
import { construir } from "./construir.mjs";
const { pos, op } = argumentos(["formato"]), v = lerVideo(pos[0], { semVoz: op["sem-voz"] }), [s] = await construir(v, [op.formato ?? "horizontal"]);
console.log("Prévia aberta. Ctrl+C encerra. Depois de mudar a cena, rode de novo."); await hyperframes(["preview", "--foreground"], { cwd: s.pasta, mostrar: true });
