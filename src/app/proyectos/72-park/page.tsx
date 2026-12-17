
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Building2,
  Waves,
  Dumbbell,
  Sparkles,
  MessageCircle,
  CheckCircle2,
  Menu,
  X,
  Home,
  Camera,
  BriefcaseBusiness,
  Palmtree,
  Utensils,
  Baby,
  Umbrella,
} from "lucide-react";

const whatsapp =
  "https://wa.me/13056290218?text=" +
  encodeURIComponent(
    "Hola Yadira, estoy interesado en conocer más información sobre 72 Park Miami Beach."
  );

const features = [
  {
    icon: Waves,
    title: "Piscina estilo resort",
    description:
      "Piscina de aproximadamente 150 pies, cabañas y espacios exteriores para disfrutar del ambiente de Miami Beach.",
  },
  {
    icon: Dumbbell,
    title: "Bienestar y fitness",
    description:
      "Gimnasio equipado con tecnología Technogym, yoga lounge y espacios destinados al bienestar.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Coworking",
    description:
      "Espacio de trabajo disponible las 24 horas, con cabinas privadas y conectividad de alta velocidad.",
  },
  {
    icon: Palmtree,
    title: "Experiencia de playa",
    description:
      "Servicio de playa con sillas, toallas y transporte mediante carrito de golf, sujeto a condiciones del servicio.",
  },
  {
    icon: Sparkles,
    title: "Rooftop privado",
    description:
      "Terraza exclusiva para residentes con áreas de descanso y vistas panorámicas.",
  },
  {
    icon: Utensils,
    title: "Gastronomía y encuentros",
    description:
      "Restaurante, bar y lounge con espacios interiores y exteriores para compartir.",
  },
  {
    icon: Baby,
    title: "Espacios familiares",
    description:
      "Kids' Club con áreas de juego y actividades para los más pequeños.",
  },
  {
    icon: Umbrella,
    title: "Estilo de vida",
    description:
      "Áreas sociales, jardines y espacios al aire libre que complementan la experiencia residencial.",
  },
];

const navigation = [
  { name: "INICIO", link: "/#home" },
  { name: "PROPIEDADES", link: "/#projects" },
  { name: "NOSOTROS", link: "/#about" },
  { name: "CONTACTO", link: "/#contact" },
];

const sectionLabel =
  "mb-5 text-sm font-medium uppercase tracking-[0.4em] text-[#C8A96B]";

const sectionTitle =
  "text-4xl font-light leading-tight tracking-tight text-[#252944] md:text-5xl";

const bodyText =
  "text-base leading-relaxed text-[#65717A] md:text-lg";

