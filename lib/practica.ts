// Prácticas por estudiante: asignación por el docente, preguntas y calificación en servidor.
import { randomInt } from "node:crypto";
import { construirApoyo, type ApoyoVisual } from "./apoyos.ts";
import { estadoDeTema, logrosDe, META_DIARIA, nivelDe, XP, type EstadoTema, type Hecha, type Logro } from "./juego.ts";
import { formatoDe, type Formato } from "./formatos.ts";
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { explicacionParaEstudiante } from "./explicaciones.ts";
import { crearItem, igual, instruccionDe, leer, GRADO_DE, mostrar, resumen, SKILLS, type EstadoDiagnostico, type SkillId } from "./motor.ts";
import { armarMapa, avanceDeNivel, baseDe, dominioDe, nivelesLiberados, siguientePaso, temasDelCurso, type Dominio, type Mapa } from "./grafo.ts";
import { etapaDe as etapaMetodo } from "./metodologia.ts";
import { ayudar, explicar, iaActiva } from "./ia.ts";
import { AYUDAS, type Ayuda } from "./reglas.ts";
import { pistaDeError, solucionPasoAPaso } from "./pistas.ts";
import { anotar } from "./privacidad.ts";
import { calcularRacha, diaEnColombia } from "./racha.ts";
import { puede, esExplorador, etapaDe, puedeEmpezar, sqlAutorizado, type Plan } from "./reglas.ts";

export type RefuerzoFallo = {
  enunciado: string;
  dada: string;
  esperada: string;
  correcta: boolean;
  causa: string | null;
};

export type FalloTarea = {
  orden: number;
  enunciado: string;
  dada: string;
  esperada: string;
  causa: string | null;
  refuerzo: RefuerzoFallo | null;
};

export type ResumenTarea = {
  id: string;
  habilidad: SkillId;
  nombre: string;
  total: number;
  resueltos: number;
  aciertos: number;
  automatica: boolean;
  pendiente: boolean;
  iniciada: boolean;
  creada_en: Date;
  fallos: FalloTarea[];
};

export type PreguntaTarea =
  | { terminada: true; tareaId: string; skill: SkillId; nombre: string; total: number; aciertos: number }
  | {
      terminada: false;
      tareaId: string;
      skill: SkillId;
      nombre: string;
      orden: number;
      total: number;
      texto: string;
      esRefuerzo?: boolean;
      intento?: number;
      formato: Formato;
    };

export type ResultadoRespuesta = {
  fase: "acierto" | "pista" | "solucion" | "refuerzo";
  orden: number;
  total: number;
  texto: string;
  dada: string;
  esperada: string | null;
  correcta: boolean;
  causa: string | null;
  pista: string | null;
  pasos: string[];
  explicacion: string;
  apoyo: ApoyoVisual | null;
  terminada: boolean;
  aciertos: number;
  estrellasTotales: number;
  racha: number;
  siguiente: PreguntaTarea;
};

const esSkill = (s: string): s is SkillId => Object.hasOwn(SKILLS, s);

async function puedeVerEstudiante(db: Db, u: Usuario | null, estudianteId: string) {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ver_estudiantes")) throw new SinPermiso();
  const veTodos = u.roles.includes("direccion") || u.roles.includes("coordinacion");
  const { rows } = await db.query(
    `select id, plan, ${sqlAutorizado()}, pago_vigente(id) as pagado_en, docente_id
       from estudiante
      where id = $1 ${veTodos ? "" : "and (docente_id = $2 or acudiente_id = $2 or cuenta_id = $2)"}`,
    veTodos ? [estudianteId] : [estudianteId, u.id],
  );
  if (!rows[0]) throw new SinPermiso();
  return rows[0] as { id: string; autorizado_en: Date | null; pagado_en: Date | null; docente_id: string | null; plan: Plan };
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
    `select id, plan, ${sqlAutorizado()}, pago_vigente(id) as pagado_en, docente_id
       from estudiante
      where id = $1 and docente_id = $2`,
    [estudianteId, u.id],
  );
  const est = rows[0] as { id: string; autorizado_en: Date | null; pagado_en: Date | null; docente_id: string | null; plan: Plan } | undefined;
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
        and (
          (select count(*) from respuesta r where r.tarea_id = t.id) < t.total
          or exists (select 1 from intento_practica ip where ip.tarea_id = t.id)
        )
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
  con_intento: boolean;
  autorizado_en: Date | null;
  pagado_en: Date | null;
  docente_id: string | null;
  plan: Plan;
};

