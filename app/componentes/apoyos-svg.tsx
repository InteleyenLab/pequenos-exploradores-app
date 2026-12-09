import type { ApoyoVisual } from "../../lib/apoyos.ts";

const INK = "#0c2237";
const BLUE = "#26348b";
const TEAL = "#44b9b7";
const PINK = "#e7396d";
const ORANGE = "#e8722c";

function Barra({
  x,
  y,
  ancho,
  alto,
  partes,
  pintadas,
  color,
  offset = 0,
  color2,
  pintadas2 = 0,
}: {
  x: number;
  y: number;
  ancho: number;
  alto: number;
  partes: number;
  pintadas: number;
  color: string;
  offset?: number;
  color2?: string;
  pintadas2?: number;
}) {
  const paso = ancho / partes;
  return (
    <g>
      {Array.from({ length: partes }, (_, i) => {
        let fill = "#ffffff";
        if (i >= offset && i < offset + pintadas) fill = color;
        else if (color2 && i >= offset + pintadas && i < offset + pintadas + pintadas2) fill = color2;
        return (
          <rect
            key={i}
            x={x + i * paso}
            y={y}
            width={paso}
            height={alto}
            fill={fill}
            fillOpacity={fill === "#ffffff" ? 1 : 0.85}
            stroke={INK}
            strokeOpacity={0.35}
            strokeWidth={1.5}
          />
        );
      })}
      <rect x={x} y={y} width={ancho} height={alto} fill="none" stroke={INK} strokeWidth={2.5} rx={6} />
    </g>
  );
}

function BarraSinCortar({
  x,
  y,
  ancho,
  alto,
  pintadas,
  total,
  cortes,
  color,
}: {
  x: number;
  y: number;
  ancho: number;
  alto: number;
  pintadas: number;
  total: number;
  cortes: number;
  color: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={(ancho * pintadas) / total} height={alto} fill={color} fillOpacity={0.85} />
      {Array.from({ length: cortes - 1 }, (_, i) => {
        const lx = x + ((i + 1) * ancho) / cortes;
        return <line key={i} x1={lx} y1={y} x2={lx} y2={y + alto} stroke={INK} strokeWidth={2} strokeDasharray="4 3" />;
      })}
      <rect x={x} y={y} width={ancho} height={alto} fill="none" stroke={INK} strokeWidth={2.5} rx={6} />
    </g>
  );
}

function RectaSvg({ inicio, salto, mostrarDestino, etiqueta }: Extract<ApoyoVisual, { tipo: "recta" }>) {
  const fin = inicio + salto;
  const minRaw = mostrarDestino ? Math.min(0, inicio, fin) : Math.min(0, inicio - 4, inicio + (salto < 0 ? -6 : 0));
  const maxRaw = mostrarDestino ? Math.max(0, inicio, fin) : Math.max(0, inicio + 4, inicio + (salto > 0 ? 6 : 0));
  const span = Math.max(8, maxRaw - minRaw + 2);
  const step = span <= 14 ? 1 : span <= 28 ? 2 : span <= 65 ? 5 : span <= 130 ? 10 : 20;
  const min = Math.floor((minRaw - 1) / step) * step;
  const max = Math.ceil((maxRaw + 1) / step) * step;
  const xDe = (v: number) => 28 + ((v - min) / (max - min || 1)) * 364;
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);

  const xIni = xDe(inicio);
  const xFin = xDe(fin);
  const xMid = (xIni + xFin) / 2;

  return (
    <svg className="apoyo-svg" viewBox="0 0 420 135" role="img" aria-label={`Recta numérica para ${etiqueta}`}>
      <text x={210} y={20} textAnchor="middle" fill={INK} fontSize={14} fontWeight={700}>
        {etiqueta}
      </text>
      <line x1={20} y1={82} x2={400} y2={82} stroke={INK} strokeWidth={2.5} />
      <polygon points="400,82 392,77 392,87" fill={INK} />
      <polygon points="20,82 28,77 28,87" fill={INK} />
      {ticks.map((v) => {
        const tx = xDe(v);
        const esCero = v === 0;
        return (
          <g key={v}>
            <line x1={tx} y1={esCero ? 72 : 76} x2={tx} y2={esCero ? 92 : 88} stroke={INK} strokeWidth={esCero ? 2.5 : 1.5} />
            <text x={tx} y={110} textAnchor="middle" fill={esCero ? BLUE : INK} fontSize={11} fontWeight={esCero ? 800 : 600}>
              {v}
            </text>
          </g>
        );
      })}
      <circle cx={xIni} cy={82} r={5} fill={TEAL} stroke={INK} strokeWidth={1.5} />
      {mostrarDestino ? (
        <>
          <path
            d={`M ${xIni} 76 Q ${xMid} 30 ${xFin} 76`}
            fill="none"
            stroke={ORANGE}
            strokeWidth={3}
          />
          <circle cx={xFin} cy={82} r={6} fill={ORANGE} stroke={INK} strokeWidth={1.5} />
          <text x={xMid} y={40} textAnchor="middle" fill={ORANGE} fontSize={12} fontWeight={800}>
            {inicio === 0
              ? `0 ${salto >= 0 ? `+ ${salto}` : `− ${-salto}`} = ${fin}`
              : `${salto >= 0 ? `+${salto}` : String(salto)} → ${fin}`}
          </text>
        </>
      ) : (
        <text x={210} y={46} textAnchor="middle" fill={ORANGE} fontSize={12} fontWeight={700}>
          Desde {inicio}, muévete hacia la {salto >= 0 ? "derecha" : "izquierda"}
        </text>
      )}
    </svg>
  );
}

