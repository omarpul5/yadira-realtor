
"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { supabase } from "@/lib/supabase";

export default function GuiaComprador() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
  });

  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting || !acceptedPrivacy) return;

    setIsSubmitting(true);

    const name = formData.name.trim();
    const phone = formData.phone.trim();
    const email = formData.email.trim().toLowerCase();

    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    try {
      // 1. Registrar en Netlify cuando esté publicado.
      // En localhost se omite porque Next.js no procesa Netlify Forms.
      if (!isLocal) {
        const body = new URLSearchParams({
          "form-name": "guia-compradores",
          "bot-field": "",
          name,
          phone,
          email,
          consent: "Aceptado",
        });

        const netlifyResponse = await fetch("/", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
        });

        if (!netlifyResponse.ok) {
          throw new Error(
            `Netlify no pudo registrar el formulario (${netlifyResponse.status}).`
          );
        }
      }

      // 2. Guardar el contacto en el CRM de Supabase.
      const { error: crmError } = await supabase
        .from("leads")
        .insert({
          full_name: name,
          phone,
          email,
          source: "buyer_guide",
          interest: "buy",
          message: "Descargó la guía para compradores.",
          consent: true,
        });

      if (crmError) {
        console.error("Error al guardar el contacto en Supabase:", crmError);

        throw new Error(
          `No fue posible guardar el contacto en el CRM: ${crmError.message}`
        );
      }

      // 3. Descargar la guía inmobiliaria.
      const link = document.createElement("a");
      link.href = "/guia-inmobiliaria.pdf";
      link.download = "Guia-Inmobiliaria-Miami.pdf";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // 4. Preparar el mensaje para WhatsApp.
      const whatsappMessage = `Hola Yadira, mi nombre es ${name}. Acabo de descargar la guía inmobiliaria para compradores desde tu web. Me gustaría recibir más información. Mi teléfono es: ${phone}. Mi correo es: ${email}`;

      const whatsappUrl = `https://wa.me/13056290218?text=${encodeURIComponent(
        whatsappMessage
      )}`;

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");

      // 5. Redireccionar a agradecimiento.
      router.push("/gracias");
    } catch (error) {
      console.error("Error al procesar el formulario:", error);

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Error desconocido al procesar la solicitud.";

      alert(`No fue posible completar tu solicitud. ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <Header />

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 py-20 lg:grid-cols-2">
        {/* LADO IZQUIERDO: TEXTO */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="mb-6 text-4xl font-bold leading-tight text-[#1E293B] md:text-5xl">
            Tu hoja de ruta para conquistar el mercado inmobiliario de Miami
          </h1>

          <p className="mb-8 text-lg text-gray-600">
            Evita errores comunes y toma decisiones financieras inteligentes.
            He destilado años de experiencia en el mercado del sur de la
            Florida para que tú no tengas que adivinar.
          </p>

          <ul className="mb-8 space-y-4">
            {[
              "El paso a paso: Del pre-aprobado al cierre sin sorpresas.",
              "Las 5 'red flags' que los inversores inteligentes revisan antes de firmar.",
              "Radiografía del mercado: ¿Cómo saber si es el momento perfecto para comprar?",
            ].map((item, i) => (
              <li
                key={i}
                className="flex items-center gap-3 text-lg font-medium text-[#1E293B]"
              >
                <span className="font-bold text-[#0284C7]">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* LADO DERECHO: FORMULARIO */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl border border-gray-100 bg-gray-50 p-8 shadow-xl md:p-10"
        >
          <h3 className="mb-6 text-2xl font-bold text-[#1E293B]">
            Obtén tu guía gratuita
          </h3>

          <form
            name="guia-compradores"
            method="POST"
            data-netlify="true"
            netlify-honeypot="bot-field"
            className="space-y-4"
            onSubmit={handleSubmit}
          >
            <input
              type="hidden"
              name="form-name"
              value="guia-compradores"
            />

            <div hidden>
              <label>
                No completar este campo:
                <input name="bot-field" />
              </label>
            </div>

            <input
              type="text"
              name="name"
              placeholder="Tu nombre"
              required
              value={formData.name}
              className="w-full rounded-xl border border-gray-200 p-4 outline-none transition focus:ring-2 focus:ring-[#0284C7]"
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />

            <div className="w-full">
              <PhoneInput
                country="us"
                value={formData.phone}
                onChange={(phone) =>
                  setFormData({ ...formData, phone: `+${phone}` })
                }
                inputProps={{
                  name: "phone",
                  required: true,
                }}
                inputClass="!w-full !p-[18px] !rounded-xl !border !border-gray-200 !text-base !font-sans !focus:ring-2 !focus:ring-[#0284C7] !pl-16"
                containerClass="!w-full"
                buttonClass="!bg-transparent !border-none !rounded-l-xl !px-4"
                placeholder="Tu teléfono"
              />
            </div>

            <input
              type="email"
              name="email"
              placeholder="Tu correo"
              required
              value={formData.email}
              className="w-full rounded-xl border border-gray-200 p-4 outline-none transition focus:ring-2 focus:ring-[#0284C7]"
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />

            {/* CONSENTIMIENTO Y POLÍTICA DE PRIVACIDAD */}
            <div className="flex items-start gap-2 pt-2">
              <input
                id="privacy-consent"
                type="checkbox"
                name="consent"
                value="Aceptado"
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-1 flex-shrink-0"
                required
              />

              <label
                htmlFor="privacy-consent"
                className="text-justify text-[11px] leading-relaxed text-gray-600"
              >
                He leído la{" "}
                <a
                  href="/politica-de-privacidad"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0284C7] underline"
                >
                  Política de Privacidad
                </a>{" "}
                y autorizo el uso de mis datos para gestionar mi solicitud
                y facilitar el contacto conmigo por WhatsApp a través de
                Yadira Portuondo.
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !acceptedPrivacy}
              className={`mt-2 w-full rounded-xl py-4 font-bold shadow-md transition ${
                isSubmitting || !acceptedPrivacy
                  ? "bg-gray-400 text-white"
                  : "bg-[#1E293B] text-white hover:bg-[#334155]"
              }`}
            >
              {isSubmitting ? "Procesando..." : "Descarga tu guía"}
            </button>
          </form>
        </motion.div>
      </div>

      <Footer />
    </main>
  );
}
