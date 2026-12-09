import Link from "next/link";
import { LECCIONES_GRATIS } from "../../../lib/aprende.ts";
import { ARTICULOS_BLOG, AVISO_BORRADOR, BORRADOR_BLOG } from "../../../lib/blog.ts";
import { HERRAMIENTAS_GRATIS } from "../../../lib/herramientas.ts";
import { SITIO } from "../../../lib/sitio.ts";
import { ExploradorSvg } from "../../componentes/explorador.tsx";
import { Marco } from "../marco.tsx";
import "./aprende.css";

export const metadata = {
  title: "Zona Exploradora | Pequeños Exploradores",
  description: "Lecciones interactivas gratuitas de matemáticas para practicar desde el celular, sin registro ni datos personales.",
  alternates: { canonical: "/aprende" },
  robots: { index: !!SITIO, follow: !!SITIO },
};

const COMO = [
  ["1. Manipula primero", "Cortas barras, mueves la recta o equilibras la balanza antes de memorizar fórmulas."],
  ["2. Pistas paso a paso", "Si te equivocas, el dibujo te muestra en qué fijarte. Equivocarse no quita puntos."],
  ["3. Sin pedir datos", "Entras directo desde el celular o el computador, sin formularios ni cuenta."],
];

export default function Aprende() {
  return (
    <Marco activa="/aprende">
      <section className="grad aprende-hero">
        <div className="wrap aprende-hero-in">
          <div className="aprende-hero-txt">
            <span className="aprende-sello">Abierto · Sin registro · Sin pedir datos</span>
            <h1>Zona Exploradora</h1>
            <p className="bajada">
              Tres lecciones interactivas de matemáticas, herramientas prácticas y guías cortas de hábitos de estudio desde el celular.
            </p>
          </div>
          <ExploradorSvg expresion="saludo" tamano={118} />
        </div>
      </section>

      <section className="aprende-bloque">
        <div className="wrap">
          <h2>Elige una lección para empezar</h2>
          <p className="aprende-bajada">Cada recorrido toma unos 5 minutos y termina con retos cortos para practicar.</p>
          <div className="aprende-lista">
            {LECCIONES_GRATIS.map((l) => (
              <article key={l.slug} className={`aprende-card c-${l.color}`}>
                <span className="aprende-icono" aria-hidden="true">{l.icono}</span>
                <div className="aprende-meta">
                  <span>{l.grados}</span>
                  <span>·</span>
                  <span>{l.duracion}</span>
                </div>
                <h3>{l.titulo}</h3>
                <p className="aprende-sub">{l.subtitulo}</p>
                <p>{l.resumen}</p>
                <Link className="btn btn-orange" href={`/aprende/${l.slug}`}>
                  Empezar lección
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="herramientas" className="aprende-bloque suave">
        <div className="wrap">
          <h2>Herramientas para estudiar</h2>
          <p className="aprende-bajada">Úsalas directo cuando quieras, sin registro ni límite de tiempo.</p>
          <div className="aprende-lista">
            {HERRAMIENTAS_GRATIS.map((h) => (
              <article key={h.slug} className={`aprende-card c-${h.color}`}>
                <span className="aprende-icono" aria-hidden="true">{h.icono}</span>
                <h3>{h.titulo}</h3>
                <p className="aprende-sub">{h.subtitulo}</p>
                <p>{h.resumen}</p>
                <Link className="btn btn-entrar" href={`/aprende/herramientas/${h.slug}`}>
                  Abrir herramienta
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {!BORRADOR_BLOG && (
        <section id="habitos" className="aprende-bloque">
          <div className="wrap">
            <h2>Hábitos de estudio y salud</h2>
            <p className="aprende-bajada">
              Lecturas cortas para acompañar el estudio en casa. Son hábitos cotidianos y no reemplazan orientación médica.
            </p>
            {BORRADOR_BLOG && (
              <p className="blog-borrador centrado" role="note">
                <strong>{AVISO_BORRADOR}</strong>
              </p>
            )}
            <div className="aprende-lista">
              {ARTICULOS_BLOG.map((a) => (
                <article key={a.slug} className={`aprende-card c-${a.color}`}>
                  <span className="aprende-icono" aria-hidden="true">{a.icono}</span>
                  <div className="aprende-meta">
                    <span>{a.tema}</span>
                    <span>·</span>
                    <span>{a.lectura}</span>
                    {BORRADOR_BLOG && <span className="blog-badge-borrador">Borrador</span>}
                  </div>
                  <h3>{a.titulo}</h3>
                  <p className="aprende-sub">{a.subtitulo}</p>
                  <p>{a.resumen}</p>
                  <Link className="btn btn-blog" href={`/aprende/blog/${a.slug}`}>
                    Leer artículo
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={BORRADOR_BLOG ? "aprende-bloque" : "aprende-bloque suave"}>
        <div className="wrap">
          <h2>Cómo funciona cada lección</h2>
          <ul className="aprende-como">
            {COMO.map(([titulo, texto]) => (
              <li key={titulo}>
                <strong>{titulo}</strong>
                <p>{texto}</p>
              </li>
            ))}
          </ul>
          <p className="comparar">
            <Link className="btn btn-entrar" href="/metodologia">Ver metodología completa</Link>{" "}
            <Link className="btn btn-outline" href="/planes">Ver planes</Link>
          </p>
        </div>
      </section>
    </Marco>
  );
}
