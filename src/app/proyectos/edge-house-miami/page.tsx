
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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
} from "lucide-react";

const features = [
  {
    icon: Building2,
    title: "Arquitectura contemporánea",
    description:
      "Una torre residencial de 57 pisos diseñada por Kobi Karp, con una propuesta arquitectónica moderna en Edgewater.",
  },
  {
    icon: Waves,
    title: "Piscinas estilo resort",
    description:
      "Dos piscinas, terrazas, cabañas y espacios exteriores para disfrutar del clima y las vistas de Miami.",
  },
  {
    icon: Dumbbell,
    title: "Bienestar y fitness",
    description:
      "Gimnasio equipado, estudio de yoga, spa, sauna y espacios dedicados al bienestar.",
  },
  {
    icon: Sparkles,
    title: "Residencias amobladas",
    description:
      "Interiores diseñados por Adriana Hoyos, cocinas europeas y acabados contemporáneos.",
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
  name: "Edge House Miami",
  description:
    "Desarrollo residencial de 57 pisos ubicado en Edgewater, Miami. Su propuesta integra arquitectura contemporánea diseñada por Kobi Karp, interiores de Adriana Hoyos Design Studio, residencias amobladas y amenidades orientadas al bienestar.",
  url: "https://yadiraportuondo.com/proyectos/edge-house-miami",
  image: [
    "https://yadiraportuondo.com/proyectos/edge-house-miami/fachada.jpg",
    "https://yadiraportuondo.com/proyectos/edge-house-miami/interior.jpg",
    "https://yadiraportuondo.com/proyectos/edge-house-miami/piscina.jpg",
    "https://yadiraportuondo.com/proyectos/edge-house-miami/amenidades.jpg",
    "https://yadiraportuondo.com/proyectos/edge-house-miami/lobby.jpg",
    "https://yadiraportuondo.com/proyectos/edge-house-miami/terraza.jpg",
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "1837 NE 4th Avenue",
    addressLocality: "Miami",
    addressRegion: "FL",
    postalCode: "33132",
    addressCountry: "US",
  },
  numberOfFloors: 57,
};

export default function EdgeHouseMiamiPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [formStatus, setFormStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitProjectInquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!consent || isSubmitting) return;

    setIsSubmitting(true);
    setFormStatus("");
    const whatsappWindow = window.open("about:blank", "_blank");

    try {
      const formData = new URLSearchParams();
      formData.append("form-name", "consulta-proyecto");
      formData.append("bot-field", "");
      formData.append("name", name);
      formData.append("phone", phone);
      formData.append("email", email);
      formData.append("consent", "Aceptado");
      formData.append("project", "Edge House Miami");

      if (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
        const netlifyResponse = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: formData.toString(),
        });
        if (!netlifyResponse.ok) {
          throw new Error("No fue posible enviar el formulario. Inténtalo nuevamente.");
        }
      }

      const { error } = await supabase.from("leads").insert({
        full_name: name,
        email,
        phone,
        source: "project_inquiry",
        interest: "investment",
        message: "Solicitud de información sobre Edge House Miami.",
        consent: true,
      });

      const message = [
        "Hola Yadira, quiero recibir información sobre Edge House Miami.",
        "",
        `Nombre: ${name}`,
        `Teléfono: ${phone}`,
        `Correo: ${email}`,
      ].join("\n");

      if (whatsappWindow) {
        whatsappWindow.location.href = `https://wa.me/13056290218?text=${encodeURIComponent(message)}`;
      } else {
        window.location.href = `https://wa.me/13056290218?text=${encodeURIComponent(message)}`;
      }

      setFormStatus(
        error
          ? "Tu solicitud fue enviada. Te estamos comunicando con Yadira por WhatsApp; el registro interno está pendiente."
          : "¡Gracias! Tu solicitud fue registrada. Se abrirá WhatsApp para continuar con Yadira."
      );
      setName("");
      setPhone("");
      setEmail("");
      setConsent(false);
    } catch (error) {
      if (whatsappWindow) whatsappWindow.close();
      setFormStatus(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al enviar tu solicitud. Inténtalo nuevamente."
      );
    } finally {
      setIsSubmitting(false);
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
          src="/proyectos/edge-house-miami/fachada.jpg"
          alt="Fachada de Edge House Miami, desarrollo residencial de 57 pisos en Edgewater"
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
              RESIDENCIAS DE LUJO · EDGEWATER · MIAMI
            </p>

            <h1 className="mb-7 text-5xl font-extralight leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
              EDGE HOUSE
              <span className="block font-semibold">MIAMI</span>
            </h1>

            <p className="mb-8 max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">
              Diseño contemporáneo, residencias amobladas y una ubicación
              privilegiada en el corazón de Edgewater, uno de los sectores
              más atractivos de Miami.
            </p>

            <div className="mb-9 flex items-center gap-3 text-sm text-white/90">
              <MapPin size={19} className="text-[#C8A96B]" />
              Edgewater, Miami, Florida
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
            <p className={sectionLabel}>UNA PROPUESTA CON IDENTIDAD</p>

            <h2 className={`mb-7 ${sectionTitle}`}>
              Una nueva forma de vivir e invertir en Miami.
            </h2>

            <p className={`${bodyText} mb-5`}>
              Edge House Miami es un desarrollo residencial de 57 pisos
              ubicado en Edgewater. Su arquitectura contemporánea, diseñada
              por Kobi Karp, se complementa con interiores concebidos por
              Adriana Hoyos Design Studio.
            </p>

            <p className={bodyText}>
              El proyecto ofrece residencias completamente terminadas y
              amobladas, con tipologías que incluyen estudios y apartamentos
              de una, dos y tres habitaciones. También contempla opciones
              de alquiler a corto plazo, sujetas a las condiciones vigentes
              del proyecto.
            </p>

            <div className="mt-9 flex items-start gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
              <MapPin className="mt-1 shrink-0 text-[#C8A96B]" />

              <div>
                <p className="font-semibold text-[#252944]">
                  1837 NE 4th Avenue
                </p>
                <p className="text-sm text-[#65717A]">
                  Miami, FL 33132
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="/proyectos/edge-house-miami/interior.jpg"
              alt="Interiores contemporáneos de las residencias amobladas de Edge House Miami en Edgewater"
              className="h-[480px] w-full rounded-[32px] object-cover shadow-xl"
            />

            <div className="absolute -bottom-6 -left-6 hidden rounded-2xl bg-[#C8A96B] p-7 shadow-lg md:block">
              <p className="text-4xl font-light text-[#07101F]">57</p>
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
              <p className={sectionLabel}>DESCUBRE EDGE HOUSE</p>
              <h2 className={sectionTitle}>Espacios que inspiran.</h2>
            </div>

            <p className="max-w-md text-base leading-relaxed text-[#65717A]">
              Ambientes diseñados para combinar elegancia, comodidad y
              una experiencia residencial contemporánea.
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
                src="/proyectos/edge-house-miami/piscina.jpg"
                alt="Piscinas estilo resort de Edge House Miami, desarrollo residencial en Edgewater, Miami"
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
                  src="/proyectos/edge-house-miami/amenidades.jpg"
                  alt="Amenidades y espacios de bienestar de Edge House Miami en Miami, Florida"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  Espacios de bienestar
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative h-[210px] overflow-hidden rounded-[32px] shadow-md md:h-[227px]"
              >
                <img
                  src="/proyectos/edge-house-miami/lobby.jpg"
                  alt="Lobby y recepción de Edge House Miami, proyecto residencial en Edgewater"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#07101F]/75 via-transparent to-transparent" />

                <p className="absolute bottom-6 left-6 text-lg font-medium text-white">
                  Diseño y elegancia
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
              Amenidades, diseño y bienestar.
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
                src="/proyectos/edge-house-miami/terraza.jpg"
                alt="Terraza exterior de Edge House Miami con espacios para disfrutar del clima de Miami"
                className="h-[300px] w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center rounded-[28px] bg-[#F7F8FA] p-8 md:p-12">
              <p className={sectionLabel}>RESIDENCIAS</p>

              <h3 className="mb-5 text-3xl font-light text-[#252944]">
                Tu espacio, tu estilo de vida.
              </h3>

              <p className={bodyText}>
                Las residencias cuentan con cocinas de diseño europeo,
                electrodomésticos de alta gama, acabados contemporáneos
                y mobiliario seleccionado por Adriana Hoyos.
              </p>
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
              En el corazón de Edgewater.
            </h2>

            <p className={`${bodyText} mb-8`}>
              Edge House se encuentra en Edgewater, un sector de Miami
              reconocido por su cercanía a la Bahía de Biscayne y por su
              conexión con importantes zonas culturales, comerciales
              y gastronómicas de la ciudad.
            </p>

            <ul className="space-y-4">
              {[
                "Ubicación en el sector de Edgewater",
                "Cercanía a la Bahía de Biscayne",
                "Conexión con Downtown Miami",
                "Acceso a Wynwood y Design District",
                "Cerca de parques, restaurantes y comercios",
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
              title="Ubicación de Edge House Miami"
              src="https://www.google.com/maps?q=1837+NE+4th+Ave,+Miami,+FL+33132&output=embed"
              width="100%"
              height="420"
              loading="lazy"
              className="border-0"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* CONTACTO Y FORMULARIO */}
      <section id="solicitar-informacion" className="bg-[#0D1526] px-6 py-24 text-white">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className={sectionLabel}>HAGAMOS REALIDAD TU PRÓXIMA INVERSIÓN</p>
            <h2 className="mb-7 text-4xl font-light leading-tight tracking-tight text-white md:text-5xl">
              Conoce Edge House Miami.
            </h2>
            <p className="mb-8 text-base leading-relaxed text-white/75 md:text-lg">
              Déjanos tus datos y Yadira se pondrá en contacto contigo para
              compartir información sobre las residencias, disponibilidad y
              condiciones vigentes de este proyecto en Edgewater.
            </p>
            <p className="text-sm leading-relaxed text-white/55">
              Atención personalizada para acompañarte en cada etapa de tu decisión.
            </p>
          </div>

          <form onSubmit={submitProjectInquiry} className="rounded-[28px] bg-white p-7 text-[#252944] shadow-2xl md:p-9">
            <h3 className="mb-2 text-2xl font-semibold">Solicita información</h3>
            <p className="mb-7 text-sm leading-relaxed text-[#65717A]">
              Completa tus datos para recibir asesoría sobre Edge House Miami.
            </p>

            <div className="space-y-5">
              <div>
                <label htmlFor="edge-name" className="mb-2 block text-sm font-medium">Nombre completo</label>
                <input id="edge-name" name="name" type="text" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-[#D9DEE5] px-4 py-3 outline-none transition focus:border-[#C8A96B]" placeholder="Tu nombre" />
              </div>
              <div>
                <label htmlFor="edge-phone" className="mb-2 block text-sm font-medium">Teléfono</label>
                <input id="edge-phone" name="phone" type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} className="w-full rounded-xl border border-[#D9DEE5] px-4 py-3 outline-none transition focus:border-[#C8A96B]" placeholder="Tu número de contacto" />
              </div>
              <div>
                <label htmlFor="edge-email" className="mb-2 block text-sm font-medium">Correo electrónico</label>
                <input id="edge-email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-[#D9DEE5] px-4 py-3 outline-none transition focus:border-[#C8A96B]" placeholder="tunombre@correo.com" />
              </div>
              <label className="flex items-start gap-3 text-sm leading-relaxed text-[#65717A]">
                <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-[#C8A96B]" />
                <span>
                  Autorizo el uso de mis datos para recibir información y ser contactado sobre este proyecto.
                  Consulta nuestra{" "}
                  <Link
                    href="/politica-de-privacidad"
                    target="_blank"
                    className="font-semibold text-[#A58C62] underline underline-offset-2 hover:text-[#806B49]"
                  >
                    política de privacidad
                  </Link>.
                </span>
              </label>
              <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-3 rounded-full bg-[#C8A96B] px-8 py-4 text-sm font-semibold tracking-wide text-[#07101F] transition-all hover:bg-[#B99A5D] disabled:cursor-not-allowed disabled:opacity-60">
                {isSubmitting ? "ENVIANDO..." : "SOLICITAR INFORMACIÓN"}
                <ArrowRight size={18} />
              </button>
              {formStatus && <p role="status" aria-live="polite" className="text-sm leading-relaxed text-[#46535D]">{formStatus}</p>}
            </div>
          </form>
        </div>
        <p className="mx-auto mt-12 max-w-4xl text-center text-xs leading-relaxed text-white/45">
          Las imágenes corresponden a representaciones del proyecto. La disponibilidad, los precios y las condiciones están sujetos a confirmación por parte del desarrollador.
        </p>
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
