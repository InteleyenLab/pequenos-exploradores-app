import { SITIO } from "../../../lib/sitio.ts";
import { Marco } from "../marco.tsx";
import { FormularioContacto } from "./formulario.tsx";

export const metadata = {
  title: "Contacto | Pequeños Exploradores",
  description: "Cuéntanos qué necesita tu hijo o hija y te respondemos por WhatsApp o correo.",
  alternates: { canonical: "/contacto" },
  robots: { index: !!SITIO, follow: !!SITIO },
};

export default function Contacto() {
  return (
    <Marco activa="/contacto">
      <section className="grad portadilla">
        <div className="wrap">
          <h1>Contacto</h1>
          <p className="bajada">Cuéntanos qué necesita y te respondemos.</p>
        </div>
      </section>

      <section className="contact">
        <div className="wrap">
          <FormularioContacto />
          <p className="otras-vias">
            WhatsApp: <a href="https://wa.me/573007856514">+57 300 785 6514</a>
            <br />
            Correo: <a href="mailto:info.pexploradores@gmail.com">info.pexploradores@gmail.com</a>
          </p>
        </div>
      </section>
    </Marco>
  );
}
