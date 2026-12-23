"""python3 testes/voz_test.py — testa a transferência dos tempos, sem precisar do Whisper."""
import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent / "comandos"))
from voz import puladas, transferir


def ouvidas(*ps): return [{"p": p, "i": i * 1.0, "f": i + 0.8} for i, p in enumerate(ps)]


class Transferir(unittest.TestCase):
    def test_igual(self):
        r, c = transferir("Olha só, meia volta.", ouvidas("olha", "só", "meia", "volta"))
        self.assertEqual([x["p"] for x in r], ["Olha", "só,", "meia", "volta."]); self.assertEqual(r[2]["i"], 2.0); self.assertEqual(c, 1)

    def test_numero_por_extenso(self):
        r, _ = transferir("são cento e oitenta graus", ouvidas("são", "180", "graus"))
        self.assertEqual(r[1]["i"], 1.0); self.assertAlmostEqual(r[3]["f"], 1.8); self.assertEqual(r[4]["i"], 2.0)

    def test_palavra_pulada_e_ordem(self):
        r, c = transferir("a b c d", ouvidas("a", "d")); self.assertLess(c, 1)
        self.assertTrue(all(x["i"] <= y["i"] and x["f"] >= x["i"] for x, y in zip(r, r[1:])))

    def test_avisa_frase_pulada(self):
        self.assertEqual(puladas("Um dois. Divida tudo por ele. Fim", ouvidas("um", "dois", "fim")), ["Divida tudo por ele."])
        self.assertEqual(puladas("são cento e oitenta graus", ouvidas("são", "180", "graus")), [])


unittest.main()
