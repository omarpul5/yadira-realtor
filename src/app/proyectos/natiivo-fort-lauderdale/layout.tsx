
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Natiivo Fort Lauderdale | Residencias en Downtown",
  description:
    "Descubre Natiivo Fort Lauderdale, un desarrollo que combina residencias, hospitalidad y espacios de bienestar en Downtown Fort Lauderdale. Conoce el proyecto y solicita información con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/natiivo-fort-lauderdale",
  },
  openGraph: {
    title: "Natiivo Fort Lauderdale | Proyecto Residencial",
    description:
      "Explora Natiivo Fort Lauderdale, su propuesta residencial, amenidades y ubicación en Downtown Fort Lauderdale.",
    url: "https://yadiraportuondo.com/proyectos/natiivo-fort-lauderdale",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/natiivo-fort-lauderdale/fachada.jpg",
        alt: "Fachada de Natiivo Fort Lauderdale",
      },
    ],
  },
};

export default function NatiivoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
