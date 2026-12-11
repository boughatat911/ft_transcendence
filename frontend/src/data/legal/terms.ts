import type { LegalDocument } from "@/types/legal";
import type { Locale } from "@/i18n/locale";
import { company, mail } from "@/data/legal/company";
import { termsFr } from "@/data/legal/terms.fr";
import { termsEs } from "@/data/legal/terms.es";

const termsEn: LegalDocument = {
  title: "Terms of Service",
  description:
    "The rules for using SellerFlow, including accounts, billing, your data, financial figures, and the AI Assistant.",
  intro: `These terms are an agreement between you and ${company.legalName} (“we”, “us”) for your use of ${company.productName}. Please read them together with our [Privacy Policy](/privacy).`,
  effectiveDate: company.effectiveDate,
  lastUpdated: company.lastUpdated,
  highlights: [
    "You own your business data. We only use it to run the service for you.",
    "The account owner is responsible for the team members they invite.",
    "SellerFlow is a management tool, not accounting, tax, or legal advice.",
    "The AI Assistant explains figures calculated by our backend. Check important decisions yourself.",
  ],
  sections: [
    {
      id: "agreement",
      title: "Agreement to these terms",
      blocks: [
        {
          type: "p",
          text: `By creating an account or using ${company.productName}, you agree to these terms. If you use it on behalf of a business, you confirm that you have the authority to bind that business. If you don’t agree, please don’t use the service.`,
        },
        {
          type: "p",
          text: `You must be at least ${company.minimumAge} years old and legally able to enter into a contract.`,
        },
      ],
    },
    {
      id: "the-service",
      title: "The service",
      blocks: [
        {
          type: "p",
          text: `${company.productName} is a web-based platform that helps sellers and small businesses manage:`,
        },
        {
          type: "ul",
          items: [
            "Caisse sessions, sales, discounts, and refunds.",
            "Inventory, stock levels, and stock movements.",
            "Purchases, suppliers, and expenses.",
            "Employees, roles, and permissions.",
            "Analytics dashboards and the AI Assistant.",
          ],
        },
        {
          type: "p",
          text: "We may add, change, or remove features over time. Some features may depend on your plan.",
        },
      ],
    },
    {
      id: "accounts",
      title: "Accounts and team access",
      blocks: [
        {
          type: "ul",
          items: [
            "Give us accurate information and keep it up to date.",
            "Keep your credentials confidential and tell us promptly if you suspect unauthorized access.",
            "Each login belongs to one person. Don’t share accounts.",
            "The account owner is responsible for everything done under the business account, including actions by invited employees, and for choosing their roles and permissions.",
            "Remove access for people who leave your business.",
          ],
        },
      ],
    },
    {
      id: "plans-and-billing",
      title: "Plans, fees, and billing",
      blocks: [
        {
          type: "p",
          text: "SellerFlow is currently offered as a free service during its early-access period. Paid plans may be introduced in the future, and existing users will be notified at least 30 days before any change.",
        },
        {
          type: "ul",
          items: [
            "Fees, when applicable, are charged in MAD (Moroccan Dirham) and exclude applicable taxes unless stated otherwise.",
            "Paid plans renew automatically until you cancel. Cancel before the renewal date to avoid the next charge.",
            `We will give you ${company.billingNoticePeriod} notice before changing prices.`,
            "During the free early-access period, no charges are made. Refund terms will be published alongside future paid plans.",
          ],
        },
      ],
    },
    {
      id: "your-data",
      title: "Your data",
      blocks: [
        {
          type: "p",
          text: `You own the business data you put into ${company.productName}. You give us a limited license to host, process, and display it for the sole purpose of providing and securing the service for you. We don’t claim ownership of it.`,
        },
        {
          type: "ul",
          items: [
            "You are responsible for the accuracy and lawfulness of the data you enter, including the right to record information about customers, suppliers, and employees.",
            "You can export your data using the tools in the app. After your account ends, you can ask us for an export for a limited time (see [Termination](#termination)).",
            "How we handle personal data is described in our [Privacy Policy](/privacy).",
          ],
        },
      ],
    },
    {
      id: "acceptable-use",
      title: "Acceptable use",
      blocks: [
        { type: "p", text: "You agree not to:" },
        {
          type: "ul",
          items: [
            "Use the service for anything unlawful, fraudulent, or misleading.",
            "Upload malware or try to disrupt, probe, or bypass the security of the service.",
            "Reverse engineer, scrape, or copy the service, except where the law allows it.",
            "Enter personal data about people you have no right to record.",
            "Use the AI Assistant to try to access data that isn’t yours or to circumvent our safeguards.",
            "Resell or sublicense the service without our written permission.",
          ],
        },
      ],
    },
    {
      id: "business-records",
      title: "Financial figures and business records",
      blocks: [
        {
          type: "p",
          text: "SellerFlow calculates figures such as revenue, product costs, profit, profit margin, stock value, and cash balance from the data you and your team enter. Their accuracy depends on that data, for example correct purchase prices, recorded refunds, and complete expenses. “Estimated profit” is an estimate.",
        },
        {
          type: "note",
          text: `${company.productName} is a management tool. It is not accounting, tax, or legal advice. You remain responsible for your bookkeeping, invoicing, tax filings, cash reconciliation, and record-keeping obligations under Moroccan law and any other law that applies to you.`,
        },
      ],
    },
    {
      id: "ai-assistant",
      title: "AI Assistant",
      blocks: [
        {
          type: "p",
          text: "The AI Assistant answers questions about your business. Figures are calculated by our backend from your data. The AI then explains them and may offer suggestions.",
        },
        {
          type: "ul",
          items: [
            "AI output can be incomplete, misread your question, or suggest actions that don’t fit your situation. Review it before you rely on it.",
            "Suggestions are for information only. We don’t guarantee any business result.",
            "Your questions and the calculated results are processed by a third-party AI provider as described in our [Privacy Policy](/privacy#ai-assistant).",
            "Don’t enter passwords, card numbers, or other sensitive personal information into the chat.",
            "We may limit AI usage to keep the service fair and secure.",
          ],
        },
      ],
    },
    {
      id: "availability",
      title: "Availability and support",
      blocks: [
        {
          type: "p",
          text: `We work to keep ${company.productName} available, but we don’t promise uninterrupted or error-free service. We may perform maintenance or make changes that temporarily affect access. We recommend exporting important data regularly. Support is available at ${mail(company.supportEmail)}. We aim to respond to support requests within 48 hours during business days (Monday–Friday, 9:00–18:00 GMT+1).`,
        },
      ],
    },
    {
      id: "intellectual-property",
      title: "Intellectual property",
      blocks: [
        {
          type: "p",
          text: `${company.productName}, including its software, design, and trademarks, belongs to us or our licensors. While you have an account, we grant you a limited, non-exclusive, non-transferable, revocable license to use it under these terms. If you send us feedback, we may use it without obligation to you.`,
        },
      ],
    },
    {
      id: "third-parties",
      title: "Third-party services",
      blocks: [
        {
          type: "p",
          text: "The service may link to or rely on third-party services such as payment processors and email providers. Their own terms apply, and we are not responsible for what they do.",
        },
      ],
    },
    {
      id: "termination",
      title: "Termination",
      blocks: [
        {
          type: "p",
          text: "You can stop using SellerFlow and close your account at any time. We may suspend or end your access if you breach these terms, don’t pay, create a security risk, or if the law requires it. We will give notice where we reasonably can.",
        },
        {
          type: "p",
          text: `After termination your access ends. You can ask for an export of your data within ${company.retentionPeriod}, after which we delete or anonymize it as described in our [Privacy Policy](/privacy#retention). Provisions that should survive termination, such as those on intellectual property, liability, and governing law, will continue to apply.`,
        },
      ],
    },
    {
      id: "warranties",
      title: "Disclaimer of warranties",
      blocks: [
        {
          type: "p",
          text: `To the fullest extent the law allows, ${company.productName} is provided “as is” and “as available”, without warranties of any kind, whether express or implied, including fitness for a particular purpose and non-infringement.`,
        },
      ],
    },
    {
      id: "liability",
      title: "Limitation of liability",
      blocks: [
        {
          type: "p",
          text: "To the fullest extent the law allows, we are not liable for indirect or consequential losses, including lost profits, lost revenue, lost data, or business interruption. Our total liability for any claim relating to the service is limited to the fees you paid us in the 12 months before the claim arose.",
        },
        {
          type: "p",
          text: "Nothing in these terms excludes or limits liability that cannot be excluded or limited by law, such as liability for fraud or intentional misconduct.",
        },
      ],
    },
    {
      id: "indemnity",
      title: "Indemnification",
      blocks: [
        {
          type: "p",
          text: "You agree to compensate us for claims, losses, and costs arising from the data you enter, your breach of these terms, or your violation of any law or third-party right through your use of the service.",
        },
      ],
    },
    {
      id: "governing-law",
      title: "Governing law and disputes",
      blocks: [
        {
          type: "p",
          text: `These terms are governed by the laws of the Kingdom of Morocco. We encourage you to contact us first so we can try to resolve any issue informally. If we can’t, the courts of ${company.jurisdiction} have jurisdiction, without affecting any mandatory rights you have under the law of your place of residence.`,
        },
      ],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      blocks: [
        {
          type: "p",
          text: "We may update these terms. We will change the “Last updated” date and, for material changes, notify you by email or in the app before they take effect. If you keep using the service after the changes take effect, you accept them. If you don’t agree, you can close your account.",
        },
      ],
    },
    {
      id: "general",
      title: "General",
      blocks: [
        {
          type: "ul",
          items: [
            "These terms and our Privacy Policy are the entire agreement between you and us about the service.",
            "If a provision is found unenforceable, the rest remains in effect.",
            "Our failure to enforce a right isn’t a waiver of it.",
            "You may not transfer your rights under these terms without our consent. We may transfer ours as part of a business transfer.",
            `These terms may be translated for convenience. If translations differ, the ${company.controllingLanguage} version controls.`,
          ],
        },
      ],
    },
    {
      id: "contact",
      title: "Contact us",
      blocks: [{ type: "contact", kind: "support" }],
    },
  ],
};

export const termsOfService: Record<Locale, LegalDocument> = {
  en: termsEn,
  fr: termsFr,
  es: termsEs,
};
