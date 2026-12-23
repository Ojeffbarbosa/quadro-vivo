#!/usr/bin/env python3
"""Voz local (Kokoro) e tempo de cada palavra (Whisper). Chamado por narrar.mjs.

    voz.py falar <texto.txt> <saida.wav> --voz pf_dora --modelo <onnx> --vozes <bin> [--velocidade 1.0]
    voz.py alinhar <texto.txt> <audio> <palavras.json> [--modelo small]
"""
import argparse, difflib, json, re, sys, unicodedata
from pathlib import Path


def chave(p):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", p.lower()))


def ler(arq):
    return " ".join(Path(arq).read_text(encoding="utf-8").split())


def falar(a):
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    k, partes = Kokoro(a.modelo, a.vozes), []
    frases = [f for f in re.split(r"(?<=[.!?])\s+", ler(a.texto)) if chave(f)]
    # frase muito curta sai com voz ruim: junta com a seguinte
    juntas = []
    for f in frases:
        if juntas and len(juntas[-1]) < 30: juntas[-1] += " " + f
        else: juntas.append(f)
    taxa = 24000
    for f in juntas:
        som, taxa = k.create(f, voice=a.voz, speed=a.velocidade, lang="pt-br")
        partes += [som, np.zeros(int(taxa * 0.32), dtype=som.dtype)]
    sf.write(a.saida, np.concatenate(partes), taxa)


def transferir(texto, ouvidas):
    """Passa os tempos do que o Whisper ouviu para o texto escrito. Devolve (palavras, fração casada)."""
    escritas = [p for p in texto.split() if chave(p)]
    A, B = [chave(p) for p in escritas], [chave(o["p"]) for o in ouvidas]
    tempo, casadas = [None] * len(A), 0
    for tipo, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tipo == "equal":
            for i, j in zip(range(i1, i2), range(j1, j2)): tempo[i] = (ouvidas[j]["i"], ouvidas[j]["f"]); casadas += 1
        elif tipo == "replace":  # "cento e oitenta" ouvido como "180": divide o trecho pelo tamanho das palavras
            ini, fim, tam = ouvidas[j1]["i"], ouvidas[j2 - 1]["f"], [len(x) + 1 for x in A[i1:i2]]
            pos = ini
            for i, n in zip(range(i1, i2), tam):
                d = (fim - ini) * n / sum(tam); tempo[i] = (pos, pos + d); pos += d
            casadas += (i2 - i1) * (difflib.SequenceMatcher(None, "".join(A[i1:i2]), "".join(B[j1:j2])).ratio() > 0.6)
    # palavras que o Whisper pulou: encaixa entre as vizinhas
    i = 0
    while i < len(tempo):
        if tempo[i] is None:
            f = i
            while f < len(tempo) and tempo[f] is None: f += 1
            a = tempo[i - 1][1] if i else 0.0
            b = tempo[f][0] if f < len(tempo) else a + 0.3 * (f - i)
            for n in range(i, f): tempo[n] = (a + (b - a) * (n - i) / (f - i), a + (b - a) * (n - i + 1) / (f - i))
            i = f
        else: i += 1
    saida, antes = [], 0.0
    for p, (x, y) in zip(escritas, tempo):
        x = max(x, antes); y = max(y, x); antes = x
        saida.append({"p": p, "i": round(float(x), 3), "f": round(float(y), 3)})
    return saida, casadas / max(1, len(A))


def cortes(onda, taxa=16000, minimo=5.0, pausa=0.25):
    """Divide o áudio no meio das pausas. Em blocos longos, o Whisper às vezes salta uma frase inteira."""
    import numpy as np
    q = taxa // 50; n = len(onda) // q
    if n == 0: return [(0, len(onda))]
    forca = np.sqrt((onda[:n * q].reshape(n, q) ** 2).mean(axis=1)); calmo = forca < max(1e-4, 0.04 * float(np.percentile(forca, 95)))
    pontos, ini, i = [], 0, 0
    while i < n:
        if not calmo[i]: i += 1; continue
        f = i
        while f < n and calmo[f]: f += 1
        meio = (i + f) // 2 * q
        if (f - i) * q >= pausa * taxa and meio - ini >= minimo * taxa and len(onda) - meio >= taxa: pontos.append((ini, meio)); ini = meio
        i = f
    return pontos + [(ini, len(onda))]


def puladas(texto, ouvidas, minimo=3):
    """Trechos escritos com `minimo` palavras ou mais que não foram ouvidos: o tempo deles é só estimado."""
    escritas = [p for p in texto.split() if chave(p)]
    ops = difflib.SequenceMatcher(None, [chave(p) for p in escritas], [chave(o["p"]) for o in ouvidas], autojunk=False).get_opcodes()
    return [" ".join(escritas[i1:i2]) for tipo, i1, i2, j1, j2 in ops if tipo != "equal" and (i2 - i1) - 2 * (j2 - j1) >= minimo]


def alinhar(a):
    import subprocess, numpy as np
    from faster_whisper import WhisperModel
    texto = ler(a.texto)
    # decodifica com o ffmpeg: não depende da versão do PyAV
    cru = subprocess.run(["ffmpeg", "-v", "error", "-i", a.audio, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], stdout=subprocess.PIPE, check=True).stdout
    onda = np.frombuffer(cru, np.int16).astype(np.float32) / 32768
    modelo, ouvidas = WhisperModel(a.modelo, device="cpu", compute_type="int8"), []
    for x, y in cortes(onda):
        segs, _ = modelo.transcribe(onda[x:y], language="pt", word_timestamps=True, condition_on_previous_text=False)
        ouvidas += [{"p": w.word.strip(), "i": x / 16000 + w.start, "f": x / 16000 + min(w.end, (y - x) / 16000)} for s in segs for w in s.words if chave(w.word)]
    if not ouvidas: sys.exit("O Whisper não ouviu nenhuma palavra no áudio.")
    palavras, casou = transferir(texto, ouvidas)
    Path(a.saida).write_text("[\n" + ",\n".join(" " + json.dumps(p, ensure_ascii=False) for p in palavras) + "\n]\n", encoding="utf-8")
    print(json.dumps({"casou": casou, "puladas": puladas(texto, ouvidas), "ouvido": " ".join(o["p"] for o in ouvidas)}, ensure_ascii=False))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); s = ap.add_subparsers(dest="acao", required=True)
    f = s.add_parser("falar"); f.add_argument("texto"); f.add_argument("saida"); f.add_argument("--voz", default="pf_dora"); f.add_argument("--modelo", required=True); f.add_argument("--vozes", required=True); f.add_argument("--velocidade", type=float, default=1.0)
    l = s.add_parser("alinhar"); l.add_argument("texto"); l.add_argument("audio"); l.add_argument("saida"); l.add_argument("--modelo", default="small")
    a = ap.parse_args(); {"falar": falar, "alinhar": alinhar}[a.acao](a)
