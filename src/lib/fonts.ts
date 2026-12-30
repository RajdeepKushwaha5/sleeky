import localFont from "next/font/local";

// Bundled rather than fetched from Google, whose replies can break a build.
export const fontSans = localFont({
  src: "../assets/fonts/Inter-Variable.woff2",
  weight: "400 600",
  display: "swap",
  variable: "--font-sans",
  preload: true,
});

export const fontSyne = localFont({
  src: "../assets/fonts/Syne-Variable.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-syne",
  preload: false,
});

export const fontOutfit = localFont({
  src: "../assets/fonts/Outfit-Variable.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-outfit",
  preload: false,
});

export const fontSerif = localFont({
  src: [
    {
      path: "../assets/fonts/PlayfairDisplay-Variable.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../assets/fonts/PlayfairDisplay-Variable-Italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-serif",
  adjustFontFallback: "Times New Roman",
  preload: false,
});

export const fontMono = localFont({
  src: [
    { path: "../assets/fonts/IBMPlexMono-400.woff2", weight: "400" },
    { path: "../assets/fonts/IBMPlexMono-500.woff2", weight: "500" },
    { path: "../assets/fonts/IBMPlexMono-600.woff2", weight: "600" },
  ],
  display: "swap",
  variable: "--font-mono",
  preload: false,
});

export const fontSpaceGrotesk = localFont({
  src: "../assets/fonts/SpaceGrotesk-Variable.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-space-grotesk",
  preload: false,
});
