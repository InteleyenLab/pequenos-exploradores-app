import { partirExpresion } from "../../lib/mate.ts";

export function FraccionVertical({
  num,
  den,
  negativo = false,
}: {
  num: string | number;
  den: string | number;
  negativo?: boolean;
}) {
  const voz = `${negativo ? "menos " : ""}${num} sobre ${den}`;
  return (
    <span className="frac-wrap" data-voz={voz}>
      {negativo && <span aria-hidden="true">−</span>}
      <span className="frac" aria-label={voz}>
        <span className="frac-num" aria-hidden="true">{num}</span>
        <span className="frac-den" aria-hidden="true">{den}</span>
      </span>
    </span>
  );
}

export function Expresion({ texto }: { texto: string }) {
  const trozos = partirExpresion(texto);
  return (
    <>
      {trozos.map((t, i) =>
        t.tipo === "texto" ? (
          <span key={i}>{t.valor}</span>
        ) : (
          <FraccionVertical key={i} num={t.num} den={t.den} negativo={t.negativo} />
        ),
      )}
    </>
  );
}
