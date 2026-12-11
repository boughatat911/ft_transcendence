'use client';

import { useEffect, useState } from 'react';
import type { Expense } from '@/types/expense';
import { getToday } from '@/lib/expenseHelpers';
import { ACCESS_DENIED, EXPENSES_PAGE_SIZE, fetchExpensePage } from '@/lib/expenseApi';
import ExpenseForm from '@/components/expenses/ExpenseForm';
import ExpenseList from '@/components/expenses/ExpenseList';
import ExpenseFilters from '@/components/expenses/ExpenseFilters';
import AccessDenied from '@/components/shared/AccessDenied';
import { useTranslation } from '@/i18n/TranslationContext';

export default function ExpenseManager() {
    const { t } = useTranslation();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [isDenied, setIsDenied] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [month, setMonth] = useState(getToday().slice(0, 7));
    const [unpaidOnly, setUnpaidOnly] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    useEffect(() => {
        async function loadFirstPage() {
            setIsLoading(true);
            setLoadError('');
            try {
                const firstPage = await fetchExpensePage(month, unpaidOnly, 1);
                setExpenses(firstPage);
                setPage(1);
                setHasMore(firstPage.length === EXPENSES_PAGE_SIZE);
            } catch (error) {
                if (error instanceof Error && error.message === ACCESS_DENIED) {
                    setIsDenied(true);
                } else {
                    setLoadError(t("misc.couldNotLoadExpenses"));
                }
            } finally {
                setIsLoading(false);
            }
        }

        loadFirstPage();
    }, [month, unpaidOnly]);

    async function handleLoadMore() {
        if (!hasMore || isLoadingMore) {
            return;
        }
        setIsLoadingMore(true);
        try {
            const nextPage = await fetchExpensePage(month, unpaidOnly, page + 1);
            setExpenses([...expenses, ...nextPage]);
            setPage(page + 1);
            setHasMore(nextPage.length === EXPENSES_PAGE_SIZE);
        } catch {
            setLoadError(t("misc.couldNotLoadMoreExpenses"));
        } finally {
            setIsLoadingMore(false);
        }
    }

    function handleMonthChange(newMonth: string) {
        setMonth(newMonth);
    }

    function handleUnpaidOnlyChange(newUnpaidOnly: boolean) {
        setUnpaidOnly(newUnpaidOnly);
    }

    function isShownInList(expense: Expense) {
        const sameMonth = month === '' || expense.date.slice(0, 7) === month;
        const matchesStatus = !unpaidOnly || expense.paymentStatus === 'unpaid';
        return sameMonth && matchesStatus;
    }

    function handleSave(savedExpense: Expense) {
        if (editingExpense !== null) {
            const others = expenses.filter((expense) => expense.id !== savedExpense.id);
            if (isShownInList(savedExpense)) {
                setExpenses(expenses.map((expense) => (expense.id === savedExpense.id ? savedExpense : expense)));
            } else {
                setExpenses(others);
            }
            setEditingExpense(null);
            return;
        }
        if (isShownInList(savedExpense)) {
            setExpenses([savedExpense, ...expenses]);
        }
    }

    function handleEdit(expense: Expense) {
        setEditingExpense(expense);
    }

    function handleCancelEdit() {
        setEditingExpense(null);
    }

    function handleDeleted(id: string) {
        if (editingExpense !== null && editingExpense.id === id) {
            setEditingExpense(null);
        }
        setExpenses(expenses.filter((expense) => expense.id !== id));
    }

    function handlePaid(updated: Expense) {
        if (isShownInList(updated)) {
            setExpenses(expenses.map((expense) => (expense.id === updated.id ? updated : expense)));
        } else {
            setExpenses(expenses.filter((expense) => expense.id !== updated.id));
        }
    }

    const pageHeader = (
        <div className="page-header">
            <div className="page-header-left">
                <h1>{t("empExp.pageExpensesTitle")}</h1>
                <p>{t("empExp.pageExpensesSubtitle")}</p>
            </div>
        </div>
    );

    if (isDenied) {
        return (
            <>
                {pageHeader}
                <AccessDenied message={t("empExp.noPermissionExpenses")} />
            </>
        );
    }

    return (
        <>
            {pageHeader}
            <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
            <ExpenseForm
                key={editingExpense === null ? 'new' : editingExpense.id}
                editingExpense={editingExpense}
                onSave={handleSave}
                onCancelEdit={handleCancelEdit}
            />
            <div className="space-y-3">
                <ExpenseFilters
                    month={month}
                    unpaidOnly={unpaidOnly}
                    onMonthChange={handleMonthChange}
                    onUnpaidOnlyChange={handleUnpaidOnlyChange}
                />
                <ExpenseList
                    expenses={expenses}
                    isLoading={isLoading}
                    loadError={loadError}
                    onPaid={handlePaid}
                    onDeleted={handleDeleted}
                    onEdit={handleEdit}
                    isLoadingMore={isLoadingMore}
                    onReachEnd={handleLoadMore}
                />
            </div>
            </div>
        </>
    );
}
