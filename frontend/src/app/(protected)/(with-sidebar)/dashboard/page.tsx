'use client';

import { useContext, useEffect, useState } from 'react';
import {
    CircleCheck,
    Clock,
    Download,
    PackageQuestionMark,
    ReceiptText,
    RefreshCw,
    SheetIcon,
    Wallet,
    BarChart3
} from 'lucide-react';
import StatisticCard from '@/components/sales/StatisticCard';

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { AuthContext } from '@/contexts/AuthContext';
import Link from 'next/link';
import { Data, Activity, RecentSale, ProfitChartItem } from '@/types/dashboard';
import PieActiveArc from '@/components/dashboard/CircularGraph';
import EmptyState from '@/components/dashboard/NoProducts';
import Tabs from '@/components/dashboard/Tabs';
import { Range } from '@/components/dashboard/Range';
import { buttons, buttons2, Stats } from '@/data/dashboard';
import { useApiCall } from '@/lib/APICall';
import AccessDenied from '@/components/shared/AccessDenied';
import { BouncingDots } from '@/components/loading-ui/bouncing-dots';
import { AreaChart as AreaChartIcon, LineChart as LineChartIcon } from 'lucide-react';

const chartConfig = {
    revenue: {
        label: 'Revenue',
        color: '#5048e4' // Ensure this is defined in your globals.css or replace with a hex like "#8b5cf6"
    },
    profit: {
        label: 'Profit',
        color: '#10b981' // Replace with a hex like "#10b981" if needed
    }
} satisfies ChartConfig;

const getRelativeTime = (date: string) => {
    const now = new Date();
    const createdAt = new Date(date);

    const diff = Math.floor((now.getTime() - createdAt.getTime()) / 1000);

    if (diff < 60) return 'Just now';

    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes} minutes ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;

    const days = Math.floor(hours / 24);
    return `${days} days ago`;
};

