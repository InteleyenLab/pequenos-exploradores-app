import { SITIO } from "../../../lib/sitio.ts";
import { Marco } from "../marco.tsx";
import { FormularioContacto } from "./formulario.tsx";

export const metadata = {
  title: "Contacto | Pequeños Exploradores",
  description: "Cuéntanos qué necesita tu hijo o hija y la dirección de la escuela te responde.",
  alternates: { canonical: "/contacto" },
  robots: { index: !!SITIO, follow: !!SITIO },
};

const PUNTOS = [
  ["Respuesta personal", "La dirección lee cada mensaje y te responde por el celular o el correo que dejes."],
  ["Sin compromiso", "Te contamos cómo trabajamos y qué plan le conviene a tu hijo o hija."],
  ["Tus datos, protegidos", "Solo la dirección ve tu mensaje. No lo compartimos con nadie."],
];

export default function Contacto() {
  return (
    <Marco activa="/contacto">
      <section className="grad portadilla portada-oscura">
        <div className="wrap">
          <h1>Contacto</h1>
          <p className="bajada">Cuéntanos qué necesita y te respondemos.</p>
        </div>
      </section>

      <section className="contact">
        <div className="wrap contacto-grid">
          <aside className="contacto-info">
            <h2>Hablemos</h2>
            <p>Escríbenos y armamos juntos el mejor camino de aprendizaje.</p>
            <ul>
              {PUNTOS.map(([titulo, texto]) => (
                <li key={titulo}><span aria-hidden="true">✓</span><div><strong>{titulo}</strong><p>{texto}</p></div></li>
              ))}
            </ul>
            <p className="otras-vias">
              ¿Prefieres otro medio?<br />
              WhatsApp: <a href="https://wa.me/573007856514">+57 300 785 6514</a><br />
              Correo: <a href="mailto:info.pexploradores@gmail.com">info.pexploradores@gmail.com</a>
            </p>
          </aside>
          <FormularioContacto />
        </div>
      </section>
    </Marco>
  );
}
