import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frida Kahlo Wynwood Residences Miami | Yadira Portuondo",
  description:
    "Descubre Frida Kahlo Wynwood Residences, un desarrollo residencial en el distrito artístico de Wynwood, Miami, con residencias amuebladas, amenidades de bienestar y arquitectura inspirada en el arte. Solicita información con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/frida-kahlo",
  },
  openGraph: {
    title: "Frida Kahlo Wynwood Residences | Yadira Portuondo",
    description:
      "Conoce Frida Kahlo Wynwood Residences, sus residencias, amenidades y ubicación en el corazón de Wynwood, Miami.",
    url: "https://yadiraportuondo.com/proyectos/frida-kahlo",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/frida-kahlo/fachada.webp",
        alt: "Frida Kahlo Wynwood Residences en Miami",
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