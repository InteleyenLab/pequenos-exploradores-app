// Comprobaciones independientes de los temas de 6° a 9°: cada respuesta se verifica por otro camino.
type D = Record<string, number | string>;
const m = (d: D, k: string) => Number(d[k]);
const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const lista = (d: D) => String(d.lista).split(/[,|]/);
const nums = (d: D) => lista(d).map(Number);

export const COMPROBAR_MEDIA: Record<string, (d: D, x: number) => boolean> = {
  PRI6: (d, x) => { let c = 0; for (let i = 1; i <= m(d, "n"); i++) if (m(d, "n") % i === 0) c++; return x === c; },
  MCM6: (d, x) => {
    const a = m(d, "a"), b = m(d, "b");
    if (d.tipo === "mcd") { for (let i = Math.min(a, b); i >= 1; i--) if (a % i === 0 && b % i === 0) return x === i; return false; }
    for (let i = Math.max(a, b); ; i++) if (i % a === 0 && i % b === 0) return x === i;
  },
  DE6: (d, x) => (d.tipo === "m" ? cerca(x, (m(d, "a") / 10) * (m(d, "b") / 10)) : cerca(x * m(d, "b"), m(d, "a") / 10)),
  PTE6: (d, x) => { let p = 1; for (let i = 0; i < m(d, "e"); i++) p *= m(d, "b"); return x === p; },
  ENT6: (d, x) => (d.tipo === "v" ? x === Math.abs(-m(d, "a")) + Math.abs(m(d, "b")) : x + -m(d, "a") === 0),
  RAZ6: (d, x) => x * m(d, "b") === m(d, "a") * m(d, "L"),
  PAT6: (d, x) => { let v = m(d, "a"); for (let i = 1; i < m(d, "k"); i++) v += m(d, "d"); return x === v; },
  MED6: (d, x) => x + m(d, "a") === (d.tipo === "c" ? 90 : 180),
  FCO6: (d, x) => x === m(d, "a") * m(d, "b") + m(d, "c") * m(d, "e"),
  CAR6: (d, x) => x === Math.abs(m(d, "b") - -m(d, "a")),
  CN6: (d, x) => x * m(d, "f") === m(d, "total"),
  TFR6: (d, x) => cerca((x / 100) * m(d, "t"), m(d, "a")),
  MMM6: (d, x) => {
    const v = nums(d);
    if (d.tipo === "media") return cerca(x * v.length, v.reduce((a, b) => a + b, 0));
    const menores = v.filter((y) => y < x).length, mayores = v.filter((y) => y > x).length;
    return v.includes(x) && menores <= 2 && mayores <= 2;
  },
  EVE6: (d, x) => x - 1 === (m(d, "k") - 1) * m(d, "c"),
  FDN7: (d, x) => cerca(x, (m(d, "y") - m(d, "x")) / 10),
  RCE7: (d, x) => x * x === m(d, "a"),
  PIN7: (d, x) => x * m(d, "c") === m(d, "a") * m(d, "b"),
  REP7: (d, x) => (x * (m(d, "a") + m(d, "b"))) / m(d, "a") === m(d, "G"),
  DES7: (d, x) => (d.tipo === "d" ? cerca(x, (m(d, "P") * (100 - m(d, "p"))) / 100) : cerca((x * (100 - m(d, "p"))) / 100, m(d, "F"))),
  INT7: (d, x) => cerca(x, (m(d, "C") * (m(d, "r") / 100)) * m(d, "t")),
  ALG7: (d, x) => x === m(d, "a") * m(d, "k") + m(d, "b"),
  PAR7: (d, x) => (d.tipo === "alt" ? x === m(d, "a") : x + m(d, "a") === 180),
  CIR7: (d, x) => cerca(x, 2 * 3.14 * m(d, "r")),
  VOP7: (d, x) => (d.tipo === "p" ? x === m(d, "b") * m(d, "h") : x === 3 * m(d, "rad") * m(d, "rad") * m(d, "h")),
  TRA7: (d, x) => (d.tipo === "t" ? x - m(d, "a") === m(d, "x") : d.tipo === "ex" ? x === -m(d, "y") : x === -m(d, "x")),
  GEN7: (d, x) => cerca(m(d, "a") * (1 + x / 100), m(d, "b")),
  PRE7: (d, x) => cerca(x * (m(d, "ro") + m(d, "az") + m(d, "ve")), m(d, "az")),
  RAC8: (d, x) => x === lista(d).filter((s) => s === "π" || ["√2", "√3", "√5", "√7", "√10"].includes(s)).length,
  NOC8: (d, x) => { const v = m(d, "num") / 10 ** x; return v >= 1 && v < 10; },
  POL8: (d, x) => { const k = m(d, "k"); return x === m(d, "a") * k * k + m(d, "b") * k + (m(d, "c") * k * k + m(d, "d") * k); },
  PNO8: (d, x) => (d.tipo === "c" ? x === (m(d, "k") + m(d, "a")) * (m(d, "k") + m(d, "a")) : x === (m(d, "k") + m(d, "a")) * (m(d, "k") - m(d, "a"))),
  FAC8: (d, x) => { const [a, b] = String(d.par).split(",").map(Number); return a + b === m(d, "s") && a * b === m(d, "p") && x === Math.max(a, b); },
  CGT8: (d, x) => x === m(d, "a") + m(d, "b") + m(d, "c"),
  PCE8: (d, x) => (d.tipo === "p" ? x * 3 === m(d, "b") * m(d, "h") : x * 3 === 3 * m(d, "rad") * m(d, "rad") * m(d, "h")),
  VEN8: (d, x) => { const u = m(d, "a") + m(d, "b") - m(d, "c"); return d.tipo === "u" ? x === u : x + u === m(d, "t"); },
  ARB8: (d, x) => { let c = 0; for (let i = 0; i < m(d, "a"); i++) for (let j = 0; j < m(d, "b"); j++) for (let k = 0; k < m(d, "c"); k++) c++; return x === c; },
  DAG8: (d, x) => x - m(d, "a") === m(d, "b") - x,
  RFE9: (d, x) => Math.abs(x ** m(d, "g") - m(d, "t")) < 1e-9,
  INE9: (d, x) => m(d, "a") * x + m(d, "b") > m(d, "c") && m(d, "a") * (x - 1) + m(d, "b") <= m(d, "c"),
  CUD9: (d, x) => x > 0 && x * x + m(d, "b") * x === m(d, "c"),
  EXP9: (d, x) => { let v = m(d, "p"); for (let i = 0; i < m(d, "t"); i++) v *= m(d, "f"); return x === v; },
  TAL9: (d, x) => x * m(d, "b") === m(d, "a") * m(d, "c"),
  RDE9: (d, x) => { const v = nums(d), med = v.reduce((a, b) => a + b, 0) / v.length; return cerca(x * x, v.reduce((s, y) => s + (y - med) ** 2, 0) / v.length); },
  CEX9: (d, x) => (d.tipo === "c" ? cerca(x + m(d, "p") / m(d, "q"), 1) : cerca(x, (m(d, "p") + m(d, "p2")) / m(d, "q"))),
};
