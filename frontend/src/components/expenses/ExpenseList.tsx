import type { UIEvent } from 'react';
import type { Expense } from '@/types/expense';
import { getToday } from '@/lib/expenseHelpers';
import { BouncingDots } from '@/components/loading-ui/bouncing-dots';
import MarkAsPaidForm from '@/components/expenses/MarkAsPaidForm';
import DeleteExpenseButton from '@/components/expenses/DeleteExpenseButton';
import EditExpenseButton from '@/components/expenses/EditExpenseButton';
import { useTranslation } from '@/i18n/TranslationContext';

type ExpenseListProps = {
    expenses: Expense[];
    isLoading: boolean;
    loadError: string;
    onPaid: (updated: Expense) => void;
    onDeleted: (id: string) => void;
    onEdit: (expense: Expense) => void;
    isLoadingMore: boolean;
    onReachEnd: () => void;
};

export default function ExpenseList({
    expenses,
    isLoading,
    loadError,
    onPaid,
    onDeleted,
    onEdit,
    isLoadingMore,
    onReachEnd
}: ExpenseListProps) {
    const { t } = useTranslation();
    const currentMonth = getToday().slice(0, 7);

    function handleScroll(e: UIEvent<HTMLDivElement>) {
        const box = e.currentTarget;
        const isNearBottom = box.scrollTop + box.clientHeight >= box.scrollHeight - 80;
        if (isNearBottom) {
            onReachEnd();
        }
    }

    return (
        <div className="rounded-[14px] border border-slate-200 bg-white p-5 shadow-card">
            <h3 className="text-[15px] font-semibold text-slate-900">{t("empExp.expensesEntered")}</h3>
            <p className="mb-4 text-xs text-slate-500">{t("empExp.expensesSubtitle")}</p>

            {isLoading && (
                <div className="flex min-h-[200px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
                    <BouncingDots className="w-16 text-indigo-600" />
                    <p className="mt-4 text-xs font-medium text-slate-400">{t("empExp.loadingExpenses")}</p>
                </div>
            )}

            {loadError !== '' && <p className="text-[13px] text-red-600">{loadError}</p>}

            {!isLoading && loadError === '' && expenses.length === 0 && (
                <p className="text-[13px] text-slate-500">{t("empExp.noExpensesYet")}</p>
            )}

            <div onScroll={handleScroll} className="max-h-[70vh] overflow-y-auto pr-1">
                <ul className="divide-y divide-slate-100">
                    {expenses.map((expense) => (
                        <li key={expense.id} className="space-y-1.5 py-3">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-[13.5px] font-medium text-slate-900">
                                        {expense.categoryName}
                                        {expense.isEquipment && (
                                            <span className="ml-2 rounded bg-sky-50 px-1.5 py-0.5 text-[11px] text-sky-700">
                                                {expense.depreciationRate ? t("empExp.equipmentBadgeRate", { rate: expense.depreciationRate }) : t("empExp.equipmentBadge", { years: expense.usefulLifeYears })}
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {expense.date}
                                        {expense.receiptNumber && ` · n° ${expense.receiptNumber}`}
                                        {expense.note && ` · ${expense.note}`}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[13.5px] font-semibold text-slate-900">
                                        {expense.amountTTC} MAD
                                    </p>
                                    <p
                                        className={
                                            expense.paymentStatus === 'paid'
                                                ? 'text-xs text-emerald-600'
                                                : 'text-xs text-amber-600'
                                        }
                                    >
                                        {expense.paymentStatus === 'paid'
                                            ? t("empExp.paidOn", { date: expense.paidAt || "" })
                                            : t("empExp.toPayBefore", { date: expense.dueDate || "" })}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-start gap-4">
                                {expense.paymentStatus === 'unpaid' && (
                                    <MarkAsPaidForm expense={expense} onPaid={onPaid} />
                                )}
                                {expense.date.slice(0, 7) === currentMonth && (
                                    <>
                                        <EditExpenseButton expense={expense} onEdit={onEdit} />
                                        <DeleteExpenseButton expense={expense} onDeleted={onDeleted} />
                                    </>
                                )}
                                {expense.date.slice(0, 7) !== currentMonth && (
                                    <p className="text-xs text-slate-400">{t("empExp.closedMonthLocked")}</p>
                                )}
                            </div>

                            {expense.chargeType === 'excluded' && (
                                <p className="text-xs text-slate-400">{t("empExp.notCountedInCosts")}</p>
                            )}
                            <div className="flex flex-wrap gap-1.5">
                                {expense.allocations.map((allocation) => (
                                    <span
                                        key={allocation.costCenterId}
                                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600"
                                    >
                                        {t("empExp.allocationFormat", { name: allocation.costCenterName, percent: allocation.percentage, amount: allocation.amount })}
                                    </span>
                                ))}
                            </div>
                        </li>
                    ))}
                </ul>
                {isLoadingMore && <p className="py-3 text-center text-xs text-slate-500">{t("empExp.loadingMore")}</p>}
            </div>
        </div>
    );
}
