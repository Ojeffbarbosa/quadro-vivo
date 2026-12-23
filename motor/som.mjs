// Efeitos sonoros feitos por código, sem amostras de terceiros. Roda no Node.
import { sorteio } from "./tempo.js";
const F = 44100, TAU = 2 * Math.PI;
export class Mesa {
  constructor(duracao) { this.n = Math.ceil(F * duracao); this.m = new Float64Array(this.n); const r = sorteio(99); this.r = () => r() * 2 - 1; }
  som(i, d, f) { const a = Math.round(i * F), k = Math.round(d * F); for (let j = 0; j < k; j++) if (a + j >= 0 && a + j < this.n) this.m[a + j] += f(j / F, j / k); return this; }
  ruido(i, d, vol, corte, env) { let y = 0, z = 0; return this.som(i, d, (t, u) => { const c = 1 - Math.exp((-TAU * corte(u)) / F); y += c * (this.r() - y); z += c * 0.25 * (y - z); return (y - z) * vol * env(u); }); }
  /** Nota curta de marimba. */
  nota(i, freq, vol = 0.3, d = 1.6) { return this.som(i, d, (t, u) => vol * (1 - u) * Math.min(1, t * 400) * (Math.sin(TAU * freq * t) * Math.exp(-t * 4) + 0.35 * Math.sin(TAU * 3.98 * freq * t) * Math.exp(-t * 14))); }
  /** Conclusão: dó, mi, sol, dó. */
  acorde(i, vol = 0.22) { [523.25, 659.25, 783.99, 1046.5].forEach((f, j) => this.nota(i + j * 0.15, f, vol, 2.4)); return this; }
  /** Algo passa voando. */
  sopro(i, d = 0.9, v = 0.5) { return this.ruido(i, d, v, (u) => 500 + 1900 * Math.sin(Math.PI * u), (u) => Math.sin(Math.PI * u) ** 2); }
  /** Algo encosta na mesa. */
  toque(i, v = 0.6) { this.ruido(i, 0.07, v, () => 3200, (u) => (1 - u) ** 4); return this.som(i, 0.16, (t, u) => v * 0.5 * Math.sin(TAU * (150 - 60 * u) * t) * (1 - u) ** 3); }
  /** Papel rasgando. */
  rasgo(i, d = 0.62) { let g = 0; return this.ruido(i, d, 1.5, (u) => 5200 + 3500 * u, (u) => { g = this.r() > 0.982 ? 1 : g * 0.9965; return (0.25 + g) * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.6; }); }
  /** Lápis ou giz riscando. */
  risco(i, d = 0.6) { return this.ruido(i, d, 0.5, () => 6500, (u) => Math.abs(Math.sin(u * d * 26)) * Math.sin(Math.PI * u)); }
  wav() {
    const n = this.n, pico = Math.max(1e-9, this.m.reduce((a, x) => Math.max(a, Math.abs(x)), 0)), b = Buffer.alloc(44 + n * 2);
    b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(F, 24); b.writeUInt32LE(F * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
    const g = 0.8 / Math.max(0.5, pico); this.m.forEach((x, j) => b.writeInt16LE(Math.round(x * g * 32767), 44 + j * 2)); return b;
  }
}
