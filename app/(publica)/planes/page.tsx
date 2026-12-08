import { reglaPara } from "../../../lib/clases.ts";
import { CLASES_MIN, PLANES, pesos, precioDe } from "../../../lib/reglas.ts";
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

const COLUMNAS = ["Explorador", "En Familia", "Guía Virtual", "Guía en Casa"] as const;
const si = <span className="si" role="img" aria-label="Sí">✓</span>;
const no = <span className="no" role="img" aria-label="No">—</span>;

const FILAS: [string, React.ReactNode, React.ReactNode, React.ReactNode, React.ReactNode][] = [
  ["Hijos incluidos", "1", "2", "1", "1"],
  ["Práctica de matemáticas de 1° a 11°", si, si, si, si],
  ["Diagnóstico para saber por dónde empezar", si, si, si, si],
  ["Retos, estrellas y logros", si, si, si, si],
  ["La familia ve el avance", si, si, si, si],
  ["Docente que acompaña", no, no, si, si],
  ["Clases de una hora, uno a uno", no, no, "Virtual", "En tu casa"],
  ["Clases al mes", no, no, `Desde ${CLASES_MIN}`, `Desde ${CLASES_MIN}`],
  ["Mensajes de la docente para la familia", no, no, si, si],
  ["Un adulto debe acompañar", no, si, no, si],
  ["Precio al mes", pesos(precioDe("Explorador")), pesos(precioDe("Explorador en Familia")), `Desde ${pesos(precioDe("Guía Virtual"))}`, `Desde ${pesos(precioDe("Guía en Casa"))}`],
  ["Cada clase adicional", no, no, pesos(PLANES["Guía Virtual"].extra), pesos(PLANES["Guía en Casa"].extra)],
];

export default function Planes() {
  return (
    <Marco activa="/planes">
        <section className="plans grad pagina">
          <div className="wrap">
            <h1>Planes y precios</h1>
            <p className="bajada">Elige cuántas clases quieres al mes y mira el precio al momento.</p>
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
    </Marco>
  );
}
