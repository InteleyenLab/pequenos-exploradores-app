// Operaciones sobre los datos. Cada una comprueba el permiso antes de tocar nada.
import { randomInt, randomUUID } from "node:crypto";
import { auth } from "./auth.ts";
import { mesActual, mesVecino } from "./pagos.ts";
import { anotar } from "./privacidad.ts";
import { AUTORIZACION, CLASES_MAX, CLASES_MIN, HIJOS_FAMILIA, PLAN_FAMILIA, clasesValidas, esPlan, puede, sqlAutorizado, type Accion, type Plan, type Rol, esColor, type Color } from "./reglas.ts";

export type Usuario = { id: string; rol: Rol; roles: Rol[]; name: string; debeCambiarClave: boolean };
export type Db = { query: (sql: string, valores?: unknown[]) => Promise<{ rows: any[]; rowCount: number | null }> };
export type Estudiante = {
  id: string; alias: string; grado: number; plan: Plan; clases_mes: number;
  acudiente_id: string; docente_id: string | null;
  acudiente: string; docente: string | null;
  autorizado_en: Date | null; // solo si aceptó el texto vigente
  autorizacion_vencida: boolean; // aceptó un texto anterior
  autorizacion_retirada_en: Date | null;
  ia_autorizada: boolean; // permiso aparte y opcional
  pagado_en: Date | null; // al día, contando los 5 días de plazo
  mes_pagado: boolean; // el mes en curso
  diagnostico_estado: "ninguno" | "en_curso" | "terminado";
};
export type Credencial = { nombre: string; usuario: string; clave: string };

export class SinPermiso extends Error {
  constructor() { super("Sin permiso"); }
}
export function exigir(u: Usuario | null, accion: Accion): asserts u is Usuario {
  if (!u || u.debeCambiarClave || !puede(u.roles, accion)) throw new SinPermiso();
}
function unaFila(r: { rowCount: number | null }) {
  if (r.rowCount !== 1) throw new SinPermiso();
}

// Cada rol ve solo lo suyo. Un rol desconocido no ve nada.
const FILTRO: Record<Rol, string> = {
  direccion: "true",
  coordinacion: "true",
  docente: "e.docente_id = $1",
  acudiente: "e.acudiente_id = $1",
  estudiante: "e.cuenta_id = $1",
};

export async function listarEstudiantes(db: Db, u: Usuario | null, vista?: Rol): Promise<Estudiante[]> {
  exigir(u, "ver_estudiantes");
  const rolActivo = vista ?? u.rol;
  if (!u.roles.includes(rolActivo)) throw new SinPermiso();
  const filtro = FILTRO[rolActivo];
  const { rows } = await db.query(
    `select e.id, e.alias, e.grado, e.plan, e.clases_mes, e.acudiente_id, e.docente_id, ${sqlAutorizado("e.")}, pago_vigente(e.id) as pagado_en,
            (e.autorizado_en is not null and e.autorizacion_version is distinct from '${AUTORIZACION.version}') as autorizacion_vencida,
            e.autorizacion_retirada_en, e.ia_autorizada,
            exists (select 1 from pago p where p.estudiante_id = e.id
                     and p.mes = date_trunc('month', now() at time zone 'America/Bogota')::date) as mes_pagado,
            a.name as acudiente, d.name as docente,
            case
              when dg.id is null then 'ninguno'
              when dg.terminado_en is null then 'en_curso'
              else 'terminado'
            end as diagnostico_estado
       from estudiante e
       join "user" a on a.id = e.acudiente_id
       left join "user" d on d.id = e.docente_id
       left join lateral (
         select id, terminado_en
           from diagnostico
          where estudiante_id = e.id
          order by (terminado_en is null) desc, iniciado_en desc
          limit 1
       ) dg on true
      where ${filtro}
      order by e.creado_en, e.alias`,
    filtro.includes("$1") ? [u.id] : [],
  );
  return rows;
}

export async function listarPorRol(db: Db, u: Usuario | null, rol: "docente" | "acudiente") {
  exigir(u, "administrar");
  const sql =
    rol === "docente"
      ? `select id, name, username from "user" where rol = 'docente' or (rol = 'direccion' and tambien_docente = true) order by name`
      : `select id, name, username from "user" where rol = 'acudiente' order by name`;
  const { rows } = await db.query(sql);
  return rows as { id: string; name: string; username: string }[];
}

