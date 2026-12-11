'use client';

import { useEffect, useState } from 'react'; // package
import type { InventoryValue, StockCount } from '@/types/accounting'; // local file
import { fetchInventoryValue, fetchStatementYears, fetchStockCounts } from '@/lib/expenseApi'; // local file
import StatementsView from '@/components/accounting/statements/StatementsView'; // local file
import { BouncingDots } from '@/components/loading-ui/bouncing-dots';
import { useTranslation } from "@/i18n/TranslationContext";

export default function StatementsLoader() {
  const { t } = useTranslation();
    const [stockCounts, setStockCounts] = useState<StockCount[]>([]);
    const [inventoryValue, setInventoryValue] = useState<InventoryValue | null>(null);
    const [years, setYears] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        async function loadStatements() {
            try {
                const allCounts = await fetchStockCounts();
                const todayValue = await fetchInventoryValue();
                const allYears = await fetchStatementYears();
                setStockCounts(allCounts);
                setInventoryValue(todayValue);
                setYears(allYears);
            } catch {
                setLoadError(t('acct.couldNotLoadAnnualStatements'));
            } finally {
                setIsLoading(false);
            }
        }
        loadStatements();
    }, []);

    function handleSaved(saved: StockCount) {
        // NEW CONCEPT: spread + sort   a new array with the saved count added, kept in date order.
        const updated = [...stockCounts, saved];
        updated.sort((a, b) => a.countDate.localeCompare(b.countDate));
        setStockCounts(updated);
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
                <BouncingDots className="w-16 text-indigo-600" />
                <p className="mt-4 text-xs font-medium text-slate-400">{t("acct.loadingAnnualStatements")}</p>
            </div>
        );
    }

    if (loadError !== '' || inventoryValue === null) {
        return <p className="text-[13px] text-red-600">{loadError}</p>;
    }

    return (
        <StatementsView
            stockCounts={stockCounts}
            inventoryValue={inventoryValue}
            years={years}
            onStockCountSaved={handleSaved}
        />
    );
}
