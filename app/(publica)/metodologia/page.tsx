import Link from "next/link";
import { GRADO_DE, SKILLS, type SkillId } from "../../../lib/motor.ts";
import { SITIO } from "../../../lib/sitio.ts";
import { Grafo } from "../../componentes/grafo.tsx";
import { Marco } from "../marco.tsx";

export const metadata = {
  title: "Metodología y materias | Pequeños Exploradores",
  description: "Cómo aprende cada estudiante: diagnóstico, práctica interactiva, pistas y docente. Materias y temas por grado.",
  alternates: { canonical: "/metodologia" },
  robots: { index: !!SITIO, follow: !!SITIO },
};

const PASOS = [
  ["🔎", "Diagnóstico", "Unas preguntas muestran qué domina y por dónde conviene empezar."],
  ["🧩", "Calentamiento", "Antes de los ejercicios descubre la idea con un ejemplo y la une jugando a parejas."],
  ["🎯", "Práctica interactiva", "Responde tocando opciones, con un teclado propio o sobre la recta numérica."],
  ["💡", "Equivocarse no resta", "Al primer error recibe una pista; al segundo, la solución explicada, y luego un refuerzo."],
  ["🔥", "Constancia sin presión", "Estrellas, niveles y rachas con un día de descanso a la semana. No hay comparaciones entre estudiantes."],
  ["👩‍🏫", "Docente y familia", "En los planes con clases, la docente ve dónde se traba y prepara la clase. La familia ve el avance."],
];

const GRADOS = Array.from({ length: 11 }, (_, i) => ({
  grado: i + 1,
  temas: (Object.keys(GRADO_DE) as SkillId[]).filter((s) => GRADO_DE[s] === i + 1).map((s) => SKILLS[s].nombre),
}));

export default function Metodologia() {
  return (
    <Marco activa="/metodologia">
      <section className="grad portadilla">
        <div className="wrap">
          <h1>Cómo enseñamos</h1>
          <p className="bajada">Cada estudiante avanza a su ritmo, practicando y con acompañamiento.</p>
        </div>
      </section>

      <section className="bloque-web">
        <div className="wrap">
          <h2>Nuestra metodología</h2>
          <ol className="metodo">
            {PASOS.map(([icono, titulo, texto]) => (
              <li key={titulo}>
                <span aria-hidden="true">{icono}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="Materias">
        <div className="tiles materias">
          <article className="c1"><h3>Matemáticas</h3><p>Clases y práctica en la plataforma, de 1° a 11°.</p></article>
          <article className="c2"><h3>Lengua</h3><p>Lectura, escritura y gramática, en clase.</p></article>
          <article className="c3"><h3>Biología</h3><p>Seres vivos y cuerpo humano, en clase.</p></article>
          <article className="c6"><h3>¿Otra materia?</h3><p><Link href="/contacto">Pregúntanos</Link></p></article>
        </div>
      </section>

      <section className="bloque-web">
        <div className="wrap">
          <h2>El mapa que conecta las matemáticas</h2>
          <p className="entrada-mapa">
            Cada tema se apoya en otros. Si un estudiante no entiende uno, la plataforma baja por este mapa, encuentra
            el escalón que falta y desde ahí arma su camino. Un tema se da por sabido con 8 de cada 10 aciertos.
          </p>
          <Grafo />
        </div>
      </section>

      <section className="bloque-web">
        <div className="wrap">
          <h2>Temas de matemáticas en la plataforma</h2>
          <div className="grados">
            {GRADOS.map(({ grado, temas }) => (
              <details key={grado}>
                <summary>{grado}° · {grado <= 5 ? "primaria" : "bachillerato"}</summary>
                <ul>{temas.map((t) => <li key={t}>{t}</li>)}</ul>
              </details>
            ))}
          </div>
          <p className="comparar"><Link className="btn btn-orange" href="/planes">Ver planes</Link></p>
        </div>
      </section>
    </Marco>
  );
}
