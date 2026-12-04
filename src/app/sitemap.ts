
import type { MetadataRoute } from "next";

const baseUrl = "https://yadiraportuondo.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/guia-comprador",
    "/guia-vendedores",
    "/politica-de-privacidad",
    "/proyectos/72-park",
    "/proyectos/aria-reserve",
    "/proyectos/natiivo-fort-lauderdale",
    "/proyectos/nexo-residences",
    "/proyectos/okan-tower",
    "/proyectos/frida-kahlo",
    "/proyectos/twentysixth-2nd",
    "/proyectos/edge-house-miami",
    "/proyectos/delano-residences-miami",
  ];

  return pages.map((page) => ({
    url: `${baseUrl}${page}`,
    lastModified: new Date(),
    changeFrequency: page === "" ? "weekly" : "monthly",
    priority: page === "" ? 1 : page.startsWith("/proyectos/") ? 0.8 : 0.7,
  }));
}
