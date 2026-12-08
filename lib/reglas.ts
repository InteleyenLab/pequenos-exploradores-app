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

export const PLANES = {
  Inicial: { precio: "$149.000", incluye: "6 clases al mes", cupo: 6, unidad: "clases", pago: "https://biz.payulatam.com/L0f5b88EB9473C2" },
  Intermedio: { precio: "$199.000", incluye: "10 horas al mes", cupo: 10, unidad: "horas", pago: "https://biz.payulatam.com/L0f5b8836CF7BA9" },
  Avanzado: { precio: "$399.000", incluye: "20 horas al mes", cupo: 20, unidad: "horas", pago: "https://biz.payulatam.com/L0f5b889D71AFD5" },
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
export function paso(e: { autorizado_en: unknown; pagado_en: unknown; docente_id: unknown }): Paso {
  if (!e.autorizado_en) return "autorizacion";
  if (!e.pagado_en) return "pago";
  if (!e.docente_id) return "docente";
  return "listo";
}
export const puedeEmpezar = (e: { autorizado_en: unknown; pagado_en: unknown; docente_id: unknown }): boolean =>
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