export async function listarCuentas(db: Db, u: Usuario | null) {
  exigir(u, "administrar");
  const { rows } = await db.query(
    `select id, name, username, rol from "user" where rol <> 'direccion' order by rol, name`,
  );
  return rows as { id: string; name: string; username: string; rol: Rol }[];
}

// El plan En Familia cubre hasta 4 hijos del mismo acudiente
async function exigirCupoFamilia(db: Db, acudienteId: string, menos = "") {
  const { rows } = await db.query(
    `select count(*)::int as n from estudiante where acudiente_id = $1 and plan = $2 and id <> $3`,
    [acudienteId, PLAN_FAMILIA, menos],
  );
  if (rows[0].n >= HIJOS_FAMILIA) throw new Error(`Plan: ${PLAN_FAMILIA} cubre máximo ${HIJOS_FAMILIA} hijos por acudiente`);
}

export async function cambiarPlan(db: Db, u: Usuario | null, estudianteId: string, plan: string) {
  exigir(u, "administrar");
  if (!esPlan(plan)) throw new Error("Plan no válido");
  if (plan === PLAN_FAMILIA) {
    const e = (await db.query(`select acudiente_id from estudiante where id = $1`, [estudianteId])).rows[0];
    if (e) await exigirCupoFamilia(db, e.acudiente_id, estudianteId);
  }
  unaFila(await db.query(`update estudiante set plan = $2 where id = $1`, [estudianteId, plan]));
  await anotar(db, u.id, "plan", `estudiante:${estudianteId}:${plan}`);
}

const exigirClases = (n: number) => {
  if (!clasesValidas(n)) throw new Error(`Plan: elige entre ${CLASES_MIN} y ${CLASES_MAX} clases al mes`);
};

export async function cambiarClases(db: Db, u: Usuario | null, estudianteId: string, clases: number) {
  exigir(u, "administrar");
  exigirClases(clases);
  unaFila(await db.query(`update estudiante set clases_mes = $2 where id = $1`, [estudianteId, clases]));
  await anotar(db, u.id, "plan", `estudiante:${estudianteId}:clases:${clases}`);
}

export async function asignarDocente(db: Db, u: Usuario | null, estudianteId: string, docenteId: string) {
  exigir(u, "administrar");
  // Solo se puede asignar a quien de verdad es docente (o a Dirección con rol doble)
  unaFila(await db.query(
    `update estudiante set docente_id = nullif($2, '')
      where id = $1 and ($2 = '' or exists (select 1 from "user" where id = $2 and (rol = 'docente' or (rol = 'direccion' and tambien_docente = true))))`,
    [estudianteId, docenteId],
  ));
  await anotar(db, u.id, "docente", `estudiante:${estudianteId}:${docenteId || "ninguno"}`);
}

export async function activarRolDocente(db: Db, u: Usuario | null, activo: boolean) {
  exigir(u, "administrar");
  if (!activo) {
    const { rows } = await db.query(`select count(*)::int as n from estudiante where docente_id = $1`, [u.id]);
    if (rows[0].n > 0) {
      throw new Error("Primero reasigna los estudiantes que tienes a cargo antes de dejar de ser docente.");
    }
  }
  const r = await db.query(
    `update "user" set tambien_docente = $2
      where id = $1 and rol = 'direccion'
        and ($2 = true or not exists (select 1 from estudiante where docente_id = $1))`,
    [u.id, activo],
  );
  if (r.rowCount !== 1) {
    if (!activo) {
      throw new Error("Primero reasigna los estudiantes que tienes a cargo antes de dejar de ser docente.");
    }
    throw new SinPermiso();
  }
  await anotar(db, u.id, "rol_docente", `cuenta:${u.id}:${activo ? "si" : "no"}`);
}

// Se puede confirmar el mes en curso, el anterior (pago atrasado) o el siguiente (adelantado).
export async function marcarPago(db: Db, u: Usuario | null, estudianteId: string, pagado: boolean, mes = mesActual()) {
  exigir(u, "administrar");
  if (![-1, 0, 1].some((n) => mesVecino(mesActual(), n) === mes)) throw new Error("Mes no válido");
  // En el plan En Familia, el pago de uno cubre también al hermano
  const cubiertos = `select h.id from estudiante e
     join estudiante h on h.id = e.id or (e.plan = '${PLAN_FAMILIA}' and h.plan = e.plan and h.acudiente_id = e.acudiente_id)
    where e.id = $1`;
  const r = await db.query(
    pagado
      ? `insert into pago (estudiante_id, mes, confirmado_por) select c.id, $2::date, $3 from (${cubiertos}) c
         on conflict (estudiante_id, mes) do update set confirmado_en = pago.confirmado_en`
      : `delete from pago where estudiante_id in (${cubiertos}) and mes = $2::date`,
    pagado ? [estudianteId, `${mes}-01`, u.id] : [estudianteId, `${mes}-01`],
  );
  if (!r.rowCount) throw new SinPermiso();
  await anotar(db, u.id, "pago", `estudiante:${estudianteId}:${mes}:${pagado ? "si" : "no"}`);
}

