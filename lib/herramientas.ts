// Motor puro de las herramientas gratuitas en /aprende (tablas, fracciones y cronómetro).
// Sin IA, sin base de datos y sin guardar datos del visitante.

export type SlugHerramienta = "tablas" | "fracciones" | "cronometro";

export type InfoHerramienta = {
  slug: SlugHerramienta;
  titulo: string;
  subtitulo: string;
  icono: string;
  color: "teal" | "pink" | "orange";
  resumen: string;
};

export const HERRAMIENTAS_GRATIS: readonly InfoHerramienta[] = [
  {
    slug: "tablas",
    titulo: "Tablas de multiplicar",
    subtitulo: "Explora arreglos visuales y practica del 0 al 12",
    icono: "✖️",
    color: "teal",
    resumen: "Mira cada multiplicación como filas y columnas iguales y ponte a prueba sin presión.",
  },
  {
    slug: "fracciones",
    titulo: "Laboratorio de fracciones",
    subtitulo: "Visualiza, simplifica, compara y opera fracciones",
    icono: "🧩",
    color: "pink",
    resumen: "Prueba con positivos, negativos y ceros: ve el dibujo, el decimal exacto o aproximado y cada paso.",
  },
  {
    slug: "cronometro",
    titulo: "Cronómetro de estudio",
    subtitulo: "Bloques de tiempo con pausas y contador de vueltas",
    icono: "⏱️",
    color: "orange",
    resumen: "Mide tus sesiones de práctica o programa bloques con descanso saludable.",
  },
];

export const herramientaPorSlug = (slug: string): InfoHerramienta | undefined =>
  HERRAMIENTAS_GRATIS.find((h) => h.slug === slug);

// ---- 1. Tablas de multiplicar ----

export type FilaTabla = {
  a: number;
  b: number;
  producto: number;
};

export function generarTabla(tabla: number): FilaTabla[] {
  const n = Math.max(0, Math.min(12, Math.trunc(Number.isFinite(tabla) ? tabla : 0)));
  return Array.from({ length: 13 }, (_, b) => ({ a: n, b, producto: n * b }));
}

export function explicarMultiplicacion(a: number, b: number): string {
  if (a === 0 || b === 0) return "Todo número multiplicado por 0 es igual a 0.";
  if (a === 1 || b === 1) return `Multiplicar por 1 deja el número igual: ${a} × ${b} = ${a * b}.`;
  if (a === b) return `Es un cuadrado perfecto: ${a} filas de ${b} cuadritos forman ${a * b} (${a}² = ${a * b}).`;
  return `${a} grupos de ${b} dan ${a * b}. Por propiedad conmutativa, ${b} × ${a} también es ${a * b}.`;
}

export function evaluarMultiplicacion(
  a: number,
  b: number,
  respuesta: number,
): { valido: boolean; acierto: boolean; mensaje: string } {
  if (!Number.isInteger(respuesta)) {
    return { valido: false, acierto: false, mensaje: "Escribe un número entero para revisar." };
  }
  const exacto = a * b;
  if (respuesta === exacto) {
    return { valido: true, acierto: true, mensaje: `¡Exacto! ${a} × ${b} = ${exacto}.` };
  }
  if (a === 0 || b === 0) {
    return { valido: true, acierto: false, mensaje: "Recuerda: cualquier número multiplicado por 0 siempre da 0." };
  }
  if (b > 1 && respuesta === a * (b - 1)) {
    return { valido: true, acierto: false, mensaje: `Casi: ${a} × ${b - 1} = ${a * (b - 1)}. Te faltó sumar ${a} una vez más.` };
  }
  if (respuesta === a * (b + 1)) {
    return { valido: true, acierto: false, mensaje: `Te pasaste por un grupo: ${a} × ${b + 1} = ${a * (b + 1)}. Quita ${a}.` };
  }
  if (a === 1 || b === 1) {
    return { valido: true, acierto: false, mensaje: "Recuerda: multiplicar por 1 deja el número igual." };
  }
  return { valido: true, acierto: false, mensaje: `Todavía no. Cuenta ${a} grupos de ${b} (de ${b} en ${b}).` };
}

// ---- 2. Laboratorio de fracciones ----

const LIMITE_ENTERO = 1_000_000;

export function mcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

export const mcm = (a: number, b: number): number => {
  const xa = Math.abs(Math.trunc(a));
  const xb = Math.abs(Math.trunc(b));
  if (xa === 0 || xb === 0) return 0;
  return (xa / mcd(xa, xb)) * xb;
};

