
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
  Dumbbell,
  Sparkles,
  MessageCircle,
  CheckCircle2,
  Menu,
  X,
  Home,
  Camera as InstagramIcon,
  Eye,
  Utensils,
} from "lucide-react";

const YADIRA_WHATSAPP = "https://wa.me/13056290218";
const PROJECT_NAME = "Delano Residences & Hotel Miami";

const features = [
  {
    icon: Building2,
    title: "Arquitectura icónica",
    description:
      "Una torre de 90 pisos concebida por Carlos Ott y diseñada por CUBE3, que se proyecta como un nuevo referente del skyline de Downtown Miami.",
  },
  {
    icon: Waves,
    title: "Piscinas estilo resort",
    description:
      "Espacios de piscina y descanso, incluyendo una sky pool elevada a más de 800 pies sobre el skyline de Miami.",
  },
  {
    icon: Dumbbell,
    title: "Spa y bienestar",
    description:
      "The Source by Delano, gimnasio equipado, estudio de movimiento, sauna, baño de vapor y espacios de relajación.",
  },
  {
    icon: Sparkles,
    title: "Diseño residencial",
    description:
      "Interiores concebidos por Meyer Davis, ventanales de piso a techo y residencias con acabados cuidadosamente seleccionados.",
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
  name: "Delano Residences & Hotel Miami",
  description:
    "Desarrollo residencial y hotelero de 90 pisos ubicado en 400 Biscayne Boulevard, Downtown Miami. El proyecto integra residencias, hospitalidad, gastronomía y amenidades de bienestar, con arquitectura de Carlos Ott y CUBE3 e interiores de Meyer Davis.",
  url: "https://yadiraportuondo.com/proyectos/delano-residences-miami",
  image: [
    "https://yadiraportuondo.com/proyectos/delano-residences-miami/fachada.jpg",
    "https://yadiraportuondo.com/proyectos/delano-residences-miami/interior.jpg",
    "https://yadiraportuondo.com/proyectos/delano-residences-miami/piscina.jpg",
    "https://yadiraportuondo.com/proyectos/delano-residences-miami/amenidades.jpg",
    "https://yadiraportuondo.com/proyectos/delano-residences-miami/lobby.jpg",
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "400 Biscayne Boulevard",
    addressLocality: "Miami",
    addressRegion: "FL",
    postalCode: "33132",
    addressCountry: "US",
  },
  numberOfFloors: 90,
};

export default function DelanoResidencesMiamiPage() {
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

    // Abrir la pestaña durante la interacción para evitar bloqueadores de ventanas.
    const whatsappWindow = window.open("about:blank", "_blank");

    const whatsappMessage = [
      "Hola Yadira, estoy interesado en recibir información sobre este proyecto.",
      "",
      `Proyecto: ${PROJECT_NAME}`,
      `Nombre: ${name}`,
      `Teléfono: ${phone}`,
      `Correo: ${email}`,
    ].join("\n");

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* ENCABEZADO */}
      <header
        className={`fixed left-0 top-0 z-50 w-full transition-all duration-300 ${headerBackground}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            aria-label="Inicio Yadira Portuondo"
            className={`flex items-center gap-3 ${headerText}`}
          >
            <Home
              size={31}
              strokeWidth={2}
              className={scrolled ? "text-[#0284C7]" : "text-white"}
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
          src="/proyectos/delano-residences-miami/fachada.jpg"
          alt="Fachada de Delano Residences & Hotel Miami, torre residencial y hotelera de 90 pisos en Downtown Miami"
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
              RESIDENCIAS DE LUJO · DOWNTOWN · MIAMI
            </p>

            <h1 className="mb-7 text-5xl font-extralight leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
              DELANO
              <span className="block font-semibold">MIAMI</span>
            </h1>

            <p className="mb-8 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">
              Una nueva expresión de hospitalidad y vida residencial de lujo,
              en una torre icónica que redefine el horizonte de Downtown Miami.
            </p>

            <div className="mb-9 flex items-center gap-3 text-sm text-white/90">
              <MapPin size={19} className="text-[#C8A96B]" />
              Downtown Miami, Florida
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
            <p className={sectionLabel}>UNA NUEVA EXPERIENCIA EN MIAMI</p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              Hospitalidad, diseño y vida residencial en las alturas.
            </h2>

            <p className={`${bodyText} mb-5`}>
              Delano Residences & Hotel Miami es un desarrollo residencial de
              90 pisos ubicado en 400 Biscayne Boulevard, en el corazón de
              Downtown Miami. El proyecto es desarrollado por Property Markets
              Group (PMG), con arquitectura de Carlos Ott y CUBE3.
            </p>

            <p className={bodyText}>
              Sus residencias contemplan estudios y apartamentos de una, dos
              y tres habitaciones, con interiores diseñados por Meyer Davis.
              La propuesta integra espacios residenciales, hospitalidad,
              gastronomía y amenidades de bienestar.
            </p>

            <div className="mt-9 flex items-start gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
              <MapPin className="mt-1 shrink-0 text-[#C8A96B]" />

              <div>
                <p className="font-semibold text-[#252944]">
                  400 Biscayne Boulevard
                </p>
                <p className="text-sm text-[#65717A]">
                  Miami, FL 33132
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="/proyectos/delano-residences-miami/interior.jpg"
              alt="Interior de una residencia de Delano Residences & Hotel Miami en Downtown Miami"
              className="h-[480px] w-full rounded-[32px] object-cover shadow-xl"
            />

            <div className="absolute -bottom-6 -left-6 hidden rounded-2xl bg-[#C8A96B] p-7 shadow-lg md:block">
              <p className="text-4xl font-light text-[#07101F]">90</p>
              <p className="mt-1 text-xs font-semibold tracking-widest text-[#07101F]">
                PISOS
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
              <p className={sectionLabel}>DESCUBRE DELANO</p>
              <h2 className={sectionTitle}>Una experiencia elevada.</h2>
            </div>

            <p className="max-w-md text-base leading-relaxed text-[#65717A]">
              Espacios concebidos para integrar arquitectura, bienestar,
              gastronomía y vistas panorámicas sobre Miami.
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
                src="/proyectos/delano-residences-miami/piscina.jpg"
                alt="Piscina estilo resort de Delano Residences & Hotel Miami con vistas al skyline de Downtown Miami"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

              <p className="absolute bottom-7 left-7 text-xl font-medium text-white">
                Piscinas estilo resort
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
                  src="/proyectos/delano-residences-miami/amenidades.jpg"
                  alt="Amenidades y espacios de bienestar de Delano Residences & Hotel Miami en Downtown Miami"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  Bienestar y relajación
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative h-[210px] overflow-hidden rounded-[32px] shadow-md md:h-[227px]"
              >
                <img
                  src="/proyectos/delano-residences-miami/lobby.jpg"
                  alt="Lobby y recepción de Delano Residences & Hotel Miami en Downtown Miami"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  Diseño y hospitalidad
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
            <p className={sectionLabel}>ESTILO DE VIDA</p>
            <h2 className={sectionTitle}>
              Amenidades, gastronomía y bienestar.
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

          <div className="mt-10">
            <div className="flex flex-col justify-center rounded-[28px] bg-[#F7F8FA] p-8 md:p-12">
              <p className={sectionLabel}>EXPERIENCIA DELANO</p>

              <h3 className="mb-5 text-3xl font-light text-[#252944]">
                Una nueva perspectiva de Miami.
              </h3>

              <p className={`${bodyText} mb-5`}>
                El proyecto integra una sky pool, espacios de spa y bienestar,
                restaurantes y el emblemático Delano Rose Bar.
              </p>

              <p className={bodyText}>
                También contempla un mirador panorámico en los niveles
                superiores, con vistas de 360 grados sobre la ciudad y la bahía.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="flex items-center gap-5 rounded-[28px] border border-[#E5E7EB] bg-[#F7F8FA] p-7">
              <Eye className="h-10 w-10 shrink-0 text-[#A58C62]" />
              <div>
                <h3 className="mb-1 text-lg font-semibold">Mirador panorámico</h3>
                <p className="text-sm leading-relaxed text-[#65717A]">
                  Una perspectiva elevada del skyline de Miami.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 rounded-[28px] border border-[#E5E7EB] bg-[#F7F8FA] p-7">
              <Utensils className="h-10 w-10 shrink-0 text-[#A58C62]" />
              <div>
                <h3 className="mb-1 text-lg font-semibold">Gastronomía y bares</h3>
                <p className="text-sm leading-relaxed text-[#65717A]">
                  Restaurantes y espacios gastronómicos de la propuesta Delano.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UBICACIÓN */}
      <section className="bg-[#F7F8FA] px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className={sectionLabel}>UBICACIÓN ESTRATÉGICA</p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              En el corazón de Downtown Miami.
            </h2>

            <p className={`${bodyText} mb-8`}>
              Delano se ubica sobre Biscayne Boulevard, en una zona conectada
              con la bahía, el distrito financiero, los espacios culturales y
              los principales puntos de interés de Miami.
            </p>

            <ul className="space-y-4">
              {[
                "Ubicación sobre Biscayne Boulevard",
                "Cercanía a Biscayne Bay",
                "Conexión con Brickell",
                "Acceso a Wynwood y Miami Beach",
                "Cerca de Miami Worldcenter",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C8A96B]" />
                  <span className="text-base text-[#46535D]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-[32px] border border-[#E5E7EB] shadow-lg">
            <iframe
              title="Ubicación de Delano Residences & Hotel Miami"
              src="https://www.google.com/maps?q=400+Biscayne+Boulevard,+Miami,+FL+33132&output=embed"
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
        className="scroll-mt-24 bg-[#0D1526] px-6 py-24 text-white"
      >
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className={sectionLabel}>
              HAGAMOS REALIDAD TU PRÓXIMA INVERSIÓN
            </p>

            <h2 className="mb-7 text-4xl font-light leading-tight tracking-tight text-white md:text-5xl">
              Conoce Delano Residences & Hotel Miami.
            </h2>

            <p className="mb-10 text-base leading-relaxed text-white/75 md:text-lg">
              Solicita información sobre tipologías, disponibilidad y condiciones
              vigentes. Yadira te acompañará para conocer los detalles de este
              proyecto residencial en Downtown Miami.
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

          <p className="mt-8 text-center text-xs leading-relaxed text-white/45">
            Las imágenes corresponden a representaciones del proyecto.
            La disponibilidad, las características y las condiciones están
            sujetas a confirmación por parte del desarrollador.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B1220] px-6 pt-10 text-gray-300">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 items-start gap-10 pb-9 md:grid-cols-[1.25fr_0.75fr_1fr] md:gap-12 lg:gap-16">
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

            <div className="md:pl-2">
              <h4 className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-[#C8A96B]">
                Explora
              </h4>

              <ul className="space-y-3 text-sm text-gray-400">
                <li><Link href="/#home" className="transition hover:text-white">Inicio</Link></li>
                <li><Link href="/#properties" className="transition hover:text-white">Propiedades</Link></li>
                <li><Link href="/#projects" className="transition hover:text-white">Proyectos de inversión</Link></li>
                <li><Link href="/#about" className="transition hover:text-white">Sobre mí</Link></li>
                <li><Link href="/#contact" className="transition hover:text-white">Contacto</Link></li>
              </ul>
            </div>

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

      {/* BOTÓN FLOTANTE WHATSAPP */}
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
