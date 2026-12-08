import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Exploradores | Plataforma",
  icons: { icon: "/img/icono.png" },
  robots: { index: false, follow: false },
};

export default function Marco({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CO">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Allura&family=Poppins:wght@400;600;700;800&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
