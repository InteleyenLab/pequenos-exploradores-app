import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { AREAS_VISIBLES } from "../../../../lib/explorar/areas.ts";
import { CATALOGO } from "../../../../lib/explorar/catalogo.ts";
import { SITIO } from "../../../../lib/sitio.ts";
import { Marco } from "../../marco.tsx";
import { Tarjeta } from "../tarjeta.tsx";
import "../explorar.css";

export const dynamicParams = false;
export const generateStaticParams = () => AREAS_VISIBLES.map((a) => ({ area: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params;
  const a = AREAS_VISIBLES.find((x) => x.slug === area);
  if (!a) return {};
  return {
    title: `${a.nombre} | Explorar | Pequeños Exploradores`,
    description: a.resumen,
    alternates: { canonical: `/explorar/${a.slug}` },
    robots: { index: !!SITIO, follow: !!SITIO },
  };
}

export default async function PaginaArea({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params;
  const a = AREAS_VISIBLES.find((x) => x.slug === area);
  if (!a) notFound();
  const contenido = CATALOGO.filter((c) => c.materia === a.nombre);

  return (
    <Marco activa="/explorar" tema="turquesa" pieColor={a.color}>
      <div className="ex" style={{ "--ex": a.color, "--ex-claro": a.claro } as CSSProperties}>
        <section className="ex-portada">
          <div className="wrap">
            <span className="ex-ojo">Área</span>
            <h1>{a.nombre}</h1>
            <p className="ex-lead">{a.resumen}</p>
          </div>
        </section>

        <section className="ex-bloque">
          <div className="wrap">
            <div className="ex-cab"><h2>Qué vas a encontrar</h2><p>Estamos preparando el contenido de esta área.</p></div>
            <ul className="ex-temas">
              {a.temas.map((t) => <li key={t.titulo}><h3>{t.titulo}</h3><p>{t.detalle}</p></li>)}
            </ul>
          </div>
        </section>

        {contenido.length > 0 && (
          <section className="ex-bloque suave">
            <div className="wrap">
              <div className="ex-cab"><h2>Lo primero que llega</h2></div>
              <div className="ex-rejilla">{contenido.map((c) => <Tarjeta key={c.id} c={c} />)}</div>
            </div>
          </section>
        )}

        <section className="ex-bloque">
          <div className="wrap"><nav className="ex-nav" aria-label="Volver"><Link href="/explorar">← Explorar</Link><Link href="/contacto">Escríbenos →</Link></nav></div>
        </section>
      </div>
    </Marco>
  );
}
