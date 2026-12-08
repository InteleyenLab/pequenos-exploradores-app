import { DATOS_MENORES } from "../../../lib/legal.ts";
import { DocumentoLegal, metadatos } from "../documento-legal.tsx";

export const metadata = metadatos(DATOS_MENORES);

export default function Pagina() {
  return <DocumentoLegal doc={DATOS_MENORES} />;
}
