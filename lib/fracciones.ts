// Números exactos y azar reproducible. Los usan el motor y los generadores de ejercicios.
export type Fraccion = { n: number; d: number };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

export function F(n: number, d = 1): Fraccion | null {
  if (d === 0) return null;
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return { n: (s * n) / g || 0, d: (s * d) / g };
}

export function frac(n: number, d = 1): Fraccion {
  const f = F(n, d);
  if (!f) throw new Error("Denominador cero");
  return f;
}

export const texto = (f: Fraccion): string => (f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);

export function azar(semilla: number): () => number {
  let a = semilla >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const entre = (r: () => number, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export const uno = <T>(r: () => number, lista: readonly T[]): T => lista[entre(r, 0, lista.length - 1)];
