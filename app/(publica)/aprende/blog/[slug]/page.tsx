import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ARTICULOS_BLOG,
  AVISO_BORRADOR,
  AVISO_NO_MEDICO,
  BORRADOR_BLOG,
  articuloPorSlug,
} from "../../../../../lib/blog.ts";
import { SITIO } from "../../../../../lib/sitio.ts";
import { Marco } from "../../../marco.tsx";
import "../../aprende.css";

export function generateStaticParams() {
  return ARTICULOS_BLOG.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = articuloPorSlug(slug);
  if (!a) return {};
  return {
    title: `${a.titulo} | Zona Exploradora`,
    description: `${a.subtitulo} Guía general de hábitos de estudio.`,
    alternates: { canonical: `/aprende/blog/${a.slug}` },
    robots: BORRADOR_BLOG ? { index: false, follow: true } : { index: !!SITIO, follow: !!SITIO },
  };
}

export default async function PaginaArticulo({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = articuloPorSlug(slug);
  // Mientras sea borrador no se muestra a los visitantes
  if (!a || BORRADOR_BLOG) notFound();

  const otros = ARTICULOS_BLOG.filter((item) => item.slug !== a.slug);

  return (
    <Marco activa="/aprende">
      <section className="blog-hero">
        <div className="wrap blog-wrap">
          <div className="blog-migas">
            <Link className="aprende-salir" href="/aprende#habitos">
              ← Volver
            </Link>
            <span className="blog-meta-txt">
              <span aria-hidden="true">{a.icono}</span> {a.tema} · {a.lectura}
            </span>
          </div>

          {BORRADOR_BLOG && (
            <p className="blog-borrador" role="note">
              <strong>{AVISO_BORRADOR}</strong>
            </p>
          )}

          <h1>{a.titulo}</h1>
          <p className="blog-bajada">{a.subtitulo}</p>
        </div>
      </section>

      <section className="blog-bloque">
        <div className="wrap blog-wrap">
          <article className={`blog-cuerpo c-${a.color}`}>
            <p className="blog-intro">{a.introduccion}</p>

            {a.secciones.map((s) => (
              <section key={s.subtitulo} className="blog-seccion">
                <h2>{s.subtitulo}</h2>
                {s.parrafos.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {s.lista && (
                  <ul className="blog-lista">
                    {s.lista.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <aside className="blog-idea-clave" aria-label="Idea clave">
              <strong>Para recordar:</strong> {a.ideaClave}
            </aside>

            {a.enlaceUtil && (
              <div className="blog-accion">
                <Link className="btn btn-orange" href={a.enlaceUtil.href}>
                  {a.enlaceUtil.etiqueta}
                </Link>
              </div>
            )}

            <p className="blog-aviso-no-medico" role="note">
              <strong>Nota importante:</strong> {AVISO_NO_MEDICO}
            </p>
          </article>

          <aside className="blog-otros" aria-label="Otras lecturas">
            <h2>Sigue leyendo sobre hábitos de estudio</h2>
            <div className="blog-otros-lista">
              {otros.map((o) => (
                <Link key={o.slug} href={`/aprende/blog/${o.slug}`} className={`blog-otro-card c-${o.color}`}>
                  <span className="blog-otro-meta">
                    <span aria-hidden="true">{o.icono}</span> {o.tema} · {o.lectura}
                    {BORRADOR_BLOG ? " · Borrador" : ""}
                  </span>
                  <strong>{o.titulo}</strong>
                  <span>{o.resumen}</span>
                </Link>
              ))}
            </div>
            <p className="blog-volver-pie">
              <Link className="btn btn-entrar" href="/aprende#habitos">
                Ver toda la Zona Exploradora
              </Link>
            </p>
          </aside>
        </div>
      </section>
    </Marco>
  );
}
