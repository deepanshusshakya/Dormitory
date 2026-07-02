import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
    Utensils,
    QrCode,
    CheckCircle2,
    AlertCircle,
    Users,
    Search,
    Sparkles,
    HelpCircle,
    RefreshCw,
    Soup
} from 'lucide-react';

const RestaurantDashboard = () => {
    // Stats & List
    const [eligibleGuests, setEligibleGuests] = useState([]);
    const [mealStats, setMealStats] = useState(null);
    const [loadingList, setLoadingList] = useState(true);
    const [search, setSearch] = useState('');

    // Verification Coupon Scanner Simulator
    const [couponCode, setCouponCode] = useState('');
    const [mealType, setMealType] = useState('Breakfast');
    const [verificationResult, setVerificationResult] = useState(null);
    const [verificationError, setVerificationError] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [isServing, setIsServing] = useState(false);

    const fetchRestaurantData = async () => {
        setLoadingList(true);
        try {
            const [eligibleRes, statsRes] = await Promise.all([
                api.get('/meals/eligible-guests'),
                api.get('/meals/stats')
            ]);

            if (eligibleRes.data.success) {
                setEligibleGuests(eligibleRes.data.data);
            }
            if (statsRes.data.success) {
                setMealStats(statsRes.data.stats);
            }
        } catch (err) {
            console.error('Failed to load restaurant hub dataset', err);
        } finally {
            setLoadingList(false);
        }
    };

    useEffect(() => {
        fetchRestaurantData();
    }, []);

    const handleVerify = async (e) => {
        if (e) e.preventDefault();
        if (!couponCode.trim()) {
            setVerificationError('Please enter or select a coupon code');
            return;
        }

        setVerificationError('');
        setVerificationResult(null);
        setIsVerifying(true);

        try {
            const res = await api.post('/meals/verify', {
                couponCode: couponCode.trim(),
                mealType
            });
            if (res.data.success) {
                setVerificationResult(res.data);
            }
        } catch (err) {
            setVerificationError(err.response?.data?.message || 'Verification failed. Invalid code.');
        } finally {
            setIsVerifying(false);
        }
    };

    const handleServe = async () => {
        if (!verificationResult) return;
        setIsServing(true);
        setVerificationError('');

        try {
            const res = await api.post('/meals/serve', {
                couponCode: couponCode.trim(),
                mealType
            });
            if (res.data.success) {
                alert(res.data.message);

                // Reset scanner Simulator
                setCouponCode('');
                setVerificationResult(null);

                // Reload list and stats
                fetchRestaurantData();
            }
        } catch (err) {
            setVerificationError(err.response?.data?.message || 'Failed to serve meal');
        } finally {
            setIsServing(false);
        }
    };

    // Quick simulate select from list helper
    const simulateScan = (code, preferredMeal) => {
        setCouponCode(code);
        setVerificationResult(null);
        setVerificationError('');

        // Auto select first preference if current selected is not preferred
        if (preferredMeal) {
            if (preferredMeal.breakfast && mealType === 'Breakfast') return;
            if (preferredMeal.lunch && mealType === 'Lunch') return;
            if (preferredMeal.dinner && mealType === 'Dinner') return;

            if (preferredMeal.breakfast) setMealType('Breakfast');
            else if (preferredMeal.lunch) setMealType('Lunch');
            else if (preferredMeal.dinner) setMealType('Dinner');
        }
    };

    const filteredGuests = eligibleGuests.filter(g =>
        g.fullName.toLowerCase().includes(search.toLowerCase()) ||
        g.mobileNumber.includes(search) ||
        (g.bed?.room?.roomNumber || '').includes(search) ||
        g.couponCode.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in">

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight dark:text-white text-slate-900">Restaurant Kitchen Hub</h1>
                    <p className="text-slate-500 mt-1 dark:text-slate-400">Validate guest digital meal coupons and audit breakfasts, lunches, and dinners served.</p>
                </div>

                <button
                    onClick={fetchRestaurantData}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 self-end sm:self-auto"
                >
                    <RefreshCw size={16} />
                </button>
            </div>

            {/* Daily Meals Stats Panel */}
            {mealStats && (
                <div className="grid gap-6 grid-cols-1 md:grid-cols-3">

                    {/* Breakfast */}
                    <div className="glass-card rounded-2xl p-5 border-l-4 border-amber-500 flex justify-between items-center">
                        <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Breakfasts Served</span>
                            <p className="text-2xl font-extrabold dark:text-white">
                                {mealStats.served.Breakfast} <span className="text-sm font-semibold text-slate-400">/ {mealStats.eligible.Breakfast} eligible</span>
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400">
                            <Soup size={20} />
                        </div>
                    </div>

                    {/* Lunch */}
                    <div className="glass-card rounded-2xl p-5 border-l-4 border-emerald-500 flex justify-between items-center">
                        <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Lunches Served</span>
                            <p className="text-2xl font-extrabold dark:text-white">
                                {mealStats.served.Lunch} <span className="text-sm font-semibold text-slate-400">/ {mealStats.eligible.Lunch} eligible</span>
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                            <Soup size={20} />
                        </div>
                    </div>

                    {/* Dinner */}
                    <div className="glass-card rounded-2xl p-5 border-l-4 border-indigo-500 flex justify-between items-center">
                        <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Dinners Served</span>
                            <p className="text-2xl font-extrabold dark:text-white">
                                {mealStats.served.Dinner} <span className="text-sm font-semibold text-slate-400">/ {mealStats.eligible.Dinner} eligible</span>
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400">
                            <Soup size={20} />
                        </div>
                    </div>

                </div>
            )}

            {/* Verification scanning simulator + active directory layout */}
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">

                {/* Verification Scanner column */}
                <div className="lg:col-span-1 glass-card rounded-3xl p-6 h-fit space-y-6">
                    <div className="flex items-center gap-2 text-brand-650 dark:text-brand-400">
                        <QrCode size={20} />
                        <h3 className="font-extrabold text-lg">Verify coupon scanner</h3>
                    </div>
                    <hr className="border-slate-100 dark:border-slate-800/40" />

                    {/* Simulate Input Area */}
                    <div className="space-y-4">

                        {/* Meal Type Radio */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500">Meal Session</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['Breakfast', 'Lunch', 'Dinner'].map(meal => (
                                    <button
                                        key={meal}
                                        type="button"
                                        onClick={() => {
                                            setMealType(meal);
                                            setVerificationResult(null);
                                            setVerificationError('');
                                        }}
                                        className={`rounded-xl py-2 px-1 text-xs font-bold transition ${mealType === meal
                                                ? 'bg-brand-600 text-white shadow-sm'
                                                : 'bg-slate-50 border border-slate-200 text-slate-655 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
                                            }`}
                                    >
                                        {meal}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Input scan string */}
                        <form onSubmit={handleVerify} className="space-y-3">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500">Scan Input Coupon ID</label>
                                <input
                                    type="text"
                                    placeholder="e.g. DM-JP5AJK4B"
                                    value={couponCode}
                                    onChange={(e) => {
                                        setCouponCode(e.target.value);
                                        setVerificationResult(null);
                                        setVerificationError('');
                                    }}
                                    className="w-full font-mono font-bold rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm uppercase outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isVerifying || !couponCode.trim()}
                                className="w-full flex items-center justify-center rounded-xl bg-brand-600 py-3 text-xs font-bold text-white shadow-md hover:bg-brand-500 disabled:opacity-50"
                            >
                                {isVerifying ? 'Verifying QR Token...' : 'Scan / Check Coupon'}
                            </button>
                        </form>

                    </div>

                    {/* Validation Result Box */}
                    {verificationResult && (
                        <div className="rounded-2xl p-5 border border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/30 dark:bg-emerald-950/15 space-y-4 animate-fade-in text-slate-800 dark:text-slate-300">
                            <div className="flex gap-2">
                                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-extrabold text-sm text-emerald-800 dark:text-emerald-400">Coupon Validated</p>
                                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1 capitalize">{verificationResult.guest.fullName}</p>
                                    <p className="text-[10px] text-slate-400">Bed: Room {verificationResult.guest.bed?.room?.roomNumber} | {verificationResult.guest.bed?.bedNumber}</p>
                                </div>
                            </div>

                            <button
                                onClick={handleServe}
                                disabled={isServing}
                                className="w-full flex items-center justify-center rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50"
                            >
                                {isServing ? 'Logging Meal...' : `Serve ${mealType}`}
                            </button>
                        </div>
                    )}

                    {verificationError && (
                        <div className="rounded-2xl p-4 border border-rose-200 bg-rose-50/40 dark:border-rose-900/20 dark:bg-rose-950/15 flex gap-2 text-rose-700 dark:text-rose-400 animate-fade-in">
                            <AlertCircle size={18} className="shrink-0 mt-0.5" />
                            <div>
                                <p className="font-bold text-sm text-rose-800 dark:text-rose-400">Scan Verification Failed</p>
                                <p className="text-[11px] mt-1 leading-relaxed">{verificationError}</p>
                            </div>
                        </div>
                    )}

                    <div className="border border-dashed border-slate-200 p-4 rounded-2xl dark:border-slate-800 flex gap-2.5">
                        <HelpCircle size={16} className="text-slate-400 mt-0.5 shrink-0" />
                        <p className="text-[10px] leading-relaxed text-slate-400">
                            Scan/coupon codes can be retrieved from stay tickets. Alternatively, click any guest from the directory next to click-fill simulator fields in a single tap.
                        </p>
                    </div>

                </div>

                {/* Guest directory column list */}
                <div className="lg:col-span-2 glass-card rounded-3xl p-6">
                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-brand-650 dark:text-brand-400">
                            <Users size={20} />
                            <h3 className="font-extrabold text-lg">Stay occupancy breakfast/lunch/dinner board</h3>
                        </div>

                        {/* search */}
                        <div className="relative max-w-xs self-start sm:self-auto">
                            <input
                                type="text"
                                placeholder="Search stay guest board..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 pl-8 pr-4 text-xs outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100"
                            />
                            <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                                <Search size={12} />
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        {loadingList ? (
                            <div className="py-20 text-center">
                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent mx-auto"></div>
                            </div>
                        ) : filteredGuests.length > 0 ? (
                            <table className="w-full border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 pb-3 text-slate-400 font-bold uppercase tracking-wider dark:border-slate-800/40">
                                        <th className="pb-3 pr-2">Guest Name/Room</th>
                                        <th className="pb-3 pr-2">Coupon ID</th>
                                        <th className="pb-3 pr-2 text-center">Breakfast</th>
                                        <th className="pb-3 pr-2 text-center">Lunch</th>
                                        <th className="pb-3 pr-2 text-center">Dinner</th>
                                        <th className="pb-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/20 text-slate-700 dark:text-slate-350">
                                    {filteredGuests.map((guest) => {
                                        return (
                                            <tr key={guest._id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-850/10">

                                                {/* Name / Room */}
                                                <td className="py-3 px-1 pr-2">
                                                    <p className="font-bold text-slate-850 dark:text-white capitalize">{guest.fullName}</p>
                                                    <p className="text-[10px] text-slate-400 font-semibold">
                                                        Room {guest.bed?.room?.roomNumber || 'N/A'} - {guest.bed?.bedNumber || 'N/A'}
                                                    </p>
                                                </td>

                                                {/* Coupon ID */}
                                                <td className="py-3 px-1 pr-2 font-mono font-bold text-slate-500">
                                                    {guest.couponCode}
                                                </td>

                                                {/* Breakfast */}
                                                <td className="py-3 px-1 pr-2 text-center">
                                                    {guest.mealPreference.breakfast ? (
                                                        guest.claimedMeals.Breakfast ? (
                                                            <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">Claimed</span>
                                                        ) : (
                                                            <span className="inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-550 dark:bg-amber-950/10 dark:text-amber-400">Eligible</span>
                                                        )
                                                    ) : (
                                                        <span className="text-slate-300 dark:text-slate-750">-</span>
                                                    )}
                                                </td>

                                                {/* Lunch */}
                                                <td className="py-3 px-1 pr-2 text-center">
                                                    {guest.mealPreference.lunch ? (
                                                        guest.claimedMeals.Lunch ? (
                                                            <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">Claimed</span>
                                                        ) : (
                                                            <span className="inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-950/10 dark:text-indigo-400 font-semibold">Eligible</span>
                                                        )
                                                    ) : (
                                                        <span className="text-slate-300 dark:text-slate-750">-</span>
                                                    )}
                                                </td>

                                                {/* Dinner */}
                                                <td className="py-3 px-1 pr-2 text-center">
                                                    {guest.mealPreference.dinner ? (
                                                        guest.claimedMeals.Dinner ? (
                                                            <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">Claimed</span>
                                                        ) : (
                                                            <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-950/10 dark:text-blue-400">Eligible</span>
                                                        )
                                                    ) : (
                                                        <span className="text-slate-300 dark:text-slate-750">-</span>
                                                    )}
                                                </td>

                                                {/* Actions click scan simulator */}
                                                <td className="py-3 px-1 text-right">
                                                    <button
                                                        onClick={() => simulateScan(guest.couponCode, guest.mealPreference)}
                                                        className="bg-brand-50 hover:bg-brand-100 text-brand-650 font-bold px-2 py-1.5 rounded-lg text-[10px] border border-brand-100 transition dark:bg-brand-950/50 dark:border-transparent dark:text-brand-400"
                                                    >
                                                        Simulate Scan
                                                    </button>
                                                </td>

                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        ) : (
                            <div className="py-12 text-center text-slate-400">
                                No active eligible guests checked in today.
                            </div>
                        )}
                    </div>

                </div>

            </div>

        </div>
    );
};

export default RestaurantDashboard;
