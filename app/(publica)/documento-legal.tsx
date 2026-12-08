// Página de un documento legal. El texto vive en lib/legal.ts.
import Link from "next/link";
import { DOCUMENTOS, VERSION_LEGAL, type Documento } from "../../lib/legal.ts";
import { SITIO } from "../../lib/sitio.ts";
import "./publica.css";

export const metadatos = (d: Documento) => ({
  title: `${d.titulo} | Pequeños Exploradores`,
  alternates: { canonical: d.ruta },
  robots: { index: !!SITIO, follow: !!SITIO },
});

export function DocumentoLegal({ doc }: { doc: Documento }) {
  return (
    <div className="web-publica">
      <main className="legal wrap">
        <p><Link href="/">← Volver al inicio</Link></p>
        <h1>{doc.titulo}</h1>
        <p className="version-legal">{VERSION_LEGAL}</p>
        {doc.secciones.map(([titulo, bloques]) => (
          <section key={titulo}>
            <h2>{titulo}</h2>
            {bloques.map((b, i) => (Array.isArray(b)
              ? <ul key={i}>{b.map((x) => <li key={x}>{x}</li>)}</ul>
              : <p key={i}>{b}</p>))}
          </section>
        ))}
        <p>
          {DOCUMENTOS.filter((d) => d !== doc).map((d) => (
            <span key={d.ruta}><Link href={d.ruta}>{d.titulo}</Link>{" · "}</span>
          ))}
          <Link href="/">Inicio</Link>
        </p>
      </main>
    </div>
  );
}
