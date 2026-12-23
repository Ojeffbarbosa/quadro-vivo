import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { formatosPedidos, lerVideo, listarVideos, pastaDeEntrega } from "../comandos/_apoio.mjs";
import { cpSync, writeFileSync } from "node:fs";
import { andamento, aprovar, fontes } from "../comandos/_andamento.mjs";
import { RAIZ } from "../comandos/_apoio.mjs";
import { acharFala } from "../motor/marcos.js";
import { formula } from "../motor/textos.js";
for (const id of listarVideos()) test(`vídeo ${id}`, () => {
  const v = lerVideo(id, { semVoz: true }); assert.ok(v.duracao > 0);
  for (const f of ["cena.js", "contas.mjs"]) assert.ok(existsSync(join(v.pasta, f)), `falta ${f}`);
  assert.ok(!/Math\.random|Date\.now|performance\.now|requestAnimationFrame|setTimeout/.test(readFileSync(join(v.pasta, "cena.js"), "utf8")), "a cena só pode depender de t");
  for (const x of v.video.textos ?? []) { assert.ok(x.de in v.tempos && (!x.ate || x.ate in v.tempos), `marco desconhecido em "${x.texto}"`); for (const f of x.texto.match(/\$[^$]+\$/g) ?? []) formula(f.slice(1, -1), v.video.macros); }
  if (v.video.exemplo) for (const f of ["aula.md", "fontes.md", "cenas.md"]) assert.ok(!/PREENCHER/.test(readFileSync(join(v.pasta, f), "utf8")), f);
  assert.ok(fontes(v.pasta).length, "sem fontes");
  const n = join(v.pasta, "narracao.txt");
  if (existsSync(n)) { const p = readFileSync(n, "utf8").split(/\s+/).filter(Boolean).map((p) => ({ p })); let de = 0; for (const x of v.video.marcos) if (x.fala) { const a = acharFala(p, x.fala, de); assert.ok(a, `"${x.fala}" não está no narracao.txt depois do marco anterior`); de = a.fim + 1; } }
  if (existsSync(join(v.pasta, "narracao.mp3"))) lerVideo(id);
});
test("horizontal é o padrão; vertical só a pedido", () => { assert.deepEqual(formatosPedidos({}), ["horizontal"]); assert.deepEqual(formatosPedidos({ formato: "vertical" }), ["vertical"]); assert.equal(formatosPedidos({ formato: "ambos" }).length, 2); });
test("cada vídeo tem uma pasta numerada e sempre a mesma", () => {
  const b = mkdtempSync(join(tmpdir(), "qv-")), p = (id) => pastaDeEntrega(id, b).slice(b.length + 1);
  try { assert.equal(p("soma-angulos"), "001. soma angulos"); assert.equal(p("pitagoras"), "002. pitagoras"); assert.equal(p("soma-angulos"), "001. soma angulos"); } finally { rmSync(b, { recursive: true }); }
});
test("aprovação segue a ordem, recusa plano vazio e vence quando algo muda", () => {
  const d = mkdtempSync(join(tmpdir(), "qv-")), ver = () => andamento(d).map((a) => a.situacao).join(" ");
  try {
    cpSync(join(RAIZ, "modelos/2d"), d, { recursive: true }); cpSync(join(RAIZ, "modelos/planejamento"), d, { recursive: true });
    assert.throws(() => aprovar(d, "aula"), /por preencher/); assert.throws(() => aprovar(d, "cenas"), /Antes de "cenas" vem "aula"/); assert.throws(() => aprovar(d, "tudo"), /não existe/);
    for (const f of ["aula.md", "fontes.md", "cenas.md"]) writeFileSync(join(d, f), readFileSync(join(d, f), "utf8").replaceAll("PREENCHER", "ok"));
    assert.deepEqual(fontes(d).map((f) => f.aberta), [false]);
    for (const e of ["aula", "texto", "cenas", "quadros"]) aprovar(d, e); assert.equal(ver(), "aprovada aprovada aprovada aprovada");
    writeFileSync(join(d, "narracao.txt"), "fala nova"); assert.equal(ver(), "aprovada mudou aprovada aprovada");
    assert.throws(() => aprovar(d, "quadros"), /mudou depois de aprovada/); aprovar(d, "texto"); assert.equal(ver(), "aprovada aprovada aprovada aprovada");
  } finally { rmSync(d, { recursive: true }); }
});
