"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  LogOut,
  Building2,
  Home,
  Users,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import ImageUploader from "@/components/ImageUploader";

const ADMIN_EMAIL = "yadiraportuondos@gmail.com";

// Inventario anterior: se conserva para no alterar los desarrollos ya registrados.
type ExistingProperty = {
  id: string | number;
  title?: string | null;
  price?: string | null;
  location?: string | null;
  image?: string | null;
  images?: string[] | null;
  beds?: string | null;
  baths?: string | null;
  Pies2?: string | null;
  type?: string | null;
  description?: string | null;
};

type ExistingForm = {
  title: string;
  price: string;
  location: string;
  image: string;
  beds: string;
  baths: string;
  Pies2: string;
  type: string;
  description: string;
};

const EMPTY_EXISTING_FORM: ExistingForm = {
  title: "",
  price: "",
  location: "",
  image: "",
  beds: "",
  baths: "",
  Pies2: "",
  type: "",
  description: "",
};

type ListingStatus = "available" | "under_contract" | "sold" | "rented" | "inactive";
type Operation = "sale" | "rent";
type PropertyType =
  | "apartment"
  | "house"
  | "condo"
  | "townhouse"
  | "multi_family"
  | "land"
  | "commercial";

type PropertyListing = {
  id: string;
  created_at: string;
  updated_at: string;
  slug: string | null;
  title: string;
  description: string | null;
  operation: Operation;
  property_type: PropertyType;
  price: number;
  currency: "USD";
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
  amenities: string[];
  main_image: string | null;
  images: string[];
  video_url: string | null;
  virtual_tour_url: string | null;
  latitude: number | null;
  longitude: number | null;
  status: ListingStatus;
  is_published: boolean;
  featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
};

type Lead = {
  id: string | number;
  created_at?: string | null;
  full_name?: string | null;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  source?: string | null;
  interest?: string | null;
  message?: string | null;
  consent?: boolean | null;
};

const LEAD_SOURCE_LABELS: Record<string, string> = {
  buyer_guide: "Guía para compradores",
  seller_guide: "Guía para vendedores",
  property_search_request: "Búsqueda personalizada",
  seller_valuation_request: "Valoración de propiedad",
};

const LEAD_INTEREST_LABELS: Record<string, string> = {
  buy: "Comprar",
  sell: "Vender",
  rent: "Alquilar",
  investment: "Inversión",
  valuation: "Conocer el valor",
};

type ListingForm = {
  title: string;
  description: string;
  operation: Operation;
  property_type: PropertyType;
  price: string;
  price_period: "monthly" | "weekly" | "nightly";
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  postal_code: string;
  beds: string;
  baths: string;
  half_baths: string;
  sqft: string;
  lot_sqft: string;
  year_built: string;
  parking_spaces: string;
  garage_spaces: string;
  amenities: string;
  video_url: string;
  virtual_tour_url: string;
  latitude: string;
  longitude: string;
  status: ListingStatus;
  is_published: boolean;
  featured: boolean;
  seo_title: string;
  seo_description: string;
};

const EMPTY_LISTING_FORM: ListingForm = {
  title: "",
  description: "",
  operation: "sale",
  property_type: "apartment",
  price: "",
  price_period: "monthly",
  address: "",
  neighborhood: "",
  city: "",
  state: "",
  postal_code: "",
  beds: "",
  baths: "",
  half_baths: "",
  sqft: "",
  lot_sqft: "",
  year_built: "",
  parking_spaces: "",
  garage_spaces: "",
  amenities: "",
  video_url: "",
  virtual_tour_url: "",
  latitude: "",
  longitude: "",
  status: "available",
  is_published: false,
  featured: false,
  seo_title: "",
  seo_description: "",
};

const INPUT_CLASS = "w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-100";
const LABEL_CLASS = "mb-1.5 block text-sm font-semibold text-gray-700";

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function optionalNumber(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  apartment: "Apartamento",
  house: "Casa",
  condo: "Condominio",
  townhouse: "Townhouse",
  multi_family: "Multifamiliar",
  land: "Terreno",
  commercial: "Comercial",
};

const STATUS_LABELS: Record<ListingStatus, string> = {
  available: "Disponible",
  under_contract: "Bajo contrato",
  sold: "Vendida",
  rented: "Alquilada",
  inactive: "Inactiva",
};