async function cargarTareaDocente(db: Db, u: Usuario | null, tareaId: string): Promise<FilaTareaDocente> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ensenar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select t.id, t.habilidad, t.total,
            (select count(*)::int from respuesta r where r.tarea_id = t.id) as resueltos,
            exists (select 1 from intento_practica ip where ip.tarea_id = t.id) as con_intento,
            ${sqlAutorizado("e.")}, pago_vigente(e.id) as pagado_en, e.docente_id, e.plan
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
  if (fila.resueltos >= fila.total && !fila.con_intento) throw new Error("No se puede cambiar una práctica que ya terminó.");
  if (fila.resueltos > 0 || fila.con_intento) throw new Error("No se puede cambiar una práctica que ya empezó.");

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
  if (fila.resueltos >= fila.total && !fila.con_intento) throw new Error("No se puede quitar una práctica que ya terminó.");
  if (fila.resueltos > 0 || fila.con_intento) throw new Error("No se puede quitar una práctica que ya tiene respuestas.");

  const del = await db.query(
    `delete from tarea where id = $1
      and not exists (select 1 from respuesta where tarea_id = $1)
      and not exists (select 1 from intento_practica where tarea_id = $1)`,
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
            count(r.id) filter (where r.correcta or r.refuerzo_correcta is true)::int as aciertos,
            exists (select 1 from intento_practica ip where ip.tarea_id = t.id) as con_intento,
            exists (select 1 from intento_practica ip where ip.tarea_id = t.id and ip.refuerzo_pendiente) as refuerzo_pendiente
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
      `select tarea_id, orden, enunciado, dada, esperada, causa,
              refuerzo_enunciado, refuerzo_dada, refuerzo_esperada, refuerzo_correcta, refuerzo_causa
         from respuesta
        where tarea_id = any($1) and correcta = false
        order by orden asc`,
      [ids],
    );
    for (const f of fRes.rows) {
      const lista = fallosPorTarea.get(f.tarea_id as string) ?? [];
      const conRef = f.refuerzo_correcta !== null && f.refuerzo_correcta !== undefined;
      lista.push({
        orden: f.orden as number,
        enunciado: f.enunciado as string,
        dada: f.dada as string,
        esperada: f.esperada as string,
        causa: (f.causa as string | null) ?? null,
        refuerzo: conRef
          ? {
              enunciado: f.refuerzo_enunciado as string,
              dada: f.refuerzo_dada as string,
              esperada: f.refuerzo_esperada as string,
              correcta: Boolean(f.refuerzo_correcta),
              causa: (f.refuerzo_causa as string | null) ?? null,
            }
          : null,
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
      pendiente: (row.resueltos as number) < (row.total as number) || Boolean(row.refuerzo_pendiente),
      iniciada: (row.resueltos as number) > 0 || Boolean(row.con_intento),
      creada_en: row.creada_en as Date,
      fallos: fallosPorTarea.get(row.id as string) ?? [],
    };
  });
}

async function contarEstrellas(db: Db, estudianteId: string): Promise<number> {
  const { rows } = await db.query(
    `select count(*) filter (where r.correcta or r.refuerzo_correcta is true)::int as n
       from respuesta r
       join tarea t on t.id = r.tarea_id
      where t.estudiante_id = $1`,
    [estudianteId],
  );
  return (rows[0]?.n as number) ?? 0;
}

async function calcularRachaEst(db: Db, estudianteId: string): Promise<number> {
  const { rows } = await db.query(
    `select distinct to_char(r.respondida_en at time zone 'America/Bogota', 'YYYY-MM-DD') as dia
       from respuesta r
       join tarea t on t.id = r.tarea_id
      where t.estudiante_id = $1
      order by dia desc`,
    [estudianteId],
  );
  return calcularRacha(rows.map((x) => x.dia as string), diaEnColombia());
}

async function progresoInterno(db: Db, estudianteId: string): Promise<{ estrellas: number; racha: number }> {
  const estrellas = await contarEstrellas(db, estudianteId);
  const racha = await calcularRachaEst(db, estudianteId);
  return { estrellas, racha };
}

export async function estrellasDe(db: Db, u: Usuario | null, estudianteId: string): Promise<number> {
  await puedeVerEstudiante(db, u, estudianteId);
  return contarEstrellas(db, estudianteId);
}

export async function rachaDe(db: Db, u: Usuario | null, estudianteId: string): Promise<number> {
  await puedeVerEstudiante(db, u, estudianteId);
  return calcularRachaEst(db, estudianteId);
}

export async function progresoPropio(db: Db, u: Usuario | null): Promise<{ estrellas: number; racha: number }> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "practicar")) return { estrellas: 0, racha: 0 };
  const { rows } = await db.query(`select id from estudiante where cuenta_id = $1`, [u.id]);
  if (!rows[0]) return { estrellas: 0, racha: 0 };
  return progresoInterno(db, rows[0].id as string);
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
  plan: Plan;
};

async function cargarTareaEstudiante(db: Db, u: Usuario | null, tareaId: string): Promise<FilaTareaPropia> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "practicar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select t.id, t.estudiante_id, t.habilidad, t.total, t.semilla,
            ${sqlAutorizado("e.")}, pago_vigente(e.id) as pagado_en, e.docente_id, e.plan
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

function itemRefuerzoDe(skill: SkillId, semilla: number, orden: number) {
  const base = crearItem(skill, (semilla + (orden - 1) * 7919) >>> 0);
  for (let k = 0; k < 3; k++) {
    const it = crearItem(skill, (semilla + orden * 104729 + k * 997) >>> 0);
    if (it.texto !== base.texto) return it;
  }
  return crearItem(skill, (semilla + orden * 104729) >>> 0);
}

async function aciertosDe(db: Db, tareaId: string): Promise<{ aciertos: number; total_resp: number }> {
  const { rows } = await db.query(
    `select count(*) filter (where correcta or refuerzo_correcta is true)::int as aciertos,
            count(*)::int as total_resp
       from respuesta where tarea_id = $1`,
    [tareaId],
  );
  return {
    aciertos: (rows[0]?.aciertos as number) ?? 0,
    total_resp: (rows[0]?.total_resp as number) ?? 0,
  };
}

async function estadoTarea(db: Db, fila: FilaTareaPropia): Promise<PreguntaTarea> {
  const { aciertos, total_resp: resueltos } = await aciertosDe(db, fila.id);
  const intRes = await db.query(
    `select orden, fallos, refuerzo_pendiente
       from intento_practica
      where tarea_id = $1
      order by orden asc
      limit 1`,
    [fila.id],
  );
  const intento = intRes.rows[0] as { orden: number; fallos: number; refuerzo_pendiente: boolean } | undefined;
  const nombre = SKILLS[fila.habilidad].nombre;

  if (intento?.refuerzo_pendiente) {
    const itRef = itemRefuerzoDe(fila.habilidad, Number(fila.semilla), intento.orden);
    return {
      terminada: false,
      tareaId: fila.id,
      skill: fila.habilidad,
      nombre,
      orden: intento.orden,
      total: fila.total,
      texto: itRef.texto,
      esRefuerzo: true,
      intento: 1,
      formato: formatoDe(itRef, intento.orden, true),
    };
  }

  if (resueltos >= fila.total) {
    return { terminada: true, tareaId: fila.id, skill: fila.habilidad, nombre, total: fila.total, aciertos };
  }

  const orden = resueltos + 1;
  const item = crearItem(fila.habilidad, (Number(fila.semilla) + (orden - 1) * 7919) >>> 0);
  return {
    terminada: false,
    tareaId: fila.id,
    skill: fila.habilidad,
    nombre,
    orden,
    total: fila.total,
    texto: item.texto,
    formato: formatoDe(item, orden),
    esRefuerzo: false,
    intento: intento && intento.orden === orden ? intento.fallos + 1 : 1,
  };
}

