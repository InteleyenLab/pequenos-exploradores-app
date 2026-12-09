import Link from "next/link";
import { notFound } from "next/navigation";
import { GRADOS } from "../../../../../lib/explorar/areas.ts";
import { CATALOGO, incluyeGrado } from "../../../../../lib/explorar/catalogo.ts";
import { GRADO_DE, SKILLS, type SkillId } from "../../../../../lib/motor.ts";
import { PENSUM_MATERIAS } from "../../../../../lib/pensum-materias.ts";
import { SITIO } from "../../../../../lib/sitio.ts";
import { Marco } from "../../../marco.tsx";
import { Tarjeta } from "../../tarjeta.tsx";
import "../../explorar.css";

export const dynamicParams = false;
export const generateStaticParams = () => GRADOS.map((g) => ({ grado: g.slug }));

export async function generateMetadata({ params }: { params: Promise<{ grado: string }> }) {
  const { grado } = await params;
  const g = GRADOS.find((x) => x.slug === grado);
  if (!g) return {};
  return {
    title: `Refuerzo ${g.nombre} | Pequeños Exploradores`,
    description: `Materias, temas, lecciones y acompañamiento para ${g.nombre.toLowerCase()}.`,
    alternates: { canonical: `/explorar/refuerzo/${g.slug}` },
    robots: { index: !!SITIO, follow: !!SITIO },
  };
}

const delPensum = (materia: "lengua" | "biologia", grado: number) =>
  PENSUM_MATERIAS[materia].flatMap((a) => a.temas).filter((t) => incluyeGrado(t.grados, grado)).map((t) => t.nombre);

export default async function Grado({ params }: { params: Promise<{ grado: string }> }) {
  const { grado } = await params;
  const i = GRADOS.findIndex((x) => x.slug === grado);
  if (i < 0) notFound();
  const g = GRADOS[i];
  const preescolar = g.grado === 0;
  const material = CATALOGO.filter((c) => c.grados.includes(g.grado));
  const materias = preescolar ? [] : [
    { nombre: "Matemáticas", slug: "matematicas", temas: (Object.keys(GRADO_DE) as SkillId[]).filter((s) => GRADO_DE[s] === g.grado).map((s) => SKILLS[s].nombre), borrador: false },
    { nombre: "Lengua y comunicación", slug: "lengua", temas: delPensum("lengua", g.grado), borrador: true },
    { nombre: "Ciencias naturales", slug: "biologia", temas: delPensum("biologia", g.grado), borrador: true },
  ];
  const antes = GRADOS[i - 1];
  const despues = GRADOS[i + 1];

  return (
    <Marco activa="/explorar" tema="turquesa">
      <div className="ex">
        <section className="ex-portada">
          <div className="wrap">
            <span className="ex-ojo">Refuerzo</span>
            <h1>{g.nombre}</h1>
            <p className="ex-lead">{preescolar ? "Antes de primero se aprende jugando, siempre con un adulto al lado." : "Lo que se estudia en este grado y cómo te acompañamos."}</p>
            <nav className="ex-grados" aria-label="Otros grados">
              {GRADOS.map((x) => <Link key={x.slug} href={`/explorar/refuerzo/${x.slug}`} aria-current={x.slug === g.slug ? "page" : undefined}>{x.corto}</Link>)}
            </nav>
          </div>
        </section>

        {materias.length > 0 && (
          <section className="ex-bloque">
            <div className="wrap">
              <div className="ex-cab"><h2>Materias y temas</h2><p>Toca una materia para ver sus temas.</p></div>
              <div className="ex-materias">
                {materias.map((m, k) => (
                  <details key={m.slug} open={k === 0}>
                    <summary>{m.nombre}<small>{m.temas.length} temas</small></summary>
                    {m.borrador && <p className="ex-nota">Temas en revisión por la docente. Se trabajan en clase.</p>}
                    <ul>{m.temas.map((t) => <li key={t}>{t}</li>)}</ul>
                    <Link href={`/metodologia/materias/${m.slug}`}>Ver el pensum completo →</Link>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="ex-bloque suave">
          <div className="wrap">
            <div className="ex-cab"><h2>{preescolar ? "Para acompañar en casa" : "Para este grado"}</h2></div>
            <div className="ex-rejilla">{material.map((c) => <Tarjeta key={c.id} c={c} />)}</div>
          </div>
        </section>

        <section className="ex-bloque">
          <div className="wrap">
            <nav className="ex-nav" aria-label="Cambiar de grado">
              {antes ? <Link href={`/explorar/refuerzo/${antes.slug}`}>← {antes.nombre}</Link> : <Link href="/explorar">← Explorar</Link>}
              {despues ? <Link href={`/explorar/refuerzo/${despues.slug}`}>{despues.nombre} →</Link> : <Link href="/explorar">Explorar →</Link>}
            </nav>
          </div>
        </section>
      </div>
    </Marco>
  );
}
