import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Hotel,
    User,
    Phone,
    MapPin,
    Calendar,
    BedDouble,
    UtensilsCrossed,
    Search,
    Check,
    ChevronRight,
    ChevronLeft,
    AlertCircle,
    CheckCircle2,
    Clock,
    Ticket,
    Star,
    Loader2,
    Home,
    CreditCard,
    Users
} from 'lucide-react';

/* ─── Helpers ─── */
const api = axios.create({ baseURL: '/api' });

const formatDate = (d) => d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

/* ─── FloatingBlob ─── */
const Blob = ({ className }) => <div className={`absolute rounded-full blur-3xl opacity-20 ${className}`} />;

/* ─── Animated Input ─── */
const Field = ({ label, icon: Icon, error, children }) => (
    <div className="group relative space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400">{label}</label>
        <div className={`relative flex items-center rounded-2xl border bg-white/5 transition-all duration-300 focus-within:bg-white/10 focus-within:border-white/40 ${error ? 'border-rose-500/60' : 'border-white/15'}`}>
            {Icon && <Icon size={16} className="absolute left-4 text-slate-400 shrink-0 pointer-events-none" />}
            <div className={Icon ? 'w-full pl-10 pr-4' : 'w-full px-4'}>
                {children}
            </div>
        </div>
        {error && <p className="text-xs text-rose-400 flex items-center gap-1"><AlertCircle size={11} />{error}</p>}
    </div>
);

const inputCls = `w-full bg-transparent py-3.5 text-sm text-white placeholder-slate-500 outline-none`;

