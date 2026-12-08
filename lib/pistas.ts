// Pistas específicas ante el primer error y soluciones paso a paso tras el segundo fallo. Sin IA.
import { esExtra, EXTRAS } from "./habilidades.ts";
import { mostrar, texto, type Fraccion, type SkillId } from "./motor.ts";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number): number => (a * b) / (gcd(a, b) || 1);
const num = (v: number | string | undefined, defecto = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : defecto;
};
const par = (n: number) => (n < 0 ? `(${n})` : String(n));
const mas = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);

export function pistaDeError(
  skill: SkillId,
  datos: Record<string, number | string>,
  causa: string | null,
): string {
  if (esExtra(skill)) return EXTRAS[skill].pista;
  switch (skill) {
    case "N1":
      if (causa?.includes("Sumó")) return "Multiplicar no es sumar los dos números una vez: repite la suma las veces que indica el segundo.";
      if (causa?.includes("Restó")) return "Dividir es repartir en grupos iguales: piensa qué número multiplicado por el divisor da el primero.";
      return datos.op === "/"
        ? "Pregúntate qué número multiplicado por el divisor da exactamente el dividendo."
        : "Cuenta grupos iguales: puedes apoyarte en una multiplicación que ya conozcas.";
    case "N3":
      return "Recuerda el orden: primero haz la multiplicación y al final suma ese resultado con el primer número.";
    case "F2":
      return `El denominador pasó de ${num(datos.d)} a ${num(datos.d) * num(datos.k)} (se multiplicó por ${num(datos.k)}). Haz esa misma multiplicación arriba.`;
    case "F3":
      return "Los pedazos ya son del mismo tamaño: suma solo los números de arriba y deja el mismo número abajo.";
    case "F4": {
      const a = num(datos.a), b = num(datos.b), c = num(datos.c), d = num(datos.d);
      const m = lcm(b, d);
      if (causa?.includes("numeradores")) {
        return `Sumaste arriba y abajo. El número de abajo dice el tamaño del pedazo: primero lleva ambas fracciones a ${m} partes iguales.`;
      }
      return `Convierte ${a}/${b} y ${c}/${d} a pedazos del mismo tamaño (denominador ${m}) y luego suma solo los de arriba.`;
    }
    case "F5a":
      if (causa?.includes("cruz")) return "Multiplicar fracciones no es en cruz: multiplica directo arriba con arriba y abajo con abajo.";
      return "Multiplica los dos números de arriba entre sí, y aparte los dos números de abajo.";
    case "F5b":
      return "Para dividir fracciones, deja quieta la primera, invierte la segunda (arriba abajo) y multiplica.";
    case "S2a":
      return "En la recta numérica, sumar un positivo te mueve a la derecha y sumar un negativo te mueve a la izquierda.";
    case "S2b":
      return "Restar un número negativo equivale a sumar su opuesto (avanzar hacia la derecha).";
    case "S3":
      return "Multiplica primero los valores sin signo; si ambos signos son iguales da positivo, y si son distintos da negativo.";
    case "A2":
      return "Como todos tienen x, combina solo los números que acompañan a la x respetando cada signo.";
    case "A3":
      return "El número de afuera multiplica también al segundo término dentro del paréntesis, con su signo.";
    case "E2":
    case "E2n":
      return num(datos.b) !== 0
        ? "Deshaz el número que acompaña a x aplicando la operación contraria al otro lado del igual."
        : "Si un número multiplica a x, divide ambos lados entre ese mismo número con su signo.";
    case "E3":
      return "Primero despeja el número que suma o resta; al final divide entre el número que multiplica a x.";
    case "E4":
      return "Reúne primero las x de un solo lado restando el término menor con x en ambos lados.";
    case "E5":
      return `Primero pasa el número que suma restando al otro lado, y luego multiplica por ${num(datos.d)} para despejar x.`;
  }
}

