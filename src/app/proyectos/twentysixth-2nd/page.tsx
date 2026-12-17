
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Building2,
  Waves,
  BriefcaseBusiness,
  Sparkles,
  MessageCircle,
  CheckCircle2,
  Menu,
  X,
  Home,
  Flower2,
  Camera,
} from "lucide-react";

const YADIRA_WHATSAPP = "https://wa.me/13056290218";
const PROJECT_NAME = "TwentySixth & 2nd Wynwood Residences";

const features = [
  {
    icon: Building2,
    title: "Arquitectura contemporánea",
    description:
      "Un edificio residencial boutique de ocho niveles, ubicado en el dinámico distrito de Wynwood.",
  },
  {
    icon: Waves,
    title: "Sky Swim Lounge",
    description:
      "Piscina en la azotea estilo resort, cabañas, bar exterior y espacios para descansar.",
  },
  {
    icon: Flower2,
    title: "Bienestar integral",
    description:
      "Jardines, espacios de meditación, sauna, baño de vapor, duchas revitalizantes y áreas de relajación.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Residencia y oficina",
    description:
      "Residencias amobladas y suites de oficina disponibles en determinadas unidades.",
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
  name: "TwentySixth & 2nd Wynwood Residences",
  description:
    "Desarrollo residencial boutique de ocho niveles y 233 residencias ubicado en Wynwood, Miami. Su propuesta integra residencias amobladas, espacios de trabajo y amenidades enfocadas en el bienestar.",
  url: "https://yadiraportuondo.com/proyectos/twentysixth-2nd",
  image: [
    "https://yadiraportuondo.com/proyectos/twentysixth-2nd/fachada.webp",
    "https://yadiraportuondo.com/proyectos/twentysixth-2nd/sala.webp",
    "https://yadiraportuondo.com/proyectos/twentysixth-2nd/piscina.webp",
    "https://yadiraportuondo.com/proyectos/twentysixth-2nd/jardin.webp",
    "https://yadiraportuondo.com/proyectos/twentysixth-2nd/lobby.webp",
    "https://yadiraportuondo.com/proyectos/twentysixth-2nd/oficina.webp",
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Miami",
    addressRegion: "FL",
    addressCountry: "US",
  },
  numberOfFloors: 8,
  numberOfAccommodationUnits: 233,
};

export default function TwentySixthPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [formStatus, setFormStatus] = useState("");

  const submitProjectInquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!consent) {
      setFormStatus("Por favor, acepta el tratamiento de tus datos para continuar.");
      return;
    }

    // Se abre una pestaña durante la interacción del usuario para evitar bloqueadores.
    const whatsappWindow = window.open("about:blank", "_blank");

    const whatsappMessage = [
      "Hola Yadira, estoy interesado en recibir información sobre este proyecto.",
      "",
      `Proyecto: ${PROJECT_NAME}`,
      `Nombre: ${name}`,
      `Teléfono: ${phone}`,
      `Correo: ${email}`,
    ].join("\\n");

    try {
      if (process.env.NODE_ENV === "production") {
        const netlifyBody = new URLSearchParams({
          "form-name": "consulta-proyecto",
          "bot-field": "",
          name,
          phone,
          email,
          consent: "Aceptado",
          project: PROJECT_NAME,
        });

        const netlifyResponse = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: netlifyBody.toString(),
        });

        if (!netlifyResponse.ok) {
          throw new Error("No fue posible registrar el formulario en Netlify.");
        }
      }

      const { error } = await supabase.from("leads").insert({
        full_name: name,
        email,
        phone,
        source: "project_inquiry",
        interest: "investment",
        message: `Solicitud de información sobre ${PROJECT_NAME}.`,
        consent: true,
      });

      if (error) {
        setFormStatus(
          "Recibimos tus datos en el formulario. El registro en nuestro CRM quedó pendiente; puedes continuar por WhatsApp."
        );
      } else {
        setFormStatus("¡Gracias! Tus datos fueron enviados correctamente. Te abriré WhatsApp para continuar.");
      }

      const whatsappUrl = `${YADIRA_WHATSAPP}?text=${encodeURIComponent(whatsappMessage)}`;
      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.href = whatsappUrl;
      }
    } catch (error) {
      if (whatsappWindow) whatsappWindow.close();
      console.error("Error al enviar la solicitud:", error);
      setFormStatus(
        "No fue posible enviar el formulario. Inténtalo nuevamente o comunícate directamente por WhatsApp."
      );
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);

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
          src="/proyectos/twentysixth-2nd/fachada.webp"
          alt="Fachada de TwentySixth & 2nd Wynwood Residences, desarrollo residencial boutique en Wynwood, Miami"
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
              PROYECTOS DE INVERSIÓN · WYNWOOD
            </p>

            <h1 className="mb-7 text-5xl font-extralight leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
              TWENTYSIXTH
              <span className="block font-semibold">& 2ND</span>
              <span className="mt-3 block text-2xl font-light tracking-[0.2em] sm:text-3xl">
                WYNWOOD RESIDENCES
              </span>
            </h1>

            <p className="mb-8 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">
              Un concepto residencial que conecta diseño, bienestar,
              arte y nuevas formas de vivir y trabajar en Wynwood.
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
              UNA NUEVA FORMA DE VIVIR
            </p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              Donde el hogar y la creatividad se encuentran.
            </h2>

            <p className={`${bodyText} mb-5`}>
              TwentySixth & 2nd Wynwood Residences es un desarrollo
              residencial boutique de ocho niveles y 233 residencias,
              concebido para integrarse al entorno artístico y cultural
              de Wynwood.
            </p>

            <p className={bodyText}>
              Sus residencias se ofrecen completamente terminadas y
              amobladas. El concepto incorpora espacios de trabajo,
              tecnología para el edificio y una propuesta de amenidades
              enfocada en el bienestar personal y profesional.
            </p>

            <div className="mt-9 flex items-start gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
              <MapPin className="mt-1 shrink-0 text-[#C8A96B]" />

              <div>
                <p className="font-semibold text-[#252944]">
                  Wynwood · Miami
                </p>

                <p className="text-sm text-[#65717A]">
                  Florida, Estados Unidos
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="/proyectos/twentysixth-2nd/sala.webp"
              alt="Sala de una residencia amoblada de TwentySixth & 2nd Wynwood Residences en Miami"
              className="h-[480px] w-full rounded-[32px] object-cover shadow-xl"
            />

            <div className="absolute -bottom-6 -left-6 hidden rounded-2xl bg-[#C8A96B] p-7 shadow-lg md:block">
              <p className="text-4xl font-light text-[#07101F]">
                233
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
                DESCUBRE TWENTYSIXTH & 2ND
              </p>

              <h2 className={sectionTitle}>
                Diseño en cada detalle.
              </h2>
            </div>

            <p className="max-w-md text-base leading-relaxed text-[#65717A]">
              Espacios concebidos para combinar arquitectura,
              tranquilidad, productividad y bienestar.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            {/* PISCINA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group relative h-[340px] overflow-hidden rounded-[32px] shadow-md md:h-[480px]"
            >
              <img
                src="/proyectos/twentysixth-2nd/piscina.webp"
                alt="Piscina estilo resort Sky Swim Lounge en la azotea de TwentySixth & 2nd Wynwood Residences"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

              <p className="absolute bottom-7 left-7 text-xl font-medium text-white">
                Sky Swim Lounge
              </p>
            </motion.div>

            <div className="grid gap-6">

              {/* JARDÍN */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative h-[210px] overflow-hidden rounded-[32px] shadow-md md:h-[227px]"
              >
                <img
                  src="/proyectos/twentysixth-2nd/jardin.webp"
                  alt="Jardín y espacios exteriores de bienestar de TwentySixth & 2nd en Wynwood, Miami"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  Jardines y espacios de bienestar
                </p>
              </motion.div>

              {/* LOBBY */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative h-[210px] overflow-hidden rounded-[32px] shadow-md md:h-[227px]"
              >
                <img
                  src="/proyectos/twentysixth-2nd/lobby.webp"
                  alt="Lobby y recepción de TwentySixth & 2nd Wynwood Residences en Miami"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  Lobby y recepción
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
              Espacios para vivir el bienestar.
            </h2>

            <p className={`${bodyText} mt-5`}>
              Una propuesta de amenidades que busca integrar actividad
              física, descanso, naturaleza y espacios para compartir.
            </p>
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

          {/* ESPACIOS DE OFICINA */}
          <div className="mt-12 grid gap-6 md:grid-cols-2 md:items-center">
            <img
              src="/proyectos/twentysixth-2nd/oficina.webp"
              alt="Suite de oficina y espacio de trabajo de TwentySixth & 2nd Wynwood Residences"
              className="h-[340px] w-full rounded-[28px] object-cover shadow-lg"
            />

            <div className="rounded-[28px] bg-[#F7F8FA] p-8 md:p-12">
              <p className={sectionLabel}>
                ESPACIOS FLEXIBLES
              </p>

              <h3 className="mb-5 text-3xl font-light leading-tight text-[#252944]">
                Tu residencia y tu espacio profesional.
              </h3>

              <p className={bodyText}>
                El proyecto contempla suites de oficina disponibles
                para determinadas residencias, con espacios de trabajo
                y áreas compartidas. Consulta las condiciones y
                disponibilidad con el equipo comercial.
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
              En el corazón creativo de Wynwood.
            </h2>

            <p className={`${bodyText} mb-8`}>
              Wynwood reúne galerías de arte, murales, restaurantes,
              tiendas y espacios culturales. Una ubicación que conecta
              la vida residencial con uno de los distritos más dinámicos
              de Miami.
            </p>

            <ul className="space-y-4">
              {[
                "Cercanía a Wynwood Walls",
                "Galerías y espacios culturales",
                "Restaurantes y propuestas gastronómicas",
                "Comercios y entretenimiento",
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
              title="Ubicación de TwentySixth & 2nd Wynwood Residences"
              src="https://www.google.com/maps?q=Wynwood,+Miami,+Florida&output=embed"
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
      <section
        id="solicitar-informacion"
        className="scroll-mt-24 bg-[#0D1526] px-6 py-20 text-white"
      >
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className={sectionLabel}>
              HAGAMOS REALIDAD TU PRÓXIMA INVERSIÓN
            </p>

            <h2 className="mb-7 text-4xl font-light leading-tight tracking-tight text-white md:text-5xl">
              Conoce TwentySixth & 2nd.
            </h2>

            <p className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">
              Solicita información sobre tipologías, características,
              condiciones y disponibilidad vigente. Te acompañaré durante
              el proceso para que puedas evaluar esta alternativa inmobiliaria.
            </p>
          </div>

          <form
            name="consulta-proyecto"
            method="POST"
            data-netlify="true"
            onSubmit={submitProjectInquiry}
            className="rounded-[28px] border border-white/10 bg-white/[0.06] p-6 text-left shadow-xl sm:p-9"
          >
            <input type="hidden" name="form-name" value="consulta-proyecto" />
            <p className="hidden">
              <label>
                No completar este campo:
                <input name="bot-field" />
              </label>
            </p>
            <input type="hidden" name="project" value={PROJECT_NAME} />

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium text-white/90">
                Nombre completo
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Tu nombre"
                  className="mt-2 w-full rounded-xl border border-white/15 bg-white px-4 py-3 text-[#252944] outline-none transition focus:border-[#C8A96B] focus:ring-2 focus:ring-[#C8A96B]/30"
                />
              </label>

              <label className="block text-sm font-medium text-white/90">
                Teléfono
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="Tu número de contacto"
                  className="mt-2 w-full rounded-xl border border-white/15 bg-white px-4 py-3 text-[#252944] outline-none transition focus:border-[#C8A96B] focus:ring-2 focus:ring-[#C8A96B]/30"
                />
              </label>

              <label className="block text-sm font-medium text-white/90 sm:col-span-2">
                Correo electrónico
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="tu@correo.com"
                  className="mt-2 w-full rounded-xl border border-white/15 bg-white px-4 py-3 text-[#252944] outline-none transition focus:border-[#C8A96B] focus:ring-2 focus:ring-[#C8A96B]/30"
                />
              </label>
            </div>

            <label className="mt-6 flex items-start gap-3 text-sm leading-relaxed text-white/75">
              <input
                name="consent"
                type="checkbox"
                required
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-[#C8A96B]"
              />
              <span>
                Autorizo el tratamiento de mis datos personales para recibir
                información y contacto relacionado con este proyecto.
              </span>
            </label>

            <button
              type="submit"
              className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#C8A96B] px-8 py-4 text-sm font-semibold tracking-wide text-[#07101F] transition-all duration-300 hover:scale-[1.01] hover:bg-white"
            >
              <MessageCircle size={19} />
              ENVIAR SOLICITUD Y CONTINUAR
            </button>

            {formStatus && (
              <p role="status" className="mt-5 text-center text-sm leading-relaxed text-white/85">
                {formStatus}
              </p>
            )}
          </form>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-white/45">
            Las características, precios, condiciones y disponibilidad
            están sujetos a confirmación por parte del desarrollador.
            Las imágenes son representaciones conceptuales del proyecto.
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
              <Link
                href="/#home"
                className="mb-4 inline-flex items-center gap-3"
              >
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

            <div className="flex h-20 w-64 translate-x-0 items-center justify-center overflow-hidden bg-transparent sm:translate-x-12">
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
    </main>
  );
}
