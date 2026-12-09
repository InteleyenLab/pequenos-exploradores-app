// Comprobaciones independientes de los temas de 10° y 11° (otro camino que el del generador).
type D = Record<string, number | string>;
const m = (d: D, k: string) => Number(d[k]);
const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const nums = (d: D) => String(d.lista).split(",").map(Number);
const rad = (g: number) => (g * Math.PI) / 180;
const f = (x: number): number => (x <= 1 ? 1 : x * f(x - 1));
const valor = (v: string) => ({ "1/2": 0.5, "−1/2": -0.5, "0": 0, "1": 1, "−1": -1 } as Record<string, number>)[v];

export const COMPROBAR_AVANZADA: Record<string, (d: D, x: number) => boolean> = {
  GRD10: (d, x) => (d.tipo === "r" ? cerca(rad(x), (m(d, "p") * Math.PI) / m(d, "q")) : cerca(rad(m(d, "deg")), (x * Math.PI) / m(d, "q"))),
  ELE10: (d, x) => (d.tipo === "t" ? cerca(m(d, "L") * Math.tan(rad(45)), x) : cerca(m(d, "L") * Math.sin(rad(30)), x)),
  LSC10: (d, x) => (d.tipo === "c" ? cerca(x * x, m(d, "a") ** 2 + m(d, "b") ** 2 - 2 * m(d, "a") * m(d, "b") * Math.cos(rad(60))) : cerca(m(d, "a") / Math.sin(rad(30)), x / Math.sin(rad(90)))),
  UNI10: (d, x) => { let c = 0; for (let g = 0; g < 360; g++) { const y = d.fn === "sen" ? Math.sin(rad(g)) : Math.cos(rad(g)); if (Math.abs(y - valor(String(d.v))) < 1e-9) c++; } return x === c; },
  IDT10: (d, x) => cerca((m(d, "a") / m(d, "c")) ** 2 + (x / m(d, "c")) ** 2, 1),
  DPR10: (d, x) => (d.tipo === "d" ? cerca(x * x, m(d, "dx") ** 2 + m(d, "dy") ** 2) : d.tipo === "m" ? cerca(x * 2, m(d, "x1") + m(d, "x2")) : cerca(x * m(d, "dx"), m(d, "dy"))),
  CPE10: (d, x) => (d.tipo === "c" ? x * x === m(d, "v") : 4 * x === m(d, "v")),
  PYC10: (d, x) => { const nn = m(d, "n"), k = m(d, "k"); let p = 1; for (let i = 0; i < k; i++) p *= nn - i; return d.tipo === "p" ? x === p : x * f(k) === p; },
  CUA10: (d, x) => { const o = nums(d).sort((a, b) => a - b); return x === o[5] - o[1]; },
  DES11: (d, x) => { let c = 0; for (let i = -m(d, "a"); i <= m(d, "b"); i++) if (i < m(d, "b") || d.cerrado === 1) c++; return x === c; },
  DOM11: (d, x) => (d.tipo === "c" ? x === (m(d, "a") * m(d, "k") + m(d, "b")) ** 2 : m(d, "a") * x - m(d, "b") >= 0 && m(d, "a") * (x - 1) - m(d, "b") < 0),
  POL11: (d, x) => (d.tipo === "r" ? x === m(d, "k") ** 3 + m(d, "a") * m(d, "k") + m(d, "b") : Math.abs(x - (m(d, "a") * 1e9 + m(d, "b")) / (1e9 - m(d, "k"))) < 1e-6),
  LOG11: (d, x) => (d.tipo === "l" ? m(d, "b") ** x === m(d, "b") ** m(d, "p") : m(d, "b") ** x === m(d, "b") ** m(d, "p") * m(d, "b") ** m(d, "q")),
  GEO11: (d, x) => { let t = m(d, "a"), s = 0; for (let i = 1; i <= m(d, "k"); i++) { s += t; if (i < m(d, "k")) t *= m(d, "r"); } return d.tipo === "t" ? x === t : x === s; },
  LIM11: (d, x) => { const c = m(d, "c"), e = 1e-6; return d.tipo === "f" ? Math.abs(((c + e) ** 2 - c * c) / e - x) < 1e-3 : cerca(x, m(d, "a") * c + m(d, "b")); },
  DER11: (d, x) => { const k = m(d, "k"), h = 1e-6; const g = d.tipo === "p" ? (t: number) => m(d, "a") * t ** m(d, "e") : (t: number) => m(d, "a") * t * t + m(d, "b") * t + 7; return Math.abs((g(k + h) - g(k - h)) / (2 * h) - x) < 1e-3; },
  MAX11: (d, x) => { const b = m(d, "b"); let mejor = 0, arg = 0; for (let t = 0; t <= b; t++) { const v = -t * t + b * t; if (v > mejor) { mejor = v; arg = t; } } return d.tipo === "x" ? x === arg : x === mejor; },
  INT11: (d, x) => { const N = 20000, k = m(d, "k"); let s = 0; for (let i = 0; i < N; i++) s += m(d, "a") * (((i + 0.5) * k) / N) ** m(d, "n") * (k / N); return Math.abs(s - x) < 1e-3; },
  PCO11: (d, x) => cerca(x * m(d, "b"), m(d, "c")),
  TGR11: (d, x) => { const v = nums(d); return d.tipo === "p" ? cerca(x * 3, v[0] + v[1] + v[2]) : x === Math.max(...v) - Math.min(...v); },
  SIM11: (d, x) => (d.tipo === "t" ? cerca(x * (1 / m(d, "a") + 1 / m(d, "b")), 1) : cerca(2 / x, 1 / m(d, "a") + 1 / m(d, "b"))),
};
