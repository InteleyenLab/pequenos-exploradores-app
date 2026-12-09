import Link from "next/link";
import { notFound } from "next/navigation";
import { GRADO_DE } from "../../../../../lib/motor.ts";
import { PENSUM_MATERIAS } from "../../../../../lib/pensum-materias.ts";
import { SITIO } from "../../../../../lib/sitio.ts";
import { Marco } from "../../../marco.tsx";
import { MapaTemas } from "../../mapa-temas.tsx";
import { MATERIAS, type MateriaSlug } from "../../secciones.ts";
import "../../metodologia.css";

export const dynamicParams = false;
export const generateStaticParams = () => MATERIAS.map((m) => ({ materia: m.slug }));

const TOTAL_TEMAS = Object.keys(GRADO_DE).length;

const DEFINICION: Record<MateriaSlug, { lead: string; como: string; areas: number[] }> = {
  matematicas: {
    lead: "Desarrollamos los cinco pensamientos de los estándares de Colombia: numérico, álgebra y variación, espacial, medición, y datos y azar, de 1° a 11°.",
    como: `Se estudia con práctica interactiva en la plataforma (${TOTAL_TEMAS} temas con ejercicios) y, en los planes con clases, con la docente.`,
    areas: [0, 1, 2, 3, 4, 5, 6],
  },
  lengua: {
    lead: "Lectura, escritura, ortografía, gramática, literatura y comunicación oral, hasta la preparación de Lectura Crítica para Saber 11.",
    como: "Se trabaja en clase con la docente. La práctica interactiva en la plataforma, por ahora, es de matemáticas.",
    areas: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  },
  biologia: {
    lead: "Seres vivos, cuerpo humano y ecosistemas en primaria; célula, genética, evolución y ecología en bachillerato.",
    como: "Se trabaja en clase con la docente. La práctica interactiva en la plataforma, por ahora, es de matemáticas.",
    areas: [0, 1],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ materia: string }> }) {
  const { materia } = await params;
  const m = MATERIAS.find((x) => x.slug === materia);
  if (!m) return {};
  return {
    title: `${m.nombre}: definición y pensum | Pequeños Exploradores`,
    description: DEFINICION[m.slug].lead,
    alternates: { canonical: `/metodologia/materias/${m.slug}` },
    robots: { index: !!SITIO, follow: !!SITIO },
  };
}

export default async function Materia({ params }: { params: Promise<{ materia: string }> }) {
  const { materia } = await params;
  const m = MATERIAS.find((x) => x.slug === materia);
  if (!m) notFound();
  const def = DEFINICION[m.slug];
  const todas = PENSUM_MATERIAS[m.slug];
  const areas = def.areas.map((i) => todas[i]).filter(Boolean);
  const nTemas = areas.reduce((n, a) => n + a.temas.length, 0);

  return (
    <Marco activa="/metodologia" tema="gris">
      <div className="met">
        <section className="met-portada">
          <div className="wrap">
            <span className="met-ojo">Materia</span>
            <h1>{m.nombre}</h1>
            <span className="met-regla" />
            <p className="met-lead">{def.lead}</p>
            <ul className="met-cifras">
              <li><strong>{areas.length}</strong><span>áreas</span></li>
              <li><strong>{nTemas}</strong><span>temas en el pensum</span></li>
              <li><strong>11</strong><span>grados</span></li>
            </ul>
          </div>
        </section>

        <section className="met-sec">
          <div className="wrap">
            <div className="met-cab"><h2>Cómo se estudia</h2><p>{def.como}</p></div>
            {m.slug !== "matematicas" && (
              <p className="met-aviso">Este pensum es una propuesta de trabajo que la docente está revisando. Puede cambiar el orden o los temas antes de quedar definitivo.</p>
            )}
          </div>
        </section>

        {m.slug === "matematicas" && (
          <section className="met-sec gris">
            <div className="wrap">
              <div className="met-cab"><h2>El mapa de temas</h2><p>Cada cuadro naranja indica cuántos temas hay en ese cruce de pensamiento y grado. Tócalo para abrir el mapa completo.</p></div>
              <MapaTemas />
            </div>
          </section>
        )}

        <section className={m.slug === "matematicas" ? "met-sec" : "met-sec gris"}>
          <div className="wrap">
            <div className="met-cab"><h2>Pensum por áreas</h2><p>Cada área reúne los temas de estudio con el rango de grados en que se trabajan.</p></div>
            <div className="met-areas">
              {areas.map((a, i) => (
                <details key={a.nombre} open={i === 0}>
                  <summary>{a.nombre}<small>{a.temas.length} temas</small></summary>
                  <ul>{a.temas.map((t) => <li key={t.nombre}>{t.nombre}<span>{t.grados}</span></li>)}</ul>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={m.slug === "matematicas" ? "met-sec gris" : "met-sec"}>
          <div className="wrap">
            <nav className="met-nav" aria-label="Más de la metodología">
              <Link href="/metodologia">← Cómo enseñamos</Link>
              <Link href="/planes">Ver planes →</Link>
            </nav>
          </div>
        </section>
      </div>
    </Marco>
  );
}
