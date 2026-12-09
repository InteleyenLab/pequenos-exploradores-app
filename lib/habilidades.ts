// Temas de 1° a 11° que se suman a los 17 originales. Cada uno trae ejercicio, pista, pasos y explicación.
// BORRADOR pendiente de revisión de la docente (T3.8). Redacción y ejercicios propios.
import { entre, F, frac, uno, type Fraccion } from "./fracciones.ts";
import { EJERCICIOS_INICIAL } from "./ejercicios-inicial.ts";
import { EJERCICIOS_PRIMARIA } from "./ejercicios-primaria.ts";
import { EJERCICIOS_MEDIA } from "./ejercicios-media.ts";
import { EJERCICIOS_MEDIA2 } from "./ejercicios-media2.ts";
import { EJERCICIOS_AVANZADA } from "./ejercicios-avanzada.ts";
import type { SkillNuevo } from "./temas.ts";

export type ItemBruto = {
  texto: string;
  respuesta: Fraccion;
  errores: [Fraccion | null, string][];
  datos: Record<string, number | string>;
};

type Datos = Record<string, number | string>;
export type Extra = {
  nombre: string;
  ensenar: string;
  instruccion: string;
  explicacion: string;
  pista: string;
  pasos: (d: Datos, respuesta: string) => string[];
  item: (r: () => number) => ItemBruto;
  decimal?: boolean;
};

const n = (v: number | string) => Number(v);
const coma = (x: number) => String(x).replace(".", ",");

type SkillOriginal =
  | "SUM1" | "RES1" | "SEC1"
  | "SUM2" | "RES2" | "VAL2"
  | "MUL3" | "VAL3" | "PER3"
  | "ARE4" | "TIE4"
  | "DEC5" | "PRO5" | "ANG5"
  | "POR6" | "PRP7"
  | "POT8" | "RAI8"
  | "PIT9" | "FUN9"
  | "SIS10" | "TRG10"
  | "CUA11" | "PRB11" | "SUC11";

