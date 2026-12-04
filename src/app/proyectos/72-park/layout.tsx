
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "72 Park Miami Beach | Residencias en North Beach | Yadira Portuondo",
  description:
    "Conoce 72 Park Miami Beach, un desarrollo residencial en North Beach con piscina estilo resort, amenidades y residencias de diseño contemporáneo. Solicita información con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/72-park",
  },
  openGraph: {
    title: "72 Park Miami Beach | Yadira Portuondo",
    description:
      "Descubre las residencias, amenidades y ubicación de 72 Park en Miami Beach.",
    url: "https://yadiraportuondo.com/proyectos/72-park",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/72-park/fachada.jpg",
        alt: "72 Park Miami Beach",
      },
    ],
  },
};

export default function Park72Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