/* ─── Step Indicator ─── */
const Steps = ({ current, total }) => (
    <div className="flex items-center gap-2">
        {Array.from({ length: total }).map((_, i) => (
            <React.Fragment key={i}>
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all duration-500 ${i < current ? 'bg-emerald-500 text-white scale-90' : i === current ? 'bg-brand-500 text-white scale-110 shadow-lg shadow-brand-500/40' : 'bg-white/10 text-slate-500'}`}>
                    {i < current ? <Check size={13} /> : i + 1}
                </div>
                {i < total - 1 && <div className={`h-0.5 flex-1 rounded-full transition-all duration-700 ${i < current ? 'bg-emerald-500' : 'bg-white/10'}`} />}
            </React.Fragment>
        ))}
    </div>
);

/* ─── Booking Card ─── */
const BookingCard = ({ booking, idx }) => {
    const isActive = booking.status === 'Active';
    return (
        <div
            className={`relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${isActive ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-700/40 bg-white/3'}`}
            style={{ animationDelay: `${idx * 100}ms` }}
        >
            {isActive && <div className="absolute top-4 right-4 flex items-center gap-1.5"><span className="h-2 w-2 animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="h-2 w-2 rounded-full bg-emerald-400" /></div>}

            <div className="flex items-start justify-between mb-4">
                <div>
                    <p className="text-base font-bold text-white">{booking.fullName}</p>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold mt-1 ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/50 text-slate-400'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                        {isActive ? 'Active Stay' : 'Checked Out'}
                    </span>
                </div>
                <div className="text-right">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Coupon</p>
                    <p className="text-sm font-mono font-bold text-brand-400">{booking.couponCode}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
                {booking.bed && (
                    <div className="flex items-center gap-2 text-slate-400">
                        <BedDouble size={13} className="shrink-0 text-brand-400" />
                        <span>Room {booking.bed.room?.roomNumber} · Bed {booking.bed.bedNumber}</span>
                    </div>
                )}
                {booking.bed?.room?.category && (
                    <div className="flex items-center gap-2 text-slate-400">
                        <Star size={13} className="shrink-0 text-amber-400" />
                        <span>{booking.bed.room.category}</span>
                    </div>
                )}
                <div className="flex items-center gap-2 text-slate-400">
                    <Calendar size={13} className="shrink-0 text-indigo-400" />
                    <span>In: {formatDate(booking.checkInDateTime)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                    <Clock size={13} className="shrink-0 text-rose-400" />
                    <span>Out: {formatDate(booking.expectedCheckOutDateTime)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                    <CreditCard size={13} className="shrink-0 text-emerald-400" />
                    <span>{booking.paymentStatus}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                    <UtensilsCrossed size={13} className="shrink-0 text-orange-400" />
                    <span>
                        {[booking.mealPreference?.breakfast && 'B', booking.mealPreference?.lunch && 'L', booking.mealPreference?.dinner && 'D'].filter(Boolean).join('+') || 'No meals'}
                    </span>
                </div>
            </div>
        </div>
    );
};

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
export default function GuestPortal() {
    const [tab, setTab] = useState('register'); // 'register' | 'track'
    const [step, setStep] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(null);
    const [errors, setErrors] = useState({});
    const [trackMobile, setTrackMobile] = useState('');
    const [trackLoading, setTrackLoading] = useState(false);
    const [trackResult, setTrackResult] = useState(null);
    const [trackError, setTrackError] = useState('');
    const [bgAngle, setBgAngle] = useState(0);

    // Slow-rotating gradient animation
    useEffect(() => {
        const t = setInterval(() => setBgAngle(a => (a + 0.2) % 360), 50);
        return () => clearInterval(t);
    }, []);

    const [form, setForm] = useState({
        fullName: '',
        mobileNumber: '',
        gender: '',
        cityState: '',
        idType: 'Aadhaar',
        idNumber: '',
        numberOfGuests: 1,
        checkInDateTime: new Date().toISOString().slice(0, 16),
        expectedCheckOutDateTime: '',
        purposeOfStay: '',
        mealPreference: { breakfast: false, lunch: false, dinner: false },
        paymentStatus: 'Pending',
    });

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const setMeal = (k) => setForm(f => ({ ...f, mealPreference: { ...f.mealPreference, [k]: !f.mealPreference[k] } }));

    /* ─── Validation per step ─── */
    const validate = () => {
        const e = {};
        if (step === 0) {
            if (!form.fullName.trim()) e.fullName = 'Name is required';
            if (!form.mobileNumber.match(/^\d{10}$/)) e.mobileNumber = 'Enter valid 10-digit number';
            if (!form.gender) e.gender = 'Select gender';
            if (!form.cityState.trim()) e.cityState = 'City/State required';
        }
        if (step === 1) {
            if (!form.checkInDateTime) e.checkInDateTime = 'Check-in required';
            if (!form.expectedCheckOutDateTime) e.expectedCheckOutDateTime = 'Check-out required';
            if (form.expectedCheckOutDateTime && form.checkInDateTime && new Date(form.expectedCheckOutDateTime) <= new Date(form.checkInDateTime)) {
                e.expectedCheckOutDateTime = 'Check-out must be after check-in';
            }
            if (!form.purposeOfStay.trim()) e.purposeOfStay = 'Purpose required';
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const next = () => { if (validate()) setStep(s => s + 1); };
    const back = () => setStep(s => s - 1);

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            const res = await api.post('/guests/register', form);
            if (res.data.success) {
                setSuccess(res.data.data);
                setStep(3); // success screen
            }
        } catch (err) {
            setErrors({ submit: err.response?.data?.message || 'Registration failed. Please try again.' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleTrack = async () => {
        if (!trackMobile.match(/^\d{10}$/)) {
            setTrackError('Enter a valid 10-digit mobile number');
            return;
        }
        setTrackLoading(true);
        setTrackResult(null);
        setTrackError('');
        try {
            const res = await api.get(`/guests/lookup/${trackMobile}`);
            setTrackResult(res.data.data);
        } catch (err) {
            setTrackError(err.response?.data?.message || 'No booking found.');
        } finally {
            setTrackLoading(false);
        }
    };

    /* ─── Step Content ─── */
    const stepTitles = ['Personal Info', 'Stay Details', 'Confirm & Submit'];

    const renderStep = () => {
        if (step === 0) return (
            <div className="space-y-4 animate-fade-in">
                <Field label="Full Name" icon={User} error={errors.fullName}>
                    <input className={inputCls} placeholder="e.g. Ramesh Kumar" value={form.fullName} onChange={e => set('fullName', e.target.value)} />
                </Field>
                <Field label="Mobile Number" icon={Phone} error={errors.mobileNumber}>
                    <input className={inputCls} placeholder="10-digit number" maxLength={10} value={form.mobileNumber} onChange={e => set('mobileNumber', e.target.value.replace(/\D/, ''))} />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Gender" error={errors.gender}>
                        <select className={`${inputCls} px-0`} value={form.gender} onChange={e => set('gender', e.target.value)}>
                            <option value="" disabled>Select</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </Field>
                    <Field label="No. of Guests" icon={Users}>
                        <input type="number" className={inputCls} min={1} max={10} value={form.numberOfGuests} onChange={e => set('numberOfGuests', parseInt(e.target.value))} />
                    </Field>
                </div>
                <Field label="City / State" icon={MapPin} error={errors.cityState}>
                    <input className={inputCls} placeholder="e.g. Jaipur, Rajasthan" value={form.cityState} onChange={e => set('cityState', e.target.value)} />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                    <Field label="ID Type">
                        <select className={`${inputCls} px-0`} value={form.idType} onChange={e => set('idType', e.target.value)}>
                            <option>Aadhaar</option>
                            <option>PAN</option>
                            <option>Passport</option>
                            <option>Voter ID</option>
                            <option>None</option>
                        </select>
                    </Field>
                    <Field label="ID Number">
                        <input className={inputCls} placeholder="Optional" value={form.idNumber} onChange={e => set('idNumber', e.target.value)} />
                    </Field>
                </div>
            </div>
        );

        if (step === 1) return (
            <div className="space-y-4 animate-fade-in">
                <Field label="Check-In Date & Time" icon={Calendar} error={errors.checkInDateTime}>
                    <input type="datetime-local" className={inputCls} value={form.checkInDateTime} onChange={e => set('checkInDateTime', e.target.value)} />
                </Field>
                <Field label="Expected Check-Out" icon={Clock} error={errors.expectedCheckOutDateTime}>
                    <input type="datetime-local" className={inputCls} value={form.expectedCheckOutDateTime} onChange={e => set('expectedCheckOutDateTime', e.target.value)} />
                </Field>
                <Field label="Purpose of Stay" error={errors.purposeOfStay}>
                    <select className={`${inputCls} px-0`} value={form.purposeOfStay} onChange={e => set('purposeOfStay', e.target.value)}>
                        <option value="" disabled>Select purpose</option>
                        {['Job / Employment', 'Study', 'Business', 'Medical Treatment', 'Pilgrimage / Tourism', 'Family Visit', 'Event Attendance', 'Other'].map(p => <option key={p}>{p}</option>)}
                    </select>
                </Field>
                <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">Meal Preferences</p>
                    <div className="grid grid-cols-3 gap-3">
                        {['breakfast', 'lunch', 'dinner'].map((meal) => (
                            <button
                                key={meal}
                                type="button"
                                onClick={() => setMeal(meal)}
                                className={`flex flex-col items-center gap-1.5 rounded-2xl border py-3 text-xs font-semibold transition-all duration-200 ${form.mealPreference[meal] ? 'border-brand-500 bg-brand-500/20 text-brand-300' : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/25'}`}
                            >
                                <UtensilsCrossed size={16} />
                                {meal.charAt(0).toUpperCase() + meal.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
                <Field label="Payment Status">
                    <select className={`${inputCls} px-0`} value={form.paymentStatus} onChange={e => set('paymentStatus', e.target.value)}>
                        <option>Pending</option>
                        <option>Paid</option>
                    </select>
                </Field>
            </div>
        );

        if (step === 2) return (
            <div className="space-y-3 animate-fade-in">
                <p className="text-sm font-semibold text-slate-300 mb-4">Please review your details before submitting.</p>
                {[
                    ['Name', form.fullName],
                    ['Mobile', form.mobileNumber],
                    ['Gender', form.gender],
                    ['Guests', form.numberOfGuests],
                    ['City', form.cityState],
                    ['ID', `${form.idType}${form.idNumber ? ` · ${form.idNumber}` : ''}`],
                    ['Check-In', formatDate(form.checkInDateTime)],
                    ['Check-Out', formatDate(form.expectedCheckOutDateTime)],
                    ['Purpose', form.purposeOfStay],
                    ['Meals', [form.mealPreference.breakfast && 'Breakfast', form.mealPreference.lunch && 'Lunch', form.mealPreference.dinner && 'Dinner'].filter(Boolean).join(', ') || 'None'],
                    ['Payment', form.paymentStatus],
                ].map(([k, v]) => (
                    <div key={k} className="flex justify-between rounded-xl bg-white/5 px-4 py-2.5 text-sm border border-white/5">
                        <span className="text-slate-400 font-medium">{k}</span>
                        <span className="text-white font-semibold text-right">{v}</span>
                    </div>
                ))}
                {errors.submit && (
                    <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-rose-400 text-sm">
                        <AlertCircle size={16} />{errors.submit}
                    </div>
                )}
            </div>
        );

        // Step 3 = Success
        if (step === 3 && success) return (
            <div className="flex flex-col items-center gap-6 py-6 text-center animate-scale-in">
                <div className="relative flex h-24 w-24 items-center justify-center">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/30 border-2 border-emerald-500">
                        <CheckCircle2 size={40} className="text-emerald-400" />
                    </div>
                </div>
                <div>
                    <h3 className="text-2xl font-extrabold text-white">Registration Complete!</h3>
                    <p className="text-slate-400 mt-1 text-sm">Welcome to DoorMatry, {success.fullName?.split(' ')[0]}!</p>
                </div>
                <div className="w-full rounded-2xl border border-brand-500/30 bg-brand-500/10 p-5 space-y-3">
                    <p className="text-xs text-brand-300 font-bold uppercase tracking-widest">Your Booking Details</p>
                    <div className="flex items-center justify-between">
                        <span className="text-slate-400 text-sm">Coupon Code</span>
                        <span className="font-mono text-lg font-extrabold text-brand-300">{success.couponCode}</span>
                    </div>
                    {success.bed && (
                        <div className="flex items-center justify-between">
                            <span className="text-slate-400 text-sm">Assigned Bed</span>
                            <span className="font-bold text-white">Room {success.bed.room?.roomNumber} · {success.bed.bedNumber}</span>
                        </div>
                    )}
                    <div className="flex items-center justify-between">
                        <span className="text-slate-400 text-sm">Status</span>
                        <span className="font-bold text-emerald-400">✓ Active</span>
                    </div>
                </div>
                <p className="text-xs text-slate-500">Save your coupon code — you'll need it for meal tracking & identification.</p>
                <button
                    onClick={() => { setStep(0); setForm({ fullName: '', mobileNumber: '', gender: '', cityState: '', idType: 'Aadhaar', idNumber: '', numberOfGuests: 1, checkInDateTime: new Date().toISOString().slice(0, 16), expectedCheckOutDateTime: '', purposeOfStay: '', mealPreference: { breakfast: false, lunch: false, dinner: false }, paymentStatus: 'Pending' }); setSuccess(null); setErrors({}); }}
                    className="text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors"
                >
                    Register another guest →
                </button>
            </div>
        );
    };

    return (
        <div
            className="relative min-h-screen overflow-hidden"
            style={{ background: `linear-gradient(${bgAngle}deg, #0f0c29, #1a1a2e, #16213e, #0f3460)` }}
        >
            {/* Animated blobs */}
            <Blob className="h-96 w-96 bg-brand-600 -top-20 -left-20 animate-pulse" />
            <Blob className="h-80 w-80 bg-violet-600 -bottom-20 -right-20" />
            <Blob className="h-64 w-64 bg-indigo-500 top-1/3 left-1/3" />

            {/* Floating grid lines */}
            <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

            <div className="relative z-10 flex min-h-screen">

                {/* ── LEFT PANEL (Branding) ── */}
                <div className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <img src="/logo.png" alt="Dormitory Logo" className="h-12 w-12 rounded-full object-cover shadow-xl shadow-brand-600/40" />
                        <div>
                            <h1 className="text-xl font-extrabold text-white">Dormitory</h1>
                            <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-400">Guest Portal</p>
                        </div>
                    </div>

                    {/* Center Feature */}
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-4xl font-extrabold leading-tight text-white">
                                Your Stay,<br />
                                <span className="bg-gradient-to-r from-brand-400 to-violet-400 bg-clip-text text-transparent">Simplified.</span>
                            </h2>
                            <p className="mt-4 text-base text-slate-400 leading-relaxed">
                                Register for your dormitory stay or track an existing booking — all in one place.
                            </p>
                        </div>

                        {/* Feature list */}
                        <div className="space-y-4">
                            {[
                                { icon: BedDouble, text: 'Auto bed allocation on registration', color: 'text-brand-400' },
                                { icon: Ticket, text: 'Unique coupon code for every stay', color: 'text-violet-400' },
                                { icon: UtensilsCrossed, text: 'Breakfast, lunch & dinner options', color: 'text-amber-400' },
                                { icon: Search, text: 'Track your booking anytime', color: 'text-emerald-400' },
                            ].map(({ icon: Icon, text, color }) => (
                                <div key={text} className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/10">
                                        <Icon size={16} className={color} />
                                    </div>
                                    <p className="text-sm text-slate-300 font-medium">{text}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer note */}
                    <p className="text-xs text-slate-600">
                        DoorMatry Dormitory & Restaurant Management System
                    </p>
                </div>

                {/* ── RIGHT PANEL (Form) ── */}
                <div className="flex flex-1 items-center justify-center p-6 lg:p-12">
                    <div className="w-full max-w-md">

                        {/* Mobile logo */}
                        <div className="flex items-center gap-3 mb-8 lg:hidden">
                            <img src="/logo.png" alt="Dormitory" className="h-10 w-10 rounded-full object-cover" />
                            <span className="text-xl font-extrabold text-white">Dormitory</span>
                        </div>

                        {/* Glass Card */}
                        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl shadow-black/40 p-8">

                            {/* Tabs */}
                            <div className="mb-8 flex rounded-2xl bg-white/5 border border-white/10 p-1.5">
                                {[
                                    { id: 'register', label: 'Register', icon: User },
                                    { id: 'track', label: 'Track Booking', icon: Search },
                                ].map(({ id, label, icon: Icon }) => (
                                    <button
                                        key={id}
                                        onClick={() => { setTab(id); setErrors({}); }}
                                        className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all duration-300 ${tab === id ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30' : 'text-slate-400 hover:text-slate-200'}`}
                                    >
                                        <Icon size={15} />{label}
                                    </button>
                                ))}
                            </div>

                            {/* ── REGISTER TAB ── */}
                            {tab === 'register' && (
                                <div>
                                    {step < 3 && (
                                        <>
                                            {/* Step header */}
                                            <div className="mb-6">
                                                <Steps current={step} total={3} />
                                                <h2 className="mt-4 text-xl font-extrabold text-white">{step < 3 ? stepTitles[step] : 'Done!'}</h2>
                                                <p className="text-xs text-slate-400 mt-0.5">Step {step + 1} of 3</p>
                                            </div>
                                        </>
                                    )}

                                    {/* Step content */}
                                    {renderStep()}

                                    {/* Navigation Buttons */}
                                    {step < 3 && (
                                        <div className="mt-6 flex gap-3">
                                            {step > 0 && (
                                                <button
                                                    onClick={back}
                                                    className="flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
                                                >
                                                    <ChevronLeft size={16} /> Back
                                                </button>
                                            )}
                                            {step < 2 ? (
                                                <button
                                                    onClick={next}
                                                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-500 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:from-brand-500 hover:to-brand-400 active:scale-95"
                                                >
                                                    Continue <ChevronRight size={16} />
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={handleSubmit}
                                                    disabled={submitting}
                                                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 py-3 text-sm font-bold text-white shadow-lg transition hover:from-emerald-500 hover:to-emerald-400 active:scale-95 disabled:opacity-60"
                                                >
                                                    {submitting ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : <><Check size={16} /> Confirm Registration</>}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ── TRACK BOOKING TAB ── */}
                            {tab === 'track' && (
                                <div className="space-y-6 animate-fade-in">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-white">Track Your Booking</h2>
                                        <p className="text-xs text-slate-400 mt-0.5">Enter your registered mobile number</p>
                                    </div>

                                    <Field label="Mobile Number" icon={Phone} error={trackError}>
                                        <input
                                            className={inputCls}
                                            placeholder="Enter 10-digit mobile"
                                            maxLength={10}
                                            value={trackMobile}
                                            onChange={e => { setTrackMobile(e.target.value.replace(/\D/, '')); setTrackError(''); }}
                                            onKeyDown={e => e.key === 'Enter' && handleTrack()}
                                        />
                                    </Field>

                                    <button
                                        onClick={handleTrack}
                                        disabled={trackLoading}
                                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg transition hover:from-brand-500 hover:to-indigo-500 active:scale-95 disabled:opacity-60"
                                    >
                                        {trackLoading ? <><Loader2 size={16} className="animate-spin" /> Searching...</> : <><Search size={16} /> Find My Booking</>}
                                    </button>

                                    {trackResult && (
                                        <div className="space-y-3 animate-slide-up">
                                            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                                                <CheckCircle2 size={14} />
                                                {trackResult.length} booking{trackResult.length !== 1 ? 's' : ''} found
                                            </div>
                                            {trackResult.map((b, i) => <BookingCard key={b._id} booking={b} idx={i} />)}
                                        </div>
                                    )}

                                    {/* Guest Home link */}
                                    <div className="pt-4 border-t border-white/10 text-center">
                                        <p className="text-xs text-slate-500">New to DoorMatry?</p>
                                        <button
                                            onClick={() => setTab('register')}
                                            className="mt-1 text-sm font-bold text-brand-400 hover:text-brand-300 transition-colors"
                                        >
                                            Register for a Stay →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Back to staff login */}
                        <div className="mt-6 text-center">
                            <a href="/login" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                                <Home size={12} /> Staff Login
                            </a>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
