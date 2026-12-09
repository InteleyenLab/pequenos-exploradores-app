import { CLASES_MIN, ESTUDIANTES_EXPLORADOR_MAX, PLANES, pesos, precioDe } from "../../../lib/reglas.ts";
import { SITIO } from "../../../lib/sitio.ts";
import { urlWhatsApp } from "../../../lib/whatsapp.ts";
import { Marco } from "../marco.tsx";
import { TarjetasPlanes } from "../tarjetas-planes.tsx";

export const metadata = {
  title: "Planes y precios | Pequeños Exploradores",
  description: "Compara los planes: práctica en la plataforma, clases virtuales o clases en casa. Elige cuántas clases al mes.",
  alternates: { canonical: "/planes" },
  robots: { index: !!SITIO, follow: !!SITIO },
};

const COLUMNAS = ["Explorador", "Guía Virtual", "Guía en Casa"] as const;
const si = <span className="si" role="img" aria-label="Sí">✓</span>;
const no = <span className="no" role="img" aria-label="No">—</span>;

const FILAS: [string, React.ReactNode, React.ReactNode, React.ReactNode][] = [
  ["Estudiantes en el plan", `1 a ${ESTUDIANTES_EXPLORADOR_MAX}`, "1", "1"],
  ["Práctica de matemáticas de 1° a 11°", si, si, si],
  ["Diagnóstico para saber por dónde empezar", si, si, si],
  ["Retos, estrellas y logros", si, si, si],
  ["La familia ve el avance", si, si, si],
  ["Docente que acompaña", no, si, si],
  ["Clases de una hora, uno a uno", no, "Virtual", "En tu casa"],
  ["Clases al mes", no, `Desde ${CLASES_MIN}`, `Desde ${CLASES_MIN}`],
  ["Mensajes de la docente para la familia", no, si, si],
  ["Un adulto debe acompañar", "Desde 2 estudiantes", no, si],
  ["Precio al mes", `Desde ${pesos(precioDe("Explorador"))}`, `Desde ${pesos(precioDe("Guía Virtual"))}`, `Desde ${pesos(precioDe("Guía en Casa"))}`],
  ["Cada clase adicional", no, pesos(PLANES["Guía Virtual"].extra), pesos(PLANES["Guía en Casa"].extra)],
];

export default function Planes() {
  return (
    <Marco activa="/planes" tema="verde">
        <section className="plans grad pagina">
          <div className="wrap">
            <h1>Planes y precios</h1>
            <p className="bajada">Elige cuántos estudiantes y cuántas clases al mes, y mira el precio al momento.</p>
            <TarjetasPlanes />
          </div>
        </section>

        <section className="diferencias">
          <div className="wrap">
            <h2>¿En qué se diferencian?</h2>
            <table className="compara">
              <thead>
                <tr>
                  <th scope="col">Qué incluye</th>
                  {COLUMNAS.map((c) => <th key={c} scope="col">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {FILAS.map(([nombre, ...celdas]) => (
                  <tr key={nombre}>
                    <th scope="row">{nombre}</th>
                    {celdas.map((c, i) => <td key={i}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="reglas-bloque">
          <div className="wrap">
            <h2>¿Qué pasa si no puedes asistir a una clase?</h2>
            <p className="reglas-intro">Aplica a Guía Virtual y Guía en Casa. Tú nos avisas y nosotros te decimos cómo queda la clase.</p>
            <div className="reglas-grid">
              <article>
                <h3>Avisas con 12 horas o más</h3>
                <p>La reprogramamos sin costo, hasta 2 veces al mes.</p>
              </article>
              <article>
                <h3>Avisas tarde o no te conectas</h3>
                <p>La clase se cuenta como dada. Si es por enfermedad o calamidad, la reponemos una vez al mes.</p>
              </article>
              <article>
                <h3>Si cancela la escuela</h3>
                <p>Siempre la reponemos, sin costo para ti.</p>
              </article>
            </div>
            <p className="reglas-nota">Esperamos 15 minutos y la clase termina a la hora prevista. Las reposiciones se toman dentro de los 30 días siguientes.</p>

            <p className="comparar">
              <a className="btn btn-orange" href={urlWhatsApp("Hola, tengo una pregunta sobre los planes.")} target="_blank" rel="noopener noreferrer">
                Preguntar por WhatsApp
              </a>
            </p>
          </div>
        </section>

        <section className="instituciones">
          <div className="wrap">
            <p className="instituciones-sello">Para instituciones</p>
            <h2>Colegios, fundaciones y grupos</h2>
            <p className="instituciones-bajada">Llevamos la práctica interactiva y el acompañamiento docente a tu institución, con una propuesta a la medida del número de estudiantes.</p>
            <ul className="instituciones-puntos">
              <li><strong>Cuentas para todo el grupo</strong>Estudiantes y docentes con su propio acceso, desde un grupo pequeño hasta un colegio completo.</li>
              <li><strong>Seguimiento por grupo</strong>La coordinación ve el avance de cada estudiante y dónde necesita refuerzo.</li>
              <li><strong>Precio según usuarios</strong>Entre más estudiantes, mejor el valor por cada uno. Acordamos juntos las condiciones.</li>
            </ul>
            <a className="btn btn-white" href={urlWhatsApp("Hola, represento a un colegio, fundación o grupo y quiero conocer el plan.")} target="_blank" rel="noopener noreferrer">Solicitar una propuesta</a>
          </div>
        </section>
    </Marco>
  );
}
