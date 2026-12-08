// Prácticas por estudiante: asignación por el docente, preguntas y calificación en servidor.
import { randomInt } from "node:crypto";
import { construirApoyo, type ApoyoVisual } from "./apoyos.ts";
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { explicacionParaEstudiante } from "./explicaciones.ts";
import { crearItem, igual, leer, resumen, SKILLS, texto as textoFrac, type EstadoDiagnostico, type SkillId } from "./motor.ts";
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

export type PreguntaTarea =
  | { terminada: true; tareaId: string; skill: SkillId; nombre: string; total: number; aciertos: number }
  | { terminada: false; tareaId: string; skill: SkillId; nombre: string; orden: number; total: number; texto: string };

export type ResultadoRespuesta = {
  orden: number;
  total: number;
  texto: string;
  dada: string;
  esperada: string;
  correcta: boolean;
  causa: string | null;
  explicacion: string;
  apoyo: ApoyoVisual | null;
  terminada: boolean;
  aciertos: number;
  siguiente: PreguntaTarea;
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

export async function asignarSiguienteAutomatica(db: Db, estudianteId: string): Promise<string | null> {
  const pendiente = await db.query(
    `select 1
       from tarea t
      where t.estudiante_id = $1
        and (select count(*) from respuesta r where r.tarea_id = t.id) < t.total
      limit 1`,
    [estudianteId],
  );
  if (pendiente.rows[0]) return null;

  const diagRes = await db.query(
    `select estado, terminado_en
       from diagnostico
      where estudiante_id = $1 and terminado_en is not null
      order by terminado_en desc
      limit 1`,
    [estudianteId],
  );
  const diag = diagRes.rows[0] as { estado: EstadoDiagnostico; terminado_en: Date } | undefined;
  if (!diag) return null;

  const r = resumen(diag.estado);
  const candidatos = [...r.empezar, ...r.vacios.filter((s) => !r.empezar.includes(s))];
  if (candidatos.length === 0) return null;

  const hechasRes = await db.query(
    `select t.habilidad
       from tarea t
      where t.estudiante_id = $1
        and t.creada_en >= $2
        and (select count(*) from respuesta r where r.tarea_id = t.id) >= t.total`,
    [estudianteId, diag.terminado_en],
  );
  const hechas = new Set(hechasRes.rows.map((x) => x.habilidad as string));
  const siguiente = candidatos.find((s) => !hechas.has(s));
  if (!siguiente) return null;

  const semilla = randomInt(1, 2 ** 31);
  const ins = await db.query(
    `insert into tarea (estudiante_id, habilidad, total, semilla, creada_por, automatica)
     values ($1, $2, 5, $3, null, true) returning id`,
    [estudianteId, siguiente, semilla],
  );
  return (ins.rows[0]?.id as string) ?? null;
}

type FilaTareaDocente = {
  id: string;
  habilidad: SkillId;
  total: number;
  resueltos: number;
  autorizado_en: Date | null;
  pagado_en: Date | null;
  docente_id: string | null;
};

async function cargarTareaDocente(db: Db, u: Usuario | null, tareaId: string): Promise<FilaTareaDocente> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ensenar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select t.id, t.habilidad, t.total,
            (select count(*)::int from respuesta r where r.tarea_id = t.id) as resueltos,
            e.autorizado_en, e.pagado_en, e.docente_id
       from tarea t
       join estudiante e on e.id = t.estudiante_id
      where t.id = $1 and e.docente_id = $2`,
    [tareaId, u.id],
  );
  const fila = rows[0] as FilaTareaDocente | undefined;
  if (!fila || !puedeEmpezar(fila)) throw new SinPermiso();
  return fila;
}

export async function cambiarTemaTarea(
  db: Db,
  u: Usuario | null,
  tareaId: string,
  nuevaHabilidad: string,
): Promise<void> {
  if (!esSkill(nuevaHabilidad)) throw new Error("Habilidad no válida.");
  const fila = await cargarTareaDocente(db, u, tareaId);
  if (fila.resueltos >= fila.total) throw new Error("No se puede cambiar una práctica que ya terminó.");
  if (fila.resueltos > 0) throw new Error("No se puede cambiar una práctica que ya empezó.");

  const semilla = randomInt(1, 2 ** 31);
  await db.query(
    `update tarea
        set habilidad = $2, semilla = $3, creada_por = $4, automatica = false
      where id = $1`,
    [fila.id, nuevaHabilidad, semilla, u!.id],
  );
  await anotar(db, u!.id, "cambiar_tarea", `tarea:${fila.id}:${nuevaHabilidad}`);
}

export async function quitarTarea(db: Db, u: Usuario | null, tareaId: string): Promise<void> {
  const fila = await cargarTareaDocente(db, u, tareaId);
  if (fila.resueltos >= fila.total) throw new Error("No se puede quitar una práctica que ya terminó.");
  if (fila.resueltos > 0) throw new Error("No se puede quitar una práctica que ya tiene respuestas.");

  const del = await db.query(
    `delete from tarea where id = $1 and not exists (select 1 from respuesta where tarea_id = $1)`,
    [fila.id],
  );
  if (del.rowCount !== 1) throw new Error("No se puede quitar una práctica que ya tiene respuestas.");
  await anotar(db, u!.id, "quitar_tarea", `tarea:${fila.id}:${fila.habilidad}`);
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

export async function estrellasDe(db: Db, u: Usuario | null, estudianteId: string): Promise<number> {
  await puedeVerEstudiante(db, u, estudianteId);
  const { rows } = await db.query(
    `select count(*)::int as n
       from respuesta r
       join tarea t on t.id = r.tarea_id
      where t.estudiante_id = $1 and r.correcta = true`,
    [estudianteId],
  );
  return (rows[0]?.n as number) ?? 0;
}

type FilaTareaPropia = {
  id: string;
  estudiante_id: string;
  habilidad: SkillId;
  total: number;
  semilla: string;
  autorizado_en: Date | null;
  pagado_en: Date | null;
  docente_id: string | null;
};

async function cargarTareaEstudiante(db: Db, u: Usuario | null, tareaId: string): Promise<FilaTareaPropia> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "practicar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select t.id, t.estudiante_id, t.habilidad, t.total, t.semilla,
            e.autorizado_en, e.pagado_en, e.docente_id
       from tarea t
       join estudiante e on e.id = t.estudiante_id
      where t.id = $1 and e.cuenta_id = $2`,
    [tareaId, u.id],
  );
  const fila = rows[0] as FilaTareaPropia | undefined;
  if (!fila || !puedeEmpezar(fila)) throw new SinPermiso();
  if (!esSkill(fila.habilidad)) throw new Error("Habilidad no válida.");
  return fila;
}

