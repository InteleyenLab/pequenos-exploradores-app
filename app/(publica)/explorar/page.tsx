import Link from "next/link";
import { AREAS_VISIBLES, GRADOS } from "../../../lib/explorar/areas.ts";
import { disponibles, proximos } from "../../../lib/explorar/catalogo.ts";
import { SITIO } from "../../../lib/sitio.ts";
import { Marco } from "../marco.tsx";
import { Buscador } from "./buscador.tsx";
import { Tarjeta } from "./tarjeta.tsx";
import "./explorar.css";

export const metadata = {
  title: "Explorar | Pequeños Exploradores",
  description: "Refuerzo por grado, lecciones interactivas, herramientas y material de estudio de preescolar a 11°.",
  alternates: { canonical: "/explorar" },
  robots: { index: !!SITIO, follow: !!SITIO },
};

export default function Explorar() {
  return (
    <Marco activa="/explorar" tema="turquesa">
      <div className="ex">
        <section className="ex-portada">
          <div className="wrap">
            <span className="ex-ojo">Explorar</span>
            <h1>Todo para estudiar, en un solo lugar</h1>
            <p className="ex-lead">Empieza por el grado. Encuentra lecciones, herramientas y acompañamiento.</p>
            <nav className="ex-grados" aria-label="Refuerzo por grado">
              {GRADOS.map((g) => <Link key={g.slug} href={`/explorar/refuerzo/${g.slug}`}>{g.corto}</Link>)}
            </nav>
          </div>
        </section>

        <Buscador>
          <section className="ex-bloque ex-llamado">
            <div className="wrap">
              <div>
                <h2>¿No sabes por dónde empezar?</h2>
                <p>Con el diagnóstico gratis miramos en qué va el estudiante y qué conviene reforzar.</p>
              </div>
              <p className="ex-acciones">
                <Link className="ex-btn" href="/contacto">Pedir diagnóstico</Link>
                <Link className="ex-btn claro" href="/planes">Ver clases con docente</Link>
              </p>
            </div>
          </section>

          <section id="lecciones" className="ex-bloque">
            <div className="wrap">
              <div className="ex-cab"><h2>Lecciones interactivas</h2><p>Gratis, sin registro. Unos 5 minutos cada una.</p></div>
              <div className="ex-rejilla">{disponibles.filter((c) => c.tipo === "Lección").map((c) => <Tarjeta key={c.id} c={c} />)}</div>
            </div>
          </section>

          <section id="herramientas" className="ex-bloque suave">
            <div className="wrap">
              <div className="ex-cab"><h2>Herramientas</h2><p>Para usar cuando quieras, sin cuenta.</p></div>
              <div className="ex-rejilla">{disponibles.filter((c) => c.tipo === "Herramienta").map((c) => <Tarjeta key={c.id} c={c} />)}</div>
            </div>
          </section>

          <section className="ex-bloque">
            <div className="wrap">
              <div className="ex-cab"><h2>Áreas</h2><p>El refuerzo es lo principal. Estas áreas lo acompañan y van creciendo.</p></div>
              <div className="ex-areas">
                {AREAS_VISIBLES.map((a) => (
                  <Link key={a.slug} href={`/explorar/${a.slug}`} style={{ borderColor: a.color, background: a.claro }}>
                    <h3 style={{ color: a.color }}>{a.nombre}</h3>
                    <p>{a.resumen}</p>
                    <span style={{ color: a.color }}>Ver área →</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section id="proximamente" className="ex-bloque suave">
            <div className="wrap">
              <div className="ex-cab"><h2>Próximamente</h2><p>Estamos preparando este contenido. Déjanos cómo avisarte.</p></div>
              <div className="ex-rejilla">{proximos.map((c) => <Tarjeta key={c.id} c={c} />)}</div>
            </div>
          </section>
        </Buscador>
      </div>
    </Marco>
  );
}
