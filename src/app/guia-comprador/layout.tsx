
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guía para Comprar Propiedad en Miami | Yadira Portuondo",
  description:
    "Descarga la guía gratuita para comprar propiedades en Miami y South Florida. Conoce el proceso de compra, evita errores y toma decisiones inmobiliarias informadas con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/guia-comprador",
  },
  openGraph: {
    title: "Guía para Comprar Propiedad en Miami | Yadira Portuondo",
    description:
      "Conoce el proceso para comprar una propiedad en Miami y toma decisiones inmobiliarias informadas.",
    url: "https://yadiraportuondo.com/guia-comprador",
    siteName: "Yadira Portuondo",
    type: "website",
  },
};

export default function GuiaCompradorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
