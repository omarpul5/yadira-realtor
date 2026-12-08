
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NEXO Residences | Proyecto Residencial en North Miami Beach",
  description:
    "Conoce NEXO Residences en North Miami Beach, Florida. Descubre sus residencias amuebladas, piscina estilo resort, rooftop y espacios de bienestar. Solicita asesoría con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/nexo-residences",
  },
  openGraph: {
    title: "NEXO Residences | Residencias en North Miami Beach",
    description:
      "Explora NEXO Residences, sus residencias amuebladas, amenidades y ubicación en North Miami Beach, Florida.",
    url: "https://yadiraportuondo.com/proyectos/nexo-residences",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/nexo-residences/fachada.webp",
        alt: "Fachada de NEXO Residences en North Miami Beach, Florida",
      },
    ],
  },
};

export default function NexoResidencesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
