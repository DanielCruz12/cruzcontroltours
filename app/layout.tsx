import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import AiPlannerModal from "@/components/AiPlannerModal";
import CartHydrator from "@/components/CartHydrator";
import CartToast from "@/components/CartToast";
import CookieBanner from "@/components/CookieBanner";
import Providers from "@/components/Providers";
import QuoteSheet from "@/components/QuoteSheet";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import SmoothScroll from "@/components/SmoothScroll";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

// Fuente base de todo el sitio: Syncopate (archivos locales en
// public/fonts). Hanken queda como respaldo para glifos no cubiertos.
const syncopate = localFont({
  src: [
    {
      path: "../public/fonts/Anton,Syncopate/Syncopate/Syncopate-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Anton,Syncopate/Syncopate/Syncopate-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-syncopate",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1701815843414-50779f1c3b78?q=80&w=1200&auto=format&fit=crop";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  alternates: { canonical: "/" },
  title: "Cruz Control Tours — Los mejores tours en El Salvador",
  description:
    "Aventuras únicas, paisajes increíbles y experiencias que se quedan para siempre. Descubre los mejores tours en El Salvador con guías locales expertos.",
  keywords: [
    "tours El Salvador",
    "turismo El Salvador",
    "Ruta de las Flores",
    "Lago de Coatepeque",
    "volcán de Santa Ana",
    "surf El Tunco",
    "Cruz Control Tours",
  ],
  openGraph: {
    title: "Cruz Control Tours — Los mejores tours en El Salvador",
    description:
      "Aventuras únicas, paisajes increíbles y experiencias que se quedan para siempre.",
    type: "website",
    locale: "es_SV",
    siteName: "Cruz Control Tours",
    images: [
      {
        url: HERO_IMAGE,
        width: 1200,
        height: 630,
        alt: "Volcán de Santa Ana, El Salvador",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${syncopate.variable} ${hanken.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <SmoothScroll />
        <Providers>
          <CartHydrator />
          {children}
          <CartToast />
          <QuoteSheet />
          <AiPlannerModal />
          <ScrollToTop />
        </Providers>
        <WhatsAppFloat />
        <CookieBanner />
      </body>
    </html>
  );
}
