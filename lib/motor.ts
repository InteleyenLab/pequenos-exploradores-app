// Motor de ejercicios y diagnóstico. El código califica; no usa IA.

import { azar, entre, F, frac, texto, uno, type Fraccion } from "./fracciones.ts";
import { PREREQUISITOS } from "./grafo.ts";
import { esExtra, EXTRAS, type ItemBruto, type SkillExtra } from "./habilidades.ts";
import { etapaDe, MAXIMO_POR_ETAPA } from "./metodologia.ts";
import { MAPA_NUEVOS } from "./temas.ts";

export { F, texto, type Fraccion };

export const igual = (a: Fraccion | null | undefined, b: Fraccion | null | undefined): boolean =>
  !!a && !!b && a.n === b.n && a.d === b.d;

// Acepta: -3 · 3/4 · 1 1/2 · 0,5 · x = 4
export function leer(entrada: unknown): Fraccion | null {
  const s = String(entrada).trim().replace(/[−–]/g, "-").replace(/^x\s*=\s*/i, "").replace(",", ".");
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/))) {
    const entero = +m[1], num = +m[2], den = +m[3];
    const signo = m[1].startsWith("-") ? -1 : 1;
    return F(signo * (Math.abs(entero) * den + num), den);
  }
  if ((m = s.match(/^(-?\d+)\s*\/\s*(-?\d+)$/))) return F(+m[1], +m[2]);
  if ((m = s.match(/^(-?)(\d+)(?:\.(\d{1,4}))?$/))) {
    const dec = m[3] || "";
    const den = 10 ** dec.length;
    return F((m[1] ? -1 : 1) * (+m[2] * den + +(dec || 0)), den);
  }
  return null;
}

const conSigno = (r: () => number, max: number) => uno(r, [-1, 1] as const) * entre(r, 2, max);
const par = (n: number) => (n < 0 ? `(${n})` : String(n));
const mas = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);

export type SkillBase =
  | "N1" | "N3"
  | "F2" | "F3" | "F4" | "F5a" | "F5b"
  | "S2a" | "S2b" | "S3"
  | "A2" | "A3"
  | "E2" | "E2n" | "E3" | "E4" | "E5";
export type SkillId = SkillBase | SkillExtra;

export type SkillDef = {
  nombre: string;
  req: SkillId[];
  ensenar: string;
  item: (r: () => number) => ItemBruto;
};

