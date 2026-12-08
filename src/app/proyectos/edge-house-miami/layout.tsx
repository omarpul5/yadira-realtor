
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edge House Miami | Residencias en Edgewater",
  description:
    "Descubre Edge House Miami, un desarrollo residencial de 57 pisos en Edgewater, con residencias amobladas, piscinas estilo resort y amenidades de bienestar. Conoce el proyecto y solicita asesoría con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/edge-house-miami",
  },
  openGraph: {
    title: "Edge House Miami | Residencias en Edgewater",
    description:
      "Explora Edge House Miami, sus residencias, piscinas y amenidades en Edgewater, cerca de la Bahía de Biscayne.",
    url: "https://yadiraportuondo.com/proyectos/edge-house-miami",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/edge-house-miami/fachada.jpg",
        alt: "Fachada de Edge House Miami en Edgewater",
      },
    ],
  },
};

export default function EdgeHouseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
