"use client";

import { useEffect, useState } from "react";
import { Menu, X, MessageCircle, MapPin, Phone, Mail, Star, Home as HomeIcon, CheckCircle, BedDouble, Bath, Ruler } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { projects } from "./data/projects";
import { supabase } from "@/lib/supabase";

 
// Ícono SVG nativo para Instagram (Evita errores de lucide-react)
const InstagramIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);



type PublicListing = {
  id: string; slug: string | null; title: string; description: string | null;
  operation: "sale" | "rent"; property_type: string; price: number; currency: string | null;
  price_period: "monthly" | "weekly" | "nightly" | null; address: string | null;
  neighborhood: string | null; city: string; state: string; beds: number | null;
  baths: number | null; sqft: number | null; lot_sqft: number | null; main_image: string | null;
  images: string[] | null; status: "available" | "under_contract" | "sold" | "rented" | "inactive";
  is_published: boolean; featured: boolean;
};
const PUBLIC_PROPERTY_TYPES: Record<string, string> = {
  apartment: "Apartamento", house: "Casa", condo: "Condominio", townhouse: "Townhouse",
  multi_family: "Multifamiliar", land: "Terreno", commercial: "Comercial",
};

export default function Home() {
  // --- ESTADOS DEL COMPONENTE ---
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [publicListings, setPublicListings] = useState<PublicListing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsError, setListingsError] = useState("");
  
 
const filteredProjectLocations = search.trim()
  ? projects.filter((project) => {
      const searchText = search
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      const searchableText = `${project.name} ${project.location}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      return searchableText.includes(searchText);
    })
  : [];


      
const normalizeSearchText = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");

const filteredPublicListings = publicListings.filter((listing) => {
  const searchMatches = !appliedSearch ||
    normalizeSearchText(`${listing.title} ${listing.neighborhood ?? ""} ${listing.city} ${listing.state} ${listing.address ?? ""}`).includes(normalizeSearchText(appliedSearch));
  const selectedType = typeFilter === "All" ? "" : typeFilter;
  const listingType = PUBLIC_PROPERTY_TYPES[listing.property_type] ?? listing.property_type;
  return searchMatches && (!selectedType || normalizeSearchText(listingType) === normalizeSearchText(selectedType));
});

const formatPublicPrice = (listing: PublicListing) => {
  const currency = listing.currency || "USD";
  const amount = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Number(listing.price || 0));
  const price = currency === "USD" ? `US$ ${amount}` : `${currency} ${amount}`;
  if (listing.operation !== "rent") return price;
  const period = listing.price_period === "weekly" ? "semana" : listing.price_period === "nightly" ? "noche" : "mes";
  return `${price} / ${period}`;
};

const matchesProjectSearch = (
  name: string,
  location: string,
  propertyTypes: string[] = []
) => {

  // Al pulsar VER MÁS PROYECTOS, mostrar todos sin aplicar filtros.
  if (showAllProjects) return true;

  const normalizeText = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  // Filtro por nombre o ubicación
  if (appliedSearch) {
    const searchText = normalizeText(appliedSearch);
    const projectText = normalizeText(`${name} ${location}`);

    if (!projectText.includes(searchText)) return false;
  }

  // Filtro por tipo de inmueble
  if (typeFilter !== "All") {
    const matchesType = propertyTypes.some(
      (type) => normalizeText(type) === normalizeText(typeFilter)
    );

    if (!matchesType) return false;
  }

  return true;
};

  
  // Estados del formulario de contacto
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false); // Estado para el botón de enviar
  const [isMounted, setIsMounted] = useState(false);
  

  // Manejo del Scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  
  // Cargar propiedades publicadas desde Supabase.
  useEffect(() => {
    let isActive = true;
    const loadPublicListings = async () => {
      setListingsLoading(true);
      setListingsError("");
      const { data, error } = await supabase
        .from("property_listings")
        .select("id, slug, title, description, operation, property_type, price, currency, price_period, address, neighborhood, city, state, beds, baths, sqft, lot_sqft, main_image, images, status, is_published, featured")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (!isActive) return;
      if (error) {
        console.error("Error al cargar propiedades públicas:", error.message);
        setListingsError("Por ahora no fue posible cargar las propiedades. Intenta nuevamente más tarde.");
        setPublicListings([]);
      } else {
        setPublicListings((data ?? []) as PublicListing[]);
      }
      setListingsLoading(false);
    };
    void loadPublicListings();
    return () => { isActive = false; };
  }, []);

  // Cargar Favoritos
  useEffect(() => {
    const savedFavorites = localStorage.getItem("favorites");
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    setIsMounted(true);
  }, []); 

  // Guardar Favoritos
  useEffect(() => {
    if (isMounted) localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites, isMounted]);

  // JSON-LD Schema para SEO Local
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "name": "Yadira Portuondo Realtor",
    "image": "https://yadiraportuondo.com/yadira-professional.png",
    "description": "Asesoría inmobiliaria en Miami, especializada en la compra, venta y renta de casas y apartamentos para familias e inversionistas.",
    "url": "https://yadiraportuondo.com",
    "telephone": "+13056290218",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Miami",
      "addressRegion": "FL",
      "addressCountry": "US"
    },
    "priceRange": "$$"
  };

  return (
    <main className="min-h-screen scroll-smooth bg-white text-[#1E293B] selection:bg-[#0284C7] selection:text-white">
      {/* Script SEO para Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* HERO SECTION - Imagen de Miami optimizada */}
<section id="home" className="relative flex min-h-screen items-center justify-center overflow-visible px-4 pt-32 md:px-6 md:pt-40">
<div className="absolute inset-0">
    <img
      src="https://images.unsplash.com/photo-1514214246283-d427a95c5d2f?q=80&w=2070&auto=format&fit=crop"
      alt="Skyline de Miami y Bahía de Biscayne"
      className="h-full w-full object-cover brightness-[0.80]"
    />
  </div>
  
  {/* Gradiente adicional para asegurar legibilidad total */}
  <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/40 via-transparent to-transparent" />

        {/* Gradiente más suave y brillante para un look general */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1E293B]/60 via-[#1E293B]/40 to-transparent" />

        {/* NAVBAR */}
        <header
          className={`fixed top-0 z-50 w-full px-6 transition-all duration-300 ${
            scrolled
              ? "bg-white py-4 shadow-md"
              : "bg-transparent py-6"
          }`}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <Link href="#home" aria-label="Inicio Yadira Realtor" className="flex items-center gap-2">
              <HomeIcon className={`h-8 w-8 ${scrolled ? "text-[#0284C7]" : "text-white"}`} />
              <div>
                <h1 className={`text-2xl font-bold tracking-tight transition-colors ${scrolled ? "text-[#1E293B]" : "text-white"}`}>
                  YADIRA PORTUONDO
                </h1>
                <p className={`text-xs font-medium tracking-wide transition-colors ${scrolled ? "text-[#64748B]" : "text-gray-200"}`}>
                  REALTOR® MIAMI
                </p>
              </div>
            </Link>

            {/* DESKTOP MENU */}
            <nav className="hidden gap-8 text-sm font-semibold lg:flex" aria-label="Navegación Principal">
              {[
                { name: 'INICIO', link: '#home' },
                { name: 'PROPIEDADES', link: '#properties' },
                { name: 'NOSOTROS', link: '#about' },
                { name: 'CONTACTO', link: '#contact' }
              ].map((item) => (
                <Link
                  key={item.name}
                  href={item.link}
                  className={`transition-all duration-300 hover:text-[#0284C7] ${scrolled ? "text-[#475569]" : "text-white"}`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`lg:hidden transition-colors ${scrolled ? "text-[#1E293B]" : "text-white"}`}
              aria-label="Abrir menú"
            >
              {menuOpen ? <X size={32} /> : <Menu size={32} />}
            </button>

            <Link
              href="#contact"
              className={`hidden rounded-full px-6 py-2.5 text-sm font-bold transition-all duration-300 lg:block
                ${scrolled 
                  ? "bg-[#0284C7] text-white hover:bg-[#0369A1] shadow-md" 
                  : "bg-white text-[#0284C7] hover:bg-gray-100"}`}
            >
              CONTÁCTANOS
            </Link>
          </div>

          {/* MOBILE MENU */}
          {menuOpen && (
            <nav className="absolute left-0 top-full w-full bg-white px-6 py-6 shadow-xl lg:hidden flex flex-col gap-4 text-center text-[#1E293B]">
              {[
                { name: 'INICIO', link: '#home' },
                { name: 'PROPIEDADES', link: '#properties' },
                { name: 'NOSOTROS', link: '#about' },
                { name: 'CONTACTO', link: '#contact' }
              ].map((item) => (
                <Link 
                  key={item.name} 
                  href={item.link} 
                  onClick={() => setMenuOpen(false)} 
                  className="text-base font-semibold hover:text-[#0284C7] py-2 border-b border-gray-100"
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          )}
        </header>

        {/* HERO CONTENT */}
        <div className="relative z-10 mx-auto w-full max-w-4xl text-center mt-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
            <h2 className="mb-4 text-sm font-bold tracking-widest text-white drop-shadow-md">
              BIENES RAÍCES EN EL SUR DE LA FLORIDA
            </h2>
            <h3 className="mb-6 text-4xl font-extrabold leading-tight text-white drop-shadow-lg md:text-6xl">
              Encuentra tu hogar ideal <br className="hidden md:block"/> en Miami
            </h3>
            <p className="mx-auto mb-10 max-w-2xl text-lg font-medium text-white drop-shadow-md md:text-xl">
              Te acompañamos paso a paso en la compra, venta o renta de tu propiedad con total transparencia y confianza.
            </p>

            {/* SEARCH BOX */}
            <div className="mx-auto w-full max-w-5xl rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl md:p-5">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.35fr_1fr_0.75fr] md:gap-4">

                {/* CAMPO DE BÚSQUEDA */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Ciudad, zona o proyecto..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    autoComplete="off"
                    className="h-14 w-full rounded-xl border border-gray-200 bg-gray-50 px-5 text-base text-gray-700 outline-none transition-all placeholder:text-gray-400 hover:border-gray-300 focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/10"
                  />

                  {search.trim() !== "" && (
                    <div className="absolute left-0 top-full z-50 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-gray-100 bg-white py-2 text-left shadow-xl">
                      {filteredProjectLocations.map((project) => (
                        <Link
                          key={project.href}
                          href={project.href}
                          onClick={() => setSearch("")}
                          className="flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-sky-50"
                        >
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7]">Proyecto de inversión</span>
                          <span className="text-sm font-bold text-[#1E293B]">{project.name}</span>
                          <span className="text-xs text-gray-500">{project.location}</span>
                        </Link>
                      ))}
                      {publicListings
                        .filter((listing) => normalizeSearchText(`${listing.title} ${listing.neighborhood ?? ""} ${listing.city} ${listing.state} ${listing.address ?? ""}`).includes(normalizeSearchText(search)))
                        .map((listing) => (
                          <Link
                            key={listing.id}
                            href={listing.slug ? `/propiedades/${listing.slug}` : "#properties"}
                            onClick={(event) => {
                              if (!listing.slug) event.preventDefault();
                              setSearch("");
                            }}
                            className="flex flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-sky-50"
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7]">Propiedad individual</span>
                            <span className="text-sm font-bold text-[#1E293B]">{listing.title}</span>
                            <span className="text-xs text-gray-500">{[listing.neighborhood, listing.city, listing.state].filter(Boolean).join(", ")}</span>
                          </Link>
                        ))}
                      {filteredProjectLocations.length === 0 &&
                        !publicListings.some((listing) => normalizeSearchText(`${listing.title} ${listing.neighborhood ?? ""} ${listing.city} ${listing.state} ${listing.address ?? ""}`).includes(normalizeSearchText(search))) && (
                          <p className="px-4 py-4 text-sm text-gray-500">No encontramos propiedades ni proyectos con esa búsqueda.</p>
                        )}
                    </div>
                  )}
                </div>

                {/* TIPO DE PROPIEDAD */}
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="h-14 w-full cursor-pointer rounded-xl border border-gray-200 bg-gray-50 px-5 text-base text-gray-700 outline-none transition-all hover:border-gray-300 focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/10"
                >
                  <option value="All">Tipo de Propiedad</option>
                  <option value="Apartamento">Apartamento</option>
                  <option value="Casa">Casa</option>
                  <option value="Condominio">Condominio</option>
                  <option value="Townhouse">Townhouse</option>
                  <option value="Multifamiliar">Multifamiliar</option>
                  <option value="Terreno">Terreno</option>
                  <option value="Comercial">Comercial</option>
                </select>

                {/* BOTÓN BUSCAR */}
                <button
                  type="button"
                  onClick={() => {
                    setAppliedSearch(search.trim());
                    document.getElementById("properties")?.scrollIntoView({
                      behavior: "smooth",
                    });
                  }}
                  className="flex h-14 w-full items-center justify-center rounded-xl bg-[#0284C7] px-6 text-base font-bold tracking-wide text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0369A1] hover:shadow-lg"
                >
                  BUSCAR
                </button>

              </div>
            </div>
          </motion.div>
        </div>
      </section>

          


{/* PROPIEDADES INDIVIDUALES PUBLICADAS DESDE EL ADMINISTRADOR */}
<section id="properties" className="scroll-mt-24 bg-[#F7F7F5] px-4 py-14 md:px-6 md:py-20">
  <div className="mx-auto max-w-7xl">
    <div className="mb-10 text-center md:mb-14">
      <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#0284C7] md:text-base">
        INVENTARIO INMOBILIARIO
      </p>
      <h2 className="text-3xl font-bold text-[#1E293B] md:text-5xl">
        Propiedades disponibles
      </h2>
      <p className="mx-auto mt-5 max-w-4xl text-base leading-relaxed text-gray-600 md:text-xl">
        Descubre propiedades seleccionadas en Miami y el sur de Florida.
      </p>
    </div>

    {listingsLoading ? (
      <div className="bg-white px-6 py-16 text-center text-sm text-[#777777]">
        Cargando propiedades...
      </div>
    ) : listingsError ? (
      <div className="bg-white px-6 py-8 text-center text-sm text-amber-800">
        {listingsError}
      </div>
    ) : filteredPublicListings.length === 0 ? (
      <div className="bg-white px-6 py-16 text-center">
        <h3 className="text-xl font-medium text-[#252944]">
          {publicListings.length === 0 ? "Próximamente nuevas propiedades" : "No encontramos propiedades con esos filtros"}
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#777777]">
          {publicListings.length === 0
            ? "Estamos preparando nuevas oportunidades inmobiliarias. Vuelve pronto o contáctanos para recibir asesoría."
            : "Prueba con otra ubicación o selecciona un tipo de propiedad diferente."}
        </p>
        {publicListings.length > 0 && (
          <button
            type="button"
            onClick={() => { setAppliedSearch(""); setSearch(""); setTypeFilter("All"); }}
            className="mt-6 border border-[#252944] px-6 py-3 text-xs font-semibold tracking-wide text-[#252944] transition hover:bg-[#252944] hover:text-white"
          >
            LIMPIAR FILTROS
          </button>
        )}
      </div>
    ) : (
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredPublicListings.map((listing) => {
          const imageUrl = listing.main_image || listing.images?.[0] || "/placeholder.png";
          const fullAddress = listing.address || [listing.neighborhood, listing.city, listing.state].filter(Boolean).join(", ");
          // Prioriza superficie interior; si no está registrada, muestra el área del terreno.
          // La validación contempla null, undefined y valores numéricos recibidos como texto.
          const hasInteriorArea =
            listing.sqft !== null &&
            listing.sqft !== undefined &&
            Number.isFinite(Number(listing.sqft));

          const hasLotArea =
            listing.lot_sqft !== null &&
            listing.lot_sqft !== undefined &&
            Number.isFinite(Number(listing.lot_sqft));

          const areaSqFt = hasInteriorArea
            ? Number(listing.sqft)
            : hasLotArea
              ? Number(listing.lot_sqft)
              : null;

          const areaType = hasInteriorArea ? "interior" : hasLotArea ? "terreno" : "";

          return (
            <Link
              key={listing.id}
              href={listing.slug ? `/propiedades/${listing.slug}` : "#properties"}
              aria-label={`Ver detalles de ${listing.title}`}
              onClick={(event) => {
                if (!listing.slug) event.preventDefault();
              }}
              className={`group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_28px_rgba(37,41,68,0.06)] transition-shadow hover:shadow-[0_14px_36px_rgba(37,41,68,0.12)] ${!listing.slug ? "cursor-not-allowed" : "cursor-pointer"}`}
            >
              <div className="aspect-[1.45/1] w-full overflow-hidden bg-[#ECEBE7]">
                <img
                  src={imageUrl}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  onError={(event) => { event.currentTarget.src = "/placeholder.png"; }}
                />
              </div>

              <div className="flex flex-1 flex-col px-5 pb-3 pt-3 text-center sm:px-6 sm:pt-4">
                <p className="text-[1.7rem] font-light leading-tight tracking-[-0.045em] text-[#252944] sm:text-[2rem]">
                  {formatPublicPrice(listing)}
                </p>

                <p className="mt-1.5 text-sm font-light leading-snug tracking-[-0.025em] text-[#555B70] sm:text-base">
                  {fullAddress || listing.title}
                </p>

                <div className="mt-3 grid grid-cols-3 items-center gap-1 text-[#252944]">
                  <div className="flex flex-col items-center gap-1">
                    <BedDouble size={22} strokeWidth={2} className="text-[#3E4573]" />
                    <span className="text-sm font-medium text-[#252944] sm:text-base">
                      {listing.beds !== null ? `${listing.beds} Habs` : "—"}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Bath size={22} strokeWidth={2} className="text-[#3E4573]" />
                    <span className="text-sm font-medium text-[#252944] sm:text-base">
                      {listing.baths !== null ? `${listing.baths} Baños` : "—"}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Ruler size={22} strokeWidth={2} className="text-[#3E4573]" />
                    <span className="text-sm font-medium leading-tight text-[#252944] sm:text-base">
                      {areaSqFt !== null ? `${areaSqFt.toLocaleString("es-CO", { maximumFractionDigits: 0 })} Pies²` : "Área por confirmar"}
                    </span>
                    {areaType && <span className="text-[10px] font-medium uppercase tracking-wide text-[#6B7280]">{areaType}</span>}
                  </div>
                </div>
              </div>

              <span
                className="mt-0 flex min-h-[48px] w-full items-center justify-center bg-[#252944] px-5 py-2.5 text-center text-base font-medium text-white transition-colors duration-300 group-hover:bg-[#3E4573] sm:min-h-[52px] sm:text-lg"
              >
                {listing.slug ? "Ver detalles" : "Detalles no disponibles"}
              </span>
            </Link>
          );
        })}
      </div>
    )}
  </div>
</section>



{/* PROYECTOS DE INVERSIÓN */}
<section id="projects" className="scroll-mt-24 bg-[#E2E8F0] px-5 py-12 md:px-6 md:pt-16 md:pb-28">
  <div className="mx-auto max-w-6xl">

    <div className="mb-10 text-center md:mb-14">
      <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#0284C7] md:text-base">
        OPORTUNIDADES INMOBILIARIAS
      </p>

      <h2 className="text-3xl font-bold text-[#1E293B] md:text-5xl">
        Proyectos de Inversión
      </h2>

      <p className="mx-auto mt-5 max-w-4xl text-base leading-relaxed text-gray-600 md:text-xl">
        Descubre desarrollos inmobiliarios destacados en Miami y otras zonas de Florida.
        Explora sus características y encuentra una oportunidad alineada con tus objetivos.
      </p>
    </div>

    <div className="mx-auto grid max-w-md gap-7 md:max-w-none md:grid-cols-2 md:gap-8 lg:grid-cols-3">



      {/* FRIDA KAHLO WYNWOOD RESIDENCES */}
      {(matchesProjectSearch("Frida Kahlo Wynwood Residences", "Wynwood Miami", projects.find((project) => project.href === "/proyectos/frida-kahlo")?.propertyTypes)) && (
      <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
        <Link href="/proyectos/frida-kahlo" className="block">
          <div className="relative h-[310px] overflow-hidden sm:h-[360px] md:h-[420px]">
            <img
              src="/proyectos/frida-kahlo/fachada.webp"
              alt="Frida Kahlo Wynwood Residences, Miami"
              className="h-full w-full object-cover transition-transform duration-700 md:group-hover:scale-110"
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/80 via-[#07101F]/10 to-[#07101F]/20" />

            <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0284C7] shadow-lg md:px-5 md:py-3 md:text-sm">
              WYNWOOD · MIAMI
            </span>

            {/* IDENTIDAD DEL PROYECTO Y FIRMA */}
            <div className="absolute inset-0 flex items-center justify-center px-8 pb-4 transition-all duration-500 md:group-hover:scale-90 md:group-hover:opacity-0">
              <div className="text-center">
                <p className="text-4xl font-light tracking-[0.12em] text-white drop-shadow-lg md:text-5xl">
                  FRIDA KAHLO
                </p>
                <p className="mt-2 text-xs font-medium tracking-[0.3em] text-white drop-shadow-lg md:text-sm">
                  WYNWOOD RESIDENCES
                </p>
              </div>

              <div className="absolute bottom-7 left-0 right-0 text-center md:bottom-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-white drop-shadow-md md:text-sm">
                  YADIRA PORTUONDO
                </p>
                <p className="mt-1 text-[8px] font-medium tracking-[0.2em] text-white/90 drop-shadow-md md:text-[9px]">
                  REALTOR® | SOUTH FLORIDA
                </p>
              </div>
            </div>

            {/* INFORMACIÓN: SOLO ESCRITORIO */}
            <div className="absolute inset-0 hidden flex-col justify-center bg-gradient-to-b from-[#07101F]/95 via-[#17263D]/95 to-[#07101F]/95 p-7 text-center opacity-0 transition-all duration-500 md:flex md:translate-y-6 md:group-hover:translate-y-0 md:group-hover:opacity-100">
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#C8A96B]">
                PROYECTO DESTACADO
              </p>

              <h3 className="mb-5 text-3xl font-bold text-white">
                Frida Kahlo Wynwood Residences
              </h3>

              <p className="mb-8 text-base leading-relaxed text-gray-200">
                Un concepto residencial en el vibrante distrito de Wynwood,
                que combina diseño, arte, estilo de vida urbano y espacios
                pensados para disfrutar Miami.
              </p>

              <span className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-6 py-4 text-sm font-bold tracking-wide text-white">
                CONOCER PROYECTO
              </span>
            </div>
          </div>

          {/* INFORMACIÓN: SOLO CELULAR */}
          <div className="bg-white p-6 md:hidden">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#C8A96B]">
              PROYECTO DESTACADO
            </p>

            <h3 className="mb-3 text-2xl font-bold text-[#1E293B]">
              Frida Kahlo Wynwood Residences
            </h3>

            <p className="mb-5 text-base leading-relaxed text-gray-600">
              Un concepto residencial en el vibrante distrito de Wynwood,
              que combina diseño, arte, estilo de vida urbano y espacios
              pensados para disfrutar Miami.
            </p>

            <span className="inline-flex w-full items-center justify-center rounded-xl bg-[#0284C7] px-5 py-4 text-sm font-bold tracking-wide text-white">
              CONOCER PROYECTO
            </span>
          </div>
        </Link>
      </article>
      )}


      {/* ARIA RESERVE MIAMI */}
      {(matchesProjectSearch("Aria Reserve Miami", "Edgewater Miami", projects.find((project) => project.href === "/proyectos/aria-reserve")?.propertyTypes)) && (
      <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
        <Link href="/proyectos/aria-reserve" className="block">
          <div className="relative h-[310px] overflow-hidden sm:h-[360px] md:h-[420px]">
            <img
              src="/proyectos/aria-reserve/fachada.jpg"
              alt="Aria Reserve Miami, Edgewater"
              className="h-full w-full object-cover transition-transform duration-700 md:group-hover:scale-110"
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/80 via-[#07101F]/10 to-[#07101F]/20" />

            <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0284C7] shadow-lg md:px-5 md:py-3 md:text-sm">
              EDGEWATER · MIAMI
            </span>

            {/* IDENTIDAD DEL PROYECTO Y FIRMA */}
            <div className="absolute inset-0 flex items-center justify-center px-8 pb-4 transition-all duration-500 md:group-hover:scale-90 md:group-hover:opacity-0">
              <div className="text-center">
                <p className="text-5xl font-extralight tracking-[0.18em] text-white drop-shadow-lg md:text-6xl">
                  ARIA
                </p>
                <p className="mt-2 text-sm font-medium tracking-[0.35em] text-white drop-shadow-lg md:text-base">
                  RESERVE MIAMI
                </p>
              </div>

              <div className="absolute bottom-7 left-0 right-0 text-center md:bottom-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-white drop-shadow-md md:text-sm">
                  YADIRA PORTUONDO
                </p>
                <p className="mt-1 text-[8px] font-medium tracking-[0.2em] text-white/90 drop-shadow-md md:text-[9px]">
                  REALTOR® | SOUTH FLORIDA
                </p>
              </div>
            </div>

            {/* INFORMACIÓN: SOLO ESCRITORIO */}
            <div className="absolute inset-0 hidden flex-col justify-center bg-gradient-to-b from-[#07101F]/95 via-[#17263D]/95 to-[#07101F]/95 p-7 text-center opacity-0 transition-all duration-500 md:flex md:translate-y-6 md:group-hover:translate-y-0 md:group-hover:opacity-100">
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#C8A96B]">
                PROYECTO DESTACADO
              </p>

              <h3 className="mb-5 text-3xl font-bold text-white">
                Aria Reserve Miami
              </h3>

              <p className="mb-8 text-base leading-relaxed text-gray-200">
                Dos torres residenciales frente a la Bahía de Biscayne,
                con arquitectura contemporánea, amenidades exclusivas
                y una ubicación privilegiada en Edgewater.
              </p>

              <span className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-6 py-4 text-sm font-bold tracking-wide text-white">
                CONOCER PROYECTO
              </span>
            </div>
          </div>

          {/* INFORMACIÓN: SOLO CELULAR */}
          <div className="bg-white p-6 md:hidden">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#C8A96B]">
              PROYECTO DESTACADO
            </p>

            <h3 className="mb-3 text-2xl font-bold text-[#1E293B]">
              Aria Reserve Miami
            </h3>

            <p className="mb-5 text-base leading-relaxed text-gray-600">
              Dos torres residenciales frente a la Bahía de Biscayne,
              con arquitectura contemporánea, amenidades exclusivas
              y una ubicación privilegiada en Edgewater.
            </p>

            <span className="inline-flex w-full items-center justify-center rounded-xl bg-[#0284C7] px-5 py-4 text-sm font-bold tracking-wide text-white">
              CONOCER PROYECTO
            </span>
          </div>
        </Link>
      </article>
      )}


      {/* TWENTYSIXTH & 2ND WYNWOOD RESIDENCES */}
      {(matchesProjectSearch("TwentySixth & 2nd Wynwood Residences", "Wynwood Miami", projects.find((project) => project.href === "/proyectos/twentysixth-2nd")?.propertyTypes)) && (
      <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
        <Link href="/proyectos/twentysixth-2nd" className="block">
          <div className="relative h-[310px] overflow-hidden sm:h-[360px] md:h-[420px]">
            <img
              src="/proyectos/twentysixth-2nd/fachada.webp"
              alt="TwentySixth & 2nd Wynwood Residences"
              className="h-full w-full object-cover transition-transform duration-700 md:group-hover:scale-110"
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/80 via-[#07101F]/10 to-[#07101F]/20" />

            <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0284C7] shadow-lg md:px-5 md:py-3 md:text-sm">
              WYNWOOD · MIAMI
            </span>

            {/* IDENTIDAD DEL PROYECTO */}
            <div className="absolute inset-0 flex items-center justify-center px-6 pb-4 transition-all duration-500 md:group-hover:scale-90 md:group-hover:opacity-0">
              <div className="text-center">
                <p className="text-3xl font-light tracking-[0.12em] text-white drop-shadow-lg md:text-4xl">
                  TWENTYSIXTH
                </p>
                <p className="mt-1 text-2xl font-light tracking-[0.15em] text-white drop-shadow-lg md:text-3xl">
                  & 2ND
                </p>
                <p className="mt-2 text-xs font-medium tracking-[0.3em] text-white drop-shadow-lg">
                  WYNWOOD RESIDENCES
                </p>
              </div>

              <div className="absolute bottom-7 left-0 right-0 text-center md:bottom-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-white drop-shadow-md md:text-sm">
                  YADIRA PORTUONDO
                </p>
                <p className="mt-1 text-[8px] font-medium tracking-[0.2em] text-white/90 drop-shadow-md md:text-[9px]">
                  REALTOR® | SOUTH FLORIDA
                </p>
              </div>
            </div>

            {/* INFORMACIÓN: SOLO ESCRITORIO */}
            <div className="absolute inset-0 hidden flex-col justify-center bg-gradient-to-b from-[#07101F]/95 via-[#17263D]/95 to-[#07101F]/95 p-7 text-center opacity-0 transition-all duration-500 md:flex md:translate-y-6 md:group-hover:translate-y-0 md:group-hover:opacity-100">
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#C8A96B]">
                PROYECTO DESTACADO
              </p>

              <h3 className="mb-5 text-2xl font-bold text-white">
                TwentySixth & 2nd Wynwood Residences
              </h3>

              <p className="mb-8 text-base leading-relaxed text-gray-200">
                Una propuesta residencial en Wynwood que integra arquitectura
                contemporánea, espacios diseñados para el estilo de vida urbano
                y una ubicación estratégica en Miami.
              </p>

              <span className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-6 py-4 text-sm font-bold tracking-wide text-white">
                CONOCER PROYECTO
              </span>
            </div>
          </div>

          {/* INFORMACIÓN: SOLO CELULAR */}
          <div className="bg-white p-6 md:hidden">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#C8A96B]">
              PROYECTO DESTACADO
            </p>

            <h3 className="mb-3 text-2xl font-bold text-[#1E293B]">
              TwentySixth & 2nd Wynwood Residences
            </h3>

            <p className="mb-5 text-base leading-relaxed text-gray-600">
              Una propuesta residencial en Wynwood que integra arquitectura
              contemporánea, espacios diseñados para el estilo de vida urbano
              y una ubicación estratégica en Miami.
            </p>

            <span className="inline-flex w-full items-center justify-center rounded-xl bg-[#0284C7] px-5 py-4 text-sm font-bold tracking-wide text-white">
              CONOCER PROYECTO
            </span>
          </div>
        </Link>
      </article>
      )}


      {/* OKAN TOWER */}
      {(matchesProjectSearch("Okan Tower", "Downtown Miami", projects.find((project) => project.href === "/proyectos/okan-tower")?.propertyTypes)) && (
      <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
        <Link href="/proyectos/okan-tower" className="block">

          <div className="relative h-[310px] overflow-hidden sm:h-[360px] md:h-[420px]">
            <img
              src="/proyectos/okan-tower/fachada.jpg"
              alt="Okan Tower, Downtown Miami"
              className="h-full w-full object-cover transition-transform duration-700 md:group-hover:scale-110"
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/80 via-[#07101F]/10 to-[#07101F]/20" />

            <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0284C7] shadow-lg md:px-5 md:py-3 md:text-sm">
              DOWNTOWN MIAMI
            </span>

            {/* LOGOTIPO Y FIRMA */}
            <div className="absolute inset-0 flex items-center justify-center px-8 pb-4 transition-all duration-500 md:group-hover:scale-90 md:group-hover:opacity-0">
              <img
                src="/proyectos/logos/okan-logo.webp"
                alt="Logotipo Okan Tower"
                className="max-h-28 w-full max-w-[230px] object-contain brightness-0 invert drop-shadow-lg md:max-h-36 md:max-w-[260px]"
              />

              <div className="absolute bottom-7 left-0 right-0 text-center md:bottom-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-white drop-shadow-md md:text-sm md:tracking-[0.16em]">
                  YADIRA PORTUONDO
                </p>
                <p className="mt-1 text-[8px] font-medium tracking-[0.2em] text-white/90 drop-shadow-md md:text-[9px] md:tracking-[0.25em]">
                  REALTOR® | SOUTH FLORIDA
                </p>
              </div>
            </div>

            {/* INFORMACIÓN: SOLO ESCRITORIO */}
            <div className="absolute inset-0 hidden flex-col justify-center bg-gradient-to-b from-[#07101F]/95 via-[#17263D]/95 to-[#07101F]/95 p-7 text-center opacity-0 transition-all duration-500 md:flex md:translate-y-6 md:group-hover:translate-y-0 md:group-hover:opacity-100">

              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#C8A96B]">
                PROYECTO DESTACADO
              </p>

              <h3 className="mb-5 text-3xl font-bold text-white">
                Okan Tower
              </h3>

              <p className="mb-8 text-base leading-relaxed text-gray-200">
                Un desarrollo de uso mixto en el corazón de Downtown Miami,
                con residencias, espacios hoteleros y amenidades de alto nivel.
              </p>

              <span className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-6 py-4 text-sm font-bold tracking-wide text-white">
                CONOCER PROYECTO
              </span>
            </div>
          </div>

          {/* INFORMACIÓN: SOLO CELULAR */}
          <div className="bg-white p-6 md:hidden">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#C8A96B]">
              PROYECTO DESTACADO
            </p>
            <h3 className="mb-3 text-2xl font-bold text-[#1E293B]">
              Okan Tower
            </h3>
            <p className="mb-5 text-base leading-relaxed text-gray-600">
              Un desarrollo de uso mixto en el corazón de Downtown Miami,
              con residencias, espacios hoteleros y amenidades de alto nivel.
            </p>
            <span className="inline-flex w-full items-center justify-center rounded-xl bg-[#0284C7] px-5 py-4 text-sm font-bold tracking-wide text-white">
              CONOCER PROYECTO
            </span>
          </div>

        </Link>
      </article>
      )}

      {/* 72 PARK */}
      {(matchesProjectSearch("72 Park", "Miami Beach", projects.find((project) => project.href === "/proyectos/72-park")?.propertyTypes)) && (
      <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
        <Link href="/proyectos/72-park" className="block">

          <div className="relative h-[310px] overflow-hidden sm:h-[360px] md:h-[420px]">
            <img
              src="/proyectos/72-park/fachada.jpg"
              alt="72 Park, Miami Beach"
              className="h-full w-full object-cover transition-transform duration-700 md:group-hover:scale-110"
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/80 via-[#07101F]/10 to-[#07101F]/20" />

            <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0284C7] shadow-lg md:px-5 md:py-3 md:text-sm">
              MIAMI BEACH
            </span>

            {/* LOGOTIPO Y FIRMA */}
            <div className="absolute inset-0 flex items-center justify-center px-8 pb-4 transition-all duration-500 md:group-hover:scale-90 md:group-hover:opacity-0">
              <img
                src="/proyectos/logos/72-park-logo.svg"
                alt="Logotipo 72 Park Miami Beach"
                className="max-h-28 w-full max-w-[250px] object-contain brightness-0 invert drop-shadow-lg md:max-h-36 md:max-w-[280px]"
              />

              <div className="absolute bottom-7 left-0 right-0 text-center md:bottom-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-white drop-shadow-md md:text-sm md:tracking-[0.16em]">
                  YADIRA PORTUONDO
                </p>
                <p className="mt-1 text-[8px] font-medium tracking-[0.2em] text-white/90 drop-shadow-md md:text-[9px] md:tracking-[0.25em]">
                  REALTOR® | SOUTH FLORIDA
                </p>
              </div>
            </div>

            {/* INFORMACIÓN: SOLO ESCRITORIO */}
            <div className="absolute inset-0 hidden flex-col justify-center bg-gradient-to-b from-[#07101F]/95 via-[#17263D]/95 to-[#07101F]/95 p-7 text-center opacity-0 transition-all duration-500 md:flex md:translate-y-6 md:group-hover:translate-y-0 md:group-hover:opacity-100">

              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#C8A96B]">
                PROYECTO DESTACADO
              </p>

              <h3 className="mb-5 text-3xl font-bold text-white">
                72 Park
              </h3>

              <p className="mb-8 text-base leading-relaxed text-gray-200">
                Un proyecto residencial contemporáneo en Miami Beach,
                con arquitectura moderna, espacios de bienestar y
                amenidades diseñadas para disfrutar.
              </p>

              <span className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-6 py-4 text-sm font-bold tracking-wide text-white">
                CONOCER PROYECTO
              </span>
            </div>
          </div>

          {/* INFORMACIÓN: SOLO CELULAR */}
          <div className="bg-white p-6 md:hidden">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#C8A96B]">
              PROYECTO DESTACADO
            </p>
            <h3 className="mb-3 text-2xl font-bold text-[#1E293B]">
              72 Park
            </h3>
            <p className="mb-5 text-base leading-relaxed text-gray-600">
              Un proyecto residencial contemporáneo en Miami Beach,
              con arquitectura moderna, espacios de bienestar y
              amenidades diseñadas para disfrutar.
            </p>
            <span className="inline-flex w-full items-center justify-center rounded-xl bg-[#0284C7] px-5 py-4 text-sm font-bold tracking-wide text-white">
              CONOCER PROYECTO
            </span>
          </div>

        </Link>
      </article>
      )}

      {/* NATIIVO FORT LAUDERDALE */}
      {matchesProjectSearch(
        "Natiivo Fort Lauderdale",
        "Fort Lauderdale",
        projects.find((project) => project.href === "/proyectos/natiivo-fort-lauderdale")?.propertyTypes
      ) && (
      <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
        <Link href="/proyectos/natiivo-fort-lauderdale" className="block">

          <div className="relative h-[310px] overflow-hidden sm:h-[360px] md:h-[420px]">
            <img
              src="/proyectos/natiivo-fort-lauderdale/fachada.jpg"
              alt="Natiivo Fort Lauderdale"
              className="h-full w-full object-cover transition-transform duration-700 md:group-hover:scale-110"
              loading="lazy"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/80 via-[#07101F]/10 to-[#07101F]/20" />

            <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0284C7] shadow-lg md:px-5 md:py-3 md:text-sm">
              FORT LAUDERDALE
            </span>

            {/* LOGOTIPO Y FIRMA */}
            <div className="absolute inset-0 flex items-center justify-center px-8 pb-4 transition-all duration-500 md:group-hover:scale-90 md:group-hover:opacity-0">
              <img
                src="/proyectos/logos/natiivo-logo.png"
                alt="Logotipo Natiivo Fort Lauderdale"
                className="max-h-28 w-full max-w-[250px] object-contain brightness-0 invert drop-shadow-lg md:max-h-36 md:max-w-[280px]"
              />

              <div className="absolute bottom-7 left-0 right-0 text-center md:bottom-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-white drop-shadow-md md:text-sm md:tracking-[0.16em]">
                  YADIRA PORTUONDO
                </p>
                <p className="mt-1 text-[8px] font-medium tracking-[0.2em] text-white/90 drop-shadow-md md:text-[9px] md:tracking-[0.25em]">
                  REALTOR® | SOUTH FLORIDA
                </p>
              </div>
            </div>

            {/* INFORMACIÓN: SOLO ESCRITORIO */}
            <div className="absolute inset-0 hidden flex-col justify-center bg-gradient-to-b from-[#07101F]/95 via-[#17263D]/95 to-[#07101F]/95 p-7 text-center opacity-0 transition-all duration-500 md:flex md:translate-y-6 md:group-hover:translate-y-0 md:group-hover:opacity-100">

              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#C8A96B]">
                PROYECTO DESTACADO
              </p>

              <h3 className="mb-5 text-3xl font-bold text-white">
                Natiivo Fort Lauderdale
              </h3>

              <p className="mb-8 text-base leading-relaxed text-gray-200">
                Una propuesta residencial de concepto contemporáneo que integra
                diseño, hospitalidad y espacios pensados para disfrutar de la
                vida urbana en el sur de Florida.
              </p>

              <span className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-6 py-4 text-sm font-bold tracking-wide text-white">
                CONOCER PROYECTO
              </span>
            </div>
          </div>

          {/* INFORMACIÓN: SOLO CELULAR */}
          <div className="bg-white p-6 md:hidden">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#C8A96B]">
              PROYECTO DESTACADO
            </p>
            <h3 className="mb-3 text-2xl font-bold text-[#1E293B]">
              Natiivo Fort Lauderdale
            </h3>
            <p className="mb-5 text-base leading-relaxed text-gray-600">
              Una propuesta residencial de concepto contemporáneo que integra
              diseño, hospitalidad y espacios pensados para disfrutar de la
              vida urbana en el sur de Florida.
            </p>
            <span className="inline-flex w-full items-center justify-center rounded-xl bg-[#0284C7] px-5 py-4 text-sm font-bold tracking-wide text-white">
              CONOCER PROYECTO
            </span>
          </div>

        </Link>
      </article>
      )}

      
{/* NEXO RESIDENCES */}
<AnimatePresence initial={false}>
  {(showAllProjects || appliedSearch.trim() !== "" || typeFilter !== "All") &&
    matchesProjectSearch(
      "NEXO Residences",
      "North Miami Beach",
      projects.find((project) => project.href === "/proyectos/nexo-residences")?.propertyTypes
    ) && (
    <motion.article
      key="nexo-residences"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1]
      }}
      className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
    >
      <Link href="/proyectos/nexo-residences" className="block">

        <div className="relative h-[310px] overflow-hidden sm:h-[360px] md:h-[420px]">
          <img
            src="/proyectos/nexo-residences/fachada.webp"
            alt="NEXO Residences, North Miami Beach"
            className="h-full w-full object-cover transition-transform duration-700 md:group-hover:scale-110"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/80 via-[#07101F]/10 to-[#07101F]/20" />

          <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0284C7] shadow-lg md:px-5 md:py-3 md:text-sm">
            NORTH MIAMI BEACH
          </span>

          {/* IDENTIDAD DEL PROYECTO Y FIRMA */}
          <div className="absolute inset-0 flex items-center justify-center px-8 pb-4 transition-all duration-500 md:group-hover:scale-90 md:group-hover:opacity-0">
            <div className="text-center">
              <p className="text-5xl font-extralight tracking-[0.18em] text-white drop-shadow-lg md:text-6xl">
                NEXO
              </p>
              <p className="mt-2 text-sm font-medium tracking-[0.35em] text-white drop-shadow-lg md:text-base">
                RESIDENCES
              </p>
            </div>

            <div className="absolute bottom-7 left-0 right-0 text-center md:bottom-8">
              <p className="text-xs font-semibold tracking-[0.14em] text-white drop-shadow-md md:text-sm md:tracking-[0.16em]">
                YADIRA PORTUONDO
              </p>
              <p className="mt-1 text-[8px] font-medium tracking-[0.2em] text-white/90 drop-shadow-md md:text-[9px] md:tracking-[0.25em]">
                REALTOR® | SOUTH FLORIDA
              </p>
            </div>
          </div>

          {/* INFORMACIÓN: SOLO ESCRITORIO */}
          <div className="absolute inset-0 hidden flex-col justify-center bg-gradient-to-b from-[#07101F]/95 via-[#17263D]/95 to-[#07101F]/95 p-7 text-center opacity-0 transition-all duration-500 md:flex md:translate-y-6 md:group-hover:translate-y-0 md:group-hover:opacity-100">

            <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#C8A96B]">
              PROYECTO DESTACADO
            </p>

            <h3 className="mb-5 text-3xl font-bold text-white">
              NEXO Residences
            </h3>

            <p className="mb-8 text-base leading-relaxed text-gray-200">
              Un concepto residencial contemporáneo que integra diseño,
              residencias amuebladas y amenidades para disfrutar de
              North Miami Beach.
            </p>

            <span className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-6 py-4 text-sm font-bold tracking-wide text-white">
              CONOCER PROYECTO
            </span>
          </div>
        </div>

        {/* INFORMACIÓN: SOLO CELULAR */}
        <div className="bg-white p-6 md:hidden">
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#C8A96B]">
            PROYECTO DESTACADO
          </p>

          <h3 className="mb-3 text-2xl font-bold text-[#1E293B]">
            NEXO Residences
          </h3>

          <p className="mb-5 text-base leading-relaxed text-gray-600">
            Un concepto residencial contemporáneo que integra diseño,
            residencias amuebladas y amenidades para disfrutar de
            North Miami Beach.
          </p>

          <span className="inline-flex w-full items-center justify-center rounded-xl bg-[#0284C7] px-5 py-4 text-sm font-bold tracking-wide text-white">
            CONOCER PROYECTO
          </span>
        </div>

      </Link>
    </motion.article>
  )}
