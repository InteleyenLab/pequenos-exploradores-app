// Derechos sobre los datos: entregar una copia y borrarlos. Solo Dirección.
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { anotar } from "./privacidad.ts";
import { puede } from "./reglas.ts";

function soloDireccion(u: Usuario | null): asserts u is Usuario {
  if (!u || u.debeCambiarClave || !puede(u.roles, "administrar")) throw new SinPermiso();
}

// Todo lo que se guarda sobre el estudiante. Sin claves ni identificadores de sesión.
export async function exportarDatos(db: Db, u: Usuario | null, estudianteId: string) {
  soloDireccion(u);
  const filas = async (sql: string) => (await db.query(sql, [estudianteId])).rows;
  const [estudiante] = await filas(
    `select e.alias, e.grado, e.plan, e.clases_mes, e.creado_en, c.username as usuario, a.name as acudiente, d.name as docente,
            e.autorizado_en, e.autorizacion_version, e.autorizacion_retirada_en
       from estudiante e
       join "user" c on c.id = e.cuenta_id
       join "user" a on a.id = e.acudiente_id
       left join "user" d on d.id = e.docente_id
      where e.id = $1`,
  );
  if (!estudiante) throw new SinPermiso();
  const datos = {
    generado_en: new Date(),
    estudiante,
    diagnosticos: await filas(`select * from diagnostico where estudiante_id = $1`),
    practicas: await filas(`select habilidad, total, automatica, creada_en, id from tarea where estudiante_id = $1 order by creada_en`),
    respuestas: await filas(`select r.* from respuesta r join tarea t on t.id = r.tarea_id where t.estudiante_id = $1 order by r.respondida_en`),
    intentos_abiertos: await filas(`select i.* from intento_practica i join tarea t on t.id = i.tarea_id where t.estudiante_id = $1`),
    clases: await filas(
      `select inicia_en, duracion_min, tema, estado, nota_interna, mensaje_familia, cancelada_por, aviso_en, por_salud, se_repone
         from clase where estudiante_id = $1 order by inicia_en`,
    ),
    pagos: await filas(`select to_char(mes, 'YYYY-MM') as mes, confirmado_en from pago where estudiante_id = $1 order by pago.mes`),
  };
  await anotar(db, u.id, "exportar_datos", `estudiante:${estudianteId}`);
  return datos;
}

type Conexiones = { connect: () => Promise<Db & { release: () => void }> };

// Borra el estudiante, su cuenta y la del acudiente si no tiene más hijos inscritos.
// La auditoría conserva solo identificadores, como constancia de lo que se hizo.
export async function borrarEstudiante(pool: Conexiones, u: Usuario | null, estudianteId: string, confirmacion: string) {
  soloDireccion(u);
  const db = await pool.connect();
  try {
    await db.query("begin");
    const { rows } = await db.query(
      `select alias, cuenta_id, acudiente_id from estudiante where id = $1 for update`,
      [estudianteId],
    );
    const e = rows[0] as { alias: string; cuenta_id: string; acudiente_id: string } | undefined;
    if (!e) throw new SinPermiso();
    if (confirmacion.trim() !== e.alias) throw new Error("Para borrar, escribe el apodo exactamente como aparece.");
    // Todo lo del estudiante cae en cascada
    await db.query(`delete from estudiante where id = $1`, [estudianteId]);
    await db.query(`delete from "user" where id = $1`, [e.cuenta_id]);
    await db.query(
      `delete from "user" where id = $1 and rol = 'acudiente' and not exists (select 1 from estudiante where acudiente_id = $1)`,
      [e.acudiente_id],
    );
    await anotar(db, u.id, "borrar_estudiante", `estudiante:${estudianteId}`);
    await db.query("commit");
  } catch (error) {
    await db.query("rollback");
    throw error;
  } finally {
    db.release();
  }
}
