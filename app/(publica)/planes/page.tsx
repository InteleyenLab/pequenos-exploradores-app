import { reglaPara } from "../../../lib/clases.ts";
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
    <Marco activa="/planes">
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

            <h2 style={{ marginTop: 48 }}>Si necesitas cambiar una clase</h2>
            <ul className="reglas">{reglaPara("Guía Virtual").map((r) => <li key={r}>{r}</li>)}</ul>

            <p className="comparar">
              <a className="btn btn-orange" href={urlWhatsApp("Hola, tengo una pregunta sobre los planes.")} target="_blank" rel="noopener noreferrer">
                Preguntar por WhatsApp
              </a>
            </p>
          </div>
        </section>

        <section className="instituciones">
          <div className="wrap">
            <p className="instituciones-sello">Opción adicional</p>
            <h2>Colegios, fundaciones y grupos</h2>
            <p>El precio depende del número de usuarios. Acordamos juntos lo que necesita tu institución.</p>
            <a className="btn btn-white" href={urlWhatsApp("Hola, represento a un colegio, fundación o grupo y quiero conocer el plan.")} target="_blank" rel="noopener noreferrer">Hablemos</a>
          </div>
        </section>
    </Marco>
  );
}
