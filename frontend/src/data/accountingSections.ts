import type { AccountingSection } from "@/types/accounting";

export const generalSection: AccountingSection = {
  id: "general",
  title: "acct.generalSectionTitle",
  description: "acct.generalSectionDesc",
  href: "/accounting/general",
  image: "/accounting/general.svg",
  imageAlt: "acct.generalSectionAlt",
};

export const costSection: AccountingSection = {
  id: "cost",
  title: "acct.costSectionTitle",
  description: "acct.costSectionDesc",
  href: "/accounting/cost",
  image: "/accounting/cost.svg",
  imageAlt: "acct.costSectionAlt",
};

export const financialSection: AccountingSection = {
  id: "financial",
  title: "acct.financialSectionTitle",
  description: "acct.financialSectionDesc",
  href: "/accounting/financial",
  image: "/accounting/financial.svg",
  imageAlt: "acct.financialSectionAlt",
};

export const statementsSection: AccountingSection = {
  id: "statements",
  title: "acct.statementsSectionTitle",
  description: "acct.statementsSectionDesc",
  href: "/accounting/statements",
  image: "/accounting/statements.svg",
  imageAlt: "acct.statementsSectionAlt",
};

export const accountingSections: AccountingSection[] = [
  generalSection,
  costSection,
  financialSection,
  statementsSection,
];
