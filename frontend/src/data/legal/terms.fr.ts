import type { LegalDocument } from "@/types/legal";
import { companyByLocale, mail } from "@/data/legal/company";

const company = companyByLocale.fr;

export const termsFr: LegalDocument = {
  title: "Conditions d'utilisation",
  description:
    "Les règles d'utilisation de SellerFlow, y compris les comptes, la facturation, vos données, les chiffres financiers et l'assistant IA.",
  intro: `Ces conditions constituent un accord entre vous et ${company.legalName} (« nous ») pour votre utilisation de ${company.productName}. Veuillez les lire avec notre [Politique de confidentialité](/privacy).`,
  effectiveDate: company.effectiveDate,
  lastUpdated: company.lastUpdated,
  highlights: [
    "Vos données d'entreprise vous appartiennent. Nous les utilisons uniquement pour exploiter le service pour vous.",
    "Le propriétaire du compte est responsable des membres de l'équipe qu'il invite.",
    "SellerFlow est un outil de gestion, pas un conseil comptable, fiscal ou juridique.",
    "L'assistant IA explique les chiffres calculés par notre backend. Vérifiez vous-même les décisions importantes.",
  ],
  sections: [
    {
      id: "agreement",
      title: "Accord sur ces conditions",
      blocks: [
        {
          type: "p",
          text: `En créant un compte ou en utilisant ${company.productName}, vous acceptez ces conditions. Si vous l'utilisez au nom d'une entreprise, vous confirmez avoir le pouvoir de l'engager. Si vous n'êtes pas d'accord, veuillez ne pas utiliser le service.`,
        },
        {
          type: "p",
          text: `Vous devez avoir au moins ${company.minimumAge} ans et être légalement capable de conclure un contrat.`,
        },
      ],
    },
    {
      id: "the-service",
      title: "Le service",
      blocks: [
        {
          type: "p",
          text: `${company.productName} est une plateforme web qui aide les vendeurs et les petites entreprises à gérer :`,
        },
        {
          type: "ul",
          items: [
            "Sessions de caisse, ventes, remises et remboursements.",
            "Stock, niveaux de stock et mouvements de stock.",
            "Achats, fournisseurs et dépenses.",
            "Employés, rôles et permissions.",
            "Tableaux de bord analytiques et assistant IA.",
          ],
        },
        {
          type: "p",
          text: "Nous pouvons ajouter, modifier ou retirer des fonctionnalités au fil du temps. Certaines fonctionnalités peuvent dépendre de votre offre.",
        },
      ],
    },
    {
      id: "accounts",
      title: "Comptes et accès de l'équipe",
      blocks: [
        {
          type: "ul",
          items: [
            "Fournissez-nous des informations exactes et tenez-les à jour.",
            "Gardez vos identifiants confidentiels et prévenez-nous rapidement si vous soupçonnez un accès non autorisé.",
            "Chaque connexion appartient à une personne. Ne partagez pas les comptes.",
            "Le propriétaire du compte est responsable de tout ce qui est fait sous le compte d'entreprise, y compris les actions des employés invités, et du choix de leurs rôles et permissions.",
            "Retirez l'accès aux personnes qui quittent votre entreprise.",
          ],
        },
      ],
    },
    {
      id: "plans-and-billing",
      title: "Offres, frais et facturation",
      blocks: [
        {
          type: "p",
          text: "SellerFlow est actuellement offert gratuitement pendant sa période d'accès anticipé. Des offres payantes peuvent être introduites à l'avenir, et les utilisateurs existants en seront informés au moins 30 jours avant tout changement.",
        },
        {
          type: "ul",
          items: [
            "Les frais, le cas échéant, sont facturés en MAD (dirham marocain) et excluent les taxes applicables sauf indication contraire.",
            "Les offres payantes se renouvellent automatiquement jusqu'à résiliation. Résiliez avant la date de renouvellement pour éviter le prochain prélèvement.",
            `Nous vous préviendrons ${company.billingNoticePeriod} avant de modifier les prix.`,
            "Pendant la période d'accès anticipé gratuit, aucun frais n'est facturé. Les conditions de remboursement seront publiées avec les futures offres payantes.",
          ],
        },
      ],
    },
    {
      id: "your-data",
      title: "Vos données",
      blocks: [
        {
          type: "p",
          text: `Les données d'entreprise que vous saisissez dans ${company.productName} vous appartiennent. Vous nous accordez une licence limitée pour les héberger, les traiter et les afficher dans le seul but de fournir et de sécuriser le service pour vous. Nous n'en revendiquons pas la propriété.`,
        },
        {
          type: "ul",
          items: [
            "Vous êtes responsable de l'exactitude et de la licéité des données que vous saisissez, y compris le droit d'enregistrer des informations sur des clients, fournisseurs et employés.",
            "Vous pouvez exporter vos données avec les outils de l'application. Après la fin de votre compte, vous pouvez nous demander un export pendant une durée limitée (voir [Résiliation](#termination)).",
            "La manière dont nous traitons les données personnelles est décrite dans notre [Politique de confidentialité](/privacy).",
          ],
        },
      ],
    },
    {
      id: "acceptable-use",
      title: "Utilisation acceptable",
      blocks: [
        { type: "p", text: "Vous vous engagez à ne pas :" },
        {
          type: "ul",
          items: [
            "Utiliser le service à des fins illicites, frauduleuses ou trompeuses.",
            "Téléverser des logiciels malveillants ou tenter de perturber, sonder ou contourner la sécurité du service.",
            "Faire de la rétro-ingénierie, de l'extraction ou de la copie du service, sauf lorsque la loi l'autorise.",
            "Saisir des données personnelles sur des personnes que vous n'avez pas le droit d'enregistrer.",
            "Utiliser l'assistant IA pour tenter d'accéder à des données qui ne sont pas les vôtres ou pour contourner nos protections.",
            "Revendre ou sous-licencier le service sans notre autorisation écrite.",
          ],
        },
      ],
    },
    {
      id: "business-records",
      title: "Chiffres financiers et documents d'entreprise",
      blocks: [
        {
          type: "p",
          text: "SellerFlow calcule des chiffres tels que le revenu, le coût des produits, le profit, la marge bénéficiaire, la valeur du stock et le solde de caisse à partir des données saisies par vous et votre équipe. Leur exactitude dépend de ces données, par exemple des prix d'achat corrects, des remboursements enregistrés et des dépenses complètes. Le « profit estimé » est une estimation.",
        },
        {
          type: "note",
          text: `${company.productName} est un outil de gestion. Il ne constitue pas un conseil comptable, fiscal ou juridique. Vous restez responsable de votre comptabilité, facturation, déclarations fiscales, rapprochement de caisse et obligations de conservation de documents au titre du droit marocain et de toute autre loi qui vous est applicable.`,
        },
      ],
    },
    {
      id: "ai-assistant",
      title: "Assistant IA",
      blocks: [
        {
          type: "p",
          text: "L'assistant IA répond aux questions sur votre entreprise. Les chiffres sont calculés par notre backend à partir de vos données. L'IA les explique ensuite et peut proposer des suggestions.",
        },
        {
          type: "ul",
          items: [
            "Les résultats de l'IA peuvent être incomplets, mal interpréter votre question ou suggérer des actions inadaptées à votre situation. Vérifiez-les avant de vous y fier.",
            "Les suggestions sont fournies à titre informatif uniquement. Nous ne garantissons aucun résultat commercial.",
            "Vos questions et les résultats calculés sont traités par un fournisseur d'IA tiers comme décrit dans notre [Politique de confidentialité](/privacy#ai-assistant).",
            "Ne saisissez pas de mots de passe, numéros de carte ou autres informations personnelles sensibles dans le chat.",
            "Nous pouvons limiter l'utilisation de l'IA pour garder le service équitable et sûr.",
          ],
        },
      ],
    },
    {
      id: "availability",
      title: "Disponibilité et assistance",
      blocks: [
        {
          type: "p",
          text: `Nous nous efforçons de garder ${company.productName} disponible, mais nous ne promettons pas un service ininterrompu ou sans erreur. Nous pouvons effectuer une maintenance ou des modifications affectant temporairement l'accès. Nous recommandons d'exporter régulièrement les données importantes. L'assistance est disponible à ${mail(company.supportEmail)}. Nous visons à répondre aux demandes d'assistance sous 48 heures les jours ouvrables (lundi–vendredi, 9 h 00–18 h 00 GMT+1).`,
        },
      ],
    },
    {
      id: "intellectual-property",
      title: "Propriété intellectuelle",
      blocks: [
        {
          type: "p",
          text: `${company.productName}, y compris son logiciel, son design et ses marques, nous appartient ou appartient à nos concédants. Tant que vous avez un compte, nous vous accordons une licence limitée, non exclusive, non transférable et révocable pour l'utiliser selon ces conditions. Si vous nous envoyez des commentaires, nous pouvons les utiliser sans obligation envers vous.`,
        },
      ],
    },
    {
      id: "third-parties",
      title: "Services tiers",
      blocks: [
        {
          type: "p",
          text: "Le service peut renvoyer vers des services tiers ou s'appuyer sur eux, tels que des processeurs de paiement et des fournisseurs d'e-mail. Leurs propres conditions s'appliquent, et nous ne sommes pas responsables de leurs actions.",
        },
      ],
    },
    {
      id: "termination",
      title: "Résiliation",
      blocks: [
        {
          type: "p",
          text: "Vous pouvez cesser d'utiliser SellerFlow et fermer votre compte à tout moment. Nous pouvons suspendre ou mettre fin à votre accès si vous enfreignez ces conditions, ne payez pas, créez un risque de sécurité, ou si la loi l'exige. Nous vous préviendrons lorsque cela est raisonnablement possible.",
        },
        {
          type: "p",
          text: `Après résiliation, votre accès prend fin. Vous pouvez demander un export de vos données dans un délai de ${company.retentionPeriod}, après quoi nous les supprimerons ou les anonymiserons comme décrit dans notre [Politique de confidentialité](/privacy#retention). Les dispositions qui devraient survivre à la résiliation, telles que celles sur la propriété intellectuelle, la responsabilité et le droit applicable, continueront de s'appliquer.`,
        },
      ],
    },
    {
      id: "warranties",
      title: "Exclusion de garanties",
      blocks: [
        {
          type: "p",
          text: `Dans toute la mesure permise par la loi, ${company.productName} est fourni « tel quel » et « selon disponibilité », sans garantie d'aucune sorte, expresse ou implicite, y compris l'adéquation à un usage particulier et l'absence de contrefaçon.`,
        },
      ],
    },
    {
      id: "liability",
      title: "Limitation de responsabilité",
      blocks: [
        {
          type: "p",
          text: "Dans toute la mesure permise par la loi, nous ne sommes pas responsables des pertes indirectes ou consécutives, y compris les profits perdus, revenus perdus, données perdues ou interruptions d'activité. Notre responsabilité totale pour toute réclamation liée au service est limitée aux frais que vous nous avez payés dans les 12 mois précédant la naissance de la réclamation.",
        },
        {
          type: "p",
          text: "Rien dans ces conditions n'exclut ou ne limite la responsabilité qui ne peut être exclue ou limitée par la loi, telle que la responsabilité pour fraude ou faute intentionnelle.",
        },
      ],
    },
    {
      id: "indemnity",
      title: "Indemnisation",
      blocks: [
        {
          type: "p",
          text: "Vous acceptez de nous indemniser pour les réclamations, pertes et coûts résultant des données que vous saisissez, de votre violation de ces conditions, ou de votre violation de toute loi ou droit de tiers via votre utilisation du service.",
        },
      ],
    },
    {
      id: "governing-law",
      title: "Droit applicable et litiges",
      blocks: [
        {
          type: "p",
          text: `Ces conditions sont régies par les lois du Royaume du Maroc. Nous vous encourageons à nous contacter d'abord pour tenter de résoudre tout problème à l'amiable. Si ce n'est pas possible, les tribunaux de ${company.jurisdiction} sont compétents, sans affecter les droits impératifs que vous tenez de la loi de votre lieu de résidence.`,
        },
      ],
    },
    {
      id: "changes",
      title: "Modifications de ces conditions",
      blocks: [
        {
          type: "p",
          text: "Nous pouvons mettre à jour ces conditions. Nous modifierons la date « Dernière mise à jour » et, pour les changements substantiels, nous vous préviendrons par e-mail ou dans l'application avant leur entrée en vigueur. Si vous continuez à utiliser le service après l'entrée en vigueur des modifications, vous les acceptez. Si vous n'êtes pas d'accord, vous pouvez fermer votre compte.",
        },
      ],
    },
    {
      id: "general",
      title: "Dispositions générales",
      blocks: [
        {
          type: "ul",
          items: [
            "Ces conditions et notre Politique de confidentialité constituent l'intégralité de l'accord entre vous et nous concernant le service.",
            "Si une disposition est jugée inapplicable, le reste demeure en vigueur.",
            "Notre défaut d'appliquer un droit ne vaut pas renonciation à celui-ci.",
            "Vous ne pouvez pas transférer vos droits au titre de ces conditions sans notre consentement. Nous pouvons transférer les nôtres dans le cadre d'un transfert d'entreprise.",
            `Ces conditions peuvent être traduites pour votre commodité. En cas de divergence entre les traductions, la version ${company.controllingLanguage} prévaut.`,
          ],
        },
      ],
    },
    {
      id: "contact",
      title: "Nous contacter",
      blocks: [{ type: "contact", kind: "support" }],
    },
  ],
};
