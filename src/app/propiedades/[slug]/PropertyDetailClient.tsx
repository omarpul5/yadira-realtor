"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Maximize2,
  Mail,
  MessageCircle,
  Phone,
  Camera,
  ParkingCircle,
  Ruler,
  Menu,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type PropertyListing = {
  id: string;
  slug: string | null;
  title: string;
  description: string | null;
  operation: "sale" | "rent";
  property_type: string;
  price: number;
  currency: string | null;
  price_period: "monthly" | "weekly" | "nightly" | null;
  address: string | null;
  neighborhood: string | null;
  city: string;
  state: string;
  postal_code: string | null;
  beds: number | null;
  baths: number | null;
  half_baths: number | null;
  sqft: number | null;
  lot_sqft: number | null;
  year_built: number | null;
  parking_spaces: number | null;
  garage_spaces: number | null;
  amenities: string[] | null;
  main_image: string | null;
  images: string[] | null;
  video_url: string | null;
  virtual_tour_url: string | null;
  status: "available" | "under_contract" | "sold" | "rented" | "inactive";
};

const NAVY = "#252944";
const YADIRA_PHONE = "+1 (305) 629-0218";
const YADIRA_WHATSAPP = "13056290218";
const YADIRA_EMAIL = "yadiraportuondos@gmail.com";
const YADIRA_PHOTO = "/yadira-favicon.png";
const YADIRA_INSTAGRAM = "https://www.instagram.com/yadiraportuondorealtor/";

const statusLabels: Record<PropertyListing["status"], string> = {
  available: "Disponible",
  under_contract: "Bajo contrato",
  sold: "Vendida",
  rented: "Rentada",
  inactive: "No disponible",
};

function formatPrice(listing: PropertyListing) {
  const currency = listing.currency || "USD";
  const amount = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Number(listing.price || 0));
  const formatted = currency === "USD" ? `US$ ${amount}` : `${currency} ${amount}`;
  if (listing.operation !== "rent") return formatted;
  const period =
    listing.price_period === "weekly"
      ? "semana"
      : listing.price_period === "nightly"
        ? "noche"
        : "mes";
  return `${formatted} / ${period}`;
}

function formatPropertyType(value: string | null | undefined) {
  if (!value) return "No especificado";
  const normalized = value.trim().toLowerCase();
  const labels: Record<string, string> = {
    condo: "Condominio",
    condominium: "Condominio",
    apartment: "Apartamento",
    apt: "Apartamento",
    house: "Casa",
    townhouse: "Casa adosada",
    townhome: "Casa adosada",
    single_family: "Casa unifamiliar",
    "single family": "Casa unifamiliar",
    land: "Terreno",
    commercial: "Propiedad comercial",
    multifamily: "Multifamiliar",
  };
  return labels[normalized] ?? value.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatArea(value: number | null) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return null;
  }
  return `${Number(value).toLocaleString("es-CO", {
    maximumFractionDigits: 0,
  })} Pies²`;
}