export async function preguntaDeTarea(db: Db, u: Usuario | null, tareaId: string): Promise<PreguntaTarea> {
  const fila = await cargarTareaEstudiante(db, u, tareaId);
  return estadoTarea(db, fila);
}

type FilaRespuesta = {
  orden: number;
  enunciado: string;
  dada: string;
  esperada: string;
  correcta: boolean;
  causa: string | null;
  refuerzo_enunciado: string | null;
  refuerzo_dada: string | null;
  refuerzo_esperada: string | null;
  refuerzo_correcta: boolean | null;
  refuerzo_causa: string | null;
};

async function leerRespuestaOrden(db: Db, tareaId: string, orden: number): Promise<FilaRespuesta | undefined> {
  const { rows } = await db.query(
    `select orden, enunciado, dada, esperada, correcta, causa,
            refuerzo_enunciado, refuerzo_dada, refuerzo_esperada, refuerzo_correcta, refuerzo_causa
       from respuesta
      where tarea_id = $1 and orden = $2`,
    [tareaId, orden],
  );
  return rows[0] as FilaRespuesta | undefined;
}

async function resultadoYaFinalizado(
  db: Db,
  fila: FilaTareaPropia,
  r: FilaRespuesta,
): Promise<ResultadoRespuesta> {
  const siguiente = await estadoTarea(db, fila);
  const { aciertos } = await aciertosDe(db, fila.id);
  const prog = await progresoInterno(db, fila.estudiante_id);
  if (r.refuerzo_correcta !== null && r.refuerzo_correcta !== undefined) {
    const itRef = itemRefuerzoDe(fila.habilidad, Number(fila.semilla), r.orden);
    return {
      fase: "refuerzo",
      orden: r.orden,
      total: fila.total,
      texto: r.refuerzo_enunciado ?? itRef.texto,
      dada: r.refuerzo_dada ?? "",
      esperada: r.refuerzo_correcta ? null : (r.refuerzo_esperada ?? mostrar(fila.habilidad, itRef.respuesta)),
      correcta: r.refuerzo_correcta,
      causa: r.refuerzo_causa,
      pista: null,
      pasos: r.refuerzo_correcta ? [] : solucionPasoAPaso(fila.habilidad, itRef.datos, itRef.respuesta),
      explicacion: explicacionParaEstudiante(fila.habilidad),
      apoyo: null,
      terminada: siguiente.terminada,
      aciertos,
      estrellasTotales: prog.estrellas,
      racha: prog.racha,
      siguiente,
    };
  }
  const item = crearItem(fila.habilidad, (Number(fila.semilla) + (r.orden - 1) * 7919) >>> 0);
  return {
    fase: r.correcta ? "acierto" : "solucion",
    orden: r.orden,
    total: fila.total,
    texto: r.enunciado,
    dada: r.dada,
    esperada: r.esperada,
    correcta: r.correcta,
    causa: r.causa,
    pista: null,
    pasos: r.correcta ? [] : solucionPasoAPaso(fila.habilidad, item.datos, item.respuesta),
    explicacion: explicacionParaEstudiante(fila.habilidad),
    apoyo: r.correcta ? null : construirApoyo(fila.habilidad, item.datos, { cortar: true, revelar: true }),
    terminada: siguiente.terminada,
    aciertos,
    estrellasTotales: prog.estrellas,
    racha: prog.racha,
    siguiente,
  };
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

  const respExistente = await leerRespuestaOrden(db, fila.id, orden);
  const intRes = await db.query(
    `select fallos, refuerzo_pendiente
       from intento_practica
      where tarea_id = $1 and orden = $2`,
    [fila.id, orden],
  );
  const intento = intRes.rows[0] as { fallos: number; refuerzo_pendiente: boolean } | undefined;

  if (respExistente && intento?.refuerzo_pendiente) {
    const itRef = itemRefuerzoDe(fila.habilidad, Number(fila.semilla), orden);
    const correcta = igual(valor, itRef.respuesta);
    const errMatch = itRef.errores.find(([v]) => igual(v, valor));
    const upd = await db.query(
      `update respuesta
          set refuerzo_enunciado = $3,
              refuerzo_dada = $4,
              refuerzo_esperada = $5,
              refuerzo_correcta = $6,
              refuerzo_causa = $7
        where tarea_id = $1 and orden = $2 and refuerzo_correcta is null
        returning id`,
      [
        fila.id,
        orden,
        itRef.texto,
        String(entrada).trim(),
        mostrar(fila.habilidad, itRef.respuesta),
        correcta,
        errMatch ? errMatch[1] : null,
      ],
    );
    await db.query(`delete from intento_practica where tarea_id = $1 and orden = $2`, [fila.id, orden]);
    if (upd.rowCount === 1 && orden === fila.total) {
      await asignarSiguienteAutomatica(db, fila.estudiante_id);
    }
    const rFinal = (await leerRespuestaOrden(db, fila.id, orden)) ?? respExistente;
    return resultadoYaFinalizado(db, fila, rFinal);
  }

  if (respExistente) {
    return resultadoYaFinalizado(db, fila, respExistente);
  }

  const { total_resp: actuales } = await aciertosDe(db, fila.id);
  if (orden !== actuales + 1) {
    const concurrente = await leerRespuestaOrden(db, fila.id, orden);
    if (concurrente) return resultadoYaFinalizado(db, fila, concurrente);
    throw new Error("Número de ejercicio no válido.");
  }

  const item = crearItem(fila.habilidad, (Number(fila.semilla) + (orden - 1) * 7919) >>> 0);
  const correcta = igual(valor, item.respuesta);
  const fallosPrevios = intento?.fallos ?? 0;

  if (correcta) {
    const ins = await db.query(
      `insert into respuesta (tarea_id, orden, enunciado, dada, esperada, correcta, causa, intentos, con_ayuda)
       values ($1, $2, $3, $4, $5, true, null, $6, $7)
       on conflict (tarea_id, orden) do nothing
       returning id`,
      [fila.id, orden, item.texto, String(entrada).trim(), mostrar(fila.habilidad, item.respuesta), fallosPrevios + 1, fallosPrevios > 0],
    );
    await db.query(`delete from intento_practica where tarea_id = $1 and orden = $2`, [fila.id, orden]);
    if (ins.rowCount === 1 && orden === fila.total) {
      await asignarSiguienteAutomatica(db, fila.estudiante_id);
    }
    const rFinal = await leerRespuestaOrden(db, fila.id, orden);
    if (rFinal) return resultadoYaFinalizado(db, fila, rFinal);
  }

  const errMatch = item.errores.find(([v]) => igual(v, valor));
  const causa = errMatch ? errMatch[1] : null;
  const dada = String(entrada).trim();

  if (fallosPrevios === 0) {
    await db.query(
      `insert into intento_practica (tarea_id, orden, fallos, ultimo_error, ultima_dada, refuerzo_pendiente)
       select $1, $2, 1, $3, $4, false
        where not exists (select 1 from respuesta where tarea_id = $1 and orden = $2)
       on conflict (tarea_id, orden) do nothing`,
      [fila.id, orden, causa, dada],
    );
    const concurrente = await leerRespuestaOrden(db, fila.id, orden);
    if (concurrente) return resultadoYaFinalizado(db, fila, concurrente);

    const siguiente = await estadoTarea(db, fila);
    const { aciertos } = await aciertosDe(db, fila.id);
    const prog = await progresoInterno(db, fila.estudiante_id);
    return {
      fase: "pista",
      orden,
      total: fila.total,
      texto: item.texto,
      dada,
      esperada: null,
      correcta: false,
      causa,
      pista: pistaDeError(fila.habilidad, item.datos, causa),
      pasos: [],
      explicacion: explicacionParaEstudiante(fila.habilidad),
      apoyo: construirApoyo(fila.habilidad, item.datos, { cortar: true, revelar: false }),
      terminada: false,
      aciertos,
      estrellasTotales: prog.estrellas,
      racha: prog.racha,
      siguiente,
    };
  }

  await db.query(
    `insert into respuesta (tarea_id, orden, enunciado, dada, esperada, correcta, causa, intentos, con_ayuda)
     values ($1, $2, $3, $4, $5, false, $6, 2, true)
     on conflict (tarea_id, orden) do nothing`,
    [fila.id, orden, item.texto, dada, mostrar(fila.habilidad, item.respuesta), causa],
  );
  await db.query(
    `update intento_practica
        set fallos = 2, ultimo_error = $3, ultima_dada = $4, refuerzo_pendiente = true, actualizado_en = now()
      where tarea_id = $1 and orden = $2`,
    [fila.id, orden, causa, dada],
  );

  const siguiente = await estadoTarea(db, fila);
  const { aciertos } = await aciertosDe(db, fila.id);
  const prog = await progresoInterno(db, fila.estudiante_id);
  return {
    fase: "solucion",
    orden,
    total: fila.total,
    texto: item.texto,
    dada,
    esperada: mostrar(fila.habilidad, item.respuesta),
    correcta: false,
    causa,
    pista: null,
    pasos: solucionPasoAPaso(fila.habilidad, item.datos, item.respuesta),
    explicacion: explicacionParaEstudiante(fila.habilidad),
    apoyo: construirApoyo(fila.habilidad, item.datos, { cortar: true, revelar: true }),
    terminada: false,
    aciertos,
    estrellasTotales: prog.estrellas,
    racha: prog.racha,
    siguiente,
  };
}

