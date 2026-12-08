import { PRIVACIDAD } from "../../../lib/legal.ts";
import { DocumentoLegal, metadatos } from "../documento-legal.tsx";

export const metadata = metadatos(PRIVACIDAD);

export default function Pagina() {
  return <DocumentoLegal doc={PRIVACIDAD} />;
}