function infoDecimalBase10(denReducido: number): { exacto: boolean; decimales: number } {
  let d = Math.abs(Math.trunc(denReducido));
  if (d <= 0) return { exacto: false, decimales: 0 };
  let dos = 0;
  let cinco = 0;
  while (d % 2 === 0) {
    d /= 2;
    dos++;
  }
  while (d % 5 === 0) {
    d /= 5;
    cinco++;
  }
  const decimales = Math.max(dos, cinco);
  return { exacto: d === 1, decimales };
}

export const esDecimalExacto = (denReducido: number): boolean => infoDecimalBase10(denReducido).exacto;

const normalizarCero = (n: number): number => (Object.is(n, -0) || n === 0 ? 0 : n);

export function formatearNumeroEs(n: number, maxDecimales = 4): string {
  const limpio = normalizarCero(n);
  const neg = limpio < 0;
  const abs = Math.abs(limpio);
  const texto = Number.isInteger(abs)
    ? String(abs)
    : abs.toFixed(maxDecimales).replace(/\.?0+$/, "").replace(".", ",");
  return neg ? `−${texto}` : texto;
}

export function formatearFraccionTexto(n: number, d: number, forzarFraccion = false): string {
  const nn = normalizarCero(n);
  const dd = normalizarCero(d);
  if (dd === 0) return "indefinida";
  const neg = (nn < 0) !== (dd < 0);
  const absN = Math.abs(nn);
  const absD = Math.abs(dd);
  if (absN === 0) return forzarFraccion ? `0/${absD}` : "0";
  const cuerpo = absD === 1 && !forzarFraccion ? String(absN) : `${absN}/${absD}`;
  return neg ? `−${cuerpo}` : cuerpo;
}

export type AnalisisFraccion =
  | { ok: false; error: string }
  | {
      ok: true;
      numNorm: number;
      denNorm: number;
      numReducido: number;
      denReducido: number;
      simplificada: boolean;
      enteroExacto: number | null;
      tipo: "cero" | "entero" | "propia" | "impropia";
      descripcionTipo: string;
      notaSigno: string | null;
      mixto: {
        negativo: boolean;
        enteroAbs: number;
        resto: number;
        den: number;
        explicacion: string;
      } | null;
      decimalExacto: boolean;
      decimalTexto: string;
      porcentajeTexto: string;
    };

export function analizarFraccion(n: number, d: number): AnalisisFraccion {
  if (!Number.isInteger(n) || !Number.isInteger(d) || Math.abs(n) > LIMITE_ENTERO || Math.abs(d) > LIMITE_ENTERO) {
    return { ok: false, error: "Escribe números enteros entre −1.000.000 y 1.000.000." };
  }
  if (d === 0) {
    return { ok: false, error: "El denominador no puede ser 0: no existe la división entre cero." };
  }

  let notaSigno: string | null = null;
  if (n === 0 && d < 0) {
    notaSigno = "0 dividido entre un número negativo sigue valiendo 0 (sin signo).";
  } else if (n > 0 && d < 0) {
    notaSigno = "Un positivo entre un negativo da negativo: el signo − pasa adelante.";
  } else if (n < 0 && d < 0) {
    notaSigno = "Negativo entre negativo da positivo.";
  }

  const numNorm = normalizarCero(d < 0 ? -n : n);
  const denNorm = Math.abs(d);

  if (numNorm === 0) {
    return {
      ok: true,
      numNorm: 0,
      denNorm,
      numReducido: 0,
      denReducido: 1,
      simplificada: false,
      enteroExacto: 0,
      tipo: "cero",
      descripcionTipo: "Vale 0 (cero)",
      notaSigno,
      mixto: null,
      decimalExacto: true,
      decimalTexto: "= 0",
      porcentajeTexto: "= 0 %",
    };
  }

  const g = mcd(numNorm, denNorm);
  const numReducido = normalizarCero(numNorm / g);
  const denReducido = denNorm / g;
  const absN = Math.abs(numReducido);
  const neg = numReducido < 0;
  const enteroExacto = denReducido === 1 ? numReducido : null;

  let tipo: "entero" | "propia" | "impropia";
  let descripcionTipo: string;
  if (denReducido === 1) {
    tipo = "entero";
    descripcionTipo = neg ? "Número entero negativo" : "Número entero exacto";
  } else if (absN < denReducido) {
    tipo = "propia";
    descripcionTipo = neg ? "Fracción propia negativa (entre −1 y 0)" : "Fracción propia positiva (entre 0 y 1)";
  } else {
    tipo = "impropia";
    descripcionTipo = neg ? "Fracción impropia negativa (menor que −1)" : "Fracción impropia positiva (mayor que 1)";
  }

  const mixto =
    denReducido > 1 && absN > denReducido
      ? (() => {
          const enteroAbs = Math.floor(absN / denReducido);
          const resto = absN % denReducido;
          return {
            negativo: neg,
            enteroAbs,
            resto,
            den: denReducido,
            explicacion: neg
              ? `equivale a −(${enteroAbs} + ${resto}/${denReducido})`
              : `equivale a ${enteroAbs} + ${resto}/${denReducido}`,
          };
        })()
      : null;

  const infoDec = infoDecimalBase10(denReducido);
  const valor = numReducido / denReducido;
  let decimalExacto = infoDec.exacto && infoDec.decimales <= 6;
  let decimalTexto: string;
  if (decimalExacto) {
    const absDec = (absN / denReducido).toFixed(infoDec.decimales).replace(".", ",");
    decimalTexto = `= ${neg ? "−" : ""}${absDec}`;
  } else {
    const aprox = Math.abs(valor).toFixed(3).replace(".", ",");
    decimalExacto = false;
    decimalTexto = aprox === "0,000" ? (neg ? "≈ −0 (muy cercano a 0)" : "≈ 0 (muy cercano a 0)") : `≈ ${neg ? "−" : ""}${aprox}`;
  }

  const infoPct = infoDecimalBase10(denReducido);
  const pctExacto = infoPct.exacto && infoPct.decimales <= 4;
  const pctTexto = pctExacto
    ? `= ${formatearNumeroEs(valor * 100, 4)} %`
    : `≈ ${formatearNumeroEs(Number((valor * 100).toFixed(1)), 1)} %`;

  return {
    ok: true,
    numNorm,
    denNorm,
    numReducido,
    denReducido,
    simplificada: g > 1,
    enteroExacto,
    tipo,
    descripcionTipo,
    notaSigno,
    mixto,
    decimalExacto,
    decimalTexto,
    porcentajeTexto: pctTexto,
  };
}