</AnimatePresence>


      {/* DELANO RESIDENCES & HOTEL MIAMI */}
      <AnimatePresence initial={false}>
        {(showAllProjects || appliedSearch.trim() !== "" || typeFilter !== "All") &&
          matchesProjectSearch(
            "Delano Residences & Hotel Miami",
            "Downtown Miami",
            projects.find((project) => project.href === "/proyectos/delano-residences-miami")?.propertyTypes
          ) && (
        <motion.article
          key="delano-residences-miami"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1]
          }}
          className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
        >
          <Link href="/proyectos/delano-residences-miami" className="block">
            <div className="relative h-[310px] overflow-hidden sm:h-[360px] md:h-[420px]">
              <img
                src="/proyectos/delano-residences-miami/fachada.jpg"
                alt="Delano Residences & Hotel Miami, Downtown Miami"
                className="h-full w-full object-cover transition-transform duration-700 md:group-hover:scale-110"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/80 via-[#07101F]/10 to-[#07101F]/20" />

              <span className="absolute left-4 top-4 z-10 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold tracking-wide text-[#0284C7] shadow-lg md:px-5 md:py-3 md:text-sm">
                DOWNTOWN MIAMI
              </span>

              {/* IDENTIDAD DEL PROYECTO Y FIRMA */}
              <div className="absolute inset-0 flex items-center justify-center px-8 pb-4 transition-all duration-500 md:group-hover:scale-90 md:group-hover:opacity-0">
                <div className="text-center">
                  <p className="text-5xl font-extralight tracking-[0.18em] text-white drop-shadow-lg md:text-6xl">
                    DELANO
                  </p>
                  <p className="mt-2 text-sm font-medium tracking-[0.3em] text-white drop-shadow-lg md:text-base">
                    RESIDENCES & HOTEL
                  </p>
                </div>

                <div className="absolute bottom-7 left-0 right-0 text-center md:bottom-8">
                  <p className="text-xs font-semibold tracking-[0.14em] text-white drop-shadow-md md:text-sm">
                    YADIRA PORTUONDO
                  </p>
                  <p className="mt-1 text-[8px] font-medium tracking-[0.2em] text-white/90 drop-shadow-md md:text-[9px]">
                    REALTOR® | SOUTH FLORIDA
                  </p>
                </div>
              </div>

              {/* INFORMACIÓN: SOLO ESCRITORIO */}
              <div className="absolute inset-0 hidden flex-col justify-center bg-gradient-to-b from-[#07101F]/95 via-[#17263D]/95 to-[#07101F]/95 p-7 text-center opacity-0 transition-all duration-500 md:flex md:translate-y-6 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#C8A96B]">
                  PROYECTO DESTACADO
                </p>

                <h3 className="mb-5 text-3xl font-bold text-white">
                  Delano Residences & Hotel Miami
                </h3>

                <p className="mb-8 text-base leading-relaxed text-gray-200">
                  Una propuesta residencial de 90 pisos que integra diseño,
                  hospitalidad y bienestar en el corazón de Downtown Miami.
                </p>

                <span className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-6 py-4 text-sm font-bold tracking-wide text-white">
                  CONOCER PROYECTO
                </span>
              </div>
            </div>

            {/* INFORMACIÓN: SOLO CELULAR */}
            <div className="bg-white p-6 md:hidden">
              <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#C8A96B]">
                PROYECTO DESTACADO
              </p>

              <h3 className="mb-3 text-2xl font-bold text-[#1E293B]">
                Delano Residences & Hotel Miami
              </h3>

              <p className="mb-5 text-base leading-relaxed text-gray-600">
                Una propuesta residencial de 90 pisos que integra diseño,
                hospitalidad y bienestar en el corazón de Downtown Miami.
              </p>

              <span className="inline-flex w-full items-center justify-center rounded-xl bg-[#0284C7] px-5 py-4 text-sm font-bold tracking-wide text-white">
                CONOCER PROYECTO
              </span>
            </div>
          </Link>
        </motion.article>
        )}
      </AnimatePresence>


    </div>
    
    <div className="mt-12 flex justify-center">
      <button
        type="button"
        onClick={() => setShowAllProjects(!showAllProjects)}
        aria-expanded={showAllProjects}
        className="group inline-flex items-center gap-3 rounded-full border-2 border-[#0284C7] bg-white px-9 py-4 text-sm font-bold tracking-widest text-[#0284C7] shadow-sm transition-all duration-300 hover:bg-[#0284C7] hover:text-white hover:shadow-lg"
      >
        {showAllProjects ? "VER MENOS PROYECTOS" : "VER MÁS PROYECTOS"}

        <span
          className={`text-xl transition-transform duration-300 ${
            showAllProjects ? "rotate-180" : ""
          }`}
        >
          ↓
        </span>
      </button>
    </div>

  </div>
