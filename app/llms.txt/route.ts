import { llmsTxt } from "../../lib/publico.ts";
import { direccionBase } from "../../lib/sitio.ts";

export const dynamic = "force-dynamic"; // lee la dirección del sitio al responder

export const GET = () =>
  new Response(llmsTxt(direccionBase()), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
