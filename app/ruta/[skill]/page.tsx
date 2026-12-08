// "No entiendo este tema": la app baja por el grafo hasta el punto desde donde conviene empezar.
import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "../../../lib/db.ts";
import { colorDe, SinPermiso } from "../../../lib/escuela.ts";
import { iaActiva } from "../../../lib/ia.ts";
import { rutaDe, type Escalon, type Ruta } from "../../../lib/practica.ts";
import { etapaDe } from "../../../lib/reglas.ts";
import { usuarioActual } from "../../../lib/sesion.ts";
import { elegirTema } from "../../acciones.ts";
import { Explicar } from "./explicar.tsx";

const ESTADO = {
  no: { icono: "✗", texto: "Hay que reforzarlo" },
  nose: { icono: "?", texto: "Falta comprobarlo" },
  si: { icono: "✓", texto: "Ya lo sabes" },
} as const;

export default async function PaginaRuta({ params }: { params: Promise<{ skill: string }> }) {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");

  const { skill } = await params;
  let ruta: Ruta;
  try {
    ruta = await rutaDe(pool, u, skill);
  } catch (e) {
    if (e instanceof SinPermiso) redirect("/sin-permiso");
    throw e;
  }
  const { meta, paso, faltan, sabidos } = ruta;
  const etapa = etapaDe(ruta.grado);
  const mayor = etapa === "bachillerato" || etapa === "media";
  const primero = [...faltan, meta].find((e) => e.skill === paso)!;
  const escalones: Escalon[] = [...faltan, meta];

  return (
    <main className="ruta" data-color={(await colorDe(pool, { cuenta: u.id })) ?? undefined}>
      <Link className="no-entiendo" href="/inicio">← Volver a mis temas</Link>
      <section className="tarjeta centro">
        <h1>{meta.nombre}</h1>
        <p>
          {paso === meta.skill
            ? mayor ? "Tienes la base. Practica este tema paso a paso." : "¡Ya tienes lo que necesitas! Practícalo con calma."
            : mayor ? "No pasa nada: casi siempre falta algo de antes. Empieza por aquí:" : "¡Tranquilo, vamos paso a paso! Empieza por aquí:"}
        </p>
        <p className="ruta-paso"><strong>{primero.nombre}</strong> <span>Grado {primero.grado}°</span></p>
        <form action={elegirTema.bind(null, paso, meta.skill)}>
          <button className="btn naranja">{mayor ? "Practicar ahora" : "¡Vamos!"}</button>
        </form>
        {iaActiva() && <Explicar skill={paso} meta={meta.skill} />}
      </section>

      <section className="tarjeta">
        <h2>{mayor ? "Tu camino" : "Tu camino de piedras"}</h2>
        <ol className="escalones">
          {escalones.map((e) => (
            <li key={e.skill} className={`${e.skill === meta.skill ? "llegada" : e.dominio} ${e.skill === paso ? "aqui" : ""}`}>
              <span className="escalon-marca" aria-hidden="true">{e.skill === meta.skill ? "🎯" : ESTADO[e.dominio].icono}</span>
              <span>
                <strong>{e.nombre}</strong>
                <small>{e.skill === paso ? "Empieza aquí" : e.skill === meta.skill ? "Aquí quieres llegar" : ESTADO[e.dominio].texto} · {e.grado}°</small>
              </span>
            </li>
          ))}
        </ol>
        {sabidos.length > 0 && (
          <details>
            <summary>✓ Lo que ya sabes ({sabidos.length})</summary>
            <ul>{sabidos.map((e) => <li key={e.skill}>{e.nombre}</li>)}</ul>
          </details>
        )}
      </section>
    </main>
  );
}
