import { tarjetaMCP } from "../../../../lib/publico.ts";
import { direccionBase } from "../../../../lib/sitio.ts";

export const dynamic = "force-dynamic";

export const GET = () => Response.json(tarjetaMCP(direccionBase()), { headers: { "Access-Control-Allow-Origin": "*" } });
