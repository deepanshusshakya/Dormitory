const Guest = require('../models/Guest');
const Bed = require('../models/Bed');
const Room = require('../models/Room');
const crypto = require('crypto');
const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

// Ensure exports directory exists
const EXPORTS_DIR = path.join(__dirname, '..', 'exports');
if (!fs.existsSync(EXPORTS_DIR)) {
    fs.mkdirSync(EXPORTS_DIR, { recursive: true });
}
const EXCEL_PATH = path.join(EXPORTS_DIR, 'guests.xlsx');

// Helper: Regenerate Excel file with ALL current guests
const regenerateGuestExcel = async () => {
    try {
        const guests = await Guest.find({}).populate({
            path: 'bed',
            populate: { path: 'room', select: 'roomNumber category' }
        }).sort({ createdAt: -1 });

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Dormitory Management System';
        workbook.created = new Date();

        const sheet = workbook.addWorksheet('Guest Check-ins', {
            pageSetup: { fitToPage: true, orientation: 'landscape' }
        });

        // Column definitions
        sheet.columns = [
            { header: 'Sr.', key: 'sr', width: 6 },
            { header: 'Full Name', key: 'fullName', width: 24 },
            { header: 'Mobile', key: 'mobileNumber', width: 14 },
            { header: 'Gender', key: 'gender', width: 10 },
            { header: 'City / State', key: 'cityState', width: 20 },
            { header: 'ID Type', key: 'idType', width: 12 },
            { header: 'ID Number', key: 'idNumber', width: 16 },
            { header: 'No. of Guests', key: 'numberOfGuests', width: 13 },
            { header: 'Room No.', key: 'roomNumber', width: 10 },
            { header: 'Bed No.', key: 'bedNumber', width: 10 },
            { header: 'Room Type', key: 'roomCategory', width: 12 },
            { header: 'Coupon Code', key: 'couponCode', width: 18 },
            { header: 'Check-In', key: 'checkIn', width: 20 },
            { header: 'Expected Check-Out', key: 'expectedCheckOut', width: 22 },
            { header: 'Actual Check-Out', key: 'actualCheckOut', width: 22 },
            { header: 'Purpose of Stay', key: 'purposeOfStay', width: 24 },
            { header: 'Breakfast', key: 'breakfast', width: 10 },
            { header: 'Lunch', key: 'lunch', width: 10 },
            { header: 'Dinner', key: 'dinner', width: 10 },
            { header: 'Payment', key: 'paymentStatus', width: 13 },
            { header: 'Status', key: 'status', width: 13 },
        ];

        // Style header row
        const headerRow = sheet.getRow(1);
        headerRow.height = 22;
        headerRow.eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1E3A8A' } };
            cell.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
            cell.border = {
                bottom: { style: 'medium', color: { argb: 'FFFFFF' } }
            };
        });

        // Add data rows
        guests.forEach((g, idx) => {
            const row = sheet.addRow({
                sr: idx + 1,
                fullName: g.fullName,
                mobileNumber: g.mobileNumber,
                gender: g.gender,
                cityState: g.cityState || '',
                idType: g.idType || '',
                idNumber: g.idNumber || '',
                numberOfGuests: g.numberOfGuests || 1,
                roomNumber: g.bed?.room?.roomNumber || 'N/A',
                bedNumber: g.bed?.bedNumber || 'N/A',
                roomCategory: g.bed?.room?.category || 'N/A',
                couponCode: g.couponCode,
                checkIn: g.checkInDateTime ? new Date(g.checkInDateTime).toLocaleString('en-IN') : '',
                expectedCheckOut: g.expectedCheckOutDateTime ? new Date(g.expectedCheckOutDateTime).toLocaleString('en-IN') : '',
                actualCheckOut: g.actualCheckOutDateTime ? new Date(g.actualCheckOutDateTime).toLocaleString('en-IN') : 'Still Active',
                purposeOfStay: g.purposeOfStay || '',
                breakfast: g.mealPreference?.breakfast ? 'Yes' : 'No',
                lunch: g.mealPreference?.lunch ? 'Yes' : 'No',
                dinner: g.mealPreference?.dinner ? 'Yes' : 'No',
                paymentStatus: g.paymentStatus,
                status: g.status,
            });

            // Alternate row color
            const rowFill = idx % 2 === 0
                ? { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F0F4FF' } }
                : { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF' } };

            row.eachCell({ includeEmpty: true }, (cell, colNum) => {
                cell.fill = rowFill;
                cell.alignment = { vertical: 'middle', horizontal: colNum <= 2 ? 'left' : 'center', wrapText: false };
                cell.font = { size: 10 };
            });

            // Color status cell
            const statusCell = row.getCell('status');
            if (g.status === 'Active') {
                statusCell.font = { bold: true, color: { argb: '059669' }, size: 10 };
            } else {
                statusCell.font = { bold: true, color: { argb: '6B7280' }, size: 10 };
            }

            // Color payment cell
            const payCell = row.getCell('paymentStatus');
            if (g.paymentStatus === 'Paid') {
                payCell.font = { bold: true, color: { argb: '059669' }, size: 10 };
            } else {
                payCell.font = { bold: true, color: { argb: 'D97706' }, size: 10 };
            }

            row.height = 18;
        });

        // Freeze top header row
        sheet.views = [{ state: 'frozen', ySplit: 1 }];

        // Auto-filter on header row
        sheet.autoFilter = { from: 'A1', to: 'U1' };

        await workbook.xlsx.writeFile(EXCEL_PATH);
    } catch (err) {
        console.error('[Auto-Excel] Failed to regenerate guest Excel:', err.message);
    }
};