</section>




      {/* SECCIÓN DE GUÍAS - Ubicada entre Propiedades y Nosotros */}
      <section className="bg-gray-50 px-6 py-24">
        <div className="mx-auto max-w-7xl grid gap-16 lg:grid-cols-2 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }} 
            whileInView={{ opacity: 1, x: 0 }} 
            viewport={{ once: true }}
          >
            <h2 className="mb-6 text-3xl font-bold text-[#1E293B] md:text-4xl leading-tight">
              ¿ESTÁS LISTO PARA COMPRAR O VENDER TU PROPIEDAD?
            </h2>
            <p className="mb-8 text-lg text-gray-600">
              Obtén ahora nuestras guías gratuitas para compradores y vendedores.
            </p>
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Botón Compradores - Forzamos el color base */}
            <Link 
              href="/guia-comprador" 
              className="px-8 py-4 !bg-white border-2 border-[#0284C7] text-[#0284C7] font-bold rounded-xl hover:!bg-[#0284C7] hover:text-white transition duration-300 shadow-sm text-center transform hover:scale-105"
              style={{ boxShadow: 'none' }} // Esto elimina cualquier sombra residual
            >
              Descargar guía compradores
            </Link>
            
            {/* Botón Vendedores - Forzamos fondo blanco y borde */}
            <Link 
              href="/guia-vendedores" 
              className="px-8 py-4 !bg-white border-2 border-[#0284C7] text-[#0284C7] font-bold rounded-xl hover:!bg-[#0284C7] hover:text-white transition duration-300 shadow-sm text-center transform hover:scale-105"
            >
              Descargar guía vendedores
            </Link>
          </div>
          </motion.div>

          {/* CONTENEDOR DE LA IMAGEN - AJUSTADO PARA MAYOR TAMAÑO */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            whileInView={{ opacity: 1, scale: 1 }} 
            viewport={{ once: true }}
            className="flex justify-center items-center py-4"
          >
            {/* Cambiamos max-w-lg por max-w-xl para más tamaño */}
            <div className="relative w-full max-w-xl transition-transform duration-500 hover:scale-105">
              <img 
                src="/guias-ebook.png" 
                alt="Guías inmobiliarias en dispositivos móviles" 
                className="w-full h-auto drop-shadow-2xl" 
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="bg-white px-6 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <img
              src="/yadira-professional.png"
              alt="Yadira Portuondo - Asesora de Bienes Raíces"
              className="rounded-3xl w-full object-cover shadow-2xl"
              loading="lazy"
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#E0F2FE] px-4 py-1.5 text-sm font-bold text-[#0284C7]">
              <Star size={16} fill="currentColor" /> Conoce a tu asesora
            </div>
            <h2 className="mb-6 text-3xl font-bold leading-tight text-[#1E293B] md:text-4xl">
              Más que vender casas, ayudo a construir hogares y futuros.
            </h2>
            <div className="space-y-4 text-lg text-gray-600">
              <p>
                Soy Yadira Portuondo, tu aliada en el mercado inmobiliario de Miami. Mi objetivo es hacer que el proceso de comprar, vender o rentar sea sencillo, claro y sin estrés para ti y tu familia.
              </p>
              <p>
                Conozco las mejores zonas escolares, los vecindarios más seguros y las oportunidades de inversión más sólidas. Te ofrezco una atención cálida, en tu idioma, y enfocada 100% en tus necesidades.
              </p>
            </div>
            <div className="mt-8">
              <a href="https://wa.me/13056290218" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-8 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#0369A1] hover:shadow-lg">
                Hablemos por WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* WHY CHOOSE YADIRA */}
      <section className="bg-[#1E293B] px-6 py-24 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">¿Por qué elegir mis servicios?</h2>
            <p className="mt-4 text-gray-300 text-lg">Un enfoque profesional y humano para cuidar tu patrimonio.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              { title: "Asesoría Completa", desc: "Te guío desde la pre-aprobación del crédito hasta el día que recibes tus llaves." },
              { title: "Conocimiento Local", desc: "Vivo y respiro Miami. Te ayudaré a encontrar la zona perfecta para tu estilo de vida." },
              { title: "Negociación a tu Favor", desc: "Lucho por conseguirte el mejor trato posible, protegiendo siempre tus intereses económicos." }
            ].map((card, idx) => (
              <div key={idx} className="rounded-2xl bg-[#334155] p-8 transition duration-300 hover:-translate-y-1 hover:bg-[#475569] shadow-lg">
                <CheckCircle className="mb-5 h-10 w-10 text-[#38BDF8]" />
                <h3 className="mb-3 text-xl font-bold">{card.title}</h3>
                <p className="text-gray-300 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-[#E2E8F0] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-[#1E293B] md:text-4xl">Familias Felices</h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {[
              { name: "Familia Martinez", role: "Compradores Primera Casa", review: "Yadira tuvo muchísima paciencia con nosotros. Nos explicó todo el proceso para primeros compradores y nos ayudó a conseguir la casa de nuestros sueños." },
              { name: "Daniel Thompson", role: "Vendedor", review: "Vendimos nuestra casa muy rápido y a excelente precio. Sus consejos sobre cómo arreglar la casa para las fotos fueron clave." },
              { name: "Isabella Cruz", role: "Inversionista", review: "Muy profesional y directa. Me ayudó a encontrar un apartamento con buen retorno de renta en una excelente zona." }
            ].map((testimonial, idx) => (
              <div key={idx} className="rounded-2xl bg-white p-8 shadow-md border border-gray-100">
                <div className="mb-4 flex gap-1 text-[#F59E0B]">
                  <Star size={20} fill="currentColor"/><Star size={20} fill="currentColor"/><Star size={20} fill="currentColor"/><Star size={20} fill="currentColor"/><Star size={20} fill="currentColor"/>
                </div>
                <p className="mb-6 text-gray-600 leading-relaxed text-base">"{testimonial.review}"</p>
                <div>
                  <p className="font-bold text-[#1E293B]">{testimonial.name}</p>
                  <p className="text-sm font-medium text-[#0284C7]">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM SECTION */}
      <section className="bg-white px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <InstagramIcon className="mx-auto mb-4 h-10 w-10 text-[#0284C7]" />
            <h2 className="text-3xl font-bold text-[#1E293B]">Síguenos en Redes Sociales</h2>
            <p className="mt-3 text-gray-600">Tips, nuevas propiedades y el día a día del mercado inmobiliario.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((num) => (
              <a key={num} href="https://www.instagram.com/yadiraportuondorealtor/" target="_blank" rel="noreferrer" className="group relative block overflow-hidden rounded-2xl aspect-square bg-gray-100 shadow-sm">
                <img src={`/instagram${num}.png`} alt={`Publicación Instagram ${num}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" loading="lazy" />
                <div className="absolute inset-0 bg-[#0284C7]/60 opacity-0 transition duration-300 group-hover:opacity-100 flex items-center justify-center">
                  <span className="text-white font-bold tracking-wide">VER POST</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="bg-[#E2E8F0] px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <div className="flex flex-col justify-center">
            <h2 className="mb-6 text-3xl font-bold text-[#1E293B] md:text-4xl">¿Listo para empezar?</h2>
            <p className="mb-10 text-lg text-gray-600">
              Escríbeme sin compromiso. Me encantaría escuchar qué estás buscando y explicarte cómo puedo ayudarte a lograrlo.
            </p>
            <div className="space-y-6 text-base font-medium text-[#1E293B]">
              <a href="#" className="flex items-center gap-4 hover:text-[#0284C7]">
                <div className="bg-white p-3 rounded-full shadow-sm"><MapPin size={24} className="text-[#0284C7]" /></div>
                Miami, Florida
              </a>
              <a href="tel:+13056290218" className="flex items-center gap-4 hover:text-[#0284C7]">
                <div className="bg-white p-3 rounded-full shadow-sm"><Phone size={24} className="text-[#0284C7]" /></div>
                +1 (305) 629-0218
              </a>
              <a href="mailto:info@yadiraportuondo.com" className="flex items-center gap-4 hover:text-[#0284C7]">
                <div className="bg-white p-3 rounded-full shadow-sm"><Mail size={24} className="text-[#0284C7]" /></div>
                info@yadiraportuondo.com
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-xl border border-gray-100">
            <form className="space-y-5" onSubmit={(e) => {
                e.preventDefault();
                setIsSending(true);
                const msg = `Hola Yadira.\nMi nombre es: ${name}\nEmail: ${email}\nTel: ${phone}\n\nEstoy interesado en:\n${message}`;
                window.open(`https://wa.me/13056290218?text=${encodeURIComponent(msg)}`, "_blank");
                setTimeout(() => setIsSending(false), 2000); // Restablece el botón después de 2 segundos
              }}>
              <h3 className="text-2xl font-bold text-[#1E293B] mb-2">Envía un mensaje</h3>
              <p className="text-gray-500 text-sm mb-6">Completa tus datos y te responderé lo antes posible.</p>
              
              <input
                type="text"
                placeholder="Nombre Completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl bg-gray-50 px-4 py-3.5 text-gray-800 outline-none border border-gray-200 focus:border-[#0284C7] focus:bg-white transition"
              />
              <div className="grid gap-5 md:grid-cols-2">
                <input
                  type="email"
                  placeholder="Correo Electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl bg-gray-50 px-4 py-3.5 text-gray-800 outline-none border border-gray-200 focus:border-[#0284C7] focus:bg-white transition"
                />
                <input
                  type="tel"
                  placeholder="Teléfono"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl bg-gray-50 px-4 py-3.5 text-gray-800 outline-none border border-gray-200 focus:border-[#0284C7] focus:bg-white transition"
                />
              </div>
              <textarea
                placeholder="Cuéntame, ¿Buscas comprar, vender o rentar?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                required
                className="w-full resize-none rounded-xl bg-gray-50 px-4 py-3.5 text-gray-800 outline-none border border-gray-200 focus:border-[#0284C7] focus:bg-white transition"
              />
              <button 
                type="submit" 
                disabled={isSending}
                className="w-full rounded-xl bg-[#0284C7] px-6 py-4 text-base font-bold text-white transition hover:bg-[#0369A1] shadow-md hover:shadow-lg disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isSending ? "ENVIANDO..." : "ENVIAR MENSAJE"}
              </button>
            </form>
          </div>
        </div>
      </section>




{/* FOOTER */}
<footer className="bg-[#0B1220] px-6 pt-10 text-gray-300">
  {/* CONTENIDO PRINCIPAL */}
  <div className="mx-auto max-w-6xl">
    <div className="grid grid-cols-1 items-start gap-10 pb-9 md:grid-cols-[1.25fr_0.75fr_1fr] md:gap-12 lg:gap-16">

      {/* MARCA PERSONAL */}
      <div className="min-w-0">
        <Link href="#home" className="mb-4 inline-flex items-center gap-3">
          <HomeIcon className="h-7 w-7 shrink-0 text-[#38BDF8]" />
          <span className="text-2xl font-bold tracking-tight text-white">
            YADIRA PORTUONDO
          </span>
        </Link>

        <p className="mb-5 max-w-sm text-sm leading-7 text-gray-400">
          Asesoría inmobiliaria profesional, transparente y personalizada
          para acompañarte en tus decisiones inmobiliarias en Miami y el
          Sur de Florida.
        </p>

        <div className="flex gap-3">
          <a
            href="https://www.instagram.com/yadiraportuondorealtor/"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-700 text-gray-300 transition hover:border-[#C8A96B] hover:text-[#C8A96B]"
          >
            <InstagramIcon className="h-5 w-5" />
          </a>

          <a
            href="https://wa.me/13056290218"
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-700 text-gray-300 transition hover:border-[#C8A96B] hover:text-[#C8A96B]"
          >
            <MessageCircle size={20} />
          </a>
        </div>
      </div>

      {/* NAVEGACIÓN */}
      <div className="md:pl-2">
        <h4 className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-[#C8A96B]">
          Explora
        </h4>

        <ul className="space-y-3 text-sm text-gray-400">
          <li><Link href="#home" className="transition hover:text-white">Inicio</Link></li>
          <li><Link href="#properties" className="transition hover:text-white">Propiedades</Link></li>
          <li><Link href="#projects" className="transition hover:text-white">Proyectos de inversión</Link></li>
          <li><Link href="#about" className="transition hover:text-white">Sobre mí</Link></li>
          <li><Link href="#contact" className="transition hover:text-white">Contacto</Link></li>
        </ul>
      </div>

      
{/* CONTACTO */}
<div className="md:pl-2 md:text-right">
  <h4 className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-[#C8A96B]">
    Contacto
  </h4>

  <p className="mb-2 text-sm text-gray-400">
    Atención personalizada
  </p>

  <a
    href="https://wa.me/13056290218"
    target="_blank"
    rel="noreferrer"
    className="text-xl font-semibold text-white transition hover:text-[#C8A96B]"
  >
    +1 (305) 629-0218
  </a>

  <p className="mt-5 text-sm leading-6 text-gray-400">
    Miami y Sur de Florida
  </p>
</div>

    </div>
  </div>

  {/* BROKERAGE - FRANJA DE CONTRASTE */}
  <div className="-mx-6 bg-[#17263D] px-6">
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 py-6 sm:flex-row">

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C8A96B]">
          Brokerage
        </p>

        <p className="mt-2 text-lg font-semibold text-white">
          Universal Realty Group
        </p>

        <p className="mt-1 text-sm text-gray-300">
          Firma de corretaje inmobiliario
        </p>
      </div>

      <div className="flex h-20 w-64 items-center justify-center overflow-hidden translate-x-12 bg-transparent">
  <img
    src="/universal-realty-group.png"
    alt="Universal Realty Group"
    className="h-full w-full scale-[2.3] object-contain mix-blend-screen"
  />
</div>
    </div>
  </div>

  {/* COPYRIGHT */}
  <div className="border-t border-gray-800">
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 py-5 text-center text-xs text-gray-500 sm:flex-row sm:text-left">
      <p>
        © {new Date().getFullYear()} Yadira Portuondo. Todos los derechos reservados.
      </p>

      <p>Miami, Florida · Real Estate</p>
    </div>
  </div>
</footer>




      {/* WHATSAPP FLOATING BUTTON */}
      <a
        href="https://wa.me/13056290218"
        target="_blank"
        rel="noreferrer"
        aria-label="Contactar por WhatsApp"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_4px_14px_0_rgba(37,211,102,0.39)] transition-transform duration-300 hover:scale-110"
      >
        <MessageCircle size={28} />
      </a>
    </main>
  );
}