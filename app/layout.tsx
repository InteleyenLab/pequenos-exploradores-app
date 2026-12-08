import type { ReactNode } from "react";
import { Allura, Poppins } from "next/font/google";
import { direccionBase } from "../lib/sitio.ts";
import "./globals.css";

// Las letras se descargan al compilar y se sirven desde el propio sitio
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--f-poppins" });
const allura = Allura({ subsets: ["latin"], weight: "400", variable: "--f-allura", preload: false });

export const metadata = {
  metadataBase: new URL(direccionBase()),
  title: "Exploradores | Plataforma",
  icons: { icon: "/img/icono.png" },
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#26348b", viewportFit: "cover" as const };

export default function Marco({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CO" className={`${poppins.variable} ${allura.variable}`}>
      <body>{children}</body>
    </html>
  );
}