export type OperacionFraccion = "sumar" | "restar" | "multiplicar" | "dividir" | "comparar";

export type ResultadoOperacionFraccion =
  | { ok: false; error: string }
  | {
      ok: true;
      op: "comparar";
      simbolo: "<" | "=" | ">";
      comun: number;
      izqAjustado: number;
      derAjustado: number;
      resumen: string;
      pasos: string[];
    }
  | {
      ok: true;
      op: Exclude<OperacionFraccion, "comparar">;
      resultado: Extract<AnalisisFraccion, { ok: true }>;
      resumen: string;
      pasos: string[];
    };

const conParen = (n: number, d: number) => {
  const txt = formatearFraccionTexto(n, d, true);
  return n < 0 ? `(${txt})` : txt;
};

export function operarFracciones(
  a: number,
  b: number,
  c: number,
  d: number,
  op: OperacionFraccion,
): ResultadoOperacionFraccion {
  if (
    !Number.isInteger(a) ||
    !Number.isInteger(b) ||
    !Number.isInteger(c) ||
    !Number.isInteger(d) ||
    Math.abs(a) > 10_000 ||
    Math.abs(b) > 10_000 ||
    Math.abs(c) > 10_000 ||
    Math.abs(d) > 10_000
  ) {
    return { ok: false, error: "Usa números enteros entre −10.000 y 10.000." };
  }
  if (b === 0 || d === 0) {
    return { ok: false, error: "Ningún denominador puede ser 0: no existe la división entre cero." };
  }

  // Normalizamos denominadores positivos antes de comparar u operar para no invertir desigualdades ni signos
  const a1 = normalizarCero(b < 0 ? -a : a);
  const b1 = Math.abs(b);
  const c1 = normalizarCero(d < 0 ? -c : c);
  const d1 = Math.abs(d);

  const f1 = formatearFraccionTexto(a1, b1, true);
  const f2Paren = conParen(c1, d1);

  if (op === "comparar") {
    const m = mcm(b1, d1);
    const na = a1 * (m / b1);
    const nc = c1 * (m / d1);
    const simbolo: "<" | "=" | ">" = na < nc ? "<" : na > nc ? ">" : "=";
    const palabras = simbolo === "<" ? "es menor que" : simbolo === ">" ? "es mayor que" : "es igual a";
    return {
      ok: true,
      op: "comparar",
      simbolo,
      comun: m,
      izqAjustado: na,
      derAjustado: nc,
      resumen: `${f1} ${simbolo} ${formatearFraccionTexto(c1, d1, true)}`,
      pasos: [
        `Pasamos ambas a denominador común ${m}: ${f1} = ${formatearFraccionTexto(na, m, true)} y ${formatearFraccionTexto(c1, d1, true)} = ${formatearFraccionTexto(nc, m, true)}.`,
        `Comparamos los numeradores: ${formatearNumeroEs(na)} ${palabras} ${formatearNumeroEs(nc)}.`,
      ],
    };
  }

  if (op === "sumar" || op === "restar") {
    const m = mcm(b1, d1);
    const na = a1 * (m / b1);
    const nc = c1 * (m / d1);
    const resN = op === "sumar" ? na + nc : na - nc;
    const analisis = analizarFraccion(resN, m);
    if (!analisis.ok) return analisis;
    const signoOp = op === "sumar" ? "+" : "−";
    const finalTxt = formatearFraccionTexto(analisis.numReducido, analisis.denReducido);
    const pasos = [
      `Denominador común: ${m}. Convertimos: ${f1} = ${formatearFraccionTexto(na, m, true)} y ${formatearFraccionTexto(c1, d1, true)} = ${formatearFraccionTexto(nc, m, true)}.`,
      `Operamos arriba conservando el ${m} abajo: ${formatearFraccionTexto(na, m, true)} ${signoOp} ${conParen(nc, m)} = ${formatearFraccionTexto(resN, m, true)}.`,
    ];
    if (analisis.simplificada || analisis.denReducido === 1 || resN === 0) {
      pasos.push(`Simplificando, el resultado exacto es ${finalTxt}.`);
    }
    return {
      ok: true,
      op,
      resultado: analisis,
      resumen: `${f1} ${signoOp} ${f2Paren} = ${finalTxt}`,
      pasos,
    };
  }

  if (op === "multiplicar") {
    const resN = a1 * c1;
    const resD = b1 * d1;
    const analisis = analizarFraccion(resN, resD);
    if (!analisis.ok) return analisis;
    const finalTxt = formatearFraccionTexto(analisis.numReducido, analisis.denReducido);
    const pasos = [
      `Multiplicamos numerador con numerador y denominador con denominador: (${formatearNumeroEs(a1)} × ${formatearNumeroEs(c1)}) / (${b1} × ${d1}) = ${formatearFraccionTexto(resN, resD, true)}.`,
    ];
    if (analisis.simplificada || analisis.denReducido === 1 || resN === 0) {
      pasos.push(`Simplificando, queda ${finalTxt}.`);
    }
    return {
      ok: true,
      op,
      resultado: analisis,
      resumen: `${f1} × ${f2Paren} = ${finalTxt}`,
      pasos,
    };
  }

  // División
  if (c1 === 0) {
    return { ok: false, error: "No se puede dividir entre 0 (la segunda fracción vale 0)." };
  }
  const invN = c1 < 0 ? -d1 : d1;
  const invD = Math.abs(c1);
  const resN = a1 * invN;
  const resD = b1 * invD;
  const analisis = analizarFraccion(resN, resD);
  if (!analisis.ok) return analisis;
  const finalTxt = formatearFraccionTexto(analisis.numReducido, analisis.denReducido);
  const pasos = [
    `Dividir por ${formatearFraccionTexto(c1, d1, true)} equivale a multiplicar por su recíproco ${conParen(invN, invD)}.`,
    `${f1} × ${conParen(invN, invD)} = ${formatearFraccionTexto(resN, resD, true)}.`,
  ];
  if (analisis.simplificada || analisis.denReducido === 1 || resN === 0) {
    pasos.push(`Simplificando, el resultado exacto es ${finalTxt}.`);
  }
  return {
    ok: true,
    op: "dividir",
    resultado: analisis,
    resumen: `${f1} ÷ ${f2Paren} = ${finalTxt}`,
    pasos,
  };
}

