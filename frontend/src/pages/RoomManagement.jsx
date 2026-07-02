import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
    Bed,
    Plus,
    Trash2,
    Info,
    FolderPlus,
    Sparkles,
    RefreshCw
} from 'lucide-react';

const RoomManagement = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    // Add Room Modal states
    const [showAddForm, setShowAddForm] = useState(false);
    const [roomNumber, setRoomNumber] = useState('');
    const [category, setCategory] = useState('Standard');
    const [capacity, setCapacity] = useState(4);
    const [pricePerNight, setPricePerNight] = useState(500);
    const [submitError, setSubmitError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const res = await api.get('/rooms');
            if (res.data.success) {
                setRooms(res.data.data);
            }
        } catch (err) {
            console.error('Failed to fetch rooms', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    const handleAddRoom = async (e) => {
        e.preventDefault();
        if (!roomNumber) {
            setSubmitError('Please enter room number/label');
            return;
        }

        setSubmitError('');
        setIsSubmitting(true);

        try {
            const res = await api.post('/rooms', {
                roomNumber,
                category,
                capacity: parseInt(capacity),
                pricePerNight: parseInt(pricePerNight)
            });
            if (res.data.success) {
                // Clear and close
                setRoomNumber('');
                setCategory('Standard');
                setCapacity(4);
                setPricePerNight(500);
                setShowAddForm(false);
                fetchRooms();
            }
        } catch (err) {
            setSubmitError(err.response?.data?.message || 'Failed to create room');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteRoom = async (roomId, roomLabel) => {
        if (!window.confirm(`Are you sure you want to delete Room ${roomLabel} and all its beds?`)) return;

        try {
            const res = await api.delete(`/rooms/${roomId}`);
            if (res.data.success) {
                alert(res.data.message);
                fetchRooms();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete room');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight dark:text-white text-slate-900">Room & Bed Layouts</h1>
                    <p className="text-slate-500 mt-1 dark:text-slate-400">Configure room types, beds and audit real-time guest assignments.</p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={fetchRooms}
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80"
                    >
                        <RefreshCw size={16} />
                    </button>

                    <button
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-500 focus:outline-none"
                    >
                        <Plus size={16} />
                        <span>Add Room Unit</span>
                    </button>
                </div>
            </div>

            {/* Add Room Modal / Slider */}
            {showAddForm && (
                <div className="glass-panel border-brand-200/50 p-6 rounded-2xl animate-fade-in dark:border-slate-800/30">
                    <div className="mb-4 flex items-center gap-1.5 text-brand-600 dark:text-brand-400">
                        <FolderPlus size={20} />
                        <h3 className="font-bold text-lg">Define New Room Properties</h3>
                    </div>

                    <form onSubmit={handleAddRoom} className="grid gap-6 grid-cols-1 md:grid-cols-4 items-end">

                        {/* Room Name/No */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Room Number/Label</label>
                            <input
                                type="text"
                                placeholder="e.g. 101, Dorm A"
                                value={roomNumber}
                                onChange={(e) => setRoomNumber(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100"
                            />
                        </div>

                        {/* Category */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Room Category</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100"
                            >
                                <option value="Standard">Standard (Single/Double)</option>
                                <option value="Deluxe">Deluxe Room</option>
                                <option value="Dormitory Suite">Dormitory Suite (Multi-bed)</option>
                            </select>
                        </div>

                        {/* Capacity (auto-bed count) */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Bed Capacity (Auto-generated)</label>
                            <input
                                type="number"
                                min="1"
                                max="24"
                                value={capacity}
                                onChange={(e) => setCapacity(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100"
                            />
                        </div>

                        {/* Price Per Bed */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Price Per Night (₹)</label>
                            <input
                                type="number"
                                min="0"
                                value={pricePerNight}
                                onChange={(e) => setPricePerNight(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100"
                            />
                        </div>

                        {/* Submit */}
                        <div className="md:col-span-4 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/40">
                            {submitError && (
                                <span className="text-xs font-semibold text-rose-500">{submitError}</span>
                            )}
                            <div className="flex gap-2 ml-auto">
                                <button
                                    type="button"
                                    onClick={() => setShowAddForm(false)}
                                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-500/10 hover:bg-brand-500 disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Creating Layout...' : 'Save & Generate Beds'}
                                </button>
                            </div>
                        </div>

                    </form>
                </div>
            )}

            {/* Main Grid View */}
            {loading ? (
                <div className="flex h-64 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
                </div>
            ) : rooms.length > 0 ? (
                <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
                    {rooms.map((room) => {
                        const occupiedCount = room.beds.filter(b => b.isOccupied).length;
                        const availableCount = room.beds.length - occupiedCount;
                        const occupancyRate = ((occupiedCount / room.beds.length) * 100).toFixed(0);

                        return (
                            <div key={room._id} className="glass-card rounded-3xl p-6 flex flex-col justify-between hover:shadow-lg transition duration-200">

                                {/* Room title & Delete details */}
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white">Room {room.roomNumber}</h3>
                                            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                                                {room.category}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400">
                                            Standard bed rate: ₹{room.beds[0]?.pricePerNight || 500} / night
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => handleDeleteRoom(room._id, room.roomNumber)}
                                        className="rounded-xl bg-slate-50 p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:bg-slate-850 dark:hover:bg-rose-950/20 transition-all"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                {/* Progress bar */}
                                <div className="my-5 space-y-1.5">
                                    <div className="flex items-center justify-between text-xs font-semibold">
                                        <span className="text-slate-500 dark:text-slate-400">Occupied beds:</span>
                                        <span className="text-slate-800 dark:text-slate-200">
                                            {occupiedCount} / {room.capacity} ({occupancyRate}%)
                                        </span>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-300 ${occupiedCount === room.capacity
                                                    ? 'bg-rose-500'
                                                    : occupiedCount > 0
                                                        ? 'bg-brand-500'
                                                        : 'bg-emerald-500'
                                                }`}
                                            style={{ width: `${occupancyRate}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Beds occupation Grid */}
                                <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                                    {room.beds.map((bed) => {
                                        return (
                                            <div
                                                key={bed._id}
                                                className={`rounded-xl p-3 border text-center transition flex flex-col justify-between min-h-[90px] ${bed.isOccupied
                                                        ? 'bg-rose-50/40 border-rose-200 dark:bg-rose-950/10 dark:border-rose-900/30'
                                                        : 'bg-emerald-50/40 border-emerald-250 dark:bg-emerald-950/10 dark:border-emerald-900/30'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <Bed size={14} className={bed.isOccupied ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'} />
                                                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-350">{bed.bedNumber}</span>
                                                </div>

                                                {bed.isOccupied && bed.currentGuest ? (
                                                    <div className="text-[10px] space-y-0.5 mt-2">
                                                        <p className="font-bold text-slate-800 dark:text-slate-200 truncate" title={bed.currentGuest.fullName}>
                                                            {bed.currentGuest.fullName}
                                                        </p>
                                                        <p className="text-slate-400 truncate">
                                                            Checkin: {new Date(bed.currentGuest.checkInDateTime).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-3">
                                                        Available
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center rounded-3xl border border-dashed border-slate-200 p-12 dark:border-slate-800">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-400 dark:bg-slate-900 dark:text-slate-600 mb-4">
                        <Sparkles size={20} />
                    </div>
                    <h3 className="text-lg font-bold dark:text-white mb-1">No Rooms Defined</h3>
                    <p className="text-slate-400 text-sm max-w-sm mx-auto mb-6">Create a room layout definition to auto-generate beds and allow occupancy management.</p>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-brand-500"
                    >
                        Configure First Room
                    </button>
                </div>
            )}

            {/* Info card */}
            <div className="flex items-center gap-3 rounded-2xl bg-brand-50 border border-brand-100 p-4 text-brand-850 dark:bg-slate-900/50 dark:border-slate-800/40 dark:text-brand-300">
                <Info size={16} className="shrink-0" />
                <p className="text-xs">
                    Deleting a room will automatically purge all beds. The system prevents removing rooms when one or more beds are occupied.
                </p>
            </div>

        </div>
    );
};

export default RoomManagement;
