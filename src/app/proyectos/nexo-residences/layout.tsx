import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NEXO Residences North Miami Beach | Yadira Portuondo",
  description:
    "Descubre NEXO Residences en North Miami Beach, un desarrollo residencial con residencias amuebladas, piscina estilo resort, rooftop y espacios de bienestar. Solicita información con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/nexo-residences",
  },
  openGraph: {
    title: "NEXO Residences North Miami Beach | Yadira Portuondo",
    description:
      "Conoce NEXO Residences, sus residencias, amenidades y ubicación en North Miami Beach, Florida.",
    url: "https://yadiraportuondo.com/proyectos/nexo-residences",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/nexo-residences/fachada.webp",
        alt: "NEXO Residences en North Miami Beach",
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