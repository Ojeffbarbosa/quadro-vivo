// As skills moram em .agents/skills (Codex e outros). O Claude Code lê .claude/skills, que é cópia.
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { RAIZ, parar } from "./_apoio.mjs";
const de = join(RAIZ, ".agents/skills"), para = join(RAIZ, ".claude/skills");
const arvore = (d, p = "") => !existsSync(d) ? [] : readdirSync(d).sort().flatMap((f) => statSync(join(d, f)).isDirectory() ? arvore(join(d, f), `${p}${f}/`) : [`${p}${f}`]);
if (process.argv.includes("--verificar")) {
  const a = arvore(de), b = arvore(para); if (a.join() !== b.join() || a.some((f) => !readFileSync(join(de, f)).equals(readFileSync(join(para, f))))) parar("As skills do Claude estão diferentes das do Codex. Edite .agents/skills e rode: npm run espelhar");
  console.log(`✓ ${a.length} skills iguais para Claude Code e Codex`);
} else { rmSync(para, { recursive: true, force: true }); cpSync(de, para, { recursive: true }); console.log("✓ .claude/skills atualizada"); }
