import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { RAIZ } from "../comandos/_apoio.mjs";
const base = join(RAIZ, ".agents/skills"), nomes = readdirSync(base), guia = readFileSync(join(RAIZ, "AGENTS.md"), "utf8"), scripts = JSON.parse(readFileSync(join(RAIZ, "package.json"), "utf8")).scripts;
const ler = (p) => readFileSync(p, "utf8").replaceAll("\r\n", "\n");
for (const n of nomes) test(`skill ${n}`, () => {
  const s = ler(join(base, n, "SKILL.md")), c = s.match(/^---\nname: (.+)\ndescription: (.+)\n---\n/); assert.ok(c, "cabeçalho inválido");
  assert.equal(c[1], n); assert.match(n, /^[a-z0-9]+(-[a-z0-9]+)*$/); assert.ok(n.length <= 64 && c[2].length <= 1024); assert.ok(!/: /.test(c[2]), "dois-pontos quebram o YAML"); assert.match(c[2], /Use /);
  assert.equal(s, ler(join(RAIZ, ".claude/skills", n, "SKILL.md")), "rode npm run espelhar"); assert.ok(guia.includes(`\`${n}\``), "falta no AGENTS.md");
});
test("comandos e arquivos citados existem", () => {
  for (const t of [guia, ler(join(RAIZ, "README.md")), ...nomes.map((n) => ler(join(base, n, "SKILL.md")))]) {
    for (const [, x] of t.matchAll(/npm run ([a-z]+)/g)) assert.ok(scripts[x], `npm run ${x} não existe`);
    for (const [x] of t.matchAll(/\b(?:comandos|motor|videos\/exemplo-[a-z]+)\/[\w/-]+\.(?:mjs|js|json)\b/g)) assert.ok(existsSync(join(RAIZ, x)), `${x} não existe`);
  }
});