function truncateSeoText(value: string, maxLength: number) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;
  const shortened = text.slice(0, maxLength - 1);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, lastSpace > 0 ? lastSpace : shortened.length).trim()}…`;
}

function getListingSeoLocation(form: ListingForm) {
  const neighborhood = form.neighborhood.trim();
  const city = form.city.trim();
  const state = form.state.trim();

  // Cuando el sector está dentro del área metropolitana indicada como ciudad,
  // lo expresamos sin repetir ni confundir ambos datos.
  const locality = neighborhood
    ? city && city.toLowerCase() !== neighborhood.toLowerCase()
      ? `${neighborhood}, área de ${city}`
      : neighborhood
    : city;

  return [locality, state].filter(Boolean).join(", ");
}

function generateListingSeoTitle(form: ListingForm) {
  const operationLabel = form.operation === "rent" ? "en alquiler" : "en venta";
  const propertyType = PROPERTY_TYPE_LABELS[form.property_type];
  const neighborhood = form.neighborhood.trim();
  const city = form.city.trim();
  const titleLocation = neighborhood
    ? city && city.toLowerCase() !== neighborhood.toLowerCase()
      ? `${neighborhood}, ${city}`
      : neighborhood
    : city;
  const title = `${propertyType} ${operationLabel}${titleLocation ? ` en ${titleLocation}` : ""} | Yadira Portuondo`;
  return truncateSeoText(title, 70);
}

function generateListingSeoDescription(form: ListingForm) {
  const operationLabel = form.operation === "rent" ? "alquiler" : "venta";
  const propertyType = PROPERTY_TYPE_LABELS[form.property_type].toLowerCase();
  const location = getListingSeoLocation(form);
  const details: string[] = [];

  if (form.beds.trim()) {
    const beds = Number(form.beds);
    details.push(`${form.beds.trim()} ${beds === 1 ? "habitación" : "habitaciones"}`);
  }

  if (form.baths.trim()) {
    const baths = Number(form.baths);
    details.push(`${form.baths.trim()} ${baths === 1 ? "baño completo" : "baños completos"}`);
  }

  if (form.half_baths.trim()) {
    const halfBaths = Number(form.half_baths);
    details.push(`${form.half_baths.trim()} ${halfBaths === 1 ? "medio baño" : "medios baños"}`);
  }

  if (form.sqft.trim()) {
    details.push(`${Number(form.sqft).toLocaleString("en-US")} pies²`);
  }

  const detailSentence = details.length ? `Cuenta con ${details.join(", ")}.` : "";
  const address = form.address.trim();
  const addressSentence = address ? `Dirección: ${address}.` : "";
  const intro = `${propertyType} en ${operationLabel}${location ? ` en ${location}` : ""}.`;
  const closing = "Asesoría con Yadira Portuondo, REALTOR® en Miami.";
  const candidates = [intro, detailSentence, addressSentence, closing].filter(Boolean);

  // Priorizamos ubicación y características verificables; añadimos la descripción
  // original solo si todavía cabe dentro del límite recomendado para buscadores.
  let result = candidates.join(" ");
  const sourceDescription = form.description.trim().replace(/\s+/g, " ");
  if (sourceDescription) {
    const withDescription = `${intro} ${detailSentence} ${sourceDescription} ${closing}`.replace(/\s+/g, " ").trim();
    if (withDescription.length <= 165) result = withDescription;
  }

  return truncateSeoText(result, 165);
}

export default function AdminPanel() {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [isAuth, setIsAuth] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [adminName, setAdminName] = useState("Yadira Portuondo");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<"developments" | "listings" | "leads">("listings");
  const [message, setMessage] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadSearch, setLeadSearch] = useState("");

  // Administración del inventario anterior (tabla properties).
  const [properties, setProperties] = useState<ExistingProperty[]>([]);
  const [editingExistingId, setEditingExistingId] = useState<string | number | null>(null);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [existingForm, setExistingForm] = useState<ExistingForm>(EMPTY_EXISTING_FORM);
  const [savingExisting, setSavingExisting] = useState(false);

  // Administración del nuevo inventario público (tabla property_listings).
  const [listings, setListings] = useState<PropertyListing[]>([]);
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [listingImages, setListingImages] = useState<string[]>([]);
  const [mainImage, setMainImage] = useState("");
  const [listingForm, setListingForm] = useState<ListingForm>(EMPTY_LISTING_FORM);
  const [savingListing, setSavingListing] = useState(false);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) console.error("Error al comprobar la sesión:", error.message);
      if (!active) return;

      const currentUser = data.session?.user;
      const currentEmail = currentUser?.email?.toLowerCase();
      const metadata = currentUser?.user_metadata ?? {};
      setAdminName(String(metadata.full_name ?? metadata.name ?? "Yadira Portuondo"));
      setAvatarUrl(typeof metadata.avatar_url === "string" ? metadata.avatar_url : typeof metadata.picture === "string" ? metadata.picture : null);
      setIsAuth(currentEmail === ADMIN_EMAIL);
      setAuthReady(true);
    };

    void restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user;
      const currentEmail = currentUser?.email?.toLowerCase();
      const metadata = currentUser?.user_metadata ?? {};
      setAdminName(String(metadata.full_name ?? metadata.name ?? "Yadira Portuondo"));
      setAvatarUrl(typeof metadata.avatar_url === "string" ? metadata.avatar_url : typeof metadata.picture === "string" ? metadata.picture : null);
      const authorized = currentEmail === ADMIN_EMAIL;
      setIsAuth(authorized);

      if (!authorized) {
        setProperties([]);
        setListings([]);
        setLeads([]);
        setEditingExistingId(null);
        setEditingListingId(null);
        setExistingImages([]);
        setListingImages([]);
        setExistingForm(EMPTY_EXISTING_FORM);
        setListingForm(EMPTY_LISTING_FORM);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadExistingProperties = useCallback(async () => {
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error al cargar desarrollos:", error.message);
      setMessage("No fue posible cargar los desarrollos existentes: " + error.message);
      return;
    }
    setProperties((data ?? []) as ExistingProperty[]);
  }, []);

  const loadListings = useCallback(async () => {
    const { data, error } = await supabase
      .from("property_listings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error al cargar propiedades individuales:", error.message);
      setMessage("No fue posible cargar el inventario inmobiliario: " + error.message);
      return;
    }
    setListings((data ?? []) as PropertyListing[]);
  }, []);

  const loadLeads = useCallback(async () => {
    setLeadsLoading(true);

    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    setLeadsLoading(false);

    if (error) {
      console.error("Error al cargar clientes potenciales:", error.message);
      setMessage("No fue posible cargar los clientes potenciales: " + error.message);
      return;
    }

    setLeads((data ?? []) as Lead[]);
  }, []);

  useEffect(() => {
    if (isAuth) {
      void loadExistingProperties();
      void loadListings();
      void loadLeads();
    }
  }, [isAuth, loadExistingProperties, loadListings, loadLeads]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setMessage("Esta cuenta no está autorizada para administrar propiedades.");
      return;
    }

    setAuthLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setAuthLoading(false);

    if (error) {
      setMessage("No fue posible iniciar sesión. Verifica el correo y la contraseña.");
      return;
    }

    if (data.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
      await supabase.auth.signOut();
      setIsAuth(false);
      setMessage("Esta cuenta no está autorizada para administrar propiedades.");
      return;
    }

    setPassword("");
    setIsAuth(true);
    setMessage("");
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setMessage("No fue posible cerrar la sesión: " + error.message);
      return;
    }

    setIsAuth(false);
    setProperties([]);
    setListings([]);
    setLeads([]);
    resetExistingForm();
    resetListingForm();
    setMessage("");
  };

  function resetExistingForm() {
    setEditingExistingId(null);
    setExistingForm(EMPTY_EXISTING_FORM);
    setExistingImages([]);
  }

  function resetListingForm() {
    setEditingListingId(null);
    setListingForm(EMPTY_LISTING_FORM);
    setListingImages([]);
    setMainImage("");
  }

  const saveExistingProperty = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setSavingExisting(true);

    const dataToSave = {
      title: existingForm.title.trim(),
      price: existingForm.price.trim(),
      location: existingForm.location.trim(),
      image: existingForm.image.trim() || existingImages[0] || "",
      images: existingImages,
      beds: existingForm.beds.trim(),
      baths: existingForm.baths.trim(),
      Pies2: existingForm.Pies2.trim(),
      type: existingForm.type,
      description: existingForm.description.trim(),
    };

    const result = editingExistingId !== null
      ? await supabase.from("properties").update(dataToSave).eq("id", editingExistingId)
      : await supabase.from("properties").insert([dataToSave]);

    setSavingExisting(false);
    if (result.error) {
      setMessage((editingExistingId !== null ? "Error al actualizar: " : "Error al guardar: ") + result.error.message);
      return;
    }

    setMessage(editingExistingId !== null ? "Desarrollo actualizado correctamente." : "Desarrollo guardado correctamente.");
    resetExistingForm();
    await loadExistingProperties();
  };

  const editExistingProperty = (property: ExistingProperty) => {
    setEditingExistingId(property.id);
    setExistingForm({
      title: property.title ?? "",
      price: property.price ?? "",
      location: property.location ?? "",
      image: property.image ?? "",
      beds: property.beds ?? "",
      baths: property.baths ?? "",
      Pies2: property.Pies2 ?? "",
      type: property.type ?? "",
      description: property.description ?? "",
    });
    setExistingImages(Array.isArray(property.images) ? property.images : []);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteExistingProperty = async (id: string | number) => {
    if (!window.confirm("¿Seguro que deseas eliminar este desarrollo? Esta acción no se puede deshacer.")) return;
    const { error } = await supabase.from("properties").delete().eq("id", id);
    if (error) {
      setMessage("Error al eliminar el desarrollo: " + error.message);
      return;
    }
    setMessage("Desarrollo eliminado correctamente.");
    await loadExistingProperties();
  };

  const saveListing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    const parsedPrice = Number(listingForm.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setMessage("Ingresa un precio válido en dólares estadounidenses.");
      return;
    }
    if (!listingForm.title.trim() || !listingForm.city.trim() || !listingForm.state.trim()) {
      setMessage("Completa el título, la ciudad y el estado.");
      return;
    }

    setSavingListing(true);

    const amenities = listingForm.amenities
      .split(/[,\n]/)
      .map((item) => item.trim())
      .filter(Boolean);

    const generatedSlug = slugify(listingForm.title);
    const payload = {
      slug: generatedSlug || null,
      title: listingForm.title.trim(),
      description: listingForm.description.trim() || null,
      operation: listingForm.operation,
      property_type: listingForm.property_type,
      price: parsedPrice,
      currency: "USD" as const,
      price_period: listingForm.operation === "rent" ? listingForm.price_period : null,
      address: listingForm.address.trim() || null,
      neighborhood: listingForm.neighborhood.trim() || null,
      city: listingForm.city.trim(),
      state: listingForm.state.trim(),
      postal_code: listingForm.postal_code.trim() || null,
      beds: optionalNumber(listingForm.beds),
      baths: optionalNumber(listingForm.baths),
      half_baths: optionalNumber(listingForm.half_baths),
      sqft: optionalNumber(listingForm.sqft),
      lot_sqft: optionalNumber(listingForm.lot_sqft),
      year_built: optionalNumber(listingForm.year_built),
      parking_spaces: optionalNumber(listingForm.parking_spaces),
      garage_spaces: optionalNumber(listingForm.garage_spaces),
      amenities,
      main_image: mainImage || listingImages[0] || null,
      images: listingImages,
      video_url: listingForm.video_url.trim() || null,
      virtual_tour_url: listingForm.virtual_tour_url.trim() || null,
      latitude: optionalNumber(listingForm.latitude),
      longitude: optionalNumber(listingForm.longitude),
      status: listingForm.status,
      is_published: listingForm.is_published,
      featured: listingForm.featured,
      seo_title: listingForm.seo_title.trim() || generateListingSeoTitle(listingForm),
      seo_description: listingForm.seo_description.trim() || generateListingSeoDescription(listingForm),
      updated_at: new Date().toISOString(),
    };

    const result = editingListingId
      ? await supabase.from("property_listings").update(payload).eq("id", editingListingId)
      : await supabase.from("property_listings").insert([payload]);

    setSavingListing(false);
    if (result.error) {
      const duplicateSlug = result.error.code === "23505";
      setMessage(duplicateSlug
        ? "Ya existe una propiedad con una URL similar. Cambia ligeramente el título para generar otra URL."
        : "No fue posible guardar la propiedad: " + result.error.message);
      return;
    }

    setMessage(editingListingId
      ? "Propiedad individual actualizada correctamente."
      : listingForm.is_published
        ? "Propiedad guardada y publicada correctamente."
        : "Propiedad guardada como borrador.");
    resetListingForm();
    await loadListings();
  };

  const editListing = (listing: PropertyListing) => {
    setEditingListingId(listing.id);
    setListingForm({
      title: listing.title ?? "",
      description: listing.description ?? "",
      operation: listing.operation,
      property_type: listing.property_type,
      price: String(listing.price ?? ""),
      price_period: listing.price_period ?? "monthly",
      address: listing.address ?? "",
      neighborhood: listing.neighborhood ?? "",
      city: listing.city ?? "Miami",
      state: listing.state ?? "Florida",
      postal_code: listing.postal_code ?? "",
      beds: listing.beds === null ? "" : String(listing.beds),
      baths: listing.baths === null ? "" : String(listing.baths),
      half_baths: listing.half_baths === null ? "" : String(listing.half_baths),
      sqft: listing.sqft === null ? "" : String(listing.sqft),
      lot_sqft: listing.lot_sqft === null ? "" : String(listing.lot_sqft),
      year_built: listing.year_built === null ? "" : String(listing.year_built),
      parking_spaces: listing.parking_spaces === null ? "" : String(listing.parking_spaces),
      garage_spaces: listing.garage_spaces === null ? "" : String(listing.garage_spaces),
      amenities: Array.isArray(listing.amenities) ? listing.amenities.join(", ") : "",
      video_url: listing.video_url ?? "",
      virtual_tour_url: listing.virtual_tour_url ?? "",
      latitude: listing.latitude === null ? "" : String(listing.latitude),
      longitude: listing.longitude === null ? "" : String(listing.longitude),
      status: listing.status,
      is_published: listing.is_published,
      featured: listing.featured,
      seo_title: listing.seo_title ?? "",
      seo_description: listing.seo_description ?? "",
    });
    setListingImages(Array.isArray(listing.images) ? listing.images : []);
    setMainImage(listing.main_image ?? "");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteListing = async (id: string) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta propiedad? Esta acción no se puede deshacer.")) return;
    const { error } = await supabase.from("property_listings").delete().eq("id", id);
    if (error) {
      setMessage("No fue posible eliminar la propiedad: " + error.message);
      return;
    }
    setMessage("Propiedad eliminada correctamente.");
    if (editingListingId === id) resetListingForm();
    await loadListings();
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
        <p className="text-gray-600">Comprobando acceso...</p>
      </div>
    );
  }

  if (!isAuth) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07101F] px-4 py-10 sm:px-6">
        {/* Imagen genérica de Miami: guardar como public/miami-admin.jpg */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/miami-admin.jpg')" }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[#07101F]/55" />

        <section className="relative z-10 w-full max-w-md rounded-3xl border border-white/50 bg-white/95 px-7 py-10 shadow-2xl shadow-black/30 backdrop-blur-sm sm:px-10">
          <form onSubmit={handleLogin} className="w-full">
            <div className="mb-9 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B89A5A]">Yadira Portuondo</p>
              <span className="mx-auto mt-5 block h-px w-14 bg-[#C8A96B]" />
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#3E4573]">Acceso privado</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#07101F]">Bienvenida</h1>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Ingresa con la cuenta autorizada para administrar el inventario inmobiliario.
              </p>
            </div>

            <label className="mb-2 block text-sm font-semibold text-[#252944]" htmlFor="admin-email">Correo electrónico</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
              className="mb-5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-[#07101F] outline-none transition placeholder:text-slate-400 focus:border-[#3E4573] focus:ring-4 focus:ring-[#3E4573]/10"
            />

            <label className="mb-2 block text-sm font-semibold text-[#252944]" htmlFor="admin-password">Contraseña</label>
            <div className="relative mb-5">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-[#07101F] outline-none transition placeholder:text-slate-400 focus:border-[#3E4573] focus:ring-4 focus:ring-[#3E4573]/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-[#252944]"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {message && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-[#252944] px-5 py-4 text-sm font-semibold tracking-wide text-white shadow-lg shadow-[#252944]/20 transition hover:bg-[#3E4573] focus:outline-none focus:ring-4 focus:ring-[#3E4573]/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {authLoading ? "INGRESANDO..." : "INICIAR SESIÓN"}
            </button>

            <div className="mt-8 flex items-center gap-3">
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">Acceso seguro</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#07101F]">
      {/* Mismo fondo y tratamiento visual que la pantalla de inicio de sesión. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/miami-admin.jpg')" }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#07101F]/55" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="relative z-20 w-full border-b border-white/10 border-t-2 border-t-[#C8A96B] bg-[#252944] text-white shadow-lg shadow-[#07101F]/15">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-5 py-3.5 sm:flex-row md:px-8">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="h-10 w-[3px] rounded-full bg-[#C8A96B]" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white">MÓDULO DE ADMINISTRACIÓN</p>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#D8C18F]">Realtor · Miami · Florida</p>
              </div>
            </div>

            <div className="flex w-full min-w-0 flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-3 sm:w-auto sm:justify-end sm:border-0 sm:pt-0">
              <img
                src="/yadira-favicon.png"
                alt="Yadira Portuondo"
                className="h-12 w-12 shrink-0 rounded-full border-2 border-[#C8A96B] object-cover shadow-md"
              />
              <div className="min-w-0">
                <p className="max-w-[190px] truncate text-sm font-semibold text-white">{adminName}</p>
                <p className="max-w-[190px] truncate text-xs text-white/65">{ADMIN_EMAIL}</p>
              </div>
              <span className="mx-1 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 text-[11px] font-medium text-emerald-100">
                <span className="h-2 w-2 rounded-full bg-emerald-400" /> Sesión activa
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-white/[0.07] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:border-[#C8A96B] hover:bg-white/15"
              >
                <LogOut size={15} /> Cerrar sesión
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-3xl flex-1 px-5 pb-10 pt-7 md:px-6 md:pt-8">
        <div className="rounded-3xl border border-white/70 bg-white/95 p-5 shadow-2xl shadow-black/20 backdrop-blur-sm md:p-7">
        <div className="mb-6 border-l-[3px] border-[#C8A96B] pl-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#3E4573]">Panel de administración</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#07101F] md:text-3xl">Inventario inmobiliario</h1>
          <p className="mt-1 text-sm text-slate-600">Gestiona propiedades y desarrollos en Miami, Florida.</p>
        </div>
        <nav className="mb-7 flex flex-wrap gap-2 rounded-2xl border border-white/80 bg-white/95 p-2 shadow-lg shadow-[#07101F]/10 backdrop-blur-sm" aria-label="Secciones del administrador">
          <button type="button" onClick={() => { setActiveSection("listings"); setMessage(""); }} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${activeSection === "listings" ? "bg-[#252944] text-white shadow-md shadow-[#252944]/15" : "text-[#252944] hover:bg-slate-100"}`}>
            <Home size={17} /> Propiedades individuales ({listings.length})
          </button>
          <button type="button" onClick={() => { setActiveSection("developments"); setMessage(""); }} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${activeSection === "developments" ? "bg-[#252944] text-white shadow-md shadow-[#252944]/15" : "text-[#252944] hover:bg-slate-100"}`}>
            <Building2 size={17} /> Desarrollos existentes ({properties.length})
          </button>
          <button type="button" onClick={() => { setActiveSection("leads"); setMessage(""); }} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${activeSection === "leads" ? "bg-[#252944] text-white shadow-md shadow-[#252944]/15" : "text-[#252944] hover:bg-slate-100"}`}>
            <Users size={17} /> Clientes potenciales ({leads.length})
          </button>
        </nav>

      {message && <p role="status" className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{message}</p>}

      {activeSection === "developments" ? (
        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-bold">{editingExistingId !== null ? "Editar desarrollo existente" : "Administrar desarrollos existentes"}</h2>
            <p className="mt-1 text-sm text-gray-500">Esta sección conserva la tabla anterior y sus registros, incluido Aria Reserve.</p>
          </div>

          <form onSubmit={saveExistingProperty} className="mb-10 grid gap-4 rounded-2xl border bg-white p-5 shadow-sm md:grid-cols-2">
            <div className="md:col-span-2"><label className={LABEL_CLASS}>Título del desarrollo *</label><input value={existingForm.title} onChange={(event) => setExistingForm({ ...existingForm, title: event.target.value })} className={INPUT_CLASS} required /></div>
            <div><label className={LABEL_CLASS}>Precio o rango de precio</label><input value={existingForm.price} onChange={(event) => setExistingForm({ ...existingForm, price: event.target.value })} className={INPUT_CLASS} placeholder="Ej. Desde US$ 850,000" /></div>
            <div><label className={LABEL_CLASS}>Ubicación *</label><input value={existingForm.location} onChange={(event) => setExistingForm({ ...existingForm, location: event.target.value })} className={INPUT_CLASS} required /></div>
            <div className="md:col-span-2"><label className={LABEL_CLASS}>URL de foto principal (opcional)</label><input value={existingForm.image} onChange={(event) => setExistingForm({ ...existingForm, image: event.target.value })} className={INPUT_CLASS} /></div>
            <div className="md:col-span-2">
              <label className={LABEL_CLASS}>Galería de imágenes</label>
              <ImageUploader onUploadComplete={(urls) => setExistingImages((current) => [...current, ...urls])} />
              {existingImages.length > 0 && <p className="mt-2 text-sm font-semibold text-green-700">{existingImages.length} fotografías cargadas.</p>}
            </div>
            <div className="md:col-span-2"><label className={LABEL_CLASS}>Descripción</label><textarea value={existingForm.description} onChange={(event) => setExistingForm({ ...existingForm, description: event.target.value })} className={`${INPUT_CLASS} min-h-28`} /></div>
            <div><label className={LABEL_CLASS}>Habitaciones</label><input value={existingForm.beds} onChange={(event) => setExistingForm({ ...existingForm, beds: event.target.value })} className={INPUT_CLASS} /></div>
            <div><label className={LABEL_CLASS}>Baños</label><input value={existingForm.baths} onChange={(event) => setExistingForm({ ...existingForm, baths: event.target.value })} className={INPUT_CLASS} /></div>
            <div><label className={LABEL_CLASS}>Superficie (sq ft)</label><input value={existingForm.Pies2} onChange={(event) => setExistingForm({ ...existingForm, Pies2: event.target.value })} className={INPUT_CLASS} /></div>
            <div><label className={LABEL_CLASS}>Tipo de inmueble</label><select value={existingForm.type} onChange={(event) => setExistingForm({ ...existingForm, type: event.target.value })} className={INPUT_CLASS}><option value="">Seleccionar</option><option value="Apartamento">Apartamento</option><option value="Casa">Casa</option><option value="Condominio">Condominio</option><option value="Townhouse">Townhouse</option></select></div>
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button type="submit" disabled={savingExisting} className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{savingExisting ? "GUARDANDO..." : editingExistingId !== null ? "ACTUALIZAR DESARROLLO" : "GUARDAR DESARROLLO"}</button>
              {editingExistingId !== null && <button type="button" onClick={resetExistingForm} className="rounded-lg border px-5 py-3 text-sm font-semibold text-gray-600">Cancelar edición</button>}
            </div>
          </form>

          <div className="border-t pt-7">
            <h3 className="mb-4 text-xl font-bold">Desarrollos registrados</h3>
            {properties.length === 0 ? <p className="text-sm text-gray-500">No hay desarrollos registrados.</p> : <div className="grid gap-4 md:grid-cols-2">{properties.map((property) => (
              <article key={property.id} className="flex gap-4 rounded-xl border bg-white p-4 shadow-sm">
                <img src={property.image || property.images?.[0] || "/placeholder.png"} alt={property.title || "Fotografía del desarrollo"} className="h-24 w-24 rounded-lg object-cover" onError={(event) => { event.currentTarget.src = "/placeholder.png"; }} />
                <div className="min-w-0 flex-1"><h4 className="font-bold">{property.title}</h4><p className="mt-1 text-sm text-gray-500">{property.location}</p><p className="mt-1 text-xs text-gray-500">{property.images?.length || 0} fotografías</p><div className="mt-3 flex gap-3"><button type="button" onClick={() => editExistingProperty(property)} className="text-sm font-semibold text-blue-700">Editar</button><button type="button" onClick={() => void deleteExistingProperty(property.id)} className="text-sm font-semibold text-red-600">Eliminar</button></div></div>
              </article>
            ))}</div>}
          </div>
        </section>
      ) : activeSection === "listings" ? (
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">{editingListingId ? "Editar propiedad" : "Registrar propiedad individual"}</h2>
              <p className="mt-1 text-sm text-gray-500">Completa la información que aparecerá en el buscador y en la ficha pública.</p>
            </div>
            {editingListingId && <button type="button" onClick={resetListingForm} className="rounded-lg border px-4 py-2 text-sm font-semibold">Nueva propiedad</button>}
          </div>

          <form onSubmit={saveListing} className="mb-10 space-y-7 rounded-2xl border bg-white p-5 shadow-sm md:p-7">
            <div>
              <h3 className="mb-4 border-b pb-2 text-lg font-bold">Información principal</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2"><label className={LABEL_CLASS}>Título de la propiedad *</label><input value={listingForm.title} onChange={(event) => setListingForm({ ...listingForm, title: event.target.value })} className={INPUT_CLASS} placeholder="Ej. Apartamento en venta en Pembroke Pines – 650 SW 124th Ter" required /></div>
                <div><label className={LABEL_CLASS}>Operación *</label><select value={listingForm.operation} onChange={(event) => setListingForm({ ...listingForm, operation: event.target.value as Operation })} className={INPUT_CLASS}><option value="sale">Venta</option><option value="rent">Alquiler</option></select></div>
                <div><label className={LABEL_CLASS}>Tipo de inmueble *</label><select value={listingForm.property_type} onChange={(event) => setListingForm({ ...listingForm, property_type: event.target.value as PropertyType })} className={INPUT_CLASS}>{Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
                <div><label className={LABEL_CLASS}>Precio (USD) *</label><input type="number" min="0.01" step="0.01" value={listingForm.price} onChange={(event) => setListingForm({ ...listingForm, price: event.target.value })} className={INPUT_CLASS} placeholder="Ej. 243000" required /></div>
                {listingForm.operation === "rent" && <div><label className={LABEL_CLASS}>Periodicidad del alquiler</label><select value={listingForm.price_period} onChange={(event) => setListingForm({ ...listingForm, price_period: event.target.value as ListingForm["price_period"] })} className={INPUT_CLASS}><option value="monthly">Mensual</option><option value="weekly">Semanal</option><option value="nightly">Por noche</option></select></div>}
                <div className="md:col-span-2"><label className={LABEL_CLASS}>Descripción</label><textarea value={listingForm.description} onChange={(event) => setListingForm({ ...listingForm, description: event.target.value })} className={`${INPUT_CLASS} min-h-32`} placeholder="Ej. Apartamento en venta ubicado en 650 SW 124th Ter #204P, Pembroke Pines, Florida 33027. Cuenta con 2 habitaciones, 1 baño completo, medio baño y 1,002 pies cuadrados de superficie interior. Describe también sus características y amenidades verificadas..." /></div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 border-b pb-2 text-lg font-bold">Ubicación</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2"><label className={LABEL_CLASS}>Dirección</label><input value={listingForm.address} onChange={(event) => setListingForm({ ...listingForm, address: event.target.value })} className={INPUT_CLASS} placeholder="Ej. 650 SW 124th Ter #204P" /></div>
                <div><label className={LABEL_CLASS}>Vecindario o sector</label><input value={listingForm.neighborhood} onChange={(event) => setListingForm({ ...listingForm, neighborhood: event.target.value })} className={INPUT_CLASS} placeholder="Ej. Pembroke Pines" /></div>
                <div><label className={LABEL_CLASS}>Ciudad *</label><input value={listingForm.city} onChange={(event) => setListingForm({ ...listingForm, city: event.target.value })} className={INPUT_CLASS} placeholder="Ej. Miami" required /></div>
                <div><label className={LABEL_CLASS}>Estado *</label><input value={listingForm.state} onChange={(event) => setListingForm({ ...listingForm, state: event.target.value })} className={INPUT_CLASS} placeholder="Ej. Florida" required /></div>
                <div><label className={LABEL_CLASS}>Código postal</label><input value={listingForm.postal_code} onChange={(event) => setListingForm({ ...listingForm, postal_code: event.target.value })} className={INPUT_CLASS} placeholder="Ej. 33027" /></div>
                <div><label className={LABEL_CLASS}>Latitud (opcional)</label><input type="number" step="any" value={listingForm.latitude} onChange={(event) => setListingForm({ ...listingForm, latitude: event.target.value })} className={INPUT_CLASS} placeholder="Coordenada de latitud (opcional)" /></div>
                <div><label className={LABEL_CLASS}>Longitud (opcional)</label><input type="number" step="any" value={listingForm.longitude} onChange={(event) => setListingForm({ ...listingForm, longitude: event.target.value })} className={INPUT_CLASS} placeholder="Coordenada de longitud (opcional)" /></div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 border-b pb-2 text-lg font-bold">Características de la propiedad</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div><label className={LABEL_CLASS}>Habitaciones</label><input type="number" min="0" step="1" value={listingForm.beds} onChange={(event) => setListingForm({ ...listingForm, beds: event.target.value })} className={INPUT_CLASS} placeholder="Ej. 2" /></div>
                <div><label className={LABEL_CLASS}>Baños completos</label><input type="number" min="0" step="0.5" value={listingForm.baths} onChange={(event) => setListingForm({ ...listingForm, baths: event.target.value })} className={INPUT_CLASS} placeholder="Ej. 1" /></div>
                <div><label className={LABEL_CLASS}>Medios baños</label><input type="number" min="0" step="1" value={listingForm.half_baths} onChange={(event) => setListingForm({ ...listingForm, half_baths: event.target.value })} className={INPUT_CLASS} placeholder="Ej. 1" /></div>
                <div><label className={LABEL_CLASS}>Superficie interior (sq ft)</label><input type="number" min="0" step="1" value={listingForm.sqft} onChange={(event) => setListingForm({ ...listingForm, sqft: event.target.value })} className={INPUT_CLASS} placeholder="Ej. 1002" /></div>
                <div><label className={LABEL_CLASS}>Área del terreno (sq ft)</label><input type="number" min="0" step="1" value={listingForm.lot_sqft} onChange={(event) => setListingForm({ ...listingForm, lot_sqft: event.target.value })} className={INPUT_CLASS} placeholder="Ingresa el área del terreno en pies cuadrados" /></div>
                <div><label className={LABEL_CLASS}>Año de construcción</label><input type="number" min="1800" step="1" value={listingForm.year_built} onChange={(event) => setListingForm({ ...listingForm, year_built: event.target.value })} className={INPUT_CLASS} placeholder="Año en que se construyó" /></div>
                <div><label className={LABEL_CLASS}>Estacionamientos</label><input type="number" min="0" step="1" value={listingForm.parking_spaces} onChange={(event) => setListingForm({ ...listingForm, parking_spaces: event.target.value })} className={INPUT_CLASS} placeholder="Cantidad de estacionamientos" /></div>
                <div><label className={LABEL_CLASS}>Espacios de garaje</label><input type="number" min="0" step="1" value={listingForm.garage_spaces} onChange={(event) => setListingForm({ ...listingForm, garage_spaces: event.target.value })} className={INPUT_CLASS} placeholder="Cantidad de espacios de garaje" /></div>
                <div className="sm:col-span-2 lg:col-span-3"><label className={LABEL_CLASS}>Amenidades (separadas por coma)</label><textarea value={listingForm.amenities} onChange={(event) => setListingForm({ ...listingForm, amenities: event.target.value })} className={`${INPUT_CLASS} min-h-20`} placeholder="Ej. Billiard Room, Elevator(s), Heated Pool, Sauna, Tennis Court(s), Spa/Hot Tub" /></div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 border-b pb-2 text-lg font-bold">Fotografías y recorridos</h3>
              <label className={LABEL_CLASS}>Galería de fotografías</label>
              <ImageUploader onUploadComplete={(urls) => {
                setListingImages((current) => [...current, ...urls]);
                setMainImage((current) => current || urls[0] || "");
              }} />
              {listingImages.length > 0 ? (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {listingImages.map((url, index) => (
                    <div key={`${url}-${index}`} className={`relative overflow-hidden rounded-lg border ${mainImage === url ? "border-slate-900 ring-2 ring-slate-300" : "border-gray-200"}`}>
                      <img src={url} alt={`Fotografía ${index + 1} de la propiedad`} className="h-28 w-full object-cover" />
                      <div className="flex items-center justify-between gap-1 p-2">
                        <button type="button" onClick={() => setMainImage(url)} className="text-left text-xs font-semibold text-slate-700">{mainImage === url ? "Foto principal" : "Elegir principal"}</button>
                        <button type="button" onClick={() => { setListingImages((current) => current.filter((item) => item !== url)); if (mainImage === url) setMainImage(listingImages.find((item) => item !== url) || ""); }} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Quitar fotografía"><X size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="mt-2 text-xs text-gray-500">Aún no has cargado fotografías.</p>}
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div><label className={LABEL_CLASS}>URL de video (opcional)</label><input type="url" value={listingForm.video_url} onChange={(event) => setListingForm({ ...listingForm, video_url: event.target.value })} className={INPUT_CLASS} placeholder="Pega aquí el enlace del video (YouTube, Vimeo, etc.)" /></div>
                <div><label className={LABEL_CLASS}>URL de recorrido virtual (opcional)</label><input type="url" value={listingForm.virtual_tour_url} onChange={(event) => setListingForm({ ...listingForm, virtual_tour_url: event.target.value })} className={INPUT_CLASS} placeholder="Pega aquí el enlace del recorrido virtual" /></div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 border-b pb-2 text-lg font-bold">Publicación y SEO</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div><label className={LABEL_CLASS}>Disponibilidad</label><select value={listingForm.status} onChange={(event) => setListingForm({ ...listingForm, status: event.target.value as ListingStatus })} className={INPUT_CLASS}>{Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
                <div className="flex flex-col justify-center gap-3 rounded-lg border p-3">
                  <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={listingForm.is_published} onChange={(event) => setListingForm({ ...listingForm, is_published: event.target.checked })} className="h-4 w-4" /> Publicar en la web</label>
                  <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={listingForm.featured} onChange={(event) => setListingForm({ ...listingForm, featured: event.target.checked })} className="h-4 w-4" /> Destacar propiedad</label>
                </div>
                <div><label className={LABEL_CLASS}>Título SEO (opcional)</label><input value={listingForm.seo_title} onChange={(event) => setListingForm({ ...listingForm, seo_title: event.target.value })} className={INPUT_CLASS} maxLength={70} /></div>
                <div><label className={LABEL_CLASS}>Descripción SEO (opcional)</label><textarea value={listingForm.seo_description} onChange={(event) => setListingForm({ ...listingForm, seo_description: event.target.value })} className={`${INPUT_CLASS} min-h-20`} maxLength={170} /></div>
              </div>
              <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <p className="text-sm font-semibold text-slate-800">Vista previa del SEO automático</p>
                <p className="mt-2 text-sm font-semibold text-blue-800">{listingForm.seo_title.trim() || generateListingSeoTitle(listingForm)}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">{listingForm.seo_description.trim() || generateListingSeoDescription(listingForm)}</p>
                <p className="mt-2 text-xs text-slate-500">Si dejas estos campos vacíos, se completarán automáticamente al guardar. Puedes escribir tus propias versiones cuando lo prefieras.</p>
              </div>
              <p className="mt-3 text-xs text-gray-500">La propiedad solo aparecerá en el buscador público cuando actives «Publicar en la web». El precio se mostrará públicamente.</p>
            </div>

            <div className="flex flex-wrap gap-3 border-t pt-5">
              <button type="submit" disabled={savingListing} className="flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60">
                <Plus size={17} /> {savingListing ? "GUARDANDO..." : editingListingId ? "ACTUALIZAR PROPIEDAD" : listingForm.is_published ? "GUARDAR Y PUBLICAR" : "GUARDAR BORRADOR"}
              </button>
              {(editingListingId || listingForm.title || listingImages.length > 0) && <button type="button" onClick={resetListingForm} className="rounded-lg border px-5 py-3 text-sm font-semibold text-gray-600">Limpiar formulario</button>}
            </div>
          </form>

          <div className="border-t pt-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-bold">Propiedades individuales registradas</h3>
              <span className="text-sm text-gray-500">{listings.length} en total · {listings.filter((item) => item.is_published).length} publicadas</span>
            </div>
            {listings.length === 0 ? <p className="text-sm text-gray-500">Todavía no hay propiedades individuales registradas.</p> : <div className="grid gap-4 md:grid-cols-2">{listings.map((listing) => (
              <article key={listing.id} className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="relative">
                  <img src={listing.main_image || listing.images?.[0] || "/placeholder.png"} alt={listing.title} className="h-48 w-full object-cover" onError={(event) => { event.currentTarget.src = "/placeholder.png"; }} />
                  <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${listing.is_published ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"}`}>{listing.is_published ? "Publicada" : "Borrador"}</span>
                  {listing.featured && <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">Destacada</span>}
                </div>
                <div className="p-4">
                  <p className="text-lg font-extrabold text-slate-900">{formatPrice(Number(listing.price))}{listing.operation === "rent" ? ` / ${listing.price_period === "weekly" ? "semana" : listing.price_period === "nightly" ? "noche" : "mes"}` : ""}</p>
                  <h4 className="mt-1 font-bold text-slate-800">{listing.title}</h4>
                  <p className="mt-1 text-sm text-gray-500">{[listing.neighborhood, listing.city, listing.state, listing.postal_code].filter(Boolean).join(", ")}</p>
                  <p className="mt-2 text-xs text-gray-500">{PROPERTY_TYPE_LABELS[listing.property_type]} · {STATUS_LABELS[listing.status]} · {listing.images?.length || 0} fotos</p>
                  <div className="mt-4 flex flex-wrap gap-3 border-t pt-3">
                    <button type="button" onClick={() => editListing(listing)} className="flex items-center gap-1 text-sm font-semibold text-blue-700"><Pencil size={15} /> Editar</button>
                    <button type="button" onClick={() => void deleteListing(listing.id)} className="flex items-center gap-1 text-sm font-semibold text-red-600"><Trash2 size={15} /> Eliminar</button>
                  </div>
                </div>
              </article>
            ))}</div>}
          </div>
        </section>
      ) : (
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Clientes potenciales</h2>
              <p className="mt-1 text-sm text-gray-500">
                Contactos recibidos desde los formularios de la página web.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadLeads()}
              disabled={leadsLoading}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {leadsLoading ? "Actualizando..." : "Actualizar contactos"}
            </button>
          </div>

          <div className="mb-5">
            <input
              type="search"
              value={leadSearch}
              onChange={(event) => setLeadSearch(event.target.value)}
              placeholder="Buscar por nombre, correo o teléfono..."
              className={INPUT_CLASS}
              aria-label="Buscar clientes potenciales"
            />
          </div>

          <div className="mb-4 flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="rounded-lg bg-slate-100 px-3 py-2">
              {leads.length} contactos cargados
            </span>
            <span className="rounded-lg bg-slate-100 px-3 py-2">
              Máximo 200 registros recientes
            </span>
          </div>

          {leadsLoading ? (
            <p className="rounded-xl border bg-white p-6 text-sm text-slate-500">
              Cargando clientes potenciales...
            </p>
          ) : leads.length === 0 ? (
            <div className="rounded-xl border bg-white p-6">
              <p className="font-semibold text-slate-800">Aún no hay contactos registrados.</p>
              <p className="mt-1 text-sm text-slate-500">
                Cuando una persona envíe uno de los formularios conectados al CRM, aparecerá aquí.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {leads
                .filter((lead) => {
                  const term = leadSearch.trim().toLowerCase();
                  if (!term) return true;
                  return [
                    lead.full_name,
                    lead.name,
                    lead.email,
                    lead.phone,
                    lead.source,
                    lead.interest,
                    lead.message,
                  ].some((value) => String(value ?? "").toLowerCase().includes(term));
                })
                .map((lead) => (
                  <article key={lead.id} className="rounded-xl border bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-900">
                          {lead.full_name || lead.name || "Contacto sin nombre"}
                        </h3>
                        <p className="mt-1 break-all text-sm text-slate-600">
                          {lead.email || "Sin correo registrado"}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {lead.phone || "Sin teléfono registrado"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                          {LEAD_SOURCE_LABELS[lead.source ?? ""] || lead.source || "Origen no indicado"}
                        </span>
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                          {LEAD_INTEREST_LABELS[lead.interest ?? ""] || lead.interest || "Interés no indicado"}
                        </span>
                      </div>
                    </div>
                    {lead.message && (
                      <p className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                        {lead.message}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-slate-500">
                      <span>
                        {lead.created_at
                          ? new Date(lead.created_at).toLocaleString("es-CO", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Fecha no disponible"}
                      </span>
                      <span>
                        Consentimiento: {lead.consent === true ? "Registrado" : lead.consent === false ? "No registrado" : "Sin dato"}
                      </span>
                    </div>
                  </article>
                ))}
            </div>
          )}
        </section>
      )}
        </div>
        </div>

        <footer className="mt-auto w-full border-t border-white/20 bg-[#252944]/95 text-white shadow-[0_-8px_30px_rgba(7,16,31,0.10)] backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1500px] flex-col items-center justify-center gap-3 px-6 py-5 text-center sm:flex-row sm:gap-7">
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.22em] text-white">Yadira Portuondo</span>
            <span className="hidden h-7 w-px bg-[#C8A96B] sm:block" aria-hidden="true" />
            <span className="text-xs text-white/75">Panel de administración&nbsp; · &nbsp;Inventario inmobiliario</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
