"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import { useState } from "react";
import type {
  CashPayment,
  CostLine,
  Debt,
  MonthlyCashOut,
  Receipt,
  SelectOption,
  SupplierDebt,
} from "@/types/accounting";
import { isInPeriod } from "@/lib/generalAccounting";
import { sumCostLines } from "@/lib/costAccounting";
import {
  getPaymentMethodTotals,
  groupCostsByAccount,
  sumDebts,
  sumPayments,
} from "@/lib/financialManagement";
import TabBar from "@/components/accounting/TabBar";
import PeriodSelect from "@/components/accounting/PeriodSelect";
import FinancialOverviewTab from "@/components/accounting/financial/FinancialOverviewTab";
import DebtsTab from "@/components/accounting/financial/DebtsTab";
import CashOutTab from "@/components/accounting/financial/CashOutTab";
import MoneyInTab from "@/components/accounting/financial/MoneyInTab";
import CostStructureTab from "@/components/accounting/financial/CostStructureTab";

type FinancialViewProps = {
  debts: Debt[];
  supplierDebts: SupplierDebt[];
  payments: CashPayment[];
  receipts: Receipt[];
  customersOwe: number;
  monthlyCashOut: MonthlyCashOut[];
  costLines: CostLine[];
  periodOptions: SelectOption[];
  defaultPeriod: string;
};

export default function FinancialView({
  debts,
  supplierDebts,
  payments,
  receipts,
  customersOwe,
  monthlyCashOut,
  costLines,
  periodOptions,
  defaultPeriod,
}: FinancialViewProps) {
  const { t } = useTranslation();
  const tabs: SelectOption[] = [
    { value: 'overview', label: t('accounting.overview') },
    { value: 'money-in', label: t('acct.moneyIn') },
    { value: 'debts', label: t('acct.supplierDebts') },
    { value: 'cash-out', label: t('acct.moneyOut') },
    { value: 'structure', label: t('acct.costStructure') },
  ];
  const [activeTab, setActiveTab] = useState("overview");
  const [period, setPeriod] = useState(defaultPeriod);

  function handleTabSelect(value: string) {
    setActiveTab(value);
  }

  function handlePeriodChange(value: string) {
    setPeriod(value);
  }

  const overdueDebts = debts.filter((debt) => debt.status === "overdue");
  const dueSoonDebts = debts.filter((debt) => debt.status !== "overdue" && debt.daysLeft <= 30);

  const periodPayments = payments.filter((payment) => isInPeriod(payment.date, period));
  const periodLines = costLines.filter((line) => isInPeriod(line.date, period));
  const paidOut = sumPayments(periodPayments);
  const periodReceipts = receipts.filter((receipt) => isInPeriod(receipt.date, period));
  const moneyIn = sumPayments(periodReceipts);
  const fixedCosts = sumCostLines(periodLines.filter((line) => line.behavior === "fixed"));
  const variableCosts = sumCostLines(periodLines.filter((line) => line.behavior === "variable"));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabBar tabs={tabs} activeTab={activeTab} onSelect={handleTabSelect} />
        {activeTab !== "debts" && (
          <PeriodSelect options={periodOptions} value={period} onChange={handlePeriodChange} />
        )}
      </div>

      {activeTab === "overview" && (
        <FinancialOverviewTab
          overdueTotal={sumDebts(overdueDebts)}
          dueSoonTotal={sumDebts(dueSoonDebts)}
          moneyIn={moneyIn}
          paidOut={paidOut}
          fixedCosts={fixedCosts}
          upcomingDebts={debts.slice(0, 5)}
        />
      )}
      {activeTab === "money-in" && (
        <MoneyInTab receipts={periodReceipts} moneyIn={moneyIn} customersOwe={customersOwe} />
      )}
      {activeTab === "debts" && <DebtsTab debts={debts} supplierDebts={supplierDebts} />}
      {activeTab === "cash-out" && (
        <CashOutTab
          methodTotals={getPaymentMethodTotals(periodPayments)}
          paidOut={paidOut}
          monthlyCashOut={monthlyCashOut}
        />
      )}
      {activeTab === "structure" && (
        <CostStructureTab
          fixedGroups={groupCostsByAccount(periodLines, "fixed")}
          variableGroups={groupCostsByAccount(periodLines, "variable")}
          fixedCosts={fixedCosts}
          variableCosts={variableCosts}
          period={period}
        />
      )}
    </div>
  );
}
