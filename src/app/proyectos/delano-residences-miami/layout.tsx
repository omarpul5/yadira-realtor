
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delano Residences Miami | Residencias de Lujo en Downtown",
  description:
    "Descubre Delano Residences & Hotel Miami, un desarrollo de 90 pisos en Downtown Miami que integra residencias, hospitalidad, gastronomía y amenidades de bienestar. Conoce el proyecto con Yadira Portuondo.",
  alternates: {
    canonical: "https://yadiraportuondo.com/proyectos/delano-residences-miami",
  },
  openGraph: {
    title: "Delano Residences & Hotel Miami | Downtown Miami",
    description:
      "Explora Delano Residences & Hotel Miami, su propuesta residencial, hospitalidad y amenidades en el centro de Miami.",
    url: "https://yadiraportuondo.com/proyectos/delano-residences-miami",
    siteName: "Yadira Portuondo",
    type: "website",
    images: [
      {
        url: "https://yadiraportuondo.com/proyectos/delano-residences-miami/fachada.jpg",
        alt: "Fachada de Delano Residences & Hotel Miami",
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