// ---------- Habilidades ----------
// item(r) devuelve { texto, respuesta, errores: [[valor, causa]], datos }
const BASE: Record<SkillBase, Omit<SkillDef, "req">> = {
  N1: {
    nombre: "Multiplicar y dividir",
    ensenar: "Usar arreglos de filas y columnas. Relacionar cada división con su multiplicación.",
    item(r) {
      const a = entre(r, 3, 12), b = entre(r, 3, 12);
      if (r() < 0.5) return { texto: `${a} × ${b}`, respuesta: frac(a * b), errores: [[F(a + b), "Sumó en lugar de multiplicar"]], datos: { op: "x", a, b } };
      return { texto: `${a * b} ÷ ${a}`, respuesta: frac(b), errores: [[F(a * b - a), "Restó en lugar de dividir"]], datos: { op: "/", a, b } };
    },
  },
  N3: {
    nombre: "Orden de las operaciones",
    ensenar: "Comparar dos formas de resolver la misma expresión y acordar por qué se multiplica antes de sumar.",
    item(r) {
      const a = entre(r, 2, 9), b = entre(r, 2, 9), c = entre(r, 2, 9);
      return { texto: `${a} + ${b} × ${c}`, respuesta: frac(a + b * c), errores: [[F((a + b) * c), "Operó de izquierda a derecha, sin priorizar la multiplicación"]], datos: { a, b, c } };
    },
  },
  F2: {
    nombre: "Fracciones equivalentes",
    ensenar: "Doblar tiras de papel o usar barras: la misma cantidad partida en más trozos.",
    item(r) {
      const d = entre(r, 3, 9), n = entre(r, 1, d - 1), k = entre(r, 2, 5);
      return { texto: `Completa: ${n}/${d} = ?/${d * k}`, respuesta: frac(n * k), errores: [[F(n + d * k - d), "Sumó la diferencia en vez de multiplicar arriba y abajo"], [F(n), "Dejó el mismo numerador"]], datos: { n, d, k } };
    },
  },
  F3: {
    nombre: "Sumar fracciones con igual denominador",
    ensenar: "Contar trozos del mismo tamaño en una barra. El denominador nombra el tamaño y no se suma.",
    item(r) {
      const d = entre(r, 5, 12), a = entre(r, 1, d - 2), b = entre(r, 1, d - 1 - a);
      return { texto: `${a}/${d} + ${b}/${d}`, respuesta: frac(a + b, d), errores: [[F(a + b, 2 * d), "Sumó también los denominadores"]], datos: { a, b, d } };
    },
  },
  F4: {
    nombre: "Sumar fracciones con distinto denominador",
    ensenar: "Mostrar en barras por qué medios y tercios no se pueden contar juntos hasta partirlos en sextos.",
    item(r) {
      const b = uno(r, [2, 3, 4, 5, 6]), d = uno(r, [2, 3, 4, 5, 6, 8].filter((x) => x !== b));
      const a = entre(r, 1, b - 1), c = entre(r, 1, d - 1);
      return { texto: `${a}/${b} + ${c}/${d}`, respuesta: frac(a * d + c * b, b * d), errores: [[F(a + c, b + d), "Sumó numeradores y denominadores"]], datos: { a, b, c, d } };
    },
  },
  F5a: {
    nombre: "Multiplicar fracciones",
    ensenar: "Dibujar un rectángulo y tomar una fracción de una fracción.",
    item(r) {
      const b = entre(r, 2, 7), d = entre(r, 2, 7), a = entre(r, 1, b - 1), c = entre(r, 1, d - 1);
      return { texto: `${a}/${b} × ${c}/${d}`, respuesta: frac(a * c, b * d), errores: [[F(a * d, b * c), "Multiplicó en cruz"], [F(a * d + c * b, b * d), "Sumó en lugar de multiplicar"]], datos: { a, b, c, d } };
    },
  },
  F5b: {
    nombre: "Dividir fracciones",
    ensenar: "Preguntar cuántas veces cabe una fracción en otra antes de presentar la regla.",
    item(r) {
      const b = entre(r, 2, 7), d = entre(r, 2, 7), a = entre(r, 1, b - 1), c = entre(r, 1, d - 1);
      return { texto: `${a}/${b} ÷ ${c}/${d}`, respuesta: frac(a * d, b * c), errores: [[F(a * c, b * d), "Multiplicó sin invertir la segunda fracción"], [F(b * c, a * d), "Invirtió la primera fracción"]], datos: { a, b, c, d } };
    },
  },
  S2a: {
    nombre: "Sumar con signos",
    ensenar: "Recorrer la recta numérica: sumar un negativo es avanzar hacia la izquierda.",
    item(r) {
      const a = -entre(r, 2, 15), b = conSigno(r, 15);
      return { texto: `${par(a)} + ${par(b)}`, respuesta: frac(a + b), errores: [[F(-(a + b)), "Se equivocó en el signo del resultado"], [F(Math.abs(a) + Math.abs(b)), "Sumó sin tener en cuenta los signos"]], datos: { a, b } };
    },
  },
  S2b: {
    nombre: "Restar con signos",
    ensenar: "Usar temperaturas o deudas. Restar un negativo es quitar una deuda.",
    item(r) {
      const a = conSigno(r, 12), b = -entre(r, 2, 12);
      return { texto: `${par(a)} − ${par(b)}`, respuesta: frac(a - b), errores: [[F(a + b), "No cambió el signo al restar un negativo"]], datos: { a, b } };
    },
  },
  S3: {
    nombre: "Multiplicar y dividir con signos",
    ensenar: "Construir la ley de signos con un patrón: 3×(−2), 2×(−2), 1×(−2), 0×(−2), (−1)×(−2).",
    item(r) {
      const a = -entre(r, 2, 9), b = conSigno(r, 9);
      return { texto: `${par(a)} × ${par(b)}`, respuesta: frac(a * b), errores: [[F(-a * b), "Aplicó mal la ley de signos"]], datos: { a, b } };
    },
  },
  A2: {
    nombre: "Reducir términos semejantes",
    ensenar: "Leer cada término como cantidad de un mismo objeto: 5x menos 8x.",
    item(r) {
      const a = entre(r, 2, 9), b = entre(r, 2, 9), c = entre(r, 2, 12);
      return { texto: `Completa: ${a}x + ${b}x − ${c}x = ?x`, respuesta: frac(a + b - c), errores: [[F(a + b + c), "Sumó el término que restaba"], [F(c - a - b), "Invirtió el signo"]], datos: { a, b, c } };
    },
  },
  A3: {
    nombre: "Propiedad distributiva",
    ensenar: "Dividir un rectángulo en dos partes y calcular el área de ambas formas.",
    item(r) {
      const k = conSigno(r, 7), n = conSigno(r, 9);
      return { texto: `Completa: ${k}(x ${mas(n)}) = ${k}x + (?)`, respuesta: frac(k * n), errores: [[F(n), "No multiplicó el segundo término"], [F(-k * n), "Se equivocó en el signo"]], datos: { k, n } };
    },
  },
  E2: {
    nombre: "Ecuaciones de un paso",
    ensenar: "Usar la balanza: lo que se hace a un lado se hace al otro.",
    item(r) {
      const x = entre(r, 2, 15), a = entre(r, 2, 15);
      if (r() < 0.5) return { texto: `x + ${a} = ${x + a}`, respuesta: frac(x), errores: [[F(x + 2 * a), "Sumó en vez de restar al otro lado"]], datos: { a: 1, b: a, c: x + a } };
      return { texto: `${a}x = ${a * x}`, respuesta: frac(x), errores: [[F(a * x - a), "Restó el coeficiente en vez de dividir"]], datos: { a, b: 0, c: a * x } };
    },
  },
  E2n: {
    nombre: "Ecuaciones de un paso con negativos",
    ensenar: "Repetir la balanza con deudas y comprobar siempre sustituyendo el resultado.",
    item(r) {
      const x = conSigno(r, 12);
      if (r() < 0.5) {
        const b = entre(r, 13, 20);
        return { texto: `x + ${b} = ${x + b}`, respuesta: frac(x), errores: [[F(-x), "Perdió el signo"], [F(x + 2 * b), "Sumó en vez de restar al otro lado"]], datos: { a: 1, b, c: x + b } };
      }
      const a = -entre(r, 2, 9);
      return { texto: `${a}x = ${a * x}`, respuesta: frac(x), errores: [[F(-x), "Perdió el signo"]], datos: { a, b: 0, c: a * x } };
    },
  },
  E3: {
    nombre: "Ecuaciones de dos pasos",
    ensenar: "Deshacer las operaciones en orden inverso, como quitarse zapatos y medias.",
    item(r) {
      const x = conSigno(r, 9), a = entre(r, 2, 9), b = conSigno(r, 12), c = a * x + b;
      return { texto: `${a}x ${mas(b)} = ${c}`, respuesta: frac(x), errores: [[F(c + b, a), "Pasó el número sin cambiar la operación"], [F(c - b), "Olvidó dividir entre el coeficiente"]], datos: { a, b, c } };
    },
  },
  E4: {
    nombre: "Incógnita en ambos lados",
    ensenar: "Balanza con bolsas iguales en los dos platos: quitar las mismas bolsas de cada lado.",
    item(r) {
      const x = conSigno(r, 9), c = entre(r, 2, 5), a = c + entre(r, 2, 5), b = conSigno(r, 9), d = (a - c) * x + b;
      const izq = `${a}x ${mas(b)}`, der = `${c}x ${mas(d)}`;
      return { texto: `${izq} = ${der}`, respuesta: frac(x), errores: [[F(d - b, a + c), "Sumó las x en vez de restarlas"]], datos: { a, b, c, d } };
    },
  },
  E5: {
    nombre: "Ecuaciones con fracciones",
    ensenar: "Multiplicar toda la ecuación por el denominador y verificar con un valor conocido.",
    item(r) {
      const d = entre(r, 2, 6), k = entre(r, 2, 8), b = entre(r, 1, 9), x = d * k;
      return { texto: `x/${d} + ${b} = ${k + b}`, respuesta: frac(x), errores: [[F(k), "Olvidó multiplicar por el denominador"], [F((k + b) * d - b), "Multiplicó solo un término por el denominador"]], datos: { d, b, c: k + b } };
    },
  },
};

