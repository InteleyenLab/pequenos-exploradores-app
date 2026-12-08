// Roles, permisos y flujo de la escuela. Es la fuente de verdad de la aplicación.
export const ROLES = {
  direccion: "Dirección",
  coordinacion: "Coordinación",
  docente: "Docente",
  estudiante: "Estudiante",
  acudiente: "Acudiente",
} as const;
export type Rol = keyof typeof ROLES;
export const esRol = (x: unknown): x is Rol => typeof x === "string" && Object.hasOwn(ROLES, x);

const PERMISOS = {
  inscribir: ["direccion"],
  administrar: ["direccion"],
  ver_estudiantes: ["direccion", "coordinacion", "docente", "estudiante", "acudiente"],
  ver_ficha: ["direccion", "coordinacion", "docente"],
  ensenar: ["docente"],
  ver_tablero: ["direccion", "coordinacion"],
  diagnosticar: ["docente", "estudiante"],
  practicar: ["estudiante"],
  autorizar: ["acudiente"],
} satisfies Record<string, Rol[]>;
export type Accion = keyof typeof PERMISOS;
export const rolesDe = (rol: Rol, tambienDocente = false): Rol[] =>
  rol === "direccion" && tambienDocente ? ["direccion", "docente"] : [rol];
export const puede = (rol: Rol | Rol[], accion: Accion): boolean => {
  const lista = Array.isArray(rol) ? rol : [rol];
  return lista.some((r) => (PERMISOS[accion] as Rol[]).includes(r));
};

// Colegios e instituciones no es un plan de estudiante: se negocia aparte según el número de usuarios.
// Los planes con docente parten de 4 clases de una hora al mes; cada clase adicional suma `extra`.
export const CLASES_MIN = 4;
export const CLASES_MAX = 20;
export const PLANES = {
  "Explorador": { base: 20_000, extra: 0, conDocente: false, modalidad: "la plataforma de práctica, sin docente" },
  "Guía Virtual": { base: 149_000, extra: 35_000, conDocente: true, modalidad: "virtuales" },
  "Guía en Casa": { base: 249_000, extra: 60_000, conDocente: true, modalidad: "en casa" },
} as const;
export type Plan = keyof typeof PLANES;
export const esPlan = (x: unknown): x is Plan => typeof x === "string" && Object.hasOwn(PLANES, x);
export const clasesValidas = (n: number) => Number.isInteger(n) && n >= CLASES_MIN && n <= CLASES_MAX;
export const precioDe = (plan: Plan, clases: number = CLASES_MIN): number =>
  PLANES[plan].base + PLANES[plan].extra * (clases - CLASES_MIN);
export const pesos = (n: number) => `$${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
export const incluyeDe = (plan: Plan, clases: number): string =>
  PLANES[plan].conDocente
    ? `la plataforma y ${clases} clases ${PLANES[plan].modalidad} de una hora al mes`
    : PLANES[plan].modalidad;

export type Paso = "autorizacion" | "pago" | "docente" | "listo";
export const PASOS: Record<Paso, string> = {
  autorizacion: "Falta autorización",
  pago: "Falta confirmar pago",
  docente: "Falta asignar docente",
  listo: "Listo para empezar",
};
type Requisitos = { autorizado_en: unknown; pagado_en: unknown; docente_id: unknown; plan: Plan };
export function paso(e: Requisitos): Paso {
  if (!e.autorizado_en) return "autorizacion";
  if (!e.pagado_en) return "pago";
  if (!e.docente_id && PLANES[e.plan].conDocente) return "docente";
  return "listo";
}
export const puedeEmpezar = (e: Requisitos): boolean =>
  paso(e) === "listo";

// Cambiar la versión cuando cambie el texto: queda guardado cuál aceptó cada acudiente
export const AUTORIZACION = {
  version: "borrador-1",
  texto:
    "La escuela guarda el apodo, el grado, las respuestas y las notas de clase de tu hijo o hija para planear su refuerzo. La información se almacena en servidores en Estados Unidos. Puedes pedir verla, corregirla o borrarla.",
};

// Vale solo la autorización dada con el texto vigente; si cambia la versión se vuelve a pedir.
export const sqlAutorizado = (p = "") =>
  `case when ${p}autorizacion_version = '${AUTORIZACION.version}' then ${p}autorizado_en end as autorizado_en`;

// En Colombia el bachillerato va de 6° a 11°. Cambia el tono y el aspecto, no las reglas.
export const esBachillerato = (grado: number) => grado >= 6;

// Cuatro edades: cambian sonidos, colores y forma de celebrar.
export type Etapa = "peques" | "primaria" | "bachillerato" | "media";
export const etapaDe = (grado: number): Etapa =>
  grado <= 2 ? "peques" : grado <= 5 ? "primaria" : grado <= 9 ? "bachillerato" : "media";

// Colores que cada estudiante puede elegir. La misma lista está en la migración 017.
export const COLORES = {
  turquesa: "Turquesa",
  azul: "Azul",
  morado: "Morado",
  rosado: "Rosado",
  verde: "Verde",
  naranja: "Naranja",
} as const;
export type Color = keyof typeof COLORES;
export const esColor = (v: unknown): v is Color => typeof v === "string" && Object.hasOwn(COLORES, v);

// Ayudas que el estudiante pide con un botón mientras resuelve: nunca escribe texto libre.
export const AYUDAS = {
  pista: "Dame una pista",
  vida: "Con algo de la vida real",
  pregunta: "No entiendo qué me piden",
} as const;
export type Ayuda = keyof typeof AYUDAS;
