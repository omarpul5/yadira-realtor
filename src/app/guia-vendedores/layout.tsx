
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guía para Vender Propiedades en Miami | Yadira Portuondo",
  description:
    "Descarga la guía gratuita para vender propiedades en Miami y South Florida. Aprende a preparar, posicionar y comercializar tu inmueble para atraer compradores y conseguir una buena negociación.",
  alternates: {
    canonical: "https://yadiraportuondo.com/guia-vendedores",
  },
  openGraph: {
    title: "Guía para Vender Propiedades en Miami | Yadira Portuondo",
    description:
      "Descubre cómo preparar y vender tu propiedad en Miami con una estrategia inmobiliaria adecuada.",
    url: "https://yadiraportuondo.com/guia-vendedores",
    siteName: "Yadira Portuondo",
    type: "website",
  },
};

export default function GuiaVendedoresLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
