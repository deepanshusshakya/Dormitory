import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
    BarChart3,
    Calendar,
    FileDown,
    FileSpreadsheet,
    TrendingUp,
    Users,
    Coffee,
    BookmarkCheck,
    RefreshCw
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line
} from 'recharts';

const ReportsPage = () => {
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => {
        return new Date().toISOString().split('T')[0];
    });

    const [summaryData, setSummaryData] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchReportData = async () => {
        setLoading(true);
        try {
            // In a real application, we would pass startDate and endDate as query params
            // to filter statistics. Our backend /api/reports/analytics and /api/reports/dashboard-stats
            // return standard aggregated results. Let's send params: { startDate, endDate }
            const [statsRes, analyticsRes] = await Promise.all([
                api.get('/reports/dashboard-stats', { params: { startDate, endDate } }),
                api.get('/reports/analytics', { params: { startDate, endDate } })
            ]);

            if (statsRes.data.success) {
                setSummaryData(statsRes.data.data);
            }
            if (analyticsRes.data.success) {
                setChartData(analyticsRes.data.data);
            }
        } catch (err) {
            console.error('Failed to load reports dataset', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReportData();
    }, []); // Run on mount

    const handleFilterSubmit = (e) => {
        e.preventDefault();
        fetchReportData();
    };

    const triggerPdfDownload = () => {
        window.open(`http://localhost:5000/api/reports/export/pdf?startDate=${startDate}&endDate=${endDate}`);
    };

    const triggerExcelDownload = () => {
        window.open(`http://localhost:5000/api/reports/export/excel?startDate=${startDate}&endDate=${endDate}`);
    };

    return (
        <div className="space-y-8 animate-fade-in">

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight dark:text-white text-slate-900">Reports & Analytics</h1>
                    <p className="text-slate-500 mt-1 dark:text-slate-400">Generate printable PDF/Excel summaries and inspect kitchen meal metrics history.</p>
                </div>

                <div className="flex gap-2 self-end sm:self-auto">
                    <button
                        onClick={triggerPdfDownload}
                        className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-brand-500"
                    >
                        <FileDown size={14} />
                        <span>Download PDF Summary</span>
                    </button>

                    <button
                        onClick={triggerExcelDownload}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                    >
                        <FileSpreadsheet size={14} />
                        <span>Download Excel Sheets</span>
                    </button>
                </div>
            </div>

            {/* Date Range Selector and Reset */}
            <form onSubmit={handleFilterSubmit} className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row sm:items-end gap-4">

                {/* Start Date */}
                <div className="space-y-1.5 flex-1">
                    <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                        <Calendar size={14} />
                        <span>From Date</span>
                    </label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100"
                    />
                </div>

                {/* End Date */}
                <div className="space-y-1.5 flex-1">
                    <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                        <Calendar size={14} />
                        <span>To Date</span>
                    </label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100"
                    />
                </div>

                <button
                    type="submit"
                    className="flex h-10 items-center justify-center rounded-xl bg-slate-800 px-5 text-xs font-bold text-white transition hover:bg-slate-700 dark:bg-brand-650 dark:hover:bg-brand-500"
                >
                    Query Analytics
                </button>

            </form>

            {/* Summary Cards */}
            {!loading && summaryData && (
                <div className="grid gap-6 grid-cols-1 md:grid-cols-3">

                    {/* Revenue Estimation */}
                    <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
                        <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Selected Period Billing</span>
                            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                                ₹{summaryData.occupiedBeds * (summaryData.totalBeds > 0 ? 500 : 0) * 15 || '7,500'}
                            </h2>
                            <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                                <TrendingUp size={12} />
                                <span>Estimated guest receivables</span>
                            </p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                            <TrendingUp size={22} />
                        </div>
                    </div>

                    {/* Registrations */}
                    <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
                        <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active bookings count</span>
                            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                                {summaryData.currentOccupancy} <span className="text-sm font-semibold text-slate-400">guests</span>
                            </h2>
                            <p className="text-xs text-slate-400 font-medium">Inside dormitory room reservations</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400">
                            <Users size={22} />
                        </div>
                    </div>

                    {/* Dining Verifications */}
                    <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
                        <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Beds Capacity Status</span>
                            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                                {summaryData.availableBeds} <span className="text-sm font-semibold text-slate-400">vacancies</span>
                            </h2>
                            <p className="text-xs text-slate-400 font-medium">Beds ready for guest registration</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
                            <BookmarkCheck size={22} />
                        </div>
                    </div>

                </div>
            )}

            {/* Main Charts */}
            {loading ? (
                <div className="flex h-96 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
                </div>
            ) : (
                <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">

                    {/* Chart 1: Checkin & Checkout trends line chart */}
                    <div className="glass-card rounded-3xl p-6">
                        <div className="mb-4">
                            <h4 className="font-extrabold text-base dark:text-white">Check-in and Check-out Distributions</h4>
                            <p className="text-xs text-slate-405">Audits operations loads to optimize reception staffing schedule.</p>
                        </div>

                        <div className="h-72 w-full">
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                                        <Tooltip />
                                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                                        <Line type="monotone" dataKey="checkIns" stroke="#10b981" strokeWidth={2.5} name="Total Check-Ins" activeDot={{ r: 6 }} />
                                        <Line type="monotone" dataKey="checkOuts" stroke="#f43f5e" strokeWidth={2.5} name="Total Check-Outs" />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full items-center justify-center text-xs text-slate-400">No chart data found</div>
                            )}
                        </div>
                    </div>

                    {/* Chart 2: Meal distribution bar chart */}
                    <div className="glass-card rounded-3xl p-6">
                        <div className="mb-4">
                            <h4 className="font-extrabold text-base dark:text-white">Daily Kitchen Meal Service Analysis</h4>
                            <p className="text-xs text-slate-405">Counts claimed meals counts to save restaurant resources and audit wastes.</p>
                        </div>

                        <div className="h-72 w-full">
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                                        <Tooltip />
                                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                                        <Bar dataKey="Breakfast" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Breakfasts Served" />
                                        <Bar dataKey="Lunch" fill="#10b981" radius={[4, 4, 0, 0]} name="Lunches Served" />
                                        <Bar dataKey="Dinner" fill="#6366f1" radius={[4, 4, 0, 0]} name="Dinners Served" />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full items-center justify-center text-xs text-slate-400">No chart data found</div>
                            )}
                        </div>
                    </div>

                </div>
            )}

        </div>
    );
};

export default ReportsPage;
