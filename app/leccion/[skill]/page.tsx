import { notFound, redirect } from "next/navigation";
import { pool } from "../../../lib/db.ts";
import { colorDe } from "../../../lib/escuela.ts";
import { rutaDeCero } from "../../../lib/grafo.ts";
import { puedeVerLeccion } from "../../../lib/lecciones-primaria.ts";
import { GRADO_DE } from "../../../lib/motor.ts";
import { armarMuestraLeccion, resolverSkill } from "../../../lib/muestra.ts";
import { progresoPropio } from "../../../lib/practica.ts";
import { esBachillerato, etapaDe } from "../../../lib/reglas.ts";
import { usuarioActual } from "../../../lib/sesion.ts";
import { VisitaLeccion } from "./visita-leccion.tsx";

export default async function PaginaLeccion({ params }: { params: Promise<{ skill: string }> }) {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");

  const { skill: raw } = await params;
  const skill = resolverSkill(raw);
  if (!skill) notFound();

  const gradoTema = GRADO_DE[skill];
  const esEquipo = u.roles.some((r) => r === "docente" || r === "coordinacion" || r === "direccion");
  let gradoEstudiante: number | null = null;
  if (!esEquipo && u.roles.includes("estudiante")) {
    const { rows } = await pool.query(`select grado from estudiante where cuenta_id = $1`, [u.id]);
    gradoEstudiante = (rows[0]?.grado as number | undefined) ?? null;
  }

  if (!puedeVerLeccion(u.roles, gradoEstudiante, gradoTema)) {
    redirect("/sin-permiso");
  }

  const muestra = armarMuestraLeccion(skill);
  const prog = await progresoPropio(pool, u);
  const etapa = etapaDe(gradoTema);
  const ruta = rutaDeCero(GRADO_DE);
  const idx = ruta.indexOf(skill);
  const siguienteSkill = esEquipo && idx >= 0 && idx + 1 < ruta.length ? ruta[idx + 1] : null;

  return (
    <VisitaLeccion
      muestra={muestra}
      nombreEstudiante={u.name}
      volverHref={esEquipo ? "/leccion" : "/inicio"}
      volverTexto="←"
      estrellas={prog.estrellas}
      racha={prog.racha}
      etapa={etapa}
      color={await colorDe(pool, { cuenta: u.id })}
      mayor={esBachillerato(gradoTema)}
      siguienteSkill={siguienteSkill}
    />
  );
}
