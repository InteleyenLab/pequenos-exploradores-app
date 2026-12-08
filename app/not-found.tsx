import Link from "next/link";

export default function NoEncontrada() {
  return (
    <main className="entrada">
      <section className="tarjeta">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <h1>Esta página no existe</h1>
        <p>Revisa la dirección o vuelve al inicio de la plataforma.</p>
        <Link className="btn naranja" href="/inicio">Volver al inicio</Link>
      </section>
    </main>
  );
}
