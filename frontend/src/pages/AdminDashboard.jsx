import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import {
    Users,
    Bed,
    UserCheck,
    UserMinus,
    AlertTriangle,
    Search,
    Calendar,
    TrendingUp,
    ArrowUpRight
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Legend
} from 'recharts';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [analytics, setAnalytics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [alertDismissed, setAlertDismissed] = useState(false);
    const navigate = useNavigate();
    const { theme } = useTheme();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, analyticsRes] = await Promise.all([
                    api.get('/reports/dashboard-stats'),
                    api.get('/reports/analytics')
                ]);

                if (statsRes.data.success) {
                    setStats(statsRes.data.data);
                }
                if (analyticsRes.data.success) {
                    setAnalytics(analyticsRes.data.data);
                }
            } catch (err) {
                console.error('Failed to load dashboard data', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/guests?search=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    const handleCheckOut = async (guestId) => {
        if (!window.confirm('Are you sure you want to check out this guest?')) return;
        try {
            const res = await api.post(`/guests/${guestId}/checkout`);
            if (res.data.success) {
                alert(res.data.message);
                // Refresh page stats
                setLoading(true);
                const statsRes = await api.get('/reports/dashboard-stats');
                setStats(statsRes.data.data);
                setLoading(false);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Checkout failed');
        }
    };

    if (loading) {
        return (
            <div className="flex h-[75vh] w-full items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
            </div>
        );
    }

    const occupancyRate = stats ? ((stats.occupiedBeds / stats.totalBeds) * 100).toFixed(0) : 0;

    return (
        <div className="space-y-8 animate-fade-in">

            {/* Header and Welcome */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight dark:text-white text-slate-900">Dashboard</h1>
                    <p className="text-slate-500 mt-1 dark:text-slate-400">Dormitory occupancy and meal status summary overview.</p>
                </div>

                {/* Global Search Bar */}
                <form onSubmit={handleSearchSubmit} className="relative w-full max-w-sm sm:w-80">
                    <input
                        type="text"
                        placeholder="Search guests, rooms, phones..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 pl-10 pr-4 text-sm text-slate-800 shadow-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                    />
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search size={16} />
                    </span>
                </form>
            </div>

            {/* Low Availability Alert Notification */}
            {stats?.lowBedAlert && !alertDismissed && (
                <div className="flex items-center justify-between rounded-2xl bg-amber-50 border border-amber-200 p-5 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-300">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
                            <AlertTriangle size={20} />
                        </div>
                        <div>
                            <p className="font-semibold text-base">Low Bed Capacity Alert</p>
                            <p className="text-sm opacity-90 mt-0.5">{stats.lowBedAlertMessage}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setAlertDismissed(true)}
                        className="text-sm font-semibold hover:underline"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Main Metric Cards Grid */}
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">

                {/* Total Guests (history) */}
                <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                        <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Registered</span>
                            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats?.totalGuests}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400">
                            <Users size={22} />
                        </div>
                    </div>
                    <div className="mt-4 text-xs font-medium text-slate-400">All registered guest history</div>
                </div>

                {/* Current Occupancy */}
                <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                        <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Active Occupancy</span>
                            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats?.currentOccupancy}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                            <Bed size={22} />
                        </div>
                    </div>
                    <div className="mt-4 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {occupancyRate}% of beds occupied ({stats?.occupiedBeds} / {stats?.totalBeds})
                    </div>
                </div>

                {/* Today Check-Ins */}
                <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                        <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Today Check-Ins</span>
                            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats?.todayCheckIns}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
                            <UserCheck size={22} />
                        </div>
                    </div>
                    <div className="mt-4 text-xs font-medium text-slate-400">Guests checked in today</div>
                </div>

                {/* Expected/Today Checkouts */}
                <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                        <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Today Check-outs</span>
                            <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{stats?.todayCheckOuts}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                            <UserMinus size={22} />
                        </div>
                    </div>
                    <div className="mt-4 text-xs font-medium text-slate-400">Due checkout operations today</div>
                </div>

            </div>

            {/* Analytics Charts & Revenue Overview */}
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">

                {/* Main Chart */}
                <div className="glass-card rounded-2xl p-6 lg:col-span-2">
                    <div className="mb-6 flex justify-between items-center">
                        <div>
                            <h3 className="font-semibold text-lg dark:text-white">Stay & Activity Trends</h3>
                            <p className="text-xs text-slate-400">30-day view of registrations and revenue generation.</p>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <TrendingUp size={14} />
                            <span>Revenue Tracking</span>
                        </div>
                    </div>
                    <div className="h-80 w-full">
                        {analytics.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={analytics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#f1f5f9'} />
                                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                            borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                                            borderRadius: '12px'
                                        }}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" name="Est. Revenue (₹)" />
                                    <Area type="monotone" dataKey="checkIns" stroke="#10b981" strokeWidth={2} fillOpacity={0} name="Check-Ins" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full items-center justify-center text-xs text-slate-400">
                                No analytics aggregate data recorded yet.
                            </div>
                        )}
                    </div>
                </div>

                {/* Live occupancy status break up */}
                <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
                    <div className="mb-4">
                        <h3 className="font-semibold text-lg dark:text-white">Bed Availability</h3>
                        <p className="text-xs text-slate-400">Current bed availability and booking status.</p>
                    </div>

                    <div className="my-6 flex flex-col items-center justify-center">

                        {/* Visual Ring Gauge */}
                        <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-8 border-slate-100 dark:border-slate-800">
                            {/* Circular Indicator */}
                            <div
                                className="absolute inset-0 rounded-full border-8 border-brand-500 transition-all duration-300"
                                style={{
                                    clipPath: `polygon(50% 50%, 50% 0%, ${occupancyRate >= 25 ? '100% 0%,' : ''} ${occupancyRate >= 50 ? '100% 100%,' : ''} ${occupancyRate >= 75 ? '0% 100%,' : ''} ${occupancyRate >= 100 ? '0% 0%,' : ''} 50% 0%)`,
                                    transform: 'rotate(-90deg)'
                                }}
                            ></div>
                            <div className="flex flex-col items-center">
                                <span className="text-3xl font-extrabold dark:text-white">{stats?.availableBeds}</span>
                                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Beds Available</span>
                            </div>
                        </div>

                        <div className="w-full mt-6 space-y-3">
                            <div className="flex items-center justify-between text-xs font-semibold">
                                <span className="text-slate-500">Occupied beds:</span>
                                <span className="text-slate-800 dark:text-slate-200">{stats?.occupiedBeds} beds</span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                <div className="h-full rounded-full bg-brand-500" style={{ width: `${occupancyRate}%` }}></div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-400">
                                <span>Total beds: {stats?.totalBeds}</span>
                                <span>{occupancyRate}% Occupied</span>
                            </div>
                        </div>

                    </div>

                    <button
                        onClick={() => navigate('/rooms')}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/50 py-3 text-xs font-semibold text-brand-600 transition hover:bg-brand-100 dark:border-slate-800 dark:bg-slate-900/50 dark:text-brand-400"
                    >
                        <span>View bed layouts</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>

            </div>

            {/* Upcoming Checkouts & Guest List */}
            <div className="glass-card rounded-2xl p-6">
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="font-semibold text-lg dark:text-white">Upcoming Target Check-outs</h3>
                        <p className="text-xs text-slate-400">Active guests scheduled to check out within the next 48 hours.</p>
                    </div>
                    <button
                        onClick={() => navigate('/guests?status=Active')}
                        className="text-xs font-bold text-brand-600 hover:text-brand-500 dark:text-brand-400 dark:hover:text-brand-300"
                    >
                        View Active Directory
                    </button>
                </div>

                <div className="overflow-x-auto">
                    {stats?.upcomingCheckOuts && stats.upcomingCheckOuts.length > 0 ? (
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800/40">
                                    <th className="pb-3 pr-4">Guest</th>
                                    <th className="pb-3 pr-4">Room / Bed</th>
                                    <th className="pb-3 pr-4">Phone Number</th>
                                    <th className="pb-3 pr-4">Scheduled Checkout</th>
                                    <th className="pb-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/20">
                                {stats.upcomingCheckOuts.map((guest) => (
                                    <tr key={guest._id} className="group hover:bg-slate-50/40 dark:hover:bg-slate-800/10">
                                        <td className="py-4 pr-4 font-semibold text-slate-800 dark:text-slate-200">
                                            {guest.fullName}
                                        </td>
                                        <td className="py-4 pr-4">
                                            {guest.bed ? (
                                                <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                                                    Room {guest.bed.room?.roomNumber} - {guest.bed.bedNumber}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-slate-400">Not assigned</span>
                                            )}
                                        </td>
                                        <td className="py-4 pr-4 text-slate-500 dark:text-slate-400">
                                            {guest.mobileNumber}
                                        </td>
                                        <td className="py-4 pr-4 text-slate-500 dark:text-slate-400">
                                            <div className="flex items-center gap-1">
                                                <Calendar size={14} className="text-slate-400" />
                                                <span>{new Date(guest.expectedCheckOutDateTime).toLocaleString()}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 text-right">
                                            <button
                                                onClick={() => handleCheckOut(guest._id)}
                                                className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-950/20 dark:text-rose-400"
                                            >
                                                Checkout
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="py-8 text-center text-sm text-slate-400">
                            No guests matching check-out thresholds in next 48 hours.
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

export default AdminDashboard;
