import { redirect } from "next/navigation";
import { pool } from "../../../lib/db.ts";
import { SinPermiso } from "../../../lib/escuela.ts";
import { calentamientoDeTarea, preguntaDeTarea, progresoPropio, type PreguntaTarea } from "../../../lib/practica.ts";
import { etapaDe } from "../../../lib/reglas.ts";
import { usuarioActual } from "../../../lib/sesion.ts";
import { ClientePractica } from "./cliente.tsx";
import { LeccionF4 } from "./leccion-f4.tsx";

export default async function PaginaPractica({ params }: { params: Promise<{ id: string }> }) {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");

  const { id } = await params;
  let inicial: PreguntaTarea;
  try {
    inicial = await preguntaDeTarea(pool, u, id);
  } catch (e) {
    if (e instanceof SinPermiso) redirect("/sin-permiso");
    throw e;
  }

  const prog = await progresoPropio(pool, u);
  const { rows } = await pool.query(`select grado from estudiante where cuenta_id = $1`, [u.id]);
  const etapa = etapaDe(rows[0]?.grado ?? 5);
  const mayor = etapa === "bachillerato" || etapa === "media";
  // La clave hace que al pasar de una práctica a otra se empiece de cero
  const props = { tareaId: id, inicial, estrellasIniciales: prog.estrellas, rachaInicial: prog.racha };
  // F4 tiene su propia lección con barras; las demás empiezan con el calentamiento
  if (inicial.skill === "F4") return <LeccionF4 key={id} {...props} mayor={mayor} etapa={etapa} nombreEstudiante={u.name} />;
  const calentamiento = await calentamientoDeTarea(pool, u, id);
  return <ClientePractica key={id} {...props} etapa={etapa} calentamiento={calentamiento} />;
}
