import { COOKIES } from "../../../lib/legal.ts";
import { DocumentoLegal, metadatos } from "../documento-legal.tsx";

export const metadata = metadatos(COOKIES);

export default function Pagina() {
  return <DocumentoLegal doc={COOKIES} />;
}
