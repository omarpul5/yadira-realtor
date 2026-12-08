
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Okan Tower Miami | Residencias y Condo-Hotel en Downtown",
  description:
    "Descubre Okan Tower Miami, un desarrollo de 70 pisos en Downtown Miami que integra residencias, concepto condo-hotel y amenidades. Conoce el proyecto y solicita asesoría con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/okan-tower",
  },
  openGraph: {
    title: "Okan Tower Miami | Residencias en Downtown Miami",
    description:
      "Explora Okan Tower, su arquitectura inspirada en un tulipán, propuesta residencial y concepto condo-hotel en Downtown Miami.",
    url: "https://yadiraportuondo.com/proyectos/okan-tower",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/okan-tower/fachada.jpg",
        alt: "Fachada de Okan Tower en Downtown Miami",
      },
    ],
  },
};

export default function OkanTowerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
