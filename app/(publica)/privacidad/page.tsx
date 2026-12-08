import Link from "next/link";
import { AUTORIZACION } from "../../../lib/reglas.ts";
import { SITIO } from "../../../lib/sitio.ts";
import "../publica.css";

// Mientras el texto sea borrador se muestra el aviso y no se indexa. Ver T6.1.
const borrador = AUTORIZACION.version.startsWith("borrador");

export const metadata = {
  title: "Política de privacidad | Pequeños Exploradores",
  description: "Qué datos guarda la Escuela Pequeños Exploradores, para qué y cómo pedir que se borren.",
  alternates: { canonical: "/privacidad" },
  robots: { index: !!SITIO && !borrador, follow: !!SITIO },
};

export default function Privacidad() {
  return (
    <div className="web-publica">
      <main className="legal wrap">
        <p><Link href="/">← Volver al inicio</Link></p>
        <h1>Política de privacidad</h1>
        {borrador && <p className="borrador">Borrador: falta la revisión de un abogado.</p>}

        <h2>Quién responde por los datos</h2>
        <p>
          Escuela Pequeños Exploradores, en Colombia. Escríbenos a{" "}
          <a href="mailto:info.pexploradores@gmail.com">info.pexploradores@gmail.com</a> o al WhatsApp{" "}
          <a href="https://wa.me/573007856514">+57 300 785 6514</a>.
        </p>

        <h2>Qué guardamos</h2>
        <ul>
          <li>Del estudiante: apodo, grado, plan, respuestas del diagnóstico y de las prácticas, y su avance.</li>
          <li>De las clases: fecha, tema, asistencia, notas de la docente y mensajes para la familia. Si una clase se cancela por salud, solo se marca el motivo, sin detalles.</li>
          <li>Del acudiente: nombre, usuario, la autorización que dio y los meses pagados.</li>
          <li>De la conexión: dirección IP y tipo de navegador, para proteger las cuentas.</li>
        </ul>
        <p>No pedimos documentos de identidad, fotos ni datos de tarjetas. Los pagos se acuerdan por WhatsApp y no pasan por esta plataforma.</p>
        <p>El formulario de contacto abre WhatsApp o tu correo con el mensaje; esta página no lo guarda.</p>

        <h2>Para qué los usamos</h2>
        <p>Para planear y dar el refuerzo, mostrar el avance a la familia y llevar la cuenta de las clases y mensualidades. No vendemos los datos ni hacemos publicidad con ellos.</p>

        <h2>Niñas, niños y adolescentes</h2>
        <p>Solo guardamos sus datos si su acudiente lo autoriza, después de explicarle para qué es. La autorización se puede retirar en cualquier momento desde la plataforma, y entonces se detienen las prácticas y las clases.</p>

        <h2>Dónde se guardan</h2>
        <p>En servidores de proveedores de alojamiento; la base de datos está en Estados Unidos. Las claves se guardan cifradas y cada persona ve solo lo que le corresponde.</p>

        <h2>Inteligencia artificial</h2>
        <p>
          Si el estudiante pide ayuda mientras resuelve o toca «Explícamelo de otra forma», enviamos a DeepSeek, un proveedor de China, solo el ejercicio de
          matemáticas, la respuesta numérica que dio, el grado y nombres de temas. No enviamos su nombre, usuario ni ningún dato
          que lo identifique. La IA no califica ni decide la ruta de aprendizaje.
        </p>

        <h2>Cookies</h2>
        <p>Usamos únicamente las necesarias para mantener tu sesión abierta. No hay cookies de publicidad ni de medición.</p>

        <h2>Tus derechos</h2>
        <p>
          Según la Ley 1581 de 2012 puedes conocer, actualizar y corregir los datos, pedir prueba de la autorización, saber cómo se han
          usado, retirar la autorización y pedir que se borren. Escríbenos y te respondemos. También puedes presentar una queja ante la
          Superintendencia de Industria y Comercio.
        </p>
        <p>Guardamos los datos mientras el estudiante esté inscrito o hasta que pidas borrarlos. Al borrarlos queda solo una constancia interna de que se hizo, sin nombres.</p>
      </main>
    </div>
  );
}
