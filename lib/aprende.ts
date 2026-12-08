// Catálogo y motor de las lecciones gratuitas en /aprende.
// Contenido propio: sin IA, sin base de datos y sin guardar datos del visitante.

export type SlugLeccion = "sumar-fracciones" | "enteros-recta" | "ecuaciones-balanza";

export type InfoLeccion = {
  slug: SlugLeccion;
  titulo: string;
  subtitulo: string;
  grados: string;
  duracion: string;
  icono: string;
  color: "teal" | "pink" | "orange";
  resumen: string;
  paraQueSirve: string;
  estaciones: readonly [string, string, string, string, string];
};

export const LECCIONES_GRATIS: readonly InfoLeccion[] = [
  {
    slug: "sumar-fracciones",
    titulo: "Sumar fracciones con distinto denominador",
    subtitulo: "Corta barras en partes iguales antes de contar",
    grados: "5° a 7°",
    duracion: "5 min",
    icono: "🍫",
    color: "pink",
    resumen: "Descubre por qué no se suman los números de abajo y arma la barra común paso a paso.",
    paraQueSirve: "Para repartir comida, medir ingredientes o juntar tiempos: media hora más un cuarto de hora son tres cuartos de hora.",
    estaciones: ["El reto", "Corta", "Junta", "Entiende", "Practica"],
  },
  {
    slug: "enteros-recta",
    titulo: "Sumar y restar números enteros",
    subtitulo: "Muévete por la recta numérica y cruza el cero",
    grados: "6° y 7°",
    duracion: "5 min",
    icono: "🧭",
    color: "teal",
    resumen: "Acompaña un ascensor con sótanos para entender qué significa bajar por debajo de cero y volver a subir.",
    paraQueSirve: "Para leer temperaturas bajo cero, pisos de parqueaderos subterráneos, saldos o diferencias de altura.",
    estaciones: ["El reto", "Muévete", "Cruza el 0", "Entiende", "Practica"],
  },
  {
    slug: "ecuaciones-balanza",
    titulo: "Resolver ecuaciones con una balanza",
    subtitulo: "Mantén el equilibrio para descubrir el valor oculto",
    grados: "7° y 8°",
    duracion: "5 min",
    icono: "⚖️",
    color: "orange",
    resumen: "Quita pesos iguales de ambos platillos y reparte entre cajas iguales sin que la balanza se incline.",
    paraQueSirve: "Para calcular cuánto vale un artículo en un combo, repartir cuentas o resolver problemas donde falta un dato.",
    estaciones: ["El reto", "Quita igual", "Reparte", "Entiende", "Practica"],
  },
];

export const leccionPorSlug = (slug: string): InfoLeccion | undefined =>
  LECCIONES_GRATIS.find((l) => l.slug === slug);

// ---- Lección 1: Fracciones ----

export type EjercicioFraccion = readonly [number, number, number, number];

export const EJERCICIOS_FRACCIONES: readonly EjercicioFraccion[] = [
  [1, 2, 1, 4],
  [2, 3, 1, 6],
  [1, 3, 1, 4],
];

const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : a);
export const mcm = (a: number, b: number): number => (a * b) / mcd(a, b);
export const cortesCalzan = (cortes: number, d1: number, d2: number): boolean =>
  cortes > 0 && cortes % d1 === 0 && cortes % d2 === 0;

export type ResultadoFraccion = {
  valido: boolean;
  acierto: boolean;
  resuelto: boolean;
  mostrarCorte: boolean;
  mensaje: string;
  detalle?: { m: number; n1: number; n2: number; total: number };
};

