const Guest = require('../models/Guest');
const Bed = require('../models/Bed');
const Room = require('../models/Room');
const MealLog = require('../models/MealLog');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// Helper to get local date boundaries
const getTodayRange = () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    return { start, end };
};

// @desc    Get dashboard metrics & alerts
// @route   GET /api/reports/dashboard-stats
// @access  Private (Admins & Reception)
exports.getDashboardStats = async (req, res) => {
    try {
        const today = getTodayRange();

        // 1. Total Guests (All history)
        const totalGuests = await Guest.countDocuments({});

        // 2. Current Occupancy (Active guests)
        const currentOccupancy = await Guest.countDocuments({ status: 'Active' });

        // 3. Beds status
        const totalBeds = await Bed.countDocuments({});
        const occupiedBeds = await Bed.countDocuments({ isOccupied: true });
        const availableBeds = totalBeds - occupiedBeds;

        // 4. Today's Checkins
        const todayCheckIns = await Guest.countDocuments({
            checkInDateTime: { $gte: today.start, $lte: today.end }
        });

        // 5. Today's Checkouts (Both scheduled checkouts today or completed checkouts today)
        const todayCheckOuts = await Guest.countDocuments({
            $or: [
                { actualCheckOutDateTime: { $gte: today.start, $lte: today.end } },
                {
                    status: 'Active',
                    expectedCheckOutDateTime: { $gte: today.start, $lte: today.end }
                }
            ]
        });

        // 6. Guests Staying Today
        const stayingToday = await Guest.find({ status: 'Active' })
            .populate({
                path: 'bed',
                populate: { path: 'room', select: 'roomNumber' }
            });

        // 7. Guests with upcoming checkout (in next 48 hours)
        const now = new Date();
        const fortyEightHoursLater = new Date(now.getTime() + 48 * 60 * 60 * 1000);
        const upcomingCheckOuts = await Guest.find({
            status: 'Active',
            expectedCheckOutDateTime: { $gte: now, $lte: fortyEightHoursLater }
        }).populate({
            path: 'bed',
            populate: { path: 'room', select: 'roomNumber' }
        });

        // 8. Low bed availability alert
        const bedAvailabilityRate = totalBeds > 0 ? (availableBeds / totalBeds) : 0;
        const lowBedAlert = availableBeds <= 3 || bedAvailabilityRate < 0.15;

        res.status(200).json({
            success: true,
            data: {
                totalGuests,
                currentOccupancy,
                totalBeds,
                occupiedBeds,
                availableBeds,
                todayCheckIns,
                todayCheckOuts,
                stayingTodayCount: stayingToday.length,
                upcomingCheckOutsCount: upcomingCheckOuts.length,
                upcomingCheckOuts,
                lowBedAlert,
                lowBedAlertMessage: lowBedAlert ? `Alert: Low bed availability! Only ${availableBeds} beds remaining.` : null
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get reports data for stats charts
// @route   GET /api/reports/analytics
// @access  Private (Admins & Reception)
exports.getAnalytics = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default 30 days
        const end = endDate ? new Date(endDate) : new Date();

        // Query guest check-ins in range
        const guests = await Guest.find({
            checkInDateTime: { $gte: start, $lte: end }
        }).populate('bed');

        // Query meal logs in date range
        const mealLogs = await MealLog.find({
            timestamp: { $gte: start, $lte: end }
        });

        // Populate charts data
        // Compute date-wise check-ins, check-outs, revenue, and meals
        const dateMap = {};

        let iterateDate = new Date(start);
        while (iterateDate <= end) {
            const dateStr = iterateDate.toISOString().split('T')[0];
            dateMap[dateStr] = {
                date: dateStr,
                checkIns: 0,
                mealsServed: 0,
                revenue: 0
            };
            iterateDate.setDate(iterateDate.getDate() + 1);
        }

        // Revenue and check-ins aggregate
        guests.forEach(guest => {
            const dateStr = new Date(guest.checkInDateTime).toISOString().split('T')[0];
            if (dateMap[dateStr]) {
                dateMap[dateStr].checkIns += 1;
                // Estimate revenue based on nights stayed * bed price
                const bedPrice = guest.bed ? guest.bed.pricePerNight : 500;
                const checkIn = new Date(guest.checkInDateTime);
                const checkOut = guest.actualCheckOutDateTime ? new Date(guest.actualCheckOutDateTime) : new Date(guest.expectedCheckOutDateTime);
                const nights = Math.max(1, Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24)));
                dateMap[dateStr].revenue += (nights * bedPrice);
            }
        });

        // Meals aggregate
        mealLogs.forEach(log => {
            if (dateMap[log.servedDate]) {
                dateMap[log.servedDate].mealsServed += 1;
            }
        });

        const chartData = Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));

        res.status(200).json({
            success: true,
            data: chartData
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Export Guest reports as PDF
// @route   GET /api/reports/export/pdf
// @access  Private (Admins & Reception)
exports.exportPDF = async (req, res) => {
    try {
        const doc = new PDFDocument({ margin: 30, size: 'A4' });

        // Stream PDF directly to response
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=DoorMatry_Guest_Report.pdf');
        doc.pipe(res);

        // Header
        doc.fillColor('#1E3A8A').font('Helvetica-Bold').fontSize(24).text('DoorMatry Dormitory & Restaurant', { align: 'center' });
        doc.fillColor('#4B5563').font('Helvetica').fontSize(12).text('Comprehensive Guest Occupancy Report', { align: 'center' });
        doc.moveDown();
        doc.text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
        doc.moveDown();

        // Stats Summary Boxes
        const totalGuests = await Guest.countDocuments({});
        const activeGuests = await Guest.countDocuments({ status: 'Active' });
        const checkedOutGuests = totalGuests - activeGuests;

        doc.fillColor('#1E293B').font('Helvetica-Bold').fontSize(14).text('Summary Metrics:');
        doc.font('Helvetica').fontSize(11);
        doc.text(`- Total Registered Guests (History): ${totalGuests}`);
        doc.text(`- Currently Checked In: ${activeGuests}`);
        doc.text(`- Total Checked Out: ${checkedOutGuests}`);
        doc.moveDown();

        // Table Header
        doc.fillColor('#1E3A8A').rect(30, doc.y, 535, 20).fill();
        doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(10);
        // Draw columns
        const initialY = doc.y + 4;
        doc.text('Name', 35, initialY);
        doc.text('Phone', 160, initialY);
        doc.text('Gender', 260, initialY);
        doc.text('Check In', 320, initialY);
        doc.text('Category', 420, initialY);
        doc.text('Status', 500, initialY);
        doc.moveDown();

        // Fetch guests
        const guests = await Guest.find({}).populate({
            path: 'bed',
            populate: { path: 'room' }
        }).sort({ createdAt: -1 });

        doc.fillColor('#1E293B').font('Helvetica').fontSize(9);
        guests.forEach(guest => {
            if (doc.y > 750) {
                doc.addPage();
                // Redraw Header
                doc.fillColor('#1E3A8A').rect(30, 30, 535, 20).fill();
                doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(10);
                doc.text('Name', 35, 34);
                doc.text('Phone', 160, 34);
                doc.text('Gender', 260, 34);
                doc.text('Check In', 320, 34);
                doc.text('Category', 420, 34);
                doc.text('Status', 500, 34);
                doc.moveDown();
                doc.y = 60; // reset y
                doc.fillColor('#1E293B').font('Helvetica').fontSize(9);
            }

            const currentY = doc.y;

            // Draw grid line
            doc.strokeColor('#E5E7EB').lineWidth(0.5).moveTo(30, currentY).lineTo(565, currentY).stroke();

            const nameText = guest.fullName.length > 22 ? guest.fullName.substring(0, 20) + '...' : guest.fullName;
            const roomCat = guest.bed && guest.bed.room ? `${guest.bed.room.roomNumber} (${guest.bed.room.category})` : 'N/A';

            doc.text(nameText, 35, currentY + 4);
            doc.text(guest.mobileNumber, 160, currentY + 4);
            doc.text(guest.gender, 260, currentY + 4);
            doc.text(new Date(guest.checkInDateTime).toLocaleDateString(), 320, currentY + 4);
            doc.text(roomCat, 420, currentY + 4);

            doc.font('Helvetica-Bold');
            if (guest.status === 'Active') {
                doc.fillColor('#059669').text('Active', 500, currentY + 4);
            } else {
                doc.fillColor('#6B7280').text('Checked Out', 500, currentY + 4);
            }
            doc.fillColor('#1E293B').font('Helvetica');

            doc.moveDown();
        });

        doc.end();
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Export Guest reports as Excel
// @route   GET /api/reports/export/excel
// @access  Private (Admins & Reception)
exports.exportExcel = async (req, res) => {
    try {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Guests Report');

        // Set columns
        worksheet.columns = [
            { header: 'Full Name', key: 'fullName', width: 25 },
            { header: 'Mobile Number', key: 'mobileNumber', width: 15 },
            { header: 'Gender', key: 'gender', width: 10 },
            { header: 'Check In', key: 'checkIn', width: 20 },
            { header: 'Expected Check Out', key: 'expectedCheckOut', width: 20 },
            { header: 'Actual Check Out', key: 'actualCheckOut', width: 20 },
            { header: 'Room No', key: 'roomNumber', width: 12 },
            { header: 'Bed No', key: 'bedNumber', width: 12 },
            { header: 'Purpose of Stay', key: 'purpose', width: 25 },
            { header: 'Coupon Code', key: 'coupon', width: 18 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Payment Status', key: 'paymentStatus', width: 15 }
        ];

        // Style header row
        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: '1E3A8A' } // Dark blue
        };

        // Get all guests
        const guests = await Guest.find({}).populate({
            path: 'bed',
            populate: { path: 'room' }
        }).sort({ createdAt: -1 });

        guests.forEach(guest => {
            worksheet.addRow({
                fullName: guest.fullName,
                mobileNumber: guest.mobileNumber,
                gender: guest.gender,
                checkIn: new Date(guest.checkInDateTime).toLocaleString(),
                expectedCheckOut: new Date(guest.expectedCheckOutDateTime).toLocaleString(),
                actualCheckOut: guest.actualCheckOutDateTime ? new Date(guest.actualCheckOutDateTime).toLocaleString() : 'N/A',
                roomNumber: guest.bed && guest.bed.room ? guest.bed.room.roomNumber : 'N/A',
                bedNumber: guest.bed ? guest.bed.bedNumber : 'N/A',
                purpose: guest.purposeOfStay,
                coupon: guest.couponCode,
                status: guest.status,
                paymentStatus: guest.paymentStatus
            });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=DoorMatry_Guest_Report.xlsx');

        await workbook.xlsx.write(res);
        res.end();
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
