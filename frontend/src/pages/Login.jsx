import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { KeyRound, Mail, Sun, Moon, AlertCircle, ShieldAlert } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { login } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            setError('Please fill in all fields');
            return;
        }
        setError('');
        setIsSubmitting(true);

        const result = await login(email, password);
        setIsSubmitting(false);

        if (result.success) {
            // All roles land on the user dashboard which shows role-appropriate content
            navigate('/home');
        } else {
            setError(result.message);
        }
    };

    const fillDemoCredentials = (roleEmail, rolePass) => {
        setEmail(roleEmail);
        setPassword(rolePass);
        setError('');
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-900 via-slate-900 to-indigo-950 px-4 py-12 dark:from-slate-950 dark:via-brand-950 dark:to-slate-950">

            {/* Background Decorative Rings */}
            <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-brand-500/10 blur-3xl"></div>
            <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-500/10 blur-3xl"></div>

            {/* Floating Theme Button */}
            <button
                onClick={toggleTheme}
                className="absolute top-6 right-6 rounded-full bg-white/10 p-3 text-white backdrop-blur-md transition hover:bg-white/20 dark:bg-slate-900/30 dark:hover:bg-slate-900/50"
            >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {/* Login Box */}
            <div className="w-full max-w-md animate-fade-in">
                <div className="glass-panel rounded-3xl p-8 shadow-2xl">

                    {/* Logo / Header */}
                    <div className="flex flex-col items-center text-center">
                        <img src="/logo.png" alt="Dormitory Logo" className="h-20 w-20 rounded-full object-cover shadow-xl shadow-brand-500/30" />
                        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
                            Dormitory
                        </h1>
                        <p className="mt-2 text-sm text-slate-300">
                            Dormitory & Restaurant Management
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                        {error && (
                            <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-200">
                                <AlertCircle size={18} className="shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Email Input */}
                        <div className="space-y-1">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                                Email Address
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <Mail size={18} />
                                </span>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-2xl bg-white/5 border border-white/10 py-3.5 pl-10 pr-4 text-white placeholder-slate-400 outline-none transition focus:border-brand-500 focus:bg-white/10"
                                    placeholder="name@doormatry.com"
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="space-y-1">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                                Password
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <KeyRound size={18} />
                                </span>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full rounded-2xl bg-white/5 border border-white/10 py-3.5 pl-10 pr-4 text-white placeholder-slate-400 outline-none transition focus:border-brand-500 focus:bg-white/10"
                                    placeholder="••••••••"
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex w-full items-center justify-center rounded-2xl bg-brand-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                            ) : (
                                'Sign In to Dashboard'
                            )}
                        </button>
                    </form>

                    {/* Quick Demo logins information */}
                    <div className="mt-8 pt-6 border-t border-white/5">
                        <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-brand-300">
                            <ShieldAlert size={14} />
                            <span>Bootstrap Administrator Access</span>
                        </div>
                        <button
                            onClick={() => fillDemoCredentials('admin@doormatry.com', 'admin123')}
                            className="flex w-full items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-xs text-slate-200 border border-white/10 transition hover:bg-white/10"
                        >
                            <span>Use Admin Seed account</span>
                            <span className="font-semibold text-brand-400">admin123</span>
                        </button>
                        <p className="mt-3 text-[10px] leading-relaxed text-slate-400 text-center">
                            Additional roles (reception / restaurant staff) can be created from the staff registry within the Super Admin console.
                        </p>
                        {/* Public guest portal link */}
                        <div className="mt-4 pt-4 border-t border-white/5 text-center">
                            <p className="text-[10px] text-slate-500 mb-1">Are you a dormitory guest?</p>
                            <a href="/portal" className="text-xs font-bold text-brand-400 hover:text-brand-300 transition-colors">
                                → Open Guest Registration Portal
                            </a>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Login;