export function evaluarFraccion(
  ej: EjercicioFraccion,
  num: number,
  den: number,
  intentosPrevios: number,
): ResultadoFraccion {
  const [a, b, c, d] = ej;
  if (!Number.isInteger(num) || !Number.isInteger(den) || num <= 0 || den <= 0) {
    return {
      valido: false,
      acierto: false,
      resuelto: false,
      mostrarCorte: intentosPrevios >= 2,
      mensaje: "Escribe un número entero positivo arriba y otro abajo.",
    };
  }
  const m = mcm(b, d);
  const n1 = (a * m) / b;
  const n2 = (c * m) / d;
  const total = n1 + n2;
  const detalle = { m, n1, n2, total };

  if (num * m === total * den) {
    return {
      valido: true,
      acierto: true,
      resuelto: true,
      mostrarCorte: true,
      mensaje: "¡Correcto! Ya encontraste el tamaño común.",
      detalle,
    };
  }

  const intento = intentosPrevios + 1;
  if (intento >= 3) {
    return {
      valido: true,
      acierto: false,
      resuelto: true,
      mostrarCorte: true,
      mensaje: `Lo hacemos juntos: cortamos en ${m} partes iguales (${n1}/${m} + ${n2}/${m}) y sumamos los de arriba: ${total}/${m}.`,
      detalle,
    };
  }
  if (intento === 2) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarCorte: true,
      mensaje: `Mira el dibujo: ya cortamos las dos barras en ${m} partes. ¿Cuántos pedazos pintados hay en total?`,
      detalle,
    };
  }
  if (num === a + c && den === b + d) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarCorte: false,
      mensaje: "Sumaste los de arriba y también los de abajo. Busca un número en que calcen los dos cortes.",
      detalle,
    };
  }
  if (den === m && num === a + c) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarCorte: false,
      mensaje: `El ${m} abajo está muy bien. Ahora cuenta cuántos pedazos pintados quedan al cortar en ${m}.`,
      detalle,
    };
  }
  return {
    valido: true,
    acierto: false,
    resuelto: false,
    mostrarCorte: false,
    mensaje: "Todavía no. Corta primero ambas barras en partes del mismo tamaño.",
    detalle,
  };
}

// ---- Lección 2: Números enteros ----

export type EjercicioEntero = {
  inicio: number;
  cambio: number;
  enunciado: string;
};

export const EJERCICIOS_ENTEROS: readonly EjercicioEntero[] = [
  { inicio: -3, cambio: 7, enunciado: "-3 + 7" },
  { inicio: 2, cambio: -6, enunciado: "2 - 6" },
  { inicio: -2, cambio: -3, enunciado: "-2 - 3" },
];

export type ResultadoEntero = {
  valido: boolean;
  acierto: boolean;
  resuelto: boolean;
  mostrarSaltos: boolean;
  mensaje: string;
  correcta?: number;
};

export function evaluarEntero(
  ej: EjercicioEntero,
  respuesta: number,
  intentosPrevios: number,
): ResultadoEntero {
  if (!Number.isInteger(respuesta)) {
    return {
      valido: false,
      acierto: false,
      resuelto: false,
      mostrarSaltos: intentosPrevios >= 2,
      mensaje: "Escribe un número entero (puede tener signo −).",
    };
  }
  const correcta = ej.inicio + ej.cambio;
  const direccion = ej.cambio >= 0 ? "subes" : "bajas";
  if (respuesta === correcta) {
    return {
      valido: true,
      acierto: true,
      resuelto: true,
      mostrarSaltos: true,
      mensaje: `¡Exacto! Empiezas en ${ej.inicio} y ${direccion} ${Math.abs(ej.cambio)} hasta llegar a ${correcta}.`,
      correcta,
    };
  }

  const intento = intentosPrevios + 1;
  if (intento >= 3) {
    return {
      valido: true,
      acierto: false,
      resuelto: true,
      mostrarSaltos: true,
      mensaje: `Mira el camino: arrancas en ${ej.inicio} y ${direccion} ${Math.abs(ej.cambio)} pasos. Terminas en ${correcta}.`,
      correcta,
    };
  }
  if (intento === 2) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarSaltos: true,
      mensaje: `Dibujamos el salto desde ${ej.inicio}: cuenta ${Math.abs(ej.cambio)} pasos hacia la ${ej.cambio >= 0 ? "derecha" : "izquierda"}. ¿En qué número cae?`,
      correcta,
    };
  }
  if (correcta !== 0 && respuesta === -correcta) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarSaltos: false,
      mensaje: `Estás muy cerca, pero quedaste del otro lado del 0. Revisa hacia qué lado apunta la operación.`,
      correcta,
    };
  }
  if (ej.inicio < 0 && ej.cambio > 0 && respuesta === Math.abs(ej.inicio) + ej.cambio) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarSaltos: false,
      mensaje: `Ojo: no empezaste en ${Math.abs(ej.inicio)}, sino en ${ej.inicio} (debajo de 0). Primero subes hasta llegar a 0.`,
      correcta,
    };
  }
  return {
    valido: true,
    acierto: false,
    resuelto: false,
    mostrarSaltos: false,
    mensaje: `Todavía no. Ubícate en ${ej.inicio} y cuenta ${Math.abs(ej.cambio)} ${ej.cambio >= 0 ? "hacia arriba (+)" : "hacia abajo (−)"}.`,
    correcta,
  };
}

