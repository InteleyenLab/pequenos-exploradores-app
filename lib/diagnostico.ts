// Diagnóstico por estudiante. Califica en el servidor y nunca entrega respuestas ni semillas al navegador.
import { randomInt } from "node:crypto";
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { actual, GRADO_DE, iniciar, instruccionDe, leer, resumen, responder, SKILLS, tieneDiagnostico, type EstadoDiagnostico, type ResumenDiagnostico, type SkillId } from "./motor.ts";
import { armarMapa, nivelesLiberados, nivelPorHilo } from "./grafo.ts";
import { asignarSiguienteAutomatica } from "./practica.ts";
import { puede, puedeEmpezar, sqlAutorizado, type Plan } from "./reglas.ts";

export type PreguntaActual =
  | { terminado: true; alias: string; respondidas: number }
  | { terminado: false; alias: string; numero: number; texto: string; instruccion: string | null };

type FilaEstudiante = {
  id: string;
  alias: string;
  grado: number;
  autorizado_en: Date | null;
  pagado_en: Date | null;
  docente_id: string | null;
  plan: Plan;
};

type FilaDiagnostico = {
  id: string;
  estado: EstadoDiagnostico;
  terminado_en: Date | null;
};

async function cargarEstudianteAutorizado(db: Db, u: Usuario | null, estudianteId: string): Promise<FilaEstudiante> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "diagnosticar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select id, alias, grado, plan, ${sqlAutorizado()}, pago_vigente(id) as pagado_en, docente_id
       from estudiante
      where id = $1 and (cuenta_id = $2 or docente_id = $2)`,
    [estudianteId, u.id],
  );
  const est = rows[0] as FilaEstudiante | undefined;
  if (!est || !puedeEmpezar(est)) throw new SinPermiso();
  if (!tieneDiagnostico(est.grado)) throw new Error("No hay diagnóstico para ese grado.");
  return est;
}

function proyectar(alias: string, fila: FilaDiagnostico): PreguntaActual {
  if (fila.terminado_en || fila.estado.terminado) {
    return { terminado: true, alias, respondidas: fila.estado.respuestas.length };
  }
  const item = actual(fila.estado);
  if (!item) {
    return { terminado: true, alias, respondidas: fila.estado.respuestas.length };
  }
  return {
    terminado: false,
    alias,
    numero: fila.estado.respuestas.length + 1,
    texto: item.texto,
    instruccion: instruccionDe(item.skill, item.texto),
  };
}

async function leerUltimoDiagnostico(db: Db, estudianteId: string): Promise<FilaDiagnostico | null> {
  const { rows } = await db.query(
    `select id, estado, terminado_en
       from diagnostico
      where estudiante_id = $1
      order by (terminado_en is null) desc, iniciado_en desc
      limit 1`,
    [estudianteId],
  );
  return (rows[0] as FilaDiagnostico | undefined) ?? null;
}

export async function preguntaActual(db: Db, u: Usuario | null, estudianteId: string): Promise<PreguntaActual> {
  const est = await cargarEstudianteAutorizado(db, u, estudianteId);
  let diag = await leerUltimoDiagnostico(db, est.id);
  if (!diag) {
    const inicial = iniciar(est.grado, randomInt(1, 2 ** 31));
    await db.query(
      `insert into diagnostico (estudiante_id, estado)
       values ($1, $2::jsonb)
       on conflict (estudiante_id) where terminado_en is null do nothing`,
      [est.id, JSON.stringify(inicial)],
    );
    diag = await leerUltimoDiagnostico(db, est.id);
    if (!diag) throw new Error("No se pudo iniciar el diagnóstico.");
  }
  return proyectar(est.alias, diag);
}

export async function responderDiagnostico(
  db: Db,
  u: Usuario | null,
  estudianteId: string,
  numeroPregunta: number,
  entrada: string | null,
): Promise<PreguntaActual> {
  const est = await cargarEstudianteAutorizado(db, u, estudianteId);
  if (!Number.isInteger(numeroPregunta) || numeroPregunta < 1) {
    throw new Error("Número de pregunta no válido.");
  }
  if (entrada !== null && leer(entrada) === null) {
    throw new Error("Escribe un número, por ejemplo 7, -3 o 3/4.");
  }
  const diag = await leerUltimoDiagnostico(db, est.id);
  if (!diag) throw new Error("No hay un diagnóstico iniciado.");
  if (diag.terminado_en || diag.estado.terminado) return proyectar(est.alias, diag);

  const esperada = diag.estado.respuestas.length + 1;
  if (numeroPregunta !== esperada) return proyectar(est.alias, diag);

  const estado: EstadoDiagnostico = structuredClone(diag.estado);
  responder(estado, entrada);
  const res = await db.query(
    `update diagnostico
        set estado = $2::jsonb,
            terminado_en = case when $3 then now() else null end
      where id = $1
        and terminado_en is null
        and jsonb_array_length(estado->'respuestas') = $4`,
    [diag.id, JSON.stringify(estado), estado.terminado, numeroPregunta - 1],
  );
  if (res.rowCount !== 1) {
    const vigente = await leerUltimoDiagnostico(db, est.id);
    if (vigente) return proyectar(est.alias, vigente);
  }
  if (estado.terminado) {
    await asignarSiguienteAutomatica(db, est.id);
  }
  return proyectar(est.alias, {
    id: diag.id,
    estado,
    terminado_en: estado.terminado ? new Date() : null,
  });
}

// Lo que ve el estudiante al terminar: sus puntos fuertes, por dónde reforzar y desde qué nivel arranca.
export type ResultadoEstudiante = {
  alias: string;
  grado: number;
  nivel: number;
  fuertes: string[];
  reforzar: string[];
  hilos: { nombre: string; hasta: number | null; porReforzar: number }[];
};

export async function resultadoDe(db: Db, u: Usuario | null, estudianteId: string): Promise<ResultadoEstudiante | null> {
  const est = await cargarEstudianteAutorizado(db, u, estudianteId);
  const diag = await leerUltimoDiagnostico(db, est.id);
  if (!diag || !(diag.terminado_en || diag.estado.terminado)) return null;
  const r = resumen(diag.estado);
  const mapa = armarMapa(diag.estado.estados, []);
  const nombres = (l: SkillId[], n: number) => [...new Set(l.map((s) => SKILLS[s].nombre))].slice(0, n);
  return {
    alias: est.alias,
    grado: est.grado,
    nivel: nivelesLiberados(mapa, GRADO_DE, est.grado).actual,
    fuertes: nombres([...r.dominados].sort((a, b) => GRADO_DE[b] - GRADO_DE[a]), 4),
    reforzar: nombres(r.empezar, 4),
    hilos: nivelPorHilo(mapa, GRADO_DE).map((h) => ({ nombre: h.nombre, hasta: h.hasta, porReforzar: h.porReforzar.length })),
  };
}

export type Ficha = {
  estudiante: {
    id: string;
    alias: string;
    grado: number;
    plan: Plan;
    clases_mes: number;
    acudiente: string;
    docente: string | null;
    docente_id: string | null;
    autorizado_en: Date | null;
    pagado_en: Date | null;
  };
  puedeEditar: boolean;
  puedeEmpezar: boolean;
  tieneDiagnostico: boolean;
  diagnostico: {
    terminado: boolean;
    semilla: number;
    iniciado_en: Date;
    terminado_en: Date | null;
    resumen: ResumenDiagnostico;
    empezarConGuia: { skill: SkillId; nombre: string; ensenar: string }[];
    fallos: { texto: string; dada: string; esperada: string; causa: string | null }[];
  } | null;
};

export async function fichaDe(db: Db, u: Usuario | null, estudianteId: string): Promise<Ficha> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ver_ficha")) throw new SinPermiso();
  const veTodos = u.roles.includes("direccion") || u.roles.includes("coordinacion");
  const { rows } = await db.query(
    `select e.id, e.alias, e.grado, e.plan, e.clases_mes, e.docente_id, ${sqlAutorizado("e.")}, pago_vigente(e.id) as pagado_en,
            a.name as acudiente, d.name as docente
       from estudiante e
       join "user" a on a.id = e.acudiente_id
       left join "user" d on d.id = e.docente_id
      where e.id = $1 ${veTodos ? "" : "and e.docente_id = $2"}`,
    veTodos ? [estudianteId] : [estudianteId, u.id],
  );
  const est = rows[0] as Ficha["estudiante"] | undefined;
  if (!est) throw new SinPermiso();

  const diagRes = await db.query(
    `select estado, iniciado_en, terminado_en
       from diagnostico
      where estudiante_id = $1
      order by (terminado_en is null) desc, iniciado_en desc
      limit 1`,
    [est.id],
  );
  const diagRow = diagRes.rows[0] as { estado: EstadoDiagnostico; iniciado_en: Date; terminado_en: Date | null } | undefined;

  let diagInfo: Ficha["diagnostico"] = null;
  if (diagRow) {
    const r = resumen(diagRow.estado);
    diagInfo = {
      terminado: Boolean(diagRow.terminado_en || diagRow.estado.terminado),
      semilla: diagRow.estado.semilla,
      iniciado_en: diagRow.iniciado_en,
      terminado_en: diagRow.terminado_en,
      resumen: r,
      empezarConGuia: r.empezar.map((s) => ({
        skill: s,
        nombre: SKILLS[s].nombre,
        ensenar: SKILLS[s].ensenar,
      })),
      fallos: diagRow.estado.respuestas
        .filter((x) => !x.correcta)
        .map((x) => ({
          texto: x.texto,
          dada: x.dada,
          esperada: x.esperada,
          causa: x.causa,
        })),
    };
  }

  return {
    estudiante: est,
    puedeEditar: puede(u.roles, "ensenar") && est.docente_id === u.id,
    puedeEmpezar: puedeEmpezar(est),
    tieneDiagnostico: tieneDiagnostico(est.grado),
    diagnostico: diagInfo,
  };
}
