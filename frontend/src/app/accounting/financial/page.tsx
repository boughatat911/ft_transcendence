import type { Metadata } from "next";
import { financialSection } from "@/data/accountingSections";
import { sampleExpenses } from "@/data/sampleExpenses";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import { buildCostLines } from "@/lib/costAccounting";
import {
  buildDebts,
  buildMonthlyCashOut,
  buildPayments,
  getSupplierDebts,
} from "@/lib/financialManagement";
import SectionPageHeader from "@/components/accounting/SectionPageHeader";
import FinancialView from "@/components/accounting/financial/FinancialView";

export const metadata: Metadata = {
  title: "Financial management — SellerFlow",
  description: financialSection.description,
};

export const dynamic = "force-dynamic";

export default function FinancialManagementPage() {
  const today = getToday();
  const debts = buildDebts(sampleExpenses, today);
  const payments = buildPayments(sampleExpenses);
  const costLines = buildCostLines(sampleExpenses, today);

  const dates = [...payments.map((payment) => payment.date), ...costLines.map((line) => line.date)];
  const periodOptions = getPeriodOptions(dates);

  return (
    <>
      <SectionPageHeader section={financialSection} />
      <FinancialView
        debts={debts}
        supplierDebts={getSupplierDebts(debts)}
        payments={payments}
        monthlyCashOut={buildMonthlyCashOut(sampleExpenses)}
        costLines={costLines}
        periodOptions={periodOptions}
        defaultPeriod={getDefaultPeriod(periodOptions, today)}
      />
    </>
  );
}