// Los requisitos de cada tema están en grafo.ts
export const SKILLS = Object.fromEntries(
  Object.entries({
    ...BASE,
    ...(Object.fromEntries(
      (Object.keys(EXTRAS) as SkillExtra[]).map((s) => [s, { nombre: EXTRAS[s].nombre, ensenar: EXTRAS[s].ensenar, item: EXTRAS[s].item }]),
    ) as Record<SkillExtra, Omit<SkillDef, "req">>),
  }).map(([s, def]) => [s, { ...def, req: PREREQUISITOS[s as SkillId] }]),
) as Record<SkillId, SkillDef>;

// Grado en que se trabaja cada tema
export const GRADO_DE = {
  SUM1: 1, RES1: 1, SEC1: 1,
  SUM2: 2, RES2: 2, VAL2: 2,
  MUL3: 3, VAL3: 3, PER3: 3,
  N1: 4, F3: 4, ARE4: 4, TIE4: 4,
  F2: 5, DEC5: 5, PRO5: 5, ANG5: 5,
  N3: 6, F4: 6, F5a: 6, E2: 6, POR6: 6,
  F5b: 7, S2a: 7, S2b: 7, S3: 7, E2n: 7, PRP7: 7,
  A2: 8, A3: 8, E3: 8, POT8: 8, RAI8: 8,
  E4: 9, E5: 9, PIT9: 9, FUN9: 9,
  SIS10: 10, TRG10: 10,
  CUA11: 11, PRB11: 11, SUC11: 11,
  ...Object.fromEntries((Object.keys(MAPA_NUEVOS) as (keyof typeof MAPA_NUEVOS)[]).filter(esExtra).map((s) => [s, MAPA_NUEVOS[s][0]])),
} as Record<SkillId, number>;

