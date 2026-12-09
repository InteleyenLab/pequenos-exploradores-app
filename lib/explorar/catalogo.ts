// Una sola lista de contenidos: de aquí salen las tarjetas, los filtros y el buscador de Explorar.
import { LECCIONES_GRATIS } from "../aprende.ts";
import { HERRAMIENTAS_GRATIS } from "../herramientas.ts";

export type Tipo = "Lección" | "Herramienta" | "Orientación" | "Clases" | "Curso" | "Guía";

export type Contenido = {
  id: string;
  tipo: Tipo;
  materia: string; // materia o área, para filtrar
  titulo: string;
  resumen: string;
  grados: readonly number[]; // 0 = preescolar; vacío = para todos
  duracion?: string;
  precio: "Gratis" | "Con plan";
  aprendera: readonly string[];
  href?: string; // sin enlace = todavía no está listo («Avísame»)
};

const rango = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const TODOS = rango(1, 11);

const LECCION: Record<string, { grados: number[]; aprendera: string[] }> = {
  "sumar-fracciones": { grados: rango(5, 7), aprendera: ["Por qué no se suman los de abajo", "Encontrar partes del mismo tamaño", "Comprobar con un dibujo"] },
  "enteros-recta": { grados: rango(6, 7), aprendera: ["Qué significa un número negativo", "Moverse por la recta", "Cruzar el cero sin perderse"] },
  "ecuaciones-balanza": { grados: rango(7, 8), aprendera: ["Qué es una incógnita", "Hacer lo mismo en ambos lados", "Despejar paso a paso"] },
};

const HERRAMIENTA: Record<string, { grados: number[]; aprendera: string[] }> = {
  tablas: { grados: rango(2, 6), aprendera: ["Ver la tabla como filas y columnas", "Practicar sin presión"] },
  fracciones: { grados: rango(3, 7), aprendera: ["Simplificar y comparar", "Operar viendo el dibujo"] },
  cronometro: { grados: TODOS, aprendera: ["Estudiar por bloques", "Descansar a tiempo"] },
};

export const CATALOGO: readonly Contenido[] = [
  ...LECCIONES_GRATIS.map((l): Contenido => ({
    id: l.slug, tipo: "Lección", materia: "Matemáticas", titulo: l.titulo, resumen: l.resumen,
    duracion: l.duracion, precio: "Gratis", href: `/explorar/lecciones/${l.slug}`, ...LECCION[l.slug],
  })),
  ...HERRAMIENTAS_GRATIS.map((h): Contenido => ({
    id: h.slug, tipo: "Herramienta", materia: h.slug === "cronometro" ? "Hábitos de estudio" : "Matemáticas",
    titulo: h.titulo, resumen: h.resumen, precio: "Gratis", href: `/explorar/herramientas/${h.slug}`, ...HERRAMIENTA[h.slug],
  })),
  {
    id: "diagnostico", tipo: "Orientación", materia: "Refuerzo", titulo: "Diagnóstico gratis",
    resumen: "Cuéntanos qué le está costando y miramos en qué va, para saber por dónde empezar.",
    grados: TODOS, precio: "Gratis", href: "/contacto", aprendera: ["Qué domina", "Qué conviene reforzar"],
  },
  {
    id: "clases", tipo: "Clases", materia: "Refuerzo", titulo: "Clases de refuerzo con docente",
    resumen: "Acompañamiento uno a uno, virtual o en casa.",
    grados: TODOS, precio: "Con plan", href: "/planes", aprendera: ["Plan según el diagnóstico", "Seguimiento para la familia"],
  },
  {
    id: "saber-11", tipo: "Curso", materia: "Preparación de exámenes", titulo: "Preparación Saber 11",
    resumen: "Plan de estudio por áreas para llegar con calma a la prueba.",
    grados: [10, 11], precio: "Con plan", aprendera: ["Leer bien cada pregunta", "Repartir el tiempo"],
  },
  {
    id: "guias-preescolar", tipo: "Guía", materia: "Preescolar", titulo: "Guías para jugar y aprender en casa",
    resumen: "Actividades cortas para que un adulto acompañe a niñas y niños de preescolar.",
    grados: [0], precio: "Gratis", aprendera: ["Contar jugando", "Reconocer formas y letras"],
  },
  {
    id: "habitos-familia", tipo: "Guía", materia: "Formación humana", titulo: "Acompañar sin hacer la tarea",
    resumen: "Ideas para que la familia apoye el estudio sin pelear por él.",
    grados: [], precio: "Gratis", aprendera: ["Rutinas realistas", "Cómo preguntar y animar"],
  },
];

export const disponibles = CATALOGO.filter((c) => c.href);
export const proximos = CATALOGO.filter((c) => !c.href);

export type Filtros = { texto: string; grado: string; materia: string; tipo: string; precio: string };

const plano = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function filtrar(lista: readonly Contenido[], f: Filtros): Contenido[] {
  const t = plano(f.texto.trim());
  return lista.filter((c) =>
    (!t || plano(`${c.titulo} ${c.resumen} ${c.materia} ${c.tipo} ${c.aprendera.join(" ")}`).includes(t)) &&
    (!f.grado || c.grados.length === 0 || c.grados.includes(Number(f.grado))) &&
    (!f.materia || c.materia === f.materia) &&
    (!f.tipo || c.tipo === f.tipo) &&
    (!f.precio || c.precio === f.precio));
}

// Rangos del pensum como "1°–3°", "4°" o "6°-9°"
export function incluyeGrado(texto: string, grado: number): boolean {
  const n = (texto.match(/\d+/g) ?? []).map(Number);
  return n.length > 0 && grado >= n[0] && grado <= n[n.length - 1];
}
