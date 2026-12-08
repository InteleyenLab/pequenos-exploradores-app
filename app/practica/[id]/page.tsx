import { redirect } from "next/navigation";
import { pool } from "../../../lib/db.ts";
import { SinPermiso } from "../../../lib/escuela.ts";
import { preguntaDeTarea, type PreguntaTarea } from "../../../lib/practica.ts";
import { ROLES } from "../../../lib/reglas.ts";
import { usuarioActual } from "../../../lib/sesion.ts";
import { Salir } from "../../inicio/formularios.tsx";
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
        {inicial.skill === "F4" ? (
          <LeccionF4 tareaId={id} inicial={inicial} nombreEstudiante={u.name} />
        ) : (
          <ClientePractica tareaId={id} inicial={inicial} />
        )}
      </main>
    </>
  );
}
