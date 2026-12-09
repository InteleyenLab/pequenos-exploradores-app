// Grafo de conocimiento: qué hay que saber antes de cada tema. Con él se deducen el nivel y la ruta.
// No usa IA ni guarda nada: todo sale del diagnóstico y de las prácticas.
import { EXTRAS } from "./habilidades.ts";
import type { SkillId } from "./motor.ts";
import { MAPA_NUEVOS, NUEVOS } from "./temas.ts";

const ANTERIORES: Record<string, string[]> = {
  SUM1: [], SEC1: [], RES1: ["SUM1"],
  SUM2: ["SUM1"], RES2: ["RES1", "SUM2"], VAL2: ["SEC1"],
  MUL3: ["SUM2", "SEC1"], VAL3: ["VAL2"], PER3: ["SUM2"],
  N1: ["MUL3"], F3: ["N1"], ARE4: ["MUL3", "PER3"], TIE4: ["MUL3"],
  F2: ["N1"], DEC5: ["SUM2", "VAL3"], PRO5: ["N1", "SUM2"], ANG5: ["RES2"],
  N3: ["N1", "RES2"], F4: ["F2", "F3"], F5a: ["F2"], E2: ["N1", "RES2"], POR6: ["F2"],
  F5b: ["F5a"], S2a: ["RES2"], S2b: ["S2a"], S3: ["S2b", "N1"], E2n: ["E2", "S3"], PRP7: ["F2"],
  A2: ["S2b"], A3: ["S3", "ARE4"], E3: ["E2n", "N3"], POT8: ["N1"], RAI8: ["POT8"],
  E4: ["E3", "A2"], E5: ["E3", "F4", "F5a"], PIT9: ["RAI8", "ARE4"], FUN9: ["N3", "S3"],
  SIS10: ["E4"], TRG10: ["PIT9", "F2", "ANG5"],
  CUA11: ["FUN9", "POT8"], PRB11: ["F2", "PRO5"], SUC11: ["FUN9", "SEC1"],
};

// Los temas nuevos entran al grafo cuando ya tienen ejercicios; el requisito que aún no existe se omite
const hechos = NUEVOS.filter((s) => Object.hasOwn(EXTRAS, s));
const existe = (s: string) => Object.hasOwn(ANTERIORES, s) || hechos.includes(s as (typeof hechos)[number]);
export const PREREQUISITOS = {
  ...ANTERIORES,
  ...Object.fromEntries(hechos.map((s) => [s, MAPA_NUEVOS[s][2].filter(existe)])),
} as Record<SkillId, SkillId[]>;

// Los cinco pensamientos de los estándares de matemáticas de Colombia
export const HILOS = {
  numerico: "Numérico",
  variacional: "Álgebra y variación",
  espacial: "Espacial",
  metrico: "Medición",
  aleatorio: "Datos y azar",
} as const;
export type Hilo = keyof typeof HILOS;

const DE_OTRO_HILO: Partial<Record<SkillId, Hilo>> = {
  SEC1: "variacional", E2: "variacional", PRP7: "variacional", E2n: "variacional", A2: "variacional", A3: "variacional",
  E3: "variacional", E4: "variacional", E5: "variacional", FUN9: "variacional", SIS10: "variacional", CUA11: "variacional", SUC11: "variacional",
  ANG5: "espacial", PIT9: "espacial", TRG10: "espacial",
  PER3: "metrico", ARE4: "metrico", TIE4: "metrico",
  PRO5: "aleatorio", PRB11: "aleatorio",
};
export const hiloDe = (s: SkillId): Hilo => DE_OTRO_HILO[s] ?? (Object.hasOwn(MAPA_NUEVOS, s) ? MAPA_NUEVOS[s as keyof typeof MAPA_NUEVOS][1] : "numerico");

const TODOS = Object.keys(PREREQUISITOS) as SkillId[];

const profundidad = new Map<SkillId, number>();
export function profundidadDe(s: SkillId): number {
  let p = profundidad.get(s);
  if (p === undefined) {
    p = PREREQUISITOS[s].length ? 1 + Math.max(...PREREQUISITOS[s].map(profundidadDe)) : 0;
    profundidad.set(s, p);
  }
  return p;
}

// Todo lo que está debajo de un tema, de la base hacia arriba
export function baseDe(s: SkillId): SkillId[] {
  const vistos = new Set<SkillId>();
  const bajar = (x: SkillId) => PREREQUISITOS[x].forEach((r) => { if (!vistos.has(r)) { vistos.add(r); bajar(r); } });
  bajar(s);
  return [...vistos].sort((a, b) => profundidadDe(a) - profundidadDe(b));
}

export type Dominio = "si" | "no" | "nose";
export type Mapa = Partial<Record<SkillId, Dominio>>;
export const dominioDe = (mapa: Mapa, s: SkillId): Dominio => mapa[s] ?? "nose";

