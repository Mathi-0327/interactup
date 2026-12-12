import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { ExperienceProvider } from "@/components/providers/ExperienceProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { GlassNavbar } from "@/components/layout/GlassNavbar";
import { Footer } from "@/components/layout/Footer";
import { CinematicIntro } from "@/components/layout/CinematicIntro";
import { PageTransition3D } from "@/components/layout/PageTransition3D";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { GlobalCinematicWorld } from "@/components/three/GlobalCinematicWorld";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "InteractUp Nexus — Public Speaking, Leadership & Execution Platform",
    template: "%s | InteractUp Nexus",
  },
  description:
    "A free global and pan-India ecosystem connecting 6,000+ students, 45+ campuses, and industry partners through speaking practice, live projects, and university immersion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#d95d39]/25 selection:text-[#1c1917]">
        <ExperienceProvider>
          <AuthProvider>
            <SmoothScrollProvider>
              <CinematicIntro />
              <div className="aurora-backdrop" aria-hidden="true" />
              <GlobalCinematicWorld />
              <GlassNavbar />
              <main id="main-content" className="relative z-10 min-h-screen pt-24">
                <PageTransition3D>{children}</PageTransition3D>
              </main>
              <Footer />
            </SmoothScrollProvider>
          </AuthProvider>
        </ExperienceProvider>
      </body>
    </html>
  );
}
