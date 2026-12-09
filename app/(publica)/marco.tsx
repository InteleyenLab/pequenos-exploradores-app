// Cabecera, menú y pie que comparten las páginas públicas.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CORREO, FACEBOOK } from "../../lib/publico.ts";
import { NUMERO_WHATSAPP, urlWhatsApp } from "../../lib/whatsapp.ts";
import { AREAS_VISIBLES, GRADOS } from "../../lib/explorar/areas.ts";
import { MATERIAS, RUTAS } from "./metodologia/secciones.ts";
import "./publica.css";

const MENU = [
  ["/explorar", "Explorar"],
  ["/metodologia", "Metodología"],
  ["/planes", "Planes"],
  ["/nosotros", "Nosotros"],
  ["/contacto", "Contacto"],
] as const;

// El inicio no va en el menú: se vuelve con el logo
export type Ruta = "/" | (typeof MENU)[number][0];

// tema: el color que cierra la página en el pie (azul por defecto, verde en Planes, ciruela en Nosotros)
export function Marco({ activa, tema = "azul", pieColor, children }: { activa: Ruta; tema?: "azul" | "verde" | "ciruela" | "gris" | "turquesa"; pieColor?: string; children: ReactNode }) {
  // Metodología se despliega con sus rutas por etapa y sus materias
  const submenu = (
    <>
      <Link href="/metodologia">Cómo enseñamos</Link>
      <span className="sub-tit">Rutas por etapa</span>
      {RUTAS.map((r) => <Link key={r.slug} href={`/metodologia/ruta/${r.slug}`}>{r.nombre}</Link>)}
      <span className="sub-tit">Materias</span>
      {MATERIAS.map((m) => <Link key={m.slug} href={`/metodologia/materias/${m.slug}`}>{m.nombre}</Link>)}
    </>
  );
  // Explorar: el refuerzo primero y destacado; luego las áreas y los recursos
  const gruposExplorar = [
    ["Refuerzo", (
      <>
        <span className="sub-tit">Por grado</span>
        <div className="sub-grados">{GRADOS.map((g) => <Link key={g.slug} href={`/explorar/refuerzo/${g.slug}`}>{g.corto}</Link>)}</div>
        <span className="sub-tit">Materias</span>
        {MATERIAS.map((m) => <Link key={m.slug} href={`/metodologia/materias/${m.slug}`}>{m.slug === "biologia" ? "Ciencias naturales" : m.nombre}</Link>)}
        <span className="sub-tit">Empieza aquí</span>
        <Link href="/contacto">Diagnóstico gratis</Link>
        <Link href="/explorar#lecciones">Lecciones y práctica</Link>
        <Link href="/planes">Clases con docente</Link>
      </>
    )],
    ["Áreas", <>{AREAS_VISIBLES.map((a) => <Link key={a.slug} href={`/explorar/${a.slug}`}><i style={{ background: a.color }} />{a.nombre}</Link>)}</>],
    ["Recursos", (
      <>
        <Link href="/explorar">Todo en Explorar</Link>
        <Link href="/explorar#herramientas">Herramientas</Link>
        <Link href="/explorar#proximamente">Próximamente</Link>
      </>
    )],
  ] as const;
  const enlaces = (corto: boolean) => MENU.map(([href, nombre]) =>
    href === "/explorar" ? (
      corto ? (
        <details key={href} className="con-sub corto">
          <summary aria-current={href === activa ? "page" : undefined}>{nombre}</summary>
          <div className="sub-panel">
            <Link href="/explorar">Ir a la portada de Explorar</Link>
            {gruposExplorar.map(([titulo, contenido]) => (
              <details key={titulo} className="sub-grupo">
                <summary>{titulo}</summary>
                <div>{contenido}</div>
              </details>
            ))}
          </div>
        </details>
      ) : (
        <div key={href} className="con-sub ancho">
          <Link href={href} aria-current={href === activa ? "page" : undefined} aria-haspopup="true">{nombre} ▾</Link>
          <div className="sub-panel panel-explorar">
            {gruposExplorar.map(([titulo, contenido]) => (
              <div key={titulo} className="sub-columna">
                <strong>{titulo}</strong>
                {contenido}
              </div>
            ))}
          </div>
        </div>
      )
    ) : href === "/metodologia" ? (
      corto ? (
        // En el celular el submenú va plegado y se abre con su propio botón
        <details key={href} className="con-sub corto" open={undefined}>
          <summary aria-current={href === activa ? "page" : undefined}>{nombre}</summary>
          <div className="sub-panel">{submenu}</div>
        </details>
      ) : (
        <div key={href} className="con-sub">
          <Link href={href} aria-current={href === activa ? "page" : undefined} aria-haspopup="true">{nombre} ▾</Link>
          <div className="sub-panel">{submenu}</div>
        </div>
      )
    ) : (
      <Link key={href} href={href} aria-current={href === activa ? "page" : undefined}>{nombre}</Link>
    ));
  return (
    <div className="web-publica">
      <a className="skip" href="#contenido">Saltar al contenido</a>

      <header className="top">
        <div className="wrap top-in">
          <Link className="brand" href="/">
            <Image src="/img/logo.png" width={651} height={160} unoptimized loading="eager" alt="Pequeños Exploradores, inicio" />
          </Link>
          <nav className="menu-ancho" aria-label="Secciones">{enlaces(false)}</nav>
          <div className="top-acciones">
            {/* /inicio manda a la entrada a quien no ha iniciado sesión */}
            <Link className="btn btn-entrar" href="/inicio" prefetch={false}>Entrar</Link>
            <Link className="btn btn-orange btn-inscribir" href="/contacto">Inscríbete</Link>
            {/* En pantallas angostas las secciones van dentro de este botón; no necesita JavaScript */}
            <details className="menu-corto">
              <summary aria-label="Menú de secciones"><span aria-hidden="true" /></summary>
              <nav aria-label="Secciones">{enlaces(true)}</nav>
            </details>
          </div>
        </div>
      </header>

      <main id="contenido">{children}</main>

      <footer className={tema === "azul" ? "pie" : `pie pie-${tema}`} style={pieColor ? { background: pieColor } : undefined}>
        <div className="wrap">
          <div className="pie-grid">
            <div className="pie-marca">
              <p className="pie-nombre">Escuela Pequeños Exploradores</p>
              <p className="pie-desc">Refuerzo uno a uno para primaria y bachillerato.</p>
              <ul className="pie-redes">
                <li><a href={`https://wa.me/${NUMERO_WHATSAPP}`} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.9.9-1 2.2-.4 3.6 1.3 2.7 3.4 4.6 6.2 5.4 1.6.4 2.5-.2 2.9-1 .2-.5.2-1 .1-1.1l-.5-.3Z" /></svg>
                </a></li>
                <li><a href={FACEBOOK} aria-label="Facebook" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12Z" /></svg>
                </a></li>
                <li><a href={`mailto:${CORREO}`} aria-label={`Correo: ${CORREO}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 8L4.4 7H4v1.3l8 6.2 8-6.2V7h-.4L12 13Z" /></svg>
                </a></li>
              </ul>
            </div>
            <nav className="pie-enlaces" aria-label="Conócenos">
              <p className="pie-tit">Explora</p>
              {MENU.map(([href, nombre]) => <Link key={href} href={href}>{nombre}</Link>)}
            </nav>
            <nav className="pie-enlaces pie-legal" aria-label="Información legal">
              <p className="pie-tit">Legal</p>
              <Link href="/terminos">Términos y condiciones</Link>
              <Link href="/privacidad">Privacidad</Link>
              <Link href="/datos-menores">Datos de menores</Link>
              <Link href="/cookies">Cookies</Link>
            </nav>
          </div>
          <p className="pie-firma">
            <span>© {new Date().getFullYear()} Pequeños Exploradores</span>
            <span>Hecho con <span role="img" aria-label="amor">❤️</span> en Colombia</span>
          </p>
        </div>
      </footer>

      <a className="wa-bar" href={urlWhatsApp("Hola, quiero información sobre las clases de refuerzo.")} target="_blank" rel="noopener noreferrer">
        Escribir por WhatsApp
      </a>
    </div>
  );
}
