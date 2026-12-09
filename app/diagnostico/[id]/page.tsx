import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "../../../lib/db.ts";
import { preguntaActual, type PreguntaActual } from "../../../lib/diagnostico.ts";
import { colorDe, SinPermiso } from "../../../lib/escuela.ts";
import { etapaDe as etapaMetodo } from "../../../lib/metodologia.ts";
import { maximoDe } from "../../../lib/motor.ts";
import { etapaDe, ROLES } from "../../../lib/reglas.ts";
import { usuarioActual } from "../../../lib/sesion.ts";
import { MenuUsuario } from "../../componentes/menu-usuario.tsx";
import { ClienteDiagnostico } from "./cliente.tsx";

export default async function PaginaDiagnostico({ params }: { params: Promise<{ id: string }> }) {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");

  const { id } = await params;
  const volverHref = u.roles.includes("direccion") && u.roles.includes("docente") ? "/inicio?vista=docente" : "/inicio";
  const rolVisible = u.roles.includes("docente") ? "docente" : u.rol;
  let inicial: PreguntaActual | null = null;
  let mensajeGrado = "";

  try {
    inicial = await preguntaActual(pool, u, id);
  } catch (e) {
    if (e instanceof SinPermiso) redirect("/sin-permiso");
    if (e instanceof Error && /No hay diagnóstico/.test(e.message)) {
      mensajeGrado = e.message;
    } else {
      throw e;
    }
  }

  // La etapa (voces y tamaños) sale del grado; solo se consulta si ya se autorizó ver la pregunta
  const grado = inicial ? (await pool.query(`select grado from estudiante where id = $1`, [id])).rows[0]?.grado : undefined;

  return (
    <>
      <header className="top">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <div className="quien">
          <MenuUsuario nombre={u.name} rol={ROLES[rolVisible]} ajustes={u.rol === "estudiante" ? { color: await colorDe(pool, { cuenta: u.id }) } : undefined} enlaces={u.rol === "estudiante" ? [{ href: "/inicio", texto: "Inicio" }, { href: "/curso", texto: "Mi curso" }, { href: "/camino", texto: "Mi camino" }, { href: "/clave", texto: "Cambiar mi clave" }] : [{ href: "/inicio", texto: "Inicio" }, { href: "/clave", texto: "Cambiar mi clave" }]} />
        </div>
      </header>
      <main className="contenido">
        {inicial ? (
          <ClienteDiagnostico color={await colorDe(pool, { id })} etapa={etapaDe(grado ?? 5)} tono={etapaMetodo(grado ?? 5).id} maximo={maximoDe(grado ?? 5)} esEstudiante={u.rol === "estudiante"} estudianteId={id} inicial={inicial} volverHref={volverHref} />
        ) : (
          <section className="tarjeta centro">
            <h1>Sin diagnóstico</h1>
            <p>{mensajeGrado}</p>
            <Link className="btn naranja" href={volverHref}>Volver al inicio</Link>
          </section>
        )}
      </main>
    </>
  );
}
