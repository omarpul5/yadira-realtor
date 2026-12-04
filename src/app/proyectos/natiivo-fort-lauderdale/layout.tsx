
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Natiivo Fort Lauderdale | Proyecto Residencial | Yadira Portuondo",
  description:
    "Conoce Natiivo Fort Lauderdale, un concepto residencial que integra diseño contemporáneo, hospitalidad y espacios de bienestar en Downtown Fort Lauderdale. Solicita información con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/natiivo-fort-lauderdale",
  },
  openGraph: {
    title: "Natiivo Fort Lauderdale | Yadira Portuondo",
    description:
      "Descubre Natiivo Fort Lauderdale, su propuesta residencial, amenidades y ubicación en el centro de Fort Lauderdale.",
    url: "https://yadiraportuondo.com/proyectos/natiivo-fort-lauderdale",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/natiivo-fort-lauderdale/fachada.jpg",
        alt: "Natiivo Fort Lauderdale",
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
