// Utilidad para separar expresiones matemáticas en texto y fracciones verticales.

export type TrozoExpresion =
  | { tipo: "texto"; valor: string }
  | { tipo: "fraccion"; num: string; den: string; negativo: boolean };

const RE_FRACCION = /(-)?(\d+|x|\?)\/(\d+)/g;

export function partirExpresion(texto: string): TrozoExpresion[] {
  const salida: TrozoExpresion[] = [];
  let ultimo = 0;

  for (const m of texto.matchAll(RE_FRACCION)) {
    const inicio = m.index ?? 0;
    if (inicio > ultimo) {
      salida.push({ tipo: "texto", valor: texto.slice(ultimo, inicio) });
    }
    salida.push({
      tipo: "fraccion",
      negativo: m[1] === "-",
      num: m[2],
      den: m[3],
    });
    ultimo = inicio + m[0].length;
  }

  if (ultimo < texto.length) {
    salida.push({ tipo: "texto", valor: texto.slice(ultimo) });
  }
  return salida.length > 0 ? salida : [{ tipo: "texto", valor: texto }];
}
