import type { Metadata } from "next";
import { Caveat, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-handwriting",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Buzón Navideño",
  description:
    "Escribe tu carta a Santa Claus y recibe una postal mágica desde el Polo Norte.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${plusJakarta.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen bg-[#fbf6ee] text-[#2a1e17] antialiased selection:bg-[#9b2226] selection:text-white">
        {children}
      </body>
    </html>
  );
}
