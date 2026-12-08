// Cabecera, menú y pie que comparten las páginas públicas.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { pesos, precioDe } from "../../lib/reglas.ts";
import { urlWhatsApp } from "../../lib/whatsapp.ts";
import "./publica.css";

const MENU = [
  ["/", "Inicio"],
  ["/metodologia", "Metodología"],
  ["/planes", "Planes"],
  ["/nosotros", "Nosotros"],
  ["/contacto", "Contacto"],
] as const;

export type Ruta = (typeof MENU)[number][0];

export function Marco({ activa, children }: { activa: Ruta; children: ReactNode }) {
  const enlaces = MENU.map(([href, nombre]) => (
    <Link key={href} href={href} aria-current={href === activa ? "page" : undefined}>{nombre}</Link>
  ));
  return (
    <div className="web-publica">
      <a className="skip" href="#contenido">Saltar al contenido</a>

      <header className="top">
        <div className="wrap top-in">
          <Link className="brand" href="/">
            <Image src="/img/logo.png" width={651} height={160} sizes="250px" loading="eager" alt="Pequeños Exploradores, inicio" />
          </Link>
          <nav className="menu-ancho" aria-label="Secciones">{enlaces}</nav>
          <div className="top-acciones">
            {/* /inicio manda a la entrada a quien no ha iniciado sesión */}
            <Link className="btn btn-entrar" href="/inicio" prefetch={false}>Entrar</Link>
            <Link className="btn btn-orange btn-inscribir" href="/contacto">Inscríbete</Link>
            {/* En pantallas angostas las secciones van dentro de este botón; no necesita JavaScript */}
            <details className="menu-corto">
              <summary aria-label="Menú de secciones"><span aria-hidden="true" /></summary>
              <nav aria-label="Secciones">{enlaces}</nav>
            </details>
          </div>
        </div>
      </header>

      <main id="contenido">{children}</main>

      <footer className="grad">
        <div className="wrap">
          <div className="foot-in">
            <div>
              <h3>Escuela Pequeños Exploradores</h3>
              <p>Clases de refuerzo, uno a uno, para primaria y bachillerato.</p>
              <p>Cada estudiante practica a su ritmo en la plataforma y su docente le acompaña.</p>
            </div>
            <nav aria-label="Conócenos">
              <h3>Conócenos</h3>
              <ul>
                <li><Link href="/metodologia">Metodología y materias</Link></li>
                <li><Link href="/nosotros">Nosotros</Link></li>
                <li><Link href="/contacto">Contacto</Link></li>
                <li><Link href="/privacidad">Política de privacidad</Link></li>
              </ul>
            </nav>
            <nav aria-label="Planes y accesos">
              <h3>Planes al mes</h3>
              <ul>
                <li><Link href="/planes">Explorador · {pesos(precioDe("Explorador"))}</Link></li>
                <li><Link href="/planes">Guía Virtual · desde {pesos(precioDe("Guía Virtual"))}</Link></li>
                <li><Link href="/planes">Guía en Casa · desde {pesos(precioDe("Guía en Casa"))}</Link></li>
                <li><Link href="/planes">Colegios · a convenir</Link></li>
                <li><Link href="/inicio" prefetch={false}>Entrar a la plataforma</Link></li>
              </ul>
            </nav>
            <div>
              <h3>Hablemos</h3>
              <ul>
                <li><a href="https://wa.me/573007856514">WhatsApp +57 300 785 6514</a></li>
                <li><a href="mailto:info.pexploradores@gmail.com">info.pexploradores@gmail.com</a></li>
              </ul>
            </div>
          </div>

          <p className="foot-firma">
            <span>Hecho con <span role="img" aria-label="amor">❤️</span> en Colombia para colombianos.</span>
            <span>© {new Date().getFullYear()} Pequeños Exploradores</span>
          </p>
        </div>
      </footer>

      <a className="wa-bar" href={urlWhatsApp("Hola, quiero información sobre las clases de refuerzo.")} target="_blank" rel="noopener noreferrer">
        Escribir por WhatsApp
      </a>
    </div>
  );
}
