import type { Metadata, Viewport } from "next";
import { Space_Grotesk, IBM_Plex_Mono, Fredoka } from "next/font/google";
import AppNav from "@/components/AppNav";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const fredoka = Fredoka({
  variable: "--font-brand-src",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Juju's Sound",
  applicationName: "Juju's Sound",
  description:
    "Captura melodías como MIDI, explora las escalas del mundo y construye acordes, directo desde el navegador.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Juju's Sound",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0a10",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} ${fredoka.variable}`}>
      <body>
        <ServiceWorkerRegister />
        <AppNav />
        {children}
      </body>
    </html>
  );
}
