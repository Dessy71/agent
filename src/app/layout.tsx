import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Archivo, Bebas_Neue, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archivo",
  display: "swap",
});

const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Accra Desk — Autonomous Job Dispatch",
  description:
    "Upload your CV, set your brief, and let the desk source, vet and apply to roles across Ghana and remote — with a due-today action queue and a cold-email studio.",
};

export const viewport: Viewport = {
  themeColor: "#ede7da",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${bebas.variable} ${mono.variable}`}
    >
      <body className="bg-paper text-ink antialiased">{children}</body>
    </html>
  );
}
