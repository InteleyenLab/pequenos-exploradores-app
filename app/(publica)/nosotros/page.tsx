import Image from "next/image";
import Link from "next/link";
import { SITIO } from "../../../lib/sitio.ts";
import { Marco } from "../marco.tsx";

export const metadata = {
  title: "Nosotros | Pequeños Exploradores",
  description: "Quién enseña en la Escuela Pequeños Exploradores y hacia dónde vamos.",
  alternates: { canonical: "/nosotros" },
  robots: { index: !!SITIO, follow: !!SITIO },
};

export default function Nosotros() {
  return (
    <Marco activa="/nosotros">
      <section className="grad portadilla">
        <div className="wrap">
          <h1>Nosotros</h1>
          <p className="bajada">Una escuela de refuerzo para primaria y bachillerato, hecha en Colombia.</p>
        </div>
      </section>

      <section className="presentacion">
        <div className="teacher">
          <p className="signature">Ana Castillo</p>
          <p className="role">
            Docente
            <br />
            Creadora digital
            <br />
            Emprendedora
          </p>
          <Image src="/img/explorador.png" width={720} height={820} sizes="190px" alt="" />
        </div>
        <blockquote>
          “En el libro de la vida, cada niño es una página en blanco esperando ser escrita con historias de grandeza.”
        </blockquote>
      </section>

      <section className="future grad">
        <div className="wrap">
          <h2>
            ¡Seguimos avanzando hacia el futuro!
            <br />
            Descubre cómo seguimos expandiendo nuestra educación 3.0
          </h2>
          <div className="future-in">
            <div>
              <p>
                En Pequeños Exploradores estamos emocionados de compartir que estamos expandiendo nuestros horizontes
                en el mundo de la educación. Nuestro compromiso con la innovación y el aprendizaje continuo nos
                impulsa a explorar nuevas oportunidades y desarrollar soluciones creativas para la educación 3.0.
              </p>
              <Link className="btn btn-outline" href="/contacto">Escríbenos</Link>
            </div>
            <div className="laptop">
              <div className="screen">
                <Image src="/img/aula.jpg" width={1280} height={720} sizes="(max-width: 900px) 90vw, 560px" alt="Una docente trabaja con dos niños en un aula" />
              </div>
              <div className="base" />
            </div>
          </div>
        </div>
      </section>
    </Marco>
  );
}
