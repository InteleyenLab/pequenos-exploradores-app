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
// pago: null mientras no existan enlaces de PayU con los precios nuevos (se paga escribiendo a la escuela).
export const PLANES = {
  "Básico": { precio: "$20.000", incluye: "la plataforma de práctica, sin docente", cupo: 0, conDocente: false, pago: null as string | null },
  Pro: { precio: "$99.000", incluye: "la plataforma y 4 clases de una hora al mes con docente", cupo: 4, conDocente: true, pago: null as string | null },
} as const;
export type Plan = keyof typeof PLANES;
export const esPlan = (x: unknown): x is Plan => typeof x === "string" && Object.hasOwn(PLANES, x);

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
