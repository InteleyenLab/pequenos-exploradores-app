// Ilustraciones propias de las tarjetas: objetos reales del estudio, con cuentas correctas. Sin personajes.
import type { ReactNode } from "react";

const T = "#0c2237", V = "#0b7a7c", N = "#e8722c", B = "#fff", G = "#44546a";

const Txt = ({ x, y, s = 18, c = T, w = 700, children }: { x: number; y: number; s?: number; c?: string; w?: number; children: ReactNode }) =>
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor="middle">{children}</text>;
const n = (a: number) => Array.from({ length: a }, (_, i) => i);

const Balanza = () => (
  <>
    <path d="M180 214h40l-8-12h-24z" fill={T} /><rect x={196} y={86} width={8} height={118} fill={T} />
    <rect x={60} y={84} width={280} height={8} rx={4} fill={T} /><circle cx={200} cy={88} r={9} fill={N} />
    {[100, 300].map((cx) => (
      <g key={cx}>
        <path d={`M${cx} 90L${cx - 62} 150M${cx} 90L${cx + 62} 150`} stroke={T} strokeWidth={2} fill="none" />
        <path d={`M${cx - 70} 150h140l-12 12h-116z`} fill={T} />
      </g>
    ))}
    {[38, 74].map((x) => <g key={x}><rect x={x} y={118} width={32} height={32} rx={5} fill={V} /><Txt x={x + 16} y={141} s={20} c={B}>x</Txt></g>)}
    {n(3).map((k) => <circle key={k} cx={123 + k * 15} cy={143} r={7} fill={N} />)}
    {n(11).map((k) => <circle key={k} cx={262 + (k < 6 ? k : k - 6) * 15 + (k < 6 ? 0 : 7)} cy={143 - (k < 6 ? 0 : 15)} r={7} fill={N} />)}
    <Txt x={200} y={46} s={28}>2x + 3 = 11</Txt>
    <Txt x={200} y={66} s={13} c={G} w={600}>¿Cuánto pesa cada caja?</Txt>
  </>
);

const Barra = ({ y, partes, color, etiqueta }: { y: number; partes: number; color: (i: number) => string; etiqueta: string }) => (
  <g>
    {n(partes).map((i) => <rect key={i} x={110 + (i * 240) / partes} y={y} width={240 / partes} height={34} fill={color(i)} stroke={T} strokeWidth={2} />)}
    <Txt x={66} y={y + 24} s={22}>{etiqueta}</Txt>
  </g>
);
const Fracciones = () => (
  <>
    <Barra y={30} partes={2} color={(i) => (i < 1 ? V : B)} etiqueta="1/2" />
    <Barra y={84} partes={3} color={(i) => (i < 1 ? N : B)} etiqueta="+ 1/3" />
    <path d="M30 138h340" stroke="#9fb2c4" strokeWidth={2} />
    <Barra y={156} partes={6} color={(i) => (i < 3 ? V : i < 5 ? N : B)} etiqueta="= 5/6" />
    <Txt x={230} y={216} s={13} c={G} w={600}>Cortadas en sextos, ya se pueden contar</Txt>
  </>
);

const Recta = () => {
  const X = (v: number) => 200 + v * 32;
  return (
    <>
      <path d="M20 150h360" stroke={T} strokeWidth={3} />
      {n(11).map((i) => i - 5).map((v) => <g key={v}><path d={`M${X(v)} 142v16`} stroke={T} strokeWidth={2} /><Txt x={X(v)} y={180} s={15} c={v === 0 ? N : T}>{v < 0 ? `−${-v}` : v}</Txt></g>)}
      {n(5).map((k) => (
        <g key={k} fill="none" stroke={V} strokeWidth={3}>
          <path d={`M${X(3 - k)} 140C${X(3 - k) - 4} 108 ${X(2 - k) + 4} 108 ${X(2 - k)} 138`} />
          <path d={`M${X(2 - k) - 5} 130L${X(2 - k)} 140L${X(2 - k) + 7} 131`} />
        </g>
      ))}
      <circle cx={X(3)} cy={150} r={8} fill={V} /><circle cx={X(-2)} cy={150} r={8} fill={N} />
      <Txt x={200} y={56} s={28}>3 − 5 = −2</Txt>
      <Txt x={200} y={80} s={13} c={G} w={600}>Cinco pasos hacia la izquierda</Txt>
    </>
  );
};

const Tablas = () => (
  <>
    {n(12).map((i) => <circle key={i} cx={125 + (i % 4) * 50} cy={92 + Math.floor(i / 4) * 44} r={16} fill={Math.floor(i / 4) === 1 ? N : V} />)}
    <Txt x={200} y={48} s={28}>3 × 4 = 12</Txt>
    <Txt x={200} y={224} s={13} c={G} w={600}>Tres filas de cuatro</Txt>
  </>
);

// Porción de un círculo, entre dos fracciones de vuelta
const porcion = (cx: number, cy: number, r: number, de: number, a: number) => {
  const p = (t: number) => `${(cx + r * Math.sin(t * 2 * Math.PI)).toFixed(1)} ${(cy - r * Math.cos(t * 2 * Math.PI)).toFixed(1)}`;
  return `M${cx} ${cy}L${p(de)}A${r} ${r} 0 ${a - de > 0.5 ? 1 : 0} 1 ${p(a)}Z`;
};
const Equivalentes = () => (
  <>
    {[{ cx: 112, partes: 4, llenas: 3, t: "3/4" }, { cx: 288, partes: 8, llenas: 6, t: "6/8" }].map((c) => (
      <g key={c.t}>
        {n(c.partes).map((i) => <path key={i} d={porcion(c.cx, 112, 70, i / c.partes, (i + 1) / c.partes)} fill={i < c.llenas ? V : B} stroke={T} strokeWidth={2} />)}
        <Txt x={c.cx} y={220} s={22}>{c.t}</Txt>
      </g>
    ))}
    <Txt x={200} y={122} s={32} c={N}>=</Txt>
  </>
);