// Helper to generate a unique coupon code
const generateCouponCode = () => {
    return 'DM-' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString('hex').toUpperCase();
};

// @desc    Register / Check-in a Guest
// @route   POST /api/guests
// @access  Public (Guest self-registration) / Private (Reception check-in)
exports.checkInGuest = async (req, res) => {
    try {
        const {
            fullName,
            mobileNumber,
            idType,
            idNumber,
            gender,
            numberOfGuests,
            cityState,
            expectedCheckOutDateTime,
            bedId, // Optional. If not provided (public register), we assign automatically
            purposeOfStay,
            mealPreference,
            paymentStatus
        } = req.body;

        let targetBedId = bedId;

        // If bed is not specified (e.g. self-registration from QR code/link)
        if (!targetBedId) {
            // Find an available Standard bed
            // Get standard rooms first
            const standardRooms = await Room.find({ category: 'Standard' });
            const roomIds = standardRooms.map(r => r._id);

            let availableBed = null;
            if (roomIds.length > 0) {
                availableBed = await Bed.findOne({ room: { $in: roomIds }, isOccupied: false });
            }

            // If no standard bed. Find ANY available bed
            if (!availableBed) {
                availableBed = await Bed.findOne({ isOccupied: false });
            }

            if (!availableBed) {
                return res.status(400).json({
                    success: false,
                    message: 'No beds are currently available. Please contact Reception/Admin.'
                });
            }

            targetBedId = availableBed._id;
        }

        // Check if the assigned bed is occupied
        const bed = await Bed.findById(targetBedId);
        if (!bed) {
            return res.status(404).json({ success: false, message: 'Assigned Bed not found' });
        }
        if (bed.isOccupied) {
            return res.status(400).json({ success: false, message: 'The assigned bed is already occupied' });
        }

        // Generate coupon code
        const couponCode = generateCouponCode();

        // Create guest
        const guest = await Guest.create({
            fullName,
            mobileNumber,
            idType: idType || 'None',
            idNumber: idNumber || '',
            gender,
            numberOfGuests: numberOfGuests || 1,
            cityState,
            checkInDateTime: req.body.checkInDateTime || Date.now(),
            expectedCheckOutDateTime,
            bed: targetBedId,
            purposeOfStay,
            mealPreference: {
                breakfast: !!(mealPreference && mealPreference.breakfast),
                lunch: !!(mealPreference && mealPreference.lunch),
                dinner: !!(mealPreference && mealPreference.dinner)
            },
            paymentStatus: paymentStatus || 'Pending',
            status: 'Active',
            couponCode
        });

        // Mark bed as occupied and set currentGuest
        bed.isOccupied = true;
        bed.currentGuest = guest._id;
        await bed.save();

        // Populate bed and room info
        const populatedGuest = await Guest.findById(guest._id).populate({
            path: 'bed',
            populate: { path: 'room', select: 'roomNumber category' }
        });

        res.status(201).json({
            success: true,
            data: populatedGuest
        });

        // Auto-regenerate Excel non-blocking (fire and forget)
        regenerateGuestExcel();
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get all guests (active & history) with filters & search
// @route   GET /api/guests
// @access  Private (Admins & Reception)
exports.getGuests = async (req, res) => {
    try {
        const { search, status, paymentStatus, page = 1, limit = 10 } = req.query;

        const query = {};

        // Filter by status (Active / CheckedOut)
        if (status) query.status = status;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        // Search filter
        if (search) {
            // Find beds/rooms that match the search string (to support roomNumber search)
            const matchingRooms = await Room.find({ roomNumber: new RegExp(search, 'i') });
            const matchingRoomIds = matchingRooms.map(r => r._id);
            const matchingBeds = await Bed.find({
                $or: [
                    { room: { $in: matchingRoomIds } },
                    { bedNumber: new RegExp(search, 'i') }
                ]
            });
            const matchingBedIds = matchingBeds.map(b => b._id);

            query.$or = [
                { fullName: new RegExp(search, 'i') },
                { mobileNumber: new RegExp(search, 'i') },
                { idNumber: new RegExp(search, 'i') },
                { bed: { $in: matchingBedIds } }
            ];
        }

        const skipIndex = (page - 1) * limit;

        const total = await Guest.countDocuments(query);
        const guests = await Guest.find(query)
            .populate({
                path: 'bed',
                populate: { path: 'room', select: 'roomNumber category' }
            })
            .sort({ createdAt: -1 })
            .skip(skipIndex)
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            count: guests.length,
            total,
            pages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            data: guests
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get Guest by ID
// @route   GET /api/guests/:id
// @access  Private (Admins & Reception & Restaurant)
exports.getGuestById = async (req, res) => {
    try {
        const guest = await Guest.findById(req.params.id).populate({
            path: 'bed',
            populate: { path: 'room', select: 'roomNumber category' }
        });

        if (!guest) {
            return res.status(404).json({ success: false, message: 'Guest not found' });
        }

        res.status(200).json({ success: true, data: guest });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get Guest by Coupon (for scan)
// @route   GET /api/guests/coupon/:couponCode
// @access  Private (Admins & Restaurant)
exports.getGuestByCoupon = async (req, res) => {
    try {
        const guest = await Guest.findOne({ couponCode: req.params.couponCode }).populate({
            path: 'bed',
            populate: { path: 'room', select: 'roomNumber category' }
        });

        if (!guest) {
            return res.status(404).json({ success: false, message: 'Invalid coupon code' });
        }

        res.status(200).json({ success: true, data: guest });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Public booking lookup by mobile number (for self-service guests)
// @route   GET /api/guests/lookup/:mobile
// @access  Public
exports.lookupByMobile = async (req, res) => {
    try {
        const { mobile } = req.params;

        const guests = await Guest.find({ mobileNumber: mobile })
            .populate({ path: 'bed', populate: { path: 'room', select: 'roomNumber category' } })
            .sort({ createdAt: -1 })
            .limit(5);

        if (!guests.length) {
            return res.status(404).json({ success: false, message: 'No booking found for this mobile number.' });
        }

        // Return safe subset of fields only
        const safeData = guests.map(g => ({
            _id: g._id,
            fullName: g.fullName,
            status: g.status,
            couponCode: g.couponCode,
            checkInDateTime: g.checkInDateTime,
            expectedCheckOutDateTime: g.expectedCheckOutDateTime,
            actualCheckOutDateTime: g.actualCheckOutDateTime,
            mealPreference: g.mealPreference,
            paymentStatus: g.paymentStatus,
            bed: g.bed ? {
                bedNumber: g.bed.bedNumber,
                room: g.bed.room ? { roomNumber: g.bed.room.roomNumber, category: g.bed.room.category } : null
            } : null
        }));

        res.status(200).json({ success: true, data: safeData });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Update Guest details
// @route   PUT /api/guests/:id
// @access  Private (Admins & Reception)
exports.updateGuest = async (req, res) => {
    try {
        const { bedId } = req.body;
        let guest = await Guest.findById(req.params.id);

        if (!guest) {
            return res.status(404).json({ success: false, message: 'Guest not found' });
        }

        // Handle Bed Change
        if (bedId && bedId.toString() !== guest.bed.toString()) {
            // Check if new bed is occupied
            const newBed = await Bed.findById(bedId);
            if (!newBed) {
                return res.status(404).json({ success: false, message: 'New Bed not found' });
            }
            if (newBed.isOccupied) {
                return res.status(400).json({ success: false, message: 'New Bed is already occupied' });
            }

            // Vacate old bed
            await Bed.findByIdAndUpdate(guest.bed, { isOccupied: false, currentGuest: null });

            // Occupy new bed
            newBed.isOccupied = true;
            newBed.currentGuest = guest._id;
            await newBed.save();
        }

        // Update guest document
        guest = await Guest.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        }).populate({
            path: 'bed',
            populate: { path: 'room', select: 'roomNumber category' }
        });

        res.status(200).json({ success: true, data: guest });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Checkout Guest
// @route   POST /api/guests/:id/checkout
// @access  Private (Admins & Reception)
exports.checkOutGuest = async (req, res) => {
    try {
        const guest = await Guest.findById(req.params.id);

        if (!guest) {
            return res.status(404).json({ success: false, message: 'Guest not found' });
        }

        if (guest.status === 'CheckedOut') {
            return res.status(400).json({ success: false, message: 'Guest is already checked out' });
        }

        // Update guest status
        guest.status = 'CheckedOut';
        guest.actualCheckOutDateTime = Date.now();
        await guest.save();

        // Free the bed associated with the guest
        await Bed.findByIdAndUpdate(guest.bed, {
            isOccupied: false,
            currentGuest: null
        });

        const populatedGuest = await Guest.findById(guest._id).populate({
            path: 'bed',
            populate: { path: 'room', select: 'roomNumber category' }
        });

        res.status(200).json({
            success: true,
            message: 'Guest successfully checked out, assignment bed is now available.',
            data: populatedGuest
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Delete Guest history
// @route   DELETE /api/guests/:id
// @access  Private (Super Admin)
exports.deleteGuest = async (req, res) => {
    try {
        const guest = await Guest.findById(req.params.id);

        if (!guest) {
            return res.status(404).json({ success: false, message: 'Guest not found' });
        }

        // If guest is currently active, free the bed first
        if (guest.status === 'Active') {
            await Bed.findByIdAndUpdate(guest.bed, {
                isOccupied: false,
                currentGuest: null
            });
        }

        await Guest.deleteOne({ _id: guest._id });

        res.status(200).json({
            success: true,
            message: 'Guest record deleted successfully.'
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
