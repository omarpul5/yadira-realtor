
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import PropertyDetailClient from "./PropertyDetailClient";

type PropertySeoData = {
  title: string;
  description: string | null;
  operation: "sale" | "rent";
  property_type: string;
  city: string;
  state: string;
  main_image: string | null;
  images: string[] | null;
  seo_title: string | null;
  seo_description: string | null;
};

const SITE_URL = "https://yadiraportuondo.com";
const SUPABASE_URL = "https://jbammzbxqtgcqigmumbr.supabase.co";

async function getPropertyForSeo(
  slug: string
): Promise<PropertySeoData | null> {
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseKey) {
    console.error(
      "Falta NEXT_PUBLIC_SUPABASE_ANON_KEY para generar el SEO de la propiedad."
    );
    return null;
  }

  const supabase = createClient(SUPABASE_URL, supabaseKey);

  const { data, error } = await supabase
    .from("property_listings")
    .select(
      "title, description, operation, property_type, city, state, main_image, images, seo_title, seo_description"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error(
      "Error al consultar los metadatos SEO de la propiedad:",
      error.message
    );
    return null;
  }

  return (data ?? null) as PropertySeoData | null;
}

function cleanDescription(
  value: string | null | undefined
): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

// Recorta el texto sin dejar palabras incompletas.
function truncateAtWord(
  value: string,
  maxLength: number
): string {
  const text = cleanDescription(value);

  if (text.length <= maxLength) {
    return text;
  }

  const limit = maxLength - 1;
  const truncated = text.slice(0, limit);
  const lastSpace = truncated.lastIndexOf(" ");

  const completeText =
    lastSpace > 0
      ? truncated.slice(0, lastSpace)
      : truncated;

  return `${completeText.trimEnd()}…`;
}

function buildFallbackDescription(
  property: PropertySeoData
): string {
  const operation =
    property.operation === "rent" ? "en renta" : "en venta";

  const type = property.property_type
    ? property.property_type.replace(/[_-]/g, " ")
    : "propiedad";

  const location = [property.city, property.state]
    .filter(Boolean)
    .join(", ");

  return `Conoce esta ${type} ${operation}${
    location ? ` en ${location}` : ""
  }. Consulta sus características y solicita información a Yadira Portuondo, Realtor en Miami.`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyForSeo(slug);

  if (!property) {
    return {
      title: "Propiedad no disponible | Yadira Portuondo",
      description:
        "Consulta propiedades disponibles en Miami y el Sur de Florida con la asesoría de Yadira Portuondo.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title =
    cleanDescription(property.seo_title) ||
    `${property.title} | Yadira Portuondo, Realtor en Miami`;

  const description =
    cleanDescription(property.seo_description) ||
    cleanDescription(property.description) ||
    buildFallbackDescription(property);

  const googleDescription = truncateAtWord(description, 160);
  const socialDescription = truncateAtWord(description, 200);

  const canonicalUrl = `${SITE_URL}/propiedades/${encodeURIComponent(
    slug
  )}`;

  const image =
    property.main_image || property.images?.[0] || undefined;

  return {
    metadataBase: new URL(SITE_URL),

    title,

    description: googleDescription,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: "Yadira Portuondo | Realtor Miami",
      title,
      description: socialDescription,
      locale: "es_US",
      images: image
        ? [
            {
              url: image,
              alt: property.title,
            },
          ]
        : [],
    },

    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description: socialDescription,
      images: image ? [image] : [],
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <PropertyDetailClient slug={slug} />;
}
