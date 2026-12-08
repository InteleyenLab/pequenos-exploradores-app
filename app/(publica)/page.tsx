import Image from "next/image";
import Link from "next/link";
import { usuarioActual } from "../../lib/sesion.ts";
import { SITIO } from "../../lib/sitio.ts";
import { mensajePlan, urlWhatsApp } from "../../lib/whatsapp.ts";
import { FormularioWhatsApp } from "./whatsapp.tsx";
import "./publica.css";

const title = "Pequeños Exploradores | Clases virtuales de refuerzo en primaria y secundaria";
const description =
  "Clases virtuales individuales de matemáticas, lengua y biología para primaria y secundaria. Hecho en Colombia para colombianos.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "es_CO", url: "/", images: [{ url: "/img/compartir.jpg", width: 1200, height: 630 }] },
  robots: { index: !!SITIO, follow: !!SITIO },
};

const waPlan = (plan: string) => urlWhatsApp(mensajePlan(plan));

export default async function PaginaPublica() {
  const sesion = await usuarioActual();
  const hrefEntrar = sesion ? "/inicio" : "/entrar";

  return (
    <div className="web-publica">
      <a className="skip" href="#contenido">Saltar al contenido</a>

      <header className="top">
        <div className="wrap top-in">
          <a className="brand" href="#contenido">
            <Image src="/img/logo.png" width={651} height={160} sizes="250px" loading="eager" alt="Pequeños Exploradores" />
          </a>
          <nav aria-label="Secciones">
            <a href="#contenido">Inicio</a>
            <a href="#planes">Planes</a>
            <a href="#nosotros">Nosotros</a>
          </nav>
          <div className="top-acciones">
            <Link className="btn btn-entrar" href={hrefEntrar}>Entrar</Link>
            <a className="btn btn-orange btn-inscribir" href="#escribir">Inscríbete</a>
          </div>
        </div>
      </header>

      <main id="contenido">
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
              <p className="lead">Clases de refuerzo virtuales, uno a uno, para primaria y bachillerato.</p>
              <p className="acciones">
                <a className="btn btn-orange" href="#escribir">Escríbenos</a>{" "}
                <a className="btn btn-white" href="#planes">Ver planes</a>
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

        <section id="planes" className="plans grad">
          <div className="wrap">
            <h2>Nuestros planes virtuales</h2>
            <div className="plan-grid">
              <article className="plan">
                <p className="tag">Básico</p>
                <h3>Plan Inicial</h3>
                <h4>Servicios</h4>
                <ul>
                  <li>6 clases virtuales regulares al mes.</li>
                  <li>Solo materias básicas: matemática y castellano.</li>
                  <li>Soporte limitado por WhatsApp y correo electrónico.</li>
                  <li>Horarios predefinidos, sin derecho a modificaciones.</li>
                </ul>
                <p className="price">Precio mensual<strong>$149.000 COP</strong></p>
                <a className="btn btn-pay" href="https://biz.payulatam.com/L0f5b88EB9473C2" target="_blank" rel="noopener noreferrer">Paga con PayU</a>
                <a className="link" href={waPlan("Inicial")} target="_blank" rel="noopener noreferrer">Preguntar antes de pagar</a>
              </article>

              <article className="plan popular">
                <p className="tag">Más popular ★</p>
                <h3>Plan Intermedio</h3>
                <h4>Servicios</h4>
                <ul>
                  <li>10 horas de clases virtuales al mes, en 2 o 3 clases semanales.</li>
                  <li>Evaluaciones periódicas de progreso con retroalimentación.</li>
                  <li>Materias básicas y complementarias.</li>
                  <li>Soporte por WhatsApp y correo electrónico durante el plan.</li>
                  <li>Precio más asequible en comparación con el plan avanzado.</li>
                </ul>
                <p className="price">Precio mensual<strong>$199.000 COP</strong></p>
                <a className="btn btn-pay" href="https://biz.payulatam.com/L0f5b8836CF7BA9" target="_blank" rel="noopener noreferrer">Paga con PayU</a>
                <a className="link" href={waPlan("Intermedio")} target="_blank" rel="noopener noreferrer">Preguntar antes de pagar</a>
              </article>

              <article className="plan">
                <p className="tag">Premium</p>
                <h3>Plan Avanzado</h3>
                <h4>Servicios</h4>
                <ul>
                  <li>20 horas de clases virtuales al mes, 5 horas intensivas por semana.</li>
                  <li>Materias básicas, complementarias y avanzadas.</li>
                  <li>Soporte por WhatsApp y correo 24 horas al día durante el plan.</li>
                  <li>Acceso ilimitado a material de apoyo.</li>
                  <li>Ayuda con los deberes escolares y trabajos.</li>
                </ul>
                <p className="price">Precio mensual<strong>$399.000 COP</strong></p>
                <a className="btn btn-pay" href="https://biz.payulatam.com/L0f5b889D71AFD5" target="_blank" rel="noopener noreferrer">Paga con PayU</a>
                <a className="link" href={waPlan("Avanzado")} target="_blank" rel="noopener noreferrer">Preguntar antes de pagar</a>
              </article>
            </div>
          </div>
        </section>

        <section className="future grad">
          <div className="wrap">
            <h2>
              ¡Seguimos avanzando hacia el futuro!
              <br />
              Descubre cómo seguimos expandiendo nuestra educación 3.0
            </h2>
            <div className="future-in">
              <div>
                <p>
                  En Pequeños Exploradores estamos emocionados de compartir que estamos expandiendo nuestros horizontes
                  en el mundo de la educación. Nuestro compromiso con la innovación y el aprendizaje continuo nos
                  impulsa a explorar nuevas oportunidades y desarrollar soluciones creativas para la educación 3.0.
                </p>
                <a className="btn btn-outline" href="#escribir">Escríbenos</a>
              </div>
              <div className="laptop">
                <div className="screen">
                  <Image src="/img/aula.jpg" width={1280} height={720} sizes="(max-width: 900px) 90vw, 560px" alt="Una docente trabaja con dos niños en un aula" />
                </div>
                <div className="base" />
              </div>
            </div>
          </div>
        </section>

        <section id="nosotros" className="mosaic" aria-label="Quién enseña y qué se enseña">
          <div className="teacher">
            <p className="signature">Ana Castillo</p>
            <p className="role">
              Docente
              <br />
              Creadora digital
              <br />
              Emprendedora
            </p>
            <Image src="/img/explorador.png" width={720} height={820} sizes="190px" alt="" />
          </div>
          <div className="tiles">
            <article className="c1"><h3>Matemáticas</h3><p>Operaciones, fracciones y álgebra.</p></article>
            <article className="c2"><h3>Lengua</h3><p>Lectura, escritura y gramática.</p></article>
            <article className="c3"><h3>Biología</h3><p>Seres vivos y cuerpo humano.</p></article>
            <article className="c4"><h3>Primaria</h3><p>Pequeños Exploradores.</p></article>
            <article className="c5"><h3>Bachillerato</h3><p>Exploradores.</p></article>
            <article className="c6"><h3>¿Otra materia?</h3><p><a href="#escribir">Pregúntanos</a></p></article>
          </div>
        </section>

        <section className="contact">
          <div className="wrap">
            <FormularioWhatsApp />
          </div>
        </section>
      </main>

      <footer className="grad">
        <div className="wrap">
          <blockquote>
            “En el libro de la vida, cada niño es una página en blanco esperando ser escrita con historias de grandeza.”
          </blockquote>

          <div className="foot-in">
            <div>
              <h3>Escuela Pequeños Exploradores</h3>
              <p>Clases virtuales de refuerzo, uno a uno, para primaria y bachillerato.</p>
              <p>Cada estudiante practica a su ritmo en la plataforma y su docente le acompaña.</p>
            </div>
            <nav aria-label="Qué enseñamos">
              <h3>Qué enseñamos</h3>
              <ul>
                <li>Matemáticas</li>
                <li>Lengua</li>
                <li>Biología</li>
                <li>Primaria y bachillerato</li>
              </ul>
            </nav>
            <nav aria-label="Planes y accesos">
              <h3>Planes al mes</h3>
              <ul>
                <li><a href="#planes">Inicial · $149.000</a></li>
                <li><a href="#planes">Intermedio · $199.000</a></li>
                <li><a href="#planes">Avanzado · $399.000</a></li>
                <li><Link href={hrefEntrar}>Entrar a la plataforma</Link></li>
              </ul>
            </nav>
            <div>
              <h3>Hablemos</h3>
              <ul>
                <li><a href="https://wa.me/573007856514">WhatsApp +57 300 785 6514</a></li>
                <li><a href="mailto:info.pexploradores@gmail.com">info.pexploradores@gmail.com</a></li>
                <li><a href="#escribir">Escríbenos tu pregunta</a></li>
                <li><Link href="/privacidad">Política de privacidad</Link></li>
              </ul>
            </div>
          </div>

          <p className="foot-firma">
            <span>Hecho con <span role="img" aria-label="amor">❤️</span> en Colombia para colombianos.</span>
            <span>© {new Date().getFullYear()} Pequeños Exploradores</span>
          </p>
        </div>
      </footer>

      <a
        className="wa-bar"
        href={urlWhatsApp("Hola, quiero información sobre las clases de refuerzo.")}
        target="_blank"
        rel="noopener noreferrer"
      >
        Escribir por WhatsApp
      </a>
    </div>
  );
}
