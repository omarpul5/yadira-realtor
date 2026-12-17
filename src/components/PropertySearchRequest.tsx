
"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, ChevronRight, Search } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Operation = "compra" | "renta" | "inversion";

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

const operationLabels: Record<Operation, string> = {
  compra: "COMPRAR",
  renta: "RENTAR",
  inversion: "INVERTIR",
};

export default function PropertySearchRequest() {
  const [operation, setOperation] = useState<Operation>("compra");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [bedrooms, setBedrooms] = useState("Cualquiera");
  const [bathrooms, setBathrooms] = useState("Cualquiera");
  const [minSqft, setMinSqft] = useState("");
  const [estimatedDate, setEstimatedDate] = useState("");
  const [preferences, setPreferences] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [step, setStep] = useState<1 | 2>(1);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);

  const isCommercial = propertyType === "Commercial";

  function continueToContact() {
    setStatus("");
    setStatusIsError(false);

    if (!location.trim()) {
      setStatus("Indica una ciudad, comunidad o ZIP Code para continuar.");
      setStatusIsError(true);
      return;
    }

    const minimum = budgetMin.trim() ? Number(budgetMin) : null;
    const maximum = budgetMax.trim() ? Number(budgetMax) : null;

    if (minimum !== null && maximum !== null && minimum > maximum) {
      setStatus(
        "El presupuesto mínimo no puede ser superior al presupuesto máximo."
      );
      setStatusIsError(true);
      return;
    }

    setStep(2);
    setStatus("");
  }

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting || !acceptedPrivacy) return;

    const minimum = budgetMin.trim() ? Number(budgetMin) : null;
    const maximum = budgetMax.trim() ? Number(budgetMax) : null;

    if (minimum !== null && maximum !== null && minimum > maximum) {
      setStep(1);
      setStatus(
        "El presupuesto mínimo no puede ser superior al presupuesto máximo."
      );
      setStatusIsError(true);
      return;
    }

    setSubmitting(true);
    setStatus("");
    setStatusIsError(false);

    const contactName = name.trim();
    const contactEmail = email.trim().toLowerCase();
    const contactPhone = phone.trim();
    const cleanLocation = location.trim();
    const cleanPreferences = preferences.trim();

    // Abrir la pestaña durante la acción del usuario
    // para evitar que el navegador bloquee WhatsApp.
    const whatsappWindow = whatsappOptIn
      ? window.open("about:blank", "_blank")
      : null;

    let crmSaved = false;

    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    const formData = new URLSearchParams();

    formData.set("form-name", "busqueda-personalizada");
    formData.set("bot-field", "");
    formData.set("operation", operation);
    formData.set("location", cleanLocation);
    formData.set("propertyType", propertyType || "Sin preferencia");
    formData.set("budgetMin", budgetMin);
    formData.set("budgetMax", budgetMax);
    formData.set("bedrooms", bedrooms);
    formData.set("bathrooms", bathrooms);
    formData.set("minSqft", minSqft);
    formData.set("estimatedDate", estimatedDate);
    formData.set("preferences", cleanPreferences);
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

      // 2. Registrar el interesado en Supabase CRM.
      // Si falla el CRM, se conserva el registro de Netlify
      // y se permite continuar con WhatsApp.
      try {
        const interest =
          operation === "compra"
            ? "buy"
            : operation === "renta"
            ? "rent"
            : "investment";

        const leadMessage = [
          "SOLICITUD DE BÚSQUEDA PERSONALIZADA",
          `Operación: ${operationLabels[operation]}`,
          `Ubicación: ${cleanLocation}`,
          `Tipo de propiedad: ${propertyType || "Sin preferencia"}`,
          `Presupuesto mínimo: ${budgetMin || "Sin especificar"} USD`,
          `Presupuesto máximo: ${budgetMax || "Sin especificar"} USD`,
          `Habitaciones: ${bedrooms}`,
          `Baños: ${bathrooms}`,
          `Área mínima: ${minSqft || "Sin especificar"} sq ft`,
          `Fecha estimada: ${estimatedDate || "Por definir"}`,
          `Preferencias: ${cleanPreferences || "No especificadas"}`,
          `Autorización WhatsApp: ${whatsappOptIn ? "Sí" : "No"}`,
        ].join("\n");

        const { error: crmError } = await supabase
          .from("leads")
          .insert({
            full_name: contactName,
            phone: contactPhone,
            email: contactEmail,
            source: "property_search_request",
            interest,
            message: leadMessage,
            consent: true,
          });

        if (crmError) {
          console.error(
            "Error al guardar la solicitud en el CRM:",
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
          `Hola Yadira, quiero solicitar una búsqueda personalizada para ${operationLabels[
            operation
          ].toLowerCase()}.`,
          `Ubicación: ${cleanLocation}`,
          `Tipo de propiedad: ${propertyType || "Sin preferencia"}`,
          `Presupuesto: ${budgetMin || "Sin mínimo"} - ${
            budgetMax || "Sin máximo"
          } USD`,
          `Habitaciones: ${bedrooms}`,
          `Baños: ${bathrooms}`,
          `Área mínima: ${minSqft ? `${minSqft} sq ft` : "Sin preferencia"}`,
          `Fecha estimada: ${estimatedDate || "Por definir"}`,
          `Preferencias: ${cleanPreferences || "No especificadas"}`,
          `Nombre: ${contactName}`,
          `Teléfono: ${contactPhone}`,
          `Correo: ${contactEmail}`,
        ].join("\n");

        whatsappWindow.location.href = `https://wa.me/13056290218?text=${encodeURIComponent(
          message
        )}`;
      }

      // 4. Informar el resultado del registro.
      if (crmSaved) {
        setStatus(
          whatsappOptIn
            ? "Tu solicitud fue registrada correctamente. Se abrirá WhatsApp para que puedas revisar y enviar el mensaje a Yadira."
            : "Tu solicitud fue registrada correctamente. Yadira podrá revisar tus preferencias y ponerse en contacto contigo."
        );
      } else {
        setStatus(
          whatsappOptIn
            ? "Tu solicitud fue recibida por el formulario, pero no se pudo confirmar su registro en el CRM. Se abrirá WhatsApp para continuar con Yadira."
            : "Tu solicitud fue recibida por el formulario, pero no se pudo confirmar su registro en el CRM. Yadira podrá recibir tu solicitud mediante el formulario del sitio."
        );
      }

      setStatusIsError(false);

      // 5. Limpiar el formulario.
      setStep(1);
      setLocation("");
      setPropertyType("");
      setBudgetMin("");
      setBudgetMax("");
      setBedrooms("Cualquiera");
      setBathrooms("Cualquiera");
      setMinSqft("");
      setEstimatedDate("");
      setPreferences("");
      setName("");
      setEmail("");
      setPhone("");
      setAcceptedPrivacy(false);
    } catch (error) {
      console.error(
        "Error al enviar búsqueda personalizada:",
        error
      );

      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.close();
      }

      setStatus(
        "No pudimos registrar tu solicitud. Inténtalo nuevamente."
      );
      setStatusIsError(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="buscar-propiedad"
      className="scroll-mt-28 bg-[#F7F6F2] px-5 py-16 md:px-6 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#A88A52]">
            Búsqueda personalizada
          </p>

          <h2 className="text-3xl font-light leading-tight tracking-tight text-[#252944] md:text-5xl">
            Encuentra una propiedad que se adapte a ti
          </h2>

          <p className="mt-4 text-base leading-relaxed text-[#626779] md:text-lg">
            Cuéntanos qué estás buscando. Yadira revisará tus preferencias y
            te ayudará a identificar opciones en el mercado.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E7E3DA] bg-white shadow-[0_18px_55px_rgba(37,41,68,0.08)]">
          <div className="grid grid-cols-3 border-b border-[#EAE7E0]">
            {(["compra", "renta", "inversion"] as Operation[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setOperation(item)}
                  className={`min-h-14 px-2 py-4 text-xs font-semibold tracking-[0.12em] transition sm:text-sm ${
                    operation === item
                      ? "border-b-2 border-[#C8A96B] bg-[#252944] text-white"
                      : "bg-white text-[#555B70] hover:bg-[#F7F6F2]"
                  }`}
                  aria-pressed={operation === item}
                >
                  {operationLabels[item]}
                </button>
              )
            )}
          </div>

          <form onSubmit={submitRequest} className="p-5 sm:p-8 md:p-10">
            {step === 1 ? (
              <>
                <div className="mb-7 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2EEE5] text-[#8F7444]">
                    <Search size={19} />
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-[#252944]">
                      Cuéntanos qué propiedad buscas
                    </h3>
                    <p className="text-sm text-[#777D8B]">
                      Los campos pueden ajustarse a tus preferencias.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-[#42485D]">
                      Ciudad, comunidad o ZIP Code{" "}
                      <span className="text-red-600">*</span>
                    </span>

                    <input
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      required
                      placeholder="Escribe libremente la ubicación"
                      className="w-full rounded-lg border border-[#D9DCE2] bg-white px-4 py-3.5 text-sm text-[#252944] outline-none transition placeholder:text-[#9A9EAA] focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                    />
                  </label>

                  <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-[#42485D]">
                      Tipo de propiedad
                    </span>

                    <select
                      value={propertyType}
                      onChange={(event) =>
                        setPropertyType(event.target.value)
                      }
                      className="w-full rounded-lg border border-[#D9DCE2] bg-white px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                    >
                      <option value="">
                        Seleccionar tipo de propiedad
                      </option>

                      {PROPERTY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>

                    {isCommercial && (
                      <span className="mt-2 block text-xs text-[#777D8B]">
                        Las propiedades comerciales se atienden mediante
                        consulta personalizada.
                      </span>
                    )}
                  </label>

                  <label>
                    <span className="mb-2 block text-sm font-medium text-[#42485D]">
                      Presupuesto desde (USD)
                    </span>

                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={budgetMin}
                      onChange={(event) => setBudgetMin(event.target.value)}
                      placeholder="Sin mínimo"
                      className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                    />
                  </label>

                  <label>
                    <span className="mb-2 block text-sm font-medium text-[#42485D]">
                      Presupuesto hasta (USD)
                    </span>

                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={budgetMax}
                      onChange={(event) => setBudgetMax(event.target.value)}
                      placeholder="Sin máximo"
                      className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573] focus:ring-2 focus:ring-[#3E4573]/10"
                    />

                    <span className="mt-1 block text-xs text-[#8A8E99]">
                      {operation === "renta"
                        ? "Para renta se considera el valor mensual."
                        : "Para compra e inversión se considera el precio total."}
                    </span>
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
                      <option>Cualquiera</option>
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
                      <option>Cualquiera</option>
                      <option>1</option>
                      <option>2</option>
                      <option>3</option>
                      <option>4</option>
                      <option>5+</option>
                    </select>
                  </label>

                  <label>
                    <span className="mb-2 block text-sm font-medium text-[#42485D]">
                      Área habitable mínima (sq ft)
                    </span>

                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={minSqft}
                      onChange={(event) => setMinSqft(event.target.value)}
                      placeholder="Ej. 1,500"
                      className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                    />
                  </label>

                  <label>
                    <span className="mb-2 block text-sm font-medium text-[#42485D]">
                      Fecha estimada de compra o mudanza
                    </span>

                    <input
                      type="date"
                      value={estimatedDate}
                      onChange={(event) =>
                        setEstimatedDate(event.target.value)
                      }
                      className="w-full rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none focus:border-[#3E4573]"
                    />
                  </label>

                  <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-[#42485D]">
                      Preferencias adicionales
                    </span>

                    <textarea
                      rows={3}
                      value={preferences}
                      onChange={(event) => setPreferences(event.target.value)}
                      placeholder="HOA, piscina, garaje, mascotas, amueblado..."
                      className="w-full resize-y rounded-lg border border-[#D9DCE2] px-4 py-3.5 text-sm text-[#252944] outline-none placeholder:text-[#9A9EAA] focus:border-[#3E4573]"
                    />
                  </label>
                </div>

                {status && (
                  <p
                    role="alert"
                    className={`mt-5 text-sm ${
                      statusIsError ? "text-red-700" : "text-green-700"
                    }`}
                  >
                    {status}
                  </p>
                )}

                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    onClick={continueToContact}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#252944] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#3E4573]"
                  >
                    Continuar <ChevronRight size={18} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mb-7">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A88A52]">
                    Último paso
                  </p>

                  <h3 className="text-2xl font-semibold text-[#252944]">
                    ¿Cómo podemos contactarte?
                  </h3>

                  <p className="mt-2 text-sm text-[#777D8B]">
                    Yadira utilizará estos datos para revisar tu solicitud y
                    dar seguimiento.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <label className="md:col-span-2">
                    <span className="mb-2 block text-sm font-medium text-[#42485D]">
                      Nombre completo{" "}
                      <span className="text-red-600">*</span>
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
                      Correo electrónico{" "}
                      <span className="text-red-600">*</span>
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

                <label className="mt-6 flex items-start gap-3 text-xs leading-5 text-[#626779]">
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
                    Acepto que Yadira Portuondo se comunique conmigo para
                    atender esta solicitud y autorizo el tratamiento de mis
                    datos conforme a la{" "}
                    <a
                      href="/politica-de-privacidad"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#3E4573] underline"
                    >
                      Política de Privacidad
                    </a>
                    .
                  </span>
                </label>

                <label className="mt-4 flex items-start gap-3 text-sm text-[#42485D]">
                  <input
                    type="checkbox"
                    checked={whatsappOptIn}
                    onChange={(event) =>
                      setWhatsappOptIn(event.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#252944]"
                  />

                  <span>
                    También deseo continuar por WhatsApp con un mensaje
                    preparado para Yadira.
                  </span>
                </label>

                {status && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`mt-5 text-sm ${
                      statusIsError ? "text-red-700" : "text-green-700"
                    }`}
                  >
                    {status}
                  </p>
                )}

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setStatus("");
                    }}
                    className="min-h-12 rounded-lg border border-[#C9CDD5] px-6 py-3 text-sm font-semibold text-[#42485D] transition hover:bg-[#F7F6F2]"
                  >
                    Volver a preferencias
                  </button>

                  <button
                    type="submit"
                    disabled={submitting || !acceptedPrivacy}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#252944] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#3E4573] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? "Enviando solicitud..."
                      : "Solicitar búsqueda personalizada"}

                    {!submitting && <CheckCircle2 size={18} />}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
