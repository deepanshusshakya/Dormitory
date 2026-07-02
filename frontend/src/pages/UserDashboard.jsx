import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../utils/api';
import {
    Users,
    Bed,
    UserCheck,
    UserMinus,
    TrendingUp,
    BedDouble,
    UserPlus,
    Utensils,
    BarChart3,
    ArrowUpRight,
    Activity,
    Clock,
    CalendarDays,
    Zap,
    ChefHat,
    Star,
    Bell,
    CircleDot,
    ShieldCheck,
    Coffee
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';

/* ─── Animated Counter Hook ─── */
const useAnimatedCounter = (target, duration = 1200) => {
    const [count, setCount] = useState(0);
    const startTime = useRef(null);
    const frameRef = useRef(null);

    useEffect(() => {
        if (target === null || target === undefined) return;
        startTime.current = null;
        const animate = (timestamp) => {
            if (!startTime.current) startTime.current = timestamp;
            const progress = Math.min((timestamp - startTime.current) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) frameRef.current = requestAnimationFrame(animate);
        };
        frameRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameRef.current);
    }, [target, duration]);

    return count;
};

/* ─── Stat Card Component ─── */
const StatCard = ({ icon: Icon, label, value, sub, color, delay = 0 }) => {
    const animated = useAnimatedCounter(typeof value === 'number' ? value : null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setVisible(true), delay);
        return () => clearTimeout(t);
    }, [delay]);

    const colorMap = {
        blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400',
        emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
        indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400',
        rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400',
        amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
        violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400',
    };

    const glowMap = {
        blue: 'group-hover:shadow-blue-500/20',
        emerald: 'group-hover:shadow-emerald-500/20',
        indigo: 'group-hover:shadow-indigo-500/20',
        rose: 'group-hover:shadow-rose-500/20',
        amber: 'group-hover:shadow-amber-500/20',
        violet: 'group-hover:shadow-violet-500/20',
    };

    const barMap = {
        blue: 'bg-blue-500',
        emerald: 'bg-emerald-500',
        indigo: 'bg-indigo-500',
        rose: 'bg-rose-500',
        amber: 'bg-amber-500',
        violet: 'bg-violet-500',
    };

    return (
        <div
            className={`group glass-card rounded-2xl p-6 relative overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-xl ${glowMap[color]} ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            style={{ transitionDelay: `${delay}ms`, transition: 'opacity 0.5s ease, transform 0.5s ease, box-shadow 0.3s ease' }}
        >
            {/* Gradient glow blob */}
            <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 blur-2xl ${barMap[color]}`} />

            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">{label}</span>
                    <p className="text-4xl font-extrabold text-slate-900 dark:text-white">
                        {typeof value === 'number' ? animated : (value ?? '—')}
                    </p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorMap[color]} shadow-lg`}>
                    <Icon size={22} />
                </div>
            </div>

            {sub && <div className="mt-4 text-xs font-medium text-slate-400">{sub}</div>}

            {/* Animated bottom bar */}
            <div className={`absolute bottom-0 left-0 h-0.5 w-0 ${barMap[color]} transition-all duration-700 group-hover:w-full`} />
        </div>
    );
};

/* ─── Quick Action Button ─── */
const QuickAction = ({ icon: Icon, label, sublabel, onClick, color, delay = 0 }) => {
    const [visible, setVisible] = useState(false);
    useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);

    const bg = {
        blue: 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-blue-500/30',
        emerald: 'from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-500/30',
        indigo: 'from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 shadow-indigo-500/30',
        violet: 'from-violet-500 to-violet-600 hover:from-violet-600 hover:to-violet-700 shadow-violet-500/30',
        amber: 'from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-amber-500/30',
        rose: 'from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-rose-500/30',
    }[color];

    return (
        <button
            onClick={onClick}
            className={`group relative flex flex-col items-start gap-3 rounded-2xl bg-gradient-to-br ${bg} p-5 text-white shadow-lg transition-all duration-300 hover:scale-[1.03] hover:shadow-xl active:scale-95 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
            style={{ transitionDelay: `${delay}ms`, transition: 'opacity 0.5s ease, transform 0.3s ease, box-shadow 0.3s ease' }}
        >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                <Icon size={20} />
            </div>
            <div>
                <p className="text-sm font-bold">{label}</p>
                <p className="text-[11px] opacity-75">{sublabel}</p>
            </div>
            <ArrowUpRight size={16} className="absolute top-4 right-4 opacity-50 transition-opacity group-hover:opacity-100" />
        </button>
    );
};

