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
            Directora del programa
            <br />
            Licenciada en Educación
            <br />
            Emprendedora digital
            <br />
            Creadora de contenido educativo
          </p>
          <Image className="foto-ana" src="/img/ana-castillo.jpg" width={600} height={676} sizes="(max-width: 900px) 70vw, 320px" alt="Ana Castillo, directora del programa, sonriendo en un aula decorada" />
        </div>
        <figure className="cita">
          <blockquote>
            “La educación es el arma más poderosa que puedes usar para cambiar el mundo.”
          </blockquote>
          <figcaption>Nelson Mandela, 2000</figcaption>
        </figure>
      </section>

      <section className="future grad">
        <div className="wrap">
          <h2>¿Por qué creamos esta plataforma?</h2>
          <div className="future-in">
            <div className="porque">
              <p>
                Como docentes vimos de cerca algo que se repite en muchas familias colombianas: el refuerzo escolar es
                muy importante, pero no siempre es fácil de conseguir, de organizar ni de seguir.
              </p>
              <p>
                Por eso unimos la enseñanza de una docente con tecnología digital: lecciones interactivas para
                practicar en casa, clases uno a uno y un seguimiento claro del avance, para que cada estudiante
                aprenda a su ritmo y la familia vea cómo progresa.
              </p>
              <p>Queremos que reforzar sea más sencillo, más cercano y más efectivo.</p>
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