const gallery = [
  {
    image: "/proyectos/72-park/piscina.jpg",
    alt: "Piscina estilo resort de 72 Park en Miami Beach",
    title: "Piscina estilo resort",
    className: "h-[340px] md:h-[480px]",
  },
  {
    image: "/proyectos/72-park/terraza.jpg",
    alt: "Terraza exterior de 72 Park en North Beach, Miami Beach",
    title: "Espacios exteriores",
    className: "h-[210px] md:h-[227px]",
  },
  {
    image: "/proyectos/72-park/gym.webp",
    alt: "Gimnasio equipado de 72 Park Miami Beach",
    title: "Bienestar y fitness",
    className: "h-[210px] md:h-[227px]",
  },
  {
    image: "/proyectos/72-park/lobby.jpg",
    alt: "Lobby y recepción de 72 Park Miami Beach",
    title: "Lobby contemporáneo",
    className: "h-[280px] md:h-[340px]",
  },
  {
    image: "/proyectos/72-park/cocina.jpg",
    alt: "Cocina contemporánea de una residencia en 72 Park Miami Beach",
    title: "Diseño interior",
    className: "h-[280px] md:h-[340px]",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "ApartmentComplex",
  name: "72 Park Miami Beach",
  description:
    "Desarrollo residencial de 22 pisos ubicado en North Beach, Miami Beach, Florida. Ofrece residencias y espacios comunes orientados al bienestar y al estilo de vida junto al océano.",
  url: "https://yadiraportuondo.com/proyectos/72-park",
  image: [
    "https://yadiraportuondo.com/proyectos/72-park/fachada.jpg",
    "https://yadiraportuondo.com/proyectos/72-park/piscina.jpg",
    "https://yadiraportuondo.com/proyectos/72-park/terraza.jpg",
    "https://yadiraportuondo.com/proyectos/72-park/gym.webp",
    "https://yadiraportuondo.com/proyectos/72-park/lobby.jpg",
    "https://yadiraportuondo.com/proyectos/72-park/cocina.jpg",
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "580 72nd Street",
    addressLocality: "Miami Beach",
    addressRegion: "FL",
    postalCode: "33141",
    addressCountry: "US",
  },
  numberOfFloors: 22,
};

export default function Park72Page() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState("");
  const [formStatusIsError, setFormStatusIsError] = useState(false);

  async function submitProjectInquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !acceptedPrivacy) return;

    setSubmitting(true);
    setFormStatus("");
    setFormStatusIsError(false);

    const contactName = name.trim();
    const contactPhone = phone.trim();
    const contactEmail = email.trim().toLowerCase();
    const whatsappWindow = window.open("about:blank", "_blank");

    const formData = new URLSearchParams();
    formData.set("form-name", "consulta-proyecto");
    formData.set("name", contactName);
    formData.set("phone", contactPhone);
    formData.set("email", contactEmail);
    formData.set("consent", "Aceptado");
    formData.set("project", "72 Park Miami Beach");

    try {
      // Netlify Forms se procesa en producción. En localhost se prueba
      // el registro de Supabase y el flujo de WhatsApp.
      const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";

      if (!isLocal) {
        const response = await fetch("/__forms.html", {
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

      let crmSaveFailed = false;
      try {
        const { error: crmError } = await supabase.from("leads").insert({
          full_name: contactName,
          phone: contactPhone,
          email: contactEmail,
          source: "project_inquiry",
          interest: "investment",
          message: "Solicitud de información sobre 72 Park Miami Beach.",
          consent: true,
        });

        if (crmError) {
          crmSaveFailed = true;
          console.error("Error al guardar el contacto en Supabase:", crmError.message);
        }
      } catch (crmError) {
        crmSaveFailed = true;
        console.error("Error de conexión con Supabase:", crmError);
      }

      const message = [
        "Hola Yadira, quiero más información sobre 72 Park Miami Beach.",
        `Nombre: ${contactName}`,
        `Teléfono: ${contactPhone}`,
        `Correo: ${contactEmail}`,
      ].join("\\n");

      const whatsappUrl =
        `https://wa.me/13056290218?text=${encodeURIComponent(message)}`;

      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.href = whatsappUrl;
      }

      setFormStatus(
        crmSaveFailed
          ? "Tu solicitud fue enviada. Se abrirá WhatsApp para continuar; el registro interno está pendiente de revisión."
          : "Tus datos fueron registrados correctamente. Se abrirá WhatsApp para continuar la conversación con Yadira."
      );
      setFormStatusIsError(false);
      setName("");
      setPhone("");
      setEmail("");
      setAcceptedPrivacy(false);
    } catch (error) {
      console.error("Error al enviar la consulta del proyecto:", error);
      if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
      setFormStatus(
        error instanceof Error
          ? error.message
          : "No pudimos registrar tu solicitud. Inténtalo nuevamente."
      );
      setFormStatusIsError(true);
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const headerText = scrolled ? "text-[#252944]" : "text-white";

  const headerBackground = scrolled
    ? "border-b border-[#E5E7EB] bg-white shadow-md"
    : "border-b border-white/10 bg-[#07101F]/20";

  return (
    <main className="min-h-screen bg-[#F7F8FA] font-sans text-[#252944]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      
      {/* ENCABEZADO PRINCIPAL */}
      <header
        className={`fixed left-0 top-0 z-50 w-full transition-all duration-300 ${headerBackground}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          {/* IDENTIDAD DE MARCA */}
          <Link
            href="/"
            aria-label="Inicio Yadira Portuondo"
            className={`flex items-center gap-3 ${headerText}`}
          >
            <Home
              size={31}
              strokeWidth={2}
              className={`shrink-0 ${
                scrolled ? "text-[#0284C7]" : "text-white"
              }`}
            />

            <span className="flex flex-col">
              <span className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">
                YADIRA PORTUONDO
              </span>

              <span
                className={`mt-1 text-xs font-medium ${
                  scrolled ? "text-[#64748B]" : "text-white/85"
                }`}
              >
                REALTOR® MIAMI
              </span>
            </span>
          </Link>

          {/* MENÚ DE ESCRITORIO */}
          <nav
            className="hidden items-center gap-8 lg:flex"
            aria-label="Navegación principal"
          >
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.link}
                className={`text-sm font-semibold transition-colors duration-300 hover:text-[#0284C7] ${headerText}`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* BOTÓN DE CONTACTO */}
          <Link
            href="/#contact"
            className={`hidden rounded-full px-7 py-3 text-sm font-bold shadow-md transition-all duration-300 hover:scale-105 lg:block ${
              scrolled
                ? "bg-[#0284C7] text-white hover:bg-[#0369A1]"
                : "bg-white text-[#0284C7] hover:bg-[#F1F5F9]"
            }`}
          >
            CONTÁCTANOS
          </Link>

          {/* MENÚ MÓVIL */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`lg:hidden ${
              scrolled ? "text-[#252944]" : "text-white"
            }`}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={29} /> : <Menu size={29} />}
          </button>
        </div>

        {/* DESPLEGABLE MÓVIL */}
        {menuOpen && (
          <nav className="flex flex-col gap-2 border-t border-[#E5E7EB] bg-white px-6 py-6 text-center shadow-xl lg:hidden">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.link}
                onClick={() => setMenuOpen(false)}
                className="border-b border-[#E5E7EB] py-4 text-sm font-semibold text-[#252944] transition hover:text-[#0284C7]"
              >
                {item.name}
              </Link>
            ))}

            <Link
              href="/#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-3 rounded-full bg-[#0284C7] px-6 py-3 text-sm font-bold text-white"
            >
              CONTÁCTANOS
            </Link>
          </nav>
        )}
      </header>

      {/* HERO */}
      <section className="relative min-h-[85vh] overflow-hidden">
        <img
          src="/proyectos/72-park/fachada.jpg"
          alt="Fachada de 72 Park, desarrollo residencial en North Beach, Miami Beach"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#07101F]/90 via-[#07101F]/55 to-[#07101F]/10" />

        <div className="relative z-10 mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-between px-6 pb-12 pt-40">
          <Link
            href="/#projects"
            className="inline-flex w-fit items-center gap-2 text-sm text-white/90 transition hover:text-[#C8A96B]"
          >
            <ArrowLeft size={18} />
            Volver a proyectos
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="max-w-3xl pb-12"
          >
            <p className={sectionLabel}>
              PROYECTOS DE INVERSIÓN · MIAMI BEACH
            </p>

            <h1 className="mb-7 text-5xl font-extralight leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
              72
              <span className="block font-semibold">PARK</span>
            </h1>

            <p className="mb-8 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">
              Un estilo de vida contemporáneo junto al océano, donde el diseño,
              la flexibilidad y la experiencia de Miami Beach se encuentran.
            </p>

            <div className="mb-9 flex items-center gap-3 text-sm text-white/90">
              <MapPin size={19} className="text-[#C8A96B]" />
              Miami Beach, Florida
            </div>

            <a
              href="#formulario-proyecto"
              className="inline-flex items-center gap-3 rounded-full bg-[#C8A96B] px-8 py-4 text-sm font-medium tracking-wide text-[#07101F] transition-all duration-300 hover:scale-[1.03] hover:bg-white"
            >
              SOLICITAR INFORMACIÓN
              <ArrowRight size={18} />
            </a>
          </motion.div>
        </div>
      </section>

      {/* INTRODUCCIÓN */}
      <section className="bg-white px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:items-center">
          <div>
            <p className={sectionLabel}>UNA NUEVA EXPERIENCIA</p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              Miami Beach, desde una nueva perspectiva.
            </h2>

            <p className={`${bodyText} mb-5`}>
              72 Park es un desarrollo residencial de 22 pisos ubicado en el
              sector de North Beach, Miami Beach. Su propuesta combina
              arquitectura contemporánea, espacios abiertos y vistas hacia el
              océano Atlántico, los parques y el horizonte de Miami.
            </p>

            <p className={bodyText}>
              El proyecto ofrece residencias tipo Jr. 1, una, dos y tres
              habitaciones, con opciones de mobiliario y una propuesta
              orientada a quienes buscan vivir, disfrutar o evaluar
              oportunidades inmobiliarias en el sur de Florida.
            </p>

            <div className="mt-9 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
                <p className="text-3xl font-light text-[#252944]">22</p>
                <p className="mt-1 text-xs font-semibold tracking-widest text-[#65717A]">
                  PISOS
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
                <p className="text-3xl font-light text-[#252944]">64.000+</p>
                <p className="mt-1 text-xs font-semibold tracking-widest text-[#65717A]">
                  PIES² DE AMENIDADES
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
              <MapPin className="mt-1 shrink-0 text-[#C8A96B]" />

              <div>
                <p className="font-semibold text-[#252944]">
                  580 72nd Street
                </p>
                <p className="text-sm text-[#65717A]">
                  Miami Beach, FL 33141
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="/proyectos/72-park/terraza.jpg"
              alt="Terraza exterior de 72 Park en North Beach, Miami Beach"
              className="h-[480px] w-full rounded-[32px] object-cover shadow-xl"
            />

            <div className="absolute -bottom-6 -left-6 hidden rounded-2xl bg-[#C8A96B] p-7 shadow-lg md:block">
              <p className="text-4xl font-light text-[#07101F]">150</p>
              <p className="mt-1 text-xs font-semibold tracking-widest text-[#07101F]">
                PIES DE PISCINA
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* GALERÍA */}
      <section className="bg-[#F7F8FA] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className={sectionLabel}>DESCUBRE 72 PARK</p>

              <h2 className={sectionTitle}>
                Una experiencia en cada espacio.
              </h2>
            </div>

            <p className="max-w-md text-base leading-relaxed text-[#65717A]">
              Arquitectura, diseño y espacios concebidos para disfrutar del
              estilo de vida de Miami Beach.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {gallery.slice(0, 1).map((item) => (
              <motion.div
                key={item.image}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`group relative overflow-hidden rounded-[32px] shadow-md ${item.className}`}
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-7 left-7 text-xl font-medium text-white">
                  {item.title}
                </p>
              </motion.div>
            ))}

            <div className="grid gap-6">
              {gallery.slice(1, 3).map((item) => (
                <motion.div
                  key={item.image}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className={`group relative overflow-hidden rounded-[32px] shadow-md ${item.className}`}
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                  <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                    {item.title}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {gallery.slice(3).map((item) => (
              <motion.div
                key={item.image}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`group relative overflow-hidden rounded-[32px] shadow-md ${item.className}`}
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  {item.title}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AMENIDADES */}
      <section className="bg-white px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 max-w-2xl">
            <p className={sectionLabel}>ESTILO DE VIDA</p>

            <h2 className={sectionTitle}>
              Espacios para disfrutar cada momento.
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-[28px] border border-[#E5E7EB] bg-[#F7F8FA] p-8 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C8A96B]/15">
                    <Icon className="h-7 w-7 text-[#A58C62]" />
                  </div>

                  <h3 className="mb-3 text-xl font-semibold text-[#252944]">
                    {feature.title}
                  </h3>

                  <p className="text-base leading-relaxed text-[#65717A]">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RESIDENCIAS */}
      <section className="bg-[#F7F8FA] px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:items-center">
          <div>
            <p className={sectionLabel}>RESIDENCIAS</p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              Tu espacio, tu estilo de vida.
            </h2>

            <p className={`${bodyText} mb-5`}>
              72 Park presenta distribuciones desde Jr. 1 hasta tres
              habitaciones, con superficies aproximadas entre 470 y 1.177 pies
              cuadrados, de acuerdo con la información del proyecto.
            </p>

            <p className={bodyText}>
              Las residencias cuentan con diseños abiertos, balcones privados,
              ventanales de piso a techo y opciones de mobiliario. Las
              características específicas varían según la unidad.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Opciones de Jr. 1, 1, 2 y 3 habitaciones",
                "Balcones privados",
                "Ventanales de piso a techo",
                "Vistas hacia el océano, parques y ciudad",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C8A96B]" />
                  <span className="text-base text-[#46535D]">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <img
              src="/proyectos/72-park/cocina.jpg"
              alt="Cocina contemporánea de una residencia en 72 Park Miami Beach"
              className="h-[480px] w-full rounded-[32px] object-cover shadow-xl"
            />
          </div>
        </div>
      </section>

      {/* UBICACIÓN */}
      <section className="bg-white px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className={sectionLabel}>UBICACIÓN ESTRATÉGICA</p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              En el entorno de North Beach.
            </h2>

            <p className={`${bodyText} mb-8`}>
              72 Park se encuentra en Miami Beach, en un entorno que conecta
              la vida residencial con la playa, los parques y diferentes
              espacios de recreación y gastronomía.
            </p>

            <ul className="space-y-4">
              {[
                "Ubicación en el sector de North Beach",
                "Cercanía a la playa",
                "Entorno de parques y espacios al aire libre",
                "Acceso a restaurantes y comercios",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C8A96B]" />
                  <span className="text-base text-[#46535D]">{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9 flex items-start gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
              <MapPin className="mt-1 shrink-0 text-[#C8A96B]" />

              <div>
                <p className="font-semibold text-[#252944]">
                  580 72nd Street
                </p>
                <p className="text-sm text-[#65717A]">
                  Miami Beach, Florida 33141
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[32px] border border-[#E5E7EB] shadow-lg">
            <iframe
              title="Ubicación de 72 Park Miami Beach"
              src="https://www.google.com/maps?q=580+72nd+Street,+Miami+Beach,+FL+33141&output=embed"
              width="100%"
              height="420"
              loading="lazy"
              className="border-0"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* CONTACTO */}
      <section className="bg-[#0D1526] px-6 py-24 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <p className={sectionLabel}>
            HAGAMOS REALIDAD TU PRÓXIMA INVERSIÓN
          </p>

          <h2 className="mb-7 text-4xl font-light leading-tight tracking-tight text-white md:text-5xl">
            Conoce más sobre 72 Park.
          </h2>

          <p className="mb-10 text-base leading-relaxed text-white/75 md:text-lg">
            Solicita información sobre las residencias, características,
            disponibilidad y precios vigentes. Te acompañaré durante el
            proceso para que puedas evaluar esta oportunidad inmobiliaria.
          </p>

          <div
            id="formulario-proyecto"
            className="mx-auto mt-12 max-w-2xl scroll-mt-28 rounded-[28px] border border-white/10 bg-white p-7 text-left text-[#252944] shadow-2xl md:p-10"
          >
            <div className="mb-8 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#A58C62]">
                SOLICITA MÁS INFORMACIÓN
              </p>
              <h3 className="text-2xl font-light text-[#252944] md:text-3xl">
                Conoce los detalles de 72 Park
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#65717A]">
                Déjanos tus datos y continúa la conversación directamente con Yadira.
              </p>
            </div>

            <form onSubmit={submitProjectInquiry} className="space-y-5">
              <input type="hidden" name="form-name" value="consulta-proyecto" />
              <input type="hidden" name="project" value="72 Park Miami Beach" />

              <div>
                <label htmlFor="project-name" className="mb-2 block text-sm font-medium text-[#252944]">
                  Nombre completo
                </label>
                <input
                  id="project-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Escribe tu nombre"
                  className="w-full rounded-xl border border-[#D9DEE7] bg-white px-4 py-3 text-sm text-[#252944] outline-none transition focus:border-[#C8A96B] focus:ring-2 focus:ring-[#C8A96B]/20"
                />
              </div>

              <div>
                <label htmlFor="project-phone" className="mb-2 block text-sm font-medium text-[#252944]">
                  Teléfono
                </label>
                <input
                  id="project-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="Incluye el código de país"
                  className="w-full rounded-xl border border-[#D9DEE7] bg-white px-4 py-3 text-sm text-[#252944] outline-none transition focus:border-[#C8A96B] focus:ring-2 focus:ring-[#C8A96B]/20"
                />
              </div>

              <div>
                <label htmlFor="project-email" className="mb-2 block text-sm font-medium text-[#252944]">
                  Correo electrónico
                </label>
                <input
                  id="project-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full rounded-xl border border-[#D9DEE7] bg-white px-4 py-3 text-sm text-[#252944] outline-none transition focus:border-[#C8A96B] focus:ring-2 focus:ring-[#C8A96B]/20"
                />
              </div>

              <label className="flex items-start gap-3 text-xs leading-relaxed text-[#65717A]">
                <input
                  type="checkbox"
                  name="consent"
                  required
                  checked={acceptedPrivacy}
                  onChange={(event) => setAcceptedPrivacy(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#A58C62]"
                />
                <span>
                  Autorizo el tratamiento de mis datos personales conforme a la{" "}
                  <Link href="/politica-de-privacidad" className="font-semibold text-[#A58C62] underline">
                    Política de Privacidad
                  </Link>.
                </span>
              </label>

              {formStatus && (
                <p
                  role="status"
                  className={`rounded-xl px-4 py-3 text-sm ${
                    formStatusIsError
                      ? "bg-red-50 text-red-700"
                      : "bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {formStatus}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !acceptedPrivacy}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#C8A96B] px-8 py-4 text-sm font-semibold tracking-wide text-[#07101F] transition hover:bg-[#E0C58F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "ENVIANDO..." : "ENVIAR Y CONTINUAR POR WHATSAPP"}
                <ArrowRight size={18} />
              </button>
              <p className="text-center text-xs text-[#87919B]">
                Tus datos se utilizarán para atender tu solicitud sobre este proyecto.
              </p>
            </form>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-white/45">
            La disponibilidad, los precios, las características y las
            condiciones están sujetos a confirmación. Las imágenes pueden
            corresponder a representaciones del proyecto.
          </p>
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
          <Home className="h-7 w-7 shrink-0 text-[#38BDF8]" />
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
            <Camera className="h-5 w-5" />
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