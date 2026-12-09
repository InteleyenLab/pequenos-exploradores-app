import Link from "next/link";
import { notFound } from "next/navigation";
import { UMBRAL_NIVEL } from "../../../../../lib/grafo.ts";
import { ETAPAS, MAXIMO_POR_ETAPA } from "../../../../../lib/metodologia.ts";
import { GRADO_DE, SKILLS, type SkillId } from "../../../../../lib/motor.ts";
import { SITIO } from "../../../../../lib/sitio.ts";
import { Marco } from "../../../marco.tsx";
import { RUTAS } from "../../secciones.ts";
import "../../metodologia.css";

export const dynamicParams = false;
export const generateStaticParams = () => RUTAS.map((r) => ({ etapa: r.slug }));

export async function generateMetadata({ params }: { params: Promise<{ etapa: string }> }) {
  const { etapa } = await params;
  const r = RUTAS.find((x) => x.slug === etapa);
  if (!r) return {};
  return {
    title: `Ruta de ${r.nombre} | Pequeños Exploradores`,
    description: `El flujo de estudio de matemáticas en ${r.nombre}: diagnóstico, temas del grado, práctica y avance de nivel.`,
    alternates: { canonical: `/metodologia/ruta/${r.slug}` },
    robots: { index: !!SITIO, follow: !!SITIO },
  };
}

export default async function Ruta({ params }: { params: Promise<{ etapa: string }> }) {
  const { etapa } = await params;
  const i = RUTAS.findIndex((x) => x.slug === etapa);
  if (i < 0) notFound();
  const r = RUTAS[i];
  const e = ETAPAS[r.etapa];
  const grados = Array.from({ length: e.grados[1] - e.grados[0] + 1 }, (_, k) => e.grados[0] + k);
  const temasDe = (g: number) => (Object.keys(GRADO_DE) as SkillId[]).filter((s) => GRADO_DE[s] === g).map((s) => SKILLS[s].nombre);
  const total = grados.reduce((n, g) => n + temasDe(g).length, 0);
  const antes = RUTAS[i - 1];
  const despues = RUTAS[i + 1];

  const flujo = [
    ["Diagnóstico", `Hasta ${MAXIMO_POR_ETAPA[e.id]} preguntas, sin nota, para ver qué domina y qué conviene reforzar. Si no sabe una respuesta, puede decirlo.`],
    ["Temas de su grado", `Practica los ${total} temas de ${r.nombre.toLowerCase()} y repasa los anteriores cuando lo necesite.`],
    ["Práctica de la etapa", `Cada práctica tiene ${e.retosPorPractica} retos y sigue este orden: ${e.ruta.map((p) => p.toLowerCase()).join(", ")}.`],
    ["Superar el nivel", `Al dominar ${Math.round(UMBRAL_NIVEL * 100)} % de los temas del nivel, se abre el siguiente. Un tema se da por sabido con 8 de cada 10 aciertos.`],
    ["Seguimiento", "La docente y la familia ven el avance y los temas que todavía cuestan."],
  ];

  return (
    <Marco activa="/metodologia" tema="gris">
      <div className="met">
        <section className="met-portada">
          <div className="wrap">
            <span className="met-ojo">Ruta por etapa · {r.nombre}</span>
            <h1>{e.nombre}</h1>
            <span className="met-regla" />
            <p className="met-lead">{e.enfoque}</p>
            <ul className="met-cifras">
              <li><strong>{total}</strong><span>temas en esta etapa</span></li>
              <li><strong>{e.retosPorPractica}</strong><span>retos por práctica</span></li>
              <li><strong>{MAXIMO_POR_ETAPA[e.id]}</strong><span>preguntas como máximo en el diagnóstico</span></li>
              <li><strong>{grados.length}</strong><span>{grados.length === 1 ? "grado" : "grados"}</span></li>
            </ul>
          </div>
        </section>

        <section className="met-sec">
          <div className="wrap">
            <div className="met-cab"><h2>El flujo de estudio</h2><p>Estos son los pasos que recorre un estudiante de {r.nombre.toLowerCase()}, siempre en este orden.</p></div>
            <ol className="met-flujo">
              {flujo.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="met-sec gris">
          <div className="wrap">
            <div className="met-cab"><h2>Cómo se le habla en esta etapa</h2></div>
            <p className="met-cita"><strong>Voz de la etapa. </strong>{e.voz}</p>
          </div>
        </section>

        <section className="met-sec">
          <div className="wrap">
            <div className="met-cab"><h2>Temas de {r.nombre.toLowerCase()}</h2><p>Los temas de matemáticas que se practican en la plataforma, por grado.</p></div>
            <div className="met-temas-grado">
              {grados.map((g) => (
                <details key={g}>
                  <summary>{g}° · {temasDe(g).length} temas</summary>
                  <ul>{temasDe(g).map((t) => <li key={t}>{t}</li>)}</ul>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="met-sec gris">
          <div className="wrap">
            <nav className="met-nav" aria-label="Otras etapas">
              {antes ? <Link href={`/metodologia/ruta/${antes.slug}`}>← {antes.nombre}</Link> : <Link href="/metodologia">← Cómo enseñamos</Link>}
              {despues ? <Link href={`/metodologia/ruta/${despues.slug}`}>{despues.nombre} →</Link> : <Link href="/planes">Ver planes →</Link>}
            </nav>
          </div>
        </section>
      </div>
    </Marco>
  );
}