function BalanzaSvg({ izq, der, nota }: Extract<ApoyoVisual, { tipo: "balanza" }>) {
  return (
    <svg className="apoyo-svg" viewBox="0 0 420 155" role="img" aria-label={`Balanza en equilibrio: ${izq} igual a ${der}`}>
      <polygon points="210,72 192,116 228,116" fill={INK} />
      <rect x={160} y={116} width={100} height={8} rx={4} fill={INK} />
      <line x1={90} y1={68} x2={330} y2={68} stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
      <line x1={105} y1={68} x2={105} y2={88} stroke={INK} strokeWidth={2} />
      <line x1={315} y1={68} x2={315} y2={88} stroke={INK} strokeWidth={2} />
      <rect x={36} y={30} width={138} height={34} rx={10} fill={TEAL} fillOpacity={0.22} stroke={TEAL} strokeWidth={2.5} />
      <text x={105} y={52} textAnchor="middle" fill={INK} fontSize={15} fontWeight={800}>
        {izq}
      </text>
      <rect x={246} y={30} width={138} height={34} rx={10} fill={PINK} fillOpacity={0.18} stroke={PINK} strokeWidth={2.5} />
      <text x={315} y={52} textAnchor="middle" fill={INK} fontSize={15} fontWeight={800}>
        {der}
      </text>
      <text x={210} y={54} textAnchor="middle" fill={BLUE} fontSize={18} fontWeight={900}>
        =
      </text>
      <text x={210} y={142} textAnchor="middle" fill={INK} fontSize={12} fontWeight={600}>
        {nota}
      </text>
    </svg>
  );
}