export default function PropertyDetailClient({ slug }: { slug: string }) {
  const [property, setProperty] = useState<PropertyListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    async function loadProperty() {
      setLoading(true);
      setLoadError("");
      setProperty(null);
      setActiveImage(0);
      setGalleryOpen(false);
      setContactName("");
      setContactPhone("");
      setContactEmail("");
      setAcceptedPrivacy(false);
      setContactStatus("");

      const { data, error } = await supabase
        .from("property_listings")
        .select(
          "id, slug, title, description, operation, property_type, price, currency, price_period, address, neighborhood, city, state, postal_code, beds, baths, half_baths, sqft, lot_sqft, year_built, parking_spaces, garage_spaces, amenities, main_image, images, video_url, virtual_tour_url, status"
        )
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Error al cargar el detalle de la propiedad:", error.message);
        setLoadError("No fue posible cargar esta propiedad. Intenta nuevamente.");
        setProperty(null);
      } else {
        setProperty((data ?? null) as PropertyListing | null);
      }

      setLoading(false);
    }

    void loadProperty();
    return () => {
      active = false;
    };
  }, [slug]);

  const images = useMemo(() => {
    if (!property) return [];
    const all = [property.main_image, ...(property.images ?? [])].filter(
      (image): image is string => Boolean(image)
    );
    return Array.from(new Set(all));
  }, [property]);

  useEffect(() => {
    if (!galleryOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGalleryOpen(false);
      if (event.key === "ArrowLeft") {
        setActiveImage((current) => (current <= 0 ? images.length - 1 : current - 1));
      }
      if (event.key === "ArrowRight") {
        setActiveImage((current) => (current >= images.length - 1 ? 0 : current + 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [galleryOpen, images.length]);

  const address = property
    ? [
        property.address,
        property.neighborhood,
        property.city,
        property.state,
        property.postal_code,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  const area = property
    ? formatArea(property.sqft ?? property.lot_sqft)
    : null;
  const areaLabel =
    property?.sqft !== null && property?.sqft !== undefined
      ? "Superficie interior"
      : property?.lot_sqft !== null && property?.lot_sqft !== undefined
        ? "Área del terreno"
        : "Área";

  async function submitContactForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!property || !acceptedPrivacy || contactSubmitting) return;

    setContactSubmitting(true);
    setContactStatus("");

    // Abrimos la pestaña durante el clic del usuario para evitar que
    // el navegador bloquee WhatsApp después de completar el envío.
    const whatsappWindow = window.open("about:blank", "_blank");

    const formData = new URLSearchParams();
    formData.set("form-name", "contacto-propiedad");
    formData.set("bot-field", "");
    formData.set("name", contactName.trim());
    formData.set("phone", contactPhone.trim());
    formData.set("email", contactEmail.trim());
    formData.set("consent", "Aceptado");
    formData.set("property", property.title);

    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    try {
      // Netlify Forms solo procesa los envíos en el sitio publicado.
      // En localhost probamos el registro de Supabase sin intentar enviar a Netlify.
      if (!isLocalhost) {
        const response = await fetch("/", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formData.toString(),
        });

        if (!response.ok) {
          throw new Error("No fue posible registrar la solicitud en Netlify Forms.");
        }
      }

      // Guardamos una copia del contacto en el CRM de Supabase.
      // Un fallo del CRM no debe interrumpir WhatsApp ni el registro de Netlify.
      let crmSaveFailed = false;

      try {
        const { error: crmError } = await supabase.from("leads").insert({
          full_name: contactName.trim(),
          email: contactEmail.trim().toLowerCase(),
          phone: contactPhone.trim(),
          source: "property_contact",
          interest: property.operation === "rent" ? "rent" : "sale",
          property_id: property.id,
          property_title: property.title,
          property_slug: property.slug,
          message: `Solicitud de información sobre ${property.title}.`,
          consent: true,
        });

        if (crmError) {
          crmSaveFailed = true;
          console.error("La solicitud llegó a Netlify, pero no se pudo guardar en el CRM:", crmError.message);
        }
      } catch (crmError) {
        crmSaveFailed = true;
        console.error("La solicitud llegó a Netlify, pero ocurrió un error al guardar en el CRM:", crmError);
      }

      // 3. Conservamos el mensaje y la apertura de WhatsApp actuales.
      const message = [
        `Hola Yadira, quiero más información sobre: ${property.title}.`,
        `Nombre: ${contactName.trim()}`,
        `Teléfono: ${contactPhone.trim()}`,
        `Correo: ${contactEmail.trim()}`,
      ].join("\n");

      const whatsappUrl = `https://wa.me/${YADIRA_WHATSAPP}?text=${encodeURIComponent(message)}`;

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.href = whatsappUrl;
      }

      setContactStatus(
        crmSaveFailed
          ? isLocalhost
            ? "La prueba continuó a WhatsApp, pero el registro interno está pendiente de revisión."
            : "Tu solicitud fue enviada correctamente. Se abrirá WhatsApp para continuar la conversación. El registro interno está pendiente de revisión."
          : isLocalhost
            ? "La prueba se registró en el CRM. Se abrirá WhatsApp para continuar la conversación con Yadira. Netlify se probará cuando el sitio esté publicado."
            : "Tus datos fueron enviados y registrados correctamente. Se abrirá WhatsApp para continuar la conversación con Yadira."
      );
    } catch (error) {
      console.error("Error al enviar el formulario de contacto:", error);
      if (whatsappWindow) whatsappWindow.close();
      setContactStatus("No pudimos registrar tu solicitud en el formulario del sitio. Inténtalo nuevamente.");
    } finally {
      setContactSubmitting(false);
    }
  }

  const previousImage = () => {
    setActiveImage((current) =>
      current <= 0 ? images.length - 1 : current - 1
    );
  };

  const nextImage = () => {
    setActiveImage((current) =>
      current >= images.length - 1 ? 0 : current + 1
    );
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-5">
        <p className="text-sm text-slate-500">Cargando propiedad...</p>
      </main>
    );
  }

  if (loadError || !property) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8FA] px-5 text-center">
        <h1 className="text-2xl font-semibold text-[#252944]">
          {loadError ? "No pudimos cargar esta propiedad" : "Propiedad no disponible"}
        </h1>
        <p className="mt-3 max-w-lg text-sm text-slate-600">
          {loadError ||
            "La propiedad puede haber sido retirada o ya no estar publicada."}
        </p>
        <Link
          href="/#properties"
          className="mt-7 inline-flex items-center gap-2 rounded-md bg-[#252944] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3E4573]"
        >
          <ArrowLeft size={17} />
          Volver a propiedades
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F8FA] font-sans text-[#252944]">
      <header className="fixed left-0 top-0 z-50 w-full border-b border-white/10 bg-[#102747]/95 shadow-lg backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="Inicio Yadira Portuondo"
            className="flex shrink-0 items-center gap-3 text-white"
            onClick={() => setMenuOpen(false)}
          >
            <Home size={34} strokeWidth={2} className="text-white" />
            <span className="flex flex-col">
              <span className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">
                YADIRA PORTUONDO
              </span>
              <span className="mt-1 text-xs font-medium tracking-wide text-white/80">
                REALTOR® MIAMI
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 xl:flex" aria-label="Navegación principal">
            <Link href="/#home" className="text-sm font-semibold text-white transition hover:text-[#C8A96B]">INICIO</Link>
            <Link href="/#properties" className="text-sm font-semibold text-white transition hover:text-[#C8A96B]">PROPIEDADES</Link>
            <Link href="/#about" className="text-sm font-semibold text-white transition hover:text-[#C8A96B]">NOSOTROS</Link>
            <Link href="/#contact" className="text-sm font-semibold text-white transition hover:text-[#C8A96B]">CONTACTO</Link>
          </nav>

          <Link
            href="/#contact"
            className="hidden rounded-full bg-white px-7 py-3 text-sm font-bold text-[#0284C7] shadow-md transition hover:scale-105 hover:bg-slate-100 xl:block"
          >
            CONTÁCTANOS
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="text-white xl:hidden"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={29} /> : <Menu size={29} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="flex flex-col gap-1 border-t border-white/10 bg-[#102747] px-6 py-5 text-center shadow-xl xl:hidden" aria-label="Menú móvil">
            {[
              ["INICIO", "/#home"],
              ["PROPIEDADES", "/#properties"],
              ["NOSOTROS", "/#about"],
              ["CONTACTO", "/#contact"],
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-white/10 py-3 text-sm font-semibold text-white transition hover:text-[#C8A96B]"
              >
                {label}
              </Link>
            ))}
            <Link
              href="/#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-3 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#0284C7]"
            >
              CONTÁCTANOS
            </Link>
          </nav>
        )}
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-28 pb-0 sm:px-6 lg:px-8 lg:pt-36 lg:pb-0">
        <div className="mb-5">
          <p className="mb-5 text-sm font-medium uppercase tracking-[0.4em] text-[#C8A96B]">
            {property.operation === "rent" ? "Propiedad en renta" : "Propiedad en venta"}
          </p>
          <h1 className="text-4xl font-extralight leading-[1.05] tracking-tight text-[#252944] sm:text-5xl md:text-6xl">
            {property.title}
          </h1>
          <p className="mt-2 flex items-start gap-2 text-sm text-slate-600 sm:text-base">
            <MapPin size={18} className="mt-0.5 shrink-0 text-[#3E4573]" />
            <span>{address || property.title}</span>
          </p>
        </div>

        <section className="grid gap-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
          <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-xl bg-slate-100 sm:grid-cols-3 lg:grid-cols-4">
            {images.length > 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setActiveImage(0);
                    setGalleryOpen(true);
                  }}
                  className="group relative col-span-2 row-span-2 min-h-[300px] overflow-hidden bg-slate-200 text-left sm:min-h-[430px] lg:min-h-[510px]"
                  aria-label="Abrir galería de fotografías"
                >
                  <img
                    src={images[0]}
                    alt={`${property.title} - fotografía 1`}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#07101F]/75 px-3 py-1 text-xs text-white">
                    1 / {images.length}
                  </span>
                </button>

                {images.slice(1, 5).map((image, tileIndex) => {
                  const imageIndex = tileIndex + 1;
                  const remaining = images.length - 5;
                  const isLastVisible = tileIndex === 3;

                  return (
                    <button
                      key={`${image}-${imageIndex}`}
                      type="button"
                      onClick={() => {
                        setActiveImage(imageIndex);
                        setGalleryOpen(true);
                      }}
                      className="group relative min-h-[145px] overflow-hidden bg-slate-200 text-left sm:min-h-[210px] lg:min-h-[250px]"
                      aria-label={`Abrir fotografía ${imageIndex + 1} de ${images.length}`}
                    >
                      <img
                        src={image}
                        alt={`${property.title} - fotografía ${imageIndex + 1}`}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      {isLastVisible && remaining > 0 && (
                        <span className="absolute inset-0 flex flex-col items-center justify-center bg-[#07101F]/65 text-white">
                          <span className="text-lg font-semibold">+{remaining} fotos</span>
                          <span className="mt-1 text-xs font-medium">Ver todas</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </>
            ) : (
              <div className="col-span-2 flex min-h-[300px] items-center justify-center text-sm text-slate-500 sm:col-span-3 lg:col-span-4 lg:min-h-[510px]">
                Fotografía próximamente
              </div>
            )}
          </div>
          <aside className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#3E4573]">
                {statusLabels[property.status] ?? "Estado por confirmar"}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {property.operation === "rent" ? "RENTA" : "VENTA"}
              </span>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-tight text-[#252944]">
              {formatPrice(property)}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-100 py-5">
              <div className="flex items-center gap-3">
                <BedDouble className="text-[#3E4573]" size={22} />
                <div>
                  <p className="text-lg font-semibold text-[#252944]">
                    {property.beds ?? "—"}
                  </p>
                  <p className="text-xs text-slate-500">Habitaciones</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Bath className="text-[#3E4573]" size={22} />
                <div>
                  <p className="text-lg font-semibold text-[#252944]">
                    {property.baths ?? "—"}
                  </p>
                  <p className="text-xs text-slate-500">Baños</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Ruler className="text-[#3E4573]" size={22} />
                <div>
                  <p className="text-base font-semibold text-[#252944]">
                    {area ?? "—"}
                  </p>
                  <p className="text-xs text-slate-500">{areaLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Home className="text-[#3E4573]" size={22} />
                <div>
                  <p className="text-sm font-semibold text-[#252944]">
                    {formatPropertyType(property.property_type)}
                  </p>
                  <p className="text-xs text-slate-500">Tipo de propiedad</p>
                </div>
              </div>
              {property.parking_spaces !== null && (
                <div className="flex items-center gap-3">
                  <ParkingCircle className="text-[#3E4573]" size={22} />
                  <div>
                    <p className="text-lg font-semibold text-[#252944]">
                      {property.parking_spaces}
                    </p>
                    <p className="text-xs text-slate-500">Estacionamientos</p>
                  </div>
                </div>
              )}
            </div>

            <a
              href="#solicitar-informacion"
              className="mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#252944] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3E4573]"
            >
              <MessageCircle size={18} />
              Solicitar información
            </a>
            <p className="mt-3 text-center text-xs text-slate-500">
              Atención personalizada de Yadira Portuondo
            </p>
          </aside>
        </section>

        {galleryOpen && images.length > 0 && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07101F]/95 p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Galería de fotografías de la propiedad"
            onClick={() => setGalleryOpen(false)}
          >
            <button
              type="button"
              onClick={() => setGalleryOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
              aria-label="Cerrar galería"
            >
              <X size={26} />
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                previousImage();
              }}
              className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:left-6"
              aria-label="Fotografía anterior"
            >
              <ChevronLeft size={30} />
            </button>

            <div
              className="flex h-full w-full max-w-6xl flex-col items-center justify-center gap-4"
              onClick={(event) => event.stopPropagation()}
            >
              <img
                src={images[activeImage]}
                alt={`${property.title} - fotografía ${activeImage + 1}`}
                className="max-h-[78vh] max-w-full rounded-lg object-contain"
              />
              <p className="text-sm font-medium text-white/85">
                {activeImage + 1} de {images.length} fotografías
              </p>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                nextImage();
              }}
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:right-6"
              aria-label="Fotografía siguiente"
            >
              <ChevronRight size={30} />
            </button>
          </div>
        )}

        {/* INFORMACIÓN COMPLETA DE LA PROPIEDAD */}
        <div className="mt-8 space-y-6">
          {/* DESCRIPCIÓN Y FICHA TÉCNICA: mantienen su ubicación original */}
          <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
            <section className="h-full rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
              <p className="mb-5 text-sm font-medium uppercase tracking-[0.4em] text-[#C8A96B]">
                DETALLES DE LA PROPIEDAD
              </p>
              <h2 className="text-3xl font-light leading-tight tracking-tight text-[#252944] md:text-4xl">
                Descripción de la propiedad
              </h2>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[#65717A] md:text-lg">
                {property.description ||
                  "Solicita más información para conocer los detalles de esta propiedad."}
              </p>
            </section>

            <aside className="h-full rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              <p className="mb-5 text-sm font-medium uppercase tracking-[0.3em] text-[#C8A96B]">
                FICHA TÉCNICA
              </p>
              <h2 className="text-3xl font-light leading-tight tracking-tight text-[#252944] md:text-4xl">
                Información adicional
              </h2>
              <dl className="mt-6 space-y-5 text-base">
                {property.year_built !== null && (
                  <div className="flex justify-between gap-3 border-b border-slate-100 pb-4">
                    <dt className="text-[#65717A]">Año de construcción</dt>
                    <dd className="font-semibold text-[#252944]">{property.year_built}</dd>
                  </div>
                )}
                {property.half_baths !== null && (
                  <div className="flex justify-between gap-3 border-b border-slate-100 pb-4">
                    <dt className="text-[#65717A]">Medios baños</dt>
                    <dd className="font-semibold text-[#252944]">{property.half_baths}</dd>
                  </div>
                )}
                {property.garage_spaces !== null && (
                  <div className="flex justify-between gap-3 border-b border-slate-100 pb-4">
                    <dt className="text-[#65717A]">Espacios de garaje</dt>
                    <dd className="font-semibold text-[#252944]">{property.garage_spaces}</dd>
                  </div>
                )}
                {property.lot_sqft !== null && (
                  <div className="flex justify-between gap-3 border-b border-slate-100 pb-4">
                    <dt className="text-[#65717A]">Área del terreno</dt>
                    <dd className="font-semibold text-[#252944]">
                      {formatArea(property.lot_sqft) ?? "—"}
                    </dd>
                  </div>
                )}
              </dl>
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-base leading-relaxed text-[#65717A]">
                  Para consultar disponibilidad, condiciones o coordinar una visita,
                  utiliza el formulario de contacto al final de esta página.
                </p>
              </div>
            </aside>
          </div>

          {/* AMENIDADES Y MAPA: comparten la misma fila y altura */}
          <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
            {Array.isArray(property.amenities) && property.amenities.length > 0 && (
              <section className="h-full rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                <p className="mb-5 text-sm font-medium uppercase tracking-[0.4em] text-[#C8A96B]">
                  ESPACIOS Y SERVICIOS
                </p>
                <h2 className="text-3xl font-light leading-tight tracking-tight text-[#252944] md:text-4xl">
                  Características y amenidades
                </h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {property.amenities.map((amenity) => (
                    <li
                      key={amenity}
                      className="flex items-start gap-2 text-base leading-relaxed text-[#65717A]"
                    >
                      <CheckCircle2
                        size={18}
                        className="mt-1 shrink-0 text-[#3E4573]"
                      />
                      {amenity}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="min-h-[360px] overflow-hidden rounded-xl border border-slate-200 bg-white">
              <iframe
                title={`Ubicación de ${property.title}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(address || `${property.city}, ${property.state}`)}&output=embed`}
                className="h-[360px] w-full border-0 lg:h-full lg:min-h-[520px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </section>
          </div>

          {(property.video_url || property.virtual_tour_url) && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
              <p className="mb-5 text-sm font-medium uppercase tracking-[0.4em] text-[#C8A96B]">
                DESCUBRE LA PROPIEDAD
              </p>
              <h2 className="text-3xl font-light leading-tight tracking-tight text-[#252944] md:text-4xl">
                Recorrido y contenido multimedia
              </h2>
              <div className="mt-5 flex flex-wrap gap-3">
                {property.video_url && (
                  <a
                    href={property.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#3E4573] px-5 py-3 text-sm font-semibold text-[#3E4573] transition hover:bg-blue-50"
                  >
                    Ver video
                  </a>
                )}
                {property.virtual_tour_url && (
                  <a
                    href={property.virtual_tour_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#3E4573] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#252944]"
                  >
                    <Maximize2 size={16} />
                    Recorrido virtual
                  </a>
                )}
              </div>
            </section>
          )}
        </div>

        <section
          id="solicitar-informacion"
          className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-200 px-5 py-5 sm:px-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3E4573]">
              Atención personalizada
            </p>
            <h2 className="mt-1 text-4xl font-light leading-tight tracking-tight text-[#252944] md:text-5xl">
              Solicita más información
            </h2>
            <p className="mt-2 max-w-3xl text-base leading-relaxed text-[#65717A] md:text-lg">
              Déjanos tus datos y Yadira se pondrá en contacto contigo para
              brindarte información sobre esta propiedad.
            </p>
          </div>

          <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
            <form
              name="contacto-propiedad"
              method="POST"
              data-netlify="true"
              netlify-honeypot="bot-field"
              onSubmit={submitContactForm}
              className="space-y-4"
            >
              <input type="hidden" name="form-name" value="contacto-propiedad" />
              <input
                type="text"
                name="bot-field"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nombre completo
                </label>
                <input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  placeholder="Tu nombre"
                  className="w-full rounded-md border border-slate-300 px-4 py-3 text-sm text-[#252944] outline-none transition placeholder:text-slate-400 focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Número de teléfono
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={contactPhone}
                  onChange={(event) => setContactPhone(event.target.value)}
                  placeholder="Tu número de teléfono"
                  className="w-full rounded-md border border-slate-300 px-4 py-3 text-sm text-[#252944] outline-none transition placeholder:text-slate-400 focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Correo electrónico
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={contactEmail}
                  onChange={(event) => setContactEmail(event.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full rounded-md border border-slate-300 px-4 py-3 text-sm text-[#252944] outline-none transition placeholder:text-slate-400 focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                />
              </div>

              <label className="flex items-start gap-3 text-xs leading-5 text-slate-600">
                <input
                  type="checkbox"
                  required
                  checked={acceptedPrivacy}
                  onChange={(event) => setAcceptedPrivacy(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#252944]"
                />
                <span>
                  Autorizo a Yadira Portuondo a utilizar mis datos de contacto para
                  gestionar esta solicitud y comunicarse conmigo por teléfono,
                  WhatsApp o correo electrónico.
                </span>
              </label>

              <button
                type="submit"
                disabled={contactSubmitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#252944] px-5 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[#3E4573] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <MessageCircle size={18} />
                {contactSubmitting ? "Enviando solicitud..." : "Enviar solicitud por WhatsApp"}
              </button>
              {contactStatus && (
                <p role="status" aria-live="polite" className="text-sm leading-5 text-slate-600">
                  {contactStatus}
                </p>
              )}
              <p className="text-xs leading-5 text-slate-500">
                Al enviar, tus datos y la referencia de esta propiedad se registrarán
                mediante el formulario del sitio. También se abrirá WhatsApp para
                continuar la conversación con Yadira.
              </p>
            </form>

            <aside className="flex flex-col items-center rounded-lg bg-[#F7F8FA] p-6 text-center">
              <img
                src={YADIRA_PHOTO}
                alt="Yadira Portuondo, asesora inmobiliaria"
                className="h-36 w-36 rounded-full object-cover object-center ring-4 ring-white shadow-md"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
              <h3 className="mt-4 text-xl font-semibold text-[#252944]">
                Yadira Portuondo
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-500">
                Asesora inmobiliaria
              </p>
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-700">
                <Building2 size={17} className="text-[#3E4573]" />
                Universal Realty Group
              </div>
              <a
                href={`tel:${YADIRA_PHONE.replace(/[^+0-9]/g, "")}`}
                className="mt-4 flex items-center gap-2 text-sm text-slate-700 transition hover:text-[#0284C7]"
              >
                <Phone size={17} className="text-[#3E4573]" />
                {YADIRA_PHONE}
              </a>
              {YADIRA_EMAIL && (
                <a
                  href={`mailto:${YADIRA_EMAIL}`}
                  className="mt-2 flex items-center gap-2 text-sm text-slate-700 transition hover:text-[#0284C7]"
                >
                  <Mail size={17} className="text-[#3E4573]" />
                  {YADIRA_EMAIL}
                </a>
              )}
              <a
                href={YADIRA_INSTAGRAM}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-center gap-2 text-sm text-slate-700 transition hover:text-[#0284C7]"
              >
                <Camera size={17} className="text-[#3E4573]" />
                Instagram
              </a>

            </aside>
          </div>
        </section>

        <section className="mt-10 border-t border-slate-200 py-7 text-xs leading-6 text-slate-500">
          <div className="mb-2 flex items-center gap-2 font-semibold text-slate-600">
            <Building2 size={17} />
            Información del listado · Universal Realty Group
          </div>
          <p>
            La información de esta propiedad se ofrece únicamente con fines
            informativos y está sujeta a cambios, errores u omisiones sin previo
            aviso. El precio, las características y la disponibilidad deben
            verificarse de manera independiente antes de realizar cualquier
            decisión o transacción. Las fotografías y demás materiales pueden
            estar sujetos a derechos de terceros. La información no constituye
            una garantía ni una oferta contractual.
          </p>
          <p className="mt-2">Yadira Portuondo · Universal Realty Group</p>
        </section>

        {/* PIE DE PÁGINA GENERAL DEL SITIO */}
        <footer className="relative left-1/2 mt-2 w-screen -translate-x-1/2 bg-[#0B1220] px-6 pt-10 text-gray-300">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 items-start gap-10 pb-9 md:grid-cols-[1.25fr_0.75fr_1fr] md:gap-12 lg:gap-16">
              <div className="min-w-0">
                <Link href="/#home" className="mb-4 inline-flex items-center gap-3">
                  <Home className="h-7 w-7 shrink-0 text-[#38BDF8]" />
                  <span className="text-2xl font-bold tracking-tight text-white">YADIRA PORTUONDO</span>
                </Link>
                <p className="mb-5 max-w-sm text-sm leading-7 text-gray-400">
                  Asesoría inmobiliaria profesional, transparente y personalizada
                  para acompañarte en tus decisiones inmobiliarias en Miami y el
                  Sur de Florida.
                </p>
                <div className="flex gap-3">
                  <a href={YADIRA_INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-700 text-gray-300 transition hover:border-[#C8A96B] hover:text-[#C8A96B]">
                    <Camera className="h-5 w-5" />
                  </a>
                  <a href={`https://wa.me/${YADIRA_WHATSAPP}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-700 text-gray-300 transition hover:border-[#C8A96B] hover:text-[#C8A96B]">
                    <MessageCircle size={20} />
                  </a>
                </div>
              </div>

              <div className="md:pl-2">
                <h4 className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-[#C8A96B]">Explora</h4>
                <ul className="space-y-3 text-sm text-gray-400">
                  <li><Link href="/#home" className="transition hover:text-white">Inicio</Link></li>
                  <li><Link href="/#properties" className="transition hover:text-white">Propiedades</Link></li>
                  <li><Link href="/#projects" className="transition hover:text-white">Proyectos de inversión</Link></li>
                  <li><Link href="/#about" className="transition hover:text-white">Sobre mí</Link></li>
                  <li><Link href="/#contact" className="transition hover:text-white">Contacto</Link></li>
                </ul>
              </div>

              <div className="md:pl-2 md:text-right">
                <h4 className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-[#C8A96B]">Contacto</h4>
                <p className="mb-2 text-sm text-gray-400">Atención personalizada</p>
                <a href={`https://wa.me/${YADIRA_WHATSAPP}`} target="_blank" rel="noreferrer" className="text-xl font-semibold text-white transition hover:text-[#C8A96B]">{YADIRA_PHONE}</a>
                <a href={`mailto:${YADIRA_EMAIL}`} className="mt-3 block break-all text-sm text-gray-400 transition hover:text-white">{YADIRA_EMAIL}</a>
                <p className="mt-5 text-sm leading-6 text-gray-400">Miami y Sur de Florida</p>
              </div>
            </div>
          </div>

          <div className="-mx-6 bg-[#17263D] px-6">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 py-6 sm:flex-row">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C8A96B]">Brokerage</p>
                <p className="mt-2 text-lg font-semibold text-white">Universal Realty Group</p>
                <p className="mt-1 text-sm text-gray-300">Firma de corretaje inmobiliario</p>
              </div>
              <div className="flex h-20 w-64 items-center justify-center overflow-hidden bg-transparent sm:translate-x-12">
                <img src="/universal-realty-group.png" alt="Universal Realty Group" className="h-full w-full scale-[2.3] object-contain mix-blend-screen" />
              </div>
            </div>
          </div>

          <div className="-mx-6 border-t border-gray-800">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 py-5 text-center text-xs text-gray-500 sm:flex-row sm:text-left">
              <p>© {new Date().getFullYear()} Yadira Portuondo. Todos los derechos reservados.</p>
              <p>Miami, Florida · Real Estate</p>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
