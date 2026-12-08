import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "../../../lib/db.ts";
import { preguntaActual, type PreguntaActual } from "../../../lib/diagnostico.ts";
import { SinPermiso } from "../../../lib/escuela.ts";
import { ROLES } from "../../../lib/reglas.ts";
import { usuarioActual } from "../../../lib/sesion.ts";
import { Salir } from "../../inicio/formularios.tsx";
import { ClienteDiagnostico } from "./cliente.tsx";

export default async function PaginaDiagnostico({ params }: { params: Promise<{ id: string }> }) {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");

  const { id } = await params;
  let inicial: PreguntaActual | null = null;
  let mensajeGrado = "";

  try {
    inicial = await preguntaActual(pool, u, id);
  } catch (e) {
    if (e instanceof SinPermiso) redirect("/sin-permiso");
    if (e instanceof Error && /6° a 11°/.test(e.message)) {
      mensajeGrado = e.message;
    } else {
      throw e;
    }
  }

  return (
    <>
      <header className="top">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <div className="quien">
          <span>{ROLES[u.rol] === u.name ? u.name : `${ROLES[u.rol]}: ${u.name}`}</span>
          <Salir />
        </div>
      </header>
      <main className="contenido">
        {inicial ? (
          <ClienteDiagnostico estudianteId={id} inicial={inicial} />
        ) : (
          <section className="tarjeta centro">
            <h1>Primaria</h1>
            <p>{mensajeGrado}</p>
            <Link className="btn naranja" href="/inicio">Volver al inicio</Link>
          </section>
        )}
      </main>
    </>
  );
}
