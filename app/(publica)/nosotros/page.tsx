import Image from "next/image";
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
    <Marco activa="/nosotros" tema="ciruela">
      <section className="grad portadilla portada-rosa">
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

      <section className="future grad future-uva">
        <div className="wrap">
          <h2>¿Por qué creamos esta plataforma?</h2>
          <div className="future-in">
            <div className="porque">
              <p>
                Esta escuela nació después de años acompañando estudiantes en el aula y en clases particulares. Una y
                otra vez veíamos la misma escena en casa: niñas y niños con toda la capacidad para aprender, pero
                frenados por un tema que no quedó claro meses atrás, y familias preocupadas sin saber exactamente dónde
                estaba el vacío ni cómo ayudarles.
              </p>
              <p>
                También vimos que una clase suelta a la semana no siempre basta si al día siguiente el estudiante vuelve
                a enfrentarse solo al cuaderno. Así tomó forma Pequeños Exploradores: unir la cercanía de una docente que
                explica con paciencia y una plataforma interactiva donde se puede practicar a su ritmo, equivocarse sin
                miedo y volver a intentarlo.
              </p>
              <p>
                Hoy cada diagnóstico, cada reto y cada clase uno a uno tienen un solo propósito: devolverle la confianza
                al estudiante y darle a su familia claridad real sobre cómo avanza, paso a paso.
              </p>
            </div>
            <div className="laptop">
              <div className="screen">
                <Image src="/img/plataforma.jpg" width={1280} height={720} sizes="(max-width: 900px) 90vw, 560px" alt="Vista de la plataforma interactiva Pequeños Exploradores con lecciones, avance y acompañamiento docente" />
              </div>
              <div className="base" />
            </div>
          </div>
        </div>
      </section>
    </Marco>
  );
}