export async function autorizar(db: Db, u: Usuario | null, estudianteId: string, ia = false) {
  exigir(u, "autorizar");
  unaFila(await db.query(
    `update estudiante set autorizado_en = now(), autorizado_por = $2, autorizacion_version = $3, autorizacion_retirada_en = null, ia_autorizada = $4
      where id = $1 and acudiente_id = $2 and (autorizado_en is null or autorizacion_version is distinct from $3)`,
    [estudianteId, u.id, AUTORIZACION.version, ia],
  ));
  await anotar(db, u.id, "autorizar", `estudiante:${estudianteId}:${AUTORIZACION.version}:ia-${ia ? "si" : "no"}`);
}

// El acudiente puede cambiar de opinión sobre la IA cuando quiera
export async function permitirIA(db: Db, u: Usuario | null, estudianteId: string, si: boolean) {
  exigir(u, "autorizar");
  unaFila(await db.query(
    `update estudiante set ia_autorizada = $3 where id = $1 and acudiente_id = $2 and autorizado_en is not null`,
    [estudianteId, u.id, si],
  ));
  await anotar(db, u.id, "permiso_ia", `estudiante:${estudianteId}:${si ? "si" : "no"}`);
}

// El acudiente puede retirarla cuando quiera: se detiene el trabajo y se cancelan las clases por venir.
export async function retirarAutorizacion(db: Db, u: Usuario | null, estudianteId: string) {
  exigir(u, "autorizar");
  unaFila(await db.query(
    `update estudiante set autorizado_en = null, autorizado_por = null, autorizacion_version = null, autorizacion_retirada_en = now(), ia_autorizada = false
      where id = $1 and acudiente_id = $2 and autorizado_en is not null`,
    [estudianteId, u.id],
  ));
  await db.query(
    `update clase set estado = 'cancelada', cancelada_por = 'familia', aviso_en = now()
      where estudiante_id = $1 and estado = 'programada' and inicia_en > now()`,
    [estudianteId],
  );
  await anotar(db, u.id, "retirar_autorizacion", `estudiante:${estudianteId}`);
}

// ---------- Cuentas ----------
const LETRAS = "abcdefghjkmnpqrstuvwxyz23456789"; // sin caracteres que se confundan
const azar = (n: number) => Array.from({ length: n }, () => LETRAS[randomInt(LETRAS.length)]).join("");
const nuevaClave = () => `${azar(4)}-${azar(4)}-${azar(2)}`;
const base = (nombre: string) => nombre.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 16) || "cuenta";

export async function crearCuenta(rol: Rol, nombre: string, usuario = `${base(nombre)}.${azar(3)}`) {
  const clave = nuevaClave();
  const { user } = await auth.api.createUser({
    // El correo es interno y no recibe mensajes
    body: { name: nombre, email: `${randomUUID()}@cuentas.invalid`, password: clave, data: { rol, username: usuario, debe_cambiar_clave: true } },
  });
  return { id: user.id, credencial: { nombre, usuario, clave } as Credencial };
}

const borrarCuenta = (db: Db, id: string) => db.query(`delete from "user" where id = $1`, [id]);

function limpio(texto: string, campo: string) {
  const t = texto.trim();
  if (!t || t.length > 30) throw new Error(`${campo}: escribe entre 1 y 30 caracteres`);
  return t;
}

export async function crearDocente(db: Db, u: Usuario | null, nombre: string) {
  exigir(u, "inscribir");
  const creada = await crearCuenta("docente", limpio(nombre, "Nombre"));
  await anotar(db, u.id, "crear_docente", `cuenta:${creada.id}`);
  return creada.credencial;
}