export function solucionPasoAPaso(
  skill: SkillId,
  datos: Record<string, number | string>,
  respuesta: Fraccion,
): string[] {
  if (esExtra(skill)) return EXTRAS[skill].pasos(datos, mostrar(skill, respuesta));
  const res = texto(respuesta);
  switch (skill) {
    case "N1": {
      const a = num(datos.a), b = num(datos.b);
      if (datos.op === "/") {
        return [`Busca un número que al multiplicarlo por ${a} dé ${a * b}.`, `${a} × ${b} = ${a * b}, así que el resultado es ${res}.`];
      }
      return [`Repite ${a} exactamente ${b} veces.`, `Resultado: ${res}.`];
    }
    case "N3": {
      const a = num(datos.a), b = num(datos.b), c = num(datos.c);
      return [`Primero multiplica: ${b} × ${c} = ${b * c}.`, `Ahora suma: ${a} + ${b * c} = ${res}.`];
    }
    case "F2": {
      const n = num(datos.n), d = num(datos.d), k = num(datos.k);
      return [
        `El denominador cambió de ${d} a ${d * k}, multiplicando por ${k}.`,
        `Multiplica arriba también por ${k}: ${n} × ${k} = ${res}.`,
      ];
    }
    case "F3": {
      const a = num(datos.a), b = num(datos.b), d = num(datos.d);
      return [
        `Deja el mismo denominador (${d}) y suma los numeradores: ${a} + ${b} = ${a + b}.`,
        `Queda ${a + b}/${d}${texto({ n: a + b, d }) !== res ? `, simplificado es ${res}` : ""}.`,
      ];
    }
    case "F4": {
      const a = num(datos.a), b = num(datos.b), c = num(datos.c), d = num(datos.d);
      const m = lcm(b, d);
      const na = (a * m) / b, nc = (c * m) / d;
      return [
        `Lleva ambas fracciones a denominador ${m}: ${a}/${b} = ${na}/${m} y ${c}/${d} = ${nc}/${m}.`,
        `Suma arriba y deja el ${m} abajo: ${na}/${m} + ${nc}/${m} = ${na + nc}/${m}.`,
        `Resultado simplificado: ${res}.`,
      ];
    }
    case "F5a": {
      const a = num(datos.a), b = num(datos.b), c = num(datos.c), d = num(datos.d);
      return [
        `Multiplica numeradores (${a} × ${c} = ${a * c}) y denominadores (${b} × ${d} = ${b * d}).`,
        `Queda ${a * c}/${b * d}${`${a * c}/${b * d}` !== res ? `, simplificado es ${res}` : ""}.`,
      ];
    }
    case "F5b": {
      const a = num(datos.a), b = num(datos.b), c = num(datos.c), d = num(datos.d);
      return [
        `Invierte la segunda fracción (${c}/${d} pasa a ${d}/${c}) y multiplica: ${a}/${b} × ${d}/${c}.`,
        `Da ${a * d}/${b * c}, resultado: ${res}.`,
      ];
    }
    case "S2a": {
      const a = num(datos.a), b = num(datos.b);
      return [`Empieza en ${a} y avanza ${b >= 0 ? `${b} a la derecha` : `${-b} a la izquierda`}.`, `Llegas a ${res}.`];
    }
    case "S2b": {
      const a = num(datos.a), b = num(datos.b);
      return [`Restar ${par(b)} es lo mismo que sumar ${-b}: ${a} + ${-b}.`, `Resultado: ${res}.`];
    }
    case "S3": {
      const a = num(datos.a), b = num(datos.b);
      return [
        `Multiplica los valores: ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}.`,
        `Como los signos son ${a * b >= 0 ? "iguales (+)" : "distintos (−)"}, queda ${res}.`,
      ];
    }
    case "A2": {
      const a = num(datos.a), b = num(datos.b), c = num(datos.c);
      return [`Opera los números que acompañan a x: ${a} + ${b} − ${c} = ${a + b - c}.`, `El número buscado es ${res}.`];
    }
    case "A3": {
      const k = num(datos.k), n = num(datos.n);
      return [`Multiplica ${par(k)} por ${par(n)}.`, `Resultado: ${res}.`];
    }
    case "E2":
    case "E2n": {
      const a = num(datos.a, 1), b = num(datos.b), c = num(datos.c);
      if (b !== 0) {
        return [`Pasa ${mas(b)} al otro lado con signo contrario: x = ${c} ${b > 0 ? `− ${b}` : `+ ${-b}`}.`, `Resultado: x = ${res}.`];
      }
      return [`Divide ambos lados entre ${a}: x = ${c} ÷ ${a}.`, `Resultado: x = ${res}.`];
    }
    case "E3": {
      const a = num(datos.a, 1), b = num(datos.b), c = num(datos.c);
      return [
        `Primero pasa ${mas(b)} al otro lado: ${a}x = ${c - b}.`,
        `Ahora divide entre ${a}: x = ${res}.`,
      ];
    }
    case "E4": {
      const a = num(datos.a), b = num(datos.b), c = num(datos.c), d = num(datos.d);
      return [
        `Quita ${c}x en ambos lados y pasa ${mas(b)} al otro lado: ${a - c}x = ${d - b}.`,
        `Divide entre ${a - c}: x = ${res}.`,
      ];
    }
    case "E5": {
      const den = num(datos.d, 1), b = num(datos.b), c = num(datos.c);
      return [
        `Resta ${b} en ambos lados: x/${den} = ${c - b}.`,
        `Multiplica por ${den}: x = ${res}.`,
      ];
    }
  }
}