// Antes de los retos: un ejemplo para descubrir y un juego de parejas. Solo al empezar una práctica.
export type Calentamiento = {
  ejemplo: { texto: string; pasos: string[]; apoyo: ApoyoVisual | null; explicacion: string };
  parejas: { reto: string; resultado: string }[];
};

export async function calentamientoDeTarea(db: Db, u: Usuario | null, tareaId: string): Promise<Calentamiento | null> {
  const fila = await cargarTareaEstudiante(db, u, tareaId);
  const empezada = await db.query(
    `select exists (select 1 from respuesta where tarea_id = $1) or exists (select 1 from intento_practica where tarea_id = $1) as si`,
    [fila.id],
  );
  if (empezada.rows[0].si) return null;
  const semilla = Number(fila.semilla);
  // Nada del calentamiento repite un enunciado que después se califica
  const vedados = new Set<string>();
  for (let orden = 1; orden <= fila.total; orden++) {
    vedados.add(crearItem(fila.habilidad, (semilla + (orden - 1) * 7919) >>> 0).texto);
    vedados.add(itemRefuerzoDe(fila.habilidad, semilla, orden).texto);
  }
  const otros: ReturnType<typeof crearItem>[] = [];
  const resultados = new Set<string>();
  for (let k = 1; k <= 60 && otros.length < 5; k++) {
    const item = crearItem(fila.habilidad, (semilla + 31337 * k) >>> 0);
    const resultado = mostrar(fila.habilidad, item.respuesta);
    if (vedados.has(item.texto) || resultados.has(resultado)) continue;
    vedados.add(item.texto);
    resultados.add(resultado);
    otros.push(item);
  }
  const [ejemplo, ...resto] = otros;
  if (!ejemplo) return null;
  const cortos = resto.filter((i) => i.texto.replace("Completa: ", "").length <= 22);
  return {
    ejemplo: {
      texto: ejemplo.texto,
      pasos: solucionPasoAPaso(fila.habilidad, ejemplo.datos, ejemplo.respuesta),
      apoyo: construirApoyo(fila.habilidad, ejemplo.datos, { cortar: true, revelar: true }),
      explicacion: explicacionParaEstudiante(fila.habilidad),
    },
    parejas: cortos.length >= 3 ? cortos.map((i) => ({ reto: i.texto.replace("Completa: ", ""), resultado: mostrar(fila.habilidad, i.respuesta) })) : [],
  };
}

