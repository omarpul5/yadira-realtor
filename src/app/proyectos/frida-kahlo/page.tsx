
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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
  Camera as InstagramIcon,
} from "lucide-react";

const PROJECT_NAME = "Frida Kahlo Wynwood Residences";
const YADIRA_WHATSAPP = "13056290218";

const features = [
  {
    icon: Building2,
    title: "Diseño arquitectónico",
    description:
      "Un concepto residencial de formas curvas, inspirado en el espíritu creativo de Frida Kahlo.",
  },
  {
    icon: Waves,
    title: "Piscina estilo resort",
    description:
      "Piscina, zonas de descanso y espacios exteriores rodeados de paisajismo.",
  },
  {
    icon: Dumbbell,
    title: "Bienestar y fitness",
    description:
      "Gimnasio de última generación y circuito termal con sauna, baño de vapor y piscina de inmersión fría.",
  },
  {
    icon: Sparkles,
    title: "Bienestar integral",
    description:
      "El proyecto contempla servicios de atención concierge y espacios dedicados al bienestar.",
  },
];

const navigation = [
  { name: "INICIO", link: "/#home" },
  { name: "PROPIEDADES", link: "/#properties" },
  { name: "NOSOTROS", link: "/#about" },
  { name: "CONTACTO", link: "/#contact" },
];

const sectionLabel =
  "mb-5 text-sm font-medium uppercase tracking-[0.4em] text-[#C8A96B]";

const sectionTitle =
  "text-4xl font-light leading-tight tracking-tight text-[#252944] md:text-5xl";

const bodyText =
  "text-base leading-relaxed text-[#65717A] md:text-lg";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "ApartmentComplex",
  name: "Frida Kahlo Wynwood Residences",
  description:
    "Desarrollo residencial ubicado en el distrito artístico de Wynwood, Miami. Su concepto combina arquitectura escultórica inspirada en Frida Kahlo, residencias amuebladas, espacios sociales y amenidades enfocadas en el bienestar.",
  url: "https://yadiraportuondo.com/proyectos/frida-kahlo",
  image: [
    "https://yadiraportuondo.com/proyectos/frida-kahlo/fachada.webp",
    "https://yadiraportuondo.com/proyectos/frida-kahlo/sala.webp",
    "https://yadiraportuondo.com/proyectos/frida-kahlo/piscina.webp",
    "https://yadiraportuondo.com/proyectos/frida-kahlo/spa.webp",
    "https://yadiraportuondo.com/proyectos/frida-kahlo/gimnasio.webp",
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "119 NW 29th Street",
    addressLocality: "Miami",
    addressRegion: "FL",
    postalCode: "33127",
    addressCountry: "US",
  },
  numberOfAccommodationUnits: 244,
};

