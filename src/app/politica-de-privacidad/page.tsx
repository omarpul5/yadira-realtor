
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Política de Privacidad | Yadira Portuondo",
  description:
    "Consulta cómo se recopila, utiliza y trata la información personal al solicitar guías inmobiliarias o información sobre propiedades en el sitio web de Yadira Portuondo.",
};

export default function PoliticaPrivacidad() {
  return (
    <main className="min-h-screen bg-white">
      <Header />

      <section className="mx-auto max-w-4xl px-6 py-16 md:py-24">
        <div className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#0284C7]">
            Yadira Portuondo · Real Estate
          </p>

          <h1 className="mb-5 text-4xl font-bold leading-tight text-[#1E293B] md:text-5xl">
            Política de Privacidad
          </h1>

          <p className="text-sm text-gray-500">
            Fecha de actualización: 8 de diciembre de 2026
          </p>
        </div>

        <div className="space-y-9 text-base leading-8 text-gray-600">

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              1. Introducción
            </h2>
            <p>
              Yadira Portuondo respeta la privacidad de las personas que
              visitan este sitio web y reconoce la importancia de proteger
              la información personal que estas deciden proporcionar.
            </p>
            <p className="mt-3">
              Esta Política de Privacidad explica qué información puede
              recopilarse mediante el sitio web, con qué finalidades se
              utiliza y cuáles son los canales disponibles para realizar
              consultas relacionadas con su tratamiento.
            </p>
            <p className="mt-3">
              Al utilizar los formularios y canales de contacto del sitio,
              el visitante debe tener en cuenta las prácticas descritas
              en este documento.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              2. Información que se recopila
            </h2>
            <p>
              Los formularios de las guías inmobiliarias y el formulario
              de contacto disponible en las fichas de propiedades solicitan
              voluntariamente información para atender cada solicitud.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Nombre.</li>
              <li>Número de teléfono.</li>
              <li>Dirección de correo electrónico.</li>
              <li>Nombre o referencia de la propiedad consultada, cuando se utiliza el formulario de una propiedad.</li>
              <li>Registro de aceptación o autorización de contacto, cuando el formulario lo solicita.</li>
            </ul>
            <p className="mt-3">
              En el formulario de una propiedad, el visitante también puede
              proporcionar la referencia de la propiedad sobre la que desea
              recibir información. No todos los formularios solicitan los
              mismos campos.
            </p>
            <p className="mt-3">
              También pueden generarse datos técnicos relacionados con
              la navegación, el funcionamiento, la seguridad y la
              prestación del sitio web, de acuerdo con la configuración
              de los servicios tecnológicos utilizados.
            </p>
            <p className="mt-3">
              Se recomienda no introducir información financiera,
              documentos de identidad ni otros datos sensibles en
              los formularios de descarga de las guías.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              3. Finalidades del tratamiento
            </h2>
            <p>
              La información proporcionada puede utilizarse para las
              siguientes finalidades:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                Facilitar la descarga de las guías inmobiliarias para
                compradores y vendedores.
              </li>
              <li>
                Recibir y atender solicitudes de información sobre
                propiedades específicas.
              </li>
              <li>
                Conocer el interés del visitante en una propiedad para
                responder su consulta y darle seguimiento.
              </li>
              <li>
                Atender consultas relacionadas con la compra, venta
                y otros servicios inmobiliarios ofrecidos en el sitio.
              </li>
              <li>
                Responder solicitudes de información sobre servicios
                inmobiliarios.
              </li>
              <li>
                Facilitar el contacto y seguimiento de las solicitudes
                realizadas voluntariamente por los visitantes.
              </li>
              <li>
                Mantener el funcionamiento, la seguridad y la mejora
                del sitio web.
              </li>
            </ul>
            <p className="mt-3">
              La información no deberá utilizarse para finalidades
              incompatibles con las comunicadas al visitante, salvo
              que exista una base legal que lo permita.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              4. Formularios y comunicación por WhatsApp
            </h2>
            <p>
              Cuando un visitante completa el formulario de una guía,
              el sitio web prepara un mensaje de WhatsApp que contiene
              su nombre y dirección de correo electrónico. El número
              de teléfono solicitado en ese formulario no se incorpora
              actualmente al mensaje generado.
            </p>
            <p className="mt-3">
              En el formulario de contacto de una propiedad, el sitio
              registra mediante Netlify Forms el nombre, teléfono,
              correo electrónico, aceptación indicada y referencia de
              la propiedad consultada. Después prepara un mensaje de
              WhatsApp con los datos de contacto y la referencia de esa
              propiedad.
            </p>
            <p className="mt-3">
              En ambos casos, el sitio abre una conversación con Yadira
              Portuondo a través del número +1 305 629 0218. El visitante
              puede revisar el mensaje y decidir si desea enviarlo.
              La apertura de WhatsApp no significa que el mensaje haya
              sido enviado automáticamente.
            </p>
            <p className="mt-3">
              En el caso de las guías, la descarga del documento PDF se
              realiza desde el sitio web. En el caso del formulario de
              propiedades, el envío se registra en Netlify Forms antes
              de continuar la conversación por WhatsApp.
            </p>
            <p className="mt-3">
              WhatsApp es una plataforma independiente. Si el visitante
              decide utilizarla, el tratamiento de la información
              también estará sujeto a las condiciones y políticas
              de privacidad de dicho proveedor.
            </p>
            <p className="mt-3">
              Puedes consultar sus políticas en:{" "}
              <a
                href="https://www.whatsapp.com/legal/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0284C7] underline"
              >
                Política de Privacidad de WhatsApp
              </a>.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              5. Almacenamiento y conservación de la información
            </h2>
            <p>
              Los datos proporcionados mediante los formularios del
              sitio web son procesados a través de Netlify Forms,
              servicio utilizado para recibir y gestionar los envíos
              realizados por los visitantes.
            </p>
            <p className="mt-3">
              Los envíos recibidos mediante Netlify Forms pueden
              consultarse y gestionarse desde la cuenta utilizada para
              administrar el sitio. La recepción de avisos por correo
              electrónico depende de las notificaciones que estén
              configuradas en esa cuenta.
            </p>
            <p className="mt-3">
              La información de los formularios puede ser almacenada
              y gestionada mediante los servicios tecnológicos
              utilizados para su recepción y funcionamiento. Actualmente,
              el sitio no cuenta con un CRM o una base de datos propia
              centralizada de clientes.
            </p>
            <p className="mt-3">
              Los datos se conservarán durante el tiempo necesario
              para atender las solicitudes recibidas y cumplir las
              finalidades informadas, así como las obligaciones
              legales aplicables.
            </p>
            <p className="mt-3">
              Cuando el visitante decida comunicarse mediante
              WhatsApp, la información compartida estará sujeta
              también a las condiciones de dicha plataforma.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              6. Comunicación de información a terceros
            </h2>
            <p>
              La información puede ser tratada por proveedores
              tecnológicos que intervengan en el alojamiento,
              funcionamiento, mantenimiento y seguridad del sitio web.
            </p>
            <p className="mt-3">
              En particular, Netlify proporciona servicios
              tecnológicos relacionados con la recepción y gestión
              de los formularios del sitio web. El tratamiento de
              información por parte de este proveedor está sujeto
              a sus propias condiciones y políticas de privacidad.
              Los datos enviados mediante el formulario de una propiedad
              incluyen la referencia de esa propiedad para identificar
              la consulta correspondiente.
            </p>
            <p className="mt-3">
              Si el visitante decide enviar el mensaje preparado
              por el formulario, la información incluida en dicho
              mensaje será comunicada mediante WhatsApp, plataforma
              independiente de este sitio web.
            </p>
            <p className="mt-3">
              La información también podrá ser comunicada cuando
              exista una obligación legal o una solicitud válida
              de una autoridad competente.
            </p>
            <p className="mt-3">
              Esta política no autoriza la venta de información
              personal de los visitantes ni su utilización para
              publicidad dirigida sin la información y las opciones
              que resulten legalmente exigibles.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              7. Seguridad de la información
            </h2>
            <p>
              Se procurará utilizar medidas razonables para proteger
              la información personal frente al acceso, uso o
              divulgación no autorizados, teniendo en cuenta la
              naturaleza del sitio web y de los servicios utilizados.
            </p>
            <p className="mt-3">
              Ningún sistema de transmisión o almacenamiento
              electrónico puede garantizar seguridad absoluta.
              Por ello, se recomienda evitar el envío de información
              confidencial o financiera mediante los formularios
              generales de contacto.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              8. Derechos y solicitudes de los visitantes
            </h2>
            <p>
              Los visitantes pueden realizar consultas relacionadas
              con sus datos personales y, según la legislación
              aplicable, solicitar:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Información sobre el tratamiento de sus datos.</li>
              <li>Acceso a la información personal disponible.</li>
              <li>Corrección de información inexacta.</li>
              <li>Eliminación de información cuando legalmente proceda.</li>
              <li>
                La limitación u oposición a determinados usos de
                la información, cuando corresponda.
              </li>
            </ul>
            <p className="mt-3">
              Para presentar una solicitud, el visitante puede
              comunicarse mediante el correo electrónico indicado
              en esta política. Las solicitudes serán evaluadas
              conforme a la legislación aplicable y podrán requerir
              una verificación razonable de identidad.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              9. Enlaces a otros sitios web
            </h2>
            <p>
              Este sitio puede contener enlaces a plataformas o
              páginas de terceros. Al acceder a dichos enlaces,
              el visitante estará sujeto a las políticas y
              condiciones de los respectivos proveedores.
            </p>
            <p className="mt-3">
              Yadira Portuondo no controla las políticas de
              privacidad ni las prácticas de tratamiento de
              información de esos sitios externos.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-[#1E293B]">
              10. Actualizaciones de esta política
            </h2>
            <p>
              Esta Política de Privacidad podrá actualizarse cuando
              cambien las funcionalidades del sitio web, los servicios
              tecnológicos utilizados, las prácticas de tratamiento
              de información o los requisitos legales aplicables.
            </p>
            <p className="mt-3">
              La versión vigente estará disponible en esta página,
              junto con su fecha de actualización.
            </p>
            <p className="mt-3">
              Se recomienda revisar periódicamente este documento.
            </p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-gray-50 p-6">
            <h2 className="mb-4 text-xl font-bold text-[#1E293B]">
              11. Contacto sobre privacidad
            </h2>
            <p>
              Para consultas, solicitudes o inquietudes relacionadas
              con esta Política de Privacidad y el uso de información
              personal en este sitio web, puedes comunicarte con:
            </p>

            <div className="mt-5">
              <p className="font-semibold text-[#1E293B]">
                Yadira Portuondo
              </p>

              <a
                href="mailto:yadiraportuondos@gmail.com"
                className="mt-2 block font-semibold text-[#0284C7] underline"
              >
                Correo: yadiraportuondos@gmail.com
              </a>

              <a
                href="https://wa.me/13056290218"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center font-semibold text-[#0284C7] underline"
              >
                WhatsApp: +1 305 629 0218
              </a>
            </div>
          </section>

        </div>
      </section>

      <Footer />
    </main>
  );
}
