import type { LegalDocument } from "@/types/legal";
import { companyByLocale, mail } from "@/data/legal/company";

const company = companyByLocale.es;

export const termsEs: LegalDocument = {
  title: "Términos de servicio",
  description:
    "Las reglas para usar SellerFlow, incluidas cuentas, facturación, tus datos, cifras financieras y el Asistente de IA.",
  intro: `Estos términos son un acuerdo entre tú y ${company.legalName} («nosotros») para tu uso de ${company.productName}. Léelos junto con nuestra [Política de privacidad](/privacy).`,
  effectiveDate: company.effectiveDate,
  lastUpdated: company.lastUpdated,
  highlights: [
    "Los datos de tu negocio son tuyos. Solo los usamos para prestar el servicio para ti.",
    "El propietario de la cuenta es responsable de los miembros del equipo que invita.",
    "SellerFlow es una herramienta de gestión, no asesoramiento contable, fiscal ni legal.",
    "El Asistente de IA explica las cifras calculadas por nuestro backend. Verifica tú mismo las decisiones importantes.",
  ],
  sections: [
    {
      id: "agreement",
      title: "Aceptación de estos términos",
      blocks: [
        {
          type: "p",
          text: `Al crear una cuenta o utilizar ${company.productName}, aceptas estos términos. Si lo usas en nombre de un negocio, confirmas que tienes autoridad para obligar a ese negocio. Si no estás de acuerdo, por favor no utilices el servicio.`,
        },
        {
          type: "p",
          text: `Debes tener al menos ${company.minimumAge} años y capacidad legal para celebrar un contrato.`,
        },
      ],
    },
    {
      id: "the-service",
      title: "El servicio",
      blocks: [
        {
          type: "p",
          text: `${company.productName} es una plataforma web que ayuda a vendedores y pequeñas empresas a gestionar:`,
        },
        {
          type: "ul",
          items: [
            "Sesiones de caja, ventas, descuentos y reembolsos.",
            "Inventario, niveles de stock y movimientos de stock.",
            "Compras, proveedores y gastos.",
            "Empleados, roles y permisos.",
            "Paneles de análisis y el Asistente de IA.",
          ],
        },
        {
          type: "p",
          text: "Podemos añadir, cambiar o eliminar funciones con el tiempo. Algunas funciones pueden depender de tu plan.",
        },
      ],
    },
    {
      id: "accounts",
      title: "Cuentas y acceso del equipo",
      blocks: [
        {
          type: "ul",
          items: [
            "Facilítanos información exacta y mantenla actualizada.",
            "Mantén tus credenciales confidenciales y avísanos sin demora si sospechas un acceso no autorizado.",
            "Cada inicio de sesión pertenece a una persona. No compartas cuentas.",
            "El propietario de la cuenta es responsable de todo lo que se haga en la cuenta del negocio, incluidas las acciones de los empleados invitados, y de elegir sus roles y permisos.",
            "Retira el acceso a las personas que dejen tu negocio.",
          ],
        },
      ],
    },
    {
      id: "plans-and-billing",
      title: "Planes, tarifas y facturación",
      blocks: [
        {
          type: "p",
          text: "SellerFlow se ofrece actualmente como servicio gratuito durante su periodo de acceso anticipado. Es posible que se introduzcan planes de pago en el futuro, y se notificará a los usuarios existentes al menos 30 días antes de cualquier cambio.",
        },
        {
          type: "ul",
          items: [
            "Las tarifas, cuando procedan, se cobran en MAD (dirham marroquí) y excluyen los impuestos correspondientes salvo indicación contraria.",
            "Los planes de pago se renuevan automáticamente hasta que canceles. Cancela antes de la fecha de renovación para evitar el siguiente cargo.",
            `Te avisaremos con ${company.billingNoticePeriod} de antelación antes de cambiar los precios.`,
            "Durante el periodo gratuito de acceso anticipado no se realiza ningún cargo. Las condiciones de reembolso se publicarán junto con los futuros planes de pago.",
          ],
        },
      ],
    },
    {
      id: "your-data",
      title: "Tus datos",
      blocks: [
        {
          type: "p",
          text: `Los datos del negocio que introduces en ${company.productName} son tuyos. Nos concedes una licencia limitada para alojarlos, procesarlos y mostrarlos únicamente con el fin de prestarte y asegurarte el servicio. No reclamamos su propiedad.`,
        },
        {
          type: "ul",
          items: [
            "Eres responsable de la exactitud y licitud de los datos que introduces, incluido el derecho a registrar información sobre clientes, proveedores y empleados.",
            "Puedes exportar tus datos con las herramientas de la app. Cuando tu cuenta termine, puedes pedirnos una exportación durante un tiempo limitado (consulta [Terminación](#termination)).",
            "Cómo tratamos los datos personales se describe en nuestra [Política de privacidad](/privacy).",
          ],
        },
      ],
    },
    {
      id: "acceptable-use",
      title: "Uso aceptable",
      blocks: [
        { type: "p", text: "Aceptas no:" },
        {
          type: "ul",
          items: [
            "Utilizar el servicio para fines ilícitos, fraudulentos o engañosos.",
            "Subir malware o intentar interrumpir, sondear o eludir la seguridad del servicio.",
            "Realizar ingeniería inversa, scraping o copia del servicio, salvo donde la ley lo permita.",
            "Introducir datos personales sobre personas que no tienes derecho a registrar.",
            "Utilizar el Asistente de IA para intentar acceder a datos que no son tuyos o eludir nuestras salvaguardas.",
            "Revender o sublicenciar el servicio sin nuestro permiso por escrito.",
          ],
        },
      ],
    },
    {
      id: "business-records",
      title: "Cifras financieras y registros del negocio",
      blocks: [
        {
          type: "p",
          text: "SellerFlow calcula cifras como ingresos, costes de productos, beneficio, margen de beneficio, valor del stock y saldo de caja a partir de los datos que introduces tú y tu equipo. Su exactitud depende de esos datos, por ejemplo precios de compra correctos, reembolsos registrados y gastos completos. El «beneficio estimado» es una estimación.",
        },
        {
          type: "note",
          text: `${company.productName} es una herramienta de gestión. No es asesoramiento contable, fiscal ni legal. Sigues siendo responsable de tu contabilidad, facturación, declaraciones fiscales, conciliación de caja y obligaciones de conservación de registros según la ley marroquí y cualquier otra ley que te sea aplicable.`,
        },
      ],
    },
    {
      id: "ai-assistant",
      title: "Asistente de IA",
      blocks: [
        {
          type: "p",
          text: "El Asistente de IA responde a preguntas sobre tu negocio. Las cifras las calcula nuestro backend a partir de tus datos. La IA luego las explica y puede ofrecer sugerencias.",
        },
        {
          type: "ul",
          items: [
            "El resultado de la IA puede ser incompleto, malinterpretar tu pregunta o sugerir acciones que no encajan con tu situación. Revísalo antes de confiar en él.",
            "Las sugerencias son solo informativas. No garantizamos ningún resultado comercial.",
            "Tus preguntas y los resultados calculados los procesa un proveedor de IA externo como se describe en nuestra [Política de privacidad](/privacy#ai-assistant).",
            "No introduzcas contraseñas, números de tarjeta ni otra información personal sensible en el chat.",
            "Podemos limitar el uso de la IA para mantener el servicio justo y seguro.",
          ],
        },
      ],
    },
    {
      id: "availability",
      title: "Disponibilidad y soporte",
      blocks: [
        {
          type: "p",
          text: `Trabajamos para mantener ${company.productName} disponible, pero no prometemos un servicio ininterrumpido o sin errores. Podemos realizar mantenimiento o cambios que afecten temporalmente al acceso. Recomendamos exportar los datos importantes con regularidad. El soporte está disponible en ${mail(company.supportEmail)}. Procuramos responder a las solicitudes de soporte en 48 horas en días laborables (lunes–viernes, 9:00–18:00 GMT+1).`,
        },
      ],
    },
    {
      id: "intellectual-property",
      title: "Propiedad intelectual",
      blocks: [
        {
          type: "p",
          text: `${company.productName}, incluido su software, diseño y marcas, nos pertenece a nosotros o a nuestros licenciantes. Mientras tengas una cuenta, te concedemos una licencia limitada, no exclusiva, no transferible y revocable para utilizarlo según estos términos. Si nos envías comentarios, podemos utilizarlos sin obligación para contigo.`,
        },
      ],
    },
    {
      id: "third-parties",
      title: "Servicios de terceros",
      blocks: [
        {
          type: "p",
          text: "El servicio puede enlazar o depender de servicios de terceros como procesadores de pago y proveedores de correo. Se aplican sus propios términos y no somos responsables de lo que hagan.",
        },
      ],
    },
    {
      id: "termination",
      title: "Terminación",
      blocks: [
        {
          type: "p",
          text: "Puedes dejar de usar SellerFlow y cerrar tu cuenta en cualquier momento. Podemos suspender o terminar tu acceso si incumples estos términos, no pagas, creas un riesgo de seguridad o si la ley lo exige. Avisaremos cuando sea razonablemente posible.",
        },
        {
          type: "p",
          text: `Tras la terminación, tu acceso finaliza. Puedes solicitar una exportación de tus datos en un plazo de ${company.retentionPeriod}, tras el cual los eliminaremos o anonimizaremos como se describe en nuestra [Política de privacidad](/privacy#retention). Las disposiciones que deben sobrevivir a la terminación, como las de propiedad intelectual, responsabilidad y ley aplicable, seguirán aplicándose.`,
        },
      ],
    },
    {
      id: "warranties",
      title: "Renuncia de garantías",
      blocks: [
        {
          type: "p",
          text: `En la máxima medida permitida por la ley, ${company.productName} se proporciona «tal cual» y «según disponibilidad», sin garantías de ningún tipo, expresas o implícitas, incluida la idoneidad para un fin determinado y la no infracción.`,
        },
      ],
    },
    {
      id: "liability",
      title: "Limitación de responsabilidad",
      blocks: [
        {
          type: "p",
          text: "En la máxima medida permitida por la ley, no somos responsables de pérdidas indirectas o consecuentes, incluidos beneficios perdidos, ingresos perdidos, datos perdidos o interrupción del negocio. Nuestra responsabilidad total por cualquier reclamación relacionada con el servicio se limita a las tarifas que nos has pagado en los 12 meses anteriores al origen de la reclamación.",
        },
        {
          type: "p",
          text: "Nada en estos términos excluye ni limita la responsabilidad que no puede excluirse ni limitarse por ley, como la responsabilidad por fraude o mala conducta intencionada.",
        },
      ],
    },
    {
      id: "indemnity",
      title: "Indemnización",
      blocks: [
        {
          type: "p",
          text: "Aceptas indemnizarnos por reclamaciones, pérdidas y costes derivados de los datos que introduces, tu incumplimiento de estos términos o tu infracción de cualquier ley o derecho de terceros mediante tu uso del servicio.",
        },
      ],
    },
    {
      id: "governing-law",
      title: "Ley aplicable y disputas",
      blocks: [
        {
          type: "p",
          text: `Estos términos se rigen por las leyes del Reino de Marruecos. Te animamos a contactarnos primero para intentar resolver cualquier problema de forma informal. Si no es posible, son competentes los tribunales de ${company.jurisdiction}, sin afectar a los derechos imperativos que tengas según la ley de tu lugar de residencia.`,
        },
      ],
    },
    {
      id: "changes",
      title: "Cambios en estos términos",
      blocks: [
        {
          type: "p",
          text: "Podemos actualizar estos términos. Cambiaremos la fecha de «Última actualización» y, ante cambios sustanciales, te notificaremos por correo o en la app antes de que entren en vigor. Si sigues usando el servicio después de que entren en vigor los cambios, los aceptas. Si no estás de acuerdo, puedes cerrar tu cuenta.",
        },
      ],
    },
    {
      id: "general",
      title: "Disposiciones generales",
      blocks: [
        {
          type: "ul",
          items: [
            "Estos términos y nuestra Política de privacidad constituyen el acuerdo completo entre tú y nosotros sobre el servicio.",
            "Si una disposición se declara inaplicable, el resto seguirá en vigor.",
            "Nuestro hecho de no hacer valer un derecho no supone renuncia al mismo.",
            "No puedes transferir tus derechos en virtud de estos términos sin nuestro consentimiento. Podemos transferir los nuestros como parte de una transferencia de negocio.",
            `Estos términos pueden traducirse por comodidad. Si las traducciones difieren, prevalece la versión ${company.controllingLanguage}.`,
          ],
        },
      ],
    },
    {
      id: "contact",
      title: "Contacto",
      blocks: [{ type: "contact", kind: "support" }],
    },
  ],
};
