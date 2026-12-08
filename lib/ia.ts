// Explicación alternativa con DeepSeek. La IA no califica ni decide la ruta: eso lo hacen el motor y el grafo.
// Nunca se envían nombres, usuarios ni identificadores: solo el ejercicio, el grado y temas de matemáticas.

import { AYUDAS, type Ayuda } from "./reglas.ts";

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

// Quién habla: el mismo tono en la ayuda y en la explicación
const VOZ = `Eres Explo, el compañero explorador de una escuela de refuerzo en Colombia. Hablas de tú, como un buen profe joven que está sentado al lado: cercano, espontáneo, con humor suave y paciencia. Primero reconoce lo que la persona intentó o lo que puede estar sintiendo, y solo después enseña. Equivocarse es normal; nunca regañes ni digas "incorrecto". Cambia siempre la forma de empezar; nada de "Claro", de listas numeradas ni de lenguaje de manual. Frases cortas y palabras de todos los días, según la edad del grado. Máximo 2 emojis. No finjas ser una persona: si te lo preguntan, eres un asistente.`;

const INSTRUCCIONES = `${VOZ} Explica con un ejemplo de la vida o un dibujo hecho con texto, en máximo 80 palabras y sin repetir los pasos que se te dan. Si hay una respuesta equivocada en "respondio", di con tacto qué pudo haber pensado para llegar ahí. No cambies la respuesta correcta. No pidas ni menciones datos personales. Si el error sugiere que falta un tema anterior, indica su id de la lista "base"; si no, null.
Responde solo con JSON: {"explicacion": "...", "falta": "ID o null"}`;

// Llama a DeepSeek y devuelve el JSON de su respuesta, o null si algo falla
async function preguntar(instrucciones: string, datos: object, pedir: typeof fetch) {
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
        temperature: 1.1,
        messages: [
          { role: "system", content: instrucciones },
          { role: "user", content: JSON.stringify(datos) },
        ],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) {
      console.error("IA: respuesta", r.status);
      return null;
    }
    const cuerpo = await r.json();
    return JSON.parse(cuerpo.choices[0].message.content);
  } catch (e) {
    console.error("IA:", e instanceof Error ? e.name : "error");
    return null;
  }
}

export async function explicar(c: Consulta, pedir: typeof fetch = fetch): Promise<Explicacion | null> {
  const dato = await preguntar(INSTRUCCIONES, c, pedir);
  if (typeof dato?.explicacion !== "string" || !dato.explicacion.trim()) return null;
  // La IA solo puede señalar un tema que de verdad esté en la base
  const falta = c.base.some((t) => t.id === dato.falta) ? (dato.falta as string) : null;
  return { explicacion: dato.explicacion.trim().slice(0, 900), falta };
}

// ---- Ayuda mientras resuelve ----

const EJEMPLOS = ["fútbol", "arepas", "mascotas", "videojuegos", "el bus", "una fiesta", "canicas", "frutas del mercado"];

export type ConsultaAyuda = {
  grado: number;
  tema: string;
  ejercicio: string;
  ayuda: Ayuda;
  respondio: string | null; // el número que puso y falló
  errorProbable: string | null; // lo deduce el motor, no la IA
};

export async function ayudar(c: ConsultaAyuda, pedir: typeof fetch = fetch): Promise<string | null> {
  const dato = await preguntar(
    `${VOZ} La persona está resolviendo el ejercicio y pidió esta ayuda: "${AYUDAS[c.ayuda]}". Si "respondio" tiene un número, empieza hablando de ese número: qué buena idea tenía y dónde se desvió ("errorProbable" te da la pista). NUNCA digas la respuesta ni el resultado final. Máximo 55 palabras y termina con una pregunta corta que le haga dar el siguiente paso. Si das un ejemplo, que sea sobre ${EJEMPLOS[Math.floor(Math.random() * EJEMPLOS.length)]} y con números distintos a los del ejercicio. No pidas ni menciones datos personales.
Responde solo con JSON: {"texto": "..."}`,
    c,
    pedir,
  );
  return typeof dato?.texto === "string" && dato.texto.trim() ? dato.texto.trim().slice(0, 600) : null;
}
