import Link from "next/link";
import { redirect } from "next/navigation";
import { HILOS, hiloDe, temasDelCurso } from "../../lib/grafo.ts";
import { leccionPrimariaDe, type ColorLeccion } from "../../lib/lecciones-primaria.ts";
import { etapaDe as etapaPedagogicaDe } from "../../lib/metodologia.ts";
import { GRADO_DE, SKILLS } from "../../lib/motor.ts";
import { usuarioActual } from "../../lib/sesion.ts";

const COLORES: readonly ColorLeccion[] = ["teal", "pink", "orange", "lime"];

export default async function IndiceLecciones() {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");
  if (!u.roles.some((r) => r === "docente" || r === "coordinacion" || r === "direccion")) {
    redirect("/sin-permiso");
  }

  const grados = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

  return (
    <main className="contenido">
      <div className="fila-doble">
        <div>
          <Link className="btn claro" href="/inicio">Volver al inicio</Link>
          <h1 style={{ marginTop: 10 }}>Las 142 lecciones del pensum</h1>
          <p className="nota">Recorre cada tema de 1° a 11° en el explorador: intuición, ejemplos y retos con calificación en servidor.</p>
        </div>
      </div>

      {grados.map((grado) => {
        const lista = temasDelCurso(grado, GRADO_DE);
        const etapa = etapaPedagogicaDe(grado);
        return (
          <section key={grado} className="tarjeta">
            <h2>{grado}° · {etapa.nombre} ({lista.length} {lista.length === 1 ? "tema" : "temas"})</h2>
            <p className="nota">{etapa.voz}</p>
            <div className="la-indice-grid">
              {lista.map((skill, idx) => {
                const animada = leccionPrimariaDe(skill);
                const color = animada?.color ?? COLORES[idx % COLORES.length];
                const hilo = HILOS[hiloDe(skill)];
                return (
                  <Link key={skill} href={`/leccion/${skill}`} className={`la-indice-card c-${color}`}>
                    <span className="la-indice-codigo">{skill}</span>
                    <strong>{SKILLS[skill].nombre}</strong>
                    <small>{animada ? "Animada · Mira, toca y regla" : `${hilo} · Descubre y retos`}</small>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </main>
  );
}