// ---- Lección 3: Ecuaciones con balanza ----

export type EjercicioEcuacion = {
  a: number;
  b: number;
  c: number;
  x: number;
  texto: string;
};

export const EJERCICIOS_ECUACIONES: readonly EjercicioEcuacion[] = [
  { a: 1, b: 4, c: 11, x: 7, texto: "x + 4 = 11" },
  { a: 2, b: 1, c: 9, x: 4, texto: "2x + 1 = 9" },
  { a: 3, b: -2, c: 10, x: 4, texto: "3x − 2 = 10" },
];

export function estadoBalanza(
  izqCajas: number,
  izqPesas: number,
  derPesas: number,
  valorCaja = 4,
): "equilibrio" | "izquierda" | "derecha" {
  const izq = izqCajas * valorCaja + izqPesas;
  if (izq === derPesas) return "equilibrio";
  return izq > derPesas ? "izquierda" : "derecha";
}

export type ResultadoEcuacion = {
  valido: boolean;
  acierto: boolean;
  resuelto: boolean;
  mostrarPaso: boolean;
  mensaje: string;
  correcta?: number;
};

export function evaluarEcuacion(
  ej: EjercicioEcuacion,
  respuesta: number,
  intentosPrevios: number,
): ResultadoEcuacion {
  if (!Number.isInteger(respuesta)) {
    return {
      valido: false,
      acierto: false,
      resuelto: false,
      mostrarPaso: intentosPrevios >= 2,
      mensaje: "Escribe el número entero que vale x.",
    };
  }
  const despeje = ej.c - ej.b;
  const pasoTexto =
    ej.b >= 0
      ? `quitamos ${ej.b} de ambos lados (${ej.a === 1 ? "x" : `${ej.a}x`} = ${despeje})`
      : `sumamos ${Math.abs(ej.b)} a ambos lados (${ej.a === 1 ? "x" : `${ej.a}x`} = ${despeje})`;

  if (respuesta === ej.x) {
    return {
      valido: true,
      acierto: true,
      resuelto: true,
      mostrarPaso: true,
      mensaje: `¡Equilibrio perfecto! ${ej.a === 1 ? "" : `${ej.a} × `}${ej.x} ${ej.b >= 0 ? `+ ${ej.b}` : `− ${Math.abs(ej.b)}`} = ${ej.c}.`,
      correcta: ej.x,
    };
  }

  const intento = intentosPrevios + 1;
  if (intento >= 3) {
    return {
      valido: true,
      acierto: false,
      resuelto: true,
      mostrarPaso: true,
      mensaje: `Así se resuelve: ${pasoTexto}${ej.a > 1 ? ` y repartimos entre ${ej.a} cajas: x = ${ej.x}` : ""}.`,
      correcta: ej.x,
    };
  }
  if (intento === 2) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarPaso: true,
      mensaje: `Primer paso hecho: ${pasoTexto}. ${ej.a > 1 ? `¿Cuánto queda en cada una de las ${ej.a} cajas?` : "¿Cuánto vale x?"}`,
      correcta: ej.x,
    };
  }
  if ((ej.b > 0 && respuesta === ej.c + ej.b) || (ej.b < 0 && respuesta === ej.c - Math.abs(ej.b))) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarPaso: false,
      mensaje: `Hiciste la operación al revés: si hay ${ej.b > 0 ? `+ ${ej.b}` : `− ${Math.abs(ej.b)}`} en la izquierda, usa la contraria para equilibrar.`,
      correcta: ej.x,
    };
  }
  if (ej.a > 1 && respuesta === despeje) {
    return {
      valido: true,
      acierto: false,
      resuelto: false,
      mostrarPaso: false,
      mensaje: `¡Vas bien! ${ej.a} cajas juntas pesan ${despeje}. Ahora reparte ${despeje} entre las ${ej.a} cajas.`,
      correcta: ej.x,
    };
  }
  return {
    valido: true,
    acierto: false,
    resuelto: false,
    mostrarPaso: false,
    mensaje: "Todavía no queda en equilibrio. Primero deja las cajas solas quitando o sumando lo mismo en ambos lados.",
    correcta: ej.x,
  };
}
