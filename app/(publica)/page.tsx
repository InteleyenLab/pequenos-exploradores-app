import Link from "next/link";
import { usuarioActual } from "../../lib/sesion.ts";
import "./publica.css";

export const metadata = {
  title: "Pequeños Exploradores | Clases virtuales de refuerzo en primaria y secundaria",
  description:
    "Clases virtuales individuales de matemáticas, lengua y biología para primaria y secundaria. Desde Medellín, Colombia.",
  robots: { index: false, follow: false },
};

const waPlan = (plan: string) =>
  `https://wa.me/573007856514?text=${encodeURIComponent(`Hola, quiero información sobre el plan ${plan}.`)}`;

export default async function PaginaPublica() {
  const sesion = await usuarioActual();
  const hrefEntrar = sesion ? "/inicio" : "/entrar";

  return (
    <div className="web-publica">
      <a className="skip" href="#contenido">Saltar al contenido</a>

      <header className="top">
        <div className="wrap top-in">
          <a className="brand" href="#contenido">
            <img src="/img/logo.png" width={651} height={160} alt="Pequeños Exploradores" />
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
              <g transform="translate(70 70) rotate(-25)">
                <path d="M0 22C20 0 60-4 92 10c8 6 8 18 0 24C60 48 20 44 0 22Z" />
                <circle cx={62} cy={22} r={9} />
                <path d="M14 8-6-4l6 26-6 26 20-12M-14 14h-22M-14 30h-34" />
              </g>
              <g transform="translate(1030 110)">
                <circle r={52} />
                <circle cx={-18} cy={-16} r={11} />
                <circle cx={20} cy={8} r={15} />
                <circle cx={-14} cy={26} r={7} />
                <circle cx={22} cy={-26} r={6} />
              </g>
              <path id="estrella" d="m560 70 8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2Z" />
              <use href="#estrella" transform="translate(180 130) scale(.7)" />
              <use href="#estrella" transform="translate(-240 230) scale(.6)" />
              <use href="#estrella" transform="translate(700 330) scale(.65)" />
              <use href="#estrella" transform="translate(-420 300) scale(.8)" />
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
            <img className="hero-art" src="/img/explorador.png" width={720} height={820} alt="" />
          </div>

          <svg className="clouds" viewBox="0 0 1200 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <g fill="#fff">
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
              <rect y={145} width={1200} height={20} />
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
                  <img src="/img/aula.jpg" width={1280} height={720} alt="Una docente trabaja con dos niños en un aula" />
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
            <img src="/img/explorador.png" width={720} height={820} alt="" />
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
            <div className="ask" id="escribir">
              <h2>Cuéntanos qué necesita</h2>
              <p className="fine">Escríbenos por WhatsApp y te orientamos según el grado y la materia.</p>
              <a
                className="btn btn-orange"
                href="https://wa.me/573007856514?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20las%20clases%20de%20refuerzo."
                target="_blank"
                rel="noopener noreferrer"
              >
                Preguntar por WhatsApp
              </a>
              <p className="fine">Se abre WhatsApp con el mensaje listo. Esta página no guarda tus datos.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="grad">
        <div className="wrap foot-in">
          <blockquote>
            “En el libro de la vida, cada niño es una página en blanco esperando ser escrita con historias de grandeza.”
          </blockquote>
          <p>
            Hecho con <span aria-label="amor">❤️</span> desde Colombia.
            <br />
            Medellín, Colombia.
            <br />
            <a href="https://wa.me/573007856514">+57 300 785 6514</a>
          </p>
          <p>
            <a href="mailto:info.pexploradores@gmail.com">
              <strong>info.pexploradores@gmail.com</strong>
            </a>
          </p>
        </div>
      </footer>

      <a
        className="wa-bar"
        href="https://wa.me/573007856514?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20las%20clases%20de%20refuerzo."
        target="_blank"
        rel="noopener noreferrer"
      >
        Escribir por WhatsApp
      </a>
    </div>
  );
}
