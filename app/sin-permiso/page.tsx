import Link from "next/link";

export default function SinPermiso() {
  return (
    <main className="entrada">
      <section className="tarjeta">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <h1>No tienes permiso</h1>
        <p>Tu cuenta no puede ver esta pantalla.</p>
        <Link className="btn naranja" href="/inicio">Volver al inicio</Link>
      </section>
    </main>
  );
}
