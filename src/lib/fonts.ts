import {
  IBM_Plex_Mono as FontMono,
  Outfit as FontOutfit,
  Space_Grotesk as FontSpaceGrotesk,
  Syne as FontSyne,
} from "next/font/google";
import localFont from "next/font/local";

// Self-hosted: Google can serve variable fonts from a URL with several query
// params, which Turbopack's next/font loader fails to parse.

/** Reading text: Literata. */
export const fontSans = localFont({
  src: "../assets/fonts/Literata-Variable.woff2",
  weight: "200 900",
  display: "swap",
  variable: "--font-sans",
  preload: true,
});

/** Headings (`font-serif`): Fraunces, its soft and wonky cut. */
export const fontSerif = localFont({
  src: "../assets/fonts/Fraunces-Variable.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-serif",
  preload: true,
});

export const fontSyne = FontSyne({
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-syne",
  preload: false,
});

export const fontOutfit = FontOutfit({
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-outfit",
  preload: false,
});

export const fontMono = FontMono({
  weight: ["400", "500", "600"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-mono",
  preload: false,
});

export const fontSpaceGrotesk = FontSpaceGrotesk({
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  preload: false,
});
