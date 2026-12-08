import { TERMINOS } from "../../../lib/legal.ts";
import { DocumentoLegal, metadatos } from "../documento-legal.tsx";

export const metadata = metadatos(TERMINOS);

export default function Pagina() {
  return <DocumentoLegal doc={TERMINOS} />;
}