export type Tema = { skill: SkillId; nombre: string; grado: number; estado: EstadoTema; porReforzar: boolean };
export type Juego = {
  estrellas: number;
  racha: number;
  xp: number;
  nivel: number;
  enNivel: number;
  delNivel: number;
  hoy: number;
  meta: number;
  logros: Logro[];
  temas: Tema[];
};

// Su grado, el anterior y lo que el diagnóstico marcó como pendiente
async function temasPosibles(db: Db, estudianteId: string): Promise<{ grado: number; skills: SkillId[]; refuerzo: Set<SkillId> }> {
  const est = (await db.query(`select grado from estudiante where id = $1`, [estudianteId])).rows[0];
  const grado = (est?.grado as number) ?? 1;
  const diag = (await db.query(
    `select estado from diagnostico where estudiante_id = $1 and terminado_en is not null order by terminado_en desc limit 1`,
    [estudianteId],
  )).rows[0] as { estado: EstadoDiagnostico } | undefined;
  const r = diag ? resumen(diag.estado) : null;
  const refuerzo = new Set<SkillId>(r ? [...r.empezar, ...r.vacios] : []);
  const skills = (Object.keys(SKILLS) as SkillId[])
    .filter((s) => (GRADO_DE[s] <= grado && GRADO_DE[s] >= grado - 1) || refuerzo.has(s))
    .sort((a, b) => GRADO_DE[a] - GRADO_DE[b]);
  return { grado, skills, refuerzo };
}

export async function juegoDe(db: Db, u: Usuario | null, estudianteId: string): Promise<Juego> {
  await puedeVerEstudiante(db, u, estudianteId);
  const { rows } = await db.query(
    `select t.habilidad, t.total,
            count(r.id)::int as resueltos,
            count(r.id) filter (where r.correcta or r.refuerzo_correcta is true)::int as aciertos,
            count(r.id) filter (where r.correcta)::int as primeras,
            count(r.id) filter (where r.refuerzo_correcta is true)::int as levantadas,
            count(r.id) filter (where (r.respondida_en at time zone 'America/Bogota')::date = (now() at time zone 'America/Bogota')::date)::int as hoy,
            to_char(max(r.respondida_en) at time zone 'America/Bogota', 'YYYY-MM-DD') as dia
       from tarea t
       left join respuesta r on r.tarea_id = t.id
      where t.estudiante_id = $1
      group by t.id`,
    [estudianteId],
  );
  const hechas = rows as (Hecha & { hoy: number })[];
  const { grado, skills, refuerzo } = await temasPosibles(db, estudianteId);
  const temas = skills.map((skill) => ({
    skill,
    nombre: SKILLS[skill].nombre,
    grado: GRADO_DE[skill],
    estado: estadoDeTema(hechas.filter((h) => h.habilidad === skill)),
    porReforzar: refuerzo.has(skill),
  }));
  const xp = hechas.reduce(
    (s, h) => s + h.aciertos * XP.resuelto + (h.resueltos - h.aciertos) * XP.intentado + (h.resueltos >= h.total ? XP.practica : 0),
    0,
  );
  const racha = await calcularRachaEst(db, estudianteId);
  const porTema = new Set(hechas.map((h) => h.habilidad));
  const dominados = [...porTema].filter((s) => estadoDeTema(hechas.filter((h) => h.habilidad === s)) === "dominado").length;
  return {
    estrellas: hechas.reduce((s, h) => s + h.aciertos, 0),
    racha,
    xp,
    ...nivelDe(xp),
    hoy: hechas.reduce((s, h) => s + h.hoy, 0),
    meta: META_DIARIA[etapaDe(grado)],
    logros: logrosDe(hechas, racha, dominados),
    temas,
  };
}

// Solo el propio estudiante, con todo en regla, y un tema de los suyos o de la base de uno de los suyos
async function practicante(db: Db, u: Usuario | null, skill: string): Promise<{ id: string; grado: number; skill: SkillId; ia: boolean }> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "practicar")) throw new SinPermiso();
  const est = (await db.query(
    `select e.id, e.grado, e.ia_autorizada, ${sqlAutorizado("e.")}, pago_vigente(e.id) as pagado_en, e.docente_id, e.plan from estudiante e where e.cuenta_id = $1`,
    [u.id],
  )).rows[0];
  if (!est || !puedeEmpezar(est)) throw new SinPermiso();
  if (!esSkill(skill)) throw new SinPermiso();
  // Con docente el pensum está abierto. En el plan Explorador se practica lo que la competencia ha liberado, el curso propio,
  // la base de ese curso y lo que el diagnóstico marcó para reforzar.
  if (esExplorador(est.plan)) {
    const { liberados } = nivelesLiberados((await mapaSinRol(db, est.id)).mapa, GRADO_DE, est.grado);
    const g = GRADO_DE[skill];
    const { refuerzo } = await temasPosibles(db, est.id);
    const base = temasDelCurso(est.grado, GRADO_DE).some((s) => baseDe(s).includes(skill));
    if (!(liberados.includes(g) || g === est.grado || base || refuerzo.has(skill))) throw new SinPermiso();
  }
  return { id: est.id, grado: est.grado, skill, ia: est.ia_autorizada };
}

