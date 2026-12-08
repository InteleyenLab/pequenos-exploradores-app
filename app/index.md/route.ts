import { markdownInicio } from "../../lib/publico.ts";
import { direccionBase } from "../../lib/sitio.ts";

export const dynamic = "force-dynamic";

// También responde a "/" cuando se pide Accept: text/markdown (ver next.config.mjs)
export const GET = () =>
  new Response(markdownInicio(direccionBase()), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept", "Cache-Control": "no-store" },
  });
