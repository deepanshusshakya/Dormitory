import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
    LayoutDashboard,
    BedDouble,
    UserPlus,
    Users,
    Utensils,
    BarChart3,
    LogOut,
    Sun,
    Moon,
    ShieldCheck,
    Home
} from 'lucide-react';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        {
            to: '/home',
            label: 'My Dashboard',
            icon: Home,
            roles: ['super_admin', 'reception_staff', 'restaurant_staff']
        },
        {
            to: '/dashboard',
            label: 'Admin Overview',
            icon: LayoutDashboard,
            roles: ['super_admin', 'reception_staff']
        },
        {
            to: '/rooms',
            label: 'Room & Bed Management',
            icon: BedDouble,
            roles: ['super_admin', 'reception_staff']
        },
        {
            to: '/checkin',
            label: 'Guest Registration',
            icon: UserPlus,
            roles: ['super_admin', 'reception_staff']
        },
        {
            to: '/guests',
            label: 'Guest Directory',
            icon: Users,
            roles: ['super_admin', 'reception_staff']
        },
        {
            to: '/restaurant',
            label: 'Restaurant Hub',
            icon: Utensils,
            roles: ['super_admin', 'restaurant_staff']
        },
        {
            to: '/reports',
            label: 'Reports & Analytics',
            icon: BarChart3,
            roles: ['super_admin', 'reception_staff']
        },
        {
            to: '/staff',
            label: 'Staff Management',
            icon: ShieldCheck,
            roles: ['super_admin']
        }
    ];

    const filteredItems = navItems.filter(item => item.roles.includes(user?.role));

    const roleLabels = {
        super_admin: 'Super Admin',
        reception_staff: 'Reception Desk',
        restaurant_staff: 'Restaurant Chef'
    };

    return (
        <aside className="fixed bottom-0 left-0 top-0 z-20 flex w-72 flex-col border-r border-slate-200/50 bg-white shadow-xl dark:border-slate-800/30 dark:bg-slate-900 transition-colors duration-200">

            {/* Title / Logo */}
            <div className="flex h-20 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800/40">
                <div className="flex items-center gap-3">
                    <img src="/logo.png" alt="Dormitory Logo" className="h-12 w-12 rounded-full object-cover shadow-md" />
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">Dormitory</h1>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Management System</p>
                    </div>
                </div>
            </div>

            {/* Staff Account Summary */}
            <div className="mx-4 my-6 rounded-2xl bg-slate-50 p-4 border border-slate-100 dark:bg-slate-800/40 dark:border-slate-800/20">
                <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{user?.name}</span>
                    <span className="inline-flex max-w-fit items-center rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                        {roleLabels[user?.role] || 'Staff'}
                    </span>
                </div>
            </div>

            {/* Main Navigation Links */}
            <nav className="flex-1 space-y-1.5 px-4 overflow-y-auto">
                {filteredItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${isActive
                                    ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                                }`
                            }
                        >
                            <Icon size={18} />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* Footer / Controls */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800/40 space-y-2">
                <button
                    onClick={toggleTheme}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
                >
                    {theme === 'light' ? (
                        <>
                            <Moon size={18} />
                            <span>Switch to Dark</span>
                        </>
                    ) : (
                        <>
                            <Sun size={18} />
                            <span>Switch to Light</span>
                        </>
                    )}
                </button>

                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                >
                    <LogOut size={16} />
                    <span>Sign Out Session</span>
                </button>
            </div>

        </aside>
    );
};

export default Sidebar;
