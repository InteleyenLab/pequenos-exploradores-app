import Image from "next/image";
import Link from "next/link";
import { datosEstructurados } from "../../lib/publico.ts";
import { SITIO, direccionBase } from "../../lib/sitio.ts";
import { Marco } from "./marco.tsx";

const title = "Pequeños Exploradores | Clases de refuerzo virtuales y en casa";
const description =
  "Clases individuales de matemáticas, lengua y biología, virtuales o en tu casa, para primaria y secundaria. Hecho en Colombia para colombianos.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "es_CO", url: "/", images: [{ url: "/img/compartir.jpg", width: 1200, height: 630 }] },
  robots: { index: !!SITIO, follow: !!SITIO },
};

const ACCESOS = [
  ["c1", "/metodologia", "Metodología", "Cómo aprende y qué materias enseñamos."],
  ["c2", "/planes", "Planes", "Elige cuántas clases quieres y mira el precio."],
  ["c6", "/nosotros", "Nosotros", "Quién enseña y hacia dónde vamos."],
  ["c4", "/contacto", "Contacto", "Cuéntanos qué necesita."],
];

export default function Inicio() {
  return (
    <Marco activa="/">
      {/* Datos para buscadores y asistentes. Son nuestros, no de usuarios; "<" se escapa igual. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados(direccionBase())).replace(/</g, String.fromCharCode(92) + "u003c") }} />
      <section className="hero grad">
        <svg className="doodles" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={0.75}>
            <g className="anim-cohete">
            <g transform="translate(70 70) rotate(-25)">
              <path d="M0 22C20 0 60-4 92 10c8 6 8 18 0 24C60 48 20 44 0 22Z" />
              <circle cx={62} cy={22} r={9} />
              <path d="M14 8-6-4l6 26-6 26 20-12M-14 14h-22M-14 30h-34" />
            </g>
            </g>
            <g className="anim-planeta">
            <g transform="translate(1030 110)">
              <circle r={52} />
              <circle cx={-18} cy={-16} r={11} />
              <circle cx={20} cy={8} r={15} />
              <circle cx={-14} cy={26} r={7} />
              <circle cx={22} cy={-26} r={6} />
            </g>
            </g>
            <path id="estrella" className="anim-estrella" d="m560 70 8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2Z" />
            {["translate(180 130) scale(.7)", "translate(-240 230) scale(.6)", "translate(700 330) scale(.65)", "translate(-420 300) scale(.8)"].map((donde, i) => (
              <g key={donde} transform={donde}>
                <path className="anim-estrella" style={{ animationDelay: `${(i + 1) * 0.55}s` }} d="m560 70 8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2Z" />
              </g>
            ))}
            <circle cx={470} cy={470} r={8} />
            <circle cx={870} cy={60} r={6} />
            <circle cx={130} cy={420} r={5} />
          </g>
        </svg>

        <div className="wrap hero-in">
          <div className="hero-text">
            <h1>
              <span className="sticker">
                <span className="o">Grandes</span> <span className="t">sueños</span>
              </span>{" "}
              <span className="ribbon">llenos de sonrisas</span>
            </h1>
            <p className="lead">Clases de refuerzo uno a uno, virtuales o en tu casa, para primaria y bachillerato.</p>
            <p className="acciones">
              <Link className="btn btn-orange" href="/contacto">Escríbenos</Link>{" "}
              <Link className="btn btn-white" href="/planes">Ver planes</Link>
            </p>
          </div>
          <div className="hero-art">
            <Image src="/img/explorador.png" width={720} height={820} sizes="360px" loading="eager" alt="" />
          </div>
        </div>

        <svg className="clouds" viewBox="0 0 1200 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g fill="#fff" className="anim-nubes">
            <circle cx={-60} cy={165} r={80} />
            <circle cx={1285} cy={165} r={80} />
            <circle cx={40} cy={170} r={80} />
            <circle cx={150} cy={150} r={60} />
            <circle cx={250} cy={180} r={70} />
            <circle cx={370} cy={170} r={45} />
            <circle cx={470} cy={185} r={60} />
            <circle cx={590} cy={160} r={55} />
            <circle cx={700} cy={150} r={85} />
            <circle cx={830} cy={150} r={70} />
            <circle cx={940} cy={175} r={60} />
            <circle cx={1060} cy={155} r={75} />
            <circle cx={1180} cy={170} r={80} />
            <rect x={-100} y={145} width={1400} height={20} />
          </g>
        </svg>
      </section>

      <section aria-label="Conoce la escuela">
        <div className="tiles accesos">
          {ACCESOS.map(([color, href, titulo, texto]) => (
            <Link key={href} href={href} className={color}>
              <h2>{titulo}</h2>
              <p>{texto}</p>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
    </Marco>
  );
}
