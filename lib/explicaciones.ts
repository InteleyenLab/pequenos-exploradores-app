// BORRADOR pendiente de aprobación de la docente (T3.8 / T3.9).
import { esExtra, EXTRAS } from "./habilidades.ts";
import type { SkillBase, SkillId } from "./motor.ts";

export const EXPLICACION_ESTUDIANTE: Record<SkillBase, string> = {
  N1: "Multiplicar es sumar varias veces el mismo número; dividir es repartir en partes iguales. Si sabes cuánto es 6 × 4, también sabes cuánto es 24 ÷ 6.",
  N3: "Cuando hay sumas y multiplicaciones juntas, primero se hacen las multiplicaciones y después las sumas. Por ejemplo, en 2 + 3 × 4 primero calculas 3 × 4 = 12 y luego 2 + 12 = 14.",
  F2: "Para hacer una fracción equivalente, multiplica el número de arriba y el de abajo por el mismo número. Así la porción sigue valiendo lo mismo, aunque esté partida en más trozos.",
  F3: "Cuando las fracciones tienen el mismo denominador (el número de abajo), solo sumas los de arriba y dejas el mismo número abajo, porque los trozos son del mismo tamaño.",
  F4: "Si los denominadores son distintos, primero busca un denominador común multiplicando o ampliando cada fracción hasta que ambas tengan partes del mismo tamaño, y luego suma los numeradores.",
  F5a: "Para multiplicar dos fracciones, multiplica recto: el de arriba por el de arriba, y el de abajo por el de abajo. Al final simplifica si se puede.",
  F5b: "Dividir entre una fracción es lo mismo que multiplicar por esa segunda fracción dada vuelta (al revés). La primera fracción se deja igual.",
  S2a: "Piensa en pasos sobre una línea o en plata que tienes y debes: sumar un negativo te mueve hacia la izquierda. Si tienen signos distintos, gana el signo del número más grande en tamaño y restas sus tamaños.",
  S2b: "Restar un número negativo es lo mismo que sumar su positivo (quitar una deuda). Por ejemplo, 5 − (−3) es igual a 5 + 3 = 8.",
  S3: "Al multiplicar dos números con el mismo signo (dos positivos o dos negativos), el resultado da positivo. Si tienen signos distintos (uno positivo y uno negativo), el resultado da negativo.",
  A2: "Los términos con la misma letra x se suman y restan igual que los números: junta primero los positivos y luego resta el negativo, conservando el signo del mayor.",
  A3: "El número que está afuera del paréntesis multiplica a los dos términos de adentro, cuidando el signo de cada uno.",
  E2: "Imagina una balanza equilibrada: lo que haces a un lado del igual también lo haces al otro. Si un número está sumando a la x, pasa al otro lado restando; si la está multiplicando, pasa dividiendo.",
  E2n: "Usa la misma balanza cuidando el signo: si un número negativo multiplica a la x, al dividir al otro lado se lleva su signo menos. Al final, reemplaza el valor de x para comprobar que la igualdad se cumple.",
  E3: "Deshaz las operaciones desde afuera hacia adentro: primero pasa el número que suma o resta al otro lado con signo contrario, y al final divide entre el número que multiplica a la x.",
  E4: "Junta todas las x de un solo lado (restando las x del lado menor en ambos platos de la balanza) y los números sueltos del otro lado. Luego despeja x.",
  E5: "Para quitar el denominador que divide a x, primero pasa el número que suma al otro lado y después multiplica ese resultado por el denominador. Comprueba sustituyendo x en la ecuación.",
};

export const explicacionParaEstudiante = (skill: SkillId): string =>
  esExtra(skill) ? EXTRAS[skill].explicacion : EXPLICACION_ESTUDIANTE[skill];
