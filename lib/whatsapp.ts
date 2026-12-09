// Enlaces a WhatsApp desde la web pública. No se guarda ningún dato.
export const NUMERO_WHATSAPP = "573007856514";

export const urlWhatsApp = (texto: string) =>
  `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`;

export const mensajeConsulta = (grado: string, materia: string, extra: { nombre?: string; interes?: string; mensaje?: string } = {}) =>
  [
    `Hola, quiero información sobre clases de refuerzo. Grado: ${grado}. Materia: ${materia}.`,
    extra.nombre && `Me llamo ${extra.nombre}.`,
    extra.interes && `Me interesa: ${extra.interes}.`,
    extra.mensaje,
  ].filter(Boolean).join(" ");

export const mensajePlan = (plan: string) =>
  `Hola, quiero información sobre el plan ${plan}.`;

export const mensajeExplorador = (estudiantes: number, precio: string) =>
  estudiantes === 1
    ? `Hola, quiero el plan Explorador para 1 estudiante (${precio} COP al mes).`
    : `Hola, quiero el plan Explorador para ${estudiantes} estudiantes (${precio} COP al mes).`;

export const mensajePlanConClases = (plan: string, clases: number, precio: string) =>
  `Hola, quiero el plan ${plan} con ${clases} clases de una hora al mes (${precio} COP).`;
