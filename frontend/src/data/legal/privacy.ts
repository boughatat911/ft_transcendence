import type { LegalDocument } from "@/types/legal";
import type { Locale } from "@/i18n/locale";
import { company, mail } from "@/data/legal/company";
import { privacyFr } from "@/data/legal/privacy.fr";
import { privacyEs } from "@/data/legal/privacy.es";

const privacyEn: LegalDocument = {
  title: "Privacy Policy",
  description:
    "How SellerFlow collects, uses, shares, and protects personal data, including data processed by the AI Assistant.",
  intro: `This policy explains how ${company.legalName} (“we”, “us”) handles personal data when you use ${company.productName}, our platform for managing sales, caisse, inventory, employees, purchases, expenses, and analytics.`,
  effectiveDate: company.effectiveDate,
  lastUpdated: company.lastUpdated,
  highlights: [
    "We collect what we need to run your account and your business dashboard.",
    "We do not sell personal data.",
    "The AI Assistant receives your question and figures calculated by our backend, not your password or payment card data.",
    "You can access, correct, export, or delete your data at any time.",
  ],
  sections: [
    {
      id: "who-we-are",
      title: "Who we are",
      blocks: [
        {
          type: "p",
          text: `${company.productName} is operated by ${company.legalName}, ${company.address} (${company.registration}). For personal data about you as a ${company.productName} user, we are the data controller (“responsable du traitement”).`,
        },
        {
          type: "p",
          text: "For personal data that you or your team enter about your own customers, suppliers, and employees, you are the controller and we act as your processor. See [Data you enter about others](#data-about-others).",
        },
        { type: "p", text: `Questions about privacy can be sent to ${mail(company.privacyEmail)}.` },
      ],
    },
    {
      id: "information-we-collect",
      title: "Information we collect",
      blocks: [
        { type: "h3", text: "Information you give us" },
        {
          type: "ul",
          items: [
            "Account details: full name, email address, password, phone number, job title, profile photo, and language preference.",
            "Business details: business name, business type, address, currency, and store locations.",
            "Messages you send to our support team.",
          ],
        },
        { type: "h3", text: "Business data you and your team enter" },
        {
          type: "ul",
          items: [
            "Products, categories, prices, stock levels, and stock movements.",
            "Sales, orders, discounts, refunds, payment methods, and caisse sessions.",
            "Purchases, suppliers, and supplier payments.",
            "Expenses and any attachments you upload.",
            "Employee records, roles, and permissions.",
            "Questions you type into the AI Assistant.",
          ],
        },
        { type: "h3", text: "Information collected automatically" },
        {
          type: "ul",
          items: [
            "Device and log data: IP address, browser type, operating system, pages viewed, timestamps, and error reports.",
            "Activity logs inside a business account, such as a sale recorded, a refund processed, or stock updated, and which user did it.",
            "Cookies and similar technologies (see [Cookies](#cookies)).",
          ],
        },
        { type: "h3", text: "Billing information" },
        {
          type: "p",
          text: "If you subscribe to a paid plan, payment details are handled by our payment provider. We receive limited information such as your plan, billing status, and the last four digits of your card. We do not store full card numbers.",
        },
      ],
    },
    {
      id: "how-we-use-information",
      title: "How we use information",
      blocks: [
        {
          type: "ul",
          items: [
            "Provide the service: record sales, update stock, track the caisse, and calculate revenue, costs, and profit.",
            "Authenticate users and enforce roles and permissions.",
            "Answer your questions through the AI Assistant.",
            "Send service messages such as email verification, password resets, and the alerts you enable (for example low-stock or caisse summaries).",
            "Provide support and respond to your requests.",
            "Maintain, secure, and improve the service, including debugging and preventing fraud or abuse.",
            "Meet legal obligations and enforce our [Terms of Service](/terms).",
          ],
        },
        { type: "p", text: "We do not sell personal data and we do not use your business data for advertising." },
      ],
    },
    {
      id: "ai-assistant",
      title: "How the AI Assistant uses your data",
      blocks: [
        {
          type: "p",
          text: `When you ask a question, ${company.productName}’s backend first calculates the relevant figures from your database. It then sends your question and those calculated results to ${company.aiProvider}, which writes the explanation you see. The AI explains the figures; it is not the source of truth for them.`,
        },
        {
          type: "ul",
          items: [
            "Sent: your question, the calculated figures, and the product, category, or employee names needed to answer.",
            "Not sent: your password, payment card data, or your customers’ contact details.",
          ],
        },
        {
          type: "note",
          text: "Please don’t type passwords, card numbers, or other sensitive personal information into the chat. AI-generated explanations can be incomplete or wrong, so check important figures against your reports.",
        },
        {
          type: "p",
          text: `${company.aiProvider} processes these requests on our behalf under contractual terms. Groq does not use your data to train its models. Prompts and responses are retained by Groq for up to 30 days for abuse monitoring, then deleted.`,
        },
      ],
    },
    {
      id: "legal-bases",
      title: "Legal bases",
      blocks: [
        {
          type: "p",
          text: "We process personal data in line with Moroccan Law No. 09-08 on the protection of individuals with regard to the processing of personal data and, where it applies to you, the EU General Data Protection Regulation (GDPR). Our legal bases are:",
        },
        {
          type: "ul",
          items: [
            "Contract: to provide the service you signed up for.",
            "Legitimate interests: to keep the service secure, prevent abuse, and improve it, balanced against your rights.",
            "Consent: for optional features such as non-essential cookies or marketing messages. You can withdraw consent at any time.",
            "Legal obligation: where the law requires us to keep or disclose information.",
          ],
        },
        { type: "p", text: "CNDP declaration pending. This section will be updated once the authorization number is issued." },
      ],
    },
    {
      id: "sharing",
      title: "Who we share data with",
      blocks: [
        {
          type: "ul",
          items: [
            "Your team: users you invite can see the data their role allows. Owners and managers can see employee activity.",
            "Service providers that help us run SellerFlow: hosting and infrastructure, email delivery, error monitoring, our AI provider, and payment processing. They are bound by contract to protect the data and use it only for our instructions.",
            "Authorities, when required by law or to protect rights, safety, and security.",
            "A buyer or successor, if we are part of a merger, acquisition, or sale of assets. We will tell you and this policy will continue to apply.",
            "Anyone else, only with your consent.",
          ],
        },
      ],
    },
    {
      id: "international-transfers",
      title: "International transfers",
      blocks: [
        {
          type: "p",
          text: `Our servers are located in ${company.hostingRegion}. Some providers may process data in other countries. Where Moroccan law or the GDPR requires it, we use appropriate safeguards such as contractual clauses and follow CNDP requirements for transfers out of Morocco.`,
        },
      ],
    },
    {
      id: "data-about-others",
      title: "Data you enter about others",
      blocks: [
        {
          type: "p",
          text: "If you record information about your customers, suppliers, or employees in SellerFlow, you are responsible for that data as its controller. In particular:",
        },
        {
          type: "ul",
          items: [
            "You must have a lawful reason to collect it and tell those people how you use it.",
            "You must keep it accurate and enter only what you need.",
            "Let your employees know that their actions in SellerFlow are logged and visible to owners and managers.",
          ],
        },
        {
          type: "p",
          text: `We process this data only on your instructions to provide the service. We can help you respond to requests from the people concerned, and a data processing agreement is available on request at ${mail(company.privacyEmail)}.`,
        },
      ],
    },
    {
      id: "retention",
      title: "How long we keep data",
      blocks: [
        {
          type: "p",
          text: `We keep account and business data while your account is active. After you delete your account, we delete or anonymize it within ${company.retentionPeriod}, except records we must keep by law (for example billing records). Backups are overwritten on a 7-day rolling schedule. Activity logs are retained for 90 days after account deletion, then permanently removed.`,
        },
      ],
    },
    {
      id: "security",
      title: "Security",
      blocks: [
        {
          type: "p",
          text: "We use technical and organizational measures designed to protect your data, including encrypted connections (HTTPS), hashed passwords, role-based access control, activity logs, monitoring, and restricted access to production systems.",
        },
        {
          type: "p",
          text: "No system is perfectly secure. Please keep your password private, use two-factor authentication where it’s available, and remove access for former employees. If a breach affects your data, we will notify you and the relevant authorities as required by law.",
        },
      ],
    },
    {
      id: "your-rights",
      title: "Your rights",
      blocks: [
        { type: "p", text: "You can ask us to:" },
        {
          type: "ul",
          items: [
            "Access the personal data we hold about you.",
            "Correct inaccurate or incomplete data.",
            "Delete your data.",
            "Restrict or object to certain processing, including on legitimate grounds.",
            "Export your data in a portable format.",
            "Withdraw consent you previously gave.",
          ],
        },
        {
          type: "p",
          text: `Many of these are available in the app: edit your details on your profile and export sales data from the dashboard. For anything else, write to ${mail(company.privacyEmail)}. We respond within ${company.responseTime} and may need to verify your identity first.`,
        },
        {
          type: "p",
          text: "If your data was entered by a business that uses SellerFlow (for example you are that business’s customer), please contact that business first. You also have the right to complain to the Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) or, if you are in the EU, your local data protection authority.",
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      blocks: [
        {
          type: "p",
          text: "We use cookies and similar technologies that are necessary to run the service: keeping you signed in, protecting your account, and remembering your language. We do not currently use third-party analytics tools.",
        },
        {
          type: "p",
          text: "We do not use advertising cookies. If we add optional cookies, we will ask for your consent where the law requires it. You can also block or delete cookies in your browser, but parts of SellerFlow may stop working.",
        },
      ],
    },
    {
      id: "children",
      title: "Children",
      blocks: [
        {
          type: "p",
          text: `${company.productName} is for businesses and is not directed to anyone under ${company.minimumAge}. If we learn that we have collected data from a minor, we will delete it.`,
        },
      ],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      blocks: [
        {
          type: "p",
          text: "We may update this policy as the service or the law changes. We will change the “Last updated” date and, for material changes, notify you by email or in the app before they take effect.",
        },
      ],
    },
    {
      id: "contact",
      title: "Contact us",
      blocks: [{ type: "contact", kind: "privacy" }],
    },
  ],
};

export const privacyPolicy: Record<Locale, LegalDocument> = {
  en: privacyEn,
  fr: privacyFr,
  es: privacyEs,
};
