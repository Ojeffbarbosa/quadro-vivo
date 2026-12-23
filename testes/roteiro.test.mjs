import assert from "node:assert/strict";
import { test } from "node:test";
import { vozesDiferem } from "../comandos/conferir.mjs";
test("marcações de emoção não contam como palavras", () => assert.equal(vozesDiferem("Deu certo nos três? Falta provar.", "[curious] Deu certo nos três? [short pause]\n\nFalta provar."), null));
test("palavra trocada, faltando ou sobrando é apontada", () => {
  assert.deepEqual(vozesDiferem("o ponto sobe", "o ponto desce"), { falado: "sobe", marcado: "desce" });
  assert.equal(vozesDiferem("o ponto sobe", "o ponto").marcado, "(fim)"); assert.equal(vozesDiferem("o ponto", "o ponto sobe").falado, "(fim)");
});
