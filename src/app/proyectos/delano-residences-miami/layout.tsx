
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delano Residences & Hotel Miami | Lujo en Downtown | Yadira Portuondo",
  description:
    "Descubre Delano Residences & Hotel Miami, un desarrollo de 90 pisos en Downtown Miami que integra residencias de lujo, hospitalidad, gastronomía y amenidades de bienestar. Solicita información con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/delano-residences-miami",
  },
  openGraph: {
    title: "Delano Residences & Hotel Miami | Yadira Portuondo",
    description:
      "Conoce Delano Miami, sus residencias, propuesta de hospitalidad, amenidades y ubicación en Downtown Miami.",
    url: "https://yadiraportuondo.com/proyectos/delano-residences-miami",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/delano-residences-miami/fachada.jpg",
        alt: "Delano Residences & Hotel Miami",
      },
    ],
  },
};

export default function DelanoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
