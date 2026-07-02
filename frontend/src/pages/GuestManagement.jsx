import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import {
    Users,
    Search,
    Trash2,
    LogOut,
    Edit3,
    Printer,
    Calendar,
    CreditCard,
    X,
    FileSpreadsheet,
    FileDown
} from 'lucide-react';

const GuestManagement = () => {
    const { user: currentUser } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();

    // Search/Filters
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [status, setStatus] = useState(searchParams.get('status') || '');
    const [page, setPage] = useState(1);
    const [limit] = useState(8);

    // Data
    const [guests, setGuests] = useState([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);

    // Edit / Drawers Mode
    const [activeEditGuest, setActiveEditGuest] = useState(null);
    const [editName, setEditName] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [editPaymentStatus, setEditPaymentStatus] = useState('');
    const [editBedId, setEditBedId] = useState('');
    const [editBreakfast, setEditBreakfast] = useState(false);
    const [editLunch, setEditLunch] = useState(false);
    const [editDinner, setEditDinner] = useState(false);
    const [availableBeds, setAvailableBeds] = useState([]);
    const [isSaving, setIsSaving] = useState(false);

    // QR Modal States
    const [qrGuest, setQrGuest] = useState(null);

    const fetchGuests = async () => {
        setLoading(true);
        try {
            const res = await api.get('/guests', {
                params: {
                    search,
                    status,
                    page,
                    limit
                }
            });
            if (res.data.success) {
                setGuests(res.data.data);
                setTotal(res.data.total);
                setTotalPages(res.data.pages);
            }
        } catch (err) {
            console.error('Failed to query guest list', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const qSearch = searchParams.get('search') || '';
        const qStatus = searchParams.get('status') || '';
        setSearch(qSearch);
        setStatus(qStatus);
    }, [searchParams]);

    useEffect(() => {
        // Redraw upon page changes or parameters select
        fetchGuests();
    }, [search, status, page]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        setSearchParams(curr => {
            if (search) curr.set('search', search);
            else curr.delete('search');
            return curr;
        });
    };

    const handleStatusFilter = (newStatus) => {
        setPage(1);
        setStatus(newStatus);
        setSearchParams(curr => {
            if (newStatus) curr.set('status', newStatus);
            else curr.delete('status');
            return curr;
        });
    };

    const handleCheckOut = async (guestId) => {
        if (!window.confirm('Confirm checking out this guest? Their bed reservation allocation will be set to available.')) return;
        try {
            const res = await api.post(`/guests/${guestId}/checkout`);
            if (res.data.success) {
                alert(res.data.message);
                fetchGuests();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Checkout failed');
        }
    };

    const handleDelete = async (guestId) => {
        if (!window.confirm('CRITICAL: Are you sure you want to permanently delete this guest entry? This action cannot be undone.')) return;
        try {
            const res = await api.delete(`/guests/${guestId}`);
            if (res.data.success) {
                alert(res.data.message);
                fetchGuests();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Delete operation failed');
        }
    };

    // Open Edit Dialog
    const openEditDrawer = async (guest) => {
        setActiveEditGuest(guest);
        setEditName(guest.fullName);
        setEditPhone(guest.mobileNumber);
        setEditPaymentStatus(guest.paymentStatus);
        setEditBedId(guest.bed?._id || '');
        setEditBreakfast(guest.mealPreference?.breakfast || false);
        setEditLunch(guest.mealPreference?.lunch || false);
        setEditDinner(guest.mealPreference?.dinner || false);

        // Queries list of vacant beds
        try {
            const res = await api.get('/rooms/available-beds');
            if (res.data.success) {
                // Embed current allocated bed if any
                let bedList = res.data.data;
                if (guest.bed && !bedList.some(b => b._id === guest.bed._id)) {
                    // fetch room details mock or construct
                    bedList = [guest.bed, ...bedList];
                }
                setAvailableBeds(bedList);
            }
        } catch (err) {
            console.error('Failed to get available beds', err);
        }
    };

    const handleEditSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const payload = {
                fullName: editName,
                mobileNumber: editPhone,
                paymentStatus: editPaymentStatus,
                bedId: editBedId || undefined,
                mealPreference: {
                    breakfast: editBreakfast,
                    lunch: editLunch,
                    dinner: editDinner
                }
            };

            const res = await api.put(`/guests/${activeEditGuest._id}`, payload);
            if (res.data.success) {
                setActiveEditGuest(null);
                fetchGuests();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update fields');
        } finally {
            setIsSaving(false);
        }
    };

    // Download reports
    const triggerPdfDownload = () => {
        window.open('http://localhost:5000/api/reports/export/pdf');
    };

    const triggerExcelDownload = () => {
        window.open('http://localhost:5000/api/reports/export/excel');
    };

    return (
        <div className="space-y-8 animate-fade-in">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight dark:text-white text-slate-900">Guest Directory</h1>
                    <p className="text-slate-500 mt-1 dark:text-slate-400">Search active stays, check guest history, edit beds, and issue QR meal coupons.</p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={triggerPdfDownload}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                    >
                        <FileDown size={14} />
                        <span>Export PDF</span>
                    </button>
                    <button
                        onClick={triggerExcelDownload}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                    >
                        <FileSpreadsheet size={14} />
                        <span>Export Excel</span>
                    </button>
                </div>
            </div>

            {/* Control panel: search + Status tags */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                {/* Search */}
                <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
                    <input
                        type="text"
                        placeholder="Search by name, phone, room, or coupon code..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pl-10 pr-4 text-sm text-slate-855 outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100"
                    />
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Search size={16} />
                    </span>
                </form>

                {/* Status tags */}
                <div className="flex gap-2">
                    <button
                        onClick={() => handleStatusFilter('')}
                        className={`rounded-xl px-4 py-2.5 text-xs font-bold transition select-none ${!status
                                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/10'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700/60'
                            }`}
                    >
                        All Stays ({total})
                    </button>
                    <button
                        onClick={() => handleStatusFilter('Active')}
                        className={`rounded-xl px-4 py-2.5 text-xs font-bold transition select-none ${status === 'Active'
                                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/10'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-450 dark:hover:bg-slate-700/60'
                            }`}
                    >
                        Checked In
                    </button>
                    <button
                        onClick={() => handleStatusFilter('CheckedOut')}
                        className={`rounded-xl px-4 py-2.5 text-xs font-bold transition select-none ${status === 'CheckedOut'
                                ? 'bg-slate-600 text-white shadow-md shadow-slate-500/10'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-450 dark:hover:bg-slate-700/60'
                            }`}
                    >
                        Checked Out
                    </button>
                </div>

            </div>

            {/* Directory Table Grid */}
            <div className="glass-card rounded-3xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="py-20 text-center">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent mx-auto"></div>
                        </div>
                    ) : guests.length > 0 ? (
                        <table className="w-full border-collapse text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-55/30 px-6 text-xs font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800/40 dark:bg-slate-900/10">
                                    <th className="p-4 pl-6">Guest Info</th>
                                    <th className="p-4">Room & Bed</th>
                                    <th className="p-4">Origin / Purpose</th>
                                    <th className="p-4">Stay Duration</th>
                                    <th className="p-4">Meals Preference</th>
                                    <th className="p-4">Payment</th>
                                    <th className="p-4 pr-6 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/20">
                                {guests.map((guest) => {
                                    const checkIn = new Date(guest.checkInDateTime);
                                    const checkOut = guest.actualCheckOutDateTime ? new Date(guest.actualCheckOutDateTime) : new Date(guest.expectedCheckOutDateTime);

                                    return (
                                        <tr key={guest._id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-990/10">

                                            {/* Name/Phone */}
                                            <td className="p-4 pl-6">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-bold text-slate-900 dark:text-white capitalize">{guest.fullName}</span>
                                                    <span className="text-xs text-slate-400 font-medium">{guest.mobileNumber}</span>
                                                    {guest.idNumber && <span className="text-[10px] text-slate-400 font-medium font-mono">{guest.idType}: {guest.idNumber}</span>}
                                                </div>
                                            </td>

                                            {/* Bed assignment */}
                                            <td className="p-4">
                                                <div className="flex flex-col gap-0.5">
                                                    {guest.bed ? (
                                                        <>
                                                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                                Room {guest.bed.room?.roomNumber}
                                                            </span>
                                                            <span className="text-xs text-slate-400">
                                                                {guest.bed.bedNumber} ({guest.bed.room?.category})
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span className="text-xs text-slate-400">Unallocated</span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Origin / Purpose */}
                                            <td className="p-4 text-slate-510 dark:text-slate-400">
                                                <div className="flex flex-col">
                                                    <span className="font-medium truncate max-w-[120px]">{guest.cityState}</span>
                                                    <span className="text-[10px] italic text-slate-400 truncate max-w-[120px]">{guest.purposeOfStay}</span>
                                                </div>
                                            </td>

                                            {/* Stay dates */}
                                            <td className="p-4 text-slate-510 dark:text-slate-450 text-xs">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1">
                                                        <span className="font-semibold text-[10px] w-8 uppercase text-slate-400">In:</span>
                                                        <span>{checkIn.toLocaleDateString()} {checkIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <span className="font-semibold text-[10px] w-8 uppercase text-slate-400">{guest.status === 'Active' ? 'Exp:' : 'Out:'}</span>
                                                        <span>{checkOut.toLocaleDateString()} {checkOut.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Meals list */}
                                            <td className="p-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {guest.mealPreference?.breakfast && <span className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-650 dark:bg-emerald-950/20 dark:text-teal-400">Breakfast</span>}
                                                    {guest.mealPreference?.lunch && <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-650 dark:bg-indigo-950/20 dark:text-indigo-400">Lunch</span>}
                                                    {guest.mealPreference?.dinner && <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-650 dark:bg-amber-950/20 dark:text-amber-400">Dinner</span>}
                                                    {!guest.mealPreference?.breakfast && !guest.mealPreference?.lunch && !guest.mealPreference?.dinner && <span className="text-xs text-slate-400">-</span>}
                                                </div>
                                            </td>

                                            {/* Payment & Status */}
                                            <td className="p-4">
                                                <div className="flex flex-col gap-1.5 align-middle">
                                                    {/* Payment badge */}
                                                    {guest.paymentStatus === 'Paid' ? (
                                                        <span className="inline-flex max-w-fit items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-450 border border-emerald-100 dark:border-transparent">
                                                            Paid
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex max-w-fit items-center rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/30 dark:text-rose-450 border border-rose-100 dark:border-transparent">
                                                            Pending
                                                        </span>
                                                    )}

                                                    {/* Status badge */}
                                                    {guest.status === 'Active' ? (
                                                        <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-450">• Checked In</span>
                                                    ) : (
                                                        <span className="text-[10px] font-semibold text-slate-400">• Checked Out</span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="p-4 pr-6 text-right">
                                                <div className="flex items-center justify-end gap-1">

                                                    {/* Print coupon QR */}
                                                    <button
                                                        onClick={() => setQrGuest(guest)}
                                                        title="Print Meal QR Coupon"
                                                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800/80 dark:hover:text-slate-200"
                                                    >
                                                        <Printer size={16} />
                                                    </button>

                                                    {/* Edit Details */}
                                                    {guest.status === 'Active' && (
                                                        <button
                                                            onClick={() => openEditDrawer(guest)}
                                                            title="Edit Details"
                                                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800/80 dark:hover:text-slate-200"
                                                        >
                                                            <Edit3 size={16} />
                                                        </button>
                                                    )}

                                                    {/* Checkout */}
                                                    {guest.status === 'Active' && (
                                                        <button
                                                            onClick={() => handleCheckOut(guest._id)}
                                                            title="Checkout Guest"
                                                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20"
                                                        >
                                                            <LogOut size={16} />
                                                        </button>
                                                    )}

                                                    {/* Super Admin Delete */}
                                                    {currentUser?.role === 'super_admin' && (
                                                        <button
                                                            onClick={() => handleDelete(guest._id)}
                                                            title="Permanently Delete"
                                                            className="rounded-lg p-2 text-slate-450 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    ) : (
                        <div className="py-16 text-center text-slate-400">
                            No stay records found matching search queries.
                        </div>
                    )}
                </div>

                {/* Pagination footer */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-slate-100 p-4 bg-white/50 dark:border-slate-800/40">
                        <span className="text-xs text-slate-400">
                            Page {page} of {totalPages} (Total {total} entries)
                        </span>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Guest Drawer Dialog */}
            {activeEditGuest && (
                <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-sm">
                    <div className="h-full w-full max-w-md bg-white p-6 shadow-xl dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800/40 animate-fade-in flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6 dark:border-slate-800">
                                <h3 className="font-bold text-lg dark:text-white">Modify Stay Details</h3>
                                <button
                                    onClick={() => setActiveEditGuest(null)}
                                    className="rounded-lg p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 dark:hover:bg-slate-800"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <form onSubmit={handleEditSave} className="space-y-4">

                                {/* Guest Name */}
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-450">Full Name</label>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 outline-none"
                                    />
                                </div>

                                {/* Phone */}
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-450">Mobile Phone</label>
                                    <input
                                        type="text"
                                        value={editPhone}
                                        onChange={(e) => setEditPhone(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 outline-none"
                                    />
                                </div>

                                {/* Bed Assignment */}
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-450">Re-allocate Bed / Room</label>
                                    <select
                                        value={editBedId}
                                        onChange={(e) => setEditBedId(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 outline-none"
                                    >
                                        {availableBeds.map(b => (
                                            <option key={b._id} value={b._id}>
                                                Room {b.room?.roomNumber} - {b.bedNumber}
                                                {b._id === activeEditGuest.bed?._id ? ' (Current)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Payment */}
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-455">Payment status</label>
                                    <select
                                        value={editPaymentStatus}
                                        onChange={(e) => setEditPaymentStatus(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 outline-none"
                                    >
                                        <option value="Pending">Pending Payment</option>
                                        <option value="Paid">Prepaid / Paid</option>
                                    </select>
                                </div>

                                {/* Meal Preferences */}
                                <div className="space-y-2 pt-2">
                                    <label className="text-xs font-bold text-slate-500 block">Edit Meal preferences</label>
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={editBreakfast}
                                                onChange={(e) => setEditBreakfast(e.target.checked)}
                                                className="rounded text-brand-650"
                                            />
                                            <span>Breakfast Eligible</span>
                                        </label>
                                        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={editLunch}
                                                onChange={(e) => setEditLunch(e.target.checked)}
                                                className="rounded text-brand-650"
                                            />
                                            <span>Lunch Eligible</span>
                                        </label>
                                        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={editDinner}
                                                onChange={(e) => setEditDinner(e.target.checked)}
                                                className="rounded text-brand-650"
                                            />
                                            <span>Dinner Eligible</span>
                                        </label>
                                    </div>
                                </div>

                            </form>
                        </div>

                        <div className="flex gap-2 justify-end pt-4 border-t border-slate-100 dark:border-slate-800 mt-6 md:mt-0">
                            <button
                                type="button"
                                onClick={() => setActiveEditGuest(null)}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleEditSave}
                                disabled={isSaving}
                                className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-brand-500 disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Print Coupon QR Code Modal */}
            {qrGuest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="glass-panel w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-fade-in relative text-center">

                        <button
                            onClick={() => setQrGuest(null)}
                            className="absolute top-4 right-4 rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                        >
                            <X size={18} />
                        </button>

                        <h3 className="font-extrabold text-lg text-slate-850 dark:text-white mb-2">QR Meal Coupon</h3>
                        <p className="text-xs text-slate-400 mb-6">Scan coupon QR code at restaurant checkout scanner to authenticate meals eligibility.</p>

                        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm max-w-[200px] mx-auto mb-6 flex flex-col items-center">
                            <QRCodeSVG value={qrGuest.couponCode} size={150} />
                            <span className="text-[10px] font-bold text-slate-400 font-mono tracking-widest mt-2 select-all uppercase">
                                {qrGuest.couponCode}
                            </span>
                        </div>

                        <div className="text-left text-xs bg-slate-50 p-4 rounded-xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 space-y-1.5 text-slate-700 dark:text-slate-350">
                            <div><span className="font-semibold">Guest:</span> <span className="font-bold">{qrGuest.fullName}</span></div>
                            <div>
                                <span className="font-semibold">Room Room Booking:</span>
                                <span> Room {qrGuest.bed?.room?.roomNumber} - {qrGuest.bed?.bedNumber}</span>
                            </div>
                            <div className="flex flex-wrap gap-1 pt-1.5">
                                {qrGuest.mealPreference?.breakfast && <span className="rounded bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-650 dark:bg-brand-950/40">Breakfast</span>}
                                {qrGuest.mealPreference?.lunch && <span className="rounded bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-650 dark:bg-brand-950/40">Lunch</span>}
                                {qrGuest.mealPreference?.dinner && <span className="rounded bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-650 dark:bg-brand-950/40">Dinner</span>}
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                const win = window.open('', '', 'height=400,width=400');
                                win.document.write('<html><head><title>QR Coupon</title></head><body style="display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:sans-serif;padding:30px;color:#334155;">');
                                win.document.write('<h3>DOORMATRY MEAL COUPON</h3>');
                                win.document.write(`<h1>${qrGuest.fullName}</h1>`);
                                win.document.write(`<p>Bed Assignment: Room ${qrGuest.bed?.room?.roomNumber || 'N/A'} - ${qrGuest.bed?.bedNumber || 'N/A'}</p>`);

                                // Get the elements SVG content or standard QR display
                                const qrSvg = document.querySelector('.qr-box svg') || document.querySelector('svg');
                                win.document.write(`<div style="margin:20px 0;">${qrSvg ? qrSvg.outerHTML : qrGuest.couponCode}</div>`);
                                win.document.write(`<h2 style="font-family:monospace;letter-spacing:2px;">${qrGuest.couponCode}</h2>`);
                                win.document.write('</body></html>');
                                win.document.close();
                                win.print();
                            }}
                            className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-brand-500"
                        >
                            <Printer size={16} />
                            <span>Print Coupon QR Code</span>
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
};

export default GuestManagement;
