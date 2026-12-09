import { notFound } from "next/navigation";
import { LECCIONES_GRATIS, leccionPorSlug } from "../../../../../lib/aprende.ts";
import { SITIO } from "../../../../../lib/sitio.ts";
import { LeccionGratis } from "../../lecciones.tsx";

export function generateStaticParams() {
  return LECCIONES_GRATIS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const leccion = leccionPorSlug(slug);
  if (!leccion) return {};
  return {
    title: `${leccion.titulo} | Explorar`,
    description: `${leccion.subtitulo}. Lección interactiva gratuita sin registro.`,
    alternates: { canonical: `/explorar/lecciones/${leccion.slug}` },
    robots: { index: !!SITIO, follow: !!SITIO },
  };
}

export default async function PaginaLeccion({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const leccion = leccionPorSlug(slug);
  if (!leccion) notFound();
  return <LeccionGratis slug={leccion.slug} />;
}
