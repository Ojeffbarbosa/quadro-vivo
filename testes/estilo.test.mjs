import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { RAIZ, listarVideos } from "../comandos/_apoio.mjs";
import { formula } from "../motor/textos.js";
import { TEMAS, contraste, letraSobre, resolverEstilo } from "../motor/estilo.js";
for (const tema in TEMAS) for (const veu of [false, true]) test(`tema ${tema} ${veu ? "3D" : "2D"} é legível`, () => assert.deepEqual(resolverEstilo({ tema }, { veu }).avisos, []));
test("o vídeo vence o estilo geral, que vence o tema", () => {
  const g = { tema: "elegante", cores: { cor1: "#abcdef", cor2: "#fff" } }; assert.equal(resolverEstilo(g).cores.cor1, "#abcdef"); assert.equal(resolverEstilo(g).cores.cor2, "#ffffff");
  assert.equal(resolverEstilo(g, { estilo: { cores: { cor1: "#123456" } } }).cores.cor1, "#123456"); assert.equal(resolverEstilo(g, { estilo: { tema: "branco" } }).cores.cor1, TEMAS.branco.cor1);
});
test("nomes do vídeo e fórmulas acompanham a paleta", () => { const r = resolverEstilo({ cores: { cor1: "#ff0000" } }, { cores: { alfa: "cor1" }, macros: { "\\A": "\\textcolor{@alfa}{a}" } }); assert.equal(r.cores.alfa, "#ff0000"); assert.equal(r.macros["\\A"], "\\textcolor{ff0000}{a}"); });
test("fórmula aceita cor que começa com qualquer algarismo", () => { for (const d of "0123456789abcdef") { const cor = `#${d}4a6b2`, r = resolverEstilo({ cores: { cor1: cor } }, { macros: { "\\A": "\\textcolor{@cor1}{a}" } }); assert.ok(formula("\\A+1", r.macros).includes(cor)); } });
test("escolha ruim avisa ou explica o erro", () => { assert.ok(resolverEstilo({ cores: { texto: "#222222" } }).avisos.length); assert.throws(() => resolverEstilo({ tema: "x" }), /Temas:/); assert.throws(() => resolverEstilo({ cores: { cor1: "azul" } }), /#1a2b3c/); assert.throws(() => resolverEstilo({ cores: { corr: "#000000" } }), /desconhecida/); });
test("contraste e cor da letra", () => { assert.ok(Math.abs(contraste("#000000", "#ffffff") - 21) < 1e-9); assert.equal(letraSobre("#ffff00"), "#1d1410"); assert.equal(letraSobre("#101060"), "#ffffff"); });
test("as cenas usam a paleta, sem cor escrita à mão", () => { for (const f of [...listarVideos().map((v) => `videos/${v}/cena.js`), "modelos/2d/cena.js", "modelos/3d/cena.js"]) assert.ok(!/#[0-9a-f]{6}\b|0x[0-9a-f]{6}/i.test(readFileSync(join(RAIZ, f), "utf8")), `${f}: use cores.cor1, cores.texto…`); });