const ORIGINALES: Record<SkillOriginal, Extra> = {
  SUM1: {
    nombre: "Sumar hasta 20", instruccion: "¿Cuánto es?",
    ensenar: "Juntar objetos reales y contar todo. Luego contar desde el número mayor.",
    explicacion: "Sumar es juntar. Empieza en el número más grande y cuenta los que faltan.",
    pista: "Pon el número grande en tu cabeza y cuenta con los dedos el otro.",
    pasos: (d, res) => [`Empieza en ${d.a}.`, `Cuenta ${d.b} más.`, `Llegas a ${res}.`],
    item(r) {
      const a = entre(r, 2, 11), b = entre(r, 1, 9);
      return { texto: `${a} + ${b}`, respuesta: frac(a + b), errores: [[F(a + b - 1), "Contó uno de menos"], [F(a + b + 1), "Contó uno de más"]], datos: { a, b } };
    },
  },
  RES1: {
    nombre: "Restar hasta 20", instruccion: "¿Cuánto queda?",
    ensenar: "Quitar objetos de un grupo y contar los que quedan.",
    explicacion: "Restar es quitar. Cuenta hacia atrás desde el primer número.",
    pista: "Empieza en el número grande y cuenta hacia atrás.",
    pasos: (d, res) => [`Empieza en ${d.a}.`, `Retrocede ${d.b} pasos.`, `Quedan ${res}.`],
    item(r) {
      const a = entre(r, 6, 20), b = entre(r, 1, Math.min(9, a - 1));
      return { texto: `${a} − ${b}`, respuesta: frac(a - b), errores: [[F(a + b), "Sumó en lugar de restar"], [F(a - b + 1), "Contó el número de partida"]], datos: { a, b } };
    },
  },
  SEC1: {
    nombre: "Completar secuencias", instruccion: "¿Qué número sigue?",
    ensenar: "Cantar los números saltando de 1 en 1, de 2 en 2 y de 5 en 5.",
    explicacion: "En una secuencia siempre se salta lo mismo. Mira cuánto crece de un número al siguiente.",
    pista: "Resta dos números vecinos para saber de cuánto es el salto.",
    pasos: (d, res) => [`El salto es de ${d.paso}.`, `Suma ${d.paso} al último número.`, `Sigue el ${res}.`],
    item(r) {
      const paso = uno(r, [1, 2, 5, 10]), ini = entre(r, 1, 20);
      const t = [0, 1, 2].map((i) => ini + i * paso);
      return { texto: `${t.join(", ")}, ?`, respuesta: frac(ini + 3 * paso), errores: [[F(t[2] + 1), "Sumó 1 sin mirar el salto"]], datos: { paso } };
    },
  },
  SUM2: {
    nombre: "Sumar hasta 100", instruccion: "¿Cuánto es?",
    ensenar: "Usar bloques de diez: sumar decenas con decenas y unidades con unidades.",
    explicacion: "Suma primero las unidades y después las decenas. Si pasan de 9, llevas una decena.",
    pista: "Separa cada número en decenas y unidades.",
    pasos: (d, res) => [`Unidades: ${n(d.a) % 10} + ${n(d.b) % 10} = ${(n(d.a) % 10) + (n(d.b) % 10)}.`, `Decenas: ${n(d.a) - (n(d.a) % 10)} + ${n(d.b) - (n(d.b) % 10)}.`, `Todo junto: ${res}.`],
    item(r) {
      const a = entre(r, 12, 68), b = entre(r, 11, 31);
      return { texto: `${a} + ${b}`, respuesta: frac(a + b), errores: [[F(a + b - 10), "Olvidó la decena que llevaba"], [F(a - b), "Restó en lugar de sumar"]], datos: { a, b } };
    },
  },
  RES2: {
    nombre: "Restar hasta 100", instruccion: "¿Cuánto queda?",
    ensenar: "Con bloques de diez, cambiar una decena por diez unidades cuando no alcanza.",
    explicacion: "Si no puedes quitar las unidades, pide prestada una decena: vale 10 unidades.",
    pista: "Primero quita las decenas y luego las unidades.",
    pasos: (d, res) => [`${d.a} − ${n(d.b) - (n(d.b) % 10)} = ${n(d.a) - (n(d.b) - (n(d.b) % 10))}.`, `Ahora quita ${n(d.b) % 10}.`, `Quedan ${res}.`],
    item(r) {
      const a = entre(r, 41, 99), b = entre(r, 12, 38);
      return { texto: `${a} − ${b}`, respuesta: frac(a - b), errores: [[F(a - b + 10), "No descontó la decena prestada"], [F(a + b), "Sumó en lugar de restar"]], datos: { a, b } };
    },
  },
  VAL2: {
    nombre: "Decenas y unidades", instruccion: "¿Qué número es?",
    ensenar: "Armar números con bloques de diez y cubos sueltos.",
    explicacion: "Cada decena vale 10. Cuatro decenas y siete unidades forman el 47.",
    pista: "Multiplica las decenas por 10 y suma las unidades.",
    pasos: (d, res) => [`${d.a} decenas son ${n(d.a) * 10}.`, `Más ${d.b} unidades.`, `Es el ${res}.`],
    item(r) {
      const a = entre(r, 2, 9), b = entre(r, 1, 9);
      return { texto: `${a} decenas y ${b} unidades`, respuesta: frac(a * 10 + b), errores: [[F(a + b), "Sumó las cifras sin mirar su valor"], [F(b * 10 + a), "Cambió las decenas por las unidades"]], datos: { a, b } };
    },
  },
  MUL3: {
    nombre: "Tablas de multiplicar", instruccion: "¿Cuánto es?",
    ensenar: "Armar filas y columnas con fichas antes de memorizar.",
    explicacion: "Multiplicar es sumar el mismo número varias veces: 4 × 3 es 4 + 4 + 4.",
    pista: "Piensa en filas iguales y cuéntalas de una en una.",
    pasos: (d, res) => [`Son ${d.b} grupos de ${d.a}.`, `Súmalos: ${Array(n(d.b)).fill(d.a).join(" + ")}.`, `Da ${res}.`],
    item(r) {
      const a = entre(r, 2, 9), b = entre(r, 2, 6);
      return { texto: `${a} × ${b}`, respuesta: frac(a * b), errores: [[F(a + b), "Sumó en lugar de multiplicar"], [F(a * (b + 1)), "Contó un grupo de más"]], datos: { a, b } };
    },
  },
  VAL3: {
    nombre: "Centenas, decenas y unidades", instruccion: "¿Qué número es?",
    ensenar: "Usar placas de cien, barras de diez y cubos.",
    explicacion: "Cada centena vale 100, cada decena 10 y cada unidad 1.",
    pista: "Convierte cada parte a su valor y súmalas.",
    pasos: (d, res) => [`${n(d.a) * 100} de las centenas.`, `${n(d.b) * 10} de las decenas y ${d.c} unidades.`, `Es el ${res}.`],
    item(r) {
      const a = entre(r, 1, 9), b = entre(r, 0, 9), c = entre(r, 1, 9);
      return { texto: `${a} centenas, ${b} decenas y ${c} unidades`, respuesta: frac(a * 100 + b * 10 + c), errores: [[F(a + b + c), "Sumó las cifras sin mirar su valor"], [F(a * 100 + c * 10 + b), "Cambió decenas por unidades"]], datos: { a, b, c } };
    },
  },
  PER3: {
    nombre: "Perímetro", instruccion: "¿Cuánto mide el borde?",
    ensenar: "Caminar el borde de una mesa o cancha y sumar cada lado.",
    explicacion: "El perímetro es la vuelta completa: se suman todos los lados.",
    pista: "Un rectángulo tiene dos lados largos y dos cortos.",
    pasos: (d, res) => [`Los lados son ${d.a}, ${d.b}, ${d.a} y ${d.b}.`, `Súmalos todos.`, `El perímetro es ${res}.`],
    item(r) {
      const a = entre(r, 4, 15), b = entre(r, 2, a - 1);
      return { texto: `Rectángulo de ${a} cm por ${b} cm`, respuesta: frac(2 * (a + b)), errores: [[F(a + b), "Sumó solo dos lados"], [F(a * b), "Calculó el área"]], datos: { a, b } };
    },
  },
  ARE4: {
    nombre: "Área del rectángulo", instruccion: "¿Cuál es el área?",
    ensenar: "Cubrir un rectángulo con cuadritos y contarlos por filas.",
    explicacion: "El área son los cuadritos que caben adentro: largo por ancho.",
    pista: "Cuenta cuántas filas hay y cuántos cuadritos tiene cada una.",
    pasos: (d, res) => [`Hay ${d.b} filas de ${d.a} cuadritos.`, `${d.a} × ${d.b}.`, `El área es ${res} cm².`],
    item(r) {
      const a = entre(r, 3, 12), b = entre(r, 2, 9);
      return { texto: `Rectángulo de ${a} cm por ${b} cm`, respuesta: frac(a * b), errores: [[F(2 * (a + b)), "Calculó el perímetro"], [F(a + b), "Sumó en lugar de multiplicar"]], datos: { a, b } };
    },
  },
  TIE4: {
    nombre: "Horas y minutos", instruccion: "¿Cuántos minutos son?",
    ensenar: "Usar un reloj de agujas y contar de cinco en cinco.",
    explicacion: "Una hora tiene 60 minutos.",
    pista: "Convierte primero las horas a minutos.",
    pasos: (d, res) => [`${d.h} horas son ${n(d.h) * 60} minutos.`, `Súmale ${d.m}.`, `Son ${res} minutos.`],
    item(r) {
      const h = entre(r, 1, 4), m = uno(r, [5, 10, 15, 20, 30, 45]);
      return { texto: `${h} h y ${m} min`, respuesta: frac(h * 60 + m), errores: [[F(h * 100 + m), "Tomó la hora como 100 minutos"], [F(h + m), "Sumó horas con minutos"]], datos: { h, m } };
    },
  },
  DEC5: {
    nombre: "Sumar decimales", instruccion: "¿Cuánto es?", decimal: true,
    ensenar: "Usar plata: pesos y centavos alineados por la coma.",
    explicacion: "Pon una coma debajo de la otra y suma como con números enteros.",
    pista: "Alinea las comas antes de sumar.",
    pasos: (d, res) => [`Alinea: ${coma(n(d.a) / 10)} y ${coma(n(d.b) / 10)}.`, `En décimos: ${d.a} + ${d.b} = ${n(d.a) + n(d.b)}.`, `Resultado: ${res}.`],
    item(r) {
      const a = entre(r, 11, 89), b = entre(r, 3, 59);
      return { texto: `${coma(a / 10)} + ${coma(b / 10)}`, respuesta: frac(a + b, 10), errores: [[F(a + b, 100), "Corrió la coma"], [F(a + b), "Olvidó la coma"]], datos: { a, b } };
    },
  },
  PRO5: {
    nombre: "Promedio", instruccion: "¿Cuál es el promedio?",
    ensenar: "Repartir fichas de varias torres hasta que todas queden iguales.",
    explicacion: "El promedio se halla sumando los datos y dividiendo entre cuántos son.",
    pista: "Suma los tres números y reparte en tres partes iguales.",
    pasos: (d, res) => [`Suma: ${d.a} + ${d.b} + ${d.c} = ${n(d.a) + n(d.b) + n(d.c)}.`, `Divide entre 3.`, `El promedio es ${res}.`],
    item(r) {
      const m = entre(r, 4, 15), x = entre(r, 1, 3), y = entre(r, -2, 2);
      const a = m - x, b = m + y, c = m + x - y;
      return { texto: `Datos: ${a}, ${b} y ${c}`, respuesta: frac(m), errores: [[F(a + b + c), "Sumó y no dividió"]], datos: { a, b, c } };
    },
  },
  ANG5: {
    nombre: "Ángulos de un triángulo", instruccion: "¿Cuánto mide el tercer ángulo?",
    ensenar: "Recortar las tres puntas de un triángulo de papel y juntarlas en una línea.",
    explicacion: "Los tres ángulos de un triángulo suman 180 grados.",
    pista: "Suma los dos ángulos que conoces y mira cuánto falta para 180.",
    pasos: (d, res) => [`${d.a} + ${d.b} = ${n(d.a) + n(d.b)}.`, `180 − ${n(d.a) + n(d.b)}.`, `Mide ${res} grados.`],
    item(r) {
      const a = entre(r, 6, 14) * 5, b = entre(r, 4, 12) * 5;
      return { texto: `Dos ángulos miden ${a}° y ${b}°`, respuesta: frac(180 - a - b), errores: [[F(a + b), "Sumó y no restó de 180"], [F(360 - a - b), "Usó 360 grados"]], datos: { a, b } };
    },
  },
  POR6: {
    nombre: "Porcentajes", instruccion: "¿Cuánto es?",
    ensenar: "Pintar una cuadrícula de cien: 25 % son 25 cuadritos.",
    explicacion: "El porcentaje es una parte de cada cien. El 10 % es la décima parte.",
    pista: "Halla primero el 10 % y arma el resto a partir de ahí.",
    pasos: (d, res) => [`El 10 % de ${d.total} es ${n(d.total) / 10}.`, `${d.p} % son ${n(d.p) / 10} veces ese valor.`, `Resultado: ${res}.`],
    item(r) {
      const p = uno(r, [10, 20, 25, 30, 50, 75]), total = entre(r, 2, 30) * 20;
      return { texto: `El ${p} % de ${total}`, respuesta: frac(p * total, 100), errores: [[F(total - p), "Restó el porcentaje"], [F(total, p), "Dividió entre el porcentaje"]], datos: { p, total } };
    },
  },
  PRP7: {
    nombre: "Regla de tres", instruccion: "Resuelve",
    ensenar: "Hacer una tabla de precios: si uno cuesta tanto, dos cuestan el doble.",
    explicacion: "Halla cuánto vale uno y multiplica por los que necesitas.",
    pista: "¿Cuánto cuesta una sola unidad?",
    pasos: (d, res) => [`Una unidad: ${n(d.a) * n(d.u)} ÷ ${d.a} = ${d.u}.`, `Por ${d.b}: ${d.u} × ${d.b}.`, `Cuestan ${res}.`],
    item(r) {
      const a = entre(r, 2, 6), b = entre(r, 7, 12), u = entre(r, 3, 15) * 100;
      return { texto: `${a} cuadernos cuestan $${a * u}. ¿Y ${b}?`, respuesta: frac(b * u), errores: [[F(a * u + (b - a)), "Sumó la diferencia"], [F(a * u * b), "No dividió para hallar uno"]], datos: { a, b, u } };
    },
  },
  POT8: {
    nombre: "Potencias", instruccion: "¿Cuánto es?",
    ensenar: "Doblar una hoja varias veces y contar las partes.",
    explicacion: "El exponente dice cuántas veces se multiplica la base por sí misma.",
    pista: "No multipliques la base por el exponente.",
    pasos: (d, res) => [`Multiplica: ${Array(n(d.e)).fill(d.b).join(" × ")}.`, `Resultado: ${res}.`],
    item(r) {
      const b = entre(r, 2, 7), e = b <= 3 ? entre(r, 3, 4) : 2 + entre(r, 0, 1);
      return { texto: `${b}${e === 2 ? "²" : e === 3 ? "³" : "⁴"}`, respuesta: frac(b ** e), errores: [[F(b * e), "Multiplicó la base por el exponente"], [F(b + e), "Sumó base y exponente"]], datos: { b, e } };
    },
  },
  RAI8: {
    nombre: "Raíz cuadrada", instruccion: "¿Cuánto es?",
    ensenar: "Armar cuadrados con fichas y mirar cuánto mide el lado.",
    explicacion: "La raíz cuadrada es el número que multiplicado por sí mismo da el de adentro.",
    pista: "¿Qué número por sí mismo da ese valor?",
    pasos: (d, res) => [`${res} × ${res} = ${n(d.x) * n(d.x)}.`, `La raíz es ${res}.`],
    item(r) {
      const x = entre(r, 4, 15);
      return { texto: `√${x * x}`, respuesta: frac(x), errores: [[F(x * x, 2), "Dividió entre 2"]], datos: { x } };
    },
  },
  PIT9: {
    nombre: "Teorema de Pitágoras", instruccion: "¿Cuánto mide la hipotenusa?",
    ensenar: "Dibujar un cuadrado sobre cada lado de un triángulo 3-4-5 y comparar áreas.",
    explicacion: "En un triángulo rectángulo, la hipotenusa al cuadrado es la suma de los catetos al cuadrado.",
    pista: "Eleva al cuadrado los dos catetos, suma y saca la raíz.",
    pasos: (d, res) => [`${d.a}² + ${d.b}² = ${n(d.a) ** 2 + n(d.b) ** 2}.`, `Saca la raíz cuadrada.`, `Mide ${res}.`],
    item(r) {
      const [x, y, z] = uno(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const), k = x < 5 ? entre(r, 1, 4) : entre(r, 1, 2);
      return { texto: `Catetos ${x * k} y ${y * k}`, respuesta: frac(z * k), errores: [[F((x + y) * k), "Sumó los catetos"], [F((x * k) ** 2 + (y * k) ** 2), "Olvidó la raíz"]], datos: { a: x * k, b: y * k } };
    },
  },
  FUN9: {
    nombre: "Función lineal", instruccion: "Calcula el valor",
    ensenar: "Hacer una tabla de valores y llevarla al plano.",
    explicacion: "Para evaluar una función se cambia la x por el número que te dan.",
    pista: "Reemplaza x, multiplica y después suma.",
    pasos: (d, res) => [`f(${d.x}) = ${d.m} × ${d.x} ${n(d.b) < 0 ? `− ${-n(d.b)}` : `+ ${d.b}`}.`, `Resultado: ${res}.`],
    item(r) {
      const m = entre(r, 2, 9), b = uno(r, [-1, 1]) * entre(r, 1, 9), x = entre(r, 2, 9);
      return { texto: `f(x) = ${m}x ${b < 0 ? `− ${-b}` : `+ ${b}`}. ¿f(${x})?`, respuesta: frac(m * x + b), errores: [[F(m + x + b), "Sumó en vez de multiplicar"], [F(m * (x + b)), "Sumó antes de multiplicar"]], datos: { m, b, x } };
    },
  },
  SIS10: {
    nombre: "Sistemas de dos ecuaciones", instruccion: "¿Cuánto vale x?",
    ensenar: "Usar dos balanzas con los mismos objetos y compararlas.",
    explicacion: "Sumando las dos ecuaciones desaparece la y; así queda solo la x.",
    pista: "Suma las dos ecuaciones término a término.",
    pasos: (d, res) => [`Suma las dos: 2x = ${n(d.s) + n(d.r)}.`, `Divide entre 2.`, `x = ${res}.`],
    item(r) {
      const x = entre(r, 3, 15), y = entre(r, 1, x - 1);
      return { texto: `x + y = ${x + y};  x − y = ${x - y}`, respuesta: frac(x), errores: [[F(y), "Halló y en vez de x"], [F(2 * x), "Olvidó dividir entre 2"]], datos: { s: x + y, r: x - y } };
    },
  },
  TRG10: {
    nombre: "Razones trigonométricas", instruccion: "Escribe la fracción",
    ensenar: "Medir triángulos semejantes y comprobar que la razón no cambia.",
    explicacion: "Seno es cateto opuesto sobre hipotenusa; coseno, adyacente sobre hipotenusa; tangente, opuesto sobre adyacente.",
    pista: "Ubica cuál cateto está frente al ángulo y cuál está pegado.",
    pasos: (d, res) => [`La razón es ${d.cual}.`, `Reemplaza los lados.`, `Da ${res}.`],
    item(r) {
      const [op, ad, hip] = uno(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
      const cual = uno(r, ["sen", "cos", "tan"] as const);
      const respuesta = cual === "sen" ? frac(op, hip) : cual === "cos" ? frac(ad, hip) : frac(op, ad);
      return { texto: `Opuesto ${op}, adyacente ${ad}, hipotenusa ${hip}. ¿${cual} θ?`, respuesta, errores: [[F(hip, op), "Invirtió la razón"], [cual === "sen" ? F(ad, hip) : F(op, hip), "Usó otra razón"]], datos: { cual } };
    },
  },
  CUA11: {
    nombre: "Función cuadrática", instruccion: "Calcula el valor",
    ensenar: "Tabular varios valores y descubrir la forma de parábola.",
    explicacion: "Primero se eleva x al cuadrado, después se multiplica y al final se suma.",
    pista: "Un negativo al cuadrado da positivo.",
    pasos: (d, res) => [`x² = ${n(d.x) ** 2}.`, `f = ${n(d.x) ** 2} ${n(d.b) * n(d.x) < 0 ? "−" : "+"} ${Math.abs(n(d.b) * n(d.x))} + ${d.c}.`, `Resultado: ${res}.`],
    item(r) {
      const b = entre(r, 2, 6), c = entre(r, 1, 9), x = uno(r, [-1, 1]) * entre(r, 2, 6);
      return { texto: `f(x) = x² + ${b}x + ${c}. ¿f(${x})?`, respuesta: frac(x * x + b * x + c), errores: [[F(2 * x + b * x + c), "Multiplicó x por 2 en vez de elevar"], [F(-x * x + b * x + c), "Dejó negativo el cuadrado"]], datos: { b, c, x } };
    },
  },
  PRB11: {
    nombre: "Probabilidad", instruccion: "Escribe la fracción",
    ensenar: "Sacar fichas de una bolsa muchas veces y anotar los resultados.",
    explicacion: "La probabilidad es casos favorables sobre casos posibles.",
    pista: "El de abajo es el total de bolas, de todos los colores.",
    pasos: (d, res) => [`Hay ${n(d.a) + n(d.b)} bolas en total.`, `Favorables: ${d.a}.`, `Probabilidad: ${res}.`],
    item(r) {
      const a = entre(r, 2, 9), b = entre(r, 2, 9);
      return { texto: `${a} bolas rojas y ${b} azules. ¿Probabilidad de roja?`, respuesta: frac(a, a + b), errores: [[F(a, b), "Dividió entre las de otro color"], [F(b, a + b), "Halló la del otro color"]], datos: { a, b } };
    },
  },
  SUC11: {
    nombre: "Sucesiones aritméticas", instruccion: "Halla el término",
    ensenar: "Construir figuras con palillos y contar cuántos se agregan cada vez.",
    explicacion: "El término n es el primero más (n − 1) veces la diferencia.",
    pista: "Del primero al término n hay n − 1 saltos.",
    pasos: (d, res) => [`Diferencia: ${d.d}.`, `${d.a} + (${d.k} − 1) × ${d.d}.`, `Término: ${res}.`],
    item(r) {
      const a = entre(r, 2, 12), d = entre(r, 3, 9), k = entre(r, 8, 20);
      return { texto: `${a}, ${a + d}, ${a + 2 * d}, … ¿término ${k}?`, respuesta: frac(a + (k - 1) * d), errores: [[F(a + k * d), "Contó un salto de más"]], datos: { a, d, k } };
    },
  },
};

// Los 42 temas anteriores más los nuevos que ya tienen ejercicios (los demás se suman por etapas)
export type SkillExtra = SkillOriginal | SkillNuevo;
export const EXTRAS = { ...ORIGINALES, ...EJERCICIOS_INICIAL, ...EJERCICIOS_PRIMARIA, ...EJERCICIOS_MEDIA, ...EJERCICIOS_MEDIA2, ...EJERCICIOS_AVANZADA } as Record<SkillExtra, Extra>;

export const esExtra = (s: string): s is SkillExtra => Object.hasOwn(EXTRAS, s);
