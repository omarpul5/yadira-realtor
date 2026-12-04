import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Okan Tower Miami | Residencias en Downtown Miami | Yadira Portuondo",
  description:
    "Descubre Okan Tower Miami, un desarrollo de arquitectura icónica en Downtown Miami que integra residencias, concepto condo-hotel y amenidades premium. Solicita información con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/okan-tower",
  },
  openGraph: {
    title: "Okan Tower Miami | Yadira Portuondo",
    description:
      "Conoce Okan Tower, su arquitectura inspirada en un tulipán, propuesta residencial y ubicación en Downtown Miami.",
    url: "https://yadiraportuondo.com/proyectos/okan-tower",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/okan-tower/fachada.jpg",
        alt: "Okan Tower en Downtown Miami",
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