// Construcción pura de apoyos visuales (barras, recta numérica, balanza) sin filtrar respuestas cuando revelar = false.
import type { SkillId } from "./motor.ts";

export type ApoyoVisual =
  | { tipo: "barras_equiv"; n: number; d: number; k: number; revelar: boolean }
  | { tipo: "barras_igual"; a: number; b: number; d: number; revelar: boolean }
  | { tipo: "barras_distinto"; a: number; b: number; c: number; d: number; mcm: number; cortar: boolean; revelar: boolean }
  | { tipo: "area_frac"; a: number; b: number; c: number; d: number; revelar: boolean }
  | { tipo: "barras_div"; a: number; b: number; c: number; d: number; revelar: boolean }
  | { tipo: "recta"; inicio: number; salto: number; mostrarDestino: boolean; etiqueta: string }
  | { tipo: "balanza"; izq: string; der: string; nota: string }
  | { tipo: "puntos"; a: number; b: number; quitar: boolean; revelar: boolean }
  | { tipo: "cuadricula"; ancho: number; alto: number; borde: boolean };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number): number => (a * b) / (gcd(a, b) || 1);
const num = (v: number | string | undefined, defecto = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : defecto;
};

export function construirApoyo(
  skill: SkillId,
  datos: Record<string, number | string>,
  opts: { cortar?: boolean; revelar?: boolean } = {},
): ApoyoVisual | null {
  const cortar = Boolean(opts.cortar);
  const revelar = Boolean(opts.revelar);

  switch (skill) {
    case "SUM1":
    case "RES1":
      return { tipo: "puntos", a: num(datos.a), b: num(datos.b), quitar: skill === "RES1", revelar };
    case "MUL3":
      return { tipo: "cuadricula", ancho: num(datos.a), alto: num(datos.b), borde: false };
    case "ARE4":
    case "PER3":
      return { tipo: "cuadricula", ancho: num(datos.a), alto: num(datos.b), borde: skill === "PER3" };
    case "F2":
      return { tipo: "barras_equiv", n: num(datos.n, 1), d: num(datos.d, 2), k: num(datos.k, 2), revelar };
    case "F3":
      return { tipo: "barras_igual", a: num(datos.a, 1), b: num(datos.b, 1), d: num(datos.d, 4), revelar };
    case "F4": {
      const a = num(datos.a, 1), b = num(datos.b, 2), c = num(datos.c, 1), d = num(datos.d, 3);
      return { tipo: "barras_distinto", a, b, c, d, mcm: lcm(b, d), cortar, revelar };
    }
    case "F5a":
      return { tipo: "area_frac", a: num(datos.a, 1), b: num(datos.b, 2), c: num(datos.c, 1), d: num(datos.d, 3), revelar };
    case "F5b":
      return { tipo: "barras_div", a: num(datos.a, 1), b: num(datos.b, 2), c: num(datos.c, 1), d: num(datos.d, 3), revelar };
    case "S2a": {
      const a = num(datos.a), b = num(datos.b);
      return {
        tipo: "recta",
        inicio: a,
        salto: b,
        mostrarDestino: revelar,
        etiqueta: `${a} ${b < 0 ? `− ${-b}` : `+ ${b}`}`,
      };
    }
    case "S2b": {
      const a = num(datos.a), b = num(datos.b);
      return {
        tipo: "recta",
        inicio: a,
        salto: -b,
        mostrarDestino: revelar,
        etiqueta: `${a} − (${b})`,
      };
    }
    case "S3": {
      const a = num(datos.a), b = num(datos.b);
      return {
        tipo: "recta",
        inicio: 0,
        salto: a * b,
        mostrarDestino: revelar,
        etiqueta: `${a} × (${b})`,
      };
    }
    case "E2":
    case "E2n":
    case "E3": {
      const a = num(datos.a, 1), b = num(datos.b, 0), c = num(datos.c, 0);
      const tx = a === 1 ? "x" : `${a}x`;
      const izq = b === 0 ? tx : `${tx} ${b < 0 ? `− ${-b}` : `+ ${b}`}`;
      const nota = b !== 0
        ? `Haz lo mismo en los dos platos (${b > 0 ? `quita ${b}` : `suma ${-b}`})`
        : `Reparte los dos platos en ${a} partes iguales`;
      return { tipo: "balanza", izq, der: String(c), nota };
    }
    case "E4": {
      const a = num(datos.a, 2), b = num(datos.b, 0), c = num(datos.c, 1), d = num(datos.d, 0);
      return {
        tipo: "balanza",
        izq: `${a}x ${b < 0 ? `− ${-b}` : `+ ${b}`}`,
        der: `${c}x ${d < 0 ? `− ${-d}` : `+ ${d}`}`,
        nota: `Quita ${c}x en los dos platos para dejar las x de un solo lado`,
      };
    }
    case "E5": {
      const d = num(datos.d, 2), b = num(datos.b, 1), c = num(datos.c, 2);
      return {
        tipo: "balanza",
        izq: `x/${d} + ${b}`,
        der: String(c),
        nota: `Multiplica los dos platos por ${d} para quitar el denominador`,
      };
    }
    default:
      return null;
  }
}
