const express = require('express');
const router = express.Router();
const {
    getDashboardStats,
    getAnalytics,
    exportPDF,
    exportExcel
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

// All routes here require login and admin/reception access
router.use(protect);
router.use(authorize('super_admin', 'reception_staff'));

router.get('/dashboard-stats', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/export/pdf', exportPDF);
router.get('/export/excel', exportExcel);

module.exports = router;
