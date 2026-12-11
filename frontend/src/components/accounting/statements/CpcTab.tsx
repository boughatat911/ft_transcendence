'use client';

import { useEffect, useState } from 'react'; // package
import type { CpcReport } from '@/types/accounting'; // local file
import { fetchCpc } from '@/lib/expenseApi'; // local file
import ReportPanel from '@/components/accounting/ReportPanel'; // local file
import StatementLine from '@/components/accounting/statements/StatementLine'; // local file
import StatementNote from '@/components/accounting/statements/StatementNote'; // local file
import { useTranslation } from "@/i18n/TranslationContext";

type CpcTabProps = {
    year: number;
};

export default function CpcTab({ year }: CpcTabProps) {
  const { t } = useTranslation();
    const [report, setReport] = useState<CpcReport | null>(null);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        async function loadCpc() {
            try {
                const cpc = await fetchCpc(year);
                setReport(cpc);
            } catch {
                setLoadError(t('acct.couldNotLoadCpc'));
            }
        }
        loadCpc();
    }, [year]);

    if (loadError !== '') {
        return <p className="text-[13px] text-red-600">{loadError}</p>;
    }

    if (report === null) {
        return <p className="text-[13px] text-slate-500">{t("acct.loadingCpc")}</p>;
    }

    const resultLabel = report.netResult >= 0 ? 'Net result: profit' : 'Net result: loss';

    return (
        <div className="flex flex-col gap-4">
            <StatementNote isProvisional={report.isProvisional} note={report.stockNote} />

            <ReportPanel
                title={`CPC ${report.year}   Compte de Produits et Charges`}
                description="Income minus expenses of the year (amounts in MAD, VAT excluded)."
            >
                <p className="px-5 pt-4 text-xs font-semibold uppercase text-slate-500">{t("acct.operatingIncome")}</p>
                {report.operatingIncome.map((line) => (
                    <StatementLine key={line.code} label={line.label} amount={line.amount} isTotal={false} />
                ))}
                <StatementLine label="Total operating income" amount={report.operatingIncomeTotal} isTotal={true} />

                <p className="px-5 pt-4 text-xs font-semibold uppercase text-slate-500">{t("acct.operatingExpenses")}</p>
                {report.operatingExpenses.map((line) => (
                    <StatementLine key={line.code} label={line.label} amount={line.amount} isTotal={false} />
                ))}
                <StatementLine label="Total operating expenses" amount={report.operatingExpensesTotal} isTotal={true} />

                <StatementLine label="III. Operating result (I − II)" amount={report.operatingResult} isTotal={true} />
                <StatementLine label="IV. Financial result" amount={report.financialResult} isTotal={false} />
                <StatementLine label="V. Non-current result" amount={report.nonCurrentResult} isTotal={false} />

                <div className="rounded-b-[14px] bg-slate-50">
                    <StatementLine label={`${resultLabel} (before tax)`} amount={report.netResult} isTotal={true} />
                </div>
            </ReportPanel>
        </div>
    );
}
