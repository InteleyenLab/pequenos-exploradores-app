// Etapa media (6° y 7°): lenguaje matemático, definición breve, procedimiento ordenado y verificación.
// Redacción y ejercicios propios. Pendiente de revisión de la docente al ver cada tema en pantalla.
import { entre, F, frac, uno, type Fraccion } from "./fracciones.ts";
import type { Extra } from "./habilidades.ts";

export const n = (v: number | string) => Number(v);
export const coma = (x: number) => String(x).replace(".", ",");
export const mezclar = <T,>(r: () => number, l: T[]) => { for (let i = l.length - 1; i > 0; i--) { const j = entre(r, 0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// Quita de los errores típicos los que por casualidad coinciden con la respuesta
export const sin = (res: Fraccion, e: [Fraccion | null, string][]) => e.filter(([v]) => v && !(v.n * res.d === res.n * v.d));
const divisores = (x: number) => Array.from({ length: x }, (_, i) => i + 1).filter((d) => x % d === 0).length;

export const EJERCICIOS_MEDIA: Record<string, Extra> = {
  // ---------- 6° ----------
  PRI6: {
    nombre: "Múltiplos, divisores y números primos", instruccion: "¿Cuántos divisores?",
    ensenar: "Buscar todas las parejas de factores de un número y reconocer los que solo tienen dos divisores.",
    explicacion: "Un divisor de un número es el que lo divide sin residuo. Un número primo tiene exactamente dos divisores: el 1 y él mismo.",
    pista: "Busca parejas de números que multiplicadas den el número y cuenta todos sin repetir.",
    pasos: (d, res) => [`Prueba los números del 1 al ${d.n}.`, `Anota los que dividen exacto a ${d.n}.`, `Hay ${res} divisores.`],
    item(r) {
      const x = uno(r, [12, 18, 20, 24, 28, 30, 36, 40]), c = divisores(x), res = frac(c);
      return { texto: `¿Cuántos divisores tiene el número ${x}?`, respuesta: res, errores: sin(res, [[F(c - 1), "No contó el 1 o el mismo número"], [F(c + 1), "Contó un divisor dos veces"]]), datos: { n: x } };
    },
  },
  MCM6: {
    nombre: "Mínimo común múltiplo y máximo común divisor", instruccion: "Escribe el resultado",
    ensenar: "Hallar los múltiplos y los divisores de dos números y señalar el primero y el mayor que comparten.",
    explicacion: "El MCD es el mayor número que divide a los dos. El mcm es el menor número que es múltiplo de ambos. Se cumple: MCD × mcm = a × b.",
    pista: "Descompón cada número en factores y compara lo que tienen en común.",
    pasos: (d, res) => d.tipo === "mcd" ? [`Divisores de ${d.a} y de ${d.b}.`, `Mira los que se repiten.`, `El mayor es ${res}.`] : [`Múltiplos de ${d.a} y de ${d.b}.`, `Busca el primero que se repite.`, `El menor es ${res}.`],
    item(r) {
      const k = entre(r, 2, 6), [p, q] = uno(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const), a = k * p, b = k * q, esMcd = r() < 0.5;
      const res = frac(esMcd ? k : k * p * q);
      return { texto: `Calcula el ${esMcd ? "máximo común divisor" : "mínimo común múltiplo"} de ${a} y ${b}.`, respuesta: res, errores: sin(res, [[F(a * b), "Multiplicó los dos números"], [F(esMcd ? Math.min(a, b) : Math.max(a, b)), esMcd ? "Dio el menor de los números" : "Dio el mayor de los números"]]), datos: { tipo: esMcd ? "mcd" : "mcm", a, b } };
    },
  },
  DE6: {
    nombre: "Operaciones con decimales", instruccion: "Escribe con coma", decimal: true,
    ensenar: "Multiplicar y dividir cantidades de dinero con centavos para ver dónde queda la coma.",
    explicacion: "Al multiplicar decimales se multiplica como enteros y la coma queda con tantas cifras decimales como tengan los dos factores juntos. Al dividir entre un entero se divide y se conserva la coma.",
    pista: "Trabaja con décimos como si fueran números enteros y después ubica la coma.",
    pasos: (d, res) => d.tipo === "m" ? [`${d.a} × ${d.b} = ${n(d.a) * n(d.b)} sin coma.`, `Hay dos cifras decimales en total.`, `Resultado: ${res}.`] : [`${coma(n(d.a) / 10)} son ${d.a} décimos.`, `${d.a} ÷ ${d.b} = ${n(d.a) / n(d.b)} décimos.`, `Resultado: ${res}.`],
    item(r) {
      if (r() < 0.5) {
        const a = entre(r, 1, 4) * 10 + entre(r, 1, 9), b = entre(r, 1, 4) * 10 + entre(r, 1, 9), res = frac(a * b, 100);
        return { texto: `${coma(a / 10)} × ${coma(b / 10)}`, respuesta: res, errores: sin(res, [[F(a * b, 10), "Puso la coma con una cifra decimal"], [F(a * b, 1000), "Puso la coma con tres cifras decimales"]]), datos: { tipo: "m", a, b } };
      }
      const k = entre(r, 2, 5), q = entre(r, 12, 49), a = k * q, res = frac(q, 10);
      return { texto: `${coma(a / 10)} ÷ ${k}`, respuesta: res, errores: sin(res, [[F(q, 100), "Corrió la coma de más"], [F(q), "Ignoró la coma"]]), datos: { tipo: "d", a, b: k } };
    },
  },
  PTE6: {
    nombre: "Potencias como multiplicación repetida", instruccion: "Calcula",
    ensenar: "Escribir la multiplicación repetida con cuadritos y notar cómo crece el resultado.",
    explicacion: "Una potencia es una multiplicación repetida: la base se multiplica por sí misma tantas veces como indica el exponente. 2⁴ = 2 × 2 × 2 × 2.",
    pista: "Escribe la base tantas veces como diga el exponente y multiplica de a dos.",
    pasos: (d, res) => [`${d.b}^${d.e} significa ${Array(n(d.e)).fill(d.b).join(" × ")}.`, `Multiplica de izquierda a derecha.`, `Resultado: ${res}.`],
    item(r) {
      const b = uno(r, [2, 3, 4, 5, 10]), e = b === 10 ? entre(r, 2, 4) : entre(r, 3, b === 2 ? 6 : 4), res = frac(b ** e);
      return { texto: `${b}^${e}`, respuesta: res, errores: sin(res, [[F(b * e), "Multiplicó la base por el exponente"], [F(b ** (e - 1)), "Multiplicó una vez de menos"]]), datos: { b, e } };
    },
  },
  ENT6: {
    nombre: "Enteros: recta, opuesto y valor absoluto", instruccion: "Escribe el resultado",
    ensenar: "Ubicar números en una recta numérica y medir su distancia al cero.",
    explicacion: "El valor absoluto es la distancia al cero y siempre es positivo: |−7| = 7. El opuesto de un número está al otro lado del cero, a la misma distancia.",
    pista: "Piensa en distancias al cero en la recta: nunca son negativas.",
    pasos: (d, res) => d.tipo === "v" ? [`|−${d.a}| = ${d.a}.`, `|${d.b}| = ${d.b}.`, `${d.a} + ${d.b} = ${res}.`] : [`El opuesto cambia el signo.`, `El opuesto de −${d.a} es ${d.a}.`, `Respuesta: ${res}.`],
    item(r) {
      const a = entre(r, 2, 15), b = entre(r, 2, 15);
      if (r() < 0.5) { const res = frac(a + b); return { texto: `Calcula |−${a}| + |${b}|`, respuesta: res, errores: sin(res, [[F(b - a), "Restó los valores"], [F(-(a + b)), "Dejó el signo negativo"]]), datos: { tipo: "v", a, b } }; }
      const res = frac(a);
      return { texto: `¿Cuál es el opuesto de −${a}?`, respuesta: res, errores: sin(res, [[F(-a), "Repitió el mismo número"], [F(a + 1), "Se movió un lugar de más"]]), datos: { tipo: "o", a, b } };
    },
  },
  RAZ6: {
    nombre: "Razones y proporciones", instruccion: "¿Cuántas tazas?",
    ensenar: "Preparar recetas más grandes y más pequeñas conservando la misma razón entre ingredientes.",
    explicacion: "Una razón compara dos cantidades. Dos razones forman una proporción si valen lo mismo. Se multiplica cada término por el mismo número.",
    pista: "Halla por cuánto se multiplicó la leche y multiplica la harina por lo mismo.",
    pasos: (d, res) => [`La razón es ${d.a} de harina por ${d.b} de leche.`, `${d.L} ÷ ${d.b} = ${n(d.L) / n(d.b)} veces.`, `${d.a} × ${n(d.L) / n(d.b)} = ${res}.`],
    item(r) {
      const a = entre(r, 2, 5), b = a + entre(r, 1, 3), k = entre(r, 2, 6), res = frac(a * k);
      return { texto: `Una receta usa ${a} tazas de harina por cada ${b} tazas de leche. Si se usan ${b * k} tazas de leche, ¿cuántas tazas de harina se necesitan?`, respuesta: res, errores: sin(res, [[F(a + (b * k - b)), "Sumó la diferencia en vez de multiplicar"], [F(b * k), "Repitió la cantidad de leche"]]), datos: { a, b, L: b * k } };
    },
  },
  PAT6: {
    nombre: "Patrones y secuencias", instruccion: "¿Cuántos palillos?",
    ensenar: "Construir figuras con palillos y descubrir cuántos se agregan en cada paso.",
    explicacion: "En un patrón que crece de manera constante, cada figura agrega siempre lo mismo. La figura k tiene la primera más (k − 1) veces lo que se agrega.",
    pista: "Del primer término a la figura pedida hay un salto menos que su número.",
    pasos: (d, res) => [`La figura 1 tiene ${d.a} y cada una agrega ${d.d}.`, `Hasta la figura ${d.k} hay ${n(d.k) - 1} saltos.`, `${d.a} + ${n(d.k) - 1} × ${d.d} = ${res}.`],
    item(r) {
      const a = entre(r, 3, 6), d = entre(r, 2, 5), k = entre(r, 5, 9), res = frac(a + (k - 1) * d);
      return { texto: `La figura 1 de un patrón tiene ${a} palillos y cada figura nueva agrega ${d} más. ¿Cuántos palillos tiene la figura ${k}?`, respuesta: res, errores: sin(res, [[F(a + k * d), "Contó un salto de más"], [F(a * k), "Multiplicó la primera figura por el lugar"], [F(a + (k - 2) * d), "Contó un salto de menos"]]), datos: { a, d, k } };
    },
  },
  MED6: {
    nombre: "Medir y clasificar ángulos", instruccion: "¿Cuántos grados?",
    ensenar: "Medir ángulos con transportador y clasificarlos en agudos, rectos y obtusos.",
    explicacion: "Dos ángulos son complementarios si suman 90° y suplementarios si suman 180°. Al conocer uno, el otro se halla restando.",
    pista: "Resta del total (90° o 180°) el ángulo que ya conoces.",
    pasos: (d, res) => [`Los ${d.tipo === "c" ? "complementarios suman 90°" : "suplementarios suman 180°"}.`, `${d.tipo === "c" ? 90 : 180} − ${d.a}.`, `Mide ${res}°.`],
    item(r) {
      const comp = r() < 0.5, a = comp ? uno(r, [20, 30, 35, 40, 60, 70]) : uno(r, [30, 50, 65, 110, 120, 140]), res = frac((comp ? 90 : 180) - a);
      return { texto: `Dos ángulos son ${comp ? "complementarios" : "suplementarios"} y uno mide ${a}°. ¿Cuánto mide el otro, en grados?`, respuesta: res, errores: sin(res, [[F((comp ? 180 : 90) - a), "Usó el total del otro tipo"], [F(a), "Repitió el mismo ángulo"]]), datos: { tipo: comp ? "c" : "s", a } };
    },
  },
  FCO6: {
    nombre: "Área de figuras compuestas", instruccion: "¿Cuántos cm²?",
    ensenar: "Dividir una figura en L en rectángulos y sumar las áreas.",
    explicacion: "Una figura compuesta se divide en figuras conocidas. Se calcula el área de cada una y se suman.",
    pista: "Calcula cada rectángulo por separado y suma los resultados.",
    pasos: (d, res) => [`Primer rectángulo: ${d.a} × ${d.b} = ${n(d.a) * n(d.b)}.`, `Segundo rectángulo: ${d.c} × ${d.e} = ${n(d.c) * n(d.e)}.`, `Total: ${res} cm².`],
    item(r) {
      const a = entre(r, 4, 9), b = entre(r, 3, 6), c = entre(r, 2, 5), e = entre(r, 2, 4), res = frac(a * b + c * e);
      return { texto: `Una figura en L se forma con un rectángulo de ${a} cm × ${b} cm y otro de ${c} cm × ${e} cm. ¿Cuál es su área total en cm²?`, respuesta: res, errores: sin(res, [[F((a + c) * (b + e)), "Multiplicó las sumas de los lados"], [F(a * b), "Dejó un rectángulo sin sumar"]]), datos: { a, b, c, e } };
    },
  },
  CAR6: {
    nombre: "Plano cartesiano", instruccion: "¿Cuántas unidades?",
    ensenar: "Ubicar puntos en una cuadrícula y contar cuadros entre ellos.",
    explicacion: "En el plano cartesiano cada punto es una pareja (x, y). Si dos puntos están en una línea horizontal, su distancia es la diferencia de sus coordenadas x.",
    pista: "Cuenta desde el negativo hasta el cero y luego hasta el positivo.",
    pasos: (d, res) => [`A está en x = −${d.a} y B en x = ${d.b}.`, `De A al cero hay ${d.a} y del cero a B hay ${d.b}.`, `${d.a} + ${d.b} = ${res}.`],
    item(r) {
      const a = entre(r, 1, 8), b = entre(r, 1, 8), y = entre(r, 1, 6), res = frac(a + b);
      return { texto: `Los puntos A(−${a}, ${y}) y B(${b}, ${y}) están en la misma línea horizontal. ¿Qué distancia hay entre A y B?`, respuesta: res, errores: sin(res, [[F(Math.abs(b - a)), "Restó las coordenadas sin cambiar el signo"], [F(b), "Dio solo la distancia de B al cero"]]), datos: { a, b } };
    },
  },
  CN6: {
    nombre: "Conversión de unidades", instruccion: "Escribe el valor",
    ensenar: "Medir objetos en la unidad grande y en la pequeña y ver que el número cambia.",
    explicacion: "Para pasar a una unidad más grande se divide: 100 cm = 1 m, 1000 g = 1 kg, 1000 mL = 1 L.",
    pista: "Pasar a una unidad más grande da un número más pequeño: divide.",
    pasos: (d, res) => [`${d.f} ${d.u1} equivalen a 1 ${d.u2}.`, `${d.total} ÷ ${d.f}.`, `Son ${res} ${d.u2}.`],
    item(r) {
      const [u1, u2, f] = uno(r, [["cm", "m", 100], ["g", "kg", 1000], ["mL", "L", 1000]] as const), k = entre(r, 2, 9), total = k * f, res = frac(k);
      return { texto: `Convierte ${total} ${u1} a ${u2}.`, respuesta: res, errores: sin(res, [[F(k * 10), `Dividió entre 10 en vez de entre ${f}`], [F(total * f), "Multiplicó en vez de dividir"]]), datos: { u1, u2, f, total } };
    },
  },
  TFR6: {
    nombre: "Tablas de frecuencia y gráficos", instruccion: "¿Qué porcentaje?",
    ensenar: "Tabular una encuesta de la clase y pasar cada frecuencia a porcentaje.",
    explicacion: "La frecuencia relativa es la frecuencia entre el total. Multiplicada por 100 da el porcentaje.",
    pista: "Divide la frecuencia entre el total y multiplica por 100.",
    pasos: (d, res) => [`Frecuencia: ${d.a}. Total: ${d.t}.`, `${d.a} ÷ ${d.t} × 100.`, `Es el ${res} %.`],
    item(r) {
      const t = uno(r, [20, 25, 40, 50]), a = entre(r, 2, t / 2), res = frac(a * 100, t);
      return { texto: `En una encuesta a ${t} estudiantes, ${a} eligieron el color azul. ¿Qué porcentaje del total representan?`, respuesta: res, errores: sin(res, [[F(a, t), "Dejó la fracción sin pasar a porcentaje"], [F(a * 10, t), "Multiplicó por 10 en vez de por 100"]]), datos: { a, t } };
    },
  },
  MMM6: {
    nombre: "Media, mediana y moda", instruccion: "Calcula",
    ensenar: "Comparar la estatura de cinco estudiantes con la media y con el valor del medio.",
    explicacion: "La media es la suma entre la cantidad de datos. La mediana es el dato del medio al ordenarlos de menor a mayor.",
    pista: "Para la mediana, ordena primero. Para la media, suma todo y divide.",
    pasos: (d, res) => d.tipo === "media" ? [`Suma: ${String(d.lista).split(",").map(Number).reduce((x, y) => x + y, 0)}.`, `Divide entre 5.`, `La media es ${res}.`] : [`Ordena: ${String(d.lista).split(",").map(Number).sort((x, y) => x - y).join(", ")}.`, `El del medio es el tercero.`, `La mediana es ${res}.`],
    item(r) {
      const base = [entre(r, 2, 12), entre(r, 2, 12), entre(r, 2, 12), entre(r, 2, 12)], s = base.reduce((x, y) => x + y, 0);
      let ultimo = entre(r, 2, 12);
      while ((s + ultimo) % 5) ultimo++;
      const lista = mezclar(r, [...base, ultimo]), ord = [...lista].sort((x, y) => x - y), media = r() < 0.5, suma = lista.reduce((x, y) => x + y, 0);
      const res = frac(media ? suma / 5 : ord[2]);
      return { texto: `Los datos son: ${lista.join(", ")}. ¿Cuál es la ${media ? "media" : "mediana"}?`, respuesta: res, errores: sin(res, [[F(media ? ord[2] : suma / 5), media ? "Dio la mediana" : "Dio la media"], [F(Math.max(...lista)), "Dio el dato mayor"], [F(Math.min(...lista)), "Dio el dato menor"]]), datos: { tipo: media ? "media" : "mediana", lista: lista.join(",") } };
    },
  },
  EVE6: {
    nombre: "Eventos seguros, posibles e imposibles", instruccion: "¿Cuántas bolas?",
    ensenar: "Sacar fichas de una bolsa y decidir qué resultados son seguros.",
    explicacion: "Un evento es seguro cuando ocurre aun en el peor caso. Para asegurar k bolas del mismo color con c colores, el peor caso es sacar k − 1 de cada color y una más.",
    pista: "Imagina tu peor suerte: k − 1 de cada color. La siguiente completa el grupo.",
    pasos: (d, res) => [`Peor caso: ${n(d.k) - 1} de cada uno de los ${d.c} colores.`, `Son ${(n(d.k) - 1) * n(d.c)} bolas.`, `La siguiente asegura el grupo: ${res}.`],
    item(r) {
      const c = entre(r, 3, 5), k = entre(r, 2, 4), res = frac((k - 1) * c + 1);
      return { texto: `Una bolsa tiene muchas bolas de ${c} colores. ¿Cuántas bolas debes sacar, como mínimo, para estar seguro de tener ${k} del mismo color?`, respuesta: res, errores: sin(res, [[F(k * c), "Sacó k de cada color"], [F((k - 1) * c), "No contó la bola que asegura el grupo"]]), datos: { c, k } };
    },
  },

  // ---------- 7° ----------
  FDN7: {
    nombre: "Fracciones y decimales negativos", instruccion: "Escribe con coma", decimal: true,
    ensenar: "Usar la recta numérica para sumar y restar decimales con signo.",
    explicacion: "Al sumar un decimal negativo y uno positivo se restan sus valores absolutos y se deja el signo del que tenga mayor valor absoluto.",
    pista: "Compara los valores absolutos: el mayor decide el signo del resultado.",
    pasos: (d, res) => [`Valores absolutos: ${coma(n(d.x) / 10)} y ${coma(n(d.y) / 10)}.`, `Resta el menor al mayor: ${coma(Math.abs(n(d.y) - n(d.x)) / 10)}.`, `Signo del mayor valor absoluto: ${res}.`],
    item(r) {
      const x = entre(r, 11, 49);
      let y = entre(r, 11, 49);
      if (y === x) y += 1;
      const res = frac(y - x, 10);
      return { texto: `−${coma(x / 10)} + ${coma(y / 10)}`, respuesta: res, errores: sin(res, [[F(x + y, 10), "Sumó los valores sin considerar el signo"], [F(x - y, 10), "Invirtió el signo del resultado"]]), datos: { x, y } };
    },
  },
  RCE7: {
    nombre: "Raíces cuadradas exactas", instruccion: "¿Cuánto mide el lado?",
    ensenar: "Armar cuadrados con baldosas y ver qué número multiplicado por sí mismo da el área.",
    explicacion: "La raíz cuadrada es la operación inversa de elevar al cuadrado. El lado de un cuadrado es la raíz cuadrada de su área.",
    pista: "Busca el número que multiplicado por sí mismo da el área.",
    pasos: (d, res) => [`Área = lado × lado = ${d.a}.`, `Busca ${res} × ${res}.`, `El lado mide ${res} m.`],
    item(r) {
      const l = entre(r, 4, 15), a = l * l, res = frac(l);
      return { texto: `Un cuadrado tiene un área de ${a} m². ¿Cuánto mide su lado en metros?`, respuesta: res, errores: sin(res, [[F(a, 2), "Dividió el área entre 2"], [F(a, 4), "Dividió el área entre 4"], [F(a), "Dio el área sin sacar la raíz"]]), datos: { a } };
    },
  },
  PIN7: {
    nombre: "Proporcionalidad inversa", instruccion: "¿Cuántos días?",
    ensenar: "Comparar cuánto tarda en pintarse un muro con más y con menos pintores.",
    explicacion: "En la proporcionalidad inversa, si una cantidad se multiplica por k, la otra se divide entre k. El producto de las dos se mantiene.",
    pista: "Halla por cuánto se multiplicaron los trabajadores y divide los días entre ese número.",
    pasos: (d, res) => [`${d.a} obreros × ${d.b} días = ${n(d.a) * n(d.b)} jornadas.`, `Con ${d.c} obreros: ${n(d.a) * n(d.b)} ÷ ${d.c}.`, `Terminan en ${res} días.`],
    item(r) {
      const a = uno(r, [2, 3, 4]), m = uno(r, [2, 3]), b = 6 * entre(r, 2, 5), c = a * m, res = frac(b / m);
      return { texto: `${a} obreros terminan una obra en ${b} días. ¿En cuántos días la terminarán ${c} obreros, trabajando al mismo ritmo?`, respuesta: res, errores: sin(res, [[F(b * m), "Multiplicó en vez de dividir"], [F(b - m), "Restó en vez de dividir"]]), datos: { a, b, c } };
    },
  },
  REP7: {
    nombre: "Repartos proporcionales y escalas", instruccion: "¿Cuánto recibe? (sin puntos)",
    ensenar: "Repartir una ganancia entre socios según lo que aportó cada uno.",
    explicacion: "En un reparto proporcional, cada parte es proporcional a lo aportado. Se divide el total entre la suma de las partes y se multiplica por la parte de cada uno.",
    pista: "Divide la ganancia entre la suma de las partes y multiplica por la parte del primero.",
    pasos: (d, res) => [`Partes: ${d.a} + ${d.b} = ${n(d.a) + n(d.b)}.`, `Cada parte vale ${d.G} ÷ ${n(d.a) + n(d.b)} = ${n(d.G) / (n(d.a) + n(d.b))}.`, `Al primero le tocan ${d.a} partes: ${res}.`],
    item(r) {
      const [a, b] = uno(r, [[1, 2], [2, 3], [1, 3], [3, 2]] as const), g = uno(r, [5000, 10000, 20000]), G = (a + b) * g, res = frac(a * g);
      return { texto: `Dos socios invirtieron en proporción ${a} a ${b} y ganaron $${G}. ¿Cuánto le corresponde al primero?`, respuesta: res, errores: sin(res, [[F(G, 2), "Repartió por partes iguales"], [F(b * g), "Dio la parte del otro socio"]]), datos: { a, b, G } };
    },
  },
  DES7: {
    nombre: "Descuentos, IVA y valor antes del descuento", instruccion: "Escribe el valor (sin puntos)",
    ensenar: "Comparar etiquetas de precios en una tienda y calcular lo que realmente se paga.",
    explicacion: "Con un descuento del p %, se paga el (100 − p) % del precio. Para hallar el precio original se divide el precio final entre ese porcentaje.",
    pista: "Si hay 20 % de descuento, se paga el 80 % del precio.",
    pasos: (d, res) => d.tipo === "d" ? [`Se paga el ${100 - n(d.p)} % del precio.`, `${d.P} × ${100 - n(d.p)} ÷ 100.`, `Precio final: $${res}.`] : [`El precio final es el ${100 - n(d.p)} % del original.`, `${d.F} × 100 ÷ ${100 - n(d.p)}.`, `Precio original: $${res}.`],
    item(r) {
      if (r() < 0.5) {
        const P = entre(r, 4, 20) * 5000, p = uno(r, [10, 20, 25, 50]), res = frac(P * (100 - p), 100);
        return { texto: `Un artículo de $${P} tiene un ${p} % de descuento. ¿Cuánto se paga por él?`, respuesta: res, errores: sin(res, [[F(P * p, 100), "Dio el valor del descuento, no el precio a pagar"], [F(P - p), "Restó el porcentaje como si fueran pesos"], [F(P + (P * p) / 100), "Sumó el descuento en vez de restarlo"]]), datos: { tipo: "d", P, p, F: 0 } };
      }
      const O = entre(r, 4, 20) * 5000, p = uno(r, [20, 25, 50]), Fp = (O * (100 - p)) / 100, res = frac(O);
      return { texto: `Después de un ${p} % de descuento, un artículo cuesta $${Fp}. ¿Cuál era su precio original?`, respuesta: res, errores: sin(res, [[F(Fp * (100 + p), 100), "Sumó el porcentaje al precio con descuento"], [F(Fp + p), "Sumó el porcentaje como si fueran pesos"], [F(Fp * 2), "Duplicó el precio con descuento"]]), datos: { tipo: "a", P: 0, p, F: Fp } };
    },
  },
  INT7: {
    nombre: "Interés simple", instruccion: "¿Cuánto interés? (sin puntos)",
    ensenar: "Simular un ahorro en una cuenta y ver cuánto crece cada año.",
    explicacion: "El interés simple se calcula siempre sobre el capital inicial: I = C × r × t ÷ 100, con r en porcentaje anual y t en años.",
    pista: "Calcula el interés de un año y multiplícalo por los años.",
    pasos: (d, res) => [`Un año: ${d.C} × ${d.r} ÷ 100 = ${(n(d.C) * n(d.r)) / 100}.`, `Por ${d.t} años: ${(n(d.C) * n(d.r)) / 100} × ${d.t}.`, `Interés: $${res}.`],
    item(r) {
      const C = uno(r, [100000, 200000, 500000]), tasa = uno(r, [2, 5, 10]), t = entre(r, 2, 4), res = frac(C * tasa * t, 100);
      return { texto: `Depositas $${C} a un interés simple del ${tasa} % anual durante ${t} años. ¿Cuánto interés ganas?`, respuesta: res, errores: sin(res, [[F(C * tasa, 100), "Calculó solo un año"], [F(C + (C * tasa * t) / 100), "Sumó el capital al interés"]]), datos: { C, r: tasa, t } };
    },
  },
  ALG7: {
    nombre: "Pasar frases a lenguaje algebraico", instruccion: "Calcula",
    ensenar: "Traducir frases como «el triple de un número más dos» a una expresión con letras.",
    explicacion: "Una frase se traduce a una expresión con letras: «un número multiplicado por a y aumentado en b» es a·n + b. Después se reemplaza la letra por el valor.",
    pista: "Escribe la expresión y reemplaza n por su valor respetando el orden de las operaciones.",
    pasos: (d, res) => [`La expresión es ${d.a}n + ${d.b}.`, `Con n = ${d.k}: ${d.a} × ${d.k} + ${d.b}.`, `Vale ${res}.`],
    item(r) {
      const a = entre(r, 2, 6), b = entre(r, 1, 9), k = entre(r, 2, 9), res = frac(a * k + b);
      return { texto: `Un número multiplicado por ${a} y aumentado en ${b} se escribe ${a}n + ${b}. ¿Cuánto vale la expresión si n = ${k}?`, respuesta: res, errores: sin(res, [[F((a + b) * k), "Sumó antes de multiplicar"], [F(a + k + b), "Sumó todos los números"]]), datos: { a, b, k } };
    },
  },
  PAR7: {
    nombre: "Ángulos entre paralelas y una secante", instruccion: "¿Cuántos grados?",
    ensenar: "Dibujar dos rectas paralelas cortadas por una secante y medir los ángulos que se forman.",
    explicacion: "Entre paralelas, los ángulos alternos internos son iguales y los colaterales internos suman 180°.",
    pista: "Alternos: iguales. Colaterales: suman 180°.",
    pasos: (d, res) => d.tipo === "alt" ? [`Los alternos internos son iguales.`, `El ángulo mide ${d.a}°.`, `Respuesta: ${res}°.`] : [`Los colaterales internos suman 180°.`, `180 − ${d.a}.`, `Respuesta: ${res}°.`],
    item(r) {
      const alt = r() < 0.5, a = uno(r, [40, 50, 55, 65, 70, 75]), res = frac(alt ? a : 180 - a);
      return { texto: `Dos rectas paralelas son cortadas por una secante. Un ángulo mide ${a}°. ¿Cuánto mide su ${alt ? "alterno interno" : "colateral interno"}?`, respuesta: res, errores: sin(res, [[F(alt ? 180 - a : a), alt ? "Usó la regla de los colaterales" : "Usó la regla de los alternos"], [F(90 - a), "Restó de 90° en vez de 180°"]]), datos: { tipo: alt ? "alt" : "col", a } };
    },
  },
  CIR7: {
    nombre: "Circunferencia y círculo", instruccion: "Escribe con coma", decimal: true,
    ensenar: "Medir con una cuerda el contorno de una tapa y compararlo con su diámetro.",
    explicacion: "La longitud de la circunferencia es L = 2 · π · r, con π ≈ 3,14.",
    pista: "Multiplica 2 por 3,14 y por el radio.",
    pasos: (d, res) => [`L = 2 × 3,14 × ${d.r}.`, `2 × 3,14 = 6,28.`, `6,28 × ${d.r} = ${res}.`],
    item(r) {
      const rad = entre(r, 2, 10), res = frac(628 * rad, 100);
      return { texto: `El radio de una circunferencia mide ${rad} cm. Con π = 3,14, ¿cuánto mide su longitud en cm?`, respuesta: res, errores: sin(res, [[F(314 * rad, 100), "Olvidó multiplicar por 2"], [F(314 * rad * rad, 100), "Usó el área en vez de la longitud"], [F(628 * rad * 2, 100), "Duplicó la longitud"]]), datos: { r: rad } };
    },
  },
  VOP7: {
    nombre: "Volumen de prismas y cilindros", instruccion: "¿Cuántos cm³?",
    ensenar: "Llenar recipientes con arroz para comparar el volumen de prismas y cilindros.",
    explicacion: "El volumen de un prisma o de un cilindro es el área de la base por la altura. En el cilindro, el área de la base es π · r² (aquí π = 3).",
    pista: "Calcula el área de la base y multiplícala por la altura.",
    pasos: (d, res) => d.tipo === "p" ? [`Área de la base: ${d.b} cm².`, `Altura: ${d.h} cm.`, `${d.b} × ${d.h} = ${res} cm³.`] : [`Área de la base: 3 × ${d.rad}² = ${3 * n(d.rad) ** 2}.`, `Altura: ${d.h} cm.`, `${3 * n(d.rad) ** 2} × ${d.h} = ${res} cm³.`],
    item(r) {
      if (r() < 0.5) {
        const b = entre(r, 6, 20), h = entre(r, 3, 9), res = frac(b * h);
        return { texto: `Un prisma tiene una base de ${b} cm² y una altura de ${h} cm. ¿Cuál es su volumen en cm³?`, respuesta: res, errores: sin(res, [[F(b + h), "Sumó base y altura"], [F(b * h, 3), "Aplicó la fórmula de la pirámide"]]), datos: { tipo: "p", b, h, rad: 0 } };
      }
      const rad = entre(r, 2, 5), h = entre(r, 3, 8), res = frac(3 * rad * rad * h);
      return { texto: `Un cilindro tiene radio ${rad} cm y altura ${h} cm. Con π = 3, ¿cuál es su volumen en cm³?`, respuesta: res, errores: sin(res, [[F(3 * rad * h), "Usó el radio sin elevarlo al cuadrado"], [F(3 * rad * rad), "Olvidó multiplicar por la altura"]]), datos: { tipo: "c", b: 0, h, rad } };
    },
  },
  TRA7: {
    nombre: "Traslaciones, rotaciones y reflexiones", instruccion: "Escribe la coordenada",
    ensenar: "Mover figuras recortadas sobre una cuadrícula: deslizarlas, girarlas y voltearlas.",
    explicacion: "Trasladar suma o resta a las coordenadas. Reflejar en el eje x cambia el signo de y; reflejar en el eje y cambia el signo de x.",
    pista: "Decide qué coordenada cambia y cómo cambia.",
    pasos: (d, res) => d.tipo === "t" ? [`Se mueve ${d.a} a la derecha.`, `${d.x} + ${d.a}.`, `Nueva x: ${res}.`] : d.tipo === "ex" ? [`Reflejar en el eje x cambia el signo de y.`, `y era ${d.y}.`, `Nueva y: ${res}.`] : [`Reflejar en el eje y cambia el signo de x.`, `x era ${d.x}.`, `Nueva x: ${res}.`],
    item(r) {
      const x = entre(r, 1, 8), y = entre(r, 1, 8), a = entre(r, 2, 6), t = uno(r, ["t", "ex", "ey"] as const);
      if (t === "t") { const res = frac(x + a); return { texto: `El punto (${x}, ${y}) se traslada ${a} unidades a la derecha. ¿Cuál es la nueva coordenada x?`, respuesta: res, errores: sin(res, [[F(x - a), "Lo movió a la izquierda"], [F(y + a), "Cambió la coordenada y"], [F(x), "No movió el punto"]]), datos: { tipo: t, x, y, a } }; }
      if (t === "ex") { const res = frac(-y); return { texto: `El punto (${x}, ${y}) se refleja en el eje x. ¿Cuál es la nueva coordenada y?`, respuesta: res, errores: sin(res, [[F(y), "No cambió el signo"], [F(-x), "Cambió la coordenada equivocada"], [F(x), "Usó la coordenada x sin reflejar"]]), datos: { tipo: t, x, y, a } }; }
      const res = frac(-x);
      return { texto: `El punto (${x}, ${y}) se refleja en el eje y. ¿Cuál es la nueva coordenada x?`, respuesta: res, errores: sin(res, [[F(x), "No cambió el signo"], [F(-y), "Cambió la coordenada equivocada"], [F(y), "Usó la coordenada y sin reflejar"]]), datos: { tipo: t, x, y, a } };
    },
  },
  GEN7: {
    nombre: "Gráficos de líneas y gráficos engañosos", instruccion: "¿Qué porcentaje?",
    ensenar: "Comparar el mismo gráfico con el eje completo y con el eje recortado para ver cómo engaña.",
    explicacion: "Un gráfico puede exagerar un cambio si el eje no empieza en cero. El dato real es el cambio porcentual: (nuevo − antiguo) ÷ antiguo × 100.",
    pista: "No mires cuánto se ve que sube: calcula el porcentaje con los números.",
    pasos: (d, res) => [`Aumento: ${d.b} − ${d.a} = ${n(d.b) - n(d.a)}.`, `${n(d.b) - n(d.a)} ÷ ${d.a} × 100.`, `Aumentó un ${res} %.`],
    item(r) {
      const a = uno(r, [40, 80, 100, 200]), p = uno(r, [10, 25, 50, 100]), b = a + (a * p) / 100, res = frac(p);
      return { texto: `Un gráfico de una tienda muestra que las ventas pasaron de ${a} a ${b} unidades. ¿En qué porcentaje aumentaron realmente?`, respuesta: res, errores: sin(res, [[F(b - a), "Dio el aumento en unidades"], [F(p + 10), "Sumó 10 al porcentaje"], [F(b), "Dio el valor final en vez del porcentaje"]]), datos: { a, b } };
    },
  },
  PRE7: {
    nombre: "Probabilidad de un evento simple", instruccion: "Escribe la fracción",
    ensenar: "Sacar fichas de colores de una bolsa y comparar lo que se espera con lo que ocurre.",
    explicacion: "La probabilidad de un evento simple es el número de casos favorables dividido entre el número de casos posibles. Siempre está entre 0 y 1.",
    pista: "Los casos posibles son todas las bolas, no solo las de otro color.",
    pasos: (d, res) => [`Casos posibles: ${d.ro} + ${d.az} + ${d.ve} = ${n(d.ro) + n(d.az) + n(d.ve)}.`, `Casos favorables: ${d.az}.`, `Probabilidad: ${res}.`],
    item(r) {
      const ro = entre(r, 2, 6), az = entre(r, 2, 6), ve = entre(r, 2, 6), res = frac(az, ro + az + ve);
      return { texto: `Una bolsa tiene ${ro} bolas rojas, ${az} azules y ${ve} verdes. ¿Cuál es la probabilidad de sacar una bola azul?`, respuesta: res, errores: sin(res, [[F(az, ro + ve), "Dividió entre las bolas de otros colores"], [F(az, ro + az), "Olvidó las bolas verdes del total"]]), datos: { ro, az, ve } };
    },
  },
};
