// Etapa avanzada (10° y 11°): modelado, rigor y preparación para Saber 11.
// Redacción y ejercicios propios. Pendiente de revisión de la docente al ver cada tema en pantalla.
import { entre, F, frac, uno } from "./fracciones.ts";
import type { Extra } from "./habilidades.ts";
import { mezclar, n, sin } from "./ejercicios-media.ts";

const fact = (x: number): number => (x <= 1 ? 1 : x * fact(x - 1));

export const EJERCICIOS_AVANZADA: Record<string, Extra> = {
  // ---------- 10° ----------
  GRD10: {
    nombre: "Ángulos en grados y radianes", instruccion: "Escribe el número",
    ensenar: "Enrollar un radio sobre la circunferencia para ver qué es un radián y relacionarlo con los grados.",
    explicacion: "Una vuelta completa son 360° o 2π rad, así que π rad = 180°. Para pasar de radianes a grados se reemplaza π por 180°.",
    pista: "Reemplaza π por 180 y simplifica la fracción.",
    pasos: (d, res) => d.tipo === "r" ? [`π rad = 180°.`, `${d.p}·180 ÷ ${d.q}.`, `Son ${res}°.`] : [`${d.deg}° es ${d.deg}/180 de π.`, `Con denominador ${d.q}: ${d.deg} × ${d.q} ÷ 180.`, `El numerador es ${res}.`],
    item(r) {
      const [p, q] = uno(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6]] as const);
      if (r() < 0.5) {
        const res = frac((180 * p) / q);
        return { texto: `Convierte ${p === 1 ? "" : p}π/${q} rad a grados.`, respuesta: res, errores: sin(res, [[F(p * q), "Multiplicó numerador y denominador"], [F(180 / q), "Olvidó el numerador"], [F(360 / q), "Usó 360° en vez de 180° para π rad"]]), datos: { tipo: "r", p, q, deg: 0 } };
      }
      const deg = (180 * p) / q, res = frac(p);
      return { texto: `${deg}° equivale a kπ/${q} rad. ¿Cuánto vale k?`, respuesta: res, errores: sin(res, [[F(deg), "Dio los grados"], [F(q - p), "Usó el ángulo suplementario"], [F(p + q), "Sumó numerador y denominador"]]), datos: { tipo: "g", p, q, deg } };
    },
  },
  ELE10: {
    nombre: "Ángulos de elevación y depresión", instruccion: "¿Cuántos metros?",
    ensenar: "Medir con un transportador casero el ángulo con el que se ve la copa de un árbol.",
    explicacion: "El ángulo de elevación se mide desde la horizontal hacia arriba. Con 45°, la altura es igual a la distancia horizontal (tan 45° = 1). Con 30°, la altura es la mitad de la línea de visión (sen 30° = 1/2).",
    pista: "Identifica el triángulo rectángulo y elige entre seno y tangente.",
    pasos: (d, res) => d.tipo === "t" ? [`Con 45°, tan 45° = 1.`, `Altura = distancia × 1.`, `Altura: ${res} m.`] : [`Con 30°, sen 30° = 1/2.`, `Altura = ${d.L} × 1/2.`, `Altura: ${res} m.`],
    item(r) {
      if (r() < 0.5) { const dd = entre(r, 8, 40), res = frac(dd); return { texto: `Desde un punto a ${dd} m de la base de un edificio, el ángulo de elevación a la azotea es 45°. ¿Qué altura tiene el edificio en metros?`, respuesta: res, errores: sin(res, [[F(dd * 2), "Duplicó la distancia"], [F(dd, 2), "Usó la mitad (seno de 30°)"]]), datos: { tipo: "t", L: dd } }; }
      const L = entre(r, 5, 20) * 2, res = frac(L, 2);
      return { texto: `Una escalera de ${L} m se apoya en un muro formando 30° con el suelo. ¿A qué altura toca el muro, en metros?`, respuesta: res, errores: sin(res, [[F(L), "Dio el largo de la escalera"], [F(L * 2), "Duplicó el largo"]]), datos: { tipo: "s", L } };
    },
  },
  LSC10: {
    nombre: "Ley de senos y ley de cosenos", instruccion: "¿Cuánto mide el lado?",
    ensenar: "Resolver triángulos que no tienen ángulo recto usando lados y ángulos conocidos.",
    explicacion: "Ley de cosenos: c² = a² + b² − 2ab·cos C. Con C = 60° queda c² = a² + b² − ab. Ley de senos: a/sen A = b/sen B.",
    pista: "Escribe la ley que corresponde y reemplaza los datos con cuidado en los signos.",
    pasos: (d, res) => d.tipo === "c" ? [`c² = ${d.a}² + ${d.b}² − ${d.a}·${d.b}.`, `c² = ${n(d.a) ** 2 + n(d.b) ** 2 - n(d.a) * n(d.b)}.`, `c = ${res}.`] : [`a/sen 30° = x/sen 90°.`, `${d.a} ÷ 1/2 = x ÷ 1.`, `x = ${res}.`],
    item(r) {
      if (r() < 0.5) {
        const [a, b, c] = uno(r, [[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13]] as const), res = frac(c);
        return { texto: `En un triángulo, dos lados miden ${a} cm y ${b} cm y el ángulo entre ellos es 60°. ¿Cuánto mide el tercer lado en cm?`, respuesta: res, errores: sin(res, [[F(a + b), "Sumó los lados"], [F(Math.round(Math.sqrt(a * a + b * b)) || 1), "Aplicó Pitágoras sin restar el término del coseno"]]), datos: { tipo: "c", a, b } };
      }
      const a = entre(r, 3, 12), res = frac(2 * a);
      return { texto: `En un triángulo, el lado opuesto a un ángulo de 30° mide ${a} cm. ¿Cuánto mide el lado opuesto al ángulo de 90°?`, respuesta: res, errores: sin(res, [[F(a), "Repitió el mismo lado"], [F(a, 2), "Dividió entre 2 en vez de multiplicar"]]), datos: { tipo: "s", a, b: 0 } };
    },
  },
  UNI10: {
    nombre: "Circunferencia unitaria y gráficas", instruccion: "¿Cuántos ángulos?",
    ensenar: "Recorrer la circunferencia de radio 1 y ver cómo cambian el seno (altura) y el coseno (ancho).",
    explicacion: "En la circunferencia unitaria, el seno es la altura del punto y el coseno su posición horizontal. Un mismo valor puede repetirse en dos ángulos distintos entre 0° y 360°.",
    pista: "Piensa en cuántas veces el punto cruza esa altura (o esa posición) en una vuelta.",
    pasos: (d, res) => [`Mira la altura o el ancho ${d.v} en la circunferencia.`, `Cuenta los puntos de una vuelta (de 0° a menos de 360°).`, `Hay ${res}.`],
    item(r) {
      const fn = r() < 0.5 ? "sen" : "cos", v = uno(r, ["1/2", "−1/2", "0", "1", "−1"]);
      const res = frac(v === "1" || v === "−1" ? 1 : v === "0" && fn === "sen" ? 2 : 2);
      return { texto: `¿Cuántos ángulos θ, con 0° ≤ θ < 360°, cumplen ${fn} θ = ${v}?`, respuesta: res, errores: sin(res, [[F(res.n === 1 ? 2 : 1), res.n === 1 ? "Contó dos puntos donde solo hay uno" : "Contó un solo punto"], [F(4), "Contó los cuatro cuadrantes"]]), datos: { fn, v } };
    },
  },
  IDT10: {
    nombre: "Identidades y ecuaciones trigonométricas", instruccion: "Escribe el número",
    ensenar: "Verificar con un triángulo 3-4-5 que sen² + cos² siempre vale 1.",
    explicacion: "La identidad fundamental dice sen²θ + cos²θ = 1. Si sen θ = a/c en el primer cuadrante, cos θ = √(c² − a²)/c.",
    pista: "Calcula c² − a² y saca la raíz.",
    pasos: (d, res) => [`sen²θ + cos²θ = 1.`, `cos²θ = 1 − (${d.a}/${d.c})² = ${n(d.c) ** 2 - n(d.a) ** 2}/${n(d.c) ** 2}.`, `cos θ = ${res}/${d.c}, así que el numerador es ${res}.`],
    item(r) {
      const [a, b, c] = uno(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const), res = frac(b);
      return { texto: `En el primer cuadrante, sen θ = ${a}/${c}. Si cos θ = x/${c}, ¿cuánto vale x?`, respuesta: res, errores: sin(res, [[F(c - a), "Restó los numeradores"], [F(a), "Repitió el numerador del seno"]]), datos: { a, c } };
    },
  },
  DPR10: {
    nombre: "Distancia, punto medio y ecuación de la recta", instruccion: "Escribe el resultado",
    ensenar: "Ubicar dos puntos en el plano y calcular su distancia, su punto medio y la pendiente.",
    explicacion: "Distancia: √(Δx² + Δy²). Punto medio: promedio de las coordenadas. Pendiente: Δy ÷ Δx.",
    pista: "Calcula primero Δx y Δy.",
    pasos: (d, res) => d.tipo === "d" ? [`Δx = ${d.dx}, Δy = ${d.dy}.`, `√(${n(d.dx) ** 2} + ${n(d.dy) ** 2}).`, `Distancia: ${res}.`] : d.tipo === "m" ? [`Suma las coordenadas x: ${d.x1} + ${d.x2}.`, `Divide entre 2.`, `Punto medio x: ${res}.`] : [`Δy = ${d.dy} y Δx = ${d.dx}.`, `${d.dy} ÷ ${d.dx}.`, `Pendiente: ${res}.`],
    item(r) {
      const [dx, dy] = uno(r, [[3, 4], [6, 8], [5, 12], [8, 6]] as const), x1 = entre(r, 1, 6), y1 = entre(r, 1, 6), x2 = x1 + dx, y2 = y1 + dy, t = uno(r, ["d", "m", "p"] as const);
      const base = { x1, x2, dx, dy };
      if (t === "d") { const res = frac(Math.hypot(dx, dy)); return { texto: `Calcula la distancia entre A(${x1}, ${y1}) y B(${x2}, ${y2}).`, respuesta: res, errores: sin(res, [[F(dx + dy), "Sumó las diferencias"], [F(dx * dy), "Multiplicó las diferencias"]]), datos: { tipo: t, ...base } }; }
      if (t === "m") { const xx = x1 + x2 + ((x1 + x2) % 2), res = frac((x1 + x2 + ((x1 + x2) % 2)) / 2); return { texto: `Halla la coordenada x del punto medio entre A(${x1}, ${y1}) y B(${x2 + ((x1 + x2) % 2)}, ${y2}).`, respuesta: res, errores: sin(res, [[F(xx), "No dividió entre 2"], [F(x1 + dx + 1), "Usó la distancia en vez del punto medio"]]), datos: { tipo: t, ...base, x2: x2 + ((x1 + x2) % 2) } }; }
      const res = frac(dy, dx);
      return { texto: `Halla la pendiente de la recta que pasa por A(${x1}, ${y1}) y B(${x2}, ${y2}). Escribe la fracción.`, respuesta: res, errores: sin(res, [[F(dx, dy), "Invirtió la fracción"], [F(dy - dx), "Restó en vez de dividir"]]), datos: { tipo: t, ...base } };
    },
  },
  CPE10: {
    nombre: "Circunferencia, parábola y elipse", instruccion: "Escribe el número",
    ensenar: "Dibujar con un hilo y dos chinches una elipse, y reconocer la circunferencia y la parábola como lugares geométricos.",
    explicacion: "La circunferencia (x − h)² + (y − k)² = r² tiene radio r. En la parábola x² = 4py, p es la distancia del vértice al foco.",
    pista: "Compara la ecuación con la forma estándar.",
    pasos: (d, res) => d.tipo === "c" ? [`Forma: (x − h)² + (y − k)² = r².`, `r² = ${d.v}.`, `r = ${res}.`] : [`Forma: x² = 4py.`, `4p = ${d.v}.`, `p = ${res}.`],
    item(r) {
      if (r() < 0.5) { const rad = entre(r, 2, 12), res = frac(rad); return { texto: `¿Cuánto mide el radio de la circunferencia (x − 3)² + (y + 1)² = ${rad * rad}?`, respuesta: res, errores: sin(res, [[F(rad * rad), "Dio r² como radio"], [F(rad * 2), "Dio el diámetro"]]), datos: { tipo: "c", v: rad * rad } }; }
      const p = entre(r, 1, 8), res = frac(p);
      return { texto: `En la parábola x² = ${4 * p}y, ¿cuánto vale p, la distancia del vértice al foco?`, respuesta: res, errores: sin(res, [[F(4 * p), "Dio el coeficiente completo"], [F(2 * p), "Dividió entre 2 en vez de entre 4"]]), datos: { tipo: "p", v: 4 * p } };
    },
  },
  PYC10: {
    nombre: "Permutaciones y combinaciones", instruccion: "¿De cuántas formas?",
    ensenar: "Armar filas y comités con tarjetas para sentir cuándo importa el orden y cuándo no.",
    explicacion: "Si el orden importa, se usan permutaciones: n!/(n−k)!. Si no importa, combinaciones: n!/(k!(n−k)!).",
    pista: "Pregúntate: ¿cambiar de lugar a dos personas da otro resultado?",
    pasos: (d, res) => d.tipo === "p" ? [`El orden importa: ${d.n} × ${n(d.n) - 1}${n(d.k) === 3 ? ` × ${n(d.n) - 2}` : ""}.`, `Multiplica.`, `Hay ${res} formas.`] : [`El orden no importa.`, `Calcula las permutaciones y divide entre ${d.k}!.`, `Hay ${res} formas.`],
    item(r) {
      const nn = entre(r, 5, 8), k = entre(r, 2, 3), perm = r() < 0.5, p = fact(nn) / fact(nn - k), c = p / fact(k), res = frac(perm ? p : c);
      return { texto: perm ? `De ${nn} atletas se eligen ${k === 2 ? "primero y segundo" : "primero, segundo y tercero"} en una carrera. ¿De cuántas formas puede quedar el podio de ${k} lugares?` : `De ${nn} estudiantes se elige un comité de ${k}. ¿De cuántas formas se puede elegir?`, respuesta: res, errores: sin(res, [[F(perm ? c : p), perm ? "Dividió entre k!, pero el orden sí importa" : "No dividió entre k!, pero el orden no importa"], [F(nn * k), "Multiplicó n por k"], [F(nn + k), "Sumó n y k"]]), datos: { tipo: perm ? "p" : "c", n: nn, k } };
    },
  },
  CUA10: {
    nombre: "Cuartiles, percentiles y diagramas de caja", instruccion: "Calcula",
    ensenar: "Ordenar los datos y dividirlos en cuatro partes iguales para dibujar la caja.",
    explicacion: "Con 7 datos ordenados, la mediana es el 4.º, Q₁ es el 2.º y Q₃ es el 6.º. El rango intercuartílico es Q₃ − Q₁.",
    pista: "Ordena de menor a mayor y cuenta posiciones.",
    pasos: (d, res) => [`Ordena: ${String(d.lista).split(",").map(Number).sort((a, b) => a - b).join(", ")}.`, `Q₁ es el 2.º dato y Q₃ es el 6.º.`, `Q₃ − Q₁ = ${res}.`],
    item(r) {
      const set = new Set<number>();
      while (set.size < 7) set.add(entre(r, 1, 40));
      const v = mezclar(r, [...set]), o = [...v].sort((a, b) => a - b), res = frac(o[5] - o[1]);
      return { texto: `Con los datos ${v.join(", ")}, ¿cuánto vale el rango intercuartílico (Q₃ − Q₁)?`, respuesta: res, errores: sin(res, [[F(o[6] - o[0]), "Dio el rango total"], [F(o[4] - o[2]), "Usó posiciones equivocadas"]]), datos: { lista: v.join(",") } };
    },
  },

  // ---------- 11° ----------
  DES11: {
    nombre: "Desigualdades e intervalos", instruccion: "¿Cuántos enteros?",
    ensenar: "Representar intervalos en la recta con círculos llenos (incluye) y vacíos (no incluye).",
    explicacion: "En [a, b] se incluyen los dos extremos y en [a, b) solo el primero. Para contar enteros: b − a (+1 si se incluyen los dos).",
    pista: "Fíjate si el extremo derecho tiene paréntesis o corchete.",
    pasos: (d, res) => [`Desde −${d.a} hasta ${d.b}.`, `${d.cerrado === 1 ? "Con ambos extremos incluidos" : "El derecho no se incluye"}.`, `Hay ${res} enteros.`],
    item(r) {
      const a = entre(r, 1, 6), b = entre(r, 2, 8), cer = r() < 0.5, res = frac(a + b + (cer ? 1 : 0));
      return { texto: `¿Cuántos números enteros hay en el intervalo [−${a}, ${b}${cer ? "]" : ")"}?`, respuesta: res, errores: sin(res, [[F(a + b + (cer ? 0 : 1)), "Se equivocó con el extremo derecho"], [F(b - a + 1), "Restó en vez de sumar la parte negativa"]]), datos: { a, b, cerrado: cer ? 1 : 0 } };
    },
  },
  DOM11: {
    nombre: "Dominio, rango, composición e inversa", instruccion: "Calcula",
    ensenar: "Pensar una función como una máquina: qué entradas acepta y qué salidas da.",
    explicacion: "El dominio es el conjunto de entradas permitidas; en √(ax − b) se necesita ax − b ≥ 0. La composición (g∘f)(x) = g(f(x)) aplica primero f.",
    pista: "Aplica las funciones de adentro hacia afuera.",
    pasos: (d, res) => d.tipo === "c" ? [`f(${d.k}) = ${d.a}·${d.k} + ${d.b} = ${n(d.a) * n(d.k) + n(d.b)}.`, `g eleva al cuadrado.`, `Resultado: ${res}.`] : [`Debe cumplirse ${d.a}x − ${d.b} ≥ 0.`, `x ≥ ${d.b} ÷ ${d.a}.`, `El menor entero del dominio es ${res}.`],
    item(r) {
      const a = entre(r, 2, 4);
      if (r() < 0.5) { const b = entre(r, 1, 5), k = entre(r, 1, 4), res = frac((a * k + b) ** 2); return { texto: `Si f(x) = ${a}x + ${b} y g(x) = x², ¿cuánto vale (g∘f)(${k})?`, respuesta: res, errores: sin(res, [[F(a * k * k + b), "Calculó f(g(x)) en vez de g(f(x))"], [F((a * k) ** 2 + b * b), "Elevó cada término por separado"]]), datos: { tipo: "c", a, b, k } }; }
      const c = entre(r, 1, 6), res = frac(c);
      return { texto: `¿Cuál es el menor número entero del dominio de f(x) = √(${a}x − ${a * c})?`, respuesta: res, errores: sin(res, [[F(c + 1), "Excluyó el valor del borde"], [F(a * c), "Dio el término independiente"]]), datos: { tipo: "d", a, b: a * c, k: 0 } };
    },
  },
  POL11: {
    nombre: "Funciones polinomiales y racionales", instruccion: "Calcula",
    ensenar: "Dividir polinomios y ver qué pasa con la función cerca de un valor que anula el denominador.",
    explicacion: "Teorema del residuo: el residuo de dividir P(x) entre (x − k) es P(k). En f(x) = (ax + b)/(x − c) la asíntota horizontal es y = a.",
    pista: "Reemplaza x por el valor de k.",
    pasos: (d, res) => d.tipo === "r" ? [`El residuo es P(${d.k}).`, `${d.k}³ + ${d.a}·${d.k} + ${d.b}.`, `Residuo: ${res}.`] : [`Cuando x es muy grande, (ax + b)/(x − c) se parece a ax/x.`, `Eso es ${d.a}.`, `Asíntota horizontal: y = ${res}.`],
    item(r) {
      const a = entre(r, 1, 6), b = entre(r, 1, 9), k = entre(r, 1, 4);
      if (r() < 0.5) { const res = frac(k ** 3 + a * k + b); return { texto: `¿Cuál es el residuo de dividir P(x) = x³ + ${a}x + ${b} entre (x − ${k})?`, respuesta: res, errores: sin(res, [[F(a * k + b), "Olvidó el término cúbico"], [F(b), "Tomó solo el término independiente"], [F(k ** 3 + a + b), "No multiplicó por k"]]), datos: { tipo: "r", a, b, k } }; }
      const res = frac(a);
      return { texto: `La función f(x) = (${a}x + ${b})/(x − ${k}) tiene una asíntota horizontal y = c. ¿Cuánto vale c?`, respuesta: res, errores: sin(res, [[F(k), "Dio la asíntota vertical"], [F(b), "Dio el término independiente"], [F(a + b), "Sumó los coeficientes del numerador"]]), datos: { tipo: "a", a, b, k } };
    },
  },
  LOG11: {
    nombre: "Funciones logarítmicas", instruccion: "Calcula",
    ensenar: "Preguntar «¿a qué potencia hay que elevar la base?» para entender el logaritmo.",
    explicacion: "log_b(N) = k significa b^k = N. Además log_b(M) + log_b(N) = log_b(M·N).",
    pista: "Pregúntate a qué exponente hay que elevar la base.",
    pasos: (d, res) => d.tipo === "s" ? [`log_${d.b}(${n(d.b) ** n(d.p)}) = ${d.p}.`, `log_${d.b}(${n(d.b) ** n(d.q)}) = ${d.q}.`, `Suma: ${res}.`] : [`Busca k con ${d.b}^k = ${n(d.b) ** n(d.p)}.`, `${d.b}^${d.p} = ${n(d.b) ** n(d.p)}.`, `k = ${res}.`],
    item(r) {
      const b = uno(r, [2, 3, 5, 10]), p = entre(r, 2, 4), q = entre(r, 1, 3);
      if (r() < 0.5) { const res = frac(p); return { texto: `Calcula log_${b}(${b ** p}).`, respuesta: res, errores: sin(res, [[F(b ** p), "Dio el número"], [F(b * p), "Multiplicó base y exponente"], [F(b + p), "Sumó base y exponente"]]), datos: { tipo: "l", b, p, q } }; }
      const res = frac(p + q);
      return { texto: `Calcula log_${b}(${b ** p}) + log_${b}(${b ** q}).`, respuesta: res, errores: sin(res, [[F(p * q), "Multiplicó los logaritmos"], [F(b ** (p + q)), "Dio el producto de los números"], [F(p + q + 1), "Contó un exponente de más"]]), datos: { tipo: "s", b, p, q } };
    },
  },
  GEO11: {
    nombre: "Sucesiones geométricas", instruccion: "Calcula",
    ensenar: "Doblar un papel y ver cómo cada término se multiplica por la misma razón.",
    explicacion: "En una sucesión geométrica cada término se obtiene multiplicando por la razón r: aₙ = a₁·rⁿ⁻¹. La suma de n términos es a₁(rⁿ − 1)/(r − 1).",
    pista: "Multiplica por la razón n − 1 veces.",
    pasos: (d, res) => d.tipo === "t" ? [`aₙ = ${d.a}·${d.r}^(${d.k}−1).`, `${d.r}^${n(d.k) - 1} = ${n(d.r) ** (n(d.k) - 1)}.`, `Término: ${res}.`] : [`Suma = ${d.a}·(${d.r}^${d.k} − 1)/(${d.r} − 1).`, `${n(d.r) ** n(d.k)} − 1 = ${n(d.r) ** n(d.k) - 1}.`, `Suma: ${res}.`],
    item(r) {
      const a = entre(r, 1, 5), rz = uno(r, [2, 3]), k = entre(r, 4, 6);
      if (r() < 0.5) { const res = frac(a * rz ** (k - 1)); return { texto: `En una sucesión geométrica a₁ = ${a} y la razón es ${rz}. ¿Cuánto vale a${k === 4 ? "₄" : k === 5 ? "₅" : "₆"}?`, respuesta: res, errores: sin(res, [[F(a * rz ** k), "Elevó la razón a k en vez de k − 1"], [F(a + (k - 1) * rz), "Trató la sucesión como aritmética"]]), datos: { tipo: "t", a, r: rz, k } }; }
      const res = frac((a * (rz ** k - 1)) / (rz - 1));
      return { texto: `Suma los primeros ${k} términos de la sucesión geométrica con a₁ = ${a} y razón ${rz}.`, respuesta: res, errores: sin(res, [[F(a * rz ** (k - 1)), "Dio solo el último término"], [F(a * k), "Multiplicó el primer término por k"]]), datos: { tipo: "s", a, r: rz, k } };
    },
  },
  LIM11: {
    nombre: "Límites y continuidad", instruccion: "Calcula el límite",
    ensenar: "Acercarse a un valor por los dos lados y ver a qué número se aproxima la función.",
    explicacion: "Si reemplazar da 0/0, se factoriza: (x² − c²)/(x − c) = x + c, y el límite cuando x → c es 2c.",
    pista: "Si sale 0/0, factoriza y simplifica antes de reemplazar.",
    pasos: (d, res) => d.tipo === "f" ? [`x² − ${n(d.c) ** 2} = (x − ${d.c})(x + ${d.c}).`, `Simplifica: queda x + ${d.c}.`, `Con x = ${d.c}: ${res}.`] : [`La función es continua: reemplaza x = ${d.c}.`, `${d.a}·${d.c} + ${d.b}.`, `Límite: ${res}.`],
    item(r) {
      const c = entre(r, 2, 9), a = entre(r, 2, 5), b = entre(r, 1, 6);
      if (r() < 0.5) { const res = frac(2 * c); return { texto: `Calcula el límite de (x² − ${c * c})/(x − ${c}) cuando x tiende a ${c}.`, respuesta: res, errores: sin(res, [[F(0), "Dejó la forma 0/0 sin resolver"], [F(c * c), "Reemplazó solo en el numerador"], [F(c), "Olvidó sumar c después de simplificar"]]), datos: { tipo: "f", c, a, b } }; }
      const res = frac(a * c + b);
      return { texto: `Calcula el límite de ${a}x + ${b} cuando x tiende a ${c}.`, respuesta: res, errores: sin(res, [[F(a + b), "No reemplazó x"], [F(a * c), "Olvidó sumar el término independiente"], [F(a * c - b), "Restó el término independiente"]]), datos: { tipo: "c", c, a, b } };
    },
  },
  DER11: {
    nombre: "La derivada y sus reglas básicas", instruccion: "Calcula",
    ensenar: "Ver la derivada como la pendiente de la recta que toca la curva en un punto.",
    explicacion: "Regla de la potencia: la derivada de a·xⁿ es a·n·xⁿ⁻¹. La derivada de una suma es la suma de las derivadas.",
    pista: "Baja el exponente multiplicando y réstale 1 al exponente.",
    pasos: (d, res) => d.tipo === "p" ? [`f'(x) = ${d.a}·${d.e}·x^${n(d.e) - 1}.`, `Con x = ${d.k}.`, `f'(${d.k}) = ${res}.`] : [`f'(x) = ${2 * n(d.a)}x + ${d.b}.`, `Con x = ${d.k}: ${2 * n(d.a)}·${d.k} + ${d.b}.`, `f'(${d.k}) = ${res}.`],
    item(r) {
      const a = entre(r, 2, 5), k = entre(r, 1, 4);
      if (r() < 0.5) { const e = entre(r, 2, 4), res = frac(a * e * k ** (e - 1)); return { texto: `Si f(x) = ${a}x^${e}, ¿cuánto vale f'(${k})?`, respuesta: res, errores: sin(res, [[F(a * k ** e), "No derivó, solo evaluó"], [F(a * e * k ** e), "No bajó el exponente en la potencia de x"], [F(a * (e + 1) * k ** e), "Subió el exponente en lugar de bajarlo"]]), datos: { tipo: "p", a, b: 0, e, k } }; }
      const b = entre(r, 1, 6), res = frac(2 * a * k + b);
      return { texto: `Si f(x) = ${a}x² + ${b}x + 7, ¿cuánto vale f'(${k})?`, respuesta: res, errores: sin(res, [[F(a * k + b), "Derivó x² como x"], [F(2 * a * k + b + 7), "Derivó la constante como si fuera 7"], [F(a * k * k + b * k + 7), "Evaluó f(x) en vez de derivar"]]), datos: { tipo: "s", a, b, e: 2, k } };
    },
  },
  MAX11: {
    nombre: "Máximos y mínimos", instruccion: "Calcula",
    ensenar: "Buscar el punto más alto de una trayectoria igualando la derivada a cero.",
    explicacion: "En f(x) = −x² + bx el máximo ocurre donde f'(x) = −2x + b = 0, es decir x = b/2. El valor máximo se obtiene reemplazando ese x.",
    pista: "Iguala la derivada a cero y despeja x.",
    pasos: (d, res) => d.tipo === "x" ? [`f'(x) = −2x + ${d.b} = 0.`, `x = ${d.b} ÷ 2.`, `El máximo está en x = ${res}.`] : [`El máximo está en x = ${n(d.b) / 2}.`, `f = −${(n(d.b) / 2) ** 2} + ${n(d.b)}·${n(d.b) / 2}.`, `Valor máximo: ${res}.`],
    item(r) {
      const b = entre(r, 2, 10) * 2, x = r() < 0.5, res = frac(x ? b / 2 : (b * b) / 4);
      return { texto: x ? `Una pelota sigue la altura h(x) = −x² + ${b}x. ¿Para qué valor de x alcanza la altura máxima?` : `Una pelota sigue la altura h(x) = −x² + ${b}x. ¿Cuál es la altura máxima?`, respuesta: res, errores: sin(res, [[F(x ? b : b / 2), x ? "Dio el coeficiente b" : "Dio el valor de x en vez de la altura"], [F(x ? b / 4 : (b * b) / 2), "Dividió mal al despejar"]]), datos: { tipo: x ? "x" : "v", b } };
    },
  },
  INT11: {
    nombre: "Idea de integral", instruccion: "¿Cuánto vale el área?",
    ensenar: "Llenar con rectángulos finos el área bajo una curva y ver cómo se acerca al valor exacto.",
    explicacion: "El área bajo y = a·xⁿ entre 0 y k es a·kⁿ⁺¹/(n + 1). Es la operación inversa de derivar.",
    pista: "Sube el exponente en 1 y divide entre el nuevo exponente.",
    pasos: (d, res) => [`Área = ${d.a}·${d.k}^${n(d.n) + 1} ÷ ${n(d.n) + 1}.`, `${d.a}·${n(d.k) ** (n(d.n) + 1)} ÷ ${n(d.n) + 1}.`, `Área: ${res}.`],
    item(r) {
      const nn = entre(r, 1, 2), a0 = entre(r, 1, 3), a = (nn + 1) * a0, k = entre(r, 2, 4), res = frac((a * k ** (nn + 1)) / (nn + 1));
      return { texto: `¿Cuánto vale el área bajo y = ${a}${nn === 1 ? "x" : "x²"} entre x = 0 y x = ${k}?`, respuesta: res, errores: sin(res, [[F(a * k ** (nn + 1)), "No dividió entre el nuevo exponente"], [F(a * k ** nn), "No subió el exponente"], [F(a * k + nn), "Multiplicó sin integrar"]]), datos: { a, n: nn, k } };
    },
  },
  PCO11: {
    nombre: "Probabilidad condicional", instruccion: "Escribe la fracción",
    ensenar: "Reducir el conjunto de casos posibles al grupo que ya sabemos que cumple la condición.",
    explicacion: "P(A | B) = P(A ∩ B) / P(B): se cuenta solo dentro del grupo B.",
    pista: "El denominador es el grupo que ya sabes que ocurrió, no el total.",
    pasos: (d, res) => [`Estás dentro del grupo de ${d.b} estudiantes.`, `De ellos, ${d.c} cumplen lo pedido.`, `Probabilidad: ${res}.`],
    item(r) {
      const b = entre(r, 8, 20), c = entre(r, 2, b - 2), t = b + entre(r, 10, 30), res = frac(c, b);
      return { texto: `En un colegio de ${t} estudiantes, ${b} practican deporte y, de ellos, ${c} también tocan un instrumento. Si se elige a un estudiante que practica deporte, ¿cuál es la probabilidad de que toque un instrumento?`, respuesta: res, errores: sin(res, [[F(c, t), "Dividió entre el total del colegio"], [F(b, t), "Calculó la probabilidad de practicar deporte"]]), datos: { b, c, t } };
    },
  },
  TGR11: {
    nombre: "Lectura de tablas y gráficas reales", instruccion: "Calcula",
    ensenar: "Leer con calma tablas de noticias y de la prueba Saber: título, unidades, años y fuente.",
    explicacion: "Antes de calcular, identifica qué mide la tabla y en qué unidades. Después elige la operación: promedio, diferencia, porcentaje.",
    pista: "Ubica en la tabla los datos que te piden y deja los demás.",
    pasos: (d, res) => d.tipo === "p" ? [`Datos: ${String(d.lista).split(",").join(", ")}.`, `Los sumas y divides entre 3.`, `Promedio: ${res}.`] : [`Datos: ${String(d.lista).split(",").join(", ")}.`, `Busca el mayor y el menor.`, `Diferencia: ${res}.`],
    item(r) {
      const a = entre(r, 20, 60), b = entre(r, 20, 60);
      let c = entre(r, 20, 60);
      while ((a + b + c) % 3) c++;
      const lista = [a, b, c], prom = r() < 0.5, res = frac(prom ? (a + b + c) / 3 : Math.max(...lista) - Math.min(...lista));
      return { texto: `Una tabla muestra los puntajes de un colegio en tres años: ${a} (2022), ${b} (2023) y ${c} (2024). ${prom ? "¿Cuál fue el puntaje promedio de los tres años?" : "¿Cuál es la diferencia entre el puntaje más alto y el más bajo?"}`, respuesta: res, errores: sin(res, [[F(prom ? Math.max(...lista) : (a + b + c) / 3), prom ? "Dio el mayor puntaje" : "Dio el promedio"], [F(a + b + c), "Sumó los tres datos"]]), datos: { tipo: prom ? "p" : "d", lista: lista.join(",") } };
    },
  },
  SIM11: {
    nombre: "Razonamiento y simulacros propios", instruccion: "Calcula",
    ensenar: "Resolver problemas de la vida real con varias etapas, como en la prueba Saber 11.",
    explicacion: "Trabajo conjunto: se suman los ritmos (1/a + 1/b). Velocidad media de ida y vuelta: 2·v₁·v₂/(v₁ + v₂), que no es el promedio simple.",
    pista: "Piensa en cuánto hace cada uno en una unidad de tiempo.",
    pasos: (d, res) => d.tipo === "t" ? [`En una hora: 1/${d.a} + 1/${d.b}.`, `Juntas llenan ${n(d.a) + n(d.b)}/${n(d.a) * n(d.b)} del tanque por hora.`, `Tardan ${res} horas.`] : [`Distancia ida y vuelta: 2d.`, `Tiempo total: d/${d.a} + d/${d.b}.`, `Velocidad media: ${res} km/h.`],
    item(r) {
      if (r() < 0.5) { const [a, b] = uno(r, [[6, 3], [12, 6], [4, 12], [10, 15], [6, 12], [20, 5]] as const), res = frac(a * b, a + b); return { texto: `Una llave llena un tanque en ${a} horas y otra en ${b} horas. Si se abren las dos, ¿en cuántas horas se llena?`, respuesta: res, errores: sin(res, [[F(a + b), "Sumó los tiempos"], [F(a + b, 2), "Promedió los tiempos"]]), datos: { tipo: "t", a, b } }; }
      const [a, b] = uno(r, [[40, 60], [60, 90], [30, 60], [20, 30]] as const), res = frac(2 * a * b, a + b);
      return { texto: `Un bus va de A a B a ${a} km/h y regresa por el mismo camino a ${b} km/h. ¿Cuál es su velocidad media en todo el viaje, en km/h?`, respuesta: res, errores: sin(res, [[F(a + b, 2), "Promedió las velocidades"], [F(a + b), "Sumó las velocidades"]]), datos: { tipo: "v", a, b } };
    },
  },
};
