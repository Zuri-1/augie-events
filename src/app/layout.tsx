import type { Metadata, Viewport } from "next";
import { Archivo, Chakra_Petch } from "next/font/google";
import "./globals.css";

// Archivo is variable (all weights). Chakra Petch isn't, so list the ones used.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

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
  themeColor: "#002f6c",
};

// The sidebar and tab bar live in the (tabs) and (focus) layouts, so the
// sign-in screen can be full-bleed.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${chakra.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
