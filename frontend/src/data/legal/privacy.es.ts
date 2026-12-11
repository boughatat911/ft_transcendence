import type { LegalDocument } from "@/types/legal";
import { companyByLocale, mail } from "@/data/legal/company";

const company = companyByLocale.es;

export const privacyEs: LegalDocument = {
  title: "Política de privacidad",
  description:
    "Cómo SellerFlow recopila, utiliza, comparte y protege los datos personales, incluidos los datos procesados por el Asistente de IA.",
  intro: `Esta política explica cómo ${company.legalName} («nosotros») trata los datos personales cuando utilizas ${company.productName}, nuestra plataforma para gestionar ventas, caja, inventario, empleados, compras, gastos y análisis.`,
  effectiveDate: company.effectiveDate,
  lastUpdated: company.lastUpdated,
  highlights: [
    "Recopilamos lo necesario para gestionar tu cuenta y tu panel de negocio.",
    "No vendemos datos personales.",
    "El Asistente de IA recibe tu pregunta y las cifras calculadas por nuestro backend, no tu contraseña ni los datos de tu tarjeta.",
    "Puedes acceder, corregir, exportar o eliminar tus datos en cualquier momento.",
  ],
  sections: [
    {
      id: "who-we-are",
      title: "Quiénes somos",
      blocks: [
        {
          type: "p",
          text: `${company.productName} es operado por ${company.legalName}, ${company.address} (${company.registration}). Para los datos personales sobre ti como usuario de ${company.productName}, somos el responsable del tratamiento.`,
        },
        {
          type: "p",
          text: "Para los datos personales que tú o tu equipo introducen sobre tus propios clientes, proveedores y empleados, tú eres el responsable y nosotros actuamos como encargado del tratamiento. Consulta [Datos que introduces sobre terceros](#data-about-others).",
        },
        { type: "p", text: `Las preguntas sobre privacidad pueden enviarse a ${mail(company.privacyEmail)}.` },
      ],
    },
    {
      id: "information-we-collect",
      title: "Información que recopilamos",
      blocks: [
        { type: "h3", text: "Información que nos facilitas" },
        {
          type: "ul",
          items: [
            "Datos de la cuenta: nombre completo, dirección de correo, contraseña, número de teléfono, cargo, foto de perfil y preferencia de idioma.",
            "Datos del negocio: nombre, tipo de negocio, dirección, moneda y ubicaciones de tienda.",
            "Mensajes que envías a nuestro equipo de soporte.",
          ],
        },
        { type: "h3", text: "Datos del negocio que introduces tú y tu equipo" },
        {
          type: "ul",
          items: [
            "Productos, categorías, precios, niveles de stock y movimientos de stock.",
            "Ventas, pedidos, descuentos, reembolsos, métodos de pago y sesiones de caja.",
            "Compras, proveedores y pagos a proveedores.",
            "Gastos y cualquier adjunto que subas.",
            "Fichas de empleados, roles y permisos.",
            "Preguntas que escribes en el Asistente de IA.",
          ],
        },
        { type: "h3", text: "Información recopilada automáticamente" },
        {
          type: "ul",
          items: [
            "Datos de dispositivo y registro: dirección IP, tipo de navegador, sistema operativo, páginas vistas, marcas temporales e informes de error.",
            "Registros de actividad dentro de una cuenta de negocio, como una venta registrada, un reembolso procesado o una actualización de stock, y qué usuario lo hizo.",
            "Cookies y tecnologías similares (consulta [Cookies](#cookies)).",
          ],
        },
        { type: "h3", text: "Información de facturación" },
        {
          type: "p",
          text: "Si te suscribes a un plan de pago, los datos de pago los gestiona nuestro proveedor de pagos. Recibimos información limitada como tu plan, estado de facturación y los últimos cuatro dígitos de tu tarjeta. No almacenamos números completos de tarjeta.",
        },
      ],
    },
    {
      id: "how-we-use-information",
      title: "Cómo utilizamos la información",
      blocks: [
        {
          type: "ul",
          items: [
            "Prestar el servicio: registrar ventas, actualizar el stock, seguir la caja y calcular ingresos, costes y beneficios.",
            "Autenticar usuarios y aplicar roles y permisos.",
            "Responder a tus preguntas a través del Asistente de IA.",
            "Enviar mensajes de servicio como verificación de correo, restablecimiento de contraseña y las alertas que actives (por ejemplo, stock bajo o resúmenes de caja).",
            "Prestar soporte y responder a tus solicitudes.",
            "Mantener, asegurar y mejorar el servicio, incluida la depuración y la prevención del fraude o abuso.",
            "Cumplir obligaciones legales y aplicar nuestros [Términos de servicio](/terms).",
          ],
        },
        { type: "p", text: "No vendemos datos personales ni utilizamos tus datos comerciales con fines publicitarios." },
      ],
    },
    {
      id: "ai-assistant",
      title: "Cómo utiliza tus datos el Asistente de IA",
      blocks: [
        {
          type: "p",
          text: `Cuando haces una pregunta, el backend de ${company.productName} primero calcula las cifras relevantes desde tu base de datos. Luego envía tu pregunta y esos resultados calculados a ${company.aiProvider}, que redacta la explicación que ves. La IA explica las cifras; no es la fuente de verdad de las mismas.`,
        },
        {
          type: "ul",
          items: [
            "Enviado: tu pregunta, las cifras calculadas y los nombres de productos, categorías o empleados necesarios para responder.",
            "No enviado: tu contraseña, los datos de tu tarjeta de pago ni los datos de contacto de tus clientes.",
          ],
        },
        {
          type: "note",
          text: "Por favor, no escribas contraseñas, números de tarjeta ni otra información personal sensible en el chat. Las explicaciones generadas por IA pueden ser incompletas o erróneas, así que comprueba las cifras importantes en tus informes.",
        },
        {
          type: "p",
          text: `${company.aiProvider} procesa estas solicitudes en nuestro nombre bajo términos contractuales. Groq no utiliza tus datos para entrenar sus modelos. Groq conserva las solicitudes y respuestas hasta 30 días para supervisar abusos y luego las elimina.`,
        },
      ],
    },
    {
      id: "legal-bases",
      title: "Bases jurídicas",
      blocks: [
        {
          type: "p",
          text: "Tratamos los datos personales conforme a la Ley marroquí núm. 09-08 de protección de las personas físicas en relación con el tratamiento de datos personales y, cuando te sea aplicable, el Reglamento General de Protección de Datos (RGPD) de la UE. Nuestras bases jurídicas son:",
        },
        {
          type: "ul",
          items: [
            "Contrato: para prestar el servicio al que te has registrado.",
            "Interés legítimo: para mantener el servicio seguro, prevenir abusos y mejorarlo, en equilibrio con tus derechos.",
            "Consentimiento: para funciones opcionales como cookies no esenciales o mensajes de marketing. Puedes retirar el consentimiento en cualquier momento.",
            "Obligación legal: cuando la ley exige conservar o divulgar información.",
          ],
        },
        { type: "p", text: "Declaración ante la CNDP pendiente. Esta sección se actualizará cuando se emita el número de autorización." },
      ],
    },
    {
      id: "sharing",
      title: "Con quién compartimos los datos",
      blocks: [
        {
          type: "ul",
          items: [
            "Tu equipo: los usuarios que invites pueden ver los datos que su rol permite. Propietarios y managers pueden ver la actividad de los empleados.",
            "Proveedores que nos ayudan a operar SellerFlow: alojamiento e infraestructura, envío de correos, supervisión de errores, nuestro proveedor de IA y procesamiento de pagos. Están obligados contractualmente a proteger los datos y usarlos solo según nuestras instrucciones.",
            "Autoridades, cuando lo exige la ley o para proteger derechos, seguridad y protección.",
            "Un comprador o sucesor, si formamos parte de una fusión, adquisición o venta de activos. Te lo comunicaremos y esta política seguirá aplicándose.",
            "Cualquier otra persona, solo con tu consentimiento.",
          ],
        },
      ],
    },
    {
      id: "international-transfers",
      title: "Transferencias internacionales",
      blocks: [
        {
          type: "p",
          text: `Nuestros servidores están ubicados en ${company.hostingRegion}. Algunos proveedores pueden procesar datos en otros países. Cuando la ley marroquí o el RGPD lo exijan, utilizamos salvaguardas adecuadas como cláusulas contractuales y cumplimos los requisitos de la CNDP para transferencias fuera de Marruecos.`,
        },
      ],
    },
    {
      id: "data-about-others",
      title: "Datos que introduces sobre terceros",
      blocks: [
        {
          type: "p",
          text: "Si registras información sobre tus clientes, proveedores o empleados en SellerFlow, eres responsable de esos datos como responsable del tratamiento. En particular:",
        },
        {
          type: "ul",
          items: [
            "Debes tener un motivo lícito para recopilarlos e informar a esas personas de cómo los utilizas.",
            "Debes mantenerlos exactos e introducir solo lo necesario.",
            "Informa a tus empleados de que sus acciones en SellerFlow se registran y son visibles para propietarios y managers.",
          ],
        },
        {
          type: "p",
          text: `Tratamos estos datos solo según tus instrucciones para prestar el servicio. Podemos ayudarte a responder a las solicitudes de las personas afectadas, y hay un acuerdo de tratamiento de datos disponible previa solicitud en ${mail(company.privacyEmail)}.`,
        },
      ],
    },
    {
      id: "retention",
      title: "Cuánto tiempo conservamos los datos",
      blocks: [
        {
          type: "p",
          text: `Conservamos los datos de la cuenta y del negocio mientras tu cuenta esté activa. Tras eliminar tu cuenta, los eliminamos o anonimizamos en un plazo de ${company.retentionPeriod}, salvo los registros que debamos conservar por ley (por ejemplo, registros de facturación). Las copias de seguridad se sobrescriben en un ciclo continuo de 7 días. Los registros de actividad se conservan 90 días tras la eliminación de la cuenta y luego se eliminan permanentemente.`,
        },
      ],
    },
    {
      id: "security",
      title: "Seguridad",
      blocks: [
        {
          type: "p",
          text: "Utilizamos medidas técnicas y organizativas diseñadas para proteger tus datos, incluidas conexiones cifradas (HTTPS), contraseñas con hash, control de acceso basado en roles, registros de actividad, supervisión y acceso restringido a los sistemas de producción.",
        },
        {
          type: "p",
          text: "Ningún sistema es perfectamente seguro. Mantén tu contraseña en privado, utiliza la autenticación de dos factores donde esté disponible y retira el acceso a antiguos empleados. Si una brecha afecta a tus datos, te notificaremos a ti y a las autoridades pertinentes según exija la ley.",
        },
      ],
    },
    {
      id: "your-rights",
      title: "Tus derechos",
      blocks: [
        { type: "p", text: "Puedes pedirnos que:" },
        {
          type: "ul",
          items: [
            "Accedamos a los datos personales que tenemos sobre ti.",
            "Corrijamos datos inexactos o incompletos.",
            "Eliminemos tus datos.",
            "Restrinjamos u objetemos determinados tratamientos, incluidos por motivos legítimos.",
            "Exportemos tus datos en un formato portable.",
            "Retiremos un consentimiento previamente dado.",
          ],
        },
        {
          type: "p",
          text: `Muchas de estas acciones están disponibles en la app: edita tus datos en tu perfil y exporta datos de ventas desde el panel. Para cualquier otra cosa, escribe a ${mail(company.privacyEmail)}. Respondemos en un plazo de ${company.responseTime} y puede que necesitemos verificar primero tu identidad.`,
        },
        {
          type: "p",
          text: "Si tus datos fueron introducidos por un negocio que usa SellerFlow (por ejemplo, eres cliente de ese negocio), contacta primero con ese negocio. También tienes derecho a reclamar ante la Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) o, si estás en la UE, ante tu autoridad local de protección de datos.",
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      blocks: [
        {
          type: "p",
          text: "Utilizamos cookies y tecnologías similares necesarias para el funcionamiento del servicio: mantener tu sesión iniciada, proteger tu cuenta y recordar tu idioma. Actualmente no utilizamos herramientas de análisis de terceros.",
        },
        {
          type: "p",
          text: "No utilizamos cookies publicitarias. Si añadimos cookies opcionales, pediremos tu consentimiento cuando la ley lo exija. También puedes bloquear o eliminar las cookies en tu navegador, pero algunas partes de SellerFlow pueden dejar de funcionar.",
        },
      ],
    },
    {
      id: "children",
      title: "Menores",
      blocks: [
        {
          type: "p",
          text: `${company.productName} está dirigido a negocios y no está destinado a personas menores de ${company.minimumAge} años. Si descubrimos que hemos recopilado datos de un menor, los eliminaremos.`,
        },
      ],
    },
    {
      id: "changes",
      title: "Cambios en esta política",
      blocks: [
        {
          type: "p",
          text: "Podemos actualizar esta política a medida que cambien el servicio o la ley. Cambiaremos la fecha de «Última actualización» y, ante cambios sustanciales, te notificaremos por correo o en la app antes de que entren en vigor.",
        },
      ],
    },
    {
      id: "contact",
      title: "Contacto",
      blocks: [{ type: "contact", kind: "privacy" }],
    },
  ],
};
