import type { Metadata, Viewport } from "next";
import { Archivo, Chakra_Petch } from "next/font/google";
import "./globals.css";

// Body text font. Archivo is a variable font, so every weight is included.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

// Headline font. Chakra Petch isn't variable, so we list the weights we use.
const chakra = Chakra_Petch({
  variable: "--font-chakra",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Augie Events",
  description: "Every Augustana club and IM event in one feed.",
};

// "cover" lets the phone tab bar sit above the iPhone home indicator correctly.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#14171c",
};

// The app frame (sidebar / tab bar) lives in the (tabs) and (focus) layouts,
// so the Welcome screen can be full-bleed without it.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${chakra.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
