// Explicación alternativa con DeepSeek. La IA no califica ni decide la ruta: eso lo hacen el motor y el grafo.
// Nunca se envían nombres, usuarios ni identificadores: solo el ejercicio, el grado y temas de matemáticas.

// En Hostinger la variable se llama DEEP
const clave = () => process.env.DEEPSEEK_API_KEY || process.env.DEEP;
export const iaActiva = () => !!clave();

export type Consulta = {
  grado: number;
  tema: string;
  ejercicio: string;
  respondio: string | null; // solo números ya validados, nunca texto libre
  correcta: string;
  pasos: string[];
  base: { id: string; nombre: string }[];
};
export type Explicacion = { explicacion: string; falta: string | null };

const INSTRUCCIONES = `Eres un tutor de matemáticas para estudiantes de Colombia. Explica en español sencillo, apropiado para el grado, con un ejemplo concreto o un dibujo hecho con texto, en máximo 90 palabras y sin repetir los pasos que se te dan. No cambies la respuesta correcta. No pidas ni menciones datos personales. Si el error sugiere que falta un tema anterior, indica su id de la lista "base"; si no, null.
Responde solo con JSON: {"explicacion": "...", "falta": "ID o null"}`;

export async function explicar(c: Consulta, pedir: typeof fetch = fetch): Promise<Explicacion | null> {
  const llave = clave();
  if (!llave) return null;
  try {
    const r = await pedir("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${llave}` },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
        thinking: { type: "disabled" },
        response_format: { type: "json_object" },
        max_tokens: 500,
        messages: [
          { role: "system", content: INSTRUCCIONES },
          { role: "user", content: JSON.stringify(c) },
        ],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) {
      console.error("IA: respuesta", r.status);
      return null;
    }
    const cuerpo = await r.json();
    const dato = JSON.parse(cuerpo.choices[0].message.content);
    if (typeof dato.explicacion !== "string" || !dato.explicacion.trim()) return null;
    // La IA solo puede señalar un tema que de verdad esté en la base
    const falta = c.base.some((t) => t.id === dato.falta) ? (dato.falta as string) : null;
    return { explicacion: dato.explicacion.trim().slice(0, 900), falta };
  } catch (e) {
    console.error("IA:", e instanceof Error ? e.name : "error");
    return null;
  }
}
