
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TwentySixth & 2nd Wynwood | Residencias Boutique en Miami",
  description:
    "Conoce TwentySixth & 2nd Wynwood Residences, un desarrollo boutique de 233 residencias en Wynwood, Miami. Descubre sus espacios, amenidades y propuesta de bienestar con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/twentysixth-2nd",
  },
  openGraph: {
    title: "TwentySixth & 2nd Wynwood | Residencias en Miami",
    description:
      "Explora TwentySixth & 2nd, un proyecto residencial boutique con 233 residencias, espacios sociales y amenidades en Wynwood, Miami.",
    url: "https://yadiraportuondo.com/proyectos/twentysixth-2nd",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/twentysixth-2nd/fachada.webp",
        alt: "Fachada de TwentySixth & 2nd Wynwood Residences en Miami",
      },
    ],
  },
};

export default function TwentySixthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