async function estadoTarea(db: Db, fila: FilaTareaPropia): Promise<PreguntaTarea> {
  const { rows } = await db.query(
    `select count(*)::int as resueltos, count(*) filter (where correcta)::int as aciertos
       from respuesta
      where tarea_id = $1`,
    [fila.id],
  );
  const resueltos = rows[0].resueltos as number;
  const aciertos = rows[0].aciertos as number;
  const nombre = SKILLS[fila.habilidad].nombre;
  if (resueltos >= fila.total) {
    return { terminada: true, tareaId: fila.id, skill: fila.habilidad, nombre, total: fila.total, aciertos };
  }
  const item = crearItem(fila.habilidad, (Number(fila.semilla) + resueltos * 7919) >>> 0);
  return {
    terminada: false,
    tareaId: fila.id,
    skill: fila.habilidad,
    nombre,
    orden: resueltos + 1,
    total: fila.total,
    texto: item.texto,
  };
}

export async function preguntaDeTarea(db: Db, u: Usuario | null, tareaId: string): Promise<PreguntaTarea> {
  const fila = await cargarTareaEstudiante(db, u, tareaId);
  return estadoTarea(db, fila);
}

export async function responderTarea(
  db: Db,
  u: Usuario | null,
  tareaId: string,
  orden: number,
  entrada: string,
): Promise<ResultadoRespuesta> {
  const fila = await cargarTareaEstudiante(db, u, tareaId);
  if (!Number.isInteger(orden) || orden < 1 || orden > fila.total) {
    throw new Error(orden > fila.total ? "Esta práctica ya terminó." : "Número de ejercicio no válido.");
  }
  const valor = leer(entrada);
  if (valor === null) {
    throw new Error("Escribe un número, por ejemplo 7, -3 o 3/4.");
  }

  const contRes = await db.query(`select count(*)::int as n from respuesta where tarea_id = $1`, [fila.id]);
  const actuales = contRes.rows[0].n as number;
  if (orden > actuales + 1) {
    throw new Error("Número de ejercicio no válido.");
  }

  let recienTerminada = false;
  if (orden > actuales) {
    const item = crearItem(fila.habilidad, (Number(fila.semilla) + (orden - 1) * 7919) >>> 0);
    const correcta = igual(valor, item.respuesta);
    const errMatch = item.errores.find(([v]) => igual(v, valor));
    const ins = await db.query(
      `insert into respuesta (tarea_id, orden, enunciado, dada, esperada, correcta, causa)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (tarea_id, orden) do nothing
       returning id`,
      [
        fila.id,
        orden,
        item.texto,
        String(entrada).trim(),
        textoFrac(item.respuesta),
        correcta,
        errMatch ? errMatch[1] : null,
      ],
    );
    recienTerminada = ins.rowCount === 1 && orden === fila.total;
  }

  if (recienTerminada) {
    await asignarSiguienteAutomatica(db, fila.estudiante_id);
  }

  const respRes = await db.query(
    `select orden, enunciado, dada, esperada, correcta, causa
       from respuesta
      where tarea_id = $1 and orden = $2`,
    [fila.id, orden],
  );
  const r = respRes.rows[0] as {
    orden: number;
    enunciado: string;
    dada: string;
    esperada: string;
    correcta: boolean;
    causa: string | null;
  };
  const siguiente = await estadoTarea(db, fila);
  const acRes = await db.query(
    `select count(*) filter (where correcta)::int as aciertos, count(*)::int as total_resp
       from respuesta where tarea_id = $1`,
    [fila.id],
  );
  const item = crearItem(fila.habilidad, (Number(fila.semilla) + (orden - 1) * 7919) >>> 0);
  return {
    orden: r.orden,
    total: fila.total,
    texto: r.enunciado,
    dada: r.dada,
    esperada: r.esperada,
    correcta: r.correcta,
    causa: r.causa,
    explicacion: explicacionParaEstudiante(fila.habilidad),
    apoyo: r.correcta ? null : construirApoyo(fila.habilidad, item.datos, { cortar: true, revelar: true }),
    terminada: (acRes.rows[0].total_resp as number) >= fila.total,
    aciertos: acRes.rows[0].aciertos as number,
    siguiente,
  };
}
