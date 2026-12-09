// Etapa media (8° y 9°): razonamiento con reglas, comprobación y lenguaje algebraico.
// Redacción y ejercicios propios. Pendiente de revisión de la docente al ver cada tema en pantalla.
import { entre, F, frac, uno } from "./fracciones.ts";
import type { Extra } from "./habilidades.ts";
import { mezclar, n, sin } from "./ejercicios-media.ts";

export const EJERCICIOS_MEDIA2: Record<string, Extra> = {
  // ---------- 8° ----------
  RAC8: {
    nombre: "Números racionales e irracionales", instruccion: "¿Cuántos son irracionales?",
    ensenar: "Escribir decimales como fracciones y reconocer los que nunca terminan ni se repiten.",
    explicacion: "Un número racional se escribe como fracción de enteros. Un irracional tiene decimales infinitos sin patrón, como π o √2. La raíz de un cuadrado perfecto sí es racional.",
    pista: "Pregúntate: ¿se puede escribir como fracción? Las raíces no exactas no.",
    pasos: (d, res) => [`Lista: ${String(d.lista).split("|").join(", ")}.`, `Marca los que no se pueden escribir como fracción.`, `En total hay ${res} ${Number(res) === 1 ? "número irracional" : "números irracionales"}.`],
    item(r) {
      const irr = ["√2", "√3", "√5", "√7", "π", "√10"], rac = ["1/2", "0,75", "√9", "√16", "−2", "√25", "1/3", "0,2"];
      const pi = entre(r, 1, 4), lista = mezclar(r, [...mezclar(r, [...irr]).slice(0, pi), ...mezclar(r, [...rac]).slice(0, 6 - pi)]), res = frac(pi);
      return { texto: `De los números ${lista.join(", ")}, ¿cuántos son irracionales?`, respuesta: res, errores: sin(res, [[F(pi + 1), "Contó una raíz exacta como irracional"], [F(pi - 1), "Dejó un irracional sin contar"]]), datos: { lista: lista.join("|") } };
    },
  },
  NOC8: {
    nombre: "Notación científica", instruccion: "¿Cuál es el exponente?",
    ensenar: "Escribir distancias y poblaciones enormes como un número entre 1 y 10 por una potencia de 10.",
    explicacion: "En notación científica un número se escribe como a × 10ⁿ con a entre 1 y 10. El exponente n cuenta cuántos lugares se movió la coma.",
    pista: "Cuenta cuántas cifras hay después de la primera.",
    pasos: (d, res) => [`El número es ${d.num}.`, `Después de la primera cifra hay ${res} cifras.`, `El exponente es ${res}.`],
    item(r) {
      const e = entre(r, 4, 8), num = (entre(r, 1, 9) * 10 + entre(r, 1, 9)) * 10 ** (e - 1), res = frac(e);
      return { texto: `Al escribir ${num} en notación científica (a × 10ⁿ), ¿cuánto vale el exponente n?`, respuesta: res, errores: sin(res, [[F(e + 1), "Contó la primera cifra también"], [F(e - 1), "Contó una cifra de menos"]]), datos: { num } };
    },
  },
  POL8: {
    nombre: "Operaciones con polinomios", instruccion: "Calcula",
    ensenar: "Sumar polinomios agrupando los términos con la misma parte literal.",
    explicacion: "Para sumar polinomios se suman los coeficientes de los términos semejantes. Luego se puede reemplazar x por un número para comprobar.",
    pista: "Suma los coeficientes de x² por un lado y los de x por otro; después reemplaza.",
    pasos: (d, res) => [`Suma: (${d.a}+${d.c})x² + (${d.b}+${d.d})x.`, `Con x = ${d.k}: ${n(d.a) + n(d.c)}·${n(d.k) ** 2} + ${n(d.b) + n(d.d)}·${d.k}.`, `Vale ${res}.`],
    item(r) {
      const a = entre(r, 1, 5), b = entre(r, 1, 5), c = entre(r, 1, 5), d = entre(r, 1, 5), k = entre(r, 2, 4), res = frac((a + c) * k * k + (b + d) * k);
      return { texto: `Si P(x) = (${a}x² + ${b}x) + (${c}x² + ${d}x), ¿cuánto vale P(${k})?`, respuesta: res, errores: sin(res, [[F((a + c) * k + (b + d) * k), "No elevó x al cuadrado"], [F(a * c * k * k + b * d * k), "Multiplicó los coeficientes en vez de sumarlos"], [F(a + b + c + d), "Sumó los coeficientes sin reemplazar x"]]), datos: { a, b, c, d, k } };
    },
  },
  PNO8: {
    nombre: "Productos notables", instruccion: "Calcula",
    ensenar: "Cuadrar un binomio con un cuadrado de papel dividido en cuatro regiones.",
    explicacion: "(x + a)² = x² + 2ax + a² y (x + a)(x − a) = x² − a². El error común es olvidar el doble producto 2ax.",
    pista: "Reemplaza y usa la fórmula, sin olvidar el término del medio.",
    pasos: (d, res) => d.tipo === "c" ? [`(x + ${d.a})² = x² + ${2 * n(d.a)}x + ${n(d.a) ** 2}.`, `Con x = ${d.k}.`, `Vale ${res}.`] : [`(x + ${d.a})(x − ${d.a}) = x² − ${n(d.a) ** 2}.`, `Con x = ${d.k}: ${n(d.k) ** 2} − ${n(d.a) ** 2}.`, `Vale ${res}.`],
    item(r) {
      const a = entre(r, 2, 6), k = entre(r, 7, 12);
      if (r() < 0.5) { const res = frac((k + a) ** 2); return { texto: `Usa un producto notable: ¿cuánto vale (x + ${a})² cuando x = ${k}?`, respuesta: res, errores: sin(res, [[F(k * k + a * a), "Olvidó el doble producto"], [F(k * k + 2 * a), "Calculó mal el cuadrado"]]), datos: { tipo: "c", a, k } }; }
      const res = frac(k * k - a * a);
      return { texto: `Usa un producto notable: ¿cuánto vale (x + ${a})(x − ${a}) cuando x = ${k}?`, respuesta: res, errores: sin(res, [[F(k * k + a * a), "Sumó los cuadrados en vez de restar"], [F((k - a) ** 2), "Cuadró la resta"]]), datos: { tipo: "d", a, k } };
    },
  },
  FAC8: {
    nombre: "Factorización", instruccion: "Escribe el número mayor",
    ensenar: "Armar rectángulos con fichas de x², x y 1 para ver cómo se factoriza un trinomio.",
    explicacion: "x² + sx + p se factoriza como (x + a)(x + b) buscando dos números que sumen s y multipliquen p.",
    pista: "Busca dos números que multiplicados den p y sumados den s.",
    pasos: (d, res) => [`Buscas dos números: suman ${d.s} y multiplican ${d.p}.`, `Son ${String(d.par).split(",").join(" y ")}.`, `El mayor es ${res}.`],
    item(r) {
      const a = entre(r, 2, 7);
      let b = entre(r, 2, 8);
      if (b === a) b += 1;
      const res = frac(Math.max(a, b));
      return { texto: `Factoriza x² + ${a + b}x + ${a * b} = (x + ?)(x + ?). ¿Cuál es el mayor de los dos números?`, respuesta: res, errores: sin(res, [[F(a + b), "Dio la suma en vez de uno de los números"], [F(Math.min(a, b)), "Dio el menor"]]), datos: { s: a + b, p: a * b, par: `${a},${b}` } };
    },
  },
  CGT8: {
    nombre: "Congruencia de triángulos", instruccion: "¿Cuántos cm?",
    ensenar: "Recortar dos triángulos con los mismos lados y superponerlos.",
    explicacion: "Dos triángulos son congruentes si tienen los mismos lados y ángulos. Con tres lados iguales (criterio LLL) son congruentes y tienen el mismo perímetro.",
    pista: "Si son congruentes, los lados del segundo son los mismos del primero.",
    pasos: (d, res) => [`Los lados correspondientes miden igual: ${d.a}, ${d.b} y ${d.c}.`, `Perímetro: ${d.a} + ${d.b} + ${d.c}.`, `Mide ${res} cm.`],
    item(r) {
      const a = entre(r, 4, 9), b = entre(r, 4, 9), c = entre(r, Math.abs(a - b) + 1, a + b - 1), res = frac(a + b + c);
      return { texto: `Los triángulos ABC y DEF son congruentes. En ABC, AB = ${a} cm, BC = ${b} cm y AC = ${c} cm. ¿Cuánto mide el perímetro de DEF en cm?`, respuesta: res, errores: sin(res, [[F(a + b), "Contó solo dos lados"], [F(2 * (a + b + c)), "Sumó los dos triángulos"]]), datos: { a, b, c } };
    },
  },
  PCE8: {
    nombre: "Volumen de pirámides y conos", instruccion: "¿Cuántos cm³?",
    ensenar: "Llenar una pirámide de cartulina con arena y verterla en un prisma de la misma base y altura.",
    explicacion: "El volumen de una pirámide o de un cono es un tercio del de un prisma o cilindro con la misma base y altura: V = área de la base × h ÷ 3.",
    pista: "Calcula como si fuera un prisma y divide entre 3.",
    pasos: (d, res) => d.tipo === "p" ? [`${d.b} × ${d.h} = ${n(d.b) * n(d.h)}.`, `Divide entre 3.`, `Volumen: ${res} cm³.`] : [`Base: 3 × ${d.rad}² = ${3 * n(d.rad) ** 2}.`, `${3 * n(d.rad) ** 2} × ${d.h} ÷ 3.`, `Volumen: ${res} cm³.`],
    item(r) {
      if (r() < 0.5) {
        const b = 3 * entre(r, 3, 9), h = entre(r, 3, 9), res = frac(b * h, 3);
        return { texto: `Una pirámide tiene una base de ${b} cm² y una altura de ${h} cm. ¿Cuál es su volumen en cm³?`, respuesta: res, errores: sin(res, [[F(b * h), "Olvidó dividir entre 3"], [F(b * h, 2), "Dividió entre 2"]]), datos: { tipo: "p", b, h, rad: 0 } };
      }
      const rad = entre(r, 2, 6), h = entre(r, 3, 9), res = frac(rad * rad * h);
      return { texto: `Un cono tiene radio ${rad} cm y altura ${h} cm. Con π = 3, ¿cuál es su volumen en cm³?`, respuesta: res, errores: sin(res, [[F(3 * rad * rad * h), "Olvidó dividir entre 3"], [F(rad * h), "Usó el radio sin elevarlo al cuadrado"]]), datos: { tipo: "c", b: 0, h, rad } };
    },
  },
  VEN8: {
    nombre: "Conjuntos y diagramas de Venn", instruccion: "¿Cuántos estudiantes?",
    ensenar: "Dibujar dos círculos que se cruzan y ubicar a los estudiantes de la clase según sus deportes.",
    explicacion: "En un diagrama de Venn, los que están en ambos conjuntos se cuentan una sola vez: |A ∪ B| = |A| + |B| − |A ∩ B|.",
    pista: "Al sumar los dos grupos, los que están en ambos quedan contados dos veces: réstalos una vez.",
    pasos: (d, res) => d.tipo === "u" ? [`${d.a} + ${d.b} = ${n(d.a) + n(d.b)}.`, `Resta los que están en ambos: − ${d.c}.`, `Practican al menos uno: ${res}.`] : [`Practican al menos uno: ${n(d.a) + n(d.b) - n(d.c)}.`, `Total: ${d.t}.`, `${d.t} − ${n(d.a) + n(d.b) - n(d.c)} = ${res}.`],
    item(r) {
      const a = entre(r, 8, 14), b = entre(r, 8, 14), c = entre(r, 2, 6), u = a + b - c, t = u + entre(r, 3, 8), ninguno = r() < 0.5;
      const res = frac(ninguno ? t - u : u);
      return { texto: `En un curso de ${t} estudiantes, ${a} practican fútbol, ${b} practican natación y ${c} practican ambos. ¿Cuántos ${ninguno ? "no practican ninguno de los dos deportes" : "practican al menos uno de los dos deportes"}?`, respuesta: res, errores: sin(res, [[F(ninguno ? t - a - b : a + b), ninguno ? "No descontó a los que practican ambos" : "Contó dos veces a los que practican ambos"], [F(u - c), "Restó dos veces a los que practican ambos"]]), datos: { tipo: ninguno ? "n" : "u", a, b, c, t } };
    },
  },
  ARB8: {
    nombre: "Diagramas de árbol y conteo", instruccion: "¿Cuántas combinaciones?",
    ensenar: "Armar un árbol de opciones con camisetas, pantalones y zapatos.",
    explicacion: "Si un proceso tiene varios pasos independientes, el total de resultados es el producto de las opciones de cada paso (principio multiplicativo).",
    pista: "Multiplica las opciones de cada paso.",
    pasos: (d, res) => [`Camisetas: ${d.a}. Pantalones: ${d.b}. Zapatos: ${d.c}.`, `${d.a} × ${d.b} × ${d.c}.`, `Hay ${res} combinaciones.`],
    item(r) {
      const a = entre(r, 2, 5), b = entre(r, 2, 4), c = entre(r, 2, 4), res = frac(a * b * c);
      return { texto: `Tienes ${a} camisetas, ${b} pantalones y ${c} pares de zapatos. ¿Cuántas formas distintas hay de vestirte?`, respuesta: res, errores: sin(res, [[F(a + b + c), "Sumó las opciones"], [F(a * b), "Se le olvidó un paso"]]), datos: { a, b, c } };
    },
  },
  DAG8: {
    nombre: "Datos agrupados", instruccion: "¿Cuál es la marca de clase?",
    ensenar: "Agrupar las edades de una encuesta en intervalos y representar cada uno con un valor.",
    explicacion: "La marca de clase es el punto medio del intervalo: se suman el límite inferior y el superior y se divide entre 2.",
    pista: "Suma los dos extremos y divide entre 2.",
    pasos: (d, res) => [`El intervalo es de ${d.a} a ${d.b}.`, `${d.a} + ${d.b} = ${n(d.a) + n(d.b)}.`, `Marca de clase: ${res}.`],
    item(r) {
      const a = entre(r, 1, 8) * 10, b = a + uno(r, [10, 20]), res = frac(a + b, 2);
      return { texto: `En una tabla de datos agrupados hay un intervalo de ${a} a ${b}. ¿Cuál es su marca de clase?`, respuesta: res, errores: sin(res, [[F(a + b), "No dividió entre 2"], [F(b - a, 2), "Restó los extremos"]]), datos: { a, b } };
    },
  },

  // ---------- 9° ----------
  RFE9: {
    nombre: "Radicales y exponentes fraccionarios", instruccion: "Calcula",
    ensenar: "Relacionar un exponente fraccionario con la raíz: elevar a 1/2 es sacar la raíz cuadrada.",
    explicacion: "Elevar a 1/2 es sacar raíz cuadrada y elevar a 1/3 es sacar raíz cúbica.",
    pista: "El denominador del exponente dice qué raíz se saca.",
    pasos: (d, res) => [`El exponente 1/${d.g} es la raíz de índice ${d.g}.`, `Busca qué número elevado a ${d.g} da ${d.t}.`, `Es ${res}.`],
    item(r) {
      const cubo = r() < 0.5, base = cubo ? entre(r, 2, 6) : entre(r, 3, 12), g = cubo ? 3 : 2, t = base ** g, res = frac(base);
      return { texto: `Calcula ${t}^(1/${g})`, respuesta: res, errores: sin(res, [[F(t, g), "Dividió entre el denominador del exponente"], [F(t * g), "Multiplicó por el denominador"]]), datos: { t, g } };
    },
  },
  INE9: {
    nombre: "Inecuaciones lineales", instruccion: "¿Cuál es el menor entero?",
    ensenar: "Resolver una desigualdad como una ecuación y marcar las soluciones en la recta.",
    explicacion: "Una inecuación se resuelve como una ecuación, pero tiene infinitas soluciones. Con «>» el valor del borde no es solución: el menor entero es el siguiente.",
    pista: "Despeja x como en una ecuación y fíjate si el borde cuenta o no.",
    pasos: (d, res) => [`${d.a}x > ${n(d.c) - n(d.b)}.`, `x > ${n(d.c) - n(d.b)} ÷ ${d.a}.`, `El menor entero que cumple es ${res}.`],
    item(r) {
      const a = entre(r, 2, 5), b = entre(r, 1, 9), c = b + a * entre(r, 2, 6) + entre(r, 0, a - 1), x = Math.floor((c - b) / a) + 1, res = frac(x);
      return { texto: `Resuelve ${a}x + ${b} > ${c}. ¿Cuál es el menor número entero que cumple la desigualdad?`, respuesta: res, errores: sin(res, [[F(x - 1), "Incluyó un valor del borde que no cumple"], [F(x + 1), "Se pasó un entero"]]), datos: { a, b, c } };
    },
  },
  CUD9: {
    nombre: "Ecuaciones cuadráticas", instruccion: "¿Cuál es la solución positiva?",
    ensenar: "Plantear ecuaciones con áreas de rectángulos y resolverlas probando valores.",
    explicacion: "Una ecuación cuadrática puede tener dos soluciones. Se pueden hallar por factorización o probando valores y comprobando en la ecuación.",
    pista: "Prueba valores enteros positivos y comprueba si cumplen.",
    pasos: (d, res) => {
      const bx = n(d.b) === 1 ? "x" : `${d.b}x`;
      const term = n(d.b) === 1 ? `${res}` : `${d.b}·${res}`;
      return [`Ecuación: x² + ${bx} = ${d.c}.`, `Prueba x = ${res}: ${n(res) ** 2} + ${term} = ${d.c}.`, `La solución positiva es ${res}.`];
    },
    item(r) {
      const b = entre(r, 1, 6), x = entre(r, 2, 9), c = x * x + b * x, res = frac(x);
      const bx = b === 1 ? "x" : `${b}x`;
      return { texto: `Resuelve x² + ${bx} = ${c}. ¿Cuál es la solución positiva?`, respuesta: res, errores: sin(res, [[F(c, b), "Dividió el término independiente entre b"], [F(x + 1), "Se pasó un entero al probar"]]), datos: { b, c } };
    },
  },
  EXP9: {
    nombre: "Función exponencial e interés compuesto", instruccion: "¿Cuántas habrá?",
    ensenar: "Doblar una hoja de papel varias veces y contar las capas para ver el crecimiento exponencial.",
    explicacion: "En el crecimiento exponencial la cantidad se multiplica por el mismo factor en cada periodo: N = N₀ · fᵗ. El interés compuesto crece igual.",
    pista: "Multiplica por el factor tantas veces como periodos haya, no sumes.",
    pasos: (d, res) => {
      const exp = n(d.t) === 2 ? "²" : n(d.t) === 3 ? "³" : n(d.t) === 4 ? "⁴" : `^${d.t}`;
      return [`Inicio: ${d.p}. Factor: ${d.f} por hora.`, `Pasan ${d.t} horas: ${d.p} × ${d.f}${exp}.`, `Habrá ${res}.`];
    },
    item(r) {
      const p = uno(r, [10, 50, 100]), f = uno(r, [2, 3]), t = entre(r, 2, 4), res = frac(p * f ** t);
      return { texto: `Un cultivo de ${p} bacterias se multiplica por ${f} cada hora. ¿Cuántas habrá después de ${t} horas?`, respuesta: res, errores: sin(res, [[F(p * f * t), "Multiplicó por el factor y el tiempo, no por la potencia"], [F(p + f * t), "Sumó en vez de multiplicar"], [F(p * f), "Calculó solo la primera hora"]]), datos: { p, f, t } };
    },
  },
  TAL9: {
    nombre: "Semejanza y teorema de Tales", instruccion: "¿Cuántos metros?",
    ensenar: "Medir sombras de objetos de alturas conocidas a la misma hora del día.",
    explicacion: "Los triángulos semejantes tienen lados proporcionales. A la misma hora, la altura de un objeto y su sombra guardan siempre la misma proporción.",
    pista: "Halla por cuánto se multiplicó la sombra y multiplica la altura por lo mismo.",
    pasos: (d, res) => [`Razón: sombra ${d.c} ÷ sombra ${d.b} = ${n(d.c) / n(d.b)}.`, `Altura del árbol: ${d.a} × ${n(d.c) / n(d.b)}.`, `Mide ${res} m.`],
    item(r) {
      const a = entre(r, 2, 6), b = uno(r, [2, 3, 4].filter((x) => x !== a)), m = entre(r, 2, 6), c = b * m, res = frac(a * m);
      return { texto: `A cierta hora, un poste de ${a} m proyecta una sombra de ${b} m. A la misma hora, un árbol proyecta una sombra de ${c} m. ¿Cuánto mide el árbol en metros?`, respuesta: res, errores: sin(res, [[F(a + c - b), "Sumó la diferencia de sombras"], [F(c), "Dio la sombra como si fuera la altura"], [F(a + c), "Sumó la altura del poste y la sombra del árbol"]]), datos: { a, b, c } };
    },
  },
  RDE9: {
    nombre: "Rango y desviación estándar", instruccion: "¿Cuál es la desviación estándar?",
    ensenar: "Comparar dos grupos con la misma media pero con datos más cerca o más lejos de ella.",
    explicacion: "La desviación estándar mide qué tan lejos están los datos de la media. Es la raíz de la media de los cuadrados de las diferencias respecto a la media.",
    pista: "Calcula la media y mira cuánto se aleja cada dato de ella.",
    pasos: (d, res) => [`La media es ${d.m}.`, `Cada dato se aleja ${res} de la media y su cuadrado es ${n(res) ** 2}.`, `La raíz de ${n(res) ** 2} es ${res}.`],
    item(r) {
      const m = entre(r, 6, 14), dd = entre(r, 2, 4), k = entre(r, 2, 3), lista = mezclar(r, [...Array(k).fill(m - dd), ...Array(k).fill(m + dd)]), res = frac(dd);
      return { texto: `Los datos son: ${lista.join(", ")}. ¿Cuál es su desviación estándar?`, respuesta: res, errores: sin(res, [[F(2 * dd), "Dio el rango en vez de la desviación"], [F(dd * dd), "Dio la varianza"]]), datos: { lista: lista.join(","), m } };
    },
  },
  CEX9: {
    nombre: "Eventos complementarios y excluyentes", instruccion: "¿Cuál es la probabilidad?",
    ensenar: "Usar una ruleta de colores para ver que lo que no ocurre completa el total.",
    explicacion: "El complemento de un evento es lo que falta para llegar a 1: P(no A) = 1 − P(A). Si dos eventos no pueden ocurrir juntos, sus probabilidades se suman.",
    pista: "El total siempre vale 1 (la fracción completa del mismo denominador). Resta lo que ocurre o suma las dos partes.",
    pasos: (d, res) => d.tipo === "c" ? [`Total: ${d.q}/${d.q}.`, `Resta: ${d.q}/${d.q} − ${d.p}/${d.q}.`, `Probabilidad: ${res}.`] : [`Mismo denominador: ${d.q}.`, `${d.p} + ${d.p2} = ${n(d.p) + n(d.p2)}.`, `Probabilidad: ${res}.`],
    item(r) {
      const q = uno(r, [5, 8, 10, 12]), p = entre(r, 1, q - 3), p2 = entre(r, 1, q - p - 1);
      if (r() < 0.5) { const res = frac(q - p, q); return { texto: `La probabilidad de que un día llueva es ${p}/${q}. ¿Cuál es la probabilidad de que no llueva?`, respuesta: res, errores: sin(res, [[F(p, q), "Dio la probabilidad del propio evento"], [F(q - p, q * 2), "Dividió entre un denominador de más"], [F(q + p, q), "Sumó al total en vez de restar"]]), datos: { tipo: "c", p, p2: 0, q } }; }
      const res = frac(p + p2, q);
      return { texto: `En una ruleta, la probabilidad de caer en rojo es ${p}/${q} y en azul es ${p2}/${q}. ¿Cuál es la probabilidad de caer en rojo o en azul?`, respuesta: res, errores: sin(res, [[F(p * p2, q * q), "Multiplicó en vez de sumar"], [F(q - p - p2, q), "Calculó la probabilidad de ninguno de los dos"], [F(Math.abs(p - p2) + 1, q), "No sumó ambas probabilidades"]]), datos: { tipo: "e", p, p2, q } };
    },
  },
};
