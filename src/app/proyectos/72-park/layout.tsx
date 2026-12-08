
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "72 Park Miami Beach | Residencias en North Beach",
  description:
    "Descubre 72 Park, un desarrollo residencial en North Beach, Miami Beach. Conoce sus residencias contemporáneas, piscina estilo resort y amenidades. Recibe asesoría de Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/72-park",
  },
  openGraph: {
    title: "72 Park Miami Beach | Residencias en North Beach",
    description:
      "Conoce 72 Park en Miami Beach: residencias contemporáneas, piscina estilo resort y amenidades en North Beach. Solicita información.",
    url: "https://yadiraportuondo.com/proyectos/72-park",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/72-park/fachada.jpg",
        alt: "Fachada del desarrollo residencial 72 Park en Miami Beach",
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