// Hay IA para este estudiante solo si está configurada y su acudiente dijo que sí
export async function iaPara(db: Db, cuentaId: string): Promise<boolean> {
  if (!iaActiva()) return false;
  const { rows } = await db.query(`select ia_autorizada from estudiante where cuenta_id = $1`, [cuentaId]);
  return rows[0]?.ia_autorizada === true;
}

// El estudiante elige un tema del mapa. Si ya tiene una práctica abierta de ese tema, sigue en ella.
export async function practicarTema(db: Db, u: Usuario | null, tema: string): Promise<string> {
  const est = await practicante(db, u, tema);
  const skill = est.skill;
  const abierta = (await db.query(
    `select t.id from tarea t
      where t.estudiante_id = $1 and t.habilidad = $2
        and ((select count(*) from respuesta r where r.tarea_id = t.id) < t.total
             or exists (select 1 from intento_practica ip where ip.tarea_id = t.id and ip.refuerzo_pendiente))
      order by t.creada_en desc limit 1`,
    [est.id, skill],
  )).rows[0];
  if (abierta) return abierta.id as string;
  const nueva = await db.query(
    `insert into tarea (estudiante_id, habilidad, total, semilla, creada_por, automatica)
     values ($1, $2, $3, $4, null, true) returning id`,
    [est.id, skill, etapaMetodo(est.grado).retosPorPractica, randomInt(1, 2 ** 31)],
  );
  return nueva.rows[0].id as string;
}

// Qué sabe y qué no, según el grafo. Es para el estudiante y la escuela: la familia no ve los errores.
export async function mapaDe(db: Db, u: Usuario | null, estudianteId: string): Promise<{ mapa: Mapa; grado: number }> {
  await puedeVerEstudiante(db, u, estudianteId);
  if (!u!.roles.some((r) => r !== "acudiente")) throw new SinPermiso();
  return mapaSinRol(db, estudianteId);
}

async function mapaSinRol(db: Db, estudianteId: string): Promise<{ mapa: Mapa; grado: number }> {
  const grado = (await db.query(`select grado from estudiante where id = $1`, [estudianteId])).rows[0].grado as number;
  const diag = (await db.query(
    `select estado from diagnostico where estudiante_id = $1 order by (terminado_en is not null) desc, terminado_en desc, iniciado_en desc limit 1`,
    [estudianteId],
  )).rows[0] as { estado: EstadoDiagnostico } | undefined;
  const { rows } = await db.query(
    `select t.habilidad, t.total, count(r.id) filter (where r.correcta or r.refuerzo_correcta is true)::int as aciertos
       from tarea t
       join respuesta r on r.tarea_id = t.id
      where t.estudiante_id = $1
      group by t.id
     having count(r.id) >= t.total
      order by max(r.respondida_en)`,
    [estudianteId],
  );
  return { mapa: armarMapa(diag?.estado.estados ?? {}, rows), grado };
}

export type Escalon = { skill: SkillId; nombre: string; grado: number; dominio: Dominio };
export type Ruta = { meta: Escalon; paso: SkillId; faltan: Escalon[]; sabidos: Escalon[]; grado: number };

// "No entiendo este tema": qué le falta de la base y por dónde empezar
export async function rutaDe(db: Db, u: Usuario | null, tema: string): Promise<Ruta> {
  const est = await practicante(db, u, tema);
  const { mapa } = await mapaDe(db, u, est.id);
  const escalon = (s: SkillId): Escalon => ({ skill: s, nombre: SKILLS[s].nombre, grado: GRADO_DE[s], dominio: dominioDe(mapa, s) });
  const base = baseDe(est.skill).map(escalon);
  return {
    meta: escalon(est.skill),
    paso: siguientePaso(est.skill, mapa),
    faltan: base.filter((e) => e.dominio !== "si"),
    sabidos: base.filter((e) => e.dominio === "si"),
    grado: est.grado,
  };
}

export const TOPE_IA_DIARIO = 30;
export type RespuestaIA = { explicacion: string; falta: { skill: SkillId; nombre: string } | null } | { aviso: string };

// Cuenta un uso de IA del día; false cuando ya no quedan
async function gastarIA(db: Db, cuentaId: string, detalle: string) {
  const usadas = (await db.query(
    `select count(*)::int as n from auditoria
      where usuario_id = $1 and accion = 'ia'
        and (creado_en at time zone 'America/Bogota')::date = (now() at time zone 'America/Bogota')::date`,
    [cuentaId],
  )).rows[0].n as number;
  if (usadas >= TOPE_IA_DIARIO) return false;
  await anotar(db, cuentaId, "ia", detalle);
  return true;
}

export type PedidoAyuda = Ayuda | "parecido";
export type RespuestaAyuda =
  | { texto: string; ejemplo: { ejercicio: string; pasos: string[] } | null; deIA: boolean }
  | { aviso: string };

