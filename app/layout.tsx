import type { ReactNode } from "react";
import { Playfair_Display, Poppins } from "next/font/google";
import { direccionBase } from "../lib/sitio.ts";
import "./globals.css";

// Las letras se descargan al compilar y se sirven desde el propio sitio
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--f-poppins" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["600", "700"], variable: "--f-playfair" });

export const metadata = {
  metadataBase: new URL(direccionBase()),
  title: "Exploradores | Plataforma",
  icons: { icon: "/img/icono.png" },
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#26348b", viewportFit: "cover" as const };

export default function Marco({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CO" className={`${poppins.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