export function ApoyoSvg({ apoyo }: { apoyo: ApoyoVisual | null }) {
  if (!apoyo) return null;

  if (apoyo.tipo === "recta") return <RectaSvg {...apoyo} />;
  if (apoyo.tipo === "balanza") return <BalanzaSvg {...apoyo} />;

  if (apoyo.tipo === "barras_equiv") {
    const { n, d, k, revelar } = apoyo;
    return (
      <svg className="apoyo-svg" viewBox="0 0 420 130" role="img" aria-label={`Barras equivalentes para ${n}/${d}`}>
        <text x={20} y={24} fill={INK} fontSize={13} fontWeight={700}>
          {n}/{d}
        </text>
        <Barra x={72} y={8} ancho={320} alto={34} partes={d} pintadas={n} color={PINK} />
        <text x={20} y={80} fill={INK} fontSize={13} fontWeight={700}>
          {revelar ? `${n * k}/${d * k}` : `?/${d * k}`}
        </text>
        <Barra x={72} y={64} ancho={320} alto={34} partes={d * k} pintadas={revelar ? n * k : 0} color={TEAL} />
      </svg>
    );
  }

  if (apoyo.tipo === "barras_igual") {
    const { a, b, d, revelar } = apoyo;
    if (revelar) {
      return (
        <svg className="apoyo-svg" viewBox="0 0 420 82" role="img" aria-label={`Barra sumando ${a}/${d} y ${b}/${d}`}>
          <text x={20} y={36} fill={INK} fontSize={13} fontWeight={700}>
            {a + b}/{d}
          </text>
          <Barra x={72} y={16} ancho={320} alto={36} partes={d} pintadas={a} color={PINK} color2={TEAL} pintadas2={b} />
        </svg>
      );
    }
    return (
      <svg className="apoyo-svg" viewBox="0 0 420 120" role="img" aria-label={`Barras de ${a}/${d} y ${b}/${d}`}>
        <text x={20} y={32} fill={INK} fontSize={13} fontWeight={700}>{a}/{d}</text>
        <Barra x={72} y={14} ancho={320} alto={32} partes={d} pintadas={a} color={PINK} />
        <text x={20} y={80} fill={INK} fontSize={13} fontWeight={700}>{b}/{d}</text>
        <Barra x={72} y={62} ancho={320} alto={32} partes={d} pintadas={b} color={TEAL} />
      </svg>
    );
  }

  if (apoyo.tipo === "barras_distinto") {
    const { a, b, c, d, mcm, cortar, revelar } = apoyo;
    const na = (a * mcm) / b;
    const nc = (c * mcm) / d;
    const total = na + nc;
    const altoSvg = revelar ? 172 : 124;
    return (
      <svg className="apoyo-svg" viewBox={`0 0 420 ${altoSvg}`} role="img" aria-label={`Barras de ${a}/${b} y ${c}/${d}`}>
        <text x={20} y={30} fill={INK} fontSize={13} fontWeight={700}>
          {cortar && revelar ? `${a}/${b} = ${na}/${mcm}` : `${a}/${b}`}
        </text>
        {cortar ? (
          <Barra x={115} y={12} ancho={285} alto={32} partes={mcm} pintadas={na} color={PINK} />
        ) : (
          <BarraSinCortar x={115} y={12} ancho={285} alto={32} pintadas={a} total={b} cortes={b} color={PINK} />
        )}
        <text x={20} y={76} fill={INK} fontSize={13} fontWeight={700}>
          {cortar && revelar ? `${c}/${d} = ${nc}/${mcm}` : `${c}/${d}`}
        </text>
        {cortar ? (
          <Barra x={115} y={58} ancho={285} alto={32} partes={mcm} pintadas={nc} color={TEAL} />
        ) : (
          <BarraSinCortar x={115} y={58} ancho={285} alto={32} pintadas={c} total={d} cortes={d} color={TEAL} />
        )}
        {revelar && (
          <>
            <text x={20} y={130} fill={BLUE} fontSize={13} fontWeight={800}>
              Total: {total}/{mcm}
            </text>
            {total <= mcm ? (
              <Barra x={115} y={112} ancho={285} alto={32} partes={mcm} pintadas={na} color={PINK} color2={TEAL} pintadas2={nc} />
            ) : (
              <>
                <Barra
                  x={115}
                  y={108}
                  ancho={138}
                  alto={28}
                  partes={mcm}
                  pintadas={Math.min(mcm, na)}
                  color={PINK}
                  color2={TEAL}
                  pintadas2={Math.max(0, mcm - na)}
                />
                <Barra
                  x={262}
                  y={108}
                  ancho={138}
                  alto={28}
                  partes={mcm}
                  pintadas={Math.max(0, na - mcm)}
                  color={PINK}
                  color2={TEAL}
                  pintadas2={total - mcm - Math.max(0, na - mcm)}
                />
              </>
            )}
          </>
        )}
      </svg>
    );
  }

  if (apoyo.tipo === "area_frac") {
    const { a, b, c, d, revelar } = apoyo;
    const x0 = 70, y0 = 22, w = 280, h = 110;
    const cw = w / b, ch = h / d;
    return (
      <svg className="apoyo-svg" viewBox="0 0 420 156" role="img" aria-label={`Rectángulo de áreas para ${a}/${b} por ${c}/${d}`}>
        <text x={210} y={15} textAnchor="middle" fill={INK} fontSize={12} fontWeight={700}>
          {a}/{b} de ancho × {c}/{d} de alto {revelar ? `= ${a * c}/${b * d}` : ""}
        </text>
        {Array.from({ length: b }, (_, i) =>
          Array.from({ length: d }, (_, j) => {
            const enA = i < a, enC = j < c;
            const fill = enA && enC ? BLUE : enA ? PINK : enC ? TEAL : "#ffffff";
            const op = enA && enC ? 0.78 : enA || enC ? 0.35 : 1;
            return (
              <rect
                key={`${i}-${j}`}
                x={x0 + i * cw}
                y={y0 + j * ch}
                width={cw}
                height={ch}
                fill={fill}
                fillOpacity={op}
                stroke={INK}
                strokeOpacity={0.35}
                strokeWidth={1.2}
              />
            );
          }),
        )}
        <rect x={x0} y={y0} width={w} height={h} fill="none" stroke={INK} strokeWidth={2.5} rx={6} />
      </svg>
    );
  }

  if (apoyo.tipo === "puntos") {
    const { a, b, quitar, revelar } = apoyo;
    const total = quitar ? a : a + b;
    return (
      <svg className="apoyo-svg" viewBox={`0 0 420 ${Math.ceil(total / 10) * 40 + 8}`} role="img" aria-label={quitar ? `${a} puntos, se quitan ${b}` : `${a} puntos y ${b} puntos más`}>
        {Array.from({ length: total }, (_, i) => {
          const segundo = quitar ? i >= a - b : i >= a;
          const cx = 24 + (i % 10) * 40 + (i % 10 > 4 ? 12 : 0), cy = 24 + Math.floor(i / 10) * 40;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={15} fill={segundo ? TEAL : PINK} fillOpacity={quitar && segundo ? 0.25 : 1} />
              {quitar && segundo && <path d={`M${cx - 11} ${cy - 11}l22 22`} stroke={INK} strokeWidth={3} />}
              {revelar && !(quitar && segundo) && <text x={cx} y={cy + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill={INK}>{i + 1}</text>}
            </g>
          );
        })}
      </svg>
    );
  }

  if (apoyo.tipo === "cuadricula") {
    const { ancho, alto, borde } = apoyo;
    const lado = Math.min(34, 380 / ancho, 260 / alto);
    const x0 = (420 - ancho * lado) / 2;
    return (
      <svg className="apoyo-svg" viewBox={`0 0 420 ${alto * lado + 20}`} role="img" aria-label={`Cuadrícula de ${ancho} por ${alto}`}>
        {Array.from({ length: ancho * alto }, (_, i) => (
          <rect key={i} x={x0 + (i % ancho) * lado} y={10 + Math.floor(i / ancho) * lado} width={lado} height={lado} fill={borde ? "#ffffff" : TEAL} fillOpacity={borde ? 1 : 0.4} stroke={INK} strokeOpacity={0.3} />
        ))}
        <rect x={x0} y={10} width={ancho * lado} height={alto * lado} fill="none" stroke={borde ? PINK : INK} strokeWidth={borde ? 6 : 2.5} />
      </svg>
    );
  }

  // barras_div
  const { a, b, c, d, revelar } = apoyo;
  return (
    <svg className="apoyo-svg" viewBox="0 0 420 120" role="img" aria-label={`Cuántas veces cabe ${c}/${d} en ${a}/${b}`}>
      <text x={20} y={32} fill={INK} fontSize={13} fontWeight={700}>{a}/{b}</text>
      <Barra x={72} y={14} ancho={320} alto={30} partes={b} pintadas={a} color={PINK} />
      <text x={20} y={76} fill={INK} fontSize={13} fontWeight={700}>{c}/{d}</text>
      <Barra x={72} y={58} ancho={320} alto={30} partes={d} pintadas={c} color={TEAL} />
      <text x={210} y={108} textAnchor="middle" fill={INK} fontSize={12} fontWeight={700}>
        {revelar ? `${a}/${b} × ${d}/${c}` : `¿Cuántas veces cabe ${c}/${d} en ${a}/${b}?`}
      </text>
    </svg>
  );
}