export async function crearCoordinacion(db: Db, u: Usuario | null, nombre: string) {
  exigir(u, "inscribir");
  const creada = await crearCuenta("coordinacion", limpio(nombre, "Nombre"));
  await anotar(db, u.id, "crear_coordinacion", `cuenta:${creada.id}`);
  return creada.credencial;
}

export async function inscribir(
  db: Db,
  u: Usuario | null,
  d: { alias: string; grado: number; plan: string; clases?: number; acudienteId?: string; acudiente?: string },
): Promise<Credencial[]> {
  exigir(u, "inscribir");
  const alias = limpio(d.alias, "Apodo");
  if (!Number.isInteger(d.grado) || d.grado < 1 || d.grado > 11) throw new Error("Grado no válido");
  if (!esPlan(d.plan)) throw new Error("Plan no válido");
  const clases = d.clases ?? CLASES_MIN;
  exigirClases(clases);
  const credenciales: Credencial[] = [];
  const creadas: string[] = [];
  try {
    let acudienteId = d.acudienteId;
    if (acudienteId) {
      unaFila(await db.query(`select 1 from "user" where id = $1 and rol = 'acudiente'`, [acudienteId]));
      if (d.plan === PLAN_FAMILIA) await exigirCupoFamilia(db, acudienteId);
    } else {
      const a = await crearCuenta("acudiente", limpio(d.acudiente ?? "", "Acudiente"));
      acudienteId = a.id;
      creadas.push(a.id);
      credenciales.push(a.credencial);
    }
    const e = await crearCuenta("estudiante", alias);
    creadas.push(e.id);
    credenciales.push(e.credencial);
    const { rows } = await db.query(
      `insert into estudiante (alias, grado, plan, clases_mes, cuenta_id, acudiente_id) values ($1, $2, $3, $4, $5, $6) returning id`,
      [alias, d.grado, d.plan, clases, e.id, acudienteId],
    );
    await anotar(db, u.id, "inscribir", `estudiante:${rows[0].id}`);
    return credenciales;
  } catch (error) {
    for (const id of creadas) await borrarCuenta(db, id);
    throw error;
  }
}

// Dirección entrega una clave nueva si alguien la pierde; las sesiones abiertas se cierran
export async function nuevaClavePara(db: Db, u: Usuario | null, cuentaId: string): Promise<Credencial> {
  exigir(u, "administrar");
  const { rows } = await db.query(`select name, username from "user" where id = $1 and rol <> 'direccion'`, [cuentaId]);
  if (!rows[0]) throw new SinPermiso();
  const clave = nuevaClave();
  const ctx = await auth.$context;
  await ctx.internalAdapter.updatePassword(cuentaId, await ctx.password.hash(clave));
  await db.query(`update "user" set debe_cambiar_clave = true where id = $1`, [cuentaId]);
  await db.query(`delete from session where "userId" = $1`, [cuentaId]);
  await anotar(db, u.id, "clave_nueva", `cuenta:${cuentaId}`);
  return { nombre: rows[0].name, usuario: rows[0].username, clave };
}

export async function cambiarMiClave(db: Db, u: Usuario | null, headers: Headers, actual: string, nueva: string) {
  if (!u) throw new SinPermiso();
  if (nueva.length < 8) throw new Error("La clave nueva debe tener al menos 8 caracteres.");
  if (nueva === actual) throw new Error("La clave nueva debe ser distinta a la actual.");
  await auth.api.changePassword({
    headers,
    body: { currentPassword: actual, newPassword: nueva, revokeOtherSessions: false },
  });
  await auth.api.revokeOtherSessions({ headers });
  await db.query(`update "user" set debe_cambiar_clave = false where id = $1`, [u.id]);
  await anotar(db, u.id, "clave_propia", `cuenta:${u.id}`);
}

// Cada estudiante cambia solo el suyo; vacío vuelve al color de su edad
export async function cambiarColor(db: Db, u: Usuario | null, color: string) {
  if (!u || u.debeCambiarClave || !puede(u.roles, "practicar") || (color && !esColor(color))) throw new SinPermiso();
  await db.query(`update estudiante set color = nullif($2, '') where cuenta_id = $1`, [u.id, color]);
}

export async function colorDe(db: Db, estudiante: { id: string } | { cuenta: string }): Promise<Color | null> {
  const { rows } = await db.query(
    `select color from estudiante where ${"id" in estudiante ? "id" : "cuenta_id"} = $1`,
    ["id" in estudiante ? estudiante.id : estudiante.cuenta],
  );
  return rows[0]?.color ?? null;
}
