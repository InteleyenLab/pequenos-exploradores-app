// Enlaces a WhatsApp desde la web pública. No se guarda ningún dato.
export const NUMERO_WHATSAPP = "573007856514";

export const urlWhatsApp = (texto: string) =>
  `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`;

export const mensajeConsulta = (grado: string, materia: string) =>
  `Hola, quiero información sobre clases de refuerzo. Grado: ${grado}. Materia: ${materia}.`;

export const mensajePlan = (plan: string) =>
  `Hola, quiero información sobre el plan ${plan}.`;
