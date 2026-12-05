import type { AccountingSection } from "@/types/accounting";

export const generalSection: AccountingSection = {
  id: "general",
  title: "General accounting",
  description: "Your charges by account, the accounting entries, VAT and equipment.",
  href: "/accounting/general",
  image: "/accounting/general.svg",
  imageAlt: "A chart of accounts with its 7 classes, a calculator and a pen",
};

export const costSection: AccountingSection = {
  id: "cost",
  title: "Cost accounting",
  description: "How much each activity of your shop really costs.",
  href: "/accounting/cost",
  image: "/accounting/cost.svg",
  imageAlt: "A donut chart showing a cost split between store, online sales and delivery",
};

export const financialSection: AccountingSection = {
  id: "financial",
  title: "Financial management",
  description: "What you owe, when to pay it, and how your costs behave.",
  href: "/accounting/financial",
  image: "/accounting/financial.svg",
  imageAlt: "A cash flow chart, a calendar with a due date and a stack of coins",
};

export const statementsSection: AccountingSection = {
  id: "statements",
  title: "Annual statements",
  description: "Stock counts, then the official CPC and Bilan of each year.",
  href: "/accounting/statements",
  image: "/accounting/statements.svg",
  imageAlt: "A balance sheet with two equal columns and a box of counted goods",
};

export const accountingSections: AccountingSection[] = [
  generalSection,
  costSection,
  financialSection,
  statementsSection,
];
