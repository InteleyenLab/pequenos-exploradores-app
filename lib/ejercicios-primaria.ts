// Etapa primaria (4° y 5°): situaciones de la vida diaria, estrategias y el porqué de cada paso.
// Redacción y ejercicios propios. Pendiente de revisión de la docente al ver cada tema en pantalla.
import { entre, F, frac, uno } from "./fracciones.ts";
import type { Extra } from "./habilidades.ts";

const n = (v: number | string) => Number(v);
const coma = (x: number) => String(x).replace(".", ",");

export const EJERCICIOS_PRIMARIA: Record<string, Extra> = {
  // ---------- 4° ----------
  DEC4: {
    nombre: "Introducción a los decimales", instruccion: "¿Cuántos décimos?",
    ensenar: "Dividir una barra en 10 partes iguales y pintar de a décimos sobre una recta.",
    explicacion: "Un décimo es una de las 10 partes iguales de un entero. En 3,4 hay 3 enteros y 4 décimos; cada entero tiene 10 décimos.",
    pista: "Cada entero vale 10 décimos. Convierte los enteros y suma los décimos que sobran.",
    pasos: (d, res) => [`${d.a} enteros son ${n(d.a) * 10} décimos.`, `Sumas los ${d.b} décimos sueltos.`, `En total hay ${res} décimos.`],
    item(r) {
      const a = entre(r, 1, 9), b = entre(r, 1, 9);
      return { texto: `Una cinta mide ${a},${b} metros. ¿Cuántos décimos de metro son en total?`, respuesta: frac(10 * a + b), errores: [[F(a + b), "Sumó las cifras sin mirar su valor"], [F(10 * a), "Olvidó los décimos sueltos"]], datos: { a, b } };
    },
  },
  MIL4: {
    nombre: "Números hasta millones", instruccion: "Escribe el número, sin puntos",
    ensenar: "Leer cifras grandes de noticias y ubicarlas en una tabla de millones, miles y unidades.",
    explicacion: "Un millón son mil miles. En un número grande se leen primero los millones, después los miles y al final las unidades.",
    pista: "Escribe los millones, luego los miles de a tres cifras.",
    pasos: (d, res) => [`${d.a} millones: ${n(d.a) * 1000000}.`, `${d.b} mil: ${n(d.b) * 1000}.`, `Todo junto: ${res}.`],
    item(r) {
      const a = entre(r, 2, 9), b = entre(r, 1, 9) * 100;
      return { texto: `Un estadio recibió ${a} millones y ${b} mil visitas en el año. ¿Cuántas visitas fueron?`, respuesta: frac(a * 1000000 + b * 1000), errores: [[F(a * 1000000 + b), "Escribió los miles como unidades"], [F(a * 100000 + b * 1000), "Dejó un cero menos en los millones"]], datos: { a, b } };
    },
  },
  MUD4: {
    nombre: "Múltiplos y divisores", instruccion: "¿Cuántos múltiplos?",
    ensenar: "Saltar en la recta numérica de 3 en 3, de 4 en 4 y marcar dónde se cae.",
    explicacion: "Los múltiplos de un número son los que salen al saltar de a ese número: 3, 6, 9... Se pueden contar dividiendo el tope entre el salto.",
    pista: "Divide el tope entre el salto y quédate con el entero.",
    pasos: (d, res) => [`Saltas de ${d.k} en ${d.k}.`, `${d.top} ÷ ${d.k} da ${res} saltos completos.`, `Hay ${res} múltiplos.`],
    item(r) {
      const k = entre(r, 3, 9), q = entre(r, 4, 9), top = k * q + entre(r, 1, k - 1);
      return { texto: `En una pista hay una bandera cada ${k} metros desde 1 hasta ${top} metros. ¿Cuántas banderas hay?`, respuesta: frac(q), errores: [[F(q + 1), "Contó un salto que se pasa del tope"], [F(top - q), "Restó en vez de dividir"]], datos: { k, top } };
    },
  },
  TRI4: {
    nombre: "Clasificar ángulos y triángulos", instruccion: "¿Cuánto mide el perímetro?",
    ensenar: "Armar triángulos con palitos de distintos largos y clasificarlos por sus lados.",
    explicacion: "El triángulo equilátero tiene tres lados iguales y el isósceles tiene dos iguales. El perímetro es la suma de todos los lados.",
    pista: "Escribe el largo de cada uno de los tres lados y súmalos.",
    pasos: (d, res) => d.tipo === "e" ? [`Los tres lados miden ${d.a}.`, `${d.a} + ${d.a} + ${d.a}.`, `Perímetro: ${res} cm.`] : [`Dos lados miden ${d.a} y uno mide ${d.b}.`, `${d.a} + ${d.a} + ${d.b}.`, `Perímetro: ${res} cm.`],
    item(r) {
      const a = entre(r, 3, 12), equi = r() < 0.5;
      const b = a + entre(r, 1, 5);
      return equi
        ? { texto: `Un triángulo equilátero tiene lados de ${a} cm. ¿Cuánto mide su perímetro en cm?`, respuesta: frac(3 * a), errores: [[F(2 * a), "Contó solo dos lados"], [F(a + 3), "Sumó en vez de repetir el lado"]], datos: { tipo: "e", a, b: a } }
        : { texto: `Un triángulo isósceles tiene dos lados de ${a} cm y el otro de ${b} cm. ¿Cuánto mide su perímetro en cm?`, respuesta: frac(2 * a + b), errores: [[F(3 * a), "Usó el mismo largo para los tres lados"], [F(a + b), "Contó solo dos lados"]], datos: { tipo: "i", a, b } };
    },
  },
  BAR4: {
    nombre: "Gráficos de barras y líneas", instruccion: "¿Cuántos grados subió?",
    ensenar: "Anotar la temperatura del salón cada día y unir los puntos para ver si sube o baja.",
    explicacion: "En un gráfico de líneas, si la línea sube, el valor aumentó. Cuánto subió se halla restando el valor de antes al de después.",
    pista: "Resta el valor del lunes al del martes.",
    pasos: (d, res) => [`El lunes marca ${d.a}°.`, `El martes marca ${d.b}°.`, `${d.b} − ${d.a} = ${res}°.`],
    item(r) {
      const a = entre(r, 18, 24), b = a + entre(r, 2, 6);
      return { texto: `En un gráfico de líneas, el lunes la temperatura fue ${a}° y el martes ${b}°. ¿Cuántos grados subió?`, respuesta: frac(b - a), errores: [[F(a + b), "Sumó las dos temperaturas"], [F(b - a + 1), "Contó un grado de más"]], datos: { a, b } };
    },
  },
  MOD4: {
    nombre: "Moda", instruccion: "¿Cuál es la moda?",
    ensenar: "Hacer una encuesta en la clase y ver qué respuesta se repite más.",
    explicacion: "La moda es el dato que más se repite. Cuenta cuántas veces sale cada dato y quédate con el que sale más.",
    pista: "Tacha cada dato que cuentes para no contarlo dos veces.",
    pasos: (d, res) => [`Datos: ${d.lista}.`, `Cuenta cuántas veces sale cada uno.`, `El ${res} es el que más se repite.`],
    item(r) {
      const v = entre(r, 2, 9);
      const otros: number[] = [];
      while (otros.length < 3) { const x = entre(r, 1, 10); if (x !== v && !otros.includes(x)) otros.push(x); }
      const lista = [v, v, v, otros[0], otros[1], otros[1], otros[2]];
      for (let i = lista.length - 1; i > 0; i--) { const j = entre(r, 0, i); [lista[i], lista[j]] = [lista[j], lista[i]]; }
      const errMayor = Math.max(...lista) === v ? otros[0] : Math.max(...lista);
      return { texto: `Las notas de un grupo fueron: ${lista.join(", ")}. ¿Cuál es la moda?`, respuesta: frac(v), errores: [[F(otros[1]), "Eligió el que sale dos veces"], [F(errMayor), "Eligió otro dato que sale menos veces"]], datos: { lista: lista.join(",") } };
    },
  },

  // ---------- 5° ----------
  DRM5: {
    nombre: "Restar y multiplicar decimales", instruccion: "Escribe con coma", decimal: true,
    ensenar: "Usar billetes y monedas para ver que 0,5 es la mitad de un peso entero.",
    explicacion: "Para restar decimales, alinea la coma y resta como números enteros. Para multiplicar por un entero, multiplica y coloca la coma al final.",
    pista: "Piensa en décimos: quita o repite décimos y escribe la coma.",
    pasos: (d, res) => d.tipo === "r" ? [`${coma(n(d.x) / 10)} son ${d.x} décimos.`, `${d.x} − ${d.y} = ${n(d.x) - n(d.y)} décimos.`, `Resultado: ${res}.`] : [`${coma(n(d.x) / 10)} son ${d.x} décimos.`, `${d.x} × ${d.k} = ${n(d.x) * n(d.k)} décimos.`, `Resultado: ${res}.`],
    item(r) {
      const resta = r() < 0.5;
      if (resta) {
        const x = entre(r, 35, 98), y = entre(r, 11, x - 10);
        return { texto: `Una jarra tenía ${coma(x / 10)} litros de jugo y se sirvieron ${coma(y / 10)} litros. ¿Cuántos litros quedaron?`, respuesta: frac(x - y, 10), errores: [[F(x + y, 10), "Sumó en vez de restar"], [F(x - y + 10, 10), "Cambió un entero al restar"]], datos: { tipo: "r", x, y, k: 0 } };
      }
      const x = entre(r, 12, 49), k = entre(r, 2, 5);
      return { texto: `Cada paso de un deportista mide ${coma(x / 10)} metros. Si da ${k} pasos iguales, ¿cuántos metros avanza?`, respuesta: frac(x * k, 10), errores: [[F(x + k, 10), "Sumó en vez de multiplicar"], [F(x * k, 100), "Puso mal la coma"]], datos: { tipo: "m", x, y: 0, k } };
    },
  },
  FCA5: {
    nombre: "Fracción de una cantidad", instruccion: "¿Cuántas galletas?",
    ensenar: "Repartir 12 galletas en grupos iguales y tomar los grupos que pide la fracción.",
    explicacion: "Para hallar una fracción de una cantidad: divide la cantidad entre el denominador y multiplica por el numerador.",
    pista: "Primero divide por el número de abajo; después multiplica por el de arriba.",
    pasos: (d, res) => [`${d.total} ÷ ${d.d} = ${n(d.total) / n(d.d)}.`, `${n(d.total) / n(d.d)} × ${d.n} = ${res}.`, `La fracción vale ${res}.`],
    item(r) {
      const d = uno(r, [3, 4, 5, 6]), k = entre(r, 2, 6), num = entre(r, 1, d - 1), total = d * k;
      const err1 = num === 1 ? total - num * k : k;
      return { texto: `En una caja hay ${total} galletas y te comes ${num}/${d} de ellas. ¿Cuántas galletas te comiste?`, respuesta: frac(num * k), errores: [[F(err1), num === 1 ? "Calculó las que quedaron sin comer" : "Dividió pero no multiplicó por el numerador"], [F(num * total), "Multiplicó sin dividir por el denominador"]], datos: { n: num, d, total } };
    },
  },
  POC5: {
    nombre: "Introducción al porcentaje", instruccion: "¿Cuánto es?",
    ensenar: "Usar una cuadrícula de 100 cuadritos y pintar el 10 %, el 25 % y el 50 %.",
    explicacion: "El 50 % es la mitad, el 25 % es un cuarto y el 10 % es un décimo. Se hallan dividiendo entre 2, 4 o 10.",
    pista: "Convierte el porcentaje en una división: 50 % entre 2, 25 % entre 4, 10 % entre 10.",
    pasos: (d, res) => [`El ${d.p} % es dividir entre ${100 / n(d.p)}.`, `${d.total} ÷ ${100 / n(d.p)}.`, `Resultado: ${res}.`],
    item(r) {
      const p = uno(r, [10, 25, 50]), total = uno(r, [20, 40, 60, 80, 100, 200]), res = (total * p) / 100;
      const err2 = p === 50 ? total + p : total - res;
      return { texto: `En una tienda hay ${total} cuadernos y el ${p} % son de rayas. ¿Cuántos cuadernos son de rayas?`, respuesta: frac(total * p, 100), errores: [[F(res + p), "Sumó el porcentaje"], [F(err2), p === 50 ? "Sumó 50 en vez de sacar la mitad" : "Calculó lo que no es de rayas"]], datos: { p, total } };
    },
  },
  ATP5: {
    nombre: "Área de triángulos y paralelogramos", instruccion: "¿Cuántos cm²?",
    ensenar: "Recortar un paralelogramo y armarlo como rectángulo; luego partir un rectángulo en dos triángulos.",
    explicacion: "El área del paralelogramo es base por altura. El triángulo es la mitad de un paralelogramo, así que su área es base por altura dividido entre 2.",
    pista: "Multiplica base por altura. Si es triángulo, saca la mitad.",
    pasos: (d, res) => d.tipo === "t" ? [`${d.b} × ${d.h} = ${n(d.b) * n(d.h)}.`, `La mitad de ${n(d.b) * n(d.h)}.`, `Área: ${res} cm².`] : [`Base ${d.b} y altura ${d.h}.`, `${d.b} × ${d.h}.`, `Área: ${res} cm².`],
    item(r) {
      const tri = r() < 0.5, b = entre(r, 4, 12) * 2, h = entre(r, 3, 9);
      return tri
        ? { texto: `Un triángulo tiene base ${b} cm y altura ${h} cm. ¿Cuál es su área en cm²?`, respuesta: frac(b * h, 2), errores: [[F(b * h), "Olvidó sacar la mitad"], [F(b + h), "Sumó base y altura"]], datos: { tipo: "t", b, h } }
        : { texto: `Un paralelogramo tiene base ${b} cm y altura ${h} cm. ¿Cuál es su área en cm²?`, respuesta: frac(b * h), errores: [[F(b * h / 2), "Sacó la mitad sin necesidad"], [F(2 * (b + h)), "Calculó el perímetro"]], datos: { tipo: "p", b, h } };
    },
  },
  VOL5: {
    nombre: "Volumen contando cubos", instruccion: "¿Cuántos cubos caben?",
    ensenar: "Llenar cajas con cubos pequeños y contar por capas.",
    explicacion: "El volumen es cuántos cubos caben. Se cuenta una capa (largo por ancho) y se multiplica por las capas (el alto).",
    pista: "Calcula cuántos cubos hay en el piso y multiplica por el alto.",
    pasos: (d, res) => [`El piso tiene ${d.l} × ${d.a} = ${n(d.l) * n(d.a)} cubos.`, `Hay ${d.h} capas.`, `${n(d.l) * n(d.a)} × ${d.h} = ${res}.`],
    item(r) {
      const l = entre(r, 2, 6), a = entre(r, 2, 5), h = entre(r, 2, 5);
      return { texto: `Una caja mide ${l} cubos de largo, ${a} de ancho y ${h} de alto. ¿Cuántos cubos caben?`, respuesta: frac(l * a * h), errores: [[F(l + a + h), "Sumó las tres medidas"], [F(l * a), "Contó solo una capa"]], datos: { l, a, h } };
    },
  },
  CNV5: {
    nombre: "Conversión de unidades", instruccion: "Escribe el valor",
    ensenar: "Medir la cancha con pasos y comparar con una cinta métrica en metros y centímetros.",
    explicacion: "Para convertir a una unidad más pequeña se multiplica: 1 km son 1000 m, 1 hora son 60 minutos, 1 litro son 1000 mL.",
    pista: "Pasar a una unidad más pequeña da un número más grande: multiplica.",
    pasos: (d, res) => [`1 ${d.u1} son ${d.f} ${d.u2}.`, `Tienes ${d.k} ${d.u1}.`, `${d.k} × ${d.f} = ${res} ${d.u2}.`],
    item(r) {
      const [u1, u2, f] = uno(r, [["km", "m", 1000], ["h", "min", 60], ["L", "mL", 1000]] as const), k = entre(r, 2, 9);
      const texto = u1 === "km"
        ? `Una caminata mide ${k} km. ¿Cuántos metros son?`
        : u1 === "h"
          ? `Una película dura ${k} h. ¿Cuántos minutos son?`
          : `Una jarra tiene ${k} L de agua. ¿Cuántos mL son?`;
      return { texto, respuesta: frac(k * f), errores: [[F(k + f), "Sumó en vez de multiplicar"], [F(k * f / 10), "Usó un cero menos"]], datos: { u1, u2, f, k } };
    },
  },
  CIR5: {
    nombre: "Gráficos circulares", instruccion: "¿Cuántos niños?",
    ensenar: "Partir un círculo de cartulina en partes iguales y colorear cada preferencia.",
    explicacion: "En un gráfico circular, cada pedazo es una fracción del total. Para saber cuántos son, se halla esa fracción del total.",
    pista: "Divide el total entre el número de abajo de la fracción.",
    pasos: (d, res) => [`El pedazo es 1/${d.d} del círculo.`, `${d.total} ÷ ${d.d}.`, `Son ${res} niños.`],
    item(r) {
      const d = uno(r, [2, 4, 5]), k = entre(r, 3, 9), total = d * k;
      return { texto: `En un gráfico circular, fútbol ocupa 1/${d} del círculo. Se encuestaron ${total} niños. ¿Cuántos prefieren fútbol?`, respuesta: frac(k), errores: [[F(d === 2 ? total + d : total - k), d === 2 ? "Sumó el total y las partes" : "Calculó los que no prefieren fútbol"], [F(total * d), "Multiplicó en vez de dividir"]], datos: { d, total } };
    },
  },
  DAD5: {
    nombre: "Probabilidad con dados y monedas", instruccion: "Escribe la fracción",
    ensenar: "Lanzar un dado 30 veces y anotar cuántas veces sale cada número.",
    explicacion: "La probabilidad es casos favorables sobre casos posibles. Un dado tiene 6 caras posibles; cuenta las que cumplen lo que piden.",
    pista: "Cuenta cuántas caras cumplen y ponlas sobre 6.",
    pasos: (d, res) => [`Un dado tiene 6 caras posibles.`, `Más grandes que ${d.k} hay ${6 - n(d.k)}.`, `Probabilidad: ${res}.`],
    item(r) {
      const k = entre(r, 1, 4);
      return { texto: `Lanzas un dado. ¿Cuál es la probabilidad de sacar un número mayor que ${k}?`, respuesta: frac(6 - k, 6), errores: [[F(k === 3 ? k + 1 : k, 6), k === 3 ? "Contó también el número límite" : "Contó los números menores o iguales"], [F(6 - k, 5), "Usó 5 caras posibles"]], datos: { k } };
    },
  },
};
