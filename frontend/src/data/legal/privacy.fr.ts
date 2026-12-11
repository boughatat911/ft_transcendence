import type { LegalDocument } from "@/types/legal";
import { companyByLocale, mail } from "@/data/legal/company";

const company = companyByLocale.fr;

export const privacyFr: LegalDocument = {
  title: "Politique de confidentialité",
  description:
    "Comment SellerFlow collecte, utilise, partage et protège les données personnelles, y compris les données traitées par l'assistant IA.",
  intro: `Cette politique explique comment ${company.legalName} (« nous ») traite les données personnelles lorsque vous utilisez ${company.productName}, notre plateforme de gestion des ventes, de la caisse, du stock, des employés, des achats, des dépenses et des analyses.`,
  effectiveDate: company.effectiveDate,
  lastUpdated: company.lastUpdated,
  highlights: [
    "Nous collectons ce dont nous avons besoin pour faire fonctionner votre compte et votre tableau de bord.",
    "Nous ne vendons pas de données personnelles.",
    "L'assistant IA reçoit votre question et des chiffres calculés par notre backend, pas votre mot de passe ni vos données de carte bancaire.",
    "Vous pouvez accéder à vos données, les corriger, les exporter ou les supprimer à tout moment.",
  ],
  sections: [
    {
      id: "who-we-are",
      title: "Qui sommes-nous",
      blocks: [
        {
          type: "p",
          text: `${company.productName} est exploité par ${company.legalName}, ${company.address} (${company.registration}). Pour les données personnelles vous concernant en tant qu'utilisateur de ${company.productName}, nous sommes le responsable du traitement.`,
        },
        {
          type: "p",
          text: "Pour les données personnelles que vous ou votre équipe saisissez au sujet de vos propres clients, fournisseurs et employés, vous êtes le responsable du traitement et nous agissons en tant que sous-traitant. Voir [Données saisies au sujet d'autrui](#data-about-others).",
        },
        { type: "p", text: `Les questions sur la confidentialité peuvent être envoyées à ${mail(company.privacyEmail)}.` },
      ],
    },
    {
      id: "information-we-collect",
      title: "Informations que nous collectons",
      blocks: [
        { type: "h3", text: "Informations que vous nous fournissez" },
        {
          type: "ul",
          items: [
            "Coordonnées du compte : nom complet, adresse e-mail, mot de passe, numéro de téléphone, fonction, photo de profil et préférence de langue.",
            "Coordonnées de l'entreprise : nom, type d'activité, adresse, devise et points de vente.",
            "Messages que vous envoyez à notre équipe d'assistance.",
          ],
        },
        { type: "h3", text: "Données d'entreprise saisies par vous et votre équipe" },
        {
          type: "ul",
          items: [
            "Produits, catégories, prix, niveaux de stock et mouvements de stock.",
            "Ventes, commandes, remises, remboursements, modes de paiement et sessions de caisse.",
            "Achats, fournisseurs et paiements fournisseurs.",
            "Dépenses et pièces jointes que vous téléversez.",
            "Fiches employés, rôles et permissions.",
            "Questions que vous saisissez dans l'assistant IA.",
          ],
        },
        { type: "h3", text: "Informations collectées automatiquement" },
        {
          type: "ul",
          items: [
            "Données d'appareil et de journalisation : adresse IP, type de navigateur, système d'exploitation, pages consultées, horodatages et rapports d'erreur.",
            "Journaux d'activité dans un compte d'entreprise, comme une vente enregistrée, un remboursement traité ou un stock mis à jour, et l'utilisateur qui l'a fait.",
            "Cookies et technologies similaires (voir [Cookies](#cookies)).",
          ],
        },
        { type: "h3", text: "Informations de facturation" },
        {
          type: "p",
          text: "Si vous souscrivez à une offre payante, les détails de paiement sont traités par notre prestataire de paiement. Nous recevons des informations limitées telles que votre offre, votre statut de facturation et les quatre derniers chiffres de votre carte. Nous ne conservons pas les numéros de carte complets.",
        },
      ],
    },
    {
      id: "how-we-use-information",
      title: "Comment nous utilisons les informations",
      blocks: [
        {
          type: "ul",
          items: [
            "Fournir le service : enregistrer les ventes, mettre à jour le stock, suivre la caisse et calculer revenu, coûts et profit.",
            "Authentifier les utilisateurs et appliquer les rôles et permissions.",
            "Répondre à vos questions via l'assistant IA.",
            "Envoyer des messages de service tels que la vérification d'e-mail, la réinitialisation de mot de passe et les alertes que vous activez (par exemple stock faible ou résumés de caisse).",
            "Fournir de l'assistance et répondre à vos demandes.",
            "Maintenir, sécuriser et améliorer le service, y compris le débogage et la prévention de la fraude ou des abus.",
            "Respecter nos obligations légales et appliquer nos [Conditions d'utilisation](/terms).",
          ],
        },
        { type: "p", text: "Nous ne vendons pas de données personnelles et nous n'utilisons pas vos données d'entreprise à des fins publicitaires." },
      ],
    },
    {
      id: "ai-assistant",
      title: "Comment l'assistant IA utilise vos données",
      blocks: [
        {
          type: "p",
          text: `Lorsque vous posez une question, le backend de ${company.productName} calcule d'abord les chiffres pertinents à partir de votre base de données. Il envoie ensuite votre question et ces résultats calculés à ${company.aiProvider}, qui rédige l'explication que vous voyez. L'IA explique les chiffres ; elle n'en est pas la source de vérité.`,
        },
        {
          type: "ul",
          items: [
            "Envoyés : votre question, les chiffres calculés, et les noms de produits, catégories ou employés nécessaires pour répondre.",
            "Non envoyés : votre mot de passe, vos données de carte bancaire, ou les coordonnées de vos clients.",
          ],
        },
        {
          type: "note",
          text: "Veuillez ne pas saisir de mots de passe, numéros de carte ou autres informations personnelles sensibles dans le chat. Les explications générées par l'IA peuvent être incomplètes ou erronées, alors vérifiez les chiffres importants dans vos rapports.",
        },
        {
          type: "p",
          text: `${company.aiProvider} traite ces demandes en notre nom selon des conditions contractuelles. Groq n'utilise pas vos données pour entraîner ses modèles. Les invites et réponses sont conservées par Groq jusqu'à 30 jours pour la surveillance des abus, puis supprimées.`,
        },
      ],
    },
    {
      id: "legal-bases",
      title: "Bases juridiques",
      blocks: [
        {
          type: "p",
          text: "Nous traitons les données personnelles conformément à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel et, lorsqu'il vous est applicable, au Règlement général sur la protection des données (RGPD) de l'UE. Nos bases juridiques sont :",
        },
        {
          type: "ul",
          items: [
            "Contrat : pour fournir le service auquel vous vous êtes inscrit.",
            "Intérêts légitimes : pour sécuriser le service, prévenir les abus et l'améliorer, en les équilibrant avec vos droits.",
            "Consentement : pour les fonctionnalités optionnelles telles que les cookies non essentiels ou les messages marketing. Vous pouvez retirer votre consentement à tout moment.",
            "Obligation légale : lorsque la loi exige que nous conservions ou divulguions des informations.",
          ],
        },
        { type: "p", text: "Déclaration CNDP en attente. Cette section sera mise à jour une fois le numéro d'autorisation délivré." },
      ],
    },
    {
      id: "sharing",
      title: "Avec qui nous partageons les données",
      blocks: [
        {
          type: "ul",
          items: [
            "Votre équipe : les utilisateurs que vous invitez peuvent voir les données que leur rôle autorise. Propriétaires et managers peuvent voir l'activité des employés.",
            "Prestataires qui nous aident à exploiter SellerFlow : hébergement et infrastructure, envoi d'e-mails, surveillance des erreurs, notre fournisseur d'IA et le traitement des paiements. Ils sont contractuellement tenus de protéger les données et de les utiliser uniquement selon nos instructions.",
            "Autorités, lorsque la loi l'exige ou pour protéger les droits, la sécurité et la sûreté.",
            "Un acheteur ou successeur, en cas de fusion, acquisition ou cession d'actifs. Nous vous en informerons et cette politique continuera de s'appliquer.",
            "Toute autre personne, uniquement avec votre consentement.",
          ],
        },
      ],
    },
    {
      id: "international-transfers",
      title: "Transferts internationaux",
      blocks: [
        {
          type: "p",
          text: `Nos serveurs sont situés en ${company.hostingRegion}. Certains prestataires peuvent traiter des données dans d'autres pays. Lorsque la loi marocaine ou le RGPD l'exige, nous utilisons des garanties appropriées telles que des clauses contractuelles et respectons les exigences de la CNDP pour les transferts hors du Maroc.`,
        },
      ],
    },
    {
      id: "data-about-others",
      title: "Données saisies au sujet d'autrui",
      blocks: [
        {
          type: "p",
          text: "Si vous enregistrez des informations sur vos clients, fournisseurs ou employés dans SellerFlow, vous êtes responsable de ces données en tant que responsable du traitement. En particulier :",
        },
        {
          type: "ul",
          items: [
            "Vous devez avoir un motif légitime pour les collecter et dire à ces personnes comment vous les utilisez.",
            "Vous devez les garder exactes et ne saisir que ce dont vous avez besoin.",
            "Informez vos employés que leurs actions dans SellerFlow sont journalisées et visibles par les propriétaires et managers.",
          ],
        },
        {
          type: "p",
          text: `Nous traitons ces données uniquement sur vos instructions pour fournir le service. Nous pouvons vous aider à répondre aux demandes des personnes concernées, et un accord de traitement des données est disponible sur demande à ${mail(company.privacyEmail)}.`,
        },
      ],
    },
    {
      id: "retention",
      title: "Durée de conservation des données",
      blocks: [
        {
          type: "p",
          text: `Nous conservons les données de compte et d'entreprise tant que votre compte est actif. Après la suppression de votre compte, nous les supprimons ou les anonymisons dans un délai de ${company.retentionPeriod}, sauf les enregistrements que la loi nous oblige à conserver (par exemple les pièces de facturation). Les sauvegardes sont écrasées selon un cycle glissant de 7 jours. Les journaux d'activité sont conservés 90 jours après la suppression du compte, puis définitivement supprimés.`,
        },
      ],
    },
    {
      id: "security",
      title: "Sécurité",
      blocks: [
        {
          type: "p",
          text: "Nous utilisons des mesures techniques et organisationnelles conçues pour protéger vos données, notamment des connexions chiffrées (HTTPS), des mots de passe hachés, un contrôle d'accès basé sur les rôles, des journaux d'activité, une surveillance et un accès restreint aux systèmes de production.",
        },
        {
          type: "p",
          text: "Aucun système n'est parfaitement sûr. Veuillez garder votre mot de passe privé, utiliser l'authentification à deux facteurs lorsqu'elle est disponible, et retirer l'accès des anciens employés. Si une violation affecte vos données, nous vous en informerons ainsi que les autorités compétentes, comme l'exige la loi.",
        },
      ],
    },
    {
      id: "your-rights",
      title: "Vos droits",
      blocks: [
        { type: "p", text: "Vous pouvez nous demander de :" },
        {
          type: "ul",
          items: [
            "Accéder aux données personnelles que nous détenons sur vous.",
            "Corriger des données inexactes ou incomplètes.",
            "Supprimer vos données.",
            "Restreindre ou vous opposer à certains traitements, y compris pour des motifs légitimes.",
            "Exporter vos données dans un format portable.",
            "Retirer un consentement précédemment donné.",
          ],
        },
        {
          type: "p",
          text: `Beaucoup de ces actions sont disponibles dans l'application : modifiez vos coordonnées sur votre profil et exportez les données de ventes depuis le tableau de bord. Pour le reste, écrivez à ${mail(company.privacyEmail)}. Nous répondons dans un délai de ${company.responseTime} et pouvons devoir vérifier d'abord votre identité.`,
        },
        {
          type: "p",
          text: "Si vos données ont été saisies par une entreprise qui utilise SellerFlow (par exemple vous êtes client de cette entreprise), veuillez d'abord contacter cette entreprise. Vous avez également le droit de déposer une réclamation auprès de la Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) ou, si vous êtes dans l'UE, auprès de votre autorité locale de protection des données.",
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      blocks: [
        {
          type: "p",
          text: "Nous utilisons des cookies et technologies similaires nécessaires au fonctionnement du service : vous garder connecté, protéger votre compte et mémoriser votre langue. Nous n'utilisons actuellement aucun outil d'analyse tiers.",
        },
        {
          type: "p",
          text: "Nous n'utilisons pas de cookies publicitaires. Si nous ajoutons des cookies optionnels, nous demanderons votre consentement lorsque la loi l'exige. Vous pouvez aussi bloquer ou supprimer les cookies dans votre navigateur, mais certaines parties de SellerFlow peuvent cesser de fonctionner.",
        },
      ],
    },
    {
      id: "children",
      title: "Enfants",
      blocks: [
        {
          type: "p",
          text: `${company.productName} est destiné aux entreprises et ne s'adresse pas aux personnes de moins de ${company.minimumAge} ans. Si nous apprenons que nous avons collecté des données d'un mineur, nous les supprimerons.`,
        },
      ],
    },
    {
      id: "changes",
      title: "Modifications de cette politique",
      blocks: [
        {
          type: "p",
          text: "Nous pouvons mettre à jour cette politique à mesure que le service ou la loi évolue. Nous modifierons la date « Dernière mise à jour » et, pour les changements substantiels, nous vous préviendrons par e-mail ou dans l'application avant leur entrée en vigueur.",
        },
      ],
    },
    {
      id: "contact",
      title: "Nous contacter",
      blocks: [{ type: "contact", kind: "privacy" }],
    },
  ],
};