export default function DashboardPage() {
    const [st, setst] = useState('revenue');
    const [d, setD] = useState('week');
    const [chartType, setChartType] = useState<'area' | 'line' | 'bar'>('area');
    const exportCSV = () => {
        if (!data?.profitchart?.length) return;

        const headers = ['Date', 'Revenue', 'Profit'];

        const rows = data.profitchart.map((item: ProfitChartItem) => [item.date, item.revenue, item.profit]);

        const csv = [headers.join(','), ...rows.map((row: (string | number)[]) => row.join(','))].join('\n');

        const blob = new Blob([csv], {
            type: 'text/csv;charset=utf-8;'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'sellerflow-analytics.csv';
        link.click();

        URL.revokeObjectURL(url);
    };
    const d1: Data = {
        value: 'week',
        sales: {
            totalSales: '2050.00'
        },
        lowStock: {
            total: 15,
            array: []
        },
        totalProfit: {
            profit: '1'
        },
        profitchart: [{ date: '2025-10-01', revenue: 1, profit: 1 }],
        totalProducts: 0,
        bestSellingProducts: [],
        salesTransactions: 0,
        expensesOverview: {
            totalExpenses: 0,
            paidExpenses: 0,
            unpaidExpenses: 0,
            expenseCount: 0
        },
        expensesByCategory: []
    };
    const apiCall = useApiCall();
    const [actvity, setActivity] = useState({} as Activity[]);
    const [refresh, setRefresh] = useState(false);
    const [res, setRes] = useState(false);
    const [loading, setLoading] = useState(true);
    const [recentSales, setRecentSales] = useState<RecentSale[]>([]);
    const [salesLoading, setSalesLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function fetchRecentSales() {
            try {
                setSalesLoading(true);

                const response = await apiCall('/api/dashboard/recent-sales?limit=5', {
                    method: 'GET',
                    credentials: 'include'
                });

                if (!response.ok) {
                    const errorText = await response.text();

                    console.error('Recent sales API error:', {
                        status: response.status,
                        statusText: response.statusText,
                        body: errorText
                    });

                    throw new Error(`Failed to fetch recent sales: ${response.status}`);
                }

                const body = await response.text();

                const data: RecentSale[] | null = body.trim() ? JSON.parse(body) : null;

                if (!cancelled) {
                    setRecentSales(data ?? []);
                }

                if (!cancelled) {
                    setRecentSales(data ?? []);
                }
            } catch (error) {
                console.error('Recent sales error:', error);
            } finally {
                if (!cancelled) setSalesLoading(false);
            }
        }

        fetchRecentSales();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        let cancelled = false;
        let timeout: ReturnType<typeof setTimeout>;

        async function getActivity() {
            try {
                const response = await apiCall('/api/recent-activities', {
                    method: 'GET',
                    credentials: 'include'
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch recent activities');
                }

                const body = await response.text();

                const activities: Activity[] | null = body.trim() ? JSON.parse(body) : null;

                if (!cancelled) {
                    setActivity(activities ?? []);
                }
            } catch (error) {
                console.error('Recent activities error:', error);
            } finally {
                if (!cancelled) {
                    timeout = setTimeout(getActivity, 5000);
                }
            }
        }

        getActivity();

        return () => {
            cancelled = true;
            clearTimeout(timeout);
        };
    }, []);

    const [data, setData] = useState(d1);

    const cont = useContext(AuthContext);
    const user = cont?.authUser;
    useEffect(() => {
        if (!user?.id || !user?.organization_id) return;

        let cancelled = false;

        async function getData() {
            try {
                setLoading(true);
                setRes(false);

                const response = await apiCall(`/api/dashboard/stats?stats=${d}&orgId=${user.organization_id}`, {
                    method: 'GET',
                    credentials: 'include'
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch dashboard statistics');
                }

                // Read the response body before checking its value
                const body = await response.text();

                const extracted: Data | null = body ? JSON.parse(body) : null;

                if (cancelled) return;

                if (extracted === null) {
                    setRes(true);
                    return;
                }

                setData(extracted);
            } catch (error) {
                if (!cancelled) {
                    console.error('Dashboard error:', error);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        getData();

        return () => {
            cancelled = true;
        };
    }, [d, user?.id, user?.organization_id]);
    const firstname = user?.FullName?.trim().split(/\s+/)[0] || 'User';
    const realDAta = firstname.charAt(0).toUpperCase() + firstname.slice(1);
    const chartValues = data.profitchart.map((item) => Number(st === 'revenue' ? item.revenue : item.profit));
    const maxValue = Math.max(...chartValues, 0);
    const yAxisMax = maxValue === 0 ? 10 : maxValue * 1.15;
    if (loading) {
        return (
            <div className="flex h-full justify-center items-center max-h-[calc(100vh-140px)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
                <BouncingDots className="w-16 text-indigo-600" />
            </div>
        );
    }
    const lowStockProducts = [
        { id: -1, name: "Product's Name", stock_quantity: 0, minimum_stock: 0 },
        ...data.lowStock.array
    ];
    if (res) {
        return <AccessDenied />;
    }
    return (
        <>
            {/* Header: greeting on the left, the period filter (drives every figure below) on the right */}
            <div className={'page-header '}>
                <div className="page-header-left flex flex-col sm:flex-row sm:justify-between w-full sm:items-center gap-3">
                    <div>
                        <h1>Good evening {realDAta}</h1>
                        <p>Here's what's happening with your business today.</p>
                    </div>
                    <div className="flex items-center font-semibold text-xs gap-3">
                        <Tabs tabs={buttons2} activeTab={d} onChange={setD} className=" " />
                        <button
                            onClick={exportCSV}
                            type="button"
                            className="flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-2 text-sm font-medium text-slate-500 shadow-sm transition-all duration-200 ease-in-out hover:bg-slate-100 hover:text-slate-900 sm:px-3"
                        >
                            <Download size={15} />
                            <span className="hidden sm:inline">Export CSV</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-6">
                {/* KPIs: Revenue leads, the other four share the remaining width evenly */}
                <div className="grid grid-flow-dense grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5 flex-1">
                    {Stats.map((s) => (
                        <StatisticCard
                            key={s.title}
                            title={s.title}
                            value={
                                s.title === 'Revenue'
                                    ? data.sales?.totalSales
                                    : s.title === 'Low Stock'
                                    ? data.lowStock?.total
                                    : s.title === 'Gross Profit'
                                    ? data.totalProfit.profit
                                    : s.title === 'Total Products'
                                    ? data.totalProducts
                                    : s.title === 'Sales Transactions'
                                    ? data.salesTransactions
                                    : ''
                            }
                            currency={s.currency}
                            tone={s.tone}
                            icon={s.icon}
                            stats={s.stats}
                            className={''}
                            trendDirection={s.trendDirection}
                        />
                    ))}
                </div>

                {/* Sales analytics: one panel, two panes */}
                <section className="grid grid-cols-1 rounded-xl border border-slate-200 bg-white shadow-sm lg:grid-cols-5">
                    <div className="p-5 lg:col-span-3">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-base font-semibold tracking-tight">Sales Overview</h2>
                            <div className="flex items-center text-xs font-semibold gap-2">
                                <div className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
                                    {(
                                        [
                                            { type: 'area', icon: AreaChartIcon, label: 'Area' },
                                            { type: 'line', icon: LineChartIcon, label: 'Line' },
                                            { type: 'bar', icon: BarChart3, label: 'Bar' }
                                        ] as const
                                    ).map(({ type, icon: Icon, label }) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setChartType(type)}
                                            className={`
      flex items-center justify-center gap-2 rounded-md px-3 py-2
      text-sm font-medium transition-all duration-200 ease-in-out
      ${
          chartType === type
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
      }
    `}
                                        >
                                            <Icon size={16} strokeWidth={2} />
                                            <span>{label}</span>
                                        </button>
                                    ))}
                                </div>
                                <Tabs tabs={buttons} activeTab={st} onChange={setst} className="w-full" />
                            </div>
                        </div>
                        <div className="mt-5">
                            <ChartContainer config={chartConfig} className="h-[250px] w-full">
                                {chartType === 'area' && (
                                    <AreaChart data={data.profitchart}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <ChartTooltip content={<ChartTooltipContent />} />

                                        <Area
                                            dataKey={st}
                                            type="monotone"
                                            stroke={st === 'revenue' ? '#5048E4' : '#10b981'}
                                            fill={st === 'revenue' ? '#5048E4' : '#10b981'}
                                            fillOpacity={0.2}
                                        />
                                    </AreaChart>
                                )}

                                {chartType === 'line' && (
                                    <LineChart data={data.profitchart}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <ChartTooltip content={<ChartTooltipContent />} />

                                        <Line
                                            dataKey={st}
                                            type="monotone"
                                            stroke={st === 'revenue' ? '#5048E4' : '#10b981'}
                                            strokeWidth={2}
                                        />
                                    </LineChart>
                                )}

                                {chartType === 'bar' && (
                                    <BarChart data={data.profitchart}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <ChartTooltip content={<ChartTooltipContent />} />

                                        <Bar
                                            dataKey={st}
                                            fill={st === 'revenue' ? '#5048E4' : '#10b981'}
                                            radius={[5, 5, 0, 0]}
                                        />
                                    </BarChart>
                                )}
                            </ChartContainer>
                        </div>
                    </div>

                    <div className="flex flex-col border-t border-slate-200 p-5 lg:col-span-2 lg:border-l lg:border-t-0">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-base font-semibold tracking-tight">Best selling products</h2>
                            <Link href="./sales" className="text-xs font-semibold text-[#793deb]">
                                View All
                            </Link>
                        </div>
                        <div className="mt-5 flex-1">
                            {data.bestSellingProducts && data.bestSellingProducts.length > 0 ? (
                                <PieActiveArc datapassed={data.bestSellingProducts} />
                            ) : (
                                <EmptyState
                                    icon={SheetIcon}
                                    title="No sales were found"
                                    description="You haven't sold any products yet."
                                />
                            )}
                        </div>
                    </div>
                </section>

                {/* Recent sales: sits right under the sales analytics it belongs with */}
                <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
                    <div className="flex items-center justify-between gap-3 px-5 py-4">
                        <h2 className="text-base font-semibold tracking-tight text-[var(--foreground)]">
                            Recent Sales
                        </h2>

                        <Link href="/sales" className="text-sm font-medium text-[var(--primary)] hover:underline">
                            View all
                        </Link>
                    </div>
                    {salesLoading ? (
                        <div className="border-t border-[var(--border)] px-5 py-10 text-center text-sm text-[var(--muted-foreground)]">
                            Loading recent sales...
                        </div>
                    ) : recentSales.length === 0 ? (
                        <div className="border-t border-[var(--border)] px-5 py-10 text-center text-sm text-[var(--muted-foreground)]">
                            No sales found yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto border-t border-[var(--border)]">
                            <table className="w-full min-w-[640px] text-sm text-left">
                                <thead>
                                    <tr className="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                                        <th className="py-3 pl-5 pr-4 font-medium">Order</th>
                                        <th className="py-3 pr-4 font-medium">Customer</th>
                                        <th className="py-3 pr-4 font-medium">Date</th>
                                        <th className="py-3 pr-4 font-medium">Payment</th>
                                        <th className="py-3 pr-4 font-medium">Status</th>
                                        <th className="py-3 pl-4 pr-5 text-right font-medium">Total</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentSales.map((sale) => (
                                        <tr
                                            key={sale.id}
                                            className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)]/40 transition-colors"
                                        >
                                            <td className="py-4 pl-5 pr-4 font-medium text-[var(--foreground)] whitespace-nowrap">
                                                {sale.orderNumber}
                                            </td>

                                            <td className="py-4 pr-4 text-[var(--foreground)]">{sale.customerName}</td>

                                            <td className="py-4 pr-4 text-[var(--muted-foreground)] whitespace-nowrap">
                                                {new Date(sale.date).toLocaleDateString()}
                                            </td>

                                            <td className="py-4 pr-4 capitalize text-[var(--muted-foreground)]">
                                                {sale.paymentMethod}
                                            </td>

                                            <td className="py-4 pr-4">
                                                <span
                                                    className={`inline-flex items-center capitalize px-2.5 py-1 rounded-full text-xs font-medium ${
                                                        sale.status === 'paid'
                                                            ? 'bg-green-500/10 text-green-600'
                                                            : sale.status === 'refunded'
                                                            ? 'bg-red-500/10 text-red-600'
                                                            : 'bg-yellow-500/10 text-yellow-600'
                                                    }`}
                                                >
                                                    {sale.status}
                                                </span>
                                            </td>

                                            <td className="py-4 pl-4 pr-5 text-right font-semibold tabular-nums text-[var(--foreground)] whitespace-nowrap">
                                                {sale.total.toLocaleString('en-US', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                })}{' '}
                                                MAD
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Inventory and activity, same 3/5 + 2/5 split as the analytics panel above */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h2 className="text-base font-semibold tracking-tight">Low Stock</h2>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {lowStockProducts.length - 1} products below minimum
                                </p>
                            </div>

                            <Link href="./inventory" className="text-xs font-semibold text-[#793deb]">
                                View All
                            </Link>
                        </div>

                        <div className="mt-4 min-h-[220px] max-h-[300px] overflow-y-auto pr-2">
                            {lowStockProducts.length > 1 ? (
                                <ul className="divide-y divide-slate-200">
                                    {lowStockProducts.map((item) =>
                                        item.id === -1 ? (
                                            <li
                                                key={item.id}
                                                className="flex items-center justify-between pb-2 text-xs font-medium text-muted-foreground"
                                            >
                                                <span>{item.name}</span>
                                                <span>STOCK / MINIMUM</span>
                                            </li>
                                        ) : (
                                            <li key={item.id} className="flex flex-col items-stretch gap-2 py-3">
                                                <div className="flex w-full items-center justify-between gap-3">
                                                    <span className="text-sm">{item.name}</span>
                                                    <span className="text-sm tabular-nums text-muted-foreground">
                                                        {`${item.stock_quantity}/${item.minimum_stock}`}
                                                    </span>
                                                </div>

                                                <div className="w-full">
                                                    <Range stock={item.stock_quantity} maxStock={item.minimum_stock} />
                                                </div>
                                            </li>
                                        )
                                    )}
                                </ul>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center text-center">
                                    <EmptyState
                                        icon={PackageQuestionMark}
                                        title="No products to show."
                                        description="No low stock products at the moment."
                                    />
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-base font-semibold tracking-tight">Recent Activity</h2>
                            <button
                                onClick={() => setRefresh(true)}
                                aria-label="Refresh recent activity"
                                className="cursor-pointer rounded-md p-1 transition ease-out duration-500 hover:bg-[#eee] flex items-center justify-center gap-1 sm:gap-2"
                            >
                                <RefreshCw color="#9063e1" />
                            </button>
                        </div>

                        <div className="mt-4 max-h-[300px] overflow-y-auto pr-2">
                            {actvity && actvity.length > 0 ? (
                                <ul className="divide-y divide-slate-200">
                                    {actvity.slice(0, 4).map((item) => (
                                        <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                                            <span className="text-sm">
                                                {item.user?.FullName === user.FullName
                                                    ? 'You '
                                                    : (item.user?.FullName ?? 'Unknown user') + ' '}
                                                {item.description}
                                            </span>
                                            <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground">
                                                {getRelativeTime(item.created_at)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">No recent activities found.</p>
                            )}
                        </div>

                        <div className="mt-2 flex items-center justify-center border-t border-slate-200 pt-4">
                            <Link href={'/recentActivities'} className="text-sm font-semibold text-[#9063e7]">
                                Show more
                            </Link>
                        </div>
                    </section>
                </div>

                {/* Expenses Overview: summary on the left, category breakdown on the right */}
                <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                        <h2 className="text-base font-semibold tracking-tight text-slate-900">Expenses Overview</h2>

                        <Link href="/expenses" className="text-sm font-medium text-[#5048E4] hover:underline">
                            View all expenses
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-5">
                        {/* Expense statistics */}
                        <div className="flex flex-col gap-3 p-5 xl:col-span-2">
                            {[
                                {
                                    title: 'Total Expenses',
                                    value: data.expensesOverview?.totalExpenses ?? 0,
                                    icon: Wallet,
                                    color: 'text-indigo-600',
                                    bg: 'bg-indigo-50'
                                },
                                {
                                    title: 'Paid Expenses',
                                    value: data.expensesOverview?.paidExpenses ?? 0,
                                    icon: CircleCheck,
                                    color: 'text-green-600',
                                    bg: 'bg-green-50'
                                },
                                {
                                    title: 'Unpaid Expenses',
                                    value: data.expensesOverview?.unpaidExpenses ?? 0,
                                    icon: Clock,
                                    color: 'text-amber-600',
                                    bg: 'bg-amber-50'
                                },
                                {
                                    title: 'Transactions',
                                    value: data.expensesOverview?.expenseCount ?? 0,
                                    icon: ReceiptText,
                                    color: 'text-blue-600',
                                    bg: 'bg-blue-50',
                                    isCount: true
                                }
                            ].map((item, index) => {
                                const Icon = item.icon;

                                const formattedValue = item.isCount
                                    ? item.value.toLocaleString()
                                    : `${Number(item.value).toLocaleString('en-US', {
                                          minimumFractionDigits: 2,
                                          maximumFractionDigits: 2
                                      })} MAD`;

                                // The first figure (total) leads; the rest read as a compact list
                                if (index === 0) {
                                    return (
                                        <div key={item.title} className="rounded-lg border border-slate-200 p-5">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-slate-500">{item.title}</span>
                                                <div className={`rounded-lg p-2 ${item.bg}`}>
                                                    <Icon size={18} className={item.color} />
                                                </div>
                                            </div>

                                            <p className="mt-3 text-2xl font-bold text-slate-900">{formattedValue}</p>
                                        </div>
                                    );
                                }

                                return (
                                    <div
                                        key={item.title}
                                        className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3"
                                    >
                                        <div className={`rounded-lg p-2 ${item.bg}`}>
                                            <Icon size={18} className={item.color} />
                                        </div>
                                        <span className="flex-1 text-sm text-slate-500">{item.title}</span>
                                        <p className="whitespace-nowrap text-sm font-semibold text-slate-900">
                                            {formattedValue}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Category breakdown */}
                        <div className="border-t border-slate-100 p-5 xl:col-span-3 xl:border-l xl:border-t-0">
                            <h3 className="mb-5 font-semibold text-slate-900">Expenses by Category</h3>

                            {data.expensesByCategory?.length > 0 ? (
                                <div className="space-y-5">
                                    {data.expensesByCategory.map((item) => {
                                        const total = Number(data.expensesOverview?.totalExpenses ?? 0);

                                        const amount = Number(item.amount);

                                        const percentage = total > 0 ? (amount / total) * 100 : 0;

                                        return (
                                            <div key={item.categoryName}>
                                                <div className="flex justify-between items-center gap-3 mb-2">
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-800">
                                                            {item.categoryName}
                                                        </p>
                                                        <p className="text-xs text-slate-400">
                                                            {item.count} {item.count === 1 ? 'expense' : 'expenses'}
                                                        </p>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="text-sm font-semibold text-slate-800">
                                                            {amount.toLocaleString('en-US', {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2
                                                            })}{' '}
                                                            MAD
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {percentage.toFixed(1)}%
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                                    <div
                                                        className="h-full rounded-full bg-[#5048E4] transition-all duration-500"
                                                        style={{
                                                            width: `${Math.min(percentage, 100)}%`
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex min-h-[140px] flex-col items-center justify-center text-center">
                                    <ReceiptText size={28} className="mb-2 text-slate-300" />
                                    <p className="text-sm font-medium text-slate-600">No expenses found</p>
                                    <p className="text-xs text-slate-400">
                                        Expenses will appear here when you register them.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