// Cómo se escribe una respuesta de este tema (con coma si el tema es de decimales)
export const mostrar = (skill: SkillId, f: Fraccion): string =>
  esExtra(skill) && EXTRAS[skill].decimal ? String(f.n / f.d).replace(".", ",") : texto(f);

export function instruccionDe(skill: SkillId, enunciado: string): string | null {
  if (esExtra(skill)) return EXTRAS[skill].instruccion;
  if (enunciado.startsWith("Completa")) return null;
  return enunciado.includes("=") ? "¿Cuánto vale x?" : "Calcula:";
}

// Dónde empieza el diagnóstico según el grado
export const METAS: Record<number, SkillId[]> = {
  1: ["SUM1", "RES1", "SEC1", "CON1", "CAL1"],
  2: ["SUM2", "RES2", "VAL2", "MUL2", "DIN2"],
  3: ["MUL3", "VAL3", "PER3", "DIV3", "FRA3"],
  4: ["N1", "F3", "ARE4", "TIE4", "DEC4", "MOD4"],
  5: ["F2", "DEC5", "PRO5", "ANG5", "FCA5", "POC5"],
  6: ["N3", "E2", "F4", "F5a", "S2a", "POR6", "RAZ6", "MMM6"],
  7: ["F5b", "S3", "E2n", "F4", "PRP7", "ALG7", "PRE7"],
  8: ["E3", "A3", "A2", "F4", "POT8", "PNO8", "ARB8"],
  9: ["E4", "A3", "E5", "PIT9", "INE9", "EXP9"],
  10: ["SIS10", "TRG10", "E4", "E5", "GRD10", "DPR10"],
  11: ["CUA11", "PRB11", "SUC11", "E4", "DOM11", "PCO11"],
};
export const MAXIMO = 30; // tope general; cada etapa tiene el suyo (maximoDe)
export const maximoDe = (grado: number): number => MAXIMO_POR_ETAPA[etapaDe(grado).id];
export const tieneDiagnostico = (grado: number): boolean => Object.hasOwn(METAS, grado);

export type Item = {
  texto: string;
  respuesta: Fraccion;
  errores: [Fraccion, string][];
  datos: Record<string, number | string>;
  skill: SkillId;
  semilla: number;
};