const Cronometro = () => (
  <>
    <circle cx={200} cy={122} r={78} fill={B} stroke={T} strokeWidth={6} />
    <path d={porcion(200, 122, 66, 0, 25 / 30)} fill={V} /><path d={porcion(200, 122, 66, 25 / 30, 1)} fill={N} />
    <circle cx={200} cy={122} r={38} fill={B} />
    <Txt x={200} y={131} s={26}>25:00</Txt>
    <rect x={188} y={26} width={24} height={14} rx={3} fill={T} />
    <Txt x={200} y={224} s={13} c={G} w={600}>25 minutos de estudio, 5 de pausa</Txt>
  </>
);

const Ruta = () => (
  <>
    <path d="M60 180h80v-40h80v-40h80V60h50" fill="none" stroke={T} strokeWidth={4} />
    {[[100, 180, "ok"], [180, 140, "ok"], [260, 100, "aqui"], [330, 60, "falta"]].map(([x, y, e]) => (
      <g key={String(x)}>
        <circle cx={Number(x)} cy={Number(y)} r={17} fill={e === "ok" ? V : e === "aqui" ? N : B} stroke={T} strokeWidth={3} />
        {e === "ok" && <path d={`M${Number(x) - 7} ${y}l5 6 9-11`} fill="none" stroke={B} strokeWidth={4} />}
      </g>
    ))}
    <Txt x={298} y={156} s={15} c={N}>Empezamos aquí</Txt>
    <Txt x={130} y={52} s={22}>¿En qué va?</Txt>
  </>
);

const Clase = () => (
  <>
    <rect x={70} y={36} width={260} height={150} rx={10} fill={B} stroke={T} strokeWidth={5} />
    <path d="M50 198h300l-14 14H64z" fill={T} />
    <Txt x={200} y={80} s={22}>¾ de 20</Txt>
    {/* Cuatro grupos de cinco: tres pintados */}
    {n(20).map((i) => <rect key={i} x={96 + (i % 10) * 20 + (i % 10 < 5 ? 0 : 12)} y={100 + Math.floor(i / 10) * 24} width={15} height={18} rx={3} fill={Math.floor((i % 10) / 5) + 2 * Math.floor(i / 10) < 3 ? V : B} stroke={T} strokeWidth={1.5} />)}
    <Txt x={200} y={172} s={20} c={N}>= 15</Txt>
  </>
);

const Examen = () => (
  <>
    <rect x={96} y={24} width={150} height={192} rx={8} fill={B} stroke={T} strokeWidth={4} />
    {n(5).map((f) => (
      <g key={f}>
        <Txt x={116} y={62 + f * 32} s={14}>{f + 1}</Txt>
        {n(4).map((c) => <circle key={c} cx={142 + c * 27} cy={57 + f * 32} r={9} fill={c === [1, 3, 0, 2, 1][f] ? V : B} stroke={T} strokeWidth={2} />)}
      </g>
    ))}
    <circle cx={304} cy={80} r={42} fill={B} stroke={T} strokeWidth={5} />
    <path d="M304 52v28l20 14" fill="none" stroke={N} strokeWidth={5} strokeLinecap="round" />
    <Txt x={304} y={150} s={14} c={G} w={600}>Con calma</Txt>
  </>
);

const Contar = () => (
  <>
    {[1, 2, 3].map((v, i) => (
      <g key={v}>
        {n(v).map((k) => <rect key={k} x={78 + i * 98} y={150 - k * 40} width={48} height={38} rx={6} fill={[V, N, "#3f4bb0"][i]} />)}
        <Txt x={102 + i * 98} y={220} s={22}>{v}</Txt>
      </g>
    ))}
    <circle cx={78} cy={52} r={22} fill={N} /><path d="M150 74l24-44 24 44z" fill={V} /><rect x={228} y={32} width={40} height={40} fill="#3f4bb0" />
  </>
);

const Semana = () => (
  <>
    <rect x={44} y={40} width={312} height={160} rx={10} fill={B} stroke={T} strokeWidth={4} />
    {["L", "M", "M", "J", "V"].map((d, i) => (
      <g key={i}>
        <Txt x={76 + i * 62} y={68} s={16}>{d}</Txt>
        <rect x={52 + i * 62} y={82} width={48} height={42} rx={6} fill={i === 2 ? N : V} />
        <rect x={52 + i * 62} y={132} width={48} height={56} rx={6} fill="#e6f6f5" />
      </g>
    ))}
    <Txt x={200} y={26} s={15}>Un rato fijo, sin afán</Txt>
    <Txt x={200} y={222} s={13} c={G} w={600}>Estudio corto y luego tiempo libre</Txt>
  </>
);

const DIBUJOS: Record<string, () => ReactNode> = {
  "ecuaciones-balanza": Balanza, "sumar-fracciones": Fracciones, "enteros-recta": Recta,
  tablas: Tablas, fracciones: Equivalentes, cronometro: Cronometro,
  diagnostico: Ruta, clases: Clase, "saber-11": Examen, "guias-preescolar": Contar, "habitos-familia": Semana,
};

export function Ilustracion({ id }: { id: string }) {
  const Dibujo = DIBUJOS[id];
  if (!Dibujo) return null;
  // Adorno: el título y el resumen de la tarjeta ya dicen de qué trata
  return <svg className="ex-dibujo" viewBox="0 0 400 240" aria-hidden="true" focusable="false"><Dibujo /></svg>;
}