export default function FridaKahloPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  async function submitProjectInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!acceptedPrivacy || contactSubmitting) return;

    setContactSubmitting(true);
    setContactStatus("");
    // Abrimos una pestaña durante el clic del usuario para evitar bloqueos del navegador.
    const whatsappWindow = window.open("about:blank", "_blank");

    const formData = new URLSearchParams();
    formData.set("form-name", "consulta-proyecto");
    formData.set("bot-field", "");
    formData.set("name", contactName.trim());
    formData.set("phone", contactPhone.trim());
    formData.set("email", contactEmail.trim());
    formData.set("consent", "Aceptado");
    formData.set("project", PROJECT_NAME);

    try {
      // Netlify procesa el formulario en producción; localhost se prueba con Supabase.
      if (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
        const response = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: formData.toString(),
        });
        if (!response.ok) throw new Error("No fue posible registrar la solicitud en Netlify.");
      }

      let crmSaveFailed = false;
      const { error: crmError } = await supabase.from("leads").insert({
        full_name: contactName.trim(),
        email: contactEmail.trim().toLowerCase(),
        phone: contactPhone.trim(),
        source: "project_inquiry",
        interest: "investment",
        message: `Solicitud de información sobre el proyecto ${PROJECT_NAME}.`,
        consent: true,
      });
      if (crmError) {
        crmSaveFailed = true;
        console.error("Netlify recibió la solicitud, pero no se pudo guardar en Supabase:", crmError.message);
      }

      const message = [
        `Hola Yadira, estoy interesado(a) en recibir información sobre ${PROJECT_NAME}.`,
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
          ? "Tu solicitud fue enviada. Se abrirá WhatsApp para continuar la conversación; el registro interno está pendiente de revisión."
          : "¡Solicitud enviada y registrada correctamente! Se abrirá WhatsApp para continuar la conversación."
      );
      setContactName("");
      setContactPhone("");
      setContactEmail("");
      setAcceptedPrivacy(false);
    } catch (error) {
      console.error("Error al enviar la consulta del proyecto:", error);
      if (whatsappWindow) whatsappWindow.close();
      setContactStatus(error instanceof Error ? error.message : "No pudimos registrar tu solicitud. Inténtalo nuevamente.");
    } finally {
      setContactSubmitting(false);
    }
  }

  const headerText = scrolled ? "text-[#252944]" : "text-white";

  const headerBackground = scrolled
    ? "border-b border-[#E5E7EB] bg-white shadow-md"
    : "border-b border-white/10 bg-[#07101F]/20";

  return (
    <main className="min-h-screen bg-[#F7F8FA] font-sans text-[#252944]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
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
          src="/proyectos/frida-kahlo/fachada.webp"
          alt="Fachada de Frida Kahlo Wynwood Residences, desarrollo residencial en Wynwood, Miami"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#07101F]/90 via-[#07101F]/55 to-[#07101F]/10" />

        <div className="relative z-10 mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-between px-6 pb-12 pt-40">

          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 text-sm text-white/90 transition hover:text-[#C8A96B]"
          >
            <ArrowLeft size={18} />
            Volver al inicio
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="max-w-3xl pb-12"
          >
            <p className={sectionLabel}>
              RESIDENCIAS · WYNWOOD · MIAMI
            </p>

            <h1 className="mb-7 text-5xl font-extralight leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
              FRIDA KAHLO
              <span className="block font-semibold">
                WYNWOOD RESIDENCES
              </span>
            </h1>

            <p className="mb-8 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">
              Arte, arquitectura y bienestar se encuentran en una propuesta
              residencial inspirada en el espíritu creativo de Frida Kahlo,
              en Wynwood.
            </p>

            <div className="mb-9 flex items-center gap-3 text-sm text-white/90">
              <MapPin size={19} className="text-[#C8A96B]" />
              Wynwood, Miami, Florida
            </div>

            <a
              href="#solicitar-informacion"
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
            <p className={sectionLabel}>
              UNA PROPUESTA CON IDENTIDAD
            </p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              Donde el arte y la vida urbana se encuentran.
            </h2>

            <p className={`${bodyText} mb-5`}>
              Frida Kahlo Wynwood Residences es un desarrollo residencial
              proyectado en el distrito artístico de Wynwood, Miami. Su
              concepto se inspira en la autenticidad y la fuerza creativa
              de Frida Kahlo, con una arquitectura escultórica de líneas curvas.
            </p>

            <p className={bodyText}>
              El proyecto contempla 244 residencias completamente terminadas
              y amuebladas. Su propuesta integra diseño, espacios sociales,
              bienestar y una ubicación conectada con la oferta cultural,
              gastronómica y artística del vecindario.
            </p>

            <div className="mt-9 flex items-start gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
              <MapPin className="mt-1 shrink-0 text-[#C8A96B]" />

              <div>
                <p className="font-semibold text-[#252944]">
                  119 NW 29th Street
                </p>

                <p className="text-sm text-[#65717A]">
                  Miami, FL 33127
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="/proyectos/frida-kahlo/sala.webp"
              alt="Sala de una residencia amueblada de Frida Kahlo Wynwood Residences en Wynwood, Miami"
              className="h-[480px] w-full rounded-[32px] object-cover shadow-xl"
            />

            <div className="absolute -bottom-6 -left-6 hidden rounded-2xl bg-[#C8A96B] p-7 shadow-lg md:block">
              <p className="text-4xl font-light text-[#07101F]">
                244
              </p>

              <p className="mt-1 text-xs font-semibold tracking-widest text-[#07101F]">
                RESIDENCIAS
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
              <p className={sectionLabel}>
                DESCUBRE FRIDA KAHLO
              </p>

              <h2 className={sectionTitle}>
                Espacios que inspiran.
              </h2>
            </div>

            <p className="max-w-md text-base leading-relaxed text-[#65717A]">
              Ambientes concebidos para combinar diseño contemporáneo,
              bienestar y una experiencia residencial conectada con
              la energía creativa de Wynwood.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group relative h-[340px] overflow-hidden rounded-[32px] shadow-md md:h-[480px]"
            >
              <img
                src="/proyectos/frida-kahlo/piscina.webp"
                alt="Piscina y espacios exteriores de Frida Kahlo Wynwood Residences en Miami"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

              <p className="absolute bottom-7 left-7 text-xl font-medium text-white">
                Piscina y espacios exteriores
              </p>
            </motion.div>

            <div className="grid gap-6">

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative h-[210px] overflow-hidden rounded-[32px] shadow-md md:h-[227px]"
              >
                <img
                  src="/proyectos/frida-kahlo/spa.webp"
                  alt="Circuito de spa y espacios de bienestar de Frida Kahlo Wynwood Residences en Wynwood"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  Terraza y vida social
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative h-[210px] overflow-hidden rounded-[32px] shadow-md md:h-[227px]"
              >
                <img
                  src="/proyectos/frida-kahlo/gimnasio.webp"
                  alt="Gimnasio equipado de Frida Kahlo Wynwood Residences en Miami"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  Fitness y bienestar
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* AMENIDADES */}
      <section className="bg-white px-6 py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 max-w-2xl">
            <p className={sectionLabel}>
              ESTILO DE VIDA
            </p>

            <h2 className={sectionTitle}>
              Bienestar, creatividad y conexión.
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

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden rounded-[28px]">
              <img
                src="/proyectos/frida-kahlo/spa.webp"
                alt="Spa y circuito termal con sauna, vapor y piscina de inmersión fría en Frida Kahlo Wynwood Residences"
                className="h-[300px] w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center rounded-[28px] bg-[#F7F8FA] p-8 md:p-12">
              <p className={sectionLabel}>
                CIRCUITO TERMAL
              </p>

              <h3 className="mb-5 text-3xl font-light text-[#252944]">
                Un espacio para renovar la energía.
              </h3>

              <p className={bodyText}>
                La propuesta de bienestar contempla sauna, baño de vapor
                y piscina de inmersión fría, como parte de una experiencia
                diseñada para el descanso y la recuperación.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* UBICACIÓN */}
      <section className="bg-[#F7F8FA] px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">

          <div>
            <p className={sectionLabel}>
              UBICACIÓN ESTRATÉGICA
            </p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              En el corazón artístico de Wynwood.
            </h2>

            <p className={`${bodyText} mb-8`}>
              Wynwood es uno de los distritos culturales más reconocidos
              de Miami, con murales, galerías, restaurantes, tiendas y
              espacios creativos. La ubicación permite conectar con
              otros sectores de la ciudad.
            </p>

            <ul className="space-y-4">
              {[
                "En el distrito artístico de Wynwood",
                "Cerca de galerías, murales y espacios culturales",
                "Conexión con Downtown Miami y el Design District",
                "Acceso a restaurantes, tiendas y entretenimiento",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C8A96B]" />

                  <span className="text-base text-[#46535D]">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-[32px] border border-[#E5E7EB] shadow-lg">
            <iframe
              title="Ubicación de Frida Kahlo Wynwood Residences"
              src="https://www.google.com/maps?q=119+NW+29th+St,+Miami,+FL+33127&output=embed"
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
            Conoce Frida Kahlo Wynwood Residences.
          </h2>

          <p className="mb-10 text-base leading-relaxed text-white/75 md:text-lg">
            Solicita información sobre tipologías, disponibilidad, precios
            y condiciones vigentes. Yadira te acompañará para conocer
            los detalles de esta propuesta residencial en Wynwood.
          </p>

          <div
            id="solicitar-informacion"
            className="scroll-mt-28 mx-auto mt-10 max-w-2xl rounded-2xl bg-white p-6 text-left text-[#252944] shadow-2xl sm:p-8"
          >
            <h3 className="text-2xl font-semibold">Solicita información sobre este proyecto</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#65717A]">
              Déjanos tus datos y Yadira se comunicará contigo para brindarte información sobre {PROJECT_NAME}.
            </p>
            <form name="consulta-proyecto" onSubmit={submitProjectInquiry} className="mt-6 space-y-4">
              <input type="hidden" name="form-name" value="consulta-proyecto" />
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="project-bot-field">No completar</label>
                <input id="project-bot-field" name="bot-field" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <div>
                <label htmlFor="project-contact-name" className="mb-1.5 block text-sm font-medium">Nombre completo</label>
                <input id="project-contact-name" name="name" required autoComplete="name" value={contactName} onChange={(event) => setContactName(event.target.value)} placeholder="Tu nombre" className="w-full rounded-md border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10" />
              </div>
              <div>
                <label htmlFor="project-contact-phone" className="mb-1.5 block text-sm font-medium">Teléfono</label>
                <input id="project-contact-phone" name="phone" type="tel" required autoComplete="tel" value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} placeholder="Tu número de teléfono" className="w-full rounded-md border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10" />
              </div>
              <div>
                <label htmlFor="project-contact-email" className="mb-1.5 block text-sm font-medium">Correo electrónico</label>
                <input id="project-contact-email" name="email" type="email" required autoComplete="email" value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} placeholder="tu@correo.com" className="w-full rounded-md border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10" />
              </div>
              <label className="flex items-start gap-3 text-xs leading-5 text-[#65717A]">
                <input type="checkbox" required checked={acceptedPrivacy} onChange={(event) => setAcceptedPrivacy(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#252944]" />
                <span>Autorizo a Yadira Portuondo a utilizar mis datos para gestionar esta solicitud y comunicarse conmigo por teléfono, WhatsApp o correo electrónico.</span>
              </label>
              <button type="submit" disabled={contactSubmitting} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#C8A96B] px-5 py-3 text-sm font-semibold uppercase tracking-wide text-[#07101F] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60">
                <MessageCircle size={18} />
                {contactSubmitting ? "Enviando solicitud..." : "Enviar solicitud"}
              </button>
              {contactStatus && <p role="status" aria-live="polite" className="text-sm leading-5 text-[#46535D]">{contactStatus}</p>}
            </form>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-white/45">
            Las imágenes corresponden a representaciones conceptuales del
            proyecto. La disponibilidad, los precios y las condiciones
            están sujetos a confirmación por parte del desarrollador.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B1220] px-6 pt-10 text-gray-300">

        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 items-start gap-10 pb-9 md:grid-cols-[1.25fr_0.75fr_1fr] md:gap-12 lg:gap-16">

            {/* MARCA PERSONAL */}
            <div className="min-w-0">
              <Link href="/" className="mb-4 inline-flex items-center gap-3">
                <Home className="h-7 w-7 shrink-0 text-[#38BDF8]" />

                <span className="text-2xl font-bold tracking-tight text-white">
                  YADIRA PORTUONDO
                </span>
              </Link>

              <p className="mb-5 max-w-sm text-sm leading-7 text-gray-400">
                Asesoría inmobiliaria profesional, transparente y personalizada
                para acompañarte en tus decisiones inmobiliarias en Miami
                y el Sur de Florida.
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
                <li>
                  <Link href="/#home" className="transition hover:text-white">
                    Inicio
                  </Link>
                </li>

                <li>
                  <Link href="/#properties" className="transition hover:text-white">
                    Propiedades
                  </Link>
                </li>

                <li>
                  <Link href="/#projects" className="transition hover:text-white">
                    Proyectos de inversión
                  </Link>
                </li>

                <li>
                  <Link href="/#about" className="transition hover:text-white">
                    Sobre mí
                  </Link>
                </li>

                <li>
                  <Link href="/#contact" className="transition hover:text-white">
                    Contacto
                  </Link>
                </li>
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

        {/* BROKERAGE */}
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

            <div className="flex h-20 w-64 translate-x-12 items-center justify-center overflow-hidden bg-transparent">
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
              © {new Date().getFullYear()} Yadira Portuondo.
              Todos los derechos reservados.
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
