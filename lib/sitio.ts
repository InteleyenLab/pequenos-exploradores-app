// SITIO_URL se define solo cuando la web esté en su dominio definitivo: mientras tanto nada se indexa.
export const SITIO = process.env.SITIO_URL?.replace(/\/+$/, "") || null;

export const direccionBase = () => SITIO ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3100";
