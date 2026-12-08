// Prácticas por estudiante: asignación por el docente, preguntas y calificación en servidor.
import { randomInt } from "node:crypto";
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { SKILLS, type SkillId } from "./motor.ts";
import { anotar } from "./privacidad.ts";
import { puede, puedeEmpezar } from "./reglas.ts";

export type FalloTarea = {
  orden: number;
  enunciado: string;
  dada: string;
  esperada: string;
  causa: string | null;
};

export type ResumenTarea = {
  id: string;
  habilidad: SkillId;
  nombre: string;
  total: number;
  resueltos: number;
  aciertos: number;
  automatica: boolean;
  creada_en: Date;
  fallos: FalloTarea[];
};

const esSkill = (s: string): s is SkillId => Object.hasOwn(SKILLS, s);

async function puedeVerEstudiante(db: Db, u: Usuario | null, estudianteId: string) {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ver_estudiantes")) throw new SinPermiso();
  const veTodos = u.roles.includes("direccion") || u.roles.includes("coordinacion");
  const { rows } = await db.query(
    `select id, autorizado_en, pagado_en, docente_id
       from estudiante
      where id = $1 ${veTodos ? "" : "and (docente_id = $2 or acudiente_id = $2 or cuenta_id = $2)"}`,
    veTodos ? [estudianteId] : [estudianteId, u.id],
  );
  if (!rows[0]) throw new SinPermiso();
  return rows[0] as { id: string; autorizado_en: Date | null; pagado_en: Date | null; docente_id: string | null };
}

export async function asignarTarea(
  db: Db,
  u: Usuario | null,
  estudianteId: string,
  habilidad: string,
  total = 5,
): Promise<string> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ensenar")) throw new SinPermiso();
  if (!esSkill(habilidad)) throw new Error("Habilidad no válida.");
  if (!Number.isInteger(total) || total < 1 || total > 20) throw new Error("Cantidad de ejercicios no válida.");

  const { rows } = await db.query(
    `select id, autorizado_en, pagado_en, docente_id
       from estudiante
      where id = $1 and docente_id = $2`,
    [estudianteId, u.id],
  );
  const est = rows[0] as { id: string; autorizado_en: Date | null; pagado_en: Date | null; docente_id: string | null } | undefined;
  if (!est || !puedeEmpezar(est)) throw new SinPermiso();

  const semilla = randomInt(1, 2 ** 31);
  const res = await db.query(
    `insert into tarea (estudiante_id, habilidad, total, semilla, creada_por, automatica)
     values ($1, $2, $3, $4, $5, false) returning id`,
    [est.id, habilidad, total, semilla, u.id],
  );
  await anotar(db, u.id, "asignar_tarea", `estudiante:${est.id}:${habilidad}`);
  return res.rows[0].id as string;
}

export async function tareasDe(db: Db, u: Usuario | null, estudianteId: string): Promise<ResumenTarea[]> {
  await puedeVerEstudiante(db, u, estudianteId);
  const veFallos = u !== null && puede(u.roles, "ver_ficha");
  const { rows } = await db.query(
    `select t.id, t.habilidad, t.total, t.automatica, t.creada_en,
            count(r.id)::int as resueltos,
            count(r.id) filter (where r.correcta)::int as aciertos
       from tarea t
       left join respuesta r on r.tarea_id = t.id
      where t.estudiante_id = $1
      group by t.id
      order by t.creada_en desc`,
    [estudianteId],
  );

  const fallosPorTarea = new Map<string, FalloTarea[]>();
  if (veFallos && rows.length > 0) {
    const ids = rows.map((x) => x.id as string);
    const fRes = await db.query(
      `select tarea_id, orden, enunciado, dada, esperada, causa
         from respuesta
        where tarea_id = any($1) and correcta = false
        order by orden asc`,
      [ids],
    );
    for (const f of fRes.rows) {
      const lista = fallosPorTarea.get(f.tarea_id as string) ?? [];
      lista.push({
        orden: f.orden as number,
        enunciado: f.enunciado as string,
        dada: f.dada as string,
        esperada: f.esperada as string,
        causa: (f.causa as string | null) ?? null,
      });
      fallosPorTarea.set(f.tarea_id as string, lista);
    }
  }

  return rows.map((row) => {
    const hab = row.habilidad as SkillId;
    return {
      id: row.id as string,
      habilidad: hab,
      nombre: Object.hasOwn(SKILLS, hab) ? SKILLS[hab].nombre : hab,
      total: row.total as number,
      resueltos: row.resueltos as number,
      aciertos: row.aciertos as number,
      automatica: Boolean(row.automatica),
      creada_en: row.creada_en as Date,
      fallos: fallosPorTarea.get(row.id as string) ?? [],
    };
  });
}
