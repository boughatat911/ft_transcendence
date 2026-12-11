'use client';

import { useEffect, useState } from 'react'; // package
import type { ReactNode } from 'react'; // package
import Link from 'next/link'; // package
import type { OpeningBalance } from '@/types/accounting'; // local file
import { ACCESS_DENIED, fetchOpeningBalance } from '@/lib/expenseApi'; // local file
import { formatMoney } from '@/lib/format'; // local file
import OpeningBalanceForm from '@/components/accounting/OpeningBalanceForm'; // local file
import { BouncingDots } from '@/components/loading-ui/bouncing-dots'; // local file
import AccessDenied from '@/components/shared/AccessDenied'; // local file

type OpeningBalanceGateProps = {
    isHomePage: boolean;
    children: ReactNode;
};

// Shows the accounting only after the starting balances are set.
// Home page: the form first. Section pages: a link back to the home page.
export default function OpeningBalanceGate({ isHomePage, children }: OpeningBalanceGateProps) {
    const [openingBalance, setOpeningBalance] = useState<OpeningBalance | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [isDenied, setIsDenied] = useState(false);

    useEffect(() => {
        async function loadOpeningBalance() {
            try {
                const saved = await fetchOpeningBalance();
                setOpeningBalance(saved);
            } catch (error) {
                // NEW CONCEPT: instanceof   checks that what was thrown is a real Error, so we can read its message.
                if (error instanceof Error && error.message === ACCESS_DENIED) {
                    setIsDenied(true);
                } else {
                    setLoadError('Could not load your starting balances.');
                }
            } finally {
                setIsLoading(false);
            }
        }
        loadOpeningBalance();
    }, []);

    function handleSaved(saved: OpeningBalance) {
        setOpeningBalance(saved);
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
                <BouncingDots className="w-16 text-indigo-600" />
                <p className="mt-4 text-xs font-medium text-slate-400">Loading your accounting...</p>
            </div>
        );
    }

    if (isDenied) {
        return <AccessDenied message="You don't have permission to view Accounting." />;
    }

    if (loadError !== '') {
        return <p className="text-[13px] text-red-600">{loadError}</p>;
    }

    if (openingBalance === null) {
        if (isHomePage) {
            return (
                <>
                    <div className="page-header">
                        <div className="page-header-left">
                            <h1>Accounting</h1>
                        </div>
                    </div>
                    <p className="mb-4 text-[0.84rem] text-slate-500">
                        Set your starting balances to open your accounting sections.
                    </p>
                    <div className="flex justify-center items-center">
                        <OpeningBalanceForm onSaved={handleSaved} />
                    </div>
                </>
            );
        }
        return (
            <p className="text-[13px] text-slate-600">
                Set your starting balances first.{' '}
                <Link href="/accounting" className="font-medium text-indigo-600 hover:underline">
                    Go to Accounting →
                </Link>
            </p>
        );
    }

    const legalFormLabel = openingBalance.legalForm === 'company' ? 'Company' : 'Sole owner';

    return (
        <>
            {isHomePage && (
                <div className="page-header">
                    <div className="page-header-left">
                        <h1>Accounting</h1>
                    </div>
                </div>
            )}
            {isHomePage && <p className="mb-4 text-[0.84rem] text-slate-500">Choose a section to open.</p>}
            {children}
            {isHomePage && (
                <p className="mt-6 rounded-lg border border-slate-200 bg-white px-4 py-3 text-[13px] text-slate-600">
                    Starting balances on {openingBalance.startDate} · {legalFormLabel} · Cash{' '}
                    {formatMoney(openingBalance.cashAmount)} · Bank {formatMoney(openingBalance.bankAmount)}
                </p>
            )}
        </>
    );
}
