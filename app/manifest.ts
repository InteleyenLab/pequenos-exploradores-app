import type { MetadataRoute } from "next";

// Para que se pueda poner en la pantalla de inicio del celular y abra como una aplicación.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pequeños Exploradores",
    short_name: "Exploradores",
    start_url: "/inicio",
    display: "standalone",
    lang: "es-CO",
    background_color: "#f1f8f9",
    theme_color: "#26348b",
    icons: [{ src: "/img/icono.png", sizes: "256x256", type: "image/png" }],
  };
}
