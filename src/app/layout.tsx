import type { Metadata } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";

const pixel = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pixel",
});

const hud = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hud",
});

export const metadata: Metadata = {
  title: "Nivel 0",
  description: "Hoja de personaje de Nivel 0.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${pixel.variable} ${hud.variable}`}>{children}</body>
    </html>
  );
}