/* ─── Activity Item ─── */
const ActivityItem = ({ icon: Icon, title, time, tag, tagColor }) => {
    const tagColors = {
        green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
        blue: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400',
        red: 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400',
        amber: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
    };

    return (
        <div className="flex items-center gap-4 py-3 border-b border-slate-100 dark:border-slate-800/30 last:border-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <Icon size={16} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{time}</p>
            </div>
            {tag && (
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${tagColors[tagColor] || tagColors.blue}`}>
                    {tag}
                </span>
            )}
        </div>
    );
};

/* ─── Main Dashboard ─── */
const UserDashboard = () => {
    const { user } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [analytics, setAnalytics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [pulseActive, setPulseActive] = useState(true);

    // Update clock every second
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Pulse every 5s
    useEffect(() => {
        const timer = setInterval(() => {
            setPulseActive(false);
            setTimeout(() => setPulseActive(true), 500);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    // Fetch dashboard data
    useEffect(() => {
        const load = async () => {
            try {
                const [statsRes, analyticsRes] = await Promise.all([
                    api.get('/reports/dashboard-stats'),
                    api.get('/reports/analytics'),
                ]);
                if (statsRes.data.success) setStats(statsRes.data.data);
                if (analyticsRes.data.success) setAnalytics(analyticsRes.data.data);
            } catch (err) {
                console.error('Dashboard load error', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const occupancyRate = stats ? Math.round((stats.occupiedBeds / (stats.totalBeds || 1)) * 100) : 0;

    const pieData = stats ? [
        { name: 'Occupied', value: stats.occupiedBeds, color: '#3b82f6' },
        { name: 'Available', value: stats.availableBeds, color: '#10b981' },
    ] : [];

    const greetingHour = currentTime.getHours();
    const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';
    const GreetingIcon = greetingHour < 12 ? Star : greetingHour < 17 ? Zap : Coffee;

    const roleLabels = {
        super_admin: 'Super Administrator',
        reception_staff: 'Reception Desk',
        restaurant_staff: 'Restaurant Staff',
    };

    // Role-aware quick actions
    const quickActions = [];
    if (user?.role !== 'restaurant_staff') {
        quickActions.push(
            { icon: UserPlus, label: 'New Check-In', sublabel: 'Register a guest', to: '/checkin', color: 'blue' },
            { icon: BedDouble, label: 'Manage Rooms', sublabel: 'Beds & availability', to: '/rooms', color: 'indigo' },
            { icon: Users, label: 'Guest Directory', sublabel: 'Browse all guests', to: '/guests', color: 'emerald' },
            { icon: BarChart3, label: 'Reports', sublabel: 'Analytics & exports', to: '/reports', color: 'violet' },
        );
        if (user?.role === 'super_admin') {
            quickActions.push(
                { icon: Utensils, label: 'Restaurant Hub', sublabel: 'Meal management', to: '/restaurant', color: 'amber' },
                { icon: ShieldCheck, label: 'Staff Panel', sublabel: 'Manage staff users', to: '/staff', color: 'rose' },
            );
        }
    } else {
        quickActions.push(
            { icon: ChefHat, label: 'Restaurant Hub', sublabel: 'Manage meals & orders', to: '/restaurant', color: 'amber' },
        );
    }

    // Simulated activity feed based on stats
    const activityFeed = [];
    if (stats?.todayCheckIns > 0) activityFeed.push({ icon: UserCheck, title: `${stats.todayCheckIns} guest(s) checked in today`, time: 'Today', tag: 'Check-In', tagColor: 'green' });
    if (stats?.todayCheckOuts > 0) activityFeed.push({ icon: UserMinus, title: `${stats.todayCheckOuts} guest(s) scheduled to check out`, time: 'Today', tag: 'Checkout', tagColor: 'red' });
    if (stats?.upcomingCheckOuts?.length > 0) activityFeed.push({ icon: Clock, title: `${stats.upcomingCheckOuts.length} checkout(s) due in 48 hrs`, time: 'Upcoming', tag: 'Alert', tagColor: 'amber' });
    if (stats?.lowBedAlert) activityFeed.push({ icon: Bell, title: stats.lowBedAlertMessage, time: 'Now', tag: 'Low Beds', tagColor: 'amber' });
    if (activityFeed.length === 0) activityFeed.push({ icon: CircleDot, title: 'All systems operating normally', time: 'Now', tag: 'OK', tagColor: 'green' });

    /* ─── Skeleton Loader ─── */
    if (loading) {
        return (
            <div className="space-y-8 animate-fade-in">
                {/* Header skeleton */}
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
                    <div className="space-y-2">
                        <div className="h-5 w-48 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
                        <div className="h-3 w-32 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
                    ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 h-72 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
                    <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">

            {/* ── Hero Header ── */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 p-8 text-white shadow-2xl shadow-brand-500/20">
                {/* Background blobs */}
                <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
                <div className="absolute -bottom-10 left-1/2 h-40 w-40 rounded-full bg-indigo-400/10 blur-3xl" />

                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    {/* Left: greeting */}
                    <div className="flex items-center gap-5">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md shadow-lg">
                            <GreetingIcon size={30} className="text-white" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold opacity-75">{greeting}, {user?.name?.split(' ')[0] || 'User'} 👋</p>
                            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">My Dashboard</h1>
                            <div className="mt-1 flex items-center gap-2">
                                <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                                    {roleLabels[user?.role] || 'Staff'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right: live clock + status */}
                    <div className="flex flex-col items-start sm:items-end gap-1">
                        <div className="flex items-center gap-2">
                            <span
                                className={`h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50 transition-all duration-500 ${pulseActive ? 'scale-100 opacity-100' : 'scale-75 opacity-50'}`}
                            />
                            <span className="text-xs font-semibold opacity-75">Live System</span>
                        </div>
                        <p className="text-3xl font-mono font-bold tracking-wide">
                            {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </p>
                        <p className="text-xs opacity-60">
                            {currentTime.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                </div>

                {/* Occupancy progress bar inside hero */}
                {user?.role !== 'restaurant_staff' && stats && (
                    <div className="relative mt-6 rounded-2xl bg-white/10 p-4 backdrop-blur-sm border border-white/10">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold opacity-80">Dormitory Occupancy</span>
                            <span className="text-xs font-bold">{occupancyRate}% ({stats.occupiedBeds}/{stats.totalBeds} beds)</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-white/20 overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-1000 ease-out ${occupancyRate > 85 ? 'bg-rose-400' : occupancyRate > 60 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                                style={{ width: `${occupancyRate}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* ── Stat Cards Grid ── */}
            {user?.role !== 'restaurant_staff' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard icon={Users} label="Total Registered" value={stats?.totalGuests} sub="All-time guest history" color="blue" delay={0} />
                    <StatCard icon={Bed} label="Active Guests" value={stats?.currentOccupancy} sub={`${stats?.availableBeds} beds remaining`} color="emerald" delay={80} />
                    <StatCard icon={UserCheck} label="Today Check-ins" value={stats?.todayCheckIns} sub="Arrivals today" color="indigo" delay={160} />
                    <StatCard icon={UserMinus} label="Today Check-outs" value={stats?.todayCheckOuts} sub="Departures today" color="rose" delay={240} />
                </div>
            )}

            {/* ── Charts Row ── */}
            {user?.role !== 'restaurant_staff' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Area Chart */}
                    <div className="glass-card rounded-2xl p-6 lg:col-span-2">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-lg dark:text-white">30-Day Activity Trends</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Check-ins and revenue over the past month</p>
                            </div>
                            <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5">
                                <TrendingUp size={14} className="text-brand-500" />
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">30 days</span>
                            </div>
                        </div>
                        <div className="h-64 w-full">
                            {analytics.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={analytics} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="gradCheckIns" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                                borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0',
                                                borderRadius: '14px',
                                                fontSize: '12px',
                                                boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
                                            }}
                                        />
                                        <Area type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#3b82f6" strokeWidth={2.5} fill="url(#gradRevenue)" dot={false} />
                                        <Area type="monotone" dataKey="checkIns" name="Check-Ins" stroke="#10b981" strokeWidth={2} fill="url(#gradCheckIns)" dot={false} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-3">
                                    <Activity size={36} className="text-slate-300 dark:text-slate-700" />
                                    <p className="text-sm text-slate-400">No activity data yet for this period.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Donut / Pie Chart */}
                    <div className="glass-card rounded-2xl p-6 flex flex-col">
                        <h3 className="font-bold text-lg dark:text-white mb-1">Bed Overview</h3>
                        <p className="text-xs text-slate-400 mb-4">Current occupied vs available beds</p>

                        <div className="flex-1 flex items-center justify-center">
                            {stats && stats.totalBeds > 0 ? (
                                <div className="w-full">
                                    <ResponsiveContainer width="100%" height={200}>
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={55}
                                                outerRadius={80}
                                                paddingAngle={4}
                                                dataKey="value"
                                                strokeWidth={0}
                                                animationBegin={200}
                                                animationDuration={1000}
                                            >
                                                {pieData.map((entry, i) => (
                                                    <Cell key={i} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                                                    borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0',
                                                    borderRadius: '12px',
                                                    fontSize: '12px',
                                                }}
                                            />
                                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="mt-2 space-y-2">
                                        <div className="flex justify-between text-xs">
                                            <span className="font-semibold text-slate-500">Occupancy Rate</span>
                                            <span className={`font-bold ${occupancyRate > 85 ? 'text-rose-500' : occupancyRate > 60 ? 'text-amber-500' : 'text-emerald-500'}`}>{occupancyRate}%</span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-1000 ${occupancyRate > 85 ? 'bg-rose-500' : occupancyRate > 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                                style={{ width: `${occupancyRate}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 text-center">
                                    <BedDouble size={40} className="text-slate-300 dark:text-slate-700" />
                                    <p className="text-sm text-slate-400">No rooms configured yet.</p>
                                    <button onClick={() => navigate('/rooms')} className="text-xs font-bold text-brand-500 hover:underline">Add Rooms →</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Quick Actions + Activity Feed ── */}
            <div className={`grid gap-6 ${user?.role === 'restaurant_staff' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-5'}`}>

                {/* Quick Actions */}
                <div className={user?.role === 'restaurant_staff' ? '' : 'lg:col-span-3'}>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-bold dark:text-white">Quick Actions</h2>
                        <span className="text-xs text-slate-400">Your role: <span className="font-semibold">{roleLabels[user?.role]}</span></span>
                    </div>
                    <div className={`grid gap-4 ${quickActions.length > 2 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
                        {quickActions.map((action, i) => (
                            <QuickAction
                                key={action.to}
                                icon={action.icon}
                                label={action.label}
                                sublabel={action.sublabel}
                                onClick={() => navigate(action.to)}
                                color={action.color}
                                delay={i * 60}
                            />
                        ))}
                    </div>
                </div>

                {/* Activity Feed */}
                {user?.role !== 'restaurant_staff' && (
                    <div className="lg:col-span-2">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold dark:text-white">Live Activity</h2>
                            <div className="flex items-center gap-1.5">
                                <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400 opacity-70" />
                                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Real-time</span>
                            </div>
                        </div>
                        <div className="glass-card rounded-2xl p-5">
                            {activityFeed.map((item, i) => (
                                <ActivityItem key={i} {...item} />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* ── Upcoming Checkouts Table ── */}
            {user?.role !== 'restaurant_staff' && stats?.upcomingCheckOuts?.length > 0 && (
                <div className="glass-card rounded-2xl p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-lg dark:text-white">Upcoming Check-Outs</h3>
                            <p className="text-xs text-slate-400 mt-0.5">Guests due to check out within the next 48 hours</p>
                        </div>
                        <button
                            onClick={() => navigate('/guests?status=Active')}
                            className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-500 dark:text-brand-400 transition-colors"
                        >
                            View all <ArrowUpRight size={14} />
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-slate-800/40 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                                    <th className="pb-3 pr-4">Guest</th>
                                    <th className="pb-3 pr-4">Room / Bed</th>
                                    <th className="pb-3 pr-4">Phone</th>
                                    <th className="pb-3 pr-4 hidden sm:table-cell">Expected Checkout</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/20 text-sm">
                                {stats.upcomingCheckOuts.map((guest) => (
                                    <tr key={guest._id} className="group hover:bg-slate-50/60 dark:hover:bg-slate-800/10 transition-colors">
                                        <td className="py-4 pr-4 font-semibold text-slate-800 dark:text-slate-200">{guest.fullName}</td>
                                        <td className="py-4 pr-4">
                                            {guest.bed ? (
                                                <span className="rounded-lg bg-brand-50 dark:bg-brand-950/40 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:text-brand-300">
                                                    Room {guest.bed.room?.roomNumber} · {guest.bed.bedNumber}
                                                </span>
                                            ) : <span className="text-xs text-slate-400">Unassigned</span>}
                                        </td>
                                        <td className="py-4 pr-4 text-slate-500 dark:text-slate-400">{guest.mobileNumber}</td>
                                        <td className="py-4 pr-4 hidden sm:table-cell">
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <CalendarDays size={13} className="text-slate-400" />
                                                {new Date(guest.expectedCheckOutDateTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

        </div>
    );
};

export default UserDashboard;
