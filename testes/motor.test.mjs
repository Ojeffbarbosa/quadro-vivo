import assert from "node:assert/strict";
import { test } from "node:test";
import { area, grausInteiros, girar, rad, setores } from "../motor/geometria.js";
import { acharFala, resolverMarcos } from "../motor/marcos.js";
import { amostrar, parte } from "../motor/plano.js";
import { parear, saltos } from "../motor/formulas.js";
import { formula } from "../motor/textos.js";
import { chaves, passo } from "../motor/tempo.js";
const fala = (s, d = 0.5) => s.split(" ").map((p, i) => ({ p, i: i * d, f: i * d + 0.4 }));
test("ângulos internos somam (n-2)·180° em polígonos convexos", () => { for (let n = 3; n < 9; n++) { const V = Array.from({ length: n }, (_, i) => ({ x: 2 * Math.cos((2 * Math.PI * i) / n), y: Math.sin((2 * Math.PI * i) / n) })); assert.ok(Math.abs(setores(V).reduce((s, x) => s + x.ab, 0) - (n - 2) * Math.PI) < 1e-9); } });
test("vértices no sentido horário são recusados", () => assert.throws(() => setores([{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 0 }]), /anti-horário/));
test("área e giro", () => { assert.equal(area([{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 2 }]), 2); const p = girar({ x: 1, y: 0 }, { x: 0, y: 0 }, rad(90)); assert.ok(Math.abs(p.x) < 1e-12 && Math.abs(p.y - 1) < 1e-12); });
test("arredondar não muda a soma", () => assert.equal(grausInteiros([rad(59.5), rad(59.5), rad(61)]).reduce((a, b) => a + b), 180));
test("tempo: extremos e quadros-chave", () => { assert.equal(passo(0, 1, 1), 0); assert.equal(passo(3, 1, 1), 1); assert.deepEqual(chaves([[0, 1], [2, 3]], 1), [2]); assert.deepEqual(chaves([[0, 1], [2, 3]], 9), [3]); });
const M = [{ nome: "a", t: 0, dura: 1 }, { nome: "b", t: 2, dura: 1, fala: "a base" }, { nome: "c", t: 3.5, dura: 1 }, { nome: "d", t: 5, dura: 1, fala: "a base" }];
test("sem narração valem os tempos escritos", () => assert.deepEqual(resolverMarcos(M, null, 1).tempos, { a: 0, b: 2, c: 3.5, d: 5 }));
test("com narração o marco espera a fala; sem fala, mantém a distância; repetição segue a ordem", () => { const r = resolverMarcos(M, fala("um dois três quatro cinco seis trace a base bem reta e agora olhe A Base, fim"), 1); assert.equal(r.tempos.b, 3.5); assert.equal(r.tempos.c, 5); assert.equal(r.tempos.d, 7); assert.deepEqual(r.avisos, []); assert.ok(r.duracao >= 8.5); });
test("fala cedo demais: a ação espera e o aviso aparece", () => { const r = resolverMarcos([{ nome: "a", t: 0, dura: 3 }, { nome: "b", t: 3, dura: 1, fala: "dois" }], fala("um dois"), 1); assert.equal(r.tempos.b, 3); assert.equal(r.avisos.length, 1); });
test("fala inexistente e marcos sobrepostos dão erro claro", () => { assert.throws(() => resolverMarcos(M, fala("nada aqui")), /não aparece na narração/); assert.throws(() => resolverMarcos([{ nome: "a", t: 0, dura: 3 }, { nome: "b", t: 1 }]), /antes de/); });
test("acento, maiúscula e pontuação não atrapalham", () => assert.deepEqual(acharFala(fala("Olha: o Ângulo reto!"), "angulo reto"), { i: 2, fim: 3 }));
test("linha riscada em parte e reamostrada", () => {
  const L = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }]; assert.deepEqual(parte(L, 0.5).at(-1), { x: 2, y: 0 }); assert.equal(parte(L, 1), L); assert.deepEqual(amostrar(L, 5).map((P) => P.x + P.y), [0, 1, 2, 3, 4]);
  const q = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }], a = amostrar(q, 9, true); assert.deepEqual(a[0], q[0]); assert.deepEqual(a[8], q[0]); assert.deepEqual(a[4], q[2]);
});
test("partes da fórmula viva recebem nome", () => { const h = formula("\\frac{\\k{a}{x}^2}{\\k{b}{h}}"); assert.match(h, /parte k-a/); assert.match(h, /parte k-b/); });
const S = (l) => l.map(([txt, segue]) => ({ txt, segue }));
test("sinais das fórmulas: = segue =, e + ou − acompanha o seu termo", () => {
  assert.deepEqual(parear(S([["+", "k-b"], ["="]]), S([["="], ["−", "k-b"]])), [[1, 0], [0, 1]]); // a+b=c vira a=c−b
  assert.deepEqual(parear(S([["+", "k-b"], ["+", "k-c"]]), S([["+", "k-c"], ["+", "k-b"]])), [[0, 1], [1, 0]]); // termos trocam de lugar
  assert.deepEqual(parear(S([["+", "k-d"], ["="]]), S([["="], ["−", "k-q"]])), [[1, 0], [0, 1]]); // sobrou um de cada lado
  assert.deepEqual(parear(S([["="]]), S([["+", "k-a"], ["="]])), [[0, 1]]); // sinal novo não nasce do =
});
test("na fórmula, só salta quem troca de lado", () => {
  const q = (x, y = 0) => ({ x, y, h: 100 });
  assert.deepEqual(saltos([[q(0), q(400)], [q(200), q(100)], [q(300), q(200)]]), [105, 0, 0]);
  assert.deepEqual(saltos([[q(0), q(50)], [q(200), q(260)]]), [0, 0]);
});
