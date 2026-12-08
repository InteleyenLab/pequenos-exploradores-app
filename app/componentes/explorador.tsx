// Personaje explorador original en SVG para acompañar las lecciones.
export function ExploradorSvg({
  expresion = "saludo",
  tamano = 128,
}: {
  expresion?: "saludo" | "pensando" | "feliz";
  tamano?: number;
}) {
  return (
    <svg
      className="explorador-svg"
      width={tamano}
      height={tamano}
      viewBox="0 0 160 150"
      role="img"
      aria-label="Explorador guía de Pequeños Exploradores"
    >
      {/* Destellos si está celebrando */}
      {expresion === "feliz" && (
        <g fill="#b3cc30" stroke="#0c2237" strokeWidth="2">
          <path d="M22 32l4 9 9 2-7 6 2 9-8-5-8 5 2-9-7-6 9-2z" />
          <path d="M138 28l3 7 8 2-6 5 2 8-7-4-7 4 2-8-6-5 8-2z" />
          <circle cx="28" cy="108" r="5" fill="#e8722c" />
          <circle cx="134" cy="106" r="5" fill="#44b9b7" />
        </g>
      )}

      {/* Pañoleta naranja */}
      <path d="M48 112c14 22 50 22 64 0l8 22H40z" fill="#e8722c" stroke="#0c2237" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M74 120l6 18 6-18z" fill="#f7b267" stroke="#0c2237" strokeWidth="2.5" strokeLinejoin="round" />

      {/* Cabeza */}
      <circle cx="80" cy="82" r="36" fill="#ffd9b3" stroke="#0c2237" strokeWidth="3.5" />
      {/* Mejillas */}
      <circle cx="57" cy="90" r="5.5" fill="#e7396d" opacity="0.35" />
      <circle cx="103" cy="90" r="5.5" fill="#e7396d" opacity="0.35" />

      {/* Ojos */}
      {expresion === "feliz" ? (
        <g fill="none" stroke="#0c2237" strokeWidth="3.5" strokeLinecap="round">
          <path d="M61 81c3-5 8-5 11 0" />
          <path d="M88 81c3-5 8-5 11 0" />
        </g>
      ) : (
        <g fill="#0c2237">
          <circle cx="66" cy="80" r="4.5" />
          <circle cx="94" cy="80" r="4.5" />
          <circle cx="67.5" cy="78.5" r="1.5" fill="#fff" />
          <circle cx="95.5" cy="78.5" r="1.5" fill="#fff" />
        </g>
      )}

      {/* Boca */}
      {expresion === "pensando" ? (
        <path d="M72 98q8-3 16 1" fill="none" stroke="#0c2237" strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d="M67 94q13 13 26 0" fill="none" stroke="#0c2237" strokeWidth="3.5" strokeLinecap="round" />
      )}

      {/* Sombrero explorador */}
      <ellipse cx="80" cy="54" rx="52" ry="12" fill="#44b9b7" stroke="#0c2237" strokeWidth="3.5" />
      <path d="M46 52c3-24 16-36 34-36s31 12 34 36z" fill="#26348b" stroke="#0c2237" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M47 47h66" stroke="#b3cc30" strokeWidth="7" strokeLinecap="round" />
      {/* Brújula del sombrero */}
      <circle cx="80" cy="34" r="9" fill="#fff" stroke="#0c2237" strokeWidth="2.5" />
      <path d="M80 27l3 7-3 7-3-7z" fill="#e8722c" />

      {/* Mano saludando */}
      {expresion === "saludo" && (
        <g>
          <circle cx="128" cy="94" r="10" fill="#ffd9b3" stroke="#0c2237" strokeWidth="3" />
          <path d="M114 114q10-6 14-14" fill="none" stroke="#0c2237" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
