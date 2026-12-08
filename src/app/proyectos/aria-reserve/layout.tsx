
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aria Reserve Miami | Residencias de Lujo en Edgewater",
  description:
    "Conoce Aria Reserve Miami, un desarrollo residencial de dos torres frente a la Bahía de Biscayne, en Edgewater. Explora sus residencias y amenidades y solicita información con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/aria-reserve",
  },
  openGraph: {
    title: "Aria Reserve Miami | Residencias en Edgewater",
    description:
      "Descubre Aria Reserve, sus residencias y amenidades frente a la Bahía de Biscayne, en Edgewater, Miami.",
    url: "https://yadiraportuondo.com/proyectos/aria-reserve",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/aria-reserve/fachada.jpg",
        alt: "Fachada de Aria Reserve, desarrollo residencial en Edgewater, Miami",
      },
    ],
  },
};

export default function AriaReserveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
