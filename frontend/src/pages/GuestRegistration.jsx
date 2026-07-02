import React, { useEffect, useState, useRef } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import {
    UserPlus,
    Bed,
    Smartphone,
    HelpCircle,
    FileText,
    Utensils,
    CreditCard,
    QrCode,
    Printer,
    ChevronRight,
    Sparkles,
    Ticket
} from 'lucide-react';

const GuestRegistration = () => {
    const { isAuthenticated } = useAuth();

    // Registration Form States
    const [fullName, setFullName] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [gender, setGender] = useState('');
    const [idType, setIdType] = useState('None');
    const [idNumber, setIdNumber] = useState('');
    const [numberOfGuests, setNumberOfGuests] = useState(1);
    const [cityState, setCityState] = useState('');
    const [expectedCheckOutDateTime, setExpectedCheckOutDateTime] = useState('');
    const [purposeOfStay, setPurposeOfStay] = useState('');
    const [mealPreference, setMealPreference] = useState({
        breakfast: false,
        lunch: false,
        dinner: false
    });
    const [paymentStatus, setPaymentStatus] = useState('Pending');
    const [bedId, setBedId] = useState('');

    // Lists
    const [availableBeds, setAvailableBeds] = useState([]);
    const [loadingBeds, setLoadingBeds] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Success states
    const [registeredGuest, setRegisteredGuest] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');

    const ticketRef = useRef();

    useEffect(() => {
        // Only load list of beds if logged in as staff
        if (isAuthenticated) {
            const fetchAvailableBeds = async () => {
                setLoadingBeds(true);
                try {
                    const res = await api.get('/rooms/available-beds');
                    if (res.data.success) {
                        setAvailableBeds(res.data.data);
                    }
                } catch (err) {
                    console.error('Failed to get available beds', err);
                } finally {
                    setLoadingBeds(false);
                }
            };

            fetchAvailableBeds();
        }
    }, [isAuthenticated, registeredGuest]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!fullName || !mobileNumber || !gender || !cityState || !expectedCheckOutDateTime || !purposeOfStay) {
            setErrorMsg('Please populate all required fields marked with *');
            return;
        }

        setErrorMsg('');
        setIsSubmitting(true);

        try {
            // endpoints: POST /guests/register for public, POST /guests for logged in staff
            const endpoint = isAuthenticated ? '/guests' : '/guests/register';

            const payload = {
                fullName,
                mobileNumber,
                gender,
                idType,
                idNumber,
                numberOfGuests: parseInt(numberOfGuests),
                cityState,
                expectedCheckOutDateTime: new Date(expectedCheckOutDateTime),
                purposeOfStay,
                mealPreference,
                paymentStatus,
                bedId: bedId || undefined
            };

            const res = await api.post(endpoint, payload);

            if (res.data.success) {
                setRegisteredGuest(res.data.data);
                setErrorMsg('');

                // Trigger confetti
                confetti({
                    particleCount: 150,
                    spread: 80,
                    origin: { y: 0.6 }
                });

                // Reset form
                resetForm();
            }
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Registration failed. Please consult check-in desk.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setFullName('');
        setMobileNumber('');
        setGender('');
        setIdType('None');
        setIdNumber('');
        setNumberOfGuests(1);
        setCityState('');
        setExpectedCheckOutDateTime('');
        setPurposeOfStay('');
        setMealPreference({ breakfast: false, lunch: false, dinner: false });
        setPaymentStatus('Pending');
        setBedId('');
    };

    const printTicket = () => {
        const printContent = ticketRef.current.innerHTML;
        const originalContent = document.body.innerHTML;

        // Simple custom print window style logic
        const win = window.open('', '', 'height=600,width=800');
        win.document.write('<html><head><title>DoorMatry Stay Ticket</title>');
        win.document.write('<style>');
        win.document.write('body { font-family: sans-serif; padding: 30px; text-align: center; color: #334155; }');
        win.document.write('.ticket-box { border: 2px dashed #cbd5e1; padding: 25px; border-radius: 16px; display: inline-block; max-width: 450px; text-align: left; }');
        win.document.write('.title { font-size: 20px; font-weight: bold; color: #1e3a8a; text-align: center; margin-bottom: 20px; }');
        win.document.write('.detail { font-size: 14px; margin-bottom: 8px; }');
        win.document.write('.qr-box { margin: 20px auto; text-align: center; }');
        win.document.write('.label { font-weight: bold; }');
        win.document.write('</style></head><body>');
        win.document.write(printContent);
        win.document.write('</body></html>');

        win.document.close();
        win.print();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">

            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight dark:text-white text-slate-900">
                    {isAuthenticated ? 'Reception Check-in Registry' : 'Guest Self-Registration'}
                </h1>
                <p className="text-slate-500 mt-1 dark:text-slate-400">
                    {isAuthenticated
                        ? 'Manually check-in a guest and allocate room beds directly'
                        : 'Fill in details below to check-in. The system will auto-allocate an available bed and issues a meal coupon.'}
                </p>
            </div>

            {/* Confirmation Screen / QR Code Generated */}
            {registeredGuest ? (
                <div className="glass-card rounded-3xl p-8 border-brand-200 shadow-xl max-w-xl mx-auto text-center space-y-6">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                        <Sparkles size={28} />
                    </div>

                    <div className="space-y-1">
                        <h2 className="text-2xl font-extrabold dark:text-white">Registration Successful!</h2>
                        <p className="text-sm text-slate-400">Your stay has been recorded. Scan or present the QR code below at the dining counter.</p>
                    </div>

                    {/* Ticket layout content */}
                    <div ref={ticketRef} className="mx-auto p-6 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 text-left dark:border-slate-800 dark:bg-slate-900/10">
                        <div className="ticket-box">
                            <div className="title flex items-center justify-center gap-1.5 font-extrabold text-brand-600 text-lg border-b border-slate-200 pb-3 mb-4 dark:border-slate-800 dark:text-brand-400">
                                <Ticket size={20} />
                                <span>DOORMATRY STAY TICKET</span>
                            </div>

                            <div className="space-y-2.5 text-sm">
                                <div><span className="label font-semibold text-slate-500 dark:text-slate-400">Guest Name:</span> <span className="font-bold text-slate-800 dark:text-slate-100">{registeredGuest.fullName}</span></div>
                                <div><span className="label font-semibold text-slate-500 dark:text-slate-400">Mobile No:</span> <span className="text-slate-800 dark:text-slate-200">{registeredGuest.mobileNumber}</span></div>
                                <div>
                                    <span className="label font-semibold text-slate-500 dark:text-slate-400">Bed Allocation: </span>
                                    <span className="font-bold text-brand-600 dark:text-brand-400">
                                        Room {registeredGuest.bed?.room?.roomNumber} - {registeredGuest.bed?.bedNumber}
                                    </span>
                                </div>
                                <div>
                                    <span className="label font-semibold text-slate-500 dark:text-slate-400">Checkin Date:</span> <span className="text-slate-800 dark:text-slate-200">{new Date(registeredGuest.checkInDateTime).toLocaleString()}</span>
                                </div>
                                <div>
                                    <span className="label font-semibold text-slate-500 dark:text-slate-400">Expected checkout:</span> <span className="text-slate-800 dark:text-slate-200">{new Date(registeredGuest.expectedCheckOutDateTime).toLocaleString()}</span>
                                </div>
                                <div>
                                    <span className="label font-semibold text-slate-500 dark:text-slate-400">Coupon Token:</span> <span className="font-mono text-xs font-bold text-slate-700 bg-slate-150 px-2 py-0.5 rounded dark:bg-slate-800 dark:text-slate-300">{registeredGuest.couponCode}</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5 pt-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Eligible meals:</span>
                                    {registeredGuest.mealPreference?.breakfast && <span className="rounded bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-600 dark:bg-brand-950/50">Breakfast</span>}
                                    {registeredGuest.mealPreference?.lunch && <span className="rounded bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-600 dark:bg-brand-950/50">Lunch</span>}
                                    {registeredGuest.mealPreference?.dinner && <span className="rounded bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-600 dark:bg-brand-950/50">Dinner</span>}
                                </div>
                            </div>

                            {/* QR Code Container */}
                            <div className="qr-box mt-6 flex flex-col items-center justify-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100 max-w-[200px] mx-auto">
                                <QRCodeSVG value={registeredGuest.couponCode} size={150} />
                                <span className="text-[10px] font-bold text-slate-400 mt-2 tracking-widest uppercase">Meal Verification coupon</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={() => setRegisteredGuest(null)}
                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-850 dark:text-slate-400 dark:hover:bg-slate-900"
                        >
                            Check-in Another Guest
                        </button>
                        <button
                            onClick={printTicket}
                            className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-brand-500/10 hover:bg-brand-500"
                        >
                            <Printer size={16} />
                            <span>Print Coupon Ticket</span>
                        </button>
                    </div>
                </div>
            ) : (
                /* Check-in Input Form */
                <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-8 shadow-xl space-y-6">
                    {errorMsg && (
                        <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 text-sm text-rose-700 dark:bg-rose-950/10 dark:border-rose-900/20 dark:text-rose-400">
                            {errorMsg}
                        </div>
                    )}

                    <div className="grid gap-6 grid-cols-1 md:grid-cols-2">

                        {/* Primary Guest detail card */}
                        <div className="space-y-4 md:col-span-2">
                            <h3 className="text-sm font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest flex items-center gap-2">
                                <UserPlus size={16} />
                                <span>Primary Guest Credentials</span>
                            </h3>
                            <hr className="border-slate-100 dark:border-slate-800/40" />
                        </div>

                        {/* Name */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Full Name *</label>
                            <input
                                type="text"
                                placeholder="John Doe"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            />
                        </div>

                        {/* Mobile */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Mobile Number *</label>
                            <div className="relative">
                                <input
                                    type="tel"
                                    placeholder="9876543210"
                                    value={mobileNumber}
                                    onChange={(e) => setMobileNumber(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pl-10 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                                />
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <Smartphone size={16} />
                                </span>
                            </div>
                        </div>

                        {/* Gender */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Gender *</label>
                            <select
                                value={gender}
                                onChange={(e) => setGender(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        {/* ID Type */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Govt ID Type (Optional)</label>
                            <select
                                value={idType}
                                onChange={(e) => setIdType(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            >
                                <option value="None">None</option>
                                <option value="Aadhaar">Aadhaar/UIDAI</option>
                                <option value="Passport">Passport</option>
                                <option value="VoterID">Voter ID</option>
                                <option value="DrivingLicense">Driving License</option>
                            </select>
                        </div>

                        {/* ID Number */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">ID Document Number</label>
                            <input
                                type="text"
                                placeholder="Enter ID Reference Number"
                                value={idNumber}
                                onChange={(e) => setIdNumber(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            />
                        </div>

                        {/* Number of accompanying guests */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Total Accompanying Guests *</label>
                            <input
                                type="number"
                                min="1"
                                value={numberOfGuests}
                                onChange={(e) => setNumberOfGuests(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            />
                        </div>

                        {/* Origin City / State */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Origin City & State *</label>
                            <input
                                type="text"
                                placeholder="e.g. Mumbai, Maharashtra"
                                value={cityState}
                                onChange={(e) => setCityState(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            />
                        </div>

                        {/* Expected Checkout Date */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Expected Check-out Date & Time *</label>
                            <input
                                type="datetime-local"
                                value={expectedCheckOutDateTime}
                                onChange={(e) => setExpectedCheckOutDateTime(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            />
                        </div>

                        {/* Allocation, Meal & stayed specifications */}
                        <div className="space-y-4 md:col-span-2 pt-4">
                            <h3 className="text-sm font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest flex items-center gap-2">
                                <Bed size={16} />
                                <span>Stay & Meal Configurations</span>
                            </h3>
                            <hr className="border-slate-100 dark:border-slate-800/40" />
                        </div>

                        {/* Bed Assignment (FOR AUTHORIZED STAFF ONLY) */}
                        {isAuthenticated ? (
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-455">Allocate Bed / Room *</label>
                                <select
                                    value={bedId}
                                    onChange={(e) => setBedId(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                                    disabled={loadingBeds}
                                >
                                    <option value="">-- Choose Available Bed --</option>
                                    {availableBeds.map(b => (
                                        <option key={b._id} value={b._id}>
                                            Room {b.room?.roomNumber} ({b.room?.category}) - {b.bedNumber} | Rate: ₹{b.pricePerNight}/n
                                        </option>
                                    ))}
                                </select>
                                {loadingBeds && <p className="text-[10px] text-slate-400 animate-pulse">Loading active bed statuses...</p>}
                            </div>
                        ) : (
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-550 dark:text-slate-400">Allocated Bed Category</label>
                                <div className="p-3 bg-brand-50/50 rounded-xl text-xs font-semibold text-brand-700 border border-brand-100 dark:bg-slate-900/50 dark:border-slate-800/40 dark:text-brand-300">
                                    Auto-allocated Standard Bed (Allocated by counter reception upon arrival validation code)
                                </div>
                            </div>
                        )}

                        {/* Purpose of Stay */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Purpose of Stay *</label>
                            <input
                                type="text"
                                placeholder="e.g. Business tour, leisure, travel, conference"
                                value={purposeOfStay}
                                onChange={(e) => setPurposeOfStay(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            />
                        </div>

                        {/* Payment Status (Admins only) */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Deposit / Payment Status *</label>
                            <select
                                value={paymentStatus}
                                onChange={(e) => setPaymentStatus(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                                disabled={!isAuthenticated} // Public self registers default to Pending
                            >
                                <option value="Pending">Pending Payment</option>
                                <option value="Paid">Prepaid / Paid</option>
                            </select>
                        </div>

                        {/* Meal Preferences */}
                        <div className="space-y-1.5 md:col-span-2">
                            <label className="text-xs font-bold text-slate-550 dark:text-slate-400 block mb-2">Meal Selection Preferences</label>
                            <div className="flex flex-wrap gap-4">

                                {/* Breakfast */}
                                <label className="flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 cursor-pointer transition select-none hover:bg-slate-100 dark:bg-slate-900/30 dark:border-slate-800/40 dark:hover:bg-slate-900/60">
                                    <input
                                        type="checkbox"
                                        checked={mealPreference.breakfast}
                                        onChange={(e) => setMealPreference({ ...mealPreference, breakfast: e.target.checked })}
                                        className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500"
                                    />
                                    <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        <Utensils size={14} className="text-amber-500" />
                                        <span>Breakfast Service</span>
                                    </div>
                                </label>

                                {/* Lunch */}
                                <label className="flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 cursor-pointer transition select-none hover:bg-slate-100 dark:bg-slate-900/30 dark:border-slate-800/40 dark:hover:bg-slate-900/60">
                                    <input
                                        type="checkbox"
                                        checked={mealPreference.lunch}
                                        onChange={(e) => setMealPreference({ ...mealPreference, lunch: e.target.checked })}
                                        className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500"
                                    />
                                    <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        <Utensils size={14} className="text-emerald-500" />
                                        <span>Lunch Service</span>
                                    </div>
                                </label>

                                {/* Dinner */}
                                <label className="flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 cursor-pointer transition select-none hover:bg-slate-100 dark:bg-slate-900/30 dark:border-slate-800/40 dark:hover:bg-slate-900/60">
                                    <input
                                        type="checkbox"
                                        checked={mealPreference.dinner}
                                        onChange={(e) => setMealPreference({ ...mealPreference, dinner: e.target.checked })}
                                        className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500"
                                    />
                                    <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        <Utensils size={14} className="text-indigo-500" />
                                        <span>Dinner Service</span>
                                    </div>
                                </label>

                            </div>
                        </div>

                    </div>

                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 bg-transparent flex justify-end">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex items-center gap-2 rounded-2xl bg-brand-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 hover:bg-brand-500 disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent inline-block"></span>
                            ) : (
                                <>
                                    <span>Complete Stay Check-in</span>
                                    <ChevronRight size={16} />
                                </>
                            )}
                        </button>
                    </div>

                </form>
            )}

        </div>
    );
};

export default GuestRegistration;
