import { notFound } from "next/navigation";
import { HERRAMIENTAS_GRATIS, herramientaPorSlug } from "../../../../../lib/herramientas.ts";
import { SITIO } from "../../../../../lib/sitio.ts";
import { HerramientaGratis } from "../herramientas.tsx";

export function generateStaticParams() {
  return HERRAMIENTAS_GRATIS.map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const h = herramientaPorSlug(slug);
  if (!h) return {};
  return {
    title: `${h.titulo} | Zona Exploradora`,
    description: `${h.subtitulo}. Herramienta gratuita de estudio sin registro.`,
    alternates: { canonical: `/aprende/herramientas/${h.slug}` },
    robots: { index: !!SITIO, follow: !!SITIO },
  };
}

export default async function PaginaHerramienta({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const h = herramientaPorSlug(slug);
  if (!h) notFound();
  return <HerramientaGratis slug={h.slug} />;
}
