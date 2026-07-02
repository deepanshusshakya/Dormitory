const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const {
    checkInGuest,
    getGuests,
    getGuestById,
    getGuestByCoupon,
    lookupByMobile,
    updateGuest,
    checkOutGuest,
    deleteGuest
} = require('../controllers/guestController');
const { protect, authorize } = require('../middleware/auth');

// Public guest self-registration from QR Code/link
router.post('/register', checkInGuest);

// Public booking lookup by mobile (no auth needed)
router.get('/lookup/:mobile', lookupByMobile);

// Download the auto-generated Excel file (admin/reception only)
router.get('/export/excel', protect, authorize('super_admin', 'reception_staff'), (req, res) => {
    const excelPath = path.join(__dirname, '..', 'exports', 'guests.xlsx');
    if (!fs.existsSync(excelPath)) {
        return res.status(404).json({ success: false, message: 'No Excel file yet. Trigger a check-in first.' });
    }
    const filename = `Dormitory_Guests_${new Date().toISOString().slice(0, 10)}.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.sendFile(excelPath);
});

// All other routes are protected
router.get('/', protect, getGuests);
router.get('/:id', protect, getGuestById);
router.get('/coupon/:couponCode', protect, getGuestByCoupon);
router.put('/:id', protect, authorize('super_admin', 'reception_staff'), updateGuest);
router.post('/:id/checkout', protect, authorize('super_admin', 'reception_staff'), checkOutGuest);
router.delete('/:id', protect, authorize('super_admin'), deleteGuest);

// Support optional checkin from admin panel on the same endpoint
router.post('/', protect, authorize('super_admin', 'reception_staff'), checkInGuest);

module.exports = router;