// ¿El texto suelta la respuesta? Busca "= 7", "es 7", "respuesta: 7"…
export function diceLaRespuesta(texto: string, respuesta: string) {
  const n = respuesta.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(=|\\bes|\\bson|\\bda|respuesta:?|resultado:?)\\s*${n}(?![\\d/]|[.,]\\d)`, "i").test(texto);
}

// Ayuda dentro del reto actual. El ejercicio y lo que respondió salen del servidor, no de la pantalla.
// "parecido" resuelve otro ejercicio del mismo tema sin IA; también es el respaldo si la IA no responde.
export async function ayudaEnReto(db: Db, u: Usuario | null, tareaId: string, pedido: PedidoAyuda, pedir?: typeof fetch): Promise<RespuestaAyuda> {
  const fila = await cargarTareaEstudiante(db, u, tareaId);
  const p = await estadoTarea(db, fila);
  if (p.terminada || p.esRefuerzo) return { aviso: "Este es para que lo intentes sin ayuda. ¡Tú puedes!" };
  const skill = fila.habilidad;
  const item = crearItem(skill, (Number(fila.semilla) + (p.orden - 1) * 7919) >>> 0);

  if (pedido !== "parecido" && Object.hasOwn(AYUDAS, pedido) && (await iaPara(db, u!.id)) && (await gastarIA(db, u!.id, `ayuda:${skill}`))) {
    const grado = (await db.query(`select grado from estudiante where id = $1`, [fila.estudiante_id])).rows[0].grado as number;
    const fallo = (await db.query(
      `select ultima_dada, ultimo_error from intento_practica where tarea_id = $1 and orden = $2`,
      [fila.id, p.orden],
    )).rows[0];
    const texto = await ayudar(
      {
        grado,
        tema: SKILLS[skill].nombre,
        ejercicio: [instruccionDe(skill, item.texto), item.texto].filter(Boolean).join(" "),
        ayuda: pedido,
        // Solo sale si es un número; cualquier otro texto se queda aquí
        respondio: fallo && leer(fallo.ultima_dada) ? String(fallo.ultima_dada).trim() : null,
        errorProbable: fallo?.ultimo_error ?? null,
      },
      pedir,
    );
    // Si aun así soltó la respuesta, no se muestra
    if (texto && !diceLaRespuesta(texto, mostrar(skill, item.respuesta))) return { texto, ejemplo: null, deIA: true };
  }

  let otro = crearItem(skill, randomInt(1, 2 ** 31));
  for (let i = 0; i < 5 && otro.texto === item.texto; i++) otro = crearItem(skill, randomInt(1, 2 ** 31));
  return {
    texto: "Mira cómo se resuelve uno parecido y después haces el tuyo:",
    ejemplo: {
      ejercicio: [instruccionDe(skill, otro.texto), otro.texto].filter(Boolean).join(" "),
      pasos: solucionPasoAPaso(skill, otro.datos, otro.respuesta),
    },
    deIA: false,
  };
}

// Explicación alternativa con IA. Usa el último ejercicio fallado del tema, o uno nuevo.
export async function explicarConIA(db: Db, u: Usuario | null, tema: string, pedir?: typeof fetch): Promise<RespuestaIA> {
  const est = await practicante(db, u, tema);
  const skill = est.skill;
  if (!iaActiva() || !est.ia) return { aviso: "La explicación con IA no está disponible." };
  if (!(await gastarIA(db, u!.id, `tema:${skill}`))) return { aviso: "Por hoy ya usaste todas las explicaciones. Mañana hay más." };

  const fallo = (await db.query(
    `select t.semilla, r.orden, r.dada from respuesta r join tarea t on t.id = r.tarea_id
      where t.estudiante_id = $1 and t.habilidad = $2 and not r.correcta
      order by r.respondida_en desc limit 1`,
    [est.id, skill],
  )).rows[0];
  const item = crearItem(skill, fallo ? (Number(fallo.semilla) + (fallo.orden - 1) * 7919) >>> 0 : randomInt(1, 2 ** 31));
  const r = await explicar(
    {
      grado: est.grado,
      tema: SKILLS[skill].nombre,
      ejercicio: [instruccionDe(skill, item.texto), item.texto].filter(Boolean).join(" "),
      // Solo sale si es un número; cualquier otro texto se queda aquí
      respondio: fallo && leer(fallo.dada) ? String(fallo.dada).trim() : null,
      correcta: mostrar(skill, item.respuesta),
      pasos: solucionPasoAPaso(skill, item.datos, item.respuesta),
      base: baseDe(skill).map((s) => ({ id: s, nombre: SKILLS[s].nombre })),
    },
    pedir,
  );
  if (!r) return { aviso: "No se pudo traer la explicación. Intenta de nuevo en un rato." };
  const falta = r.falta ? { skill: r.falta as SkillId, nombre: SKILLS[r.falta as SkillId].nombre } : null;
  return { explicacion: r.explicacion, falta };
}


// ---------- Mi curso ----------
export type CursoVista = { gradoPropio: number; grado: number; temas: Tema[]; abiertos: number[] | null };

async function hechasDe(db: Db, estudianteId: string): Promise<Hecha[]> {
  const { rows } = await db.query(
    `select t.habilidad, t.total,
            count(r.id)::int as resueltos,
            count(r.id) filter (where r.correcta or r.refuerzo_correcta is true)::int as aciertos,
            count(r.id) filter (where r.correcta)::int as primeras,
            count(r.id) filter (where r.refuerzo_correcta is true)::int as levantadas,
            0 as hoy,
            to_char(max(r.respondida_en) at time zone 'America/Bogota', 'YYYY-MM-DD') as dia
       from tarea t
       left join respuesta r on r.tarea_id = t.id
      where t.estudiante_id = $1
      group by t.id`,
    [estudianteId],
  );
  return rows as Hecha[];
}

// Los temas de un curso (de 1° a 11°), de lo básico a lo difícil, con el estado de cada uno
export async function cursoDe(db: Db, u: Usuario | null, estudianteId: string, grado?: number): Promise<CursoVista> {
  await puedeVerEstudiante(db, u, estudianteId);
  const { grado: propio, refuerzo } = await temasPosibles(db, estudianteId);
  // Plan Explorador: solo los niveles liberados y el curso propio (null = todo abierto)
  const plan = (await db.query(`select plan from estudiante where id = $1`, [estudianteId])).rows[0].plan as Plan;
  const abiertos = esExplorador(plan) ? [...new Set([...nivelesLiberados((await mapaSinRol(db, estudianteId)).mapa, GRADO_DE, propio).liberados, propio])].sort((a, b) => a - b) : null;
  const pedido = grado && Number.isInteger(grado) && grado >= 1 && grado <= 11 ? grado : propio;
  const g = abiertos && !abiertos.includes(pedido) ? propio : pedido;
  const hechas = await hechasDe(db, estudianteId);
  const temas = temasDelCurso(g, GRADO_DE).map((skill) => ({
    skill,
    nombre: SKILLS[skill].nombre,
    grado: g,
    estado: estadoDeTema(hechas.filter((h) => h.habilidad === skill)),
    porReforzar: refuerzo.has(skill),
  }));
  return { gradoPropio: propio, grado: g, temas, abiertos };
}

// Tras terminar un tema: el siguiente del mismo curso que aún no domina. Primero los que van después y, si no hay, los anteriores.
export function siguienteDelCurso(temas: readonly Tema[], actual: SkillId): Tema | null {
  const i = temas.findIndex((t) => t.skill === actual);
  const orden = i < 0 ? temas : [...temas.slice(i + 1), ...temas.slice(0, i)];
  return orden.find((t) => t.skill !== actual && t.estado !== "dominado" && t.estado !== "logrado") ?? null;
}

export async function siguienteTemaCurso(db: Db, u: Usuario | null, tareaId: string): Promise<{ skill: SkillId; nombre: string } | null> {
  if (!u) throw new SinPermiso();
  const fila = (await db.query(
    `select t.habilidad, t.estudiante_id from tarea t join estudiante e on e.id = t.estudiante_id where t.id = $1 and e.cuenta_id = $2`,
    [tareaId, u.id],
  )).rows[0];
  if (!fila || !esSkill(fila.habilidad)) throw new SinPermiso();
  const curso = await cursoDe(db, u, fila.estudiante_id, GRADO_DE[fila.habilidad as SkillId]);
  const sig = siguienteDelCurso(curso.temas, fila.habilidad as SkillId);
  return sig ? { skill: sig.skill, nombre: sig.nombre } : null;
}


// ---------- Mi camino: de cero, nivel por nivel ----------
export type ParadaCamino = { skill: SkillId; nombre: string; estado: EstadoTema; dominado: boolean; porReforzar: boolean; abierta: boolean; siguiente: boolean };
export type NivelCamino = { grado: number; abierto: boolean; actual: boolean; propio: boolean; dominados: number; total: number; superado: boolean; paradas: ParadaCamino[] };
export type Camino = { explorador: boolean; gradoPropio: number; actual: number; hizoDiagnostico: boolean; dominados: number; total: number; niveles: NivelCamino[] };

// Un nivel es un grado. Se abre el primer nivel que aún no se supera (75 % de dominio) y todos los anteriores.
export async function caminoDe(db: Db, u: Usuario | null, estudianteId: string): Promise<Camino> {
  const { mapa, grado: propio } = await mapaDe(db, u, estudianteId);
  const hechas = await hechasDe(db, estudianteId);
  const refuerzo = (await temasPosibles(db, estudianteId)).refuerzo;
  const hizo = (await db.query(`select 1 from diagnostico where estudiante_id = $1 and terminado_en is not null limit 1`, [estudianteId])).rows.length > 0;
  const { actual } = nivelesLiberados(mapa, GRADO_DE, propio);
  const explorador = esExplorador((await db.query(`select plan from estudiante where id = $1`, [estudianteId])).rows[0].plan as Plan);
  let siguienteMarcado = false;
  const niveles: NivelCamino[] = Array.from({ length: 11 }, (_, i) => i + 1).map((g) => {
    const abierto = !explorador || g <= actual;
    const paradas: ParadaCamino[] = temasDelCurso(g, GRADO_DE).map((skill) => {
      const estado = estadoDeTema(hechas.filter((h) => h.habilidad === skill));
      return { skill, nombre: SKILLS[skill].nombre, estado, dominado: dominioDe(mapa, skill) === "si" || estado === "dominado", porReforzar: refuerzo.has(skill), abierta: abierto, siguiente: false };
    });
    if (g === actual && !siguienteMarcado) {
      const pendiente = paradas.find((p) => p.porReforzar && !p.dominado) ?? paradas.find((p) => !p.dominado);
      if (pendiente) { pendiente.siguiente = true; siguienteMarcado = true; }
    }
    const av = avanceDeNivel(mapa, g, GRADO_DE);
    return { grado: g, abierto, actual: g === actual, propio: g === propio, dominados: paradas.filter((p) => p.dominado).length, total: paradas.length, superado: av.superado, paradas };
  });
  return { explorador, gradoPropio: propio, actual, hizoDiagnostico: hizo, dominados: niveles.reduce((n, v) => n + v.dominados, 0), total: niveles.reduce((n, v) => n + v.total, 0), niveles };
}


// Para la familia: en qué nivel va y cuántos niveles superó. Solo cifras, nunca los errores.
export type AvanceNiveles = { actual: number; superados: number; dominados: number; total: number };
export async function avanceDeNiveles(db: Db, u: Usuario | null, estudianteId: string): Promise<AvanceNiveles> {
  await puedeVerEstudiante(db, u, estudianteId);
  const { mapa } = await mapaSinRol(db, estudianteId);
  const { actual } = nivelesLiberados(mapa, GRADO_DE, 1);
  const niveles = Array.from({ length: 11 }, (_, i) => avanceDeNivel(mapa, i + 1, GRADO_DE));
  return { actual, superados: niveles.filter((n) => n.superado).length, dominados: niveles.reduce((n, v) => n + v.dominados, 0), total: niveles.reduce((n, v) => n + v.total, 0) };
}
