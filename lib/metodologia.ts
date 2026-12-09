// La metodología cambia por etapa: no se enseña igual a un niño de 1° que a una joven de 11°.
// Cada tema nuevo se escribe con la voz de su etapa. Las etapas también fijan el largo de las prácticas.
export type EtapaId = "inicial" | "primaria" | "media" | "avanzada";

export type Etapa = {
  id: EtapaId;
  nombre: string;
  grados: [number, number];
  enfoque: string;
  voz: string;
  ruta: string[];
  retosPorPractica: number;
};

// Cuántas respuestas puede durar un diagnóstico: más corto para los niños, más largo para quien se prepara para Saber 11
export const MAXIMO_POR_ETAPA: Record<EtapaId, number> = { inicial: 12, primaria: 16, media: 24, avanzada: 30 };

export const ETAPAS: Record<EtapaId, Etapa> = {
  inicial: {
    id: "inicial", nombre: "Explorando con las manos", grados: [1, 3],
    enfoque: "De lo que se toca a lo que se imagina. Se aprende jugando, con objetos conocidos y pasos muy cortos.",
    voz: "Frases cortas y cercanas. Fichas, frutas, juguetes y dibujos. Mucho ánimo y errores sin presión.",
    ruta: ["Mirar y tocar un ejemplo", "Jugar con la idea", "Contar o dibujar la respuesta", "Escribir el número"],
    retosPorPractica: 5,
  },
  primaria: {
    id: "primaria", nombre: "Descubriendo estrategias", grados: [4, 5],
    enfoque: "Se pasa de contar a razonar. Problemas de la vida diaria y trucos para resolverlos mejor.",
    voz: "Situaciones de la tienda, el deporte y la casa. Se explica el porqué de cada paso y se invita a descubrir la regla.",
    ruta: ["Un problema de la vida diaria", "Probar una estrategia", "Descubrir la regla", "Practicar variando los números"],
    retosPorPractica: 6,
  },
  media: {
    id: "media", nombre: "Razonando con reglas", grados: [6, 9],
    enfoque: "Se aprende el lenguaje de las matemáticas: definiciones, procedimientos y por qué funcionan.",
    voz: "Lenguaje matemático claro. Ejemplo resuelto, procedimiento ordenado y verificación del resultado.",
    ruta: ["Idea y definición breve", "Ejemplo resuelto paso a paso", "Ejercicio guiado", "Ejercicio solo y verificación"],
    retosPorPractica: 8,
  },
  avanzada: {
    id: "avanzada", nombre: "Modelando y preparando Saber 11", grados: [10, 11],
    enfoque: "Se modela, se interpreta y se justifica. Las matemáticas se conectan con funciones, datos reales y la prueba Saber 11.",
    voz: "Precisa y exigente. Se pide interpretar el resultado, comprobarlo y reconocer el tipo de pregunta de la prueba.",
    ruta: ["Situación o modelo", "Herramienta y procedimiento", "Resolución y comprobación", "Pregunta tipo Saber 11"],
    retosPorPractica: 10,
  },
};

export const etapaDe = (grado: number): Etapa =>
  grado <= 3 ? ETAPAS.inicial : grado <= 5 ? ETAPAS.primaria : grado <= 9 ? ETAPAS.media : ETAPAS.avanzada;
