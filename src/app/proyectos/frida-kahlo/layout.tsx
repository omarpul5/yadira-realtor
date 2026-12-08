
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frida Kahlo Wynwood Residences | Apartamentos en Miami",
  description:
    "Descubre Frida Kahlo Wynwood Residences, un desarrollo residencial en Wynwood, Miami, con residencias amuebladas, amenidades de bienestar y arquitectura inspirada en el arte. Solicita asesoría con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/frida-kahlo",
  },
  openGraph: {
    title: "Frida Kahlo Wynwood Residences | Wynwood Miami",
    description:
      "Explora este desarrollo residencial en Wynwood: residencias amuebladas, amenidades de bienestar y una propuesta arquitectónica inspirada en el arte.",
    url: "https://yadiraportuondo.com/proyectos/frida-kahlo",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/frida-kahlo/fachada.webp",
        alt: "Fachada de Frida Kahlo Wynwood Residences en Miami",
      },
    ],
  },
};

export default function FridaKahloLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
