// Diagnóstico por estudiante. Califica en el servidor y nunca entrega respuestas ni semillas al navegador.
import { randomInt } from "node:crypto";
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { actual, iniciar, leer, responder, tieneDiagnostico, type EstadoDiagnostico } from "./motor.ts";
import { puede, puedeEmpezar } from "./reglas.ts";

export type PreguntaActual =
  | { terminado: true; alias: string; respondidas: number }
  | { terminado: false; alias: string; numero: number; texto: string };

type FilaEstudiante = {
  id: string;
  alias: string;
  grado: number;
  autorizado_en: Date | null;
  pagado_en: Date | null;
  docente_id: string | null;
};

type FilaDiagnostico = {
  id: string;
  estado: EstadoDiagnostico;
  terminado_en: Date | null;
};

async function cargarEstudianteAutorizado(db: Db, u: Usuario | null, estudianteId: string): Promise<FilaEstudiante> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "diagnosticar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select id, alias, grado, autorizado_en, pagado_en, docente_id
       from estudiante
      where id = $1 and (cuenta_id = $2 or docente_id = $2)`,
    [estudianteId, u.id],
  );
  const est = rows[0] as FilaEstudiante | undefined;
  if (!est || !puedeEmpezar(est)) throw new SinPermiso();
  if (!tieneDiagnostico(est.grado)) throw new Error("El diagnóstico automático aplica de 6° a 11°.");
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
  return proyectar(est.alias, {
    id: diag.id,
    estado,
    terminado_en: estado.terminado ? new Date() : null,
  });
}
