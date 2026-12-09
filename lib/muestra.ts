// Vista interactiva y calificación en servidor para probar cualquiera de las 142 lecciones.
import { construirApoyo, type ApoyoVisual } from "./apoyos.ts";
import { explicacionParaEstudiante } from "./explicaciones.ts";
import { formatoDe, type Formato } from "./formatos.ts";
import { leccionPrimariaDe, type LeccionPrimaria } from "./lecciones-primaria.ts";
import {
  crearItem,
  GRADO_DE,
  igual,
  instruccionDe,
  leer,
  mostrar,
  SKILLS,
  type SkillId,
} from "./motor.ts";
import { pistaDeError, solucionPasoAPaso } from "./pistas.ts";

export type RetoMuestra = {
  orden: number;
  semilla: number;
  texto: string;
  instruccion: string | null;
  formato: Formato;
};

export type MuestraLeccion = {
  skill: SkillId;
  nombre: string;
  grado: number;
  leccionAnimada: LeccionPrimaria | null;
  ejemplo: {
    texto: string;
    pasos: string[];
    apoyo: ApoyoVisual | null;
    explicacion: string;
  };
  parejas: { reto: string; resultado: string }[];
  retos: RetoMuestra[];
};

export type ResultadoMuestra = {
  fase: "acierto" | "pista" | "solucion";
  correcta: boolean;
  dada: string;
  esperada: string | null;
  causa: string | null;
  pista: string | null;
  pasos: string[];
  explicacion: string;
  apoyo: ApoyoVisual | null;
};

const MAPA_SKILLS = new Map<string, SkillId>(
  (Object.keys(SKILLS) as SkillId[]).map((id) => [id.toLowerCase(), id]),
);

export function resolverSkill(raw: string): SkillId | null {
  if (typeof raw !== "string") return null;
  return MAPA_SKILLS.get(raw.trim().toLowerCase()) ?? null;
}

export function armarMuestraLeccion(skill: SkillId, semillaBase = 101): MuestraLeccion {
  const base = (Math.trunc(semillaBase) || 101) >>> 0;
  const vedados = new Set<string>();
  const retos: RetoMuestra[] = [];

  for (let k = 0; k < 40 && retos.length < 2; k++) {
    const semilla = (base + k * 7919) >>> 0;
    const item = crearItem(skill, semilla);
    if (vedados.has(item.texto) && k < 30) continue;
    vedados.add(item.texto);
    const orden = retos.length + 1;
    retos.push({
      orden,
      semilla,
      texto: item.texto,
      instruccion: instruccionDe(skill, item.texto),
      formato: formatoDe(item, orden),
    });
  }

  const otros: ReturnType<typeof crearItem>[] = [];
  const resultados = new Set<string>();
  const textosPareja = new Set<string>();

  for (let k = 1; k <= 60 && otros.length < 5; k++) {
    const semilla = (base + 31337 * k) >>> 0;
    const item = crearItem(skill, semilla);
    const resultado = mostrar(skill, item.respuesta);
    const retoTexto = item.texto.replace("Completa: ", "");
    if (vedados.has(item.texto) || resultados.has(resultado) || textosPareja.has(retoTexto)) continue;
    vedados.add(item.texto);
    resultados.add(resultado);
    textosPareja.add(retoTexto);
    otros.push(item);
  }

  const ejemploItem = otros[0] ?? crearItem(skill, (base + 999983) >>> 0);
  const resto = otros.slice(1);
  const cortos = resto.filter((i) => i.texto.replace("Completa: ", "").length <= 22);

  return {
    skill,
    nombre: SKILLS[skill].nombre,
    grado: GRADO_DE[skill],
    leccionAnimada: leccionPrimariaDe(skill),
    ejemplo: {
      texto: ejemploItem.texto,
      pasos: solucionPasoAPaso(skill, ejemploItem.datos, ejemploItem.respuesta),
      apoyo: construirApoyo(skill, ejemploItem.datos, { cortar: true, revelar: true }),
      explicacion: explicacionParaEstudiante(skill),
    },
    parejas:
      cortos.length >= 3
        ? cortos.map((i) => ({
            reto: i.texto.replace("Completa: ", ""),
            resultado: mostrar(skill, i.respuesta),
          }))
        : [],
    retos,
  };
}

export function calificarMuestra(
  skill: SkillId,
  semilla: number,
  entrada: string,
  fallosPrevios: number,
): ResultadoMuestra {
  const valor = leer(entrada);
  if (valor === null) {
    throw new Error("Escribe un número, por ejemplo 7, -3 o 3/4.");
  }

  const item = crearItem(skill, semilla >>> 0);
  const dada = String(entrada).trim();
  const explicacion = explicacionParaEstudiante(skill);

  if (igual(valor, item.respuesta)) {
    return {
      fase: "acierto",
      correcta: true,
      dada,
      esperada: null,
      causa: null,
      pista: null,
      pasos: [],
      explicacion,
      apoyo: null,
    };
  }

  const errMatch = item.errores.find(([v]) => igual(v, valor));
  const causa = errMatch ? errMatch[1] : null;

  if ((fallosPrevios || 0) <= 0) {
    return {
      fase: "pista",
      correcta: false,
      dada,
      esperada: null,
      causa,
      pista: pistaDeError(skill, item.datos, causa),
      pasos: [],
      explicacion,
      apoyo: construirApoyo(skill, item.datos, { cortar: true, revelar: false }),
    };
  }

  return {
    fase: "solucion",
    correcta: false,
    dada,
    esperada: mostrar(skill, item.respuesta),
    causa,
    pista: null,
    pasos: solucionPasoAPaso(skill, item.datos, item.respuesta),
    explicacion,
    apoyo: construirApoyo(skill, item.datos, { cortar: true, revelar: true }),
  };
}
