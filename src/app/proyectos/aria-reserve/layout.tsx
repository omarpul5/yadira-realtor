
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aria Reserve Miami | Residencias de Lujo en Edgewater | Yadira Portuondo",
  description:
    "Descubre Aria Reserve Miami, un desarrollo residencial de dos torres frente a la Bahía de Biscayne, en Edgewater. Conoce sus residencias, amenidades y ubicación con la asesoría de Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/aria-reserve",
  },
  openGraph: {
    title: "Aria Reserve Miami | Yadira Portuondo",
    description:
      "Conoce Aria Reserve, sus residencias, amenidades y ubicación frente a la Bahía de Biscayne, en Edgewater, Miami.",
    url: "https://yadiraportuondo.com/proyectos/aria-reserve",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/aria-reserve/fachada.jpg",
        alt: "Aria Reserve Miami",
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
