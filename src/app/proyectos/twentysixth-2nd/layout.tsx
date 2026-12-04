
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TwentySixth & 2nd Wynwood | Residencias en Miami | Yadira Portuondo",
  description:
    "Descubre TwentySixth & 2nd Wynwood Residences, un desarrollo residencial boutique de 233 residencias en Wynwood, Miami. Conoce sus espacios, amenidades y propuesta de bienestar con la asesoría de Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/twentysixth-2nd",
  },
  openGraph: {
    title: "TwentySixth & 2nd Wynwood Residences | Yadira Portuondo",
    description:
      "Conoce TwentySixth & 2nd, sus residencias, amenidades y ubicación en el distrito artístico de Wynwood, Miami.",
    url: "https://yadiraportuondo.com/proyectos/twentysixth-2nd",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/twentysixth-2nd/fachada.webp",
        alt: "TwentySixth & 2nd Wynwood Residences en Miami",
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
