import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
    UserPlus,
    Trash2,
    ShieldCheck,
    Users,
    Mail,
    Lock,
    User,
    ChevronDown,
    CheckCircle,
    XCircle,
    Loader2
} from 'lucide-react';

const ROLE_OPTIONS = [
    { value: 'reception_staff', label: 'Reception Staff', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' },
    { value: 'restaurant_staff', label: 'Restaurant Staff', color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
    { value: 'super_admin', label: 'Super Admin', color: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
];

const RoleBadge = ({ role }) => {
    const opt = ROLE_OPTIONS.find(r => r.value === role) || { label: role, color: 'bg-slate-100 text-slate-600' };
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${opt.color}`}>
            {opt.label}
        </span>
    );
};

const StaffManagement = () => {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'reception_staff' });
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');
    const [formSuccess, setFormSuccess] = useState('');
    const [deletingId, setDeletingId] = useState(null);
    const [updatingRoleId, setUpdatingRoleId] = useState(null);

    const fetchStaff = async () => {
        try {
            const res = await api.get('/users');
            if (res.data.success) setStaff(res.data.data);
        } catch (err) {
            console.error('Failed to fetch staff', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStaff();
    }, []);

    const handleFormChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setFormError('');
        setFormSuccess('');
    };

    const handleCreateStaff = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password) {
            setFormError('All fields are required.');
            return;
        }
        if (form.password.length < 6) {
            setFormError('Password must be at least 6 characters.');
            return;
        }
        setFormLoading(true);
        setFormError('');
        setFormSuccess('');
        try {
            const res = await api.post('/auth/register', form);
            if (res.data.success) {
                setFormSuccess(`Account for ${form.name} created successfully!`);
                setForm({ name: '', email: '', password: '', role: 'reception_staff' });
                fetchStaff();
            }
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to create account. Try again.');
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete account for "${name}"? This cannot be undone.`)) return;
        setDeletingId(id);
        try {
            await api.delete(`/users/${id}`);
            setStaff(prev => prev.filter(u => u._id !== id));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete.');
        } finally {
            setDeletingId(null);
        }
    };

    const handleRoleChange = async (id, newRole) => {
        setUpdatingRoleId(id);
        try {
            const res = await api.patch(`/users/${id}/role`, { role: newRole });
            if (res.data.success) {
                setStaff(prev => prev.map(u => u._id === id ? { ...u, role: newRole } : u));
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update role.');
        } finally {
            setUpdatingRoleId(null);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">

            {/* Header */}
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight dark:text-white text-slate-900">Staff Management</h1>
                <p className="text-slate-500 mt-1 dark:text-slate-400">Create and manage staff login accounts for your team.</p>
            </div>

            <div className="grid gap-8 grid-cols-1 xl:grid-cols-3">

                {/* Create Staff Form */}
                <div className="xl:col-span-1">
                    <div className="glass-card rounded-2xl p-6 sticky top-8">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-md shadow-brand-500/20">
                                <UserPlus size={18} />
                            </div>
                            <h2 className="text-lg font-bold dark:text-white">Add New Staff</h2>
                        </div>

                        <form onSubmit={handleCreateStaff} className="space-y-4">
                            {formError && (
                                <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-300">
                                    <XCircle size={15} className="shrink-0" />
                                    <span>{formError}</span>
                                </div>
                            )}
                            {formSuccess && (
                                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-300">
                                    <CheckCircle size={15} className="shrink-0" />
                                    <span>{formSuccess}</span>
                                </div>
                            )}

                            {/* Name */}
                            <div className="space-y-1">
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Full Name</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><User size={15} /></span>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleFormChange}
                                        placeholder="e.g. Rahul Sharma"
                                        disabled={formLoading}
                                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="space-y-1">
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Address</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><Mail size={15} /></span>
                                    <input
                                        name="email"
                                        type="email"
                                        value={form.email}
                                        onChange={handleFormChange}
                                        placeholder="staff@doormatry.com"
                                        disabled={formLoading}
                                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-1">
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Password</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><Lock size={15} /></span>
                                    <input
                                        name="password"
                                        type="password"
                                        value={form.password}
                                        onChange={handleFormChange}
                                        placeholder="Min. 6 characters"
                                        disabled={formLoading}
                                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500"
                                    />
                                </div>
                            </div>

                            {/* Role */}
                            <div className="space-y-1">
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Role</label>
                                <div className="relative">
                                    <select
                                        name="role"
                                        value={form.role}
                                        onChange={handleFormChange}
                                        disabled={formLoading}
                                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-8 text-sm text-slate-800 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
                                    >
                                        <option value="reception_staff">Reception Staff</option>
                                        <option value="restaurant_staff">Restaurant Staff</option>
                                        <option value="super_admin">Super Admin</option>
                                    </select>
                                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400"><ChevronDown size={15} /></span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={formLoading}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-500/20 transition hover:bg-brand-500 disabled:opacity-60"
                            >
                                {formLoading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
                                <span>{formLoading ? 'Creating...' : 'Create Staff Account'}</span>
                            </button>
                        </form>
                    </div>
                </div>

                {/* Staff List */}
                <div className="xl:col-span-2">
                    <div className="glass-card rounded-2xl">
                        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800/40">
                            <div className="flex items-center gap-2">
                                <Users size={20} className="text-brand-500" />
                                <h2 className="text-lg font-bold dark:text-white">All Staff Accounts</h2>
                            </div>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {staff.length} {staff.length === 1 ? 'account' : 'accounts'}
                            </span>
                        </div>

                        {loading ? (
                            <div className="flex h-48 items-center justify-center">
                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
                            </div>
                        ) : staff.length === 0 ? (
                            <div className="flex h-48 flex-col items-center justify-center text-slate-400 gap-2">
                                <Users size={32} className="opacity-40" />
                                <p className="text-sm">No staff accounts found.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 dark:divide-slate-800/30">
                                {staff.map(u => (
                                    <div key={u._id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-sm font-bold dark:bg-brand-950/60 dark:text-brand-300">
                                                {u.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{u.name}</p>
                                                    {u.role === 'super_admin' && <ShieldCheck size={14} className="text-rose-500" />}
                                                </div>
                                                <p className="text-xs text-slate-400 dark:text-slate-500">{u.email}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 ml-14 sm:ml-0">
                                            {/* Role Change Dropdown */}
                                            <div className="relative">
                                                <select
                                                    value={u.role}
                                                    disabled={updatingRoleId === u._id}
                                                    onChange={(e) => handleRoleChange(u._id, e.target.value)}
                                                    className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-7 text-xs font-medium text-slate-700 outline-none transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                                                >
                                                    <option value="reception_staff">Reception Staff</option>
                                                    <option value="restaurant_staff">Restaurant Staff</option>
                                                    <option value="super_admin">Super Admin</option>
                                                </select>
                                                {updatingRoleId === u._id
                                                    ? <Loader2 size={12} className="pointer-events-none absolute inset-y-0 right-0 my-auto mr-2 animate-spin text-brand-500" />
                                                    : <ChevronDown size={12} className="pointer-events-none absolute inset-y-0 right-0 my-auto mr-2 text-slate-400" />
                                                }
                                            </div>

                                            {/* Delete Button */}
                                            <button
                                                onClick={() => handleDelete(u._id, u.name)}
                                                disabled={deletingId === u._id}
                                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 disabled:opacity-40"
                                                title="Delete account"
                                            >
                                                {deletingId === u._id
                                                    ? <Loader2 size={15} className="animate-spin" />
                                                    : <Trash2 size={15} />
                                                }
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default StaffManagement;