export function crearItem(skill: SkillId, semilla: number): Item {
  const it = SKILLS[skill].item(azar(semilla));
  const errores = it.errores.filter((par): par is [Fraccion, string] => !!par[0] && !igual(par[0], it.respuesta));
  return { ...it, errores, skill, semilla };
}

export type EstadoSkill = "dominado" | "vacio" | "supuesto";
export type RespuestaDiagnostico = {
  skill: SkillId;
  texto: string;
  dada: string;
  esperada: string;
  correcta: boolean;
  causa: string | null;
};
export type EstadoDiagnostico = {
  grado: number;
  cola: SkillId[];
  estados: Partial<Record<SkillId, EstadoSkill>>;
  respuestas: RespuestaDiagnostico[];
  semilla: number;
  terminado: boolean;
};

// ---------- Diagnóstico ----------
export function iniciar(grado: number, semilla = Date.now()): EstadoDiagnostico {
  return {
    grado,
    cola: [...(METAS[grado] || METAS[6])],
    estados: {},
    respuestas: [],
    semilla: semilla >>> 0,
    terminado: false,
  };
}

export function actual(estado: EstadoDiagnostico): Item | null {
  if (estado.terminado) return null;
  const skill = estado.cola[0];
  return crearItem(skill, (estado.semilla + estado.respuestas.length * 7919) >>> 0);
}

function suponer(estado: EstadoDiagnostico, skill: SkillId) {
  for (const req of SKILLS[skill].req) {
    if (!estado.estados[req]) {
      estado.estados[req] = "supuesto";
      suponer(estado, req);
    }
  }
}

// entrada = texto del estudiante; null significa "No sé"
export function responder(estado: EstadoDiagnostico, entrada: string | null): EstadoDiagnostico {
  const item = actual(estado);
  if (!item) return estado;
  const valor = entrada === null ? null : leer(entrada);
  const correcta = igual(valor, item.respuesta);
  const error = valor ? item.errores.find(([v]) => igual(v, valor)) : undefined;
  estado.respuestas.push({
    skill: item.skill,
    texto: item.texto,
    dada: entrada === null ? "No sé" : String(entrada).trim(),
    esperada: mostrar(item.skill, item.respuesta),
    correcta,
    causa: error ? error[1] : null,
  });

  const delTema = estado.respuestas.filter((x) => x.skill === item.skill);
  const bien = delTema.filter((x) => x.correcta).length;
  const mal = delTema.length - bien;
  if (bien === 2) {
    estado.estados[item.skill] = "dominado";
    suponer(estado, item.skill);
    estado.cola.shift();
  } else if (mal === 2) {
    estado.estados[item.skill] = "vacio";
    estado.cola.shift();
    const bajar = SKILLS[item.skill].req.filter((s) => !estado.estados[s]);
    estado.cola = [...bajar, ...estado.cola.filter((s) => !bajar.includes(s))];
  }
  estado.cola = estado.cola.filter((s) => !estado.estados[s]);
  if (!estado.cola.length || estado.respuestas.length >= maximoDe(estado.grado)) estado.terminado = true;
  return estado;
}

function profundidad(skill: SkillId): number {
  const req = SKILLS[skill].req;
  return req.length ? 1 + Math.max(...req.map(profundidad)) : 0;
}

export type ResumenDiagnostico = {
  vacios: SkillId[];
  empezar: SkillId[];
  dominados: SkillId[];
  supuestos: SkillId[];
  pendientes: SkillId[];
};

// Vacíos ordenados de la base hacia arriba; "empezar" no depende de otro vacío
export function resumen(estado: EstadoDiagnostico): ResumenDiagnostico {
  const de = (e: EstadoSkill): SkillId[] =>
    (Object.keys(estado.estados) as SkillId[])
      .filter((s) => estado.estados[s] === e)
      .sort((a, b) => profundidad(a) - profundidad(b));
  const vacios = de("vacio");
  const tieneVacioDebajo = (s: SkillId): boolean => SKILLS[s].req.some((r) => vacios.includes(r) || tieneVacioDebajo(r));
  return {
    vacios,
    empezar: vacios.filter((s) => !tieneVacioDebajo(s)),
    dominados: de("dominado"),
    supuestos: de("supuesto"),
    pendientes: estado.cola.filter((s) => !estado.estados[s]),
  };
}
