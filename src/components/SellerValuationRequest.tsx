
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardList, MessageCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Operation = "vender" | "rentar" | "conocer-valor";

const PROPERTY_TYPES = [
  "Single Family Home",
  "Townhouse",
  "Condominium",
  "Apartment",
  "Villa",
  "Duplex",
  "Triplex",
  "Fourplex",
  "Multifamily",
  "Land / Lot",
  "Manufactured Home",
  "Commercial",
  "Otro",
];

const OPERATION_LABELS: Record<Operation, string> = {
  vender: "VENDER",
  rentar: "RENTAR",
  "conocer-valor": "CONOCER SU VALOR",
};

const TIMEFRAMES = [
  "Ahora",
  "En 1 a 3 meses",
  "En 3 a 6 meses",
  "Estoy evaluando",
];

export default function SellerValuationRequest() {
  const [operation, setOperation] = useState<Operation>("vender");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [bedrooms, setBedrooms] = useState("Seleccionar");
  const [bathrooms, setBathrooms] = useState("Seleccionar");
  const [sqft, setSqft] = useState("");
  const [timeframe, setTimeframe] = useState("Ahora");
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting || !acceptedPrivacy) return;

    setSubmitting(true);
    setStatus("");
    setStatusIsError(false);

    const contactName = name.trim();
    const contactEmail = email.trim().toLowerCase();
    const contactPhone = phone.trim();
    const cleanAddress = address.trim();
    const cleanCity = city.trim();
    const cleanPostalCode = postalCode.trim();
    const cleanNotes = notes.trim();

    // Abrir WhatsApp durante la acción del usuario
    // para evitar que el navegador bloquee la ventana.
    const whatsappWindow = whatsappOptIn
      ? window.open("about:blank", "_blank")
      : null;

    let crmSaved = false;

    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    const formData = new URLSearchParams();

    formData.set("form-name", "valoracion-propiedad");
    formData.set("bot-field", "");
    formData.set("operation", operation);
    formData.set("address", cleanAddress);
    formData.set("city", cleanCity);
    formData.set("postalCode", cleanPostalCode);
    formData.set("propertyType", propertyType);
    formData.set("bedrooms", bedrooms);
    formData.set("bathrooms", bathrooms);
    formData.set("sqft", sqft);
    formData.set("timeframe", timeframe);
    formData.set("notes", cleanNotes);
    formData.set("name", contactName);
    formData.set("email", contactEmail);
    formData.set("phone", contactPhone);
    formData.set("consent", "Aceptado");
    formData.set("whatsappOptIn", whatsappOptIn ? "Sí" : "No");

    try {
      // 1. Registrar la solicitud en Netlify Forms cuando esté publicado.
      // En localhost se omite porque el servidor local de Next.js
      // no procesa los envíos de Netlify Forms.
      if (!isLocal) {
        const response = await fetch("/", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formData.toString(),
        });

        if (!response.ok) {
          throw new Error(
            `No fue posible registrar la solicitud en Netlify (${response.status}).`
          );
        }
      }

      // 2. Registrar el contacto y la información del inmueble
      // en Supabase, tabla leads.
      try {
        const interest =
          operation === "vender"
            ? "sell"
            : operation === "rentar"
            ? "rent"
            : "valuation";

        const leadMessage = [
          "SOLICITUD DE VALORACIÓN DE PROPIEDAD",
          `Solicitud: ${OPERATION_LABELS[operation]}`,
          `Dirección: ${cleanAddress}`,
          `Ciudad: ${cleanCity}`,
          `ZIP Code: ${cleanPostalCode}`,
          `Tipo de propiedad: ${propertyType}`,
          `Habitaciones: ${bedrooms}`,
          `Baños: ${bathrooms}`,
          `Área: ${sqft.trim() ? `${sqft.trim()} sq ft` : "No especificada"}`,
          `Plazo estimado: ${timeframe}`,
          `Observaciones: ${cleanNotes || "Sin observaciones"}`,
          `Autorización WhatsApp: ${whatsappOptIn ? "Sí" : "No"}`,
        ].join("\n");

        const { error: crmError } = await supabase
          .from("leads")
          .insert({
            full_name: contactName,
            phone: contactPhone,
            email: contactEmail,
            source: "seller_valuation_request",
            interest,
            message: leadMessage,
            consent: true,
          });

        if (crmError) {
          console.error(
            "Error al registrar la valoración en el CRM:",
            crmError.message
          );
        } else {
          crmSaved = true;
        }
      } catch (crmException) {
        console.error(
          "No fue posible conectar con el CRM:",
          crmException
        );
      }

      // 3. Preparar el mensaje para WhatsApp.
      if (whatsappWindow && !whatsappWindow.closed) {
        const message = [
          "Hola Yadira, quiero solicitar una revisión de mi propiedad.",
          `Solicitud: ${OPERATION_LABELS[operation]}`,
          `Dirección: ${cleanAddress}`,
          `Ciudad: ${cleanCity}`,
          `ZIP Code: ${cleanPostalCode}`,
          `Tipo de propiedad: ${propertyType}`,
          `Habitaciones: ${bedrooms}`,
          `Baños: ${bathrooms}`,
          `Área: ${sqft.trim() ? `${sqft.trim()} sq ft` : "No especificada"}`,
          `Plazo estimado: ${timeframe}`,
          `Observaciones: ${cleanNotes || "Sin observaciones"}`,
          `Nombre: ${contactName}`,
          `Teléfono: ${contactPhone}`,
          `Correo: ${contactEmail}`,
        ].join("\n");

        whatsappWindow.location.href =
          `https://wa.me/13056290218?text=${encodeURIComponent(message)}`;
      }

      // 4. Informar el resultado real del registro.
      if (crmSaved) {
        setStatus(
          whatsappOptIn
            ? "Tu solicitud fue registrada correctamente. Se abrirá WhatsApp para que revises el mensaje antes de enviarlo a Yadira."
            : "Tu solicitud fue registrada correctamente. Yadira podrá revisar la información y ponerse en contacto contigo."
        );
      } else {
        setStatus(
          whatsappOptIn
            ? "Tu solicitud fue recibida por el formulario, pero no se pudo confirmar su registro en el CRM. Se abrirá WhatsApp para continuar con Yadira."
            : "Tu solicitud fue recibida por el formulario, pero no se pudo confirmar su registro en el CRM. Yadira podrá recibir tu solicitud mediante el formulario del sitio."
        );
      }

      setStatusIsError(false);

      // 5. Limpiar los campos después de recibir la solicitud.
      setAddress("");
      setCity("");
      setPostalCode("");
      setPropertyType("");
      setBedrooms("Seleccionar");
      setBathrooms("Seleccionar");
      setSqft("");
      setTimeframe("Ahora");
      setNotes("");
      setName("");
      setEmail("");
      setPhone("");
      setAcceptedPrivacy(false);
    } catch (error) {
      console.error(
        "Error al registrar la solicitud de valoración:",
        error
      );

      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.close();
      }

      setStatus(
        "No pudimos registrar tu solicitud. Revisa tu conexión e inténtalo nuevamente."
      );
      setStatusIsError(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="vender"
      className="scroll-mt-28 bg-white px-5 py-16 md:px-6 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#A88A52]">
            Vender · Rentar · Conocer su valor
          </p>

          <h2 className="text-3xl font-light leading-tight tracking-tight text-[#252944] md:text-5xl">
            ¿Cuánto vale tu propiedad hoy?
          </h2>

          <p className="mt-4 text-base leading-relaxed text-[#626779] md:text-lg">
            Recibe una valoración personalizada, confidencial y sin compromiso.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E7E3DA] bg-white shadow-[0_18px_55px_rgba(37,41,68,0.08)]">
          <div className="grid grid-cols-3 border-b border-[#EAE7E0]">
            {(["vender", "rentar", "conocer-valor"] as Operation[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setOperation(item)}
                  aria-pressed={operation === item}
                  className={`min-h-14 px-2 py-4 text-[10px] font-semibold tracking-[0.1em] transition sm:text-sm ${
                    operation === item
                      ? "border-b-2 border-[#C8A96B] bg-[#252944] text-white"
                      : "bg-white text-[#555B70] hover:bg-[#F7F6F2]"
                  }`}
                >
                  {OPERATION_LABELS[item]}
                </button>
              )
            )}
          </div>

          <form onSubmit={submitRequest} className="p-5 sm:p-8 md:p-10">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2EEE5] text-[#8F7444]">
                <ClipboardList size={19} />
              </div>

              <div>
                <h3 className="text-xl font-semibold text-[#252944]">
                  Cuéntanos sobre tu propiedad
                </h3>
                <p className="text-sm text-[#777D8B]">
                  Completa la información para solicitar una revisión personalizada.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="md:col-span-2">
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Dirección completa <span className="text-red-600">*</span>
                </span>

                <input
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  required
                  autoComplete="street-address"
                  placeholder="Dirección de la propiedad"
                  className="w-full rounded-lg border border-[#D9DCE2] bg-white px-4 py-3.5 text-sm text-[#252944] outline-none transition placeholder:text-[#9A9EAA] focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Ciudad <span className="text-red-600">*</span>
                </span>

                <input
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  required
                  autoComplete="address-level2"
                  placeholder="Ciudad"
                  className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  ZIP Code <span className="text-red-600">*</span>
                </span>

                <input
                  value={postalCode}
                  onChange={(event) => setPostalCode(event.target.value)}
                  required
                  autoComplete="postal-code"
                  inputMode="numeric"
                  placeholder="Código postal"
                  className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                />
              </label>

              <label className="md:col-span-2">
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Tipo de propiedad <span className="text-red-600">*</span>
                </span>

                <select
                  value={propertyType}
                  onChange={(event) => setPropertyType(event.target.value)}
                  required
                  className="w-full rounded-lg border border-[#D9DCE2] bg-white px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                >
                  <option value="">Seleccionar tipo de propiedad</option>

                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                {propertyType === "Commercial" && (
                  <span className="mt-2 block text-xs text-[#777D8B]">
                    Las propiedades comerciales se atienden mediante consulta personalizada.
                  </span>
                )}
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Habitaciones
                </span>

                <select
                  value={bedrooms}
                  onChange={(event) => setBedrooms(event.target.value)}
                  className="w-full rounded-lg border border-[#D9DCE2] bg-white px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                >
                  <option>Seleccionar</option>
                  <option>Studio</option>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4</option>
                  <option>5</option>
                  <option>6+</option>
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Baños
                </span>

                <select
                  value={bathrooms}
                  onChange={(event) => setBathrooms(event.target.value)}
                  className="w-full rounded-lg border border-[#D9DCE2] bg-white px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                >
                  <option>Seleccionar</option>
                  <option>1</option>
                  <option>2</option>
                  <option>3</option>
                  <option>4</option>
                  <option>5+</option>
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Área (sq ft) · Opcional
                </span>

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={sqft}
                  onChange={(event) => setSqft(event.target.value)}
                  placeholder="Ej. 1,500"
                  className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Plazo estimado
                </span>

                <select
                  value={timeframe}
                  onChange={(event) => setTimeframe(event.target.value)}
                  className="w-full rounded-lg border border-[#D9DCE2] bg-white px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                >
                  {TIMEFRAMES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="md:col-span-2">
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Observaciones
                </span>

                <textarea
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Cuéntanos cualquier detalle adicional sobre tu propiedad..."
                  className="w-full resize-y rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none placeholder:text-[#9A9EAA] focus:border-[#3E4573]"
                />
              </label>
            </div>

            <div className="my-8 border-t border-[#EAE7E0]" />

            <div className="mb-5">
              <h4 className="text-lg font-semibold text-[#252944]">
                Tus datos de contacto
              </h4>

              <p className="mt-1 text-sm text-[#777D8B]">
                Yadira utilizará estos datos para dar seguimiento a tu solicitud.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="md:col-span-2">
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Nombre completo <span className="text-red-600">*</span>
                </span>

                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  autoComplete="name"
                  placeholder="Tu nombre"
                  className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Correo electrónico <span className="text-red-600">*</span>
                </span>

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                  placeholder="tu@correo.com"
                  className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-medium text-[#42485D]">
                  Teléfono <span className="text-red-600">*</span>
                </span>

                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                  autoComplete="tel"
                  placeholder="Tu número de teléfono"
                  className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                />
              </label>
            </div>

            <div className="mt-6 space-y-4">
              <label className="flex items-start gap-3 text-xs leading-5 text-[#626779]">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(event) =>
                    setAcceptedPrivacy(event.target.checked)
                  }
                  required
                  className="mt-1 h-4 w-4 shrink-0 accent-[#252944]"
                />

                <span>
                  Autorizo a Yadira Portuondo a utilizar mis datos para atender
                  esta solicitud y comunicarse conmigo sobre mi propiedad. He
                  leído la{" "}
                  <Link
                    href="/politica-de-privacidad"
                    target="_blank"
                    className="font-semibold text-[#3E4573] underline"
                  >
                    Política de Privacidad
                  </Link>.
                </span>
              </label>

              <label className="flex items-start gap-3 text-xs leading-5 text-[#626779]">
                <input
                  type="checkbox"
                  checked={whatsappOptIn}
                  onChange={(event) =>
                    setWhatsappOptIn(event.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 accent-[#252944]"
                />

                <span>
                  También deseo continuar por WhatsApp. Podré revisar el mensaje
                  antes de enviarlo.
                </span>
              </label>
            </div>

            <div className="mt-7 rounded-xl border border-[#E7E3DA] bg-[#F7F6F2] p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 shrink-0 text-[#8F7444]"
                  size={19}
                />

                <p className="text-sm leading-relaxed text-[#555B70]">
                  Yadira revisará personalmente la información y preparará un
                  análisis comparativo de mercado (CMA). Este formulario no
                  genera una tasación automática.
                </p>
              </div>
            </div>

            {status && (
              <p
                role="status"
                aria-live="polite"
                className={`mt-5 rounded-lg px-4 py-3 text-sm ${
                  statusIsError
                    ? "bg-red-50 text-red-700"
                    : "bg-green-50 text-green-800"
                }`}
              >
                {status}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !acceptedPrivacy}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#252944] px-6 py-4 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[#3E4573] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <MessageCircle size={18} />

              {submitting
                ? "ENVIANDO SOLICITUD..."
                : "SOLICITAR MI VALORACIÓN"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
