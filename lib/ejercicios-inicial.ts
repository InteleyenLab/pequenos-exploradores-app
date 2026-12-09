// Etapa inicial (1° a 3°): ejercicios con objetos conocidos, frases cortas y pasos muy cortos.
// Redacción y ejercicios propios. Pendiente de revisión de la docente al ver cada tema en pantalla.
import { entre, F, frac, uno } from "./fracciones.ts";
import type { Extra } from "./habilidades.ts";

const n = (v: number | string) => Number(v);

export const EJERCICIOS_INICIAL: Record<string, Extra> = {
  // ---------- 1° ----------
  CON1: {
    nombre: "Contar, leer y escribir hasta 100", instruccion: "Escribe el número",
    ensenar: "Contar objetos de 10 en 10 y poner el número escrito junto a cada grupo.",
    explicacion: "Después de un número viene el que tiene uno más. Antes de un número va el que tiene uno menos.",
    pista: "Cuenta con los dedos: uno más para después, uno menos para antes.",
    pasos: (d, res) => [d.tipo === "despues" ? `Después es uno más que ${d.n}.` : `Antes es uno menos que ${d.n}.`, `Cuenta ese paso.`, `El número es ${res}.`],
    item(r) {
      const x = entre(r, 12, 98), despues = r() < 0.5;
      return {
        texto: despues ? `¿Qué número viene después del ${x}?` : `¿Qué número viene antes del ${x}?`,
        respuesta: frac(despues ? x + 1 : x - 1),
        errores: [[F(despues ? x - 1 : x + 1), "Confundió antes con después"], [F(despues ? x + 10 : x - 10), "Saltó una decena en vez de uno"]],
        datos: { n: x, tipo: despues ? "despues" : "antes" },
      };
    },
  },
  FIG1: {
    nombre: "Figuras planas y cuerpos", instruccion: "¿Cuántos lados?",
    ensenar: "Pasar el dedo por el borde de figuras de cartón y contar los lados.",
    explicacion: "Los lados son las rayitas rectas que forman el borde de una figura. Se cuentan uno por uno.",
    pista: "Pasa el dedo por el borde y cuenta cada lado.",
    pasos: (d, res) => [`Dibuja un ${d.figura}.`, `Pasa el dedo por cada lado.`, `Cuentas ${res} lados.`],
    item(r) {
      const [figura, l] = uno(r, [["triángulo", 3], ["cuadrado", 4], ["rectángulo", 4], ["pentágono", 5], ["hexágono", 6]] as const);
      return { texto: `¿Cuántos lados tiene un ${figura}?`, respuesta: frac(l), errores: [[F(l + 1), "Contó un lado de más"], [F(l - 1), "Se le pasó un lado"]], datos: { figura, l } };
    },
  },
  POS1: {
    nombre: "Arriba, abajo, izquierda y derecha", instruccion: "¿En qué lugar está?",
    ensenar: "Hacer una fila de niños y contar desde la izquierda y desde la derecha.",
    explicacion: "El lugar cambia según desde dónde empieces a contar. Si cuentas desde el otro lado, los lugares cambian de orden.",
    pista: "Dibuja la fila y cuenta desde el lado nuevo.",
    pasos: (d, res) => [`En la fila hay ${d.total} niños.`, `Desde la izquierda va en el lugar ${d.k}.`, `Desde la derecha va en el lugar ${res}.`],
    item(r) {
      const total = entre(r, 5, 9), k = entre(r, 2, total - 1);
      return {
        texto: `Hay ${total} niños en una fila. Luis es el número ${k} desde la izquierda. ¿Qué puesto tiene desde la derecha?`,
        respuesta: frac(total - k + 1),
        errores: [[F(total - k), "Se le olvidó contar a Luis"], [F(total), "Dio el total de niños"]],
        datos: { total, k },
      };
    },
  },
  CAL1: {
    nombre: "Días, meses y calendario", instruccion: "Escribe cuántos",
    ensenar: "Marcar los días en un calendario de pared y contar las semanas.",
    explicacion: "Una semana tiene 7 días y un año tiene 12 meses. Para varios, se repite el mismo número.",
    pista: "Suma el mismo número varias veces, una por cada semana o año.",
    pasos: (d, res) => d.tipo === "d" ? [`Una semana tiene 7 días.`, `Son ${d.k} semanas.`, `${Array(n(d.k)).fill(7).join(" + ")} = ${res}.`] : [`Un año tiene 12 meses.`, `Son ${d.k} años.`, `${Array(n(d.k)).fill(12).join(" + ")} = ${res}.`],
    item(r) {
      const k = entre(r, 2, 4), dias = r() < 0.5;
      return dias
        ? { texto: `¿Cuántos días hay en ${k} semanas?`, respuesta: frac(7 * k), errores: [[F(7 + k), "Sumó en vez de repetir los 7 días"], [F(7 * (k - 1)), "Contó una semana de menos"]], datos: { tipo: "d", k } }
        : { texto: `¿Cuántos meses hay en ${k} años?`, respuesta: frac(12 * k), errores: [[F(12 + k), "Sumó en vez de repetir los 12 meses"], [F(12 * (k - 1)), "Contó un año de menos"]], datos: { tipo: "m", k } };
    },
  },
  CMP1: {
    nombre: "Comparar largo, peso y capacidad", instruccion: "¿Cuántos más?",
    ensenar: "Medir dos cintas con cubitos y ver cuál es más larga y por cuánto.",
    explicacion: "Para saber cuánto más larga es una cinta, quita lo que las dos tienen igual. Lo que sobra es lo que tiene de más.",
    pista: "Resta el número menor al número mayor.",
    pasos: (d, res) => [`La cinta larga mide ${Math.max(n(d.a), n(d.b))} cubos.`, `La corta mide ${Math.min(n(d.a), n(d.b))} cubos.`, `Sobran ${res} cubos.`],
    item(r) {
      const a = entre(r, 8, 20), b = entre(r, 3, a - 2);
      return { texto: `La cinta roja mide ${a} cubos y la azul mide ${b} cubos. ¿Cuántos cubos más mide la roja?`, respuesta: frac(a - b), errores: [[F(a + b), "Sumó en lugar de comparar"], [F(a - b + 1), "Contó un cubo de más"]], datos: { a, b } };
    },
  },
  CLA1: {
    nombre: "Clasificar y contar objetos", instruccion: "¿Cuántos en total?",
    ensenar: "Separar fichas por color en tres montones y contar cada montón.",
    explicacion: "Para saber cuántos hay en total, se juntan todos los montones y se cuenta o se suma.",
    pista: "Suma los tres grupos, de dos en dos.",
    pasos: (d, res) => [`Rojas ${d.r}, verdes ${d.v} y amarillas ${d.a}.`, `${d.r} + ${d.v} = ${n(d.r) + n(d.v)}.`, `Más ${d.a} son ${res}.`],
    item(r) {
      const x = entre(r, 2, 8), v = entre(r, 2, 8), a = entre(r, 2, 8);
      return { texto: `Hay ${x} manzanas rojas, ${v} verdes y ${a} amarillas. ¿Cuántas manzanas hay en total?`, respuesta: frac(x + v + a), errores: [[F(x + v), "Se le olvidó un grupo"], [F(x + v + a + 1), "Contó una manzana dos veces"]], datos: { r: x, v, a } };
    },
  },
  PIC1: {
    nombre: "Pictogramas", instruccion: "¿Cuántos votos?",
    ensenar: "Hacer una tabla de dibujos de la clase con una carita por cada voto.",
    explicacion: "En una tabla con dibujos, cada dibujo vale la misma cantidad. Se cuenta de ese número en ese número.",
    pista: "Cuenta de salto en salto: cada dibujo suma lo que vale.",
    pasos: (d, res) => [`Cada dibujo vale ${d.valor}.`, `Hay ${d.dibujos} dibujos.`, `${Array(n(d.dibujos)).fill(d.valor).join(" + ")} = ${res}.`],
    item(r) {
      const valor = uno(r, [2, 5, 10]), dibujos = entre(r, 3, 7);
      return { texto: `En una tabla con dibujos, cada dibujo vale ${valor} votos. El gato tiene ${dibujos} dibujos. ¿Cuántos votos tiene el gato?`, respuesta: frac(valor * dibujos), errores: [[F(valor + dibujos), "Sumó en vez de repetir el valor"], [F(dibujos), "Contó solo los dibujos"]], datos: { valor, dibujos } };
    },
  },

  // ---------- 2° ----------
  MUL2: {
    nombre: "Multiplicar como sumas repetidas", instruccion: "¿Cuánto es?",
    ensenar: "Hacer grupos iguales con fichas y sumarlos.",
    explicacion: "Multiplicar es sumar el mismo número varias veces. 3 + 3 + 3 + 3 son 4 grupos de 3.",
    pista: "Cuenta de salto en salto con el número que se repite.",
    pasos: (d, res) => [`Se repite el ${d.a}.`, `Lo cuentas ${d.b} veces.`, `${Array(n(d.b)).fill(d.a).join(" + ")} = ${res}.`],
    item(r) {
      const a = uno(r, [2, 3, 4, 5, 10]), b = entre(r, 3, 5);
      return { texto: Array(b).fill(a).join(" + ") + " = ?", respuesta: frac(a * b), errores: [[F(a + b), "Sumó solo dos números"], [F(a * (b - 1)), "Contó un grupo de menos"]], datos: { a, b } };
    },
  },
  MIT2: {
    nombre: "Mitades y cuartos", instruccion: "¿Cuánto es?",
    ensenar: "Repartir fichas en dos o cuatro grupos iguales.",
    explicacion: "La mitad es repartir en 2 partes iguales. Un cuarto es repartir en 4 partes iguales.",
    pista: "Reparte las fichas en partes iguales y cuenta cuántas tiene cada una.",
    pasos: (d, res) => [`Reparte ${d.total} en ${d.tipo === "mitad" ? 2 : 4} partes iguales.`, `Cada parte tiene lo mismo.`, `Son ${res}.`],
    item(r) {
      const mitad = r() < 0.5, k = entre(r, 2, 9), total = mitad ? 2 * k : 4 * k;
      return { texto: mitad ? `¿Cuánto es la mitad de ${total}?` : `¿Cuánto es un cuarto de ${total}?`, respuesta: frac(k), errores: [[F(total - 1), "Quitó solo uno en vez de repartir"], [F(2 * k), mitad ? "Dio el doble" : "Calculó la mitad, no el cuarto"]], datos: { total, tipo: mitad ? "mitad" : "cuarto" } };
    },
  },
  LAD2: {
    nombre: "Lados y vértices", instruccion: "¿Cuántos en total?",
    ensenar: "Marcar con un punto las esquinas de figuras de cartón y contar lados y esquinas.",
    explicacion: "Una figura tiene los mismos lados que esquinas (vértices). Con varias figuras iguales, se repite ese número.",
    pista: "Cuenta cuántos tiene una figura y repite esa cantidad.",
    pasos: (d, res) => [`Una figura tiene ${d.p}.`, `Hay ${d.k} figuras.`, `${d.p} × ${d.k} = ${res}.`],
    item(r) {
      const [figura, p] = uno(r, [["triángulos", 3], ["cuadrados", 4], ["pentágonos", 5]] as const), k = entre(r, 2, 5);
      const lados = r() < 0.5;
      return { texto: `Dibujaste ${k} ${figura} separados. ¿Cuántos ${lados ? "lados" : "vértices (esquinas)"} hay en total?`, respuesta: frac(p * k), errores: [[F(p + k), "Sumó en vez de repetir"], [F(p * (k - 1)), "Dejó una figura sin contar"]], datos: { p, k } };
    },
  },
  REL2: {
    nombre: "El reloj y las horas", instruccion: "¿Qué hora será?",
    ensenar: "Mover las manecillas de un reloj de cartón hora por hora.",
    explicacion: "El reloj tiene 12 horas. Si llegas al 12, la siguiente hora vuelve a ser el 1.",
    pista: "Avanza de una en una hora. Después del 12 viene el 1.",
    pasos: (d, res) => [`Son las ${d.h} en punto.`, `Avanza ${d.k} horas.`, `Serán las ${res} en punto.`],
    item(r) {
      const h = entre(r, 9, 12), k = entre(r, 4, 6), fin = ((h + k - 1) % 12) + 1;
      return { texto: `Son las ${h} en punto. ¿Qué hora será dentro de ${k} horas? (escribe solo la hora)`, respuesta: frac(fin), errores: [[F(h + k), "No volvió al 1 después del 12"], [F(h), "Dejó la hora igual"]], datos: { h, k } };
    },
  },
  MED2: {
    nombre: "Medir en centímetros y metros", instruccion: "¿Cuántos centímetros?",
    ensenar: "Medir objetos del salón con regla y con una cinta de un metro.",
    explicacion: "Un metro tiene 100 centímetros. Para pasar de metros a centímetros, agrega dos ceros.",
    pista: "Un metro son 100 centímetros: cuenta de 100 en 100.",
    pasos: (d, res) => [`Un metro son 100 cm.`, `Tienes ${d.m} metros.`, `${Array(n(d.m)).fill(100).join(" + ")} = ${res} cm.`],
    item(r) {
      const m = entre(r, 2, 6);
      return { texto: `¿Cuántos centímetros son ${m} metros?`, respuesta: frac(100 * m), errores: [[F(10 * m), "Usó 10 en vez de 100"], [F(100 + m), "Sumó en vez de repetir"]], datos: { m } };
    },
  },
  DIN2: {
    nombre: "El dinero colombiano", instruccion: "¿Cuánto te devuelven? (sin puntos)",
    ensenar: "Jugar a la tienda con billetes y monedas de juguete.",
    explicacion: "La devolución es lo que sobra del billete. Se resta lo que gastaste.",
    pista: "Resta lo que gastaste al valor del billete.",
    pasos: (d, res) => [`Pagas con $${d.billete}.`, `Gastas $${d.gasto}.`, `Te devuelven $${res}.`],
    item(r) {
      const billete = uno(r, [5000, 10000, 20000]), gasto = entre(r, 1, billete / 1000 - 1) * 1000 + uno(r, [0, 500]);
      return { texto: `Pagas con un billete de $${billete} y gastas $${gasto}. ¿Cuánto te devuelven?`, respuesta: frac(billete - gasto), errores: [[F(billete + gasto), "Sumó en vez de restar"], [F(billete - gasto + 1000), "Devolvió $1000 de más"]], datos: { billete, gasto } };
    },
  },
  TAB2: {
    nombre: "Tablas de conteo y gráficos de barras", instruccion: "¿Cuántos más?",
    ensenar: "Hacer rayitas en una tabla de conteo y dibujar las barras con cuadritos.",
    explicacion: "En un gráfico de barras, la barra más alta es la que tiene más. Para saber cuánto más, se resta.",
    pista: "Mira dónde termina cada barra y resta.",
    pasos: (d, res) => [`Fútbol llega a ${d.a}.`, `Natación llega a ${d.b}.`, `${d.a} − ${d.b} = ${res}.`],
    item(r) {
      const a = entre(r, 8, 15), b = entre(r, 2, a - 2);
      return { texto: `En un gráfico de barras, fútbol llega a ${a} y natación llega a ${b}. ¿Cuántos niños más prefieren fútbol?`, respuesta: frac(a - b), errores: [[F(a + b), "Sumó las dos barras"], [F(b - 1 > 0 ? a - b - 1 : a), "Se equivocó al contar la barra"]], datos: { a, b } };
    },
  },

  // ---------- 3° ----------
  DIV3: {
    nombre: "Dividir como repartir", instruccion: "¿Cuántos recibe cada uno?",
    ensenar: "Repartir fichas una por una entre varios vasos hasta que se acaben.",
    explicacion: "Dividir es repartir en partes iguales. Cada reparto tiene su multiplicación: 3 × 4 = 12, entonces 12 ÷ 3 = 4.",
    pista: "Piensa en la tabla: ¿qué número por los amigos da el total?",
    pasos: (d, res) => [`Hay ${d.total} caramelos y ${d.b} amigos.`, `Busca ${d.b} × ? = ${d.total}.`, `Cada uno recibe ${res}.`],
    item(r) {
      const a = entre(r, 2, 9), b = entre(r, 2, 6), total = a * b;
      return { texto: `Repartes ${total} caramelos entre ${b} amigos, por igual. ¿Cuántos recibe cada uno?`, respuesta: frac(a), errores: [[F(a - 1), "Repartió uno de menos"], [F(total + b), "Sumó en vez de repartir"]], datos: { a, b, total } };
    },
  },
  FRA3: {
    nombre: "Fracciones con dibujos", instruccion: "¿Cuántas partes quedan?",
    ensenar: "Doblar un papel en partes iguales y colorear las partes que se usan.",
    explicacion: "Cuando repartes en partes iguales, el todo tiene todas las partes. Lo que queda es el total menos las que ya usaste.",
    pista: "Dibuja la pizza con todas sus partes y tacha las que te comiste.",
    pasos: (d, res) => [`La pizza tiene ${d.d} partes.`, `Te comiste ${d.n}.`, `${d.d} − ${d.n} = ${res}.`],
    item(r) {
      const d = uno(r, [4, 6, 8, 10]), x = entre(r, 1, d - 2);
      return { texto: `Una pizza está partida en ${d} partes iguales y te comes ${x}. ¿Cuántas partes quedan?`, respuesta: frac(d - x), errores: [[F(d + x), "Sumó en vez de restar"], [F(d), "Dio todas las partes"]], datos: { d, n: x } };
    },
  },
  PRO3: {
    nombre: "Problemas de dos pasos", instruccion: "¿Cuántas tiene ahora?",
    ensenar: "Representar la historia con fichas: primero se agregan y después se quitan.",
    explicacion: "Un problema de dos pasos se resuelve de a un paso. Primero lo que sube, después lo que baja.",
    pista: "Resuelve el primer paso y con ese número haz el segundo.",
    pasos: (d, res) => [`${d.a} + ${d.b} = ${n(d.a) + n(d.b)}.`, `${n(d.a) + n(d.b)} − ${d.c} = ${res}.`, `Tiene ${res}.`],
    item(r) {
      const a = entre(r, 10, 30), b = entre(r, 5, 20), c = entre(r, 3, 12);
      return { texto: `Ana tenía ${a} figuritas, compró ${b} más y regaló ${c}. ¿Cuántas figuritas tiene ahora?`, respuesta: frac(a + b - c), errores: [[F(a + b + c), "Sumó también lo que regaló"], [F(a - c), "No usó lo que compró"]], datos: { a, b, c } };
    },
  },
  ANR3: {
    nombre: "Ángulos rectos y rectas paralelas", instruccion: "¿Cuántos ángulos rectos?",
    ensenar: "Buscar esquinas rectas en el salón con una hoja doblada como escuadra.",
    explicacion: "Un ángulo recto es una esquina como la de una hoja. Un cuadrado y un rectángulo tienen 4.",
    pista: "Cada cuadrado o rectángulo tiene 4 esquinas rectas: repite el 4.",
    pasos: (d, res) => [`Cada figura tiene 4 ángulos rectos.`, `Hay ${d.k} figuras.`, `4 × ${d.k} = ${res}.`],
    item(r) {
      const k = entre(r, 2, 6), figura = uno(r, ["cuadrados", "rectángulos"]);
      return { texto: `¿Cuántos ángulos rectos hay en ${k} ${figura}?`, respuesta: frac(4 * k), errores: [[F(4 + k), "Sumó en vez de repetir el 4"], [F(2 * k), "Contó solo 2 por figura"]], datos: { k } };
    },
  },
  GKL3: {
    nombre: "Gramos, kilos y litros", instruccion: "¿Cuántos gramos?",
    ensenar: "Pesar bolsas de arroz de un kilo y ver cuántos gramos hay en cada una.",
    explicacion: "Un kilo tiene 1000 gramos. Un litro tiene 1000 mililitros. Para varios, se repite el mil.",
    pista: "Cada kilo son 1000 gramos: cuenta de mil en mil.",
    pasos: (d, res) => [`Un kilo son 1000 gramos.`, `Tienes ${d.k} kilos.`, `${Array(n(d.k)).fill(1000).join(" + ")} = ${res}.`],
    item(r) {
      const k = entre(r, 2, 6);
      return { texto: `¿Cuántos gramos son ${k} kilos?`, respuesta: frac(1000 * k), errores: [[F(100 * k), "Usó 100 en vez de 1000"], [F(1000 + k), "Sumó en vez de repetir"]], datos: { k } };
    },
  },
  LEE3: {
    nombre: "Leer tablas y gráficos", instruccion: "¿Cuántos en total?",
    ensenar: "Leer una tabla de la clase con los libros prestados cada día.",
    explicacion: "Para el total de una tabla, se suman todos los valores. Lee fila por fila sin saltarte ninguna.",
    pista: "Suma los tres días, de dos en dos.",
    pasos: (d, res) => [`Lunes ${d.a}, martes ${d.b}, miércoles ${d.c}.`, `${d.a} + ${d.b} = ${n(d.a) + n(d.b)}.`, `Más ${d.c} son ${res}.`],
    item(r) {
      const a = entre(r, 5, 20), b = entre(r, 5, 20), c = entre(r, 5, 20);
      return { texto: `En la biblioteca prestaron ${a} libros el lunes, ${b} el martes y ${c} el miércoles. ¿Cuántos libros prestaron en total?`, respuesta: frac(a + b + c), errores: [[F(a + b), "Se saltó un día"], [F(a + b + c - 10), "Se equivocó al llevar una decena"]], datos: { a, b, c } };
    },
  },
  POS3: {
    nombre: "Posible e imposible", instruccion: "¿Cuántas bolas al menos?",
    ensenar: "Sacar bolas de colores de una bolsa sin mirar y anotar qué es seguro.",
    explicacion: "Para estar seguro, piensa en tu peor suerte. Si salen primero todas las azules, la siguiente tiene que ser roja.",
    pista: "Imagina que primero salen todas las azules.",
    pasos: (d, res) => [`Hay ${d.az} azules.`, `En el peor caso salen todas esas primero.`, `${d.az} + 1 = ${res}.`],
    item(r) {
      const ro = entre(r, 2, 6), az = entre(r, 3, 8);
      return { texto: `En una bolsa hay ${ro} bolas rojas y ${az} bolas azules. ¿Cuántas bolas debes sacar al menos para estar seguro de tener una roja?`, respuesta: frac(az + 1), errores: [[F(az), "No contó la bola roja que falta"], [F(ro + az), "Dio el total de bolas"]], datos: { ro, az } };
    },
  },
};
