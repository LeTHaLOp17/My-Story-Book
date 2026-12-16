import type { Metadata } from "next";
import {
  Bangers,
  Caveat,
  Cinzel,
  Cormorant_Garamond,
  DM_Sans,
  JetBrains_Mono,
  Lora,
  Playfair_Display,
  Rajdhani,
  Space_Grotesk,
  Special_Elite,
} from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-cinzel",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const bangers = Bangers({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bangers",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-lora",
});

const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-typewriter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-grotesk",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-rajdhani",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-caveat",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Midnight at Meridian (Working Title) — Illustrated Interactive Detective Thriller & Writing Workbook",
  description:
    "An illustrated interactive detective, heist & espionage thriller in clear English, with clickable forensic plates, interactive cipher wheel, and handwriting workbook.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={[
        cinzel.variable,
        cormorant.variable,
        bangers.variable,
        playfair.variable,
        lora.variable,
        specialElite.variable,
        spaceGrotesk.variable,
        dmSans.variable,
        rajdhani.variable,
        caveat.variable,
        jetbrainsMono.variable,
      ].join(" ")}
    >
      <body className="antialiased selection:bg-purple-600/40 selection:text-purple-100">
        {children}
      </body>
    </html>
  );
}