// diagnostico: estados del último diagnóstico. practicas: solo las terminadas, de la más vieja a la más nueva.
// La práctica pesa más que el diagnóstico. Con 8 de 10 se da por sabido; con menos de 6 de 10, por reforzar.
export function armarMapa(
  diagnostico: Partial<Record<SkillId, "dominado" | "vacio" | "supuesto">>,
  practicas: readonly { habilidad: string; total: number; aciertos: number }[],
): Mapa {
  const mapa: Mapa = {};
  for (const [s, e] of Object.entries(diagnostico)) mapa[s as SkillId] = e === "vacio" ? "no" : "si";
  for (const p of practicas) {
    const s = p.habilidad as SkillId;
    if (!Object.hasOwn(PREREQUISITOS, s) || !p.total) continue;
    const nota = p.aciertos / p.total;
    mapa[s] = nota >= 0.8 ? "si" : nota < 0.6 ? "no" : "nose";
  }
  // Quien sabe un tema, sabe su base (salvo que haya evidencia de lo contrario)
  for (const s of TODOS) {
    if (mapa[s] === "si") for (const r of baseDe(s)) mapa[r] ??= "si";
  }
  return mapa;
}

// Qué practicar ahora para llegar a la meta: se baja un escalón y, si ahí también falla, otro.
export function siguientePaso(meta: SkillId, mapa: Mapa): SkillId {
  const reqs = PREREQUISITOS[meta];
  const falla = reqs.find((r) => dominioDe(mapa, r) === "no");
  if (falla) return siguientePaso(falla, mapa);
  return reqs.find((r) => dominioDe(mapa, r) === "nose") ?? meta;
}

// La ruta completa: lo que falta o no se ha comprobado, y al final la meta
export const rutaHacia = (meta: SkillId, mapa: Mapa): SkillId[] =>
  [...baseDe(meta).filter((s) => dominioDe(mapa, s) !== "si"), meta];

// Temas que ya puede aprender: no los sabe, pero sí todo lo que necesitan
export const listosParaAprender = (mapa: Mapa, gradoDe: Record<SkillId, number>, grado: number): SkillId[] =>
  TODOS.filter((s) => gradoDe[s] <= grado && dominioDe(mapa, s) !== "si" && PREREQUISITOS[s].every((r) => dominioDe(mapa, r) === "si"));

// Hasta qué grado va firme en cada pensamiento (null: todavía no hay evidencia)
export function nivelPorHilo(mapa: Mapa, gradoDe: Record<SkillId, number>) {
  return (Object.keys(HILOS) as Hilo[]).map((hilo) => {
    const temas = TODOS.filter((s) => hiloDe(s) === hilo);
    const primerFallo = Math.min(...temas.filter((s) => mapa[s] === "no").map((s) => gradoDe[s]));
    const firmes = temas.filter((s) => mapa[s] === "si" && gradoDe[s] < primerFallo).map((s) => gradoDe[s]);
    return { hilo, nombre: HILOS[hilo], hasta: firmes.length ? Math.max(...firmes) : null, porReforzar: temas.filter((s) => mapa[s] === "no") };
  });
}

// Qué ofrecer al terminar una práctica: seguir la ruta que traía o, si le fue mal, repasar la base
export function volverA(skill: SkillId, aciertos: number, total: number, meta?: string) {
  if (meta) return { href: `/ruta/${meta}`, texto: "Seguir mi ruta" };
  if (aciertos / total < 0.6 && PREREQUISITOS[skill].length) return { href: `/ruta/${skill}`, texto: "Repasar la base" };
}

// ---------- De cero, nivel por nivel (como Duolingo) ----------
// Todos los temas de un curso, de la base hacia arriba
export const temasDelCurso = (grado: number, gradoDe: Record<SkillId, number>): SkillId[] =>
  TODOS.filter((s) => gradoDe[s] === grado).sort((a, b) => profundidadDe(a) - profundidadDe(b));

// El camino completo de 1° a 11°: por grado y, dentro del grado, de la base hacia arriba
export const rutaDeCero = (gradoDe: Record<SkillId, number>): SkillId[] =>
  [...TODOS].sort((a, b) => gradoDe[a] - gradoDe[b] || profundidadDe(a) - profundidadDe(b));

// Un nivel (grado) se supera cuando el estudiante domina al menos el 75 % de sus temas, o ya domina 2 temas de niveles posteriores.
export const UMBRAL_NIVEL = 0.75;
export function avanceDeNivel(mapa: Mapa, grado: number, gradoDe: Record<SkillId, number>): { dominados: number; total: number; superado: boolean } {
  const temas = temasDelCurso(grado, gradoDe);
  const dominados = temas.filter((s) => dominioDe(mapa, s) === "si").length;
  // El diagnóstico solo toca unos pocos temas: quien domina al menos 2 temas de niveles posteriores ya superó este
  const adelante = TODOS.filter((s) => gradoDe[s] > grado && dominioDe(mapa, s) === "si").length;
  return { dominados, total: temas.length, superado: temas.length > 0 && (dominados / temas.length >= UMBRAL_NIVEL || adelante >= 2) };
}

// Niveles liberados por competencia: se abre el primer nivel no superado y todos los anteriores.
// "porCurso" permite practicar el curso propio aunque no se hayan superado los anteriores.
export function nivelesLiberados(mapa: Mapa, gradoDe: Record<SkillId, number>, gradoPropio: number): { actual: number; liberados: number[]; porCurso: number } {
  let actual = 11;
  for (let g = 1; g <= 11; g++) {
    if (!avanceDeNivel(mapa, g, gradoDe).superado) { actual = g; break; }
  }
  return { actual, liberados: Array.from({ length: actual }, (_, i) => i + 1), porCurso: gradoPropio };
}