// ---- 3. Cronómetro y temporizador ----

export const MINUTOS_MIN = 1;
export const MINUTOS_MAX = 90;
export const PRESETS_MINUTOS = [5, 10, 15, 25] as const;

export function ajustarMinutos(actual: number, delta: number): number {
  const base = Number.isFinite(actual) ? Math.trunc(actual) : MINUTOS_MIN;
  const d = Number.isFinite(delta) ? Math.trunc(delta) : 0;
  return Math.max(MINUTOS_MIN, Math.min(MINUTOS_MAX, base + d));
}

export const restanteMs = (finEn: number, ahora: number): number => Math.max(0, finEn - ahora);

export function formatearTiempo(ms: number, opciones?: { conDecimas?: boolean; redondearArriba?: boolean }): string {
  const acotado = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const conDecimas = opciones?.conDecimas ?? false;
  if (conDecimas) {
    const decimasTotales = Math.floor(acotado / 100);
    const decima = decimasTotales % 10;
    const segundosTotales = Math.floor(decimasTotales / 10);
    const min = Math.floor(segundosTotales / 60);
    const seg = segundosTotales % 60;
    return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}.${decima}`;
  }
  const segundosTotales = opciones?.redondearArriba ? Math.ceil(acotado / 1000) : Math.floor(acotado / 1000);
  const min = Math.floor(segundosTotales / 60);
  const seg = segundosTotales % 60;
  return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}
