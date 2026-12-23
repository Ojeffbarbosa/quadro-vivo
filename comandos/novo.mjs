// Cria a pasta de um vídeo: npm run novo -- meu-tema [--base 2d|3d]
import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RAIZ, argumentos, parar } from "./_apoio.mjs";
const { pos: [id], op } = argumentos(["base"]), base = op.base ?? "2d";
if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) parar("Uso: npm run novo -- nome-do-video [--base 2d|3d]  (minúsculas sem acento, com hífens)");
if (!["2d", "3d"].includes(base)) parar("--base aceita 2d ou 3d."); const d = join(RAIZ, "videos", id); if (existsSync(d)) parar(`videos/${id} já existe.`);
cpSync(join(RAIZ, "modelos", base), d, { recursive: true }); cpSync(join(RAIZ, "modelos/planejamento"), d, { recursive: true });
console.log(`✓ videos/${id}/ criado (base ${base}). Comece por videos/${id}/aula.md e fontes.md.`);
